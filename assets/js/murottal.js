/**
 * assets/js/murottal.js — Pemutar Audio Murottal Per-Ayat (EveryAyah CDN)
 * Rumah Tahfidz Al Arba — v1.1 Audited (114 Surat, 2 Qari, Mode Ulang & Anti-False-Match)
 */
(function (global) {
  'use strict';

  const QARI_LIST = {
    husary: {
      id: 'husary',
      label: 'Al-Husary (Muallim)',
      folder: 'Husary_Muallim_128kbps'
    },
    alafasy: {
      id: 'alafasy',
      label: 'Mishary Alafasy',
      folder: 'Alafasy_128kbps'
    }
  };

  // Kata 3 huruf yang butuh penanda eksplisit (QS/Surat/Juz/Ayat) agar tidak salah cocok pada materi umum
  const SHORT_SAFE_IGNORE = new Set(['nas', 'tin', 'fil', 'qaf', 'sad', 'rad', 'nur', 'rum', 'asr', 'hud', 'nuh']);

  // [nomorSurat, namaTampil, jumlahAyat, daftarAliasTambahan]
  const SURAH_DB = [
    [1, 'Al-Fatihah', 7, ['fatihah']],
    [2, 'Al-Baqarah', 286, ['baqarah', 'baqoroh']],
    [3, 'Ali Imran', 200, ['al imran', 'ali imron']],
    [4, 'An-Nisa', 176, ['nisa']],
    [5, 'Al-Maidah', 120, ['maidah']],
    [6, "Al-An'am", 165, ['anam']],
    [7, "Al-A'raf", 206, ['araf']],
    [8, 'Al-Anfal', 75, ['anfal']],
    [9, 'At-Taubah', 129, ['taubah', 'at tawbah']],
    [10, 'Yunus', 109, []],
    [11, 'Hud', 123, []],
    [12, 'Yusuf', 111, []],
    [13, "Ar-Ra'd", 43, ['rad']],
    [14, 'Ibrahim', 52, []],
    [15, 'Al-Hijr', 99, ['hijr']],
    [16, 'An-Nahl', 128, ['nahl']],
    [17, 'Al-Isra', 111, ['isra', 'bani israil']],
    [18, 'Al-Kahfi', 110, ['al kahf', 'kahfi', 'kahf']],
    [19, 'Maryam', 98, []],
    [20, 'Taha', 135, ['thaha', 'toha']],
    [21, 'Al-Anbiya', 112, ['anbiya']],
    [22, 'Al-Hajj', 78, ['hajj', 'al haj']],
    [23, "Al-Mu'minun", 118, ['muminun', 'mukminun']],
    [24, 'An-Nur', 64, ['nur']],
    [25, 'Al-Furqan', 77, ['furqan', 'furqon']],
    [26, "Asy-Syu'ara", 227, ['syuara', 'ash shuara']],
    [27, 'An-Naml', 93, ['naml']],
    [28, 'Al-Qasas', 88, ['qasas', 'qoshosh']],
    [29, 'Al-Ankabut', 69, ['ankabut']],
    [30, 'Ar-Rum', 60, ['rum']],
    [31, 'Luqman', 34, ['lukman']],
    [32, 'As-Sajdah', 30, ['sajdah']],
    [33, 'Al-Ahzab', 73, ['ahzab']],
    [34, 'Saba', 54, []],
    [35, 'Fatir', 45, ['fathir']],
    [36, 'Yasin', 83, ['ya sin', 'yaseen']],
    [37, 'As-Saffat', 182, ['saffat', 'ash shaffat', 'shaffat']],
    [38, 'Sad', 88, ['shad', 'shod']],
    [39, 'Az-Zumar', 75, ['zumar']],
    [40, 'Ghafir', 85, ['al mumin', 'al mukmin']],
    [41, 'Fussilat', 54, ['fushshilat', 'ha mim']],
    [42, 'Asy-Syura', 53, ['syura', 'ash shura']],
    [43, 'Az-Zukhruf', 89, ['zukhruf']],
    [44, 'Ad-Dukhan', 59, ['dukhan', 'dukhon']],
    [45, 'Al-Jasiyah', 37, ['al jatsiyah', 'jatsiyah']],
    [46, 'Al-Ahqaf', 35, ['ahqaf', 'ahqof']],
    [47, 'Muhammad', 38, []],
    [48, 'Al-Fath', 29, ['fath']],
    [49, 'Al-Hujurat', 18, ['hujurat']],
    [50, 'Qaf', 45, ['qof']],
    [51, 'Adz-Dzariyat', 60, ['az zariyat', 'adh dhariyat', 'dzariyat']],
    [52, 'At-Tur', 49, ['ath thur', 'at thur', 'thur']],
    [53, 'An-Najm', 62, ['najm']],
    [54, 'Al-Qamar', 55, ['qamar', 'qomar']],
    [55, 'Ar-Rahman', 78, ['rahman', 'rohman']],
    [56, "Al-Waqi'ah", 96, ['waqiah', 'waqi ah']],
    [57, 'Al-Hadid', 29, ['hadid']],
    [58, 'Al-Mujadilah', 22, ['al mujadalah', 'mujadilah', 'mujadalah']],
    [59, 'Al-Hasyr', 24, ['al hashr', 'hasyr']],
    [60, 'Al-Mumtahanah', 13, ['mumtahanah']],
    [61, 'As-Saff', 14, ['ash shaff', 'as shaff', 'as saf', 'shaff']],
    [62, "Al-Jumu'ah", 11, ['jumuah', 'jumat', 'al jumah']],
    [63, 'Al-Munafiqun', 11, ['munafiqun']],
    [64, 'At-Taghabun', 18, ['taghabun', 'taghobun']],
    [65, 'At-Talaq', 12, ['ath thalaq', 'at thalaq', 'talaq', 'thalaq']],
    [66, 'At-Tahrim', 12, ['tahrim']],
    [67, 'Al-Mulk', 30, ['mulk', 'tabarak']],
    [68, 'Al-Qalam', 52, ['qalam', 'qolam']],
    [69, 'Al-Haqqah', 52, ['haqqah', 'haqqoh']],
    [70, "Al-Ma'arij", 44, ['maarij']],
    [71, 'Nuh', 28, []],
    [72, 'Al-Jinn', 28, ['al jin', 'jinn']],
    [73, 'Al-Muzzammil', 20, ['al muzammil', 'muzzammil', 'muzammil']],
    [74, 'Al-Muddassir', 56, ['al muddatstsir', 'al mudatsir', 'muddassir', 'muddatstsir']],
    [75, 'Al-Qiyamah', 40, ['qiyamah', 'qiamah']],
    [76, 'Al-Insan', 31, ['insan', 'ad dahr']],
    [77, 'Al-Mursalat', 50, ['mursalat']],
    [78, "An-Naba'", 40, ['an naba', 'annaba', 'naba']],
    [79, "An-Nazi'at", 46, ['an naziat', 'annaziat', 'naziat']],
    [80, 'Abasa', 42, ['abasa']],
    [81, 'At-Takwir', 29, ['attakwir', 'takwir']],
    [82, 'Al-Infitar', 19, ['al infithar', 'infitar', 'infithar']],
    [83, 'Al-Mutaffifin', 36, ['al muthaffifin', 'mutaffifin', 'muthaffifin']],
    [84, 'Al-Insyiqaq', 25, ['al inshiqaq', 'insyiqaq', 'inshiqaq']],
    [85, 'Al-Buruj', 22, ['buruj']],
    [86, 'At-Tariq', 17, ['ath thariq', 'at thariq', 'tariq', 'thariq']],
    [87, "Al-A'la", 19, ['al ala', 'ala']],
    [88, 'Al-Ghasyiyah', 26, ['al ghashiyah', 'ghasyiyah', 'ghashiyah']],
    [89, 'Al-Fajr', 30, ['fajr', 'fajar']],
    [90, 'Al-Balad', 20, ['balad']],
    [91, 'Asy-Syams', 15, ['ash shams', 'as syams', 'syams']],
    [92, 'Al-Lail', 21, ['al layl', 'lail']],
    [93, 'Ad-Duha', 11, ['ad dhuha', 'adh dhuha', 'dhuha', 'duha']],
    [94, 'Al-Insyirah', 8, ['asy syarh', 'ash sharh', 'alam nasyrah', 'insyirah']],
    [95, 'At-Tin', 8, ['at tiin', 'tin']],
    [96, 'Al-Alaq', 19, ['alaq']],
    [97, 'Al-Qadr', 5, ['qadr', 'qadar']],
    [98, 'Al-Bayyinah', 8, ['bayyinah']],
    [99, 'Az-Zalzalah', 8, ['zalzalah']],
    [100, 'Al-Adiyat', 11, ['adiyat']],
    [101, "Al-Qari'ah", 11, ['al qariah', 'al qoriah', 'qariah', 'qoriah']],
    [102, 'At-Takatsur', 8, ['at takathur', 'takatsur']],
    [103, 'Al-Asr', 3, ['al ashr', 'ashr', 'asr']],
    [104, 'Al-Humazah', 9, ['humazah']],
    [105, 'Al-Fil', 5, ['al fiil', 'fil']],
    [106, 'Quraisy', 4, ['quraish', 'al quraisy']],
    [107, "Al-Ma'un", 7, ['al maun', 'maun']],
    [108, 'Al-Kautsar', 3, ['al kawthar', 'kautsar', 'kausar']],
    [109, 'Al-Kafirun', 6, ['kafirun']],
    [110, 'An-Nasr', 3, ['an nashr', 'nasr', 'nashr']],
    [111, 'Al-Lahab', 5, ['al masad', 'lahab', 'masad']],
    [112, 'Al-Ikhlas', 4, ['al ikhlash', 'ikhlas', 'ikhlash']],
    [113, 'Al-Falaq', 5, ['falaq']],
    [114, 'An-Nas', 6, ['an naas', 'annas', 'nas']]
  ];

  function cleanSpacing(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/['’`]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  // Indeks alias diurutkan dari yang terpanjang agar tidak salah cocok (mis. An-Nasr vs An-Nas)
  const ALIAS_INDEX = [];
  SURAH_DB.forEach(function (entry) {
    const num = entry[0], name = entry[1], total = entry[2], extra = entry[3];
    const variants = [name].concat(extra || []);
    const seen = new Set();
    variants.forEach(function (v) {
      const cleaned = cleanSpacing(v);
      const compact = cleaned.replace(/\s+/g, '');
      [cleaned, compact].forEach(function (cand) {
        if (cand && cand.length >= 3 && !seen.has(cand)) {
          seen.add(cand);
          ALIAS_INDEX.push({
            alias: cand,
            regex: new RegExp('(?:^|\\s)' + escapeRegex(cand) + '(?=\\s|$|\\d)', 'i'),
            surah: num,
            name: name,
            totalAyah: total
          });
        }
      });
    });
  });
  ALIAS_INDEX.sort(function (a, b) { return b.alias.length - a.alias.length; });

  function parseReference(rawText) {
    const text = String(rawText || '').trim();
    if (!text) return null;

    const cleaned = cleanSpacing(text);
    const hasExplicitQuranTag = /\b(qs|surat|surah|juz|ayat)\b/i.test(cleaned);

    // Abaikan catatan murni Iqra' / Pematerian jika tidak mencantumkan penanda QS/Surat
    if (/\b(iqra|iqro|pematerian)\b/i.test(cleaned) && !hasExplicitQuranTag) {
      return null;
    }

    let matched = null;
    let matchEndIdx = 0;

    for (let i = 0; i < ALIAS_INDEX.length; i++) {
      const item = ALIAS_INDEX[i];
      if (SHORT_SAFE_IGNORE.has(item.alias) && !hasExplicitQuranTag) continue;
      const m = item.regex.exec(cleaned);
      if (m) {
        matched = item;
        matchEndIdx = m.index + m[0].length;
        break;
      }
    }
    if (!matched) return null;

    const tail = cleaned.slice(matchEndIdx).trim();
    let startAyah = 1;
    let endAyah = matched.totalAyah <= 20 ? matched.totalAyah : 10;

    // Cegah angka pengulangan seperti "3x" atau "3 kali" terbaca sebagai nomor ayat
    const rangeMatch = tail.match(/^(?:ayat\s*)?(\d{1,3})(?!\s*(?:x|kali)\b)\b(?:\s*(?:sd|s\s*d|sampai|hingga|to)?\s*(\d{1,3})(?!\s*(?:x|kali)\b)\b)?/i);
    if (rangeMatch) {
      const a1 = Number(rangeMatch[1]);
      const a2 = rangeMatch[2] ? Number(rangeMatch[2]) : a1;
      if (a1 >= 1 && a1 <= matched.totalAyah) {
        startAyah = a1;
        endAyah = Math.min(matched.totalAyah, Math.max(a1, a2));
      }
    }

    return {
      surah: matched.surah,
      name: matched.name,
      totalAyah: matched.totalAyah,
      startAyah: startAyah,
      endAyah: endAyah,
      label: 'QS. ' + matched.name + ' : ' + (startAyah === endAyah ? startAyah : (startAyah + '–' + endAyah))
    };
  }

  function pad3(n) {
    return String(n).padStart(3, '0');
  }

  function buildAudioUrl(qariId, surah, ayah) {
    const q = QARI_LIST[qariId] || QARI_LIST.husary;
    return 'https://everyayah.com/data/' + q.folder + '/' + pad3(surah) + pad3(ayah) + '.mp3';
  }

  /* ------------------------------------------------------------------- */
  /* SINGLE GLOBAL AUDIO PLAYER + FLOATING MINI-PLAYER UI                */
  /* ------------------------------------------------------------------- */
  const PLAYER = {
    audio: new Audio(),
    qari: (function () {
      try { return localStorage.getItem('alarba_murottal_qari') || 'husary'; } catch (_) { return 'husary'; }
    })(),
    repeatMode: 'range', // 'range' | 'one' | 'off'
    ref: null,
    currentAyah: 1,
    isPlaying: false,
    fallbackTried: false
  };
  PLAYER.audio.preload = 'none';

  function ensurePlayerUI() {
    if (document.getElementById('alarba-murottal-bar')) return;

    const bar = document.createElement('div');
    bar.id = 'alarba-murottal-bar';
    bar.className = 'no-print hidden fixed bottom-20 lg:bottom-5 left-3 right-3 sm:left-1/2 sm:-translate-x-1/2 sm:w-full sm:max-w-lg z-[45] rounded-2xl bg-[#121f33] text-white border border-white/15 shadow-2xl px-4 py-3 space-y-2.5';
    bar.innerHTML =
      '<div class="flex items-center justify-between gap-3">' +
        '<div class="min-w-0">' +
          '<p class="text-[10px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">' +
            '<i class="fa-solid fa-headphones"></i><span>Audio Murottal</span>' +
          '</p>' +
          '<p id="mur-title" class="text-xs sm:text-sm font-extrabold text-white truncate">-</p>' +
          '<p id="mur-status" class="text-[10px] text-slate-300 truncate">Siap diputar</p>' +
        '</div>' +
        '<div class="flex items-center gap-1.5 shrink-0">' +
          '<select id="mur-qari-select" aria-label="Pilih Qari" class="px-2 py-1.5 rounded-lg bg-white/10 border border-white/20 text-[10px] font-bold text-white cursor-pointer">' +
            '<option value="husary" class="text-slate-900">Al-Husary (Muallim)</option>' +
            '<option value="alafasy" class="text-slate-900">Mishary Alafasy</option>' +
          '</select>' +
          '<button type="button" id="mur-close-btn" aria-label="Tutup Pemutar" class="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 flex items-center justify-center text-xs cursor-pointer">' +
            '<i class="fa-solid fa-xmark"></i>' +
          '</button>' +
        '</div>' +
      '</div>' +
      '<div class="flex items-center justify-between gap-2 pt-1 border-t border-white/10">' +
        '<div class="flex items-center gap-1.5">' +
          '<button type="button" id="mur-prev-btn" aria-label="Ayat Sebelumnya" class="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-xs cursor-pointer"><i class="fa-solid fa-backward-step"></i></button>' +
          '<button type="button" id="mur-toggle-btn" aria-label="Putar atau Jeda" class="w-9 h-9 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#121f33] flex items-center justify-center text-sm font-extrabold cursor-pointer"><i id="mur-toggle-icon" class="fa-solid fa-play"></i></button>' +
          '<button type="button" id="mur-next-btn" aria-label="Ayat Berikutnya" class="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-xs cursor-pointer"><i class="fa-solid fa-forward-step"></i></button>' +
        '</div>' +
        '<button type="button" id="mur-repeat-btn" class="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-[10px] font-extrabold text-amber-200 inline-flex items-center gap-1.5 cursor-pointer">' +
          '<i class="fa-solid fa-repeat"></i><span id="mur-repeat-label">Ulangi Rentang</span>' +
        '</button>' +
      '</div>';

    document.body.appendChild(bar);

    const qSel = document.getElementById('mur-qari-select');
    if (qSel) {
      qSel.value = QARI_LIST[PLAYER.qari] ? PLAYER.qari : 'husary';
      qSel.addEventListener('change', function () {
        PLAYER.qari = qSel.value;
        try { localStorage.setItem('alarba_murottal_qari', PLAYER.qari); } catch (_) {}
        if (PLAYER.ref) playCurrentAyah();
      });
    }

    document.getElementById('mur-toggle-btn')?.addEventListener('click', togglePlayPause);
    document.getElementById('mur-prev-btn')?.addEventListener('click', function () { stepAyah(-1); });
    document.getElementById('mur-next-btn')?.addEventListener('click', function () { stepAyah(1); });
    document.getElementById('mur-repeat-btn')?.addEventListener('click', cycleRepeatMode);
    document.getElementById('mur-close-btn')?.addEventListener('click', stopAndClose);
  }

  function updateUI(statusText) {
    const bar = document.getElementById('alarba-murottal-bar');
    if (!bar || !PLAYER.ref) return;
    bar.classList.remove('hidden');
    document.getElementById('alarba-pwa-banner')?.classList.add('hidden');

    const titleEl = document.getElementById('mur-title');
    const statusEl = document.getElementById('mur-status');
    const iconEl = document.getElementById('mur-toggle-icon');
    const repLabel = document.getElementById('mur-repeat-label');

    if (titleEl) {
      titleEl.textContent = 'QS. ' + PLAYER.ref.name + ' • Ayat ' + PLAYER.currentAyah + ' (Target ' + PLAYER.ref.startAyah + '–' + PLAYER.ref.endAyah + ')';
    }
    if (statusEl && statusText) statusEl.textContent = statusText;
    if (iconEl) iconEl.className = PLAYER.isPlaying ? 'fa-solid fa-pause' : 'fa-solid fa-play';

    if (repLabel) {
      repLabel.textContent = PLAYER.repeatMode === 'one'
        ? 'Ulangi 1 Ayat'
        : PLAYER.repeatMode === 'range'
          ? 'Ulangi Rentang'
          : 'Putar Sekali';
    }
  }

  function playCurrentAyah() {
    if (!PLAYER.ref) return;
    ensurePlayerUI();
    PLAYER.fallbackTried = false;
    const url = buildAudioUrl(PLAYER.qari, PLAYER.ref.surah, PLAYER.currentAyah);
    PLAYER.audio.src = url;
    PLAYER.isPlaying = true;
    updateUI('Memuat audio ' + (QARI_LIST[PLAYER.qari]?.label || '') + '...');
    PLAYER.audio.play().then(function () {
      PLAYER.isPlaying = true;
      updateUI('Sedang memutar • ' + (QARI_LIST[PLAYER.qari]?.label || ''));
    }).catch(function () {
      PLAYER.isPlaying = false;
      updateUI('Ketuk tombol Putar untuk memulai audio.');
    });
  }

  function togglePlayPause() {
    if (!PLAYER.ref) return;
    if (PLAYER.isPlaying) {
      PLAYER.audio.pause();
      PLAYER.isPlaying = false;
      updateUI('Dijeda');
    } else {
      PLAYER.audio.play().then(function () {
        PLAYER.isPlaying = true;
        updateUI('Sedang memutar • ' + (QARI_LIST[PLAYER.qari]?.label || ''));
      }).catch(function () {
        playCurrentAyah();
      });
    }
  }

  function stepAyah(delta) {
    if (!PLAYER.ref) return;
    const next = PLAYER.currentAyah + delta;
    if (next < PLAYER.ref.startAyah) PLAYER.currentAyah = PLAYER.ref.endAyah;
    else if (next > PLAYER.ref.endAyah) PLAYER.currentAyah = PLAYER.ref.startAyah;
    else PLAYER.currentAyah = next;
    playCurrentAyah();
  }

  function cycleRepeatMode() {
    if (PLAYER.repeatMode === 'range') PLAYER.repeatMode = 'one';
    else if (PLAYER.repeatMode === 'one') PLAYER.repeatMode = 'off';
    else PLAYER.repeatMode = 'range';
    updateUI();
  }

  function stopAndClose() {
    PLAYER.audio.pause();
    PLAYER.audio.removeAttribute('src');
    PLAYER.isPlaying = false;
    PLAYER.ref = null;
    const bar = document.getElementById('alarba-murottal-bar');
    if (bar) bar.classList.add('hidden');
    document.getElementById('alarba-pwa-banner')?.classList.remove('hidden');
  }

  PLAYER.audio.addEventListener('ended', function () {
    if (!PLAYER.ref) return;
    if (PLAYER.repeatMode === 'one') {
      playCurrentAyah();
      return;
    }
    if (PLAYER.currentAyah < PLAYER.ref.endAyah) {
      PLAYER.currentAyah += 1;
      playCurrentAyah();
      return;
    }
    if (PLAYER.repeatMode === 'range') {
      PLAYER.currentAyah = PLAYER.ref.startAyah;
      playCurrentAyah();
      return;
    }
    PLAYER.isPlaying = false;
    updateUI('Selesai memutar ' + PLAYER.ref.label);
  });

  PLAYER.audio.addEventListener('error', function () {
    if (!PLAYER.ref) return;
    if (!PLAYER.fallbackTried && PLAYER.qari !== 'alafasy') {
      PLAYER.fallbackTried = true;
      PLAYER.audio.src = buildAudioUrl('alafasy', PLAYER.ref.surah, PLAYER.currentAyah);
      updateUI('Beralih otomatis ke Mishary Alafasy...');
      PLAYER.audio.play().catch(function () {
        PLAYER.isPlaying = false;
        updateUI('Gagal memuat audio. Periksa koneksi internet.');
      });
      return;
    }
    PLAYER.isPlaying = false;
    updateUI('Audio tidak dapat dimuat. Cek koneksi internet.');
  });

  function playFromText(rawText) {
    const parsed = parseReference(rawText);
    if (!parsed) return false;
    PLAYER.ref = parsed;
    PLAYER.currentAyah = parsed.startAyah;
    playCurrentAyah();
    return true;
  }

  global.AlArbaMurottal = {
    parseReference: parseReference,
    playFromText: playFromText,
    stop: stopAndClose
  };
})(window);
