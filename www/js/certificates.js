/* MathSpace v22 — Darajalar bo'yicha Rasmiy Sertifikatlar (PNG generator) */
(function () {
  const CERT_LEVELS = [
    {
      id: 'beginner',
      diffMatch: "Boshlang'ich",
      title: 'Boshlang‘ich daraja',
      subtitle: 'Asosiy arifmetika, kasrlar, foizlar va planimetriya poydevori',
      requiredPlan: 'free',
      planLabel: 'BEPUL SERTIFIKAT',
      accentHex: '#34d399',
      badgeCls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
    },
    {
      id: 'intermediate',
      diffMatch: "O'rta",
      title: 'O‘rta daraja (Pro)',
      subtitle: 'Algebraik ifodalar, tenglamalar, funksiyalar va to‘rtburchaklar',
      requiredPlan: 'pro',
      planLabel: 'PRO SERTIFIKAT',
      accentHex: '#38bdf8',
      badgeCls: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35'
    },
    {
      id: 'advanced',
      diffMatch: 'Yuqori',
      title: 'Yuqori daraja (Premium)',
      subtitle: 'Logarifmlar, hosila, integral, vektorlar va 3D stereometriya',
      requiredPlan: 'premium',
      planLabel: 'PREMIUM SERTIFIKAT',
      accentHex: '#fbbf24',
      badgeCls: 'bg-amber-500/15 text-amber-300 border-amber-500/35'
    }
  ];

  function getLevelStats(diffMatch) {
    let total = 0, done = 0;
    if (typeof ALL_TOPICS !== 'undefined') {
      for (let i = 0; i < ALL_TOPICS.length; i++) {
        const t = ALL_TOPICS[i];
        if (t.diff === diffMatch) {
          total++;
          if (appState.completed.has(t.id)) done++;
        }
      }
    }
    return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
  }

  function hasPlanForCert(requiredPlan) {
    if (requiredPlan === 'free') return true;
    const plan = typeof getEffectivePlan === 'function' ? getEffectivePlan() : 'free';
    if (requiredPlan === 'pro') return plan === 'pro' || plan === 'premium';
    if (requiredPlan === 'premium') return plan === 'premium';
    return false;
  }

  window.renderCertificatesSection = function () {
    const container = document.getElementById('pf-certificates-list');
    if (!container) return;

    container.innerHTML = CERT_LEVELS.map(lv => {
      const st = getLevelStats(lv.diffMatch);
      const planOk = hasPlanForCert(lv.requiredPlan);
      const completedAll = st.total > 0 && st.done >= st.total;
      const unlocked = planOk && completedAll;

      let actionHtml = '';
      if (unlocked) {
        actionHtml = `<button type="button" onclick="openCertificatePreview('${lv.id}')" class="px-3.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-200 text-xs font-bold transition">🏅 Sertifikatni olish</button>`;
      } else if (!planOk) {
        const reqLabel = lv.requiredPlan === 'premium' ? 'Premium' : 'Pro';
        actionHtml = `<button type="button" onclick="openPricingModal('${lv.requiredPlan}')" class="px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-amber-200 text-xs font-bold transition">🔒 ${reqLabel} sotib olish</button>`;
      } else {
        actionHtml = `<span class="text-[11px] font-mono text-slate-400">Yana ${st.total - st.done} ta mavzu qoldi</span>`;
      }

      return `
        <div class="rounded-2xl bg-slate-950/75 border ${unlocked ? 'border-emerald-500/45' : 'border-slate-800'} p-4 space-y-3">
          <div class="flex items-start justify-between gap-2 flex-wrap">
            <div>
              <div class="flex items-center gap-2 flex-wrap">
                <span class="text-sm font-extrabold text-white">${esc(lv.title)}</span>
                <span class="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${lv.badgeCls}">${esc(lv.planLabel)}</span>
              </div>
              <p class="text-xs text-slate-400 mt-1">${esc(lv.subtitle)}</p>
            </div>
            <div class="shrink-0">${actionHtml}</div>
          </div>
          <div class="space-y-1">
            <div class="flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>Bajarildi: ${st.done} / ${st.total} mavzu</span>
              <span class="text-white font-bold">${st.pct}%</span>
            </div>
            <div class="h-2 rounded-full bg-slate-900 overflow-hidden">
              <div class="h-full rounded-full transition-all duration-500" style="width:${st.pct}%;background:${lv.accentHex}"></div>
            </div>
          </div>
        </div>
      `;
    }).join('');
  };

  function drawCertificateCanvas(lv) {
    const canvas = document.getElementById('cert-preview-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = 1600, H = 1130;
    canvas.width = W; canvas.height = H;

    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#060a14'); bg.addColorStop(0.5, '#0c162d'); bg.addColorStop(1, '#060a14');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = lv.accentHex; ctx.lineWidth = 6; ctx.strokeRect(48, 48, W - 96, H - 96);
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 2; ctx.strokeRect(68, 68, W - 136, H - 136);

    ctx.fillStyle = lv.accentHex; ctx.font = 'bold 28px monospace'; ctx.textAlign = 'center';
    ctx.fillText('MATHSPACE AKADEMIYASI', W / 2, 165);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 76px system-ui, sans-serif';
    ctx.fillText('SERTIFIKAT', W / 2, 265);
    ctx.fillStyle = '#94a3b8'; ctx.font = '26px system-ui, sans-serif';
    ctx.fillText('Ushbu rasmiy sertifikat quyidagi o‘quvchiga taqdim etiladi:', W / 2, 345);

    const fullName = (appState.profile && appState.profile.fullName) ? appState.profile.fullName : 'MathSpace O‘quvchisi';
    ctx.fillStyle = lv.accentHex; ctx.font = 'bold 64px system-ui, sans-serif';
    ctx.fillText(fullName, W / 2, 465);

    ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(W / 2 - 340, 505); ctx.lineTo(W / 2 + 340, 505); ctx.stroke();

    ctx.fillStyle = '#e2e8f0'; ctx.font = '30px system-ui, sans-serif';
    ctx.fillText('Matematika (Algebra va Geometriya) fanidan', W / 2, 585);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 42px system-ui, sans-serif';
    ctx.fillText(`«${lv.title}»`, W / 2, 650);
    ctx.fillStyle = '#cbd5e1'; ctx.font = '26px system-ui, sans-serif';
    ctx.fillText('kursining barcha mavzularini muvaffaqiyatli yakunlagani uchun.', W / 2, 715);

    const dateStr = new Date().toLocaleDateString('uz-UZ');
    const codeSeed = (appState.activeUserId || 'GUEST').slice(0, 6).toUpperCase();
    const certCode = `MS-${lv.id.slice(0, 3).toUpperCase()}-${new Date().getFullYear()}-${codeSeed}`;

    ctx.textAlign = 'left'; ctx.fillStyle = '#94a3b8'; ctx.font = '22px monospace';
    ctx.fillText(`Sana: ${dateStr}`, 130, 960);
    ctx.fillText(`Sertifikat ID: ${certCode}`, 130, 1000);

    ctx.textAlign = 'right'; ctx.fillStyle = lv.accentHex; ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.fillText('MathSpace Platformasi', W - 130, 960);
    ctx.fillStyle = '#94a3b8'; ctx.font = '22px monospace';
    ctx.fillText('Tasdiqlangan raqamli hujjat', W - 130, 1000);
  }

  let activeCertLevel = null;
  window.openCertificatePreview = function (levelId) {
    const lv = CERT_LEVELS.find(x => x.id === levelId);
    if (!lv) return;
    activeCertLevel = lv;
    const modal = document.getElementById('certificate-modal');
    if (!modal) return;
    drawCertificateCanvas(lv);
    modal.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
  };
  window.closeCertificateModal = function () {
    const modal = document.getElementById('certificate-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
  };
  window.downloadCertificatePNG = function () {
    const canvas = document.getElementById('cert-preview-canvas');
    if (!canvas || !activeCertLevel) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `MathSpace-Sertifikat-${activeCertLevel.id}.png`;
    document.body.appendChild(a); a.click(); a.remove();
  };
})();
