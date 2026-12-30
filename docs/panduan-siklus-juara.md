# Siklus Juara

Halaman: `siklus-juara.html` (alias `/siklusjuara/`). Tampilan dan logika ada di `assets/siklusjuara/`, server di `apps-script/SiklusJuara.gs`.

## Memasang server
1. Buka proyek Apps Script murykuswari.com, buat berkas skrip baru `SiklusJuara`, tempel isi `apps-script/SiklusJuara.gs`.
2. Di `Konsultasi.gs`, fungsi `konsultasi_(d)`, tambahkan baris `case 'kons-sj-…'` (lihat berkas di repo).
3. Opsional: jalankan `siapkanSiklusJuara` sekali untuk membuat tab dan folder. Tanpa itu, keduanya dibuat saat pendaftaran pertama.
4. **Deploy › Manage deployments › Edit › New version › Deploy.** URL tidak berubah.

Server sudah dipasang pada 22 Desember 2026 (versi 11). Selama server belum dipasang, halaman tetap terbuka dengan data contoh dan tulisan "Pendaftaran belum dibuka".

> Proyek Apps Script yang aktif memuat `Academy.gs` dan `BukuPremium.gs` yang tidak ada di repo. `clasp push` menghapus berkas yang tidak ada di repo, jadi workflow `apps-script.yml` berhenti bila menemukan selisih. Salin dulu berkas itu ke repo sebelum mengaktifkan deploy otomatis.

## Tempat data
- Sheet *Database Konsultasi Gizi Olahraga*: tab **Siklus Juara Anggota**, **Siklus Juara Tim**, **Siklus Juara Berkas**.
- Drive: `Siklus Juara / <Peran> / <Nama> – <email> /` berisi `Foto`, `Sertifikat`, `Dokumentasi latihan`, dan `data-program (jangan diubah).json`.

## Hak akses (diperiksa di server)
| Peran | Data atlet |
|---|---|
| Atlet | Miliknya sendiri |
| Pelatih | Atlet yang memilihnya |
| Asisten | Atlet pelatihnya, setelah disetujui pelatih itu |
| Pengurus | Lihat saja, atlet dengan nama klub yang sama, setelah disetujui pengelola |
| Pengelola (`KONS.ADMIN`) | Lihat semua, menyetujui pengurus, memverifikasi pelatih, membuka sertifikat |

Ganti peran, pelatih, atau klub membuat persetujuan diulang. Pengelola menyetujui lewat menu **Tim** di Siklus Juara.

## Isian cepat, target, dan kartu
- `mudah.js`: catat cepat, ringkasan eksekutif, target, analisis, beranda per peran, program baru 4 langkah.
- `bagikan.js`: kartu latihan, rekap minggu, profil, dan rekap tim (PNG, digambar di perangkat).
- Target tersimpan di `plans/<id>/tg`. Status: `usul`, `sah`, `revisi`, `mandiri`. `sjJagaTarget_` di `SiklusJuara.gs` mencegah atlet yang punya pelatih mengesahkan targetnya sendiri (server versi 12).
- Ringkasan eksekutif baru menilai setelah minimal 3 hari latihan tercatat dan separuh jadwal terisi.

## Pemantauan pengelola
- `dashboard.html#siklus` (`assets/js/dashboard-siklus.js`): jumlah anggota per peran, pemakaian 7 hari, tahap atlet, pelatih dan atletnya, CSV, verifikasi. Contoh: `dashboard.html?demo#siklus`.
- Server: aksi `kons-sj-muat` dengan `pantau: true` (`sjPantau_`), hanya untuk `KONS.ADMIN`. Angkanya dari tab **Siklus Juara Aktivitas**, yang diisi saat anggota membuka dasbor atau menyimpan program dan catatan (server versi 13).

## Jadwal, notifikasi, dan kerja pelatih (server versi 14)
- `latih.js`: notifikasi, jadwal, rencana tahunan, periodisasi acuan, rangkuman, undangan (WhatsApp, tautan, barcode), serta langkah Target di program baru. `qrcode.js` adalah pustaka MIT dari Kazuhiko Arase.
- `bagan.js`: bagan periodisasi lengkap di grafik utama (Beranda atlet dan Rencana tahunan). Hanya muncul bila level program Pro; Pemula dan Intermediet memakai grafik ringkas.
- Tab Sheet baru: **Siklus Juara Jadwal** dan **Siklus Juara Notifikasi**. Aksi server memakai `kons-sj-tim` dengan `sub`: `jadwal`, `baca`, `surel`, jadi `Konsultasi.gs` tidak berubah.
- Email kabar: laporan, tes, evaluasi, target, dan perubahan program paling banyak satu per jenis per penerima tiap 6 jam. Berhenti bila sisa kuota harian di bawah 40, supaya kode login tetap terkirim.
- Rangkuman atlet tersimpan di `evals` dengan kunci `r:tanggal`; rangkuman tim di `space/<pelatih>/evals/tim`.
- Jam dibaca dengan zona waktu berkas Sheet (`sjZona_`). Sebelumnya jam tampil maju 15 jam karena berkas memakai zona Pasifik.

## Konfirmasi akses

- Email dan notifikasi "Akses dasbor Anda sudah aktif" dikirim sekali per anggota per peran. Atlet: saat pendaftaran selesai. Pelatih: saat pengelola memverifikasi. Asisten: saat pelatih menyetujui. Pengurus: saat pengelola menyetujui.
- Isinya memuat tombol undangan sesuai peran. Tandanya disimpan sebagai `akses` di kolom Profil (JSON).
- Anggota yang sah sebelum fitur ini ada: tekan **Kirim konfirmasi akses** di Dashboard Pengelola, tab Siklus Juara.

## Grup, pesan, telusur, dan asisten pelatih

- **Grup** = pelatih, asisten, dan semua atlet yang memilih pelatih itu. Nama disimpan di tab Siklus Juara Tim (`nama`, usulan atlet di `usul`). Pelatih menamai langsung; usulan atlet berlaku setelah divalidasi (`kons-sj-tim`, `sub: 'grup'`).
- **Pesan** (`sub: 'pesan'`): pengelola dengan `semua: true` ke semua anggota atau `ids`, paling banyak 10 kali per hari; pelatih dan asisten hanya ke atletnya, 20 kali per hari. Masuk ke notifikasi dan email.
- **Penyusun program** disimpan di berkas data sebagai `jejak` (`o` penyusun, `a` pengubah terakhir).
- **Mode pantau**: `siklus-juara.html?pantau=ID#dasbor` atau `?pantau=semua`, hanya untuk email di `KONS.ADMIN`, dan hanya baca. Server tetap menolak penulisan.
- `telusur.js`: makro, meso, mikro, hari, sampai item. `saran.js`: tujuan, pemanasan, latihan utama, penutup, dan pilihan pengganti. Jam mulai: `t` di sesi, catatan harian, atau jadwal.
- **Validasi pelatih atas atlet**: atlet yang memilih pelatih sendiri disimpan sebagai `minta` di Profil (JSON); `ID pelatih` baru terisi setelah pelatih menerima (`kons-sj-setujui`). Tautan undangan pelatih membawa `kode` (hash bergaram per pelatih), sehingga langsung terhubung. Tautan dari sesama atlet tidak membawa kode.

## Email ajakan

- Dashboard Pengelola, tombol **Kirim email ajakan ke semua** di Peserta Program Gizi dan di Semua anggota Siklus Juara (`assets/js/dashboard-ajak.js`). Server: `kons-sj-tim`, `sub: 'ajak'`, khusus pengelola; `lihat` = daftar penerima, `coba` = contoh ke pengelola.
- Satu email per orang. Akun pengelola, akun demo, pengurus, anggota yang ditolak atau mematikan email tidak ikut. Email yang sama tidak dikirimi lagi dalam 12 jam.
- Riwayat di tab **Ajakan Email**. Kalau seseorang membalas minta berhenti, isi `Ya` di kolom Berhenti.
- Paling banyak 50 email per kirim dan selalu menyisakan 40 kuota harian untuk kode masuk.

## Masa gratis layanan digital

- Tanggalnya ada di dua tempat dan harus sama: `gratis` di `config.js` (tulisan di situs) dan `GRATIS` di `apps-script/SiklusJuara.gs` (akses). Setelah hari terakhir, harga dan kunci akses kembali otomatis.
- Terbuka gratis: Pengukuran Lengkap (`aksesUkur_`), Pendampingan Atlet (`langgananDamping_`, tercatat sebagai `GRATIS-…` di tab Langganan), Academy Premium (`mk8-join` di Academy.gs, hanya ada di server; jalur `Gratis`, IDR 0).
- Tetap berbayar: telaah tertulis, konsultasi chat/telepon, dan paket pendampingan 4/12 minggu.
- Tulisan harga di halaman memakai atribut `data-gratis`; `{s}` diganti tanggal akhir.

## Panduan latihan dan gizi

- Menu **Latihan › Panduan** (`assets/siklusjuara/panduan.js`): Hari ini, Minggu, Blok, Musim. Atlet melihat urutan harinya; pelatih melihat semua atlet sekaligus.
- Tingkat hari (istirahat, ringan, sedang, berat, isi tenaga, lomba) dan karbohidrat dihitung di `gz()` dari menit, RPE, dan jenis sesi. Kalau pelatih mengubah sesi, gizinya ikut berubah.
- Protein 1,7–2,0 g/kg dan lemak 0,8–1,0 g/kg mengikuti ketentuan Dr. Mury Kuswari. Rentang karbohidrat dari ACSM, AND, DC 2016.
- Data di `plans/<id>/gz`: `bb` berat badan (kg), `dw` dewasa (1/0), `c` centang per tanggal. Server tidak berubah dan centang atlet tidak mengirim email.
- Di bawah 18 tahun, gram dan kkal tidak ditampilkan; hanya isi piring dan jam makan.
