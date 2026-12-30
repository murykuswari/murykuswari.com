/*
 * Ruang kerja pelatih dan dietisien / ahli gizi (klien.html).
 * Memilih peran, menambah klien atau atlet, lalu membuka pengukuran, program gizi, menu, dan pendampingan per klien.
 * Aksi server yang dipakai: kons-riwayat / kons-lanjut (lewat kunci.js), kons-profil, kons-klien, kons-damping, kons-damping-tautan.
 */
document.addEventListener("DOMContentLoaded", async () => {
  const MK = window.MK, PG = window.PG || {}, PD = window.PD, S = window.SITE || {}, URL_ = S.programEndpoint || S.otpEndpoint || "";
  const R = document.getElementById("kn"), $ = (i) => document.getElementById(i), esc = (s) => MK.esc(String(s == null ? "" : s));
  const NAMA = { pelatih: "pelatih", ahligizi: "dietisien / ahli gizi" }, LEVEL = ["Rekreasi / kebugaran", "Klub / sekolah", "Daerah (Porprov/PON)", "Nasional (Pelatnas)", "Internasional"];
  const PUTUS = "Layanan belum bisa dihubungi. Periksa internet, lalu coba lagi.";
  let j = null, damping = {}, langganan = "", dampingStatus = "muat", form = null, cari = "";
  const token = () => { try { return JSON.parse(sessionStorage.getItem("mk-program-sesi") || "{}").token || ""; } catch (e) { return ""; } };
  async function api(p) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 45000);
    try {
      const r = await fetch(URL_, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ token: token(), ...p }), redirect: "follow", signal: c.signal });
      return await r.json();
    } finally { clearTimeout(t); }
  }
  const habis = () => { try { sessionStorage.removeItem("mk-program-sesi"); } catch (e) { /* abaikan */ } MK.toast("Sesi berakhir. Silakan masuk lagi."); j = null; pilihPeran(); };
  const sebut = () => (j.profil.peran === "pelatih" ? "atlet" : "klien");
  const Sebut = () => (j.profil.peran === "pelatih" ? "Atlet" : "Klien");

  /* ---------- Pilih peran ---------- */
  function pilihPeran() {
    const punya = j && j.profil;
    const kartu = (v, judul, isi) => `<div class="card"><h2>${judul}</h2><ul>${isi.map((x) => `<li>${x}</li>`).join("")}</ul>${punya
      ? `<button type="button" class="btn btn-primary" data-peran="${v}">Pilih ${NAMA[v]}</button>`
      : `<a class="btn btn-primary" href="konsultasi/?peran=${v}&amp;kembali=klien.html">Daftar sebagai ${NAMA[v]}</a>`}</div>`;
    R.innerHTML = `<span class="eyebrow">Pelatih dan ahli gizi</span><h1 class="kn-h">Bawa atlet Anda, dampingi selama program</h1>
      <p class="kn-in">Satu akun untuk semua atlet atau klien Anda. ${punya ? "Akun Anda sekarang terdaftar sebagai atlet atau pribadi. Pilih peran baru untuk mulai menambah klien; data Anda sendiri tetap tersimpan." : `Masuk cukup dengan email, tanpa kata sandi.${MK.GRATIS ? ` Gratis sampai ${esc(MK.GRATIS)}.` : ""}`}</p>
      <div class="kn-peran">${kartu("pelatih", "Pelatih", ["Pantau kesiapan harian: tidur, kelelahan, nyeri, dan beban latihan", "Simpan hasil tes fisik setiap atlet", "Lihat siapa yang perlu latihannya disesuaikan hari ini", "Profil profesional dengan lisensi dan pengalaman Anda"])}
      ${kartu("ahligizi", "Dietisien / ahli gizi", ["Catat asesmen dan komposisi tubuh setiap klien", "Susun kebutuhan energi, program gizi, dan menu 1–7 hari", "Ikuti perubahan berat badan dan kondisi klien selama program", "Profil profesional dengan STR, sertifikat, dan pengalaman Anda"])}</div>
      <div id="kn-peran-form"></div>
      <ol class="kn-alur"><li><b>Tambah</b>Isi data atlet atau klien setelah mereka setuju.</li><li><b>Ukur</b>Catat kondisi awal sebagai pembanding.</li><li><b>Susun</b>Buat program gizi dan menu sesuai latihannya.</li><li><b>Dampingi</b>Kirim tautan isian harian lewat WhatsApp, lalu pantau hasilnya.</li></ol>
      <p class="kn-kecil">${punya ? '<a href="akun.html">Kembali ke dashboard saya</a>' : 'Sudah punya akun? <a href="konsultasi/?kembali=klien.html">Masuk di sini</a>. Ingin program untuk diri sendiri? <a href="pendaftaran/?jenis=atlet">Daftar sebagai atlet</a>.'}</p>`;
  }
  function formPeran(v) {
    const el = $("kn-peran-form");
    el.innerHTML = `<form class="card kn-form" id="kn-fp" data-v="${v}" novalidate style="margin-top:16px"><h2>Lanjut sebagai ${NAMA[v]}</h2>
      <div class="field"><label for="kn-prof">${v === "pelatih" ? "Lisensi, klub, atau instansi" : "Nomor STR atau instansi"} <span class="req">*</span></label><input id="kn-prof" maxlength="120" value="${esc(j.profil.profesi || "")}" aria-describedby="kn-fp-e"></div>
      <p class="err" id="kn-fp-e" role="alert"></p><button class="btn btn-primary" type="submit">Simpan peran</button></form>`;
    $("kn-prof").focus();
  }

  /* ---------- Data per klien ---------- */
  const ukurKlien = (id) => (j.pengukuran || []).filter((u) => u.klienId === id);
  const isMenu = (u) => /Menu \d+ hari/.test(u.modul || "");
  function keadaan(k) {
    const u = ukurKlien(k.id), a = damping[k.id], usia = PG.usiaDari(k.tglLahir), hari = a && a.data ? a.data.days || {} : {};
    const h = { usia, a, ukur: u.filter((x) => !isMenu(x)).length, program: (k.riwayat || []).length, menu: u.filter(isMenu).length, tautan: a ? a.tautan : "", nilai: null, akhir: Object.keys(hari).filter((d) => hari[d].m).sort().pop() };
    if (a && a.data) { a.data.profile = a.data.profile || {}; a.data.days = hari; if (!a.data.profile.age && usia != null) a.data.profile.age = usia < 18 ? "remaja" : "dewasa"; h.nilai = PD.evalDay(a.data, PD.today()); }
    return h;
  }
  const alamatTautan = (t) => new URL("pendampingan.html?t=" + t, location.href).href;
  function waHref(k, t) {
    const teks = `Halo ${k.nama.split(" ")[0]}, saya akan mendampingi program Anda lewat dasbor murykuswari.com. Isi cek pagi setelah bangun tidur dan cek latihan setelah sesi di tautan pribadi ini, tanpa perlu akun: ${alamatTautan(t)}`;
    return `https://wa.me/${String(k.wa || "").replace(/\D/g, "")}?text=${encodeURIComponent(teks)}`;
  }

  /* ---------- Daftar klien ---------- */
  function kartuKlien(k) {
    const h = keadaan(k), id = encodeURIComponent(k.id), c = (PG.CABOR_MAP || {})[k.cabor];
    const status = dampingStatus === "muat" ? '<span class="kn-kosong-st">Memuat status…</span>' : dampingStatus !== "siap" ? "" : h.nilai ? `<span class="pd-pill pd-${h.nilai.st}">Hari ini ${PD.ZN[h.nilai.st].toLowerCase()}</span>` : `<span class="kn-kosong-st">${h.akhir ? "Terakhir mengisi " + esc(h.akhir) : "Belum ada isian harian"}</span>`;
    const muda = h.usia != null && h.usia < 18;
    const L = [["Ukur", "pengukuran.html?klien=" + id, h.ukur, h.ukur ? h.ukur + " catatan" : "Belum ada data"], ["Program gizi", "konsultasi/?klien=" + id, h.program, h.program ? h.program + " program" : "Belum disusun"],
      muda ? null : ["Menu", "menu.html?klien=" + id, h.menu, h.menu ? "Tersimpan" : "Belum disusun"], ["Pantau harian", "pendampingan.html?klien=" + id, h.akhir, h.akhir ? "Terakhir " + h.akhir : h.tautan ? "Menunggu isian" : "Belum dimulai"]].filter(Boolean);
    const undang = dampingStatus !== "siap" || !h.a ? "" : h.tautan
      ? `<a class="btn btn-primary btn-sm" target="_blank" rel="noopener" href="${esc(waHref(k, h.tautan))}">Kirim tautan via WhatsApp</a><button type="button" class="btn btn-ghost btn-sm" data-salin="${esc(k.id)}">Salin tautan</button>`
      : `<button type="button" class="btn btn-primary btn-sm" data-tautan="${esc(k.id)}">Buat tautan isian harian</button>`;
    return `<article class="card kn-k"><div class="kn-kh"><div><h2>${esc(k.nama)}</h2><p>${esc([c ? c.n : k.cabor, k.caborLain, h.usia != null ? h.usia + " tahun" : "", k.level].filter(Boolean).join(" · "))}</p></div>${status}</div>
      ${k.catatan ? `<p class="kn-ct">Catatan: ${esc(k.catatan)}</p>` : ""}
      <ul class="kn-lk">${L.map(([n, u, ok, t]) => `<li${ok ? ' class="ok"' : ""}><a href="${u}">${n}<small>${esc(t)}</small></a></li>`).join("")}</ul>
      <div class="kn-aksi">${undang}<a class="kn-tk" href="akun.html?klien=${id}">Lihat grafik</a><button type="button" class="kn-tk" data-ubah="${esc(k.id)}">Ubah data</button></div></article>`;
  }
  const URUT = { R: 0, Y: 1, G: 2 };
  function daftar() {
    const q = cari.trim().toLowerCase(), semua = j.klienPraktisi || [];
    const L = semua.filter((k) => !q || k.nama.toLowerCase().includes(q)).map((k) => { const n = keadaan(k).nilai; return [n ? URUT[n.st] : 3, k]; }).sort((a, b) => a[0] - b[0]);
    $("kn-daftar").innerHTML = L.length ? L.map((x) => kartuKlien(x[1])).join("") : semua.length ? `<p class="note">Tidak ada ${sebut()} dengan nama itu.</p>` : "";
  }
  function utama() {
    const n = (j.klienPraktisi || []).length;
    R.innerHTML = `<div class="kn-atas"><div><span class="eyebrow">${j.profil.peran === "pelatih" ? "Pelatih" : "Dietisien / ahli gizi"}</span><h1 class="kn-h">${Sebut()} saya</h1><p class="kn-in">${n ? `${n} ${sebut()} dalam pendampingan Anda.` : `Belum ada ${sebut()}. Tambahkan yang pertama untuk mulai mendampingi.`}</p></div><div class="kn-aksi"><a class="btn btn-ghost" href="profil-profesional.html">Profil profesional</a>${n ? `<button type="button" class="btn btn-primary" data-tambah>Tambah ${sebut()}</button>` : ""}</div></div>
      <div id="kn-info">${infoDamping()}</div><div id="kn-form"></div>
      ${n > 5 ? `<div class="field kn-cari"><label for="kn-cari">Cari nama</label><input id="kn-cari" type="search" value="${esc(cari)}"></div>` : ""}
      <div class="kn-daftar" id="kn-daftar"></div>
      <p class="kn-kecil">${j.profil.peran === "pelatih" ? 'Menyusun program latihan tim? <a href="siklus-juara.html#dasbor">Buka Siklus Juara</a>. ' : ""}<a href="akun.html">Dashboard saya</a></p>`;
    daftar();
    if (form || !n) bukaForm(form || {});
  }
  const infoDamping = () => dampingStatus === "langganan" ? `<p class="callout" style="margin:0 0 16px">Pemantauan harian belum aktif di akun Anda. <a href="pendampingan.html">Lihat cara mengaktifkan</a></p>` : dampingStatus === "galat" ? '<p class="callout warn" style="margin:0 0 16px">Status harian belum bisa dimuat. <button type="button" class="kn-tk" data-muat>Coba lagi</button></p>' : "";

  /* ---------- Tambah / ubah ---------- */
  function bukaForm(k, fokus) {
    form = k;
    const kunci = (PG.CABOR || []).map((c) => [c.k, c.n]), sel = (o, v) => o.map(([a, b]) => `<option value="${esc(a)}"${a === v ? " selected" : ""}>${esc(b)}</option>`).join("");
    if (k.cabor && !kunci.some((c) => c[0] === k.cabor)) kunci.unshift([k.cabor, k.cabor]);
    $("kn-form").innerHTML = `<form class="card kn-form" id="kn-f" novalidate><h2>${k.id ? "Ubah data " + esc(k.nama) : "Tambah " + sebut()}</h2>
      <div class="row"><div class="field"><label for="k-nama">Nama <span class="req">*</span></label><input id="k-nama" maxlength="80" autocomplete="off" value="${esc(k.nama)}"></div>
      <div class="field"><label for="k-jk">Jenis kelamin <span class="req">*</span></label><select id="k-jk">${sel([["L", "Laki-laki"], ["P", "Perempuan"]], k.jk)}</select></div></div>
      <div class="row"><div class="field"><label for="k-lahir">Tanggal lahir <span class="req">*</span></label><input id="k-lahir" type="date" value="${esc(k.tglLahir)}"></div>
      <div class="field"><label for="k-cabor">Cabang olahraga <span class="req">*</span></label><select id="k-cabor">${sel(kunci, k.cabor || j.profil.cabor)}</select></div></div>
      <div class="row"><div class="field"><label for="k-kelas">Nomor, posisi, atau kelas</label><input id="k-kelas" maxlength="60" value="${esc(k.caborLain)}"></div>
      <div class="field"><label for="k-level">Level</label><select id="k-level">${sel(LEVEL.map((x) => [x, x]), k.level || LEVEL[1])}</select></div></div>
      <div class="row"><div class="field"><label for="k-wa">WhatsApp</label><input id="k-wa" type="tel" inputmode="tel" maxlength="20" autocomplete="off" value="${k.wa ? "0" + esc(String(k.wa).replace(/^62/, "")) : ""}"><small>Untuk mengirim tautan isian harian.</small></div>
      <div class="field"><label for="k-email">Email</label><input id="k-email" type="email" maxlength="120" autocomplete="off" value="${esc(k.email)}"></div></div>
      <div class="field"><label for="k-cat">Catatan: riwayat cedera, penyakit, atau alergi</label><textarea id="k-cat" rows="2" maxlength="500">${esc(k.catatan)}</textarea></div>
      <label class="dl-cek"><input type="checkbox" id="k-ok"${k.id ? " checked" : ""}> <span>${Sebut()} sudah setuju datanya disimpan untuk pendampingan ini. Bila di bawah 18 tahun, orang tua atau wali juga sudah setuju. <span class="req">*</span></span></label>
      <p class="err" id="k-er" role="alert"></p><div class="kn-aksi"><button class="btn btn-primary" type="submit">Simpan ${sebut()}</button>${(j.klienPraktisi || []).length ? '<button type="button" class="btn btn-ghost" data-batal>Batal</button>' : ""}</div></form>`;
    if (fokus) { $("k-nama").focus({ preventScroll: true }); $("kn-form").scrollIntoView({ block: "center" }); }
  }
  const normWa = (v) => String(v || "").replace(/\D/g, "").replace(/^0/, "62").replace(/^8/, "628");
  async function simpanKlien(b) {
    const k = { id: form.id || "", nama: $("k-nama").value.trim(), jk: $("k-jk").value, tglLahir: $("k-lahir").value, cabor: $("k-cabor").value, caborLain: $("k-kelas").value.trim(), level: $("k-level").value, wa: normWa($("k-wa").value), email: $("k-email").value.trim().toLowerCase(), catatan: $("k-cat").value.trim() };
    const u = k.tglLahir ? PG.usiaDari(k.tglLahir) : null;
    const er = k.nama.length < 2 ? ["k-nama", "Isi nama."] : u == null || u < 6 || u > 90 ? ["k-lahir", "Isi tanggal lahir yang benar (usia 6–90 tahun)."] : k.wa && !/^\d{9,16}$/.test(k.wa) ? ["k-wa", "Periksa nomor WhatsApp, misalnya 081234567890."] : k.email && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(k.email) ? ["k-email", "Periksa alamat email, misalnya nama@email.com."] : !$("k-ok").checked ? ["k-ok", "Minta persetujuan dulu, lalu centang kotaknya."] : null;
    $("k-er").textContent = er ? er[1] : "";
    if (er) return $(er[0]).focus();
    const teks = b.textContent; b.disabled = true; b.textContent = "Menyimpan…";
    const gagal = (t) => { $("k-er").textContent = t; b.disabled = false; b.textContent = teks; };
    try {
      const r = await api({ aksi: "kons-klien", klien: k });
      if (r.ulang) return habis();
      if (!r.ok) return gagal(r.pesan || "Belum tersimpan. Coba lagi.");
      j.klienPraktisi = r.klienPraktisi || j.klienPraktisi; form = null; utama(); MK.toast(k.nama + " tersimpan"); muatDamping();
    } catch (e) { gagal(PUTUS); }
  }

  /* ---------- Pendampingan harian ---------- */
  async function muatDamping() {
    try {
      const r = await api({ aksi: "kons-damping" });
      if (r.ulang) return habis();
      langganan = (r.langganan || {}).status || ""; damping = {};
      if (!r.ok) dampingStatus = "galat"; else if (langganan !== "aktif") dampingStatus = "langganan";
      else { dampingStatus = "siap"; (r.atlet || []).forEach((a) => { if (a.klienId) damping[a.klienId] = a; }); }
    } catch (e) { dampingStatus = "galat"; }
    if ($("kn-daftar")) { $("kn-info").innerHTML = infoDamping(); daftar(); }
  }

  R.addEventListener("input", (e) => { if (e.target.id === "kn-cari") { cari = e.target.value; daftar(); } });
  R.addEventListener("submit", async (e) => {
    e.preventDefault(); const b = e.target.querySelector("[type=submit]"); if (b.disabled) return;
    if (e.target.id === "kn-f") return simpanKlien(b);
    const profesi = $("kn-prof").value.trim(), er = $("kn-fp-e");
    if (profesi.length < 3) { er.textContent = "Isi minimal 3 huruf."; return $("kn-prof").focus(); }
    b.disabled = true; b.textContent = "Menyimpan…"; er.textContent = "";
    try {
      const r = await api({ aksi: "kons-profil", profil: { ...j.profil, peran: e.target.dataset.v, profesi } });
      if (r.ulang) return habis();
      if (r.ok) { j.profil = r.profil; utama(); return muatDamping(); }
      er.textContent = r.pesan || "Belum tersimpan. Coba lagi.";
    } catch (x) { er.textContent = PUTUS; }
    b.disabled = false; b.textContent = "Simpan peran";
  });
  R.addEventListener("click", async (e) => {
    const b = e.target.closest("button"); if (!b) return; const d = b.dataset, K = (id) => j.klienPraktisi.find((k) => k.id === id);
    if (d.peran) formPeran(d.peran);
    else if ("tambah" in d) bukaForm({}, true);
    else if ("batal" in d) { form = null; $("kn-form").innerHTML = ""; }
    else if ("muat" in d) muatDamping();
    else if (d.ubah) bukaForm(K(d.ubah), true);
    else if (d.salin) { const u = alamatTautan(damping[d.salin].tautan); try { await navigator.clipboard.writeText(u); MK.toast("Tautan disalin"); } catch (x) { window.prompt("Salin tautan ini", u); } }
    else if (d.tautan) {
      const t = b.textContent; b.disabled = true; b.textContent = "Membuat…";
      try {
        const r = await api({ aksi: "kons-damping-tautan", klienId: d.tautan });
        if (r.ulang) return habis();
        if (r.ok) { damping[d.tautan].tautan = r.tautan; daftar(); return MK.toast("Tautan siap dikirim"); }
        MK.toast(r.pesan || "Tautan belum dibuat. Coba lagi.");
      } catch (x) { MK.toast(PUTUS); }
      b.disabled = false; b.textContent = t;
    }
  });

  try { j = await window.MKKunci.ambilAkun(); } catch (e) { R.innerHTML = `<p class="callout warn">${PUTUS} <a href="klien.html">Muat ulang</a></p>`; return; }
  if (!j || !j.profil || !NAMA[j.profil.peran]) return pilihPeran();
  utama(); muatDamping();
});
