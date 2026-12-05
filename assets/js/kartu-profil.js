/*
 * Kartu profil klien murykuswari.com: pratinjau, unduh PNG/JPEG, dan bagikan.
 * Dipakai di halaman konsultasi (klien & praktisi) dan dashboard pengelola.
 *
 * MKKartu.tampilkan({
 *   nama, eyebrow, sub, foto,                // foto = data URL (opsional)
 *   tiles: [["BB", "70,2 kg"], ...],         // angka tubuh (maks. 4)
 *   tilesPrivat: [["Konsultasi", "3"], ...], // dipakai bila "sembunyikan angka tubuh" dicentang
 *   seri: [{ t: "2026-10-01", bb: 71.2 }]    // titik grafik berat badan (opsional)
 * })
 */
(function () {
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const inisial = (n) => String(n || "?").trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const slug = (n) => String(n || "klien").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "klien";
  const font = (w, s) => `${w} ${s}px Outfit, "Segoe UI", Arial, sans-serif`;
  const toast = (m) => (window.MK && window.MK.toast ? window.MK.toast(m) : alert(m));

  function rrect(x, X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
  function muatGambar(src) {
    return new Promise((ok) => { if (!src) return ok(null); const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  }
  async function siapkanFont() {
    try { await Promise.all([document.fonts.load(font(800, 68)), document.fonts.load(font(500, 30)), document.fonts.load(font(700, 30))]); await document.fonts.ready; } catch (e) { /* pakai font cadangan */ }
  }

  // Format kartu: story 9:16, feed 4:5, persegi 1:1, landscape 16:9.
  const FORMAT = {
    story: { n: "Story", W: 1080, H: 1920, ket: "1080 × 1920 px (9:16) untuk Instagram/WhatsApp Story" },
    feed: { n: "Feed", W: 1080, H: 1350, ket: "1080 × 1350 px (4:5) untuk feed Instagram" },
    square: { n: "Persegi", W: 1080, H: 1080, ket: "1080 × 1080 px (1:1) untuk feed, Facebook, WhatsApp" },
    landscape: { n: "Landscape", W: 1920, H: 1080, ket: "1920 × 1080 px (16:9) untuk LinkedIn, X, presentasi" }
  };
  const WARNA = ["#ffd166", "#06d6a0", "#4cc9f0", "#ef476f"];
  const fx1 = (v) => Number(v).toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  function teks(x, t, X, Y, size, weight, warna, align, maxW) {
    x.font = font(weight, size); x.fillStyle = warna; x.textAlign = align || "center";
    let s = String(t == null ? "" : t);
    if (maxW) while (x.measureText(s).width > maxW && s.length > 3) s = s.slice(0, -2) + "…";
    x.fillText(s, X, Y);
  }
  function latar(x, W, H) {
    const g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#02243f"); g.addColorStop(.5, "#005d9c"); g.addColorStop(1, "#f05828");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    const m = Math.min(W, H);
    [["#ffd166", W * .88, H * .1, m * .26, .22], ["#06d6a0", W * .08, H * .9, m * .22, .18], ["#ef476f", W * .95, H * .78, m * .16, .2], ["#ffffff", W * .12, H * .14, m * .12, .08]].forEach(([c, cx, cy, r, a]) => {
      const rg = x.createRadialGradient(cx, cy, 0, cx, cy, r); rg.addColorStop(0, c); rg.addColorStop(1, "rgba(255,255,255,0)");
      x.globalAlpha = a * 2; x.fillStyle = rg; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
    });
    x.globalAlpha = 1;
    // pola titik halus
    x.fillStyle = "rgba(255,255,255,.05)";
    for (let i = 0; i < W; i += 36) for (let j = 0; j < H; j += 36) { x.beginPath(); x.arc(i, j, 1.6, 0, 7); x.fill(); }
  }
  async function foto(x, d, cx, cy, r) {
    x.save(); x.shadowColor = "rgba(0,0,0,.35)"; x.shadowBlur = 40; x.beginPath(); x.arc(cx, cy, r + 12, 0, 7); x.fillStyle = "#fff"; x.fill(); x.restore();
    x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.clip();
    const im = await muatGambar(d.foto);
    if (im) { const s = Math.min(im.naturalWidth, im.naturalHeight); x.drawImage(im, (im.naturalWidth - s) / 2, (im.naturalHeight - s) / 2, s, s, cx - r, cy - r, 2 * r, 2 * r); }
    else {
      const gg = x.createLinearGradient(cx - r, cy - r, cx + r, cy + r); gg.addColorStop(0, "#ffd166"); gg.addColorStop(1, "#ef476f");
      x.fillStyle = gg; x.fillRect(cx - r, cy - r, 2 * r, 2 * r);
      x.fillStyle = "#fff"; x.font = font(800, r * .7); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(inisial(d.nama), cx, cy + 4); x.textBaseline = "alphabetic";
    }
    x.restore();
  }
  function ubin(x, tiles, X, Y, w, h, kolom) {
    if (!tiles.length) return;
    const gap = 22, baris = Math.ceil(tiles.length / kolom);
    const tw = (w - (kolom - 1) * gap) / kolom, th = (h - (baris - 1) * gap) / baris;
    tiles.forEach(([l, v], i) => {
      const tx = X + (i % kolom) * (tw + gap), ty = Y + Math.floor(i / kolom) * (th + gap);
      x.fillStyle = "rgba(255,255,255,.13)"; rrect(x, tx, ty, tw, th, 26); x.fill();
      x.strokeStyle = "rgba(255,255,255,.18)"; x.lineWidth = 2; rrect(x, tx, ty, tw, th, 26); x.stroke();
      x.fillStyle = WARNA[i % 4]; rrect(x, tx + 22, ty + 22, 44, 8, 4); x.fill();
      const vs = Math.min(64, th * .36, tw * .2);
      teks(x, v, tx + 22, ty + th * .62, vs, 800, "#fff", "left", tw - 40);
      teks(x, String(l).toUpperCase(), tx + 22, ty + th * .62 + vs * .62, Math.max(20, vs * .4), 700, "rgba(255,255,255,.78)", "left", tw - 40);
    });
  }
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  const fmtNilai = (v, g) => Number(v).toLocaleString("id-ID", { minimumFractionDigits: g.d == null ? 1 : g.d, maximumFractionDigits: g.d == null ? 1 : g.d });
  const satuan = (g) => (g.u ? (g.u === "%" ? "%" : " " + g.u) : "");

  // Satu panel grafik. g = { n: judul, u: satuan, d: desimal, arah: 1|-1|0, tipe: "garis"|"batang", warna, seri: [{ t, v }] }
  function panel(x, g, X, Y, w, h) {
    x.fillStyle = "rgba(0,20,40,.30)"; rrect(x, X, Y, w, h, 28); x.fill();
    x.strokeStyle = "rgba(255,255,255,.10)"; x.lineWidth = 2; rrect(x, X, Y, w, h, 28); x.stroke();
    const pts = (g.seri || []).filter((p) => p && isFinite(p.v));
    const f = Math.max(19, Math.min(30, h * .085, w * .05));
    const pad = Math.max(22, f * 1.05), warna = g.warna || "#ffd166";
    // judul + lencana perubahan
    const dl = pts[pts.length - 1].v - pts[0].v;
    const pendek = String(g.u || "").length <= 4 ? satuan(g) : "";
    const badge = `${dl > 0 ? "+" : dl < 0 ? "−" : "±"}${fmtNilai(Math.abs(dl), g)}${pendek}`;
    x.font = font(800, f * .82); const bw = x.measureText(badge).width + f * 1.2, bh = f * 1.45;
    const baik = !g.arah || !dl ? 0 : dl * g.arah > 0 ? 1 : -1;
    x.fillStyle = baik > 0 ? "#06d6a0" : baik < 0 ? "#ffd166" : "rgba(255,255,255,.9)"; rrect(x, X + w - pad - bw, Y + pad - 4, bw, bh, bh / 2); x.fill();
    teks(x, badge, X + w - pad - bw / 2, Y + pad - 4 + bh * .7, f * .82, 800, "#02243f", "center");
    x.fillStyle = warna; rrect(x, X + pad, Y + pad + bh * .5 - 4, 8, 8, 4); x.fill();
    teks(x, g.n, X + pad + 18, Y + pad + bh * .5 + f * .34, f, 800, "#fff", "left", w - 2 * pad - bw - 30);
    const awal = fmtNilai(pts[0].v, g), akhir = fmtNilai(pts[pts.length - 1].v, g) + satuan(g);
    teks(x, `${awal}  →  ${akhir}`, X + pad, Y + pad + bh + f * .95, f * .8, 600, "rgba(255,255,255,.82)", "left", w - 2 * pad);
    // area plot
    const top = Y + pad + bh + f * 2.1, bawah = Y + h - pad - f * 1.05;
    const gx = X + pad + 6, gw = w - 2 * pad - 12, gh = Math.max(30, bawah - top - f * .4);
    const vs = pts.map((p) => p.v), mn = Math.min(...vs), mx = Math.max(...vs);
    const r = (mx - mn) || Math.max(1, Math.abs(mx) * .05);
    x.strokeStyle = "rgba(255,255,255,.12)"; x.lineWidth = 2;
    [0, .5, 1].forEach((k) => { x.beginPath(); x.moveTo(gx, top + gh * k); x.lineTo(gx + gw, top + gh * k); x.stroke(); });
    if (g.tipe === "batang") {
      const lo = Math.min(0, mn - r * .6), hi = mx + r * .15;
      const slot = gw / pts.length, bwid = Math.min(slot * .62, 90);
      pts.forEach((p, i) => {
        const bx = gx + slot * i + (slot - bwid) / 2, by = top + gh - ((p.v - lo) / (hi - lo)) * gh;
        const gr = x.createLinearGradient(0, by, 0, top + gh); gr.addColorStop(0, warna); gr.addColorStop(1, rgba(warna, .35));
        x.fillStyle = gr; rrect(x, bx, by, bwid, top + gh - by, Math.min(10, bwid / 3)); x.fill();
      });
      teks(x, String(pts[0].t || "").slice(0, 10), gx, Y + h - pad + 2, f * .7, 600, "rgba(255,255,255,.75)", "left");
      if (pts.length > 1) teks(x, String(pts[pts.length - 1].t || "").slice(0, 10), gx + gw, Y + h - pad + 2, f * .7, 600, "rgba(255,255,255,.75)", "right");
      return;
    }
    const lo = mn - r * .22, hi = mx + r * .22;
    const px = (i) => gx + (pts.length > 1 ? (i * gw) / (pts.length - 1) : gw / 2), py = (v) => top + gh - ((v - lo) / (hi - lo)) * gh;
    const ar = x.createLinearGradient(0, top, 0, top + gh); ar.addColorStop(0, rgba(warna, .42)); ar.addColorStop(1, rgba(warna, 0));
    x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(px(i), py(p.v)) : x.moveTo(px(i), py(p.v)))); x.lineTo(px(pts.length - 1), top + gh); x.lineTo(px(0), top + gh); x.closePath(); x.fillStyle = ar; x.fill();
    x.strokeStyle = warna; x.lineWidth = Math.max(4, f * .2); x.lineJoin = "round"; x.lineCap = "round"; x.beginPath();
    pts.forEach((p, i) => (i ? x.lineTo(px(i), py(p.v)) : x.moveTo(px(i), py(p.v)))); x.stroke();
    const rt = Math.max(6, f * .3);
    pts.forEach((p, i) => { x.fillStyle = "#fff"; x.beginPath(); x.arc(px(i), py(p.v), rt, 0, 7); x.fill(); x.fillStyle = "#02243f"; x.beginPath(); x.arc(px(i), py(p.v), rt * .5, 0, 7); x.fill(); });
    const ends = pts.length > 1 ? [0, pts.length - 1] : [0];
    ends.forEach((i) => {
      const al = pts.length === 1 ? "center" : i ? "right" : "left";
      teks(x, String(pts[i].t || "").slice(0, 10), px(i), Y + h - pad + 2, f * .7, 600, "rgba(255,255,255,.75)", al);
    });
  }
  function motto(x, t, X, Y, w, h) {
    x.fillStyle = "rgba(0,20,40,.28)"; rrect(x, X, Y, w, h, 28); x.fill();
    teks(x, t || "Berlatih cerdas, makan tepat, juara!", X + w / 2, Y + h / 2 + 14, Math.min(44, w / 18, h / 4), 700, "rgba(255,255,255,.92)", "center", w - 60);
  }
  // Susun n panel dalam (w × h): pilih pembagian baris yang paling mendekati rasio panel ideal ±2,2:1.
  function susun(n, w, h, gap) {
    const opsi = { 1: [[1]], 2: [[2], [1, 1]], 3: [[3], [1, 2], [1, 1, 1]], 4: [[4], [2, 2], [1, 1, 1, 1]] }[n] || [[1]];
    let best = null, skor = 1e9;
    opsi.forEach((rows) => {
      const ch = (h - (rows.length - 1) * gap) / rows.length;
      let s = 0;
      rows.forEach((c) => { const cw = (w - (c - 1) * gap) / c; s += Math.abs(Math.log(cw / ch / 2.2)) + (ch < 170 ? 3 : 0) + (cw < 330 ? 3 : 0); });
      s /= rows.length;
      if (s < skor) { skor = s; best = rows; }
    });
    const out = [], ch = (h - (best.length - 1) * gap) / best.length;
    best.forEach((c, r) => { const cw = (w - (c - 1) * gap) / c; for (let i = 0; i < c; i++) out.push([i * (cw + gap), r * (ch + gap), cw, ch]); });
    return out;
  }
  function areaGrafik(x, daftar, X, Y, w, h, teksMotto) {
    if (!daftar.length) { motto(x, teksMotto, X, Y, w, h); return; }
    susun(daftar.length, w, h, 22).forEach(([dx, dy, cw, ch], i) => panel(x, daftar[i], X + dx, Y + dy, cw, ch));
  }
  // Catatan kaki kecil di bawah kartu.
  function kaki(x, W, H) {
    const s = W >= 1920 ? 26 : 24, y = H - s * 1.45;
    x.strokeStyle = "rgba(255,255,255,.25)"; x.lineWidth = 2;
    x.font = font(600, s); const tw = x.measureText("murykuswari.com").width;
    [[-1, W / 2 - tw / 2 - 22], [1, W / 2 + tw / 2 + 22]].forEach(([k, x0]) => { x.beginPath(); x.moveTo(x0, y - s * .33); x.lineTo(x0 + k * 46, y - s * .33); x.stroke(); });
    teks(x, "murykuswari.com", W / 2, y, s, 600, "rgba(255,255,255,.88)", "center");
  }
  function kepala(x, d, X, Y, align) {
    x.fillStyle = "#fff"; rrect(x, align === "left" ? X : X - 34, Y - 34, 68, 68, 16); x.fill();
    teks(x, "MK", align === "left" ? X + 34 : X, Y + 12, 32, 800, "#0070b8", "center");
    teks(x, String(d.eyebrow || "Profil Atlet").toUpperCase(), align === "left" ? X + 88 : X, align === "left" ? Y + 10 : Y + 76, 26, 700, "rgba(255,255,255,.88)", align || "center");
  }
  // Daftar grafik yang tersedia: d.grafik, atau dibentuk dari d.seri (berat badan) untuk pemanggil lama.
  function semuaGrafik(d) {
    const g = (d.grafik && d.grafik.length) ? d.grafik
      : [{ k: "bb", n: "Berat badan", u: "kg", arah: -1, seri: (d.seri || []).filter((p) => p && isFinite(p.bb) && p.bb).map((p) => ({ t: p.t, v: p.bb })) }];
    return g.filter((x) => (x.seri || []).filter((p) => p && isFinite(p.v)).length >= 2);
  }
  const PALET = ["#ffd166", "#06d6a0", "#4cc9f0", "#ff8fab", "#c3a6ff", "#ffb703"];

  async function gambar(d, privat, format, pilih) {
    await siapkanFont();
    const F = FORMAT[format] || FORMAT.feed, W = F.W, H = F.H;
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const x = cv.getContext("2d");
    latar(x, W, H);
    const tersedia = privat ? [] : semuaGrafik(d);
    const keys = pilih || tersedia.slice(0, 1).map((g) => g.k);
    const daftar = tersedia.filter((g) => keys.indexOf(g.k) >= 0).slice(0, 4).map((g, i) => Object.assign({ warna: PALET[i] }, g));
    const n = daftar.length;
    const tiles = ((privat ? d.tilesPrivat : d.tiles) || []).slice(0, 4);
    const tgl = d.tanggal || new Date().toISOString().slice(0, 10);
    const bawah = H - (W >= 1920 ? 86 : format === "story" ? 120 : 78);
    if (format === "landscape") {
      kepala(x, d, 90, 110, "left");
      await foto(x, d, 380, 450, 190);
      teks(x, d.nama, 380, 732, 60, 800, "#fff", "center", 600);
      teks(x, d.sub, 380, 782, 30, 500, "rgba(255,255,255,.9)", "center", 600);
      teks(x, "Per " + tgl, 380, 830, 24, 600, "rgba(255,255,255,.7)", "center");
      let y = 80;
      if (n < 3 && tiles.length) { ubin(x, tiles, 740, y, 1100, 190, tiles.length); y += 190 + 26; }
      areaGrafik(x, daftar, 740, y, 1100, bawah - y, d.motto);
    } else if (format === "square") {
      kepala(x, d, 70, 92, "left");
      await foto(x, d, 190, 300, 120);
      teks(x, d.nama, 350, 300, 56, 800, "#fff", "left", 670);
      teks(x, d.sub, 350, 346, 28, 500, "rgba(255,255,255,.9)", "left", 670);
      teks(x, "Per " + tgl, 350, 386, 22, 600, "rgba(255,255,255,.7)", "left");
      let y = 462;
      if (n < 3 && tiles.length) { ubin(x, tiles, 60, y, 960, 140, tiles.length); y += 140 + 22; }
      areaGrafik(x, daftar, 60, y, 960, bawah - y, d.motto);
    } else if (format === "story") {
      kepala(x, d, W / 2, 150, "center");
      const r = n >= 3 ? 150 : 190, cy = 300 + r;
      await foto(x, d, W / 2, cy, r);
      const ty = cy + r + 110;
      teks(x, d.nama, W / 2, ty, 70, 800, "#fff", "center", W - 120);
      teks(x, d.sub, W / 2, ty + 56, 34, 500, "rgba(255,255,255,.92)", "center", W - 120);
      teks(x, "Per " + tgl, W / 2, ty + 102, 26, 600, "rgba(255,255,255,.72)", "center");
      let y = ty + 150;
      if (tiles.length) {
        const dua = n <= 1, th = dua ? 380 : 170;
        ubin(x, tiles, 70, y, W - 140, th, dua ? 2 : tiles.length); y += th + 30;
      }
      areaGrafik(x, daftar, 70, y, W - 140, bawah - y, d.motto);
    } else {
      kepala(x, d, W / 2, 78, "center");
      const r = n >= 3 ? 112 : 138, cy = 152 + r + 60;
      await foto(x, d, W / 2, cy, r);
      const ty = cy + r + 84;
      teks(x, d.nama, W / 2, ty, 64, 800, "#fff", "center", W - 120);
      teks(x, d.sub, W / 2, ty + 50, 32, 500, "rgba(255,255,255,.92)", "center", W - 120);
      teks(x, "Per " + tgl, W / 2, ty + 92, 24, 600, "rgba(255,255,255,.72)", "center");
      let y = ty + 132;
      if (n < 3 && tiles.length) { ubin(x, tiles, 60, y, W - 120, 150, tiles.length); y += 150 + 24; }
      areaGrafik(x, daftar, 60, y, W - 120, bawah - y, d.motto);
    }
    kaki(x, W, H);
    return cv;
  }

  const keBlob = (cv, type, q) => new Promise((ok) => {
    if (cv.toBlob) cv.toBlob((b) => ok(b), type, q);
    else { const u = cv.toDataURL(type, q); fetch(u).then((r) => r.blob()).then(ok); }
  });
  const dalamAplikasi = () => /FBAN|FBAV|Instagram|Line\/|WhatsApp|; wv\)|Twitter|TikTok/i.test(navigator.userAgent);

  async function unduh(cv, nama, fmt) {
    const type = fmt === "jpeg" ? "image/jpeg" : "image/png";
    const blob = await keBlob(cv, type, 0.92);
    if (!blob) { toast("Gambar tidak bisa dibuat"); return; }
    const file = `kartu-profil-${slug(nama)}.${fmt === "jpeg" ? "jpg" : "png"}`;
    if (dalamAplikasi()) { toast("Tekan lama gambar lalu pilih Simpan gambar"); return; }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = file; a.rel = "noopener";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    toast(`Mengunduh ${file}`);
  }
  async function bagikan(cv, nama) {
    const blob = await keBlob(cv, "image/png");
    const f = new File([blob], `kartu-profil-${slug(nama)}.png`, { type: "image/png" });
    try { await navigator.share({ files: [f], title: "Kartu profil " + nama, text: "Program Gizi Olahraga · murykuswari.com" }); } catch (e) { /* dibatalkan */ }
  }
  async function bukaTab(cv) {
    const blob = await keBlob(cv, "image/png");
    const url = URL.createObjectURL(blob);
    const w = window.open(url, "_blank", "noopener");
    if (!w) location.href = url;
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  async function tampilkan(d) {
    if (!window.MK || !window.MK.modal) return;
    const bisaPrivat = !!(d.tilesPrivat && d.tilesPrivat.length);
    const grafikAda = semuaGrafik(d);
    const SIMPAN = "mk-kartu-grafik";
    let raw = null;
    try { raw = localStorage.getItem(SIMPAN); } catch (e) { raw = null; }
    let pilih = null;
    try { pilih = JSON.parse(raw || "null"); } catch (e) { pilih = null; }
    const kosongDisengaja = raw === "[]";
    pilih = Array.isArray(pilih) ? pilih.filter((k) => grafikAda.some((g) => g.k === k)).slice(0, 4) : [];
    if (!pilih.length && !kosongDisengaja) pilih = grafikAda.slice(0, 1).map((g) => g.k);
    const dlg = window.MK.modal(`
      <div class="kp-wrap">
        <h2 class="kp-judul">Kartu profil · ${esc(d.nama)}</h2>
        <div class="seg kp-format" id="kp-format" role="group" aria-label="Format kartu">${Object.entries(FORMAT).map(([k, f]) => `<button type="button" data-f="${k}" aria-pressed="${k === "feed"}">${f.n}</button>`).join("")}</div>
        ${grafikAda.length ? `<div class="kp-grafik"><div class="kp-grafik-h"><b>Grafik di kartu</b><span class="note" id="kp-gn"></span></div>
          <div class="kp-chips" id="kp-chips">
            <button type="button" class="kp-chip kp-chip-off" data-g="" aria-pressed="false">Tanpa grafik</button>
            ${grafikAda.map((g) => `<button type="button" class="kp-chip" data-g="${esc(g.k)}" aria-pressed="false">${esc(g.n)}</button>`).join("")}
          </div></div>` : ""}
        <div class="kp-pratinjau" id="kp-prev"><span class="note">Menyiapkan kartu…</span></div>
        ${bisaPrivat ? `<label class="kp-privat"><input type="checkbox" id="kp-privat"> Sembunyikan angka tubuh (BB, lemak, FFM)</label>` : ""}
        <div class="kp-aksi">
          <button type="button" class="btn btn-primary" data-kp="png">Unduh PNG</button>
          <button type="button" class="btn btn-ghost" data-kp="jpeg">Unduh JPEG</button>
          ${navigator.canShare ? `<button type="button" class="btn btn-ghost" data-kp="share" hidden>Bagikan</button>` : ""}
          <button type="button" class="btn-copy" data-kp="tab">Buka gambar di tab baru</button>
        </div>
        <p class="note kp-hint"><span id="kp-ukuran">${FORMAT.feed.ket}</span>. Di iPhone atau di dalam aplikasi WhatsApp/Instagram, tekan lama gambar lalu pilih <b>Simpan gambar</b>.</p>
      </div>`, "Kartu profil " + d.nama);
    let cv = null, format = "feed";
    dlg.querySelector("#kp-format").onclick = (e) => {
      const b = e.target.closest("[data-f]"); if (!b) return;
      format = b.dataset.f;
      dlg.querySelectorAll("#kp-format button").forEach((x) => x.setAttribute("aria-pressed", x === b));
      dlg.querySelector("#kp-ukuran").textContent = FORMAT[format].ket;
      render();
    };
    const render = async () => {
      const prev = dlg.querySelector("#kp-prev");
      prev.innerHTML = '<span class="note">Menyiapkan kartu…</span>';
      const priv = !!(dlg.querySelector("#kp-privat") && dlg.querySelector("#kp-privat").checked);
      cv = await gambar(d, priv, format, pilih);
      const img = new Image();
      img.alt = "Pratinjau kartu profil " + d.nama;
      img.src = cv.toDataURL("image/png");
      prev.innerHTML = ""; prev.appendChild(img);
      const sh = dlg.querySelector('[data-kp="share"]');
      if (sh) {
        try { const b = await keBlob(cv, "image/png"); sh.hidden = !navigator.canShare({ files: [new File([b], "k.png", { type: "image/png" })] }); } catch (e) { sh.hidden = true; }
      }
    };
    const chips = dlg.querySelector("#kp-chips");
    const tandai = () => {
      if (!chips) return;
      chips.querySelectorAll("[data-g]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.g ? pilih.indexOf(b.dataset.g) >= 0 : !pilih.length));
      dlg.querySelector("#kp-gn").textContent = pilih.length ? `${pilih.length} dari maks. 4 dipilih` : "Kartu menampilkan motto";
    };
    if (chips) {
      chips.onclick = (e) => {
        const b = e.target.closest("[data-g]"); if (!b) return;
        const k = b.dataset.g;
        if (!k) pilih = [];
        else if (pilih.indexOf(k) >= 0) pilih = pilih.filter((x) => x !== k);
        else if (pilih.length >= 4) { toast("Maksimal 4 grafik dalam satu kartu"); return; }
        else pilih = grafikAda.map((g) => g.k).filter((x) => x === k || pilih.indexOf(x) >= 0);
        try { localStorage.setItem(SIMPAN, JSON.stringify(pilih)); } catch (er) { /* abaikan */ }
        tandai(); render();
      };
      tandai();
    }
    const p = dlg.querySelector("#kp-privat"); if (p) p.onchange = render;
    dlg.querySelector(".kp-aksi").onclick = async (e) => {
      const b = e.target.closest("[data-kp]"); if (!b || !cv) return;
      const k = b.dataset.kp;
      if (k === "png" || k === "jpeg") unduh(cv, d.nama + "-" + format, k);
      else if (k === "share") bagikan(cv, d.nama);
      else if (k === "tab") bukaTab(cv);
    };
    await render();
  }

  window.MKKartu = { gambar, tampilkan, unduh, FORMAT };
})();
