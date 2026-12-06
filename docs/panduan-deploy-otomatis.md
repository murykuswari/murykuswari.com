# Deploy Apps Script otomatis (GitHub Actions)

Workflow `.github/workflows/apps-script.yml` menjalankan `clasp push` dan `clasp deploy -i <ID>` setiap ada perubahan di `apps-script/` yang masuk ke `main`. URL web app (`programEndpoint` di `config.js`) tetap sama.

## Pemasangan sekali
1. Di komputer yang sudah `clasp login`, buka berkas `~/.clasprc.json` (Windows: `C:\Users\<nama>\.clasprc.json`) dan salin seluruh isinya.
2. GitHub › repo murykuswari.com › Settings › Secrets and variables › Actions › **New repository secret**. Name: `CLASPRC_JSON`, Secret: tempel isi berkas tadi.
3. Tab Actions › **Deploy Apps Script (clasp)** › Run workflow, untuk deploy pertama.

Jika `clasp logout` dijalankan di komputer itu, token lama tidak berlaku: ulangi langkah 1–2.

## Yang tetap manual
Fungsi yang meminta izin baru (mis. `siapkanPendampingan()` untuk pemicu harian) harus dijalankan sekali dari editor Apps Script agar Google menampilkan layar persetujuan. Jalankan segera setelah deploy pertama yang memuat Pendampingan.gs.
