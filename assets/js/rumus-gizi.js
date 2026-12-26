/* Rumus gizi bersama untuk kalkulator cepat, kalkulator lengkap (gizi.html), dan perancang menu. Dewasa saja.
   Lemak: 20% energi, dijaga antara 0,8 dan 1,0 g/kg (ketentuan Dr. Mury Kuswari). Protein 1,5–2,0 g/kg menurut jenis latihan (ACSM 2016; ISSN 2017). Karbohidrat mengisi sisa energi.
   Koefisien aktivitas fisik IOM 2005 dibaca bertahap (interpolasi) supaya tiap menit latihan ikut terhitung. */
window.MKRumus = (function () {
  const jepit = (x, a, b) => Math.min(b, Math.max(a, x)), PA = { L: [1, 1.11, 1.25, 1.48], P: [1, 1.12, 1.27, 1.45] }, TITIK = [1.25, 1.5, 1.75, 2.2];
  function pa(jk, pal) { const c = PA[jk]; if (pal <= TITIK[0]) return 1; for (let i = 1; i < 4; i++) if (pal <= TITIK[i]) return c[i - 1] + (c[i] - c[i - 1]) * (pal - TITIK[i - 1]) / (TITIK[i] - TITIK[i - 1]); return c[3]; }
  /* jenis latihan: nama, pendek, protein g/kg, karbohidrat g/kg (ACSM 2016), warna, urutan kepentingan, MET (fungsi dari MET cabang) */
  const TIPE = {
    libur: { n: "Libur", s: "Libur", p: 1.7, k: [3, 5], c: "#9fb6c9", u: 0, met: null, d: 0, i: 0 },
    pemulihan: { n: "Pemulihan ringan", s: "Pemulihan", p: 1.7, k: [3, 5], c: "#bfe0f5", u: 1, met: () => [2.5, 3, 3.5], d: 30, i: 0 },
    teknik: { n: "Teknik dan taktik", s: "Teknik", p: 1.7, k: [5, 7], c: "#7cc4ee", u: 2, met: (m) => [m[0], (m[0] + m[1]) / 2, m[1]], d: 90, i: 1 },
    beban: { n: "Latihan beban", s: "Beban", p: 2, k: [5, 7], c: "#ffd08a", u: 3, met: () => [3.5, 5, 6], d: 60, i: 1 },
    interval: { n: "Kecepatan dan interval", s: "Interval", p: 1.9, k: [6, 10], c: "#ffa66b", u: 4, met: (m) => [m[1], (m[1] + m[2]) / 2, m[2]], d: 60, i: 1 },
    endurance: { n: "Daya tahan", s: "Daya tahan", p: 1.8, k: [6, 10], c: "#2f8fd0", u: 5, met: () => [6, 8, 9.8], d: 60, i: 1 },
    gim: { n: "Gim atau pertandingan", s: "Gim", p: 1.9, k: [6, 10], c: "#f05828", u: 6, met: (m) => [m[1], m[2], m[2]], d: 90, i: 1 },
    /* kelas kebugaran (kls). MET: Compendium 2024; BodyPump: Rustaden 2020 dan Pfitzinger 1999; Zumba: Luettgen 2012; HYROX: perkiraan dari sirkuit berat dan lari, zona menurut Brandt 2025. m = pola pembagian makan */
    bodypump: { kls: 1, n: "BodyPump", s: "BodyPump", p: 1.9, k: [5, 7], c: "#ffc46b", u: 3, m: "beban", met: () => [3.5, 4.5, 6], d: 60, i: 1 },
    hyrox: { kls: 1, n: "HYROX", s: "HYROX", p: 1.9, k: [6, 10], c: "#f07a3c", u: 5.5, m: "endurance", met: () => [6, 7.5, 9.5], d: 75, i: 2 },
    zumba: { kls: 1, n: "Zumba", s: "Zumba", p: 1.7, k: [5, 7], c: "#6fc7bd", u: 2.5, m: "endurance", met: () => [4.5, 6.5, 8], d: 60, i: 1 },
    hiit: { kls: 1, n: "HIIT atau sirkuit", s: "HIIT", p: 1.9, k: [5, 7], c: "#ffa66b", u: 4, m: "endurance", met: () => [5, 7.5, 9], d: 30, i: 2 },
    spinning: { kls: 1, n: "Sepeda statis (spinning)", s: "Spinning", p: 1.8, k: [6, 10], c: "#5aa9dc", u: 4.5, m: "endurance", met: () => [5, 7, 9], d: 45, i: 1 },
    yoga: { kls: 1, n: "Yoga atau pilates", s: "Yoga", p: 1.7, k: [3, 5], c: "#c9d8a8", u: 1, m: "pemulihan", met: () => [2.3, 2.8, 3.5], d: 60, i: 0 }
  };
  const PRO = { power: [1.8, 2], sprint: [1.8, 2], endurance: [1.7, 1.9], permainan: [1.7, 2], ringan: [1.5, 1.7] };
  const utama = (sesi) => (sesi || []).reduce((a, s) => TIPE[s.t] && TIPE[s.t].u > TIPE[a].u ? s.t : a, "libur");
  const latihan = (sesi) => (sesi || []).filter((s) => TIPE[s.t] && TIPE[s.t].met && s.dur);
  const metSesi = (s, m) => TIPE[s.t].met(m)[s.it];
  /* L = posisi beban 0–1 (mode cepat) */
  function makro({ E, W, kel, dur, L, sesi }) {
    let p, ks; if (sesi) { const a = latihan(sesi); p = Math.max(1.7, ...a.map((s) => TIPE[s.t].p)); ks = a.reduce((x, s) => TIPE[s.t].k[1] > x[1] ? TIPE[s.t].k : x, [3, 5]); const tot = a.reduce((x, s) => x + s.dur, 0); if ((tot > 150 || (a.length > 1 && tot >= 120)) && ks[1] < 10) ks = [6, 10]; if (kel === "ringan") p -= .2; }
    else { const r = PRO[kel] || PRO.permainan; p = r[0] + (r[1] - r[0]) * (L || 0); ks = !dur ? [3, 5] : dur <= 60 ? [5, 7] : [6, 10]; }
    let P = p * W, F = jepit(.2 * E / 9, .8 * W, W), K = (E - 4 * P - 9 * F) / 4;
    if (K > ks[1] * W) { F = Math.min(W, F + (K - ks[1] * W) * 4 / 9); K = (E - 4 * P - 9 * F) / 4; }
    if (K > ks[1] * W) { P = Math.min(2 * W, P + .1 * W); K = (E - 4 * P - 9 * F) / 4; }
    return { P, F, K: Math.max(0, K), ks };
  }
  return { pa, makro, TIPE, utama, latihan, metSesi };
})();
