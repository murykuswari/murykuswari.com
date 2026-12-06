/*
 * Mesin hitung Pendampingan Atlet (pendampingan.html): cek kesiapan harian.
 * Murni perhitungan, tanpa DOM. Data satu atlet: S = { profile: {...}, days: { "YYYY-MM-DD": { m: cekPagi, s: [sesi] } } }.
 *
 * Domain dan bobot skor: kondisi harian 25, pemulihan (nadi/HRV) 20, tidur 15, mental 15, beban 15, hidrasi 10.
 * Zona = yang lebih buruk antara ambang umum dan z-skor terhadap baseline pribadi 28 hari (minimal 7 hari data).
 * Status hari: merah bila sakit/cedera atau ≥2 domain merah; kuning bila 1 merah atau ≥2 kuning; selain itu hijau.
 */
(function () {
  const ok = (x) => x !== null && x !== undefined && isFinite(x);
  const iso = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const today = () => iso(new Date());
  const add = (s, n) => { const [y, m, d] = s.split("-").map(Number); return iso(new Date(y, m - 1, d + n)); };
  const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
  const sd = (a) => { if (a.length < 2) return null; const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
  const rank = { G: 0, Y: 1, R: 2 };
  const worst = (...z) => z.filter(Boolean).sort((a, b) => rank[b] - rank[a])[0] || null;
  const f = (x, d = 0) => (ok(x) ? Number(x).toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d }) : "–");

  // Tujuh pertanyaan kesejahteraan (5 pertama = kondisi harian; 6–7 = kesiapan mental & kecemasan).
  const W = [
    ["Seberapa segar badanmu?", "Sangat lelah", "Sangat segar"],
    ["Bagaimana kualitas tidurmu?", "Tidak bisa tidur", "Sangat nyenyak"],
    ["Bagaimana otot-ototmu?", "Sangat pegal", "Sangat enak"],
    ["Seberapa tenang pikiranmu?", "Sangat stres", "Sangat santai"],
    ["Bagaimana suasana hatimu?", "Mudah marah/sedih", "Sangat positif"],
    ["Seberapa siap mentalmu berlatih/bertanding?", "Tidak siap", "Sangat siap"],
    ["Seberapa tenang kamu terhadap latihan/pertandingan?", "Sangat cemas", "Tenang sekali"]
  ];
  const DN = { well: "Kondisi harian", oto: "Pemulihan (nadi/HRV)", tidur: "Tidur", hid: "Hidrasi", beban: "Beban latihan", psi: "Mental" };
  const ZN = { G: "Hijau", Y: "Kuning", R: "Merah" };
  const JUDUL = { G: "Siap latihan sesuai rencana", Y: "Latihan disesuaikan", R: "Fokus pemulihan, temui staf" };
  const REC = {
    well: { Y: "Kurangi volume latihan 10–20% hari ini; tambah peregangan dan foam rolling 10 menit.", R: "Ganti sesi berat dengan pemulihan aktif. Laporkan bagian yang terasa paling buruk ke pelatih." },
    oto: { Y: "Tubuh belum pulih penuh: hindari sesi intensitas maksimal hari ini.", R: "Nadi/HRV jauh dari biasanya: sesi pemulihan saja. Bila disertai demam atau lemas, temui dokter tim." },
    tidur: { Y: "Tidur siang 20–30 menit sebelum pukul 15.00; layar mati 30 menit sebelum tidur malam.", R: "Kurang tidur berulang: prioritaskan tidur malam ini dan bicarakan jadwal dengan pelatih." },
    hid: { Y: "Minum 500 mL dalam 1 jam ke depan, lalu cek warna urin lagi.", R: "Kurang cairan: minum 500–750 mL dengan sedikit garam/elektrolit sekarang; beri tahu pelatih sebelum latihan." },
    beban: { Y: "Beban naik cepat atau terlalu seragam: selingi hari ringan.", R: "Lonjakan beban: kurangi volume 20–30% beberapa hari dan diskusikan dengan pelatih." },
    psi: { Y: "Latihan napas 4-6 selama 5 menit dan bayangkan rencana pertandingan (imagery) 5 menit.", R: "Kecemasan/kesiapan mental sangat rendah: bicarakan dengan pelatih atau psikolog hari ini; kurangi kafein." }
  };
  const RUJUK = { psi: "psikolog olahraga", hid: "pelatih dan ahli gizi", beban: "pelatih dan ahli gizi", well: "dokter tim", oto: "dokter tim", tidur: "dokter tim" };

  const dayLoad = (S, d) => ((S.days[d] && S.days[d].s) || []).reduce((a, x) => a + (x.rpe || 0) * (x.min || 0), 0);
  function sleepH(m) {
    if (!m || !m.tidur || !m.bangun) return null;
    const [a, b] = m.tidur.split(":").map(Number), [c, e] = m.bangun.split(":").map(Number);
    let h = (c * 60 + e - (a * 60 + b)) / 60; if (h <= 0) h += 24; return h;
  }
  const pagi = (S, k) => (S.days[k] && S.days[k].m) || null;
  function baseVals(S, d, fn) {
    const out = [];
    for (let i = 1; i <= 28; i++) { const k = add(d, -i), m = pagi(S, k); if (!m || m.sick) continue; const v = fn(m, k); if (ok(v)) out.push(v); }
    return out;
  }
  function zScore(v, arr) {
    if (arr.length < 7 || !ok(v)) return null;
    const m = mean(arr); const s = Math.max(sd(arr) || 0, Math.abs(m) * 0.05, 1e-6);
    return (v - m) / s;
  }
  const sum5 = (w) => (w && w.slice(0, 5).every(ok) ? w.slice(0, 5).reduce((a, b) => a + b, 0) : null);

  /** Penilaian satu hari: { st, score, Z: {domain: G|Y|R}, why: {domain: teks}, nBase, sick } atau null. */
  function evalDay(S, d) {
    const m = pagi(S, d); if (!m) return null;
    const P = S.profile || {}, teen = P.age === "remaja";
    const Z = {}, why = {};
    const nBase = baseVals(S, d, () => 1).length;
    // Kondisi harian (5 butir)
    const tot = sum5(m.w);
    if (ok(tot)) {
      const ones = m.w.slice(0, 5).filter((x) => x === 1).length;
      const z = zScore(tot, baseVals(S, d, (x) => sum5(x.w)));
      let zz = ones >= 2 ? "R" : ones === 1 ? "Y" : "G"; if (ok(z)) zz = worst(zz, z < -1 ? "R" : z < -0.5 ? "Y" : "G");
      Z.well = zz; why.well = `Total ${tot}/25` + (ok(z) ? ` · z ${f(z, 1)}` : "") + (ones ? ` · ${ones} jawaban bernilai 1` : "");
    }
    // Pemulihan otonom
    if (ok(m.rhr)) {
      const br = baseVals(S, d, (x) => x.rhr), z = zScore(m.rhr, br);
      let zz = "G"; if (ok(z)) { zz = z > 1 ? "R" : z > 0.5 ? "Y" : "G"; if (m.rhr - mean(br) >= 10) zz = "R"; }
      let t = `Nadi ${m.rhr}` + (br.length ? ` (biasanya ${f(mean(br))})` : "");
      if (ok(m.hrv) && m.hrv > 0) {
        const last = [m.hrv, ...[1, 2, 3, 4, 5, 6].map((i) => (pagi(S, add(d, -i)) || {}).hrv).filter((x) => ok(x) && x > 0)].map(Math.log);
        const hz = zScore(mean(last), baseVals(S, d, (x) => (ok(x.hrv) && x.hrv > 0 ? Math.log(x.hrv) : null)));
        if (ok(hz)) { zz = worst(zz, hz < -1 ? "R" : hz < -0.5 ? "Y" : "G"); t += ` · HRV z ${f(hz, 1)}`; }
      }
      Z.oto = zz; why.oto = t;
    }
    // Tidur
    const h = sleepH(m);
    if (ok(h)) {
      const tgt = teen ? 8 : 7, prev = sleepH(pagi(S, add(d, -1)));
      let zz = h >= tgt ? "G" : h >= tgt - 1 ? "Y" : "R"; if (h < 7 && ok(prev) && prev < 7) zz = "R";
      Z.tidur = zz; why.tidur = `${f(h, 1)} jam (target ≥ ${tgt})`;
    }
    // Hidrasi (Venn WUT: berat badan, urin, haus)
    const hz = []; let wt = 0; const ht = [];
    if (ok(m.urin)) { hz.push(m.urin <= 3 ? "G" : m.urin <= 5 ? "Y" : "R"); if (m.urin >= 6) wt++; ht.push(`Urin ${m.urin}`); }
    if (ok(m.bm)) {
      const prev = [1, 2, 3, 4, 5, 6, 7].map((i) => (pagi(S, add(d, -i)) || {}).bm).filter(ok);
      if (prev.length >= 3) { const ch = (m.bm - mean(prev)) / mean(prev) * 100; hz.push(ch >= -1 ? "G" : ch >= -2 ? "Y" : "R"); if (ch < -1) wt++; ht.push(`BB ${ch > 0 ? "+" : ""}${f(ch, 1)}%`); }
    }
    if (ok(m.haus)) { if (m.haus >= 5) wt++; ht.push(`haus ${m.haus}`); }
    if (hz.length || ok(m.haus)) { hz.push(wt >= 3 ? "R" : wt === 2 ? "Y" : "G"); Z.hid = worst(...hz); why.hid = ht.join(" · ") + ` · tanda WUT ${wt}/3`; }
    // Beban latihan (sRPE)
    const L7 = [0, 1, 2, 3, 4, 5, 6].map((i) => dayLoad(S, add(d, -i))), L28 = [...Array(28)].map((_, i) => dayLoad(S, add(d, -i)));
    const hariSesi = [...Array(28)].filter((_, i) => { const x = S.days[add(d, -i)]; return x && x.s && x.s.length; }).length;
    if (L7.some((x) => x > 0)) {
      const first = Object.keys(S.days).filter((k) => S.days[k].s && S.days[k].s.length).sort()[0];
      const span = first ? Math.min(28, Math.round((Date.parse(d) - Date.parse(first)) / 864e5) + 1) : 0;
      const ac = L7.reduce((a, b) => a + b, 0), ch = span ? L28.reduce((a, b) => a + b, 0) / (span / 7) : 0;
      const acwr = span >= 14 && hariSesi >= 8 && ch > 0 ? ac / ch : null;
      const s7 = sd(L7), mono = s7 ? mean(L7) / s7 : null;
      const zz = []; if (ok(acwr)) zz.push(acwr > 1.5 ? "R" : (acwr > 1.3 || acwr < 0.8) ? "Y" : "G"); if (ok(mono)) zz.push(mono > 2 ? "Y" : "G");
      Z.beban = zz.length ? worst(...zz) : "G";
      why.beban = `7 hari ${f(ac)} AU` + (ok(acwr) ? ` · ACWR ${f(acwr, 2)}` : " · ACWR butuh ≥14 hari data") + (ok(mono) ? ` · monotoni ${f(mono, 1)}` : "");
    }
    // Mental
    if (m.w && ok(m.w[5]) && ok(m.w[6])) {
      const v = m.w[5] + m.w[6], z = zScore(v, baseVals(S, d, (x) => (x.w && ok(x.w[5]) && ok(x.w[6]) ? x.w[5] + x.w[6] : null)));
      let zz = m.w[6] === 1 ? "R" : m.w[6] === 2 ? "Y" : "G"; if (ok(z)) zz = worst(zz, z < -1 ? "R" : z < -0.5 ? "Y" : "G");
      Z.psi = zz; why.psi = `Siap ${m.w[5]}/5 · tenang ${m.w[6]}/5` + (ok(z) ? ` · z ${f(z, 1)}` : "");
    }
    const vals = Object.values(Z), nR = vals.filter((x) => x === "R").length, nY = vals.filter((x) => x === "Y").length;
    const st = m.sick || nR >= 2 ? "R" : (nR === 1 || nY >= 2) ? "Y" : "G";
    const WT = { well: 25, oto: 20, tidur: 15, psi: 15, beban: 15, hid: 10 }, SC = { G: 100, Y: 60, R: 20 };
    let ws = 0, t = 0; for (const k in Z) { ws += WT[k]; t += WT[k] * SC[Z[k]]; }
    return { st, score: ws ? Math.round(t / ws) : null, Z, why, nBase, sick: !!m.sick };
  }

  /** Saran tindakan untuk hari d: [[zona, html], ...]. */
  function saran(S, d, E) {
    E = E || evalDay(S, d); if (!E) return [];
    const R = [];
    if (E.sick) R.push(["R", "<b>Tanda bahaya:</b> atlet melaporkan sakit/cedera. Jangan latihan berat; temui dokter tim atau pelatih sebelum sesi."]);
    for (const k in E.Z) if (E.Z[k] !== "G") R.push([E.Z[k], `<b>${DN[k]}:</b> ${REC[k][E.Z[k]]}`]);
    const y3 = [0, 1, 2].every((i) => { const e = evalDay(S, add(d, -i)); return e && e.st === "Y"; });
    if (y3) R.push(["R", "Sudah 3 hari berturut-turut kuning: dianggap merah. Pelatih perlu meninjau beban minggu ini."]);
    for (const k of Object.keys(DN)) {
      const c = [0, 1, 2, 3, 4, 5, 6].filter((i) => { const e = evalDay(S, add(d, -i)); return e && e.Z[k] === "R"; }).length;
      if (c >= 2) R.push(["R", `<b>${DN[k]}</b> merah ${c} kali dalam 7 hari: rujuk ke ${RUJUK[k]}.`]);
    }
    if (!R.length) R.push(["G", "Semua indikator baik. Lanjutkan rencana latihan, jaga tidur dan makan."]);
    return R;
  }

  /** Pemantauan berat badan untuk cabor kelas berat/estetika (dewasa). Null bila tidak berlaku. */
  function berat(S, d) {
    const P = S.profile || {};
    if (!(P.prof === "kelas" || P.prof === "estetika") || P.age === "remaja") return null;
    const bmAt = (k) => (pagi(S, k) || {}).bm;
    const w1 = [0, 1, 2, 3, 4, 5, 6].map((i) => bmAt(add(d, -i))).filter(ok), w0 = [7, 8, 9, 10, 11, 12, 13].map((i) => bmAt(add(d, -i))).filter(ok);
    const out = { laju: null, kelas: null };
    if (w1.length >= 3 && w0.length >= 3) {
      const r = (mean(w0) - mean(w1)) / mean(w0) * 100;
      out.laju = { r, z: r <= 0.7 ? "G" : r <= 1.4 ? "Y" : "R" };
    }
    const lim = parseFloat(String(P.lim || "").replace(",", ".")), bm = w1[0];
    if (ok(lim) && ok(bm)) {
      const need = bm - lim, pct = need / bm * 100;
      let left = null; if (P.wi) { const [a, b, c] = P.wi.split("-").map(Number); left = Math.round((new Date(a, b - 1, c) - new Date(d)) / 864e5); }
      const wk = ok(left) && left > 0 ? pct / (left / 7) : null;
      out.kelas = { need, pct, left, wk, z: need <= 0 ? "G" : ok(wk) && wk > 1.4 ? "R" : "Y" };
    }
    return out;
  }

  /** Ringkas hasil satu hari untuk disimpan bersama data (dipakai ringkasan eksekutif bulanan di server). */
  function ringkas(S, d) {
    const E = evalDay(S, d); if (!E) return null;
    return { st: E.st, sc: E.score, z: E.Z };
  }

  window.PD = { W, DN, ZN, JUDUL, ok, iso, today, add, mean, sd, f, dayLoad, sleepH, evalDay, saran, berat, ringkas };
})();
