/* Kalkulator terbuka: gizi atlet dan periodisasi, tanpa akun. Data hanya diolah di perangkat.
   Gizi: versi ringkas dari energiCore() di gizi.js (Kemenkes RI 2021/2022, IOM 2005, ACSM 2016). Bila tabel di sana berubah, ubah juga di sini.
   Periodisasi: memakai build() dan data dari assets/siklusjuara. */
(function () {
  const el = (i) => document.getElementById(i), fmt = (n, d = 0) => Number(n).toLocaleString("id-ID", { maximumFractionDigits: d }), jepit = (x, a, b) => Math.min(b, Math.max(a, x));
  const CB = [["sepakbola", "Sepak bola atau futsal", "permainan", "permainan", [7, 8, 10]], ["basket", "Bola basket", "permainan", "permainan", [6, 6.5, 8]], ["voli", "Bola voli", "permainan", "permainan", [4, 6, 8]], ["bulutangkis", "Bulu tangkis", "permainan", "permainan", [5.5, 7, 8]], ["tenis", "Tenis lapangan", "permainan", "permainan", [5, 7.3, 8]], ["padel", "Padel", "permainan", "permainan", [4.5, 6, 7.5]], ["tenismeja", "Tenis meja", "permainan", "permainan", [3.5, 4, 5]], ["takraw", "Sepak takraw", "permainan", "permainan", [5, 7, 8]], ["hoki", "Hoki atau rugbi", "permainan", "permainan", [6, 7.8, 8.3]], ["beladiri", "Bela diri (silat, taekwondo, karate, judo)", "permainan", "beladiri", [5.3, 7.8, 10.3]], ["tinju", "Tinju", "power", "beladiri", [5.5, 7.8, 12.8]], ["sprint", "Lari sprint 100–400 m", "sprint", "terukur", [5, 8, 10]], ["lompat", "Lompat dan lempar", "power", "terukur", [4, 5, 6]], ["larijauh", "Lari jarak menengah, jauh, maraton", "endurance", "terukur", [8.3, 9.8, 11.8]], ["sepeda", "Balap sepeda", "endurance", "terukur", [6.8, 8, 10]], ["renangjauh", "Renang di atas 400 m", "endurance", "terukur", [5.8, 8.3, 9.8]], ["renangsprint", "Renang 50–200 m", "sprint", "terukur", [5.8, 8.3, 9.8]], ["dayung", "Dayung", "endurance", "terukur", [4.8, 7, 8.5]], ["angkatbesi", "Angkat besi atau angkat berat", "power", "terukur", [3.5, 5, 6]], ["senam", "Senam", "power", "konsentrasi", [3, 3.8, 5.5]], ["panahan", "Panahan atau menembak", "ringan", "akurasi", [2.5, 3.5, 4.3]], ["hyrox", "HYROX", "permainan", null, [6, 7.5, 9.5]], ["gym", "Latihan beban untuk kebugaran", "ringan", null, [3.5, 5, 6]], ["kebugaran", "Kebugaran umum, jogging, senam", "ringan", null, [4, 6, 8]]];

  /* aktivitas harian cukup aktif (1,4), fase persiapan, berat badan dipertahankan */
  function gizi(q) {
    const R = window.MKRumus, c = CB.find((x) => x[0] === q.cb) || CB[0], H = q.tb / 100, a = q.sesi ? R.latihan(q.sesi) : null, met = c[4][q.it || 0];
    const dPAL = a ? a.reduce((n, s) => n + (R.metSesi(s, c[4]) - 1) * (1.15 / .9) * s.dur / 1440, 0) : (met - 1) * (1.15 / .9) * q.dur / 1440, pa = R.pa(q.jk, 1.4 + dPAL);
    const imt = q.bb / (H * H), bbi = (q.tb - 100) * ((q.jk === "L" && q.tb < 160) || (q.jk === "P" && q.tb < 150) ? 1 : .9), berotot = q.lemak && q.lemak < (q.jk === "L" ? 25 : 32), W = imt > 25 && bbi < q.bb && !berotot ? bbi : q.bb; /* IMT tinggi karena otot: pakai berat sebenarnya */
    const E = q.jk === "L" ? 662 - 9.53 * q.us + pa * (15.91 * W + 539.6 * H) : 354 - 6.91 * q.us + pa * (9.36 * W + 726 * H);
    const L = jepit((q.dur || 0) / 60 * [.6, 1, 1.4][q.it || 0] / 4, 0, 1), m = R.makro({ E, W, kel: c[2], dur: q.dur, L, sesi: q.sesi });
    return { E, K: m.K, P: m.P, F: m.F, W, imt, nama: c[1] };
  }
  window.MKHitung = { gizi, CB };
  const WADAH = el("kalk"); if (!WADAH) return;
  WADAH.innerHTML = `<div id="ktab" role="tablist" aria-label="Pilih kalkulator"><button role="tab" id="t-gizi" aria-controls="k-gizi" aria-selected="true">Gizi</button><button role="tab" id="t-periodisasi" aria-controls="k-periodisasi" aria-selected="false">Periodisasi</button><button role="tab" id="t-zona" aria-controls="k-zona" aria-selected="false">Zona Latihan</button></div>
<div class="kp" id="k-gizi" role="tabpanel" aria-labelledby="t-gizi"><form class="ki" id="kg" onsubmit="return false" autocomplete="off">
<div><span class="kl" id="l-g-jk">Jenis kelamin</span><div class="kc" id="g-jk" data-v="L" role="group" aria-labelledby="l-g-jk"><button type="button" data-v="L" aria-pressed="true">Laki-laki</button><button type="button" data-v="P" aria-pressed="false">Perempuan</button></div></div>
<div class="k3"><label>Berat, kg<input id="g-bb" inputmode="decimal" value="62" maxlength="5"></label><label>Tinggi, cm<input id="g-tb" inputmode="decimal" value="170" maxlength="5"></label><label>Usia<input id="g-us" inputmode="numeric" value="22" maxlength="2"></label></div>
<label>Cabang olahraga<select id="g-cb"></select></label>
<div><span class="kl" id="l-g-m">Hitung untuk</span><div class="kc" id="g-m" data-v="hari" role="group" aria-labelledby="l-g-m"><button type="button" data-v="hari" aria-pressed="true">Satu hari</button><button type="button" data-v="jenis" aria-pressed="false">Pilih jenis latihan</button><button type="button" data-v="minggu" aria-pressed="false">Seminggu</button></div></div><div id="g-hari" class="kih"><div><span class="kl" id="l-g-dur">Lama latihan hari ini</span><div class="kc" id="g-dur" data-v="90" role="group" aria-labelledby="l-g-dur"><button type="button" data-v="0" aria-pressed="false">Istirahat</button><button type="button" data-v="45" aria-pressed="false">45 menit</button><button type="button" data-v="60" aria-pressed="false">60</button><button type="button" data-v="90" aria-pressed="true">90</button><button type="button" data-v="120" aria-pressed="false">120</button><button type="button" data-v="180" aria-pressed="false">180</button></div></div>
<div><span class="kl" id="l-g-it">Seberapa berat?</span><div class="kc" id="g-it" data-v="1" role="group" aria-labelledby="l-g-it"><button type="button" data-v="0" aria-pressed="false">Ringan</button><button type="button" data-v="1" aria-pressed="true">Sedang</button><button type="button" data-v="2" aria-pressed="false">Berat</button></div></div></div><div id="g-jenis" hidden></div><div id="g-minggu" hidden></div>
</form><div class="kr" id="g-hasil" aria-live="polite"></div></div>
<div class="kp" id="k-periodisasi" role="tabpanel" aria-labelledby="t-periodisasi" hidden><form class="ki" onsubmit="return false" autocomplete="off">
<label>Cabang olahraga<select id="p-cb"></select></label>
<div><div><span class="kl" id="l-p-w">Kapan lombanya?</span><div class="kc" id="p-w" data-v="16" role="group" aria-labelledby="l-p-w"><button type="button" data-v="8" aria-pressed="false">2 bulan lagi</button><button type="button" data-v="16" aria-pressed="true">4 bulan</button><button type="button" data-v="26" aria-pressed="false">6 bulan</button><button type="button" data-v="40" aria-pressed="false">9 bulan</button></div></div><label style="margin-top:14px">Atau pilih tanggal<input type="date" id="p-d"></label></div>
<div><span class="kl" id="l-p-lv">Seberapa rutin latihannya?</span><div class="kc" id="p-lv" data-v="menengah" role="group" aria-labelledby="l-p-lv"><button type="button" data-v="pemula" aria-pressed="false">Baru mulai</button><button type="button" data-v="menengah" aria-pressed="true">Sudah rutin</button><button type="button" data-v="elite" aria-pressed="false">Atlet prestasi</button></div></div>
<div><span class="kl" id="l-p-hr">Berapa hari latihan seminggu?</span><div class="kc" id="p-hr" data-v="5" role="group" aria-labelledby="l-p-hr"><button type="button" data-v="3" aria-pressed="false">3</button><button type="button" data-v="4" aria-pressed="false">4</button><button type="button" data-v="5" aria-pressed="true">5</button><button type="button" data-v="6" aria-pressed="false">6</button></div></div>
</form><div class="kr" id="p-hasil" aria-live="polite"></div></div>
<div class="kp" id="k-zona" role="tabpanel" aria-labelledby="t-zona" hidden><form class="ki" onsubmit="return false" autocomplete="off">
<div class="k2"><label>Usia<input id="z-us" inputmode="numeric" value="25" maxlength="2"></label><label>Denyut istirahat<input id="z-ist" inputmode="numeric" value="60" maxlength="3"></label></div>
<p class="kbantu">Hitung denyut nadi di pergelangan tangan selama 30 detik saat baru bangun tidur, lalu kalikan dua.</p>
<div><span class="kl" id="l-z-t">Tujuan latihan hari ini</span><div class="kc" id="z-t" data-v="1" role="group" aria-labelledby="l-z-t"><button type="button" data-v="0" aria-pressed="false">Pemulihan</button><button type="button" data-v="1" aria-pressed="true">Daya tahan</button><button type="button" data-v="2" aria-pressed="false">Tempo</button><button type="button" data-v="3" aria-pressed="false">Interval</button></div></div>
</form><div class="kr" id="z-hasil" aria-live="polite"></div></div>
<button type="button" id="kmini" hidden></button>
<section class="kak" id="akun" aria-labelledby="ka-h"></section>`;

  /* ---------- pilihan bertombol ---------- */
  document.querySelectorAll(".kc").forEach((g) => g.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; g.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); g.dataset.v = b.dataset.v; (g.closest("#kg") ? tampilGizi : g.closest("#k-zona") ? tampilZona : tampilPer)(1); }));
  const angka = (i) => { const v = parseFloat(String(el(i).value).replace(",", ".")); return isFinite(v) ? v : 0; };
  let ubahG = false, ubahP = false, ubahZ = false, HG = null, HP = null, HZ = null;
  const mini = (t) => { MINI[AKTIF] = t; el("kmini").innerHTML = t ? `<span>${t}</span><b>Lihat hasil</b>` : ""; }, MINI = {}; let AKTIF = "gizi";
  WADAH.addEventListener("focusin", (e) => { if (e.target.matches("input[inputmode]")) setTimeout(() => e.target.select(), 0); });
  el("g-cb").innerHTML = CB.map((c) => `<option value="${c[0]}">${c[1]}</option>`).join(""); el("g-cb").value = "bulutangkis";
  const KARTU = {}, tombolKartu = (k, isi) => { KARTU[k] = isi; return `<button type="button" class="kb kkr" data-kartu="${k}">Unduh untuk Story atau feed</button>`; };
  WADAH.addEventListener("click", (e) => { const b = e.target.closest("[data-kartu]"); if (b) window.MKKartu.buka(KARTU[b.dataset.kartu]); });

  /* kebutuhan sehari dalam satuan penukar */
  WADAH.addEventListener("click", (e) => { if (e.target.closest("[data-mj]")) { el("g-m").querySelector("[data-v=jenis]").click(); el("g-m").scrollIntoView({ block: "center" }); } if (e.target.closest("[data-mg]")) { el("g-m").querySelector("[data-v=minggu]").click(); el("g-m").scrollIntoView({ block: "center" }); } });
  const komposisi = (r) => { const M = window.MKMenu, k = M.komposisi({ K: r.K, P: r.P, F: r.F }), B = (g, n, x) => `<li><b>${n}</b><b>${M.angka(k[g])} penukar</b><small>${x}</small></li>`;
    return `<div class="kkom"><h4>Komposisi makanan sehari</h4><p class="kn">Dalam satuan penukar, supaya mudah ditukar dengan bahan setara.</p><ul>${B("karbo", "Karbohidrat", "1 = nasi ¾ gelas, roti 3 iris, atau kentang 2 biji sedang")}${B("hewani", "Lauk hewani", "1 = ayam atau ikan 1 potong sedang, atau telur 1 butir")}${B("nabati", "Lauk nabati", "1 = tempe 2 potong sedang atau tahu 1 biji besar")}${B("sayur", "Sayur", "1 = 1 gelas sayur matang")}${B("buah", "Buah", "1 = pisang 1 buah atau pepaya 1 potong besar")}${B("susu", "Susu", "1 = 1 gelas")}${B("lemak", "Sumber lemak", "1 = minyak 1 sdt, alpukat ½ buah, atau kacang tanah 2 sdm")}</ul></div>`; };
  WADAH.addEventListener("click", (e) => { if (!e.target.closest("[data-menu]") || !HG || !(ubahG || (HG.minggu && ubahJ) || (HG.q.sesi && ubahH))) return; try { sessionStorage.setItem("mk-menu-q", JSON.stringify(HG.q)); } catch (x) { /* tanpa penyimpanan */ } });

  /* ---------- seminggu ---------- */
  let JM = null, ubahJ = false; const simpanJ = () => { try { localStorage.setItem("mk-jadwal", JSON.stringify(JM)); } catch (e) { /* tanpa penyimpanan */ } };
  const bukaJ = () => { if (!JM) { try { JM = JSON.parse(localStorage.getItem("mk-jadwal")); ubahJ = true; } catch (e) { JM = null; } if (!window.MKJadwal.sah(JM)) { JM = window.MKJadwal.contoh(); ubahJ = false; } } el("g-minggu").innerHTML = window.MKJadwal.html(JM); };
  ["change", "click"].forEach((n) => el("g-minggu").addEventListener(n, (e) => { if (window.MKJadwal.ubah(JM, e)) { ubahJ = true; simpanJ(); bukaJ(); tampilGizi(1); } }));
  /* ---------- satu hari menurut jenis latihan, sampai tiga sesi ---------- */
  let J1 = null, ubahH = false; const bukaH = () => { if (!J1) { try { J1 = JSON.parse(localStorage.getItem("mk-hari")); } catch (e) { J1 = null; } ubahH = window.MKJadwal.sahH(J1); if (!ubahH) J1 = window.MKJadwal.CH.dua[1](); } el("g-jenis").innerHTML = window.MKJadwal.htmlHari(J1); };
  ["change", "click"].forEach((n) => el("g-jenis").addEventListener(n, (e) => { const A = [J1]; if (J1 && window.MKJadwal.ubah(A, e)) { J1 = A[0]; ubahH = true; try { localStorage.setItem("mk-hari", JSON.stringify(J1)); } catch (x) { /* tanpa penyimpanan */ } bukaH(); tampilGizi(1); } }));
  /* tambahan energi tiap sesi, dihitung bertahap dari hari tanpa latihan */
  const urai = (q, S) => { const a = window.MKRumus.latihan(S), g = (n) => gizi({ ...q, dur: 0, it: 0, sesi: a.slice(0, n) }), z = zona(q.us, +el("z-ist").value || 65).z; return { dasar: g(0), sesi: a.map((s, i) => ({ s, T: window.MKRumus.TIPE[s.t], x: g(i + 1).E - g(i).E, z: z[s.it] })), total: g(a.length) }; };
  /* pisahkan energi harian (tubuh dan kegiatan) dari energi latihan; selisih dihitung dari angka yang tampil supaya jumlahnya pas */
  const rinciE = (q, E, n, x) => { const b = (v) => Math.round(v / 10) * 10, d = b(gizi({ ...q, dur: 0, it: 0, sesi: undefined }).E); return `<ol class="kur kue"><li><b>Kebutuhan harian</b><span>Tubuh dan kegiatan sehari-hari</span><em>${fmt(d)} kkal</em></li>${n ? `<li><b>${n}</b><span>${x}</span><em>+${fmt(b(E) - d)} kkal</em></li>` : ""}</ol>${n ? "" : '<p class="kn">Hari ini tanpa latihan, jadi seluruh energinya untuk kebutuhan harian.</p>'}`; };
  function tampilJenis(q, o) {
    const J = window.MKJadwal, u = urai(q, J1), r = u.total, d = u.dasar, WK = Object.fromEntries(J.WK), p10 = (x) => fmt(Math.round(x / 10) * 10), dur = u.sesi.reduce((a, x) => a + x.s.dur, 0), it = u.sesi.reduce((a, x) => Math.max(a, x.s.it), 0);
    HG = { q: { ...q, dur, it, sesi: J1 }, r, label: J.label(J1) }; MINI.gizi = `${p10(r.E)} kkal, ${fmt(r.K)} g karbo`; if (AKTIF === "gizi") mini(MINI.gizi);
    o.innerHTML = `<p class="kt">${ubahG || ubahH ? "Hasil Anda" : "Contoh hasil. Ganti dengan latihan dan data Anda."}</p><h3>${J.pendek(J1)}</h3><p class="ke"><b>${p10(r.E)}</b> kkal per hari</p>
      <ol class="kur"><li><b>Kebutuhan harian</b><span>Tubuh dan kegiatan sehari-hari</span><em>${p10(d.E)}</em></li>${u.sesi.map((x) => `<li style="--w:${x.T.c}"><b>${x.T.n}, ${x.s.dur} menit</b><span>${J1.length > 1 ? WK[x.s.w || "sore"] + ". " : ""}Zona ${J.IT[x.s.it].toLowerCase()}, sekitar ${x.z[0]}–${x.z[1]} denyut per menit</span><em>+${p10(x.x)}</em></li>`).join("")}</ol>
      <div class="kz">${[["k", "Karbohidrat", r.K, d.K], ["p", "Protein", r.P, d.P], ["l", "Lemak", r.F, d.F]].map((x) => `<div class="${x[0]}"><span>${x[1]}</span><b>${fmt(x[2])} g</b><small>${fmt(x[2] / r.W, 1)} g/kg</small></div>`).join("")}</div>
      ${u.sesi.length ? `<p class="kn">Dibanding hari libur, karbohidratnya ${r.K > d.K ? "naik" : "turun"} ${fmt(Math.abs(r.K - d.K))} g, setara sekitar ${fmt(Math.abs(r.K - d.K) / 40, 1)} porsi nasi 100 g.${J1.length > 1 ? " Makan di antara dua sesi penting untuk memulihkan tenaga." : ""}</p>` : ""}
      <p class="kn">Denyut dihitung dari usia${el("z-ist").value ? " dan denyut istirahat di tab Zona Latihan" : " dan denyut istirahat 65"}. Tanda termudah tetap cara bicara: bisa bernyanyi, bisa mengobrol, atau hanya beberapa kata.</p>
      ${r.imt < 18.5 ? '<p class="kw">Berat badan Anda tergolong rendah untuk tinggi ini. Bicarakan dengan ahli gizi sebelum menambah latihan.</p>' : ""}${r.W < q.bb ? '<p class="kn">Perhitungan memakai berat badan acuan karena IMT di atas 25, sesuai panduan Kemenkes.</p>' : ""}
      ${window.MKMenu ? komposisi(r) : ""}<div class="kact"><a class="kb u" href="menu.html" data-menu>Susun menu hari ini</a><button type="button" class="kb" data-simpan>Simpan hasil</button></div>
      ${tombolKartu("gizi", { berkas: "gizi-latihan", jenis: "gizi", warna: "o", label: J.label(J1), judul: "Kebutuhan gizi saya", makro: { K: r.K, P: r.P, F: r.F }, kkal: r.E, bb: r.W, catatan: u.sesi.length ? `Latihannya menambah sekitar ${p10(r.E - d.E)} kkal. Karbohidratnya setara ${fmt(r.K / 40)} porsi nasi 100 g, dibagi ke semua waktu makan.` : "Hari libur tetap perlu makan cukup untuk pulih.", ajak: "Hitung latihanmu, gratis", cabor: "" })}`;
    if (ubahG || ubahH) window.mkTrack?.("kalkulator_gizi");
  }
  /* dipakai blok contoh: isi kalkulator dengan latihan pada contoh */
  window.MKHitung.urai = urai; window.MKHitung.pakai = (S) => { J1 = JSON.parse(JSON.stringify(S)); ubahH = true; try { localStorage.setItem("mk-hari", JSON.stringify(J1)); } catch (e) { /* tanpa penyimpanan */ } el("t-gizi").click(); el("g-m").querySelector("[data-v=jenis]").click(); bukaH(); tampilGizi(1); el("g-m").scrollIntoView({ block: "center" }); };

  function tampilMinggu(q, o) {
    const J = window.MKJadwal, T = window.MKRumus.TIPE, R = JM.map((s, i) => { const g = gizi({ ...q, dur: 0, it: 0, sesi: s }); return { h: J.HR[i], l: J.pendek(s), t: J.label(s), c: T[window.MKRumus.utama(s)].c, ...g }; }), rt = (k) => R.reduce((a, x) => a + x[k], 0) / 7, mx = Math.max(...R.map((x) => x.K)), hi = R.reduce((a, x) => x.K > a.K ? x : a), lo = R.reduce((a, x) => x.K < a.K ? x : a);
    HG = { q: { ...q, jad: JM }, r: { ...R[0], E: rt("E"), K: rt("K"), P: rt("P"), F: rt("F") }, minggu: R }; MINI.gizi = `Rata-rata ${fmt(Math.round(rt("E") / 10) * 10)} kkal`; if (AKTIF === "gizi") mini(MINI.gizi);
    o.innerHTML = `<p class="kt">${ubahG || ubahJ ? "Kebutuhan minggu Anda" : "Contoh minggu. Ganti dengan data dan latihan Anda."}</p><h3>Rata-rata per hari</h3><p class="ke"><b>${fmt(Math.round(rt("E") / 10) * 10)}</b> kkal</p>
      ${rinciE(q, rt("E"), R.some((x) => x.l !== "Libur") ? "Latihan" : "", "Rata-rata dari latihan seminggu")}
      <div class="kz"><div class="k"><span>Karbohidrat</span><b>${fmt(rt("K"))} g</b></div><div class="p"><span>Protein</span><b>${fmt(rt("P"))} g</b></div><div class="l"><span>Lemak</span><b>${fmt(rt("F"))} g</b></div></div>
      <ol class="kmg">${R.map((x) => `<li style="--w:${x.c}"><div><b>${x.h}</b><span>${x.t}</span></div><i><em style="width:${100 * x.K / mx}%"></em></i><p><b>${fmt(Math.round(x.E / 10) * 10)} kkal</b><span>Karbohidrat ${fmt(x.K)} g, protein ${fmt(x.P)} g, lemak ${fmt(x.F)} g</span></p></li>`).join("")}</ol>
      <p class="kn">Hari ${hi.h} perlu ${fmt(hi.K - lo.K)} g karbohidrat lebih banyak daripada ${lo.h}, setara sekitar ${fmt((hi.K - lo.K) / 40)} porsi nasi.</p>${R[0].imt < 18.5 ? '<p class="kw">Berat badan Anda tergolong rendah untuk tinggi ini. Bicarakan dengan ahli gizi sebelum menambah latihan.</p>' : ""}
      <div class="kact"><a class="kb u" href="menu.html" data-menu>Susun menu sesuai latihan</a><button type="button" class="kb" data-simpan>Simpan hasil</button></div>
      ${tombolKartu("gizi", { berkas: "gizi-seminggu", jenis: "minggu", warna: "b", label: "Kebutuhan karbohidrat dan protein", judul: "Minggu latihan saya", minggu: R.map((x) => ({ h: x.h, l: x.l, c: x.c, K: x.K, P: x.P, E: x.E })), ajak: "Hitung minggumu, gratis", cabor: R[0].nama })}`;
    if (ubahG || ubahJ) window.mkTrack?.("kalkulator_gizi");
  }

  function tampilGizi(u) {
    if (u) ubahG = true; HG = null; if (u) mini(""); const o = el("g-hasil"), q = { jk: el("g-jk").dataset.v, bb: angka("g-bb"), tb: angka("g-tb"), us: angka("g-us"), cb: el("g-cb").value, dur: +el("g-dur").dataset.v, it: +el("g-it").dataset.v, lemak: window.MKData?.lemak()?.v };
    const pesan = (h, p, x = "") => { o.innerHTML = `<h3>${h}</h3><p>${p}</p>${x}`; };
    if (!q.bb || !q.tb || !q.us) return pesan("Lengkapi data tubuh", "Isi berat badan, tinggi badan, dan usia. Hasilnya langsung muncul di sini.");
    if (q.us < 18) return pesan("Untuk usia di bawah 18 tahun", "Tubuh anak dan remaja masih tumbuh, jadi kebutuhannya dihitung bersama ahli gizi dan orang tua. Jangan mengurangi porsi makan anak.", '<div class="kact"><a class="kb u" href="konsultasi/">Isi data bersama orang tua</a><a class="kb" href="#periodisasi">Coba kalkulator periodisasi</a></div>');
    if (q.bb < 30 || q.bb > 250 || q.tb < 130 || q.tb > 230 || q.us > 90) return pesan("Periksa lagi angkanya", "Berat 30–250 kg, tinggi 130–230 cm, usia 18–90 tahun.");
    const mo = el("g-m").dataset.v, mg = mo === "minggu"; el("g-hari").hidden = mo !== "hari"; el("g-jenis").hidden = mo !== "jenis"; el("g-minggu").hidden = !mg; if (mo === "jenis") { if (!J1) bukaH(); return tampilJenis(q, o); } if (mg) { if (!JM) bukaJ(); return tampilMinggu(q, o); }
    const r = gizi(q); HG = { q, r }; const t = r.E, bagian = [["Karbohidrat", r.K, 4 * r.K / t, "k", "Untuk latihan"], ["Protein", r.P, 4 * r.P / t, "p", "Untuk otot"], ["Lemak", r.F, 9 * r.F / t, "l", "Untuk hormon"]];
    const H = [["Istirahat", 0, 0], ["Berat 150 menit", 150, 2]].map((h) => [h[0], gizi({ ...q, dur: h[1], it: h[2] }).K]), mx = Math.max(...H.map((h) => h[1]));
    const kk = r.K / r.W, kp = r.P / r.W, id = "gizi-" + [q.jk, q.bb, q.tb, q.us, q.cb, q.dur, q.it].join("-").replace(/[^\w-]/g, "_");
    const kat = r.imt < 18.5 ? "kurang" : r.imt <= 25 ? "normal" : r.imt <= 27 ? "sedikit di atas normal" : "di atas normal"; MINI.gizi = `${fmt(Math.round(t / 10) * 10)} kkal, ${fmt(r.K)} g karbo`; if (AKTIF === "gizi") mini(MINI.gizi);
    o.innerHTML = `<p class="kt">${ubahG ? "Hasil Anda" : "Contoh hasil. Ganti dengan data Anda."}</p><h3>${q.dur ? `Hari latihan ${q.dur} menit` : "Hari istirahat"}</h3>
      <p class="ke"><b>${fmt(Math.round(t / 10) * 10)}</b> kkal per hari</p><p class="kimt">IMT ${fmt(r.imt, 1)}, ${kat}</p>
      ${rinciE(q, t, q.dur ? `Latihan ${q.dur} menit` : "", `${r.nama}, ${["ringan", "sedang", "berat"][q.it]}`)}
      <div class="kbar" aria-hidden="true">${bagian.map((b) => `<i class="${b[3]}" style="flex:${b[2]}"></i>`).join("")}</div>
      <div class="kz">${bagian.map((b) => `<div class="${b[3]}"><span>${b[0]}</span><b>${fmt(b[1])} g</b><small>${b[4]}</small></div>`).join("")}</div>
      <p class="kn">Karbohidratnya setara sekitar ${fmt(r.K / 40)} penukar, misalnya ${fmt(r.K / 40)} × 100 g nasi. Bagi ke semua waktu makan, termasuk dari roti, kentang, dan buah.</p>
      <h4>Karbohidrat di hari istirahat dan hari berat</h4><div class="kh">${H.map((h) => `<div><span>${h[0]}</span><i><em style="width:${100 * h[1] / mx}%"></em></i><b>${fmt(h[1])} g</b></div>`).join("")}</div>
      ${r.imt < 18.5 ? '<p class="kw">Berat badan Anda tergolong rendah untuk tinggi ini. Bicarakan dengan ahli gizi sebelum menambah latihan.</p>' : ""}${r.W < q.bb ? '<p class="kn">Perhitungan memakai berat badan acuan karena IMT di atas 25, sesuai panduan Kemenkes. Pada atlet berotot, IMT bisa menyesatkan. Ukur komposisi tubuh agar lebih tepat.</p>' : ""}
      ${window.MKMenu ? komposisi(r) : ""}<div class="kact"><a class="kb u" href="menu.html" data-menu>Susun menu 1–7 hari</a><button type="button" class="kb" data-simpan>Simpan hasil</button></div><p class="kn"><button type="button" class="kln" data-mj>BodyPump, HYROX, Zumba, atau latihan 2× sehari? Pilih jenis latihannya</button><br><button type="button" class="kln" data-mg>Isi latihan seminggu</button></p>
      ${tombolKartu("gizi", { berkas: "gizi-atlet", jenis: "gizi", warna: "o", label: q.dur ? `Latihan ${["ringan", "sedang", "berat"][q.it]}, ${q.dur} menit` : "Hari istirahat", judul: "Kebutuhan gizi saya", makro: { K: r.K, P: r.P, F: r.F }, kkal: t, bb: r.W, catatan: `Karbohidratnya setara sekitar ${fmt(r.K / 40)} porsi nasi 100 g, dibagi ke semua waktu makan. Kebutuhanmu bisa berbeda.`, ajak: "Hitung kebutuhanmu, gratis", cabor: r.nama })}`;
    if (u) window.mkTrack?.("kalkulator_gizi");
  }

  /* ---------- periodisasi ---------- */
  const NM = { pemula: "Baru mulai", menengah: "Sudah rutin", elite: "Atlet prestasi" }, ISI = { GPP: "Bangun dasar fisik dan teknik. Latihan banyak, beratnya sedang.", SPP: "Ubah dasar fisik menjadi kemampuan cabang.", PRA: "Latihan mendekati tuntutan lomba. Mulai uji coba.", KOM: "Jaga kemampuan di antara lomba.", TAP: "Kurangi jumlah latihan, jaga beratnya. Tidur dan makan cukup.", TRA: "Pulih aktif." };
  const G7 = {}; Object.entries(SPORT).forEach(([k, s]) => (G7[s.g] = G7[s.g] || []).push([k, s.n]));
  el("p-cb").innerHTML = Object.entries(G7).map(([g, l]) => `<optgroup label="${g}">${l.map((x) => `<option value="${x[0]}">${x[1]}</option>`).join("")}</optgroup>`).join(""); el("p-cb").value = "bulutangkis";
  const pd = el("p-d"); pd.min = add(today(), 28); pd.max = add(today(), 420);
  document.querySelector('#p-w').addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { pd.value = add(today(), +b.dataset.v * 7); tampilPer(1); } });
  const tg = (s) => { const d = D(s); return `${d.getDate()} ${MK.BULAN[d.getMonth()].slice(0, 3)}`; };
  function tampilPer(u) {
    if (u) ubahP = true; HP = null; const o = el("p-hasil"), d = pd.value, lv = el("p-lv").dataset.v, hr = +el("p-hr").dataset.v;
    if (!okDate(d) || d < pd.min || d > pd.max) { o.innerHTML = "<h3>Pilih tanggal lomba</h3><p>Paling cepat empat minggu lagi, paling lama 60 minggu lagi.</p>"; return; }
    const p = { sport: el("p-cb").value, focus: "penuh", goal: "max", level: lv, start: today(), comps: [{ d, n: "", pr: "A" }], days: hr, hours: hr * { pemula: 1, menengah: 1.5, elite: 2 }[lv], ratio: 3, taperW: 0, cut: 50, transW: 2, model: "und", weeks: {}, adj: [], logs: {}, lifts: [], season: "" };
    const W = build(p).filter((x) => x.d <= d), s = []; W.forEach((x) => { const q = s[s.length - 1]; if (q && q.ph === x.ph) { q.n++; q.b = add(x.d, 6); } else s.push({ ph: x.ph, n: 1, a: x.d, b: add(x.d, 6) }); });
    const n = diff(today(), d), nw = W.length, bw = 100 / nw, mx = Math.max(...W.map((x) => x.vol)), Y = (v) => 60 - 52 * v / Math.max(100, mx), gr = W.map((x, i) => `<rect x="${i * bw + bw * .12}" y="${Y(x.vol)}" width="${bw * .76}" height="${60 - Y(x.vol)}" rx=".5" fill="${PC[x.ph][0]}"/>`).join(""), gi = W.map((x, i) => `${i ? "L" : "M"}${(i + .5) * bw} ${Y(x.int)}`).join("");
    const id = "per-" + [p.sport, d, lv, hr].join("-"), nm = SPORT[p.sport].n; HP = { nm, d, n, awal: { sport: p.sport, level: lv, days: hr, hours: p.hours, comps: [{ d, n: "", pr: "A" }] } }; MINI.periodisasi = `${n} hari, mulai ${PH[s[0].ph][0].toLowerCase()}`; if (AKTIF === "periodisasi") mini(MINI.periodisasi);
    o.innerHTML = `<p class="kt">${ubahP ? "Rencana Anda" : "Contoh rencana. Ganti dengan tanggal lomba Anda."}</p><h3>${nm}, lomba ${tg(d)} ${d.slice(0, 4)}</h3><p class="ke"><b>${n}</b> hari menuju lomba</p>
      <figure class="kg"><svg viewBox="0 0 100 61" preserveAspectRatio="none" role="img" aria-label="Volume latihan ${nw} minggu, turun menjelang lomba"><g>${gr}</g><path d="${gi}" fill="none" stroke="#fff" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg><figcaption>Batang: banyaknya latihan per minggu. Garis putih: beratnya latihan.</figcaption></figure>
      <ol class="kf">${s.map((x) => `<li><i style="background:${PC[x.ph][0]}"></i><div><b>${PH[x.ph][0]}</b><span>${x.n} minggu · ${tg(x.a)}–${tg(x.b < d ? x.b : d)}</span><p>${ISI[x.ph]}</p></div></li>`).join("")}</ol>
      <div class="kact"><button type="button" class="kb u" data-simpan>Simpan dan susun program harian</button><a class="kb" href="#gizi">Hitung gizinya</a></div>
      ${tombolKartu("periodisasi", { berkas: "periodisasi", jenis: "periodisasi", warna: "b", pita: "Siklus Juara", label: `${nm}, lomba ${tg(d)} ${d.slice(0, 4)}`, judul: "Rencana latihan saya", besar: String(n), fase: s.map((x) => ({ n: PH[x.ph][0], w: x.n, c: { "#003a63": "#2f8fd0", "#0070b8": "#7cc4ee", "#8cc4e8": "#d5ecfb" }[PC[x.ph][0]] || PC[x.ph][0] })), ajak: "Susun rencanamu, gratis", kaki: "www.murykuswari.com/siklusjuara", cabor: nm })}<p class="kn">Program harian berisi sesi, gerakan, dan catatan latihan sampai hari lomba.</p>`;
    if (u) window.mkTrack?.("kalkulator_periodisasi");
  }
  /* ---------- zona latihan ---------- */
  const ZN = [["Ringan", 30, 40, "Bisa bernyanyi", "Pemulihan dan pemanasan"], ["Sedang", 40, 60, "Bisa mengobrol, sulit bernyanyi", "Daya tahan dan latihan lama"], ["Berat", 60, 90, "Hanya beberapa kata", "Tempo dan latihan inti"], ["Sangat berat", 90, 100, "Sulit bicara", "Interval pendek"]];
  const SR = [["Jaga tetap ringan, 20–40 menit.", "Selesai dengan badan lebih segar daripada saat mulai."], ["Mulai dari 30–60 menit, tambah sedikit demi sedikit tiap minggu.", "Cocok untuk sebagian besar latihan mingguan."], ["Contoh: 3 × 10 menit, jeda 3 menit ringan.", "Cukup satu atau dua kali seminggu bagi yang sudah rutin."], ["Contoh: 5 × 3 menit, jeda 3 menit ringan.", "Beri jeda sekitar dua hari sebelum sesi berat berikutnya."]];
  function zona(us, ist) { const mx = 208 - .7 * us; return { mx, z: ZN.map((z) => [Math.round(ist + (mx - ist) * z[1] / 100), Math.round(ist + (mx - ist) * z[2] / 100)]) }; }
  window.MKHitung.zona = zona;
  function tampilZona(u) {
    if (u) ubahZ = true; HZ = null; const o = el("z-hasil"), us = angka("z-us"), ist = angka("z-ist"), t = +el("z-t").dataset.v, p = (h, x) => { MINI.zona = ""; if (AKTIF === "zona") mini(""); o.innerHTML = `<h3>${h}</h3><p>${x}</p>`; };
    if (!us || !ist) return p("Lengkapi datanya", "Isi usia dan denyut istirahat. Zonanya langsung muncul di sini.");
    if (us < 18) return p("Untuk usia di bawah 18 tahun", "Rumus ini dibuat untuk orang dewasa. Pakai patokan bicara: latihan sedang berarti masih bisa mengobrol.");
    if (us > 90 || ist < 35 || ist > 110) return p("Periksa lagi angkanya", "Usia 18–90 tahun, denyut istirahat 35–110 per menit. Bila denyut istirahat Anda sering di atas 100, periksakan ke dokter.");
    const r = zona(us, ist), m = r.z[t], id = `zona-${us}-${ist}-${t}`; HZ = { us, ist, r }; MINI.zona = `${m[0]}–${m[1]} denyut per menit`; if (AKTIF === "zona") mini(MINI.zona);
    o.innerHTML = `<p class="kt">${ubahZ ? "Zona Anda" : "Contoh zona. Ganti dengan data Anda."}</p><h3>${el("z-t").querySelector("[aria-pressed=true]").textContent}: zona ${ZN[t][0].toLowerCase()}</h3><p class="ke"><b>${m[0]}–${m[1]}</b> denyut per menit</p>
      <ol class="kzn">${ZN.map((z, i) => `<li${i === t ? ' class="on"' : ""}><b>${z[0]}</b><span>${r.z[i][0]}–${r.z[i][1]}</span><small>${z[3]}. ${z[4]}.</small></li>`).join("")}</ol>
      <p>${SR[t][0]} ${SR[t][1]}</p><p class="kn">Tidak punya jam tangan? Pakai patokan bicara di atas. Hentikan latihan dan cari pertolongan bila nyeri dada, sesak berat, atau pusing. Obat jantung tertentu menurunkan denyut, jadi tanyakan dokter Anda.</p>
      <div class="kact"><button type="button" class="kb u" data-simpan>Simpan zona saya</button><a class="kb" href="#periodisasi">Susun fase latihan</a></div>
      ${tombolKartu("zona", { berkas: "zona-latihan", jenis: "zona", warna: "b", pita: "Zona Latihan", label: "Zona latihan saya", judul: `${el("z-t").querySelector("[aria-pressed=true]").textContent}: zona ${ZN[t][0].toLowerCase()}`, besar: `${m[0]}–${m[1]}`, zona: ZN.map((z, i) => [z[0], r.z[i].join("–")]), aktif: t, catatan: `${ZN[t][3]}. ${SR[t][0]}`, ajak: "Cek zona latihanmu, gratis" })}<p class="kn">Denyut maksimal perkiraan ${fmt(r.mx)} per menit.</p>`;
    if (u) window.mkTrack?.("kalkulator_zona");
  }
  ["z-us", "z-ist"].forEach((i) => el(i).addEventListener("input", () => tampilZona(1)));
  ["g-bb", "g-tb", "g-us", "g-cb"].forEach((i) => el(i).addEventListener("input", () => tampilGizi(1)));
  el("p-cb").addEventListener("input", () => tampilPer(1));
  pd.addEventListener("input", () => { document.querySelectorAll("#p-w button").forEach((b) => b.setAttribute("aria-pressed", pd.value === add(today(), +b.dataset.v * 7))); tampilPer(1); });

  /* tab */
  const TB = ["gizi", "periodisasi", "zona"];
  const buka = (k, gulir) => { AKTIF = k; TB.forEach((x) => { el("k-" + x).hidden = x !== k; el("t-" + x).setAttribute("aria-selected", x === k); el("t-" + x).tabIndex = x === k ? 0 : -1; }); mini(MINI[k] || ""); lihat(); window.dispatchEvent(new Event("mk-kalk-tab")); if (gulir) el("ktab").scrollIntoView({ block: "start" }); };
  const pilih = (k) => { history.replaceState(null, "", "#" + k); buka(k); };
  el("ktab").addEventListener("click", (e) => { const b = e.target.closest("[role=tab]"); if (b) pilih(b.id.slice(2)); });
  el("ktab").addEventListener("keydown", (e) => { const g = { ArrowRight: 1, ArrowLeft: 2 }[e.key]; if (!g) return; const k = TB[(TB.indexOf(AKTIF) + g) % 3]; pilih(k); el("t-" + k).focus(); });
  /* datang dari halaman contoh gizi: isi cabang, lama, dan berat latihannya */
  try { const b = JSON.parse(sessionStorage.getItem("mk-buka") || "null"); sessionStorage.removeItem("mk-buka"); if (b) { window.MKBuka = 1; /* contoh yang dipilih didahulukan daripada data tersimpan */ if (CB.some((c) => c[0] === b.cb)) el("g-cb").value = b.cb; if (b.sesi && window.MKJadwal.sahH(b.sesi)) { J1 = b.sesi; ubahH = true; localStorage.setItem("mk-hari", JSON.stringify(J1)); bukaH(); el("g-m").querySelector("[data-v=jenis]").click(); } else if (b.dur) [["g-dur", b.dur], ["g-it", b.it]].forEach((x) => el(x[0]).querySelector(`[data-v="${x[1]}"]`)?.click()); } } catch (e) { /* tanpa penyimpanan */ }
  const alamat = () => { const k = location.hash.slice(1); if (TB.includes(k)) buka(k, 1); else if (k === "akun") el("akun").scrollIntoView(); };
  addEventListener("hashchange", alamat);
  WADAH.addEventListener("click", (e) => { const a = e.target.closest('a[href^="#"]'); if (a && a.hash === location.hash) { e.preventDefault(); alamat(); } });

  /* di layar kecil, ringkasan hasil ikut terlihat selama mengisi */
  function lihat() {
    const f = el("k-" + AKTIF).firstElementChild.getBoundingClientRect(), o = el({ gizi: "g", periodisasi: "p", zona: "z" }[AKTIF] + "-hasil").getBoundingClientRect(), t = innerHeight;
    el("kmini").hidden = innerWidth > 860 || !MINI[AKTIF] || f.top > t * .6 || o.top < t - 130;
  }
  addEventListener("scroll", lihat, { passive: true }); addEventListener("resize", lihat);
  el("kmini").addEventListener("click", () => el({ gizi: "g", periodisasi: "p", zona: "z" }[AKTIF] + "-hasil").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }));

  /* dipakai kalkulator-akun.js: hasil pada tab yang sedang dibuka */
  window.MKHitung.hasil = () => {
    const o = { tab: AKTIF, ubah: { gizi: ubahG || (HG && HG.minggu && ubahJ) || (HG && HG.q.sesi && ubahH), periodisasi: ubahP, zona: ubahZ }[AKTIF], jk: el("g-jk").dataset.v, ubahG, cabor: AKTIF === "periodisasi" ? el("p-cb").value : el("g-cb").value };
    if (AKTIF === "gizi" && HG) { const { q, r, minggu: mg } = HG; o.data = { modul: ["Gizi atlet"], angka: { bb: q.bb, tb: q.tb, imt: +r.imt.toFixed(1), energi: Math.round(r.E), kh: Math.round(r.K), protein: Math.round(r.P), lemakG: Math.round(r.F) }, ringkas: { gizi: mg ? `Seminggu, ${r.nama}: rata-rata ${fmt(r.E)} kkal, karbohidrat ${fmt(r.K)} g, protein ${fmt(r.P)} g, lemak ${fmt(r.F)} g` : HG.label ? `${HG.label}: ${fmt(r.E)} kkal, karbohidrat ${fmt(r.K)} g, protein ${fmt(r.P)} g, lemak ${fmt(r.F)} g` : `${r.nama}, ${q.dur ? q.dur + " menit " + ["ringan", "sedang", "berat"][q.it] : "hari istirahat"}: ${fmt(r.E)} kkal, karbohidrat ${fmt(r.K)} g, protein ${fmt(r.P)} g, lemak ${fmt(r.F)} g, IMT ${fmt(r.imt, 1)}` } }; o.isian = q; }
    if (AKTIF === "zona" && HZ) o.data = { modul: ["Zona latihan"], angka: { hrIstirahat: HZ.ist, hrMaks: Math.round(HZ.r.mx) }, ringkas: { zona: ZN.map((z, i) => `${z[0]} ${HZ.r.z[i].join("–")}`).join(", ") + " denyut per menit" } };
    if (AKTIF === "periodisasi" && HP) { o.awal = HP.awal; o.data = { modul: ["Periodisasi"], angka: {}, ringkas: { periodisasi: `${HP.nm}, lomba ${HP.d}` } }; }
    return o;
  };
  const mulai = () => { const m = document.querySelector("#p-w [aria-pressed=true]"); pd.value = add(today(), +m.dataset.v * 7); tampilGizi(); tampilPer(); tampilZona(); buka("gizi"); window.dispatchEvent(new Event("mk-kalk-siap")); alamat(); };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", mulai) : mulai();
})();
