/**
 * Siklus Juara (siklus-juara.html): pendaftaran atlet, pelatih, asisten pelatih, dan pengurus,
 * serta penyimpanan program latihan. Satu proyek dengan Kode.gs, Konsultasi.gs, dan Pendaftaran.gs.
 *
 * Login memakai akun murykuswari.com yang sama (kode email, sesi_). Tidak ada kata sandi baru.
 *
 * Penyimpanan (Drive pemilik):
 *   Sheet "Database Konsultasi Gizi Olahraga"
 *     tab "Siklus Juara Anggota"  satu baris per anggota
 *     tab "Siklus Juara Tim"      satu baris per pelatih (tim dan tipe atlet)
 *     tab "Siklus Juara Berkas"   daftar foto dan dokumen yang diunggah
 *   Folder "Siklus Juara/<Peran>/<Nama> – <email>/"
 *     Foto, Sertifikat, Dokumentasi latihan, dan "data-program (jangan diubah).json"
 *
 * Hak akses diperiksa di sini, bukan di browser:
 *   atlet    data sendiri
 *   pelatih  atlet yang memilihnya
 *   asisten  atlet pelatihnya, setelah disetujui pelatih itu
 *   pengurus melihat atlet dengan nama klub yang sama, setelah disetujui pengelola situs
 *   admin    (KONS.ADMIN) melihat semua, menyetujui pengurus, memverifikasi pelatih
 *
 * Jalankan siapkanSiklusJuara() sekali dari editor untuk membuat tab dan folder.
 */

const SJ = {
  TAB: 'Siklus Juara Anggota', TAB_TIM: 'Siklus Juara Tim', TAB_BERKAS: 'Siklus Juara Berkas',
  FOLDER: 'Siklus Juara',
  FOLDER_PERAN: { atlet: 'Atlet', pelatih: 'Pelatih', asisten: 'Asisten pelatih', pengurus: 'Pengurus', '': 'Belum lengkap' },
  NAMA_PERAN: { atlet: 'Atlet', pelatih: 'Pelatih', asisten: 'Asisten pelatih', pengurus: 'Pengurus' },
  FOLDER_BERKAS: { foto: 'Foto', dok: 'Sertifikat', latihan: 'Dokumentasi latihan' },
  MAX_BERKAS: 8 * 1024 * 1024,     // ukuran satu berkas
  MAX_UNGGAH_HARI: 60,             // unggahan per akun per hari
  MAX_DATA: 6 * 1024 * 1024,       // ukuran data program per anggota
  KABARI: true,                    // email saat ada asisten/pengurus menunggu persetujuan
  HALAMAN: 'https://murykuswari.com/siklus-juara.html'
};
const KOLOM_SJ = ['ID', 'Email', 'Nama', 'Peran', 'Status', 'Terverifikasi', 'Cabang', 'Klub/instansi', 'ID pelatih', 'Nama pelatih', 'WhatsApp', 'Jenis kelamin', 'Tanggal lahir', 'Kota',
  'Persetujuan data', 'Persetujuan wali', 'Terdaftar', 'Diperbarui', 'Jumlah dokumen', 'Folder', 'ID berkas data', 'Profil (JSON)'];
const KOLOM_SJT = ['ID pelatih', 'Nama pelatih', 'Diperbarui', 'Jumlah tim', 'Data (JSON)'];
const KOLOM_SJB = ['ID berkas', 'ID pemilik', 'Jenis', 'Nama', 'Tipe', 'ID Drive', 'Diunggah', 'Pengunggah'];
// Cabang Siklus Juara -> kode cabang di profil klien (PG.CABOR di assets/js/program-engine.js).
const SJ_CABOR = { sepakbola: 'sepakbola', futsal: 'sepakbola', basket: 'basket', voli: 'voli', rugby: 'hoki', bulutangkis: 'bulutangkis', tenis: 'tenis', tenismeja: 'tenis', silat: 'pencaksilat', taekwondo: 'taekwondo', karate: 'karate',
  judo: 'judo', tinju: 'tinju', lari: 'maraton', renang: 'renang', sepeda: 'sepeda', dayung: 'dayung', triatlon: 'sepeda', sprint: 'sprint', lompat: 'sprint', angkatbesi: 'angkatbesi', powerlifting: 'angkatbesi', lempar: 'angkatbesi',
  panahan: 'panahan', menembak: 'panahan', senam: 'senam' };
// Ringkasan pemakaian per anggota, supaya dashboard pengelola tidak perlu membuka berkas data satu per satu.
const TAB_SJA = 'Siklus Juara Aktivitas';
const KOLOM_SJA = ['ID', 'Nama', 'Terakhir aktif', 'Program', 'Hari tercatat', 'Catatan terakhir', 'Target', 'Target menunggu', 'Target disahkan'];
const TAB_SJD = 'Siklus Juara Jadwal';
const KOLOM_SJD = ['ID', 'ID pelatih', 'Jenis', 'Judul', 'Tanggal', 'Jam', 'Durasi (menit)', 'Lokasi', 'Catatan', 'Untuk (ID atlet)', 'Ulang mingguan sampai', 'Diisi oleh', 'Diperbarui'];
const TAB_SJN = 'Siklus Juara Notifikasi';
const KOLOM_SJN = ['ID', 'Untuk', 'Kunci', 'Jenis', 'Judul', 'Isi', 'Tujuan', 'Waktu', 'Dibaca'];
const SJ_JENIS = ['plans', 'logs', 'tests', 'evals'];

/**
 * Masa gratis semua layanan digital: Pengukuran Lengkap, Pendampingan Atlet, dan Academy Premium (WIB, termasuk hari terakhir).
 * Konsultasi langsung dan telaah tertulis oleh ahli tidak termasuk. Samakan dengan SITE.gratis di config.js.
 */
const GRATIS = { MULAI: '2026-12-23', SAMPAI: '2027-01-22' };
function gratis_() { const h = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd'); return h >= GRATIS.MULAI && h <= GRATIS.SAMPAI; }
function gratisAkhir_() { return new Date(GRATIS.SAMPAI + 'T23:59:59+07:00'); }
/** Pendampingan gratis: catat satu periode sampai masa gratis selesai, supaya ringkasan dan dasbor pengelola tetap berjalan. */
function gratisDamping_(email) {
  const akun = cariKlien_(email); if (!akun) return false;
  const id = 'GRATIS-' + sjId_(email), lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    if (semuaPeriode_().some(function (p) { return p.id === id; })) return true;
    tab_('Langganan', KOLOM_LANGGANAN).appendRow([id, aman_(email), aman_(akun.data.nama), new Date(), gratisAkhir_(), waktu_(), '', '']);
    return true;
  } finally { lock.releaseLock(); }
}

function siapkanSiklusJuara() {
  tab_(SJ.TAB, KOLOM_SJ); tab_(SJ.TAB_TIM, KOLOM_SJT); tab_(SJ.TAB_BERKAS, KOLOM_SJB);
  Object.keys(SJ.FOLDER_PERAN).forEach(function (p) { sjFolderPeran_(p); });
  console.log('Siklus Juara siap. Folder: ' + sjSub_(DriveApp.getFolderById(KONS.FOLDER_ID), SJ.FOLDER).getUrl());
}

function siklusJuara_(d) {
  if (d.aksi === 'kons-sj-cek') return { ok: true, sj: 1 };
  const email = sesi_(d);
  if (!email) return { ok: false, ulang: true, pesan: 'Sesi berakhir. Silakan masuk lagi.' };
  if (isDemo_(email)) return { ok: false, pesan: 'Akun demo tidak dapat dipakai di Siklus Juara.' };
  switch (d.aksi) {
    case 'kons-sj-muat': return d.pantau ? sjPantau_(email) : sjMuat_(email, d);
    case 'kons-sj-profil': return sjProfil_(email, d);
    case 'kons-sj-ruang': return sjRuang_(email, d);
    case 'kons-sj-simpan': return sjSimpan_(email, d);
    case 'kons-sj-tim': return sjTim_(email, d);
    case 'kons-sj-setujui': return sjSetujui_(email, d);
    case 'kons-sj-unggah': return sjUnggah_(email, d);
    case 'kons-sj-berkas': return sjBerkas_(email, d);
    case 'kons-sj-hapus-berkas': return sjHapusBerkas_(email, d);
  }
  return { ok: false, pesan: 'Permintaan tidak dikenali.' };
}

/* ---------- Anggota ---------- */

function sjId_(email) { return 'u' + hash_('sj:' + email).replace(/[^A-Za-z0-9]/g, '').slice(0, 20); }
/** Zona waktu berkas Sheet. Tanggal yang dibaca dari sel harus ditulis kembali dengan zona yang sama, bukan selalu WIB. */
let SJ_ZONA_ = '';
function sjZona_() { if (!SJ_ZONA_) SJ_ZONA_ = ss_().getSpreadsheetTimeZone() || 'Asia/Jakarta'; return SJ_ZONA_; }
function sjTeks_(v) { return String(v == null ? '' : v).replace(/^'/, ''); }

function sjAnggota_() {
  const sh = tab_(SJ.TAB, KOLOM_SJ), n = sh.getLastRow();
  if (n < 2) return [];
  return sh.getRange(2, 1, n - 1, KOLOM_SJ.length).getValues().map(function (r, i) {
    let p = {}; try { p = JSON.parse(sjTeks_(r[21]) || '{}'); } catch (e) { p = {}; }
    return { baris: i + 2, id: String(r[0]), email: sjTeks_(r[1]).toLowerCase(), nama: sjTeks_(r[2]), peran: String(r[3]), status: String(r[4]), vf: r[5] === 'Ya', klub: sjTeks_(r[7]), pelatih: String(r[8] || ''),
      wa: String(r[10]).replace(/\D/g, ''), jk: String(r[11] || ''), lahir: r[12] instanceof Date ? Utilities.formatDate(r[12], sjZona_(), 'yyyy-MM-dd') : sjTeks_(r[12]), kota: sjTeks_(r[13]),
      setuju: r[14] === 'Ya', wali: r[15] === 'Ya', terdaftar: r[16], folder: String(r[19] || ''), berkas: String(r[20] || ''), p: p };
  });
}
function sjCari_(semua, id) { return semua.filter(function (x) { return x.id === id; })[0] || null; }
function sjKlub_(s) { return String(s || '').trim().toLowerCase().replace(/\s+/g, ' '); }

/** Hak u atas data milik o: 'tulis', 'baca', atau ''. */
function sjHak_(u, o, admin) {
  if (!o) return '';
  if (u && u.id === o.id) return 'tulis';
  if (u && u.status === 'aktif' && o.peran === 'atlet' && o.status === 'aktif') {
    if (u.peran === 'pelatih' && o.pelatih === u.id) return 'tulis';
    if (u.peran === 'asisten' && u.pelatih && o.pelatih === u.pelatih) return 'tulis';
    if (u.peran === 'pengurus' && sjKlub_(u.klub) && sjKlub_(o.klub) === sjKlub_(u.klub)) return 'baca';
  }
  return admin ? 'baca' : '';
}

function sjTimSemua_() {
  const sh = tab_(SJ.TAB_TIM, KOLOM_SJT), n = sh.getLastRow(), o = {};
  if (n > 1) sh.getRange(2, 1, n - 1, KOLOM_SJT.length).getValues().forEach(function (r, i) {
    try { o[String(r[0])] = { baris: i + 2, data: JSON.parse(sjTeks_(r[4]) || '{}') }; } catch (e) { /* baris rusak dilewati */ }
  });
  return o;
}
function sjTimMilik_(u) { return !u ? '' : u.peran === 'asisten' ? (u.status === 'aktif' ? u.pelatih : '') : u.peran === 'pelatih' ? u.id : u.peran === 'atlet' ? u.pelatih : ''; }

/** Orang yang boleh dilihat u. Email, WhatsApp, dan tanggal lahir tidak pernah ikut dikirim. */
function sjTerlihat_(u, semua, tim, admin) {
  const satuTim = {};
  if (u && u.peran === 'atlet' && tim[u.pelatih]) (tim[u.pelatih].data.teams || []).forEach(function (t) { if ((t.ids || []).indexOf(u.id) >= 0) t.ids.forEach(function (i) { satuTim[i] = 1; }); });
  return semua.filter(function (x) {
    if (!x.peran) return false;
    if (admin || (u && x.id === u.id)) return true;
    if (x.peran === 'pelatih') return true;
    if (!u || u.status !== 'aktif') return false;
    if (sjHak_(u, x, false)) return true;
    if (u.peran === 'pelatih') return x.peran === 'asisten' && x.pelatih === u.id;
    if (u.peran === 'asisten') return x.peran === 'asisten' && x.status === 'aktif' && x.pelatih === u.pelatih;
    if (u.peran === 'atlet') return (x.peran === 'atlet' && satuTim[x.id] && x.pelatih === u.pelatih) || (x.peran === 'asisten' && x.status === 'aktif' && u.pelatih && x.pelatih === u.pelatih);
    return false;
  });
}

function sjLihatFoto_(u, o, semua, admin) { return sjTerlihat_(u, semua, sjTimSemua_(), admin).some(function (x) { return x.id === o.id; }); }

function sjMuat_(email, d) {
  const admin = isAdmin_(email), id = sjId_(email), semua = sjAnggota_(), u = sjCari_(semua, id), aktif = u && u.peran ? u : null, tim = sjTimSemua_();
  const t = {}, milik = sjTimMilik_(aktif);
  if (aktif) sjHadir_(aktif);
  Object.keys(tim).forEach(function (k) {
    if (!admin && k !== milik) return;
    let x = tim[k].data;
    // Atlet hanya menerima tim yang memuat dirinya.
    if (!admin && aktif.peran === 'atlet') x = { teams: (x.teams || []).filter(function (q) { return (q.ids || []).indexOf(id) >= 0; }), types: x.types && x.types[id] ? sjSatu_(id, x.types[id]) : {}, nama: x.nama || '', usul: (x.usul || []).filter(function (q) { return q.by === id; }) };
    t[k] = x;
  });
  // Grup = pelatih, asisten, dan semua atletnya. Tetap ada walau pelatih belum membuat tim.
  if (milik) { t[milik] = Object.assign({ teams: [], types: {}, nama: '', usul: [] }, t[milik] || {}, { jml: semua.filter(function (x) { return x.peran === 'atlet' && x.status === 'aktif' && x.pelatih === milik; }).length }); }
  const akun = cariKlien_(email);
  return { ok: true, id: id, email: email, admin: admin, jadwal: admin && d && d.lihat ? sjBarisJadwal_().map(function (x) { return { id: x.id, pl: x.pelatih, j: x.j, n: x.n, d: x.d, t: x.t, m: x.m, l: x.l, c: x.c, a: x.a, u: x.u }; }) : sjJadwal_(aktif), notif: aktif ? sjNotif_(id) : [], surel: !(aktif && aktif.p.nosurel),
    orang: sjTerlihat_(aktif, semua, tim, admin).map(function (x) { let q = x.p; if (q && q.minta && x.id !== id && q.minta !== id && !admin) { q = Object.assign({}, q); delete q.minta; } return { id: x.id, st: x.status, vf: x.vf, d: q }; }), tim: t,
    minta: aktif && aktif.peran === 'pelatih' ? semua.filter(function (x) { return x.peran === 'atlet' && x.p && x.p.minta === id; }).map(function (x) { return { id: x.id, n: x.nama, s: x.p.sport || '', k: x.klub }; }) : [],
    kode: aktif && aktif.status === 'aktif' && milik && aktif.peran !== 'atlet' ? sjKode_(milik) : '',
    pribadi: aktif ? { wa: aktif.wa, jk: aktif.jk, lahir: aktif.lahir, kota: aktif.kota, setuju: aktif.setuju, wali: aktif.wali } : null,
    akun: akun ? { nama: akun.data.nama, wa: akun.data.wa, jk: akun.data.jk, lahir: akun.data.tglLahir, kota: akun.data.asal } : null,
    tautan: admin ? { sheet: 'https://docs.google.com/spreadsheets/d/' + KONS.SHEET_ID, folder: 'https://drive.google.com/drive/folders/' + KONS.FOLDER_ID } : null };
}
function sjSatu_(k, v) { const o = {}; o[k] = v; return o; }

/* ---------- Folder ---------- */

function sjSub_(induk, nama) { const it = induk.getFoldersByName(nama); return it.hasNext() ? it.next() : induk.createFolder(nama); }
function sjFolderPeran_(peran) { return sjSub_(sjSub_(DriveApp.getFolderById(KONS.FOLDER_ID), SJ.FOLDER), SJ.FOLDER_PERAN[peran] || SJ.FOLDER_PERAN['']); }
function sjFolderDari_(url) { const m = /folders\/([\w-]+)/.exec(url || ''); if (!m) return null; try { return DriveApp.getFolderById(m[1]); } catch (e) { return null; } }

/** Baris anggota untuk akun ini; dibuat (peran kosong) bila berkas diunggah sebelum profil disimpan. Panggil di dalam kunci. */
function sjPastikan_(email) {
  const id = sjId_(email); let u = sjCari_(sjAnggota_(), id);
  if (u) return u;
  const f = sjFolderPeran_('').createFolder(email);
  const r = KOLOM_SJ.map(function () { return ''; });
  r[0] = id; r[1] = aman_(email); r[4] = 'belum lengkap'; r[16] = waktu_(); r[17] = waktu_(); r[19] = f.getUrl(); r[21] = '{}';
  tab_(SJ.TAB, KOLOM_SJ).appendRow(r);
  return sjCari_(sjAnggota_(), id);
}

/* ---------- Pendaftaran dan profil ---------- */

function sjDaftarTeks_(a, n, max) { return (Array.isArray(a) ? a : []).map(function (x) { return bersih_(x, n); }).filter(String).slice(0, max); }

function sjProfil_(email, d) {
  const p = d.profil || {}, q = d.pribadi || {}, admin = isAdmin_(email);
  const peran = Object.prototype.hasOwnProperty.call(SJ.NAMA_PERAN, p.role) ? p.role : '';
  const lahir = bersih_(q.lahir, 10), usia = usiaDari_(lahir), jk = q.jk === 'P' ? 'P' : q.jk === 'L' ? 'L' : '';
  let wa = String(q.wa || '').replace(/\D/g, '').slice(0, 16); if (/^0/.test(wa)) wa = '62' + wa.slice(1);
  const x = { name: bersih_(p.name, 80), role: peran, sport: /^[a-z0-9_-]{1,30}$/i.test(p.sport || '') ? p.sport : '', club: bersih_(p.club, 80), coach: peran === 'atlet' || peran === 'asisten' ? bersih_(p.coach, 40) : '',
    bio: bersih_(p.bio, 400), win: sjDaftarTeks_(p.win, 120, 5), cert: sjDaftarTeks_(p.cert, 140, 12), ph: '' };
  if (!peran) return { ok: false, pesan: 'Pilih peran Anda.' };
  if (x.name.length < 3) return { ok: false, pesan: 'Isi nama lengkap.' };
  if (!/^\d{9,16}$/.test(wa)) return { ok: false, pesan: 'Nomor WhatsApp belum benar.' };
  if (!jk) return { ok: false, pesan: 'Pilih jenis kelamin.' };
  if (usia === null || usia < 6 || usia > 95) return { ok: false, pesan: 'Isi tanggal lahir.' };
  if (peran !== 'atlet' && usia < 17) return { ok: false, pesan: 'Peran ini untuk usia 17 tahun ke atas.' };
  if (q.setuju !== true) return { ok: false, pesan: 'Setujui penyimpanan data untuk melanjutkan.' };
  if (usia < 18 && q.wali !== true) return { ok: false, pesan: 'Atlet di bawah 18 tahun perlu persetujuan orang tua atau wali.' };

  let kabar = null, berita = [], baru = false;
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const u = sjPastikan_(email), semua = sjAnggota_();
    const c = x.coach ? sjCari_(semua, x.coach) : null;
    baru = !u.peran;
    if (u.p && u.p.nosurel) x.nosurel = 1;
    if (u.p && u.p.akses === peran) x.akses = peran;
    if (!c || c.peran !== 'pelatih' || c.id === u.id) x.coach = '';
    // Atlet yang memilih sendiri menunggu validasi pelatih; pelatih lamanya tetap sampai yang baru menerima. Tautan undangan pelatih membawa kode, jadi langsung terhubung.
    const pilih = x.coach; let minta = null;
    if (peran === 'atlet' && pilih && !(u.peran === 'atlet' && u.pelatih === pilih) && String(p.kode || '') !== sjKode_(pilih)) {
      x.minta = pilih; x.coach = u.peran === 'atlet' ? u.pelatih : ''; minta = c;
    }
    const cn = x.coach ? sjCari_(semua, x.coach) : null;
    if (peran === 'asisten' && !x.coach) return { ok: false, pesan: 'Asisten perlu memilih pelatih utama.' };
    if (peran === 'pengurus' && x.club.length < 2) return { ok: false, pesan: 'Isi klub, kampus, atau instansi yang Anda urus.' };
    const dok = (((sjBaca_(u) || {}).files || {}).certs || {}).items || [];
    if (peran !== 'atlet' && !dok.length) return { ok: false, pesan: 'Tambahkan minimal 1 dokumen: ijazah atau sertifikasi.' };
    if (p.ph) { const b = sjCariBerkas_(p.ph); if (b && b.pemilik === u.id && b.jenis === 'foto') x.ph = b.id; }

    // Asisten dan pengurus mendapat akses data atlet hanya setelah disetujui. Ganti peran, pelatih, atau klub berarti minta persetujuan lagi.
    let status = 'aktif';
    if (peran === 'asisten') status = u.peran === 'asisten' && u.pelatih === x.coach && u.status === 'aktif' ? 'aktif' : 'menunggu';
    if (peran === 'pengurus') status = admin || (u.peran === 'pengurus' && sjKlub_(u.klub) === sjKlub_(x.club) && u.status === 'aktif') ? 'aktif' : 'menunggu';
    const vf = u.vf && u.peran === peran && u.nama === x.name;
    if (status === 'menunggu' && (u.status !== 'menunggu' || u.pelatih !== x.coach || u.peran !== peran)) kabar = { ke: peran === 'asisten' ? c.email : KONS.EMAIL_PEMILIK, nama: x.name, peran: SJ.NAMA_PERAN[peran], klub: x.club };

    if (sjSah_(peran, status, vf) && x.akses !== peran) { x.akses = peran; berita.push(sjAkses_({ id: u.id, nama: x.name, peran: peran, pelatih: x.coach })); }

    const f = sjFolderDari_(u.folder) || sjFolderPeran_(peran).createFolder(email), nama = x.name.slice(0, 60) + ' – ' + email;
    if (f.getName() !== nama) f.setName(nama);
    if (u.peran !== peran) f.moveTo(sjFolderPeran_(peran));

    const r = [u.id, aman_(email), aman_(x.name), peran, status, vf ? 'Ya' : 'Belum', x.sport, aman_(x.club), x.coach, cn ? aman_(cn.nama) : '', "'" + wa, jk, lahir, aman_(bersih_(q.kota, 80)),
      'Ya', usia < 18 ? 'Ya' : '-', u.terdaftar || waktu_(), waktu_(), dok.length, f.getUrl(), u.berkas, aman_(JSON.stringify(x))];
    tab_(SJ.TAB, KOLOM_SJ).getRange(u.baris, 1, 1, r.length).setValues([r]);
    if (minta && !(u.peran === 'atlet' && u.p && u.p.minta === minta.id)) berita.push({ ke: minta.id, kunci: 'minta:' + u.id, jenis: 'minta', judul: x.name + ' ingin bergabung', isi: x.name + (x.club ? ' (' + x.club + ')' : '') + ' memilih Anda sebagai pelatih. Terima atau tolak di menu Tim. Datanya baru terbuka setelah Anda menerima.', tuju: { v: 'tim' } });
    if (peran === 'atlet' && x.coach && (u.peran !== 'atlet' || u.pelatih !== x.coach)) berita.push({ ke: x.coach, kunci: 'atlet:' + u.id, jenis: 'atlet', judul: 'Atlet baru: ' + x.name, isi: x.name + ' memilih Anda sebagai pelatih' + (x.club ? ' (' + x.club + ')' : '') + '. Isi target dan tes awalnya agar programnya tersusun.', tuju: { v: 'tahunan', a: u.id } });
    if (!u.peran && peran === 'pelatih') sjAdminId_(semua).forEach(function (a) { berita.push({ ke: a.id, email: a.email, kunci: 'pelatih:' + u.id, jenis: 'pelatih', judul: 'Pelatih baru: ' + x.name, isi: x.name + ' mendaftar sebagai pelatih' + (x.club ? ' (' + x.club + ')' : '') + '. Periksa dokumennya, lalu verifikasi.', tuju: { v: 'tim' } }); });
    berita = sjKabar_(berita, u.id);
  } finally { lock.releaseLock(); }

  // Akun murykuswari.com yang belum punya profil klien sekalian dibuatkan, supaya kalkulator dan dashboard langsung terbuka.
  try {
    if (!cariKlien_(email)) konsProfil_({ token: d.token, tanpaSambutan: true, profil: { nama: x.name, jk: jk, tglLahir: lahir, asal: [bersih_(q.kota, 60), x.club].filter(String).join(' · ') || 'Siklus Juara', wa: wa, cabor: sjPunya_(SJ_CABOR, x.sport) ? SJ_CABOR[x.sport] : 'kebugaran', caborLain: bersih_(p.sportName, 40), level: '',
      peran: peran === 'atlet' ? 'atlet' : 'pelatih', profesi: peran === 'atlet' ? '' : SJ.NAMA_PERAN[peran] + (x.club ? ', ' + x.club : '') } });
  } catch (e) { console.error(e); }
  if (kabar && SJ.KABARI) sjKabari_(kabar);
  // Pendaftar baru menerima satu email saja: sambutan (Sambutan.gs) menggantikan email konfirmasi akses, yang tetap tampil di notifikasi dasbor.
  if (baru && sambut_(email, x.name, peran === 'atlet' ? 'atlet' : 'pelatih')) berita = berita.filter(function (b) { return b.jenis !== 'akses'; });
  sjSurel_(berita);
  return sjMuat_(email);
}

function sjKabari_(k) {
  try {
    if (MailApp.getRemainingDailyQuota() < 20) return;
    kirimEmail_({ to: k.ke, name: 'Siklus Juara · murykuswari.com', subject: k.nama + ' menunggu persetujuan sebagai ' + k.peran.toLowerCase(),
      htmlBody: '<p><b>' + esc_(k.nama) + '</b>' + (k.klub ? ' (' + esc_(k.klub) + ')' : '') + ' mendaftar sebagai ' + esc_(k.peran.toLowerCase()) + ' di Siklus Juara.</p><p>Akses ke data atlet baru terbuka setelah Anda menyetujuinya di halaman Tim. Setujui hanya bila Anda mengenal orangnya.</p>' +
        '<p><a href="' + SJ.HALAMAN + '#tim">Buka halaman Tim</a></p>' });
  } catch (e) { console.error(e); }
}

/** Pelatih menyetujui asistennya; admin menyetujui pengurus dan memverifikasi pelatih. ya=false mencabut. */
function sjSetujui_(email, d) {
  const admin = isAdmin_(email), lock = LockService.getScriptLock(); let berita = []; lock.waitLock(20000);
  try {
    const semua = sjAnggota_(), u = sjCari_(semua, sjId_(email)), o = sjCari_(semua, bersih_(d.id, 40)), sh = tab_(SJ.TAB, KOLOM_SJ);
    if (!o) return { ok: false, pesan: 'Anggota tidak ditemukan.' };
    if (o.peran === 'asisten' && u && u.peran === 'pelatih' && u.status === 'aktif' && o.pelatih === u.id) sh.getRange(o.baris, 5).setValue(d.ya ? 'aktif' : 'ditolak');
    else if (o.peran === 'pengurus' && admin) sh.getRange(o.baris, 5).setValue(d.ya ? 'aktif' : 'ditolak');
    else if (o.peran === 'pelatih' && admin) sh.getRange(o.baris, 6).setValue(d.ya ? 'Ya' : 'Belum');
    else if (o.peran === 'atlet' && u && u.peran === 'pelatih' && u.status === 'aktif' && o.p && o.p.minta === u.id) {
      delete o.p.minta;
      if (d.ya) { o.p.coach = u.id; sh.getRange(o.baris, 9, 1, 2).setValues([[u.id, aman_(u.nama)]]); }
      sh.getRange(o.baris, 22).setValue(aman_(JSON.stringify(o.p)));
      berita = sjKabar_([{ ke: o.id, kunci: 'gabung:' + u.id, jenis: 'gabung', judul: d.ya ? u.nama + ' menerima Anda' : 'Permintaan belum diterima', isi: d.ya ? 'Anda sekarang terhubung dengan ' + u.nama + '. Program, jadwal, dan catatan latihan Anda dilihat bersama di dasbor yang sama.' : u.nama + ' belum menerima permintaan Anda. Hubungi pelatihnya, atau pilih pelatih lain di menu Tim.', tuju: { v: 'tim' } }], u.id);
    }
    else return { ok: false, pesan: 'Tidak diizinkan.' };
    if (d.ya && o.peran !== 'atlet') berita = sjBeriAkses_([Object.assign({}, o, o.peran === 'pelatih' ? { vf: true } : { status: 'aktif' })]);
  } finally { lock.releaseLock(); }
  sjSurel_(berita);
  return sjMuat_(email);
}

/* ---------- Konfirmasi akses ---------- */

/** Kode di tautan undangan pelatih. Hanya diberikan kepada pelatih itu dan asistennya yang sudah disetujui. */
function sjKode_(pid) { return hash_('sjundang:' + pid).replace(/[^A-Za-z0-9]/g, '').slice(0, 12); }

/** Sah: pelatih sesudah diverifikasi; asisten dan pengurus sesudah disetujui; atlet begitu pendaftarannya lengkap. */
function sjSah_(peran, status, vf) { return status === 'aktif' && (peran === 'pelatih' ? !!vf : !!peran); }
function sjUndangan_(o) {
  const t = function (r, pid) { return SJ.HALAMAN + '?daftar=' + r + (pid ? '&pelatih=' + pid : '') + (pid && r === 'atlet' && o.peran !== 'atlet' ? '&kode=' + sjKode_(pid) : '') + '#dasbor'; };
  if (o.peran === 'pelatih') return [['Undang atlet', 'atlet', t('atlet', o.id)], ['Undang asisten', 'asisten pelatih', t('asisten', o.id)]];
  if (o.peran === 'asisten') return [['Undang atlet', 'atlet', t('atlet', o.pelatih)]];
  if (o.peran === 'atlet') return (o.pelatih ? [] : [['Undang pelatih', 'pelatih', t('pelatih')]]).concat([['Undang teman latihan', 'atlet', t('atlet', o.pelatih)]]);
  return [['Undang pelatih', 'pelatih', t('pelatih')], ['Undang atlet', 'atlet', t('atlet')]];
}
function sjAkses_(o) {
  const siapa = { pelatih: 'atlet dan asisten Anda', asisten: 'atlet tim Anda', atlet: o.pelatih ? 'teman latihan Anda' : 'pelatih atau teman latihan Anda', pengurus: 'pelatih dan atlet Anda' }[o.peran];
  return { ke: o.id, diri: 1, kunci: 'akses:' + o.peran, jenis: 'akses', judul: 'Akses dasbor Anda sudah aktif',
    isi: 'Selamat, ' + o.nama + '. Pendaftaran Anda sebagai ' + SJ.NAMA_PERAN[o.peran].toLowerCase() + ' sudah divalidasi, dan Anda sudah memiliki akses ke dasbor di murykuswari.com/siklusjuara. Anda dapat mengundang ' + siapa + ' untuk bergabung dan memakai dasbor yang sama, supaya program latihannya searah menuju performa puncak (peak performance).',
    tuju: { v: 'tim' }, undang: sjUndangan_(o), pengundang: o.nama };
}
/** Panggil di dalam kunci. Satu konfirmasi per anggota per peran; tandanya disimpan di profil. */
function sjBeriAkses_(L) {
  const sh = tab_(SJ.TAB, KOLOM_SJ), out = [];
  L.forEach(function (o) {
    if (!sjSah_(o.peran, o.status, o.vf) || (o.p && o.p.akses === o.peran)) return;
    o.p.akses = o.peran; sh.getRange(o.baris, 22).setValue(aman_(JSON.stringify(o.p))); out.push(sjAkses_(o));
  });
  return sjKabar_(out, '');
}
/** Pengelola: konfirmasi untuk anggota yang sudah sah sebelum fitur ini ada. Dibatasi sisa kuota email. */
function sjAksesSusulan_(email) {
  if (!isAdmin_(email)) return { ok: false, pesan: 'Khusus pengelola.' };
  const muat = Math.min(30, MailApp.getRemainingDailyQuota() - 40), lock = LockService.getScriptLock(); let berita = [], sisa = 0;
  if (muat < 1) return { ok: false, pesan: 'Kuota email hari ini hampir habis. Coba lagi besok.' };
  lock.waitLock(20000);
  try {
    const L = sjAnggota_().filter(function (x) { return sjSah_(x.peran, x.status, x.vf) && !(x.p && x.p.akses === x.peran); });
    berita = sjBeriAkses_(L.slice(0, muat)); sisa = Math.max(0, L.length - muat);
  } finally { lock.releaseLock(); }
  sjSurel_(berita);
  return { ok: true, terkirim: berita.length, sisa: sisa };
}

/* ---------- Data program (satu berkas JSON per anggota) ---------- */

function sjBaca_(o) {
  if (!o.berkas) return null;
  try { return JSON.parse(DriveApp.getFileById(o.berkas).getBlob().getDataAsString('UTF-8')); }
  catch (e) { console.error(e); throw new Error('Data program tidak terbaca.'); } // jangan pernah menimpa data yang gagal dibaca
}
function sjTulis_(o, data) {
  const s = JSON.stringify(data);
  if (s.length > SJ.MAX_DATA) return false;
  if (o.berkas) { DriveApp.getFileById(o.berkas).setContent(s); return true; }
  const f = (sjFolderDari_(o.folder) || sjFolderPeran_(o.peran)).createFile('data-program (jangan diubah).json', s, 'application/json');
  o.berkas = f.getId();
  tab_(SJ.TAB, KOLOM_SJ).getRange(o.baris, KOLOM_SJ.indexOf('ID berkas data') + 1).setValue(o.berkas);
  return true;
}
function sjUntuk_(data, dok) {
  const out = { v: (data && data.v) || 0 };
  SJ_JENIS.forEach(function (k) { out[k] = (data && data[k]) || {}; });
  if (dok) out.files = (data && data.files) || {};
  out.jejak = (data && data.jejak) || {};
  return out;
}

/** pemilik: satu ID, atau daftar paling banyak 10 ID. sejak: versi yang sudah dimiliki browser. */
function sjRuang_(email, d) {
  const admin = isAdmin_(email), semua = sjAnggota_(), u = sjCari_(semua, sjId_(email));
  const satu = function (id, sejak) {
    const o = sjCari_(semua, id), hak = sjHak_(u, o, admin);
    if (!hak) return id === sjId_(email) ? { ok: true, hak: 'tulis', data: sjUntuk_(null, true) } : { ok: false, pesan: 'Tidak diizinkan.' };
    const data = sjBaca_(o);
    if (sejak != null && ((data && data.v) || 0) === Number(sejak)) return { ok: true, sama: true };
    return { ok: true, hak: hak, data: sjUntuk_(data, admin || (u && u.id === o.id)) };
  };
  if (Array.isArray(d.pemilik)) {
    const out = {}; d.pemilik.slice(0, 10).forEach(function (id) { id = bersih_(id, 40); try { out[id] = satu(id, null); } catch (e) { out[id] = { ok: false }; } });
    return { ok: true, ruang: out };
  }
  return satu(bersih_(d.pemilik, 40), d.sejak);
}

const SJ_TERLARANG = { __proto__: null, constructor: 1, prototype: 1 };
function sjKunciAman_(k) { return typeof k === 'string' && k.length > 0 && k.length <= 60 && k !== '__proto__' && !SJ_TERLARANG[k]; }
function sjPunya_(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

/** ubah: daftar [jalur, nilai] atau [jalur] untuk menghapus. Hanya bagian yang berubah, supaya isian pelatih dan atlet tidak saling menimpa. */
function sjSimpan_(email, d) {
  const jenis = String(d.jenis || ''), id = bersih_(d.id, 60), ubah = Array.isArray(d.ubah) ? d.ubah : null;
  if ((SJ_JENIS.indexOf(jenis) < 0 && jenis !== 'files') || !/^[\w-]{1,60}$/.test(id) || !sjKunciAman_(id)) return { ok: false, pesan: 'Data tidak dikenali.' };
  if (!d.hapus && (!ubah || ubah.length > 5000)) return { ok: false, pesan: 'Data tidak dikenali.' };
  if (jenis === 'files' && id !== 'certs') return { ok: false, pesan: 'Data tidak dikenali.' };
  let berita = [], hasil = null;
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const saya = sjId_(email), milik = bersih_(d.pemilik, 40);
    if (milik === saya) sjPastikan_(email);
    const semua = sjAnggota_(), u = sjCari_(semua, saya), o = sjCari_(semua, milik);
    if (sjHak_(u, o, false) !== 'tulis' || (jenis === 'files' && milik !== saya)) return { ok: false, tolak: true, pesan: 'Tidak diizinkan mengubah data ini.' };
    const data = sjBaca_(o) || { v: 0 }, tgLama = jenis === 'plans' && data.plans && sjPunya_(data.plans, id) ? JSON.stringify(data.plans[id].tg || {}) : '{}', basi = d.v != null && Number(d.v) !== (data.v || 0);
    if (!data[jenis]) data[jenis] = {};
    const sebelum = { ada: sjPunya_(data[jenis], id), tg: tgLama, res: jenis === 'tests' ? sjInti_(data, id) : '' };
    if (d.hapus) delete data[jenis][id];
    else {
      if (!sjPunya_(data[jenis], id)) data[jenis][id] = {};
      for (let i = 0; i < ubah.length; i++) {
        const jalur = ubah[i] && ubah[i][0];
        if (!Array.isArray(jalur) || !jalur.length || jalur.length > 4 || !jalur.every(sjKunciAman_)) return { ok: false, pesan: 'Data tidak dikenali.' };
        let t = data[jenis][id];
        for (let j = 0; j < jalur.length - 1; j++) { const k = jalur[j]; if (!sjPunya_(t, k) || !t[k] || typeof t[k] !== 'object' || Array.isArray(t[k])) t[k] = {}; t = t[k]; }
        const akhir = jalur[jalur.length - 1];
        if (ubah[i].length > 1) t[akhir] = ubah[i][1]; else delete t[akhir];
      }
    }
    if (jenis === 'plans' && !d.hapus) sjJagaTarget_(data.plans[id], JSON.parse(tgLama), u, o);
    if (jenis === 'plans') { // siapa menyusun dan siapa terakhir mengubah, untuk pelatih, atlet, dan pengelola
      if (!data.jejak) data.jejak = {};
      const j = data.jejak[id] || {}, siapa = { n: u.nama || '', p: u.peran || '', w: waktu_() };
      if (d.hapus) delete data.jejak[id]; else { if (!sebelum.ada) j.o = siapa; if (!sebelum.ada || ubah.some(function (x) { return x[0][0] !== 'updated'; })) j.a = siapa; if (j.a) data.jejak[id] = j; }
    }
    data.v = (data.v || 0) + 1; data.diperbarui = waktu_();
    if (!sjTulis_(o, data)) return { ok: false, penuh: true, pesan: 'Penyimpanan program penuh.' };
    try { // hanya catatan pemakaian; kegagalannya tidak boleh menggagalkan penyimpanan
      if (jenis === 'plans' || jenis === 'logs') sjJejak_(o, sjRekap_(data), u.id === o.id ? waktu_() : '');
      if (u.id !== o.id || (jenis !== 'plans' && jenis !== 'logs')) sjJejak_(u, null, waktu_());
    } catch (e) { console.error(e); }
    try { if (!d.hapus) berita = sjKabar_(sjBerita_(jenis, id, ubah, data, sebelum, u, o), u.id); } catch (e) { console.error(e); berita = []; }
    hasil = { ok: true, v: data.v, basi: basi };
  } finally { lock.releaseLock(); }
  sjSurel_(berita);
  return hasil;
}

/* ---------- Jadwal bersama ---------- */

function sjBarisJadwal_() {
  const sh = tab_(TAB_SJD, KOLOM_SJD), n = sh.getLastRow(); if (n < 2) return [];
  return sh.getRange(2, 1, n - 1, KOLOM_SJD.length).getValues().map(function (r, i) {
    let a = []; try { a = JSON.parse(sjTeks_(r[9]) || '[]'); } catch (e) { a = []; }
    return { baris: i + 2, pelatih: String(r[1]), id: String(r[0]), j: String(r[2]), n: sjTeks_(r[3]), d: sjJam_(r[4], 10), t: sjTeks_(r[5]), m: Number(r[6]) || 0, l: sjTeks_(r[7]), c: sjTeks_(r[8]), a: a, u: sjJam_(r[10], 10) };
  }).filter(function (x) { return x.id; });
}
/** Pelatih dan asisten melihat semua jadwal timnya; atlet hanya jadwal untuk dirinya. */
function sjJadwal_(u) {
  const pid = u && u.status === 'aktif' ? sjTimMilik_(u) : ''; if (!pid) return [];
  return sjBarisJadwal_().filter(function (x) { return x.pelatih === pid && (u.peran !== 'atlet' || !x.a.length || x.a.indexOf(u.id) >= 0); })
    .map(function (x) { return { id: x.id, j: x.j, n: x.n, d: x.d, t: x.t, m: x.m, l: x.l, c: x.c, a: u.peran === 'atlet' ? [] : x.a, u: x.u }; });
}
function sjUbahJadwal_(email, d) {
  const tgl = /^\d{4}-\d\d-\d\d$/, lock = LockService.getScriptLock(); let berita = [], hasil = null; lock.waitLock(20000);
  try {
    const semua = sjAnggota_(), u = sjCari_(semua, sjId_(email));
    if (!u || u.status !== 'aktif' || (u.peran !== 'pelatih' && u.peran !== 'asisten')) return { ok: false, pesan: 'Jadwal diisi oleh pelatih.' };
    const pid = sjTimMilik_(u), sh = tab_(TAB_SJD, KOLOM_SJD), semuaJ = sjBarisJadwal_(), milik = semuaJ.filter(function (x) { return x.pelatih === pid; });
    const atlet = semua.filter(function (x) { return x.peran === 'atlet' && x.pelatih === pid && x.status === 'aktif'; });
    if (d.hapus) {
      const x = milik.filter(function (q) { return q.id === String(d.hapus); })[0]; if (!x) return { ok: false, pesan: 'Jadwal tidak ditemukan.' };
      sh.deleteRow(x.baris);
      if (x.d >= fmtTgl_(new Date()) || x.u) berita = sjUntukAtlet_(atlet, x.a).map(function (a) { return { ke: a.id, kunci: 'jadwal:' + x.id, jenis: 'jadwal', judul: 'Jadwal dibatalkan: ' + x.n, isi: x.n + ', ' + x.d + (x.t ? ' pukul ' + x.t : '') + ', dibatalkan oleh ' + u.nama + '.', tuju: { v: 'jadwal' } }; });
    } else {
      const q = d.item || {}, id = /^\w{6,40}$/.test(q.id || '') ? q.id : '', ada = milik.filter(function (x) { return x.id === id; })[0];
      const x = { id: id || 'j' + Utilities.getUuid().replace(/-/g, '').slice(0, 18), j: ['latihan', 'tes', 'lomba', 'lain'].indexOf(q.j) >= 0 ? q.j : 'latihan', n: bersih_(q.n, 100), d: tgl.test(q.d || '') ? q.d : '', t: /^\d\d:\d\d$/.test(q.t || '') ? q.t : '', m: Math.min(900, Math.max(0, Math.round(Number(q.m) || 0))), l: bersih_(q.l, 120), c: bersih_(q.c, 400),
        a: (Array.isArray(q.a) ? q.a : []).filter(function (i) { return atlet.some(function (a) { return a.id === i; }); }).slice(0, 200), u: tgl.test(q.u || '') && q.u > q.d ? q.u : '' };
      if (x.n.length < 3) return { ok: false, pesan: 'Isi nama kegiatannya.' };
      if (!x.d) return { ok: false, pesan: 'Isi tanggalnya.' };
      if (Array.isArray(q.a) && q.a.length && !x.a.length) return { ok: false, pesan: 'Pilih atlet yang masih ada di tim Anda.' };
      if (id && !ada && semuaJ.some(function (y) { return y.id === id; })) return { ok: false, pesan: 'Tidak diizinkan.' };
      if (!ada && milik.length >= 400) return { ok: false, pesan: 'Jadwal sudah 400 baris. Hapus yang lama dulu.' };
      const r = [x.id, pid, x.j, aman_(x.n), "'" + x.d, x.t ? "'" + x.t : '', x.m || '', aman_(x.l), aman_(x.c), JSON.stringify(x.a), x.u ? "'" + x.u : '', aman_(u.nama), "'" + waktu_()];
      if (ada) sh.getRange(ada.baris, 1, 1, r.length).setValues([r]); else sh.appendRow(r);
      const J = { latihan: 'latihan', tes: 'tes kebugaran', lomba: 'lomba', lain: 'kegiatan' }[x.j];
      berita = sjUntukAtlet_(atlet, x.a).map(function (a) { return { ke: a.id, kunci: 'jadwal:' + x.id, jenis: 'jadwal', judul: (ada ? 'Jadwal ' + J + ' diubah: ' : 'Jadwal ' + J + ' baru: ') + x.n, isi: x.d + (x.t ? ' pukul ' + x.t : '') + (x.l ? ', ' + x.l : '') + (x.u ? ', setiap minggu sampai ' + x.u : '') + '. Dari ' + u.nama + '.', tuju: { v: 'jadwal' } }; });
    }
    berita = sjKabar_(berita, u.id);
    hasil = { ok: true, jadwal: sjJadwal_(u) };
  } finally { lock.releaseLock(); }
  sjSurel_(berita);
  return hasil;
}
function sjUntukAtlet_(atlet, a) { return a.length ? atlet.filter(function (x) { return a.indexOf(x.id) >= 0; }) : atlet; }

/* ---------- Notifikasi ---------- */

function sjAdminId_(semua) {
  return KONS.ADMIN.map(function (e) { e = e.toLowerCase(); return { id: sjId_(e), email: e }; }).filter(function (a, i) { return sjCari_(semua, a.id) || i === 0; });
}
function sjInti_(data, id) { const t = ((data.tests || {})[id] || {}).tests || {}; return JSON.stringify(t.res || {}); }
/** Apa yang perlu diketahui pihak lain dari satu penyimpanan. u = penulis, o = pemilik data. */
function sjBerita_(jenis, id, ubah, data, lama, u, o) {
  const out = [], sendiri = u.id === o.id, ke = function (x) { out.push(x); }, pel = o.peran === 'atlet' ? o.pelatih : '', dok = (data[jenis] || {})[id] || {};
  if (jenis === 'plans') {
    if (!lama.ada) { CacheService.getScriptCache().put('sjubah:' + o.id + id, '1', 1800); if (!sendiri) ke({ ke: o.id, kunci: 'program:' + id, jenis: 'program', judul: 'Program latihan baru', isi: u.nama + ' menyusun program latihan untuk Anda. Lihat minggu pertama dan targetnya.', tuju: { v: 'latihan' } }); else if (pel) ke({ ke: pel, kunci: 'program:' + id, jenis: 'program', judul: 'Program baru dari ' + o.nama, isi: o.nama + ' menyusun program latihan sendiri. Tinjau fase, beban, dan targetnya.', tuju: { v: 'tahunan', a: o.id } }); }
    else if (!sendiri && ubah.some(function (x) { return ['updated', 'tg'].indexOf(x[0][0]) < 0; })) {
      const c = CacheService.getScriptCache(), k = 'sjubah:' + o.id + id; // penyuntingan beruntun cukup satu kabar per 30 menit
      if (!c.get(k)) { c.put(k, '1', 1800); ke({ ke: o.id, kunci: 'ubah:' + id, jenis: 'ubah', judul: 'Program Anda diperbarui', isi: u.nama + ' mengubah program latihan Anda. Periksa latihan berikutnya.', tuju: { v: 'latihan' } }); }
    }
    const L = JSON.parse(lama.tg || '{}'), T = dok.tg || {}; let usul = 0, sah = 0, rev = 0;
    Object.keys(T).forEach(function (k) { const t = T[k] || {}, q = L[k] || {}; if (t.st === q.st && JSON.stringify([t.n, t.k, t.m, t.v]) === JSON.stringify([q.n, q.k, q.m, q.v])) return; if (t.st === 'usul') usul++; if (t.st === 'sah') sah++; if (t.st === 'revisi') rev++; });
    if (sendiri && pel && usul) ke({ ke: pel, kunci: 'usul:' + o.id, jenis: 'target', judul: 'Target menunggu validasi', isi: o.nama + ' mengusulkan ' + usul + ' target. Validasi atau minta revisi.', tuju: { v: 'tahunan', a: o.id, g: 'tgs' } });
    if (!sendiri && lama.ada && (sah || rev)) ke({ ke: o.id, kunci: 'target:' + id, jenis: 'target', judul: rev ? 'Target perlu direvisi' : 'Target disahkan', isi: u.nama + (rev ? ' meminta revisi pada ' + rev + ' target.' : ' mengesahkan ' + sah + ' target Anda.'), tuju: { v: 'tahunan', g: 'tgs' } });
  }
  if (jenis === 'logs' && sendiri && pel) {
    const hari = {}; ubah.forEach(function (x) { if (x[0][0] === 'logs' && x[0][1]) hari[x[0][1]] = 1; else if (x[0].length === 1 && x[0][0] === 'logs') Object.keys(x[1] || {}).forEach(function (h) { hari[h] = 1; }); });
    Object.keys(hari).filter(function (h) { return /^\d{4}-\d\d-\d\d$/.test(h) && dok.logs && dok.logs[h]; }).sort().slice(-3).forEach(function (h) {
      const l = dok.logs[h]; ke({ ke: pel, kunci: 'log:' + o.id + ':' + h, jenis: 'laporan', judul: 'Laporan latihan: ' + o.nama, isi: h + ': ' + (l.dur && /^\d\d:\d\d$/.test(l.t || '') ? 'mulai ' + l.t + ', ' : '') + (l.dur ? Math.round(l.dur) + ' menit, RPE ' + String(l.rpe || '-').replace('.', ',') + (l.dev && l.dev.src && l.dev.src !== 'Manual' ? ', data jam pintar' : '') : 'tidak latihan') + '.', tuju: { v: 'catat', a: o.id, d: h } });
    });
  }
  if (jenis === 'tests' && sjInti_(data, id) !== (lama.res || '{}') && sjInti_(data, id) !== '{}') {
    if (sendiri && pel) ke({ ke: pel, kunci: 'tes:' + o.id, jenis: 'tes', judul: 'Hasil tes: ' + o.nama, isi: o.nama + ' mengisi hasil tes. Bandingkan dengan targetnya.', tuju: { v: 'tes', a: o.id } });
    // Tes awal yang diisi bersamaan dengan program baru sudah termasuk dalam kabar programnya.
    if (!sendiri && (lama.ada || !CacheService.getScriptCache().get('sjubah:' + o.id + id))) ke({ ke: o.id, kunci: 'tes:' + id, jenis: 'tes', judul: 'Hasil tes Anda sudah diisi', isi: u.nama + ' memasukkan hasil tes Anda.', tuju: { v: 'tes' } });
  }
  if (jenis === 'evals') {
    const r = ubah.some(function (x) { return String(x[0][1] || Object.keys(x[1] || {})[0] || '').indexOf('r:') === 0; });
    if (!sendiri) ke({ ke: o.id, kunci: (r ? 'rangkum:' : 'eval:') + id, jenis: 'evaluasi', judul: r ? 'Rangkuman baru dari pelatih' : 'Evaluasi baru dari pelatih', isi: u.nama + (r ? ' menulis rangkuman latihan Anda.' : ' mengisi evaluasi latihan Anda.'), tuju: { v: r ? 'rangkuman' : 'evaluasi' } });
    else if (pel) ke({ ke: pel, kunci: 'eval:' + o.id, jenis: 'evaluasi', judul: 'Refleksi dari ' + o.nama, isi: o.nama + ' menulis refleksi latihannya.', tuju: { v: 'evaluasi', a: o.id } });
  }
  return out;
}
/** Panggil di dalam kunci. Kabar dengan kunci sama yang belum dibaca ditimpa, bukan ditumpuk. Mengembalikan daftar yang boleh dikirim lewat email. */
function sjKabar_(L, penulis) {
  L = L.filter(function (x) { return x.ke && (x.diri || x.ke !== penulis); }); if (!L.length) return [];
  const sh = tab_(TAB_SJN, KOLOM_SJN); let n = sh.getLastRow();
  if (n > 4000) { sh.deleteRows(2, 1500); n = sh.getLastRow(); }
  const ada = {}; if (n > 1) sh.getRange(2, 1, n - 1, KOLOM_SJN.length).getValues().forEach(function (r, i) { if (!r[8]) ada[r[1] + '|' + r[2]] = i + 2; });
  L.forEach(function (x) {
    const b = ada[x.ke + '|' + x.kunci], r = ['n' + Utilities.getUuid().replace(/-/g, '').slice(0, 18), x.ke, x.kunci, x.jenis, aman_(bersih_(x.judul, 140)), aman_(bersih_(x.isi, x.jenis === 'pesan' ? 1200 : 400)), JSON.stringify(x.tuju || {}), "'" + waktu_(), ''];
    if (b) sh.getRange(b, 1, 1, r.length).setValues([r]); else sh.appendRow(r);
  });
  return L;
}
function sjNotif_(id) {
  const sh = tab_(TAB_SJN, KOLOM_SJN), n = sh.getLastRow(); if (n < 2) return [];
  return sh.getRange(2, 1, n - 1, KOLOM_SJN.length).getValues().filter(function (r) { return r[1] === id; }).slice(-60).map(function (r) {
    let t = {}; try { t = JSON.parse(r[6] || '{}'); } catch (e) { t = {}; }
    return { id: String(r[0]), j: String(r[3]), n: sjTeks_(r[4]), i: sjTeks_(r[5]), t: t, w: sjJam_(r[7]), b: !!r[8] };
  }).sort(function (a, b) { return a.w < b.w ? 1 : -1; }).slice(0, 40);
}
function sjBaca2_(email, d) {
  const id = sjId_(email), ids = Array.isArray(d.ids) ? d.ids.map(String) : [], lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const sh = tab_(TAB_SJN, KOLOM_SJN), n = sh.getLastRow(), w = waktu_();
    if (n > 1) sh.getRange(2, 1, n - 1, KOLOM_SJN.length).getValues().forEach(function (r, i) { if (r[1] === id && !r[8] && (d.semua || ids.indexOf(String(r[0])) >= 0)) sh.getRange(i + 2, 9).setValue("'" + w); });
  } finally { lock.releaseLock(); }
  return { ok: true, notif: sjNotif_(id) };
}
function sjAturSurel_(email, d) {
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const u = sjCari_(sjAnggota_(), sjId_(email)); if (!u || !u.peran) return { ok: false, pesan: 'Selesaikan pendaftaran dulu.' };
    if (d.ya) delete u.p.nosurel; else u.p.nosurel = 1;
    tab_(SJ.TAB, KOLOM_SJ).getRange(u.baris, 22).setValue(aman_(JSON.stringify(u.p)));
  } finally { lock.releaseLock(); }
  return { ok: true, surel: !!d.ya };
}
/** Tombol undangan di email konfirmasi: membuka WhatsApp dengan pesan dan tautan yang sudah terisi. */
function sjTombolUndang_(x) {
  if (!x.undang) return '';
  return '<p style="font-size:15px;margin:22px 0 8px"><b>Undang lewat WhatsApp</b></p><p>' + x.undang.map(function (u) {
    const t = x.pengundang + ' mengundang Anda bergabung di Siklus Juara sebagai ' + u[1] + ', supaya kita memakai dasbor yang sama untuk program latihan. Daftar di sini: ' + u[2];
    return '<a href="https://wa.me/?text=' + encodeURIComponent(t) + '" style="display:inline-block;background:#e1eff9;color:#003a63;font-weight:bold;text-decoration:none;border-radius:99px;padding:11px 20px;margin:0 8px 8px 0">' + esc_(u[0]) + '</a>';
  }).join('') + '</p>';
}
/** Email kabar, di luar kunci. Laporan harian dan perubahan program dibatasi satu email per jenis per 6 jam; sisanya tetap tampil di dasbor.
    40 email terakhir dari kuota harian disisakan untuk kode login. */
function sjSurel_(L) {
  let kirim = 0;
  if (!L || !L.length || !SJ.KABARI) return 0;
  try {
    const semua = sjAnggota_(), c = CacheService.getScriptCache();
    L.slice(0, 60).forEach(function (x) {
      try {
        const o = sjCari_(semua, x.ke), ke = o ? o.email : x.email; if (!ke || (o && o.p && o.p.nosurel)) return;
        const k = 'sjsurel:' + x.ke + ':' + (['laporan', 'ubah', 'tes', 'evaluasi', 'target'].indexOf(x.jenis) >= 0 ? x.jenis : x.kunci);
        if (c.get(k) || MailApp.getRemainingDailyQuota() < 40) return;
        c.put(k, '1', 21600); kirim++;
        kirimEmail_({ to: ke, name: 'Siklus Juara · murykuswari.com', subject: bersih_(x.judul, 120),
          htmlBody: '<div style="font-family:Arial,sans-serif;max-width:560px;color:#0b1e33"><h2 style="color:#003a63;margin:0 0 10px">' + esc_(x.judul) + '</h2><p style="font-size:16px;line-height:1.5">' + esc_(x.isi).replace(/\n/g, '<br>') + '</p>' +
            '<p><a href="' + SJ.HALAMAN + (x.jenis === 'akses' ? '#dasbor' : '#notif') + '" style="display:inline-block;background:#f05828;color:#2b0d00;font-weight:bold;text-decoration:none;border-radius:99px;padding:12px 22px">Buka Siklus Juara</a></p>' + sjTombolUndang_(x) +
            (['laporan', 'ubah'].indexOf(x.jenis) >= 0 ? '<p style="font-size:13px;color:#4b6178">Kabar sejenis dalam 6 jam ke depan hanya tampil di dasbor.</p>' : '') +
            '<p style="font-size:12px;color:#4b6178">Email ini bisa dimatikan di menu Notifikasi.<br>www.murykuswari.com/siklusjuara</p></div>' });
      } catch (e) { console.error(e); }
    });
  } catch (e) { console.error(e); }
  return kirim;
}

/* ---------- Pesan dan pengingat ---------- */

/** Pengelola ke semua anggota atau sebagian; pelatih dan asisten hanya ke atletnya sendiri. Masuk ke notifikasi dasbor dan email. */
function sjPesan_(email, d) {
  const admin = isAdmin_(email) && !!d.semua, isi = bersih_(d.isi, 1000), judul = bersih_(d.judul, 100), saya = sjId_(email), c = CacheService.getScriptCache(), kc = 'sjpesan:' + saya + fmtTgl_(new Date());
  if (isi.length < 10) return { ok: false, pesan: 'Tulis isi pesannya.' };
  const n = Number(c.get(kc) || 0); if (n >= (admin ? 10 : 20)) return { ok: false, pesan: 'Batas kirim pesan hari ini tercapai. Coba lagi besok.' };
  let berita = [], jml = 0;
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const semua = sjAnggota_(), u = sjCari_(semua, saya), ids = Array.isArray(d.ids) ? d.ids.map(String) : null; let L;
    if (admin) L = semua.filter(function (x) { return x.peran && x.status !== 'ditolak' && (!d.peran || x.peran === d.peran || (d.peran === 'pelatih' && x.peran === 'asisten')); });
    else {
      if (!u || u.status !== 'aktif' || (u.peran !== 'pelatih' && u.peran !== 'asisten')) return { ok: false, pesan: 'Pesan hanya bisa dikirim oleh pelatih atau pengelola.' };
      L = semua.filter(function (x) { return x.peran === 'atlet' && x.status === 'aktif' && x.pelatih === sjTimMilik_(u); });
    }
    if (ids) L = L.filter(function (x) { return ids.indexOf(x.id) >= 0; });
    L = L.filter(function (x) { return x.id !== saya; }).slice(0, 300);
    if (!L.length) return { ok: false, pesan: 'Belum ada penerima yang cocok.' };
    const dari = admin ? 'Pengelola murykuswari.com' : u.nama, kunci = 'pesan:' + Utilities.getUuid().slice(0, 12);
    berita = sjKabar_(L.map(function (x) { return { ke: x.id, kunci: kunci, jenis: 'pesan', judul: judul || 'Pesan dari ' + dari, isi: 'Halo ' + x.nama + ',\n\n' + isi + '\n\n' + dari, tuju: { v: x.peran === 'atlet' ? 'catat' : x.peran === 'pengurus' ? 'tahunan' : 'jadwal' } }; }), saya);
    jml = berita.length; c.put(kc, String(n + 1), 86400);
  } finally { lock.releaseLock(); }
  return { ok: true, penerima: jml, surel: d.surel === false ? 0 : sjSurel_(berita) };
}

/* ---------- Email ajakan: program latihan dan konsultasi gizi ---------- */

const TAB_SJE = 'Ajakan Email';
const KOLOM_SJE = ['Email', 'Nama', 'Terakhir dikirim', 'Jumlah kirim', 'Berhenti (isi Ya)'];
/** Semua orang yang bisa diajak: peserta program gizi (tab Klien) dan anggota Siklus Juara, satu baris per email. */
function sjCalonAjak_() {
  const peta = {}, urut = [], sah = /^[^\s@,;<>]+@[^\s@,;<>]+\.[a-z]{2,}$/i;
  const ambil = function (em) { if (!sah.test(em) || isAdmin_(em) || isDemo_(em)) return null; if (!peta[em]) { peta[em] = { e: em, n: '', p: 'atlet', g: false, s: false, t: '', b: false }; urut.push(peta[em]); } return peta[em]; };
  const shK = tab_('Klien', KOLOM_KLIEN), nK = shK.getLastRow();
  (nK > 1 ? shK.getRange(2, 1, nK - 1, KOLOM_KLIEN.length).getValues() : []).forEach(function (r) {
    const x = ambil(sjTeks_(r[0]).trim().toLowerCase()); if (!x) return;
    x.g = true; x.n = sjTeks_(r[1]); if (r[12] === 'pelatih' || r[12] === 'ahligizi') x.p = 'pelatih';
  });
  sjAnggota_().forEach(function (o) {
    if (o.status === 'ditolak' || o.peran === 'pengurus') return;
    const x = ambil(o.email); if (!x) return;
    x.s = true; if (o.nama) x.n = o.nama; if (o.peran) x.p = o.peran === 'atlet' ? 'atlet' : 'pelatih'; if (o.p && o.p.nosurel) x.b = true;
  });
  const sh = tab_(TAB_SJE, KOLOM_SJE), n = sh.getLastRow();
  (n > 1 ? sh.getRange(2, 1, n - 1, KOLOM_SJE.length).getValues() : []).forEach(function (r, i) {
    const x = peta[sjTeks_(r[0]).toLowerCase()]; if (!x) return;
    x.baris = i + 2; x.t = sjJam_(r[2]); x.k = Number(r[3]) || 0; if (String(r[4]).trim().toLowerCase() === 'ya') x.b = true;
  });
  return urut;
}
function sjHtmlAjak_(nama, judul, isi) {
  const tombol = function (u, t, w) { return '<a href="' + u + '" style="display:inline-block;background:' + w + ';font-weight:bold;text-decoration:none;border-radius:99px;padding:12px 22px;margin:0 8px 10px 0">' + t + '</a>'; };
  return '<div style="font-family:Arial,sans-serif;max-width:560px;color:#0b1e33"><img src="https://murykuswari.com/assets/img/logo-mk-email.png" width="48" height="48" alt="MK" style="display:block;margin:0 0 14px"><h2 style="color:#003a63;margin:0 0 10px">' + esc_(judul) + '</h2>' +
    '<p style="font-size:16px;line-height:1.55">Halo ' + esc_(nama || 'Bapak/Ibu') + ',</p><p style="font-size:16px;line-height:1.55">' + esc_(isi).replace(/\n/g, '<br>') + '</p><p style="margin:18px 0 6px">' +
    tombol(SJ.HALAMAN + '#dasbor', 'Mulai program latihan', '#f05828;color:#2b0d00') + tombol(KONS.SITUS, 'Konsultasi gizi atlet', '#0070b8;color:#ffffff') + '</p>' +
    '<p style="font-size:16px;line-height:1.55">Salam,<br>Mury Kuswari</p><p style="font-size:12px;color:#4b6178">Anda menerima email ini karena terdaftar di murykuswari.com. Balas email ini kalau tidak ingin menerima ajakan lagi.<br>www.murykuswari.com/siklusjuara</p></div>';
}
/** Pengelola saja. lihat: daftar penerima dan kuota. coba: satu contoh ke email pengelola sendiri. Selain itu kirim, satu email per orang. */
function sjAjak_(email, d) {
  if (!isAdmin_(email)) return { ok: false, pesan: 'Khusus pengelola.' };
  const kuota = function () { return Math.max(0, MailApp.getRemainingDailyQuota() - 40); };
  if (d.lihat) return { ok: true, kuota: kuota(), orang: sjCalonAjak_().map(function (x) { return { e: x.e, n: x.n, p: x.p, g: x.g, s: x.s, t: x.t, b: x.b }; }) };
  const judul = bersih_(d.judul, 120).replace(/[\r\n]+/g, ' '), teks = { atlet: bersih_((d.teks || {}).atlet, 2000), pelatih: bersih_((d.teks || {}).pelatih, 2000) };
  if (judul.length < 5) return { ok: false, pesan: 'Isi judul emailnya.' };
  const kirim = function (ke, nama, p, awal) { kirimEmail_({ to: ke, replyTo: KONS.EMAIL_PEMILIK, name: 'Mury Kuswari', subject: (awal || '') + judul, htmlBody: sjHtmlAjak_(nama, judul, teks[p]) }); };
  if (d.coba) {
    const p = d.coba === 'pelatih' ? 'pelatih' : 'atlet';
    if (teks[p].length < 10) return { ok: false, pesan: 'Tulis isi emailnya.' };
    if (!kuota()) return { ok: false, pesan: 'Kuota email hari ini hampir habis. Coba lagi besok.' };
    kirim(email, p === 'pelatih' ? 'Pelatih Contoh' : 'Atlet Contoh', p, '[Contoh] '); return { ok: true, ke: email };
  }
  const pilih = {}; (Array.isArray(d.ke) ? d.ke : []).slice(0, 500).forEach(function (e) { pilih[String(e).toLowerCase()] = 1; });
  const lock = LockService.getScriptLock(); if (!lock.tryLock(20000)) return { ok: false, pesan: 'Server sedang sibuk. Coba lagi sebentar.' };
  try {
    const batas = Utilities.formatDate(new Date(Date.now() - 12 * 36e5), 'Asia/Jakarta', 'yyyy-MM-dd HH:mm:ss'), kini = waktu_();
    const L = sjCalonAjak_().filter(function (x) { return pilih[x.e] && !x.b; }), siap = L.filter(function (x) { return !x.t || x.t < batas; });
    if (!L.length) return { ok: false, pesan: 'Pilih paling sedikit satu penerima.' };
    if (siap.some(function (x) { return teks[x.p].length < 10; })) return { ok: false, pesan: 'Tulis isi email untuk atlet dan pelatih.' };
    if (siap.length && !kuota()) return { ok: false, pesan: 'Kuota email hari ini hampir habis. Coba lagi besok.' };
    const sh = tab_(TAB_SJE, KOLOM_SJE), jatah = Math.min(50, kuota()), dikirim = []; let gagal = 0;
    siap.slice(0, jatah).forEach(function (x) {
      try { kirim(x.e, x.n, x.p); } catch (e) { console.error(e); gagal++; return; }
      dikirim.push(x.e);
      if (x.baris) sh.getRange(x.baris, 3, 1, 2).setValues([[kini, (x.k || 0) + 1]]); else sh.appendRow([aman_(x.e), aman_(x.n), kini, 1, '']);
    });
    return { ok: true, terkirim: dikirim.length, gagal: gagal, lewat: L.length - siap.length, sisa: Math.max(0, siap.length - jatah) };
  } finally { lock.releaseLock(); }
}

/* ---------- Nama grup ---------- */

/** Pelatih menamai grupnya langsung. Usulan atlet baru berlaku setelah divalidasi pelatih atau asistennya. */
function sjGrup_(email, d) {
  let berita = [];
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const semua = sjAnggota_(), u = sjCari_(semua, sjId_(email)), pid = u && u.status === 'aktif' ? sjTimMilik_(u) : '', c = sjCari_(semua, pid);
    if (!c || c.peran !== 'pelatih') return { ok: false, pesan: 'Pilih pelatih di profil Anda dulu, lalu usulkan nama grupnya.' };
    const ada = sjTimSemua_()[pid], data = Object.assign({ teams: [], types: {}, nama: '', usul: [] }, ada ? ada.data : {}), nama = bersih_(d.nama, 60).replace(/\s+/g, ' ');
    if (!Array.isArray(data.usul)) data.usul = [];
    if (d.usul) { // jawaban pelatih atas satu usulan
      if (u.peran === 'atlet') return { ok: false, pesan: 'Usulan divalidasi oleh pelatih.' };
      const q = data.usul.filter(function (x) { return x.id === String(d.usul); })[0]; if (!q) return { ok: false, pesan: 'Usulan ini sudah tidak ada.' };
      data.usul = data.usul.filter(function (x) { return x !== q; });
      if (d.ya) data.nama = nama.length >= 3 ? nama : q.n;
      berita.push({ ke: q.by, kunci: 'grup:' + pid, jenis: 'grup', judul: d.ya ? 'Nama grup disahkan' : 'Usulan nama grup belum dipakai', isi: d.ya ? u.nama + ' mengesahkan nama grup: ' + data.nama + '.' : u.nama + ' belum memakai usulan nama ' + q.n + '.', tuju: { v: 'tim' } });
    } else {
      if (nama.length < 3) return { ok: false, pesan: 'Isi nama klub atau tim, paling sedikit 3 huruf.' };
      if (u.peran === 'atlet') {
        data.usul = data.usul.filter(function (x) { return x.by !== u.id; }).slice(-19).concat({ id: 'g' + Utilities.getUuid().replace(/-/g, '').slice(0, 14), n: nama, by: u.id, nama: u.nama, at: fmtTgl_(new Date()) });
        berita.push({ ke: pid, kunci: 'grupusul:' + u.id, jenis: 'grup', judul: 'Usulan nama grup: ' + nama, isi: u.nama + ' mengusulkan nama grup ' + nama + '. Validasi atau tolak di menu Tim.', tuju: { v: 'tim' } });
      } else data.nama = nama;
    }
    sjTulisTim_(c, data, ada);
    berita = sjKabar_(berita, u.id);
  } finally { lock.releaseLock(); }
  sjSurel_(berita);
  return sjMuat_(email);
}
function sjTulisTim_(c, data, ada) {
  const r = [c.id, aman_(c.nama), waktu_(), (data.teams || []).length, JSON.stringify(data)], sh = tab_(SJ.TAB_TIM, KOLOM_SJT);
  if (ada) sh.getRange(ada.baris, 1, 1, r.length).setValues([r]); else sh.appendRow(r);
}

/* ---------- Pemakaian (dashboard pengelola) ---------- */

function sjRekap_(data) {
  const plans = (data && data.plans) || {}, logs = (data && data.logs) || {}, hari = {}; let target = 0, tunggu = 0, sah = 0;
  Object.keys(logs).forEach(function (k) { Object.keys((logs[k] && logs[k].logs) || {}).forEach(function (h) { if (/^\d{4}-\d\d-\d\d$/.test(h)) hari[h] = 1; }); });
  Object.keys(plans).forEach(function (k) { const tg = (plans[k] && plans[k].tg) || {}; Object.keys(tg).forEach(function (i) { if (!tg[i]) return; target++; if (tg[i].st === 'usul') tunggu++; if (tg[i].st === 'sah') sah++; }); });
  const h = Object.keys(hari).sort();
  return [Object.keys(plans).length, h.length, h.length ? h[h.length - 1] : '', target, tunggu, sah];
}
function sjJam_(v, n) { return (v instanceof Date ? Utilities.formatDate(v, sjZona_(), 'yyyy-MM-dd HH:mm:ss') : sjTeks_(v)).slice(0, n || 19); }
function sjAktivitas_() {
  const sh = tab_(TAB_SJA, KOLOM_SJA), n = sh.getLastRow(), o = {};
  if (n > 1) sh.getRange(2, 1, n - 1, KOLOM_SJA.length).getValues().forEach(function (r, i) { o[String(r[0])] = { baris: i + 2, r: r }; });
  return o;
}
/** Panggil di dalam kunci. rekap null berarti angka lama dipertahankan; aktif '' berarti jam lama dipertahankan. */
function sjJejak_(x, rekap, aktif, peta) {
  const ada = (peta || sjAktivitas_())[x.id], lama = ada ? ada.r : ['', '', '', '', '', '', '', '', ''];
  const a = rekap || [lama[3], lama[4], sjJam_(lama[5], 10), lama[6], lama[7], lama[8]];
  const r = [x.id, aman_(x.nama), aktif || sjJam_(lama[2]), a[0], a[1], a[2], a[3], a[4], a[5]], sh = tab_(TAB_SJA, KOLOM_SJA);
  if (ada) sh.getRange(ada.baris, 1, 1, r.length).setValues([r]); else sh.appendRow(r);
}
/** Mencatat bahwa anggota membuka dasbor, paling sering sekali per 3 jam. Kegagalannya diabaikan. */
function sjHadir_(u) {
  try {
    const c = CacheService.getScriptCache(), k = 'sjhadir:' + u.id; if (c.get(k)) return;
    const lock = LockService.getScriptLock(); lock.waitLock(3000);
    try { sjJejak_(u, null, waktu_()); c.put(k, '1', 3 * 3600); } finally { lock.releaseLock(); }
  } catch (e) { console.error(e); }
}
/** Daftar anggota dan pemakaiannya, khusus email di KONS.ADMIN. */
function sjPantau_(email) {
  if (!isAdmin_(email)) return { ok: false, pesan: 'Khusus pengelola.' };
  const semua = sjAnggota_(); let akt = sjAktivitas_();
  // Anggota lama yang datanya tersimpan sebelum tab Aktivitas ada: dihitung sekali dari berkasnya, sedikit demi sedikit.
  const lama = semua.filter(function (x) { return x.berkas && x.peran && (!akt[x.id] || akt[x.id].r[3] === ''); });
  if (lama.length) {
    const lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      akt = sjAktivitas_();
      lama.slice(0, 20).forEach(function (x) { try { const data = sjBaca_(x), a = akt[x.id]; sjJejak_(x, sjRekap_(data), a && a.r[2] ? '' : String((data && data.diperbarui) || ''), akt); } catch (e) { console.error(e); } });
    } finally { lock.releaseLock(); }
    akt = sjAktivitas_();
  }
  const nama = {}, tim = sjTimSemua_(), grup = {}; semua.forEach(function (x) { nama[x.id] = x.nama; });
  Object.keys(tim).forEach(function (k) { const q = tim[k].data; grup[k] = { nama: q.nama || '', usul: (q.usul || []).length, tim: (q.teams || []).map(function (t) { return { n: t.name, ids: t.ids }; }) }; });
  return { ok: true, pantau: 1, grup: grup, dibuat: waktu_(), sisa: Math.max(0, lama.length - 20),
    tautan: { sheet: 'https://docs.google.com/spreadsheets/d/' + KONS.SHEET_ID, folder: 'https://drive.google.com/drive/folders/' + KONS.FOLDER_ID },
    anggota: semua.map(function (x) {
      const r = (akt[x.id] || {}).r || [];
      return { id: x.id, email: x.email, nama: x.nama, peran: x.peran, status: x.status, vf: x.vf, cabang: (x.p && x.p.sport) || '', klub: x.klub, pelatih: x.pelatih, namaPelatih: nama[x.pelatih] || '', minta: (x.peran === 'atlet' && x.p && nama[x.p.minta]) || '', wa: x.wa, kota: x.kota, foto: (x.p && x.p.ph) || '', akses: !sjSah_(x.peran, x.status, x.vf) ? '' : x.p && x.p.akses === x.peran ? 'ya' : 'belum',
        terdaftar: sjJam_(x.terdaftar), folder: x.folder, aktif: sjJam_(r[2]), program: Number(r[3]) || 0, hari: Number(r[4]) || 0, catatan: sjJam_(r[5], 10), target: Number(r[6]) || 0, tunggu: Number(r[7]) || 0, sah: Number(r[8]) || 0 };
    }) };
}

/** Atlet yang punya pelatih tidak bisa memvalidasi targetnya sendiri; mengubah target yang sudah sah membuatnya menunggu validasi lagi. */
function sjJagaTarget_(plan, lama, u, o) {
  if (!plan || !plan.tg || typeof plan.tg !== 'object' || u.id !== o.id || o.peran !== 'atlet' || !o.pelatih) return;
  const inti = function (t) { return JSON.stringify([t.j, t.n || '', t.k || '', t.m || '', t.v == null ? '' : t.v]); };
  Object.keys(plan.tg).forEach(function (k) {
    const t = plan.tg[k], s = sjPunya_(lama, k) ? lama[k] : null;
    if (!t || typeof t !== 'object') { delete plan.tg[k]; return; }
    if (t.st === 'sah' && !(s && s.st === 'sah' && inti(s) === inti(t))) { t.st = 'usul'; t.vb = ''; }
    else if (t.st === 'sah') t.vb = s.vb;
  });
}

/* ---------- Tim ---------- */

function sjTim_(email, d) {
  if (d.sub === 'jadwal') return sjUbahJadwal_(email, d);
  if (d.sub === 'baca') return sjBaca2_(email, d);
  if (d.sub === 'grup') return sjGrup_(email, d);
  if (d.sub === 'pesan') return sjPesan_(email, d);
  if (d.sub === 'akses') return sjAksesSusulan_(email);
  if (d.sub === 'ajak') return sjAjak_(email, d);
  if (d.sub === 'surel') return sjAturSurel_(email, d);
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const semua = sjAnggota_(), u = sjCari_(semua, sjId_(email));
    if (!u || u.status !== 'aktif' || (u.peran !== 'pelatih' && u.peran !== 'asisten')) return { ok: false, pesan: 'Tim dibuat oleh pelatih.' };
    const pid = sjTimMilik_(u), c = sjCari_(semua, pid), a = {}; semua.forEach(function (x) { if (x.peran === 'atlet' && x.pelatih === pid) a[x.id] = 1; });
    const x = d.tim || {}, types = {};
    Object.keys(x.types || {}).forEach(function (k) { if (a[k] && ['pemula', 'menengah', 'elite'].indexOf(x.types[k]) >= 0) types[k] = x.types[k]; });
    const data = { teams: (Array.isArray(x.teams) ? x.teams : []).slice(0, 40).map(function (t) { return { id: bersih_(t.id, 40), name: bersih_(t.name, 60), sport: bersih_(t.sport, 30), ids: (Array.isArray(t.ids) ? t.ids : []).filter(function (i) { return a[i]; }).slice(0, 60) }; }), types: types };
    const ada = sjTimSemua_()[pid]; data.nama = (ada && ada.data.nama) || ''; data.usul = (ada && ada.data.usul) || [];
    const s = JSON.stringify(data); if (s.length > 48000) return { ok: false, pesan: 'Data tim terlalu besar.' };
    const r = [pid, aman_(c ? c.nama : ''), waktu_(), data.teams.length, s], sh = tab_(SJ.TAB_TIM, KOLOM_SJT);
    if (ada) sh.getRange(ada.baris, 1, 1, r.length).setValues([r]); else sh.appendRow(r);
    return { ok: true, id: pid, tim: data };
  } finally { lock.releaseLock(); }
}

/* ---------- Berkas ---------- */

function sjCariBerkas_(id) {
  if (!/^[\w-]{8,80}$/.test(String(id || ''))) return null;
  const sh = tab_(SJ.TAB_BERKAS, KOLOM_SJB), n = sh.getLastRow(); if (n < 2) return null;
  const c = sh.getRange(2, 1, n - 1, 1).createTextFinder(String(id)).matchEntireCell(true).findNext(); if (!c) return null;
  const r = sh.getRange(c.getRow(), 1, 1, KOLOM_SJB.length).getValues()[0];
  return { baris: c.getRow(), id: String(r[0]), pemilik: String(r[1]), jenis: String(r[2]), nama: sjTeks_(r[3]), tipe: String(r[4]), drive: String(r[5]) };
}

/** Tipe ditentukan dari isi berkas, bukan dari nama atau keterangan browser. */
function sjTipe_(b) {
  const h = b.slice(0, 12).map(function (x) { return x & 255; }), t = function (i, s) { return s.split('').every(function (c, k) { return h[i + k] === c.charCodeAt(0); }); };
  if (h[0] === 255 && h[1] === 216 && h[2] === 255) return ['image/jpeg', 'jpg'];
  if (h[0] === 137 && t(1, 'PNG')) return ['image/png', 'png'];
  if (t(0, 'RIFF') && t(8, 'WEBP')) return ['image/webp', 'webp'];
  if (t(0, '%PDF')) return ['application/pdf', 'pdf'];
  return null;
}

function sjUnggah_(email, d) {
  const jenis = sjPunya_(SJ.FOLDER_BERKAS, d.jenis) ? d.jenis : '';
  if (!jenis) return { ok: false, pesan: 'Jenis berkas tidak dikenali.' };
  if (String(d.isi || '').length > SJ.MAX_BERKAS * 1.4) return { ok: false, besar: true, pesan: 'Berkas terlalu besar.' };
  let b; try { b = Utilities.base64Decode(String(d.isi || '')); } catch (e) { return { ok: false, pesan: 'Berkas tidak terbaca.' }; }
  if (b.length > SJ.MAX_BERKAS) return { ok: false, besar: true, pesan: 'Berkas terlalu besar.' };
  const tipe = sjTipe_(b);
  if (!tipe || (tipe[1] === 'pdf' && jenis !== 'dok')) return { ok: false, tipe: true, pesan: 'Pakai JPG, PNG, WebP' + (jenis === 'dok' ? ', atau PDF.' : '.') };
  const c = CacheService.getScriptCache(), kk = 'sju:' + hash_(email) + fmtTgl_(new Date()), n = Number(c.get(kk) || 0);
  if (n >= SJ.MAX_UNGGAH_HARI) return { ok: false, penuh: true, pesan: 'Batas unggahan hari ini tercapai.' };
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const u = sjPastikan_(email), milik = jenis === 'latihan' && d.pemilik ? bersih_(d.pemilik, 40) : u.id, o = milik === u.id ? u : sjCari_(sjAnggota_(), milik);
    if (sjHak_(u, o, false) !== 'tulis') return { ok: false, tolak: true, pesan: 'Tidak diizinkan.' };
    const nama = bersih_(String(d.nama || jenis).replace(/\.[^.]+$/, '').replace(/[^\p{L}\p{N} ._-]/gu, ' ').replace(/\s+/g, ' '), 80) || jenis;
    const f = sjSub_(sjFolderDari_(o.folder) || sjFolderPeran_(o.peran), SJ.FOLDER_BERKAS[jenis]).createFile(Utilities.newBlob(b, tipe[0], fmtTgl_(new Date()) + ' ' + nama + '.' + tipe[1]));
    const id = 'f' + Utilities.getUuid().replace(/-/g, '');
    tab_(SJ.TAB_BERKAS, KOLOM_SJB).appendRow([id, o.id, jenis, aman_(nama), tipe[0], f.getId(), waktu_(), aman_(email)]);
    c.put(kk, String(n + 1), 86400);
    return { ok: true, id: id };
  } finally { lock.releaseLock(); }
}

function sjBerkas_(email, d) {
  const b = sjCariBerkas_(d.id); if (!b) return { ok: false, pesan: 'Berkas tidak ditemukan.' };
  const admin = isAdmin_(email), semua = sjAnggota_(), u = sjCari_(semua, sjId_(email)), o = sjCari_(semua, b.pemilik);
  const boleh = o && (sjId_(email) === b.pemilik || (b.jenis === 'dok' ? admin : b.jenis === 'latihan' ? !!sjHak_(u, o, admin) : sjLihatFoto_(u && u.peran ? u : null, o, semua, admin)));
  if (!boleh) return { ok: false, pesan: 'Tidak diizinkan.' };
  return { ok: true, tipe: b.tipe, nama: b.nama, isi: Utilities.base64Encode(DriveApp.getFileById(b.drive).getBlob().getBytes()) };
}

/** Berkas dipindahkan ke Sampah Drive (masih bisa dipulihkan pemilik selama 30 hari). */
function sjHapusBerkas_(email, d) {
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const b = sjCariBerkas_(d.id); if (!b) return { ok: true };
    const semua = sjAnggota_(), u = sjCari_(semua, sjId_(email)), o = sjCari_(semua, b.pemilik);
    if (sjHak_(u, o, false) !== 'tulis' || (b.jenis !== 'latihan' && b.pemilik !== sjId_(email))) return { ok: false, pesan: 'Tidak diizinkan.' };
    try { DriveApp.getFileById(b.drive).setTrashed(true); } catch (e) { /* sudah tidak ada */ }
    tab_(SJ.TAB_BERKAS, KOLOM_SJB).deleteRow(b.baris);
    return { ok: true };
  } finally { lock.releaseLock(); }
}
