/*
 * Indeks Kualitas Diet Atlet Indonesia (adaptasi Athlete Diet Index, ADI)
 * murykuswari.com/adi.html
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
 * Semua perhitungan berjalan di peramban. Rekap tim hanya disimpan di perangkat pengguna.
 */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const fx = (x, d) => Number(x).toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d });
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Frekuensi kebiasaan. Kebiasaan baik: "biasanya/selalu" = skor penuh, "jarang/tidak pernah" = 0 (ADI).
  const FREQ = [
    ["0", "Tidak pernah"], ["1", "Jarang"], ["2", "Kadang-kadang"], ["3", "Biasanya"], ["4", "Selalu"]
  ];
  const FREQ_GOOD = [0, 0, 0.5, 1, 1];
  const FREQ_BAD = [1, 1, 0.5, 0, 0];

  const SUB = {
    core: { n: "Makanan Inti", en: "Core Nutrition", max: 80 },
    special: { n: "Nutrien Khusus Atlet", en: "Special Nutrients", max: 35 },
    habits: { n: "Kebiasaan Makan & Latihan", en: "Dietary Habits", max: 10 }
  };

  // Target porsi makanan pokok dipersonalisasi: g KH/kg BB menurut jam latihan per minggu
  // (ACSM 2016; Kemenkes 2021), sekitar 65% KH dari makanan pokok, 1 porsi = 100 g nasi ~ 40 g KH.
  function targetPokok(ctx) {
    const h = ctx.jam;
    const gkg = h == null ? 5 : h <= 5 ? 4 : h <= 11 ? 5 : h <= 15 ? 6 : h <= 20 ? 7 : 8;
    if (!ctx.bb) return { porsi: 5, gkg };
    return { porsi: clamp(Math.round((ctx.bb * gkg * 0.65) / 40), 3, 12), gkg };
  }

  /*
   * Item skor. type "num": nilai x dibandingkan kriteria lo (0 poin) dan hi (poin penuh),
   * diinterpolasi linear (skor pro-rata, ADI). Untuk "semakin sedikit semakin baik", lo > hi.
   * type "freq": skala frekuensi FREQ_GOOD / FREQ_BAD. src: "ADI" = kriteria terbit, "Adaptasi" = disusun.
   */
  const ITEMS = [
    // ---------- MAKANAN INTI (80) ----------
    { id: "buah", sub: "core", pts: 10, type: "num", lo: 0, hi: 3, src: "ADI", step: 0.5,
      q: "Rata-rata berapa porsi buah yang Anda makan per hari dalam 7 hari terakhir?",
      unit: "porsi/hari", hint: "1 porsi = 1 buah sedang (pisang, jeruk, apel) atau 1 potong besar pepaya/semangka/melon atau 1 gelas jus tanpa gula.",
      rec: "Tambah buah menjadi 3 porsi per hari, misalnya 1 saat sarapan, 1 sebagai camilan, 1 setelah latihan." },
    { id: "variasiBuah", sub: "core", pts: 5, type: "num", lo: 0, hi: 5, src: "ADI", step: 1,
      q: "Berapa jenis buah berbeda yang Anda makan dalam 7 hari terakhir?",
      unit: "jenis/minggu", hint: "Hitung jenisnya, bukan porsinya. Pisang dan jeruk = 2 jenis.",
      rec: "Variasikan minimal 5 jenis buah per minggu; pilih buah lokal musiman (pepaya, jambu biji, jeruk, pisang, mangga)." },
    { id: "sayur", sub: "core", pts: 10, type: "num", lo: 0, hi: 5, src: "Adaptasi", step: 0.5,
      q: "Rata-rata berapa porsi sayur per hari?",
      unit: "porsi/hari", hint: "1 porsi = 1 mangkok sayur matang tanpa kuah (±100 g) atau 1 piring kecil lalapan/salad. Kentang dan jagung dihitung makanan pokok.",
      rec: "Naikkan sayur ke 3–5 porsi per hari (Pedoman Gizi Seimbang): isi setengah piring dengan sayur dan buah di setiap makan utama." },
    { id: "variasiSayur", sub: "core", pts: 5, type: "num", lo: 0, hi: 5, src: "Adaptasi", step: 1,
      q: "Berapa jenis sayur berbeda dalam 7 hari terakhir?",
      unit: "jenis/minggu", hint: "Contoh: bayam, kangkung, wortel, buncis, brokoli = 5 jenis.",
      rec: "Gilir warna sayur: hijau tua (bayam, kangkung, daun singkong), oranye (wortel, labu), dan kacang-kacangan (buncis, kacang panjang)." },
    { id: "pokok", sub: "core", pts: 10, type: "num", lo: 0, hi: null, src: "Adaptasi", step: 0.5,
      q: "Rata-rata berapa porsi makanan pokok per hari?",
      unit: "porsi/hari", hint: "1 porsi = ¾ gelas nasi (100 g) atau 3 iris roti tawar atau 1 gelas mi/bihun matang atau 2 potong sedang kentang/ubi atau 4 sdm oat.",
      rec: "Asupan makanan pokok masih di bawah target untuk beban latihan Anda. Tambahkan nasi/roti/mi/umbi di makan utama dan camilan sebelum-sesudah latihan." },
    { id: "utuh", sub: "core", pts: 3, type: "freq", good: true, src: "Adaptasi",
      q: "Seberapa sering Anda memilih karbohidrat utuh (beras merah, oat, roti gandum utuh, ubi, jagung)?",
      rec: "Ganti sebagian nasi putih/roti putih dengan beras merah, oat, roti gandum, ubi, atau jagung di hari latihan ringan." },
    { id: "hewani", sub: "core", pts: 10, type: "num", lo: 0, hi: 4, src: "Adaptasi", step: 0.5,
      q: "Rata-rata berapa porsi lauk hewani per hari?",
      unit: "porsi/hari", hint: "1 porsi = 1 potong sedang ikan/ayam/daging (±50 g matang) atau 1 butir telur. Hitung dari seluruh makan dalam sehari.",
      rec: "Sertakan lauk hewani 3–4 porsi per hari (ikan, ayam, telur, daging tanpa lemak) agar kebutuhan protein 1,2–2,0 g/kg BB tercapai." },
    { id: "nabati", sub: "core", pts: 6, type: "num", lo: 0, hi: 3, src: "Adaptasi", step: 0.5,
      q: "Rata-rata berapa porsi lauk nabati per hari?",
      unit: "porsi/hari", hint: "1 porsi = 2 potong sedang tempe (50 g) atau 2 potong tahu (100 g) atau 2 sdm kacang-kacangan.",
      rec: "Tambahkan tempe, tahu, atau kacang-kacangan 2–3 porsi per hari sebagai sumber protein, serat, dan zat besi nabati." },
    { id: "olahan", sub: "core", pts: 1, type: "num", lo: 4, hi: 1, src: "ADI", step: 1,
      q: "Berapa hari dalam 7 hari terakhir Anda makan daging olahan (sosis, nugget, kornet, bakso olahan pabrik, ham)?",
      unit: "hari/minggu", hint: "Maksimal 7 hari.", max: 7,
      rec: "Batasi daging olahan maksimal 1 hari per minggu; ganti dengan ayam, ikan, atau telur segar." },
    { id: "camilan", sub: "core", pts: 3, type: "num", lo: 28, hi: 7, src: "ADI", step: 1,
      q: "Berapa porsi camilan manis/gurih dalam 7 hari terakhir (gorengan, keripik, kue, biskuit, cokelat, martabak)?",
      unit: "porsi/minggu", hint: "Jumlahkan dalam seminggu. Skor dihitung dari rata-rata per hari (total ÷ 7).",
      rec: "Kurangi camilan tinggi gula/lemak ke kurang dari 1 porsi per hari; ganti dengan buah, roti isi, susu, atau ubi rebus." },
    { id: "luar", sub: "core", pts: 3, type: "num", lo: 5, hi: 0, src: "ADI", step: 1,
      q: "Berapa hari dalam 7 hari terakhir Anda makan fast food, pesan antar, atau makan di luar rumah?",
      unit: "hari/minggu", hint: "Hitung hari, bukan kali makan. Makan di katering/asrama atlet tidak dihitung.", max: 7,
      rec: "Kurangi makan di luar; bila terpaksa, pilih menu nasi + lauk panggang/kukus + sayur, hindari gorengan dan minuman manis." },
    { id: "manis", sub: "core", pts: 5, type: "num", lo: 14, hi: 2, src: "Adaptasi", step: 1,
      q: "Berapa gelas minuman manis dalam 7 hari terakhir (teh manis, kopi susu gula aren, boba, soda, sirup, minuman kemasan)?",
      unit: "gelas/minggu", hint: "Minuman olahraga yang diminum saat latihan > 60 menit tidak dihitung.",
      rec: "Batasi minuman manis maksimal 2 gelas per minggu; jadikan air putih minuman utama (gula tambahan < 50 g/hari, Permenkes 30/2013)." },
    { id: "alkohol", sub: "core", pts: 5, type: "num", lo: 14, hi: 1, src: "Adaptasi", step: 1,
      q: "Berapa standar minuman beralkohol dalam 7 hari terakhir?",
      unit: "standar/minggu", hint: "1 standar = 10 g alkohol: 1 kaleng bir (330 ml) atau 1 gelas kecil anggur (100 ml) atau 1 sloki minuman keras (30 ml). Isi 0 bila tidak minum.",
      rec: "Hindari alkohol, terutama 24–48 jam setelah latihan berat atau pertandingan, karena menghambat pemulihan dan rehidrasi." },
    { id: "air", sub: "core", pts: 4, type: "freq", good: true, src: "Adaptasi",
      q: "Seberapa sering air putih menjadi minuman utama Anda sehari-hari?",
      rec: "Jadikan air putih minuman utama; bawa botol minum dan pantau warna urine (jernih–kuning muda)." },

    // ---------- NUTRIEN KHUSUS (35) ----------
    { id: "susuHari", sub: "special", pts: 5, type: "num", lo: 0, hi: 5, src: "ADI", step: 1, ind: "ca",
      q: "Berapa hari dalam 7 hari terakhir Anda mengonsumsi susu atau sumber kalsium setara?",
      unit: "hari/minggu", hint: "Termasuk susu, yogurt, keju, susu kedelai berkalsium, ikan teri, tahu.", max: 7,
      rec: "Konsumsi sumber kalsium setiap hari (minimal 5 hari per minggu): susu, yogurt, keju, susu kedelai berkalsium, teri, atau tahu." },
    { id: "susuPorsi", sub: "special", pts: 5, type: "num", lo: 0, hi: 4, src: "ADI", step: 0.5, ind: "ca",
      q: "Pada hari tersebut, rata-rata berapa porsi susu atau sumber kalsium setara per hari?",
      unit: "porsi/hari", hint: "1 porsi = 1 gelas susu (200–250 ml) atau 1 cup yogurt (200 g) atau 2 lembar keju atau 1 gelas susu kedelai berkalsium atau 2 sdm teri kering atau 2 potong besar tahu.",
      rec: "Tingkatkan sumber kalsium menjadi 3–4 porsi per hari untuk kesehatan tulang (AKG 2019: 1.000–1.200 mg/hari)." },
    { id: "merah", sub: "special", pts: 7, type: "num", lo: 0, hi: 3, src: "Adaptasi", step: 1, ind: "fe",
      q: "Berapa kali dalam 7 hari terakhir Anda makan daging merah tanpa lemak atau hati (sapi, kambing, hati ayam/sapi)?",
      unit: "kali/minggu", hint: "1 kali = 1 porsi sedang (±80–100 g daging matang atau 1 potong hati).",
      rec: "Makan daging merah tanpa lemak atau hati 3 kali per minggu sebagai sumber zat besi heme, terutama untuk atlet putri dan atlet daya tahan." },
    { id: "vitc", sub: "special", pts: 3, type: "freq", good: true, src: "Adaptasi", ind: "fe",
      q: "Seberapa sering Anda makan sayuran hijau tua/kacang-kacangan bersama buah atau sayur kaya vitamin C (jeruk, jambu biji, tomat, paprika)?",
      rec: "Padukan sumber zat besi nabati (bayam, kangkung, tempe, kacang) dengan buah tinggi vitamin C; hindari teh/kopi tepat setelah makan." },
    { id: "ikan", sub: "special", pts: 5, type: "num", lo: 0, hi: 2, src: "Adaptasi", step: 1,
      q: "Berapa kali dalam 7 hari terakhir Anda makan ikan berlemak (kembung, tongkol, sarden, lele, patin, salmon)?",
      unit: "kali/minggu",
      rec: "Makan ikan berlemak minimal 2 kali per minggu sebagai sumber omega-3 dan vitamin D." },
    { id: "kacang", sub: "special", pts: 5, type: "num", lo: 0, hi: 5, src: "Adaptasi", step: 1,
      q: "Berapa porsi kacang atau biji-bijian (kacang tanah, mete, almond, wijen, biji labu) dalam 7 hari terakhir?",
      unit: "porsi/minggu", hint: "1 porsi = 1 genggam kecil (±30 g) atau 2 sdm selai kacang.",
      rec: "Tambahkan segenggam kacang atau biji-bijian hampir setiap hari sebagai sumber lemak sehat, vitamin E, dan magnesium." },
    { id: "protMakan", sub: "special", pts: 5, type: "num", lo: 0, hi: 4, src: "Adaptasi", step: 1, max: 8,
      q: "Dalam sehari, berapa kali waktu makan (makan utama atau camilan) yang mengandung sumber protein?",
      unit: "kali/hari", hint: "Sumber protein: lauk hewani, tempe/tahu, susu/yogurt, telur.",
      rec: "Bagi protein merata dalam 4 kali makan per hari (±0,3 g/kg BB per kali, 20–40 g) untuk mendukung pemulihan otot (ISSN 2017)." },

    // ---------- KEBIASAAN (10) ----------
    { id: "lewat", sub: "habits", pts: 2, type: "freq", good: false, src: "ADI",
      q: "Seberapa sering Anda melewatkan lebih dari satu kali makan utama dalam sehari?",
      rec: "Jangan melewatkan makan utama; buat jadwal makan tetap 3 kali makan utama + 2–3 camilan menyesuaikan jam latihan." },
    { id: "sebelum", sub: "habits", pts: 2, type: "freq", good: true, src: "ADI",
      q: "Seberapa sering Anda makan atau mengudap sebelum latihan?",
      rec: "Makan 1–4 jam sebelum latihan (KH 1–4 g/kg BB), atau camilan ringan (pisang, roti) 30–60 menit sebelum bila waktunya mepet." },
    { id: "sesudah", sub: "habits", pts: 2, type: "freq", good: true, src: "Adaptasi",
      q: "Seberapa sering Anda makan/minum yang mengandung karbohidrat dan protein dalam 1 jam setelah latihan?",
      rec: "Dalam 1 jam setelah latihan, konsumsi KH (1–1,2 g/kg BB) dan protein (20–40 g), misalnya susu cokelat + roti atau nasi + lauk." },
    { id: "saat", sub: "habits", pts: 2, type: "freq", good: true, src: "Adaptasi",
      q: "Seberapa sering Anda minum selama latihan?",
      rec: "Minum teratur selama latihan sesuai laju keringat agar penurunan berat badan < 2% (lihat kalkulator Laju Keringat)." },
    { id: "sarapan", sub: "habits", pts: 2, type: "freq", good: true, src: "Adaptasi",
      q: "Seberapa sering Anda sarapan?",
      rec: "Biasakan sarapan setiap hari, terutama sebelum latihan pagi; sarapan lengkap berisi makanan pokok, lauk, dan buah/sayur." }
  ];

  const LABELS = [
    { min: 90, key: "gold", n: "Gold", d: "Melebihi rekomendasi", cls: "adi-gold" },
    { min: 66, key: "silver", n: "Silver", d: "Memenuhi rekomendasi", cls: "adi-silver" },
    { min: 0, key: "bronze", n: "Bronze", d: "Di bawah rekomendasi", cls: "adi-bronze" }
  ];

  /* ================= FORMULIR ================= */

  function fieldHTML(it, i) {
    const tag = `<span class="adi-src ${it.src === "ADI" ? "is-adi" : ""}" title="${it.src === "ADI" ? "Kriteria dari ADI asli (Capling dkk. 2021)" : "Disusun untuk atlet Indonesia"}">${it.src}</span>`;
    const label = `<label for="adi-${it.id}"><span class="adi-no">${i + 1}</span>${esc(it.q)} ${tag}</label>`;
    if (it.type === "freq") {
      const opts = FREQ.map(([v, n]) => `<option value="${v}">${n}</option>`).join("");
      return `<div class="field adi-q">${label}<select id="adi-${it.id}" data-item="${it.id}"><option value="">Pilih…</option>${opts}</select></div>`;
    }
    const mx = it.max != null ? ` max="${it.max}"` : "";
    return `<div class="field adi-q">${label}<div class="adi-num"><input id="adi-${it.id}" data-item="${it.id}" type="number" inputmode="decimal" min="0"${mx} step="${it.step || 1}" placeholder="0"><span>${esc(it.unit)}</span></div>${it.hint ? `<small>${esc(it.hint)}</small>` : ""}</div>`;
  }

  function buildForm() {
    let n = 0;
    Object.keys(SUB).forEach((sk) => {
      const box = $("adi-" + sk);
      if (!box) return;
      box.innerHTML = ITEMS.filter((it) => it.sub === sk).map((it) => fieldHTML(it, n++)).join("");
    });
  }

  /* ================= PERHITUNGAN ================= */

  function readCtx() {
    const v = (id) => { const el = $(id); if (!el) return null; const x = parseFloat(String(el.value).replace(",", ".")); return isFinite(x) && x >= 0 ? x : null; };
    return {
      kode: ($("adi-kode").value || "").trim(),
      jk: document.querySelector("#adi-jk [aria-pressed=true]")?.dataset.v || "L",
      usia: v("adi-usia"), bb: v("adi-bb"), tb: v("adi-tb"), jam: v("adi-jam"),
      cabor: ($("adi-cabor").value || "").trim(),
      tipe: $("adi-tipe").value, fase: $("adi-fase").value,
      diet: $("adi-diet").value, anemia: $("adi-anemia").value, suplemen: $("adi-suplemen").value
    };
  }

  function readValue(it) {
    const el = $("adi-" + it.id);
    if (!el || el.value === "") return null;
    const x = parseFloat(String(el.value).replace(",", "."));
    if (!isFinite(x) || x < 0) return null;
    return it.max != null ? Math.min(x, it.max) : x;
  }

  // Skor pro-rata linear antara kriteria minimum (lo, 0 poin) dan maksimum (hi, poin penuh).
  function scoreItem(it, x, ctx) {
    if (x == null) return null;
    if (it.type === "freq") return it.pts * (it.good ? FREQ_GOOD : FREQ_BAD)[x];
    let lo = it.lo, hi = it.hi;
    if (it.id === "pokok") hi = targetPokok(ctx).porsi;
    if (it.id === "camilan") { x = x / 7; lo = lo / 7; hi = hi / 7; }
    const f = (x - lo) / (hi - lo);
    return it.pts * clamp(f, 0, 1);
  }

  function compute() {
    const ctx = readCtx();
    const rows = ITEMS.map((it) => {
      const x = readValue(it);
      const s = scoreItem(it, x, ctx);
      return { it, x, s };
    });
    const sub = {};
    Object.keys(SUB).forEach((k) => {
      const r = rows.filter((row) => row.it.sub === k);
      sub[k] = { score: r.reduce((a, b) => a + (b.s || 0), 0), filled: r.filter((b) => b.s != null).length, n: r.length };
    });
    const filled = rows.filter((r) => r.s != null).length;
    const total = sub.core.score + sub.special.score + sub.habits.score;
    const ind = (k) => rows.filter((r) => r.it.ind === k).reduce((a, b) => a + (b.s || 0), 0);
    return { ctx, rows, sub, filled, n: rows.length, total, ca: ind("ca"), fe: ind("fe"), complete: filled === rows.length };
  }

  const labelOf = (t) => LABELS.find((l) => t >= l.min);

  /* ================= TAMPILAN HASIL ================= */

  function render() {
    const R = compute();
    const out = $("adi-result");
    const pct = Math.round((R.filled / R.n) * 100);
    $("adi-progress").style.width = pct + "%";
    $("adi-progress-text").textContent = `${R.filled} dari ${R.n} pertanyaan terisi`;

    if (R.filled === 0) {
      out.innerHTML = `<div class="label">Isi kuesioner di sebelah kiri</div><p class="note">Skor dan rekomendasi muncul otomatis. Jawab berdasarkan kebiasaan makan 7 hari terakhir.</p>${scaleHTML(null)}`;
      lastResult = null;
      $("adi-save").disabled = true;
      return;
    }

    const total = Math.round(R.total * 10) / 10;
    const L = labelOf(total);
    const tp = targetPokok(R.ctx);

    let html = "";
    html += `<div class="adi-score-head"><div><div class="adi-k">Skor total</div><div class="big">${fx(total, 1)}<span class="adi-of">/125</span></div></div>`;
    html += R.complete ? `<span class="adi-badge ${L.cls}">${L.n}<small>${L.d}</small></span>` : `<span class="adi-badge adi-pending">Belum lengkap<small>${R.n - R.filled} pertanyaan lagi</small></span>`;
    html += `</div>`;
    html += scaleHTML(R.complete ? total : null);

    // Sub-skor
    html += `<div class="adi-subs">`;
    Object.keys(SUB).forEach((k) => {
      const s = R.sub[k], p = (s.score / SUB[k].max) * 100;
      html += `<div class="adi-sub"><div class="adi-sub-h"><span>${SUB[k].n}<em>${SUB[k].en}</em></span><b>${fx(s.score, 1)} / ${SUB[k].max}</b></div><div class="adi-bar"><i style="width:${p.toFixed(1)}%"></i></div></div>`;
    });
    html += `</div>`;

    // Indikator khusus
    const flags = [];
    const caOk = R.ca >= 8, feOk = R.fe >= 8;
    const caFilled = R.rows.filter((r) => r.it.ind === "ca" && r.s != null).length === 2;
    const feFilled = R.rows.filter((r) => r.it.ind === "fe" && r.s != null).length === 2;
    html += `<div class="adi-ind">`;
    html += indHTML("Indikator kalsium", R.ca, caFilled, caOk);
    html += indHTML("Indikator zat besi", R.fe, feFilled, feOk);
    html += `</div>`;
    if (caFilled && !caOk) flags.push(["warn", "Indikator kalsium di bawah 8/10: asupan susu dan sumber kalsium kemungkinan belum memenuhi anjuran. Pada studi ADI, atlet dengan skor ≥ 8 memiliki asupan kalsium lebih tinggi (±1.185 vs 835 mg/hari)."]);
    if (feFilled && !feOk) flags.push(["warn", "Indikator zat besi di bawah 8/10: asupan zat besi heme kemungkinan rendah." + (R.ctx.anemia === "ya" ? " Dengan riwayat anemia/kekurangan zat besi, disarankan cek feritin dan Hb ke tenaga kesehatan." : "")]);
    if (R.ctx.diet === "vegetarian") flags.push(["", "Diet vegetarian/vegan: indikator zat besi berbasis daging merah tidak mencerminkan seluruh asupan besi Anda. Konsultasikan sumber besi, B12, dan kalsium dengan ahli gizi olahraga."]);
    if (R.ctx.jk === "P" && feFilled && !feOk) flags.push(["", "Atlet putri memiliki kebutuhan zat besi lebih tinggi (AKG 2019: 15–18 mg/hari)."]);
    flags.forEach(([c, t]) => { html += `<div class="callout ${c}">${esc(t)}</div>`; });

    // Rincian komponen
    html += `<h3>Rincian per komponen</h3><div class="tbl-wrap"><table class="tbl adi-tbl"><thead><tr><th>Komponen</th><th class="n">Jawaban</th><th class="n">Poin</th></tr></thead><tbody>`;
    let cur = "";
    R.rows.forEach((r) => {
      if (r.it.sub !== cur) { cur = r.it.sub; html += `<tr class="adi-grp"><td colspan="3">${SUB[cur].n}</td></tr>`; }
      const ans = r.x == null ? "–" : r.it.type === "freq" ? FREQ[r.x][1] : `${fx(r.x, r.x % 1 ? 1 : 0)}${r.it.id === "pokok" ? ` <small>(target ${tp.porsi})</small>` : ""}`;
      const pts = r.s == null ? "–" : `${fx(r.s, 1)}/${r.it.pts}`;
      const ratio = r.s == null ? null : r.s / r.it.pts;
      const dot = ratio == null ? "" : ratio >= 0.8 ? "ok" : ratio >= 0.4 ? "mid" : "low";
      html += `<tr><td><span class="adi-dot ${dot}"></span>${esc(shortName(r.it))}</td><td class="n">${ans}</td><td class="n">${pts}</td></tr>`;
    });
    html += `</tbody><tfoot><tr><td>Total</td><td></td><td class="n">${fx(total, 1)}/125</td></tr></tfoot></table></div>`;

    // Rekomendasi prioritas: poin hilang terbesar
    const recs = R.rows.filter((r) => r.s != null && r.s < r.it.pts * 0.8)
      .map((r) => ({ r, lost: r.it.pts - r.s }))
      .sort((a, b) => b.lost - a.lost);
    html += `<h3>Rekomendasi prioritas</h3>`;
    if (!recs.length) html += `<p class="note">Semua komponen yang sudah diisi mendapat ≥ 80% poin. Pertahankan pola makan ini dan sesuaikan porsi dengan fase latihan.</p>`;
    else html += `<ol class="adi-recs">${recs.slice(0, 6).map(({ r, lost }) => `<li><strong>${esc(shortName(r.it))}</strong> <span class="adi-lost">+${fx(lost, 1)} poin</span><br>${esc(r.it.id === "pokok" ? `${r.it.rec} Target Anda ±${tp.porsi} porsi/hari (≈ ${tp.gkg} g KH/kg BB/hari untuk ${R.ctx.jam != null ? fx(R.ctx.jam, 0) + " jam" : "beban"} latihan per minggu).` : r.it.rec)}</li>`).join("")}</ol>`;

    // Konteks pembanding
    html += `<p class="note adi-norm">Sebagai gambaran (bukan standar Indonesia): rata-rata skor ADI asli pada 165 atlet elit Australia adalah 91,4 ± 12,2 (Makanan Inti 57,6; Nutrien Khusus 25,1; Kebiasaan 8,6).</p>`;
    if (!R.ctx.bb) html += `<p class="note">Isi berat badan dan jam latihan per minggu di bagian Profil agar target porsi makanan pokok dipersonalisasi (saat ini memakai 5 porsi/hari).</p>`;

    out.innerHTML = html;
    lastResult = { R, total, L };
    $("adi-save").disabled = !R.complete;
  }

  function shortName(it) {
    const map = {
      buah: "Buah", variasiBuah: "Variasi buah", sayur: "Sayur", variasiSayur: "Variasi sayur", pokok: "Makanan pokok",
      utuh: "Karbohidrat utuh", hewani: "Lauk hewani", nabati: "Lauk nabati", olahan: "Daging olahan (hari)",
      camilan: "Camilan manis/gurih (porsi/mgg)", luar: "Makan di luar (hari)", manis: "Minuman manis (gelas/mgg)",
      alkohol: "Alkohol (standar/mgg)", air: "Air putih minuman utama", susuHari: "Kalsium: hari konsumsi",
      susuPorsi: "Kalsium: porsi per hari", merah: "Besi: daging merah/hati", vitc: "Besi nabati + vitamin C",
      ikan: "Ikan berlemak (omega-3)", kacang: "Kacang & biji-bijian", protMakan: "Protein tiap waktu makan",
      lewat: "Melewatkan makan utama", sebelum: "Makan sebelum latihan", sesudah: "Makan setelah latihan",
      saat: "Minum saat latihan", sarapan: "Sarapan"
    };
    return map[it.id] || it.id;
  }

  function indHTML(name, v, filled, ok) {
    const cls = !filled ? "" : ok ? "ok" : "low";
    return `<div class="adi-indc ${cls}"><span>${name}</span><b>${filled ? fx(v, 1) : "–"}<small>/10</small></b><em>${!filled ? "belum diisi" : ok ? "memenuhi (≥ 8)" : "rendah (< 8)"}</em></div>`;
  }

  function scaleHTML(total) {
    const left = total == null ? null : (total / 125) * 100;
    return `<div class="adi-scale" aria-hidden="true"><span style="width:${(65.5 / 125) * 100}%" class="s-b"></span><span style="width:${(24 / 125) * 100}%" class="s-s"></span><span style="width:${(35.5 / 125) * 100}%" class="s-g"></span>${left == null ? "" : `<i style="left:${left.toFixed(1)}%"></i>`}</div><div class="adi-scale-l"><span>0</span><span>Bronze ≤ 65</span><span>Silver 66–89</span><span>Gold ≥ 90</span><span>125</span></div>`;
  }

  /* ================= REKAP TIM (tersimpan di perangkat) ================= */

  const KEY = "mk-adi-rekap-v1";
  let lastResult = null;
  function loadRekap() { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return []; } }
  function saveRekap(list) { try { localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch (e) { return false; } }

  function renderRekap() {
    const list = loadRekap();
    const box = $("adi-rekap");
    if (!list.length) {
      box.innerHTML = `<p class="note">Belum ada data. Setelah kuesioner lengkap, tekan <strong>Simpan ke rekap tim</strong>. Data hanya tersimpan di peramban perangkat ini.</p>`;
      $("adi-csv").disabled = true; $("adi-clear").disabled = true;
      return;
    }
    const avg = list.reduce((a, b) => a + b.total, 0) / list.length;
    const cnt = { Gold: 0, Silver: 0, Bronze: 0 };
    list.forEach((r) => { cnt[r.label] = (cnt[r.label] || 0) + 1; });
    let html = `<div class="adi-team-stats"><div><b>${list.length}</b><span>atlet</span></div><div><b>${fx(avg, 1)}</b><span>rata-rata skor</span></div><div><b>${cnt.Gold}</b><span>Gold</span></div><div><b>${cnt.Silver}</b><span>Silver</span></div><div><b>${cnt.Bronze}</b><span>Bronze</span></div></div>`;
    html += `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Tanggal</th><th>Kode/nama</th><th>Cabor</th><th class="n">Inti /80</th><th class="n">Khusus /35</th><th class="n">Kebiasaan /10</th><th class="n">Total</th><th>Status</th><th class="n">Ca</th><th class="n">Fe</th><th></th></tr></thead><tbody>`;
    list.slice().reverse().forEach((r) => {
      html += `<tr><td class="t-time">${esc(r.tgl)}</td><td>${esc(r.kode || "–")}</td><td>${esc(r.cabor || "–")}</td><td class="n">${fx(r.core, 1)}</td><td class="n">${fx(r.special, 1)}</td><td class="n">${fx(r.habits, 1)}</td><td class="n"><strong>${fx(r.total, 1)}</strong></td><td><span class="adi-pill ${"adi-" + r.label.toLowerCase()}">${r.label}</span></td><td class="n">${fx(r.ca, 1)}</td><td class="n">${fx(r.fe, 1)}</td><td><button type="button" class="adi-del" data-id="${r.id}" aria-label="Hapus baris">×</button></td></tr>`;
    });
    html += `</tbody></table></div>`;
    box.innerHTML = html;
    $("adi-csv").disabled = false; $("adi-clear").disabled = false;
  }

  function addToRekap() {
    if (!lastResult || !lastResult.R.complete) return;
    const { R, total, L } = lastResult;
    const list = loadRekap();
    const d = new Date();
    const row = {
      id: d.getTime() + "-" + Math.random().toString(36).slice(2, 6),
      tgl: d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }),
      kode: R.ctx.kode, cabor: R.ctx.cabor, jk: R.ctx.jk, usia: R.ctx.usia, bb: R.ctx.bb, jam: R.ctx.jam, fase: R.ctx.fase,
      core: round1(R.sub.core.score), special: round1(R.sub.special.score), habits: round1(R.sub.habits.score),
      total: round1(total), label: L.n, ca: round1(R.ca), fe: round1(R.fe),
      jawaban: Object.fromEntries(R.rows.map((r) => [r.it.id, r.x]))
    };
    list.push(row);
    if (saveRekap(list)) toast("Tersimpan ke rekap tim di perangkat ini.");
    else toast("Peramban tidak mengizinkan penyimpanan. Gunakan Cetak / PDF.");
    renderRekap();
  }
  const round1 = (x) => Math.round(x * 10) / 10;

  function downloadCSV() {
    const list = loadRekap();
    if (!list.length) return;
    const ids = ITEMS.map((it) => it.id);
    const head = ["tanggal", "kode", "cabor", "jk", "usia", "bb_kg", "jam_latihan_mgg", "fase", "skor_inti", "skor_khusus", "skor_kebiasaan", "skor_total", "status", "indikator_ca", "indikator_fe", ...ids];
    const q = (v) => { const s = v == null ? "" : String(v); return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    const lines = [head.join(",")].concat(list.map((r) => [r.tgl, r.kode, r.cabor, r.jk, r.usia, r.bb, r.jam, r.fase, r.core, r.special, r.habits, r.total, r.label, r.ca, r.fe, ...ids.map((k) => r.jawaban ? r.jawaban[k] : "")].map(q).join(",")));
    const blob = new Blob(["﻿" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "rekap-indeks-diet-atlet.csv";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  function toast(msg) {
    const t = $("adi-toast");
    if (!t) return;
    t.textContent = msg; t.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(() => { t.hidden = true; }, 2600);
  }

  /* ================= INISIALISASI ================= */

  function init() {
    if (!$("adi-form")) return;
    buildForm();
    $("adi-form").addEventListener("input", render);
    $("adi-form").addEventListener("change", render);
    document.querySelectorAll("#adi-jk button").forEach((b) => b.addEventListener("click", () => {
      document.querySelectorAll("#adi-jk button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      render();
    }));
    $("adi-save").addEventListener("click", addToRekap);
    $("adi-print").addEventListener("click", () => window.print());
    $("adi-reset").addEventListener("click", () => {
      $("adi-form").reset();
      document.querySelectorAll("#adi-jk button").forEach((x, i) => x.setAttribute("aria-pressed", String(i === 0)));
      render();
      $("adi-form").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    $("adi-csv").addEventListener("click", downloadCSV);
    $("adi-clear").addEventListener("click", () => {
      if (window.confirm("Hapus semua data rekap tim di perangkat ini?")) { saveRekap([]); renderRekap(); }
    });
    $("adi-rekap").addEventListener("click", (e) => {
      const b = e.target.closest(".adi-del");
      if (!b) return;
      saveRekap(loadRekap().filter((r) => r.id !== b.dataset.id));
      renderRekap();
    });
    render();
    renderRekap();
  }

  // Ekspor untuk pengujian (Node) tanpa memengaruhi halaman.
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { ITEMS, SUB, LABELS, FREQ_GOOD, FREQ_BAD, scoreItem, targetPokok, labelOf };
  }
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  }
})();
