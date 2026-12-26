/* Contoh gizi per latihan (contoh-gizi.html). Angka dan menu dihitung oleh kalkulator dan perancang menu yang sama dengan halaman lain. */
(function () {
  const H = window.MKHitung, M = window.MKMenu, K = window.MKKartu, q = (s, r = document) => r.querySelector(s), qa = (s, r = document) => [...r.querySelectorAll(s)]; if (!H || !M || !q(".cg")) return;
  const ORG = { P: { jk: "P", us: 30, bb: 58, tb: 162, n: "Perempuan" }, L: { jk: "L", us: 30, bb: 70, tb: 172, n: "Laki-laki" } };
  const kls = (t, dur, it) => ({ cb: "kebugaran", dur: 0, it: 0, sesi: [{ t, dur, it }] });
  const D = {
    tenis: { n: "Tenis", x: { cb: "tenis", dur: 90, it: 2 }, m: 8, k: 1, s: "Kemenkes RI 2021; Vicente-Salar dkk. 2025; Herrmann dkk. 2024; Thomas dkk. 2016" },
    bulutangkis: { n: "Bulu tangkis", x: { cb: "bulutangkis", dur: 60, it: 2 }, m: 8, k: 4, s: "Kemenkes RI 2021; Winata dkk. 2025; Herrmann dkk. 2024; Thomas dkk. 2016" },
    padel: { n: "Padel", x: { cb: "padel", dur: 90, it: 1 }, m: 6, k: 2, s: "Kemenkes RI 2021; Paulauskas dkk. 2025; Guijarro-Herencia dkk. 2023; Herrmann dkk. 2024" },
    bodypump: { n: "BodyPump", x: kls("bodypump", 60, 1), m: 4.5, k: 2, s: "Kemenkes RI 2021; Rustaden dkk. 2020; Herrmann dkk. 2024; Thomas dkk. 2016" },
    zumba: { n: "Zumba", x: kls("zumba", 60, 1), m: 6.5, k: 1, s: "Kemenkes RI 2021; Luettgen dkk. 2012; Sampson dkk. 2014; Herrmann dkk. 2024" },
    hyrox: { n: "HYROX", x: kls("hyrox", 75, 2), m: 9.5, k: 1, s: "Kemenkes RI 2021; Brandt dkk. 2025; Herrmann dkk. 2024; Thomas dkk. 2016" }
  };
  const PILIH = { karbo: ["nasi", "roti", "kentang", "ubi"], hewani: ["ayam", "telur", "tongkol", "kembung"], nabati: ["tempe", "tahu"], sayur: ["bayam", "kangkung", "wortel", "buncis"], buah: ["pisang", "pepaya", "jeruk"], susu: ["susu"], lemak: ["alpukat", "kacangtanah"] };
  const f = (n, d = 0) => Number(n).toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d }), p10 = (n) => f(Math.round(n / 10) * 10), Z = ["ringan", "sedang", "berat"];
  let kini = "tenis", jk = "P"; try { jk = ORG[localStorage.getItem("mk-cg-jk")] ? localStorage.getItem("mk-cg-jk") : "P"; } catch (e) { /* tanpa penyimpanan */ }
  function hitung(k, j) {
    const d = D[k], o = ORG[j], s = d.x.sesi, dur = s ? s[0].dur : d.x.dur, it = s ? s[0].it : d.x.it, g = H.gizi({ ...o, ...d.x }), b = H.gizi({ ...o, cb: d.x.cb, dur: 0, it: 0, sesi: s ? [{ t: "libur", dur: 0, it: 0 }] : undefined });
    const h = { dur, sesi: s, tipe: s ? s[0].t : "gim", t: { E: 4 * g.K + 4 * g.P + 9 * g.F, K: g.K, P: g.P, F: g.F } }; M.hari(h, PILIH, "sore", d.k); return { d, o, dur, it, g, b, h, j: M.jumlah(M.semua(h)) };
  }
  const isiMenu = (m) => m.isi.map((i, n) => { const x = `${M.nama(i)} ${M.urt(i)}`; return n ? x[0].toLowerCase() + x.slice(1) : x; }).join(", ");
  function gambar() {
    const c = hitung(kini, jk), { g, b, h, o, d } = c, A = q("#" + kini), kk = c.dur <= 60 ? "5–7 g/kg" : "6–10 g/kg", ls = c.dur <= 60 ? "latihan sekitar 1 jam" : "latihan 1–3 jam";
    qa(".cg").forEach((x) => { x.hidden = x !== A; }); qa(".cg-t a").forEach((a) => a.hash === "#" + kini ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")); qa("#cg-jk button").forEach((x) => x.setAttribute("aria-pressed", x.dataset.v === jk));
    q("[data-siapa]", A).textContent = `Contoh untuk ${o.n.toLowerCase()} ${o.us} tahun, ${o.bb} kg, ${o.tb} cm.`;
    q("[data-angka]", A).innerHTML = `<p class="cg-e"><b>${p10(g.E)}</b> kkal sehari</p><dl class="ct-m"><div><dt>Karbohidrat</dt><dd>${f(g.K)} g</dd></div><div><dt>Protein</dt><dd>${f(g.P)} g</dd></div><div><dt>Lemak</dt><dd>${f(g.F)} g</dd></div></dl>`;
    q("[data-hitung]", A).innerHTML = `<ul class="ct-j cg-j"><li><span>Hari tanpa latihan</span><b>${p10(b.E)} kkal</b></li><li><span>${d.n} ${c.dur} menit, zona ${Z[c.it]}, ${f(d.m, d.m % 1 ? 1 : 0)} MET</span><b>+${p10(Math.round(g.E / 10) * 10 - Math.round(b.E / 10) * 10)} kkal</b></li><li class="t"><span>Kebutuhan sehari</span><b>${p10(g.E)} kkal</b></li></ul>
      <div class="cg-tb"><table><thead><tr><th scope="col">Zat gizi</th><th scope="col">Kebutuhan</th><th scope="col">Pembanding ilmiah</th></tr></thead><tbody><tr><th scope="row">Karbohidrat</th><td><b>${f(g.K)} g</b> <i>(${f(g.K / g.W, 1)} g/kg)</i></td><td>${kk} untuk ${ls}</td></tr><tr><th scope="row">Protein</th><td><b>${f(g.P)} g</b> <i>(${f(g.P / g.W, 1)} g/kg)</i></td><td>1,2–2,0 g/kg</td></tr><tr><th scope="row">Lemak</th><td><b>${f(g.F)} g</b> <i>(${f(g.F / g.W, 1)} g/kg)</i></td><td>${f(900 * g.F / g.E)}% energi, umumnya 20–35%</td></tr></tbody></table></div>`;
    q("[data-menu-hari]", A).innerHTML = `<ul class="cg-mn">${h.makan.map((m) => { const z = M.jumlah(m.isi); return `<li class="${/^(sebelum|setelah)/.test(m.w) ? "l" : ""}"><b>${M.W[m.w]}</b><em>${f(z.E)} kkal</em><span>${isiMenu(m)}</span></li>`; }).join("")}</ul><p class="cg-tot">Total menu <b>${p10(c.j.E)} kkal</b>: karbohidrat ${f(c.j.K)} g, protein ${f(c.j.P)} g, lemak ${f(c.j.F)} g.</p>`;
    const p = q("[data-cg=pdf]"), nf = `Gizi-${d.n.replace(/ /g, "-")}-${o.n}-Mury-Kuswari.pdf`; p.href = "assets/pdf-gizi/" + nf; p.setAttribute("download", nf); document.title = `Gizi dan menu ${d.n}: ${p10(g.E)} kkal sehari | Mury Kuswari`;
  }
  const tautan = () => "https://murykuswari.com/contoh-gizi.html#" + kini;
  const teks = () => { const c = hitung(kini, jk); return `Berapa kkal di hari ${c.d.n}?\n\nContoh ${c.o.n.toLowerCase()} ${c.o.us} tahun, ${c.o.bb} kg: ${p10(c.g.E)} kkal sehari, karbohidrat ${f(c.g.K)} g, protein ${f(c.g.P)} g, lemak ${f(c.g.F)} g. Kebutuhanmu bisa berbeda.\n\nLihat menunya dan hitung punyamu: ${tautan()}\n\n#GiziOlahraga #${c.d.n.replace(/ /g, "")}`; };
  /* satu ketukan: gambar disiapkan saat tombol mulai ditekan */
  const SIAP = {}; const berkas = (fm) => { const k = [kini, jk, fm].join(); return SIAP[k] || (SIAP[k] = (async () => {
    await Promise.all([500, 600, 700, 800].map((b) => document.fonts.load(b + " 40px Outfit").catch(() => {}))); const c = hitung(kini, jk), cv = K.gambar({ jenis: "menu", warna: ["tenis", "zumba", "padel"].includes(kini) ? "o" : "b", pita: "Contoh Gizi", label: `${c.o.n} ${c.o.us} tahun, ${c.o.bb} kg. Latihan ${c.dur} menit, zona ${Z[c.it]}`, judul: `Menu hari ${c.d.n}`, makro: { K: c.g.K, P: c.g.P, F: c.g.F }, kkal: c.g.E, menu: c.h.makan.map((m) => [M.W[m.w], `${isiMenu(m)} (${f(M.jumlah(m.isi).E)}\u00a0kkal)`]), sumber: "Sumber: " + c.d.s + ".", ajak: "Cek kebutuhan gizi dan menumu", kaki: "www.murykuswari.com/kalkulator" }, fm, "", "", null, true);
    const bl = await new Promise((r) => cv.toBlob(r, "image/jpeg", .93)); return new File([bl], `Gizi-${c.d.n.replace(/ /g, "-")}-${fm}.jpg`, { type: "image/jpeg" }); })().catch((e) => { delete SIAP[k]; throw e; })); };
  const kabar = (t) => window.MK?.toast ? window.MK.toast(t) : 0;
  document.addEventListener("pointerdown", (e) => { const b = e.target.closest("[data-cg=story],[data-cg=feed]"); if (b) berkas(b.dataset.cg).catch(() => {}); });
  document.addEventListener("click", async (e) => {
    const j = e.target.closest("#cg-jk button"); if (j) { jk = j.dataset.v; try { localStorage.setItem("mk-cg-jk", jk); } catch (x) { /* tanpa penyimpanan */ } return gambar(); }
    const b = e.target.closest("[data-cg]"); if (!b) return; const a = b.dataset.cg; window.mkTrack?.("contoh_gizi_" + a);
    if (a === "saya") { try { sessionStorage.setItem("mk-buka", JSON.stringify(D[kini].x)); } catch (x) { /* tanpa penyimpanan */ } return; }
    if (a === "link") { try { await navigator.clipboard.writeText(tautan()); kabar("Tautan disalin"); } catch (x) { kabar(tautan()); } return; }
    if (a !== "story" && a !== "feed") return; b.disabled = true;
    try {
      const fl = await berkas(a); let salin = false; try { const p = navigator.clipboard?.writeText(teks()); p?.then(() => { salin = true; }, () => {}); } catch (x) { /* tanpa papan klip */ }
      if (navigator.canShare?.({ files: [fl] }) && matchMedia("(pointer: coarse)").matches) { try { await navigator.share({ files: [fl] }); kabar(salin ? "Teksnya sudah disalin, tinggal ditempel" : "Selesai"); return; } catch (x) { if (x.name === "AbortError") return; } }
      const u = URL.createObjectURL(fl), l = document.createElement("a"); l.href = u; l.download = fl.name; document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4); await new Promise((r) => setTimeout(r, 200)); kabar("Gambar diunduh" + (salin ? ", teksnya sudah disalin" : ""));
    } catch (x) { kabar("Gambar belum bisa dibuat. Coba sekali lagi"); } finally { b.disabled = false; }
  });
  const buka = () => { const k = location.hash.slice(1); if (D[k]) kini = k; else if (/^r-/.test(k)) return; gambar(); };
  addEventListener("hashchange", () => { const k = location.hash.slice(1); if (!D[k]) return; buka(); q(".cg-t").scrollIntoView({ block: "start" }); }); buka();
  window.MKContoh = { D, hitung, atur: (k, j) => { kini = k; jk = j; gambar(); }, berkas };
})();
