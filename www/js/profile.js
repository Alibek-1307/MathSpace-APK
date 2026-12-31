/* MathSpace v16 — Autentifikatsiya (Pure JS: Supabase Auth / Lokal), ixtiyoriy Telegram/Telefon va Email havola tasdiqlash */
// ---------- PRIVATE PROFILE & AUTH MODULE ----------
let activeAuthTab = 'login'; // 'login' | 'register'
let resendCooldownTimer = null;
let resendCooldownSec = 0;

const PENCIL_ICON_SVG = '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10"/></svg>';

function renderPhoneTgActionButton(isVerified) {
  const btn = document.getElementById('pf-phone-tg-start-btn');
  if (!btn) return;
  if (isVerified) {
    btn.innerHTML = PENCIL_ICON_SVG;
    btn.title = 'Telefon raqamini almashtirish';
    btn.setAttribute('aria-label', 'Telefon raqamini almashtirish');
    btn.className = 'px-3.5 py-3 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-sky-200 transition shrink-0 flex items-center justify-center disabled:opacity-60';
  } else {
    btn.textContent = 'Telegram orqali tasdiqlash ↗';
    btn.title = 'Telegram orqali telefon raqamini tasdiqlash';
    btn.setAttribute('aria-label', 'Telegram orqali tasdiqlash');
    btn.className = 'px-4 py-3 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-xs sm:text-sm font-bold text-sky-200 transition shrink-0 disabled:opacity-60';
  }
}


function normalizeTgUsername(raw) {
  return String(raw || '')
    .trim()
    .replace(/^https?:\/\/(www\.)?(t\.me|telegram\.me)\//i, '')
    .replace(/^(t\.me|telegram\.me)\//i, '')
    .replace(/^@+/, '')
    .split(/[/?#]/)[0]
    .trim();
}

function formatUzPhone(raw) {
  const cleaned = String(raw || '').trim();
  if (!cleaned) return '';
  const digits = cleaned.replace(/\D/g, '');
  if (digits.length === 9) {
    return `+998 ${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5, 7)} ${digits.slice(7, 9)}`;
  }
  if (digits.length === 12 && digits.startsWith('998')) {
    const d = digits.slice(3);
    return `+998 ${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5, 7)} ${d.slice(7, 9)}`;
  }
  return cleaned;
}

function getProfileInitials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'MS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function getProfileRank(done) {
  if (done >= 500) return { label: 'Matematika Ustasi', cls: 'bg-amber-500/20 text-amber-300 border-amber-500/35' };
  if (done >= 150) return { label: 'Bilimdon', cls: 'bg-violet-500/20 text-violet-300 border-violet-500/35' };
  if (done >= 30) return { label: 'Izlanuvchi', cls: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/35' };
  return { label: 'Boshlang‘ich o‘quvchi', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' };
}

function renderAvatarInto(el, avatarUrl, initials, imgClass, spanClass) {
  if (!el) return;
  if (avatarUrl && avatarUrl.startsWith('data:image/')) {
    el.innerHTML = `<img src="${esc(avatarUrl)}" alt="Avatar" class="${imgClass}" />`;
  } else {
    el.innerHTML = `<span class="${spanClass}">${esc(initials)}</span>`;
  }
}

function formatUpdatedAt(iso, prefix) {
  if (!iso) return 'Saqlanmagan';
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return 'Saqlangan';
    const pad = n => String(n).padStart(2, '0');
    return `${prefix || 'Yangilangan'}: ${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  } catch (e) {
    return 'Saqlangan';
  }
}

function handleTgInput(inputEl) {
  if (!inputEl) return;
  const val = inputEl.value;
  if (/^(https?:\/\/|@|t\.me\/)/i.test(val.trim())) {
    inputEl.value = normalizeTgUsername(val);
  }
}

function handlePhoneBlur(inputEl) {
  if (!inputEl || !inputEl.value.trim()) return;
  inputEl.value = formatUzPhone(inputEl.value);
}

function togglePasswordVisibility(inputId, btnEl) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const isPass = input.type === 'password';
  input.type = isPass ? 'text' : 'password';
  if (btnEl) btnEl.textContent = isPass ? 'Yashirish' : 'Ko‘rsatish';
}

function updateProfileBadges() {
  const p = appState.profile || {};
  const isAuth = authMeta.authenticated;
  const initials = isAuth ? getProfileInitials(p.fullName) : 'MS';
  const firstName = isAuth ? (String(p.fullName || '').trim().split(/\s+/)[0] || 'Profil') : 'Kirish';

  const topAv = document.getElementById('top-profile-avatar');
  const topLbl = document.getElementById('top-profile-label');
  const sbBadge = document.getElementById('sb-profile-badge');
  if (topAv) {
    if (isAuth && p.avatar && p.avatar.startsWith('data:image/')) {
      topAv.innerHTML = `<img src="${esc(p.avatar)}" alt="" class="w-full h-full object-cover rounded-lg" />`;
      topAv.classList.add('overflow-hidden', 'p-0');
    } else {
      topAv.textContent = initials;
      topAv.classList.remove('overflow-hidden', 'p-0');
    }
  }
  if (topLbl) topLbl.textContent = firstName;
  if (sbBadge) {
    if (!isAuth) {
      sbBadge.textContent = 'Kirish';
      sbBadge.className = 'ml-auto text-[11px] font-mono px-2 py-0.5 rounded-lg bg-slate-800 text-slate-300 border border-slate-700';
    } else if (p.emailVerified) {
      sbBadge.textContent = 'Tasdiq ✓';
      sbBadge.className = 'ml-auto text-[11px] font-mono px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/35';
    } else {
      sbBadge.textContent = 'Email!';
      sbBadge.className = 'ml-auto text-[11px] font-mono px-2 py-0.5 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/35';
    }
  }
}

function renderSyncStatusBadge() {
  const el = document.getElementById('pf-sync-status');
  const authModeBadge = document.getElementById('pf-auth-mode-badge');

  if (authModeBadge) {
    if (authMeta.mode === 'supabase') {
      authModeBadge.textContent = 'Supabase ulandi ✓';
      authModeBadge.className = 'text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-300';
    } else if (authMeta.mode === 'server') {
      authModeBadge.textContent = 'SQLite server ✓';
      authModeBadge.className = 'text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-500/35 text-cyan-300';
    } else {
      authModeBadge.textContent = 'Lokal rejim';
      authModeBadge.className = 'text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-300';
    }
  }

  if (!el) return;
  if (!authMeta.authenticated) {
    el.textContent = authMeta.mode === 'supabase' ? 'Supabase tayyor' : (authMeta.mode === 'server' ? 'Server tayyor' : 'Lokal rejim');
    el.className = 'text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-slate-900 border border-slate-700 text-slate-400';
    return;
  }
  if (authMeta.mode === 'local') {
    el.textContent = 'Lokal saqlangan';
    el.className = 'text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-300';
    return;
  }
  if (authMeta.syncStatus === 'saving') {
    el.textContent = 'Saqlanmoqda...';
    el.className = 'text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-500/35 text-cyan-200';
  } else if (authMeta.syncStatus === 'error') {
    el.textContent = authMeta.lastSyncError || 'Sinxron xatosi';
    el.className = 'text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/35 text-rose-200';
  } else {
    el.textContent = authMeta.mode === 'supabase' ? 'Supabase bilan sinxron ✓' : 'Baza bilan sinxron ✓';
    el.className = 'text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-300';
  }
}

function setFeedback(elId, msg, kind) {
  const el = document.getElementById(elId);
  if (!el) return;
  if (!msg) {
    el.classList.add('hidden');
    el.textContent = '';
    return;
  }
  el.textContent = msg;
  el.classList.remove('hidden');
  if (kind === 'error') {
    el.className = 'rounded-xl px-4 py-3 text-xs sm:text-sm font-semibold bg-rose-500/15 border border-rose-500/35 text-rose-200';
  } else if (kind === 'warn') {
    el.className = 'rounded-xl px-4 py-3 text-xs sm:text-sm font-semibold bg-amber-500/15 border border-amber-500/35 text-amber-200';
  } else {
    el.className = 'rounded-xl px-4 py-3 text-xs sm:text-sm font-semibold bg-emerald-500/15 border border-emerald-500/35 text-emerald-200';
  }
}

function clearErrors(keys) {
  keys.forEach(k => {
    const el = document.getElementById(k);
    if (el) { el.textContent = ''; el.classList.add('hidden'); }
  });
}

function setFieldErr(id, msg) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
}

// ---------- AUTH TABS & HANDLERS ----------
function switchAuthTab(tab) {
  activeAuthTab = (tab === 'register') ? 'register' : 'login';
  const loginForm = document.getElementById('pf-login-form');
  const regForm = document.getElementById('pf-register-form');
  const tabLogin = document.getElementById('pf-tab-login');
  const tabReg = document.getElementById('pf-tab-register');

  if (loginForm) loginForm.classList.toggle('hidden', activeAuthTab !== 'login');
  if (regForm) regForm.classList.toggle('hidden', activeAuthTab !== 'register');

  if (tabLogin) {
    tabLogin.className = activeAuthTab === 'login'
      ? 'flex-1 py-2.5 rounded-xl text-sm font-bold bg-cyan-500/20 text-cyan-200 border border-cyan-500/40 transition'
      : 'flex-1 py-2.5 rounded-xl text-sm font-semibold text-slate-400 hover:text-white border border-transparent transition';
  }
  if (tabReg) {
    tabReg.className = activeAuthTab === 'register'
      ? 'flex-1 py-2.5 rounded-xl text-sm font-bold bg-emerald-500/20 text-emerald-200 border border-emerald-500/40 transition'
      : 'flex-1 py-2.5 rounded-xl text-sm font-semibold text-slate-400 hover:text-white border border-transparent transition';
  }
  setFeedback('pf-auth-feedback', '', 'ok');
  updateGuestImportRow();
  renderPendingConfirmBox();
}

function updateGuestImportRow() {
  const row = document.getElementById('pf-reg-import-row');
  const lbl = document.getElementById('pf-reg-import-label');
  if (!row || !lbl) return;
  const doneCount = appState.completed.size;
  const attempts = Number(appState.quizAttempts) || 0;
  if (!authMeta.authenticated && (doneCount > 0 || attempts > 0)) {
    row.classList.remove('hidden');
    lbl.textContent = `Ushbu brauzerdagi natijalarni (${doneCount} ta mavzu, ${attempts} ta test) yangi profilga ko‘chirish`;
  } else {
    row.classList.add('hidden');
  }
}

async function handleLoginSubmit(e) {
  if (e && e.preventDefault) e.preventDefault();
  setFeedback('pf-auth-feedback', '', 'ok');

  const email = (document.getElementById('pf-login-email').value || '').trim().toLowerCase();
  const password = document.getElementById('pf-login-password').value || '';
  if (!email || !password) {
    setFeedback('pf-auth-feedback', '× Email va parolni kiriting.', 'error');
    return;
  }

  const btn = document.getElementById('pf-login-submit');
  if (btn) { btn.disabled = true; btn.textContent = 'Tekshirilmoqda...'; }

  try {
    // Mode 1: Supabase Auth (no .env required!)
    if (authMeta.mode === 'supabase' && typeof window.__mathSpaceSupabaseAuth === 'function') {
      const res = await window.__mathSpaceSupabaseAuth('login', { email, password });
      if (!res.ok) {
        if (res.needsEmailConfirm) {
          authMeta.pendingConfirmEmail = res.email || email;
          renderPendingConfirmBox();
        }
        setFeedback('pf-auth-feedback', '× ' + (res.error || 'Kirishda xatolik yuz berdi.'), 'error');
        return;
      }
      authMeta.syncStatus = 'saved';
      applyServerUser(res.user);
      document.getElementById('pf-login-password').value = '';
      if (typeof updateProgressUI === 'function') updateProgressUI();
      if (typeof renderSidebarSections === 'function') renderSidebarSections();
      if (typeof applyFilters === 'function') applyFilters();
      renderProfileView();
      setFeedback('pf-feedback', res.message || `✓ Xush kelibsiz, ${appState.profile.fullName}!`, 'ok');
      return;
    }

    // Mode 2: Local Python SQLite server
    if (authMeta.mode === 'server') {
      const res = await apiFetch('/api/auth/login', { method: 'POST', body: { email, password } });
      if (!res.ok || !res.data.ok) {
        if (res.data && res.data.needsEmailConfirm) {
          authMeta.pendingConfirmEmail = res.data.email || email;
          if (res.data.devPreviewLink) authMeta.devVerifyLink = res.data.devPreviewLink;
          renderPendingConfirmBox();
        }
        setFeedback('pf-auth-feedback', '× ' + ((res.data && res.data.error) || 'Kirishda xatolik yuz berdi.'), 'error');
        return;
      }
      authMeta.smtpConfigured = Boolean(res.data.smtpConfigured);
      authMeta.devVerifyEnabled = Boolean(res.data.devVerifyEnabled);
      authMeta.devVerifyLink = '';
      authMeta.syncStatus = 'saved';
      applyServerUser(res.data.user);
      document.getElementById('pf-login-password').value = '';
      if (typeof updateProgressUI === 'function') updateProgressUI();
      if (typeof renderSidebarSections === 'function') renderSidebarSections();
      if (typeof applyFilters === 'function') applyFilters();
      renderProfileView();
      setFeedback('pf-feedback', `✓ Xush kelibsiz, ${appState.profile.fullName}! Barcha ma’lumotlaringiz bazadan yuklandi.`, 'ok');
      return;
    }

    // Mode 3: Local browser storage
    if (loadLocalProfileFromStorage() && (appState.profile.email || '').toLowerCase() === email) {
      document.getElementById('pf-login-password').value = '';
      if (typeof updateProgressUI === 'function') updateProgressUI();
      renderProfileView();
      setFeedback('pf-feedback', `✓ Lokal profil ochildi (${appState.profile.fullName}).`, 'ok');
    } else {
      setFeedback('pf-auth-feedback', '× Lokal rejimda bu email topilmadi. Ro‘yxatdan o‘tish bo‘limidan foydalaning yoki Supabase / serverni ulang.', 'error');
    }
  } catch (err) {
    setFeedback('pf-auth-feedback', '× Server bilan bog‘lanib bo‘lmadi.', 'error');
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Tizimga kirish'; }
  }
}

async function handleRegisterSubmit(e) {
  if (e && e.preventDefault) e.preventDefault();
  setFeedback('pf-auth-feedback', '', 'ok');
  clearErrors(['pf-reg-err-fullname', 'pf-reg-err-email', 'pf-reg-err-password', 'pf-reg-err-password2', 'pf-reg-err-phone', 'pf-reg-err-tg']);

  const fullName = (document.getElementById('pf-reg-fullname').value || '').trim().replace(/\s+/g, ' ');
  const email = (document.getElementById('pf-reg-email').value || '').trim().toLowerCase();
  const password = document.getElementById('pf-reg-password').value || '';
  const password2 = document.getElementById('pf-reg-password2').value || '';
  const phone = formatUzPhone(document.getElementById('pf-reg-phone').value || '');
  const tgUsername = normalizeTgUsername(document.getElementById('pf-reg-tg').value || '');
  const importCb = document.getElementById('pf-reg-import-guest');
  const shouldImport = Boolean(importCb && importCb.checked && hasAnyGuestProgress());

  let valid = true;
  if (fullName.length < 2) { setFieldErr('pf-reg-err-fullname', 'Kamida 2 ta harf kiriting.'); valid = false; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { setFieldErr('pf-reg-err-email', 'Email formati noto‘g‘ri.'); valid = false; }
  if (password.length < 6) { setFieldErr('pf-reg-err-password', 'Parol kamida 6 ta belgidan iborat bo‘lsin.'); valid = false; }
  if (password !== password2) { setFieldErr('pf-reg-err-password2', 'Parollar bir xil emas.'); valid = false; }
  if (phone) {
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 9 || digits.length > 15) {
      setFieldErr('pf-reg-err-phone', 'Telefon raqami noto‘g‘ri (masalan: +998 90 123 45 67).');
      valid = false;
    }
  }
  if (tgUsername && !/^[a-zA-Z0-9_]{5,32}$/.test(tgUsername)) {
    setFieldErr('pf-reg-err-tg', 'Telegram username 5–32 ta belgi (lotin harfi, raqam yoki _) bo‘lsin.');
    valid = false;
  }
  if (!valid) {
    setFeedback('pf-auth-feedback', '× Iltimos, belgilangan maydonlarni to‘g‘ri to‘ldiring.', 'error');
    return;
  }

  const btn = document.getElementById('pf-reg-submit');
  if (btn) { btn.disabled = true; btn.textContent = 'Ro‘yxatdan o‘tkazilmoqda...'; }

  try {
    const guestProgress = shouldImport ? getProgressPayload() : null;

    // Mode 1: Supabase Auth (sends real verification link directly to email — no .env needed!)
    if (authMeta.mode === 'supabase' && typeof window.__mathSpaceSupabaseAuth === 'function') {
      const res = await window.__mathSpaceSupabaseAuth('register', {
        fullName, email, password, phone, tgUsername, guestProgress
      });
      if (!res.ok) {
        setFeedback('pf-auth-feedback', '× ' + (res.error || 'Ro‘yxatdan o‘tishda xatolik.'), 'error');
        return;
      }
      if (res.needsEmailConfirm) {
        authMeta.pendingConfirmEmail = email;
        document.getElementById('pf-register-form').reset();
        const loginEmailEl = document.getElementById('pf-login-email');
        if (loginEmailEl) loginEmailEl.value = email;
        switchAuthTab('login');
        renderPendingConfirmBox();
        setFeedback('pf-auth-feedback', res.message, 'ok');
        return;
      }
      authMeta.syncStatus = 'saved';
      try {
        localStorage.removeItem(GUEST_STORAGE_KEY);
        localStorage.removeItem(LEGACY_STORAGE_KEY);
      } catch (_) {}
      applyServerUser(res.user);
      document.getElementById('pf-register-form').reset();
      if (typeof updateProgressUI === 'function') updateProgressUI();
      if (typeof renderSidebarSections === 'function') renderSidebarSections();
      if (typeof applyFilters === 'function') applyFilters();
      renderProfileView();
      setFeedback('pf-feedback', res.message || `✓ Xush kelibsiz, ${fullName}!`, 'ok');
      return;
    }

    // Mode 2: Local Python SQLite server
    if (authMeta.mode === 'server') {
      const res = await apiFetch('/api/auth/register', {
        method: 'POST',
        body: { fullName, email, password, phone, tgUsername, guestProgress }
      });
      if (!res.ok || !res.data.ok) {
        if (res.data && res.data.fieldErrors) {
          const fe = res.data.fieldErrors;
          if (fe.fullName) setFieldErr('pf-reg-err-fullname', fe.fullName);
          if (fe.email) setFieldErr('pf-reg-err-email', fe.email);
          if (fe.password) setFieldErr('pf-reg-err-password', fe.password);
          if (fe.phone) setFieldErr('pf-reg-err-phone', fe.phone);
          if (fe.tgUsername) setFieldErr('pf-reg-err-tg', fe.tgUsername);
        }
        setFeedback('pf-auth-feedback', '× ' + ((res.data && res.data.error) || 'Ro‘yxatdan o‘tishda xatolik.'), 'error');
        return;
      }

      authMeta.smtpConfigured = Boolean(res.data.smtpConfigured);
      authMeta.devVerifyEnabled = Boolean(res.data.devVerifyEnabled);
      authMeta.devVerifyLink = res.data.devPreviewLink || '';
      if (res.data.needsEmailConfirm || !(res.data.user && res.data.user.emailVerified)) {
        authMeta.pendingConfirmEmail = email;
        document.getElementById('pf-register-form').reset();
        const loginEmailEl = document.getElementById('pf-login-email');
        if (loginEmailEl) loginEmailEl.value = email;
        switchAuthTab('login');
        renderPendingConfirmBox();
        setFeedback('pf-auth-feedback', `✓ Ro‘yxatdan o‘tdingiz! Avval ${email} manziliga yuborilgan tasdiqlash havolasini bosing, so‘ng tizimga kiring.`, 'ok');
        return;
      }
      authMeta.syncStatus = 'saved';
      try {
        localStorage.removeItem(GUEST_STORAGE_KEY);
        localStorage.removeItem(LEGACY_STORAGE_KEY);
      } catch (_) {}
      applyServerUser(res.data.user);
      document.getElementById('pf-register-form').reset();
      if (typeof updateProgressUI === 'function') updateProgressUI();
      if (typeof renderSidebarSections === 'function') renderSidebarSections();
      if (typeof applyFilters === 'function') applyFilters();
      renderProfileView();
      setFeedback('pf-feedback', `✓ Xush kelibsiz, ${appState.profile.fullName}!`, 'ok');
      return;
    }

    // Mode 3: Local browser storage fallback (if opened directly via index.html without Supabase/server)
    const nowIso = new Date().toISOString();
    const localUser = {
      id: 'local_' + Date.now(),
      fullName,
      email,
      emailVerified: false,
      tgUsername: '',
      tgVerified: false,
      phone: '',
      phoneVerified: false,
      avatar: '',
      ...(guestProgress || { completed: [], studySteps: {}, quizAttempts: 0, quizBestPct: 0 }),
      createdAt: nowIso,
      updatedAt: nowIso
    };
    applyServerUser(localUser);
    saveLocalProfileToStorage();
    document.getElementById('pf-register-form').reset();
    if (typeof updateProgressUI === 'function') updateProgressUI();
    if (typeof renderSidebarSections === 'function') renderSidebarSections();
    if (typeof applyFilters === 'function') applyFilters();
    renderProfileView();
    setFeedback('pf-feedback', 'Profil lokal saqlandi. Haqiqiy email havolasi yuborish uchun js/supabase-config.js ga Supabase URL va Anon Key ni qo‘ying.', 'warn');
  } catch (err) {
    setFeedback('pf-auth-feedback', '× Server bilan bog‘lanib bo‘lmadi.', 'error');
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Ro‘yxatdan o‘tish'; }
  }
}

async function handleLogout() {
  cancelTelegramPhoneVerification();
  if (_progressDirty) {
    await pushProgressToServer(false);
  }
  try {
    if (authMeta.mode === 'supabase' && typeof window.__mathSpaceSupabaseLogout === 'function') {
      await window.__mathSpaceSupabaseLogout();
    } else if (authMeta.mode === 'server') {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    }
  } catch (err) {
    // still clear UI state
  }
  clearToGuestState(true);
  if (typeof updateProgressUI === 'function') updateProgressUI();
  if (typeof renderSidebarSections === 'function') renderSidebarSections();
  if (typeof applyFilters === 'function') applyFilters();
  switchAuthTab('login');
  renderProfileView();
  setFeedback('pf-auth-feedback', 'Hisobingizdan xavfsiz chiqdingiz.', 'ok');
}

// ---------- EMAIL VERIFICATION ----------
function startResendCooldown(seconds) {
  resendCooldownSec = seconds;
  if (resendCooldownTimer) clearInterval(resendCooldownTimer);
  const btn = document.getElementById('pf-resend-verify-btn');
  const tick = () => {
    if (!btn) return;
    if (resendCooldownSec <= 0) {
      btn.disabled = false;
      btn.textContent = 'Havolani qayta yuborish';
      clearInterval(resendCooldownTimer);
      resendCooldownTimer = null;
      return;
    }
    btn.disabled = true;
    btn.textContent = `Qayta yuborish (${resendCooldownSec}s)`;
    resendCooldownSec -= 1;
  };
  tick();
  resendCooldownTimer = setInterval(tick, 1000);
}

async function resendEmailVerification() {
  const btn = document.getElementById('pf-resend-verify-btn');
  if (btn) { btn.disabled = true; btn.textContent = 'Yuborilmoqda...'; }
  try {
    if (authMeta.mode === 'supabase' && typeof window.__mathSpaceSupabaseResend === 'function') {
      const res = await window.__mathSpaceSupabaseResend();
      if (!res.ok) {
        setFeedback('pf-feedback', '× ' + (res.error || 'Havola yuborib bo‘lmadi.'), 'error');
        if (btn) { btn.disabled = false; btn.textContent = 'Havolani qayta yuborish'; }
        return;
      }
      if (res.alreadyVerified) {
        appState.profile.emailVerified = true;
        renderProfileView();
        setFeedback('pf-feedback', res.message || '✓ Emailingiz allaqachon tasdiqlangan.', 'ok');
        return;
      }
      startResendCooldown(60);
      setFeedback('pf-feedback', res.message || `✓ Yangi tasdiqlash havolasi ${appState.profile.email} manziliga yuborildi.`, 'ok');
      return;
    }

    if (authMeta.mode === 'server') {
      const res = await apiFetch('/api/auth/resend-verification', { method: 'POST' });
      if (!res.ok || !res.data.ok) {
        setFeedback('pf-feedback', '× ' + ((res.data && res.data.error) || 'Havola yuborib bo‘lmadi.'), 'error');
        if (btn) { btn.disabled = false; btn.textContent = 'Havolani qayta yuborish'; }
        return;
      }
      if (res.data.alreadyVerified) {
        appState.profile.emailVerified = true;
        authMeta.devVerifyLink = '';
        renderProfileView();
        setFeedback('pf-feedback', '✓ Emailingiz allaqachon tasdiqlangan.', 'ok');
        return;
      }
      authMeta.smtpConfigured = Boolean(res.data.smtpConfigured);
      authMeta.devVerifyLink = res.data.devPreviewLink || '';
      renderEmailVerifyBanner();
      startResendCooldown(30);
      if (res.data.emailSent) {
        setFeedback('pf-feedback', `✓ Yangi tasdiqlash havolasi ${appState.profile.email} manziliga yuborildi.`, 'ok');
      } else if (res.data.emailMode === 'dev') {
        setFeedback('pf-feedback', '✓ Yangi test tasdiqlash havolasi yaratildi.', 'warn');
      } else {
        setFeedback('pf-feedback', '⚠ ' + (res.data.emailError || 'Email yuborishda xatolik yuz berdi.'), 'warn');
      }
      return;
    }

    setFeedback('pf-feedback', 'Lokal rejimda email havolasi yuborilmaydi. js/supabase-config.js ga Supabase URL va Anon Key ni qo‘ying.', 'warn');
    if (btn) { btn.disabled = false; btn.textContent = 'Havolani qayta yuborish'; }
  } catch (err) {
    setFeedback('pf-feedback', '× Server bilan bog‘lanib bo‘lmadi.', 'error');
    if (btn) { btn.disabled = false; btn.textContent = 'Havolani qayta yuborish'; }
  }
}

async function checkEmailVerificationStatus() {
  if (authMeta.mode === 'local') {
    setFeedback('pf-feedback', 'Lokal rejimda email tekshiruvi mavjud emas. Supabase Auth ulanganda avtomatik ishlaydi.', 'warn');
    return;
  }
  const ok = await refreshSessionFromServer();
  renderProfileView();
  if (ok && appState.profile.emailVerified) {
    setFeedback('pf-feedback', '✓ Tabriklaymiz, email manzilingiz muvaffaqiyatli tasdiqlandi!', 'ok');
  } else {
    setFeedback('pf-feedback', 'Email hali tasdiqlanmagan. Pochtadagi (yoki Spam papkasidagi) havolani bosib, qayta tekshiring.', 'warn');
  }
}

function renderEmailVerifyBanner() {
  const banner = document.getElementById('pf-email-verify-banner');
  const desc = document.getElementById('pf-email-verify-desc');
  const devBox = document.getElementById('pf-dev-verify-box');
  const devLink = document.getElementById('pf-dev-verify-link');
  if (!banner) return;

  if (!authMeta.authenticated || appState.profile.emailVerified) {
    banner.classList.add('hidden');
    return;
  }

  banner.classList.remove('hidden');
  if (desc) {
    if (authMeta.mode === 'supabase') {
      desc.textContent = `${appState.profile.email} manziliga tasdiqlash havolasi yuborilgan. Pochtangizni (Spam papkasini ham) ochib havolani bosing, so‘ng "Holatni tekshirish" tugmasini bosing.`;
    } else if (authMeta.mode === 'server') {
      desc.textContent = authMeta.smtpConfigured
        ? `${appState.profile.email} manziliga tasdiqlash havolasi yuborilgan. Pochtangizni (Spam papkasini ham) tekshiring.`
        : `Sinov rejimi: tasdiqlash havolasi quyida va server konsolida chiqarildi. Haqiqiy pochtaga .env siz yuborish uchun js/supabase-config.js ni to‘ldiring.`;
    } else {
      desc.textContent = `Lokal rejim: haqiqiy emailga tasdiqlash havolasi yuborish uchun js/supabase-config.js fayliga Supabase URL va Anon Key ni qo‘ying.`;
    }
  }
  if (devBox && devLink) {
    if (authMeta.devVerifyLink) {
      devBox.classList.remove('hidden');
      devLink.href = authMeta.devVerifyLink;
      devLink.textContent = authMeta.devVerifyLink;
    } else {
      devBox.classList.add('hidden');
      devLink.href = '#';
      devLink.textContent = '';
    }
  }
}

// ---------- AVATAR UPLOAD & RESIZE ----------
function triggerAvatarUpload() {
  if (!authMeta.authenticated) return;
  const input = document.getElementById('pf-avatar-input');
  if (input) input.click();
}

function updateFormAvatarPreview() {
  const previewEl = document.getElementById('pf-form-avatar-preview');
  const removeBtn = document.getElementById('pf-avatar-remove-btn');
  const nameVal = (document.getElementById('pf-fullname') && document.getElementById('pf-fullname').value) || appState.profile.fullName || '';
  const avatarUrl = appState.profile.avatar || '';
  const initials = getProfileInitials(nameVal);

  if (previewEl) {
    renderAvatarInto(
      previewEl,
      avatarUrl,
      initials,
      'w-full h-full object-cover rounded-[12px]',
      'text-lg font-extrabold bg-gradient-to-r from-cyan-300 via-white to-emerald-300 bg-clip-text text-transparent'
    );
  }
  if (removeBtn) removeBtn.classList.toggle('hidden', !avatarUrl);
}

function handleAvatarSelected(event) {
  if (!authMeta.authenticated) return;
  const file = event && event.target && event.target.files ? event.target.files[0] : null;
  if (!file) return;

  if (!file.type || !file.type.startsWith('image/')) {
    setFeedback('pf-feedback', '× Faqat rasm faylini (JPG, PNG, WEBP) tanlang.', 'error');
    event.target.value = '';
    return;
  }
  if (file.size > 8 * 1024 * 1024) {
    setFeedback('pf-feedback', '× Rasm hajmi 8 MB dan kichik bo‘lishi kerak.', 'error');
    event.target.value = '';
    return;
  }

  const reader = new FileReader();
  reader.onload = function (loadEvent) {
    const img = new Image();
    img.onload = async function () {
      try {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.fillStyle = '#070d1a';
        ctx.fillRect(0, 0, size, size);
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);

        if (authMeta.mode === 'supabase' && typeof window.__mathSpaceSupabaseSaveAvatar === 'function') {
          const res = await window.__mathSpaceSupabaseSaveAvatar(dataUrl);
          if (!res.ok) {
            setFeedback('pf-feedback', '× ' + (res.error || 'Rasmni saqlab bo‘lmadi.'), 'error');
            return;
          }
          applyServerUser(res.user);
          renderProfileView();
          setFeedback('pf-feedback', '✓ Profil rasmi saqlandi!', 'ok');
          return;
        }

        if (authMeta.mode === 'server') {
          const res = await apiFetch('/api/me/avatar', { method: 'PUT', body: { avatar: dataUrl } });
          if (!res.ok || !res.data.ok) {
            setFeedback('pf-feedback', '× ' + ((res.data && res.data.error) || 'Rasmni saqlab bo‘lmadi.'), 'error');
            return;
          }
          applyServerUser(res.data.user);
          renderProfileView();
          setFeedback('pf-feedback', '✓ Profil rasmi bazaga saqlandi!', 'ok');
          return;
        }

        appState.profile.avatar = dataUrl;
        appState.profile.updatedAt = new Date().toISOString();
        saveLocalProfileToStorage();
        renderProfileView();
        setFeedback('pf-feedback', '✓ Profil rasmi lokal saqlandi!', 'ok');
      } catch (err) {
        setFeedback('pf-feedback', '× Rasmni yuklashda xatolik yuz berdi.', 'error');
      }
    };
    img.onerror = () => setFeedback('pf-feedback', '× Rasmni o‘qib bo‘lmadi.', 'error');
    img.src = loadEvent.target.result;
  };
  reader.onerror = () => setFeedback('pf-feedback', '× Faylni o‘qishda xatolik yuz berdi.', 'error');
  reader.readAsDataURL(file);
  event.target.value = '';
}

async function removeProfileAvatar() {
  if (!authMeta.authenticated) return;
  try {
    if (authMeta.mode === 'supabase' && typeof window.__mathSpaceSupabaseSaveAvatar === 'function') {
      const res = await window.__mathSpaceSupabaseSaveAvatar('');
      if (!res.ok) { setFeedback('pf-feedback', '× Rasmni o‘chirib bo‘lmadi.', 'error'); return; }
      applyServerUser(res.user);
      renderProfileView();
      setFeedback('pf-feedback', 'Profil rasmi o‘chirildi.', 'ok');
      return;
    }
    if (authMeta.mode === 'server') {
      const res = await apiFetch('/api/me/avatar', { method: 'PUT', body: { avatar: '' } });
      if (!res.ok || !res.data.ok) { setFeedback('pf-feedback', '× Rasmni o‘chirib bo‘lmadi.', 'error'); return; }
      applyServerUser(res.data.user);
      renderProfileView();
      setFeedback('pf-feedback', 'Profil rasmi bazadan o‘chirildi.', 'ok');
      return;
    }
    appState.profile.avatar = '';
    saveLocalProfileToStorage();
    renderProfileView();
    setFeedback('pf-feedback', 'Profil rasmi o‘chirildi.', 'ok');
  } catch (err) {
    setFeedback('pf-feedback', '× Server bilan bog‘lanib bo‘lmadi.', 'error');
  }
}

// ---------- PROFILE RENDERING ----------
function renderProfileHero() {
  const p = appState.profile || {};
  const initials = getProfileInitials(p.fullName);

  renderAvatarInto(
    document.getElementById('pf-hero-avatar-box'),
    p.avatar,
    initials,
    'w-full h-full object-cover rounded-[14px]',
    'text-2xl sm:text-3xl font-extrabold bg-gradient-to-r from-cyan-300 via-white to-emerald-300 bg-clip-text text-transparent'
  );

  document.getElementById('pf-hero-name').textContent = p.fullName || 'Foydalanuvchi profili';
  const rank = getProfileRank(appState.completed.size);
  const rankEl = document.getElementById('pf-rank-badge');
  rankEl.textContent = rank.label;
  rankEl.className = `text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${rank.cls}`;

  const isEmailVer = Boolean(p.email && p.emailVerified);
  const isPhoneVer = Boolean(p.phone && p.phoneVerified);
  const isTgVer = Boolean(p.tgUsername && p.tgVerified);

  const emailBadge = document.getElementById('pf-email-status-badge');
  if (emailBadge) {
    emailBadge.classList.toggle('hidden', !isEmailVer);
  }

  const phoneBadge = document.getElementById('pf-phone-status-badge');
  if (phoneBadge) {
    phoneBadge.classList.toggle('hidden', !isPhoneVer);
  }

  const tgBadge = document.getElementById('pf-tg-status-badge');
  if (tgBadge) {
    tgBadge.classList.toggle('hidden', !isTgVer);
  }

  const phonePill = document.getElementById('pf-phone-verified-pill');
  if (phonePill) phonePill.classList.toggle('hidden', !isPhoneVer);

  renderPhoneTgActionButton(isPhoneVer);

  const contactChips = [];
  if (p.email) {
    contactChips.push(`<span class="px-2.5 py-1 rounded-lg bg-slate-900/90 border ${isEmailVer ? 'border-cyan-500/40' : 'border-slate-800'} font-mono text-cyan-200">${esc(p.email)}${isEmailVer ? ' ✓' : ''}</span>`);
  }
  if (isTgVer) {
    contactChips.push(`<a href="https://t.me/${encodeURIComponent(p.tgUsername)}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1 rounded-lg bg-slate-900/90 border border-sky-500/40 hover:border-sky-400 font-mono text-sky-300 transition">@${esc(p.tgUsername)} ✓</a>`);
  }
  if (isPhoneVer) {
    contactChips.push(`<span class="px-2.5 py-1 rounded-lg bg-slate-900/90 border border-emerald-500/40 font-mono text-emerald-200">${esc(p.phone)} ✓</span>`);
  }
  document.getElementById('pf-hero-contacts').innerHTML = contactChips.join('');

  document.getElementById('pf-card-name').textContent = p.fullName || '—';
  document.getElementById('pf-card-email').textContent = p.email || '—';
  const cardEmState = document.getElementById('pf-card-email-state');
  if (cardEmState) cardEmState.classList.toggle('hidden', !isEmailVer);

  document.getElementById('pf-card-tg').textContent = isTgVer ? `@${p.tgUsername}` : 'Kiritilmagan';
  const cardTgState = document.getElementById('pf-card-tg-state');
  if (cardTgState) cardTgState.classList.toggle('hidden', !isTgVer);

  document.getElementById('pf-card-phone').textContent = isPhoneVer ? p.phone : 'Kiritilmagan';
  const cardPhState = document.getElementById('pf-card-phone-state');
  if (cardPhState) cardPhState.classList.toggle('hidden', !isPhoneVer);
  document.getElementById('pf-updated-at').textContent = formatUpdatedAt(p.updatedAt);

  renderAvatarInto(
    document.getElementById('pf-card-avatar'),
    p.avatar,
    initials,
    'w-full h-full object-cover rounded-xl',
    'text-sm font-extrabold text-cyan-200'
  );
}

function renderProfileView() {
  const offlineBanner = document.getElementById('pf-offline-banner');
  const authSec = document.getElementById('pf-auth-section');
  const accSec = document.getElementById('pf-account-section');

  if (offlineBanner) offlineBanner.classList.toggle('hidden', authMeta.mode !== 'local');

  updateProfileBadges();
  renderSyncStatusBadge();

  if (!authMeta.authenticated) {
    if (authSec) authSec.classList.remove('hidden');
    if (accSec) accSec.classList.add('hidden');
    switchAuthTab(activeAuthTab);
    return;
  }

  if (authSec) authSec.classList.add('hidden');
  if (accSec) accSec.classList.remove('hidden');
  if (typeof syncPlanUI === 'function') syncPlanUI();

  let algTotal = 0, algDone = 0, geoTotal = 0, geoDone = 0;
  for (let i = 0; i < ALL_TOPICS.length; i++) {
    const t = ALL_TOPICS[i];
    const isDone = appState.completed.has(t.id);
    if (t.branch === 'algebra') { algTotal++; if (isDone) algDone++; }
    else { geoTotal++; if (isDone) geoDone++; }
  }
  const total = ALL_TOPICS.length;
  const done = appState.completed.size;
  const pct = total ? Math.round((done / total) * 100) : 0;
  const algPct = algTotal ? Math.round((algDone / algTotal) * 100) : 0;
  const geoPct = geoTotal ? Math.round((geoDone / geoTotal) * 100) : 0;

  renderProfileHero();
  renderEmailVerifyBanner();

  document.getElementById('pf-stat-total').textContent = `${done} / ${total}`;
  document.getElementById('pf-stat-pct').textContent = `${pct}% bajarildi`;
  document.getElementById('pf-stat-alg').textContent = `${algDone} / ${algTotal}`;
  document.getElementById('pf-bar-alg').style.width = `${algPct}%`;
  document.getElementById('pf-stat-geo').textContent = `${geoDone} / ${geoTotal}`;
  document.getElementById('pf-bar-geo').style.width = `${geoPct}%`;
  document.getElementById('pf-stat-quiz-best').textContent = `${appState.quizBestPct}%`;
  document.getElementById('pf-stat-quiz-att').textContent = `${appState.quizAttempts} ta urinish`;

  resetProfileForm(true);
}

function resetProfileForm(keepFeedback) {
  const p = appState.profile || {};
  const fn = document.getElementById('pf-fullname');
  const em = document.getElementById('pf-email');
  const tg = document.getElementById('pf-tg');
  const ph = document.getElementById('pf-phone');
  if (fn) fn.value = p.fullName || '';
  if (em) {
    em.value = p.email || '';
    em.readOnly = false;
    em.classList.remove('opacity-75');
  }
  if (tg) tg.value = (p.tgVerified && p.tgUsername) ? p.tgUsername : '';
  if (ph) ph.value = (p.phoneVerified && p.phone) ? p.phone : '';
  clearErrors(['pf-err-fullname', 'pf-err-email', 'pf-err-tg', 'pf-err-phone']);
  updateFormAvatarPreview();
  if (!keepFeedback) setFeedback('pf-feedback', '', 'ok');
  toggleClearProfileConfirm(false);
}

async function saveProfile(e) {
  if (e && e.preventDefault) e.preventDefault();
  if (!authMeta.authenticated) return;
  clearErrors(['pf-err-fullname', 'pf-err-email', 'pf-err-tg', 'pf-err-phone']);

  const fullName = (document.getElementById('pf-fullname').value || '').trim().replace(/\s+/g, ' ');
  const email = (document.getElementById('pf-email').value || '').trim().toLowerCase();
  const tgUsername = normalizeTgUsername(document.getElementById('pf-tg').value);
  const phone = formatUzPhone(document.getElementById('pf-phone').value);

  let valid = true;
  if (fullName.length < 2) { setFieldErr('pf-err-fullname', 'Kamida 2 ta harf kiriting.'); valid = false; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { setFieldErr('pf-err-email', 'Email formati noto‘g‘ri.'); valid = false; }
  if (tgUsername && !/^[a-zA-Z0-9_]{5,32}$/.test(tgUsername)) {
    setFieldErr('pf-err-tg', 'Telegram username 5–32 ta belgi (lotin harfi, raqam yoki _) bo‘lsin.');
    valid = false;
  }
  if (phone) {
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 9 || digits.length > 15) {
      setFieldErr('pf-err-phone', 'Telefon raqami noto‘g‘ri (masalan: +998 90 123 45 67).');
      valid = false;
    }
  }
  if (!valid) {
    setFeedback('pf-feedback', '× Iltimos, belgilangan maydonlarni to‘g‘ri to‘ldiring.', 'error');
    return;
  }

  const btn = document.getElementById('pf-submit-btn');
  if (btn) { btn.disabled = true; btn.textContent = 'Saqlanmoqda...'; }

  try {
    if (authMeta.mode === 'supabase' && typeof window.__mathSpaceSupabaseSaveProfile === 'function') {
      const res = await window.__mathSpaceSupabaseSaveProfile({ fullName, email, tgUsername, phone });
      if (!res.ok) {
        setFeedback('pf-feedback', '× ' + (res.error || 'Saqlashda xatolik yuz berdi.'), 'error');
        return;
      }
      applyServerUser(res.user);
      renderProfileView();
      const skipped = [];
      if (res.skippedUnverifiedPhone) skipped.push('telefon raqami');
      if (res.skippedUnverifiedTg) skipped.push('Telegram username');
      if (res.emailChanged) {
        setFeedback('pf-feedback', `✓ Profil yangilandi! Yangi ${email} manziliga tasdiqlash havolasi yuborildi.`, 'ok');
      } else if (skipped.length > 0) {
        setFeedback('pf-feedback', `✓ Ism saqlandi. Tasdiqlanmagan ${skipped.join(' va ')} saqlanmadi — ularni saqlash uchun "Telegram orqali tasdiqlash ↗" tugmasidan foydalaning.`, 'warn');
      } else {
        setFeedback('pf-feedback', '✓ Ma’lumotlaringiz Supabase bazasida yangilandi!', 'ok');
      }
      return;
    }

    if (authMeta.mode === 'server') {
      const res = await apiFetch('/api/me/profile', {
        method: 'PUT',
        body: { fullName, email, tgUsername, phone }
      });
      if (!res.ok || !res.data.ok) {
        if (res.data && res.data.fieldErrors) {
          const fe = res.data.fieldErrors;
          if (fe.fullName) setFieldErr('pf-err-fullname', fe.fullName);
          if (fe.email) setFieldErr('pf-err-email', fe.email);
          if (fe.tgUsername) setFieldErr('pf-err-tg', fe.tgUsername);
          if (fe.phone) setFieldErr('pf-err-phone', fe.phone);
        }
        setFeedback('pf-feedback', '× ' + ((res.data && res.data.error) || 'Saqlashda xatolik yuz berdi.'), 'error');
        return;
      }

      authMeta.smtpConfigured = Boolean(res.data.smtpConfigured);
      if (res.data.emailChanged) {
        authMeta.devVerifyLink = res.data.devPreviewLink || '';
      }
      applyServerUser(res.data.user);
      renderProfileView();

      if (res.data.emailChanged) {
        if (res.data.emailSent) {
          setFeedback('pf-feedback', `✓ Profil yangilandi! Yangi ${email} manziliga tasdiqlash havolasi yuborildi.`, 'ok');
        } else if (res.data.emailMode === 'dev') {
          setFeedback('pf-feedback', '✓ Email yangilandi! Tasdiqlash havolasi quyida ko‘rsatildi.', 'warn');
        } else {
          setFeedback('pf-feedback', '⚠ Email saqlandi, lekin xat yuborilmadi: ' + (res.data.emailError || 'Sozlamalarni tekshiring.'), 'warn');
        }
      } else {
        setFeedback('pf-feedback', '✓ Ma’lumotlaringiz server bazasida yangilandi!', 'ok');
      }
      return;
    }

    // Local mode
    appState.profile.fullName = fullName;
    appState.profile.email = email;
    appState.profile.tgUsername = tgUsername;
    appState.profile.phone = phone;
    appState.profile.updatedAt = new Date().toISOString();
    saveLocalProfileToStorage();
    renderProfileView();
    setFeedback('pf-feedback', '✓ Ma’lumotlaringiz lokal saqlandi!', 'ok');
  } catch (err) {
    setFeedback('pf-feedback', '× Server bilan bog‘lanib bo‘lmadi.', 'error');
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Ma’lumotlarni saqlash'; }
  }
}

function toggleClearProfileConfirm(show) {
  const box = document.getElementById('pf-clear-confirm');
  if (box) box.classList.toggle('hidden', !show);
  const pw = document.getElementById('pf-delete-password');
  if (pw && !show) pw.value = '';
}

async function confirmClearProfile() {
  const pwEl = document.getElementById('pf-delete-password');
  const password = pwEl ? pwEl.value : '';
  if (authMeta.mode !== 'local' && !password) {
    setFeedback('pf-feedback', '× Hisobni o‘chirish uchun parolingizni kiriting.', 'error');
    return;
  }
  try {
    if (authMeta.mode === 'supabase' && typeof window.__mathSpaceSupabaseDelete === 'function') {
      const res = await window.__mathSpaceSupabaseDelete(password);
      if (!res.ok) {
        setFeedback('pf-feedback', '× ' + (res.error || 'Hisobni o‘chirib bo‘lmadi.'), 'error');
        return;
      }
    } else if (authMeta.mode === 'server') {
      const res = await apiFetch('/api/me', { method: 'DELETE', body: { password } });
      if (!res.ok || !res.data.ok) {
        setFeedback('pf-feedback', '× ' + ((res.data && res.data.error) || 'Hisobni o‘chirib bo‘lmadi.'), 'error');
        return;
      }
    }
    clearToGuestState(true);
    if (typeof updateProgressUI === 'function') updateProgressUI();
    if (typeof renderSidebarSections === 'function') renderSidebarSections();
    if (typeof applyFilters === 'function') applyFilters();
    switchAuthTab('register');
    renderProfileView();
    setFeedback('pf-auth-feedback', 'Hisobingiz butunlay o‘chirildi.', 'ok');
  } catch (err) {
    setFeedback('pf-feedback', '× Server bilan bog‘lanib bo‘lmadi.', 'error');
  }
}

function copyProfileTextSafe(text) {
  const fallback = () => {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    ta.remove();
    return ok;
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text)
      .then(() => setFeedback('pf-feedback', '✓ Profil ma’lumotlari buferga nusxalandi.', 'ok'))
      .catch(() => {
        const ok = fallback();
        setFeedback('pf-feedback', ok ? '✓ Profil ma’lumotlari buferga nusxalandi.' : '× Nusxalashning imkoni bo‘lmadi.', ok ? 'ok' : 'error');
      });
  } else {
    const ok = fallback();
    setFeedback('pf-feedback', ok ? '✓ Profil ma’lumotlari buferga nusxalandi.' : '× Nusxalashning imkoni bo‘lmadi.', ok ? 'ok' : 'error');
  }
}

function copyProfileSummary() {
  const p = appState.profile || {};
  const lines = [
    'MathSpace — Mening profilim',
    `Ism va familiya: ${p.fullName || '—'}`,
    `Email: ${p.email || '—'} (${p.emailVerified ? 'tasdiqlangan' : 'tasdiqlanmagan'})`,
    `Telegram: ${p.tgUsername ? '@' + p.tgUsername : '—'}`,
    `Telefon: ${p.phone || '—'}`,
    `O‘rganilgan mavzular: ${appState.completed.size} / ${ALL_TOPICS.length}`,
    `Eng yaxshi test natijasi: ${appState.quizBestPct}%`
  ];
  copyProfileTextSafe(lines.join('\n'));
}

function renderPendingConfirmBox() {
  const box = document.getElementById('pf-pending-confirm-box');
  const txt = document.getElementById('pf-pending-confirm-email');
  if (!box) return;
  if (authMeta.pendingConfirmEmail && authMeta.mode === 'supabase') {
    box.classList.remove('hidden');
    if (txt) txt.textContent = authMeta.pendingConfirmEmail;
  } else {
    box.classList.add('hidden');
  }
}

async function resendPendingSignupEmail() {
  if (!authMeta.pendingConfirmEmail || typeof window.__mathSpaceSupabaseResend !== 'function') return;
  const btn = document.getElementById('pf-pending-resend-btn');
  if (btn) { btn.disabled = true; btn.textContent = 'Yuborilmoqda...'; }
  try {
    const res = await window.__mathSpaceSupabaseResend(authMeta.pendingConfirmEmail);
    if (res && res.ok) {
      setFeedback('pf-auth-feedback', res.message, 'ok');
    } else {
      setFeedback('pf-auth-feedback', '× ' + ((res && res.error) || 'Havola yuborib bo‘lmadi.'), 'error');
    }
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Havolani qayta yuborish'; }
  }
}


// ---------- TELEGRAM CONTACT PHONE VERIFICATION ----------
const phoneTgState = {
  token: '',
  botStartUrl: '',
  botUsername: '',
  devMode: false,
  viaServer: false,
  pollTimer: null,
  botWindow: null
};

function closeTelegramBotWindow() {
  if (phoneTgState.botWindow) {
    try {
      if (!phoneTgState.botWindow.closed) phoneTgState.botWindow.close();
    } catch (_) {}
    phoneTgState.botWindow = null;
  }
}

function openTelegramBotPopup(e) {
  if (e && e.preventDefault) e.preventDefault();
  if (!phoneTgState.botStartUrl) return;
  // Open WITHOUT noopener so our page can automatically close the Telegram tab once verified!
  phoneTgState.botWindow = window.open(phoneTgState.botStartUrl, 'mathspace_tg_verify');
}

function stopPhoneTgPolling() {
  if (phoneTgState.pollTimer) {
    clearInterval(phoneTgState.pollTimer);
    phoneTgState.pollTimer = null;
  }
}

function cancelTelegramPhoneVerification() {
  stopPhoneTgPolling();
  phoneTgState.token = '';
  phoneTgState.botStartUrl = '';
  phoneTgState.botUsername = '';
  phoneTgState.devMode = false;
  phoneTgState.viaServer = false;
  const box = document.getElementById('pf-phone-tg-box');
  if (box) box.classList.add('hidden');
}

function renderPhoneTgBox(statusMsg, kind) {
  const box = document.getElementById('pf-phone-tg-box');
  const statusEl = document.getElementById('pf-phone-tg-status');
  const linkEl = document.getElementById('pf-phone-tg-link');
  const devBtn = document.getElementById('pf-phone-tg-dev-btn');
  if (!box) return;

  if (!phoneTgState.token) {
    box.classList.add('hidden');
    return;
  }
  box.classList.remove('hidden');

  if (statusEl && statusMsg) {
    statusEl.textContent = statusMsg;
    statusEl.className = kind === 'error'
      ? 'text-xs text-rose-300 leading-relaxed font-medium'
      : 'text-xs text-sky-200 leading-relaxed';
  }
  if (linkEl) {
    if (phoneTgState.botStartUrl && !phoneTgState.devMode) {
      linkEl.href = phoneTgState.botStartUrl;
      linkEl.textContent = phoneTgState.botUsername
        ? `@${phoneTgState.botUsername} botini ochish ↗`
        : 'Telegram botni ochish ↗';
      linkEl.classList.remove('hidden');
    } else {
      linkEl.classList.add('hidden');
    }
  }
  if (devBtn) {
    devBtn.classList.toggle('hidden', !phoneTgState.devMode);
  }
}

async function startTelegramPhoneVerification() {
  if (!authMeta.authenticated) return;
  clearErrors(['pf-err-phone', 'pf-err-tg']);
  setFeedback('pf-feedback', '', 'ok');

  if (authMeta.mode === 'local') {
    setFeedback('pf-feedback', '× Lokal rejimda Telegram tasdiqlash ishlamaydi. Avval Supabase yoki serverni ulang.', 'error');
    return;
  }

  const phoneInput = document.getElementById('pf-phone');
  const tgInput = document.getElementById('pf-tg');
  const expectedPhone = formatUzPhone(phoneInput ? phoneInput.value : '');
  const expectedTgUsername = normalizeTgUsername(tgInput ? tgInput.value : '');
  if (phoneInput && expectedPhone) phoneInput.value = expectedPhone;
  if (tgInput && expectedTgUsername) tgInput.value = expectedTgUsername;

  let valid = true;
  if (expectedPhone) {
    const digits = expectedPhone.replace(/\D/g, '');
    if (digits.length < 9 || digits.length > 15) {
      setFieldErr('pf-err-phone', 'Telefon raqami noto‘g‘ri (masalan: +998 90 123 45 67).');
      valid = false;
    }
  }
  if (expectedTgUsername && !/^[a-zA-Z0-9_]{5,32}$/.test(expectedTgUsername)) {
    setFieldErr('pf-err-tg', 'Telegram username 5–32 ta belgi (lotin harfi, raqam yoki _) bo‘lsin.');
    valid = false;
  }
  if (!valid) {
    setFeedback('pf-feedback', '× Iltimos, telefon raqami yoki Telegram username’ni to‘g‘ri formatda kiriting.', 'error');
    return;
  }

  const btn = document.getElementById('pf-phone-tg-start-btn');
  if (btn) { btn.disabled = true; btn.textContent = 'Tayyorlanmoqda...'; }

  try {
    let res = null;
    if (authMeta.mode === 'supabase' && typeof window.__mathSpaceSupabaseStartPhoneVerify === 'function') {
      res = await window.__mathSpaceSupabaseStartPhoneVerify(authMeta.telegramBotUsername, {
        expectedPhone,
        expectedTgUsername
      });
    }

    if (!res || !res.ok) {
      const msg = (res && res.error) || 'Telegram orqali tasdiqlashni boshlab bo‘lmadi.';
      setFieldErr('pf-err-phone', msg);
      setFeedback('pf-feedback', '× ' + msg, 'error');
      return;
    }

    stopPhoneTgPolling();
    phoneTgState.token = String(res.token || '');
    phoneTgState.botStartUrl = String(res.botStartUrl || '');
    phoneTgState.botUsername = String(res.botUsername || '');
    phoneTgState.devMode = Boolean(res.devMode);
    phoneTgState.viaServer = Boolean(res.viaServer);

    renderPhoneTgBox(
      phoneTgState.devMode
        ? 'Sinov rejimi: TELEGRAM_BOT_TOKEN kiritilmagan. Quyidagi "Sinov: raqamni tasdiqlash" tugmasini bosing.'
        : '1) Botda START bosing. 2) Pastda chiqadigan «📱 Telefon raqamimni yuborish» tugmasini bosing — raqamingiz avtomatik tasdiqlanadi.',
      'ok'
    );

    if (phoneTgState.botStartUrl && !phoneTgState.devMode) {
      openTelegramBotPopup();
    }

    phoneTgState.pollTimer = setInterval(() => checkTelegramPhoneVerificationNow(true), 2500);
  } catch (err) {
    setFeedback('pf-feedback', '× Server bilan bog‘lanib bo‘lmadi.', 'error');
  } finally {
    if (btn) {
      btn.disabled = false;
      renderPhoneTgActionButton(Boolean(appState.profile.phone && appState.profile.phoneVerified));
    }
  }
}

async function checkTelegramPhoneVerificationNow(silent) {
  if (!phoneTgState.token) return;
  try {
    let res = null;
    if (authMeta.mode === 'supabase' && typeof window.__mathSpaceSupabasePollPhoneVerify === 'function') {
      res = await window.__mathSpaceSupabasePollPhoneVerify(phoneTgState.token);
    }
    if (!res || !res.ok) return;

    if (res.status === 'verified') {
      closeTelegramBotWindow();
      cancelTelegramPhoneVerification();
      try { window.focus(); } catch (_) {}
      if (res.user) {
        applyServerUser(res.user);
      } else {
        appState.profile.phone = res.phone || appState.profile.phone;
        appState.profile.phoneVerified = true;
        if (res.tgUsername) {
          appState.profile.tgUsername = res.tgUsername;
          appState.profile.tgVerified = true;
        }
      }
      renderProfileView();
      const verifiedMsg = appState.profile.tgVerified && appState.profile.tgUsername
        ? `✓ Telefon raqamingiz (${appState.profile.phone}) va Telegram username (@${appState.profile.tgUsername}) muvaffaqiyatli tasdiqlandi!`
        : `✓ Telefon raqamingiz (${appState.profile.phone}) Telegram orqali tasdiqlandi!`;
      setFeedback('pf-feedback', verifiedMsg, 'ok');
      return;
    }

    if (res.status === 'failed') {
      closeTelegramBotWindow();
      cancelTelegramPhoneVerification();
      try { window.focus(); } catch (_) {}
      const errMsg = res.errorMessage || 'Tasdiqlash bekor qilindi. Boshqa telefon raqami yoki boshqa Telegram username kiriting.';
      setFeedback('pf-feedback', '× ' + errMsg, 'error');
      return;
    }

    if (res.status === 'expired') {
      closeTelegramBotWindow();
      cancelTelegramPhoneVerification();
      setFeedback('pf-feedback', '⚠ Tasdiqlash muddati tugadi. Boshqa telefon raqami yoki Telegram username kiritib qaytadan urinib ko‘ring.', 'warn');
      return;
    }

    if (!silent) {
      setFeedback('pf-feedback', 'Hali tasdiqlanmadi. Telegram botda «📱 Telefon raqamimni yuborish» tugmasini bosing.', 'warn');
    }
  } catch (err) {
    // ignore transient errors
  }
}

async function simulateDevPhoneConfirm() {
  if (!phoneTgState.token || authMeta.mode !== 'server') return;
  const typedPhone = (document.getElementById('pf-phone') && document.getElementById('pf-phone').value) || '+998 90 123 45 67';
  const res = await apiFetch('/api/phone-tg/dev-confirm', {
    method: 'POST',
    body: { token: phoneTgState.token, phone: typedPhone }
  });
  if (res.ok && res.data && res.data.ok) {
    cancelTelegramPhoneVerification();
    if (res.data.user) applyServerUser(res.data.user);
    renderProfileView();
    setFeedback('pf-feedback', `✓ Sinov: telefon raqami (${appState.profile.phone}) tasdiqlandi!`, 'ok');
  }
}

function reportPhoneNotLinkedToTelegram() {
  closeTelegramBotWindow();
  cancelTelegramPhoneVerification();
  const ph = document.getElementById('pf-phone');
  if (ph) { ph.value = ''; ph.focus(); }
  setFeedback('pf-feedback', '× Tasdiqlash bekor qilindi. Kiritilgan telefon raqami Telegramga ulanmagan — iltimos, Telegramga ulangan telefon raqamini kiriting.', 'error');
}


// ---------- PRO & PREMIUM CUSTOM PROFILE AVATARS (10 VECTOR ICONS) ----------
const PRESET_AVATARS = [
  // 5 PRO AVATARS
  {
    id: 'pro-pi', tier: 'pro', name: 'Pi Master',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#06b6d4"/><stop offset="100%" stop-color="#2563eb"/></linearGradient></defs><rect width="120" height="120" rx="28" fill="url(#g1)"/><text x="60" y="78" text-anchor="middle" font-size="64" font-weight="800" fill="#ffffff" font-family="Georgia,serif">π</text></svg>'
  },
  {
    id: 'pro-sigma', tier: 'pro', name: 'Sigma Pro',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#10b981"/><stop offset="100%" stop-color="#0284c7"/></linearGradient></defs><rect width="120" height="120" rx="28" fill="url(#g2)"/><text x="60" y="80" text-anchor="middle" font-size="64" font-weight="800" fill="#ffffff" font-family="Georgia,serif">Σ</text></svg>'
  },
  {
    id: 'pro-prism', tier: 'pro', name: 'Geometr',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="g3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0ea5e9"/><stop offset="100%" stop-color="#6366f1"/></linearGradient></defs><rect width="120" height="120" rx="28" fill="url(#g3)"/><polygon points="60,22 96,88 24,88" fill="none" stroke="#ffffff" stroke-width="7" stroke-linejoin="round"/><circle cx="60" cy="68" r="9" fill="#34d399"/></svg>'
  },
  {
    id: 'pro-bolt', tier: 'pro', name: 'Tezkor Aql',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="g4" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#22d3ee"/><stop offset="100%" stop-color="#7c3aed"/></linearGradient></defs><rect width="120" height="120" rx="28" fill="url(#g4)"/><path d="M68 18L32 66h24l-6 36 38-50H64l4-34z" fill="#ffffff"/></svg>'
  },
  {
    id: 'pro-infinity', tier: 'pro', name: 'Cheksizlik',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="g5" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#14b8a6"/><stop offset="100%" stop-color="#4f46e5"/></linearGradient></defs><rect width="120" height="120" rx="28" fill="url(#g5)"/><text x="60" y="79" text-anchor="middle" font-size="68" font-weight="800" fill="#ffffff" font-family="system-ui,sans-serif">∞</text></svg>'
  },
  // 5 PREMIUM AVATARS
  {
    id: 'prem-crown', tier: 'premium', name: 'Oltin Toj',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="g6" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#7c3aed"/></linearGradient></defs><rect width="120" height="120" rx="28" fill="url(#g6)"/><path d="M24 82L18 42l22 18 20-26 20 26 22-18-6 40H24zm4 10h64v8H28v-8z" fill="#fef08a"/></svg>'
  },
  {
    id: 'prem-integral', tier: 'premium', name: 'Integral Lord',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="g7" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#db2777"/></linearGradient></defs><rect width="120" height="120" rx="28" fill="url(#g7)"/><text x="60" y="84" text-anchor="middle" font-size="72" font-weight="800" fill="#ffffff" font-family="Georgia,serif">∫</text></svg>'
  },
  {
    id: 'prem-atom', tier: 'premium', name: 'Kvant',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="g8" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f97316"/><stop offset="100%" stop-color="#6d28d9"/></linearGradient></defs><rect width="120" height="120" rx="28" fill="url(#g8)"/><ellipse cx="60" cy="60" rx="38" ry="15" fill="none" stroke="#fef08a" stroke-width="5" transform="rotate(30 60 60)"/><ellipse cx="60" cy="60" rx="38" ry="15" fill="none" stroke="#ffffff" stroke-width="5" transform="rotate(-30 60 60)"/><circle cx="60" cy="60" r="9" fill="#fef08a"/></svg>'
  },
  {
    id: 'prem-diamond', tier: 'premium', name: 'Olmos',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="g9" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#eab308"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect width="120" height="120" rx="28" fill="url(#g9)"/><polygon points="36,30 84,30 100,52 60,94 20,52" fill="none" stroke="#fde047" stroke-width="6" stroke-linejoin="round"/><line x1="20" y1="52" x2="100" y2="52" stroke="#fde047" stroke-width="4"/></svg>'
  },
  {
    id: 'prem-star', tier: 'premium', name: 'Olimpiada',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="g10" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f59e0b"/><stop offset="50%" stop-color="#ec4899"/><stop offset="100%" stop-color="#4f46e5"/></linearGradient></defs><rect width="120" height="120" rx="28" fill="url(#g10)"/><polygon points="60,20 71,45 98,48 77,66 83,93 60,79 37,93 43,66 22,48 49,45" fill="#fef9c3"/></svg>'
  }
];

function svgToDataUri(svg) {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

function renderProAvatarPicker() {
  const box = document.getElementById('pf-pro-avatar-grid');
  if (!box) return;
  const plan = typeof getEffectivePlan === 'function' ? getEffectivePlan() : 'free';
  const currentAvatar = (appState.profile && appState.profile.avatar) || '';

  box.innerHTML = PRESET_AVATARS.map(av => {
    const uri = svgToDataUri(av.svg);
    const unlocked = (av.tier === 'pro' && (plan === 'pro' || plan === 'premium')) || (av.tier === 'premium' && plan === 'premium');
    const selected = currentAvatar === uri;
    const tierBadge = av.tier === 'premium' ? '👑' : '⚡';
    return `
      <button type="button" onclick="selectPresetAvatar('${av.id}')" title="${esc(av.name)} (${av.tier.toUpperCase()})"
        class="relative group rounded-xl p-1.5 border transition flex flex-col items-center gap-1 ${selected ? 'border-emerald-400 bg-emerald-500/15' : (unlocked ? 'border-slate-700 hover:border-cyan-400 bg-slate-900/80' : 'border-slate-800 bg-slate-950/70 opacity-75 hover:opacity-100')}">
        <div class="relative w-12 h-12 rounded-lg overflow-hidden">
          <img src="${uri}" alt="${esc(av.name)}" class="w-full h-full object-cover" />
          ${!unlocked ? '<div class="absolute inset-0 bg-slate-950/60 flex items-center justify-center text-xs">🔒</div>' : ''}
        </div>
        <span class="text-[10px] font-semibold text-slate-300 truncate max-w-[60px]">${tierBadge} ${esc(av.name)}</span>
      </button>
    `;
  }).join('');
}

async function selectPresetAvatar(avatarId) {
  const av = PRESET_AVATARS.find(x => x.id === avatarId);
  if (!av) return;
  const plan = typeof getEffectivePlan === 'function' ? getEffectivePlan() : 'free';
  const unlocked = (av.tier === 'pro' && (plan === 'pro' || plan === 'premium')) || (av.tier === 'premium' && plan === 'premium');
  if (!unlocked) {
    if (typeof openPricingModal === 'function') openPricingModal(av.tier);
    return;
  }
  const uri = svgToDataUri(av.svg);
  if (!appState.profile) appState.profile = blankProfile();
  appState.profile.avatar = uri;
  if (typeof renderProfileHero === 'function') renderProfileHero();
  if (typeof updateProfileBadges === 'function') updateProfileBadges();
  renderProAvatarPicker();
  if (authMeta.mode === 'supabase' && authMeta.authenticated && typeof window.__mathSpaceSupabaseSaveProfile === 'function') {
    await window.__mathSpaceSupabaseSaveProfile({
      fullName: appState.profile.fullName,
      avatar: uri
    });
  } else if (typeof saveLocalProfileToStorage === 'function') {
    saveLocalProfileToStorage();
  }
  if (typeof setFeedback === 'function') {
    setFeedback('pf-feedback', `✓ «${av.name}» maxsus profil ikonkasi o‘rnatildi!`, 'success');
  }
}
