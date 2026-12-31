/* MathSpace v16 — Pure JS holat va Supabase / Lokal sinxronizatsiyasi */
// ---------- GLOBAL SAFETY ERROR HANDLER ----------
window.addEventListener('error', function (e) {
  const box = document.getElementById('global-error-banner');
  const txt = document.getElementById('global-error-text');
  if (box && txt) {
    txt.textContent = e.message || 'Noma\'lum xatolik yuz berdi';
    box.classList.remove('hidden');
  }
});

// ---------- HTML ESCAPE HELPER ----------
function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ---------- STATE & SYNC ----------
const GUEST_STORAGE_KEY = 'mathspace_guest_state_v1';
const LEGACY_STORAGE_KEY = 'mathspace_state_v2';
const LOCAL_PROFILE_KEY = 'mathspace_local_profile_v16';

const authMeta = {
  mode: 'local', // 'supabase' | 'local'
  loaded: false,
  authenticated: false,
  pendingConfirmEmail: '',
  telegramBotUsername: '',
  syncStatus: 'idle', // 'idle' | 'saving' | 'saved' | 'error'
  lastSyncError: ''
};

const appState = {
  activeUserId: null,
  completed: new Set(),
  studySteps: {},
  quizAttempts: 0,
  quizBestPct: 0,
  profile: {
    fullName: '',
    email: '',
    emailVerified: false,
    emailVerifiedAt: null,
    tgUsername: '',
    tgVerified: false,
    tgSource: '',
    phone: '',
    phoneVerified: false,
    avatar: '',
    plan: 'free',
    planExpiresAt: null,
    isAdmin: false,
    createdAt: null,
    updatedAt: null
  }
};

let _progressSyncTimer = null;
let _progressDirty = false;

function blankProfile() {
  return {
    fullName: '',
    email: '',
    emailVerified: false,
    emailVerifiedAt: null,
    tgUsername: '',
    tgVerified: false,
    tgSource: '',
    phone: '',
    phoneVerified: false,
    avatar: '',
    plan: 'free',
    planExpiresAt: null,
    isAdmin: false,
    createdAt: null,
    updatedAt: null
  };
}

function getProgressPayload() {
  return {
    completed: Array.from(appState.completed),
    studySteps: appState.studySteps,
    quizAttempts: Number(appState.quizAttempts) || 0,
    quizBestPct: Number(appState.quizBestPct) || 0
  };
}

function hasAnyGuestProgress() {
  return appState.completed.size > 0
    || Object.keys(appState.studySteps || {}).length > 0
    || (Number(appState.quizAttempts) || 0) > 0;
}

function applyServerUser(user) {
  if (!user) return;
  authMeta.authenticated = true;
  authMeta.pendingConfirmEmail = '';
  appState.activeUserId = String(user.id || '');
  appState.completed = new Set(Array.isArray(user.completed) ? user.completed : []);
  appState.studySteps = (user.studySteps && typeof user.studySteps === 'object')
    ? JSON.parse(JSON.stringify(user.studySteps))
    : {};
  appState.quizAttempts = Number(user.quizAttempts) || 0;
  appState.quizBestPct = Number(user.quizBestPct) || 0;
  appState.profile = {
    fullName: String(user.fullName || ''),
    email: String(user.email || ''),
    emailVerified: Boolean(user.emailVerified),
    emailVerifiedAt: user.emailVerifiedAt || null,
    tgUsername: String(user.tgUsername || ''),
    tgVerified: Boolean(user.tgVerified),
    tgSource: String(user.tgSource || ''),
    phone: String(user.phone || ''),
    phoneVerified: Boolean(user.phoneVerified),
    avatar: String(user.avatar || ''),
    plan: String(user.plan || 'free').toLowerCase(),
    planExpiresAt: user.planExpiresAt || null,
    isAdmin: Boolean(user.isAdmin),
    createdAt: user.createdAt || null,
    updatedAt: user.updatedAt || null
  };
}

// ---------- SUBSCRIPTION PLAN HELPERS (Free / Pro / Premium) ----------
function getEffectivePlan() {
  const p = appState.profile || {};
  const raw = String(p.plan || 'free').toLowerCase();
  if (raw !== 'pro' && raw !== 'premium') return 'free';
  if (p.planExpiresAt) {
    const exp = new Date(p.planExpiresAt).getTime();
    if (!isNaN(exp) && exp < Date.now()) return 'free';
  }
  return raw;
}
function isProActive() {
  const plan = getEffectivePlan();
  return plan === 'pro' || plan === 'premium';
}
function isPremiumActive() {
  return getEffectivePlan() === 'premium';
}
function isAdminUser() {
  return Boolean(appState.profile && appState.profile.isAdmin);
}
function canAccessBooks() {
  return isPremiumActive() || isAdminUser();
}
function getPlanMultiplier() {
  const plan = getEffectivePlan();
  if (plan === 'premium') return 3;
  if (plan === 'pro') return 2;
  return 1;
}
function getPlanExampleCount() {
  return 100 * getPlanMultiplier();
}

function saveLocalProfileToStorage() {
  try {
    const payload = {
      id: appState.activeUserId || 'local_user',
      ...appState.profile,
      ...getProgressPayload()
    };
    localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(payload));
  } catch (err) {
    // ignore quota errors
  }
}

function loadLocalProfileFromStorage() {
  try {
    const raw = localStorage.getItem(LOCAL_PROFILE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.email) {
      applyServerUser(parsed);
      return true;
    }
  } catch (err) {
    // ignore corrupt storage
  }
  return false;
}

function clearToGuestState(clearLocalStorage) {
  if (_progressSyncTimer) {
    clearTimeout(_progressSyncTimer);
    _progressSyncTimer = null;
  }
  _progressDirty = false;
  authMeta.authenticated = false;
  authMeta.pendingConfirmEmail = '';
  authMeta.syncStatus = 'idle';
  authMeta.lastSyncError = '';
  appState.activeUserId = null;
  appState.completed = new Set();
  appState.studySteps = {};
  appState.quizAttempts = 0;
  appState.quizBestPct = 0;
  appState.profile = blankProfile();
  if (clearLocalStorage) {
    try {
      localStorage.removeItem(GUEST_STORAGE_KEY);
      localStorage.removeItem(LEGACY_STORAGE_KEY);
      localStorage.removeItem(LOCAL_PROFILE_KEY);
    } catch (err) {
      // ignore storage errors
    }
  }
}

function loadGuestProgressFromStorage() {
  try {
    const raw = localStorage.getItem(GUEST_STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed.completed)) appState.completed = new Set(parsed.completed);
    if (parsed.studySteps && typeof parsed.studySteps === 'object') appState.studySteps = parsed.studySteps;
    appState.quizAttempts = Number(parsed.quizAttempts) || 0;
    appState.quizBestPct = Number(parsed.quizBestPct) || 0;
  } catch (err) {
    // ignore corrupt localStorage
  }
}

function saveGuestProgressToStorage() {
  try {
    localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(getProgressPayload()));
  } catch (err) {
    // ignore quota errors
  }
}

function updateSyncStatusUI() {
  if (typeof renderSyncStatusBadge === 'function') renderSyncStatusBadge();
}

async function pushProgressToServer() {
  if (!authMeta.authenticated) return;

  if (authMeta.mode === 'supabase' && typeof window.__mathSpaceSupabaseSaveProgress === 'function') {
    _progressDirty = false;
    authMeta.syncStatus = 'saving';
    authMeta.lastSyncError = '';
    updateSyncStatusUI();
    try {
      const res = await window.__mathSpaceSupabaseSaveProgress(getProgressPayload());
      if (res && res.ok) {
        authMeta.syncStatus = 'saved';
        if (res.updatedAt) appState.profile.updatedAt = res.updatedAt;
      } else {
        authMeta.syncStatus = 'error';
        authMeta.lastSyncError = (res && res.error) || 'Supabase bazasiga saqlab bo‘lmadi.';
      }
    } catch (err) {
      _progressDirty = true;
      authMeta.syncStatus = 'error';
      authMeta.lastSyncError = 'Supabase bilan aloqa uzildi.';
    }
    updateSyncStatusUI();
    return;
  }

  if (authMeta.mode === 'local') {
    _progressDirty = false;
    saveLocalProfileToStorage();
    authMeta.syncStatus = 'saved';
    updateSyncStatusUI();
  }
}

function flushPendingProgressSync() {
  if (!authMeta.authenticated) return;
  if (_progressSyncTimer) {
    clearTimeout(_progressSyncTimer);
    _progressSyncTimer = null;
  }
  if (_progressDirty) {
    pushProgressToServer();
  }
}

async function waitForSupabaseInit() {
  if (window.__mathSpaceSupabaseInitPromise) {
    try {
      await Promise.race([
        window.__mathSpaceSupabaseInitPromise,
        new Promise((resolve) => setTimeout(() => resolve(false), 2500))
      ]);
    } catch (_) {}
  }
  return Boolean(window.__mathSpaceSupabaseReady);
}

async function loadState() {
  const sbReady = await waitForSupabaseInit();
  if (sbReady) {
    authMeta.mode = 'supabase';
    authMeta.loaded = true;
    authMeta.telegramBotUsername = String(window.MATHSPACE_TELEGRAM_BOT_USERNAME || '').trim().replace(/^@+/, '');
    if (!authMeta.authenticated) {
      loadGuestProgressFromStorage();
    }
    return;
  }

  authMeta.mode = 'local';
  authMeta.loaded = true;
  if (!loadLocalProfileFromStorage()) {
    authMeta.authenticated = false;
    loadGuestProgressFromStorage();
  }
}

async function refreshSessionFromServer() {
  if (authMeta.mode === 'supabase' && typeof window.__mathSpaceSupabaseCheckVerify === 'function') {
    const res = await window.__mathSpaceSupabaseCheckVerify();
    if (res && res.ok) {
      if (res.user) applyServerUser(res.user);
      else appState.profile.emailVerified = Boolean(res.verified);
      return true;
    }
  }
  return false;
}

function saveState(immediate) {
  if (authMeta.authenticated && authMeta.mode === 'supabase') {
    _progressDirty = true;
    if (_progressSyncTimer) {
      clearTimeout(_progressSyncTimer);
      _progressSyncTimer = null;
    }
    if (immediate) {
      pushProgressToServer();
    } else {
      authMeta.syncStatus = 'saving';
      updateSyncStatusUI();
      _progressSyncTimer = setTimeout(() => {
        _progressSyncTimer = null;
        pushProgressToServer();
      }, 280);
    }
  } else if (authMeta.authenticated && authMeta.mode === 'local') {
    saveLocalProfileToStorage();
  } else {
    saveGuestProgressToStorage();
  }
}

function getStudySteps(topicId) {
  if (!appState.studySteps[topicId]) {
    appState.studySteps[topicId] = { part1: false, proof: false, examples: false };
  }
  return appState.studySteps[topicId];
}
