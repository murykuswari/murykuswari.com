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
  function grafik(x, seri, X, Y, w, h, motto) {
    x.fillStyle = "rgba(0,20,40,.28)"; rrect(x, X, Y, w, h, 30); x.fill();
    const pts = (seri || []).filter((p) => p && isFinite(p.bb));
    if (pts.length < 2) {
      teks(x, motto || "Berlatih cerdas, makan tepat, juara!", X + w / 2, Y + h / 2 + 14, Math.min(44, w / 18), 700, "rgba(255,255,255,.92)", "center", w - 60);
      return;
    }
    const pad = 36, gx = X + pad + 10, gy = Y + 92, gw = w - 2 * pad - 20, gh = h - 92 - 70;
    const d = pts[pts.length - 1].bb - pts[0].bb;
    teks(x, "Perkembangan berat badan", X + pad, Y + 54, 30, 800, "#fff", "left", w * .6);
    const badge = `${d > 0 ? "+" : d < 0 ? "−" : "±"}${fx1(Math.abs(d))} kg`;
    x.font = font(800, 28); const bw = x.measureText(badge).width + 36;
    x.fillStyle = d <= 0 ? "#06d6a0" : "#ffd166"; rrect(x, X + w - pad - bw, Y + 26, bw, 44, 22); x.fill();
    teks(x, badge, X + w - pad - bw / 2, Y + 58, 28, 800, "#02243f", "center");
    const lo = Math.min(...pts.map((p) => p.bb)) - .8, hi = Math.max(...pts.map((p) => p.bb)) + .8;
    const px = (i) => gx + (i * gw) / (pts.length - 1), py = (v) => gy + gh - ((v - lo) / (hi - lo)) * gh;
    x.strokeStyle = "rgba(255,255,255,.12)"; x.lineWidth = 2;
    [0, .5, 1].forEach((k) => { x.beginPath(); x.moveTo(gx, gy + gh * k); x.lineTo(gx + gw, gy + gh * k); x.stroke(); });
    const ar = x.createLinearGradient(0, gy, 0, gy + gh); ar.addColorStop(0, "rgba(255,209,102,.45)"); ar.addColorStop(1, "rgba(255,209,102,0)");
    x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(px(i), py(p.bb)) : x.moveTo(px(i), py(p.bb)))); x.lineTo(px(pts.length - 1), gy + gh); x.lineTo(gx, gy + gh); x.closePath(); x.fillStyle = ar; x.fill();
    x.strokeStyle = "#ffd166"; x.lineWidth = 6; x.lineJoin = "round"; x.beginPath();
    pts.forEach((p, i) => (i ? x.lineTo(px(i), py(p.bb)) : x.moveTo(px(i), py(p.bb)))); x.stroke();
    pts.forEach((p, i) => { x.fillStyle = "#fff"; x.beginPath(); x.arc(px(i), py(p.bb), 9, 0, 7); x.fill(); x.fillStyle = "#f05828"; x.beginPath(); x.arc(px(i), py(p.bb), 5, 0, 7); x.fill(); });
    [0, pts.length - 1].forEach((i) => {
      teks(x, fx1(pts[i].bb) + " kg", px(i), py(pts[i].bb) - 20, 24, 800, "#fff", i ? "right" : "left");
      teks(x, String(pts[i].t || "").slice(0, 10), px(i), Y + h - 26, 22, 600, "rgba(255,255,255,.78)", i ? "right" : "left");
    });
  }
  function kaki(x, W, H, h) {
    const y = H - h;
    x.fillStyle = "rgba(0,0,0,.28)"; x.fillRect(0, y, W, h);
    x.fillStyle = "#f05828"; x.fillRect(0, y, W, 6);
    teks(x, "murykuswari.com", W / 2, y + h * .52, Math.min(46, h * .36), 800, "#fff", "center");
    teks(x, "Gizi Olahraga & Kebugaran · Assoc. Prof. Dr. Mury Kuswari", W / 2, y + h * .52 + Math.min(34, h * .28), Math.min(24, h * .19), 500, "rgba(255,255,255,.82)", "center", W - 80);
  }
  function kepala(x, d, X, Y, align) {
    x.fillStyle = "#fff"; rrect(x, align === "left" ? X : X - 34, Y - 34, 68, 68, 16); x.fill();
    teks(x, "MK", align === "left" ? X + 34 : X, Y + 12, 32, 800, "#0070b8", "center");
    teks(x, String(d.eyebrow || "Profil Atlet").toUpperCase(), align === "left" ? X + 88 : X, align === "left" ? Y + 10 : Y + 76, 26, 700, "rgba(255,255,255,.88)", align || "center");
  }

  async function gambar(d, privat, format) {
    await siapkanFont();
    const F = FORMAT[format] || FORMAT.feed, W = F.W, H = F.H;
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const x = cv.getContext("2d");
    latar(x, W, H);
    const tiles = ((privat ? d.tilesPrivat : d.tiles) || []).slice(0, 4);
    const seri = privat ? [] : d.seri;
    const tgl = d.tanggal || new Date().toISOString().slice(0, 10);
    if (format === "landscape") {
      kepala(x, d, 90, 110, "left");
      await foto(x, d, 380, 430, 190);
      teks(x, d.nama, 380, 712, 60, 800, "#fff", "center", 600);
      teks(x, d.sub, 380, 762, 30, 500, "rgba(255,255,255,.9)", "center", 600);
      teks(x, "Per " + tgl, 380, 810, 24, 600, "rgba(255,255,255,.7)", "center");
      ubin(x, tiles, 740, 80, 1100, 200, Math.min(4, tiles.length || 1));
      grafik(x, seri, 740, 310, 1100, 560, d.motto);
      kaki(x, W, H, 150);
    } else if (format === "square") {
      kepala(x, d, 70, 92, "left");
      await foto(x, d, 190, 300, 120);
      teks(x, d.nama, 350, 300, 56, 800, "#fff", "left", 670);
      teks(x, d.sub, 350, 346, 28, 500, "rgba(255,255,255,.9)", "left", 670);
      teks(x, "Per " + tgl, 350, 386, 22, 600, "rgba(255,255,255,.7)", "left");
      ubin(x, tiles, 60, 460, 960, 150, Math.min(4, tiles.length || 1));
      grafik(x, seri, 60, 636, 960, 284, d.motto);
      kaki(x, W, H, 130);
    } else if (format === "story") {
      kepala(x, d, W / 2, 150, "center");
      await foto(x, d, W / 2, 470, 190);
      teks(x, d.nama, W / 2, 770, 70, 800, "#fff", "center", W - 120);
      teks(x, d.sub, W / 2, 826, 34, 500, "rgba(255,255,255,.92)", "center", W - 120);
      teks(x, "Per " + tgl, W / 2, 872, 26, 600, "rgba(255,255,255,.72)", "center");
      ubin(x, tiles, 70, 930, W - 140, 400, 2);
      grafik(x, seri, 70, 1370, W - 140, 360, d.motto);
      kaki(x, W, H, 160);
    } else {
      kepala(x, d, W / 2, 78, "center");
      await foto(x, d, W / 2, 350, 138);
      teks(x, d.nama, W / 2, 560, 64, 800, "#fff", "center", W - 120);
      teks(x, d.sub, W / 2, 610, 32, 500, "rgba(255,255,255,.92)", "center", W - 120);
      teks(x, "Per " + tgl, W / 2, 652, 24, 600, "rgba(255,255,255,.72)", "center");
      ubin(x, tiles, 60, 690, W - 120, 160, Math.min(4, tiles.length || 1));
      grafik(x, seri, 60, 878, W - 120, 300, d.motto);
      kaki(x, W, H, 140);
    }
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
    const dlg = window.MK.modal(`
      <div class="kp-wrap">
        <h2 class="kp-judul">Kartu profil · ${esc(d.nama)}</h2>
        <div class="seg kp-format" id="kp-format" role="group" aria-label="Format kartu">${Object.entries(FORMAT).map(([k, f]) => `<button type="button" data-f="${k}" aria-pressed="${k === "feed"}">${f.n}</button>`).join("")}</div>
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
      cv = await gambar(d, priv, format);
      const img = new Image();
      img.alt = "Pratinjau kartu profil " + d.nama;
      img.src = cv.toDataURL("image/png");
      prev.innerHTML = ""; prev.appendChild(img);
      const sh = dlg.querySelector('[data-kp="share"]');
      if (sh) {
        try { const b = await keBlob(cv, "image/png"); sh.hidden = !navigator.canShare({ files: [new File([b], "k.png", { type: "image/png" })] }); } catch (e) { sh.hidden = true; }
      }
    };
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
