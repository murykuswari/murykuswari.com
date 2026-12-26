/* Kartu hasil untuk Story dan feed. Foto, nama, dan cabang bersifat opsional; semuanya digambar di perangkat, tidak dikirim ke server.
   MKKartu.buka({ berkas, jenis:"gizi"|"minggu"|"periodisasi"|"zona"|"menu", warna:"o"|"b", pita, label, judul, ajak, kaki, cabor, ...data }) */
(function () {
  const SK = "mk-kartu", NV = "#00213a";
  const ing = (() => { try { return JSON.parse(localStorage.getItem(SK) || "{}"); } catch (e) { return {}; } })(); let foto = null, geser = 35, d = null, fmtk = "story", kal = true, dlg, berkas = null, no = 0;
  const F = (c, z, b) => { c.font = `${b} ${z}px Outfit, "Segoe UI", system-ui, sans-serif`; };
  const potong = (c, t, z, b, w) => { F(c, z, b); const o = []; let l = ""; String(t).split(/[ \n]+/).forEach((k) => { const q = l ? l + " " + k : k; if (c.measureText(q).width > w && l) { o.push(l); l = k; } else l = q; }); if (l) o.push(l); return o; };
  const pas = (c, t, z, b, w) => { F(c, z, b); while (c.measureText(t).width > w && z > 18) { z -= 2; F(c, z, b); } return z; };
  const LOGO = "M11 46V19.5L20.5 34 30 19.5V46M39.5 18V46M54.5 18 42 32l12.5 14", OR = "#ff8f52", TUA = "#2b0d00", rr = (c, x, y, w, h, r, col) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); c.fill(); };
  function tanda(c, x, y, z, bg, fg) { rr(c, x, y, z, z, z * .22, bg); c.save(); c.translate(x, y); c.scale(z / 64, z / 64); c.strokeStyle = fg; c.lineWidth = 6.5; c.lineJoin = "miter"; c.miterLimit = 10; c.stroke(new Path2D(LOGO)); c.restore(); }
  function gambar(st, nama, cabor) {
    const w = 1080, h = st ? 1920 : 1350, M = 64, W = w - 2 * M, cv = document.createElement("canvas"), c = cv.getContext("2d"), o = d.warna === "o"; cv.width = w; cv.height = h; c.textBaseline = "alphabetic";
    const C = o ? { a: TUA, b: "#5a1b00", p: "#ffffff59", k: NV, kt: "#fff", ka: OR } : { a: "#fff", b: "#ffc7a3", p: "#ffffff1c", k: "#f05828", kt: TUA, ka: TUA };
    /* latar bermerek: gradasi, bidang miring, monogram MK besar */
    const g = c.createLinearGradient(0, 0, w * .6, h); (o ? ["#ffb27a", "#fb8747", "#ee5524"] : ["#001a30", "#003a63", "#0067ad"]).forEach((q, i) => g.addColorStop(i / 2, q)); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = o ? "#ffffff24" : "#f0582838"; c.beginPath(); c.moveTo(w * .62, 0); c.lineTo(w, 0); c.lineTo(w, h * .5); c.closePath(); c.fill(); c.fillStyle = o ? "#ffffff1f" : "#ffffff0d"; c.beginPath(); c.moveTo(0, h * .52); c.lineTo(w, h * .3); c.lineTo(w, h * .42); c.lineTo(0, h * .64); c.closePath(); c.fill();
    c.save(); c.globalAlpha = o ? .13 : .07; c.translate(w - 830, h * (st ? .4 : .32)); c.scale(15, 15); c.strokeStyle = "#fff"; c.lineWidth = 6.5; c.stroke(new Path2D(LOGO)); c.restore();
    const tk = (s, x, y, z, b, col, maks, rata) => { if (maks) z = pas(c, s, z, b, maks); F(c, z, b); c.fillStyle = col; c.textAlign = rata || "left"; c.fillText(s, x, y); c.textAlign = "left"; return z; };
    /* kepala */
    let y = st ? 226 : 52; tanda(c, M, y, 88, o ? NV : "#0070b8", "#fff"); tk("Mury Kuswari", M + 108, y + 42, 40, 800, C.a); tk("Gizi Olahraga & Kebugaran", M + 108, y + 76, 26, 500, C.a);
    { F(c, 28, 700); const t = d.pita || "Kalkulator Atlet", q = c.measureText(t).width + 48; rr(c, w - M - q, y + 16, q, 56, 28, o ? NV : OR); tk(t, w - M - q + 24, y + 54, 28, 700, o ? "#fff" : TUA); } y += 88;
    /* kaki: pita penuh dengan ajakan dan alamat */
    const KH = 150, ky = st ? 1520 : h - KH; c.fillStyle = C.k; c.fillRect(0, ky, w, h - ky); if (st) { c.fillStyle = o ? "#ffffff14" : "#2b0d0014"; c.beginPath(); c.moveTo(0, h); c.lineTo(w, h - 330); c.lineTo(w, h); c.closePath(); c.fill(); c.save(); c.globalAlpha = .16; c.translate(w - 420, ky + 20); c.scale(6.4, 6.4); c.strokeStyle = o ? "#fff" : TUA; c.lineWidth = 6.5; c.stroke(new Path2D(LOGO)); c.restore(); }
    tk(d.ajak || "Hitung punyamu, gratis", M, ky + 64, 46, 800, C.kt, W); tk(d.kaki || "www.murykuswari.com/kalkulator", M, ky + 114, 34, 600, C.ka, W);
    const B = ky - (st ? 44 : 30), penuh = d.jenis === "menu" || d.jenis === "minggu", lukis = (x0, y0, a, b, r) => { c.save(); c.beginPath(); c.roundRect(x0, y0, a, b, r); c.clip(); const k = Math.max(a / foto.width, b / foto.height), p = foto.width * k, q = foto.height * k; c.drawImage(foto, x0 + (a - p) / 2, y0 + (b - q) * geser / 100, p, q); c.restore(); };
    y += st ? 48 : 30;
    /* atlet */
    if (foto && !penuh) {
      const PH = st ? 500 : 372, PW = st ? 420 : 330, px = w - M - PW, lw = px - M - 64; c.fillStyle = o ? NV : "#f05828"; c.beginPath(); c.moveTo(px - 26, y + 44); c.lineTo(px + PW - 40, y + 22); c.lineTo(px + PW - 40, y + PH + 22); c.lineTo(px - 26, y + PH + 22); c.closePath(); c.fill(); lukis(px, y, PW, PH, 34);
      let q = y + 34; tk(d.label, M, q, 30, 700, C.b, lw); q += 22; potong(c, d.judul, st ? 60 : 50, 800, lw).slice(0, 3).forEach((s) => { q += st ? 60 : 50; tk(s, M, q, st ? 60 : 50, 800, C.a, lw); });
      let n = y + PH - 6; if (cabor) { tk(cabor, M, n, 34, 600, C.b, lw); n -= 46; } if (nama) { const L = nama.length > 11 ? potong(c, nama, 76, 800, lw).slice(0, 2) : [nama]; L.reverse().forEach((s) => { const z = tk(s, M, n, st ? 84 : 70, 800, C.a, lw); n -= z * .98; }); }
      y += PH + (st ? 70 : 52);
    } else {
      const R = foto ? (st ? 168 : 132) : 0; if (foto) { rr(c, M - 8, y + 12, R, R, 34, o ? NV : "#f05828"); lukis(M, y, R, R, 34); }
      const x = M + (foto ? R + 32 : 0), lw = w - M - x; if (nama || cabor) { let q = y; if (nama) { const z = foto ? 66 : st ? 84 : 72; q += z * .86; tk(nama, x, q, z, 800, C.a, lw); } if (cabor) { q += nama ? 48 : 34; tk(cabor, x, q, 36, 600, C.b, lw); } y = Math.max(q + 14, y + R); } else if (foto) y += R; if (nama || cabor || foto) y += st ? 40 : 26;
      tk(d.label, M, y + 30, 32, 700, C.b, W); const jz = penuh ? (st ? 62 : 54) : (st ? 76 : 66), L = potong(c, d.judul, jz, 800, W).slice(0, 2); y += 38; L.forEach((s) => { y += jz * 1.02; tk(s, M, y, jz, 800, C.a, W); }); y += st ? 44 : 30;
    }
    const ruang = B - y, f = (n) => Number(n).toLocaleString("id-ID", { maximumFractionDigits: 0 }), tengah = (H) => y + Math.max(0, (ruang - H) * .45);
    const kotakMakro = (m, y0, H) => { const a = (W - 32) / 3; [["Karbohidrat", m.K], ["Protein", m.P], ["Lemak", m.F]].forEach((q, i) => { const x = M + i * (a + 16); rr(c, x, y0, a, H, 26, C.p); tk(q[0], x + 22, y0 + H * .36, 28, 600, C.a, a - 40); tk(f(q[1]) + " g", x + 22, y0 + H * .8, H * .4, 800, C.a, a - 40); }); };
    if (d.jenis === "gizi") {
      const R = Math.min(st ? 215 : 170, (ruang - 130) / 2), H = 2 * R + 130, y0 = tengah(H), cx = M + R, cy = y0 + R, m = d.makro, E = 4 * m.K + 4 * m.P + 9 * m.F, W_ = o ? [["Karbohidrat", m.K, 4 * m.K / E, NV], ["Protein", m.P, 4 * m.P / E, "#ffffff"], ["Lemak", m.F, 9 * m.F / E, "#ffd9a0"]] : [["Karbohidrat", m.K, 4 * m.K / E, OR], ["Protein", m.P, 4 * m.P / E, "#ffffff"], ["Lemak", m.F, 9 * m.F / E, "#7cc4ee"]]; let a = -Math.PI / 2; c.lineCap = "butt"; c.lineWidth = R * .27;
      W_.forEach((q) => { const e = a + q[2] * 2 * Math.PI; c.strokeStyle = q[3]; c.beginPath(); c.arc(cx, cy, R * .86, a + .025, e - .025); c.stroke(); a = e; });
      const b = kal ? [f(Math.round(d.kkal / 10) * 10), "kkal sehari"] : [f(m.K) + " g", "karbohidrat"]; tk(b[0], cx, cy + R * .1, R * .42, 800, C.a, R * 1.3, "center"); tk(b[1], cx, cy + R * .32, R * .16, 600, C.a, R * 1.1, "center");
      const x = M + 2 * R + 48, lw = w - M - x, bh = (2 * R - 24) / 3; W_.forEach((q, i) => { const yy = y0 + i * (bh + 12); rr(c, x, yy, lw, bh, 26, C.p); rr(c, x + 20, yy + 22, 14, bh - 44, 7, q[3]); tk(q[0], x + 54, yy + bh * .38, 32, 600, C.a, lw - 80); const z = tk(f(q[1]) + " g", x + 54, yy + bh * .82, bh * .42, 800, C.a, lw * .55); F(c, z, 800); const ww = c.measureText(f(q[1]) + " g").width; tk((q[1] / d.bb).toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " g/kg", w - M - 22, yy + bh * .8, 30, 600, C.a, lw - 90 - ww, "right"); });
      potong(c, d.catatan, 32, 500, W).slice(0, 3).forEach((s, i) => tk(s, M, y0 + 2 * R + 58 + i * 42, 32, 500, C.a, W));
    } else if (d.jenis === "minggu") {
      const n = d.minggu.length, gp = 10, H = Math.min(st ? 112 : 92, (ruang - 44 - gp * n) / n), y0 = tengah(n * (H + gp) + 44) + 44, mx = Math.max(...d.minggu.map((q) => q.K)), xb = M + 330, wb = W - 330 - 170; tk(kal ? "Karbohidrat dan energi" : "Karbohidrat", xb, y0 - 16, 27, 600, C.b); tk("Protein", w - M - 20, y0 - 16, 27, 600, C.b, 0, "right");
      d.minggu.forEach((q, i) => { const yy = y0 + i * (H + gp); rr(c, M, yy, W, H, 24, C.p); rr(c, M, yy, 14, H, 7, q.c); tk(q.h, M + 34, yy + H * .44, 34, 800, C.a, 270); tk(q.l, M + 34, yy + H * .8, 26, 600, C.b, 280); const bw = wb * q.K / mx; rr(c, xb, yy + H * .2, wb, H * .6, 16, o ? "#ffffff40" : "#ffffff1a"); rr(c, xb, yy + H * .2, bw, H * .6, 16, q.c); tk(f(q.K) + " g" + (kal ? `, ${f(Math.round(q.E / 10) * 10)} kkal` : ""), xb + 20, yy + H * .6, Math.min(36, H * .36), 800, TUA, bw - 34); tk(f(q.P) + " g", w - M - 20, yy + H * .62, 38, 800, C.a, 0, "right"); });
    } else if (d.jenis === "periodisasi") {
      const n = d.fase.reduce((a, q) => a + q.w, 0), bz = st ? 260 : 190, r = Math.ceil(d.fase.length / 2), th = 116, H = bz + 50 + 110 + r * (th + 16), y0 = tengah(H); let q = y0 + bz * .76; const z = tk(d.besar, M - 6, q, bz, 800, C.a, W * .62); F(c, z, 800); const x1 = M + c.measureText(d.besar).width + 26; tk("hari", x1, q - z * .3, 60, 800, C.b); tk("menuju lomba", x1, q, 44, 700, C.a, w - M - x1); q += 54; let x = M; d.fase.forEach((p) => { const a = (W - 8 * (d.fase.length - 1)) * p.w / n; rr(c, x, q, a, 74, 16, p.c); x += a + 8; }); q += 104;
      d.fase.forEach((p, i) => { const a = (W - 16) / 2, xx = M + (i % 2) * (a + 16), yy = q + Math.floor(i / 2) * (th + 16); rr(c, xx, yy, a, th, 24, C.p); rr(c, xx + 20, yy + 22, 14, th - 44, 7, p.c); tk(p.n, xx + 52, yy + 46, 31, 600, C.a, a - 76); tk(p.w + " minggu", xx + 52, yy + 94, 44, 800, C.a, a - 76); });
    } else if (d.jenis === "zona") {
      const bh = Math.min(st ? 118 : 100, (ruang - 230) / 4 - 12), H = 4 * (bh + 12) + 220, y0 = tengah(H); let q = y0 + 120; const z = tk(d.besar, M - 4, q, st ? 170 : 150, 800, C.a, W * .72); F(c, z, 800); const zx = M + c.measureText(d.besar).width + 24; tk("denyut", zx, q - 46, 40, 700, C.b); tk("per menit", zx, q, 40, 700, C.b); q += 46;
      d.zona.forEach((p, i) => { const yy = q + i * (bh + 12), on = i === d.aktif, a = W * (.55 + .15 * i); rr(c, M, yy, a, bh, 26, on ? OR : C.p); tk(p[0], M + 30, yy + bh * .62, 40, 800, on ? TUA : C.a, a * .5); tk(p[1], M + a - 30, yy + bh * .62, 42, 800, on ? TUA : C.a, a * .45, "right"); });
      potong(c, d.catatan, 31, 500, W).slice(0, 2).forEach((s, i) => tk(s, M, q + 4 * (bh + 12) + 34 + i * 40, 31, 500, C.a, W));
    } else if (d.jenis === "menu") {
      const mh = st ? 112 : 92, SB = d.sumber ? potong(c, d.sumber, 23, 500, W).slice(0, 2) : []; if (kal) tk(f(Math.round(d.kkal / 10) * 10) + " kkal", w - M, y - (st ? 48 : 34), st ? 54 : 46, 800, C.a, 380, "right"); kotakMakro(d.makro, y, mh); const y1 = y + mh + 18, HH = B - y1 - SB.length * 30 - (SB.length ? 8 : 0); let z = st ? 36 : 32, L, tot; const hit = () => { L = d.menu.map((m) => potong(c, m[1], z, 500, W - 60 - 236)); tot = L.reduce((a, l) => a + Math.max(l.length, 1) * z * 1.24 + z * .86, 0) + 20; }; hit(); while (tot > HH && z > 18) { z -= 1; hit(); }
      const PHt = Math.min(HH, tot); rr(c, M, y1, W, PHt, 34, "#ffffff"); let q = y1 + 12; const WR = { "Sebelum latihan": "#f05828", "Setelah latihan": "#f05828", Sarapan: "#c77700", "Makan siang": "#0063a6", "Makan malam": NV };
      d.menu.forEach((m, i) => { const l = L[i], hh = Math.max(l.length, 1) * z * 1.24 + z * .86; if (i) { c.fillStyle = "#d9e6f0"; c.fillRect(M + 28, q, W - 56, 2); } const nz = Math.min(z, 32); rr(c, M + 24, q + z * .5, 8, hh - z * .95, 4, WR[m[0]] || "#0070b8"); tk(m[0], M + 46, q + z * 1.28, nz, 800, NV, 205); l.forEach((s, k) => tk(s, M + 30 + 236, q + z * 1.28 + k * z * 1.24, z, 500, "#12304a")); q += hh; });
      SB.forEach((s, i) => tk(s, M, y1 + PHt + 34 + i * 30, 23, 500, C.a, W));
    }
    return cv;
  }
  const $ = (s) => dlg.querySelector(s), nama = () => $("#kr-nama").value.trim(), cab = () => $("#kr-cab").value.trim();
  async function perbarui() {
    const n = ++no; berkas = null; $(".kr-lihat img").style.opacity = .35; try { await document.fonts.load('800 80px Outfit'); } catch (e) { /* pakai huruf cadangan */ } if (n !== no) return;
    const cv = gambar(fmtk === "story", nama(), cab()); const hs = await new Promise((r) => cv.toBlob(r, "image/jpeg", .93)); if (n !== no) return; berkas = hs;
    const im = $(".kr-lihat img"); const lama = im.src; im.src = URL.createObjectURL(berkas); im.style.opacity = 1; if ($(".kr-pesan").textContent.startsWith("Gambar sedang")) $(".kr-pesan").textContent = ""; if (lama.startsWith("blob:")) setTimeout(() => URL.revokeObjectURL(lama), 500);
    $(".kr-lihat").dataset.f = fmtk; $("[data-geser]").hidden = !foto; $("[data-hapus]").hidden = !foto;
    try { localStorage.setItem(SK, JSON.stringify({ nama: nama(), cabor: cab() })); } catch (e) { /* abaikan */ }
  }
  const namaBerkas = () => `${d.berkas}-${fmtk}.jpg`;
  function rakit() {
    dlg = document.createElement("dialog"); dlg.className = "krt"; dlg.setAttribute("aria-labelledby", "kr-h");
    dlg.innerHTML = `<div class="kr-atas"><h2 id="kr-h">Buat kartu hasil</h2><button type="button" class="kr-x" aria-label="Tutup">×</button></div><div class="kr-isi"><div class="kr-lihat"><img alt="Pratinjau kartu"></div>
      <div class="kr-form"><div class="kr-seg" role="group" aria-label="Ukuran"><button type="button" data-fm="story" aria-pressed="true">Story</button><button type="button" data-fm="feed" aria-pressed="false">Feed</button></div>
      <p class="kr-op">Boleh dikosongkan. Semua tetap di perangkat Anda.</p>
      <label class="kr-foto">Pilih foto<input type="file" accept="image/*" id="kr-foto"></label><button type="button" class="kr-l" data-hapus hidden>Hapus foto</button><label data-geser hidden>Geser foto<input type="range" id="kr-gs" min="0" max="100" value="35"></label>
      <label>Nama<input id="kr-nama" maxlength="40" autocomplete="name"></label><label>Cabang olahraga atau klub<input id="kr-cab" maxlength="50"></label>
      <label class="kr-cek" data-kal><input type="checkbox" id="kr-kal" checked> Tampilkan kalori</label>
      <div class="kr-aksi"><button type="button" class="kr-u" data-unduh>Unduh gambar</button><button type="button" class="kr-b" data-kirim>Bagikan</button></div><p class="kr-pesan" role="status"></p></div></div>`;
    document.body.append(dlg); let tm; const nanti = () => { clearTimeout(tm); tm = setTimeout(perbarui, 220); };
    dlg.addEventListener("click", async (e) => {
      if (e.target === dlg || e.target.closest(".kr-x")) return dlg.close(); const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.fm) { fmtk = b.dataset.fm; dlg.querySelectorAll("[data-fm]").forEach((x) => x.setAttribute("aria-pressed", x === b)); return perbarui(); }
      if ("hapus" in b.dataset) { foto = null; $("#kr-foto").value = ""; return perbarui(); }
      if (!berkas) { if ("unduh" in b.dataset || "kirim" in b.dataset) $(".kr-pesan").textContent = "Gambar sedang disiapkan. Coba lagi sebentar."; return; } const fl = new File([berkas], namaBerkas(), { type: "image/jpeg" });
      if ("unduh" in b.dataset) { const a = document.createElement("a"); a.href = URL.createObjectURL(berkas); a.download = fl.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); $(".kr-pesan").textContent = "Gambar diunduh. Bila tidak muncul, tekan lama pratinjau lalu pilih simpan."; window.mkTrack?.("kartu_unduh"); }
      if ("kirim" in b.dataset) { if (navigator.canShare && navigator.canShare({ files: [fl] })) { try { await navigator.share({ files: [fl] }); window.mkTrack?.("kartu_bagikan"); } catch (x) { /* dibatalkan */ } } else $(".kr-pesan").textContent = "Peramban ini belum bisa membagikan langsung. Unduh gambarnya, lalu unggah ke Instagram."; }
    });
    $("#kr-nama").addEventListener("input", nanti); $("#kr-cab").addEventListener("input", nanti); $("#kr-gs").addEventListener("input", (e) => { geser = +e.target.value; nanti(); }); $("#kr-kal").addEventListener("change", (e) => { kal = e.target.checked; perbarui(); });
    $("#kr-foto").addEventListener("change", async (e) => { const f = e.target.files[0]; if (!f) return; $(".kr-pesan").textContent = ""; try { let b = await createImageBitmap(f, { imageOrientation: "from-image" }); const s = Math.min(1, 2000 / Math.max(b.width, b.height)); if (s < 1) { const c = document.createElement("canvas"); c.width = b.width * s; c.height = b.height * s; c.getContext("2d").drawImage(b, 0, 0, c.width, c.height); b = c; } foto = b; } catch (x) { $(".kr-pesan").textContent = "Foto ini tidak bisa dibuka. Coba foto JPG atau PNG."; } perbarui(); });
  }
  window.MKKartu = { buka(x) { d = x; if (!dlg) rakit(); $("#kr-nama").value = $("#kr-nama").value || ing.nama || x.nama || ""; if (!$("#kr-cab").value) $("#kr-cab").value = ing.cabor || x.cabor || ""; $("[data-kal]").hidden = !x.kalori && x.kkal == null && x.jenis !== "minggu"; $(".kr-pesan").textContent = ""; $(".kr-lihat img").removeAttribute("src"); dlg.showModal(); perbarui(); }, gambar: (x, f, n, c, im, k) => { d = x; foto = im || null; if (k != null) kal = k; return gambar(f === "story", n, c); } };
})();
