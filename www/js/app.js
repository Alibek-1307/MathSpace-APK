/* MathSpace — Interfeys, yon menyu, filtrlar, Ensiklopediya va Nazariya o‘quv oynasi */
// ---------- UI STATE ----------
    const ui = {
      view: 'encyclopedia',
      branch: 'all',
      sectionId: null,
      diff: 'all',
      onlyDone: false,
      search: '',
      visibleLimit: 36,
      filteredTopics: [],
      activeReaderTopicId: null,
      sidebarOpen: true,
      activeLab: 'plane'
    };

    function diffBadgeStyle(diff) {
      if (diff === "Boshlang'ich") return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
      if (diff === "O'rta") return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
      return 'bg-violet-500/15 text-violet-300 border-violet-500/30';
    }

    function updateProgressUI() {
      const total = ALL_TOPICS.length;
      const done = appState.completed.size;
      const pct = total ? Math.round((done / total) * 100) : 0;
      document.getElementById('top-progress-text').textContent = `${done} / ${total}`;
      document.getElementById('top-progress-bar').style.width = `${pct}%`;
      document.getElementById('top-progress-pct').textContent = `${pct}%`;
      document.getElementById('stat-total-topics').textContent = String(total);
      document.getElementById('sidebar-total-badge').textContent = String(total);
      document.getElementById('stat-mastered').textContent = String(done);
      document.getElementById('sidebar-quiz-stat').textContent = `Test: ${appState.quizAttempts} urinish`;
      const best = document.getElementById('qz-best');
      if (best) best.textContent = `${appState.quizBestPct}%`;
      if (typeof updateProfileBadges === 'function') updateProfileBadges();
    }

    // ---------- SIDEBAR & VIEW NAVIGATION ----------

    function applySidebarSectionsState(isOpen) {
      const panel = document.getElementById('sidebar-sections-panel');
      const toggleBtn = document.getElementById('sidebar-sections-toggle');
      const chevron = document.getElementById('sidebar-sections-chevron');
      if (!panel || !toggleBtn || !chevron) return;
      panel.classList.toggle('hidden', !isOpen);
      toggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      chevron.classList.toggle('-rotate-90', !isOpen);
    }

    function toggleSidebarSections() {
      const panel = document.getElementById('sidebar-sections-panel');
      if (!panel) return;
      const isOpen = panel.classList.contains('hidden');
      applySidebarSectionsState(isOpen);
      try {
        localStorage.setItem('mathspace_sb_sections_open', isOpen ? '1' : '0');
      } catch (e) {}
    }

    function initSidebarSections() {
      let isOpen = true;
      try {
        const saved = localStorage.getItem('mathspace_sb_sections_open');
        if (saved === '0') isOpen = false;
      } catch (e) {}
      applySidebarSectionsState(isOpen);
    }

    function closeMobileSidebar() {
      const sb = document.getElementById('sidebar');
      const bd = document.getElementById('sidebar-backdrop');
      if (sb) sb.classList.add('-translate-x-full');
      if (bd) bd.classList.add('hidden');
      document.body.classList.remove('overflow-hidden');
    }

    function toggleSidebar() {
      const sb = document.getElementById('sidebar');
      const bd = document.getElementById('sidebar-backdrop');
      if (window.innerWidth < 1024) {
        const willOpen = sb.classList.contains('-translate-x-full');
        sb.classList.toggle('-translate-x-full');
        bd.classList.toggle('hidden');
        document.body.classList.toggle('overflow-hidden', willOpen);
      } else {
        ui.sidebarOpen = !ui.sidebarOpen;
        sb.classList.toggle('hidden', !ui.sidebarOpen);
        if (ui.view === 'labs') {
          setTimeout(refreshActiveLab, 220);
        }
      }
    }

    function switchView(view) {
      ui.view = view;
      ['encyclopedia', 'sections', 'examples', 'problems', 'labs', 'quiz', 'books', 'profile'].forEach(v => {
        const vwEl = document.getElementById(`view-${v}`); if (vwEl) vwEl.classList.toggle('hidden', v !== view);
        const btn = document.getElementById(`view-btn-${v}`);
        if (btn) {
          const hideBooks = (v === 'books' && !(typeof canAccessBooks === 'function' ? canAccessBooks() : (typeof isPremiumActive === 'function' && isPremiumActive())));
          if (v === view) {
            btn.className = (hideBooks ? 'hidden ' : '') + "w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 transition";
          } else {
            btn.className = (hideBooks ? 'hidden ' : '') + "w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-200 hover:bg-slate-800/70 border border-transparent transition";
          }
        }
        const mobBtn = document.getElementById(`mob-nav-${v}`);
        if (mobBtn) {
          if (v === view) {
            mobBtn.className = "flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-cyan-300 bg-cyan-500/15 transition";
          } else {
            mobBtn.className = "flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-slate-400 hover:text-slate-200 transition";
          }
        }
      });
      const topProfBtn = document.getElementById('btn-top-profile');
      if (topProfBtn) {
        topProfBtn.className = view === 'profile'
          ? 'px-2 sm:px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs font-semibold flex items-center gap-2 transition shrink-0'
          : 'px-2 sm:px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-slate-100 text-xs font-semibold flex items-center gap-2 transition shrink-0';
      }
      if (view === 'sections' && typeof renderSectionsView === 'function') {
    renderSectionsView();
  }
  if (view === 'books' && typeof renderBooksView === 'function') {
    renderBooksView();
  }
  if (view === 'examples' && typeof renderExamplesView === 'function') {
    renderExamplesView();
  }
  if (view === 'problems' && typeof renderProblemsView === 'function') {
    renderProblemsView();
  }
  if (view === 'labs') {
        setTimeout(refreshActiveLab, 40);
      }
      if (view === 'quiz' && quizItems.length === 0) {
        startQuiz();
      }
      if (view === 'profile' && typeof renderProfileView === 'function') {
        renderProfileView();
      }
      if (window.innerWidth < 1024) {
        closeMobileSidebar();
      }
    }

    function openGeoLab(labName) {
      switchView('labs');
      switchLab(labName);
    }

    function renderSidebarSections() {
      if (typeof renderSectionsView === 'function') renderSectionsView();
      const algGroup = document.getElementById('sidebar-algebra-group');
      const geoGroup = document.getElementById('sidebar-geometry-group');
      if (!algGroup || !geoGroup) return;
      algGroup.classList.toggle('hidden', ui.branch === 'geometriya');
      geoGroup.classList.toggle('hidden', ui.branch === 'algebra');

      const buildItem = (sec, isCyan) => {
        let total = 0, doneCount = 0;
        for (let i = 0; i < ALL_TOPICS.length; i++) {
          const t = ALL_TOPICS[i];
          if (t.sectionId === sec.id) {
            total++;
            if (appState.completed.has(t.id)) doneCount++;
          }
        }
        const active = ui.sectionId === sec.id;
        const activeCls = isCyan
          ? 'bg-cyan-500/15 border-cyan-500/40 text-white'
          : 'bg-violet-500/15 border-violet-500/40 text-white';
        const codeCls = isCyan ? 'text-cyan-400' : 'text-violet-400';
        return `
          <button onclick="selectSection('${sec.id}')"
            class="w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between gap-2 text-[13px] transition border ${active ? activeCls : 'border-transparent text-slate-300 hover:bg-slate-800/70 hover:text-white'}">
            <div class="flex items-center gap-2.5 min-w-0">
              <span class="font-mono text-[11px] font-bold ${codeCls} shrink-0">${sec.code}</span>
              <span class="truncate">${esc(sec.name)}</span>
            </div>
            <span class="font-mono text-[11px] shrink-0 ${doneCount > 0 ? 'text-emerald-400 font-semibold' : 'text-slate-500'}">${doneCount}/${total}</span>
          </button>
        `;
      };

      document.getElementById('sidebar-algebra-list').innerHTML = ALGEBRA_SECTIONS.map(s => buildItem(s, true)).join('');
      document.getElementById('sidebar-geometry-list').innerHTML = GEOMETRY_SECTIONS.map(s => buildItem(s, false)).join('');
    }

    function setBranchFilter(branch) {
      ui.branch = branch;
      ui.sectionId = null;
      ui.visibleLimit = 36;
      ['all', 'algebra', 'geometriya'].forEach(b => {
        const el = document.getElementById(`sb-branch-${b}`);
        if (el) {
          el.className = b === branch
            ? "py-1.5 rounded-lg bg-cyan-500/20 text-cyan-300 transition"
            : "py-1.5 rounded-lg text-slate-400 hover:text-white transition";
        }
      });
      renderSidebarSections();
      applyFilters();
    }

    function selectSection(secId) {
      ui.sectionId = secId;
      ui.visibleLimit = 36;
      if (ui.view !== 'encyclopedia') switchView('encyclopedia');
      renderSidebarSections();
      applyFilters();
      if (window.innerWidth < 1024) {
        document.getElementById('sidebar').classList.add('-translate-x-full');
        document.getElementById('sidebar-backdrop').classList.add('hidden');
      }
    }

    function setDiffFilter(diff) {
      ui.diff = diff;
      ui.visibleLimit = 36;
      const map = [
        ['diff-btn-all', 'all'],
        ['diff-btn-easy', "Boshlang'ich"],
        ['diff-btn-mid', "O'rta"],
        ['diff-btn-high', 'Yuqori']
      ];
      map.forEach(([id, val]) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.className = val === diff
          ? "px-3.5 py-2 rounded-xl text-xs font-semibold bg-cyan-500/20 text-cyan-300 border border-cyan-500/35 transition"
          : "px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900/90 text-slate-300 border border-slate-800 hover:border-cyan-500/40 transition";
      });
      applyFilters();
    }

    function toggleDoneFilter() {
      ui.onlyDone = !ui.onlyDone;
      ui.visibleLimit = 36;
      const btn = document.getElementById('btn-only-done');
      btn.className = ui.onlyDone
        ? "px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 transition"
        : "px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900/90 text-slate-300 border border-slate-800 hover:border-emerald-500/40 transition";
      applyFilters();
    }

    function handleSearch(val) {
      ui.search = (val || '').trim().toLowerCase();
      ui.visibleLimit = 36;
      document.getElementById('btn-clear-search').classList.toggle('hidden', ui.search.length === 0);
      if (ui.view !== 'encyclopedia' && ui.search.length > 0) switchView('encyclopedia');
      applyFilters();
    }

    function clearSearch() {
      document.getElementById('global-search').value = '';
      handleSearch('');
    }

    function resetAllFilters() {
      ui.branch = 'all';
      ui.sectionId = null;
      ui.diff = 'all';
      ui.onlyDone = false;
      ui.search = '';
      ui.visibleLimit = 36;
      document.getElementById('global-search').value = '';
      document.getElementById('btn-clear-search').classList.add('hidden');
      const doneBtn = document.getElementById('btn-only-done');
      if (doneBtn) doneBtn.className = "px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900/90 text-slate-300 border border-slate-800 hover:border-emerald-500/40 transition";
      setBranchFilter('all');
      setDiffFilter('all');
    }

    function applyFilters() {
      const q = ui.search;
      ui.filteredTopics = ALL_TOPICS.filter(t => {
        if (ui.branch !== 'all' && t.branch !== ui.branch) return false;
        if (ui.sectionId && t.sectionId !== ui.sectionId) return false;
        if (ui.diff !== 'all' && t.diff !== ui.diff) return false;
        if (ui.onlyDone && !appState.completed.has(t.id)) return false;
        if (q) {
          const hay = `${t.title} ${t.sectionName} ${t.formula} ${t.theory} ${t.code}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      const secBanner = document.getElementById('active-section-banner');
      if (ui.sectionId) {
        const allSecs = [...ALGEBRA_SECTIONS, ...GEOMETRY_SECTIONS];
        const sec = allSecs.find(s => s.id === ui.sectionId);
        if (sec) {
          document.getElementById('active-sec-branch').textContent = sec.branch === 'algebra' ? `ALGEBRA · ${sec.code}` : `GEOMETRIYA · ${sec.code}`;
          document.getElementById('active-sec-title').textContent = sec.name;
          secBanner.classList.remove('hidden');
        }
      } else {
        secBanner.classList.add('hidden');
      }

      const geoBar = document.getElementById('geo-labs-inline-bar');
      const isGeoView = ui.branch === 'geometriya' || (ui.sectionId && ui.sectionId.startsWith('geo-'));
      if (geoBar) geoBar.classList.toggle('hidden', !isGeoView);

      renderTopics();
    }

    function renderTopics() {
      const grid = document.getElementById('topics-grid');
      const empty = document.getElementById('topics-empty');
      const moreWrap = document.getElementById('load-more-wrap');
      const list = ui.filteredTopics;

      document.getElementById('results-count').textContent = `${list.length} ta topildi`;

      if (list.length === 0) {
        grid.innerHTML = '';
        empty.classList.remove('hidden');
        moreWrap.classList.add('hidden');
        return;
      }
      empty.classList.add('hidden');

      const slice = list.slice(0, ui.visibleLimit);
      grid.innerHTML = slice.map(t => {
        const done = appState.completed.has(t.id);
        const branchCls = t.branch === 'algebra'
          ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
          : 'bg-violet-500/15 text-violet-300 border-violet-500/30';
        return `
          <div class="glass-card glass-hover rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4 cursor-pointer ${done ? 'border-emerald-500/40 bg-emerald-950/20' : ''}" onclick="openReader('${t.id}')">
            <div class="space-y-3">
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="text-[11px] font-mono font-bold px-2 py-0.5 rounded-lg border ${branchCls}">${esc(t.code)}</span>
                  <span class="text-[11px] font-mono font-bold px-2 py-0.5 rounded-lg border ${diffBadgeStyle(t.diff)}">${esc(t.diff)}</span>
                </div>
                <button onclick="event.stopPropagation(); toggleMastered('${t.id}')" title="O‘rganildi deb belgilash"
                  class="w-7 h-7 rounded-lg border flex items-center justify-center text-xs font-bold transition ${done ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300' : 'bg-slate-900 border-slate-700 text-slate-500 hover:border-emerald-500/40 hover:text-emerald-300'}">
                  ${done ? '✓' : ''}
                </button>
              </div>
              <div class="space-y-1.5">
                <h3 class="text-[15px] sm:text-base font-bold text-white leading-snug line-clamp-2">${esc(t.title)}</h3>
                <div class="text-xs text-slate-400 truncate">${esc(t.sectionName)}</div>
              </div>
              <p class="text-[13px] text-slate-300/90 leading-relaxed line-clamp-2">${esc(t.theory)}</p>
            </div>
            <div class="space-y-3 pt-1">
              <div class="rounded-xl bg-slate-950/80 border border-slate-800/90 px-3.5 py-2.5 font-mono text-xs text-cyan-200 break-words leading-relaxed">
                ${esc(t.formula)}
              </div>
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs pt-0.5">
                <div class="flex items-center gap-1.5">
                  <button onclick="event.stopPropagation(); openTopicExamples('${t.id}')" class="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 font-semibold transition">Misollar (100)</button>
                  <button onclick="event.stopPropagation(); openTopicProblems('${t.id}')" class="px-2.5 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-300 font-semibold transition">Masalalar (100)</button>
                </div>
                <span class="text-cyan-300 font-semibold">O‘qish →</span>
              </div>
            </div>
          </div>
        `;
      }).join('');

      const remaining = list.length - slice.length;
      if (remaining > 0) {
        document.getElementById('remaining-count').textContent = String(remaining);
        moreWrap.classList.remove('hidden');
      } else {
        moreWrap.classList.add('hidden');
      }
    }

    function loadMoreTopics() {
      ui.visibleLimit += 36;
      renderTopics();
    }

    function toggleMastered(topicId) {
      if (appState.completed.has(topicId)) appState.completed.delete(topicId);
      else appState.completed.add(topicId);
      saveState();
      updateProgressUI();
      renderSidebarSections();
      renderTopics();
      if (ui.activeReaderTopicId === topicId) updateReaderMasterButton(topicId);
    }

    // ---------- THEORY READER MODAL ----------
    let currentSelfChecks = [];
    const ex100State = { topicId: null, filter: 'all', limit: 20, showAll: false };
    let readerFontPx = 16;
    let readerFullscreen = true;

    function adjustReaderFont(delta) {
      readerFontPx = Math.max(14, Math.min(21, readerFontPx + delta * 1.25));
      const box = document.getElementById('rd-content-scroll');
      if (box) box.style.setProperty('--rd-fs', `${readerFontPx}px`);
    }

    function applyReaderWindowMode() {
      const modal = document.getElementById('reader-modal');
      const dlg = document.getElementById('reader-dialog');
      const btn = document.getElementById('rd-btn-fullscreen');
      if (!modal || !dlg) return;

      if (readerFullscreen) {
        modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-0 bg-[#070d1a]';
        dlg.className = 'w-full h-full max-w-full max-h-full flex flex-col overflow-hidden bg-[#070d1a] transition-all duration-200';
        if (btn) { btn.textContent = '⤡'; btn.title = 'Ixcham oyna rejimi'; }
      } else {
        modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md';
        dlg.className = 'w-full max-w-5xl h-[92vh] rounded-2xl flex flex-col overflow-hidden border border-slate-700/80 shadow-2xl bg-[#070d1a] transition-all duration-200';
        if (btn) { btn.textContent = '⤢'; btn.title = 'To‘liq ekran rejimi'; }
      }
    }

    function toggleReaderFullscreen() {
      readerFullscreen = !readerFullscreen;
      applyReaderWindowMode();
    }

    function scrollToReaderBlock(id) {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function toggleAccordion(id) {
      const body = document.getElementById(id);
      const icon = document.getElementById(`${id}-icon`);
      if (!body) return;
      const hidden = body.classList.toggle('hidden');
      if (icon) icon.textContent = hidden ? '▼' : '▲';
    }

    function renderStudyChecklist(topicId) {
      const st = getStudySteps(topicId);
      [
        ['chk-part1', 'part1', '1-qism o‘qildi'],
        ['chk-proof', 'proof', 'Isbot tushunildi'],
        ['chk-examples', 'examples', 'Misollar yechildi']
      ].forEach(([elId, key, label]) => {
        const el = document.getElementById(elId);
        if (!el) return;
        const ok = !!st[key];
        el.textContent = `${ok ? '✓' : '○'} ${label}`;
        el.className = ok
          ? "px-3 py-1 rounded-lg border text-xs font-semibold bg-emerald-500/20 text-emerald-300 border-emerald-500/40 transition"
          : "px-3 py-1 rounded-lg border text-xs font-semibold bg-slate-900 text-slate-300 border-slate-700 hover:border-cyan-500/40 transition";
      });
    }

    function toggleStudyStep(key) {
      if (!ui.activeReaderTopicId) return;
      const st = getStudySteps(ui.activeReaderTopicId);
      st[key] = !st[key];
      saveState();
      renderStudyChecklist(ui.activeReaderTopicId);
    }

    function updateReaderMasterButton(topicId) {
      const done = appState.completed.has(topicId);
      const topBtn = document.getElementById('rd-btn-master-top');
      if (topBtn) {
        if (done) {
          topBtn.className = 'px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30 transition flex items-center gap-1 shrink-0';
          topBtn.innerHTML = '<span>✓</span><span class="resp-hide-md">O‘rganildi</span>';
        } else {
          topBtn.className = 'px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold bg-cyan-500/20 text-cyan-200 border border-cyan-500/40 hover:bg-cyan-500/30 transition flex items-center gap-1 shrink-0';
          topBtn.innerHTML = '<span>○</span><span class="resp-hide-md">Belgilash</span>';
        }
      }

      const btn = document.getElementById('rd-btn-master');
      if (!btn) return;
      if (done) {
        btn.className = "px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30 transition flex items-center gap-2";
        btn.textContent = "✓ O‘rganilgan (Bekor qilish)";
      } else {
        btn.className = "px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-cyan-500/20 text-cyan-200 border border-cyan-500/40 hover:bg-cyan-500/30 transition flex items-center gap-2";
        btn.textContent = "○ O‘rganildi deb belgilash";
      }
    }

    function toggleCurrentMastered() {
      if (!ui.activeReaderTopicId) return;
      toggleMastered(ui.activeReaderTopicId);
    }

    function openReader(topicId) {
      const t = ALL_TOPICS.find(x => x.id === topicId);
      if (!t) return;
      ui.activeReaderTopicId = topicId;

      ex100State.topicId = topicId;
      ex100State.filter = 'all';
      ex100State.limit = 20;
      ex100State.showAll = false;

      const bBadge = document.getElementById('rd-branch-badge');
      bBadge.textContent = t.branch === 'algebra' ? 'ALGEBRA' : 'GEOMETRIYA';
      bBadge.className = `resp-hide-md text-[10px] font-mono font-bold px-2 py-0.5 rounded-lg uppercase border shrink-0 ${t.branch === 'algebra' ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30' : 'bg-violet-500/15 text-violet-300 border-violet-500/30'}`;

      document.getElementById('rd-code').textContent = t.code;
      document.getElementById('rd-top-title').textContent = t.title;

      const tabs = [
        ['⚡ Sodda tilda', 'rd-blk-simple'],
        ['1. Ildizi', 'rd-blk-1'],
        ['2. Ta’rif', 'rd-blk-2'],
        ['3. Isbot', 'rd-blk-3'],
        ['4. Misollar', 'rd-blk-4'],
        ['Misol/Masala', 'rd-blk-100'],
        ['⚡ Pro tahlil', 'rd-blk-pro'],
        ['👑 Premium ma’ruza', 'rd-blk-premium'],
        ['5. Xatolar', 'rd-blk-5'],
        ['6. Test', 'rd-blk-6']
      ];
      const tabsHtml = tabs.map(([lbl, id]) => {
        const cls = id === 'rd-blk-100'
          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35 hover:bg-emerald-500/25'
          : id === 'rd-blk-simple'
            ? 'bg-cyan-500/15 text-cyan-200 border-cyan-500/30 hover:bg-cyan-500/25'
            : 'bg-slate-900 text-slate-200 border-slate-700/80 hover:border-cyan-500/40 hover:text-cyan-200';
        return `<button onclick="scrollToReaderBlock('${id}')" class="px-3 py-1.5 rounded-xl border text-xs font-semibold shrink-0 transition ${cls}">${lbl}</button>`;
      }).join('');

      const d = getDeepContent(t);
      const exCard = (label, badgeCls, data) => `
        <div class="rounded-xl bg-slate-950/80 border border-slate-800/90 p-4 sm:p-5 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-lg border ${badgeCls}">${label}</span>
          </div>
          <div class="rd-text font-semibold text-white">${esc(data[0])}</div>
          <div class="space-y-1.5 text-[13.5px] font-mono text-slate-200 pl-3.5 border-l-2 border-cyan-500/40 leading-relaxed">
            ${data[1].map(s => `<div>${esc(s)}</div>`).join('')}
          </div>
        </div>
      `;

      currentSelfChecks = [
        { q: t.checkQ, opts: t.checkOpts, ans: t.checkAns, hint: 'Yuqoridagi 2-qismdagi asosiy formulaga qarang.', sol: `To‘g‘ri javob: ${t.formula}` },
        { q: `"${t.sectionName}" bo‘limida qanday yondashuv to‘g‘ri?`, opts: ['Avval aniqlanish shartini tekshirish', 'Formulani shartsiz qo‘llash', 'Manfiy belgini tashlab ketish', 'Taxminiy javob yozish'], ans: 0, hint: '5-qismdagi xatolar blokini o‘qing.', sol: 'Har doim avval shart/chegaralarni tekshirib, so‘ngra hisoblash kerak.' },
        { q: 'Ushbu mavzuning eng asosiy formulasi qaysi?', opts: [t.formula, 'a + b = a · b', 'x² = −1 (natural sonlarda)', 'Natija doim nol'], ans: 0, hint: '3-qismdagi asosiy ayniyatga e’tibor bering.', sol: `Asosiy formula: ${t.formula}` }
      ];

      const branchHeroBadgeCls = t.branch === 'algebra'
        ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
        : 'bg-violet-500/15 text-violet-300 border-violet-500/30';

      const scrollBox = document.getElementById('rd-content-scroll');
      scrollBox.style.setProperty('--rd-fs', `${readerFontPx}px`);
      scrollBox.innerHTML = `
        <!-- LESSON HERO (scrolls naturally so reading viewport stays huge) -->
        <div class="max-w-5xl xl:max-w-6xl mx-auto pt-6 pb-4 space-y-3">
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-lg uppercase border ${branchHeroBadgeCls}">${t.branch === 'algebra' ? 'ALGEBRA' : 'GEOMETRIYA'}</span>
            <span class="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-lg border ${diffBadgeStyle(t.diff)}">${esc(t.diff)}</span>
            <span class="text-xs font-mono text-slate-400">${esc(t.code)}</span>
            <span class="text-[11px] font-mono px-2.5 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">Ildizigacha 6 bosqich + 100 misol</span>
          </div>
          <div>
            <h2 class="text-2xl sm:text-3xl font-extrabold text-white leading-tight">${esc(t.title)}</h2>
            <div class="text-sm text-slate-400 mt-1">${esc(t.sectionName)}</div>
          </div>
          <div class="flex flex-wrap items-center gap-2 pt-1 text-xs">
            <span class="text-[11px] font-mono uppercase tracking-wider text-slate-400 mr-1">O‘rganish rejasi:</span>
            <button id="chk-part1" onclick="toggleStudyStep('part1')" class="px-3 py-1 rounded-lg border text-xs font-semibold transition">○ 1-qism o‘qildi</button>
            <button id="chk-proof" onclick="toggleStudyStep('proof')" class="px-3 py-1 rounded-lg border text-xs font-semibold transition">○ Isbot tushunildi</button>
            <button id="chk-examples" onclick="toggleStudyStep('examples')" class="px-3 py-1 rounded-lg border text-xs font-semibold transition">○ Misollar yechildi</button>
          </div>
        </div>

        <!-- COMPACT STICKY JUMP BAR -->
        <div class="sticky top-0 z-10 -mx-4 px-4 sm:-mx-8 sm:px-8 lg:-mx-10 lg:px-10 py-2.5 bg-[#070d1a]/95 backdrop-blur-md border-b border-slate-800/80 mb-6">
          <div class="max-w-5xl xl:max-w-6xl mx-auto flex items-center gap-2 overflow-x-auto pb-0.5">
            ${tabsHtml}
          </div>
        </div>

        <!-- MAIN LESSON CONTENT -->
        <div class="max-w-5xl xl:max-w-6xl mx-auto space-y-6 pb-16">
          <!-- QUICK SIMPLE SUMMARY -->
          <div id="rd-blk-simple" class="scroll-mt-16 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-[#0d182d] to-cyan-500/10 border border-emerald-500/35 p-5 sm:p-6 space-y-2.5">
            <div class="flex items-center gap-2 text-xs font-mono font-bold text-emerald-300 uppercase tracking-wider">
              <span>⚡ Sodda tilda (1 daqiqada tushuning)</span>
            </div>
            <p class="text-white leading-relaxed">${esc(t.theory)}</p>
            <p class="text-slate-200 text-[14.5px] pt-1"><strong class="text-cyan-300">Oddiy misol:</strong> ${esc(t.example)}</p>
          </div>

          <!-- BLOCK 1 -->
          <section id="rd-blk-1" class="scroll-mt-16 rounded-2xl bg-[#0d1526] border border-slate-800/90 p-5 sm:p-6 space-y-4">
            <div class="flex items-center gap-3">
              <span class="w-7 h-7 rounded-xl bg-cyan-500/20 text-cyan-300 font-mono text-xs font-bold flex items-center justify-center shrink-0">1</span>
              <h3 class="text-base font-bold text-white tracking-tight">Ildizi va Intuitiv Mohiyat (Nima uchun kerak?)</h3>
            </div>
            <p class="text-slate-200">${esc(d.origin)}</p>
            <div class="rounded-xl bg-cyan-500/10 border border-cyan-500/25 p-4 text-cyan-50">
              <strong class="text-cyan-300">Hayotiy analogiya:</strong> ${esc(d.analogy)}
            </div>
            <div class="flex flex-wrap items-center gap-2 text-xs pt-1">
              <span class="text-slate-400 font-medium">Avval bilishingiz kerak:</span>
              ${d.prereqs.map(p => `<span class="px-3 py-1 rounded-full bg-slate-950 border border-slate-700 text-slate-200 font-mono text-xs">${esc(p)}</span>`).join('')}
            </div>
          </section>

          <!-- BLOCK 2 -->
          <section id="rd-blk-2" class="scroll-mt-16 rounded-2xl bg-[#0d1526] border border-slate-800/90 p-5 sm:p-6 space-y-4">
            <div class="flex items-center gap-3">
              <span class="w-7 h-7 rounded-xl bg-violet-500/20 text-violet-300 font-mono text-xs font-bold flex items-center justify-center shrink-0">2</span>
              <h3 class="text-base font-bold text-white tracking-tight">Qat’iy Ta’rif va Belgilar Lug‘ati</h3>
            </div>
            <p class="text-slate-200">${esc(t.theory)}</p>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
              ${d.symbols.map(([sym, desc]) => `
                <div class="rounded-xl bg-slate-950/85 border border-slate-800 p-4">
                  <div class="font-mono text-[15px] font-bold text-cyan-300 break-words">${esc(sym)}</div>
                  <div class="text-xs sm:text-[13px] text-slate-300 mt-1.5 leading-relaxed">${esc(desc)}</div>
                </div>
              `).join('')}
            </div>
            <div class="text-[14px] text-slate-200 bg-slate-950/70 border border-slate-800 rounded-xl p-4 leading-relaxed">
              <strong class="text-violet-300">Chegara shartlari:</strong> ${esc(d.edgeCases)}
            </div>
          </section>

          <!-- BLOCK 3 -->
          <section id="rd-blk-3" class="scroll-mt-16 rounded-2xl bg-[#0d1526] border border-slate-800/90 p-5 sm:p-6 space-y-4">
            <div class="flex items-center gap-3">
              <span class="w-7 h-7 rounded-xl bg-emerald-500/20 text-emerald-300 font-mono text-xs font-bold flex items-center justify-center shrink-0">3</span>
              <h3 class="text-base font-bold text-white tracking-tight">Formulalar va Qadam-baqadam Isbot</h3>
            </div>
            <div class="rounded-xl bg-slate-950/90 border border-cyan-500/35 p-5 text-center">
              <div class="font-mono text-lg sm:text-xl text-cyan-200 font-bold break-words leading-relaxed">${esc(t.formula)}</div>
            </div>
            <div class="rounded-xl border border-slate-800 overflow-hidden">
              <button onclick="toggleAccordion('rd-proof-body')" class="w-full px-4 py-3 bg-slate-950/85 hover:bg-slate-950 flex items-center justify-between text-xs sm:text-sm font-semibold text-emerald-300 transition">
                <span>${esc(d.proofTitle)}</span>
                <span id="rd-proof-body-icon">▲</span>
              </button>
              <div id="rd-proof-body" class="p-4 sm:p-5 bg-slate-950/50 space-y-2.5 text-[14px] font-mono text-slate-100 leading-relaxed">
                ${d.proofSteps.map(s => `<div class="p-3 rounded-xl bg-slate-900/75 border border-slate-800/85">${esc(s)}</div>`).join('')}
              </div>
            </div>
          </section>

          <!-- BLOCK 4 -->
          <section id="rd-blk-4" class="scroll-mt-16 rounded-2xl bg-[#0d1526] border border-slate-800/90 p-5 sm:p-6 space-y-4">
            <div class="flex items-center gap-3">
              <span class="w-7 h-7 rounded-xl bg-amber-500/20 text-amber-300 font-mono text-xs font-bold flex items-center justify-center shrink-0">4</span>
              <h3 class="text-base font-bold text-white tracking-tight">Bosqichma-bosqich Misollar (3 daraja)</h3>
            </div>
            <div class="space-y-3.5">
              ${exCard("1. OSON (Boshlang‘ich)", "bg-emerald-500/15 text-emerald-300 border-emerald-500/30", d.examples.easy)}
              ${exCard("2. O‘RTA (Standart)", "bg-amber-500/15 text-amber-300 border-amber-500/30", d.examples.medium)}
              ${exCard("3. MURAKKAB (Olimpiada / DTM)", "bg-violet-500/15 text-violet-300 border-violet-500/30", d.examples.hard)}
            </div>
          </section>

          <!-- BLOCK 4B: SEPARATE MISOLLAR & MASALALAR LINKS -->
          <section id="rd-blk-100" class="scroll-mt-16 rounded-2xl bg-[#0d1526] border border-emerald-500/35 p-5 sm:p-6 space-y-4">
            <div class="flex items-center gap-3">
              <span class="w-8 h-7 rounded-xl bg-emerald-500/20 text-emerald-300 font-mono text-xs font-bold flex items-center justify-center shrink-0">100</span>
              <h3 class="text-base font-bold text-white tracking-tight">Misollar va Masalalar (alohida bo‘limlarda)</h3>
            </div>
            <p class="text-sm text-slate-300 leading-relaxed">Har bir mavzu uchun 100 ta misol va 100 ta hayotiy masala alohida bo‘limlarga ajratilgan. Quyidagi tugmalar orqali aynan shu mavzu mashqlarini ochishingiz mumkin:</p>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <button onclick="closeReader(); openTopicExamples('${t.id}')" class="text-left rounded-2xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/35 p-4 transition space-y-1">
                <div class="text-xs font-mono font-bold text-emerald-300">MISOLLAR BO‘LIMI</div>
                <div class="text-base font-bold text-white">${typeof getPlanExampleCount === "function" ? getPlanExampleCount() : 100} ta misol →</div>
                <div class="text-xs text-slate-300">Oson, o‘rta va qiyin hisoblash misollari</div>
              </button>
              <button onclick="closeReader(); openTopicProblems('${t.id}')" class="text-left rounded-2xl bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/35 p-4 transition space-y-1">
                <div class="text-xs font-mono font-bold text-sky-300">MASALALAR BO‘LIMI</div>
                <div class="text-base font-bold text-white">${typeof getPlanExampleCount === "function" ? getPlanExampleCount() : 100} ta masala →</div>
                <div class="text-xs text-slate-300">Hayotiy va matnli masalalar yechimlari bilan</div>
              </button>
            </div>
          </section>


          <!-- BLOCK PRO: ENHANCED EXPLANATION -->
          <section id="rd-blk-pro" class="scroll-mt-16 rounded-2xl bg-gradient-to-br from-cyan-950/35 via-[#0d1526] to-slate-900/95 border border-cyan-500/40 p-5 sm:p-6 space-y-4">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <div class="flex items-center gap-3">
                <span class="px-2.5 h-7 rounded-xl bg-cyan-500/20 text-cyan-300 font-mono text-xs font-extrabold flex items-center justify-center shrink-0">⚡ PRO</span>
                <h3 class="text-base font-bold text-white tracking-tight">Kengaytirilgan Pro Tushuntirish va Strategiya</h3>
              </div>
              <span class="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-400/35">PRO & PREMIUM</span>
            </div>
            ${buildProExplanationHtml(t, d)}
          </section>

          <!-- BLOCK PREMIUM: LONG-FORM PROFESSIONAL ACADEMIC MONOGRAPH -->
          <section id="rd-blk-premium" class="scroll-mt-16 rounded-2xl bg-gradient-to-br from-amber-950/30 via-violet-950/25 to-[#0b1224] border border-amber-400/45 p-5 sm:p-7 space-y-5">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <div class="flex items-center gap-3">
                <span class="px-2.5 h-7 rounded-xl bg-amber-500/20 text-amber-300 font-mono text-xs font-extrabold flex items-center justify-center shrink-0">👑 PREMIUM</span>
                <h3 class="text-base sm:text-lg font-extrabold text-white tracking-tight">Professional Akademik Ma’ruza (To‘liq Monografiya)</h3>
              </div>
              <span class="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-200 border border-amber-400/40">CHUQUR TAHLIL</span>
            </div>
            ${buildPremiumMonographHtml(t, d)}
          </section>

          <!-- BLOCK 5 -->
          <section id="rd-blk-5" class="scroll-mt-16 rounded-2xl bg-[#0d1526] border border-slate-800/90 p-5 sm:p-6 space-y-4">
            <div class="flex items-center gap-3">
              <span class="w-7 h-7 rounded-xl bg-rose-500/20 text-rose-300 font-mono text-xs font-bold flex items-center justify-center shrink-0">5</span>
              <h3 class="text-base font-bold text-white tracking-tight">Ko‘p Uchraydigan Xatolar va Tuzoqlar</h3>
            </div>
            <div class="space-y-3">
              ${d.traps.map(([bad, good]) => `
                <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div class="rounded-xl bg-rose-500/10 border border-rose-500/25 p-4 text-[14px] text-rose-100 leading-relaxed">
                    <div class="font-bold text-rose-300 mb-1.5 text-xs uppercase tracking-wider">× Xato yondashuv</div>
                    <div>${esc(bad)}</div>
                  </div>
                  <div class="rounded-xl bg-emerald-500/10 border border-emerald-500/25 p-4 text-[14px] text-emerald-100 leading-relaxed">
                    <div class="font-bold text-emerald-300 mb-1.5 text-xs uppercase tracking-wider">✓ To‘g‘ri yondashuv</div>
                    <div>${esc(good)}</div>
                  </div>
                </div>
              `).join('')}
            </div>
          </section>

          <!-- BLOCK 6 -->
          <section id="rd-blk-6" class="scroll-mt-16 rounded-2xl bg-[#0d1526] border border-slate-800/90 p-5 sm:p-6 space-y-4">
            <div class="flex items-center gap-3">
              <span class="w-7 h-7 rounded-xl bg-cyan-500/20 text-cyan-300 font-mono text-xs font-bold flex items-center justify-center shrink-0">6</span>
              <h3 class="text-base font-bold text-white tracking-tight">Amaliy Qo‘llanilishi va O‘zini Tekshirish (3 savol)</h3>
            </div>
            <div class="rounded-xl bg-slate-950/75 border border-slate-800 p-4 text-slate-200 leading-relaxed">
              <strong class="text-cyan-300">Qayerda ishlatiladi:</strong> ${esc(d.applications)}
            </div>
            <div class="space-y-3.5">
              ${currentSelfChecks.map((sc, qi) => `
                <div class="rounded-xl bg-slate-950/85 border border-slate-800 p-4 sm:p-5 space-y-3">
                  <div class="rd-text font-semibold text-white">${qi + 1}. ${esc(sc.q)}</div>
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    ${sc.opts.map((opt, oi) => `
                      <button onclick="answerDeepCheck(${qi}, ${oi})"
                        class="p-3 rounded-xl bg-slate-900 border border-slate-700 hover:border-cyan-400/60 text-left text-[13.5px] font-mono text-slate-100 transition">${esc(opt)}</button>
                    `).join('')}
                  </div>
                  <div class="flex items-center justify-between gap-2">
                    <button onclick="document.getElementById('rd-hint-${qi}').classList.toggle('hidden')" class="text-xs text-amber-300 hover:underline font-medium">💡 Maslahatni ko‘rish</button>
                  </div>
                  <div id="rd-hint-${qi}" class="hidden text-xs sm:text-[13px] text-amber-100 bg-amber-500/10 border border-amber-500/25 rounded-xl p-3">${esc(sc.hint)}</div>
                  <div id="rd-fb-${qi}" class="hidden text-xs sm:text-[13px] p-3 rounded-xl"></div>
                </div>
              `).join('')}
            </div>
          </section>

          <!-- BOTTOM LESSON NAVIGATION (inside scroll flow, doesn't shrink viewport) -->
          <div class="rounded-2xl bg-[#0a1224] border border-slate-800 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-2.5">
              <button onclick="navReader(-1)" class="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs sm:text-sm font-semibold text-slate-100 transition">← Oldingi mavzu</button>
              <button onclick="navReader(1)" class="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs sm:text-sm font-semibold text-slate-100 transition">Keyingi mavzu →</button>
            </div>
            <button id="rd-btn-master" onclick="toggleCurrentMastered()" class="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2"></button>
          </div>
        </div>
      `;

      renderStudyChecklist(topicId);
      updateReaderMasterButton(topicId);
      renderTopicExamples();

      applyReaderWindowMode();
      document.getElementById('reader-modal').classList.remove('hidden');
      document.body.style.overflow = 'hidden';
      scrollBox.scrollTop = 0;
    }

    function answerDeepCheck(qi, oi) {
      const sc = currentSelfChecks[qi];
      if (!sc) return;
      const fb = document.getElementById(`rd-fb-${qi}`);
      if (!fb) return;
      const ok = oi === sc.ans;
      fb.classList.remove('hidden');
      if (ok) {
        fb.className = 'text-xs sm:text-[13px] p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-200';
        fb.textContent = `✓ Barakalla, to‘g‘ri! ${sc.sol}`;
      } else {
        fb.className = 'text-xs sm:text-[13px] p-3 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-200';
        fb.textContent = `× Noto‘g‘ri. Yana urinib ko‘ring yoki maslahatni oching.`;
      }
    }

    function closeReader() {
      document.getElementById('reader-modal').classList.add('hidden');
      document.body.style.overflow = '';
      ui.activeReaderTopicId = null;
    }

    function navReader(delta) {
      if (!ui.activeReaderTopicId) return;
      const pool = ui.filteredTopics.length ? ui.filteredTopics : ALL_TOPICS;
      const idx = pool.findIndex(t => t.id === ui.activeReaderTopicId);
      if (idx === -1) return;
      const nextIdx = (idx + delta + pool.length) % pool.length;
      openReader(pool[nextIdx].id);
    }

    function tierBadge(tier) {
      if (tier === 'easy') return ['Oson', 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'];
      if (tier === 'medium') return ['O‘rta', 'bg-amber-500/15 text-amber-300 border-amber-500/30'];
      return ['Qiyin', 'bg-violet-500/15 text-violet-300 border-violet-500/30'];
    }

    function filterTopicExamples(f) {
      ex100State.filter = f;
      ex100State.limit = 20;
      ['all', 'easy', 'medium', 'hard'].forEach(k => {
        const el = document.getElementById(`ex100-tab-${k}`);
        if (!el) return;
        el.className = k === f
          ? "px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/35 font-semibold"
          : "px-3 py-1.5 rounded-xl bg-slate-950 text-slate-300 border border-slate-800 hover:text-white font-semibold";
      });
      renderTopicExamples();
    }

    function loadMoreTopicExamples() {
      ex100State.limit += 20;
      renderTopicExamples();
    }

    function toggleAllEx100Solutions() {
      ex100State.showAll = !ex100State.showAll;
      renderTopicExamples();
    }

    function renderTopicExamples() {
      const topic = ALL_TOPICS.find(t => t.id === ex100State.topicId);
      const listEl = document.getElementById('ex100-list');
      if (!topic || !listEl) return;

      const all = generate100Examples(topic);
      const filtered = ex100State.filter === 'all' ? all : all.filter(x => x.tier === ex100State.filter);
      const slice = filtered.slice(0, ex100State.limit);

      document.getElementById('ex100-info').textContent = `Ko‘rsatilmoqda: 1–${slice.length} / ${filtered.length}`;
      const rem = filtered.length - slice.length;
      const moreWrap = document.getElementById('ex100-more-wrap');
      if (rem > 0) {
        document.getElementById('ex100-rem').textContent = String(rem);
        moreWrap.classList.remove('hidden');
      } else {
        moreWrap.classList.add('hidden');
      }

      listEl.innerHTML = slice.map(item => {
        const [lbl, cls] = tierBadge(item.tier);
        return `
          <div class="rounded-xl bg-slate-950/80 border border-slate-800/90 p-4 flex flex-col justify-between gap-3">
            <div class="flex items-start justify-between gap-3">
              <div class="text-[14.5px] text-white font-medium leading-relaxed"><span class="font-mono text-cyan-300 font-bold mr-1.5">#${item.num}</span>${esc(item.q)}</div>
              <span class="shrink-0 text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-lg border ${cls}">${lbl}</span>
            </div>
            <div class="space-y-2">
              <div class="flex items-center justify-between gap-2">
                <button onclick="document.getElementById('ex100-sol-${item.num}').classList.toggle('hidden')" class="text-xs font-semibold text-emerald-300 hover:underline">Yechimni ko‘rsatish / yashirish</button>
                <span class="text-[11px] font-mono text-slate-500">№ ${item.num}</span>
              </div>
              <div id="ex100-sol-${item.num}" class="${ex100State.showAll ? '' : 'hidden'} rounded-xl bg-slate-900/95 border border-slate-800 p-3 text-[13px] font-mono text-slate-100 space-y-1.5 leading-relaxed">
                <div class="text-emerald-300 font-bold">Javob: ${esc(item.ans)}</div>
                <div class="text-slate-300">${esc(item.steps)}</div>
              </div>
            </div>
          </div>
        `;
      }).join('');
    }

    // ---------- RESET MODAL ----------
    function openResetModal() {
      document.getElementById('reset-modal').classList.remove('hidden');
    }
    function closeResetModal() {
      document.getElementById('reset-modal').classList.add('hidden');
    }
    function confirmResetProgress() {
      appState.completed.clear();
      appState.studySteps = {};
      appState.quizAttempts = 0;
      appState.quizBestPct = 0;
      saveState(true);
      updateProgressUI();
      renderSidebarSections();
      renderTopics();
      if (ui.view === 'profile' && typeof renderProfileView === 'function') renderProfileView();
      closeResetModal();
    }


// ---------- PRO & PREMIUM DEEP CONTENT GENERATORS ----------
function buildProExplanationHtml(t, d) {
  const unlocked = typeof isProActive === 'function' && isProActive();
  if (!unlocked) {
    return `
      <div class="rounded-xl bg-slate-950/80 border border-cyan-500/25 p-4 sm:p-5 space-y-3">
        <p class="text-sm text-slate-300 leading-relaxed">
          <strong class="text-cyan-200">«${esc(t.title)}»</strong> mavzusining Pro darajadagi chuqurlashtirilgan tushuntirishi:
          intuitiv talqin, imtihonda eng tez yechish algoritmi, yashirin tuzoqlar ro‘yxati va <strong>2× ko‘p (200 ta) misol va masala</strong> to‘plami.
        </p>
        <div class="flex flex-wrap items-center gap-2.5 pt-1">
          <button type="button" onclick="openPricingModal('pro')"
            class="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-extrabold shadow-lg shadow-cyan-500/20 transition">
            ⚡ Pro tarifini ochish (29 000 so‘m/oy) →
          </button>
        </div>
      </div>
    `;
  }
  const branchName = t.branch === 'algebra' ? 'Algebra' : 'Geometriya';
  return `
    <div class="space-y-4 text-sm text-slate-200 leading-[1.85]">
      <div class="rounded-xl bg-slate-950/80 border border-cyan-500/25 p-4 space-y-2">
        <div class="text-xs font-mono font-bold text-cyan-300 uppercase">1. Chuqur Intuitiv Talqin</div>
        <p>«<strong>${esc(t.title)}</strong>» tushunchasi ${branchName} fanining <em>${esc(t.sectionName)}</em> bo‘limida tayanch bog‘lovchi rolini o‘ynaydi. Asosiy formula <code class="px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-200 font-mono">${esc(t.formula)}</code> ni shunchaki yodlab qolmasdan, undagi har bir o‘zgaruvchining ma’nosini va bir kattalik o‘zgarganda natija qanday siljishini ko‘ra bilish muhimdir.</p>
      </div>
      <div class="rounded-xl bg-slate-950/80 border border-cyan-500/25 p-4 space-y-2">
        <div class="text-xs font-mono font-bold text-cyan-300 uppercase">2. Imtihon va DTM uchun Tezkor Yechish Algoritmi</div>
        <ol class="list-decimal list-inside space-y-1.5 text-slate-300">
          <li>Masala shartidagi barcha berilgan kattaliklarni <code class="text-cyan-200 font-mono">${esc(t.formula)}</code> tuzilmasiga moslab yozib oling.</li>
          <li>Cheklov va aniqlanish sohasini (nolga bo‘linmaslik, musbatlik, geometrik tengsizliklar) dastlabki qadamdayoq tekshiring.</li>
          <li>Hisoblashni bajarishdan oldin umumiy ko‘paytuvchi yoki qisqartirish imkoniyatlarini qidiring — bu vaqtni 2 barobar tejaydi.</li>
          <li>Olingan javobni teskari o‘rniga qo‘yib yoki o‘lchov birligi bo‘yicha mantiqan tekshirib ko‘ring.</li>
        </ol>
      </div>
      <div class="rounded-xl bg-slate-950/80 border border-emerald-500/25 p-4 flex items-center justify-between gap-3 flex-wrap">
        <div class="text-xs text-emerald-200">⚡ Pro obunangiz tufayli ushbu mavzuda <strong>${typeof getPlanExampleCount === 'function' ? getPlanExampleCount() : 200} ta misol va masala</strong> ochiq!</div>
        <button type="button" onclick="closeReader(); openTopicExamples('${t.id}')" class="px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs font-bold hover:bg-emerald-500/30 transition">Misollar →</button>
      </div>
    </div>
  `;
}

function buildPremiumMonographHtml(t, d) {
  const unlocked = typeof isPremiumActive === 'function' && isPremiumActive();
  if (!unlocked) {
    return `
      <div class="rounded-2xl bg-slate-950/85 border border-amber-400/30 p-5 space-y-3.5">
        <p class="text-sm text-slate-300 leading-relaxed">
          Premium versiyada <strong class="text-amber-200">«${esc(t.title)}»</strong> mavzusi qisqa konspekt emas, balki <strong>uzun, professional akademik monografiya</strong> shaklida taqdim etiladi:
          aksiomatik poydevor, rasmiy isbot arxitekturasi, olimpiada strategiyalari, fizika va IT dagi real qo‘llanilishlar hamda chuqur xatolar tahlili.
          Shuningdek, <strong>3× (300 ta) misol/masala</strong> va <strong>sovg‘a «Kitoblar» kutubxonasi</strong> ochiladi.
        </p>
        <div class="flex flex-wrap items-center gap-2.5">
          <button type="button" onclick="openPricingModal('premium')"
            class="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-violet-500 hover:from-amber-300 hover:to-violet-400 text-slate-950 text-xs font-extrabold shadow-lg shadow-amber-500/25 transition">
            👑 Premium tarifini ochish (59 000 so‘m/oy) →
          </button>
        </div>
      </div>
    `;
  }

  const branchName = t.branch === 'algebra' ? 'Algebra va Matematik Analiz' : 'Evklid va Analitik Geometriya';
  return `
    <article class="space-y-6 text-[14.5px] sm:text-[15.5px] text-slate-200 leading-[1.95]">
      <div class="rounded-2xl bg-slate-950/80 border border-amber-400/25 p-5 sm:p-6 space-y-3">
        <h4 class="text-sm sm:text-base font-extrabold text-amber-300 tracking-wide uppercase">I. Tarixiy kelib chiqishi va aksiomatik poydevor</h4>
        <p><strong>${esc(t.title)}</strong> nazariyasi ${branchName} yo‘nalishining eng muhim fundamental bo‘g‘inlaridan biri bo‘lib, u <em>«${esc(t.sectionName)}»</em> bo‘limining mantiqiy yadrosini tashkil etadi. Tarixan bu tushuncha amaliy o‘lchash, astronomik hisob-kitoblar va mexanik qonuniyatlarni aniq matematik tilga o‘tkazish ehtiyojidan vujudga kelgan. Qadimgi yunon geometrlari, o‘rta asr sharq allomalari (xususan Al-Xorazmiy va Umar Xayyom maktablari) hamda XVII–XIX asr Yevropa matematiklari ushbu g‘oyani qat’iy aksiomatik shaklga keltirganlar.</p>
        <p>Zamonaviy matematikada «${esc(t.title)}» alohida qoida sifatida emas, balki kengroq strukturaviy tizimning ajralmas qismi sifatida qaraladi. Uning asosiy matematik ifodasi — <code class="px-2 py-0.5 rounded bg-amber-500/15 text-amber-200 font-mono">${esc(t.formula)}</code> — o‘zgaruvchilar va geometrik/sonli obyektlar o‘rtasidagi invariant (o‘zgarmas) munosabatni belgilaydi. Aynan shu invariantlik xossasi tufayli bu qonuniyat turli koordinata tizimlarida va murakkab fazoviy modellarda ham o‘z kuchini saqlab qoladi.</p>
      </div>

      <div class="rounded-2xl bg-slate-950/80 border border-amber-400/25 p-5 sm:p-6 space-y-3">
        <h4 class="text-sm sm:text-base font-extrabold text-amber-300 tracking-wide uppercase">II. Rasmiy matematik ta’rif va qat’iy isbot arxitekturasi</h4>
        <p>Rasmiy akademik ta’rifga ko‘ra: ${esc(t.summary || d.definition || '')} Ushbu ta’rifning har bir sharti («zaruriy» va «yetarli» shartlar) qat’iy mantiqiy ma’noga ega. Agar shartlardan birortasi bajarilmasa, asosiy bog‘lanish buzilishi yoki maxsus (degenerativ) holat yuzaga kelishi mumkin.</p>
        <p>Isbot strategiyasini tushunish uchun uch bosqichli deduktiv zanjirga e’tibor bering: (1) <strong>Boshlang‘ich farazlar va aniqlanish sohasi</strong>ni qat’iy belgilash; (2) <strong>Ekvivalent almashtirishlar</strong> (teng kuchli o‘tishlar ⇔) yordamida ifodani kanonik ko‘rinishga keltirish; (3) <strong>Chegara holatlar</strong> (nol, manfiy qiymatlar, cheksizlikka intilish yoki ekstremal burchaklar)da formulaning uzluksizligini tekshirish. Shu uch qadam to‘liq bajarilgandagina isbot akademik jihatdan mukammal hisoblanadi.</p>
      </div>

      <div class="rounded-2xl bg-slate-950/80 border border-amber-400/25 p-5 sm:p-6 space-y-3">
        <h4 class="text-sm sm:text-base font-extrabold text-amber-300 tracking-wide uppercase">III. Tuzilmaviy teoremalar, natijalar va bog‘liq bo‘limlar</h4>
        <p>«${esc(t.title)}» mavzusidan bevosita kelib chiqadigan bir nechta muhim natijalar mavjud. Birinchidan, to‘g‘ridan-to‘g‘ri bog‘lanishdan tashqari uning <strong>teskari teoremasi</strong> ham ko‘plab olimpiada masalalarida asosiy kalit bo‘lib xizmat qiladi: ya’ni natija bajarilganda boshlang‘ich konfiguratsiya qanday xossaga ega bo‘lishini tiklash mumkin. Ikkinchidan, bu mavzu yuqori sinf va universitet kurslaridagi <em>funksional analiz, chiziqli algebra, differensial tenglamalar va ehtimollar nazariyasi</em> bilan bevosita kesishadi.</p>
        <p>Amaliy kuzatuvlar shuni ko‘rsatadiki, <strong>${esc(t.sectionName)}</strong> bo‘limini mukammal o‘zlashtirgan talabalar keyingi murakkab mavzularni 2–3 barobar tezroq tushunadilar, chunki ko‘plab murakkab teoremalar aslida aynan <code class="text-amber-200 font-mono">${esc(t.formula)}</code> prinsipining umumlashgan ko‘rinishidir.</p>
      </div>

      <div class="rounded-2xl bg-slate-950/80 border border-amber-400/25 p-5 sm:p-6 space-y-3">
        <h4 class="text-sm sm:text-base font-extrabold text-amber-300 tracking-wide uppercase">IV. Olimpiada, Milliy Sertifikat va Xalqaro imtihon strategiyalari</h4>
        <p>Murakkab imtihonlarda (Milliy sertifikat A+, SAT Math, A-Level, Xalqaro olimpiadalar) «${esc(t.title)}» mavzusi ko‘pincha yashirin ko‘rinishda — parametrli tenglama, optimallashtirish masalasi yoki kombinatsiyalashgan geometrik chizma ichida beriladi. Professional yondashuv quyidagi 4 ta usulga tayanadi:</p>
        <ul class="list-disc list-inside space-y-2 text-slate-300">
          <li><strong>O‘zgaruvchi almashtirish (Substitutsiya):</strong> murakkab tarkibli ifodani bitta yangi belgi bilan almashtirib, uni «${esc(t.title)}» standart shakliga keltirish.</li>
          <li><strong>Simmetriya va invariantlikni izlash:</strong> ifoda o‘zgaruvchilarni almashtirganda o‘zgarmasa, yechim ham simmetrik xossaga ega bo‘lishini ishlatish.</li>
          <li><strong>Baholash (Tengsizliklar) usuli:</strong> aniq qiymatni topish qiyin bo‘lganda, yuqori va quyi chegaralarni (Koshi tengsizligi, uchburchak tengsizligi) qo‘llab yagona yechimni siqib chiqarish.</li>
          <li><strong>Geometrik vizualizatsiya:</strong> algebraik masalani koordinata tekisligida grafik yoki masofa sifatida tasavvur qilish.</li>
        </ul>
      </div>

      <div class="rounded-2xl bg-slate-950/80 border border-amber-400/25 p-5 sm:p-6 space-y-3">
        <h4 class="text-sm sm:text-base font-extrabold text-amber-300 tracking-wide uppercase">V. Fizika, Muhandislik va Dasturlash (IT) da real qo‘llanilishi</h4>
        <p>Matematik bilimning haqiqiy kuchi uning real dunyodagi modellarida namoyon bo‘ladi. «${esc(t.title)}» qonuniyatlari zamonaviy kompyuter grafikasi (3D o‘yin dvigatellari va ray-tracing), sun’iy intellekt algoritmlarining optimallashtirish qatlamlari, kriptografiya xavfsizlik protokollari, shuningdek muhandislikda konstruksiya mustahkamligi va elektromagnit to‘lqinlarni hisoblashda faol qo‘llaniladi. Masalan, dasturlashda katta ma’lumotlar oqimini tez qayta ishlash uchun aynan shunday matematik soddalashtirishlar algoritm murakkabligini <code>O(n²)</code> dan <code>O(n log n)</code> yoki <code>O(1)</code> gacha tushirishga yordam beradi.</p>
      </div>

      <div class="rounded-2xl bg-slate-950/80 border border-amber-400/25 p-5 sm:p-6 space-y-3">
        <h4 class="text-sm sm:text-base font-extrabold text-amber-300 tracking-wide uppercase">VI. Chuqur xatolar tahlili va o‘zini-o‘zi tekshirish tizimi</h4>
        <p>Hatto kuchli o‘quvchilar ham bosim ostida uchta klassik xatoga yo‘l qo‘yadilar: (1) tenglamaning ikki tomonini nolga teng bo‘lishi mumkin bo‘lgan ifodaga bo‘lib yuborish natijasida ildiz yo‘qotish; (2) kvadratga ko‘tarish yoki logarifmlashda chet ildizlarni tekshirmay qoldirish; (3) geometrik chizmadagi xususiy holatni umumiy qoida deb qabul qilish. Har bir masalani yakunlagach, <strong>«Chegara testi»</strong>ni o‘tkazing: parametrlarga 0, 1 yoki oddiy kichik sonlar qo‘yib, umumiy javobingiz shu xususiy holatda ham to‘g‘ri ishlashini tasdiqlang.</p>
      </div>

      <div class="rounded-2xl bg-gradient-to-r from-amber-500/15 via-violet-500/15 to-emerald-500/15 border border-amber-400/35 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="text-xs sm:text-sm text-amber-100">
          👑 <strong>Premium imtiyozingiz:</strong> Ushbu mavzuda <strong>300 ta misol va 300 ta masala (3×)</strong> hamda <strong>Sovg‘a Kitoblar</strong> kutubxonasi to‘liq ochiq!
        </div>
        <button type="button" onclick="closeReader(); switchView('books');"
          class="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold transition shrink-0">
          📚 Kitoblarga o‘tish →
        </button>
      </div>
    </article>
  `;
}

// ---------- FULL-SCREEN "BO'LIMLAR (26)" VIEW ----------
const sectionsMainFilter = { branch: 'all', diff: 'all' };

function setSectionsMainBranch(b) {
  sectionsMainFilter.branch = b;
  renderSectionsView();
}

function setSectionsMainDiff(d) {
  sectionsMainFilter.diff = d;
  renderSectionsView();
}

function getAllSectionsList() {
  const alg = typeof ALGEBRA_SECTIONS !== 'undefined' ? ALGEBRA_SECTIONS : [];
  const geo = typeof GEOMETRY_SECTIONS !== 'undefined' ? GEOMETRY_SECTIONS : [];
  return [...alg, ...geo];
}

function selectSectionFromMain(secId) {
  const allSecs = getAllSectionsList();
  const sec = allSecs.find(s => s.id === secId);
  ui.sectionId = secId;
  if (sec) ui.branch = sec.branch;
  ui.visibleLimit = 36;
  switchView('encyclopedia');
  if (typeof applyFilters === 'function') applyFilters();
}

function renderSectionsView() {
  const grid = document.getElementById('sections-main-grid');
  const allSecs = getAllSectionsList();
  if (!grid || allSecs.length === 0) return;

  ['all', 'algebra', 'geometriya'].forEach(b => {
    const btn = document.getElementById(`secv-branch-${b}`);
    if (btn) {
      btn.className = sectionsMainFilter.branch === b
        ? 'px-4 py-2 rounded-xl bg-cyan-500/20 text-cyan-200 border border-cyan-500/40 text-xs font-bold transition'
        : 'px-4 py-2 rounded-xl bg-slate-900 text-slate-400 hover:text-white border border-slate-800 text-xs font-semibold transition';
    }
  });

  ['all', "Boshlang'ich", "O'rta", 'Yuqori'].forEach((d, idx) => {
    const key = ['all', 'easy', 'med', 'hard'][idx];
    const btn = document.getElementById(`secv-diff-${key}`);
    if (btn) {
      btn.className = sectionsMainFilter.diff === d
        ? 'px-3.5 py-2 rounded-xl bg-violet-500/20 text-violet-200 border border-violet-500/40 text-xs font-bold transition'
        : 'px-3.5 py-2 rounded-xl bg-slate-900 text-slate-400 hover:text-white border border-slate-800 text-xs font-semibold transition';
    }
  });

  const filtered = allSecs.filter(sec => {
    if (sectionsMainFilter.branch !== 'all' && sec.branch !== sectionsMainFilter.branch) return false;
    if (sectionsMainFilter.diff !== 'all' && sec.diff !== sectionsMainFilter.diff) return false;
    return true;
  });

  grid.innerHTML = filtered.map(sec => {
    let total = 0, done = 0;
    for (let i = 0; i < ALL_TOPICS.length; i++) {
      const t = ALL_TOPICS[i];
      if (t.sectionId === sec.id) {
        total++;
        if (appState.completed.has(t.id)) done++;
      }
    }
    const pct = total ? Math.round((done / total) * 100) : 0;
    const isAlg = sec.branch === 'algebra';
    const badgeCls = isAlg
      ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35'
      : 'bg-violet-500/15 text-violet-300 border-violet-500/35';
    const barCls = isAlg ? 'from-cyan-400 to-blue-500' : 'from-violet-400 to-fuchsia-500';
    return `
      <button type="button" onclick="selectSectionFromMain('${sec.id}')"
        class="text-left rounded-2xl glass-card glass-hover p-5 flex flex-col justify-between gap-4 border border-slate-800/90 hover:border-cyan-500/40 transition">
        <div class="space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-mono font-extrabold px-2.5 py-1 rounded-lg border ${badgeCls}">${esc(sec.code)}</span>
            <span class="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${diffBadgeStyle(sec.diff)}">${esc(sec.diff)}</span>
          </div>
          <h3 class="text-base font-extrabold text-white leading-snug">${esc(sec.name)}</h3>
          <div class="text-xs text-slate-400">${isAlg ? 'Algebra' : 'Geometriya'} · ${total} ta mavzu</div>
        </div>
        <div class="space-y-1.5 w-full">
          <div class="flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span>O‘rganildi: ${done}/${total}</span>
            <span class="text-white font-bold">${pct}%</span>
          </div>
          <div class="h-2 rounded-full bg-slate-900 overflow-hidden">
            <div class="h-full rounded-full bg-gradient-to-r ${barCls}" style="width:${pct}%"></div>
          </div>
        </div>
      </button>
    `;
  }).join('');
}
