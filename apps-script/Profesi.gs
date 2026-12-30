/*
 * Profil profesional pelatih dan dietisien / ahli gizi (profil-profesional.html, ahli.html).
 *   kons-prof-muat, kons-prof-simpan          pemilik membaca dan menyimpan profilnya
 *   kons-prof-unggah, kons-prof-hapus-berkas  satu berkas (JPG, PNG, WebP, PDF) untuk setiap riwayat
 *   kons-prof-berkas                          isi berkas: pemilik, pengelola, atau publik bila diizinkan
 *   kons-prof-lihat                           halaman publik, tanpa masuk
 *   kons-prof-admin                           pengelola memeriksa berkas dan menahan profil
 * Berkas tersimpan pribadi di folder Drive pemilik. Publik hanya bisa membukanya bila pemilik memilih
 * menampilkannya DAN pengelola sudah memeriksanya. Mengubah isi atau berkas membatalkan tanda terverifikasi.
 * Saat pengelola meminta perbaikan, pemilik menerima email berisi alasannya (profEmailPerbaikan_).
 */
const PROF = { MAX_BERKAS: 5 * 1024 * 1024, MAX_RIWAYAT: 40, MAX_UNGGAH_HARI: 40, TAB: 'Profil Profesi', TAB_BERKAS: 'Berkas Profesi',
  JENIS: ['pendidikan', 'lisensi', 'sertifikasi', 'pengalaman', 'prestasi'] };
const KOLOM_PROF = ['Email', 'Nama', 'Slug', 'Publik', 'Ditahan', 'Data (JSON)', 'Diperbarui'];
const KOLOM_PBERKAS = ['ID', 'Email', 'ID riwayat', 'Nama berkas', 'Tipe', 'Drive ID', 'Ukuran', 'Waktu'];

function profesi_(d) {
  if (d.aksi === 'kons-prof-lihat') return profLihat_(d);
  if (d.aksi === 'kons-prof-berkas') return profBerkas_(d);
  const email = sesi_(d);
  if (!email) return { ok: false, ulang: true, pesan: 'Sesi berakhir. Silakan masuk lagi.' };
  if (d.aksi === 'kons-prof-admin') return profAdmin_(email, d);
  const akun = cariKlien_(email);
  if (!akun || ['pelatih', 'ahligizi'].indexOf(akun.data.peran) < 0) return { ok: false, peran: true, pesan: 'Profil profesional untuk akun pelatih atau ahli gizi.' };
  if (d.aksi === 'kons-prof-muat') return profMuat_(email, akun);
  if (d.aksi === 'kons-prof-simpan') return profSimpan_(email, akun, d);
  if (d.aksi === 'kons-prof-unggah') return profUnggah_(email, akun, d);
  if (d.aksi === 'kons-prof-hapus-berkas') return profHapusBerkas_(email, akun, d);
  return { ok: false, pesan: 'Permintaan tidak dikenali.' };
}

/* ---------- Baca tab ---------- */
const profTeks_ = function (v) { return String(v == null ? '' : v).replace(/^'/, ''); };
function profSemua_() {
  const sh = tab_(PROF.TAB, KOLOM_PROF), n = sh.getLastRow();
  if (n < 2) return [];
  return sh.getRange(2, 1, n - 1, KOLOM_PROF.length).getValues().map(function (r, i) {
    let data = {}; try { data = JSON.parse(r[5] || '{}'); } catch (e) { /* data rusak: dianggap kosong */ }
    return { baris: i + 2, email: profTeks_(r[0]).toLowerCase(), nama: profTeks_(r[1]), slug: profTeks_(r[2]), publik: r[3] === 'Ya', ditahan: r[4] === 'Ya', data: data, diperbarui: profTeks_(r[6]) };
  });
}
function profBerkasSemua_() {
  const sh = tab_(PROF.TAB_BERKAS, KOLOM_PBERKAS), n = sh.getLastRow();
  if (n < 2) return [];
  return sh.getRange(2, 1, n - 1, KOLOM_PBERKAS.length).getValues().map(function (r, i) {
    return { baris: i + 2, id: String(r[0]), email: profTeks_(r[1]).toLowerCase(), item: String(r[2]), nama: profTeks_(r[3]), tipe: String(r[4]), drive: String(r[5]), waktu: String(r[7]) };
  });
}
const profCari_ = function (email) { return profSemua_().filter(function (x) { return x.email === email; })[0] || null; };
/** Sidik isi riwayat dan berkasnya: pengelola hanya bisa mengesahkan persis yang dilihatnya. */
const profSidik_ = function (it, b) { return hash_(JSON.stringify([it.jenis, it.judul, it.lembaga, it.mulai, it.selesai, it.nomor, b ? b.id : ''])).slice(0, 24); };

/* ---------- Bersihkan isian ---------- */
function profBersih_(p) {
  p = p || {};
  const daftar = function (v) { return (Array.isArray(v) ? v : []).map(function (x) { return bersih_(x, 60); }).filter(String).slice(0, 12); };
  const url = function (v) { v = bersih_(v, 200); if (v && !/^https?:\/\//i.test(v)) v = 'https://' + v; return /^https?:\/\/[^\s"'<>\\]+\.[^\s"'<>\\]{2,}$/i.test(v) ? v : ''; };
  const thn = function (v) { v = String(v || '').trim(); return /^(19|20)\d{2}$/.test(v) ? v : ''; };
  const id = {}, t = p.tautan || {};
  return {
    nama: bersih_(p.nama, 100), judul: bersih_(p.judul, 120), instansi: bersih_(p.instansi, 120), kota: bersih_(p.kota, 80), tentang: bersih_(p.tentang, 1500),
    keahlian: daftar(p.keahlian), layanan: daftar(p.layanan), tampilWa: p.tampilWa === true,
    tautan: { ig: bersih_(t.ig, 80).replace(/^.*instagram\.com\//i, '').replace(/^@/, '').replace(/[^\w.].*$/, '').slice(0, 30), linkedin: url(t.linkedin), web: url(t.web) },
    riwayat: (Array.isArray(p.riwayat) ? p.riwayat : []).slice(0, PROF.MAX_RIWAYAT).map(function (x) {
      x = x || {};
      return { id: String(x.id || '').replace(/[^\w-]/g, '').slice(0, 24), jenis: PROF.JENIS.indexOf(x.jenis) >= 0 ? x.jenis : 'pengalaman', judul: bersih_(x.judul, 140), lembaga: bersih_(x.lembaga, 140),
        mulai: thn(x.mulai), selesai: thn(x.selesai), nomor: bersih_(x.nomor, 60), ket: bersih_(x.ket, 600), tampil: x.tampil === true };
    }).filter(function (x) { if (!x.id || id[x.id] || x.judul.length < 2) return false; id[x.id] = 1; return true; })
  };
}

/* ---------- Pemilik ---------- */
function profMuat_(email, akun) {
  const p = profCari_(email), B = profBerkasSemua_().filter(function (b) { return b.email === email; }), a = akun.data;
  const data = p ? p.data : { nama: a.nama, judul: a.profesi, kota: a.asal, riwayat: [] };
  (data.riwayat || []).forEach(function (it) { const b = B.filter(function (x) { return x.item === it.id; })[0]; it.berkas = b ? { nama: b.nama, tipe: b.tipe } : null; });
  return { ok: true, data: data, baru: !p, slug: p ? p.slug : '', publik: !!(p && p.publik), ditahan: !!(p && p.ditahan), foto: fotoBase64_(a.foto), peran: a.peran, wa: a.wa };
}

function profSlug_(nama, semua) {
  const dasar = String(nama || '').split(',')[0].normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50) || 'ahli';
  let s = dasar, i = 2;
  while (semua.some(function (x) { return x.slug === s; })) s = dasar + '-' + (i++);
  return s;
}

function profSimpan_(email, akun, d) {
  const data = profBersih_(d.data);
  if (data.nama.length < 3) return { ok: false, pesan: 'Isi nama lengkap.' };
  const lock = LockService.getScriptLock(); lock.waitLock(15000);
  try {
    const semua = profSemua_(), ada = semua.filter(function (x) { return x.email === email; })[0] || null, B = profBerkasSemua_().filter(function (b) { return b.email === email; });
    const lama = {}; ((ada && ada.data.riwayat) || []).forEach(function (x) { lama[x.id] = x; });
    data.riwayat.forEach(function (it) {
      const b = B.filter(function (x) { return x.item === it.id; })[0], l = lama[it.id];
      // Status pemeriksaan hanya milik server: kiriman dari peramban diabaikan.
      const sama = l && b && profSidik_(l, b) === profSidik_(it, b);
      it.cek = !b ? '' : sama ? l.cek || 'menunggu' : 'menunggu';
      it.catatan = sama ? l.catatan || '' : '';
    });
    const json = JSON.stringify(data);
    if (json.length > 45000) return { ok: false, pesan: 'Isi profil terlalu panjang. Ringkas beberapa keterangan.' };
    const slug = ada ? ada.slug : profSlug_(akun.data.nama, semua);
    const baris = [aman_(email), aman_(data.nama), slug, d.publik === true ? 'Ya' : 'Tidak', ada && ada.ditahan ? 'Ya' : 'Tidak', json, waktu_()];
    const sh = tab_(PROF.TAB, KOLOM_PROF);
    if (ada) sh.getRange(ada.baris, 1, 1, baris.length).setValues([baris]); else sh.appendRow(baris);
    // Riwayat yang dihapus: berkasnya ikut dipindahkan ke Sampah Drive.
    B.filter(function (b) { return !data.riwayat.some(function (it) { return it.id === b.item; }); }).sort(function (x, y) { return y.baris - x.baris; }).forEach(profBuang_);
  } finally { lock.releaseLock(); }
  return profMuat_(email, akun);
}

function profBuang_(b) {
  try { DriveApp.getFileById(b.drive).setTrashed(true); } catch (e) { /* sudah tidak ada */ }
  tab_(PROF.TAB_BERKAS, KOLOM_PBERKAS).deleteRow(b.baris);
}

function profTandai_(p, item, ubah) {
  p.data.riwayat.forEach(function (it) { if (it.id === item) Object.keys(ubah).forEach(function (k) { it[k] = ubah[k]; }); });
  tab_(PROF.TAB, KOLOM_PROF).getRange(p.baris, 6).setValue(JSON.stringify(p.data));
}

function profUnggah_(email, akun, d) {
  const isi = String(d.isi || ''), item = String(d.item || '');
  if (isi.length > PROF.MAX_BERKAS * 1.4) return { ok: false, pesan: 'Berkas terlalu besar. Maksimal 5 MB.' };
  let b; try { b = Utilities.base64Decode(isi); } catch (e) { return { ok: false, pesan: 'Berkas tidak terbaca.' }; }
  if (!b.length || b.length > PROF.MAX_BERKAS) return { ok: false, pesan: b.length ? 'Berkas terlalu besar. Maksimal 5 MB.' : 'Berkas kosong.' };
  const tipe = sjTipe_(b); // SiklusJuara.gs: dari isi berkas, bukan dari namanya
  if (!tipe) return { ok: false, pesan: 'Pakai berkas PDF, JPG, PNG, atau WebP.' };
  const c = CacheService.getScriptCache(), kk = 'prfu:' + hash_(email) + fmtTgl_(new Date()), n = Number(c.get(kk) || 0);
  if (n >= PROF.MAX_UNGGAH_HARI) return { ok: false, pesan: 'Batas unggahan hari ini tercapai. Lanjutkan besok.' };
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const p = profCari_(email);
    if (!p || !(p.data.riwayat || []).some(function (it) { return it.id === item; })) return { ok: false, pesan: 'Simpan riwayatnya dulu, lalu unggah berkas.' };
    const nama = bersih_(String(d.nama || 'berkas').replace(/\.[^.]+$/, '').replace(/[^\p{L}\p{N} ._-]/gu, ' ').replace(/\s+/g, ' '), 80) || 'berkas';
    const f = folderKlien_(email, akun.data.nama).createFile(Utilities.newBlob(b, tipe[0], 'Profil - ' + nama + '.' + tipe[1]));
    profBerkasSemua_().filter(function (x) { return x.email === email && x.item === item; }).sort(function (x, y) { return y.baris - x.baris; }).forEach(profBuang_);
    tab_(PROF.TAB_BERKAS, KOLOM_PBERKAS).appendRow(['P' + Utilities.getUuid().replace(/-/g, ''), aman_(email), item, aman_(nama), tipe[0], f.getId(), b.length, waktu_()]);
    profTandai_(p, item, { cek: 'menunggu', catatan: '' });
    c.put(kk, String(n + 1), 86400);
  } finally { lock.releaseLock(); }
  return profMuat_(email, akun);
}

function profHapusBerkas_(email, akun, d) {
  const lock = LockService.getScriptLock(); lock.waitLock(15000);
  try {
    const p = profCari_(email), item = String(d.item || '');
    profBerkasSemua_().filter(function (x) { return x.email === email && x.item === item; }).sort(function (x, y) { return y.baris - x.baris; }).forEach(profBuang_);
    if (p) profTandai_(p, item, { cek: '', catatan: '' });
  } finally { lock.releaseLock(); }
  return profMuat_(email, akun);
}

/* ---------- Halaman publik ---------- */
function profPublik_(slug) {
  slug = String(slug || '').toLowerCase();
  if (!/^[a-z0-9-]{1,60}$/.test(slug)) return null;
  const p = profSemua_().filter(function (x) { return x.slug === slug; })[0];
  if (!p || !p.publik || p.ditahan) return null;
  const akun = cariKlien_(p.email);
  return akun && ['pelatih', 'ahligizi'].indexOf(akun.data.peran) >= 0 ? { p: p, akun: akun.data } : null;
}
function profLihat_(d) {
  const x = profPublik_(d.p);
  if (!x) return { ok: false, pesan: 'Profil ini tidak ada atau sedang tidak ditampilkan.' };
  const D = x.p.data;
  return { ok: true, slug: x.p.slug, peran: x.akun.peran, foto: fotoBase64_(x.akun.foto), wa: D.tampilWa ? x.akun.wa : '',
    data: { nama: D.nama, judul: D.judul, instansi: D.instansi, kota: D.kota, tentang: D.tentang, keahlian: D.keahlian, layanan: D.layanan, tautan: D.tautan,
      riwayat: (D.riwayat || []).map(function (it) { return { id: it.id, jenis: it.jenis, judul: it.judul, lembaga: it.lembaga, mulai: it.mulai, selesai: it.selesai, nomor: it.nomor, ket: it.ket, sah: it.cek === 'sah', lihat: it.cek === 'sah' && it.tampil === true }; }) } };
}
function profBerkas_(d) {
  const item = String(d.item || ''); let email = '';
  if (d.p) {
    const x = profPublik_(d.p), it = x && x.p.data.riwayat.filter(function (r) { return r.id === item; })[0];
    if (!it || it.cek !== 'sah' || it.tampil !== true) return { ok: false, pesan: 'Berkas ini tidak ditampilkan.' };
    email = x.p.email;
  } else {
    const saya = sesi_(d); if (!saya) return { ok: false, ulang: true, pesan: 'Sesi berakhir. Silakan masuk lagi.' };
    email = d.email && isAdmin_(saya) ? String(d.email).toLowerCase() : saya;
  }
  const b = profBerkasSemua_().filter(function (x) { return x.email === email && x.item === item; })[0];
  if (!b) return { ok: false, pesan: 'Berkas tidak ditemukan.' };
  return { ok: true, tipe: b.tipe, nama: b.nama, isi: Utilities.base64Encode(DriveApp.getFileById(b.drive).getBlob().getBytes()) };
}

/* ---------- Pengelola ---------- */
function profAdmin_(email, d) {
  if (!isAdmin_(email)) return { ok: false, pesan: 'Khusus pengelola.' };
  let surat = null, email_ = '';
  if (d.periksa || d.tahan) {
    const lock = LockService.getScriptLock(); lock.waitLock(15000);
    try {
      const u = d.periksa || d.tahan, p = profCari_(String(u.email || '').toLowerCase());
      if (!p) return { ok: false, pesan: 'Profil tidak ditemukan.' };
      if (d.tahan) tab_(PROF.TAB, KOLOM_PROF).getRange(p.baris, 5).setValue(u.nilai === true ? 'Ya' : 'Tidak');
      else {
        const it = (p.data.riwayat || []).filter(function (x) { return x.id === u.item; })[0], b = profBerkasSemua_().filter(function (x) { return x.email === p.email && x.item === u.item; })[0];
        if (!it || !b || profSidik_(it, b) !== u.sidik) return { ok: false, berubah: true, pesan: 'Isi atau berkasnya baru saja diubah pemilik. Muat ulang, lalu periksa lagi.' };
        if (['sah', 'tolak'].indexOf(u.hasil) < 0) return { ok: false, pesan: 'Pilih hasil pemeriksaan.' };
        if (u.hasil === 'tolak' && bersih_(u.catatan, 300).length < 5) return { ok: false, pesan: 'Tulis alasan agar pemilik bisa memperbaikinya.' };
        profTandai_(p, it.id, { cek: u.hasil, catatan: u.hasil === 'tolak' ? bersih_(u.catatan, 300) : '' });
        if (u.hasil === 'tolak') surat = { p: p, it: it, catatan: bersih_(u.catatan, 300) };
      }
    } finally { lock.releaseLock(); }
    if (surat) email_ = profEmailPerbaikan_(surat.p, surat.it, surat.catatan) ? 'terkirim' : 'gagal';
  }
  const B = profBerkasSemua_();
  return { ok: true, email: email_, profil: profSemua_().map(function (p) {
    const akun = cariKlien_(p.email);
    return { email: p.email, nama: p.nama, slug: p.slug, publik: p.publik, ditahan: p.ditahan, diperbarui: p.diperbarui, peran: akun ? akun.data.peran : '', judul: p.data.judul || '',
      riwayat: (p.data.riwayat || []).map(function (it) {
        const b = B.filter(function (x) { return x.email === p.email && x.item === it.id; })[0];
        return { id: it.id, jenis: it.jenis, judul: it.judul, lembaga: it.lembaga, mulai: it.mulai, selesai: it.selesai, nomor: it.nomor, cek: it.cek || '', catatan: it.catatan || '', tampil: it.tampil === true, berkas: b ? { nama: b.nama, waktu: b.waktu } : null, sidik: b ? profSidik_(it, b) : '' };
      }) };
  }) };
}

/** Isi email permintaan perbaikan: subjek, versi HTML, dan versi teks. */
function profIsiPerbaikan_(nama, it, catatan) {
  const s = sapaan_(nama), url = 'https://murykuswari.com/profil-profesional.html?ubah=' + encodeURIComponent(it.id), judul = it.judul + (it.lembaga ? ' (' + it.lembaga + ')' : '');
  const halo = 'Halo' + (s ? ' ' + s : '') + ',', buka = 'Terima kasih sudah melengkapi profil profesional Anda. Dokumen berikut perlu sedikit perbaikan sebelum bisa kami tandai terverifikasi.';
  const langkah = 'Buka profil Anda, perbaiki keterangannya atau unggah dokumen baru, lalu simpan. Setelah itu kami periksa lagi.';
  const tenang = 'Dokumen ini tidak bisa dibuka pengunjung selama belum terverifikasi. Bagian lain dari profil Anda tidak berubah.';
  const kaki = 'Anda menerima email ini karena mengunggah dokumen di murykuswari.com. Ada yang kurang jelas? Balas saja email ini.';
  const p = function (t, g) { return '<p style="margin:0 0 16px;font-size:16px;line-height:1.6;' + (g || '') + '">' + t + '</p>'; };
  const html = '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:0;background:#f2f6fa">' +
    '<div style="display:none;max-height:0;overflow:hidden">' + esc_(catatan) + '</div>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2f6fa"><tr><td align="center" style="padding:24px 12px">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;background:#ffffff;border-radius:18px;font-family:Arial,Helvetica,sans-serif;color:#0b1e33;text-align:left">' +
    '<tr><td style="background:#003a63;border-radius:18px 18px 0 0;padding:26px 28px"><img src="https://murykuswari.com/assets/img/logo-mk-email.png" width="48" height="48" alt="Mury Kuswari" style="display:block;margin:0 0 16px">' +
    '<h1 style="margin:0;font-size:25px;line-height:1.25;color:#ffffff">Satu dokumen perlu diperbaiki</h1></td></tr>' +
    '<tr><td style="padding:26px 28px 10px">' + p(esc_(halo)) + p(esc_(buka)) +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;background:#f2f6fa;border-radius:12px"><tr><td style="padding:18px 20px;font-size:16px;line-height:1.55;word-break:break-word"><b>' + esc_(judul) + '</b><br><br><span style="font-size:14px;color:#4b6178">Yang perlu diperbaiki</span><br>' + esc_(catatan) + '</td></tr></table>' +
    p(esc_(langkah)) + '<p style="margin:0 0 20px"><a href="' + esc_(url) + '" style="display:inline-block;background:#f05828;color:#2b0d00;font-size:16px;font-weight:bold;text-decoration:none;border-radius:99px;padding:13px 24px">Perbaiki dokumen</a></p>' +
    p(esc_(tenang), 'font-size:14px;color:#4b6178') + p('Salam sehat,<br><b>Mury Kuswari</b><br><span style="font-size:14px;color:#4b6178">Gizi Olahraga &amp; Kebugaran</span>') + '</td></tr>' +
    '<tr><td style="padding:14px 28px 24px;border-top:1px solid #dde7f1;font-size:12px;line-height:1.5;color:#4b6178">' + esc_(kaki) + '<br><a href="https://murykuswari.com/" style="color:#0070b8">www.murykuswari.com</a></td></tr></table></td></tr></table></body></html>';
  return { subject: 'Dokumen perlu diperbaiki: ' + it.judul, htmlBody: html, body: [halo, buka, judul + '\nYang perlu diperbaiki: ' + catatan, langkah + '\n' + url, tenang, 'Salam sehat,\nMury Kuswari\nGizi Olahraga & Kebugaran', kaki].join('\n\n') };
}
/** Panggil di luar kunci, setelah hasil pemeriksaan tersimpan. Tidak pernah menggagalkan pemeriksaan. */
function profEmailPerbaikan_(p, it, catatan) {
  try {
    if (MailApp.getRemainingDailyQuota() <= SAMBUTAN.SISA_KUOTA) return false; // sisanya untuk kode masuk
    const x = profIsiPerbaikan_(p.nama, it, catatan);
    kirimEmail_({ to: p.email, replyTo: KONS.EMAIL_PEMILIK, name: 'Mury Kuswari', subject: x.subject, htmlBody: x.htmlBody, body: x.body });
    return true;
  } catch (e) { console.error(e); return false; }
}
