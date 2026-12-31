/* MathSpace — Tezkor matematika testi (Quiz) moduli */
// ---------- QUIZ ENGINE ----------
    let quizItems = [];
    let quizScore = 0;
    let quizAnsweredCount = 0;

    function shuffleArray(arr) {
      const copy = arr.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = copy[i];
        copy[i] = copy[j];
        copy[j] = tmp;
      }
      return copy;
    }

    function startQuiz() {
      const branchSel = document.getElementById('qz-branch');
      const countSel = document.getElementById('qz-count');
      const branch = branchSel ? branchSel.value : 'all';
      const count = countSel ? Number(countSel.value) || 10 : 10;

      const pool = ALL_TOPICS.filter(t => branch === 'all' || t.branch === branch);
      const selected = shuffleArray(pool).slice(0, Math.min(count, pool.length));
      const allFormulas = Array.from(new Set(pool.map(t => t.formula)));

      quizItems = selected.map(topic => {
        const distractors = shuffleArray(allFormulas.filter(f => f !== topic.formula)).slice(0, 3);
        const fallbackList = ['a + b = a · b', 'Natija doim 0 ga teng', 'Aniqlanmagan ifoda'];
        while (distractors.length < 3) {
          const fb = fallbackList[distractors.length];
          if (fb !== topic.formula && !distractors.includes(fb)) distractors.push(fb);
          else distractors.push(`Variant ${distractors.length + 2}`);
        }
        const rawOpts = shuffleArray([topic.formula, ...distractors]);
        return {
          topic,
          opts: rawOpts,
          ansIdx: rawOpts.indexOf(topic.formula),
          answered: false
        };
      });

      quizScore = 0;
      quizAnsweredCount = 0;
      document.getElementById('qz-current-score').textContent = '0';
      document.getElementById('qz-total').textContent = String(quizItems.length);
      document.getElementById('qz-summary').classList.add('hidden');

      const container = document.getElementById('qz-container');
      const letters = ['A', 'B', 'C', 'D'];
      container.innerHTML = quizItems.map((item, qi) => `
        <div id="qz-card-${qi}" class="rounded-2xl bg-slate-950/75 border border-slate-800/90 p-5 space-y-3.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-lg border ${item.topic.branch === 'algebra' ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30' : 'bg-violet-500/15 text-violet-300 border-violet-500/30'}">${esc(item.topic.code)} · ${esc(item.topic.sectionName)}</span>
            <span class="text-xs font-mono text-slate-400">Savol ${qi + 1}/${quizItems.length}</span>
          </div>
          <div class="text-sm sm:text-base font-semibold text-white leading-relaxed">${esc(item.topic.checkQ)}</div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            ${item.opts.map((opt, oi) => `
              <button id="qz-opt-${qi}-${oi}" onclick="answerQuiz(${qi}, ${oi})"
                class="p-3.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-amber-400/60 text-left text-xs sm:text-[13px] font-mono text-slate-100 transition flex items-start gap-2.5">
                <span class="font-bold text-amber-300 shrink-0">${letters[oi]}.</span>
                <span class="break-words">${esc(opt)}</span>
              </button>
            `).join('')}
          </div>
          <div id="qz-fb-${qi}" class="hidden rounded-xl p-3 text-xs sm:text-[13px]"></div>
        </div>
      `).join('');
    }

    function answerQuiz(qi, oi) {
      const item = quizItems[qi];
      if (!item || item.answered) return;
      item.answered = true;
      quizAnsweredCount++;

      const ok = oi === item.ansIdx;
      if (ok) quizScore++;

      item.opts.forEach((_, idx) => {
        const btn = document.getElementById(`qz-opt-${qi}-${idx}`);
        if (!btn) return;
        btn.disabled = true;
        if (idx === item.ansIdx) {
          btn.className = 'p-3.5 rounded-xl bg-emerald-500/20 border border-emerald-500/50 text-left text-xs sm:text-[13px] font-mono text-emerald-100 flex items-start gap-2.5';
        } else if (idx === oi && !ok) {
          btn.className = 'p-3.5 rounded-xl bg-rose-500/20 border border-rose-500/50 text-left text-xs sm:text-[13px] font-mono text-rose-100 flex items-start gap-2.5';
        } else {
          btn.className = 'p-3.5 rounded-xl bg-slate-900/50 border border-slate-800/80 text-left text-xs sm:text-[13px] font-mono text-slate-500 flex items-start gap-2.5';
        }
      });

      const fb = document.getElementById(`qz-fb-${qi}`);
      if (fb) {
        fb.classList.remove('hidden');
        if (ok) {
          fb.className = 'rounded-xl p-3 text-xs sm:text-[13px] bg-emerald-500/15 border border-emerald-500/35 text-emerald-200';
          fb.textContent = `✓ To‘g‘ri! Misol: ${item.topic.example}`;
        } else {
          fb.className = 'rounded-xl p-3 text-xs sm:text-[13px] bg-rose-500/15 border border-rose-500/35 text-rose-200';
          fb.textContent = `× Noto‘g‘ri. To‘g‘ri javob: ${item.topic.formula}`;
        }
      }

      document.getElementById('qz-current-score').textContent = String(quizScore);

      if (quizAnsweredCount === quizItems.length) {
        const pct = quizItems.length ? Math.round((quizScore / quizItems.length) * 100) : 0;
        appState.quizAttempts += 1;
        if (pct > appState.quizBestPct) appState.quizBestPct = pct;
        saveState();
        updateProgressUI();

        const sumBox = document.getElementById('qz-summary');
        const sumTitle = document.getElementById('qz-sum-title');
        const sumDesc = document.getElementById('qz-sum-desc');
        if (sumTitle && sumDesc && sumBox) {
          sumTitle.textContent = pct >= 80
            ? `Ajoyib natija: ${quizScore} / ${quizItems.length} (${pct}%)!`
            : pct >= 50
              ? `Yaxshi natija: ${quizScore} / ${quizItems.length} (${pct}%)`
              : `Natija: ${quizScore} / ${quizItems.length} (${pct}%)`;
          sumDesc.textContent = pct >= 80
            ? 'Siz mavzularni juda yaxshi o‘zlashtirgansiz. Yangi test bilan davom eting!'
            : 'Ensiklopediyadagi tegishli mavzularni takrorlab, yana urinib ko‘ring.';
          sumBox.classList.remove('hidden');
          sumBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    }
