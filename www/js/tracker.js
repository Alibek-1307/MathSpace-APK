/* MathSpace — Web, Android APK va Windows Desktop tashriflarini yuboruvchi tracker */
(function () {
  try {
    if (sessionStorage.getItem('mathspace_visit_logged')) return;
    const url = window.MATHSPACE_SUPABASE_URL;
    const key = window.MATHSPACE_SUPABASE_ANON_KEY;
    if (!url || !key) return;

    let visitorId = localStorage.getItem('mathspace_visitor_id');
    if (!visitorId) {
      visitorId = 'v_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem('mathspace_visitor_id', visitorId);
    }

    let platform = 'web';
    if (window.Capacitor || location.protocol === 'capacitor:') {
      platform = 'apk';
    } else if (window.__TAURI__ || window.__TAURI_INTERNALS__ || location.hostname === 'tauri.localhost') {
      platform = 'desktop';
    }

    fetch(`${url.replace(/\/+$/, '')}/rest/v1/app_visits`, {
      method: 'POST',
      headers: {
        'apikey': key,
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({ visitor_id: visitorId, platform })
    }).then((res) => {
      if (res.ok) sessionStorage.setItem('mathspace_visit_logged', '1');
    }).catch(() => {});
  } catch (_) {}
})();
