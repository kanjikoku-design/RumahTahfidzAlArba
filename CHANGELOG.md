# Changelog — Portal Rumah Tahfidz Al Arba

## [v4.4-stable] — 2026-12-29
### Ditambahkan
- **PWA (Aplikasi HP):** `manifest.json`, `sw.js` (v1.1 Network-First + Bypass total API `script.google.com`), dan `assets/js/pwa.js` dengan banner instalasi Android & panduan iOS Safari (jeda 7 hari).
- **Pemutar Audio Murottal (`assets/js/murottal.js` v1.1):** Pemutar per-ayat 114 surat (EveryAyah CDN) di Beranda, Tugas Aktif, dan Mutaba'ah `walisantri.html`, mendukung 2 Qari (Al-Husary Muallim + fallback otomatis Mishary Alafasy), mode ulang (Rentang / 1 Ayat / Sekali), serta filter anti salah baca untuk catatan `Iqra'`, `Pematerian`, dan angka pengulangan (`3x`).
- **Kartu Santri Digital & Scan QR Presensi:** Generator QR (`ALARBA:<ID_SANTRI>`) siap cetak/unduh PNG di `walisantri.html` dan pemindai kamera `Html5Qrcode` di `guru.html` (dengan bunyi beep, cooldown 2,5 detik, input manual cadangan, dan integrasi *dirty checking* batch).
- **Kirim Laporan Harian 1-Klik ke WA Wali:** Tombol WhatsApp otomatis di Presensi (pesan adaptif Hadir/Izin/Sakit/Alpa), Mutaba'ah (*Simpan & WA Wali* + riwayat), dan Daftar Santri `guru.html`.
- **Penyeimbang UI `guru.html` (v4.0.1):** Penyelarasan penuh gaya *Minimalist Navy Studio* (`#1e304b`, `#8ca6c7`, `#d4a843`) dengan `index.html` v3.3 dan `walisantri.html` v4.4.1.

### Diperbaiki (Hasil Deep Audit)
- Sinkronisasi format semester `1 (Ganjil)` / `2 (Genap)` & `TAHUN_PELAJARAN` dari server di `guru.html` agar data rapor lama terbaca tanpa duplikasi.
- Pembacaan & penyimpanan kolom `Kunci_Jawaban` pada Bank Soal `guru.html` agar kunci jawaban tidak ter-reset saat edit.
- Pembacaan kolom `Nama` dan *fallback* `listMutabaah` → `getMutabaah` di riwayat Mutaba'ah `guru.html`.
- Isolasi cetak Kartu QR aman di iOS Safari (`matchMedia('print')`) dan penghentian audio otomatis saat Admin mengganti pratinjau santri di `walisantri.html`.
- Pengaturan `z-index` dan penyembunyian otomatis banner PWA saat pemutar murottal aktif di layar HP.
