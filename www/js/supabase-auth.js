/* MathSpace v18 — Pure JS Supabase Auth + PostgreSQL + Telegram Tasdiqlash (file:// va https:// da ishlaydi) */
(function () {
  function translateSupabaseError(err) {
    const msg = String((err && err.message) || err || '').toLowerCase();
    if (msg.includes('user already registered') || msg.includes('already been registered')) {
      return "Bu email allaqachon ro‘yxatdan o‘tgan. 'Kirish' bo‘limidan foydalaning.";
    }
    if (msg.includes('invalid login credentials')) {
      return "Email yoki parol noto‘g‘ri.";
    }
    if (msg.includes('email not confirmed')) {
      return "Emailingiz hali tasdiqlanmagan. Pochtadagi (yoki Spam papkasidagi) tasdiqlash havolasini bosing.";
    }
    if (msg.includes('password should be at least')) {
      return "Parol kamida 6 ta belgidan iborat bo‘lishi kerak.";
    }
    if (msg.includes('invalid email') || msg.includes('unable to validate email')) {
      return "Email manzil formati noto‘g‘ri.";
    }
    if (msg.includes('rate limit') || msg.includes('for security purposes') || msg.includes('too many requests')) {
      return "Juda ko‘p so‘rov yuborildi. Biroz kutib (1 daqiqa) qayta urinib ko‘ring.";
    }
    if (msg.includes('tg_contact_verifications') && (msg.includes('could not find the table') || msg.includes('does not exist') || msg.includes('42p01'))) {
      return "Bazada tg_contact_verifications jadvali topilmadi. supabase_setup.sql skriptini Supabase SQL Editor da ishga tushiring.";
    }
    if (msg.includes('failed to fetch') || msg.includes('network')) {
      return "Internet aloqasi yo‘q yoki Supabase serveriga ulanib bo‘lmadi.";
    }
    return (err && err.message) ? `Xatolik: ${err.message}` : "Noma’lum xatolik yuz berdi.";
  }

  function getRedirectUrl() {
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
      return window.location.origin + (window.location.pathname || '/') + '?email_confirmed=1';
    }
    return undefined;
  }

  function randomHex(byteLen) {
    const arr = new Uint8Array(byteLen);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(arr);
    } else {
      for (let i = 0; i < byteLen; i++) arr[i] = Math.floor(Math.random() * 256);
    }
    return Array.from(arr, b => b.toString(16).padStart(2, '0')).join('');
  }

  function buildUserObject(authUser, profileRow) {
    const r = profileRow || {};
    const meta = (authUser && authUser.user_metadata) || {};
    const emailVerified = Boolean(authUser && (authUser.email_confirmed_at || authUser.confirmed_at));
    const tgVerified = Boolean(r.tg_verified && r.tg_username);
    const phoneVerified = Boolean(r.phone_verified && r.phone);
    return {
      id: (authUser && authUser.id) || r.id || '',
      fullName: String(r.full_name || meta.full_name || ''),
      email: String((authUser && authUser.email) || r.email || ''),
      emailVerified,
      emailVerifiedAt: (authUser && (authUser.email_confirmed_at || authUser.confirmed_at)) || null,
      tgUsername: tgVerified ? String(r.tg_username || '') : '',
      tgVerified,
      tgSource: tgVerified ? 'bot' : '',
      phone: phoneVerified ? String(r.phone || '') : '',
      phoneVerified,
      phoneVerifiedAt: phoneVerified ? (r.phone_verified_at || null) : null,
      avatar: String(r.avatar || ''),
      plan: String(r.plan || 'free').toLowerCase(),
      planExpiresAt: r.plan_expires_at || null,
      isAdmin: Boolean(r.is_admin),
      completed: Array.isArray(r.completed) ? r.completed : [],
      studySteps: (r.study_steps && typeof r.study_steps === 'object') ? r.study_steps : {},
      quizAttempts: Number(r.quiz_attempts) || 0,
      quizBestPct: Number(r.quiz_best_pct) || 0,
      createdAt: r.created_at || (authUser && authUser.created_at) || new Date().toISOString(),
      updatedAt: r.updated_at || new Date().toISOString()
    };
  }

  let _resolveInit = null;
  window.__mathSpaceSupabaseInitPromise = new Promise((resolve) => {
    _resolveInit = resolve;
  });

  async function initMathSpaceSupabase() {
    const url = String(window.MATHSPACE_SUPABASE_URL || '').trim();
    const anonKey = String(window.MATHSPACE_SUPABASE_ANON_KEY || '').trim();
    const sbLib = window.supabase;

    if (!sbLib || typeof sbLib.createClient !== 'function' || !url || !anonKey || !/^https?:\/\//i.test(url)) {
      window.__mathSpaceSupabaseReady = false;
      if (_resolveInit) _resolveInit(false);
      return;
    }

    try {
      const supabase = sbLib.createClient(url, anonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true
        }
      });

      window.__mathSpaceSupabaseReady = true;
      if (typeof authMeta !== 'undefined') {
        authMeta.mode = 'supabase';
      }

      async function fetchOrCreateProfileRow(authUser) {
        if (!authUser) return null;
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authUser.id)
          .maybeSingle();

        if (!error && data) return data;

        const meta = authUser.user_metadata || {};
        const nowIso = new Date().toISOString();
        const row = {
          id: authUser.id,
          full_name: String(meta.full_name || ''),
          email: String(authUser.email || ''),
          tg_username: '',
          tg_verified: false,
          phone: '',
          phone_verified: false,
          avatar: '',
          completed: Array.isArray(meta.guest_completed) ? meta.guest_completed : [],
          study_steps: (meta.guest_study_steps && typeof meta.guest_study_steps === 'object') ? meta.guest_study_steps : {},
          quiz_attempts: Number(meta.guest_quiz_attempts) || 0,
          quiz_best_pct: Number(meta.guest_quiz_best_pct) || 0,
          updated_at: nowIso
        };
        const up = await supabase.from('profiles').upsert(row, { onConflict: 'id' }).select('*').maybeSingle();
        return (up && up.data) ? up.data : row;
      }

      async function syncActiveUser(authUser) {
        if (!authUser) return;
        const isEmailVerified = Boolean(authUser.email_confirmed_at || authUser.confirmed_at);
        if (!isEmailVerified) {
          try { await supabase.auth.signOut(); } catch (_) {}
          return;
        }
        try {
          const row = await fetchOrCreateProfileRow(authUser);
          const userObj = buildUserObject(authUser, row);
          if (typeof applyServerUser === 'function') {
            applyServerUser(userObj);
            authMeta.mode = 'supabase';
            authMeta.syncStatus = 'saved';
            if (typeof updateProgressUI === 'function') updateProgressUI();
            if (typeof renderSidebarSections === 'function') renderSidebarSections();
            if (typeof applyFilters === 'function') applyFilters();
            if (typeof renderProfileView === 'function') renderProfileView();
          }
        } catch (err) {
          // ignore transient read error
        }
      }

      const rawHref = window.location.href;
      const isFromEmailLink = rawHref.includes('email_confirmed=1')
        || rawHref.includes('type=signup')
        || rawHref.includes('type=email_change')
        || rawHref.includes('access_token=')
        || rawHref.includes('code=');

      const TAB_ID = randomHex(6);
      const AUTH_CHANNEL_NAME = 'mathspace_auth_sync_v1';
      let authChannel = null;
      try {
        if (typeof BroadcastChannel !== 'undefined') {
          authChannel = new BroadcastChannel(AUTH_CHANNEL_NAME);
        }
      } catch (_) {}

      async function handleOldTabEmailVerified() {
        // Yangi tasdiqlangan oyna ochildi -> eski oynani yopishga harakat qilamiz
        try { window.open('', '_self'); } catch (_) {}
        try { window.close(); } catch (_) {}

        // Agar brauzer qo'lda ochilgan eski oynani yopishga ruxsat bermasa, uni yangilab qo'yamiz
        setTimeout(async () => {
          if (window.closed) return;
          try {
            const { data } = await supabase.auth.getSession();
            if (data && data.session && data.session.user) {
              await syncActiveUser(data.session.user);
              if (typeof switchView === 'function') switchView('profile');
              if (typeof setFeedback === 'function') {
                setFeedback('pf-feedback', '✓ Emailingiz muvaffaqiyatli tasdiqlandi! (Yangi oynada profil ochildi)', 'ok');
              }
            }
          } catch (_) {}
        }, 250);
      }

      if (authChannel) {
        authChannel.onmessage = async (ev) => {
          const msg = ev && ev.data;
          if (!msg || typeof msg !== 'object') return;
          if (msg.type === 'EMAIL_VERIFIED_PING' && msg.sender !== TAB_ID) {
            await handleOldTabEmailVerified();
          }
        };
      }

      window.addEventListener('storage', (ev) => {
        if (ev.key === 'mathspace_email_verified_ping' && ev.newValue) {
          handleOldTabEmailVerified();
        }
      });

      function notifyOtherTabsAndCleanUrl() {
        if (!isFromEmailLink) return;
        try {
          if (window.location.protocol !== 'file:' && window.history && window.history.replaceState) {
            window.history.replaceState({}, document.title, (window.location.pathname || '/') + '#profile');
          }
        } catch (_) {}
        try {
          localStorage.setItem('mathspace_email_verified_ping', TAB_ID + ':' + Date.now());
        } catch (_) {}
        if (authChannel) {
          try { authChannel.postMessage({ type: 'EMAIL_VERIFIED_PING', sender: TAB_ID }); } catch (_) {}
        }
      }

      const { data: sessionData } = await supabase.auth.getSession();
      if (sessionData && sessionData.session && sessionData.session.user) {
        await syncActiveUser(sessionData.session.user);
        if (isFromEmailLink) {
          notifyOtherTabsAndCleanUrl();
          if (typeof switchView === 'function') switchView('profile');
          if (typeof setFeedback === 'function') {
            setFeedback('pf-feedback', '✓ Emailingiz muvaffaqiyatli tasdiqlandi!', 'ok');
          }
        }
      }

      supabase.auth.onAuthStateChange(async (event, session) => {
        if ((event === 'SIGNED_IN' || event === 'USER_UPDATED' || event === 'TOKEN_REFRESHED') && session && session.user) {
          await syncActiveUser(session.user);
          if (isFromEmailLink && (event === 'SIGNED_IN' || event === 'USER_UPDATED')) {
            notifyOtherTabsAndCleanUrl();
            if (typeof switchView === 'function') switchView('profile');
            if (typeof setFeedback === 'function') {
              setFeedback('pf-feedback', '✓ Emailingiz muvaffaqiyatli tasdiqlandi!', 'ok');
            }
          }
        }
      });

      if (_resolveInit) _resolveInit(true);

      // ---------- PUBLIC BRIDGE METHODS ----------
      window.__mathSpaceSupabaseAuth = async (mode, payload) => {
        try {
          if (mode === 'register') {
            const guest = payload.guestProgress || {};
            const { data, error } = await supabase.auth.signUp({
              email: payload.email,
              password: payload.password,
              options: {
                emailRedirectTo: getRedirectUrl(),
                data: {
                  full_name: payload.fullName || '',
                  tg_username: '',
                  phone: '',
                  guest_completed: Array.isArray(guest.completed) ? guest.completed : [],
                  guest_study_steps: (guest.studySteps && typeof guest.studySteps === 'object') ? guest.studySteps : {},
                  guest_quiz_attempts: Number(guest.quizAttempts) || 0,
                  guest_quiz_best_pct: Number(guest.quizBestPct) || 0
                }
              }
            });
            if (error) return { ok: false, error: translateSupabaseError(error) };

            if (data && data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
              return { ok: false, error: "Bu email allaqachon ro‘yxatdan o‘tgan. 'Kirish' bo‘limidan foydalaning." };
            }

            const emailConfirmedNow = Boolean(data && data.user && (data.user.email_confirmed_at || data.user.confirmed_at));
            if (!data || !data.session || !emailConfirmedNow) {
              if (data && data.session) {
                try { await supabase.auth.signOut(); } catch (_) {}
              }
              return {
                ok: true,
                needsEmailConfirm: true,
                email: payload.email,
                message: `✓ Ro‘yxatdan o‘tdingiz! ${payload.email} manziliga tasdiqlash havolasi yuborildi. Avval havolani bosib emailni tasdiqlang, so‘ng tizimga kiring.`
              };
            }

            const row = await fetchOrCreateProfileRow(data.user);
            return {
              ok: true,
              needsEmailConfirm: false,
              user: buildUserObject(data.user, row),
              message: `✓ Xush kelibsiz, ${payload.fullName || payload.email}!`
            };
          } else {
            const { data, error } = await supabase.auth.signInWithPassword({
              email: payload.email,
              password: payload.password
            });
            if (error) return { ok: false, error: translateSupabaseError(error) };
            const emailConfirmed = Boolean(data && data.user && (data.user.email_confirmed_at || data.user.confirmed_at));
            if (!emailConfirmed) {
              try { await supabase.auth.signOut(); } catch (_) {}
              return {
                ok: false,
                needsEmailConfirm: true,
                email: payload.email,
                error: "Emailingiz hali tasdiqlanmagan. Avval pochtadagi (yoki Spam papkasidagi) tasdiqlash havolasini bosing."
              };
            }
            const row = await fetchOrCreateProfileRow(data.user);
            const userObj = buildUserObject(data.user, row);
            return {
              ok: true,
              user: userObj,
              message: `✓ Xush kelibsiz, ${userObj.fullName || userObj.email}!`
            };
          }
        } catch (err) {
          return { ok: false, error: translateSupabaseError(err) };
        }
      };

      window.__mathSpaceSupabaseResend = async (emailOverride) => {
        try {
          let targetEmail = String(emailOverride || '').trim().toLowerCase();
          if (!targetEmail) {
            const { data } = await supabase.auth.getUser();
            targetEmail = data && data.user ? data.user.email : '';
          }
          if (!targetEmail) return { ok: false, error: "Email manzili topilmadi." };
          const { error } = await supabase.auth.resend({
            type: 'signup',
            email: targetEmail,
            options: { emailRedirectTo: getRedirectUrl() }
          });
          if (error) return { ok: false, error: translateSupabaseError(error) };
          return {
            ok: true,
            alreadyVerified: false,
            message: `✓ Yangi tasdiqlash havolasi ${targetEmail} manziliga yuborildi.`
          };
        } catch (err) {
          return { ok: false, error: translateSupabaseError(err) };
        }
      };

      window.__mathSpaceSupabaseCheckVerify = async () => {
        try {
          const { data, error } = await supabase.auth.getUser();
          if (error || !data || !data.user) {
            return { ok: false, error: "Avval tizimga kiring." };
          }
          const row = await fetchOrCreateProfileRow(data.user);
          const userObj = buildUserObject(data.user, row);
          return { ok: true, verified: userObj.emailVerified, user: userObj };
        } catch (err) {
          return { ok: false, error: translateSupabaseError(err) };
        }
      };

      window.__mathSpaceSupabaseStartPhoneVerify = async (botUsernameOverride, opts) => {
        try {
          const { data: sData } = await supabase.auth.getSession();
          const session = sData && sData.session;
          const user = session && session.user;
          if (!user) return { ok: false, error: "Avval tizimga kiring." };

          const botUsername = String(botUsernameOverride || window.MATHSPACE_TELEGRAM_BOT_USERNAME || '')
            .trim()
            .replace(/^@+/, '');

          if (!botUsername) {
            return {
              ok: false,
              error: "Telegram bot username kiritilmagan. js/supabase-config.js faylida MATHSPACE_TELEGRAM_BOT_USERNAME ni kiriting."
            };
          }

          const token = 'ph_' + randomHex(12);
          const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

          const { error } = await supabase.from('tg_contact_verifications').insert({
            token,
            user_id: user.id,
            status: 'pending',
            expected_phone: (opts && opts.expectedPhone) ? String(opts.expectedPhone) : '',
            expected_tg_username: (opts && opts.expectedTgUsername) ? String(opts.expectedTgUsername) : '',
            expires_at: expiresAt
          });
          if (error) return { ok: false, error: translateSupabaseError(error) };

          return {
            ok: true,
            token,
            botUsername,
            botStartUrl: `https://t.me/${encodeURIComponent(botUsername)}?start=${encodeURIComponent(token)}`
          };
        } catch (err) {
          return { ok: false, error: translateSupabaseError(err) };
        }
      };

      window.__mathSpaceSupabasePollPhoneVerify = async (token) => {
        try {
          if (!token) return { ok: false, error: "Token topilmadi." };
          const { data, error } = await supabase
            .from('tg_contact_verifications')
            .select('*')
            .eq('token', token)
            .maybeSingle();

          if (error) return { ok: false, error: translateSupabaseError(error) };
          if (!data) return { ok: false, error: "Tasdiqlash sessiyasi topilmadi." };

          const expired = data.expires_at && new Date(data.expires_at).getTime() <= Date.now();
          if (data.status === 'verified') {
            const { data: uData } = await supabase.auth.getUser();
            const user = uData && uData.user;
            const row = user ? await fetchOrCreateProfileRow(user) : null;
            return {
              ok: true,
              status: 'verified',
              phone: data.phone || '',
              tgUsername: data.tg_username || '',
              user: user ? buildUserObject(user, row) : null
            };
          }
          if (data.status === 'failed') {
            return {
              ok: true,
              status: 'failed',
              errorMessage: data.error_message || ''
            };
          }
          return {
            ok: true,
            status: expired ? 'expired' : (data.status || 'pending'),
            expired
          };
        } catch (err) {
          return { ok: false, error: translateSupabaseError(err) };
        }
      };

      window.__mathSpaceSupabaseSaveProfile = async (patch) => {
        try {
          const { data: uData } = await supabase.auth.getUser();
          const user = uData && uData.user;
          if (!user) return { ok: false, error: "Avval tizimga kiring." };

          const existing = await fetchOrCreateProfileRow(user);
          const nowIso = new Date().toISOString();
          const newEmail = String(patch.email || user.email || '').trim().toLowerCase();
          const emailChanged = newEmail && newEmail !== String(user.email || '').toLowerCase();

          if (emailChanged) {
            const { error: emErr } = await supabase.auth.updateUser(
              { email: newEmail },
              { emailRedirectTo: getRedirectUrl() }
            );
            if (emErr) return { ok: false, error: translateSupabaseError(emErr) };
          }

          const prevPhoneVerified = Boolean(existing && existing.phone_verified && existing.phone);
          const prevPhoneDigits = String((existing && existing.phone) || '').replace(/\D/g, '');
          const reqPhoneDigits = String(patch.phone || '').replace(/\D/g, '');
          let finalPhone = prevPhoneVerified ? String(existing.phone || '') : '';
          let finalPhoneVerified = prevPhoneVerified;
          let finalPhoneVerifiedAt = prevPhoneVerified ? (existing.phone_verified_at || null) : null;
          let skippedUnverifiedPhone = false;
          if (!reqPhoneDigits) {
            finalPhone = '';
            finalPhoneVerified = false;
            finalPhoneVerifiedAt = null;
          } else if (!prevPhoneVerified || reqPhoneDigits !== prevPhoneDigits) {
            skippedUnverifiedPhone = true;
          }

          const prevTgVerified = Boolean(existing && existing.tg_verified && existing.tg_username);
          const prevTg = String((existing && existing.tg_username) || '').toLowerCase();
          const reqTg = String(patch.tgUsername || '').trim().toLowerCase();
          let finalTg = prevTgVerified ? String(existing.tg_username || '') : '';
          let finalTgVerified = prevTgVerified;
          let skippedUnverifiedTg = false;
          if (!reqTg) {
            finalTg = '';
            finalTgVerified = false;
          } else if (!prevTgVerified || reqTg !== prevTg) {
            skippedUnverifiedTg = true;
          }

          const updateRow = {
            id: user.id,
            full_name: patch.fullName || '',
            email: emailChanged ? newEmail : (user.email || ''),
            tg_username: finalTg,
            tg_verified: finalTgVerified,
            phone: finalPhone,
            phone_verified: finalPhoneVerified,
            phone_verified_at: finalPhoneVerifiedAt,
            updated_at: nowIso
          };
          const { data: savedRow, error: dbErr } = await supabase
            .from('profiles')
            .upsert(updateRow, { onConflict: 'id' })
            .select('*')
            .maybeSingle();

          if (dbErr) return { ok: false, error: translateSupabaseError(dbErr) };
          return {
            ok: true,
            emailChanged,
            skippedUnverifiedPhone,
            skippedUnverifiedTg,
            user: buildUserObject(user, savedRow || updateRow)
          };
        } catch (err) {
          return { ok: false, error: translateSupabaseError(err) };
        }
      };

      window.__mathSpaceSupabaseSaveAvatar = async (avatar) => {
        try {
          const { data: uData } = await supabase.auth.getUser();
          const user = uData && uData.user;
          if (!user) return { ok: false, error: "Avval tizimga kiring." };
          const nowIso = new Date().toISOString();
          const { data: savedRow, error } = await supabase
            .from('profiles')
            .upsert({ id: user.id, email: user.email || '', avatar: avatar || '', updated_at: nowIso }, { onConflict: 'id' })
            .select('*')
            .maybeSingle();
          if (error) return { ok: false, error: translateSupabaseError(error) };
          return { ok: true, user: buildUserObject(user, savedRow) };
        } catch (err) {
          return { ok: false, error: translateSupabaseError(err) };
        }
      };

      window.__mathSpaceSupabaseSaveProgress = async (progress) => {
        try {
          const { data: uData } = await supabase.auth.getUser();
          const user = uData && uData.user;
          if (!user) return { ok: false, error: "Avval tizimga kiring." };
          const nowIso = new Date().toISOString();
          const { error } = await supabase
            .from('profiles')
            .upsert({
              id: user.id,
              email: user.email || '',
              completed: Array.isArray(progress.completed) ? progress.completed : [],
              study_steps: (progress.studySteps && typeof progress.studySteps === 'object') ? progress.studySteps : {},
              quiz_attempts: Number(progress.quizAttempts) || 0,
              quiz_best_pct: Number(progress.quizBestPct) || 0,
              updated_at: nowIso
            }, { onConflict: 'id' });
          if (error) return { ok: false, error: translateSupabaseError(error) };
          return { ok: true, updatedAt: nowIso };
        } catch (err) {
          return { ok: false, error: translateSupabaseError(err) };
        }
      };

      window.__mathSpaceSupabaseDelete = async (password) => {
        try {
          const { data: uData } = await supabase.auth.getUser();
          const user = uData && uData.user;
          if (!user || !user.email) return { ok: false, error: "Avval tizimga kiring." };

          const { error: pwErr } = await supabase.auth.signInWithPassword({
            email: user.email,
            password
          });
          if (pwErr) return { ok: false, error: "Parol noto‘g‘ri." };

          const { error: rpcErr } = await supabase.rpc('delete_my_account');
          if (rpcErr) {
            await supabase.from('profiles').delete().eq('id', user.id);
          }
          await supabase.auth.signOut();
          return { ok: true };
        } catch (err) {
          return { ok: false, error: translateSupabaseError(err) };
        }
      };

      window.__mathSpaceSupabaseCreatePayment = async ({ plan, months, cycle, amountUzs }) => {
        try {
          const { data: uData } = await supabase.auth.getUser();
          const user = uData && uData.user;
          if (!user) return { ok: false, error: "To‘lov qilish uchun avval hisobingizga kiring." };

          // 1) Faol obunasi bor-yo'qligini serverdan tekshirish
          const { data: prof } = await supabase
            .from('profiles')
            .select('plan, plan_expires_at')
            .eq('id', user.id)
            .maybeSingle();

          if (prof && (prof.plan === 'pro' || prof.plan === 'premium') && prof.plan_expires_at) {
            const expMs = new Date(prof.plan_expires_at).getTime();
            if (!isNaN(expMs) && expMs > Date.now()) {
              const d = new Date(prof.plan_expires_at);
              const pad = x => String(x).padStart(2, '0');
              const expStr = `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
              const pName = prof.plan === 'premium' ? 'Premium' : 'Pro';
              return {
                ok: false,
                error: `Sizda ${pName} obunasi ${expStr} gacha faol. Joriy obuna tugamaguncha qayta to‘lov qilish yoki boshqa tarifga o‘tish mumkin emas.`
              };
            }
          }

          // 2) Tekshiruvda turgan eski chek borligini tekshirish
          const { data: waiting } = await supabase
            .from('payment_requests')
            .select('token')
            .eq('user_id', user.id)
            .eq('status', 'awaiting_admin')
            .limit(1);

          if (waiting && waiting.length > 0) {
            return {
              ok: false,
              error: "Sizning oldingi to‘lov chekingiz hali admin tekshiruvida. Tasdiqlanishini kuting."
            };
          }

          const safeMonths = Math.max(1, Math.min(24, Math.round(Number(months) || (cycle === 'yearly' ? 12 : 1))));
          const safeCycle = safeMonths >= 12 ? 'yearly' : 'monthly';
          const token = randomHex(12);

          const { error } = await supabase.from('payment_requests').insert({
            token,
            user_id: user.id,
            plan: plan === 'premium' ? 'premium' : 'pro',
            cycle: safeCycle,
            months: safeMonths,
            amount_uzs: Number(amountUzs) || 29000,
            status: 'pending'
          });
          if (error) return { ok: false, error: translateSupabaseError(error) };
          const botUser = String(window.MATHSPACE_TELEGRAM_BOT_USERNAME || '').replace(/^@+/, '').trim();
          const deepLink = botUser ? `https://t.me/${botUser}?start=pay_${token}` : '';
          return { ok: true, token, deepLink };
        } catch (err) {
          return { ok: false, error: translateSupabaseError(err) };
        }
      };

      window.__mathSpaceSupabaseCheckPayment = async (token) => {
        try {
          if (!token) return { ok: false };
          const { data, error } = await supabase
            .from('payment_requests')
            .select('status, plan, cycle, approved_at')
            .eq('token', token)
            .maybeSingle();
          if (error || !data) return { ok: false };
          return { ok: true, status: data.status, plan: data.plan, cycle: data.cycle, approvedAt: data.approved_at };
        } catch (_) {
          return { ok: false };
        }
      };

      window.__mathSpaceSupabaseRefreshPlan = async () => {
        try {
          const { data: uData } = await supabase.auth.getUser();
          const user = uData && uData.user;
          if (!user) return { ok: false };
          const { data: prof, error } = await supabase
            .from('profiles')
            .select('plan, plan_expires_at')
            .eq('id', user.id)
            .maybeSingle();
          if (error || !prof) return { ok: false };
          return { ok: true, plan: String(prof.plan || 'free').toLowerCase(), planExpiresAt: prof.plan_expires_at || null };
        } catch (_) {
          return { ok: false };
        }
      };

      window.__mathSpaceSupabaseListBooks = async () => {
        try {
          const { data, error } = await supabase
            .from('books')
            .select('*')
            .order('created_at', { ascending: false });
          if (error) return { ok: false, error: translateSupabaseError(error), books: [] };
          return { ok: true, books: Array.isArray(data) ? data : [] };
        } catch (err) {
          return { ok: false, error: translateSupabaseError(err), books: [] };
        }
      };

      window.__mathSpaceSupabaseSaveBook = async (payload) => {
        try {
          const row = {
            title: String(payload.title || '').trim(),
            subtitle: String(payload.subtitle || '').trim(),
            author: String(payload.author || 'MathSpace').trim(),
            category: String(payload.category || 'Algebra').trim(),
            pages: Math.max(0, Math.round(Number(payload.pages) || 0)),
            badge: String(payload.badge || 'SOVG‘A').trim(),
            cover_url: String(payload.coverUrl || '').trim(),
            file_url: String(payload.fileUrl || '').trim(),
            updated_at: new Date().toISOString()
          };
          if (!row.title || !row.file_url) {
            return { ok: false, error: 'Kitob nomi va fayl havolasi majburiy.' };
          }
          if (payload.id) {
            const { data, error } = await supabase
              .from('books')
              .update(row)
              .eq('id', payload.id)
              .select()
              .maybeSingle();
            if (error) return { ok: false, error: translateSupabaseError(error) };
            return { ok: true, book: data };
          } else {
            const { data, error } = await supabase
              .from('books')
              .insert(row)
              .select()
              .maybeSingle();
            if (error) return { ok: false, error: translateSupabaseError(error) };
            return { ok: true, book: data };
          }
        } catch (err) {
          return { ok: false, error: translateSupabaseError(err) };
        }
      };

      window.__mathSpaceSupabaseDeleteBook = async (bookId) => {
        try {
          const { error } = await supabase.from('books').delete().eq('id', bookId);
          if (error) return { ok: false, error: translateSupabaseError(error) };
          return { ok: true };
        } catch (err) {
          return { ok: false, error: translateSupabaseError(err) };
        }
      };

      window.__mathSpaceSupabaseUploadBookFile = async (file, folder) => {
        try {
          if (!file) return { ok: false, error: 'Fayl tanlanmadi.' };
          const ext = (file.name.split('.').pop() || 'pdf').toLowerCase().replace(/[^a-z0-9]/g, '');
          const safeName = `${folder || 'files'}/${Date.now()}_${randomHex(5)}.${ext}`;
          const { error: upErr } = await supabase.storage
            .from('books')
            .upload(safeName, file, { upsert: true, contentType: file.type || undefined });
          if (upErr) {
            return {
              ok: false,
              error: `Yuklashda xato: ${upErr.message}. Supabase Storage’da «books» (Public) bucket yaratilganini tekshiring yoki Google Drive havolasini kiriting.`
            };
          }
          const { data: pub } = supabase.storage.from('books').getPublicUrl(safeName);
          return { ok: true, url: pub && pub.publicUrl ? pub.publicUrl : '' };
        } catch (err) {
          return { ok: false, error: translateSupabaseError(err) };
        }
      };

      window.__mathSpaceSupabaseLogout = async () => {
        try { await supabase.auth.signOut(); } catch (_) {}
      };
    } catch (err) {
      window.__mathSpaceSupabaseReady = false;
      if (_resolveInit) _resolveInit(false);
    }
  }

  initMathSpaceSupabase();
})();
