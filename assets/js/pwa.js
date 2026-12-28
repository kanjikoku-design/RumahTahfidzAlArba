/**
 * assets/js/pwa.js — Instalasi Aplikasi HP (PWA) Rumah Tahfidz Al Arba (v1.1)
 */
(function (global) {
  'use strict';

  const DISMISS_KEY = 'alarba_pwa_dismiss_until_v1';
  const COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000; // 7 hari

  let deferredPrompt = null;

  function isStandaloneMode() {
    return (
      (global.matchMedia && global.matchMedia('(display-mode: standalone)').matches) ||
      global.navigator.standalone === true
    );
  }

  function isIosSafari() {
    const ua = String(navigator.userAgent || '');
    const isIos = /iPad|iPhone|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isSafari = /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua);
    return isIos && isSafari;
  }

  function isDismissed() {
    try {
      const until = Number(localStorage.getItem(DISMISS_KEY) || '0');
      return Date.now() < until;
    } catch (_) {
      return false;
    }
  }

  function setDismissed() {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now() + COOLDOWN_MS));
    } catch (_) {}
  }

  function removeBanner() {
    const el = document.getElementById('alarba-pwa-banner');
    if (el) el.remove();
  }

  function injectBanner(mode) {
    if (isStandaloneMode() || isDismissed()) return;
    if (document.getElementById('alarba-pwa-banner')) return;

    const wrap = document.createElement('div');
    wrap.id = 'alarba-pwa-banner';
    wrap.className = 'no-print fixed bottom-20 lg:bottom-5 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-sm z-40 rounded-2xl bg-[#121f33] text-white border border-white/15 shadow-2xl p-3.5 flex items-center gap-3';
    wrap.setAttribute('role', 'region');
    wrap.setAttribute('aria-label', 'Pasang Aplikasi Rumah Tahfidz Al Arba');

    const descHtml = mode === 'ios'
      ? 'Ketuk tombol <strong>Bagikan</strong> <i class="fa-solid fa-arrow-up-from-bracket text-amber-300 mx-0.5"></i> lalu pilih <strong>Tambah ke Layar Utama</strong>.'
      : 'Pasang di layar utama HP agar akses portal lebih cepat seperti aplikasi.';

    const actionHtml = mode === 'ios'
      ? '<button type="button" id="alarba-pwa-close-btn" class="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-[11px] font-extrabold shrink-0 cursor-pointer">Mengerti</button>'
      : '<div class="flex items-center gap-1.5 shrink-0">' +
          '<button type="button" id="alarba-pwa-install-btn" class="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#121f33] text-[11px] font-extrabold cursor-pointer">Pasang</button>' +
          '<button type="button" id="alarba-pwa-close-btn" aria-label="Tutup" class="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 flex items-center justify-center text-xs cursor-pointer"><i class="fa-solid fa-xmark"></i></button>' +
        '</div>';

    wrap.innerHTML =
      '<div class="w-10 h-10 rounded-xl bg-white p-1 shrink-0 flex items-center justify-center overflow-hidden">' +
        '<img src="assets/img/logo_lembaga.png" alt="Al Arba" class="w-full h-full object-contain" onerror="this.style.display=\'none\'">' +
      '</div>' +
      '<div class="min-w-0 flex-1">' +
        '<p class="text-xs font-extrabold text-white leading-tight">Aplikasi Al Arba</p>' +
        '<p class="text-[10px] text-slate-300 mt-0.5 leading-snug">' + descHtml + '</p>' +
      '</div>' +
      actionHtml;

    document.body.appendChild(wrap);

    // Jika pemutar murottal sedang terbuka, sembunyikan sementara banner PWA agar tidak bertumpuk
    const murBar = document.getElementById('alarba-murottal-bar');
    if (murBar && !murBar.classList.contains('hidden')) {
      wrap.classList.add('hidden');
    }

    const closeBtn = document.getElementById('alarba-pwa-close-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        setDismissed();
        removeBanner();
      });
    }

    const installBtn = document.getElementById('alarba-pwa-install-btn');
    if (installBtn) {
      installBtn.addEventListener('click', function () {
        promptInstall();
      });
    }
  }

  async function promptInstall() {
    if (!deferredPrompt) return false;
    try {
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      deferredPrompt = null;
      removeBanner();
      return choice && choice.outcome === 'accepted';
    } catch (_) {
      return false;
    }
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    const isSecure = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    if (!isSecure) return;

    global.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    });
  }

  global.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    deferredPrompt = event;
    setTimeout(function () {
      injectBanner('native');
    }, 1800);
  });

  global.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    removeBanner();
  });

  document.addEventListener('DOMContentLoaded', function () {
    registerServiceWorker();
    if (isIosSafari() && !isStandaloneMode() && !isDismissed()) {
      setTimeout(function () {
        injectBanner('ios');
      }, 2800);
    }
  });

  global.AlArbaPWA = {
    promptInstall: promptInstall,
    isStandalone: isStandaloneMode,
    canInstall: function () { return Boolean(deferredPrompt); }
  };
})(window);
