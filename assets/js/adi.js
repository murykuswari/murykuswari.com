/*
 * Indeks Kualitas Diet Atlet Indonesia (adaptasi Athlete Diet Index, ADI)
 * murykuswari.com/adi.html — versi isian bertahap untuk masyarakat umum
 *
 * Sumber asli: Athlete Diet Index (ADI), The University of Sydney (platform ASNAP,
 * sportsnutritionassessment.com/adi). Struktur skor (total 125 = Core Nutrition 80 +
 * Special Nutrients 35 + Dietary Habits 10; Gold >= 90, Silver 66-89, Bronze <= 65) dan
 * kriteria item bertanda "ADI" diambil dari:
 *   - Capling L dkk. Int J Sport Nutr Exerc Metab 2019;29:643-50. doi:10.1123/ijsnem.2019-0098
 *   - Capling L dkk. Br J Nutr 2021;126:307-19 (Suplemen 2). doi:10.1017/S000711452000416X
 *   - Capling L dkk. Nutrients 2021;13:126. doi:10.3390/nu13010126
 * Item bertanda "Adaptasi" disusun untuk atlet Indonesia memakai Pedoman Gizi Seimbang
 * (Permenkes 41/2014), AKG 2019 (Permenkes 28/2019), Panduan Pendampingan Gizi pada Atlet
 * (Kemenkes RI 2021) dan ACSM/AND/DC 2016. Versi ini belum divalidasi dan bukan ADI resmi.
 *
 * Alur: 7 langkah isian (profil -> pola makan harian -> makanan pokok & lauk -> sayur & buah ->
 * susu, ikan & kacang -> sekitar latihan -> yang perlu dibatasi) lalu halaman hasil.
 * Semua perhitungan berjalan di peramban. Draf jawaban dan rekap tim hanya disimpan di perangkat.
 */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const fx = (x, d) => Number(x).toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d });
  const f1 = (x) => fx(Math.round(x * 10) / 10, (Math.round(x * 10) % 10) ? 1 : 0);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Skala frekuensi. Kebiasaan baik: "sering/selalu" = poin penuh, "jarang/tidak pernah" = 0 (ADI).
  const FREQ = [[0, "Tidak pernah"], [1, "Jarang"], [2, "Kadang-kadang"], [3, "Sering"], [4, "Selalu"]];
  const FREQ_GOOD = [0, 0, 0.5, 1, 1];
  const FREQ_BAD = [1, 1, 0.5, 0, 0];

  const SUB = {
    core: { n: "Makanan Inti", en: "Core Nutrition", max: 80 },
    special: { n: "Nutrien Khusus Atlet", en: "Special Nutrients", max: 35 },
    habits: { n: "Kebiasaan Makan & Latihan", en: "Dietary Habits", max: 10 }
  };

  // Target porsi makanan pokok: g KH/kg BB menurut jam latihan per minggu (ACSM 2016; Kemenkes 2021),
  // ±65% KH dari makanan pokok, 1 porsi = 100 g nasi ≈ 40 g KH.
  function targetPokok(ctx) {
    const h = ctx.jam;
    const gkg = h == null ? 5 : h <= 5 ? 4 : h <= 11 ? 5 : h <= 15 ? 6 : h <= 20 ? 7 : 8;
    if (!ctx.bb) return { porsi: 5, gkg, est: true };
    return { porsi: clamp(Math.round((ctx.bb * gkg * 0.65) / 40), 3, 11), gkg, est: false };
  }

  const STEPS = [
    { id: "profil", n: "Profil", t: "Tentang atlet", d: "Data ini tidak dinilai. Berat badan dan jam latihan dipakai untuk menghitung target makanan pokok yang sesuai." },
    { id: "harian", n: "Pola makan", t: "Pola makan sehari-hari", d: "Pikirkan kebiasaan Anda selama 7 hari terakhir." },
    { id: "pokok", n: "Pokok & lauk", t: "Makanan pokok dan lauk-pauk", d: "Hitung rata-rata per hari dari semua waktu makan, termasuk camilan." },
    { id: "sayurbuah", n: "Sayur & buah", t: "Sayur dan buah", d: "Hitung rata-rata per hari selama 7 hari terakhir." },
    { id: "khusus", n: "Susu, ikan, kacang", t: "Sumber kalsium, ikan, dan kacang", d: "Bagian ini menilai zat gizi yang sering kurang pada atlet." },
    { id: "latihan", n: "Sekitar latihan", t: "Makan dan minum sekitar latihan", d: "Pilih yang paling menggambarkan kebiasaan Anda saat berlatih." },
    { id: "batasi", n: "Yang dibatasi", t: "Makanan dan minuman yang perlu dibatasi", d: "Jawab sejujurnya. Hasil hanya terlihat oleh Anda." }
  ];

  /*
   * Item skor (urut sesuai tampilan). type "num": nilai x dibandingkan kriteria lo (0 poin) dan hi
   * (poin penuh), diinterpolasi linear (skor pro-rata, ADI); lo > hi untuk "semakin sedikit semakin baik".
   * type "freq": skala FREQ. opts = pilihan jawaban [nilai, label]. src: "ADI" = kriteria terbit.
   */
  const ITEMS = [
    // ---- Pola makan harian ----
    { id: "sarapan", step: "harian", sub: "habits", pts: 2, type: "freq", good: true, src: "Adaptasi",
      q: "Seberapa sering Anda sarapan?",
      rec: "Biasakan sarapan setiap hari, terutama sebelum latihan pagi. Sarapan lengkap berisi makanan pokok, lauk, dan buah atau sayur." },
    { id: "lewat", step: "harian", sub: "habits", pts: 2, type: "freq", good: false, src: "ADI",
      q: "Seberapa sering Anda melewatkan lebih dari satu kali makan utama dalam sehari?",
      hint: "Makan utama = makan pagi, siang, dan malam.",
      rec: "Jangan melewatkan makan utama. Buat jadwal tetap: 3 kali makan utama dan 2–3 kali camilan yang disesuaikan dengan jam latihan." },
    { id: "protMakan", step: "harian", sub: "special", pts: 5, type: "num", lo: 0, hi: 4, src: "Adaptasi",
      q: "Dalam sehari, berapa kali waktu makan Anda (makan utama atau camilan) yang ada sumber proteinnya?",
      hint: "Sumber protein: ikan, ayam, daging, telur, tempe, tahu, susu, yogurt.",
      opts: [[1, "1 kali atau kurang"], [2, "2 kali"], [3, "3 kali"], [4, "4 kali atau lebih"]],
      rec: "Bagi protein merata dalam sekitar 4 kali makan per hari (±0,3 g/kg berat badan per kali, kira-kira 20–40 g) untuk mendukung pemulihan otot." },

    // ---- Makanan pokok & lauk ----
    { id: "pokok", step: "pokok", sub: "core", pts: 10, type: "num", lo: 0, hi: null, src: "Adaptasi",
      q: "Rata-rata berapa porsi makanan pokok per hari?",
      portion: "1 porsi = ¾ gelas nasi (100 g) · 3 iris roti tawar · 1 gelas mi/bihun matang · 2 potong sedang kentang/ubi · 4 sdm oat",
      opts: [[2, "2 atau kurang"], [3, "3"], [4, "4"], [5, "5"], [6, "6"], [7, "7"], [8, "8"], [9.5, "9–10"], [11, "11 atau lebih"]],
      rec: "Makanan pokok masih di bawah target untuk beban latihan Anda. Tambahkan nasi, roti, mi, atau umbi di makan utama dan camilan sebelum-sesudah latihan." },
    { id: "utuh", step: "pokok", sub: "core", pts: 3, type: "freq", good: true, src: "Adaptasi",
      q: "Seberapa sering Anda memilih karbohidrat utuh?",
      hint: "Contoh: beras merah, oat, roti gandum utuh, ubi, jagung.",
      rec: "Ganti sebagian nasi putih atau roti putih dengan beras merah, oat, roti gandum, ubi, atau jagung, terutama di hari latihan ringan." },
    { id: "hewani", step: "pokok", sub: "core", pts: 10, type: "num", lo: 0, hi: 4, src: "Adaptasi",
      q: "Rata-rata berapa porsi lauk hewani per hari?",
      portion: "1 porsi = 1 potong sedang ikan, ayam, atau daging (±50 g matang) · 1 butir telur",
      opts: [[0, "Tidak ada"], [1, "1 porsi"], [2, "2 porsi"], [3, "3 porsi"], [4, "4 porsi atau lebih"]],
      rec: "Sertakan lauk hewani 3–4 porsi per hari (ikan, ayam, telur, daging tanpa lemak) agar kebutuhan protein 1,2–2,0 g/kg berat badan tercapai." },
    { id: "nabati", step: "pokok", sub: "core", pts: 6, type: "num", lo: 0, hi: 3, src: "Adaptasi",
      q: "Rata-rata berapa porsi lauk nabati per hari?",
      portion: "1 porsi = 2 potong sedang tempe (50 g) · 2 potong tahu (100 g) · 2 sdm kacang-kacangan",
      opts: [[0, "Tidak ada"], [1, "1 porsi"], [2, "2 porsi"], [3, "3 porsi atau lebih"]],
      rec: "Tambahkan tempe, tahu, atau kacang-kacangan 2–3 porsi per hari sebagai sumber protein, serat, dan zat besi." },
    { id: "merah", step: "pokok", sub: "special", pts: 7, type: "num", lo: 0, hi: 3, src: "Adaptasi", ind: "fe",
      q: "Dalam seminggu terakhir, berapa kali Anda makan daging merah tanpa lemak atau hati?",
      hint: "Daging sapi, kambing, hati ayam, atau hati sapi. 1 kali = 1 porsi sedang.",
      opts: [[0, "Tidak pernah"], [1, "1 kali"], [2, "2 kali"], [3, "3 kali atau lebih"]],
      rec: "Makan daging merah tanpa lemak atau hati 3 kali per minggu sebagai sumber zat besi yang mudah diserap, terutama untuk atlet putri dan atlet daya tahan." },

    // ---- Sayur & buah ----
    { id: "sayur", step: "sayurbuah", sub: "core", pts: 10, type: "num", lo: 0, hi: 5, src: "Adaptasi",
      q: "Rata-rata berapa porsi sayur per hari?",
      portion: "1 porsi = 1 mangkok sayur matang tanpa kuah (±100 g) · 1 piring kecil lalapan atau salad",
      opts: [[0, "Hampir tidak pernah"], [1, "1 porsi"], [2, "2 porsi"], [3, "3 porsi"], [4, "4 porsi"], [5, "5 porsi atau lebih"]],
      rec: "Naikkan sayur menjadi 3–5 porsi per hari (Pedoman Gizi Seimbang). Isi setengah piring dengan sayur dan buah di setiap makan utama." },
    { id: "variasiSayur", step: "sayurbuah", sub: "core", pts: 5, type: "num", lo: 0, hi: 5, src: "Adaptasi",
      q: "Berapa jenis sayur berbeda yang Anda makan dalam seminggu?",
      hint: "Contoh: bayam, kangkung, wortel, buncis, brokoli = 5 jenis.",
      opts: [[0, "Tidak ada"], [1, "1 jenis"], [2.5, "2–3 jenis"], [4, "4 jenis"], [5, "5 jenis atau lebih"]],
      rec: "Gilir warna sayur: hijau tua (bayam, kangkung, daun singkong), oranye (wortel, labu), dan polong (buncis, kacang panjang)." },
    { id: "buah", step: "sayurbuah", sub: "core", pts: 10, type: "num", lo: 0, hi: 3, src: "ADI",
      q: "Rata-rata berapa porsi buah per hari?",
      portion: "1 porsi = 1 buah sedang (pisang, jeruk, apel) · 1 potong besar pepaya atau semangka · 1 gelas jus tanpa gula",
      opts: [[0, "Tidak makan buah"], [1, "1 porsi"], [2, "2 porsi"], [3, "3 porsi atau lebih"]],
      rec: "Tambah buah menjadi 3 porsi per hari, misalnya 1 saat sarapan, 1 sebagai camilan, dan 1 setelah latihan." },
    { id: "variasiBuah", step: "sayurbuah", sub: "core", pts: 5, type: "num", lo: 0, hi: 5, src: "ADI",
      q: "Berapa jenis buah berbeda yang Anda makan dalam seminggu?",
      hint: "Hitung jenisnya, bukan porsinya. Pisang dan jeruk = 2 jenis.",
      opts: [[0, "Tidak ada"], [1, "1 jenis"], [2.5, "2–3 jenis"], [4, "4 jenis"], [5, "5 jenis atau lebih"]],
      rec: "Variasikan minimal 5 jenis buah per minggu. Pilih buah lokal musiman seperti pepaya, jambu biji, jeruk, pisang, dan mangga." },
    { id: "vitc", step: "sayurbuah", sub: "special", pts: 3, type: "freq", good: true, src: "Adaptasi", ind: "fe",
      q: "Seberapa sering Anda makan sayuran hijau tua atau kacang-kacangan bersama buah tinggi vitamin C?",
      hint: "Contoh: bayam atau tempe dimakan bersama jeruk, jambu biji, tomat, atau pepaya.",
      rec: "Padukan sumber zat besi nabati (bayam, kangkung, tempe, kacang) dengan buah tinggi vitamin C. Hindari minum teh atau kopi tepat setelah makan." },

    // ---- Susu, ikan & kacang ----
    { id: "susuHari", step: "khusus", sub: "special", pts: 5, type: "num", lo: 0, hi: 5, src: "ADI", ind: "ca",
      q: "Dalam seminggu, berapa hari Anda minum susu atau makan sumber kalsium setara?",
      hint: "Termasuk yogurt, keju, susu kedelai berkalsium, ikan teri, dan tahu.",
      opts: [[0, "Tidak pernah"], [1.5, "1–2 hari"], [3.5, "3–4 hari"], [5.5, "5–6 hari"], [7, "Setiap hari"]],
      rec: "Konsumsi sumber kalsium setiap hari (minimal 5 hari per minggu): susu, yogurt, keju, susu kedelai berkalsium, teri, atau tahu." },
    { id: "susuPorsi", step: "khusus", sub: "special", pts: 5, type: "num", lo: 0, hi: 4, src: "ADI", ind: "ca",
      showIf: (A) => A.susuHari == null || A.susuHari > 0, autoZero: (A) => A.susuHari === 0,
      q: "Pada hari itu, berapa porsi susu atau sumber kalsium setara per hari?",
      portion: "1 porsi = 1 gelas susu (200–250 ml) · 1 cup yogurt · 2 lembar keju · 1 gelas susu kedelai berkalsium · 2 sdm teri kering · 2 potong besar tahu",
      opts: [[1, "1 porsi"], [2, "2 porsi"], [3, "3 porsi"], [4, "4 porsi atau lebih"]],
      rec: "Tingkatkan sumber kalsium menjadi 3–4 porsi per hari untuk kesehatan tulang (AKG 2019: 1.000–1.200 mg kalsium per hari)." },
    { id: "ikan", step: "khusus", sub: "special", pts: 5, type: "num", lo: 0, hi: 2, src: "Adaptasi",
      q: "Dalam seminggu, berapa kali Anda makan ikan berlemak?",
      hint: "Contoh: kembung, tongkol, sarden, lele, patin, salmon.",
      opts: [[0, "Tidak pernah"], [1, "1 kali"], [2, "2 kali atau lebih"]],
      rec: "Makan ikan berlemak minimal 2 kali per minggu sebagai sumber omega-3 dan vitamin D." },
    { id: "kacang", step: "khusus", sub: "special", pts: 5, type: "num", lo: 0, hi: 5, src: "Adaptasi",
      q: "Dalam seminggu, berapa kali Anda makan segenggam kacang atau biji-bijian?",
      hint: "Kacang tanah, mete, almond, wijen, biji labu, atau 2 sdm selai kacang.",
      opts: [[0, "Tidak pernah"], [1.5, "1–2 kali"], [3.5, "3–4 kali"], [5, "5 kali atau lebih"]],
      rec: "Tambahkan segenggam kacang atau biji-bijian hampir setiap hari sebagai sumber lemak sehat, vitamin E, dan magnesium." },

    // ---- Sekitar latihan ----
    { id: "sebelum", step: "latihan", sub: "habits", pts: 2, type: "freq", good: true, src: "ADI",
      q: "Seberapa sering Anda makan atau mengudap sebelum latihan?",
      rec: "Makan 1–4 jam sebelum latihan, atau camilan ringan (pisang, roti) 30–60 menit sebelumnya bila waktunya mepet." },
    { id: "saat", step: "latihan", sub: "habits", pts: 2, type: "freq", good: true, src: "Adaptasi",
      q: "Seberapa sering Anda minum selama latihan?",
      rec: "Minum teratur selama latihan agar berat badan tidak turun lebih dari 2% (lihat kalkulator Laju Keringat)." },
    { id: "sesudah", step: "latihan", sub: "habits", pts: 2, type: "freq", good: true, src: "Adaptasi",
      q: "Seberapa sering Anda makan atau minum yang mengandung karbohidrat dan protein dalam 1 jam setelah latihan?",
      hint: "Contoh: susu cokelat dan roti, atau nasi dengan lauk.",
      rec: "Dalam 1 jam setelah latihan, konsumsi karbohidrat dan protein (20–40 g), misalnya susu cokelat dengan roti atau nasi dengan lauk." },
    { id: "air", step: "latihan", sub: "core", pts: 4, type: "freq", good: true, src: "Adaptasi",
      q: "Seberapa sering air putih menjadi minuman utama Anda sehari-hari?",
      rec: "Jadikan air putih minuman utama. Bawa botol minum dan pantau warna urine (jernih sampai kuning muda)." },

    // ---- Yang dibatasi ----
    { id: "camilan", step: "batasi", sub: "core", pts: 3, type: "num", lo: 28, hi: 7, perDay: true, src: "ADI",
      q: "Seberapa sering Anda makan camilan manis atau gurih?",
      hint: "Gorengan, keripik, kue, biskuit, cokelat, martabak, dan sejenisnya.",
      opts: [[3, "Jarang, kurang dari 1 kali sehari"], [7, "Sekitar 1 kali sehari"], [14, "2 kali sehari"], [21, "3 kali sehari"], [28, "4 kali sehari atau lebih"]],
      rec: "Kurangi camilan tinggi gula dan lemak menjadi kurang dari 1 kali per hari. Ganti dengan buah, roti isi, susu, atau ubi rebus." },
    { id: "manis", step: "batasi", sub: "core", pts: 5, type: "num", lo: 14, hi: 2, src: "Adaptasi",
      q: "Seberapa sering Anda minum minuman manis?",
      hint: "Teh manis, kopi susu gula aren, boba, soda, sirup, minuman kemasan. Minuman olahraga saat latihan lebih dari 60 menit tidak dihitung.",
      opts: [[0, "Tidak pernah"], [2, "1–2 gelas seminggu"], [5, "3–6 gelas seminggu"], [7, "Sekitar 1 gelas sehari"], [14, "2 gelas sehari atau lebih"]],
      rec: "Batasi minuman manis maksimal 2 gelas per minggu dan jadikan air putih minuman utama (gula tambahan kurang dari 50 g per hari, Permenkes 30/2013)." },
    { id: "luar", step: "batasi", sub: "core", pts: 3, type: "num", lo: 5, hi: 0, src: "ADI",
      q: "Dalam seminggu, berapa hari Anda makan fast food, pesan antar, atau makan di luar rumah?",
      hint: "Makanan dari katering atau asrama atlet tidak dihitung.",
      opts: [[0, "Tidak pernah"], [1.5, "1–2 hari"], [3.5, "3–4 hari"], [5.5, "5–6 hari"], [7, "Setiap hari"]],
      rec: "Kurangi makan di luar. Bila terpaksa, pilih nasi dengan lauk panggang atau kukus dan sayur, serta hindari gorengan dan minuman manis." },
    { id: "olahan", step: "batasi", sub: "core", pts: 1, type: "num", lo: 4, hi: 1, src: "ADI",
      q: "Dalam seminggu, berapa hari Anda makan daging olahan?",
      hint: "Sosis, nugget, kornet, ham, atau bakso olahan pabrik.",
      opts: [[0, "Tidak pernah"], [1, "1 hari"], [2.5, "2–3 hari"], [4, "4 hari atau lebih"]],
      rec: "Batasi daging olahan maksimal 1 hari per minggu dan ganti dengan ayam, ikan, atau telur segar." },
    { id: "alkohol", step: "batasi", sub: "core", pts: 5, type: "num", lo: 14, hi: 1, src: "Adaptasi",
      q: "Seberapa sering Anda minum minuman beralkohol?",
      hint: "1 gelas = 1 kaleng bir (330 ml), 1 gelas kecil anggur (100 ml), atau 1 sloki minuman keras (30 ml).",
      opts: [[0, "Tidak minum alkohol"], [1, "1 gelas seminggu atau kurang"], [3, "2–4 gelas seminggu"], [7, "5–10 gelas seminggu"], [14, "Lebih dari 10 gelas seminggu"]],
      rec: "Hindari alkohol, terutama 24–48 jam setelah latihan berat atau pertandingan, karena menghambat pemulihan dan rehidrasi." }
  ];

  const SHORT = {
    buah: "Buah", variasiBuah: "Variasi buah", sayur: "Sayur", variasiSayur: "Variasi sayur", pokok: "Makanan pokok",
    utuh: "Karbohidrat utuh", hewani: "Lauk hewani", nabati: "Lauk nabati", olahan: "Daging olahan",
    camilan: "Camilan manis/gurih", luar: "Makan di luar", manis: "Minuman manis", alkohol: "Alkohol",
    air: "Air putih", susuHari: "Kalsium: hari konsumsi", susuPorsi: "Kalsium: porsi per hari",
    merah: "Zat besi: daging merah/hati", vitc: "Zat besi nabati + vitamin C", ikan: "Ikan berlemak (omega-3)",
    kacang: "Kacang & biji-bijian", protMakan: "Protein di setiap makan", lewat: "Melewatkan makan utama",
    sebelum: "Makan sebelum latihan", sesudah: "Makan setelah latihan", saat: "Minum saat latihan", sarapan: "Sarapan"
  };

  const LABELS = [
    { min: 90, n: "Gold", d: "Melebihi rekomendasi", cls: "adi-gold", msg: "Pola makan Anda sudah sangat mendukung kesehatan dan latihan. Pertahankan, dan sesuaikan porsi dengan fase latihan." },
    { min: 66, n: "Silver", d: "Memenuhi rekomendasi", cls: "adi-silver", msg: "Pola makan Anda sudah cukup baik. Beberapa perbaikan kecil di bawah ini bisa membawa Anda ke tingkat Gold." },
    { min: 0, n: "Bronze", d: "Di bawah rekomendasi", cls: "adi-bronze", msg: "Pola makan Anda belum mendukung latihan secara optimal. Mulailah dari 3 perbaikan prioritas di bawah ini, dan pertimbangkan konsultasi dengan ahli gizi olahraga." }
  ];
  const labelOf = (t) => LABELS.find((l) => t >= l.min);

  /* ================= STATE ================= */

  const DRAFT = "mk-adi-draf-v2";
  const KEY = "mk-adi-rekap-v1";
  let A = {};          // jawaban item: id -> nilai
  let P = { jk: null }; // profil
  let step = 0;        // 0..STEPS.length-1, STEPS.length = hasil
  let lastResult = null;

  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* abaikan */ } }
  };
  const saveDraft = () => store.set(DRAFT, { A, P, step, t: Date.now() });

  /* ================= PERHITUNGAN ================= */

  function scoreItem(it, x, ctx) {
    if (x == null) return null;
    if (it.type === "freq") return it.pts * (it.good ? FREQ_GOOD : FREQ_BAD)[x];
    let lo = it.lo, hi = it.hi;
    if (it.id === "pokok") hi = targetPokok(ctx).porsi;
    if (it.perDay) { x = x / 7; lo = lo / 7; hi = hi / 7; }
    return it.pts * clamp((x - lo) / (hi - lo), 0, 1);
  }

  function valueOf(it) {
    if (it.autoZero && it.autoZero(A)) return 0;
    return A[it.id] == null ? null : A[it.id];
  }

  function compute() {
    const ctx = { bb: P.bb || null, jam: P.jam == null ? null : P.jam };
    const rows = ITEMS.map((it) => { const x = valueOf(it); return { it, x, s: scoreItem(it, x, ctx) }; });
    const sub = {};
    Object.keys(SUB).forEach((k) => { sub[k] = rows.filter((r) => r.it.sub === k).reduce((a, b) => a + (b.s || 0), 0); });
    const ind = (k) => rows.filter((r) => r.it.ind === k).reduce((a, b) => a + (b.s || 0), 0);
    const total = sub.core + sub.special + sub.habits;
    return { ctx, rows, sub, total, ca: ind("ca"), fe: ind("fe"), complete: rows.every((r) => r.s != null), tp: targetPokok(ctx) };
  }

  /* ================= LANGKAH ISIAN ================= */

  const visibleItems = (sid) => ITEMS.filter((it) => it.step === sid && (!it.showIf || it.showIf(A)));
  const answeredIn = (sid) => sid === "profil" ? (P.jk ? 1 : 0) : visibleItems(sid).filter((it) => A[it.id] != null).length;
  const stepDone = (i) => {
    const s = STEPS[i];
    if (s.id === "profil") return !!P.jk;
    return visibleItems(s.id).every((it) => A[it.id] != null);
  };

  function chips(name, options, current, extraCls) {
    return `<div class="adi-chips ${extraCls || ""}" role="radiogroup">${options.map(([v, l]) =>
      `<button type="button" role="radio" aria-checked="${current === v}" data-name="${name}" data-v="${v}">${esc(l)}</button>`).join("")}</div>`;
  }

  function questionHTML(it, n) {
    const opts = it.type === "freq" ? FREQ : it.opts;
    const tag = it.src === "ADI" ? `<span class="adi-src is-adi" title="Kriteria dari ADI asli (Capling dkk. 2021)">ADI</span>` : "";
    return `<div role="group" class="adi-qf${A[it.id] != null ? " is-done" : ""}" id="q-${it.id}">
      <div class="adi-ql"><span class="adi-qn">${n}</span><span class="adi-qt">${esc(it.q)} ${tag}</span></div>
      ${it.portion ? `<p class="adi-portion"><span>Ukuran porsi</span>${esc(it.portion)}</p>` : ""}
      ${it.hint ? `<p class="adi-hint">${esc(it.hint)}</p>` : ""}
      ${chips(it.id, opts, A[it.id], it.type === "freq" ? "is-freq" : "")}
    </div>`;
  }

  function profilHTML() {
    const jamOpts = [[3, "Kurang dari 5 jam"], [8, "5–10 jam"], [13, "11–15 jam"], [18, "16–20 jam"], [22, "Lebih dari 20 jam"]];
    return `
      <div role="group" class="adi-qf${P.jk ? " is-done" : ""}"><div class="adi-ql"><span class="adi-qn">1</span><span class="adi-qt">Jenis kelamin <span class="req">*</span></span></div>
        ${chips("p:jk", [["L", "Laki-laki"], ["P", "Perempuan"]], P.jk)}</div>
      <div role="group" class="adi-qf${P.jam != null ? " is-done" : ""}"><div class="adi-ql"><span class="adi-qn">2</span><span class="adi-qt">Berapa jam Anda berlatih dalam seminggu?</span></div>
        <p class="adi-hint">Jumlahkan semua sesi latihan, termasuk latihan fisik dan teknik.</p>
        ${chips("p:jam", jamOpts, P.jam)}</div>
      <div role="group" class="adi-qf"><div class="adi-ql"><span class="adi-qn">3</span><span class="adi-qt">Data tubuh <small>(boleh dikosongkan)</small></span></div>
        <div class="adi-inputs">
          <label>Berat badan<span class="adi-unit"><input id="p-bb" type="number" inputmode="decimal" min="25" max="200" step="0.1" placeholder="60" value="${P.bb || ""}"><em>kg</em></span></label>
          <label>Usia<span class="adi-unit"><input id="p-usia" type="number" inputmode="numeric" min="10" max="80" placeholder="20" value="${P.usia || ""}"><em>tahun</em></span></label>
        </div>
        <p class="adi-hint">Berat badan membuat target makanan pokok lebih tepat. Tanpa berat badan, target memakai 5 porsi per hari.</p>
      </div>
      <details class="adi-more"${P.kode || P.cabor ? " open" : ""}><summary>Tambahkan nama, cabang olahraga, dan riwayat (opsional)</summary>
        <div class="adi-inputs">
          <label>Nama atau kode atlet<input id="p-kode" maxlength="60" placeholder="mis. TKD-07" value="${esc(P.kode || "")}" autocomplete="off"></label>
          <label>Cabang olahraga<input id="p-cabor" maxlength="60" placeholder="mis. taekwondo" value="${esc(P.cabor || "")}"></label>
        </div>
        <div class="adi-subq"><span>Fase latihan saat ini</span>${chips("p:fase", [["pra", "Persiapan"], ["kompetisi", "Kompetisi"], ["transisi", "Transisi"], ["cedera", "Cedera"]], P.fase)}</div>
        <div class="adi-subq"><span>Pola makan khusus</span>${chips("p:diet", [["tidak", "Tidak ada"], ["vegetarian", "Vegetarian/vegan"], ["laktosa", "Bebas susu/laktosa"], ["turunbb", "Sedang menurunkan BB"]], P.diet)}</div>
        <div class="adi-subq"><span>Pernah anemia atau kurang zat besi?</span>${chips("p:anemia", [["tidak", "Tidak"], ["ya", "Ya"], ["tidaktahu", "Tidak tahu"]], P.anemia)}</div>
      </details>`;
  }

  function renderStepper() {
    const el = $("adi-stepper");
    const items = STEPS.map((s, i) => {
      const st = i === step ? "current" : stepDone(i) ? "done" : "";
      return `<li class="${st}"><button type="button" data-goto="${i}" ${i > maxReachable() ? "disabled" : ""} aria-current="${i === step ? "step" : "false"}"><span>${stepDone(i) && i !== step ? "✓" : i + 1}</span><em>${s.n}</em></button></li>`;
    });
    items.push(`<li class="${step === STEPS.length ? "current" : ""}"><button type="button" data-goto="${STEPS.length}" ${allDone() ? "" : "disabled"}><span>★</span><em>Hasil</em></button></li>`);
    el.innerHTML = items.join("");
    const pct = step >= STEPS.length ? 100 : Math.round((step / STEPS.length) * 100);
    $("adi-bar-fill").style.width = pct + "%";
  }
  const allDone = () => STEPS.every((_, i) => stepDone(i));
  function maxReachable() { let i = 0; while (i < STEPS.length - 1 && stepDone(i)) i++; return Math.max(i, step); }

  function renderStep() {
    const body = $("adi-body"), nav = $("adi-nav");
    renderStepper();
    if (step >= STEPS.length) { renderResult(); nav.hidden = true; return; }
    nav.hidden = false;
    const s = STEPS[step];
    let qn = 0;
    const qs = s.id === "profil" ? profilHTML() : visibleItems(s.id).map((it) => questionHTML(it, ++qn)).join("");
    body.innerHTML = `<div class="adi-step-head"><span class="adi-k">Langkah ${step + 1} dari ${STEPS.length}</span><h2>${esc(s.t)}</h2><p>${esc(s.d)}</p></div>${qs}`;
    updateNav();
  }

  function updateNav() {
    const s = STEPS[step];
    if (!s) return;
    const total = s.id === "profil" ? 1 : visibleItems(s.id).length;
    const done = answeredIn(s.id);
    $("adi-back").disabled = step === 0;
    const next = $("adi-next");
    next.disabled = !stepDone(step);
    next.textContent = step === STEPS.length - 1 ? "Lihat hasil" : "Lanjut";
    $("adi-count").textContent = s.id === "profil" ? (P.jk ? "Siap lanjut" : "Pilih jenis kelamin untuk lanjut") : `${done} dari ${total} terjawab`;
  }

  function go(i) {
    step = clamp(i, 0, STEPS.length);
    saveDraft();
    renderStep();
    const top = $("adi-app").getBoundingClientRect().top + window.scrollY - 80;
    window.scrollTo({ top, behavior: "smooth" });
  }

  function onChip(btn) {
    const name = btn.dataset.name, raw = btn.dataset.v;
    if (name.startsWith("p:")) {
      const k = name.slice(2);
      P[k] = k === "jam" ? parseFloat(raw) : raw;
    } else {
      A[name] = parseFloat(raw);
    }
    // Perbarui tampilan pilihan tanpa menggambar ulang seluruh langkah.
    btn.parentElement.querySelectorAll("button").forEach((b) => b.setAttribute("aria-checked", String(b === btn)));
    const fs = btn.closest(".adi-qf");
    if (fs) fs.classList.add("is-done");
    saveDraft();
    // Pertanyaan bersyarat (porsi susu) dapat muncul/hilang.
    const s = STEPS[step];
    if (s && s.id === "khusus" && name === "susuHari") { const y = window.scrollY; renderStep(); window.scrollTo(0, y); }
    else { renderStepper(); updateNav(); }
    // Gulir lembut ke pertanyaan berikutnya yang belum dijawab.
    if (fs && !name.startsWith("p:")) {
      const next = [...document.querySelectorAll("#adi-body .adi-qf")].find((f) => !f.classList.contains("is-done"));
      if (next) {
        const r = next.getBoundingClientRect();
        if (r.top > window.innerHeight * 0.7 || r.top < 70) window.scrollBy({ top: r.top - window.innerHeight * 0.3, behavior: "smooth" });
      } else {
        const nav = $("adi-nav").getBoundingClientRect();
        if (nav.top > window.innerHeight - 40) window.scrollBy({ top: nav.top - window.innerHeight * 0.6, behavior: "smooth" });
      }
    }
  }

  function onInput(e) {
    const id = e.target.id;
    const map = { "p-bb": "bb", "p-usia": "usia", "p-kode": "kode", "p-cabor": "cabor" };
    if (!map[id]) return;
    const k = map[id];
    if (k === "bb" || k === "usia") { const v = parseFloat(String(e.target.value).replace(",", ".")); P[k] = isFinite(v) && v > 0 ? v : null; }
    else P[k] = e.target.value.trim();
    saveDraft();
  }

  /* ================= HASIL ================= */

  function renderResult() {
    const R = compute();
    const total = Math.round(R.total * 10) / 10;
    const L = labelOf(total);
    const caOk = R.ca >= 8, feOk = R.fe >= 8;
    const recs = R.rows.filter((r) => r.s < r.it.pts * 0.8).map((r) => ({ r, lost: r.it.pts - r.s })).sort((a, b) => b.lost - a.lost);
    const recText = (r) => r.it.id === "pokok"
      ? `${r.it.rec} Target Anda sekitar ${R.tp.porsi} porsi per hari${R.tp.est ? " (isi berat badan agar lebih tepat)" : ""}.`
      : r.it.rec;
    const good = R.rows.filter((r) => r.s >= r.it.pts * 0.999).map((r) => SHORT[r.it.id]);

    let h = `<div class="adi-res-hero">
      <div class="adi-gauge" style="--p:${(total / 125) * 100}"><div><b>${fx(total, 1)}</b><span>dari 125</span></div></div>
      <div class="adi-res-txt">
        <span class="adi-k">${P.kode ? esc(P.kode) + " · " : ""}Hasil Indeks Kualitas Diet Atlet</span>
        <span class="adi-badge ${L.cls}">${L.n} · ${L.d}</span>
        <p>${esc(L.msg)}</p>
      </div>
    </div>
    <div class="adi-scale" aria-hidden="true"><span class="s-b" style="width:${(65.5 / 125) * 100}%"></span><span class="s-s" style="width:${(24 / 125) * 100}%"></span><span class="s-g" style="width:${(35.5 / 125) * 100}%"></span><i style="left:${((total / 125) * 100).toFixed(1)}%"></i></div>
    <div class="adi-scale-l"><span>Bronze ≤ 65</span><span>Silver 66–89</span><span>Gold ≥ 90</span></div>`;

    h += `<div class="adi-res-grid"><div class="adi-subs">`;
    Object.keys(SUB).forEach((k) => {
      const p = (R.sub[k] / SUB[k].max) * 100;
      h += `<div class="adi-sub"><div class="adi-sub-h"><span>${SUB[k].n}</span><b>${f1(R.sub[k])} / ${SUB[k].max}</b></div><div class="adi-bar"><i style="width:${p.toFixed(1)}%"></i></div></div>`;
    });
    h += `</div><div class="adi-ind">
      <div class="adi-indc ${caOk ? "ok" : "low"}"><span>Kalsium</span><b>${f1(R.ca)}<small>/10</small></b><em>${caOk ? "Cukup" : "Perlu ditambah"}</em></div>
      <div class="adi-indc ${feOk ? "ok" : "low"}"><span>Zat besi</span><b>${f1(R.fe)}<small>/10</small></b><em>${feOk ? "Cukup" : "Perlu ditambah"}</em></div>
    </div></div>`;

    h += `<h3>Yang paling perlu diperbaiki</h3>`;
    if (!recs.length) h += `<p class="adi-note">Semua komponen sudah mendapat minimal 80% poin. Pertahankan pola makan ini.</p>`;
    else h += `<ol class="adi-top">${recs.slice(0, 3).map(({ r, lost }) => `<li><div><strong>${esc(SHORT[r.it.id])}</strong><span class="adi-lost">+${f1(lost)} poin bila diperbaiki</span></div><p>${esc(recText(r))}</p></li>`).join("")}</ol>`;

    const flags = [];
    if (!caOk) flags.push(["warn", "Asupan kalsium kemungkinan belum cukup. Pada studi ADI, atlet dengan skor kalsium ≥ 8 mengasup sekitar 1.185 mg kalsium per hari, dibanding 835 mg pada yang di bawah 8."]);
    if (!feOk) flags.push(["warn", "Asupan zat besi kemungkinan rendah." + (P.anemia === "ya" ? " Karena ada riwayat anemia, periksakan feritin dan Hb ke tenaga kesehatan." : P.jk === "P" ? " Atlet putri membutuhkan zat besi lebih tinggi (AKG 2019: 15–18 mg per hari)." : "")]);
    if (P.diet === "vegetarian") flags.push(["", "Untuk vegetarian atau vegan, skor zat besi berbasis daging merah tidak menggambarkan seluruh asupan. Konsultasikan sumber zat besi, vitamin B12, dan kalsium dengan ahli gizi olahraga."]);
    if (P.diet === "turunbb") flags.push(["", "Sedang menurunkan berat badan? Skor ini menilai kualitas makanan, bukan kecukupan energi. Pastikan defisit energi tidak berlebihan agar terhindar dari REDs (IOC 2023)."]);
    flags.forEach(([c, t]) => { h += `<div class="callout ${c}">${esc(t)}</div>`; });

    if (good.length) h += `<h3>Yang sudah baik</h3><p class="adi-good">${good.map((g) => `<span>${esc(g)}</span>`).join("")}</p>`;

    h += `<details class="adi-detail"><summary>Lihat rincian skor semua komponen</summary><div class="tbl-wrap"><table class="tbl adi-tbl"><thead><tr><th>Komponen</th><th>Jawaban</th><th class="n">Poin</th></tr></thead><tbody>`;
    let cur = "";
    [...R.rows].sort((a, b) => Object.keys(SUB).indexOf(a.it.sub) - Object.keys(SUB).indexOf(b.it.sub)).forEach((r) => {
      if (r.it.sub !== cur) { cur = r.it.sub; h += `<tr class="adi-grp"><td colspan="3">${SUB[cur].n} (${f1(R.sub[cur])}/${SUB[cur].max})</td></tr>`; }
      const opts = r.it.type === "freq" ? FREQ : r.it.opts;
      const o = opts && opts.find(([v]) => v === r.x);
      const ans = o ? o[1] : r.x === 0 ? "Tidak ada" : f1(r.x);
      const ratio = r.s / r.it.pts;
      const dot = ratio >= 0.8 ? "ok" : ratio >= 0.4 ? "mid" : "low";
      h += `<tr><td><span class="adi-dot ${dot}"></span>${esc(SHORT[r.it.id])}${r.it.id === "pokok" ? ` <small>(target ${R.tp.porsi})</small>` : ""}</td><td>${esc(ans)}</td><td class="n">${f1(r.s)}/${r.it.pts}</td></tr>`;
    });
    h += `</tbody><tfoot><tr><td>Total</td><td></td><td class="n">${fx(total, 1)}/125</td></tr></tfoot></table></div>`;
    if (recs.length > 3) h += `<h3>Saran lainnya</h3><ol class="adi-recs">${recs.slice(3).map(({ r }) => `<li><strong>${esc(SHORT[r.it.id])}.</strong> ${esc(recText(r))}</li>`).join("")}</ol>`;
    h += `<p class="adi-note">Sebagai gambaran (bukan standar Indonesia): rata-rata skor ADI asli pada 165 atlet elit Australia adalah 91,4 ± 12,2.</p></details>`;

    h += `<div class="adi-res-actions no-print">
      ${window.MKData && !P.kode ? '<a class="btn btn-primary" href="laporan.html">Lihat di laporan saya</a>' : ""}
      <button class="btn btn-primary" type="button" id="adi-save">Simpan ke rekap tim</button>
      <button class="btn btn-ghost" type="button" id="adi-print">Cetak / simpan PDF</button>
      <button class="btn btn-ghost" type="button" id="adi-edit">Ubah jawaban</button>
      <button class="btn btn-ghost" type="button" id="adi-new">Isi untuk atlet lain</button>
    </div>
    <p class="adi-note">Hasil ini untuk skrining dan edukasi, bukan diagnosis. Diadaptasi dari Athlete Diet Index (Capling dkk., The University of Sydney); versi Indonesia belum divalidasi.</p>`;

    $("adi-body").innerHTML = h;
    lastResult = { R, total, L };
    // Hasil atas nama sendiri ikut masuk laporan (laporan.html); isian untuk atlet lain (ada kode) tidak.
    const MD = window.MKData;
    if (MD && !P.kode && (MD.data.alat.adi || {}).total !== total) MD.alat("adi", { total, label: `${L.n}, ${L.d}`, ca: caOk, fe: feOk, saran: recs.slice(0, 3).map(({ r }) => [SHORT[r.it.id], recText(r)]) });
  }

  /* ================= REKAP TIM ================= */

  function renderRekap() {
    const list = store.get(KEY, []);
    const box = $("adi-rekap");
    $("adi-csv").disabled = !list.length; $("adi-clear").disabled = !list.length;
    if (!list.length) { box.innerHTML = `<p class="adi-note">Belum ada data. Setelah melihat hasil, tekan <strong>Simpan ke rekap tim</strong>. Data hanya tersimpan di peramban perangkat ini.</p>`; return; }
    const avg = list.reduce((a, b) => a + b.total, 0) / list.length;
    const cnt = { Gold: 0, Silver: 0, Bronze: 0 };
    list.forEach((r) => { cnt[r.label] = (cnt[r.label] || 0) + 1; });
    let h = `<div class="adi-team-stats"><div><b>${list.length}</b><span>atlet</span></div><div><b>${fx(avg, 1)}</b><span>rata-rata</span></div><div><b>${cnt.Gold}</b><span>Gold</span></div><div><b>${cnt.Silver}</b><span>Silver</span></div><div><b>${cnt.Bronze}</b><span>Bronze</span></div></div>`;
    h += `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Tanggal</th><th>Nama/kode</th><th>Cabor</th><th class="n">Inti /80</th><th class="n">Khusus /35</th><th class="n">Kebiasaan /10</th><th class="n">Total</th><th>Status</th><th class="n">Ca</th><th class="n">Fe</th><th></th></tr></thead><tbody>`;
    list.slice().reverse().forEach((r) => {
      h += `<tr><td class="t-time">${esc(r.tgl)}</td><td>${esc(r.kode || "–")}</td><td>${esc(r.cabor || "–")}</td><td class="n">${fx(r.core, 1)}</td><td class="n">${fx(r.special, 1)}</td><td class="n">${fx(r.habits, 1)}</td><td class="n"><strong>${fx(r.total, 1)}</strong></td><td><span class="adi-pill adi-${r.label.toLowerCase()}">${r.label}</span></td><td class="n">${fx(r.ca, 1)}</td><td class="n">${fx(r.fe, 1)}</td><td><button type="button" class="adi-del" data-id="${r.id}" aria-label="Hapus baris">×</button></td></tr>`;
    });
    box.innerHTML = h + `</tbody></table></div>`;
  }

  const r1 = (x) => Math.round(x * 10) / 10;
  function addToRekap() {
    if (!lastResult) return;
    const { R, total, L } = lastResult;
    const list = store.get(KEY, []);
    const d = new Date();
    list.push({
      id: d.getTime() + "-" + Math.random().toString(36).slice(2, 6),
      tgl: d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }),
      kode: P.kode || "", cabor: P.cabor || "", jk: P.jk, usia: P.usia || null, bb: P.bb || null, jam: P.jam == null ? null : P.jam, fase: P.fase || "",
      core: r1(R.sub.core), special: r1(R.sub.special), habits: r1(R.sub.habits), total: r1(total), label: L.n, ca: r1(R.ca), fe: r1(R.fe),
      jawaban: Object.fromEntries(R.rows.map((r) => [r.it.id, r.x]))
    });
    toast(store.set(KEY, list) ? "Tersimpan ke rekap tim di perangkat ini." : "Peramban tidak mengizinkan penyimpanan. Gunakan Cetak / PDF.");
    renderRekap();
    const b = $("adi-save"); if (b) { b.disabled = true; b.textContent = "Tersimpan"; }
  }

  function downloadCSV() {
    const list = store.get(KEY, []);
    if (!list.length) return;
    const ids = ITEMS.map((it) => it.id);
    const head = ["tanggal", "kode", "cabor", "jk", "usia", "bb_kg", "jam_latihan_mgg", "fase", "skor_inti", "skor_khusus", "skor_kebiasaan", "skor_total", "status", "indikator_ca", "indikator_fe", ...ids];
    const q = (v) => { const s = v == null ? "" : String(v); return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    const lines = [head.join(",")].concat(list.map((r) => [r.tgl, r.kode, r.cabor, r.jk, r.usia, r.bb, r.jam, r.fase, r.core, r.special, r.habits, r.total, r.label, r.ca, r.fe, ...ids.map((k) => (r.jawaban ? r.jawaban[k] : ""))].map(q).join(",")));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + lines.join("\n")], { type: "text/csv;charset=utf-8" }));
    a.download = "rekap-indeks-diet-atlet.csv";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  function toast(msg) {
    const t = $("adi-toast");
    t.textContent = msg; t.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(() => { t.hidden = true; }, 2600);
  }

  function resetAll() {
    A = {}; P = { jk: null }; lastResult = null;
    store.del(DRAFT);
    go(0);
  }

  /* ================= INISIALISASI ================= */

  function init() {
    if (!$("adi-app")) return;
    const d = store.get(DRAFT, null);
    if (d && d.A && Date.now() - (d.t || 0) < 1000 * 60 * 60 * 24 * 14) {
      A = d.A || {}; P = Object.assign({ jk: null }, d.P || {}); step = clamp(d.step || 0, 0, STEPS.length);
      if (step === STEPS.length && !allDone()) step = maxReachable();
      if (Object.keys(A).length || P.jk) $("adi-resume").hidden = false;
    }
    const MD = window.MKData;
    if (MD && !P.kode) { if (!P.jk) P.jk = MD.isi.jk || null; if (!P.bb) P.bb = MD.isi.bb; if (!P.usia) P.usia = MD.isi.us; }
    $("adi-app").addEventListener("click", (e) => {
      const chip = e.target.closest(".adi-chips button");
      if (chip) { onChip(chip); return; }
      const g = e.target.closest("[data-goto]");
      if (g && !g.disabled) { go(+g.dataset.goto); return; }
      const id = e.target.closest("button") && e.target.closest("button").id;
      if (id === "adi-next" && stepDone(step)) go(step + 1);
      else if (id === "adi-back") go(step - 1);
      else if (id === "adi-save") addToRekap();
      else if (id === "adi-print") { document.querySelectorAll(".adi-detail").forEach((d) => { d.open = true; }); window.print(); }
      else if (id === "adi-edit") go(1);
      else if (id === "adi-new" || id === "adi-restart") resetAll();
    });
    $("adi-app").addEventListener("input", onInput);
    $("adi-csv").addEventListener("click", downloadCSV);
    $("adi-clear").addEventListener("click", () => { if (window.confirm("Hapus semua data rekap tim di perangkat ini?")) { store.set(KEY, []); renderRekap(); } });
    $("adi-rekap").addEventListener("click", (e) => {
      const b = e.target.closest(".adi-del"); if (!b) return;
      store.set(KEY, store.get(KEY, []).filter((r) => r.id !== b.dataset.id)); renderRekap();
    });
    renderStep();
    renderRekap();
  }

  if (typeof document !== "undefined") {
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest('a[href="#rujukan"]');
    const d = document.querySelector("#rujukan details");
    if (a && d) d.open = true;
  });
}
if (typeof module !== "undefined" && module.exports) {
    module.exports = { ITEMS, SUB, STEPS, LABELS, FREQ_GOOD, FREQ_BAD, scoreItem, targetPokok, labelOf };
  }
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  }
})();
