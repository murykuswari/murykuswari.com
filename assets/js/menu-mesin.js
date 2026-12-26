/* Mesin penyusun menu: memilih porsi (dalam satuan penukar) agar total sehari mengikuti kalkulator gizi. Tanpa DOM, bisa diuji dengan node. */
window.MKMenu = (function () {
  const D = window.PANGAN, B = D.B;
  const W = { sarapan: "Sarapan", sebelum: "Sebelum latihan", sebelum2: "Sebelum sesi 2", setelah: "Setelah latihan", siang: "Makan siang", malam: "Makan malam", pagi2: "Selingan pagi", sore2: "Selingan sore" };
  /* pembagian karbohidrat, protein, lemak per waktu makan */
  const BAGI = { latih: { sarapan: [.22, .22, .28], sebelum: [.12, .04, .02], setelah: [.16, .18, .08], siang: [.26, .28, .32], malam: [.24, .28, .3] }, rehat: { sarapan: [.25, .25, .28], pagi2: [.1, .06, .06], siang: [.29, .32, .32], sore2: [.1, .07, .06], malam: [.26, .3, .28] } };
  /* penyesuaian menurut jenis latihan utama hari itu */
  const JENIS = { gim: { sarapan: [.22, .22, .27], sebelum: [.16, .05, .05], setelah: [.18, .2, .12], siang: [.23, .26, .28], malam: [.21, .27, .28] }, endurance: { sarapan: [.22, .22, .28], sebelum: [.14, .04, .03], setelah: [.19, .2, .1], siang: [.23, .27, .3], malam: [.22, .27, .29] }, beban: { sarapan: [.23, .21, .28], sebelum: [.1, .05, .02], setelah: [.16, .24, .08], siang: [.26, .25, .32], malam: [.25, .25, .3] } };
  JENIS.interval = JENIS.endurance; /* lebih dari satu waktu latihan dalam sehari: makan utama di antara sesi menjadi pemulihan */
  const WR = ["pagi", "siang", "sore"], waktu = (h) => (h.sesi || []).length ? WR.filter((w) => h.sesi.some((s) => (s.w || "sore") === w)) : [], TIPE = () => window.MKRumus.TIPE;
  BAGI.dua = { sebelum: [.09, .04, .02], sarapan: [.24, .25, .28], siang: [.25, .26, .3], sebelum2: [.13, .07, .05], sore2: [.09, .06, .05], malam: [.29, .38, .35] };
  const dua = (h) => h.dur && (h.sesi || []).length > 1 && waktu(h).length > 1;
  const bagi = (h) => dua(h) ? BAGI.dua : h.dur ? JENIS[(h.tipe && TIPE()[h.tipe] && TIPE()[h.tipe].m) || h.tipe] || BAGI.latih : BAGI.rehat;
  const URUT = { pagi: ["sebelum", "setelah", "sarapan", "siang", "malam"], siang: ["sarapan", "sebelum", "setelah", "siang", "malam"], sore: ["sarapan", "siang", "sebelum", "setelah", "malam"] };
  const URUT2 = { pagisore: ["sebelum", "sarapan", "siang", "sebelum2", "malam"], pagisiang: ["sebelum", "sarapan", "sebelum2", "siang", "malam"], siangsore: ["sarapan", "sebelum", "siang", "sebelum2", "malam"], pagisiangsore: ["sebelum", "sarapan", "sebelum2", "siang", "sore2", "malam"] };
  const urut = (h, jam) => dua(h) ? URUT2[waktu(h).join("")] : h.dur ? URUT[jam] || URUT.sore : ["sarapan", "pagi2", "siang", "sore2", "malam"];
  /* langkah porsi, batas bawah, batas atas (satuan penukar) */
  const LK = { karbo: [.25, .5, 4], hewani: [.5, 1, 4], nabati: [.5, .5, 3], sayur: [.5, 1, 1.5], buah: [.5, .5, 1.5], susu: [.5, .5, 1.5], lemak: [.5, .5, 3] };
  const langkah = (b) => b.id === "telur" ? [1, 1, 2] : b.id === "alpukat" ? [.5, .5, 2] : b.id === "roti" ? [.33, .33, 1.33] : ["kentang", "ubi", "singkong", "talas", "jagung", "roti", "oat"].includes(b.id) ? [.25, .5, 2] : ["mi", "bihun", "pasta"].includes(b.id) ? [.25, .5, 2.5] : b.id === "ayamkulit" || b.id === "bebek" ? [.5, .5, 2] : b.id === "madu" || b.id === "biskuit" ? [.5, .5, 1.5] : b.id === "kacangmerah" ? [.5, .5, 3] : LK[b.g];
  function gizi(it) {
    const b = B[it.b], g = it.n * b.pk / 100, m = D.minyak(b, it.o) * g; let r = { E: b.E * g + 8.84 * m, P: b.P * g, F: b.F * g + m, K: b.K * g, g: it.n * b.pk, m };
    if (it.o === "santan") { const s = B.santan, x = .4 * g; r.E += s.E * x; r.P += s.P * x; r.F += s.F * x; r.K += s.K * x; }
    return r;
  }
  const jumlah = (L) => L.reduce((a, i) => { const z = gizi(i); a.E += z.E; a.P += z.P; a.F += z.F; a.K += z.K; return a; }, { E: 0, P: 0, F: 0, K: 0 });
  const semua = (h) => h.makan.flatMap((m) => m.isi);

  /* cocokkan porsi: geser porsi yang tidak dikunci selama selisihnya mengecil */
  function cocok(h) {
    const t = h.t, bg = bagi(h), I = []; h.makan.forEach((m, mi) => m.isi.forEach((i) => { const b = B[i.b], l = langkah(b); if (!i.kunci) i.n = i.n || (b.g === "karbo" || b.g === "hewani" ? 1 : b.g === "lemak" ? l[1] : 1); I.push({ i, mi, l, b, u: [gizi({ ...i, n: 1 })].map((z) => [z.K, z.P, z.F])[0] }); }));
    const T = [t.K, t.P, t.F], S = h.makan.map(() => [0, 0, 0]), J = [0, 0, 0]; I.forEach((x) => x.u.forEach((v, k) => { S[x.mi][k] += v * x.i.n; J[k] += v * x.i.n; }));
    const wm = [.35, .22, .12], tm = h.makan.map((m) => (bg[m.w] || [.1, .06, .05]).map((f, k) => f * T[k]));
    const nilai = () => { let e = 0; for (let k = 0; k < 3; k++) { const d = (J[k] - T[k]) / T[k]; e += 14 * d * d; for (let m = 0; m < S.length; m++) { const q = (S[m][k] - tm[m][k]) / T[k]; e += wm[k] * q * q * 3; } } I.forEach((x) => { if (x.b.g === "sayur" || x.b.g === "susu") e += .0012 * (x.i.n - 1) ** 2; else if (x.b.g === "buah" || x.b.g === "nabati") e += .001 * (x.i.n - 1.25) ** 2; else if (x.b.g === "lemak") e += .0008 * (x.i.n - .5) ** 2; else if (x.b.g === "hewani") e += .001 * (x.i.n - 1.25) ** 2; }); return e; };
    const geser = (x, d) => { x.i.n = Math.round((x.i.n + d) * 100) / 100; x.u.forEach((v, k) => { S[x.mi][k] += v * d; J[k] += v * d; }); };
    const bisa = (x, d) => !x.i.kunci && x.i.n + d >= x.l[1] - 1e-9 && x.i.n + d <= x.l[2] + 1e-9; let kini = nilai();
    for (let p = 0; p < 400; p++) {
      let best = null; I.forEach((x) => [-1, 1].forEach((s) => { const d = s * x.l[0]; if (!bisa(x, d)) return; geser(x, d); const e = nilai(); geser(x, -d); if (e < kini - 1e-9 && (!best || e < best.e)) best = { e, a: [[x, d]] }; }));
      if (!best) I.forEach((x, a) => I.forEach((y, b) => { if (b <= a || x.b.g === y.b.g && x.mi === y.mi) return; [[-1, 1], [1, -1], [1, 1], [-1, -1]].forEach((s) => { const d = s[0] * x.l[0], f = s[1] * y.l[0]; if (!bisa(x, d) || !bisa(y, f)) return; geser(x, d); geser(y, f); const e = nilai(); geser(y, -f); geser(x, -d); if (e < kini - 1e-9 && (!best || e < best.e)) best = { e, a: [[x, d], [y, f]] }; }); }));
      if (!best) break; best.a.forEach((z) => geser(z[0], z[1])); kini = best.e;
    }
    h.j = jumlah(semua(h)); return h;
  }
  const sesuai = (h) => { const s = (a, b) => (a - b) / b; return { K: s(h.j.K, h.t.K), P: s(h.j.P, h.t.P), F: s(h.j.F, h.t.F), E: s(h.j.E, h.t.E) }; };

  /* pilihan awal tiap hari; k = nomor hari agar bahannya bergilir */
  const RINGAN = ["roti", "ubi", "kentang", "singkong", "talas", "oat", "biskuit", "jagung"], PAGI = ["roti", "oat", "nasi", "nasimerah", "ubi", "kentang"];
  function satu(h, pilih, jam, k) {
    const ada = (g) => (pilih[g] || []).filter((x) => B[x]), c = {}, ambil = (g, suka, tidak) => { let L = ada(g); if (suka) { const q = L.filter((x) => suka.includes(x)); if (q.length) L = q; } if (tidak) { const q = L.filter((x) => !tidak.includes(x)); if (q.length) L = q; } if (!L.length) return null; const kk = g + (suka ? suka[0] : ""); c[kk] = (c[kk] ?? k * (g === "hewani" ? 2 : 1)); return L[c[kk]++ % L.length]; };
    const olah = (id, w, j) => { const o = B[id].ol, s = B[id].g === "sayur" ? ["rebus", "tumis"] : B[id].g === "karbo" ? [o[0]] : B[id].id === "telur" ? ["rebus", "goreng"] : ["bakar", "tumis", "kukus", "goreng", "rebus"]; const q = s.filter((x) => o.includes(x)); return q.length ? q[(k + j) % q.length] : o[0]; };
    const it = (id, w, j = 0) => id && { b: id, o: olah(id, w, j), n: 0 }, buahS = ["pisang", "kurma", "madu", "semangka", "pepaya", "jeruk", "melon"];
    const lebih = h.t.F > 72, NS = ["nasi", "nasimerah"], tb = (L) => { const a = L.find((x) => x && B[x.b].g === "karbo"), n = NS.find((x) => ada("karbo").includes(x)) || ada("karbo").find((x) => a && x !== a.b); return a && !NS.includes(a.b) && h.t.K > 330 && n && n !== a.b ? [it(n), ...L] : L; }, tp = (L) => { const a = L[0] && L[0].b, n = PAGI.concat(["nasi", "nasimerah"]).find((x) => x !== a && ada("karbo").includes(x) && (NS.includes(a) ? 0 : 1)); return a && n && h.t.K > 380 ? [L[0], it(n), ...L.slice(1)] : L; }, isi = {
      sarapan: () => [it(ambil("karbo", PAGI)), it(ambil("hewani", ["telur"]), 0, 1), it(ambil("susu")), it(ambil("lemak", null, ["santan", "minyak", "zaitun"])), it(ambil("buah"))],
      sebelum: () => [it(ambil("karbo", RINGAN)), it(ambil("buah", buahS))],
      sebelum2: () => [it(ambil("karbo", RINGAN)), it(ambil("buah", buahS)), it(ambil("susu"))],
      setelah: () => [it(ambil("karbo", ["nasi", "nasimerah", "kentang", "roti", "mi", "bihun", "pasta"])), it(ambil("hewani", null, ["bebek", "ayamkulit"]), 0, 2), it(ambil("buah")), lebih && it(ambil("lemak", ["alpukat", "kacangtanah", "kelapa"]))],
      siang: () => [it(ambil("karbo", null, ["roti", "oat", "biskuit"])), it(ambil("hewani")), it(ambil("nabati"), 0, 1), it(ambil("sayur"), 0, 1), it(ambil("buah")), it(ambil("lemak")), lebih && it(ambil("lemak"))],
      malam: () => [it(ambil("karbo", null, ["roti", "oat", "biskuit"])), it(ambil("hewani"), 0, 2), it(ambil("nabati"), 0, 3), it(ambil("sayur")), it(ambil("lemak")), lebih && it(ambil("lemak"))],
      pagi2: () => [it(ambil("karbo", RINGAN)), it(ambil("buah"))], sore2: () => [it(ambil("susu")), it(ambil("buah")), it(ambil("karbo", RINGAN)), lebih && it(ambil("lemak", ["alpukat", "kacangtanah", "kelapa"]))]
    };
    const M = {}; ["siang", "malam", "sarapan", "sebelum", "sebelum2", "setelah", "pagi2", "sore2"].forEach((w) => { if (urut(h, jam).includes(w)) M[w] = (["siang", "malam", "setelah"].includes(w) ? tb(isi[w]()) : w === "sarapan" ? tp(isi[w]()) : isi[w]()).filter(Boolean).filter((x, i, a) => a.findIndex((y) => y.b === x.b) === i); });
    h.makan = urut(h, jam).map((w) => ({ w, isi: M[w] })); return cocok(h);
  }
  /* coba beberapa gilir bahan, ambil yang paling dekat dengan kebutuhan */
  function hari(h, pilih, jam, k) {
    let b = null; for (let i = 0; i < 10; i++) { satu(h, pilih, jam, k + i * 3); const s = sesuai(h), m = Math.max(...Object.values(s).map(Math.abs)); if (!b || m < b.m) b = { m, makan: h.makan, j: h.j }; if (m <= .09) break; }
    h.makan = b.makan; h.j = b.j; return h;
  }
  /* komposisi sehari dalam satuan penukar, cara dietetik baku: sayur, buah, susu, nabati ditetapkan dulu, sisanya karbohidrat, lauk hewani, lemak */
  function komposisi(t) {
    const P = D.PK, s = { sayur: 3, buah: t.K > 380 ? 5 : t.K > 260 ? 4 : 3, susu: 1, nabati: 3 }, sisa = (i, L) => Object.keys(L).reduce((a, k) => a + L[k] * P[k][i], 0), b = (x) => Math.max(0, Math.round(x * 2) / 2);
    s.karbo = b((t.K - sisa(3, s)) / 40); s.hewani = Math.max(1, b((t.P - sisa(1, s)) / 7)); s.lemak = b((t.F - sisa(2, s) - 3 * s.hewani) / 5); return s;
  }
  const PC = { 0: "", 25: "¼", 33: "⅓", 5: "½", 50: "½", 75: "¾" }, angka = (x) => { const r = Math.round(x * 4) / 4, u = Math.floor(r + 1e-9), p = Math.round((r - u) * 100); return (u || !p ? u : "") + (PC[p] || ""); };
  const urt = (i) => { const b = B[i.b], x = i.n * b.ut; return b.id === "santan" ? `${angka(i.n * 8 / 3)} sdm` : (x < .25 ? "¼" : angka(x)) + " " + b.us; };
  const nama = (i) => { const b = B[i.b], o = D.OLAH[i.o]; if (b.id === "nasi" && i.o === "goreng") return "Nasi goreng"; if (b.id === "telur") return i.o === "goreng" ? "Telur dadar" : i.o === "tumis" ? "Telur orak-arik" : "Telur rebus"; return b.n + (o && !["biasa", "segar"].includes(o) ? " " + o : ""); };
  return { W, BAGI, urut, gizi, jumlah, cocok, hari, sesuai, komposisi, urt, nama, angka, langkah, semua };
})();
