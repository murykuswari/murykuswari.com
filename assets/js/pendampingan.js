/*
 * Halaman Pendampingan Atlet (pendampingan.html).
 * Dua cara masuk:
 *  1. Akun klien (sesi sama dengan /konsultasi/): langganan bulanan Rp75.000 lewat permintaan
 *     "Langganan pendampingan atlet" yang disetujui admin. Pelanggan memantau dirinya dan klien praktisinya.
 *  2. Tautan isian atlet (?t=...): atlet mengisi sendiri tanpa akun selama langganan pelatihnya aktif.
 * Rumus ada di pendampingan-engine.js. Data disimpan lewat apps-script/Pendampingan.gs.
 */
document.addEventListener("DOMContentLoaded", () => {
  const PD = window.PD, MK = window.MK, S0 = window.SITE || {};
  const $ = (id) => document.getElementById(id);
  const esc = (s) => MK.esc(String(s == null ? "" : s));
  const { ok, f, add, today } = PD;
  const num = (x) => { const v = parseFloat(String(x).replace(",", ".")); return isFinite(v) ? v : null; };
  const rp = (n) => "Rp" + Number(n).toLocaleString("id-ID");
  const ENDPOINT = S0.programEndpoint || S0.otpEndpoint || "";
  const SESI_KEY = "mk-program-sesi", INGAT_KEY = "mk-ingat";
  const TOPIK = "Langganan pendampingan atlet";
  const COL = { G: "var(--green)", Y: "var(--amber)", R: "var(--red)" };
  const tAtlet = new URLSearchParams(location.search).get("t") || "";

  const st = { mode: tAtlet ? "atlet" : "akun", token: "", email: "", profil: null, lg: null, tanya: [], atlet: [], cur: 0, tab: "pagi", pelatih: "" };
  const sel = {};
  const A = () => st.atlet[st.cur];
  const D = () => A().data;

  /* ---------- API & sesi ---------- */
  async function api(p) {
    const r = await fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(p), redirect: "follow" });
    if (!r.ok) throw new Error("http");
    const j = await r.json();
    if (j && j.pesan === "Permintaan tidak dikenali.") { const e = new Error("belum-aktif"); e.belumAktif = true; throw e; }
    return j;
  }
  const baca = (store, k) => { try { return JSON.parse(store.getItem(k) || "null"); } catch (e) { return null; } };
  async function sesiToken() {
    const s = baca(sessionStorage, SESI_KEY);
    if (s && s.sampai > Date.now()) { st.token = s.token; st.email = s.email; return true; }
    const t = baca(localStorage, INGAT_KEY);
    if (t && t.sampai > Date.now()) {
      const j = await api({ aksi: "kons-lanjut", ingat: t.token });
      if (j.ok) {
        st.token = j.token; st.email = j.email;
        try { sessionStorage.setItem(SESI_KEY, JSON.stringify({ token: j.token, email: j.email, sampai: Date.now() + (j.jam || 6) * 3600e3 })); } catch (e) { /* abaikan */ }
        return true;
      }
    }
    return false;
  }
  async function mulai() {
    if (!ENDPOINT) return gerbang("galat");
    if (st.mode === "atlet") return mulaiAtlet();
    try {
      if (!(await sesiToken())) return gerbang("masuk");
      const j = await api({ aksi: "kons-damping", token: st.token });
      if (!j.ok) { if (j.ulang) { try { sessionStorage.removeItem(SESI_KEY); } catch (e) { /* abaikan */ } return gerbang("masuk"); } return gerbang("galat", j.pesan); }
      terima(j);
    } catch (e) { gerbang(e.belumAktif ? "segera" : "galat"); }
  }
  function terima(j) {
    st.email = j.email || st.email; st.profil = j.profil; st.lg = j.langganan || { status: "belum" }; st.tanya = j.permintaan || []; st.admin = !!j.admin;
    if (!st.profil) return gerbang("profil");
    if (st.lg.status !== "aktif") return gerbang(st.lg.status);
    st.atlet = (j.atlet || []).map(siapkanAtlet);
    $("pd-promo").hidden = true; $("pd-app").hidden = false;
    isiPilihan();
    if (st.atlet.length > 1) st.tab = "tim";
    const minta = st.atlet.findIndex((a) => a.klienId && a.klienId === new URLSearchParams(location.search).get("klien")); // dari klien.html
    if (minta > 0) { st.cur = minta; st.tab = "hasil"; $("pd-atlet").value = String(minta); }
    renderBar(); go(location.hash.slice(1) || st.tab);
  }
  async function mulaiAtlet() {
    $("pd-promo").hidden = true;
    try {
      const j = await api({ aksi: "kons-damping-atlet", t: tAtlet });
      if (!j.ok) return gerbangAtlet(j.pesan);
      st.pelatih = j.pelatih || "";
      st.atlet = [siapkanAtlet({ klienId: "", nama: j.nama, data: j.data })];
      $("pd-app").hidden = false;
      document.querySelector('[data-t="tim"]').hidden = true;
      $("pd-pilih-wrap").hidden = true; $("pd-tautan-card").hidden = true;
      renderBar(); go(location.hash.slice(1) || "pagi");
    } catch (e) { gerbangAtlet("Layanan tidak bisa dihubungi. Periksa koneksi lalu muat ulang halaman."); }
  }
  function siapkanAtlet(a) {
    a.data = a.data || {}; a.data.profile = a.data.profile || {}; a.data.days = a.data.days || {};
    const p = a.data.profile;
    if (!p.nama) p.nama = String(a.nama || "").split(" ")[0];
    if (!p.cabor && a.cabor) p.cabor = a.cabor;
    if (!p.sex && a.jk) p.sex = a.jk === "P" ? "P" : "L";
    if (!p.age && a.tglLahir) { const u = (Date.now() - Date.parse(a.tglLahir)) / 31557600000; if (isFinite(u)) p.age = u < 18 ? "remaja" : "dewasa"; }
    return a;
  }

  /* ---------- Gerbang ---------- */
  const kembali = "konsultasi/?kembali=pendampingan.html";
  function langkah(n) {
    const L = MK.GRATIS ? ["Masuk", "Profil", "Mulai gratis"] : ["Masuk", "Profil", "Ajukan langganan", "Persetujuan & bayar", "Mulai"];
    return `<ol class="uk-step">${L.map((t, i) => `<li class="${i < n ? "done" : i === n ? "on" : ""}"><span>${i < n ? "✓" : i + 1}</span>${t}</li>`).join("")}</ol>`;
  }
  function gerbang(k, pesan) {
    $("pd-promo").hidden = false; $("pd-app").hidden = true;
    const lg = st.lg || {};
    const q = st.tanya.slice(-1)[0];
    const form = (label) => `<form id="pd-ajukan" class="uk-ajukan" novalidate>
        <label for="pd-alasan">Siapa yang akan didampingi? <small>(opsional)</small></label>
        <textarea id="pd-alasan" rows="3" maxlength="800" placeholder="mis. Saya pelatih 8 atlet pencak silat menuju Porprov; atau saya atlet lari yang ingin memantau diri sendiri."></textarea>
        <button class="btn btn-primary" type="submit" id="pd-b-ajukan">${label}</button></form>`;
    const V = {
      segera: [0, "Layanan sedang diperbarui", "<p>Pendampingan Atlet akan aktif setelah pembaruan layanan selesai. Silakan coba lagi nanti.</p>"],
      galat: [0, "Layanan tidak bisa dihubungi", `<p>${esc(pesan || "Periksa koneksi internet lalu muat ulang halaman.")}</p>`],
      masuk: [0, "Masuk atau daftar akun", `<p>${MK.GRATIS ? `Gratis sampai ${MK.GRATIS}. ` : ""}Langganan terhubung ke akun klien Anda. Masuk dengan email (tanpa kata sandi), lengkapi profil, lalu kembali ke halaman ini.</p><a class="btn btn-primary" href="${kembali}">Masuk / daftar</a>`],
      profil: [1, "Lengkapi profil akun", `<p>Akun <b>${esc(st.email)}</b> belum memiliki profil. Isi profil singkat, lalu kembali ke sini. Pelatih dan ahli gizi dapat menambahkan atlet binaan di menu <b>Klien saya</b>.</p><a class="btn btn-primary" href="${kembali}">Lengkapi profil</a>`],
      belum: [2, `Ajukan langganan Pendampingan Atlet (${rp(lg.harga || 75000)}/bulan)`, `<p>Admin meninjau permintaan Anda dan mengirim instruksi pembayaran ke email. Langganan aktif 30 hari sejak disetujui.</p>${form("Ajukan langganan")}`],
      ditolak: [2, "Permintaan sebelumnya belum dapat dilayani", `${q && q.catatan ? `<p class="callout warn"><b>Catatan admin:</b> ${esc(q.catatan)}</p>` : ""}<p>Anda dapat mengajukan ulang dengan keterangan tambahan.</p>${form("Ajukan ulang")}`],
      habis: [2, "Langganan Anda sudah berakhir", `<p>Langganan berakhir pada <b>${esc(lg.berakhirTeks || lg.berakhir || "")}</b>. Data atlet Anda tetap tersimpan dan terbuka kembali begitu langganan diperpanjang.</p>${form(`Perpanjang ${rp(lg.harga || 75000)}`)}`],
      menunggu: [3, "Permintaan sedang ditinjau admin", `<p>Permintaan langganan Anda${q ? ` (${esc(String(q.dibuat).slice(0, 10))})` : ""} sudah diterima. Instruksi pembayaran dikirim ke email Anda begitu admin menyetujui. Halaman ini terbuka otomatis setelah aktif.</p><button type="button" class="btn btn-ghost btn-sm" id="pd-cek">Cek status lagi</button>`],
      "menunggu-bayar": [3, `Selesaikan pembayaran ${q && q.harga ? rp(q.harga) : rp(lg.harga || 75000)}`, `<p>Admin menyetujui langganan${q && q.paket ? ` (<b>${esc(q.paket)}</b>)` : ""}. Instruksi pembayaran juga dikirim ke email Anda. Setelah pembayaran dikonfirmasi, langganan aktif 30 hari.</p>${q && q.catatan ? `<p class="callout"><b>Catatan admin:</b> ${esc(q.catatan)}</p>` : ""}<a class="btn btn-primary" href="konsultasi/#u-lanjut">Bayar &amp; kirim bukti</a> <button type="button" class="btn btn-ghost btn-sm" id="pd-cek">Cek status lagi</button>`]
    };
    const v = V[k] || V.masuk;
    $("pd-gerbang").innerHTML = `${langkah(v[0])}<h2 class="uk-g-h">${v[1]}</h2>${v[2]}
      ${st.email ? `<p class="note uk-g-akun">Masuk sebagai <b>${esc(st.email)}</b> · <button type="button" class="adi-link" data-keluar>Keluar</button></p>` : ""}`;
    const fm = $("pd-ajukan"); if (fm) fm.addEventListener("submit", ajukan);
    const c = $("pd-cek"); if (c) c.addEventListener("click", () => { c.disabled = true; c.textContent = "Memeriksa…"; mulai(); });
  }
  function gerbangAtlet(pesan) {
    $("pd-promo").hidden = false; $("pd-app").hidden = true;
    document.querySelectorAll("#pd-promo > :not(:last-child)").forEach((e) => { e.hidden = true; });
    $("pd-gerbang").innerHTML = `<h2 class="uk-g-h" style="margin-top:0">Tautan isian tidak dapat dibuka</h2><p>${esc(pesan)}</p>`;
  }
  async function ajukan(e) {
    e.preventDefault();
    const b = $("pd-b-ajukan"), label = b.textContent; b.disabled = true; b.textContent = "Mengirim…";
    const p = st.profil || {}, alasan = $("pd-alasan").value.trim();
    const isi = `Mohon langganan Pendampingan Atlet 30 hari untuk ${p.nama || st.email}${p.peran && p.peran !== "atlet" ? ` (${p.peran})` : ""}${p.cabor ? `, cabang ${p.cabor}` : ""}.${alasan ? " Keterangan: " + alasan : ""}`;
    try {
      const j = await api({ aksi: "kons-tanya", token: st.token, topik: TOPIK, pertanyaan: isi });
      if (!j.ok) { MK.toast(j.pesan || "Gagal mengirim"); b.disabled = false; b.textContent = label; return; }
      MK.toast("Permintaan terkirim. Admin akan meninjau.");
      mulai();
    } catch (er) { MK.toast("Layanan tidak bisa dihubungi. Coba lagi."); b.disabled = false; b.textContent = label; }
  }
  async function keluar() {
    const t = baca(localStorage, INGAT_KEY);
    try { await api({ aksi: "kons-keluar", token: st.token, ingat: t ? t.token : "" }); } catch (e) { /* tetap keluar */ }
    try { sessionStorage.removeItem(SESI_KEY); localStorage.removeItem(INGAT_KEY); } catch (e) { /* abaikan */ }
    location.href = "pendampingan.html";
  }
  document.addEventListener("click", (e) => { if (e.target.closest("[data-keluar]")) keluar(); });

  /* ---------- Bar status langganan ---------- */
  function renderBar() {
    if (st.mode === "atlet") {
      $("pd-bar").innerHTML = `<div><b>Cek kesiapan harian · ${esc(A().nama)}</b><span class="note">${st.pelatih ? `Didampingi ${esc(st.pelatih)}. ` : ""}Data langsung terlihat oleh pelatih Anda.</span></div>`;
      return;
    }
    const lg = st.lg;
    const sisa = lg.tanpaBatas ? "Akses pengelola" : `Aktif sampai <b>${esc(lg.berakhirTeks)}</b> · ${lg.sisaHari} hari lagi`;
    const perp = lg.bolehPerpanjang ? `<button type="button" class="btn btn-primary btn-sm" id="pd-perpanjang">Perpanjang ${rp(lg.harga)}</button>` : lg.proses ? `<span class="pd-chip">Perpanjangan ${lg.proses === "menunggu-bayar" ? "menunggu pembayaran" : "sedang ditinjau"}</span>` : "";
    $("pd-bar").innerHTML = `<div><span class="pd-chip pd-chip-on">${lg.gratis ? "Akses gratis" : "Langganan aktif"}</span> <span class="note">${sisa}</span></div>
      <div class="pd-bar-act">${perp}${lg.proses === "menunggu-bayar" ? '<a class="btn btn-ghost btn-sm" href="konsultasi/#u-lanjut">Bayar</a>' : ""}<span class="note">${esc(st.email)}</span> <button type="button" class="adi-link" data-keluar>Keluar</button></div>`;
    const b = $("pd-perpanjang");
    if (b) b.addEventListener("click", async () => {
      b.disabled = true; b.textContent = "Mengirim…";
      try {
        const j = await api({ aksi: "kons-tanya", token: st.token, topik: TOPIK, pertanyaan: `Perpanjangan langganan Pendampingan Atlet 30 hari untuk ${(st.profil || {}).nama || st.email} (${st.atlet.length} atlet).` });
        if (!j.ok) { MK.toast(j.pesan || "Gagal mengirim"); b.disabled = false; b.textContent = `Perpanjang ${rp(lg.harga)}`; return; }
        MK.toast("Permintaan perpanjangan terkirim. Instruksi pembayaran dikirim lewat email.");
        lg.proses = "menunggu"; lg.bolehPerpanjang = false; renderBar();
      } catch (er) { MK.toast("Layanan tidak bisa dihubungi."); b.disabled = false; }
    });
  }

  /* ---------- Widget isian ---------- */
  function seg(id, from, to, colors) {
    const el = $(id); el.innerHTML = "";
    for (let v = from; v <= to; v++) {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = v; b.setAttribute("aria-pressed", "false");
      if (colors) { b.style.background = colors[v - from]; b.style.color = "#10223a"; }
      b.addEventListener("click", () => { sel[id] = v; [...el.children].forEach((c) => c.setAttribute("aria-pressed", String(c === b))); });
      el.appendChild(b);
    }
  }
  function setSeg(id, v) { sel[id] = v == null ? null : v; [...$(id).children].forEach((c) => c.setAttribute("aria-pressed", String(Number(c.textContent) === v))); }
  $("m-w").innerHTML = PD.W.map((w, i) => `<div class="pd-q">${w[0]}</div><div class="pd-seg" id="w${i}" style="--n:5"></div><div class="pd-ends"><span>1 · ${w[1]}</span><span>5 · ${w[2]}</span></div>`).join("");
  PD.W.forEach((_, i) => seg("w" + i, 1, 5));
  seg("s-urin", 1, 8, ["#fdfdf0", "#fbf8c9", "#f8f2a0", "#f3e57a", "#ecd35a", "#dfb83e", "#c99a2e", "#9c6b20"]);
  seg("s-haus", 1, 9); seg("s-rpe", 0, 10);
  $("m-tgl").value = today(); $("s-tgl").value = today();
  $("m-tgl").max = today(); $("s-tgl").max = today();

  /* ---------- Simpan ---------- */
  // Kirim hari yang berubah + hasil penilaiannya; server menggabungkan per tanggal.
  async function kirim(tanggal, profil) {
    const S = D(), ubah = {};
    const ks = new Set(tanggal.concat(tanggal.includes(today()) ? [] : [today()]));
    ks.forEach((k) => { const h = S.days[k]; ubah[k] = h ? Object.assign({}, h, { e: PD.ringkas(S, k) }) : null; if (h) h.e = ubah[k].e; });
    const p = st.mode === "atlet" ? { aksi: "kons-damping-atlet-simpan", t: tAtlet, ubah } : { aksi: "kons-damping-simpan", token: st.token, klienId: A().klienId, ubah };
    if (profil) p.profil = S.profile;
    try {
      const j = await api(p);
      if (!j.ok) return j.pesan || "Gagal menyimpan.";
      if (j.data) { A().data = siapkanAtlet({ data: j.data, nama: A().nama }).data; }
      A().diperbarui = j.diperbarui || A().diperbarui;
      return "";
    } catch (e) { return "Layanan tidak bisa dihubungi. Data belum tersimpan, coba lagi."; }
  }
  $("m-simpan").addEventListener("click", async () => {
    const k = $("m-tgl").value; if (!k) return;
    const w = PD.W.map((_, i) => (sel["w" + i] == null ? null : sel["w" + i]));
    if (w.filter(ok).length < 7) { $("m-msg").textContent = "Jawab ketujuh pertanyaan perasaan dulu."; return; }
    const S = D();
    const m = { rhr: num($("m-rhr").value), hrv: num($("m-hrv").value), tidur: $("m-tidur").value, bangun: $("m-bangun").value, urin: sel["s-urin"] == null ? null : sel["s-urin"], bm: num($("m-bm").value), haus: sel["s-haus"] == null ? null : sel["s-haus"], w, sick: $("m-sakit").checked, note: $("m-cat").value.slice(0, 300), at: new Date().toISOString() };
    S.days[k] = Object.assign(S.days[k] || {}, { m });
    const b = $("m-simpan"); b.disabled = true; $("m-msg").textContent = "Menyimpan…";
    const err = await kirim([k]);
    b.disabled = false; $("m-msg").textContent = err || "Tersimpan.";
    if (!err) { MK.toast("Cek pagi tersimpan"); go("hasil"); } else renderSemua();
  });
  $("s-simpan").addEventListener("click", async () => {
    const k = $("s-tgl").value, rpe = sel["s-rpe"], min = num($("s-min").value);
    if (!ok(rpe) || !ok(min) || min <= 0) { $("s-msg").textContent = "Pilih RPE dan isi durasi."; return; }
    const S = D(); S.days[k] = S.days[k] || {};
    S.days[k].s = [...(S.days[k].s || []), { rpe, min, type: $("s-jenis").value }].slice(-6);
    const b = $("s-simpan"); b.disabled = true; $("s-msg").textContent = "Menyimpan…";
    const err = await kirim([k]);
    b.disabled = false; $("s-msg").textContent = err || `Tersimpan: beban sesi ${f(rpe * min)} AU.`;
    if (!err) { setSeg("s-rpe", null); $("s-min").value = ""; }
    renderSemua();
  });
  $("s-list").addEventListener("click", async (e) => {
    const i = e.target.closest("[data-hapus]"); if (!i) return;
    const k = $("s-tgl").value, S = D();
    S.days[k].s.splice(Number(i.dataset.hapus), 1);
    if (!S.days[k].s.length && !S.days[k].m) delete S.days[k];
    i.disabled = true;
    const err = await kirim([k]); if (err) MK.toast(err);
    renderSemua();
  });
  $("p-simpan").addEventListener("click", async () => {
    const S = D();
    S.profile = { nama: $("p-nama").value.slice(0, 40), cabor: $("p-cabor").value.slice(0, 40), prof: $("p-prof").value, sex: $("p-sex").value, age: $("p-age").value, fase: $("p-fase").value, lim: num($("p-lim").value), wi: $("p-wi").value };
    $("p-msg").textContent = "Menyimpan…";
    const err = await kirim([], true);
    $("p-msg").textContent = err || "Profil tersimpan.";
    renderSemua();
  });
  $("p-prof").addEventListener("change", () => { $("p-kelas").hidden = !["kelas", "estetika"].includes($("p-prof").value); });

  /* ---------- Muat isian ke form ---------- */
  function muatPagi() {
    const k = $("m-tgl").value, h = D().days[k], m = (h && h.m) || {};
    $("m-rhr").value = m.rhr == null ? "" : m.rhr; $("m-hrv").value = m.hrv == null ? "" : m.hrv; $("m-bm").value = m.bm == null ? "" : m.bm;
    $("m-cat").value = m.note || ""; $("m-sakit").checked = !!m.sick;
    $("m-tidur").value = m.tidur || "22:00"; $("m-bangun").value = m.bangun || "05:30";
    setSeg("s-urin", m.urin); setSeg("s-haus", m.haus); PD.W.forEach((_, i) => setSeg("w" + i, m.w ? m.w[i] : null));
    $("m-msg").textContent = h && h.m ? "Sudah terisi. Ubah lalu simpan lagi bila perlu." : "";
  }
  function muatProfil() {
    const P = D().profile;
    $("p-nama").value = P.nama || ""; $("p-cabor").value = P.cabor || ""; $("p-prof").value = P.prof || "regu"; $("p-sex").value = P.sex || "L";
    $("p-age").value = P.age || "dewasa"; $("p-fase").value = P.fase || "umum"; $("p-lim").value = P.lim == null ? "" : P.lim; $("p-wi").value = P.wi || "";
    $("p-kelas").hidden = !["kelas", "estetika"].includes($("p-prof").value); $("p-msg").textContent = "";
  }
  $("m-tgl").addEventListener("change", muatPagi);
  $("s-tgl").addEventListener("change", renderSesi);

  /* ---------- Render ---------- */
  const pill = (z) => `<span class="pd-pill pd-${z}">${PD.ZN[z]}</span>`;
  const tglPendek = (k) => k.slice(8) + "/" + k.slice(5, 7);
  function renderStatus() {
    const S = D(), E = PD.evalDay(S, today());
    $("pd-dot").className = "pd-dot" + (E ? " pd-dot-" + E.st : "");
    $("pd-skor").textContent = E && E.score != null ? E.score : "–";
    $("pd-st-h").textContent = E ? `${PD.ZN[E.st]}: ${PD.JUDUL[E.st]}` : "Belum ada cek pagi hari ini";
    $("pd-st-s").textContent = E ? (E.nBase < 14 ? `Masa baseline ${Math.min(E.nBase, 14)}/14 hari. Penilaian personal makin akurat setiap hari.` : "Dibandingkan dengan kebiasaan atlet sendiri (28 hari terakhir).") : `${esc(S.profile.nama || A().nama)} belum mengisi. Mulai dari "Cek pagi".`;
  }
  function renderHasil() {
    const S = D(), d = today(), E = PD.evalDay(S, d);
    if (!E) { $("h-zona").innerHTML = '<p class="note">Isi cek pagi untuk melihat hasil hari ini.</p>'; $("h-saran").innerHTML = '<p class="note">Belum ada saran.</p>'; $("h-base").textContent = ""; }
    else {
      $("h-base").textContent = E.nBase < 7 ? `Baru ${E.nBase} hari data: sementara memakai standar umum. Penilaian personal mulai hari ke-8.` : "Zona = yang lebih buruk antara standar umum dan kebiasaan atlet sendiri.";
      $("h-zona").innerHTML = Object.keys(PD.DN).map((k) => E.Z[k]
        ? `<div class="pd-z"><i style="background:${COL[E.Z[k]]}"></i><div><b>${PD.DN[k]}</b><span>${esc(E.why[k] || "")}</span></div><em class="pd-t-${E.Z[k]}">${PD.ZN[E.Z[k]]}</em></div>`
        : `<div class="pd-z pd-z-kosong"><i></i><div><b>${PD.DN[k]}</b><span>Belum ada data</span></div><em></em></div>`).join("");
      $("h-saran").innerHTML = PD.saran(S, d, E).map((r) => `<div class="pd-rec pd-rec-${r[0]}">${r[1]}</div>`).join("");
    }
    const b = PD.berat(S, d);
    $("h-berat-wrap").hidden = !b;
    if (b) {
      let h = "";
      if (b.laju) h += `<div class="pd-rec pd-rec-${b.laju.z}"><b>Laju turun berat: ${f(b.laju.r, 2)}% per minggu</b>. ${b.laju.z === "G" ? "Aman (≤ 0,7%)." : b.laju.z === "Y" ? "Cukup cepat (0,7–1,4%): jaga protein dan karbohidrat ≥ 3 g/kg." : "Terlalu cepat (> 1,4%): risiko kehilangan otot dan energi rendah, temui ahli gizi."}</div>`;
      if (b.kelas) { const k = b.kelas; h += `<div class="pd-rec pd-rec-${k.z}"><b>${k.need <= 0 ? "Sudah di bawah batas kelas" : `Perlu turun ${f(k.need, 1)} kg (${f(k.pct, 1)}%)`}</b>${ok(k.left) ? ` · ${k.left} hari menuju timbang` : ""}${ok(k.wk) && k.need > 0 ? ` · butuh ${f(k.wk, 2)}% per minggu` : ""}. Hindari penurunan akut besar dalam 24 jam terakhir sebelum timbang.</div>`; }
      $("h-berat").innerHTML = h || '<p class="note">Butuh minimal 3 kali timbang pagi dalam 2 minggu berturut-turut, atau isi batas kelas di Profil atlet.</p>';
    }
  }
  function renderTren() {
    const S = D(), d = today();
    const days = [...Array(28)].map((_, i) => add(d, i - 27));
    $("t-bars").innerHTML = days.map((k) => { const e = PD.evalDay(S, k); return `<div title="${tglPendek(k)}: ${e ? "skor " + e.score : "tidak diisi"}" style="height:${e && ok(e.score) ? e.score : 3}%;background:${e ? COL[e.st] : "var(--line)"}"></div>`; }).join("");
    $("t-ax0").textContent = tglPendek(days[0]);
    const wk = [...Array(7)].map((_, i) => add(d, -i));
    $("t-minggu").innerHTML = '<thead><tr><th>Tanggal</th><th>Status</th><th class="n">Skor</th><th class="n">Nadi</th><th class="n">Tidur</th><th class="n">BB</th><th class="n">Beban</th></tr></thead><tbody>' +
      wk.map((k) => { const e = PD.evalDay(S, k), m = (S.days[k] || {}).m; return `<tr><td data-l="Tanggal">${tglPendek(k)}</td><td data-l="Status">${e ? pill(e.st) : "–"}</td><td class="n" data-l="Skor">${e && e.score != null ? e.score : "–"}</td><td class="n" data-l="Nadi">${f(m && m.rhr)}</td><td class="n" data-l="Tidur">${m ? f(PD.sleepH(m), 1) + " j" : "–"}</td><td class="n" data-l="BB">${f(m && m.bm, 1)}</td><td class="n" data-l="Beban">${f(PD.dayLoad(S, k))}</td></tr>`; }).join("") + "</tbody>";
  }
  function renderSesi() {
    const k = $("s-tgl").value, s = ((D().days[k] || {}).s) || [];
    $("s-list").innerHTML = s.length ? `<h3>Sesi tersimpan ${tglPendek(k)}</h3>` + s.map((x, i) => `<div class="pd-sesi"><span>${esc(x.type || "Sesi")} · RPE ${x.rpe} × ${x.min} menit = <b>${f(x.rpe * x.min)} AU</b></span><button type="button" class="btn btn-ghost btn-sm" data-hapus="${i}">Hapus</button></div>`).join("") : "";
  }
  function renderTautan() {
    if (st.mode === "atlet") return;
    const a = A(), url = a.tautan ? location.origin + location.pathname + "?t=" + a.tautan : "";
    const wa = (a.data.profile.nama || a.nama) ? `Halo ${a.data.profile.nama || a.nama}, ini tautan cek kesiapan harian dari saya. Isi cek pagi setiap bangun tidur (3 menit) dan cek latihan setelah sesi (1 menit): ${url}` : url;
    $("pd-tautan").innerHTML = url
      ? `<p class="note">Kirim tautan ini ke <b>${esc(a.nama)}</b>. Atlet mengisi dari HP tanpa akun; hasilnya langsung masuk ke dasbor Anda. Tautan berlaku selama langganan aktif.</p>
        <div class="pd-link"><input type="text" readonly value="${esc(url)}" aria-label="Tautan isian atlet" id="pd-url"><button type="button" class="btn btn-dark btn-sm" id="pd-salin">Salin</button><a class="btn btn-primary btn-sm" target="_blank" rel="noopener" href="https://wa.me/${esc(String((a.wa || "")).replace(/\D/g, ""))}?text=${encodeURIComponent(wa)}">Kirim via WhatsApp</a></div>
        <p class="note"><button type="button" class="adi-link" data-tautan="buat">Buat tautan baru</button> (tautan lama tidak berlaku) · <button type="button" class="adi-link" data-tautan="hapus">Matikan tautan</button></p>`
      : `<p class="note">Buat tautan pribadi agar <b>${esc(a.nama)}</b> bisa mengisi cek pagi dan cek latihan sendiri dari HP, tanpa akun. Anda tetap bisa mengisi atas nama atlet di halaman ini.</p><button type="button" class="btn btn-primary btn-sm" data-tautan="buat">Buat tautan isian</button>`;
  }
  $("pd-tautan").addEventListener("click", async (e) => {
    if (e.target.id === "pd-salin") { const v = $("pd-url").value; try { await navigator.clipboard.writeText(v); MK.toast("Tautan disalin"); } catch (er) { $("pd-url").select(); } return; }
    const b = e.target.closest("[data-tautan]"); if (!b) return;
    b.disabled = true;
    try {
      const j = await api({ aksi: "kons-damping-tautan", token: st.token, klienId: A().klienId, hapus: b.dataset.tautan === "hapus" });
      if (!j.ok) { MK.toast(j.pesan || "Gagal"); b.disabled = false; return; }
      A().tautan = j.tautan; renderTautan(); MK.toast(j.tautan ? "Tautan isian siap dibagikan" : "Tautan dimatikan");
    } catch (er) { MK.toast("Layanan tidak bisa dihubungi."); b.disabled = false; }
  });
  function renderTim() {
    const d = today();
    const rows = st.atlet.map((a, i) => {
      const S = a.data, e = PD.evalDay(S, d);
      const isi14 = [...Array(14)].filter((_, j) => (S.days[add(d, -j)] || {}).m).length;
      const akhir = Object.keys(S.days).filter((k) => S.days[k].m).sort().pop();
      const perhatian = e ? Object.keys(e.Z).filter((k) => e.Z[k] !== "G").map((k) => `${PD.DN[k]} ${PD.ZN[e.Z[k]].toLowerCase()}`) : [];
      return { i, a, e, isi14, akhir, perhatian };
    });
    const rk = (r) => (r.e ? { R: 3, Y: 2, G: 1 }[r.e.st] : 0);
    rows.sort((x, y) => rk(y) - rk(x) || x.a.nama.localeCompare(y.a.nama));
    const n = (z) => rows.filter((r) => r.e && r.e.st === z).length;
    const sudah = rows.filter((r) => r.e).length;
    $("pd-kpi").innerHTML = [[st.atlet.length, "atlet didampingi"], [`${sudah}/${rows.length}`, "sudah cek pagi hari ini"], [n("R"), "status merah", "R"], [n("Y"), "status kuning", "Y"]]
      .map((k) => `<div class="card pd-kpi-i${k[2] ? " pd-kpi-" + k[2] : ""}"><b>${k[0]}</b><span>${k[1]}</span></div>`).join("");
    $("pd-tim-info").textContent = "Urutan: merah di atas, lalu kuning, hijau, dan yang belum mengisi. Klik nama atlet untuk membuka.";
    $("pd-tim").innerHTML = '<thead><tr><th>Atlet</th><th>Status</th><th class="n">Skor</th><th>Perlu perhatian</th><th class="n">Kepatuhan 14 hari</th><th>Terakhir isi</th><th>Tautan</th></tr></thead><tbody>' +
      rows.map((r) => `<tr><td data-l="Atlet"><button type="button" class="adi-link" data-buka="${r.i}"><b>${esc(r.a.nama)}</b></button>${r.a.data.profile.cabor || r.a.cabor ? `<br><small class="note">${esc(r.a.data.profile.cabor || r.a.cabor)}</small>` : ""}</td>
        <td data-l="Status">${r.e ? pill(r.e.st) : '<span class="note">belum isi</span>'}</td><td class="n" data-l="Skor">${r.e && r.e.score != null ? r.e.score : "–"}</td>
        <td data-l="Perhatian">${r.e && r.e.sick ? '<b class="pd-t-R">Lapor sakit/cedera</b> ' : ""}${esc(r.perhatian.join(", ")) || "–"}</td>
        <td class="n" data-l="Kepatuhan"><span class="pd-patuh${r.isi14 < 8 ? " pd-patuh-rendah" : ""}">${Math.round(r.isi14 / 14 * 100)}%</span></td>
        <td data-l="Terakhir isi">${r.akhir ? tglPendek(r.akhir) : "–"}</td><td data-l="Tautan">${r.a.tautan ? "Aktif" : `<button type="button" class="adi-link" data-buka="${r.i}" data-ke="profil">Buat</button>`}</td></tr>`).join("") + "</tbody>";
    const peran = (st.profil || {}).peran;
    $("pd-tim-tambah").innerHTML = peran && peran !== "atlet"
      ? 'Tambah atlet binaan di <a href="klien.html">Klien saya</a>, lalu muat ulang halaman ini.'
      : 'Anda terdaftar sebagai atlet, jadi yang dipantau adalah diri Anda sendiri. Pelatih atau ahli gizi dapat menambahkan atlet binaan lewat <a href="klien.html">halaman pelatih dan ahli gizi</a>.';
  }
  $("pd-tim").addEventListener("click", (e) => {
    const b = e.target.closest("[data-buka]"); if (!b) return;
    st.cur = Number(b.dataset.buka); $("pd-atlet").value = String(st.cur); go(b.dataset.ke || "hasil");
  });
  function isiPilihan() {
    $("pd-atlet").innerHTML = st.atlet.map((a, i) => `<option value="${i}">${esc(a.nama)}${a.klienId ? "" : st.atlet.length > 1 ? " (saya)" : ""}</option>`).join("");
    $("pd-pilih-wrap").hidden = st.atlet.length < 2;
  }
  $("pd-atlet").addEventListener("change", () => { st.cur = Number($("pd-atlet").value); if (st.tab === "tim") go("hasil"); else renderSemua(); });
  function renderSemua() {
    renderStatus(); muatPagi(); renderSesi(); muatProfil(); renderTautan();
    if (st.tab === "hasil") renderHasil();
    if (st.tab === "tren") renderTren();
    if (st.tab === "tim") renderTim();
  }

  /* ---------- Tab ---------- */
  const TABS = ["tim", "pagi", "latihan", "hasil", "tren", "profil"];
  function go(t) {
    if (!TABS.includes(t) || (t === "tim" && st.mode === "atlet")) t = "pagi";
    st.tab = t;
    document.querySelectorAll("#pd-tabs button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.t === t)));
    TABS.forEach((x) => { $("pd-p-" + x).hidden = x !== t; });
    document.querySelector(".pd-status").hidden = t === "tim";
    try { history.replaceState(null, "", location.search + "#" + t); } catch (e) { /* abaikan */ }
    renderSemua();
  }
  $("pd-tabs").addEventListener("click", (e) => { const b = e.target.closest("button[data-t]"); if (b) go(b.dataset.t); });

  /* ---------- CSV ---------- */
  $("t-csv").addEventListener("click", () => {
    const S = D();
    const h = ["tanggal", "nadi", "hrv", "tidur_jam", "urin", "bb", "haus", "segar", "kualitas_tidur", "otot", "stres", "mood", "siap", "tenang", "sakit", "beban_AU", "status", "skor", "catatan"];
    const q = (v) => { const s = String(v == null ? "" : v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    const rows = Object.keys(S.days).sort().map((k) => {
      const m = S.days[k].m || {}, e = PD.evalDay(S, k), sl = PD.sleepH(m);
      return [k, m.rhr, m.hrv, ok(sl) ? sl.toFixed(1) : "", m.urin, m.bm, m.haus, ...(m.w || Array(7).fill("")), m.sick ? 1 : 0, PD.dayLoad(S, k), e ? PD.ZN[e.st] : "", e ? e.score : "", m.note].map(q).join(",");
    });
    const blob = new Blob(["﻿" + [h.join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = `kesiapan-${(S.profile.nama || A().nama || "atlet").replace(/[^\w-]+/g, "-").toLowerCase()}-${today()}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
  });

  mulai();
});
