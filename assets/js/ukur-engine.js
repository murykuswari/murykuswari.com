/*
 * Mesin hitung "Pengukuran Lengkap" murykuswari.com (fungsi murni, bisa diuji dengan Node).
 * Hanya berisi pengukuran yang BELUM ada di kalkulator lain di situs ini:
 *  1. Somatotipe Heath–Carter & jumlah lipatan kulit
 *  2. Kekuatan maksimal (estimasi 1RM, kekuatan relatif, zona %1RM)
 *  3. Lompatan & daya reaktif (CMJ dari waktu melayang, RSI, rasio CMJ/SJ)
 *  4. Kapasitas intermiten (Yo-Yo IR1/IR2, 30-15 IFT, lari 2,4 km)
 *  5. Beban latihan (sRPE harian, monotoni, strain, ACWR)
 *  6. Status hidrasi pagi (berat jenis urin, warna urin, perubahan BB, haus)
 *  7. Distribusi protein harian
 */
(function (root) {
  const G = 9.81;
  const isNum = (x) => typeof x === "number" && isFinite(x);
  const r = (x, d = 1) => Math.round(x * 10 ** d) / 10 ** d;

  /* ---------- 1. Somatotipe (Carter & Heath 1990) ---------- */
  function somatotipe(i) {
    const { tb, bb, triseps, subskapula, supraspinale, betis, humerus, femur, lenganFleksi, lingkarBetis } = i;
    if (![tb, bb, triseps, subskapula, supraspinale, betis, humerus, femur, lenganFleksi, lingkarBetis].every(isNum)) return null;
    const X = (triseps + subskapula + supraspinale) * (170.18 / tb);
    const endo = -0.7182 + 0.1451 * X - 0.00068 * X * X + 0.0000014 * X * X * X;
    const lenganKoreksi = lenganFleksi - triseps / 10;
    const betisKoreksi = lingkarBetis - betis / 10;
    const meso = 0.858 * humerus + 0.601 * femur + 0.188 * lenganKoreksi + 0.161 * betisKoreksi - 0.131 * tb + 4.5;
    const hwr = tb / Math.cbrt(bb);
    let ekto = hwr >= 40.75 ? 0.732 * hwr - 28.58 : hwr > 38.25 ? 0.463 * hwr - 17.63 : 0.1;
    if (ekto < 0.1) ekto = 0.1;
    const e = Math.max(0.1, endo), m = Math.max(0.1, meso);
    return { endo: r(e), meso: r(m), ekto: r(ekto), hwr: r(hwr, 2), x: r(ekto - e), y: r(2 * m - (e + ekto)), kategori: kategoriSomato(e, m, ekto), X: r(X, 1) };
  }
  function kategoriSomato(e, m, k) {
    const comp = [["endomorf", e], ["mesomorf", m], ["ektomorf", k]].sort((a, b) => b[1] - a[1]);
    const [a, b, c] = comp;
    if (a[1] - c[1] <= 1) return "Sentral (ketiga komponen seimbang)";
    if (a[1] - b[1] <= 0.5) return `${cap(a[0])}–${b[0]} (dua komponen dominan seimbang)`;
    const sisa = b[1] - c[1] <= 0.5 ? "seimbang" : `ke arah ${b[0]}`;
    return `${cap(a[0])} ${sisa}`;
  }
  const cap = (s) => s[0].toUpperCase() + s.slice(1);

  function jumlahLipatan(list) {
    const v = list.filter(isNum);
    return v.length ? { n: v.length, total: r(v.reduce((s, x) => s + x, 0)) } : null;
  }

  /* ---------- 2. Kekuatan maksimal ---------- */
  const STANDAR_KEKUATAN = {
    // rasio 1RM/BB: batas [menengah, lanjut, elite]; indikatif, disarikan dari norma kekuatan umum (NSCA; Rippetoe & Kilgore).
    squat: { n: "Back squat", L: [1.0, 1.5, 2.0], P: [0.75, 1.25, 1.75] },
    bench: { n: "Bench press", L: [0.75, 1.0, 1.5], P: [0.5, 0.75, 1.0] },
    deadlift: { n: "Deadlift", L: [1.25, 1.75, 2.5], P: [1.0, 1.5, 2.0] },
    lain: { n: "Latihan lain", L: null, P: null }
  };
  const ZONA_1RM = [[100, 1, "Kekuatan maksimal"], [95, 2, "Kekuatan maksimal"], [90, 4, "Kekuatan"], [85, 6, "Kekuatan"], [80, 8, "Hipertrofi"], [75, 10, "Hipertrofi"], [70, 12, "Hipertrofi / daya tahan otot"], [65, 15, "Daya tahan otot"], [60, 18, "Daya tahan otot / teknik"]];
  function satuRM(i) {
    const { beban, rep, bb, latihan = "lain", jk = "L" } = i;
    if (!isNum(beban) || !isNum(rep) || rep < 1 || rep > 12) return null;
    const epley = rep === 1 ? beban : beban * (1 + rep / 30);
    const brzycki = rep === 1 ? beban : beban * 36 / (37 - rep);
    const lombardi = beban * Math.pow(rep, 0.1);
    const rata = (epley + brzycki + lombardi) / 3;
    const out = { epley: r(epley), brzycki: r(brzycki), lombardi: r(lombardi), rm: r(rata), andal: rep <= 10 };
    if (isNum(bb) && bb > 0) {
      out.relatif = r(rata / bb, 2);
      const std = (STANDAR_KEKUATAN[latihan] || {})[jk];
      if (std) out.kategori = out.relatif >= std[2] ? "Elite" : out.relatif >= std[1] ? "Lanjut" : out.relatif >= std[0] ? "Menengah" : "Pemula";
    }
    out.zona = ZONA_1RM.map(([p, rp, z]) => ({ persen: p, beban: Math.round(rata * p / 100 / 2.5) * 2.5, rep: rp, zona: z }));
    return out;
  }

  /* ---------- 3. Lompatan & daya reaktif ---------- */
  const tinggiDariMelayang = (ms) => (G * Math.pow(ms / 1000, 2)) / 8 * 100; // cm
  function lompatan(i) {
    const out = {};
    const cmj = isNum(i.cmjCm) ? i.cmjCm : isNum(i.cmjMs) ? tinggiDariMelayang(i.cmjMs) : null;
    if (isNum(cmj)) out.cmj = r(cmj);
    if (isNum(i.sjCm)) out.sj = r(i.sjCm);
    if (out.cmj && out.sj) out.eur = r(out.cmj / out.sj, 2);
    const dj = isNum(i.djCm) ? i.djCm : isNum(i.djMs) ? tinggiDariMelayang(i.djMs) : null;
    if (isNum(dj) && isNum(i.kontakMs) && i.kontakMs > 0) {
      out.dj = r(dj);
      out.rsi = r((dj / 100) / (i.kontakMs / 1000), 2);
      out.rsiKat = out.rsi >= 2.5 ? "Sangat baik" : out.rsi >= 2.0 ? "Baik" : out.rsi >= 1.5 ? "Sedang" : out.rsi >= 1.0 ? "Kurang" : "Rendah";
    }
    return Object.keys(out).length ? out : null;
  }

  /* ---------- 4. Kapasitas intermiten ---------- */
  function vo2Kategori(v, jk) {
    // Indikatif untuk dewasa muda; atlet beregu putra umumnya 55–65, putri 45–55 mL/kg/menit.
    const b = jk === "P" ? [31, 37, 43, 49] : [38, 45, 52, 57];
    return v >= b[3] ? "Unggul" : v >= b[2] ? "Sangat baik" : v >= b[1] ? "Baik" : v >= b[0] ? "Cukup" : "Kurang";
  }
  function intermiten(i) {
    const out = [];
    if (isNum(i.yoyo1)) out.push({ tes: "Yo-Yo IR1", vo2: r(i.yoyo1 * 0.0084 + 36.4), rumus: "jarak × 0,0084 + 36,4 (Bangsbo 2008)" });
    if (isNum(i.yoyo2)) out.push({ tes: "Yo-Yo IR2", vo2: r(i.yoyo2 * 0.0136 + 45.3), rumus: "jarak × 0,0136 + 45,3 (Bangsbo 2008)" });
    if (isNum(i.vift) && isNum(i.usia) && isNum(i.bb)) {
      const g = i.jk === "P" ? 2 : 1;
      const v = 28.3 - 2.15 * g - 0.741 * i.usia - 0.0357 * i.bb + 0.0586 * i.usia * i.vift + 1.03 * i.vift;
      out.push({ tes: "30-15 IFT", vo2: r(v), rumus: "28,3 − 2,15G − 0,741U − 0,0357BB + 0,0586U×VIFT + 1,03VIFT (Buchheit 2008)" });
    }
    if (isNum(i.lari24)) out.push({ tes: "Lari 2,4 km", vo2: r(483 / i.lari24 + 3.5), rumus: "483 ÷ waktu (menit) + 3,5" });
    out.forEach((o) => { o.kategori = vo2Kategori(o.vo2, i.jk); });
    let interval = null;
    if (isNum(i.vift)) {
      interval = [90, 95, 100].map((p) => ({ persen: p, jarak15: Math.round(i.vift / 3.6 * 15 * p / 100), jarak30: Math.round(i.vift / 3.6 * 30 * p / 100) }));
    }
    return out.length || interval ? { hasil: out, interval } : null;
  }

  /* ---------- 5. Beban latihan (Foster 1998, 2001; Gabbett 2016) ---------- */
  function bebanLatihan(i) {
    const hari = (i.hari || []).map((h) => (isNum(h.menit) && isNum(h.rpe) ? h.menit * h.rpe : 0));
    if (hari.length !== 7 || hari.every((x) => x === 0)) return null;
    const total = hari.reduce((s, x) => s + x, 0);
    const rata = total / 7;
    const sd = Math.sqrt(hari.reduce((s, x) => s + (x - rata) ** 2, 0) / 7);
    const monotoni = sd > 0 ? rata / sd : null;
    const strain = monotoni ? total * monotoni : null;
    const out = { harian: hari, total: Math.round(total), rata: Math.round(rata), sd: Math.round(sd), monotoni: monotoni ? r(monotoni, 2) : null, strain: strain ? Math.round(strain) : null };
    out.monotoniKat = monotoni == null ? "Tidak bisa dihitung (beban sama setiap hari)" : monotoni > 2 ? "Tinggi (>2,0): variasikan hari berat dan ringan" : monotoni > 1.5 ? "Sedang (1,5–2,0)" : "Baik (≤1,5)";
    const lalu = (i.mingguLalu || []).filter(isNum);
    if (lalu.length >= 3) {
      const kronis = (total + lalu.slice(0, 3).reduce((s, x) => s + x, 0)) / 4;
      out.kronis = Math.round(kronis);
      out.acwr = kronis > 0 ? r(total / kronis, 2) : null;
      if (out.acwr != null) out.acwrKat = out.acwr > 1.5 ? "Lonjakan beban (>1,5)" : out.acwr >= 0.8 ? "Rentang aman (0,8–1,3)" : "Beban turun (<0,8)";
      if (out.acwr > 1.3 && out.acwr <= 1.5) out.acwrKat = "Waspada (1,3–1,5)";
    }
    return out;
  }

  /* ---------- 6. Status hidrasi pagi (Cheuvront & Kenefick 2016; McDermott 2017) ---------- */
  function hidrasi(i) {
    const tanda = [];
    let ada = 0;
    if (isNum(i.usg)) { ada++; tanda.push({ n: "Berat jenis urin", nilai: i.usg.toFixed(3).replace('.', ','), positif: i.usg > 1.020, ket: i.usg >= 1.030 ? "pekat sekali (≥1,030)" : i.usg > 1.020 ? "pekat (>1,020)" : "normal (≤1,020)" }); }
    if (isNum(i.warna)) { ada++; tanda.push({ n: "Warna urin (skala 1–8)", nilai: String(i.warna), positif: i.warna >= 4, ket: i.warna >= 6 ? "gelap" : i.warna >= 4 ? "agak gelap" : "jernih–kuning muda" }); }
    if (isNum(i.bbPagi) && isNum(i.bbAcuan) && i.bbAcuan > 0) {
      ada++;
      const p = (i.bbAcuan - i.bbPagi) / i.bbAcuan * 100;
      tanda.push({ n: "Perubahan BB pagi", nilai: `${p >= 0 ? "−" : "+"}${String(Math.abs(r(p, 1))).replace('.', ',')}%`, positif: p > 1, ket: p > 1 ? "turun >1% dari BB acuan" : "dalam ±1%", persen: r(p, 1) });
    }
    if (typeof i.haus === "boolean") { ada++; tanda.push({ n: "Rasa haus", nilai: i.haus ? "ya" : "tidak", positif: i.haus, ket: i.haus ? "haus saat bangun" : "tidak haus" }); }
    if (!ada) return null;
    const pos = tanda.filter((t) => t.positif).length;
    let status;
    if (pos === 0) status = ["Terhidrasi baik", "b-normal"];
    else if (pos === 1) status = ["Mungkin kurang cairan", "b-under"];
    else if (pos === 2) status = ["Kemungkinan dehidrasi", "b-over"];
    else status = ["Sangat mungkin dehidrasi", "b-obese"];
    return { tanda, positif: pos, diperiksa: ada, status: status[0], kelas: status[1], anjuranPra: isNum(i.bbPagi) ? [Math.round(5 * i.bbPagi), Math.round(7 * i.bbPagi)] : null };
  }

  /* ---------- 7. Distribusi protein (Schoenfeld & Aragon 2018; Jäger 2017) ---------- */
  const SUMBER_PROTEIN = [["Dada ayam 100 g", 31], ["Ikan 100 g", 20], ["Telur 1 butir", 6], ["Tempe 50 g", 10], ["Tahu 100 g", 8], ["Susu 250 mL", 8], ["Daging sapi 100 g", 26], ["Whey 1 sendok (30 g)", 24]];
  function protein(i) {
    const { bb, gkg, makan, malam } = i;
    if (!isNum(bb) || !isNum(gkg) || !isNum(makan)) return null;
    const total = bb * gkg;
    const perMakanMin = 0.3 * bb, perMakanTarget = 0.4 * bb;
    const malamG = malam ? 40 : 0;
    const sisa = total - malamG;
    const per = sisa / makan;
    const jadwal = Array.from({ length: makan }, (_, k) => ({ ke: k + 1, gram: Math.round(per) }));
    if (malam) jadwal.push({ ke: "Sebelum tidur", gram: malamG });
    return { total: Math.round(total), perMakan: Math.round(per), min: Math.round(perMakanMin), target: Math.round(perMakanTarget), cukup: per >= perMakanMin, jadwal, contoh: SUMBER_PROTEIN.map(([n, g]) => ({ n, g, porsi: r(per / g, 1) })) };
  }

  const UK = { somatotipe, jumlahLipatan, satuRM, lompatan, intermiten, bebanLatihan, hidrasi, protein, tinggiDariMelayang, STANDAR_KEKUATAN, vo2Kategori };
  if (typeof module !== "undefined" && module.exports) module.exports = UK;
  root.UK = UK;
})(typeof window !== "undefined" ? window : globalThis);
