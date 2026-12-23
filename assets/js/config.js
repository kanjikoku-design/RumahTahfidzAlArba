/**
 * =========================================================================
 * KONFIGURASI FRONTEND — RUMAH TAHFIDZ AL ARBA (VERCEL)
 * =========================================================================
 */

(function (global) {
  'use strict';

  const ALARBA_CONFIG = Object.freeze({
    APP_NAME: 'Rumah Tahfidz Al Arba',
    APP_VERSION: '3.0.0',

    // Tempel URL Web App Google Apps Script (/exec) terbaru di sini
    API_URL: 'https://script.google.com/macros/s/AKfycbwSr3c1A9B4PP7KxWSle_D_qL_NZdkSxm_PWOB8CG4YG53a5IpUdZlFtpDvy-cPjmArNA/exec',

    // Batas waktu tunggu request (ms) — Apps Script cold start butuh ~3-8 detik
    TIMEOUT_MS: 25000,

    // Kunci penyimpanan sesi di browser
    STORAGE_KEYS: Object.freeze({
      TOKEN: 'alarba_token',
      USER: 'alarba_user'
    }),

    // Pemetaan halaman portal di Vercel
    ROUTES: Object.freeze({
      HOME: 'index.html',
      ADMIN: 'admin.html',
      GURU: 'guru.html',
      WALI: 'walisantri.html',
      KUIS: 'kuis.html'
    }),

    // Pemetaan peran backend -> halaman tujuan
    ROLE_ROUTES: Object.freeze({
      'Admin': 'admin.html',
      'Guru/Pengajar': 'guru.html',
      'Wali/Santri': 'walisantri.html'
    })
  });

  global.ALARBA_CONFIG = ALARBA_CONFIG;
})(window);
