/* Penyunting profil profesional (profil-profesional.html). Server: apps-script/Profesi.gs. Tampilan: ahli.js. */
document.addEventListener("DOMContentLoaded", async () => {
  const MK = window.MK, A = window.MKAhli, R = document.getElementById("pp"), $ = (i) => document.getElementById(i), esc = (s) => MK.esc(String(s == null ? "" : s));
  const PUTUS = "Layanan belum bisa dihubungi. Periksa internet, lalu coba lagi.", MAKS = 5 * 1024 * 1024;
  const token = () => { try { return JSON.parse(sessionStorage.getItem("mk-program-sesi") || "{}").token || ""; } catch (e) { return ""; } }, api = (p) => A.api({ token: token(), ...p });
  // ?ubah=… dari email permintaan perbaikan: diingat selama pemilik masuk dulu.
  let ubah = new URLSearchParams(location.search).get("ubah") || "";
  try { if (ubah) sessionStorage.setItem("mk-ubah-dokumen", ubah); else ubah = sessionStorage.getItem("mk-ubah-dokumen") || ""; } catch (e) { /* abaikan */ }
  let P = null, tab = "isi", edit = null, kotor = false;
  // Label isian per jenis riwayat: [judul, contoh, lembaga, tahun awal, tahun akhir, keterangan tahun akhir, pakai nomor]
  const LABEL = {
    pengalaman: ["Peran atau jabatan", "Pelatih fisik tim putri", "Klub atau instansi", "Tahun mulai", "Tahun selesai", "Kosongkan bila masih berjalan.", false],
    pendidikan: ["Gelar dan program studi", "S1 Gizi", "Kampus", "Tahun masuk", "Tahun lulus", "", false],
    lisensi: ["Nama lisensi", "Surat Tanda Registrasi (STR)", "Penerbit", "Tahun terbit", "Berlaku sampai tahun", "Kosongkan bila berlaku seumur hidup.", true],
    sertifikasi: ["Nama sertifikat atau pelatihan", "Pelatih fisik tingkat nasional", "Penyelenggara", "Tahun terbit", "Berlaku sampai tahun", "Kosongkan bila tidak ada masa berlaku.", true],
    prestasi: ["Prestasi atau judul publikasi", "Juara 1 Porprov sebagai pelatih", "Ajang, jurnal, atau penyelenggara", "Tahun", "", "", false]
  };
  const STATUS = { menunggu: "Menunggu pemeriksaan", sah: "Terverifikasi", tolak: "Perlu diperbaiki" };
  const pintu = (h, t, u, b) => { R.innerHTML = `<div class="card uk-gerbang"><h1 class="uk-g-h">${h}</h1><p>${t}</p><div class="uk-aksi"><a class="btn btn-primary" href="${u}">${b}</a></div></div>`; };
  const pintuMasuk = () => pintu("Masuk untuk menyusun profil", "Tunjukkan pendidikan, lisensi, sertifikat, dan pengalaman Anda dalam satu halaman yang bisa dibagikan.", "konsultasi/?kembali=profil-profesional.html", "Masuk atau daftar");
  const habis = () => { MK.toast("Sesi berakhir. Silakan masuk lagi."); kotor = false; pintuMasuk(); };

  function terima(j) { P = j; P.data = { keahlian: [], layanan: [], tautan: {}, riwayat: [], ...j.data }; P.data.riwayat.forEach((x) => { x.sah = x.cek === "sah"; x.lihat = x.sah && x.tampil; }); }
  /* Isian yang sedang tampil dipindahkan ke P.data sebelum menyimpan, berganti tab, atau menggambar ulang. */
  function baca() {
    if (!$("p-nama")) return; const D = P.data, v = (i) => $(i).value.trim(), daftar = (i) => v(i).split(/[,\n]/).map((x) => x.trim()).filter(Boolean).slice(0, 12);
    Object.assign(D, { nama: v("p-nama"), judul: v("p-judul"), instansi: v("p-instansi"), kota: v("p-kota"), tentang: v("p-tentang"), keahlian: daftar("p-keahlian"), layanan: daftar("p-layanan"), tampilWa: $("p-wa").checked, tautan: { ig: v("p-ig"), linkedin: v("p-li"), web: v("p-web") } });
    P.publik = $("p-publik").checked;
  }
  async function simpan(b, ganti) {
    baca(); if (P.data.nama.length < 3) { MK.toast("Isi nama lengkap dulu"); $("p-nama")?.focus(); return false; }
    const t = b.textContent; b.disabled = true; b.textContent = "Menyimpan…";
    try {
      const j = await api({ aksi: "kons-prof-simpan", data: ganti ? { ...P.data, riwayat: ganti } : P.data, publik: P.publik });
      if (j.ulang) { habis(); return false; }
      if (j.ok) { terima(j); kotor = false; return true; }
      MK.toast(j.pesan || "Belum tersimpan. Coba lagi.");
    } catch (e) { MK.toast(PUTUS); }
    b.disabled = false; b.textContent = t; return false;
  }

  /* ---------- Tampilan ---------- */
  function lengkap() {
    const D = P.data, n = (j) => D.riwayat.some((x) => j.includes(x.jenis));
    return [["Unggah foto", !!P.foto], ["Tulis judul profesional", D.judul.length > 2], ["Ceritakan tentang Anda", (D.tentang || "").length >= 80], ["Isi minimal 3 keahlian", D.keahlian.length >= 3], ["Tambah pengalaman", n(["pengalaman"])], ["Tambah pendidikan", n(["pendidikan"])], ["Tambah lisensi atau sertifikat", n(["lisensi", "sertifikasi"])], ["Unggah satu dokumen", D.riwayat.some((x) => x.berkas)]];
  }
  function formRiwayat(it) {
    const L = LABEL[it.jenis], baru = !P.data.riwayat.some((x) => x.id === it.id), f = (i, l, v, x = "", k = "") => `<div class="field"><label for="${i}">${l}</label><input id="${i}" value="${esc(v)}" ${x}>${k ? `<small>${k}</small>` : ""}</div>`, thn = 'inputmode="numeric" maxlength="4" autocomplete="off"';
    return `<form class="pp-f" id="r-form" novalidate><h3>${baru ? "Tambah" : "Ubah"} ${A.JENIS.find((j) => j[0] === it.jenis)[1].toLowerCase()}</h3>${it.cek === "tolak" && it.catatan ? `<p class="callout warn" style="margin:0 0 16px"><strong>Yang perlu diperbaiki:</strong> ${esc(it.catatan)}</p>` : ""}
      <div class="row">${f("r-judul", L[0] + ' <span class="req">*</span>', it.judul, `maxlength="140" placeholder="${esc(L[1])}"`)}${f("r-lembaga", L[2], it.lembaga, 'maxlength="140"')}</div>
      <div class="row">${f("r-mulai", L[3], it.mulai, thn)}${L[4] ? f("r-selesai", L[4], it.selesai, thn, L[5]) : ""}</div>
      ${L[6] ? f("r-nomor", "Nomor lisensi atau sertifikat", it.nomor, 'maxlength="60"', "Tampil di profil. Kosongkan bila tidak ingin ditampilkan.") : ""}
      <div class="field"><label for="r-ket">Keterangan singkat</label><textarea id="r-ket" rows="2" maxlength="600">${esc(it.ket)}</textarea></div>
      <div class="field"><label for="r-berkas">${it.berkas ? "Ganti dokumen" : "Dokumen pendukung"}</label><input id="r-berkas" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/*"><small>Ijazah, sertifikat, atau surat keterangan. PDF atau foto, maksimal 5 MB. Dokumen hanya bisa dilihat Anda dan pengelola situs.</small></div>
      <label class="dl-cek"><input type="checkbox" id="r-tampil"${it.tampil ? " checked" : ""}> <span>Izinkan pengunjung membuka dokumen ini setelah terverifikasi. Tutup dulu NIK, tanggal lahir, dan alamat pada dokumen.</span></label>
      <p class="err" id="r-er" role="alert"></p><div class="pp-baris"><button class="btn btn-primary" type="submit">Simpan</button><button type="button" class="btn btn-ghost" data-a="batal">Batal</button></div></form>`;
  }
  const baris = (it) => edit && edit.id === it.id ? formRiwayat(edit) : `<div class="pp-r"><div><h3>${esc(it.judul)}</h3><p>${esc([it.lembaga, A.masa(it)].filter(Boolean).join(" · "))}</p>
      ${it.berkas ? `<p><span class="pp-st pp-st-${it.cek}">${STATUS[it.cek] || ""}</span>${it.cek === "tolak" && it.catatan ? ": " + esc(it.catatan) : ""}</p><button type="button" class="ah-lk" data-lihat="${esc(it.id)}">Lihat dokumen</button><button type="button" class="ah-lk" data-lepas="${esc(it.id)}">Hapus dokumen</button>` : "<p>Belum ada dokumen</p>"}</div>
      <div class="pp-baris"><button type="button" class="btn btn-ghost btn-sm" data-ubah="${esc(it.id)}">Ubah</button><button type="button" class="ah-lk" data-hapus="${esc(it.id)}">Hapus</button></div></div>`;
  function sisi() {
    const L = lengkap(), n = L.filter((x) => x[1]).length, u = P.slug ? A.alamat(P.slug) : "";
    return `<div class="card"><h2>Kelengkapan profil</h2><p style="margin:0">${n} dari ${L.length} bagian terisi</p><div class="pp-bar" aria-hidden="true"><i style="width:${n / L.length * 100}%"></i></div>${n < L.length ? `<ul class="pp-kurang">${L.filter((x) => !x[1]).slice(0, 3).map((x) => `<li>${x[0]}</li>`).join("")}</ul>` : ""}</div>
      <div class="card"><h2>Bagikan</h2>${P.ditahan ? '<p class="callout warn" style="margin:0">Pengelola sedang menahan profil ini, jadi pengunjung belum bisa membukanya. Hubungi pengelola untuk membahasnya.</p>' : P.publik && u && !P.baru ? `<p class="pp-url"><a href="${esc(u)}" target="_blank" rel="noopener">${esc(u.replace(/^https?:\/\//, ""))}</a></p><div class="pp-baris"><button type="button" class="btn btn-primary btn-sm" data-a="bagikan">Bagikan tautan</button><button type="button" class="btn btn-ghost btn-sm" data-a="kartu">Unduh kartu untuk Instagram</button></div>` : '<p style="margin:0">Aktifkan "Tampilkan profil ke publik", lalu simpan untuk mendapatkan tautan.</p>'}</div>`;
  }
  function gambar() {
    const D = P.data, t = D.tautan || {}, f = (i, l, v, x = "", k = "") => `<div class="field"><label for="${i}">${l}</label><input id="${i}" value="${esc(v)}" ${x}>${k ? `<small>${k}</small>` : ""}</div>`;
    R.innerHTML = `<div class="pp-atas"><div><span class="eyebrow">${A.PERAN[P.peran]}</span><h1>Profil profesional</h1><p>Satu halaman tentang keahlian Anda, siap dibagikan ke atlet, klien, dan klub.</p></div><a href="klien.html">${P.peran === "pelatih" ? "Atlet" : "Klien"} saya</a></div>
      <div class="pp-tab" role="tablist" aria-label="Tampilan profil"><button type="button" role="tab" data-tab="isi" aria-selected="${tab === "isi"}">Isi profil</button><button type="button" role="tab" data-tab="lihat" aria-selected="${tab === "lihat"}">Lihat hasil</button></div>
      ${tab === "lihat" ? '<div class="pp-lihat" id="pp-lihat"></div>' : `<div class="pp-2"><div>
        <section class="card"><h2>Identitas</h2><div class="pp-foto">${A.foto(P)}<div><button type="button" class="btn btn-ghost btn-sm" data-a="foto">${P.foto ? "Ganti foto" : "Unggah foto"}</button><p class="note" style="margin:8px 0 0">Pilih foto wajah yang terang dengan latar polos.</p><input type="file" id="p-foto" accept="image/*" hidden></div></div>
          ${f("p-nama", 'Nama dan gelar <span class="req">*</span>', D.nama, 'maxlength="100" placeholder="Rina Wulandari, S.Gz., RD"')}${f("p-judul", "Judul profesional", D.judul, `maxlength="120" placeholder="${P.peran === "pelatih" ? "Pelatih fisik bulu tangkis" : "Dietisien olahraga untuk atlet muda"}"`)}
          <div class="row">${f("p-instansi", "Klub atau instansi", D.instansi, 'maxlength="120"')}${f("p-kota", "Kota", D.kota, 'maxlength="80"')}</div>
          <div class="field"><label for="p-tentang">Tentang Anda</label><textarea id="p-tentang" rows="6" maxlength="1500">${esc(D.tentang)}</textarea><small>Tulis siapa yang Anda bantu, cara Anda bekerja, dan hasil yang pernah dicapai.</small></div>
          ${f("p-keahlian", "Keahlian", D.keahlian.join(", "), "", "Pisahkan dengan koma, misalnya: latihan kekuatan, pencegahan cedera, periodisasi.")}${f("p-layanan", "Layanan", D.layanan.join(", "), "", "Misalnya: pendampingan daring, tes fisik, penyusunan menu.")}</section>
        ${A.JENIS.map(([k, n]) => { const L = D.riwayat.filter((x) => x.jenis === k); return `<section class="card"><h2>${n}</h2>${L.map(baris).join("")}${edit && edit.jenis === k && !L.some((x) => x.id === edit.id) ? formRiwayat(edit) : `<button type="button" class="btn btn-ghost btn-sm" data-tambah="${k}" style="margin-top:6px">Tambah ${n.toLowerCase()}</button>`}</section>`; }).join("")}
        <section class="card"><h2>Kontak dan tampilan publik</h2><div class="row">${f("p-ig", "Instagram", t.ig, 'maxlength="80" placeholder="namaakun"')}${f("p-li", "LinkedIn", t.linkedin, 'maxlength="200" inputmode="url"')}</div>${f("p-web", "Situs web", t.web, 'maxlength="200" inputmode="url"')}
          <label class="dl-cek"><input type="checkbox" id="p-wa"${D.tampilWa ? " checked" : ""}> <span>Tampilkan tombol WhatsApp ke nomor akun saya${P.wa ? ` (0${esc(String(P.wa).replace(/^62/, ""))})` : ""}.</span></label>
          <label class="dl-cek"><input type="checkbox" id="p-publik"${P.publik ? " checked" : ""}> <span><b>Tampilkan profil ke publik.</b> Siapa pun yang punya tautan bisa melihat foto, isi profil, dan riwayat Anda. Email dan tanggal lahir tidak ditampilkan.</span></label></section>
        <div class="pp-simpan"><button type="button" class="btn btn-primary" data-a="simpan">Simpan profil</button><span class="note" id="pp-st" role="status">${kotor ? "Ada perubahan yang belum disimpan" : ""}</span></div></div>
        <aside class="pp-sisi">${sisi()}</aside></div>`}`;
    if (tab === "lihat") A.gambar($("pp-lihat"), { ...P, wa: D.tampilWa ? P.wa : "" }, true);
  }

  /* ---------- Berkas ---------- */
  function kecilkan(file, sisi, persegi) {
    return new Promise((ok, no) => { const g = new Image(), u = URL.createObjectURL(file); g.onerror = () => { URL.revokeObjectURL(u); no(Error("gambar")); }; g.onload = () => {
      const k = Math.min(g.width, g.height), s = Math.min(1, sisi / (persegi ? k : Math.max(g.width, g.height))), c = document.createElement("canvas"); c.width = Math.round((persegi ? k : g.width) * s); c.height = Math.round((persegi ? k : g.height) * s);
      const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); persegi ? x.drawImage(g, (g.width - k) / 2, (g.height - k) / 2, k, k, 0, 0, c.width, c.height) : x.drawImage(g, 0, 0, c.width, c.height);
      URL.revokeObjectURL(u); ok(c.toDataURL("image/jpeg", persegi ? .86 : .88)); }; g.src = u; });
  }
  async function siapkanBerkas(f) {
    if (/^image\//.test(f.type)) return (await kecilkan(f, 2200)).split(",")[1];
    if (f.type !== "application/pdf" && !/\.pdf$/i.test(f.name)) throw Error("tipe"); if (f.size > MAKS) throw Error("besar");
    return new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1]); r.onerror = () => no(Error("baca")); r.readAsDataURL(f); });
  }
  async function simpanRiwayat(b) {
    const v = (i) => $(i) ? $(i).value.trim() : "", er = (t, i) => { $("r-er").textContent = t; if (i) $(i).focus(); }, L = LABEL[edit.jenis], berkas = $("r-berkas").files[0], ty = /^(19|20)\d{2}$/;
    const it = { ...edit, judul: v("r-judul"), lembaga: v("r-lembaga"), mulai: v("r-mulai"), selesai: v("r-selesai"), nomor: v("r-nomor"), ket: v("r-ket"), tampil: $("r-tampil").checked };
    if (it.judul.length < 2) return er(`Isi ${L[0].toLowerCase()}.`, "r-judul");
    if (it.mulai && !ty.test(it.mulai)) return er("Tulis tahun dengan empat angka, misalnya 2019.", "r-mulai");
    if (it.selesai && (!ty.test(it.selesai) || (it.mulai && +it.selesai < +it.mulai))) return er(`Periksa ${L[4].toLowerCase()}: empat angka dan tidak mendahului ${L[3].toLowerCase()}.`, "r-selesai");
    er(""); let isi = "";
    if (berkas) { b.disabled = true; try { isi = await siapkanBerkas(berkas); } catch (x) { b.disabled = false; return er(x.message === "besar" ? "Dokumen lebih dari 5 MB. Perkecil dulu, atau unggah fotonya." : "Dokumen tidak bisa dibaca. Pakai PDF, JPG, atau PNG.", "r-berkas"); } b.disabled = false; }
    edit = it; const ada = P.data.riwayat.some((x) => x.id === it.id);
    if (!await simpan(b, ada ? P.data.riwayat.map((x) => x.id === it.id ? it : x) : P.data.riwayat.concat(it))) return;
    if (isi) {
      b.disabled = true; b.textContent = "Mengunggah dokumen…"; let pesan = "";
      try { const j = await api({ aksi: "kons-prof-unggah", item: it.id, nama: berkas.name, isi }); if (j.ulang) return habis(); if (j.ok) terima(j); else pesan = j.pesan || "Dokumen belum terunggah."; } catch (x) { pesan = PUTUS; }
      if (pesan) { gambar(); $("r-er").textContent = "Keterangan tersimpan, tetapi dokumen belum terunggah. " + pesan; return; }
    }
    edit = null; gambar(); MK.toast(isi ? "Tersimpan. Dokumen menunggu pemeriksaan." : "Tersimpan");
  }

  /* ---------- Kejadian ---------- */
  const ubahAda = () => { kotor = true; if ($("pp-st")) $("pp-st").textContent = "Ada perubahan yang belum disimpan"; };
  R.addEventListener("input", (e) => { if (/^p-/.test(e.target.id) && e.target.id !== "p-foto") ubahAda(); });
  R.addEventListener("submit", (e) => { e.preventDefault(); if (e.target.id === "r-form") simpanRiwayat(e.target.querySelector("[type=submit]")); });
  R.addEventListener("change", async (e) => {
    if (e.target.id !== "p-foto" || !e.target.files[0]) return; let foto;
    try { foto = await kecilkan(e.target.files[0], 640, true); } catch (x) { return MK.toast("Foto tidak bisa dibaca. Pakai JPG atau PNG."); }
    MK.toast("Mengunggah foto…");
    try { const j = await api({ aksi: "kons-foto", foto }); if (j.ulang) return habis(); if (!j.ok) return MK.toast(j.pesan || "Foto belum tersimpan."); baca(); P.foto = foto; gambar(); MK.toast("Foto tersimpan"); } catch (x) { MK.toast(PUTUS); }
  });
  const buka = () => { gambar(); const f = $("r-judul"); if (f) { f.focus({ preventScroll: true }); $("r-form").scrollIntoView({ block: "start" }); } };
  const yakin = (b, t) => { if (b.dataset.yakin) return true; const a = b.textContent; b.dataset.yakin = 1; b.textContent = t; setTimeout(() => { if (b.isConnected && !b.disabled) { delete b.dataset.yakin; b.textContent = a; } }, 5000); return false; };
  R.addEventListener("click", async (e) => {
    const b = e.target.closest("button"); if (!b || b.type === "submit") return; const d = b.dataset, cari = (id) => P.data.riwayat.find((x) => x.id === id);
    if (d.tab) { baca(); edit = null; tab = d.tab; gambar(); }
    else if (d.tambah) { baca(); edit = { id: "r" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), jenis: d.tambah, judul: "", lembaga: "", mulai: "", selesai: "", nomor: "", ket: "", tampil: false }; buka(); }
    else if (d.ubah) { baca(); edit = { ...cari(d.ubah) }; buka(); }
    else if (d.hapus) { const it = cari(d.hapus); if (yakin(b, it.berkas ? "Tekan lagi: hapus beserta dokumennya" : "Tekan lagi untuk menghapus") && await simpan(b, P.data.riwayat.filter((x) => x !== it))) { gambar(); MK.toast("Dihapus"); } }
    else if (d.lepas) { if (!yakin(b, "Tekan lagi untuk menghapus")) return; baca(); const isian = { ...P.data }, pub = P.publik, kt = kotor; b.disabled = true;
      try { const j = await api({ aksi: "kons-prof-hapus-berkas", item: d.lepas }); if (j.ulang) return habis(); if (j.ok) { terima(j); if (kt) { P.data = { ...isian, riwayat: P.data.riwayat }; P.publik = pub; } gambar(); return MK.toast("Dokumen dihapus"); } MK.toast(j.pesan || "Dokumen belum terhapus."); } catch (x) { MK.toast(PUTUS); } b.disabled = false; }
    else if (d.lihat) A.bukaBerkas(cari(d.lihat).judul, { token: token(), item: d.lihat });
    else if (d.berkas) A.bukaBerkas(d.nama, { token: token(), item: d.berkas });
    else if (d.a === "batal") { baca(); edit = null; gambar(); }
    else if (d.a === "foto") $("p-foto").click();
    else if (d.a === "simpan") { const mulai = P.publik; if (await simpan(b)) { gambar(); MK.toast(P.publik && !mulai ? "Profil Anda sudah tampil ke publik" : "Profil tersimpan"); } }
    else if (d.a === "bagikan") A.bagikan(P.data.nama, A.alamat(P.slug));
    else if (d.a === "kartu") { b.disabled = true; try { const bl = await A.kartu(P, A.alamat(P.slug)), a = document.createElement("a"); a.href = URL.createObjectURL(bl); a.download = `profil-${P.slug}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); } catch (x) { MK.toast("Kartu belum bisa dibuat. Coba lagi."); } b.disabled = false; }
  });
  window.addEventListener("beforeunload", (e) => { if (kotor) e.preventDefault(); });

  try {
    const akun = await window.MKKunci.ambilAkun();
    if (!akun) return pintuMasuk();
    if (!akun.profil || !A.PERAN[akun.profil.peran]) return pintu("Pilih peran dulu", "Profil profesional tersedia untuk pelatih dan dietisien / ahli gizi. Pilih peran Anda, lalu buka halaman ini lagi.", "klien.html", "Pilih peran");
    const j = await api({ aksi: "kons-prof-muat" });
    if (!j.ok) return j.ulang ? habis() : pintu("Profil belum bisa dibuka", esc(j.pesan || PUTUS), "profil-profesional.html", "Muat ulang");
    terima(j);
    const u = P.data.riwayat.find((x) => x.id === ubah);
    try { sessionStorage.removeItem("mk-ubah-dokumen"); } catch (e) { /* abaikan */ }
    if (u) { edit = { ...u }; history.replaceState(null, "", location.pathname); buka(); } else gambar();
  } catch (e) { pintu("Profil belum bisa dimuat", PUTUS, "profil-profesional.html", "Muat ulang"); }
});
