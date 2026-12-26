/* Kartu hasil untuk Story dan feed. Foto, nama, dan cabang bersifat opsional; semuanya digambar di perangkat, tidak dikirim ke server.
   MKKartu.buka({ berkas, warna:"o"|"b", label, besar, kecil, kalori:{besar,kecil}, baris:[[nama,nilai]], menu:[[waktu,teks]], catatan, kaki, cabor }) */
(function () {
  const SK = "mk-kartu", NV = "#00213a", T = { o: { bg: ["#ffb27a", "#f98245", "#ee5524"], t: "#2b0d00", l: "#5a1b00", p: "#ffffff66", g: "#2b0d0040", ft: "#ee5524" }, b: { bg: ["#00213a", "#003a63", "#0063a6"], t: "#ffffff", l: "#ffc7a3", p: "#ffffff1f", g: "#ffffff40", ft: "#00213a" } };
  const ing = (() => { try { return JSON.parse(localStorage.getItem(SK) || "{}"); } catch (e) { return {}; } })(); let foto = null, geser = 35, d = null, fmtk = "story", kal = false, dlg, logo, berkas = null, no = 0;
  const F = (c, z, b) => { c.font = `${b} ${z}px Outfit, "Segoe UI", system-ui, sans-serif`; };
  const potong = (c, t, z, b, w) => { F(c, z, b); const o = []; let l = ""; String(t).split(/\s+/).forEach((k) => { const q = l ? l + " " + k : k; if (c.measureText(q).width > w && l) { o.push(l); l = k; } else l = q; }); if (l) o.push(l); return o; };
  const pas = (c, t, z, b, w) => { F(c, z, b); while (c.measureText(t).width > w && z > 18) { z -= 2; F(c, z, b); } return z; };
  function gambar(st, nama, cabor) {
    const w = 1080, h = st ? 1920 : 1350, M = 72, W = w - 2 * M, cv = document.createElement("canvas"), c = cv.getContext("2d"), t = T[d.warna], mn = d.menu, besar = kal && d.kalori ? d.kalori : d; cv.width = w; cv.height = h;
    const g = c.createLinearGradient(0, 0, w * .5, h); t.bg.forEach((q, i) => g.addColorStop(i / 2, q)); c.fillStyle = g; c.fillRect(0, 0, w, h);
    if (d.warna === "b") { const r = c.createRadialGradient(w, 0, 0, w, 0, h * .5); r.addColorStop(0, "#f05828a8"); r.addColorStop(1, "#f0582800"); c.fillStyle = r; c.fillRect(0, 0, w, h); }
    const bot = st ? 1600 : h - 56, atas = st ? 236 : 60; let y = atas; c.textBaseline = "alphabetic";
    const lukis = (x0, y0, a, b) => { const k = Math.max(a / foto.width, b / foto.height), p = foto.width * k, q = foto.height * k; c.drawImage(foto, x0 + (a - p) / 2, y0 + (b - q) * geser / 100, p, q); };
    if (foto && !mn) {
      const H = st ? 800 : 500; c.save(); c.beginPath(); c.rect(0, 0, w, H); c.clip(); lukis(0, 0, w, H); c.restore();
      const q = c.createLinearGradient(0, H * .45, 0, H); q.addColorStop(0, "#00132400"); q.addColorStop(1, "#001324e6"); c.fillStyle = q; c.fillRect(0, H * .45, w, H * .55);
      c.fillStyle = "#fff"; let yy = H - 40; if (cabor) { F(c, 40, 600); c.fillStyle = "#ffd0b0"; c.fillText(cabor, M, yy); yy -= 56; } if (nama) { const z = pas(c, nama, 84, 800, W); F(c, z, 800); c.fillStyle = "#fff"; c.fillText(nama, M, yy); }
      y = H + (st ? 62 : 40);
    } else if (nama || cabor || foto) {
      const R = st ? 168 : 132; let x = M; if (foto) { c.save(); c.beginPath(); c.roundRect(M, y, R, R, R * .3); c.clip(); lukis(M, y, R, R); c.restore(); x += R + 32; }
      const z = nama ? pas(c, nama, st ? 70 : 60, 800, w - M - x) : 0, H = foto ? R : (nama ? 66 : 0) + (cabor ? 46 : 0), m = y + H / 2; c.fillStyle = t.t; if (nama) { F(c, z, 800); c.fillText(nama, x, cabor ? m - 2 : m + z * .35); } if (cabor) { F(c, 36, 600); c.fillStyle = t.l; c.fillText(cabor, x, nama ? m + 48 : m + 12); }
      y += H + (st ? 54 : 32);
    }
    const kaki = bot - 74, ruang = kaki - 26 - y;
    /* isi diskalakan agar selalu muat */
    const susun = (k) => {
      const A = []; let q = 0; const tk = (s, z, b, col, lh, gap, maks = 4) => { z = maks === 1 ? pas(c, s, z, b, W) : z; const L = maks === 1 ? [s] : potong(c, s, z, b, W).slice(0, maks); L.forEach((l) => { q += z * lh; const yy = q; A.push((o) => { F(c, z, b); c.fillStyle = col; c.fillText(l, M, o + yy); }); }); q += gap; };
      tk(d.label, 36 * k, 700, t.l, 1.05, 14 * k, 1); if (d.judul) tk(d.judul, (mn ? 62 : 66) * k, 800, t.t, 1.04, (mn ? 30 : 18) * k, 3);
      if (besar.besar) { tk(besar.besar, (mn ? 116 : 190) * k, 800, t.t, .92, (mn ? 20 : 34) * k, 1); tk(besar.kecil, 44 * k, 700, t.t, 1.1, 30 * k, 2); }
      if (d.baris && d.baris.length) { const n = d.baris.length > 3 ? (d.baris.length % 3 ? 2 : 3) : d.baris.length, gp = 16, a = (W - gp * (n - 1)) / n, H = 138 * k, yy = q; d.baris.forEach((b, i) => { const x = M + (i % n) * (a + gp), r = yy + Math.floor(i / n) * (H + gp); A.push((o) => { c.fillStyle = t.p; c.beginPath(); c.roundRect(x, o + r, a, H, 28 * k); c.fill(); c.fillStyle = t.t; F(c, pas(c, b[0], 29 * k, 600, a - 44), 600); c.fillText(b[0], x + 22, o + r + 45 * k); F(c, pas(c, b[1], 52 * k, 800, a - 44), 800); c.fillText(b[1], x + 22, o + r + 106 * k); }); }); q += Math.ceil(d.baris.length / n) * (H + gp) + 22 * k; }
      if (mn) mn.forEach((m) => { const z = 34 * k, L = potong(c, m[1], z, 500, W - 270 * k), yy = q, H = Math.max(potong(c, m[0], z, 700, 240 * k).length, L.length) * z * 1.22 + 26 * k; A.push((o) => { c.fillStyle = t.g; c.fillRect(M, o + yy, W, 2); F(c, z, 700); c.fillStyle = t.l; potong(c, m[0], z, 700, 240 * k).forEach((s, i) => c.fillText(s, M, o + yy + (i + 1) * z * 1.22 + 4 * k)); F(c, z, 500); c.fillStyle = t.t; L.forEach((s, i) => c.fillText(s, M + 270 * k, o + yy + (i + 1) * z * 1.22 + 4 * k)); }); q += H; });
      if (d.catatan) { q += 8 * k; tk(d.catatan, 32 * k, 500, t.t, 1.28, 0, 4); }
      return { A, q };
    };
    let k = st ? 1.2 : 1.06, s = susun(k); while (s.q > ruang && k > .4) s = susun(k -= .02); const o = y + Math.max(0, (ruang - s.q) * (foto && !mn ? .2 : .3)); s.A.forEach((f) => f(o));
    c.fillStyle = t.g; c.fillRect(M, kaki - 8, W, 2); if (logo && logo.width) c.drawImage(logo, M, kaki + 14, 52, 52); F(c, 28, 700); c.fillStyle = t.t; c.fillText("Mury Kuswari", M + 70, kaki + 50); F(c, 26, 600); c.textAlign = "right"; c.fillText(d.kaki || "www.murykuswari.com/kalkulator", w - M, kaki + 50); c.textAlign = "left";
    return cv;
  }
  const muatLogo = () => logo ? Promise.resolve() : new Promise((r) => { const i = new Image(), svg = '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0070b8"/><g fill="none" stroke="#fff" stroke-width="6.5" stroke-miterlimit="10"><path d="M11 46V19.5L20.5 34 30 19.5V46"/><path d="M39.5 18V46"/><path d="M54.5 18 42 32l12.500 14"/></g></svg>'; i.onload = () => { logo = i; r(); }; i.onerror = r; i.src = "data:image/svg+xml," + encodeURIComponent(svg); });
  const $ = (s) => dlg.querySelector(s), nama = () => $("#kr-nama").value.trim(), cab = () => $("#kr-cab").value.trim();
  async function perbarui() {
    const n = ++no; try { await document.fonts.load('800 80px Outfit'); } catch (e) { /* pakai huruf cadangan */ } await muatLogo(); if (n !== no) return;
    const cv = gambar(fmtk === "story", nama(), cab()); berkas = await new Promise((r) => cv.toBlob(r, "image/jpeg", .93)); if (n !== no) return;
    const im = $(".kr-lihat img"); const lama = im.src; im.src = URL.createObjectURL(berkas); if (lama.startsWith("blob:")) setTimeout(() => URL.revokeObjectURL(lama), 500);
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
      <label class="kr-cek" data-kal><input type="checkbox" id="kr-kal"> Tampilkan kalori</label>
      <div class="kr-aksi"><button type="button" class="kr-u" data-unduh>Unduh gambar</button><button type="button" class="kr-b" data-kirim>Bagikan</button></div><p class="kr-pesan" role="status"></p></div></div>`;
    document.body.append(dlg); let tm; const nanti = () => { clearTimeout(tm); tm = setTimeout(perbarui, 220); };
    dlg.addEventListener("click", async (e) => {
      if (e.target === dlg || e.target.closest(".kr-x")) return dlg.close(); const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.fm) { fmtk = b.dataset.fm; dlg.querySelectorAll("[data-fm]").forEach((x) => x.setAttribute("aria-pressed", x === b)); return perbarui(); }
      if ("hapus" in b.dataset) { foto = null; $("#kr-foto").value = ""; return perbarui(); }
      if (!berkas) return; const fl = new File([berkas], namaBerkas(), { type: "image/jpeg" });
      if ("unduh" in b.dataset) { const a = document.createElement("a"); a.href = URL.createObjectURL(berkas); a.download = fl.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); $(".kr-pesan").textContent = "Gambar diunduh. Bila tidak muncul, tekan lama pratinjau lalu pilih simpan."; window.mkTrack?.("kartu_unduh"); }
      if ("kirim" in b.dataset) { if (navigator.canShare && navigator.canShare({ files: [fl] })) { try { await navigator.share({ files: [fl] }); window.mkTrack?.("kartu_bagikan"); } catch (x) { /* dibatalkan */ } } else $(".kr-pesan").textContent = "Peramban ini belum bisa membagikan langsung. Unduh gambarnya, lalu unggah ke Instagram."; }
    });
    $("#kr-nama").addEventListener("input", nanti); $("#kr-cab").addEventListener("input", nanti); $("#kr-gs").addEventListener("input", (e) => { geser = +e.target.value; nanti(); }); $("#kr-kal").addEventListener("change", (e) => { kal = e.target.checked; perbarui(); });
    $("#kr-foto").addEventListener("change", async (e) => { const f = e.target.files[0]; if (!f) return; $(".kr-pesan").textContent = ""; try { let b = await createImageBitmap(f, { imageOrientation: "from-image" }); const s = Math.min(1, 2000 / Math.max(b.width, b.height)); if (s < 1) { const c = document.createElement("canvas"); c.width = b.width * s; c.height = b.height * s; c.getContext("2d").drawImage(b, 0, 0, c.width, c.height); b = c; } foto = b; } catch (x) { $(".kr-pesan").textContent = "Foto ini tidak bisa dibuka. Coba foto JPG atau PNG."; } perbarui(); });
  }
  window.MKKartu = { buka(x) { d = x; if (!dlg) rakit(); $("#kr-nama").value = $("#kr-nama").value || ing.nama || x.nama || ""; if (!$("#kr-cab").value) $("#kr-cab").value = ing.cabor || x.cabor || ""; $("[data-kal]").hidden = !x.kalori; $(".kr-pesan").textContent = ""; dlg.showModal(); perbarui(); }, gambar: (x, f, n, c, im) => { d = x; foto = im || null; return muatLogo().then(() => gambar(f === "story", n, c)); } };
})();
