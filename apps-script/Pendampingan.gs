/**
 * Pendampingan Atlet (pendampingan.html): langganan bulanan Rp75.000 untuk memantau kesiapan harian atlet.
 * Berkas ini satu proyek dengan Kode.gs dan Konsultasi.gs (memakai sesi_, cariKlien_, daftarTanya_, kirimEmail_, dst.).
 *
 * Langganan memakai alur permintaan yang sudah ada: klien mengajukan topik TOPIK_DAMPING, admin memilih
 * Gratis atau Berbayar paket "Pendampingan atlet bulanan" di dashboard.html. Begitu permintaan berstatus
 * gratis/lunas, satu periode 30 hari dicatat di tab "Langganan" (mulai saat disetujui, atau menyambung
 * periode sebelumnya bila diperpanjang lebih awal).
 *
 * Data cek harian per atlet disimpan di tab "Pendampingan" (satu baris per atlet, kolom JSON).
 * Tiap atlet bisa diberi "tautan isian" pribadi agar mengisi sendiri dari HP tanpa akun.
 *
 * Ringkasan eksekutif: pemicu harian pendampinganHarian() mengirim email ringkasan ke pelanggan setiap
 * kali satu periode langganan (30 hari) selesai, dan pengingat 3 hari sebelum langganan berakhir.
 * Jalankan siapkanPendampingan() SEKALI dari editor untuk membuat tab dan pemicu harian.
 */

const DAMPING = {
  HARGA: 75000,
  HARI: 30,                 // lama satu periode langganan
  PERPANJANG_HARI: 7,       // perpanjangan boleh diajukan sekian hari sebelum berakhir
  INGATKAN_HARI: 3,         // email pengingat sekian hari sebelum berakhir
  SIMPAN_HARI: 150,         // data harian yang disimpan per atlet (hari terakhir)
  MAX_ATLET: 60,            // batas atlet per pelanggan
  SALINAN_PEMILIK: false,   // true = pemilik ikut menerima salinan (BCC) setiap ringkasan eksekutif
  HALAMAN: 'https://murykuswari.com/pendampingan.html'
};
const PAKET_DAMPING_ID = 'damping-bulanan';
const KOLOM_LANGGANAN = ['ID permintaan', 'Email', 'Nama', 'Mulai', 'Berakhir', 'Dicatat', 'Pengingat', 'Ringkasan terkirim'];
const KOLOM_DAMPING = ['Kunci', 'Email pelanggan', 'ID klien praktisi', 'Nama atlet', 'Tautan atlet', 'Diperbarui', 'Data (JSON)'];
const DOMAIN_DAMPING = { well: 'Kondisi harian', oto: 'Pemulihan (nadi/HRV)', tidur: 'Tidur', hid: 'Hidrasi', beban: 'Beban latihan', psi: 'Mental' };
const SARAN_DAMPING = {
  well: 'Kondisi harian sering rendah: tinjau volume latihan mingguan dan pastikan ada hari ringan.',
  oto: 'Nadi istirahat sering di atas kebiasaan: periksa kelelahan, sakit ringan, dan kualitas pemulihan.',
  tidur: 'Tidur sering kurang dari target: atur jadwal latihan/belajar dan kebiasaan sebelum tidur.',
  hid: 'Tanda kurang cairan berulang: buat jadwal minum dan cek warna urin pagi.',
  beban: 'Lonjakan atau beban monoton: naikkan beban bertahap dan selingi hari ringan.',
  psi: 'Kesiapan mental/kecemasan sering rendah: libatkan psikolog olahraga dan latihan relaksasi.'
};

/** Jalankan sekali dari editor: membuat tab Sheet dan pemicu harian pukul 06.00 WIB. */
function siapkanPendampingan() {
  tab_('Langganan', KOLOM_LANGGANAN);
  tab_('Pendampingan', KOLOM_DAMPING);
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'pendampinganHarian') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('pendampinganHarian').timeBased().everyDays(1).atHour(6).inTimezone('Asia/Jakarta').create();
  console.log('Pendampingan Atlet siap: tab Langganan & Pendampingan dibuat, pemicu harian 06.00 WIB aktif.');
}

/* ---------- Langganan ---------- */

function tgl_(v) {
  if (v instanceof Date) return v;
  const d = new Date(String(v == null ? '' : v).replace(/^'/, ''));
  return isNaN(d.getTime()) ? new Date() : d;
}
const fmtTgl_ = function (d) { return Utilities.formatDate(d, 'Asia/Jakarta', 'yyyy-MM-dd'); };
const fmtTglPanjang_ = function (d) {
  const B = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const s = fmtTgl_(d).split('-');
  return Number(s[2]) + ' ' + B[Number(s[1]) - 1] + ' ' + s[0];
};

function semuaPeriode_() {
  const sh = tab_('Langganan', KOLOM_LANGGANAN);
  const n = sh.getLastRow();
  if (n < 2) return [];
  return sh.getRange(2, 1, n - 1, KOLOM_LANGGANAN.length).getValues().map(function (r, i) {
    return { baris: i + 2, id: String(r[0]), email: String(r[1]).replace(/^'/, '').toLowerCase(), nama: String(r[2]).replace(/^'/, ''), mulai: tgl_(r[3]), berakhir: tgl_(r[4]), pengingat: String(r[6] || ''), ringkasan: String(r[7] || '') };
  });
}

/** Catat periode untuk permintaan langganan yang baru disetujui (gratis/lunas) dan belum tercatat. */
function catatPeriode_(email, q) {
  const disetujui = q.filter(function (t) { return ['gratis', 'lunas', 'dijawab'].indexOf(t.status) >= 0; });
  if (!disetujui.length) return;
  let per = semuaPeriode_();
  const ada = {}; per.forEach(function (p) { ada[p.id] = 1; });
  const baru = disetujui.filter(function (t) { return !ada[t.id]; });
  if (!baru.length) return;
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    per = semuaPeriode_();
    per.forEach(function (p) { ada[p.id] = 1; });
    baru.filter(function (t) { return !ada[t.id]; }).forEach(function (t) {
      const milik = semuaPeriode_().filter(function (p) { return p.email === email; });
      const akhirLama = milik.reduce(function (m, p) { return p.berakhir > m ? p.berakhir : m; }, new Date(0));
      const disetujuiPada = tgl_(t.diperbarui);
      const mulai = akhirLama > disetujuiPada ? akhirLama : disetujuiPada;
      const berakhir = new Date(mulai.getTime() + DAMPING.HARI * 864e5);
      tab_('Langganan', KOLOM_LANGGANAN).appendRow([t.id, aman_(email), aman_(t.nama), mulai, berakhir, waktu_(), '', '']);
    });
  } finally { lock.releaseLock(); }
}

/**
 * Status langganan: aktif | menunggu | menunggu-bayar | habis | ditolak | belum.
 * Pengelola dan akun demo selalu aktif.
 */
function langgananDamping_(email) {
  if (isAdmin_(email) || isDemo_(email)) return { status: 'aktif', tanpaBatas: true, bolehPerpanjang: false };
  const q = daftarTanya_(email).filter(function (t) { return t.topik === TOPIK_DAMPING; });
  catatPeriode_(email, q);
  let now = new Date();
  let per = semuaPeriode_().filter(function (p) { return p.email === email; });
  const cariKini = function () { return per.filter(function (p) { return p.mulai <= now && now < p.berakhir; })[0]; };
  let kini = cariKini();
  if (!kini && gratis_() && gratisDamping_(email)) { now = new Date(); per = semuaPeriode_().filter(function (p) { return p.email === email; }); kini = cariKini(); } // SiklusJuara.gs
  const akhir = per.reduce(function (m, p) { return p.berakhir > m ? p.berakhir : m; }, null);
  const ada = function (st) { return q.some(function (t) { return t.status === st; }); };
  const proses = ada('menunggu-keputusan') ? 'menunggu' : ada('menunggu-bayar') ? 'menunggu-bayar' : '';
  const terakhir = q[q.length - 1];
  const status = kini ? 'aktif' : proses || (per.length ? 'habis' : terakhir && terakhir.status === 'ditolak' ? 'ditolak' : 'belum');
  const sisa = akhir ? Math.max(0, Math.ceil((akhir - now) / 864e5)) : 0;
  return {
    status: status, proses: proses,
    mulai: kini ? fmtTgl_(kini.mulai) : '', berakhir: akhir ? fmtTgl_(akhir) : '', berakhirTeks: akhir ? fmtTglPanjang_(akhir) : '', sisaHari: sisa,
    gratis: !!kini && kini.id.indexOf('GRATIS-') === 0,
    bolehPerpanjang: !gratis_() && !proses && (!kini || sisa <= DAMPING.PERPANJANG_HARI),
    periode: per.map(function (p) { return { mulai: fmtTgl_(p.mulai), berakhir: fmtTgl_(p.berakhir), ringkasan: !!p.ringkasan }; }),
    harga: DAMPING.HARGA, hari: DAMPING.HARI
  };
}

/** Untuk dashboard admin: semua pelanggan dan masa aktifnya. */
function semuaLangganan_() {
  const now = new Date(), out = {};
  semuaPeriode_().forEach(function (p) {
    const o = out[p.email] || (out[p.email] = { email: p.email, nama: p.nama, mulai: p.mulai, berakhir: p.berakhir, periode: 0 });
    o.periode++;
    if (p.mulai < o.mulai) o.mulai = p.mulai;
    if (p.berakhir > o.berakhir) o.berakhir = p.berakhir;
  });
  const atlet = {};
  barisDamping_().forEach(function (r) { atlet[r.email] = (atlet[r.email] || 0) + (r.data && r.data.days && Object.keys(r.data.days).length ? 1 : 0); });
  return Object.keys(out).map(function (k) {
    const o = out[k];
    return { email: o.email, nama: o.nama, mulai: fmtTgl_(o.mulai), berakhir: fmtTgl_(o.berakhir), aktif: now < o.berakhir, sisaHari: Math.max(0, Math.ceil((o.berakhir - now) / 864e5)), periode: o.periode, atlet: atlet[o.email] || 0 };
  });
}

/* ---------- Data atlet ---------- */

function barisDamping_() {
  const sh = tab_('Pendampingan', KOLOM_DAMPING);
  const n = sh.getLastRow();
  if (n < 2) return [];
  return sh.getRange(2, 1, n - 1, KOLOM_DAMPING.length).getValues().map(function (r, i) {
    let data = {};
    try { data = JSON.parse(String(r[6] || '{}')); } catch (e) { data = {}; }
    return { baris: i + 2, kunci: String(r[0]), email: String(r[1]).replace(/^'/, '').toLowerCase(), klienId: String(r[2] || ''), nama: String(r[3]).replace(/^'/, ''), tautan: String(r[4] || ''), diperbarui: String(r[5] || ''), data: data };
  });
}

/** Daftar atlet yang bisa didampingi akun ini: dirinya sendiri + klien praktisi. */
function atletAkun_(email) {
  const akun = cariKlien_(email);
  const out = [{ klienId: '', nama: akun ? akun.data.nama : email, cabor: akun ? akun.data.cabor : '', jk: akun ? akun.data.jk : '', tglLahir: akun ? akun.data.tglLahir : '', wa: akun ? akun.data.wa : '' }];
  const sh = tab_('Klien Praktisi', KOLOM_KP);
  const n = sh.getLastRow();
  if (n > 1) sh.getRange(2, 1, n - 1, KOLOM_KP.length).getValues().forEach(function (r) {
    if (String(r[1]).replace(/^'/, '').toLowerCase() !== email) return;
    const k = barisKP_(r);
    out.push({ klienId: k.id, nama: k.nama, cabor: k.cabor, jk: k.jk, tglLahir: k.tglLahir, wa: k.wa });
  });
  return out.slice(0, DAMPING.MAX_ATLET);
}

const angka_ = function (v, lo, hi) { const x = Number(v); return v !== '' && v != null && isFinite(x) && x >= lo && x <= hi ? Math.round(x * 10) / 10 : null; };
const jam_ = function (v) { return /^\d{2}:\d{2}$/.test(String(v || '')) ? String(v) : ''; };
const zona_ = function (v) { return ['G', 'Y', 'R'].indexOf(v) >= 0 ? v : null; };

function bersihHari_(h) {
  if (!h || typeof h !== 'object') return null;
  const out = {};
  if (h.m && typeof h.m === 'object') {
    const m = h.m;
    out.m = {
      rhr: angka_(m.rhr, 25, 150), hrv: angka_(m.hrv, 1, 400), tidur: jam_(m.tidur), bangun: jam_(m.bangun),
      urin: angka_(m.urin, 1, 8), bm: angka_(m.bm, 20, 250), haus: angka_(m.haus, 1, 9),
      w: (Array.isArray(m.w) ? m.w : []).slice(0, 7).map(function (x) { return angka_(x, 1, 5); }),
      sick: !!m.sick, note: bersih_(m.note, 300), at: bersih_(m.at, 30), oleh: m.oleh === 'atlet' ? 'atlet' : 'pelatih'
    };
  }
  if (Array.isArray(h.s)) {
    out.s = h.s.slice(0, 6).map(function (x) {
      return { rpe: angka_(x && x.rpe, 0, 10), min: angka_(x && x.min, 1, 600), type: bersih_(x && x.type, 30) };
    }).filter(function (x) { return x.rpe !== null && x.min !== null; });
  }
  if (h.e && typeof h.e === 'object') {
    const z = {};
    Object.keys(DOMAIN_DAMPING).forEach(function (k) { const v = zona_(h.e.z && h.e.z[k]); if (v) z[k] = v; });
    out.e = { st: zona_(h.e.st), sc: angka_(h.e.sc, 0, 100), z: z };
  }
  return out.m || (out.s && out.s.length) ? out : null;
}

function bersihProfilAtlet_(p) {
  p = p || {};
  const pilih = function (v, daftar, awal) { return daftar.indexOf(v) >= 0 ? v : awal; };
  return {
    nama: bersih_(p.nama, 40), cabor: bersih_(p.cabor, 40),
    prof: pilih(p.prof, ['kelas', 'tahan', 'regu', 'daya', 'estetika', 'presisi'], 'regu'),
    sex: p.sex === 'P' ? 'P' : 'L', age: p.age === 'remaja' ? 'remaja' : 'dewasa',
    fase: pilih(p.fase, ['umum', 'khusus', 'kompetisi', 'transisi'], 'umum'),
    lim: angka_(p.lim, 20, 250), wi: /^\d{4}-\d{2}-\d{2}$/.test(String(p.wi || '')) ? String(p.wi) : ''
  };
}

/** Gabungkan perubahan (per tanggal) ke data atlet yang tersimpan. Aman untuk pelatih & atlet yang mengisi bersamaan. */
function gabungDamping_(email, klienId, namaAtlet, ubah, profil, tautanBaru) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = tab_('Pendampingan', KOLOM_DAMPING);
    const kunci = email + '|' + (klienId || 'diri');
    const row = barisDamping_().filter(function (r) { return r.kunci === kunci; })[0];
    const data = row ? row.data : {};
    data.profile = data.profile || {}; data.days = data.days || {};
    if (profil) data.profile = bersihProfilAtlet_(profil);
    Object.keys(ubah || {}).slice(0, 40).forEach(function (k) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) return;
      const h = bersihHari_(ubah[k]);
      if (h) data.days[k] = h; else delete data.days[k];
    });
    const keys = Object.keys(data.days).sort();
    keys.slice(0, Math.max(0, keys.length - DAMPING.SIMPAN_HARI)).forEach(function (k) { delete data.days[k]; });
    let json = JSON.stringify(data);
    // Batas sel Sheet 50.000 karakter: buang hari tertua bila perlu.
    while (json.length > 48000 && Object.keys(data.days).length > 30) { delete data.days[Object.keys(data.days).sort()[0]]; json = JSON.stringify(data); }
    if (json.length > 48000) return { ok: false, pesan: 'Data terlalu besar.' };
    const tautan = tautanBaru === undefined ? (row ? row.tautan : '') : tautanBaru;
    const nilai = [kunci, aman_(email), klienId || '', aman_(namaAtlet || (row && row.nama) || ''), tautan, waktu_(), json];
    if (row) sh.getRange(row.baris, 1, 1, KOLOM_DAMPING.length).setValues([nilai]);
    else sh.appendRow(nilai);
    return { ok: true, data: data, tautan: tautan, diperbarui: waktu_() };
  } finally { lock.releaseLock(); }
}

/* ---------- Aksi API ---------- */

function damping_(d) {
  switch (d.aksi) {
    case 'kons-damping': return dampingMuat_(d);
    case 'kons-damping-simpan': return dampingSimpan_(d);
    case 'kons-damping-tautan': return dampingTautan_(d);
    case 'kons-damping-atlet': return dampingAtlet_(d, false);
    case 'kons-damping-atlet-simpan': return dampingAtlet_(d, true);
  }
  return { ok: false, pesan: 'Permintaan tidak dikenali.' };
}

function dampingMuat_(d) {
  const email = sesi_(d);
  if (!email) return { ok: false, ulang: true, pesan: 'Sesi berakhir. Silakan masuk lagi.' };
  const akun = cariKlien_(email);
  const lg = langgananDamping_(email);
  const out = { ok: true, email: email, admin: isAdmin_(email), profil: akun ? akun.data : null, langganan: lg,
    permintaan: daftarTanya_(email).filter(function (t) { return t.topik === TOPIK_DAMPING; }) };
  if (lg.status === 'aktif' && akun) {
    const simpan = {};
    barisDamping_().forEach(function (r) { if (r.email === email) simpan[r.klienId] = r; });
    out.atlet = atletAkun_(email).map(function (a) {
      const r = simpan[a.klienId];
      a.tautan = r ? r.tautan : ''; a.diperbarui = r ? r.diperbarui : ''; a.data = r ? r.data : { profile: {}, days: {} };
      return a;
    });
  }
  return out;
}

function cekAtletAkun_(email, klienId) {
  if (!klienId) return { nama: (cariKlien_(email) || { data: { nama: email } }).data.nama };
  const kp = cariKP_(email, klienId);
  return kp ? { nama: kp.data.nama } : null;
}

function dampingSimpan_(d) {
  const email = sesi_(d);
  if (!email) return { ok: false, ulang: true, pesan: 'Sesi berakhir. Silakan masuk lagi.' };
  if (langgananDamping_(email).status !== 'aktif') return { ok: false, pesan: 'Langganan Pendampingan Atlet belum aktif atau sudah berakhir.' };
  const klienId = bersih_(d.klienId, 40);
  const a = cekAtletAkun_(email, klienId);
  if (!a) return { ok: false, pesan: 'Atlet tidak ditemukan.' };
  return gabungDamping_(email, klienId, a.nama, d.ubah || {}, d.profil || null);
}

function dampingTautan_(d) {
  const email = sesi_(d);
  if (!email) return { ok: false, ulang: true, pesan: 'Sesi berakhir. Silakan masuk lagi.' };
  if (langgananDamping_(email).status !== 'aktif') return { ok: false, pesan: 'Langganan Pendampingan Atlet belum aktif atau sudah berakhir.' };
  const klienId = bersih_(d.klienId, 40);
  const a = cekAtletAkun_(email, klienId);
  if (!a) return { ok: false, pesan: 'Atlet tidak ditemukan.' };
  const token = d.hapus ? '' : Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '').slice(0, 8);
  const j = gabungDamping_(email, klienId, a.nama, {}, null, token);
  return j.ok ? { ok: true, tautan: token } : j;
}

/** Atlet membuka tautan isian pribadi (tanpa akun). Berlaku selama langganan pelatihnya aktif. */
function dampingAtlet_(d, simpan) {
  const t = String(d.t || '');
  if (!/^[a-f0-9]{40}$/.test(t)) return { ok: false, pesan: 'Tautan tidak valid.' };
  const c = CacheService.getScriptCache(), kunciBatas = 'dmpt:' + hash_(t);
  const n = Number(c.get(kunciBatas) || 0);
  if (n > 120) return { ok: false, pesan: 'Terlalu banyak permintaan. Coba lagi satu jam lagi.' };
  c.put(kunciBatas, String(n + 1), 3600);
  const row = barisDamping_().filter(function (r) { return r.tautan === t; })[0];
  if (!row) return { ok: false, pesan: 'Tautan tidak berlaku lagi. Minta tautan baru ke pelatih Anda.' };
  if (langgananDamping_(row.email).status !== 'aktif') return { ok: false, pesan: 'Masa pendampingan pelatih Anda sedang tidak aktif. Hubungi pelatih Anda.' };
  const pelatih = cariKlien_(row.email);
  if (!simpan) return { ok: true, nama: row.nama, pelatih: pelatih ? pelatih.data.nama : '', data: row.data };
  const ubah = d.ubah || {};
  Object.keys(ubah).forEach(function (k) { if (ubah[k] && ubah[k].m) ubah[k].m.oleh = 'atlet'; });
  const j = gabungDamping_(row.email, row.klienId, row.nama, ubah, d.profil || null);
  return j.ok ? { ok: true, data: j.data, diperbarui: j.diperbarui } : j;
}

/* ---------- Pemicu harian: pengingat & ringkasan eksekutif ---------- */

function pendampinganHarian() {
  try { sambutanSusulan_(); } catch (e) { console.error(e); } // email selamat bergabung yang tertahan kuota
  const now = new Date();
  const per = semuaPeriode_();
  const sh = tab_('Langganan', KOLOM_LANGGANAN);
  const akhirPer = {};
  per.forEach(function (p) { if (!akhirPer[p.email] || p.berakhir > akhirPer[p.email]) akhirPer[p.email] = p.berakhir; });
  per.forEach(function (p) {
    if (MailApp.getRemainingDailyQuota() < 5) return;
    // Pengingat perpanjangan: hanya untuk periode terakhir yang tinggal ≤ INGATKAN_HARI hari.
    const sisa = (p.berakhir - now) / 864e5;
    if (!p.pengingat && sisa > 0 && sisa <= DAMPING.INGATKAN_HARI && p.berakhir.getTime() === akhirPer[p.email].getTime()) {
      try {
        kirimEmail_({ to: p.email, replyTo: KONS.EMAIL_PEMILIK, name: 'Pendampingan Atlet murykuswari.com', subject: 'Langganan Pendampingan Atlet berakhir ' + fmtTglPanjang_(p.berakhir),
          htmlBody: '<p>Halo ' + esc_(p.nama) + ',</p><p>Langganan Pendampingan Atlet Anda berakhir pada <b>' + fmtTglPanjang_(p.berakhir) + '</b>.' + (p.id.indexOf('GRATIS-') === 0 ? ' Setelah itu layanan kembali berbayar dan hanya berlanjut kalau Anda mengajukannya.' : '') + ' Perpanjang Rp' + DAMPING.HARGA.toLocaleString('id-ID') + ' untuk 30 hari berikutnya agar pemantauan atlet dan ringkasan eksekutif bulanan tidak terputus. Data atlet Anda tetap tersimpan.</p><p><a href="' + DAMPING.HALAMAN + '">Perpanjang di halaman Pendampingan Atlet</a></p><p>Salam,<br>Assoc. Prof. Dr. Mury Kuswari</p>' });
        sh.getRange(p.baris, KOLOM_LANGGANAN.indexOf('Pengingat') + 1).setValue(waktu_());
      } catch (e) { console.error(e); }
    }
    // Ringkasan eksekutif: periode yang selesai dalam 10 hari terakhir dan belum dikirimi ringkasan.
    if (!p.ringkasan && p.berakhir <= now && (now - p.berakhir) < 10 * 864e5) {
      try {
        kirimRingkasanDamping_(p.email, p.nama, p.mulai, p.berakhir, false);
        sh.getRange(p.baris, KOLOM_LANGGANAN.indexOf('Ringkasan terkirim') + 1).setValue(waktu_());
      } catch (e) { console.error(e); }
    }
  });
}

/** Uji dari editor: kirim ringkasan 30 hari terakhir pelanggan yang datanya paling baru, ke email pemilik. */
function ujiRingkasanPendampingan() {
  const rows = barisDamping_().sort(function (a, b) { return String(b.diperbarui).localeCompare(String(a.diperbarui)); });
  if (!rows.length) { console.log('Belum ada data Pendampingan Atlet.'); return; }
  const email = rows[0].email, akun = cariKlien_(email);
  const akhir = new Date(), mulai = new Date(akhir.getTime() - 30 * 864e5);
  kirimRingkasanDamping_(email, akun ? akun.data.nama : email, mulai, akhir, true);
  console.log('Contoh ringkasan untuk ' + email + ' dikirim ke ' + KONS.EMAIL_PEMILIK + '.');
}

function jamTidur_(m) {
  if (!m || !m.tidur || !m.bangun) return null;
  const a = m.tidur.split(':').map(Number), b = m.bangun.split(':').map(Number);
  let h = (b[0] * 60 + b[1] - (a[0] * 60 + a[1])) / 60; if (h <= 0) h += 24; return h;
}
const rata_ = function (a) { return a.length ? a.reduce(function (s, x) { return s + x; }, 0) / a.length : null; };
const fx_ = function (x, d) { return x == null || !isFinite(x) ? '–' : Number(x).toLocaleString('id-ID', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };

/** Statistik satu atlet dalam rentang tanggal [dari, sampai). */
function statAtlet_(r, dari, sampai) {
  const days = (r.data && r.data.days) || {};
  const tanggal = [];
  for (let t = new Date(dari.getTime()); t < sampai; t = new Date(t.getTime() + 864e5)) tanggal.push(fmtTgl_(t));
  const isi = tanggal.filter(function (k) { return days[k] && days[k].m; });
  const ev = isi.map(function (k) { return days[k].e; }).filter(function (e) { return e && e.st; });
  const hit = function (z) { return ev.filter(function (e) { return e.st === z; }).length; };
  const skor = ev.map(function (e) { return e.sc; }).filter(function (x) { return x != null; });
  const separuh = Math.floor(tanggal.length / 2);
  const skorDi = function (list) { return rata_(list.map(function (k) { return days[k] && days[k].e ? days[k].e.sc : null; }).filter(function (x) { return x != null; })); };
  const bm = isi.map(function (k) { return days[k].m.bm; }).filter(function (x) { return x != null; });
  const sesi = [].concat.apply([], tanggal.map(function (k) { return (days[k] && days[k].s) || []; }));
  const beban = sesi.reduce(function (s, x) { return s + (x.rpe || 0) * (x.min || 0); }, 0);
  const masalah = {};
  ev.forEach(function (e) { Object.keys(e.z || {}).forEach(function (k) { if (e.z[k] === 'R') masalah[k] = (masalah[k] || 0) + 1; }); });
  const top = Object.keys(masalah).sort(function (a, b) { return masalah[b] - masalah[a]; }).slice(0, 2);
  return {
    nama: r.nama || (r.data.profile && r.data.profile.nama) || 'Atlet', cabor: (r.data.profile && r.data.profile.cabor) || '',
    hari: tanggal.length, isi: isi.length, kepatuhan: tanggal.length ? Math.round(isi.length / tanggal.length * 100) : 0,
    G: hit('G'), Y: hit('Y'), R: hit('R'), skor: rata_(skor), skorAwal: skorDi(tanggal.slice(0, separuh)), skorAkhir: skorDi(tanggal.slice(separuh)),
    nadi: rata_(isi.map(function (k) { return days[k].m.rhr; }).filter(function (x) { return x != null; })),
    tidur: rata_(isi.map(function (k) { return jamTidur_(days[k].m); }).filter(function (x) { return x != null; })),
    bbAwal: bm.length ? bm[0] : null, bbAkhir: bm.length ? bm[bm.length - 1] : null,
    sesi: sesi.length, beban: beban, bebanMinggu: tanggal.length ? beban / (tanggal.length / 7) : 0,
    sakit: isi.filter(function (k) { return days[k].m.sick; }).length, masalah: top.map(function (k) { return [k, masalah[k]]; })
  };
}

function poinAtlet_(s) {
  const p = [];
  if (!s.isi) { p.push('Belum ada cek pagi pada periode ini. Kirim ulang tautan isian dan ingatkan atlet setiap pagi.'); return p; }
  if (s.kepatuhan < 60) p.push('Kepatuhan pengisian ' + s.kepatuhan + '%: penilaian kurang andal. Targetkan minimal 5 dari 7 hari.');
  if (s.sakit) p.push('Melaporkan sakit/cedera ' + s.sakit + ' kali: pastikan sudah ditinjau dokter tim.');
  if (s.R >= 3) p.push(s.R + ' hari berstatus merah: tinjau beban dan pemulihan.');
  s.masalah.forEach(function (m) { if (m[1] >= 2) p.push(DOMAIN_DAMPING[m[0]] + ' merah ' + m[1] + ' kali. ' + SARAN_DAMPING[m[0]]); });
  if (s.skorAwal != null && s.skorAkhir != null && Math.abs(s.skorAkhir - s.skorAwal) >= 5) p.push('Skor kesiapan ' + (s.skorAkhir > s.skorAwal ? 'membaik' : 'menurun') + ' dari ' + fx_(s.skorAwal) + ' ke ' + fx_(s.skorAkhir) + ' (paruh awal vs akhir periode).');
  if (s.bbAwal != null && s.bbAkhir != null && Math.abs(s.bbAkhir - s.bbAwal) / s.bbAwal >= 0.02) p.push('Berat badan berubah ' + (s.bbAkhir > s.bbAwal ? '+' : '') + fx_(s.bbAkhir - s.bbAwal, 1) + ' kg (' + fx_((s.bbAkhir - s.bbAwal) / s.bbAwal * 100, 1) + '%).');
  if (!p.length) p.push('Kondisi stabil. Pertahankan rencana latihan, tidur, dan pola makan.');
  return p;
}

/** Susun dan kirim email ringkasan eksekutif satu periode untuk satu pelanggan. */
function kirimRingkasanDamping_(email, nama, dari, sampai, uji) {
  const rows = barisDamping_().filter(function (r) { return r.email === email; });
  const S = rows.map(function (r) { return statAtlet_(r, dari, sampai); }).filter(function (s) { return s.isi || s.sesi; });
  const periode = fmtTglPanjang_(dari) + ' – ' + fmtTglPanjang_(new Date(sampai.getTime() - 864e5));
  const warna = { G: '#1f8a5b', Y: '#d9890b', R: '#c8372a' };
  const td = 'padding:8px 10px;border-bottom:1px solid #e3ebf3;font-size:13px;vertical-align:top;';
  const th = td + 'background:#eaf3fb;color:#55657a;font-size:11px;text-transform:uppercase;letter-spacing:.05em;text-align:left;';
  const kotak = function (n, l) { return '<td style="padding:12px;background:#f5f9fd;border-radius:10px;text-align:center;"><div style="font-size:22px;font-weight:800;color:#003a63;">' + n + '</div><div style="font-size:12px;color:#55657a;">' + l + '</div></td>'; };
  const perhatian = S.filter(function (s) { return s.R >= 3 || s.kepatuhan < 60 || s.sakit; });
  const rataPatuh = rata_(S.map(function (s) { return s.kepatuhan; }));
  const totalMerah = S.reduce(function (a, s) { return a + s.R; }, 0);

  let ringkas;
  if (!S.length) ringkas = 'Belum ada data cek harian yang tersimpan pada periode ini. Bagikan tautan isian kepada atlet dari halaman Pendampingan Atlet agar mereka dapat mengisi sendiri setiap pagi.';
  else ringkas = 'Periode ini ' + S.length + ' atlet dipantau dengan rata-rata kepatuhan pengisian ' + fx_(rataPatuh) + '%. Tercatat ' + totalMerah + ' hari berstatus merah. ' +
    (perhatian.length ? perhatian.length + ' atlet perlu perhatian: ' + perhatian.map(function (s) { return '<b>' + esc_(s.nama) + '</b>'; }).join(', ') + '.' : 'Tidak ada atlet yang memerlukan perhatian khusus.');

  let h = '<div style="font-family:Segoe UI,Arial,sans-serif;max-width:680px;margin:0 auto;color:#1f2a37;">' +
    '<div style="background:#003a63;color:#fff;padding:22px 24px;border-radius:14px 14px 0 0;"><div style="font-size:12px;letter-spacing:.12em;text-transform:uppercase;opacity:.8;">Ringkasan eksekutif bulanan</div>' +
    '<div style="font-size:22px;font-weight:800;margin-top:4px;">Pendampingan Atlet</div><div style="font-size:14px;opacity:.9;margin-top:2px;">' + esc_(periode) + '</div></div>' +
    '<div style="border:1px solid #dde7f1;border-top:0;border-radius:0 0 14px 14px;padding:22px 24px;">' +
    '<p style="margin:0 0 14px;">Halo ' + esc_(nama) + ',</p><p style="margin:0 0 16px;line-height:1.6;">' + ringkas + '</p>';
  if (S.length) {
    h += '<table role="presentation" style="width:100%;border-spacing:8px 0;margin:0 -8px 18px;"><tr>' + kotak(S.length, 'atlet') + kotak(fx_(rataPatuh) + '%', 'kepatuhan') +
      kotak(fx_(rata_(S.map(function (s) { return s.skor; }).filter(function (x) { return x != null; }))), 'rata-rata skor') + kotak(totalMerah, 'hari merah') + '</tr></table>';
    h += '<table style="width:100%;border-collapse:collapse;margin-bottom:18px;"><tr><th style="' + th + '">Atlet</th><th style="' + th + 'text-align:right;">Isi</th><th style="' + th + '">Hijau / Kuning / Merah</th><th style="' + th + 'text-align:right;">Skor</th><th style="' + th + 'text-align:right;">Beban/mgg</th></tr>' +
      S.map(function (s) {
        return '<tr><td style="' + td + '"><b>' + esc_(s.nama) + '</b>' + (s.cabor ? '<br><span style="color:#6a7f96;">' + esc_(s.cabor) + '</span>' : '') + '</td><td style="' + td + 'text-align:right;">' + s.kepatuhan + '%</td>' +
          '<td style="' + td + '"><span style="color:' + warna.G + ';font-weight:700;">' + s.G + '</span> / <span style="color:' + warna.Y + ';font-weight:700;">' + s.Y + '</span> / <span style="color:' + warna.R + ';font-weight:700;">' + s.R + '</span></td>' +
          '<td style="' + td + 'text-align:right;">' + fx_(s.skor) + '</td><td style="' + td + 'text-align:right;">' + fx_(s.bebanMinggu) + ' AU</td></tr>';
      }).join('') + '</table>';
    h += S.map(function (s) {
      return '<div style="border:1px solid #dde7f1;border-radius:12px;padding:14px 16px;margin-bottom:12px;"><div style="font-weight:800;color:#003a63;">' + esc_(s.nama) + '</div>' +
        '<div style="font-size:12px;color:#6a7f96;margin:2px 0 8px;">Nadi istirahat rata-rata ' + fx_(s.nadi) + ' · tidur ' + fx_(s.tidur, 1) + ' jam · ' + s.sesi + ' sesi latihan' + (s.bbAkhir != null ? ' · BB terakhir ' + fx_(s.bbAkhir, 1) + ' kg' : '') + '</div>' +
        '<ul style="margin:0;padding-left:18px;font-size:13px;line-height:1.55;">' + poinAtlet_(s).map(function (p) { return '<li>' + esc_(p) + '</li>'; }).join('') + '</ul></div>';
    }).join('');
  }
  h += '<p style="margin:18px 0 6px;"><a href="' + DAMPING.HALAMAN + '" style="display:inline-block;background:#f05828;color:#fff;text-decoration:none;font-weight:700;padding:11px 20px;border-radius:999px;font-size:14px;">Buka dasbor Pendampingan Atlet</a></p>' +
    '<p style="font-size:12px;color:#6a7f96;line-height:1.5;margin-top:16px;">Ringkasan ini dibuat otomatis dari cek kesiapan harian. Skor bukan diagnosis; keputusan medis tetap oleh dokter tim. Butuh telaah mendalam? Ajukan <i>Executive summary &amp; rekomendasi</i> oleh Dr. Mury di halaman Pengukuran Lengkap.</p>' +
    '<p style="font-size:13px;margin-top:12px;">Salam,<br>Assoc. Prof. Dr. Mury Kuswari</p></div></div>';
  const o = { to: uji ? KONS.EMAIL_PEMILIK : email, replyTo: KONS.EMAIL_PEMILIK, name: 'Pendampingan Atlet murykuswari.com', subject: (uji ? '[UJI] ' : '') + 'Ringkasan eksekutif Pendampingan Atlet: ' + periode, htmlBody: h };
  if (!uji && DAMPING.SALINAN_PEMILIK) o.bcc = KONS.EMAIL_PEMILIK;
  kirimEmail_(o);
}
