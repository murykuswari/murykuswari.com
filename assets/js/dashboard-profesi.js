/*
 * Dashboard pengelola: profil profesional pelatih dan ahli gizi.
 * Memeriksa ijazah dan sertifikat, serta menahan profil yang bermasalah. Server: apps-script/Profesi.gs (kons-prof-admin).
 */
document.addEventListener("DOMContentLoaded", () => {
  const MK = window.MK, A = window.MKAhli, T = window.MKTindak, el = document.getElementById("dp-isi"), esc = (s) => MK.esc(String(s == null ? "" : s));
  const demo = new URLSearchParams(location.search).has("demo"), STATUS = { menunggu: ["Perlu diperiksa", "ds-tunda"], sah: ["Terverifikasi", "ds-ok"], tolak: ["Diminta memperbaiki", "dj-cek"] };
  let token = "", L = [], surat = "";
  const jenis = (k) => (A.JENIS.find((x) => x[0] === k) || ["", k])[1];

  function gambar() {
    el.innerHTML = L.length ? L.map((p, i) => {
      const B = p.riwayat.map((r, n) => [r, n]).filter((x) => x[0].berkas), tampil = p.publik && !p.ditahan;
      return `<details class="dp-p"${B.some((x) => x[0].cek === "menunggu") ? " open" : ""}><summary><span><strong>${esc(p.nama)}</strong><small>${esc([A.PERAN[p.peran] || "Bukan pelatih atau ahli gizi lagi", p.judul].filter(Boolean).join(" · "))}</small></span><span class="dj-tag ${p.ditahan ? "dj-cek" : tampil ? "ds-ok" : ""}">${p.ditahan ? "Ditahan" : tampil ? "Publik" : "Belum publik"}</span></summary>
        ${B.map(([r, n]) => `<button type="button" class="td-row" data-periksa="${i}-${n}"><span class="td-nm"><strong>${esc(r.judul)}</strong><small>${esc([jenis(r.jenis), r.lembaga, A.masa(r)].filter(Boolean).join(" · "))}</small></span><span class="td-umur">${esc(String(r.berkas.waktu).slice(0, 10))}</span><span class="dj-tag ${(STATUS[r.cek] || STATUS.menunggu)[1]}">${(STATUS[r.cek] || STATUS.menunggu)[0]}</span></button>`).join("") || '<p class="note">Belum ada dokumen yang diunggah.</p>'}
        <div class="dp-aksi">${tampil ? `<a class="btn btn-ghost pg-sm" target="_blank" rel="noopener" href="${esc(A.alamat(p.slug))}">Buka profil</a>` : ""}<button type="button" class="btn btn-ghost pg-sm" data-tahan="${i}">${p.ditahan ? "Izinkan tampil lagi" : "Tahan profil"}</button></div></details>`;
    }).join("") : '<p class="note">Belum ada pelatih atau ahli gizi yang menyusun profil.</p>';
    T.siap("profesi", L.flatMap((p, i) => p.riwayat.map((r, n) => ({ r, n })).filter((x) => x.r.berkas && x.r.cek === "menunggu").map(({ r, n }) => ({ jenis: "profesi", macam: "berkas", nama: p.nama, ket: r.judul, waktu: r.berkas.waktu, buka: () => periksa(i, n) }))));
  }
  async function muat(ubah) {
    if (demo) return true;
    try {
      const j = await A.api({ aksi: "kons-prof-admin", token, ...ubah });
      if (j.ok) { surat = j.email || ""; L = j.profil; gambar(); return true; }
      if (!ubah) { el.innerHTML = `<p class="td-gagal">${esc(j.pesan === "Permintaan tidak dikenali." ? "Layanan Apps Script perlu diperbarui." : j.pesan || "Data profil belum bisa dimuat.")}</p>`; T.gagal("profesi"); }
      return j.pesan || "Belum tersimpan. Coba lagi.";
    } catch (e) { if (!ubah) { el.innerHTML = '<p class="td-gagal">Data profil belum bisa dimuat. Tekan Muat ulang.</p>'; T.gagal("profesi"); } return "Layanan belum bisa dihubungi. Coba lagi."; }
  }
  function periksa(i, n) {
    const p = L[i], r = p.riwayat[n];
    A.bukaBerkas(r.judul, { token, email: p.email, item: r.id }, (k, d) => {
      k.innerHTML = `<dl class="dp-dl"><dt>Pemilik</dt><dd>${esc(p.nama)}</dd><dt>${esc(jenis(r.jenis))}</dt><dd>${esc(r.judul)}</dd><dt>Lembaga</dt><dd>${esc(r.lembaga || "Tidak diisi")}</dd><dt>Tahun</dt><dd>${esc(A.masa(r) || "Tidak diisi")}</dd>${r.nomor ? `<dt>Nomor</dt><dd>${esc(r.nomor)}</dd>` : ""}</dl>
        <p class="note">Cocokkan nama, lembaga, tahun, dan nomor dengan dokumen. ${r.tampil ? "<b>Pemilik mengizinkan pengunjung membuka dokumen ini.</b> Pastikan NIK, alamat, dan tanggal lahir tertutup." : "Pengunjung tidak bisa membuka dokumen ini."}</p>
        <div class="field"><label for="dp-cat">Alasan bila perlu diperbaiki</label><textarea id="dp-cat" rows="2" maxlength="300">${esc(r.catatan)}</textarea><small>Alasan ini dikirim ke email pemilik.</small></div><p class="err" role="alert"></p>
        <div class="dp-aksi"><button type="button" class="btn btn-primary" data-h="sah">Tandai terverifikasi</button><button type="button" class="btn btn-ghost" data-h="tolak">Minta perbaikan</button></div>`;
      k.addEventListener("click", async (e) => {
        const b = e.target.closest("[data-h]"); if (!b) return; const catatan = k.querySelector("#dp-cat").value.trim(), er = k.querySelector(".err");
        if (b.dataset.h === "tolak" && catatan.length < 5) { er.textContent = "Tulis alasan agar pemilik bisa memperbaikinya."; return k.querySelector("#dp-cat").focus(); }
        k.querySelectorAll("button").forEach((x) => { x.disabled = true; }); er.textContent = "";
        if (demo) { r.cek = b.dataset.h; gambar(); }
        const ok = await muat({ periksa: { email: p.email, item: r.id, sidik: r.sidik, hasil: b.dataset.h, catatan } });
        if (ok === true) { d.close(); MK.toast(b.dataset.h === "sah" ? "Dokumen terverifikasi" : surat === "terkirim" ? "Permintaan perbaikan dikirim ke email pemilik" : surat === "gagal" ? "Alasan tersimpan, tetapi emailnya belum terkirim. Kabari pemilik lewat WhatsApp." : "Permintaan perbaikan tersimpan"); } else { er.textContent = ok; k.querySelectorAll("button").forEach((x) => { x.disabled = false; }); }
      });
    });
  }
  el.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-periksa],[data-tahan]"); if (!b) return;
    if (b.dataset.periksa) return periksa(...b.dataset.periksa.split("-").map(Number));
    const p = L[+b.dataset.tahan], nilai = !p.ditahan; b.disabled = true;
    if (demo) { p.ditahan = nilai; gambar(); }
    const ok = await muat({ tahan: { email: p.email, nilai } });
    if (ok === true) MK.toast(nilai ? "Profil ditahan dan tidak tampil ke publik" : "Profil boleh tampil lagi"); else { MK.toast(ok); b.disabled = false; }
  });
  window.addEventListener("mk-dash-muat", (e) => { token = e.detail.token; muat(); });
  if (demo) {
    const t = new Date().toISOString().slice(0, 10);
    L = [{ email: "a@contoh.id", nama: "Budi Santoso, S.Or., M.Or.", slug: "contoh", publik: true, ditahan: false, peran: "pelatih", judul: "Pelatih fisik voli", riwayat: [{ id: "a", jenis: "lisensi", judul: "Lisensi Pelatih Level 1", lembaga: "Lembaga Contoh", mulai: "2023", selesai: "2027", nomor: "C-001", cek: "menunggu", catatan: "", tampil: true, berkas: { waktu: t } }, { id: "b", jenis: "pendidikan", judul: "S2 Ilmu Keolahragaan", lembaga: "Kampus Contoh", mulai: "2015", selesai: "2017", cek: "sah", catatan: "", berkas: { waktu: "2026-12-20" } }] },
      { email: "b@contoh.id", nama: "Rina Wulandari, S.Gz., RD", slug: "contoh2", publik: false, ditahan: false, peran: "ahligizi", judul: "Dietisien olahraga", riwayat: [] }];
    gambar();
  }
});
