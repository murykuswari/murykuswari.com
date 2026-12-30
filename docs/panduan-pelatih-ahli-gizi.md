# Panduan: pelatih dan dietisien / ahli gizi (`klien.html`)

1. **Memilih peran.** Pengunjung baru memilih Pelatih atau Dietisien / ahli gizi, lalu masuk dengan email dan mengisi profil (`konsultasi/?peran=pelatih|ahligizi&kembali=klien.html`). Akun atlet yang sudah ada bisa berganti peran langsung di `klien.html`.
2. **Menambah atlet atau klien.** Nama, tanggal lahir, cabang olahraga, dan persetujuan wajib. Bila di bawah 18 tahun, orang tua atau wali juga harus setuju.
3. **Menyusun program.** Setiap klien punya tautan ke Ukur, Program gizi, Menu, dan Pantau harian. Hasilnya tersimpan untuk klien itu (`?klien=ID`). Menu tidak ditawarkan untuk klien di bawah 18 tahun.
4. **Mendampingi.** Buat tautan isian harian, lalu kirim lewat WhatsApp. Klien mengisi tanpa akun. Klien berstatus merah dan kuning tampil paling atas.

Halaman ini memakai aksi server yang sudah ada (`kons-profil`, `kons-klien`, `kons-damping`, `kons-damping-tautan`), jadi Apps Script tidak perlu dipasang ulang. Setelah masa gratis, pemantauan harian mengikuti langganan Pendampingan Atlet.

## Profil profesional

- Penyunting: `profil-profesional.html` (tautan dari `klien.html` dan `akun.html`). Halaman publik: `ahli.html?p=nama`.
- Isi: identitas, foto, tentang, keahlian, layanan, pengalaman, pendidikan, lisensi, sertifikasi, prestasi, dan kontak. Setiap riwayat bisa disertai satu dokumen PDF atau foto, maksimal 5 MB.
- Profil baru tampil setelah pemilik mengaktifkan "Tampilkan profil ke publik". Email dan tanggal lahir tidak pernah ditampilkan. WhatsApp hanya bila diizinkan.
- Dokumen tersimpan pribadi di folder Drive pemilik. Pengunjung baru bisa membukanya bila pemilik mengizinkan **dan** pengelola sudah memeriksanya.
- Pemeriksaan: dokumen baru masuk ke "Perlu tindakan hari ini" di dasbor pengelola. Pilih **Tandai terverifikasi** atau **Minta perbaikan** dengan alasan. Alasannya otomatis dikirim ke email pemilik, dengan tombol yang membuka dokumen itu; dasbor memberi tahu bila emailnya gagal terkirim. Mengubah judul, lembaga, tahun, nomor, atau dokumen membatalkan tanda terverifikasi.
- **Tahan profil** menyembunyikan profil dari publik; pemilik tidak bisa membatalkannya.
- Server: `apps-script/Profesi.gs`, tab `Profil Profesi` dan `Berkas Profesi`.
