/*
 * Dashboard pengelola: "Perlu tindakan hari ini", satu daftar kerja dari ketiga tampilan.
 * Datanya tidak diambil sendiri. dashboard.js (sumber "program"), dashboard-jenis.js ("pendaftar"),
 * dan dashboard-siklus.js ("siklus") menyerahkan daftarnya setiap kali datanya berubah:
 *   MKTindak.siap("program", [{ jenis, macam, nama, ket, waktu, buka }])   atau   MKTindak.gagal("program")
 * Muat berkas ini sebelum ketiga berkas tersebut.
 */
window.MKTindak = (() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => window.MK.esc(String(s == null ? "" : s));
  const AWAL = 6; // baris yang tampil sebelum "Tampilkan semua"
  const SUMBER = { program: "permintaan dan pembayaran", pendaftar: "pendaftar", siklus: "Siklus Juara", profesi: "profil pelatih dan ahli gizi" };
  const JENIS = { atlet: "Konsultasi Atlet", korporat: "Wellness Korporat", siklus: "Siklus Juara", profesi: "Profil pelatih dan ahli gizi" };
  // Urutan = prioritas: [kunci, tombol di baris, sebutan di ringkasan, kelas warna]
  const MACAM = [
    ["bayar", "Cek pembayaran", "pembayaran perlu dicek", "dj-cek"],
    ["manual", "Cek manual", "pendaftar perlu cek manual", "dj-cek"],
    ["tinjau", "Tinjau jawaban", "draf jawaban siap ditinjau", "ds-tunda"],
    ["jawab", "Tulis jawaban", "jawaban belum dikirim", "ds-tunda"],
    ["putus", "Beri keputusan", "permintaan perlu keputusan", "ds-tunda"],
    ["baru", "Balas pendaftar", "pendaftar baru", "dj-s-lanjut"],
    ["berkas", "Periksa dokumen", "dokumen perlu diperiksa", "ds-tunda"],
    ["sah", "Periksa anggota", "anggota perlu disahkan", "dj-s-lanjut"]
  ];
  const urutan = (m) => MACAM.findIndex((x) => x[0] === m);
  const data = {}, status = { program: "muat", pendaftar: "muat", siklus: "muat", profesi: "muat" };
  let semua = false, tampil = [];

  const wib = (ms) => new Date(ms + 7 * 36e5).toISOString().slice(0, 10);
  function umur(waktu) {
    const n = Math.round((Date.parse(wib(Date.now())) - Date.parse(String(waktu || "").slice(0, 10))) / 864e5);
    return isNaN(n) ? "" : n <= 0 ? "Hari ini" : n === 1 ? "Kemarin" : n + " hari lalu";
  }

  function render() {
    const kotak = $("td-isi"); if (!kotak) return;
    const L = Object.values(data).flat().sort((a, b) => urutan(a.macam) - urutan(b.macam) || String(a.waktu).localeCompare(String(b.waktu)));
    const memuat = Object.values(status).includes("muat"), gagal = Object.keys(status).filter((k) => status[k] === "gagal");
    tampil = semua ? L : L.slice(0, AWAL);
    $("td-jumlah").textContent = L.length || "";
    $("td-ringkas").textContent = MACAM.map(([k, , teks]) => [L.filter((x) => x.macam === k).length, teks]).filter((x) => x[0]).map((x) => x.join(" ")).join(" · ");
    kotak.innerHTML = tampil.map((x, i) => {
      const m = MACAM[urutan(x.macam)];
      return `<button type="button" class="td-row" data-td="${i}">
        <span class="td-nm"><strong>${esc(x.nama)}</strong><small>${esc([JENIS[x.jenis], x.ket].filter(Boolean).join(" · "))}</small></span>
        <span class="td-umur">${esc(umur(x.waktu))}</span>
        <span class="dj-tag ${m[3]}">${m[1]}</span>
      </button>`;
    }).join("")
      + (L.length > AWAL ? `<button type="button" class="btn btn-ghost pg-sm" id="td-semua" aria-expanded="${semua}">${semua ? "Tampilkan lebih sedikit" : `Tampilkan semua (${L.length})`}</button>` : "")
      + (gagal.length ? `<p class="td-gagal">Data ${esc(gagal.map((k) => SUMBER[k]).join(", ").replace(/, ([^,]*)$/, " dan $1"))} belum bisa dimuat, jadi daftar ini belum lengkap. Tekan Muat ulang.</p>` : "")
      + (memuat ? '<p class="note">Memuat data…</p>' : !L.length && !gagal.length ? '<p class="note">Tidak ada yang perlu ditindaklanjuti. Permintaan, pembayaran, dan pendaftar baru akan muncul di sini.</p>' : "");
  }

  document.addEventListener("click", (e) => {
    if (e.target.closest("#td-semua")) { semua = !semua; render(); $("td-semua").focus(); return; }
    const b = e.target.closest("[data-td]");
    if (b) tampil[+b.dataset.td].buka(b);
  });

  return {
    siap(sumber, daftar) { data[sumber] = daftar; status[sumber] = "siap"; render(); },
    gagal(sumber) { status[sumber] = "gagal"; render(); },
    /* Pindah ke tampilan lalu sorot satu bagian di dalamnya. */
    sorot(jenis, el) {
      const tab = document.querySelector(`.dj-tab[data-jenis="${jenis}"]`);
      if (tab && tab.getAttribute("aria-selected") !== "true") tab.click();
      if (!el) return;
      const diam = matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.tabIndex = -1; el.focus({ preventScroll: true });
      el.scrollIntoView({ behavior: diam ? "auto" : "smooth", block: "start" });
      el.classList.add("td-sorot"); setTimeout(() => el.classList.remove("td-sorot"), 2600);
    }
  };
})();
