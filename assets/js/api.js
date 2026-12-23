/**
 * =========================================================================
 * API CLIENT, AUTH GUARD & UTILITAS — RUMAH TAHFIDZ AL ARBA (VERCEL v3.2)
 * Membutuhkan: assets/js/config.js dimuat lebih dulu
 * =========================================================================
 */

(function (global) {
  'use strict';

  const CFG = global.ALARBA_CONFIG;
  if (!CFG) {
    throw new Error('assets/js/config.js harus dimuat sebelum assets/js/api.js');
  }

  /* -----------------------------------------------------------------------
   * 1. MANAJEMEN SESI & TOKEN
   * ----------------------------------------------------------------------- */

  function getToken() {
    try {
      return sessionStorage.getItem(CFG.STORAGE_KEYS.TOKEN) ||
             localStorage.getItem(CFG.STORAGE_KEYS.TOKEN) || '';
    } catch {
      return '';
    }
  }

  function getUser() {
    try {
      const raw = sessionStorage.getItem(CFG.STORAGE_KEYS.USER) ||
                  localStorage.getItem(CFG.STORAGE_KEYS.USER);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function setSession(token, user) {
    try {
      if (token) {
        sessionStorage.setItem(CFG.STORAGE_KEYS.TOKEN, token);
        localStorage.setItem(CFG.STORAGE_KEYS.TOKEN, token);
      }
      if (user) {
        const serialized = JSON.stringify(user);
        sessionStorage.setItem(CFG.STORAGE_KEYS.USER, serialized);
        localStorage.setItem(CFG.STORAGE_KEYS.USER, serialized);
      }
    } catch {
      // Abaikan jika browser memblokir storage (mode private ketat)
    }
  }

  function clearSession() {
    try {
      sessionStorage.removeItem(CFG.STORAGE_KEYS.TOKEN);
      localStorage.removeItem(CFG.STORAGE_KEYS.TOKEN);
      sessionStorage.removeItem(CFG.STORAGE_KEYS.USER);
      localStorage.removeItem(CFG.STORAGE_KEYS.USER);
    } catch {
      // Abaikan
    }
  }

  function getRouteByRole(peran) {
    return CFG.ROLE_ROUTES[peran] || CFG.ROUTES.HOME;
  }

  function getRoleShortLabel(peran) {
    const r = String(peran || '').toLowerCase();
    if (r.includes('admin')) return 'Admin';
    if (r.includes('guru') || r.includes('pengajar')) return 'Guru';
    if (r.includes('wali') || r.includes('santri')) return 'Wali';
    return '';
  }

  /* -----------------------------------------------------------------------
   * 2. CORE HTTP REQUEST (POST TEXT/PLAIN + GET + JSONP FALLBACK)
   * ----------------------------------------------------------------------- */

  /**
   * Memanggil endpoint Kode.gs v3.2
   * @param {string} action - Nama action di backend (mis. 'listSantri')
   * @param {Object} [payload={}] - Parameter tambahan
   * @param {Object} [options={}] - { method: 'POST'|'GET', auth: true, timeout: ms, redirectOnAuthFail: true }
   */
  async function call(action, payload = {}, options = {}) {
    const {
      method = 'POST',
      auth = true,
      timeout = CFG.TIMEOUT_MS,
      redirectOnAuthFail = true
    } = options;

    if (!CFG.API_URL) {
      throw new Error('URL API belum diatur di assets/js/config.js.');
    }

    const bodyObj = { ...payload, action };
    if (auth) {
      const token = getToken();
      if (token && !bodyObj.token) {
        bodyObj.token = token;
      }
    }

    const controller = new AbortController();
    const timerId = setTimeout(() => controller.abort(), timeout);

    try {
      let response;
      if (method.toUpperCase() === 'GET') {
        const qs = new URLSearchParams();
        Object.entries(bodyObj).forEach(([k, v]) => {
          if (v !== undefined && v !== null) {
            qs.append(k, typeof v === 'object' ? JSON.stringify(v) : String(v));
          }
        });
        response = await fetch(`${CFG.API_URL}?${qs.toString()}`, {
          method: 'GET',
          redirect: 'follow',
          signal: controller.signal
        });
      } else {
        // Content-Type text/plain mencegah CORS preflight (OPTIONS) di Apps Script
        response = await fetch(CFG.API_URL, {
          method: 'POST',
          redirect: 'follow',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(bodyObj),
          signal: controller.signal
        });
      }

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Gagal terhubung ke server.`);
      }

      const rawText = await response.text();
      let json;
      try {
        json = JSON.parse(rawText);
      } catch {
        throw new Error('Server mengembalikan halaman non-JSON. Pastikan deployment Web App disetel ke "Siapa saja" dan API_URL di config.js sudah benar.');
      }

      // Tangani error baik dari format baru (ok: false) maupun format lama (success: false)
      if (json && (json.ok === false || json.success === false)) {
        const code = json.code || 'API_ERROR';
        if (code === 'UNAUTHORIZED' || code === 'SESSION_EXPIRED') {
          clearSession();
          if (redirectOnAuthFail) {
            global.location.replace(`${CFG.ROUTES.HOME}?expired=1`);
          }
        }
        const err = new Error(json.error || json.message || 'Permintaan gagal diproses.');
        err.code = code;
        throw err;
      }

      return json;
    } catch (err) {
      if (err.name === 'AbortError') {
        throw new Error('Koneksi ke server terlalu lama (timeout). Silakan coba lagi.');
      }
      throw err;
    } finally {
      clearTimeout(timerId);
    }
  }

  /**
   * Alternatif JSONP khusus endpoint GET publik jika jaringan memblokir fetch CORS
   */
  function jsonp(action, params = {}) {
    return new Promise((resolve, reject) => {
      const cbName = `__alarba_cb_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
      const qs = new URLSearchParams({ action, callback: cbName });
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null) qs.append(k, String(v));
      });

      const script = document.createElement('script');
      const cleanup = () => {
        delete global[cbName];
        if (script.parentNode) script.parentNode.removeChild(script);
      };

      const timer = setTimeout(() => {
        cleanup();
        reject(new Error('Request JSONP timeout.'));
      }, CFG.TIMEOUT_MS);

      global[cbName] = (data) => {
        clearTimeout(timer);
        cleanup();
        resolve(data);
      };

      script.onerror = () => {
        clearTimeout(timer);
        cleanup();
        reject(new Error('Gagal memuat data via JSONP.'));
      };

      script.src = `${CFG.API_URL}?${qs.toString()}`;
      document.head.appendChild(script);
    });
  }

  /* -----------------------------------------------------------------------
   * 3. AUTENTIKASI & PROTEKSI HALAMAN (AUTH GUARD)
   * ----------------------------------------------------------------------- */

  async function login(idPengguna, password, expectedRole = '') {
    const cleanId = String(idPengguna || '').trim();
    const res = await call('login', {
      id_pengguna: cleanId,
      username: cleanId,
      password: String(password || ''),
      role: String(expectedRole || '').trim()
    }, { auth: false, redirectOnAuthFail: false });

    const user = res.user || (res.data && res.data.user);
    const token = res.token || (res.data && res.data.token);

    if (!user || !token) {
      throw new Error('Respons login tidak valid dari server. Pastikan API_URL di config.js mengarah ke deployment Kode.gs v3.2 Versi baru.');
    }

    if (expectedRole && String(user.peran || '').toLowerCase() !== expectedRole.toLowerCase()) {
      throw new Error(`Peran yang dipilih (${expectedRole}) tidak sesuai dengan akun (${user.peran}).`);
    }

    setSession(token, user);
    return { token, user, targetUrl: getRouteByRole(user.peran) };
  }

  async function logout() {
    try {
      if (getToken()) {
        await call('logout', {}, { redirectOnAuthFail: false });
      }
    } catch {
      // Tetap lanjut hapus sesi lokal meski sedang offline
    } finally {
      clearSession();
      global.location.replace(CFG.ROUTES.HOME);
    }
  }

  /**
   * Panggil di awal setiap halaman portal (Admin / Guru / Walisantri).
   * Memastikan token valid di server & peran sesuai halaman.
   */
  async function requireAuth(allowedRoles = []) {
    const token = getToken();
    if (!token) {
      global.location.replace(CFG.ROUTES.HOME);
      return null;
    }

    try {
      const res = await call('me', {}, { method: 'POST', auth: true });
      const data = res.data || {};
      const user = data.user;

      if (!user) {
        clearSession();
        global.location.replace(CFG.ROUTES.HOME);
        return null;
      }

      setSession(token, user);

      if (allowedRoles.length > 0 && !allowedRoles.includes(user.peran)) {
        global.location.replace(getRouteByRole(user.peran));
        return null;
      }

      return data;
    } catch {
      clearSession();
      global.location.replace(`${CFG.ROUTES.HOME}?expired=1`);
      return null;
    }
  }

  /* -----------------------------------------------------------------------
   * 4. UTILITAS UI, FORMATTER (WIB) & GOOGLE DRIVE MEDIA
   * ----------------------------------------------------------------------- */

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatRupiah(nominal) {
    const num = Number(nominal) || 0;
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(num);
  }

  function formatTanggal(dateStr) {
    const raw = String(dateStr || '').trim();
    if (!raw) return '-';
    const d = new Date(raw.includes('T') ? raw : `${raw}T00:00:00+07:00`);
    if (isNaN(d.getTime())) return raw;
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }).format(d);
  }

  function todayISO() {
    try {
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Jakarta',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).formatToParts(new Date());
      const map = {};
      parts.forEach((p) => { map[p.type] = p.value; });
      if (map.year && map.month && map.day) {
        return `${map.year}-${map.month}-${map.day}`;
      }
    } catch {
      // Fallback ke waktu lokal browser
    }
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - offset).toISOString().slice(0, 10);
  }

  function currentMonthISO() {
    return todayISO().slice(0, 7);
  }

  /**
   * Mengubah tautan sharing Google Drive menjadi URL gambar langsung (thumbnail HD)
   */
  function resolveDriveImage(url, size = 'w1200') {
    const raw = String(url || '').trim();
    if (!raw) return '';
    const match = raw.match(/\/d\/([a-zA-Z0-9_-]{15,})/) || raw.match(/[?&]id=([a-zA-Z0-9_-]{15,})/);
    return match ? `https://drive.google.com/thumbnail?id=${match[1]}&sz=${size}` : raw;
  }

  /**
   * Notifikasi toast global tanpa library tambahan
   */
  function showToast(message, type = 'info') {
    let el = document.getElementById('alarba-global-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'alarba-global-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      el.style.cssText = [
        'position:fixed', 'bottom:24px', 'right:24px', 'z-index:9999',
        'max-width:360px', 'padding:12px 18px', 'border-radius:14px',
        'font-family:"Plus Jakarta Sans",sans-serif', 'font-size:13px',
        'font-weight:700', 'color:#fff', 'box-shadow:0 12px 28px rgba(18,31,51,0.28)',
        'transition:opacity 0.25s ease,transform 0.25s ease',
        'opacity:0', 'transform:translateY(12px)', 'pointer-events:none'
      ].join(';');
      document.body.appendChild(el);
    }

    const palette = {
      success: '#15803d',
      error: '#b91c1c',
      warning: '#b45309',
      info: '#1e304b'
    };

    el.style.backgroundColor = palette[type] || palette.info;
    el.textContent = message;

    requestAnimationFrame(() => {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    });

    clearTimeout(el._hideTimer);
    el._hideTimer = setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(12px)';
    }, 3400);
  }

  /* -----------------------------------------------------------------------
   * 5. EKSPOR GLOBAL
   * ----------------------------------------------------------------------- */

  global.AlArbaAPI = Object.freeze({
    // Sesi
    getToken,
    getUser,
    setSession,
    clearSession,
    getRouteByRole,
    getRoleShortLabel,

    // Request
    call,
    jsonp,

    // Auth
    login,
    logout,
    requireAuth,

    // Utilitas
    escapeHtml,
    formatRupiah,
    formatTanggal,
    todayISO,
    currentMonthISO,
    resolveDriveImage,
    showToast
  });
})(window);
