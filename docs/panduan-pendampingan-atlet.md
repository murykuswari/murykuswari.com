# Panduan Pendampingan Atlet (pendampingan.html)

Langganan bulanan **Rp75.000 / 30 hari** untuk memantau kesiapan harian atlet (adaptasi "Cek Kesiapan Harian").

## Pemasangan (sekali)
1. Deploy otomatis lewat GitHub Actions (lihat `docs/panduan-deploy-otomatis.md`), atau manual: `clasp push` lalu `clasp deploy -i <ID deployment programEndpoint>`.
2. Di editor Apps Script, jalankan **`siapkanPendampingan()`** sekali. Ini membuat tab Sheet `Langganan` dan `Pendampingan`, serta pemicu harian 06.00 WIB (`pendampinganHarian`) yang mengirim pengingat perpanjangan dan ringkasan eksekutif. Setujui izin yang diminta (pemicu/ScriptApp).
3. Opsional: jalankan `ujiRingkasanPendampingan()` untuk menerima contoh email ringkasan di email pemilik (perlu ada data atlet).

## Alur
- Klien masuk, klik **Ajukan langganan** → permintaan bertopik *Langganan pendampingan atlet* muncul di dashboard.html.
- Admin memilih **Berbayar** paket *Pendampingan atlet bulanan* (Rp75.000) atau **Gratis**. Periode 30 hari dimulai saat disetujui gratis atau saat pembayaran dikonfirmasi.
- Perpanjangan dapat diajukan 7 hari sebelum berakhir; periode baru menyambung dari tanggal berakhir.
- Pelanggan memantau dirinya sendiri dan klien praktisinya (menu *Klien saya* di /konsultasi/). Tiap atlet bisa diberi tautan isian pribadi (`pendampingan.html?t=…`) untuk mengisi sendiri tanpa akun, berlaku selama langganan aktif.
- Ringkasan eksekutif dikirim ke email pelanggan di akhir setiap periode 30 hari. Atur `DAMPING.SALINAN_PEMILIK = true` di `Pendampingan.gs` bila pemilik ingin menerima salinan (BCC).
