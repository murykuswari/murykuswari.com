/*
 * Halaman Pengukuran Lengkap (pengukuran.html).
 * Akses: masuk (OTP email, sesi sama dengan /konsultasi/), punya profil, dan permintaan
 * "Akses pengukuran lengkap" disetujui admin (gratis atau lunas Rp50.000).
 * Rumus ada di ukur-engine.js. Hasil disimpan lewat aksi "kons-ukur-simpan" (apps-script/Konsultasi.gs).
 */
document.addEventListener("DOMContentLoaded", () => {
  const UK = window.UK, MK = window.MK, S = window.SITE || {};
  const $ = (id) => document.getElementById(id);
  const esc = (s) => MK.esc(String(s == null ? "" : s));
  const fx = (x, d = 0) => Number(x).toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d });
  const f0 = (x) => fx(Math.round(x)), f1 = (x) => fx(x, 1), f2 = (x) => fx(x, 2);
  const rp = (n) => "Rp" + Number(n).toLocaleString("id-ID");
  const ENDPOINT = S.programEndpoint || S.otpEndpoint || "";
  const SESI_KEY = "mk-program-sesi", INGAT_KEY = "mk-ingat", LOKAL_KEY = "mk-ukur-lokal";
  const TOPIK_AKSES = "Akses pengukuran lengkap", TOPIK_RINGKASAN = "Executive summary & rekomendasi", TOPIK_TELP = "Konsultasi detail via chat/telepon";
  const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const st = { token: "", email: "", profil: null, klien: [], tanya: [], ukur: [], akses: "belum", admin: false, untuk: "", hasil: {}, input: {}, aktif: "somato", sentuh: new Set() };

  /* ---------- API & sesi (sama dengan /konsultasi/) ---------- */
  async function api(payload) {
    const r = await fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload), redirect: "follow" });
    if (!r.ok) throw new Error("http");
    const j = await r.json();
    if (j && j.pesan === "Permintaan tidak dikenali.") { const e = new Error("belum-aktif"); e.belumAktif = true; throw e; }
    return j;
  }
  const bacaJSON = (store, k) => { try { return JSON.parse(store.getItem(k) || "null"); } catch (e) { return null; } };
  function terima(j, token, email, jam) {
    st.token = token || j.token; st.email = j.email || email || st.email;
    try { sessionStorage.setItem(SESI_KEY, JSON.stringify({ token: st.token, email: st.email, sampai: Date.now() + (jam || j.jam || 6) * 3600e3 })); } catch (e) { /* abaikan */ }
    st.profil = j.profil || null; st.klien = j.klienPraktisi || []; st.tanya = j.permintaan || []; st.admin = !!j.admin;
    st.ukur = j.pengukuran || bacaLokal();
    st.riwayat = j.riwayat || [];
    st.akses = j.akses || aksesDariPermintaan();
    window.MKData?.tarik({ ...j, email: st.email });
    render();
  }
  async function mulai() {
    if (!ENDPOINT) return renderGerbang("tanpa-layanan");
    const s = bacaJSON(sessionStorage, SESI_KEY);
    try {
      if (s && s.sampai > Date.now()) {
        const j = await api({ aksi: "kons-riwayat", token: s.token });
        if (j.ok) return terima(j, s.token, s.email, (s.sampai - Date.now()) / 3600e3);
      }
      const t = bacaJSON(localStorage, INGAT_KEY);
      if (t && t.sampai > Date.now()) {
        const j = await api({ aksi: "kons-lanjut", ingat: t.token });
        if (j.ok) return terima(j);
      }
    } catch (e) { return renderGerbang("galat"); }
    renderGerbang("masuk");
  }
  // Cadangan bila layanan belum diperbarui: kenali permintaan akses dari topik atau awalan teks.
  const tagAkses = `[${TOPIK_AKSES}]`;
  const isAkses = (t) => t.topik === TOPIK_AKSES || String(t.pertanyaan || "").indexOf(tagAkses) === 0;
  function aksesDariPermintaan() {
    if (st.admin) return "aktif";
    const q = st.tanya.filter(isAkses), ada = (a) => q.some((t) => a.includes(t.status));
    return ada(["gratis", "lunas", "dijawab"]) ? "aktif" : ada(["menunggu-bayar"]) ? "menunggu-bayar" : ada(["menunggu-keputusan"]) ? "menunggu" : ada(["ditolak"]) ? "ditolak" : "belum";
  }
  const bacaLokal = () => { const d = bacaJSON(localStorage, LOKAL_KEY) || {}; return d[st.email] || []; };
  function tulisLokal(list) { try { const d = bacaJSON(localStorage, LOKAL_KEY) || {}; d[st.email] = list.slice(-50); localStorage.setItem(LOKAL_KEY, JSON.stringify(d)); } catch (e) { /* abaikan */ } }

  /* ---------- Gerbang akses ---------- */
  const kembali = "konsultasi/?kembali=pengukuran";
  function langkah(aktif) {
    const L = MK.GRATIS ? ["Masuk", "Profil klien", "Ukur gratis"] : ["Masuk", "Profil klien", "Ajukan akses", "Persetujuan admin", "Ukur"];
    return `<ol class="uk-step">${L.map((t, i) => `<li class="${i < aktif ? "done" : i === aktif ? "on" : ""}"><span>${i < aktif ? "✓" : i + 1}</span>${t}</li>`).join("")}</ol>`;
  }
  function renderGerbang(keadaan) {
    const g = $("uk-gerbang");
    $("uk-app").hidden = true;
    $("uk-gerbang-wrap").hidden = false;
    const q = st.tanya.filter(isAkses).slice(-1)[0];
    const V = {
      "tanpa-layanan": [0, "Layanan akun sedang disiapkan", `<p>Silakan hubungi Dr. Mury melalui <a href="${MK.waLink ? MK.waLink("Halo Dr. Mury, saya ingin akses Pengukuran Lengkap.") : "#"}" target="_blank" rel="noopener">WhatsApp</a>.</p>`],
      galat: [0, "Layanan tidak bisa dihubungi", `<p>Periksa koneksi internet lalu <a href="pengukuran.html">muat ulang halaman</a>.</p>`],
      masuk: [0, MK.GRATIS ? "Masuk atau daftar, gratis" : "Masuk atau daftar sebagai klien", `<p>${MK.GRATIS ? `Gratis sampai ${MK.GRATIS}. ` : ""}Pengukuran Lengkap tersimpan di profil klien Anda. Masuk dengan email (tanpa kata sandi), lengkapi profil, lalu kembali ke halaman ini.</p><a class="btn btn-primary" href="${kembali}">Masuk / daftar klien</a>`],
      profil: [1, "Lengkapi profil klien", `<p>Akun <b>${esc(st.email)}</b> belum memiliki profil. Isi profil singkat (nama, tanggal lahir, cabang olahraga), lalu kembali ke sini.</p><a class="btn btn-primary" href="${kembali}">Lengkapi profil</a>`],
      belum: [2, "Ajukan akses Pengukuran Lengkap", `<p>Admin akan meninjau permintaan Anda dan memutuskan apakah akses diberikan <b>gratis</b> atau dengan biaya <b>${rp(50000)}</b> (cek profil &amp; pengukuran lengkap, tanpa konsultasi). Anda menerima email begitu diputuskan.</p>
        <form id="uk-ajukan" class="uk-ajukan" novalidate>
          <label for="uk-alasan">Untuk apa pengukuran ini? <small>(opsional)</small></label>
          <textarea id="uk-alasan" rows="3" maxlength="800" placeholder="mis. Persiapan Kejurnas 3 bulan lagi; saya pelatih dengan 12 atlet taekwondo."></textarea>
          <button class="btn btn-primary" type="submit" id="uk-b-ajukan">Ajukan akses</button>
        </form>`],
      ditolak: [2, "Permintaan sebelumnya belum dapat dilayani", `${q && q.catatan ? `<p class="callout warn"><b>Catatan admin:</b> ${esc(q.catatan)}</p>` : ""}<p>Anda dapat mengajukan ulang dengan keterangan tambahan, atau menghubungi admin.</p>
        <form id="uk-ajukan" class="uk-ajukan" novalidate><label for="uk-alasan">Keterangan tambahan</label><textarea id="uk-alasan" rows="3" maxlength="800"></textarea><button class="btn btn-primary" type="submit" id="uk-b-ajukan">Ajukan ulang</button></form>`],
      menunggu: [3, "Permintaan sedang ditinjau admin", `<p>Permintaan akses Anda${q ? ` (${esc(String(q.dibuat).slice(0, 10))})` : ""} sudah diterima. Admin akan memutuskan gratis atau berbayar ${rp(50000)}; Anda menerima email begitu diputuskan. Halaman ini otomatis terbuka setelah disetujui.</p><button type="button" class="btn btn-ghost btn-sm" id="uk-cek">Cek status lagi</button>`],
      "menunggu-bayar": [3, `Selesaikan pembayaran ${q && q.harga ? rp(q.harga) : rp(50000)}`, `<p>Admin menyetujui akses berbayar${q && q.paket ? ` (<b>${esc(q.paket)}</b>)` : ""}. Instruksi pembayaran juga dikirim ke email Anda. Setelah admin mengonfirmasi pembayaran, halaman ini terbuka otomatis.</p>${q && q.catatan ? `<p class="callout"><b>Catatan admin:</b> ${esc(q.catatan)}</p>` : ""}<a class="btn btn-primary" href="konsultasi/#u-lanjut">Bayar &amp; kirim bukti</a> <button type="button" class="btn btn-ghost btn-sm" id="uk-cek">Cek status lagi</button>`]
    };
    const v = V[keadaan] || V.masuk;
    g.innerHTML = `${langkah(v[0])}<h2 class="uk-g-h">${v[1]}</h2>${v[2]}
      ${st.email ? `<p class="note uk-g-akun">Masuk sebagai <b>${esc(st.email)}</b> · <button type="button" class="adi-link" data-keluar>Keluar</button></p>` : ""}
      <div class="uk-preview"><span class="uk-tier-h">Yang terbuka setelah akses disetujui</span><ul>${MODUL.map((m) => `<li><b>${esc(m.judul)}</b><small>${esc(m.sub)}</small></li>`).join("")}${TAUTAN.map(([, j, s]) => `<li><b>${esc(j)}</b><small>${esc(s)}</small></li>`).join("")}</ul></div>`;
    const f = $("uk-ajukan"); if (f) f.addEventListener("submit", ajukanAkses);
    const c = $("uk-cek"); if (c) c.addEventListener("click", () => { c.disabled = true; c.textContent = "Memeriksa…"; mulai(); });
    g.querySelectorAll("[data-keluar]").forEach((b) => b.addEventListener("click", keluar));
  }
  async function ajukanAkses(e) {
    e.preventDefault();
    const b = $("uk-b-ajukan"); b.disabled = true; b.textContent = "Mengirim…";
    const alasan = $("uk-alasan").value.trim();
    const p = st.profil || {};
    const isi = `${tagAkses} Mohon akses Pengukuran Lengkap untuk ${p.nama || st.email}${p.peran && p.peran !== "atlet" ? ` (${p.peran}, ${st.klien.length} klien)` : ""}${p.cabor ? `, cabang ${p.cabor}` : ""}.${alasan ? " Keperluan: " + alasan : ""}`;
    try {
      const j = await api({ aksi: "kons-tanya", token: st.token, topik: TOPIK_AKSES, pertanyaan: isi });
      if (!j.ok) { MK.toast(j.pesan || "Gagal mengirim"); b.disabled = false; b.textContent = "Ajukan akses"; return; }
      st.tanya = j.permintaan || st.tanya; st.akses = j.akses || aksesDariPermintaan();
      MK.toast("Permintaan terkirim. Admin akan meninjau.");
      render();
    } catch (er) { MK.toast("Layanan tidak bisa dihubungi. Coba lagi."); b.disabled = false; b.textContent = "Ajukan akses"; }
  }
  async function keluar() {
    const t = bacaJSON(localStorage, INGAT_KEY);
    try { await api({ aksi: "kons-keluar", token: st.token, ingat: t ? t.token : "" }); } catch (e) { /* tetap keluar */ }
    try { sessionStorage.removeItem(SESI_KEY); localStorage.removeItem(INGAT_KEY); } catch (e) { /* abaikan */ }
    location.href = "pengukuran.html";
  }

  function render() {
    if (!st.profil) return renderGerbang("profil");
    if (st.akses !== "aktif") return renderGerbang(st.akses);
    $("uk-gerbang-wrap").hidden = true;
    $("uk-app").hidden = false;
    renderApp();
  }

  /* ---------- Definisi modul ---------- */
  const F = (id, label, o = {}) => ({ id, label, ...o });
  const MODUL = [
    { k: "somato", judul: "Somatotipe & Lipatan Kulit", sub: "Heath–Carter, somatochart, Σ lipatan",
      intro: "Bentuk tubuh (endomorfi, mesomorfi, ektomorfi) dari 10 ukuran antropometri protokol ISAK. Lipatan kulit dalam mm, lingkar dan lebar tulang dalam cm.",
      grup: [["Ukuran dasar", [F("tb", "Tinggi badan (cm)", { ph: "170", share: "tb" }), F("bb", "Berat badan (kg)", { ph: "65", share: "bb" })]],
        ["Lipatan kulit (mm)", [F("triseps", "Triseps", { ph: "8" }), F("subskapula", "Subskapula", { ph: "9" }), F("supraspinale", "Supraspinale", { ph: "6" }), F("betis", "Betis medial", { ph: "6" })]],
        ["Lebar tulang & lingkar (cm)", [F("humerus", "Lebar humerus", { ph: "6,8", hint: "Biepikondilus siku." }), F("femur", "Lebar femur", { ph: "9,5", hint: "Biepikondilus lutut." }), F("lenganFleksi", "Lingkar lengan fleksi", { ph: "31" }), F("lingkarBetis", "Lingkar betis", { ph: "36" })]],
        ["Tambahan untuk Σ6 lipatan (opsional, mm)", [F("abdominal", "Abdominal", { ph: "10" }), F("paha", "Paha depan", { ph: "9" })]]] },
    { k: "kekuatan", judul: "Kekuatan Maksimal", sub: "Estimasi 1RM, kekuatan relatif, zona beban",
      intro: "Isi beban dan jumlah repetisi sampai gagal (ideal 2–10 repetisi). Tidak perlu menguji 1RM langsung.",
      grup: [["Latihan", [F("latihan", "Jenis latihan", { opt: [["squat", "Back squat"], ["bench", "Bench press"], ["deadlift", "Deadlift"], ["lain", "Latihan lain"]] }), F("jk", "Jenis kelamin", { opt: [["L", "Laki-laki"], ["P", "Perempuan"]], share: "jk" })]],
        ["Hasil tes", [F("beban", "Beban diangkat (kg)", { ph: "80" }), F("rep", "Repetisi sampai gagal", { ph: "6", step: "1" }), F("bb", "Berat badan (kg)", { ph: "65", share: "bb" })]]] },
    { k: "lompatan", judul: "Lompatan & Daya Reaktif", sub: "CMJ, SJ, drop jump & RSI",
      intro: "Isi tinggi lompatan (cm) dari jump mat/aplikasi, atau waktu melayang (ms) agar tinggi dihitung otomatis.",
      grup: [["Countermovement jump (CMJ)", [F("cmjCm", "Tinggi CMJ (cm)", { ph: "38" }), F("cmjMs", "atau waktu melayang (ms)", { ph: "556" })]],
        ["Squat jump (SJ), opsional", [F("sjCm", "Tinggi SJ (cm)", { ph: "34" })]],
        ["Drop jump (30–40 cm)", [F("djCm", "Tinggi pantulan (cm)", { ph: "32" }), F("djMs", "atau waktu melayang (ms)", { ph: "510" }), F("kontakMs", "Waktu kontak tanah (ms)", { ph: "210" })]]] },
    { k: "intermiten", judul: "Kapasitas Intermiten", sub: "Yo-Yo IR1/IR2, 30-15 IFT, lari 2,4 km",
      intro: "Isi salah satu atau beberapa tes lapangan. VO2max dihitung dari setiap tes, dan 30-15 IFT juga menghasilkan jarak lari interval.",
      grup: [["Data atlet", [F("jk", "Jenis kelamin", { opt: [["L", "Laki-laki"], ["P", "Perempuan"]], share: "jk" }), F("usia", "Usia (tahun)", { ph: "22", step: "1", share: "usia" }), F("bb", "Berat badan (kg)", { ph: "65", share: "bb" })]],
        ["Hasil tes", [F("yoyo1", "Yo-Yo IR1, jarak (m)", { ph: "1840", step: "40" }), F("yoyo2", "Yo-Yo IR2, jarak (m)", { ph: "760", step: "40" }), F("vift", "30-15 IFT, VIFT (km/jam)", { ph: "19,5", step: "0.5" }), F("lari24", "Lari 2,4 km (menit)", { ph: "10,5", hint: "Desimal, mis. 10 menit 30 detik = 10,5." })]]] },
    { k: "beban", judul: "Beban Latihan", sub: "sRPE, monotoni, strain, ACWR", custom: true,
      intro: "Isi durasi dan RPE (skala 0–10) setiap hari selama 7 hari terakhir. Hari libur dikosongkan. Untuk ACWR, isi total beban 3 minggu sebelumnya." },
    { k: "hidrasi", judul: "Status Hidrasi Pagi", sub: "Berat jenis & warna urin, BB pagi, haus", custom: true,
      intro: "Periksa saat bangun tidur, setelah buang air kecil pertama dan sebelum makan atau minum." },
    { k: "protein", judul: "Distribusi Protein", sub: "Per makan, sebelum tidur, contoh lauk",
      intro: "Membagi kebutuhan protein harian ke beberapa waktu makan agar sintesis protein otot optimal.",
      grup: [["Data", [F("bb", "Berat badan (kg)", { ph: "65", share: "bb" }), F("gkg", "Target protein", { opt: [["1.2", "1,2 g/kg (endurance, pemeliharaan)"], ["1.4", "1,4 g/kg"], ["1.6", "1,6 g/kg (umum atlet)"], ["1.8", "1,8 g/kg"], ["2.0", "2,0 g/kg (defisit energi)"], ["2.2", "2,2 g/kg (penurunan BB kelas)"]], val: "1.6" }), F("makan", "Jumlah waktu makan", { opt: [["3", "3 kali"], ["4", "4 kali"], ["5", "5 kali"], ["6", "6 kali"]], val: "4" }), F("malam", "Protein sebelum tidur", { opt: [["0", "Tidak"], ["1", "Ya (30–40 g)"]], val: "1" })]]] }
  ];
  // Pengukuran lain yang termasuk paket ini (halaman terpisah, dikunci oleh kunci.js / program.js).
  const TAUTAN = [["adi.html", "Kualitas Diet Atlet", "Adaptasi Athlete Diet Index (ADI)"], ["konsultasi/", "Program Gizi Personal", "Energi, makro, meal timing per hari latihan"], ["wellness.html", "Wellness Korporat", "Skrining pekerja, energi, zona latihan, ROI"]];
  const HARI = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
  const WARNA = ["#fdfbe3", "#fbf5c4", "#f8ec9c", "#f2dc6a", "#e8c84a", "#d8ab31", "#b98a23", "#8e6a1c"];

  function fieldHtml(m, f) {
    const id = `uk-${m.k}-${f.id}`;
    const share = f.share ? ` data-share="${f.share}"` : "";
    if (f.opt) return `<div class="field"><label for="${id}">${esc(f.label)}</label><select id="${id}" data-f="${f.id}"${share}>${f.opt.map(([v, t]) => `<option value="${v}"${f.val === v ? " selected" : ""}>${esc(t)}</option>`).join("")}</select></div>`;
    return `<div class="field"><label for="${id}">${esc(f.label)}</label><input id="${id}" data-f="${f.id}"${share} type="number" inputmode="decimal" min="0" step="${f.step || "0.1"}" placeholder="${esc(f.ph || "")}">${f.hint ? `<small>${esc(f.hint)}</small>` : ""}</div>`;
  }
  function formHtml(m) {
    if (m.k === "beban") {
      return `<div class="uk-beban">${HARI.map((h, i) => `<div class="uk-beban-r"><span>${h}</span>
          <input data-f="m${i}" type="number" inputmode="numeric" min="0" step="5" placeholder="menit" aria-label="Durasi ${h} (menit)">
          <select data-f="r${i}" aria-label="RPE ${h}"><option value="">RPE</option>${["0 istirahat", "1 sangat ringan", "2 ringan", "3 sedang", "4 agak berat", "5 berat", "6", "7 sangat berat", "8", "9", "10 maksimal"].map((t, k) => `<option value="${k}">${t}</option>`).join("")}</select></div>`).join("")}</div>
        <p class="uk-grup">Total beban 3 minggu sebelumnya (AU, opsional)</p>
        <div class="row-3">${[1, 2, 3].map((k) => `<div class="field"><label for="uk-beban-w${k}">${k} minggu lalu</label><input id="uk-beban-w${k}" data-f="w${k}" type="number" inputmode="numeric" min="0" step="10" placeholder="2400"></div>`).join("")}</div>`;
    }
    if (m.k === "hidrasi") {
      return `<div class="row"><div class="field"><label for="uk-hidrasi-usg">Berat jenis urin</label><input id="uk-hidrasi-usg" data-f="usg" type="number" inputmode="decimal" min="1" max="1.05" step="0.001" placeholder="1,018"><small>Dari refraktometer atau strip urin.</small></div>
        <div class="field"><label>Rasa haus saat bangun</label><div class="seg" data-f="haus"><button type="button" aria-pressed="false" data-v="0">Tidak</button><button type="button" aria-pressed="false" data-v="1">Ya</button></div></div></div>
        <div class="field"><label>Warna urin (bandingkan dengan skala)</label><div class="uk-warna" data-f="warna">${WARNA.map((c, i) => `<button type="button" aria-pressed="false" data-v="${i + 1}" style="--w:${c}" aria-label="Warna ${i + 1}">${i + 1}</button>`).join("")}</div><small>1–3 jernih sampai kuning muda, 4–5 agak gelap, 6–8 gelap.</small></div>
        <div class="row"><div class="field"><label for="uk-hidrasi-bbPagi">BB pagi ini (kg)</label><input id="uk-hidrasi-bbPagi" data-f="bbPagi" data-share="bb" type="number" inputmode="decimal" step="0.1" placeholder="64,6"></div>
        <div class="field"><label for="uk-hidrasi-bbAcuan">BB acuan (kg)</label><input id="uk-hidrasi-bbAcuan" data-f="bbAcuan" type="number" inputmode="decimal" step="0.1" placeholder="65,2"><small>Rata-rata BB pagi 3 hari saat cukup minum.</small></div></div>`;
    }
    return m.grup.map(([judul, fs]) => `<p class="uk-grup">${esc(judul)}</p><div class="${fs.length >= 3 ? "row" : "row"}">${fs.map((f) => fieldHtml(m, f)).join("")}</div>`).join("");
  }

  function renderApp() {
    // Pilihan subjek: diri sendiri atau klien praktisi.
    const p = st.profil, minta = new URLSearchParams(location.search).get("klien");
    if (!st.pilihAwal) { st.pilihAwal = true; if (st.klien.some((k) => k.id === minta)) st.untuk = minta; } // dari klien.html
    const opsi = [[``, `${p.nama || st.email} (saya)`]].concat(st.klien.map((k) => [k.id, `${k.nama} · klien`]));
    $("uk-untuk").innerHTML = opsi.map(([v, t]) => `<option value="${esc(v)}"${v === st.untuk ? " selected" : ""}>${esc(t)}</option>`).join("");
    $("uk-tgl").value = $("uk-tgl").value || today();
    $("uk-akun").innerHTML = `Masuk sebagai <b>${esc(st.email)}</b> · <a href="akun.html">Dashboard saya</a>${st.admin ? ' · <a href="dashboard.html">Dashboard admin</a>' : ""}`;
    if (!$("uk-tabs").children.length) {
      $("uk-tabs").innerHTML = MODUL.map((m, i) => `<button class="calc-tab" role="tab" id="uk-t-${m.k}" aria-controls="uk-p-${m.k}" aria-selected="${i === 0}">${esc(m.judul)}<small>${esc(m.sub)}</small></button>`).join("")
        + `<button class="calc-tab uk-tab-ringkas" role="tab" id="uk-t-ringkas" aria-controls="uk-p-ringkas" aria-selected="false">Ringkasan &amp; simpan<small>Simpan ke profil, cetak, konsultasi lanjutan</small></button>`
        + TAUTAN.map(([h, j, s]) => `<a class="calc-tab calc-link" href="${h}">${esc(j)}<small>${esc(s)}</small></a>`).join("");
      $("uk-panels").innerHTML = MODUL.map((m, i) => `<div class="card calc-panel" role="tabpanel" id="uk-p-${m.k}" aria-labelledby="uk-t-${m.k}"${i ? " hidden" : ""}>
          <h2 style="font-size:1.6rem">${esc(m.judul)}</h2><p class="note-intro">${esc(m.intro)}</p>
          <div class="calc-grid"><form data-m="${m.k}" onsubmit="return false">${formHtml(m)}</form><div class="result" id="uk-r-${m.k}" aria-live="polite"></div></div>
          <div id="uk-d-${m.k}"></div>
          <div class="uk-panel-nav"><button type="button" class="btn btn-ghost btn-sm" data-ke="${i ? MODUL[i - 1].k : ""}"${i ? "" : " hidden"}>← ${i ? esc(MODUL[i - 1].judul) : ""}</button><button type="button" class="btn btn-primary btn-sm" data-ke="${i < MODUL.length - 1 ? MODUL[i + 1].k : "ringkas"}">${i < MODUL.length - 1 ? esc(MODUL[i + 1].judul) : "Ringkasan & simpan"} →</button></div>
        </div>`).join("") + `<div class="card calc-panel" role="tabpanel" id="uk-p-ringkas" aria-labelledby="uk-t-ringkas" hidden><div id="uk-ringkas"></div></div>
        <p class="disclaimer">Hasil adalah estimasi lapangan untuk pemantauan, bukan diagnosis. Diskusikan hasil yang tidak biasa dengan ahli gizi olahraga atau tenaga kesehatan.</p>`;
      pasangEvent();
    }
    isiDariProfil();
    hitungSemua();
    renderRiwayat();
  }

  function subjek() {
    if (!st.untuk) {
      const p = st.profil;
      return { nama: p.nama, jk: p.jk, tglLahir: p.tglLahir, cabor: p.cabor };
    }
    return st.klien.find((k) => k.id === st.untuk) || {};
  }
  const usiaDari = (tgl) => { if (!/^\d{4}-\d{2}-\d{2}$/.test(tgl || "")) return null; const d = new Date(tgl), n = new Date(); let u = n.getFullYear() - d.getFullYear(); if (n < new Date(n.getFullYear(), d.getMonth(), d.getDate())) u--; return u; };
  function setShare(key, val, paksa) {
    document.querySelectorAll(`#uk-panels [data-share="${key}"]`).forEach((el) => { if (paksa || !el.value) el.value = val; });
  }
  function isiDariProfil() {
    const s = subjek();
    if (s.jk) setShare("jk", s.jk === "P" ? "P" : "L", true);
    const u = usiaDari(s.tglLahir); if (u) setShare("usia", u);
    const rw = (st.riwayat || []).filter((r) => (r.klienId || "") === (st.untuk || "")).slice(-1)[0];
    const inp = rw && (rw.input || rw.data || {});
    if (inp && inp.bb) setShare("bb", inp.bb);
    if (inp && inp.tb) setShare("tb", inp.tb);
    // Isian dari kalkulator lain (data-saya.js), hanya untuk pengukuran diri sendiri.
    if (!st.untuk && window.MKData) ["bb", "tb"].forEach((k) => { const v = window.MKData.isi[k]; if (v) setShare(k, v); });
  }

  /* ---------- Membaca isian ---------- */
  function bacaModul(k) {
    const form = document.querySelector(`form[data-m="${k}"]`);
    const o = {};
    form.querySelectorAll("[data-f]").forEach((el) => {
      const f = el.dataset.f;
      if (el.classList.contains("seg") || el.classList.contains("uk-warna")) { const b = el.querySelector('[aria-pressed="true"]'); o[f] = b ? b.dataset.v : ""; return; }
      o[f] = el.value;
    });
    return o;
  }
  const n = (v) => { const x = parseFloat(String(v == null ? "" : v).replace(",", ".")); return isFinite(x) && x > 0 ? x : undefined; };
  function hitung(k) {
    const raw = bacaModul(k);
    st.input[k] = raw;
    const out = $(`uk-r-${k}`), det = $(`uk-d-${k}`);
    let H = null;
    try { H = (HITUNG[k] || (() => null))(raw); } catch (e) { H = null; }
    // Hanya modul yang benar-benar diisi pengguna yang masuk ringkasan dan disimpan.
    st.hasil[k] = H && H.ringkas && st.sentuh.has(k) ? H : null;
    out.innerHTML = H ? H.html : '<div class="label">Isi data di sebelah kiri</div><p class="note">Hasil muncul otomatis begitu angka yang diperlukan terisi.</p>';
    det.innerHTML = H && H.detail ? H.detail : "";
    const tab = $(`uk-t-${k}`); if (tab) tab.classList.toggle("uk-ada", !!st.hasil[k]);
  }
  const hitungSemua = () => MODUL.forEach((m) => hitung(m.k));

  const tabel = (head, rows) => `<div class="tbl-wrap"><table class="tbl"><thead><tr>${head.map((h, i) => `<th${i ? ' class="n"' : ""}>${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td${i ? ' class="n"' : ""}>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  const langkahHitung = (items) => `<details class="steps"><summary>Langkah perhitungan</summary><div><ol>${items.map((x) => `<li>${x}</li>`).join("")}</ol></div></details>`;

  const HITUNG = {
    somato(r) {
      const i = { tb: n(r.tb), bb: n(r.bb), triseps: n(r.triseps), subskapula: n(r.subskapula), supraspinale: n(r.supraspinale), betis: n(r.betis), humerus: n(r.humerus), femur: n(r.femur), lenganFleksi: n(r.lenganFleksi), lingkarBetis: n(r.lingkarBetis) };
      const s = UK.somatotipe(i);
      const sig3 = UK.jumlahLipatan([i.triseps, i.subskapula, i.supraspinale]);
      const sig6 = [i.triseps, i.subskapula, i.supraspinale, n(r.abdominal), n(r.paha), i.betis].every((x) => x) ? UK.jumlahLipatan([i.triseps, i.subskapula, i.supraspinale, n(r.abdominal), n(r.paha), i.betis]) : null;
      if (!s) return sig3 && sig3.n === 3 ? { html: `<div class="label">Σ3 lipatan kulit</div><div class="big">${f1(sig3.total)} mm</div><p class="note">Lengkapi 10 ukuran untuk menghitung somatotipe.</p>` } : null;
      const html = `<div class="label">Somatotipe</div>
        <div class="uk-somato-n"><span><b>${f1(s.endo)}</b>endo</span><span><b>${f1(s.meso)}</b>meso</span><span><b>${f1(s.ekto)}</b>ekto</span></div>
        <p><span class="badge b-normal">${esc(s.kategori)}</span></p>
        ${somatochart(s)}
        <dl class="kv"><dt>Σ3 lipatan (tri+sub+supra)</dt><dd>${f1(sig3.total)} mm</dd>${sig6 ? `<dt>Σ6 lipatan</dt><dd>${f1(sig6.total)} mm</dd>` : ""}<dt>HWR (TB/∛BB)</dt><dd>${f2(s.hwr)}</dd></dl>`;
      const detail = langkahHitung([
        `X = Σ3 × 170,18 / TB = <code>${f1(sig3.total)} × 170,18 / ${f1(i.tb)} = ${f1(s.X)}</code>; endomorfi = −0,7182 + 0,1451X − 0,00068X² + 0,0000014X³ = <b>${f1(s.endo)}</b>.`,
        `Mesomorfi = 0,858 × ${f1(i.humerus)} + 0,601 × ${f1(i.femur)} + 0,188 × (${f1(i.lenganFleksi)} − ${f1(i.triseps / 10)}) + 0,161 × (${f1(i.lingkarBetis)} − ${f1(i.betis / 10)}) − 0,131 × ${f1(i.tb)} + 4,5 = <b>${f1(s.meso)}</b>.`,
        `HWR = ${f1(i.tb)} / ∛${f1(i.bb)} = ${f2(s.hwr)} → ektomorfi = <b>${f1(s.ekto)}</b>.`,
        `Somatochart: X = ekto − endo = ${f1(s.x)}; Y = 2 × meso − (endo + ekto) = ${f1(s.y)}. Pantau Σ lipatan kulit (mm) dari waktu ke waktu; angka ini lebih andal daripada konversi ke % lemak.`]);
      return { html, detail, ringkas: `Somatotipe ${f1(s.endo)}–${f1(s.meso)}–${f1(s.ekto)} (${s.kategori}); Σ3 ${f1(sig3.total)} mm${sig6 ? `; Σ6 ${f1(sig6.total)} mm` : ""}`, nilai: { ...s, sig3: sig3.total, sig6: sig6 ? sig6.total : null } };
    },
    kekuatan(r) {
      const h = UK.satuRM({ beban: n(r.beban), rep: n(r.rep), bb: n(r.bb), latihan: r.latihan, jk: r.jk });
      if (!h) return n(r.rep) > 12 ? { html: '<div class="label">Repetisi terlalu banyak</div><p class="note">Estimasi 1RM tidak akurat di atas 12 repetisi. Uji ulang dengan beban lebih berat (2–10 repetisi).</p>' } : null;
      const nm = UK.STANDAR_KEKUATAN[r.latihan].n;
      const html = `<div class="label">Estimasi 1RM ${esc(nm)}</div><div class="big">${f1(h.rm)} kg</div>
        ${h.relatif ? `<p><span class="badge ${h.kategori ? (h.kategori === "Pemula" ? "b-under" : "b-normal") : "b-normal"}">${f2(h.relatif)} × BB${h.kategori ? " · " + h.kategori : ""}</span></p>` : ""}
        ${h.andal ? "" : '<p class="callout warn">11–12 repetisi: estimasi kurang akurat.</p>'}
        <dl class="kv"><dt>Epley</dt><dd>${f1(h.epley)} kg</dd><dt>Brzycki</dt><dd>${f1(h.brzycki)} kg</dd><dt>Lombardi</dt><dd>${f1(h.lombardi)} kg</dd></dl>`;
      const detail = `<h3 style="font-size:1.05rem;margin:18px 0 4px">Zona beban latihan dari 1RM</h3>${tabel(["Tujuan", "% 1RM", "Beban", "Repetisi"], h.zona.map((z) => [z.zona, z.persen + "%", f1(z.beban) + " kg", "±" + z.rep]))}
        ${langkahHitung([`Epley = beban × (1 + rep/30); Brzycki = beban × 36/(37 − rep); Lombardi = beban × rep<sup>0,10</sup>. 1RM = rata-rata ketiganya = <b>${f1(h.rm)} kg</b>.`, h.relatif ? `Kekuatan relatif = 1RM ÷ BB = <b>${f2(h.relatif)}</b>. Kategori bersifat indikatif untuk atlet dewasa terlatih.` : "Isi BB untuk kekuatan relatif.", "Beban zona dibulatkan ke kelipatan 2,5 kg."])}`;
      return { html, detail, ringkas: `1RM ${nm} ${f1(h.rm)} kg${h.relatif ? ` (${f2(h.relatif)}×BB${h.kategori ? ", " + h.kategori : ""})` : ""}`, nilai: { latihan: r.latihan, rm: h.rm, relatif: h.relatif, kategori: h.kategori } };
    },
    lompatan(r) {
      const h = UK.lompatan({ cmjCm: n(r.cmjCm), cmjMs: n(r.cmjMs), sjCm: n(r.sjCm), djCm: n(r.djCm), djMs: n(r.djMs), kontakMs: n(r.kontakMs) });
      if (!h) return null;
      const html = `${h.cmj ? `<div class="label">Tinggi CMJ</div><div class="big">${f1(h.cmj)} cm</div>` : ""}
        ${h.rsi ? `<div class="label" style="margin-top:12px">Reactive Strength Index</div><div class="big" style="font-size:2.2rem">${f2(h.rsi)}</div><p><span class="badge ${h.rsi >= 2 ? "b-normal" : h.rsi >= 1.5 ? "b-under" : "b-over"}">${h.rsiKat}</span></p>` : ""}
        <dl class="kv">${h.sj ? `<dt>Squat jump</dt><dd>${f1(h.sj)} cm</dd>` : ""}${h.eur ? `<dt>Rasio CMJ/SJ</dt><dd>${f2(h.eur)}</dd>` : ""}${h.dj ? `<dt>Tinggi drop jump</dt><dd>${f1(h.dj)} cm</dd>` : ""}</dl>
        ${h.eur ? `<p class="note">${h.eur < 1.05 ? "Rasio &lt;1,05: pemanfaatan siklus regang-pendek masih rendah; tambahkan latihan plyometrik." : "Rasio ≥1,05: siklus regang-pendek dimanfaatkan dengan baik."}</p>` : ""}`;
      const detail = langkahHitung([`Tinggi dari waktu melayang = g × t² / 8 (g = 9,81 m/s²).`, h.rsi ? `RSI = ${f2(h.dj / 100)} m ÷ ${f2(n(r.kontakMs) / 1000)} s = <b>${f2(h.rsi)}</b>. Kategori: &lt;1,0 rendah, 1,0–1,49 kurang, 1,5–1,99 sedang, 2,0–2,49 baik, ≥2,5 sangat baik (indikatif).` : "Isi drop jump dan waktu kontak untuk RSI.", "Daya tungkai (Sayers) tersedia di kalkulator dasar tab Performa & VO2max."]);
      return { html, detail, ringkas: [h.cmj ? `CMJ ${f1(h.cmj)} cm` : "", h.eur ? `CMJ/SJ ${f2(h.eur)}` : "", h.rsi ? `RSI ${f2(h.rsi)} (${h.rsiKat})` : ""].filter(Boolean).join("; "), nilai: h };
    },
    intermiten(r) {
      const h = UK.intermiten({ jk: r.jk, usia: n(r.usia), bb: n(r.bb), yoyo1: n(r.yoyo1), yoyo2: n(r.yoyo2), vift: n(r.vift), lari24: n(r.lari24) });
      if (!h || !h.hasil.length) return n(r.vift) ? { html: '<div class="label">Lengkapi usia dan BB</div><p class="note">30-15 IFT memerlukan usia dan berat badan.</p>' } : null;
      const best = h.hasil.slice().sort((a, b) => b.vo2 - a.vo2)[0];
      const html = `<div class="label">Estimasi VO2max (${esc(best.tes)})</div><div class="big">${f1(best.vo2)}</div><p class="note" style="margin-top:-4px">mL/kg/menit</p>
        <p><span class="badge ${["Unggul", "Sangat baik", "Baik"].includes(best.kategori) ? "b-normal" : "b-under"}">${best.kategori}</span></p>
        ${h.hasil.length > 1 ? `<dl class="kv">${h.hasil.map((x) => `<dt>${esc(x.tes)}</dt><dd>${f1(x.vo2)}</dd>`).join("")}</dl>` : ""}`;
      const detail = `${h.interval ? `<h3 style="font-size:1.05rem;margin:18px 0 4px">Jarak lari interval dari VIFT</h3>${tabel(["Intensitas", "Lari 15 detik", "Lari 30 detik"], h.interval.map((x) => [x.persen + "% VIFT", f0(x.jarak15) + " m", f0(x.jarak30) + " m"]))}<p class="note">Contoh: 2 set × 6–8 menit lari 15 detik / istirahat 15 detik pada 90–95% VIFT (Buchheit 2008).</p>` : ""}
        ${langkahHitung(h.hasil.map((x) => `${esc(x.tes)}: ${esc(x.rumus)} = <b>${f1(x.vo2)}</b> mL/kg/menit.`).concat(["Kategori indikatif untuk dewasa muda. Atlet beregu putra umumnya 55–65 dan putri 45–55 mL/kg/menit."]))}`;
      return { html, detail, ringkas: h.hasil.map((x) => `${x.tes} VO2max ${f1(x.vo2)}`).join("; "), nilai: h };
    },
    beban(r) {
      const hari = HARI.map((_, i) => ({ menit: n(r["m" + i]), rpe: r["r" + i] === "" ? undefined : Number(r["r" + i]) }));
      const h = UK.bebanLatihan({ hari: hari.map((x) => ({ menit: x.menit, rpe: x.rpe })), mingguLalu: [n(r.w1), n(r.w2), n(r.w3)] });
      if (!h) return null;
      const html = `<div class="label">Beban minggu ini</div><div class="big">${f0(h.total)} AU</div>
        <dl class="kv"><dt>Monotoni</dt><dd>${h.monotoni != null ? f2(h.monotoni) : "–"}</dd><dt>Strain</dt><dd>${h.strain != null ? f0(h.strain) : "–"}</dd>${h.acwr != null ? `<dt>ACWR</dt><dd>${f2(h.acwr)}</dd>` : ""}</dl>
        <p class="note"><b>Monotoni:</b> ${esc(h.monotoniKat)}</p>
        ${h.acwr != null ? `<p><span class="badge ${h.acwr > 1.5 ? "b-obese" : h.acwr > 1.3 ? "b-over" : h.acwr >= 0.8 ? "b-normal" : "b-under"}">ACWR ${esc(h.acwrKat)}</span></p>` : '<p class="note">Isi total 3 minggu sebelumnya untuk ACWR.</p>'}`;
      const maks = Math.max(...h.harian, 1);
      const detail = `<div class="uk-bars" aria-label="Beban harian">${h.harian.map((v, i) => `<div class="uk-bar"><i style="height:${Math.round(v / maks * 100)}%"></i><b>${v ? f0(v) : ""}</b><span>${HARI[i].slice(0, 3)}</span></div>`).join("")}</div>
        ${langkahHitung([`Beban sesi = durasi (menit) × RPE. Total = <b>${f0(h.total)} AU</b>; rata-rata harian ${f0(h.rata)}; simpangan baku ${f0(h.sd)}.`, h.monotoni != null ? `Monotoni = ${f0(h.rata)} ÷ ${f0(h.sd)} = <b>${f2(h.monotoni)}</b>; strain = ${f0(h.total)} × ${f2(h.monotoni)} = <b>${f0(h.strain)}</b>. Monotoni &gt;2 dan strain tinggi berkaitan dengan sakit dan overreaching (Foster 1998).` : "Monotoni tidak dapat dihitung bila beban sama setiap hari.", h.acwr != null ? `ACWR = ${f0(h.total)} ÷ rata-rata 4 minggu ${f0(h.kronis)} = <b>${f2(h.acwr)}</b>. Gunakan sebagai pemantau lonjakan beban, bukan prediktor cedera tunggal (Impellizzeri 2020).` : "ACWR memerlukan total 3 minggu sebelumnya."])}`;
      return { html, detail, ringkas: `Beban ${f0(h.total)} AU/minggu; monotoni ${h.monotoni != null ? f2(h.monotoni) : "–"}; strain ${h.strain != null ? f0(h.strain) : "–"}${h.acwr != null ? `; ACWR ${f2(h.acwr)}` : ""}`, nilai: h };
    },
    hidrasi(r) {
      const usg = parseFloat(String(r.usg || "").replace(",", "."));
      const h = UK.hidrasi({ usg: isFinite(usg) && usg >= 1 ? usg : undefined, warna: r.warna ? Number(r.warna) : undefined, bbPagi: n(r.bbPagi), bbAcuan: n(r.bbAcuan), haus: r.haus === "" || r.haus == null ? undefined : r.haus === "1" });
      if (!h) return null;
      const html = `<div class="label">Status hidrasi pagi</div><p style="margin:8px 0"><span class="badge ${h.kelas}">${esc(h.status)}</span></p>
        <p class="note">${h.positif} dari ${h.diperiksa} indikator menunjukkan kurang cairan.</p>
        <dl class="kv">${h.tanda.map((t) => `<dt>${esc(t.n)}</dt><dd>${esc(t.nilai)}${t.positif ? " ⚠" : ""}</dd>`).join("")}</dl>
        ${h.positif && h.anjuranPra ? `<p class="callout warn">Minum ${f0(h.anjuranPra[0])}–${f0(h.anjuranPra[1])} mL (5–7 mL/kg) sekitar 4 jam sebelum latihan, lalu periksa warna urin lagi.</p>` : ""}`;
      const detail = langkahHitung(["Indikator positif: berat jenis urin &gt;1,020; warna urin ≥4; BB pagi turun &gt;1% dari BB acuan; haus saat bangun.", "Satu indikator: mungkin kurang cairan; dua: kemungkinan dehidrasi; tiga atau lebih: sangat mungkin (Cheuvront & Kenefick 2016).", "Suplemen vitamin B dapat membuat urin lebih kuning sehingga warna urin kurang tepat dipakai."]);
      return { html, detail, ringkas: `Hidrasi pagi: ${h.status} (${h.positif}/${h.diperiksa} indikator)`, nilai: h };
    },
    protein(r) {
      const h = UK.protein({ bb: n(r.bb), gkg: n(r.gkg), makan: n(r.makan), malam: r.malam === "1" });
      if (!h) return null;
      const html = `<div class="label">Protein per hari</div><div class="big">${f0(h.total)} g</div>
        <dl class="kv">${h.jadwal.map((j) => `<dt>${typeof j.ke === "number" ? "Makan ke-" + j.ke : esc(j.ke)}</dt><dd>${f0(j.gram)} g</dd>`).join("")}</dl>
        <p class="note">Minimal ${f0(h.min)} g dan ideal ±${f0(h.target)} g per makan (0,3–0,4 g/kg).</p>
        ${h.cukup ? "" : '<p class="callout warn">Porsi per makan di bawah 0,3 g/kg. Tambah satu waktu makan atau naikkan porsi lauk.</p>'}`;
      const detail = `<h3 style="font-size:1.05rem;margin:18px 0 4px">Contoh untuk ±${f0(h.perMakan)} g protein sekali makan</h3>${tabel(["Sumber", "Protein / porsi", "Porsi dibutuhkan"], h.contoh.map((c) => [esc(c.n), f0(c.g) + " g", f1(c.porsi) + " ×"]))}
        ${langkahHitung([`Total = BB × target g/kg = <b>${f0(h.total)} g</b>.`, "Bila protein sebelum tidur dipilih, 40 g dialokasikan untuk malam (mis. 1–2 gelas susu atau yoghurt Yunani), sisanya dibagi rata.", "Sebar setiap 3–4 jam; sertakan sumber protein lengkap (hewani, atau kombinasi kedelai dan serealia)."])}`;
      return { html, detail, ringkas: `Protein ${f0(h.total)} g/hari (${String(n(r.gkg)).replace(".", ",")} g/kg), ${f0(h.perMakan)} g × ${n(r.makan)} makan${r.malam === "1" ? " + 40 g sebelum tidur" : ""}`, nilai: h };
    }
  };

  function somatochart(s) {
    // Sumbu X −8..8, Y −10..16 (somatochart standar), diperkecil ke kotak 220×220.
    const W = 220, px = (x) => (x + 9) / 18 * W, py = (y) => W - (y + 10) / 26 * W;
    const cx = Math.max(6, Math.min(W - 6, px(s.x))), cy = Math.max(6, Math.min(W - 6, py(s.y)));
    return `<svg class="uk-chart" viewBox="0 0 ${W} ${W}" role="img" aria-label="Somatochart: X ${f1(s.x)}, Y ${f1(s.y)}">
      <path d="M${px(0)} ${py(16)} L${px(8)} ${py(-8)} Q${px(0)} ${py(-12)} ${px(-8)} ${py(-8)} Z" class="uk-chart-bg"/>
      <line x1="${px(0)}" y1="${py(16)}" x2="${px(0)}" y2="${py(-10)}" class="uk-chart-ax"/><line x1="${px(-8)}" y1="${py(-8)}" x2="${px(0)}" y2="${py(0)}" class="uk-chart-ax"/><line x1="${px(8)}" y1="${py(-8)}" x2="${px(0)}" y2="${py(0)}" class="uk-chart-ax"/>
      <text x="${px(0)}" y="14" text-anchor="middle">meso</text><text x="8" y="${W - 8}">endo</text><text x="${W - 8}" y="${W - 8}" text-anchor="end">ekto</text>
      <circle cx="${cx}" cy="${cy}" r="6" class="uk-chart-dot"/></svg>`;
  }

  /* ---------- Ringkasan, simpan, lanjutan ---------- */
  function renderRingkas() {
    const ada = MODUL.filter((m) => st.hasil[m.k]);
    const s = subjek();
    const box = $("uk-ringkas");
    box.innerHTML = `<h2 style="font-size:1.6rem">Ringkasan pengukuran</h2>
      <p class="note-intro">${esc(s.nama || "")}${s.cabor ? " · " + esc(s.cabor) : ""} · ${esc($("uk-tgl").value)}</p>
      ${ada.length ? `<div class="uk-ringkas-list">${MODUL.map((m) => `<div class="uk-ringkas-i${st.hasil[m.k] ? "" : " kosong"}"><b>${esc(m.judul)}</b><span>${st.hasil[m.k] ? esc(st.hasil[m.k].ringkas) : "Belum diisi"}</span>${st.hasil[m.k] ? "" : `<button type="button" class="adi-link" data-ke="${m.k}">Isi</button>`}</div>`).join("")}</div>
        <div class="uk-aksi"><button type="button" class="btn btn-primary" id="uk-simpan">Simpan ke profil</button><button type="button" class="btn btn-ghost" id="uk-cetak">Cetak / PDF</button></div>`
        : '<p class="callout">Belum ada pengukuran yang terisi. Pilih salah satu pengukuran di samping.</p>'}
      <div class="uk-lanjut">
        <h3>Ingin hasilnya ditelaah Dr. Mury?</h3>
        <p class="note">Ajukan setelah hasil disimpan. Admin mengonfirmasi lalu mengirim instruksi pembayaran.</p>
        <div class="uk-lanjut-grid">
          <div class="uk-lanjut-i"><b>Executive summary &amp; rekomendasi</b><span class="uk-harga-s">${rp(250000)}</span><small>Ringkasan eksekutif dan rekomendasi tertulis dari hasil pengukuran.</small><button type="button" class="btn btn-ghost btn-sm" data-lanjut="ringkasan">Ajukan</button></div>
          <div class="uk-lanjut-i"><b>Konsultasi detail chat/telepon</b><span class="uk-harga-s">${rp(999000)}</span><small>Pembahasan langsung dengan Dr. Mury melalui chat atau telepon.</small><button type="button" class="btn btn-ghost btn-sm" data-lanjut="telp">Ajukan</button></div>
        </div>
        <textarea id="uk-lanjut-cat" rows="2" maxlength="800" placeholder="Catatan untuk Dr. Mury (opsional): target, jadwal kompetisi, keluhan."></textarea>
        ${renderStatusLanjut()}
      </div>`;
  }
  function renderStatusLanjut() {
    const L = st.tanya.filter((t) => [TOPIK_RINGKASAN, TOPIK_TELP].includes(t.topik) || /^\[(Executive summary|Konsultasi detail)/.test(t.pertanyaan || "")).slice(-3).reverse();
    if (!L.length) return "";
    const S2 = { "menunggu-keputusan": ["Ditinjau admin", "b-under"], gratis: ["Diterima", "b-normal"], "menunggu-bayar": ["Perlu pembayaran", "b-over"], lunas: ["Lunas", "b-normal"], dijawab: ["Dijawab", "b-normal"], ditolak: ["Tidak dilayani", "b-obese"] };
    return `<div class="uk-lanjut-st">${L.map((t) => { const s = S2[t.status] || [t.status, "b-under"]; return `<div><span>${esc(t.topik)} · ${esc(String(t.dibuat).slice(0, 10))}</span><span class="badge ${s[1]}">${s[0]}</span>${t.status === "menunggu-bayar" ? ' <a href="konsultasi/#u-lanjut">Bayar</a>' : ""}${t.status === "dijawab" ? ' <a href="konsultasi/#u-lanjut">Lihat jawaban</a>' : ""}</div>`; }).join("")}</div>`;
  }
  function dataSimpan() {
    const modul = MODUL.filter((m) => st.hasil[m.k]);
    const s = subjek();
    return {
      modul: modul.map((m) => m.judul),
      ringkas: modul.map((m) => `${m.judul}: ${st.hasil[m.k].ringkas}`).join("\n"),
      data: { tanggal: $("uk-tgl").value, subjek: { nama: s.nama, jk: s.jk, cabor: s.cabor }, input: Object.fromEntries(modul.map((m) => [m.k, st.input[m.k]])), hasil: Object.fromEntries(modul.map((m) => [m.k, { ringkas: st.hasil[m.k].ringkas, nilai: st.hasil[m.k].nilai }])) }
    };
  }
  async function simpan() {
    const b = $("uk-simpan"); const d = dataSimpan();
    if (!d.modul.length) return;
    b.disabled = true; b.textContent = "Menyimpan…";
    try {
      const j = await api({ aksi: "kons-ukur-simpan", token: st.token, klienId: st.untuk, modul: d.modul, ringkas: d.ringkas, data: d.data });
      if (!j.ok) { MK.toast(j.pesan || "Gagal menyimpan"); if (j.ulang) mulai(); return; }
      st.ukur = j.pengukuran || st.ukur;
      window.MKData?.tarik({ ...j, email: st.email, profil: st.profil }); // ikut tampil di laporan.html
      MK.toast("Tersimpan di profil klien");
    } catch (e) {
      // Layanan belum diperbarui: simpan di perangkat ini.
      const u = { id: "L" + Date.now(), waktu: new Date().toISOString().slice(0, 16).replace("T", " "), klienId: st.untuk, namaKlien: st.untuk ? subjek().nama : "", modul: d.modul.join(", "), ringkas: d.ringkas, data: d.data, lokal: true };
      st.ukur = st.ukur.concat([u]); tulisLokal(st.ukur);
      MK.toast(e.belumAktif ? "Disimpan di perangkat ini (penyimpanan online sedang disiapkan)" : "Tidak tersambung. Disimpan di perangkat ini.");
    } finally { b.disabled = false; b.textContent = "Simpan ke profil"; }
    renderRiwayat();
  }
  async function ajukanLanjut(jenis) {
    const topik = jenis === "telp" ? TOPIK_TELP : TOPIK_RINGKASAN;
    const d = dataSimpan(), s = subjek();
    const cat = $("uk-lanjut-cat").value.trim();
    const isi = `[${topik}] Untuk ${s.nama || st.email}, pengukuran ${$("uk-tgl").value}.\n${d.ringkas || "(belum ada hasil pengukuran)"}${cat ? "\nCatatan: " + cat : ""}`;
    const btn = document.querySelector(`[data-lanjut="${jenis}"]`); btn.disabled = true; btn.textContent = "Mengirim…";
    try {
      const j = await api({ aksi: "kons-tanya", token: st.token, topik, pertanyaan: isi, klienId: st.untuk });
      if (!j.ok) { MK.toast(j.pesan || "Gagal mengirim"); return; }
      st.tanya = j.permintaan || st.tanya;
      MK.toast("Terkirim. Admin akan mengonfirmasi dan mengirim instruksi pembayaran.");
      renderRingkas();
    } catch (e) { MK.toast("Layanan tidak bisa dihubungi. Coba lagi."); } finally { btn.disabled = false; btn.textContent = "Ajukan"; }
  }
  function renderRiwayat() {
    const L = st.ukur.filter((u) => (u.klienId || "") === (st.untuk || "")).slice().reverse();
    $("uk-riwayat").innerHTML = L.length ? L.map((u, i) => `<details class="uk-rw"${i ? "" : " open"}><summary><b>${esc((u.data && u.data.tanggal) || String(u.waktu).slice(0, 10))}</b> <span>${esc(u.modul)}</span>${u.lokal ? ' <small class="note">(di perangkat ini)</small>' : ""}</summary>
        <p>${esc(u.ringkas).replace(/\n/g, "<br>")}</p>${u.data && u.data.input ? `<button type="button" class="adi-link" data-muat="${esc(u.id)}">Muat ke formulir</button>` : ""}</details>`).join("")
      : '<p class="note">Belum ada pengukuran yang disimpan untuk subjek ini.</p>';
  }
  function muat(id) {
    const u = st.ukur.find((x) => x.id === id);
    if (!u || !u.data || !u.data.input) return;
    Object.entries(u.data.input).forEach(([k, inp]) => {
      const form = document.querySelector(`form[data-m="${k}"]`); if (!form) return;
      Object.entries(inp || {}).forEach(([f, v]) => {
        const el = form.querySelector(`[data-f="${f}"]`); if (!el) return;
        if (el.classList.contains("seg") || el.classList.contains("uk-warna")) el.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === v));
        else el.value = v;
      });
    });
    Object.keys(u.data.input).forEach((k) => st.sentuh.add(k));
    if (u.data.tanggal) $("uk-tgl").value = u.data.tanggal;
    hitungSemua(); MK.toast("Data dimuat. Ubah lalu simpan sebagai pengukuran baru.");
    pilih(Object.keys(u.data.input)[0]);
  }

  /* ---------- Interaksi ---------- */
  function pilih(k) {
    st.aktif = k;
    document.querySelectorAll("#uk-tabs .calc-tab").forEach((t) => t.setAttribute("aria-selected", t.id === "uk-t-" + k));
    document.querySelectorAll("#uk-panels .calc-panel").forEach((p) => { p.hidden = p.id !== "uk-p-" + k; });
    if (k === "ringkas") renderRingkas();
    const top = $("uk-panels").getBoundingClientRect().top + window.scrollY - 100;
    if (window.scrollY > top) window.scrollTo({ top, behavior: "smooth" });
  }
  function pasangEvent() {
    $("uk-tabs").addEventListener("click", (e) => { const t = e.target.closest("button.calc-tab"); if (t) pilih(t.id.replace("uk-t-", "")); });
    $("uk-panels").addEventListener("click", (e) => {
      const ke = e.target.closest("[data-ke]"); if (ke && ke.dataset.ke) return pilih(ke.dataset.ke);
      const tombol = e.target.closest(".seg button, .uk-warna button");
      if (tombol) {
        const grup = tombol.parentElement;
        const sudah = tombol.getAttribute("aria-pressed") === "true";
        st.sentuh.add(grup.closest("form").dataset.m);
        grup.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", "false"));
        if (!sudah) tombol.setAttribute("aria-pressed", "true");
        return hitung(grup.closest("form").dataset.m);
      }
      if (e.target.id === "uk-simpan") return simpan();
      if (e.target.id === "uk-cetak") return cetak();
      const l = e.target.closest("[data-lanjut]"); if (l) return ajukanLanjut(l.dataset.lanjut);
    });
    $("uk-panels").addEventListener("input", (e) => {
      const el = e.target, form = el.closest("form[data-m]"); if (!form) return;
      st.sentuh.add(form.dataset.m);
      if (el.dataset.share) document.querySelectorAll(`#uk-panels [data-share="${el.dataset.share}"]`).forEach((x) => { if (x !== el) { x.value = el.value; const fm = x.closest("form[data-m]"); if (fm && fm !== form) hitung(fm.dataset.m); } });
      hitung(form.dataset.m);
    });
    $("uk-panels").addEventListener("change", (e) => { const form = e.target.closest("form[data-m]"); if (form && e.target.tagName === "SELECT") { st.sentuh.add(form.dataset.m); if (e.target.dataset.share) setShare(e.target.dataset.share, e.target.value, true); hitungSemua(); } });
    $("uk-untuk").addEventListener("change", (e) => {
      st.untuk = e.target.value; st.sentuh.clear();
      document.querySelectorAll("#uk-panels form input").forEach((i) => { i.value = ""; });
      document.querySelectorAll("#uk-panels .seg button, #uk-panels .uk-warna button").forEach((b) => b.setAttribute("aria-pressed", "false"));
      isiDariProfil(); hitungSemua(); renderRiwayat(); if (st.aktif === "ringkas") renderRingkas();
    });
    $("uk-riwayat").addEventListener("click", (e) => { const b = e.target.closest("[data-muat]"); if (b) muat(b.dataset.muat); });
    $("uk-keluar").addEventListener("click", keluar);
  }
  function cetak() {
    const d = dataSimpan(), s = subjek();
    const w = window.open("", "_blank");
    if (!w) { MK.toast("Izinkan pop-up untuk mencetak"); return; }
    const blok = MODUL.filter((m) => st.hasil[m.k]).map((m) => `<section><h2>${esc(m.judul)}</h2>${$("uk-r-" + m.k).innerHTML}${$("uk-d-" + m.k).innerHTML.replace(/<details class="steps">/g, '<details class="steps" open>')}</section>`).join("");
    w.document.write(`<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Pengukuran Lengkap – ${esc(s.nama || "")}</title><link rel="stylesheet" href="${location.origin}/assets/css/style.css?v=mk14"><style>body{background:#fff;color:#111;padding:24px;font-family:Outfit,sans-serif}section{break-inside:avoid;margin:18px 0;padding:16px;border:1px solid #ddd;border-radius:12px}h1{font-size:1.6rem}h2{font-size:1.2rem}.uk-chart{max-width:180px}</style></head><body data-theme="light">
      <h1>Pengukuran Lengkap</h1><p><b>${esc(s.nama || "")}</b>${s.cabor ? " · " + esc(s.cabor) : ""} · ${esc(d.data.tanggal)}<br><small>murykuswari.com · Assoc. Prof. Dr. Mury Kuswari</small></p>${blok}
      <p class="disclaimer">Estimasi lapangan untuk pemantauan, bukan diagnosis.</p><script>setTimeout(()=>print(),400)<\/script></body></html>`);
    w.document.close();
  }

  mulai();
});
