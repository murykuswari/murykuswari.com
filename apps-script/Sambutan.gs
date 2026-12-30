/**
 * Email selamat bergabung murykuswari.com. Dikirim otomatis, satu kali per alamat email, saat seseorang:
 *   - melengkapi profil akun baru di kalkulator atau /konsultasi/ (konsProfil_ di Konsultasi.gs),
 *   - melengkapi pendaftaran Siklus Juara pertama kali (sjProfil_ di SiklusJuara.gs),
 *   - mengirim formulir konsultasi atlet atau wellness dan belum punya akun (konsDaftar_ di Pendaftaran.gs).
 *
 * Catatan pengiriman ada di tab "Email Sambutan". Yang gagal atau tertahan kuota berstatus "Menunggu"
 * dan dicoba lagi oleh pemicu harian (pendampinganHarian di Pendampingan.gs).
 * Naskahnya ada di SAMBUTAN.NASKAH. Setelah mengubahnya, jalankan ujiSambutan() dari editor: ketiga versi dikirim ke email pemilik.
 */
const TAB_SAMBUT = 'Email Sambutan';
const KOLOM_SAMBUT = ['Email', 'Nama', 'Versi', 'Terdaftar', 'Status', 'Dikirim'];
const SAMBUTAN = {
  AKTIF: true,       // false = berhenti mengirim email sambutan
  SISA_KUOTA: 40,    // email harian yang disisakan untuk kode masuk
  MAX_FORMULIR: 20,  // batas per hari untuk pendaftar formulir, karena emailnya belum diverifikasi dengan kode
  NASKAH: {
    atlet: {
      judul: 'Latihan dan gizi Anda, kini searah',
      buka: 'Senang Anda bergabung. Latihan yang sungguh-sungguh layak didukung rencana yang jelas dan makan yang cukup. Dasbor ini membantu Anda merancang keduanya di satu tempat, dari hari latihan biasa sampai hari lomba.',
      langkah: [
        ['Rancang program latihan', 'Isi cabang olahraga dan tanggal lomba. Rencananya tersusun otomatis, dan tetap bisa Anda ubah.'],
        ['Cukupi kebutuhan gizi', 'Lihat kebutuhan energi, karbohidrat, protein, dan lemak sesuai latihan Anda, lalu susun menunya.'],
        ['Catat, lalu lihat kemajuannya', 'Catatan singkat setelah latihan membantu Anda tahu kapan perlu menambah dan kapan perlu pulih.']
      ],
      tombol: [['Susun program latihan', 'siklus-juara.html#dasbor'], ['Hitung kebutuhan gizi', 'kalkulator.html']],
      ajak: ['Lebih semangat kalau bersama', 'Punya teman latihan, pelatih, atau keluarga yang juga sedang berproses? Ajak mereka mencoba dasbor ini.']
    },
    pelatih: {
      judul: 'Satu dasbor untuk latihan dan gizi atlet Anda',
      buka: 'Senang Anda bergabung. Di balik atlet yang berkembang, ada pendamping yang teliti. Dasbor ini membantu Anda merancang program latihan dan memenuhi kebutuhan gizi atlet di satu tempat, jadi Anda punya lebih banyak waktu untuk mendampingi mereka.',
      langkah: [
        ['Ajak atlet Anda bergabung', 'Buka menu Tim, tekan Undang atlet, lalu kirim tautannya.'],
        ['Rancang program latihan', 'Mulai dari tanggal lomba. Rencananya tersusun otomatis, dan Anda yang menentukan penyesuaiannya.'],
        ['Lengkapi dengan program gizi', 'Hitung kebutuhan energi dan zat gizi tiap atlet, supaya makannya mengikuti beban latihannya.']
      ],
      tombol: [['Buka dasbor tim', 'siklus-juara.html#dasbor'], ['Susun program gizi', 'konsultasi/']],
      ajak: ['Kenal pelatih lain yang perlu ini?', 'Ajak rekan pelatih, ahli gizi, atau pengurus klub Anda mencoba dasbor ini.']
    },
    korporat: {
      judul: 'Langkah kecil menuju hari kerja yang lebih bugar',
      buka: 'Senang Anda bergabung. Di sela rapat dan tenggat, tubuh juga perlu diberi perhatian. Dasbor ini membantu Anda merancang latihan dan pola makan yang sesuai dengan keseharian Anda, bukan sebaliknya.',
      langkah: [
        ['Kenali kebutuhan Anda', 'Hitung kebutuhan energi dan zat gizi sesuai tubuh dan aktivitas Anda.'],
        ['Susun menu yang realistis', 'Rancang menu 1 sampai 7 hari dengan bahan makanan sehari-hari.'],
        ['Bergerak sedikit lebih sering', 'Pilih latihan yang sanggup Anda ulang minggu depan, lalu tambah perlahan.']
      ],
      tombol: [['Hitung kebutuhan gizi', 'kalkulator.html'], ['Rancang menu saya', 'menu.html']],
      ajak: ['Lebih mudah kalau bersama', 'Ajak rekan kerja atau keluarga mencoba dasbor ini, lalu mulai kebiasaan baiknya bersama.']
    }
  }
};

/** Hanya kata pertama dan hanya huruf: isian nama tidak bisa dipakai untuk menyelipkan tautan atau pesan. */
function sapaan_(nama) {
  const k = String(nama || '').replace(/^'/, '').trim().split(/\s+/)[0].replace(/[^A-Za-zÀ-ÖØ-öø-ÿ'’-]/g, '');
  return /^[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ'’-]{1,19}$/.test(k) ? k : '';
}

/** Isi email: subjek, versi HTML, dan versi teks. */
function isiSambutan_(nama, versi) {
  const n = SAMBUTAN.NASKAH[versi] || SAMBUTAN.NASKAH.atlet, situs = 'https://murykuswari.com/', s = sapaan_(nama);
  const halo = 'Selamat bergabung' + (s ? ', ' + s : '') + '!';
  const gratis = gratis_() ? 'Selamat mencoba: layanan digital di dasbor ini gratis sampai ' + fmtTglPanjang_(gratisAkhir_()) + '. Konsultasi langsung dengan ahli tetap berbayar.' : '';
  const wa = 'https://wa.me/?text=' + encodeURIComponent('Halo! Saya baru bergabung di murykuswari.com. Dasbornya membantu menyusun program latihan dan menghitung kebutuhan gizi. Yuk, coba juga: ' + situs);
  const tanya = 'Setelah mencobanya, ceritakan pengalaman Anda, ya. Apa yang paling membantu? Apa yang masih membingungkan? Cukup balas email ini, satu kalimat pun berarti. Komentar Anda membantu kami membuat dasbor ini lebih baik.';
  const kaki = 'Email ini dikirim satu kali karena alamat ini didaftarkan di murykuswari.com. Kalau bukan Anda yang mendaftar, balas email ini agar kami periksa.';
  const p = function (t, g) { return '<p style="margin:0 0 16px;font-size:16px;line-height:1.6;' + (g || '') + '">' + t + '</p>'; };
  const h = function (t) { return '<h2 style="margin:0 0 8px;font-size:19px;line-height:1.3;color:#003a63">' + esc_(t) + '</h2>'; };
  const tb = function (u, t, w) { return '<a href="' + esc_(u) + '" style="display:inline-block;' + w + ';font-size:16px;font-weight:bold;text-decoration:none;border-radius:99px;padding:13px 24px;margin:0 8px 10px 0">' + esc_(t) + '</a>'; };
  const html = '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:0;background:#f2f6fa">' +
    '<div style="display:none;max-height:0;overflow:hidden">Rancang program latihan dan penuhi kebutuhan gizi Anda, mulai dari satu langkah kecil hari ini.</div>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2f6fa"><tr><td align="center" style="padding:24px 12px">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;background:#ffffff;border-radius:18px;font-family:Arial,Helvetica,sans-serif;color:#0b1e33;text-align:left">' +
    '<tr><td style="background:#003a63;border-radius:18px 18px 0 0;padding:26px 28px"><img src="' + situs + 'assets/img/logo-mk-email.png" width="48" height="48" alt="Mury Kuswari" style="display:block;margin:0 0 16px">' +
    '<h1 style="margin:0 0 6px;font-size:27px;line-height:1.2;color:#ffffff">' + esc_(halo) + '</h1><p style="margin:0;font-size:17px;line-height:1.45;color:#dcebf7">' + esc_(n.judul) + '</p></td></tr>' +
    '<tr><td style="padding:26px 28px 10px">' + p(esc_(n.buka)) + h('Mulai dari satu langkah') +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 14px">' + n.langkah.map(function (l, i) {
      return '<tr><td width="38" valign="top" style="padding:9px 0;font-size:20px;font-weight:bold;color:#c2410c">' + (i + 1) + '</td><td style="padding:9px 0;font-size:16px;line-height:1.5"><b>' + esc_(l[0]) + '</b><br>' + esc_(l[1]) + '</td></tr>';
    }).join('') + '</table><div style="margin:0 0 8px">' +
    tb(situs + n.tombol[0][1], n.tombol[0][0], 'background:#f05828;color:#2b0d00') + tb(situs + n.tombol[1][1], n.tombol[1][0], 'background:#0070b8;color:#ffffff') + '</div>' + (gratis ? p(esc_(gratis), 'font-size:14px;color:#4b6178') : '') + '</td></tr>' +
    '<tr><td style="padding:18px 28px 8px;border-top:1px solid #dde7f1">' + h(n.ajak[0]) + p(esc_(n.ajak[1]), 'margin-bottom:12px') + tb(wa, 'Ajak lewat WhatsApp', 'background:#e1eff9;color:#003a63') + '</td></tr>' +
    '<tr><td style="padding:18px 28px 6px;border-top:1px solid #dde7f1">' + h('Bagaimana pengalaman Anda?') + p(esc_(tanya)) + p('Salam sehat,<br><b>Mury Kuswari</b><br><span style="font-size:14px;color:#4b6178">Gizi Olahraga &amp; Kebugaran</span>') + '</td></tr>' +
    '<tr><td style="padding:14px 28px 24px;font-size:12px;line-height:1.5;color:#4b6178">' + esc_(kaki) + '<br><a href="' + situs + '" style="color:#0070b8">www.murykuswari.com</a></td></tr></table></td></tr></table></body></html>';
  const teks = [halo, n.judul, n.buka, 'Mulai dari satu langkah', n.langkah.map(function (l, i) { return (i + 1) + '. ' + l[0] + '. ' + l[1]; }).join('\n'),
    n.tombol.map(function (t) { return t[0] + ': ' + situs + t[1]; }).join('\n'), gratis, n.ajak[0] + '\n' + n.ajak[1] + '\n' + wa, 'Bagaimana pengalaman Anda?\n' + tanya, 'Salam sehat,\nMury Kuswari\nGizi Olahraga & Kebugaran', kaki].filter(String).join('\n\n');
  return { subject: 'Selamat bergabung' + (s ? ', ' + s : '') + '. ' + n.judul, htmlBody: html, body: teks };
}

function barisSambutan_(email) {
  const sh = tab_(TAB_SAMBUT, KOLOM_SAMBUT), n = sh.getLastRow(); if (n < 2) return 0;
  const i = sh.getRange(2, 1, n - 1, 1).getValues().findIndex(function (r) { return String(r[0]).replace(/^'/, '').toLowerCase() === email; });
  return i < 0 ? 0 : i + 2;
}
function kirimSambutan_(email, nama, versi) {
  if (MailApp.getRemainingDailyQuota() <= SAMBUTAN.SISA_KUOTA) return false;
  const x = isiSambutan_(nama, versi);
  kirimEmail_({ to: email, replyTo: KONS.EMAIL_PEMILIK, name: 'Mury Kuswari', subject: x.subject, htmlBody: x.htmlBody, body: x.body });
  const b = barisSambutan_(email); if (b) tab_(TAB_SAMBUT, KOLOM_SAMBUT).getRange(b, 5, 1, 2).setValues([['Terkirim', waktu_()]]);
  return true;
}

/** Panggil di luar kunci, setelah pendaftaran tersimpan. Tidak pernah menggagalkan pendaftaran. true bila email baru saja terkirim. */
function sambut_(email, nama, versi) {
  try {
    if (!SAMBUTAN.AKTIF || isDemo_(email) || isAdmin_(email)) return false;
    const lock = LockService.getScriptLock(); lock.waitLock(10000);
    try {
      if (barisSambutan_(email)) return false;
      tab_(TAB_SAMBUT, KOLOM_SAMBUT).appendRow([aman_(email), aman_(bersih_(nama, 80)), versi, waktu_(), 'Menunggu', '']);
      SpreadsheetApp.flush();
    } finally { lock.releaseLock(); }
    return kirimSambutan_(email, nama, versi);
  } catch (e) { console.error(e); return false; }
}

/** Formulir konsultasi: siapa pun bisa mengetik alamat orang lain, jadi jumlah emailnya dibatasi per hari. */
function sambutFormulir_(email, nama, versi) {
  try {
    if (cariKlien_(email)) return false;
    const c = CacheService.getScriptCache(), k = 'sambutform:' + fmtTgl_(new Date()), n = Number(c.get(k) || 0);
    if (n >= SAMBUTAN.MAX_FORMULIR) return false;
    c.put(k, String(n + 1), 21600);
    return sambut_(email, nama, versi);
  } catch (e) { console.error(e); return false; }
}

/** Dipanggil pemicu harian: kirim ulang yang masih "Menunggu", paling banyak 20 per hari. Yang ditolak lagi ditandai "Gagal" dan tidak dicoba terus. */
function sambutanSusulan_() {
  if (!SAMBUTAN.AKTIF) return 0;
  // Satu pengiriman pada satu waktu, supaya tidak ada yang menerima dua kali.
  const c = CacheService.getScriptCache(), lock = LockService.getScriptLock(); lock.waitLock(10000);
  try { if (c.get('sambutjalan')) return 0; c.put('sambutjalan', '1', 400); } finally { lock.releaseLock(); }
  try { return kirimAntreanSambutan_(); } finally { c.remove('sambutjalan'); }
}
/** Aksi kons-sambut-antre: menjalankan antrean sekarang. Tanpa masukan; penerimanya hanya baris "Menunggu" di Sheet. */
function sambutAntre_() { return { ok: true, terkirim: sambutanSusulan_() }; }
function kirimAntreanSambutan_() {
  let kirim = 0;
  const sh = tab_(TAB_SAMBUT, KOLOM_SAMBUT), n = sh.getLastRow(); if (n < 2) return 0;
  sh.getRange(2, 1, n - 1, KOLOM_SAMBUT.length).getValues().map(function (r, i) { return { r: r, baris: i + 2 }; }).filter(function (x) { return x.r[4] === 'Menunggu'; }).slice(0, 20).forEach(function (x) {
    try { if (kirimSambutan_(String(x.r[0]).replace(/^'/, '').toLowerCase(), x.r[1], x.r[2])) kirim++; } catch (e) { console.error(e); sh.getRange(x.baris, 5).setValue('Gagal'); }
  });
  return kirim;
}

/** Uji dari editor: ketiga versi dikirim ke email pemilik. */
function ujiSambutan() {
  ['atlet', 'pelatih', 'korporat'].forEach(function (v) {
    const x = isiSambutan_('Contoh', v);
    MailApp.sendEmail({ to: KONS.EMAIL_PEMILIK, name: 'Mury Kuswari', subject: '[Uji ' + v + '] ' + x.subject, htmlBody: x.htmlBody, body: x.body });
  });
}
