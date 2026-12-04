/*
 * Kunci paket Pengukuran Lengkap untuk halaman lain (adi.html, wellness.html).
 * Elemen dengan atribut data-kunci disembunyikan sampai akun yang masuk punya akses aktif
 * (permintaan "Akses pengukuran lengkap" disetujui gratis atau lunas). Sesi sama dengan /konsultasi/.
 * Dipakai juga oleh program.js lewat window.MKKunci.status().
 */
(function () {
  const S = window.SITE || {};
  const ENDPOINT = S.programEndpoint || S.otpEndpoint || "";
  const SESI_KEY = "mk-program-sesi", INGAT_KEY = "mk-ingat";
  const TOPIK = "Akses pengukuran lengkap";
  const baca = (st, k) => { try { return JSON.parse(st.getItem(k) || "null"); } catch (e) { return null; } };

  // Status akses: dari server (j.akses) atau, untuk layanan lama, dari daftar permintaan.
  function status(j) {
    if (!j) return "masuk";
    if (j.akses) return j.akses;
    if (j.admin || j.demo) return "aktif";
    const q = (j.permintaan || []).filter((t) => t.topik === TOPIK || String(t.pertanyaan || "").indexOf("[" + TOPIK + "]") === 0);
    const ada = (a) => q.some((t) => a.indexOf(t.status) >= 0);
    return ada(["gratis", "lunas", "dijawab"]) ? "aktif" : ada(["menunggu-bayar"]) ? "menunggu-bayar" : ada(["menunggu-keputusan"]) ? "menunggu" : ada(["ditolak"]) ? "ditolak" : "belum";
  }
  async function api(p) {
    const r = await fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(p), redirect: "follow" });
    return r.json();
  }
  // Mengambil data akun dari sesi yang masih berlaku; null bila belum masuk.
  async function akun() {
    if (!ENDPOINT) return null;
    const s = baca(sessionStorage, SESI_KEY);
    if (s && s.sampai > Date.now()) {
      const j = await api({ aksi: "kons-riwayat", token: s.token });
      if (j.ok) return j;
    }
    const t = baca(localStorage, INGAT_KEY);
    if (t && t.sampai > Date.now()) {
      const j = await api({ aksi: "kons-lanjut", ingat: t.token });
      if (j.ok) {
        try { sessionStorage.setItem(SESI_KEY, JSON.stringify({ token: j.token, email: j.email, sampai: Date.now() + (j.jam || 6) * 3600e3 })); } catch (e) { /* abaikan */ }
        return j;
      }
    }
    return null;
  }

  const PESAN = {
    masuk: ["Masuk atau daftar sebagai klien", "Bagian ini termasuk paket <b>Pengukuran Lengkap</b> (Rp50.000, atau gratis atas persetujuan admin). Daftar sebagai klien, ajukan akses, lalu buka kembali halaman ini.", "Daftar / masuk"],
    profil: ["Lengkapi profil klien", "Lengkapi profil Anda, lalu ajukan akses Pengukuran Lengkap.", "Lengkapi profil"],
    belum: ["Ajukan akses Pengukuran Lengkap", "Bagian ini termasuk paket <b>Pengukuran Lengkap</b>. Ajukan akses; admin memutuskan gratis atau Rp50.000.", "Ajukan akses"],
    ditolak: ["Akses belum disetujui", "Lihat catatan admin dan ajukan ulang di halaman Pengukuran Lengkap.", "Buka Pengukuran Lengkap"],
    menunggu: ["Permintaan akses sedang ditinjau", "Admin akan memutuskan gratis atau Rp50.000. Halaman ini terbuka otomatis setelah disetujui.", "Lihat status"],
    "menunggu-bayar": ["Selesaikan pembayaran", "Akses Anda disetujui dengan biaya. Setelah pembayaran dikonfirmasi admin, halaman ini terbuka.", "Bayar & kirim bukti"]
  };
  function kartu(st) {
    const p = PESAN[st] || PESAN.masuk;
    const href = st === "masuk" || st === "profil" ? "konsultasi/?kembali=pengukuran" : st === "menunggu-bayar" ? "konsultasi/#u-lanjut" : "pengukuran.html#uk-gerbang";
    return `<div class="wrap"><div class="card uk-gerbang uk-kunci">
      <span class="uk-tier-h">🔒 Paket Pengukuran Lengkap</span>
      <h2 class="uk-g-h">${p[0]}</h2><p>${p[1]}</p>
      <div class="uk-aksi"><a class="btn btn-primary" href="${href}">${p[2]}</a><a class="btn btn-ghost" href="pengukuran.html">Tentang Pengukuran Lengkap</a><a class="btn btn-ghost" href="gizi.html">Kalkulator dasar gratis</a></div>
    </div></div>`;
  }

  async function jalankan() {
    const el = [...document.querySelectorAll("[data-kunci]")];
    if (!el.length) return;
    el.forEach((e) => { e.hidden = true; });
    const tempat = document.createElement("section");
    tempat.className = "uk-kunci-wrap"; tempat.style.paddingTop = "6px";
    tempat.innerHTML = '<div class="wrap"><div class="card uk-gerbang"><p class="note">Memeriksa akses…</p></div></div>';
    el[0].parentNode.insertBefore(tempat, el[0]);
    let st = "masuk";
    try { const j = await akun(); st = !j ? "masuk" : !j.profil ? "profil" : status(j); } catch (e) { st = "masuk"; }
    if (st === "aktif") { tempat.remove(); el.forEach((e) => { e.hidden = false; }); window.dispatchEvent(new Event("mk-kunci-terbuka")); window.dispatchEvent(new Event("resize")); return; }
    tempat.innerHTML = kartu(st);
  }

  window.MKKunci = { status, kartu };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", jalankan); else jalankan();
})();
