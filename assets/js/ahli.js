/*
 * Profil profesional pelatih dan dietisien / ahli gizi.
 * window.MKAhli: gambar(), bukaBerkas(), dan kartu() dipakai halaman publik, penyunting, dan dasbor pengelola.
 * Di ahli.html?p=slug berkas ini juga memuat dan menampilkan profilnya.
 */
window.MKAhli = (() => {
  const MK = window.MK, S = window.SITE || {}, URL_ = S.programEndpoint || S.otpEndpoint || "", esc = (s) => MK.esc(String(s == null ? "" : s));
  const PERAN = { pelatih: "Pelatih", ahligizi: "Dietisien / ahli gizi" };
  const JENIS = [["pengalaman", "Pengalaman"], ["pendidikan", "Pendidikan"], ["lisensi", "Lisensi"], ["sertifikasi", "Sertifikasi dan pelatihan"], ["prestasi", "Prestasi dan publikasi"]];
  const CEK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="m7.8 12.3 2.9 2.9 5.6-6"/></svg>';
  async function api(p) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 90000);
    try { const r = await fetch(URL_, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(p), redirect: "follow", signal: c.signal }); return await r.json(); } finally { clearTimeout(t); }
  }
  const inisial = (n) => String(n || "?").split(",")[0].trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const foto = (P) => `<div class="ah-foto">${P.foto ? `<img src="${esc(P.foto)}" alt="Foto ${esc(P.data.nama)}">` : `<span aria-hidden="true">${esc(inisial(P.data.nama))}</span>`}</div>`;
  function masa(it) {
    const a = it.mulai, b = it.selesai;
    if (it.jenis === "lisensi" || it.jenis === "sertifikasi") return [a, b ? (+b < new Date().getFullYear() ? "berakhir " : "berlaku s.d. ") + b : ""].filter(Boolean).join(", ");
    if (it.jenis === "pengalaman") return a ? `${a}–${b || "sekarang"}` : b;
    return a && b && a !== b ? `${a}–${b}` : b || a;
  }
  const urut = (L) => L.map((x, i) => [x, i]).sort(([a, i], [b, j]) => { const k = (x) => x.jenis === "pengalaman" && x.mulai && !x.selesai ? 9999 : +(x.jenis === "lisensi" || x.jenis === "sertifikasi" ? x.mulai : x.selesai || x.mulai) || 0; return k(b) - k(a) || (+b.mulai || 0) - (+a.mulai || 0) || i - j; }).map((x) => x[0]);
  const aman = (u) => /^https?:\/\//i.test(u || "") ? u : "";

  /* P = { data, foto, peran, wa, slug }; tiap riwayat membawa sah dan lihat. */
  function gambar(el, P, pratinjau) {
    const D = P.data, R = D.riwayat || [], sah = R.filter((x) => x.sah).length, t = D.tautan || {}, h = pratinjau ? "h2" : "h1";
    const bag = (j, isi) => `<section class="ah-bag"><h2>${j}</h2><div>${isi}</div></section>`, senarai = (L) => `<ul class="ah-daftar">${L.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
    const wa = String(P.wa || "").replace(/\D/g, "");
    const tombol = [wa ? `<a class="btn btn-primary" target="_blank" rel="noopener" href="https://wa.me/${wa}?text=${encodeURIComponent(`Halo ${D.nama}, saya melihat profil Anda di murykuswari.com dan ingin berkonsultasi.`)}">Hubungi lewat WhatsApp</a>` : "",
      t.ig ? `<a class="btn btn-ghost" target="_blank" rel="noopener nofollow" href="https://www.instagram.com/${esc(t.ig)}/">Instagram</a>` : "", aman(t.linkedin) ? `<a class="btn btn-ghost" target="_blank" rel="noopener nofollow" href="${esc(t.linkedin)}">LinkedIn</a>` : "", aman(t.web) ? `<a class="btn btn-ghost" target="_blank" rel="noopener nofollow" href="${esc(t.web)}">Situs web</a>` : "",
      pratinjau ? "" : '<button type="button" class="btn btn-ghost" data-ah="bagikan">Bagikan</button><button type="button" class="btn btn-ghost" data-ah="cetak">Simpan PDF</button>'].join("");
    el.innerHTML = `<div class="ah-atas"><div class="wrap"><div><${h} class="ah-nama">${esc(D.nama)}</${h}><p class="ah-judul">${esc(D.judul || PERAN[P.peran] || "")}</p>${D.instansi || D.kota ? `<p class="ah-tempat">${esc([D.instansi, D.kota].filter(Boolean).join(", "))}</p>` : ""}
        ${sah ? `<p class="ah-cek">${CEK}${sah} dokumen terverifikasi</p>` : ""}${tombol ? `<div class="ah-aksi">${tombol}</div>` : ""}</div>${foto(P)}</div></div>
      <div class="wrap ah-isi">${D.tentang ? bag("Tentang", `<p class="ah-tentang">${esc(D.tentang)}</p>`) : ""}${(D.keahlian || []).length ? bag("Keahlian", senarai(D.keahlian)) : ""}${(D.layanan || []).length ? bag("Layanan", senarai(D.layanan)) : ""}
      ${JENIS.map(([k, n]) => { const L = urut(R.filter((x) => x.jenis === k)); return L.length ? bag(n, L.map((it) => `<article class="ah-r"><time>${esc(masa(it))}</time><div><h3>${esc(it.judul)}</h3>${it.lembaga ? `<p>${esc(it.lembaga)}</p>` : ""}${it.nomor ? `<p>Nomor ${esc(it.nomor)}</p>` : ""}${it.ket ? `<p>${esc(it.ket)}</p>` : ""}
        ${it.sah ? `<div class="ah-ket"><span class="ah-sah">${CEK}Terverifikasi</span>${it.lihat ? `<button type="button" class="ah-lk" data-berkas="${esc(it.id)}" data-nama="${esc(it.judul)}">Lihat dokumen</button>` : ""}</div>` : ""}</div></article>`).join("")) : ""; }).join("")}
      <p class="ah-kaki">Tanda "Terverifikasi" berarti pengelola murykuswari.com sudah mencocokkan keterangan dengan dokumen yang diunggah. Keterangan tanpa tanda ini ditulis oleh pemilik profil dan belum diperiksa.</p></div>`;
  }

  /* ---------- Buka berkas (gambar atau PDF) dalam dialog ---------- */
  async function bukaBerkas(judul, minta, kaki) {
    const d = document.createElement("dialog"); d.className = "ah-dlg"; let u = "";
    d.innerHTML = `<header><h2>${esc(judul)}</h2><button type="button" class="btn btn-ghost btn-sm" data-tutup>Tutup</button></header><div class="ah-dlg-i"><div data-isi><p class="note">Membuka dokumen…</p></div><div data-kaki></div></div>`;
    document.body.appendChild(d); d.showModal();
    d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-tutup]")) d.close(); });
    d.addEventListener("close", () => { if (u) URL.revokeObjectURL(u); d.remove(); });
    if (kaki) kaki(d.querySelector("[data-kaki]"), d);
    try {
      const j = await api({ aksi: "kons-prof-berkas", ...minta });
      if (!j.ok) { d.querySelector("[data-isi]").innerHTML = `<p>${esc(j.pesan || "Dokumen belum bisa dibuka.")}</p>`; return d; }
      const tipe = /^(application\/pdf|image\/(jpeg|png|webp))$/.test(j.tipe) ? j.tipe : "application/octet-stream";
      u = URL.createObjectURL(new Blob([Uint8Array.from(atob(j.isi), (c) => c.charCodeAt(0))], { type: tipe }));
      d.querySelector("[data-isi]").innerHTML = (tipe === "application/pdf" ? `<iframe src="${u}" title="${esc(judul)}"></iframe>` : `<img src="${u}" alt="${esc(judul)}">`) + `<p style="margin:12px 0 0"><a href="${u}" target="_blank" rel="noopener">Buka di tab baru</a></p>`;
    } catch (e) { d.querySelector("[data-isi]").innerHTML = "<p>Dokumen belum bisa dibuka. Periksa internet, lalu coba lagi.</p>"; }
    return d;
  }

  /* ---------- Kartu untuk media sosial, 1080 x 1350 ---------- */
  async function kartu(P, alamat) {
    const D = P.data, W = 1080, H = 1350, m = 84, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
    try { await Promise.all(["700 80px Outfit", "500 36px Outfit"].map((f) => document.fonts.load(f))); } catch (e) { /* huruf cadangan */ }
    const F = (b, s) => { x.font = `${b} ${s}px Outfit, "Segoe UI", sans-serif`; };
    function baris(t, y, lh, maks) {
      const kata = String(t).split(/[ \n]+/), L = []; let k = "";
      kata.forEach((w) => { const u = k ? k + " " + w : w; if (x.measureText(u).width > W - 2 * m && k) { L.push(k); k = w; } else k = u; }); if (k) L.push(k);
      if (L.length > maks) { L.length = maks; L[maks - 1] = L[maks - 1].replace(/[,.\s]*$/, "") + "…"; }
      L.forEach((s, i) => x.fillText(s, m, y + i * lh, W - 2 * m)); return y + L.length * lh;
    }
    x.fillStyle = "#003a63"; x.fillRect(0, 0, W, H);
    const s = 430; x.save(); x.beginPath(); x.roundRect(m, m, s, s, 10); x.clip(); x.fillStyle = "#0b5284"; x.fillRect(m, m, s, s);
    let ada = false;
    if (P.foto) try { const g = new Image(); g.src = P.foto; await g.decode(); const k = Math.min(g.width, g.height); x.drawImage(g, (g.width - k) / 2, (g.height - k) / 2, k, k, m, m, s, s); ada = true; } catch (e) { /* pakai inisial */ }
    if (!ada) { x.fillStyle = "#fff"; F(700, 170); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(inisial(D.nama), m + s / 2, m + s / 2 + 8); x.textAlign = "left"; }
    x.restore(); x.textBaseline = "top"; x.fillStyle = "#fff";
    let y = m + s + 58; F(700, 78); y = baris(D.nama, y, 86, 3) + 16;
    x.fillStyle = "#cfe4f4"; F(500, 40); y = baris(D.judul || PERAN[P.peran], y, 52, 2) + 6;
    const tempat = [D.instansi, D.kota].filter(Boolean).join(", "); if (tempat) { F(400, 34); y = baris(tempat, y, 46, 1); }
    if ((D.keahlian || []).length && y < 1030) { x.fillStyle = "#fff"; F(600, 36); y = baris(D.keahlian.slice(0, 5).map((k) => k.replace(/ /g, "\u00a0")).join(" · "), y + 34, 50, 2); }
    const n = (D.riwayat || []).filter((r) => r.sah).length;
    x.fillStyle = "#f7893f"; x.fillRect(m, H - 172, 72, 5); x.fillStyle = "#fff"; F(600, 32); x.fillText(n ? `${n} dokumen terverifikasi` : PERAN[P.peran] || "", m, H - 146, W - 2 * m);
    x.fillStyle = "#cfe4f4"; F(400, 30); x.fillText(alamat.replace(/^https?:\/\//, ""), m, H - 100, W - 2 * m);
    return new Promise((r) => c.toBlob(r, "image/png"));
  }
  const alamat = (slug) => new URL("ahli.html?p=" + encodeURIComponent(slug), location.href).href;
  async function bagikan(nama, u) {
    if (navigator.share) { try { await navigator.share({ title: nama, url: u }); } catch (e) { /* dibatalkan */ } return; }
    try { await navigator.clipboard.writeText(u); MK.toast("Tautan profil disalin"); } catch (e) { window.prompt("Salin tautan ini", u); }
  }

  /* ---------- Halaman publik ---------- */
  document.addEventListener("DOMContentLoaded", async () => {
    const el = document.getElementById("ah-publik"); if (!el) return;
    const p = new URLSearchParams(location.search).get("p") || "", kosong = (h, t, lagi) => { el.innerHTML = `<div class="wrap ah-muat"><h1>${h}</h1><p>${t}</p><a class="btn btn-primary" href="${lagi ? esc(location.href) : "klien.html"}">${lagi ? "Muat ulang" : "Untuk pelatih dan ahli gizi"}</a></div>`; };
    if (!p) return kosong("Profil pelatih dan ahli gizi", "Buka profil lewat tautan dari pelatih atau ahli gizi Anda. Pelatih dan ahli gizi bisa membuat profilnya sendiri.");
    let P; try { P = await api({ aksi: "kons-prof-lihat", p }); } catch (e) { return kosong("Profil belum bisa dimuat", "Periksa internet, lalu coba lagi.", true); }
    if (!P.ok) return kosong("Profil tidak ditemukan", "Profil ini tidak ada atau sedang tidak ditampilkan pemiliknya.");
    document.title = `${P.data.nama} | ${P.data.judul || PERAN[P.peran]}`;
    const r = document.querySelector('meta[name="robots"]'); if (r && P.data.riwayat.some((x) => x.sah)) r.content = "index,follow"; // hanya profil yang sudah diperiksa
    gambar(el, P);
    el.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.berkas) bukaBerkas(b.dataset.nama, { p: P.slug, item: b.dataset.berkas });
      else if (b.dataset.ah === "cetak") window.print();
      else if (b.dataset.ah === "bagikan") bagikan(P.data.nama, alamat(P.slug));
    });
  });
  return { api, gambar, bukaBerkas, kartu, alamat, bagikan, foto, masa, JENIS, PERAN };
})();
