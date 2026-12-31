/* MathSpace v24 — Premium Kitoblar Kutubxonasi (Admin qo'shish paneli + PDF/Google Drive o'quvchi + Lokal kitoblar) */
(function () {
  // =========================================================================
  // LOKAL KITOBLAR (ixtiyoriy):
  // Agar kitob PDF faylini `books/` papkasiga qo'ysangiz, shu ro'yxatga ham
  // qo'shib qo'yishingiz mumkin. Aks holda ilova ichidan Admin sifatida
  // "+ Yangi kitob qo'shish" tugmasi orqali Supabase'ga qo'shish eng qulay!
  // =========================================================================
  const LOCAL_BOOKS = [
    /* Namuna:
    {
      id: 'local-algebra-1',
      title: 'Algebra asoslari',
      subtitle: 'Tenglamalar va funksiyalar bo‘yicha to‘liq qo‘llanma',
      author: 'Muallif ismi',
      category: 'Algebra',
      pages: 180,
      badge: 'PDF',
      coverUrl: '',
      fileUrl: 'books/algebra.pdf',
      source: 'local'
    }
    */
  ];

  const CATEGORY_STYLES = {
    Algebra: { gradient: 'from-cyan-500/30 via-blue-600/20 to-slate-900', accent: 'text-cyan-300' },
    Geometriya: { gradient: 'from-violet-500/30 via-fuchsia-600/20 to-slate-900', accent: 'text-violet-300' },
    Olimpiada: { gradient: 'from-amber-500/30 via-orange-600/20 to-slate-900', accent: 'text-amber-300' },
    Analiz: { gradient: 'from-emerald-500/30 via-teal-600/20 to-slate-900', accent: 'text-emerald-300' },
    Spravochnik: { gradient: 'from-sky-500/30 via-indigo-600/20 to-slate-900', accent: 'text-sky-300' },
    Boshqa: { gradient: 'from-rose-500/30 via-pink-600/20 to-slate-900', accent: 'text-rose-300' }
  };

  const booksState = {
    remoteBooks: [],
    loaded: false,
    loading: false,
    category: 'all',
    search: '',
    activeBook: null,
    editingBookId: null
  };

  function normalizeBook(row, source) {
    return {
      id: String(row.id || ''),
      title: String(row.title || 'Nomsiz kitob'),
      subtitle: String(row.subtitle || ''),
      author: String(row.author || 'MathSpace'),
      category: String(row.category || 'Algebra'),
      pages: Number(row.pages) || 0,
      badge: String(row.badge || 'SOVG‘A'),
      coverUrl: String(row.cover_url || row.coverUrl || ''),
      fileUrl: String(row.file_url || row.fileUrl || ''),
      chapters: Array.isArray(row.chapters) ? row.chapters : null,
      source: source || row.source || 'supabase'
    };
  }

  function getAllBooks() {
    const locals = LOCAL_BOOKS.map(b => normalizeBook(b, 'local'));
    return [...booksState.remoteBooks, ...locals];
  }

  // Convert Google Drive sharing link to embeddable preview + direct download URL
  function parseBookUrls(rawUrl) {
    const url = String(rawUrl || '').trim();
    if (!url) return { previewUrl: '', downloadUrl: '', isGoogleDrive: false, isPdf: false };
    const gdMatch = url.match(/drive\.google\.com\/file\/d\/([^/?#]+)/i) || url.match(/drive\.google\.com\/open\?id=([^&]+)/i);
    if (gdMatch && gdMatch[1]) {
      const id = gdMatch[1];
      return {
        previewUrl: `https://drive.google.com/file/d/${id}/preview`,
        downloadUrl: `https://drive.google.com/uc?export=download&id=${id}`,
        isGoogleDrive: true,
        isPdf: true
      };
    }
    const lower = url.toLowerCase();
    const isPdf = lower.includes('.pdf') || lower.includes('/storage/v1/object/public/books/');
    return { previewUrl: url, downloadUrl: url, isGoogleDrive: false, isPdf };
  }

  function setAdminFeedback(msg, type) {
    const el = document.getElementById('bk-admin-feedback');
    if (!el) return;
    if (!msg) {
      el.classList.add('hidden');
      el.textContent = '';
      return;
    }
    const cls = type === 'error'
      ? 'bg-rose-500/15 border-rose-500/40 text-rose-200'
      : (type === 'success' ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200' : 'bg-cyan-500/15 border-cyan-500/40 text-cyan-200');
    el.className = `rounded-xl border px-3.5 py-2.5 text-xs font-medium ${cls}`;
    el.textContent = msg;
    el.classList.remove('hidden');
  }

  window.refreshBooksFromServer = async function (force) {
    if (booksState.loading) return;
    if (!force && booksState.loaded) return;
    if (typeof window.__mathSpaceSupabaseListBooks !== 'function') {
      booksState.loaded = true;
      renderBooksGridOnly();
      return;
    }
    booksState.loading = true;
    renderBooksGridOnly();
    const res = await window.__mathSpaceSupabaseListBooks();
    booksState.loading = false;
    booksState.loaded = true;
    if (res && res.ok && Array.isArray(res.books)) {
      booksState.remoteBooks = res.books.map(r => normalizeBook(r, 'supabase'));
    }
    renderBooksGridOnly();
  };

  window.setBooksCategory = function (cat) {
    booksState.category = cat || 'all';
    renderBooksGridOnly();
  };

  window.setBooksSearch = function (q) {
    booksState.search = String(q || '').trim().toLowerCase();
    renderBooksGridOnly();
  };

  function renderBooksGridOnly() {
    const grid = document.getElementById('books-grid');
    const emptyEl = document.getElementById('books-empty-state');
    const countEl = document.getElementById('books-count-badge');
    const lockBox = document.getElementById('books-locked-banner');
    const adminAddBtn = document.getElementById('books-admin-add-btn');
    if (!grid) return;

    const canRead = typeof canAccessBooks === 'function' ? canAccessBooks() : (typeof isPremiumActive === 'function' && isPremiumActive());
    const isAdmin = typeof isAdminUser === 'function' && isAdminUser();

    if (lockBox) lockBox.classList.toggle('hidden', canRead);
    if (adminAddBtn) adminAddBtn.classList.toggle('hidden', !isAdmin);

    // Update category filter buttons
    ['all', 'Algebra', 'Geometriya', 'Olimpiada', 'Analiz', 'Spravochnik', 'Boshqa'].forEach(cat => {
      const btn = document.getElementById(`bk-cat-${cat}`);
      if (!btn) return;
      btn.className = booksState.category === cat
        ? 'px-3.5 py-1.5 rounded-xl bg-amber-500/20 text-amber-200 border border-amber-400/45 text-xs font-bold transition'
        : 'px-3.5 py-1.5 rounded-xl bg-slate-900 text-slate-400 hover:text-white border border-slate-800 text-xs font-semibold transition';
    });

    if (booksState.loading) {
      grid.innerHTML = `<div class="col-span-full py-12 text-center text-sm text-slate-400">⏳ Kitoblar yuklanmoqda...</div>`;
      if (emptyEl) emptyEl.classList.add('hidden');
      return;
    }

    const all = getAllBooks();
    if (countEl) countEl.textContent = `${all.length} ta kitob`;

    const filtered = all.filter(b => {
      if (booksState.category !== 'all' && b.category !== booksState.category) return false;
      if (booksState.search) {
        const hay = `${b.title} ${b.subtitle} ${b.author} ${b.category}`.toLowerCase();
        if (!hay.includes(booksState.search)) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      grid.innerHTML = '';
      if (emptyEl) {
        emptyEl.classList.remove('hidden');
        const emptyAddBtn = document.getElementById('books-empty-add-btn');
        if (emptyAddBtn) emptyAddBtn.classList.toggle('hidden', !isAdmin);
        const emptyTitle = document.getElementById('books-empty-title');
        const emptyDesc = document.getElementById('books-empty-desc');
        if (all.length === 0) {
          if (emptyTitle) emptyTitle.textContent = 'Hozircha kitoblar qo‘shilmagan';
          if (emptyDesc) {
            emptyDesc.textContent = isAdmin
              ? 'Yuqoridagi «+ Yangi kitob qo‘shish» tugmasi orqali PDF fayl yoki Google Drive havolasini qo‘shing — barcha Premium foydalanuvchilarga darhol ko‘rinadi.'
              : 'Tez orada bu yerda Premium obunachilar uchun maxsus matematika kitoblari paydo bo‘ladi.';
          }
        } else {
          if (emptyTitle) emptyTitle.textContent = 'Qidiruv bo‘yicha kitob topilmadi';
          if (emptyDesc) emptyDesc.textContent = 'Boshqa kalit so‘z yoki kategoriya tanlab ko‘ring.';
        }
      }
      return;
    }

    if (emptyEl) emptyEl.classList.add('hidden');

    grid.innerHTML = filtered.map(b => {
      const st = CATEGORY_STYLES[b.category] || CATEGORY_STYLES.Algebra;
      const coverHtml = b.coverUrl
        ? `<div class="h-44 w-full rounded-xl overflow-hidden border border-slate-800 bg-slate-950"><img src="${esc(b.coverUrl)}" alt="${esc(b.title)}" class="w-full h-full object-cover" loading="lazy" /></div>`
        : `<div class="h-32 w-full rounded-xl bg-gradient-to-br ${st.gradient} border border-slate-700/60 p-4 flex flex-col justify-between">
             <div class="flex items-center justify-between gap-2">
               <span class="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-200 border border-amber-400/40">${esc(b.badge)}</span>
               <span class="text-[11px] font-mono text-slate-300">${esc(b.category)}</span>
             </div>
             <div class="text-xs font-mono ${st.accent} opacity-90">${b.pages > 0 ? b.pages + ' bet' : 'Elektron nashr'}</div>
           </div>`;

      const adminControls = (isAdmin && b.source === 'supabase') ? `
        <div class="flex items-center gap-1.5 pt-2 border-t border-slate-800/80">
          <button type="button" onclick="openBookAdminModal('${esc(b.id)}')"
            class="flex-1 py-1.5 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold transition">
            ✏️ Tahrirlash
          </button>
          <button type="button" onclick="deleteBookItem('${esc(b.id)}')"
            class="py-1.5 px-2.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-rose-300 text-[11px] font-semibold transition">
            🗑 O‘chirish
          </button>
        </div>` : '';

      return `
        <div class="rounded-2xl bg-slate-900/85 border border-slate-800 hover:border-amber-400/45 p-4 sm:p-5 flex flex-col justify-between gap-4 shadow-xl transition">
          <div class="space-y-3">
            ${coverHtml}
            <div>
              <h3 class="text-base sm:text-lg font-extrabold text-white leading-snug line-clamp-2">${esc(b.title)}</h3>
              ${b.subtitle ? `<p class="text-xs sm:text-sm text-slate-400 mt-1.5 leading-relaxed line-clamp-3">${esc(b.subtitle)}</p>` : ''}
            </div>
            <div class="flex items-center justify-between text-[11px] text-slate-400">
              <span>Muallif: <span class="${st.accent} font-semibold">${esc(b.author)}</span></span>
              ${b.coverUrl && b.pages > 0 ? `<span class="font-mono">${b.pages} bet</span>` : ''}
            </div>
          </div>
          <div class="space-y-2.5">
            <div class="flex items-center gap-2 pt-2 border-t border-slate-800/80">
              <button type="button" onclick="openBookReader('${esc(b.id)}')"
                class="flex-1 py-2.5 px-3 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-200 text-xs font-bold transition">
                📖 O‘qish
              </button>
              <button type="button" onclick="downloadBookFile('${esc(b.id)}')"
                class="py-2.5 px-3.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-200 text-xs font-bold transition">
                ⬇ Yuklab olish
              </button>
            </div>
            ${adminControls}
          </div>
        </div>
      `;
    }).join('');
  }

  window.renderBooksView = function () {
    renderBooksGridOnly();
    const canRead = typeof canAccessBooks === 'function' ? canAccessBooks() : (typeof isPremiumActive === 'function' && isPremiumActive());
    if (canRead && !booksState.loaded) {
      window.refreshBooksFromServer(false);
    }
  };

  window.openBookReader = function (bookId) {
    const canRead = typeof canAccessBooks === 'function' ? canAccessBooks() : (typeof isPremiumActive === 'function' && isPremiumActive());
    if (!canRead) {
      if (typeof openPricingModal === 'function') openPricingModal('premium');
      return;
    }
    const book = getAllBooks().find(x => x.id === bookId);
    if (!book) return;
    booksState.activeBook = book;

    const modal = document.getElementById('book-reader-modal');
    if (!modal) return;

    document.getElementById('br-title').textContent = book.title;
    document.getElementById('br-meta').textContent = `${book.author} · ${book.category}${book.pages > 0 ? ' · ' + book.pages + ' bet' : ''}`;

    const contentEl = document.getElementById('br-content');
    const openExtBtn = document.getElementById('br-open-external');
    const parsed = parseBookUrls(book.fileUrl);

    if (openExtBtn) {
      if (parsed.previewUrl) {
        openExtBtn.href = parsed.previewUrl;
        openExtBtn.classList.remove('hidden');
      } else {
        openExtBtn.classList.add('hidden');
      }
    }

    if (parsed.previewUrl) {
      contentEl.innerHTML = `
        <div class="w-full h-[74dvh] rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 flex flex-col">
          <iframe src="${esc(parsed.previewUrl)}" class="w-full h-full border-0" allow="autoplay"></iframe>
        </div>
        <div class="text-xs text-slate-400 text-center">
          Agar PDF brauzer ichida ko‘rinmasa, yuqoridagi <strong>«↗ Yangi oynada»</strong> yoki <strong>«⬇ Yuklab olish»</strong> tugmasini bosing.
        </div>
      `;
    } else if (book.chapters && book.chapters.length) {
      contentEl.innerHTML = book.chapters.map((ch, idx) => `
        <article class="rounded-2xl bg-slate-900/80 border border-slate-800 p-5 sm:p-7 space-y-3">
          <div class="text-xs font-mono font-bold text-amber-300 uppercase">Bob ${idx + 1}</div>
          <h3 class="text-lg sm:text-xl font-extrabold text-white">${esc(ch.title)}</h3>
          <div class="text-sm sm:text-[15.5px] text-slate-200 leading-[1.85] whitespace-pre-line">${esc(ch.body)}</div>
        </article>
      `).join('');
    } else {
      contentEl.innerHTML = `<div class="py-12 text-center text-sm text-slate-400">Kitob fayli topilmadi.</div>`;
    }

    modal.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
  };

  window.closeBookReader = function () {
    const modal = document.getElementById('book-reader-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    const contentEl = document.getElementById('br-content');
    if (contentEl) contentEl.innerHTML = '';
    document.body.classList.remove('overflow-hidden');
  };

  window.downloadBookFile = function (bookId) {
    const canRead = typeof canAccessBooks === 'function' ? canAccessBooks() : (typeof isPremiumActive === 'function' && isPremiumActive());
    if (!canRead) {
      if (typeof openPricingModal === 'function') openPricingModal('premium');
      return;
    }
    const book = bookId ? getAllBooks().find(x => x.id === bookId) : booksState.activeBook;
    if (!book) return;
    const parsed = parseBookUrls(book.fileUrl);
    if (parsed.downloadUrl) {
      const a = document.createElement('a');
      a.href = parsed.downloadUrl;
      a.target = '_blank';
      a.rel = 'noopener';
      a.download = `${book.title.replace(/[^a-zA-Z0-9\u0400-\u04FF_-]+/g, '_')}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
  };

  // =========================================================================
  // ADMIN PANEL: KITOB QO'SHISH / TAHRIRLASH / O'CHIRISH
  // =========================================================================
  window.openBookAdminModal = function (editBookId) {
    if (!(typeof isAdminUser === 'function' && isAdminUser())) return;
    const modal = document.getElementById('book-admin-modal');
    if (!modal) return;

    setAdminFeedback('', '');
    const titleHeader = document.getElementById('bk-admin-modal-title');
    const book = editBookId ? booksState.remoteBooks.find(x => x.id === editBookId) : null;
    booksState.editingBookId = book ? book.id : null;

    if (titleHeader) titleHeader.textContent = book ? '✏️ Kitobni tahrirlash' : '📚 Yangi kitob qo‘shish';
    document.getElementById('bk-f-title').value = book ? book.title : '';
    document.getElementById('bk-f-author').value = book ? book.author : 'MathSpace';
    document.getElementById('bk-f-category').value = book ? book.category : 'Algebra';
    document.getElementById('bk-f-pages').value = book && book.pages ? String(book.pages) : '';
    document.getElementById('bk-f-badge').value = book ? book.badge : 'SOVG‘A';
    document.getElementById('bk-f-subtitle').value = book ? book.subtitle : '';
    document.getElementById('bk-f-cover').value = book ? book.coverUrl : '';
    document.getElementById('bk-f-file').value = book ? book.fileUrl : '';

    modal.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
  };

  window.closeBookAdminModal = function () {
    const modal = document.getElementById('book-admin-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
  };

  window.handleBookFileUpload = async function (inputEl, targetFieldId, folder) {
    const file = inputEl && inputEl.files && inputEl.files[0];
    if (!file) return;
    if (typeof window.__mathSpaceSupabaseUploadBookFile !== 'function') {
      setAdminFeedback('Supabase ulanmagan.', 'error');
      return;
    }
    setAdminFeedback(`⏳ «${file.name}» yuklanmoqda...`, 'info');
    const res = await window.__mathSpaceSupabaseUploadBookFile(file, folder);
    inputEl.value = '';
    if (!res || !res.ok) {
      setAdminFeedback((res && res.error) || 'Faylni yuklab bo‘lmadi.', 'error');
      return;
    }
    const target = document.getElementById(targetFieldId);
    if (target) target.value = res.url;
    setAdminFeedback(`✓ «${file.name}» muvaffaqiyatli yuklandi!`, 'success');
  };

  window.saveBookFromAdminModal = async function (e) {
    if (e) e.preventDefault();
    if (typeof window.__mathSpaceSupabaseSaveBook !== 'function') {
      setAdminFeedback('Supabase ulanmagan.', 'error');
      return;
    }
    const payload = {
      id: booksState.editingBookId || undefined,
      title: document.getElementById('bk-f-title').value,
      author: document.getElementById('bk-f-author').value,
      category: document.getElementById('bk-f-category').value,
      pages: document.getElementById('bk-f-pages').value,
      badge: document.getElementById('bk-f-badge').value,
      subtitle: document.getElementById('bk-f-subtitle').value,
      coverUrl: document.getElementById('bk-f-cover').value,
      fileUrl: document.getElementById('bk-f-file').value
    };

    const btn = document.getElementById('bk-admin-save-btn');
    if (btn) btn.disabled = true;
    setAdminFeedback('⏳ Saqlanmoqda...', 'info');

    const res = await window.__mathSpaceSupabaseSaveBook(payload);
    if (btn) btn.disabled = false;

    if (!res || !res.ok) {
      setAdminFeedback((res && res.error) || 'Saqlashda xatolik yuz berdi.', 'error');
      return;
    }
    booksState.loaded = false;
    await window.refreshBooksFromServer(true);
    window.closeBookAdminModal();
  };

  window.deleteBookItem = async function (bookId) {
    if (!(typeof isAdminUser === 'function' && isAdminUser())) return;
    if (!confirm('Ushbu kitobni kutubxonadan o‘chirmoqchimisiz?')) return;
    if (typeof window.__mathSpaceSupabaseDeleteBook !== 'function') return;
    const res = await window.__mathSpaceSupabaseDeleteBook(bookId);
    if (!res || !res.ok) {
      alert((res && res.error) || 'O‘chirishda xatolik.');
      return;
    }
    booksState.remoteBooks = booksState.remoteBooks.filter(b => b.id !== bookId);
    renderBooksGridOnly();
  };
})();
