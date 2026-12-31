/* MathSpace v19 — Ilovani ishga tushirish, baza yuklash va hodisalar */
// ---------- INIT & EVENTS ----------
async function initApp() {
  buildCatalog();
  await loadState();
  updateProgressUI();
  updateProfileBadges();
  renderSidebarSections();
  initSidebarSections();
  applyFilters();

  // Support deep link back from email confirmation -> /#profile
  if (
    window.location.hash === '#profile'
    || window.location.hash.includes('access_token=')
    || window.location.search.includes('email_confirmed=1')
    || window.location.search.includes('code=')
  ) {
    switchView('profile');
  }

  // Refresh email verification state when returning to tab
  window.addEventListener('focus', async () => {
    if (authMeta.authenticated && !appState.profile.emailVerified && authMeta.mode === 'supabase') {
      const ok = await refreshSessionFromServer();
      if (ok && ui.view === 'profile' && typeof renderProfileView === 'function') {
        renderProfileView();
      }
    }
  });

  // Flush pending progress writes before closing/switching tab
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushPendingProgressSync();
  });
  window.addEventListener('beforeunload', () => {
    flushPendingProgressSync();
  });

  // Stereo 3D drag rotation (mouse + touch phones/tablets)
  const stCanvas = document.getElementById('stereo-canvas');
  if (stCanvas) {
    stCanvas.addEventListener('pointerdown', e => {
      stDrag = true;
      stLastX = e.clientX;
      stLastY = e.clientY;
      try { stCanvas.setPointerCapture(e.pointerId); } catch (_) {}
    });
    window.addEventListener('pointermove', e => {
      if (!stDrag) return;
      stRotY += (e.clientX - stLastX) * 0.01;
      stRotX += (e.clientY - stLastY) * 0.01;
      stLastX = e.clientX;
      stLastY = e.clientY;
      updateStereoLab();
    });
    window.addEventListener('pointerup', () => { stDrag = false; });
    window.addEventListener('pointercancel', () => { stDrag = false; });
  }

  // Auto-rotate animation for 3D lab
  setInterval(() => {
    if (ui.view === 'labs' && ui.activeLab === 'stereo' && stAuto && !stDrag) {
      stRotY += 0.012;
      updateStereoLab();
    }
  }, 40);

  // Debounced resize & orientationchange handler for all devices
  let _resizeTimer = null;
  function handleViewportChange() {
    if (window.innerWidth >= 1024 && typeof closeMobileSidebar === 'function') {
      document.body.classList.remove('overflow-hidden');
      const bd = document.getElementById('sidebar-backdrop');
      if (bd) bd.classList.add('hidden');
    }
    if (_resizeTimer) clearTimeout(_resizeTimer);
    _resizeTimer = setTimeout(() => {
      if (ui.view === 'labs') refreshActiveLab();
    }, 100);
  }
  window.addEventListener('resize', handleViewportChange);
  window.addEventListener('orientationchange', handleViewportChange);

  // Keyboard shortcuts for Reader modal
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      const pm = document.getElementById('pricing-modal');
      const bam = document.getElementById('book-admin-modal');
      const bm = document.getElementById('book-reader-modal');
      const cm = document.getElementById('certificate-modal');
      if (pm && !pm.classList.contains('hidden') && typeof closePricingModal === 'function') closePricingModal();
      else if (bam && !bam.classList.contains('hidden') && typeof closeBookAdminModal === 'function') closeBookAdminModal();
      else if (bm && !bm.classList.contains('hidden') && typeof closeBookReader === 'function') closeBookReader();
      else if (cm && !cm.classList.contains('hidden') && typeof closeCertificateModal === 'function') closeCertificateModal();
      else if (!document.getElementById('reset-modal').classList.contains('hidden')) closeResetModal();
      else if (ui.activeReaderTopicId) closeReader();
    } else if (ui.activeReaderTopicId && e.key === 'ArrowRight') {
      navReader(1);
    } else if (ui.activeReaderTopicId && e.key === 'ArrowLeft') {
      navReader(-1);
    }
  });
}

document.addEventListener('DOMContentLoaded', initApp);

window.addEventListener('load', () => { setTimeout(() => { if (typeof syncPlanUI === 'function') syncPlanUI(); }, 350); });
