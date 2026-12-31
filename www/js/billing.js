/* MathSpace v23 — Pro & Premium Tariflar + Muddat Tanlash (oylar) + Faol Obuna Himoyasi + Telegram To'lov */
(function () {
  const BILLING_PLANS = {
    pro: {
      id: 'pro',
      name: 'Pro',
      tagline: 'Chuqurroq tushuntirishlar, 2× misollar va maxsus ikonkalar',
      monthly: 29000,
      accent: 'cyan',
      badge: 'OMMABOP',
      features: [
        'Barcha 1 560 ta mavzuda kengaytirilgan Pro tushuntirishlar',
        'Har bir mavzuda 2× ko‘p misol (200 ta) va 2× masala (200 ta)',
        'Pro obunachilar uchun 5 ta maxsus profil ikonkasi',
        'O‘rta darajani tugatganda rasmiy Pro sertifikat',
        'Cheksiz Tezkor Testlar va bulutda sinxronlash',
        'Profil yonida ⚡ PRO nishoni'
      ]
    },
    premium: {
      id: 'premium',
      name: 'Premium',
      tagline: 'Pro imkoniyatlari + professional uzun ma’ruzalar, 3× misollar va sovg‘a kitoblar',
      monthly: 59000,
      accent: 'amber',
      badge: '👑 ENG TO‘LIQ',
      features: [
        'Pro tarifidagi barcha imkoniyatlar to‘liq ochiq (Pro tahlil, Pro ikonkalar, O‘rta sertifikat)',
        'Barcha 1 560 ta mavzuda professional, uzun akademik monografiya',
        'Har bir mavzuda 3× ko‘p misol (300 ta) va 3× masala (300 ta)',
        'Sovg‘a «Kitoblar» bo‘limi — 6 ta kitobni o‘qish va yuklab olish',
        'Premium + Pro uchun jami 10 ta maxsus profil ikonkasi',
        'Barcha darajalar (Boshlang‘ich, O‘rta va Yuqori) uchun rasmiy sertifikatlar'
      ]
    }
  };

  const billingState = {
    months: 1, // 1..24 oy
    selectedPlan: 'pro',
    step: 'plans',
    activeToken: '',
    awaitingPayment: false,
    pollTimer: null
  };

  function formatUZS(num) {
    return Number(num || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' so‘m';
  }

  function formatDateUz(iso) {
    if (!iso) return '';
    try {
      const d = new Date(iso);
      if (isNaN(d.getTime())) return '';
      const pad = x => String(x).padStart(2, '0');
      return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
    } catch (_) {
      return '';
    }
  }

  function getDiscountPct(months) {
    if (months >= 12) return 20;
    if (months >= 6) return 15;
    if (months >= 3) return 10;
    return 0;
  }

  function calcPlanPricing(planId, months) {
    const plan = BILLING_PLANS[planId] || BILLING_PLANS.pro;
    const m = Math.max(1, Math.min(24, Math.round(Number(months) || 1)));
    const discountPct = getDiscountPct(m);
    const rawTotal = plan.monthly * m;
    const total = Math.round((rawTotal * (100 - discountPct)) / 100 / 1000) * 1000;
    const perMonth = Math.round(total / m / 1000) * 1000;
    const saved = Math.max(0, rawTotal - total);
    return { months: m, discountPct, rawTotal, total, perMonth, saved };
  }

  function getActivePaidSubscription() {
    const plan = typeof getEffectivePlan === 'function' ? getEffectivePlan() : 'free';
    if (plan !== 'pro' && plan !== 'premium') return null;
    const expIso = appState.profile && appState.profile.planExpiresAt;
    let daysLeft = 0;
    let expiresText = '';
    if (expIso) {
      const expMs = new Date(expIso).getTime();
      if (!isNaN(expMs)) {
        daysLeft = Math.max(1, Math.ceil((expMs - Date.now()) / (24 * 60 * 60 * 1000)));
        expiresText = formatDateUz(expIso);
      }
    }
    return {
      plan,
      planLabel: plan === 'premium' ? 'Premium 👑' : 'Pro ⚡',
      expiresIso: expIso || null,
      expiresText,
      daysLeft
    };
  }

  function stopPaymentPolling() {
    if (billingState.pollTimer) {
      clearInterval(billingState.pollTimer);
      billingState.pollTimer = null;
    }
  }

  function updatePricingCardsUI() {
    const m = billingState.months;
    const activeSub = getActivePaidSubscription();

    // Preset duration pills
    [1, 3, 6, 12].forEach(preset => {
      const btn = document.getElementById(`bill-dur-${preset}`);
      if (!btn) return;
      const isSelected = m === preset;
      btn.className = isSelected
        ? 'px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold bg-cyan-500/20 text-cyan-200 border border-cyan-500/45 transition flex items-center gap-1.5'
        : 'px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold text-slate-400 hover:text-white border border-transparent transition flex items-center gap-1.5';
    });

    const customLbl = document.getElementById('bill-custom-months-label');
    if (customLbl) customLbl.textContent = `${m} oy`;

    const proP = calcPlanPricing('pro', m);
    const premP = calcPlanPricing('premium', m);

    const proPriceEl = document.getElementById('bill-price-pro');
    const proSubEl = document.getElementById('bill-sub-pro');
    const premPriceEl = document.getElementById('bill-price-premium');
    const premSubEl = document.getElementById('bill-sub-premium');

    if (proPriceEl) proPriceEl.textContent = formatUZS(proP.total);
    if (proSubEl) {
      proSubEl.textContent = m === 1
        ? '/ 1 oy uchun'
        : `/ ${m} oy (${formatUZS(proP.perMonth)}/oy${proP.discountPct ? ` · -${proP.discountPct}%` : ''})`;
    }

    if (premPriceEl) premPriceEl.textContent = formatUZS(premP.total);
    if (premSubEl) {
      premSubEl.textContent = m === 1
        ? '/ 1 oy uchun'
        : `/ ${m} oy (${formatUZS(premP.perMonth)}/oy${premP.discountPct ? ` · -${premP.discountPct}%` : ''})`;
    }

    // Active subscription lock banner & button states
    const lockBanner = document.getElementById('bill-active-sub-banner');
    const lockTitle = document.getElementById('bill-active-sub-title');
    const lockDesc = document.getElementById('bill-active-sub-desc');
    const durWrap = document.getElementById('bill-duration-picker');

    if (lockBanner) lockBanner.classList.toggle('hidden', !activeSub);
    if (durWrap) durWrap.classList.toggle('opacity-50', Boolean(activeSub));

    if (activeSub && lockTitle && lockDesc) {
      lockTitle.textContent = `Faol obunangiz: MathSpace ${activeSub.planLabel}`;
      lockDesc.textContent = activeSub.expiresText
        ? `Obunangiz ${activeSub.expiresText} gacha faol (${activeSub.daysLeft} kun qoldi). Joriy obuna tugamaguncha qayta to‘lov qilish yoki boshqa tarifga o‘tish mumkin emas.`
        : `Joriy obunangiz faol. Obuna muddati tugamaguncha qayta to‘lov qilish yoki boshqa tarifga o‘tish mumkin emas.`;
    }

    const freeBtn = document.getElementById('bill-btn-free');
    const proBtn = document.getElementById('bill-btn-pro');
    const premBtn = document.getElementById('bill-btn-premium');

    if (freeBtn) freeBtn.textContent = !activeSub ? 'Faol tarifingiz' : 'Asosiy tarif (bepul)';

    if (proBtn) {
      if (activeSub) {
        proBtn.disabled = true;
        proBtn.className = 'w-full py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-400 text-xs sm:text-sm font-bold cursor-not-allowed';
        proBtn.textContent = activeSub.plan === 'pro'
          ? `✓ Faol obunangiz${activeSub.expiresText ? ' (' + activeSub.expiresText + ' gacha)' : ''}`
          : (activeSub.plan === 'premium' ? '✓ Premium ichida ochiq' : '🔒 Joriy obuna tugashini kuting');
      } else {
        proBtn.disabled = false;
        proBtn.className = 'w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs sm:text-sm font-extrabold shadow-lg shadow-cyan-500/25 transition';
        proBtn.textContent = `Pro (${m} oy) tanlash →`;
      }
    }

    if (premBtn) {
      if (activeSub) {
        premBtn.disabled = true;
        premBtn.className = 'w-full py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-400 text-xs sm:text-sm font-bold cursor-not-allowed';
        premBtn.textContent = activeSub.plan === 'premium'
          ? `✓ Faol obunangiz${activeSub.expiresText ? ' (' + activeSub.expiresText + ' gacha)' : ''}`
          : `🔒 Pro tugashini kuting${activeSub.expiresText ? ' (' + activeSub.expiresText + ')' : ''}`;
      } else {
        premBtn.disabled = false;
        premBtn.className = 'w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-violet-500 hover:from-amber-300 hover:to-violet-400 text-slate-950 text-xs sm:text-sm font-extrabold shadow-lg shadow-amber-500/25 transition';
        premBtn.textContent = `Premium (${m} oy) tanlash →`;
      }
    }
  }

  function updateCheckoutUI() {
    const plan = BILLING_PLANS[billingState.selectedPlan] || BILLING_PLANS.pro;
    const p = calcPlanPricing(plan.id, billingState.months);
    const periodLabel = p.discountPct > 0
      ? `${p.months} oy (-${p.discountPct}% chegirma)`
      : `${p.months} oy`;

    const nameEl = document.getElementById('chk-plan-name');
    const badgeEl = document.getElementById('chk-plan-badge');
    const periodEl = document.getElementById('chk-plan-period');
    const subtotalEl = document.getElementById('chk-subtotal');
    const totalEl = document.getElementById('chk-total');
    const payBtn = document.getElementById('chk-pay-btn');
    const payBtnTextEl = document.getElementById('chk-pay-btn-text');
    const featuresEl = document.getElementById('chk-plan-features');
    const noticeEl = document.getElementById('chk-status-notice');

    if (nameEl) nameEl.textContent = `MathSpace ${plan.name}`;
    if (badgeEl) {
      badgeEl.textContent = plan.badge;
      badgeEl.className = plan.accent === 'amber'
        ? 'text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40'
        : 'text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40';
    }
    if (periodEl) periodEl.textContent = periodLabel;
    if (subtotalEl) subtotalEl.textContent = p.saved > 0 ? `${formatUZS(p.rawTotal)} (−${formatUZS(p.saved)})` : formatUZS(p.total);
    if (totalEl) totalEl.textContent = formatUZS(p.total);

    if (payBtn) payBtn.disabled = billingState.awaitingPayment;
    if (payBtnTextEl) {
      payBtnTextEl.textContent = billingState.awaitingPayment
        ? '⏳ Telegram botda chek kutilmoqda...'
        : `Telegram orqali to‘lash (${formatUZS(p.total)})`;
    }

    if (featuresEl) {
      featuresEl.innerHTML = plan.features.map(f => `
        <li class="flex items-start gap-2 text-xs text-slate-300">
          <span class="text-emerald-400 font-bold mt-0.5">✓</span>
          <span>${f}</span>
        </li>
      `).join('');
    }
    if (noticeEl && !billingState.awaitingPayment) {
      noticeEl.classList.add('hidden');
      noticeEl.innerHTML = '';
    }
  }

  function showPricingStep(step) {
    billingState.step = step;
    const plansEl = document.getElementById('pricing-step-plans');
    const checkoutEl = document.getElementById('pricing-step-checkout');
    if (plansEl) plansEl.classList.toggle('hidden', step !== 'plans');
    if (checkoutEl) checkoutEl.classList.toggle('hidden', step !== 'checkout');
    const scrollBox = document.getElementById('pricing-modal-scroll');
    if (scrollBox) scrollBox.scrollTop = 0;
  }

  function setCheckoutNotice(type, title, bodyHtml) {
    const noticeEl = document.getElementById('chk-status-notice');
    if (!noticeEl) return;
    const styles = {
      info: 'bg-sky-500/15 border-sky-500/40 text-sky-100',
      success: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-100',
      warn: 'bg-amber-500/15 border-amber-500/40 text-amber-100',
      error: 'bg-rose-500/15 border-rose-500/40 text-rose-100'
    };
    noticeEl.className = `rounded-xl border p-3.5 text-xs sm:text-sm leading-relaxed fade-in ${styles[type] || styles.info}`;
    noticeEl.innerHTML = `<div class="font-bold mb-1">${title}</div><div>${bodyHtml}</div>`;
    noticeEl.classList.remove('hidden');
  }

  window.syncPlanUI = function () {
    const plan = typeof getEffectivePlan === 'function' ? getEffectivePlan() : 'free';
    const mult = typeof getPlanMultiplier === 'function' ? getPlanMultiplier() : 1;
    const isPrem = plan === 'premium';
    const isPro = plan === 'pro' || isPrem;

    const canBooks = typeof canAccessBooks === 'function' ? canAccessBooks() : isPrem;
    const sbBooksBtn = document.getElementById('view-btn-books');
    if (sbBooksBtn) sbBooksBtn.classList.toggle('hidden', !canBooks);

    const topBtn = document.getElementById('btn-top-pricing');
    if (topBtn) {
      const span = topBtn.querySelector('span');
      if (span) span.textContent = isPrem ? 'PREMIUM' : (isPro ? 'PRO ✓' : 'PRO');
    }

    const exBadge = document.getElementById('sb-examples-badge');
    const prBadge = document.getElementById('sb-problems-badge');
    if (exBadge) exBadge.textContent = `${100 * mult}×`;
    if (prBadge) prBadge.textContent = `${100 * mult}×`;

    const pfPlanTitle = document.getElementById('pf-plan-title');
    const pfPlanPill = document.getElementById('pf-plan-pill');
    const pfPlanDesc = document.getElementById('pf-plan-desc');
    if (pfPlanTitle && pfPlanPill && pfPlanDesc) {
      const expStr = formatDateUz(appState.profile && appState.profile.planExpiresAt);
      if (isPrem) {
        pfPlanTitle.textContent = 'Joriy tarif: Premium 👑';
        pfPlanPill.textContent = 'PREMIUM';
        pfPlanPill.className = 'text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/40';
        pfPlanDesc.textContent = `Pro + Premium imkoniyatlari, 3× misollar (300 ta) va sovg‘a Kitoblar ochiq.${expStr ? ' Muddati: ' + expStr + ' gacha.' : ''}`;
      } else if (isPro) {
        pfPlanTitle.textContent = 'Joriy tarif: Pro ⚡';
        pfPlanPill.textContent = 'PRO';
        pfPlanPill.className = 'text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/40';
        pfPlanDesc.textContent = `Kengaytirilgan Pro tushuntirishlar va 2× misollar (200 ta) ochiq.${expStr ? ' Muddati: ' + expStr + ' gacha.' : ''}`;
      } else {
        pfPlanTitle.textContent = 'Joriy tarif: Bepul';
        pfPlanPill.textContent = 'FREE';
        pfPlanPill.className = 'text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700';
        pfPlanDesc.textContent = 'Barcha mavzular ochiq. Pro (2×) yoki Premium (Pro + 3× + sovg‘a kitoblar) ga o‘ting.';
      }
    }

    if (typeof renderProAvatarPicker === 'function') renderProAvatarPicker();
    if (typeof renderCertificatesSection === 'function') renderCertificatesSection();
    if (typeof renderBooksView === 'function' && canBooks) renderBooksView();
  };

  window.openPricingModal = function (preselectPlan) {
    if (typeof closeMobileSidebar === 'function' && window.innerWidth < 1024) closeMobileSidebar();
    const modal = document.getElementById('pricing-modal');
    if (!modal) return;
    stopPaymentPolling();
    billingState.awaitingPayment = false;
    billingState.activeToken = '';
    updatePricingCardsUI();

    const activeSub = getActivePaidSubscription();
    if (!activeSub && preselectPlan && BILLING_PLANS[preselectPlan]) {
      billingState.selectedPlan = preselectPlan;
      updateCheckoutUI();
      showPricingStep('checkout');
    } else {
      showPricingStep('plans');
    }
    modal.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
  };

  window.closePricingModal = function () {
    stopPaymentPolling();
    billingState.awaitingPayment = false;
    const modal = document.getElementById('pricing-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
  };

  window.setBillingMonths = function (months) {
    const m = Math.max(1, Math.min(24, Math.round(Number(months) || 1)));
    billingState.months = m;
    updatePricingCardsUI();
    if (billingState.step === 'checkout' && !billingState.awaitingPayment) {
      updateCheckoutUI();
    }
  };

  window.stepBillingMonths = function (delta) {
    window.setBillingMonths(billingState.months + delta);
  };

  window.setBillingCycle = function (cycle) {
    window.setBillingMonths(cycle === 'yearly' ? 12 : 1);
  };

  window.selectBillingPlan = function (planId) {
    if (!BILLING_PLANS[planId]) return;
    if (getActivePaidSubscription()) {
      updatePricingCardsUI();
      return;
    }
    billingState.selectedPlan = planId;
    billingState.awaitingPayment = false;
    billingState.activeToken = '';
    updateCheckoutUI();
    showPricingStep('checkout');
  };

  window.backToPricingPlans = function () {
    stopPaymentPolling();
    billingState.awaitingPayment = false;
    updatePricingCardsUI();
    showPricingStep('plans');
  };

  window.applyBillingPromo = function () {
    const input = document.getElementById('chk-promo-input');
    const msg = document.getElementById('chk-promo-msg');
    if (!msg) return;
    const code = (input ? input.value : '').trim();
    msg.classList.remove('hidden');
    if (!code) {
      msg.className = 'text-[11px] text-amber-300 mt-1.5';
      msg.textContent = 'Promo kodni kiriting.';
      return;
    }
    msg.className = 'text-[11px] text-cyan-300 mt-1.5';
    msg.textContent = 'Promo kodlar aksiyalar vaqtida Telegram bot orqali qo‘llaniladi.';
  };

  window.submitTelegramPayment = async function () {
    if (billingState.awaitingPayment) return;

    const activeSub = getActivePaidSubscription();
    if (activeSub) {
      setCheckoutNotice(
        'warn',
        'Sizda faol obuna mavjud',
        `MathSpace ${activeSub.planLabel} obunangiz ${activeSub.expiresText || 'hozircha'} faol. Joriy obuna tugamaguncha qayta to‘lov qilish yoki boshqa tarifga o‘tish mumkin emas.`
      );
      return;
    }

    const plan = BILLING_PLANS[billingState.selectedPlan] || BILLING_PLANS.pro;
    const pricing = calcPlanPricing(plan.id, billingState.months);

    if (!authMeta.authenticated) {
      setCheckoutNotice(
        'warn',
        'Avval hisobingizga kiring',
        'Tarifni hisobingizga bog‘lash uchun avval <strong>Profil</strong> bo‘limidan ro‘yxatdan o‘ting yoki kiring. ' +
        '<button type="button" onclick="closePricingModal(); switchView(\'profile\');" class="mt-2 inline-flex px-3 py-1.5 rounded-lg bg-amber-500/25 border border-amber-400/40 text-amber-200 font-bold text-xs">Profilga o‘tish →</button>'
      );
      return;
    }

    if (typeof window.__mathSpaceSupabaseCreatePayment !== 'function') {
      setCheckoutNotice('error', 'Supabase ulanmagan', 'Iltimos, internet aloqasini va <code>js/supabase-config.js</code> sozlamalarini tekshiring.');
      return;
    }

    billingState.awaitingPayment = true;
    updateCheckoutUI();
    setCheckoutNotice('info', 'To‘lov so‘rovi yaratilmoqda...', 'Telegram bot havolasi tayyorlanmoqda, biroz kuting.');

    const res = await window.__mathSpaceSupabaseCreatePayment({
      plan: plan.id,
      months: pricing.months,
      cycle: pricing.months >= 12 ? 'yearly' : 'monthly',
      amountUzs: pricing.total
    });

    if (!res || !res.ok) {
      billingState.awaitingPayment = false;
      updateCheckoutUI();
      setCheckoutNotice('error', 'To‘lov boshlanmadi', esc((res && res.error) || 'To‘lov so‘rovini yaratib bo‘lmadi.'));
      return;
    }

    billingState.activeToken = res.token;
    if (res.deepLink) window.open(res.deepLink, '_blank', 'noopener');

    setCheckoutNotice(
      'info',
      `Telegram bot ochildi (${pricing.months} oy) — chek kutilmoqda...`,
      `Botda karta raqamini ko‘rib <strong>${formatUZS(pricing.total)}</strong> o‘tkazing va <strong>chek rasmini</strong> yuboring. Admin tasdiqlashi bilan obunangiz avtomatik faollashadi.` +
      (res.deepLink ? `<div class="mt-2.5"><a href="${esc(res.deepLink)}" target="_blank" rel="noopener" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-500/25 border border-sky-400/40 text-sky-200 font-bold text-xs hover:bg-sky-500/35 transition">✈️ Telegram botni qayta ochish →</a></div>` : '')
    );

    stopPaymentPolling();
    billingState.pollTimer = setInterval(async () => {
      if (!billingState.activeToken || typeof window.__mathSpaceSupabaseCheckPayment !== 'function') return;
      const st = await window.__mathSpaceSupabaseCheckPayment(billingState.activeToken);
      if (!st || !st.ok) return;

      if (st.status === 'awaiting_admin') {
        setCheckoutNotice('warn', 'Chek qabul qilindi — admin tasdiqlashi kutilmoqda...', 'Chekingiz adminga yuborildi. Tasdiqlangach tarifingiz avtomatik faollashadi.');
      } else if (st.status === 'approved') {
        stopPaymentPolling();
        billingState.awaitingPayment = false;
        if (typeof window.__mathSpaceSupabaseRefreshPlan === 'function') {
          const fresh = await window.__mathSpaceSupabaseRefreshPlan();
          if (fresh && fresh.ok && appState.profile) {
            appState.profile.plan = fresh.plan;
            appState.profile.planExpiresAt = fresh.planExpiresAt;
          }
        } else if (appState.profile) {
          appState.profile.plan = plan.id;
        }
        window.syncPlanUI();
        updatePricingCardsUI();
        if (typeof renderProfileView === 'function') renderProfileView();
        setCheckoutNotice(
          'success',
          `🎉 Tabriklaymiz! MathSpace ${plan.name} (${pricing.months} oy) faollashdi!`,
          plan.id === 'premium'
            ? 'Pro va Premium imkoniyatlari, 3× misol/masalalar hamda sovg‘a <strong>«Kitoblar»</strong> bo‘limi to‘liq ochildi!'
            : 'Kengaytirilgan Pro tushuntirishlar, 2× misol/masalalar va Pro profil ikonkalari ochildi!'
        );
        const payBtn = document.getElementById('chk-pay-btn');
        const payBtnText = document.getElementById('chk-pay-btn-text');
        if (payBtn) payBtn.disabled = true;
        if (payBtnText) payBtnText.textContent = '✓ Obuna faollashtirildi';
      } else if (st.status === 'rejected') {
        stopPaymentPolling();
        billingState.awaitingPayment = false;
        updateCheckoutUI();
        setCheckoutNotice('error', 'To‘lov cheki rad etildi', 'Yuborilgan chek tasdiqlanmadi. Iltimos, qaytadan urining.');
      }
    }, 3500);
  };
})();
