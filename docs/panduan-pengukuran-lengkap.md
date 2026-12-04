# Panduan Pengukuran Lengkap (`pengukuran.html`)

## Pembagian layanan

| Tingkat | Biaya | Isi |
|---|---|---|
| Pengukuran dasar | Gratis, tanpa akun | Kalkulator di `gizi.html`: IMT, % lemak, BB ideal, energi & makro, makan sekitar latihan, laju keringat, VO2max |
| Cek profil & pengukuran lengkap | Rp50.000 atau gratis (keputusan admin) | 7 pengukuran di `pengukuran.html`, Kualitas Diet Atlet (`adi.html`), Program Gizi Personal (`/konsultasi/`, langkah asesmen), dan Wellness Korporat (`wellness.html`), hasil tersimpan di profil klien. Tanpa konsultasi |
| Executive summary & rekomendasi | Rp250.000 | Telaah hasil oleh Dr. Mury, ringkasan eksekutif + rekomendasi tertulis |
| Konsultasi detail chat/telepon | Rp999.000 | Konsultasi langsung melalui chat atau telepon |

Harga diatur di `PAKET` pada `apps-script/Konsultasi.gs` (id `cek-profil`, `ringkasan`, `konsul-telp`) dan muncul sebagai pilihan cepat di dashboard.

## Halaman yang dikunci

`assets/js/kunci.js` menyembunyikan elemen ber-atribut `data-kunci` di `adi.html` dan `wellness.html` sampai akun yang masuk punya akses aktif. Di `/konsultasi/`, masuk, profil, dan bagian *Konsultasi lanjutan* (pembayaran) tetap terbuka, tetapi langkah klien praktisi, asesmen, dan program terkunci (`program.js`). Pengelola selalu punya akses.

## Alur klien

1. Buka **Pengukuran Lengkap** (menu Masuk, footer, atau tab di `gizi.html`).
2. **Masuk / daftar klien** di `/konsultasi/` (email + kode 6 digit), lengkapi profil. Halaman otomatis kembali ke Pengukuran Lengkap.
3. Klik **Ajukan akses**. Permintaan bertopik *Akses pengukuran lengkap* masuk ke dashboard admin dan email pemilik.
4. Admin memutuskan:
   - **Gratis** → akses langsung aktif.
   - **Berbayar** (paket *Cek profil & pengukuran lengkap*, Rp50.000 sudah terpilih otomatis) → klien menerima email instruksi bayar, membayar di `/konsultasi/` (tombol *Bayar & kirim bukti*), admin menekan **Konfirmasi lunas** → akses aktif.
   - **Tolak** → klien melihat catatan admin dan dapat mengajukan ulang.
5. Klien mengisi pengukuran, membuka **Ringkasan & simpan**, lalu **Simpan ke profil** (atau cetak/PDF).
6. Bila ingin ditelaah, klien klik **Ajukan** pada *Executive summary* (Rp250.000) atau *Konsultasi chat/telepon* (Rp999.000). Permintaan berisi ringkasan hasil, admin memilih paket yang sudah terisi otomatis, lalu alur bayar dan jawab sama seperti konsultasi lanjutan.

Pelatih, dietisien, dan nutrisionis (peran praktisi) memilih **Diukur untuk** salah satu klien mereka; riwayat dipisah per klien.

## Alur admin (`dashboard.html`)

- **Permintaan konsultasi**: permintaan akses diberi petunjuk paket Rp50.000. Setelah gratis/lunas, permintaan akses tidak perlu dijawab dan tidak muncul lagi di filter *Perlu tindakan*.
- **Pengukuran Lengkap klien**: daftar semua hasil yang disimpan (nama, praktisi, jenis pengukuran, ringkasan) dengan pencarian.
- **Pembayaran**: sama seperti sebelumnya.

## Data

Tab baru **Pengukuran** di spreadsheet Database Konsultasi: ID, Waktu, Email, Nama, ID klien praktisi, Nama klien praktisi, Modul, Ringkasan, Data (JSON). Batas 30 simpan per akun per hari (`MAX_UKUR_HARI`).

## Mengaktifkan (wajib sekali setelah PR digabung)

Halaman web langsung terbit lewat GitHub Pages, tetapi layanan Apps Script harus diperbarui:

```
cd apps-script
clasp push
clasp deploy -i AKfycbyKDG8NtTPbpKb9R6t_wguvMCmbUcwVEnJKpO_q2a-N7qgOQ39iMKisPWeNrCHglXRw -d "pengukuran lengkap"
```

Sebelum langkah ini: klien tetap bisa mengajukan akses (dikenali dari awalan teks) dan admin tetap bisa menyetujui, tetapi tombol *Simpan ke profil* hanya menyimpan di perangkat klien, dan paket di dashboard masih paket lama.

## Catatan keamanan

Rumus dihitung di peramban. Kunci akses mencegah penggunaan normal dan penyimpanan tanpa persetujuan (server memeriksa akses sebelum menyimpan), tetapi orang yang membaca kode sumber tetap bisa melihat rumusnya. Nilai yang dijual adalah penyimpanan profil, riwayat, dan telaah ahli.

## Akun gratis, Dashboard saya & kartu profil

- Kalkulator dasar (gizi.html) kini memerlukan akun gratis (email + profil singkat, tanpa kata sandi). Setelah masuk, bilah bawah "Simpan hasil ke akun" menyimpan hasil yang diisi (IMT, lemak, BBI, energi, laju keringat, VO2max) sebagai pengukuran jenis `dasar`, tanpa perlu akses berbayar.
- **Dashboard saya** (`akun.html`, juga di menu akun) menggabungkan pengukuran dasar, Pengukuran Lengkap, dan Program Gizi Personal menjadi grafik perubahan: berat badan & IMT, komposisi tubuh, kapasitas aerobik, kekuatan & daya, energi & beban latihan, plus ringkasan perubahan sejak pengukuran pertama dan riwayat.
- Admin melihat grafik yang sama di jendela detail klien pada dashboard admin.
- **Kartu profil untuk posting**: tombol di Dashboard saya membuat gambar dalam 4 format (Story 1080×1920, Feed 1080×1350, Persegi 1080×1080, Landscape 1920×1080) dengan footer murykuswari.com, siap diunduh atau dibagikan.
- Penyimpanan online jenis `dasar` membutuhkan backend Apps Script terbaru (`clasp push` lalu `clasp deploy`). Sebelum itu, hasil tersimpan di perangkat klien dan tetap tampil di dashboard.
