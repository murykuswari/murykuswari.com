/* Bagikan satu ketukan: kegiatan, buku, berita, newsletter, dan artikel menjadi gambar Story (9:16) atau feed (4:5).
   Gambar dibuat di perangkat pengunjung. Dimuat otomatis oleh main.js. */
(function () {
  const MK = window.MK, S = window.SITE || {}, WEB = "https://murykuswari.com/";
  const IK = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V4M8 8l4-4 4 4M5 13v6h14v-6"/></svg>';
  const TEMA = {
    b: { bg: ["#00213a", "#003a63", "#0063a6"], t: "#ffffff", s: "#cfe2f2", l: "#ffc3a6", p: "#ffffff1c", g: "#ffffff2e", a: "#f05828", at: "#ffffff" },
    o: { bg: ["#ffb27a", "#f98245", "#ee5524"], t: "#2b0d00", s: "#4a1900", l: "#2b0d00", p: "#ffffff47", g: "#2b0d0033", a: "#2b0d00", at: "#ffffff" },
    m: { bg: ["#f3f9fe", "#dcedf9", "#b9daf1"], t: "#06233d", s: "#24435f", l: "#9c3208", p: "#ffffffa8", g: "#0070b83d", a: "#003a63", at: "#ffffff" }
  };
  const F = (c, z, b) => { c.font = `${b} ${z}px Outfit, Arial, sans-serif`; };
  const bungkus = (c, t, z, b, w, maks) => {
    F(c, z, b); const o = [""];
    for (const k of String(t || "").replace(/\s+/g, " ").trim().split(" ")) { const l = o[o.length - 1], n = l ? l + " " + k : k; if (!l || c.measureText(n).width <= w) o[o.length - 1] = n; else o.push(k); }
    if (maks && o.length > maks) { o.length = maks; let l = o[maks - 1].replace(/[,;:.–]$/, ""); while (l.includes(" ") && c.measureText(l + "…").width > w) l = l.replace(/ [^ ]*$/, ""); o[maks - 1] = l + "…"; }
    return o;
  };
  const kotak = (c, x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); c.fill(); };
  /* kalimat utuh sebanyak yang muat dalam n huruf */
  const kalimat = (t, n) => { const k = String(t || "").replace(/\b(Dr|Prof|Assoc|S\.Pd|M\.Si|dkk|dr|No|vs)\.(?=\s)/g, "$1\u0001").split(/(?<=[.!?]["”)]?)\s+(?=["“(]?[A-Z0-9])/); let o = ""; for (const x of k) { if (o && (o + " " + x).length > n) break; o += (o ? " " : "") + x; } return o.replace(/\u0001/g, ".").trim(); };
  const muatGambar = (u) => new Promise((r) => { if (!u) return r(null); const i = new Image(), t = setTimeout(() => r(null), 5000); i.onload = () => { clearTimeout(t); r(i); }; i.onerror = () => { clearTimeout(t); r(null); }; if (/^https?:/.test(u) && !u.startsWith(location.origin)) { i.crossOrigin = "anonymous"; i.referrerPolicy = "no-referrer"; } i.src = u; });

  /* ---------- isi kartu ---------- */
  const TK = { Media: "o", Narasumber: "b", Mengajar: "m", Internasional: "b", Pengabdian: "m", "Pendampingan Atlet": "o", Penghargaan: "o" };
  const tglBesar = (k) => { const a = /^(\d{4})(?:-(\d\d))?(?:-(\d\d))?/.exec(k.tanggal || ""), b = /^(\d{4})-(\d\d)-(\d\d)/.exec(k.sampai || ""); if (!a) return null; const bl = a[2] ? MK.BULAN[+a[2] - 1] : ""; return a[3] ? { a: String(+a[3]) + (b && b[2] === a[2] ? "–" + +b[3] : ""), b: bl + " " + a[1] } : { a: bl ? bl : a[1], b: bl ? a[1] : "" }; };
  const isiKegiatan = (k) => ({ id: "kegiatan-" + k.id, w: TK[k.kategori] || "b", label: "Kabar kegiatan · " + (k.kategori || ""), judul: k.judul, tgl: tglBesar(k), tglTeks: MK.fmtTanggal(k.tanggal, k.sampai), foto: k.fotoBagikan === false ? "" : MK.imgSrc(k.foto), rinci: [["Peran", k.peran], ["Tempat", k.tempat], ["Penyelenggara", k.penyelenggara]].filter((q) => q[1]), isi: kalimat(k.deskripsi, 190), ajak: "murykuswari.com/kegiatan.html", teks: `${MK.fullCaption(k) || k.judul + "\n\n" + (k.deskripsi || "")}\n\n${WEB}kegiatan.html#${encodeURIComponent(k.id)}` });
  const isiBuku = (b) => ({ id: "buku-" + b.judul.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 50), w: b.unduh ? "o" : +b.tahun % 2 ? "b" : "m", label: (/^Modul/.test(b.judul) ? "Modul" : "Buku") + " · " + b.tahun, judul: b.judul, sub: b.sub, buku: b, sampul: b.sampul, oleh: b.penulis + "\n" + b.penerbit, isi: kalimat(b.sinopsis, 200), ajak: b.unduh ? "Unduh di murykuswari.com/unduhan.html" : "murykuswari.com/publikasi.html", teks: `${b.judul}${b.sub ? ": " + b.sub : ""}\n${b.penulis}. ${b.penerbit}, ${b.tahun}.\n\n${b.sinopsis || ""}\n\n${b.unduh ? "Unduh: " + WEB + "unduhan.html?item=" + b.unduh : "Selengkapnya: " + WEB + "publikasi.html#buku"}\n#MuryKuswari #GiziOlahraga` });
  const isiBerita = (n) => ({ id: "berita-" + n.judul.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 50), w: n.video ? "o" : "b", label: "Di media · " + n.media, judul: n.judul, tglTeks: MK.fmtTanggal(n.tanggal), foto: /^http/.test(n.gambar || "") ? "" : n.gambar, poin: (n.poin || []).slice(0, 3), isi: kalimat(n.ringkasan, 170), ajak: "murykuswari.com/berita.html", teks: `${n.judul}\n${n.media}, ${MK.fmtTanggal(n.tanggal)}\n\n${n.ringkasan}\n\nSumber: ${n.url}\n#MuryKuswari` });
  /* halaman newsletter atau artikel, dari dokumen yang sedang dibuka atau yang diambil */
  function isiHalaman(d, alamat) {
    const h1 = d.querySelector("main h1"), ten = d.querySelector("main.ten"), meta = (n) => d.querySelector(`meta[name="${n}"],meta[property="${n}"]`)?.content || "", f = alamat.split("/").pop().split(/[?#]/)[0];
    const h2 = [...d.querySelectorAll(ten ? "main.ten h2" : "main .m4copy h2, main .mkread h2")].map((h) => h.textContent.replace(/[→↗]/g, "").trim()).filter((t) => t && !/rujukan|pustaka|sumber|baca |reference|further/i.test(t)).slice(0, 4);
    const og = meta("og:image").replace(WEB, ""), foto = ten ? d.querySelector("main.ten figure img")?.getAttribute("src") : /berita\/|tidur-atlet|cegah-cedera|periodisasi-gizi/.test(og) ? og : "", no = /NEWSLETTER\s+(\d+)/i.exec(ten?.querySelector("small")?.textContent || ""), en = d.documentElement.lang === "en";
    return { id: f.replace(".html", ""), w: ten || foto ? "b" : /gizi|makan|protein|hidrasi/.test(f) ? "o" : "b", label: no ? "Newsletter " + no[1] : en ? "Article" : "Artikel", judul: h1.textContent.trim(), sub: ten ? ten.querySelector("h1 + b")?.textContent : "", foto, isi: kalimat(meta("description").replace(/ (Baca satu bab|atau unduh PDF).*$/i, ""), 170), poin: h2, ajak: (en ? "Read: " : "Baca: ") + "murykuswari.com/" + f, teks: `${h1.textContent.trim()}\n\n${meta("description")}\n\n${en ? "Read" : "Baca"}: ${WEB}${f}\n#MuryKuswari #GiziOlahraga` };
  }
  const simpanH = {};
  const cari = async (k) => {
    const i = k.indexOf(":"), j = k.slice(0, i), v = k.slice(i + 1);
    if (j === "kegiatan") { const l = await MK.loadKegiatan(), x = l.find((q) => q.id === v); return x && isiKegiatan(x); }
    if (j === "buku") { const x = (window.BUKU || []).find((q) => q.judul === v); return x && isiBuku(x); }
    if (j === "berita") { const x = (window.BERITA || []).find((q) => q.url === v); return x && isiBerita(x); }
    if (j === "kalk") return (window.BAGI_TAMBAH || {})[v];
    if (j === "ini") return isiHalaman(document, location.pathname.endsWith("/") ? "index.html" : location.pathname);
    if (j === "halaman") return simpanH[v] || (simpanH[v] = await fetch(v).then((r) => { if (!r.ok) throw Error("halaman"); return r.text(); }).then((t) => isiHalaman(new DOMParser().parseFromString(t, "text/html"), v)));
  };

  /* ---------- gambar ---------- */
  function gambar(d, f, im, logo) {
    const st = f !== "feed", w = 1080, h = st ? 1920 : 1350, M = 84, W = w - 2 * M, cv = document.createElement("canvas"), c = cv.getContext("2d"), T = TEMA[d.w]; cv.width = w; cv.height = h; c.textBaseline = "alphabetic";
    const g = c.createLinearGradient(0, 0, w * .55, h); T.bg.forEach((q, i) => g.addColorStop(i / 2, q)); c.fillStyle = g; c.fillRect(0, 0, w, h);
    if (d.w === "b") { const r = c.createRadialGradient(w, 0, 0, w, 0, h * .5); r.addColorStop(0, "#f05828b0"); r.addColorStop(1, "#f0582800"); c.fillStyle = r; c.fillRect(0, 0, w, h); }
    c.strokeStyle = d.w === "m" ? "#0070b814" : "#ffffff1a"; c.lineWidth = 4; for (let i = 0; i < 6; i++) { c.beginPath(); c.roundRect(330 + i * 52, h * .58 + i * 52, 1300 - i * 104, 1000 - i * 104, 500 - i * 52); c.stroke(); }
    let top = st ? 250 : 84; const bot = st ? 1580 : h - 130, foto = d.foto && im;
    if (foto) { const H = st ? 800 : 500, k = Math.max(w / im.width, H / im.height), a = im.width * k, b = im.height * k; c.save(); c.beginPath(); c.rect(0, 0, w, H); c.clip(); c.drawImage(im, (w - a) / 2, (H - b) * .4, a, b); c.restore(); const q = c.createLinearGradient(0, H - 150, 0, H + 2); q.addColorStop(0, T.bg[1] + "00"); q.addColorStop(1, T.bg[d.w === "b" ? 1 : 1]); c.fillStyle = q; c.fillRect(0, H - 150, w, 152); const z = c.createLinearGradient(0, H, 0, H + 260); z.addColorStop(0, T.bg[1]); z.addColorStop(1, T.bg[1] + "00"); c.fillStyle = z; c.fillRect(0, H, w, 260); top = H - 6; }
    const susun = (k) => {
      const L = []; let y = 0;
      const tk = (t, z, b, col, lh, gap, maks, w_ = W, x = M) => { bungkus(c, t, z, b, w_, maks).forEach((q) => { y += z * lh; const yy = y; L.push((o) => { F(c, z, b); c.fillStyle = col; c.fillText(q, x, o + yy); }); }); y += gap; };
      tk(d.label, 34 * k, 700, T.l, 1.1, 30 * k, 1);
      if (d.buku) {
        const H = (st ? 610 : 450) * k, r = im ? im.width / im.height : .68, B = H * r, x = st ? (w - B) / 2 : M, yy = y;
        L.push((o) => { c.save(); c.shadowColor = "#00000066"; c.shadowBlur = 50; c.shadowOffsetY = 26; kotak(c, x, o + yy, B, H, 14, "#003a63"); c.restore(); c.save(); c.beginPath(); c.roundRect(x, o + yy, B, H, 14); c.clip();
          if (im) c.drawImage(im, x, o + yy, B, H); else { const q = c.createLinearGradient(0, o + yy, 0, o + yy + H); q.addColorStop(0, "#0070b8"); q.addColorStop(1, "#002b4b"); c.fillStyle = q; c.fillRect(x, o + yy, B, H); c.fillStyle = "#f05828"; c.fillRect(x, o + yy, 16 * k, H); const z = 36 * k; F(c, 26 * k, 700); c.fillStyle = "#ffc3a6"; c.fillText(String(d.buku.tahun), x + 46 * k, o + yy + 62 * k); let q2 = o + yy + 124 * k; bungkus(c, d.judul, z, 700, B - 76 * k, 9).forEach((t) => { F(c, z, 700); c.fillStyle = "#fff"; c.fillText(t, x + 46 * k, q2); q2 += z * 1.18; }); }
          c.restore(); });
        if (st) { y += H + 62 * k; tk(d.judul, 58 * k, 700, T.t, 1.12, 16 * k, 4); } else { const xs = M + B + 48, ws = w - M - xs, y0 = y; y = y0 - 6; tk(d.judul, 48 * k, 700, T.t, 1.12, 18 * k, 7, ws, xs); d.oleh.split("\n").forEach((t) => tk(t, 27 * k, 500, T.s, 1.3, 8 * k, 3, ws, xs)); y = Math.max(y, y0 + H) + 50 * k; }
        if (d.sub && st) tk(d.sub, 36 * k, 600, T.s, 1.2, 14 * k, 2);
        if (st) { const o = d.oleh.split("\n"); tk(o[0], 32 * k, 600, T.s, 1.25, 4 * k, 2); tk(o[1], 32 * k, 500, T.s, 1.25, 30 * k, 1); }
      } else {
        if (d.tgl && !foto) { let z = (d.tgl.a.length > 7 ? 150 : d.tgl.a.length > 5 ? 165 : 230) * k; tk(d.tgl.a, z, 800, T.t, .86, 14 * k); if (d.tgl.b) tk(d.tgl.b, 52 * k, 700, T.l, 1.1, 46 * k); else y += 30 * k; }
        const pj = d.judul.length; tk(d.judul, (pj > 110 ? 50 : pj > 60 ? 60 : 74) * k, 700, T.t, 1.12, 18 * k, 7);
        if (d.sub) tk(d.sub, 40 * k, 600, T.s, 1.2, 14 * k, 2);
        if (d.tglTeks && (foto || !d.tgl)) tk(d.tglTeks, 36 * k, 600, T.l, 1.2, 10 * k, 1);
        y += 22 * k;
      }
      if (d.rinci && d.rinci.length) { const z = 32 * k, pd = 32 * k, baris = d.rinci.map((q) => [q[0], bungkus(c, q[1], z, 600, W - 2 * pd, 2)]), H = baris.reduce((a, q) => a + z * 1.15 + q[1].length * z * 1.25 + 16 * k, 0) + 2 * pd - 16 * k, yy = y; L.push((o) => { kotak(c, M, o + yy, W, H, 30 * k, T.p); let q = o + yy + pd; baris.forEach((b) => { q += z * .85; F(c, z * .8, 500); c.fillStyle = T.s; c.fillText(b[0], M + pd, q); q += z * .3; b[1].forEach((t) => { q += z * 1.25; F(c, z, 600); c.fillStyle = T.t; c.fillText(t, M + pd, q - z * .22); }); q += 16 * k; }); }); y += H + 34 * k; }
      if (d.isi) tk(d.isi, 35 * k, 500, T.s, 1.32, 26 * k, 6);
      if (d.poin && d.poin.length) { const z = 34 * k; d.poin.forEach((p) => { const q = bungkus(c, p, z, 600, W - 58 * k, 2), yy = y; L.push((o) => { kotak(c, M, o + yy + 12 * k, 30 * k, 30 * k, 15 * k, T.a); q.forEach((t, i) => { F(c, z, 600); c.fillStyle = T.t; c.fillText(t, M + 52 * k, o + yy + z * 1.1 + i * z * 1.22); }); }); y += q.length * z * 1.22 + 20 * k; }); y += 8 * k; }
      { const z = 32 * k; F(c, z, 700); let t = d.ajak, B = c.measureText(t).width + 72 * k, zz = z; while (B > W) { zz -= 1; F(c, zz, 700); B = c.measureText(t).width + 72 * k; } const yy = y + 6 * k, H = 78 * k; L.push((o) => { kotak(c, M, o + yy, B, H, H, T.a); F(c, zz, 700); c.fillStyle = T.at; c.fillText(t, M + 36 * k, o + yy + H / 2 + zz * .35); }); y += H + 6 * k; }
      return { L, y };
    };
    const ruang = bot - top - 50; let k = st ? 1.16 : 1, s = susun(k); while (s.y > ruang && k > .42) s = susun(k -= .02);
    const o = top + Math.max(0, (ruang - s.y) * (foto ? .25 : st ? .4 : .35)); s.L.forEach((q) => q(o));
    const fy = bot + 12; c.fillStyle = T.g; c.fillRect(M, fy, W, 2); if (logo) c.drawImage(logo, M, fy + 24, 54, 54); F(c, 26, 700); c.fillStyle = T.t; c.fillText("Mury Kuswari", M + 72, fy + 60); F(c, 22, 500); c.fillStyle = T.s; c.textAlign = "right"; c.fillText("www.murykuswari.com/siklusjuara", w - M, fy + 59); return cv;
  }
  const cache = {}; let logoP;
  const berkas = (kunci, f) => cache[kunci + f] || (cache[kunci + f] = (async () => {
    const [d, logo] = await Promise.all([cari(kunci), logoP || (logoP = muatGambar("assets/img/logo-mk-email.png")), ...[500, 600, 700, 800].map((b) => document.fonts.load(b + " 30px Outfit").catch(() => {}))]);
    if (!d) throw Error("isi"); const im = await muatGambar(d.foto || d.sampul); if (d.foto && !im) d.foto = "";
    const jadi = (i) => new Promise((r, j) => { try { gambar(d, f, i, logo).toBlob((b) => (b ? r(b) : j(Error("gambar"))), "image/png"); } catch (e) { j(e); } });
    let b; try { b = await jadi(im); } catch (e) { d.foto = ""; b = await jadi(null); }
    return { file: new File([b], `MuryKuswari-${d.id}-${f}.png`, { type: "image/png" }), teks: d.teks };
  })().catch((e) => { delete cache[kunci + f]; throw e; }));
  async function kirim(file, teks) {
    let ok = false, p = null; const tunggu = () => Promise.race([Promise.resolve(p).catch(() => {}), new Promise((r) => setTimeout(r, 400))]);
    try { p = navigator.clipboard?.writeText(teks); p?.then(() => { ok = true; }, () => {}); } catch (e) { /* tanpa papan klip */ }
    /* hanya gambar: Instagram bisa menolak kiriman yang mencampur gambar dan teks */
    if (navigator.canShare?.({ files: [file] })) try { await navigator.share({ files: [file] }); await tunggu(); return MK.toast(ok ? "Teks dan tautannya sudah disalin, tinggal ditempel" : "Selesai"); } catch (e) { if (e?.name === "AbortError") return; if (e?.name === "NotAllowedError") return MK.toast("Gambar sudah siap. Ketuk sekali lagi"); }
    const a = document.createElement("a"), u = URL.createObjectURL(file); a.href = u; a.download = file.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4); await tunggu(); MK.toast("Gambar diunduh" + (ok ? ", teksnya disalin" : "") + ". Unggah dari galeri");
  }
  const sasaran = (e) => e.target.closest?.("[data-bagi]"), uk = (b) => b.dataset.u || "story";
  document.addEventListener("pointerdown", (e) => { const b = sasaran(e); if (b) berkas(b.dataset.bagi, uk(b)).catch(() => {}); });
  document.addEventListener("click", async (e) => {
    const b = sasaran(e); if (!b || b.disabled) return; e.preventDefault(); const l = b.querySelector("span"), t = l.textContent; b.disabled = true; const tm = setTimeout(() => { l.textContent = "Menyiapkan…"; }, 250);
    try { const j = await berkas(b.dataset.bagi, uk(b)); await kirim(j.file, j.teks); } catch (x) { MK.toast("Gambar belum bisa dibuat. Coba sekali lagi"); } finally { clearTimeout(tm); l.textContent = t; b.disabled = false; }
  });

  /* ---------- tombol pada halaman newsletter, artikel, dan perpustakaan ---------- */
  const en = document.documentElement.lang === "en", tb = (k) => MK.bagiHtml(k, en);
  const ten = document.querySelector("main.ten"), h1 = document.querySelector("main h1"), art = [...document.querySelectorAll('script[type="application/ld+json"]')].some((s) => /"@type":\s*"Article"/.test(s.textContent));
  if (h1 && (ten || art)) {
    const wadah = (k) => { const d = document.createElement("div"); d.className = "bagi" + (k ? " " + k : ""); d.innerHTML = tb("ini:"); return d; };
    if (ten) { ten.querySelector("section .down")?.after(wadah()); const n = ten.querySelector(":scope > nav:last-of-type"); n?.append(wadah()); }
    else { const a = h1.parentNode.querySelector("h1 ~ small") || h1.parentNode.querySelector("h1 ~ p") || h1; a.after(wadah("atas")); const b = document.querySelector('.m4note a[href*="wa.me"]')?.closest("p"); if (b) b.before(wadah()); }
  }
  if (/insight\.html$/.test(location.pathname)) document.querySelectorAll('#panduan a.m4tile, #catatan a.mkcard').forEach((a) => { const f = a.getAttribute("href"); if (!/^[a-z0-9-]+\.html$/.test(f)) return; const d = document.createElement("div"); d.className = "bagi-bungkus"; a.replaceWith(d); d.append(a); const q = document.createElement("div"); q.className = "bagi"; q.innerHTML = tb("halaman:" + f); d.append(q); });
})();
