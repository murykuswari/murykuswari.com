/* Data Saya: satu isian untuk semua kalkulator. Disimpan di perangkat (mk-data); disimpan ke akun hanya bila diminta.
   Kunci isian: jk us bb tb cb dur it ist hrm pinggang leher panggul lemak kpre kpost kmin kurin kdur cooper lomba lv hr nama tujuan.
   MKData.isi, .set({..}), .alat(k, {..}), .tarik(akun), .status(), .hapus(); peristiwa "mk-data" setiap kali berubah. */
window.MKData = (function () {
  const LK = "mk-data", $ = (s, r = document) => r.querySelector(s);
  const baca = () => { try { const d = JSON.parse(localStorage.getItem(LK) || "null"); return d && d.isi ? d : null; } catch (e) { return null; } };
  let S = baca() || { v: 1, w: 0, isi: {}, alat: {} };
  const tulis = () => { try { localStorage.setItem(LK, JSON.stringify(S)); } catch (e) { /* tanpa penyimpanan */ } };
  const BATAS = { us: [8, 90], bb: [25, 250], tb: [100, 230], ist: [35, 110], hrm: [120, 230], pinggang: [40, 200], leher: [20, 70], panggul: [50, 200], lemak: [3, 60], kpre: [25, 250], kpost: [25, 250], kmin: [0, 20000], kurin: [0, 5000], kdur: [5, 720], cooper: [600, 5000] };
  const bersih = (k, v) => { if (v == null || v === "") return null; if (!BATAS[k]) return typeof v === "string" ? v.slice(0, 600) : v; const n = parseFloat(String(v).replace(",", ".")); return isFinite(n) && n >= BATAS[k][0] && n <= BATAS[k][1] ? n : null; };
  const kabar = (dari) => window.dispatchEvent(new CustomEvent("mk-data", { detail: dari || "" }));
  function set(o, dari) { let u = false; Object.entries(o).forEach(([k, v]) => { const x = bersih(k, v); if (x == null) { if (v === "" && k in S.isi) { delete S.isi[k]; u = true; } return; } if (JSON.stringify(S.isi[k]) !== JSON.stringify(x)) { S.isi[k] = x; u = true; } }); if (u) { S.w = Date.now(); tulis(); kabar(dari); } return u; }
  function alat(k, v) { S.alat[k] = { ...v, t: new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10) }; S.w = Date.now(); tulis(); kabar(k); }

  /* ---------- isian tiap halaman ---------- */
  const SPORT_ = { larijauh: "lari", renangjauh: "renang", renangsprint: "cepat", beladiri: "laga", takraw: "tim", hoki: "rugby", golf: "presisi", binaraga: "kuat", gym: "kebugaran", hiit: "kebugaran", catur: "panahan" };
  const sport = (cb) => SPORT_[cb] || cb;
  const KALK = { i: { "g-bb": "bb", "g-tb": "tb", "g-us": "us", "z-us": "us", "z-ist": "ist", "g-cb": "cb", "p-d": "lomba" }, g: { "#g-jk": "jk", "#g-dur": "dur", "#g-it": "it", "#p-lv": "lv", "#p-hr": "hr", "#g-m": "mode" } };
  const PETA = {
    "kalkulator.html": KALK, "index.html": KALK,
    "gizi.html": { i: { "imt-bb": "bb", "en-bb": "bb", "imt-tb": "tb", "en-tb": "tb", "en-usia": "us", "lm-usia": "us", "en-cabor": "cb", "en-dur": "dur", "en-int": "it", "lm-pinggang": "pinggang", "lm-leher": "leher", "lm-panggul": "panggul", "en-lemak": "lemak", "kr-pre": "kpre", "kr-post": "kpost", "kr-minum": "kmin", "kr-urin": "kurin", "kr-dur": "kdur", "pf-hrrest": "ist", "pf-hrmax": "hrm", "pf-jarak": "cooper" }, g: { '[data-share-seg="jk"]': "jk" } },
    "wellness.html": { i: { "sk-usia": "us", "en-usia": "us", "la-usia": "us", "bg-usia": "us", "sk-bb": "bb", "en-bb": "bb", "la-bb": "bb", "bg-bb": "bb", "sk-tb": "tb", "en-tb": "tb", "sk-lp": "pinggang", "la-hr": "ist", "bg-rhr": "ist" }, g: { '[data-share-seg="jk"]': "jk" } },
    "menu.html": { i: { "m-bb": "bb", "m-tb": "tb", "m-us": "us", "m-cb": "cb" }, g: {} },
    "kalkulator-laju-keringat.html": { q: ["kpre", "kpost", "kmin", "kurin", "kdur"], g: {}, i: {} }
  };
  const hal = location.pathname.split("/").pop() || "index.html", P = PETA[hal.replace(/^([a-z-]+)$/, "$1.html")];
  const kolom = () => { if (!P) return []; const o = Object.entries(P.i).map(([i, k]) => [document.getElementById(i), k]).filter((x) => x[0]); if (P.q) document.querySelectorAll("#hitung5 input").forEach((x, i) => o.push([x, P.q[i]])); return o; };
  const grup = () => P ? Object.entries(P.g).flatMap(([s, k]) => [...document.querySelectorAll(s)].map((x) => [x, k])) : [];
  let mengisi = false;
  function pasok() {
    if (!P || !Object.keys(S.isi).length) return; mengisi = true; const lewati = window.MKBuka ? ["cb", "dur", "it", "mode"] : [];
    grup().forEach(([g, k]) => { if (S.isi[k] == null || lewati.includes(k)) return; const b = g.querySelector(`[data-v="${S.isi[k]}"]`); if (b && b.getAttribute("aria-pressed") !== "true") b.click(); });
    const sudah = {}; kolom().forEach(([x, k]) => { const v = S.isi[k]; if (v == null || x === document.activeElement || lewati.includes(k) || String(x.value) === String(v)) return; if (x.tagName === "SELECT" && ![...x.options].some((o) => o.value === String(v))) return; x.value = x.type === "text" && !x.id ? String(v).replace(".", ",") : v; sudah[k] = 1; ["input", "change"].forEach((n) => x.dispatchEvent(new Event(n, { bubbles: true }))); });
    const pc = document.getElementById("p-cb"); if (pc && S.isi.cb && !window.MKBuka) { const v = sport(S.isi.cb); if ([...pc.options].some((o) => o.value === v) && pc.value !== v) { pc.value = v; pc.dispatchEvent(new Event("input", { bubbles: true })); } }
    mengisi = false;
  }
  /* hanya ketikan dan ketukan pengunjung yang dicatat; angka contoh bawaan halaman tidak */
  const catat = (e) => { if (!e.isTrusted || mengisi || !P) return; const x = kolom().find((q) => q[0] === e.target); if (x && set({ [x[1]]: e.target.value }, "halaman")) { lengkapi(); pasok(); } hasilHalaman(); };
  /* setelah berat, tinggi, dan usia diisi sendiri, pilihan lain yang tampil di hasil ikut dicatat */
  const lengkapi = () => { if (P !== KALK || !["bb", "tb", "us"].every((k) => S.isi[k])) return; const o = {}; if (!S.isi.jk) o.jk = $("#g-jk").dataset.v; if (!S.isi.cb) o.cb = $("#g-cb").value; if (S.isi.dur == null) o.dur = +$("#g-dur").dataset.v; if (S.isi.it == null) o.it = +$("#g-it").dataset.v; set(o, "halaman"); };
  const hasilHalaman = () => setTimeout(() => { if (hal.startsWith("wellness") && window.MKWellness && Object.keys(window.MKWellness).length) alat("wellness", { baris: Object.values(window.MKWellness).map((x) => String(x).replace(/&amp;/g, "&")) }); }, 80);
  document.addEventListener("input", catat, true); document.addEventListener("change", catat, true);
  document.addEventListener("click", (e) => { if (!e.isTrusted || mengisi || !P) return; const b = e.target.closest("button[data-v]"); if (!b) return; const g = grup().find((q) => q[0].contains(b)); if (g) setTimeout(() => set({ [g[1]]: ["dur", "it", "hr"].includes(g[1]) ? +b.dataset.v : b.dataset.v }, "halaman"), 0); }, true);
  /* tombol Simpan berarti semua angka yang terlihat memang miliknya */
  document.addEventListener("click", (e) => { if (e.isTrusted && P === KALK && e.target.closest("#k-gizi [data-simpan]")) { const o = {}; kolom().filter((x) => /^g-/.test(x[0].id)).forEach(([x, k]) => { o[k] = x.value; }); o.jk = $("#g-jk").dataset.v; set(o, "halaman"); } }, true);

  /* ---------- akun ---------- */
  const umur = (d) => { const t = new Date(), x = new Date(d + "T00:00"); return isNaN(x) ? null : t.getFullYear() - x.getFullYear() - (t.getMonth() * 100 + t.getDate() < x.getMonth() * 100 + x.getDate() ? 1 : 0); };
  const DARI = { maraton: "larijauh", renang: "renangjauh", sprint: "sprint", pencaksilat: "beladiri", taekwondo: "beladiri", karate: "beladiri", judo: "beladiri", esport: "catur" };
  const bersihLain = () => { try { ["mk-hari", "mk-jadwal", "mk-menu", "mk-kartu", "mk-lap"].forEach((k) => localStorage.removeItem(k)); } catch (e) { /* tanpa penyimpanan */ } };
  function tarik(j) {
    if (!j || !j.email) return; const p = j.profil || {};
    if (S.email && S.email !== j.email) { bersihLain(); S = { v: 1, w: 0, isi: {}, alat: {} }; } /* perangkat dipakai bergantian: data akun lain tidak dicampur */
    S.email = j.email; const L = [...(j.pengukuran || []).filter((u) => !u.klienId && u.data && u.data.isian), ...(j.riwayat || []).filter((u) => u.input && u.input.isian).map((u) => ({ waktu: u.waktu, data: u.input }))].sort((a, b) => String(a.waktu) < String(b.waktu) ? -1 : 1).pop();
    if (L) { const t = Date.parse(String(L.waktu).slice(0, 16).replace(" ", "T")) || 0, baru = t > S.w; S.isi = baru ? { ...S.isi, ...L.data.isian } : { ...L.data.isian, ...S.isi }; S.alat = baru ? { ...S.alat, ...(L.data.alat || {}) } : { ...(L.data.alat || {}), ...S.alat }; S.simpan = L.waktu; if (baru) S.w = t;
      try { [["mk-hari", L.data.hari], ["mk-jadwal", L.data.jad]].forEach(([k, v]) => { if (v && (baru || !localStorage.getItem(k))) localStorage.setItem(k, JSON.stringify(v)); }); } catch (e) { /* tanpa penyimpanan */ } }
    const o = {}; if (p.nama) o.nama = p.nama; if (p.jk) o.jk = p.jk; if (p.tglLahir) { const u = umur(p.tglLahir); if (u) o.us = u; } if (p.cabor && !S.isi.cb) o.cb = DARI[p.cabor] || p.cabor; Object.entries(o).forEach(([k, v]) => { S.isi[k] = v; });
    const uk = (j.pengukuran || []).filter((u) => !u.klienId && !/^Dasar/.test(u.modul || "")).pop(); if (uk) S.alat.ukur = { baris: String(uk.ringkas || "").split("\n").filter(Boolean).slice(0, 12), t: String(uk.waktu).slice(0, 10) };
    tulis(); kabar("akun"); pasok();
  }
  /* persen lemak: hasil ukur alat, atau perkiraan lingkar tubuh (Hodgdon dan Beckett, 1984) */
  function lemak() { const x = S.isi; if (x.lemak) return { v: x.lemak, cara: "hasil pengukuran" }; if (!(x.tb && x.pinggang && x.leher && x.jk) || (x.jk === "P" && !x.panggul)) return null; const a = x.jk === "L" ? x.pinggang - x.leher : x.pinggang + x.panggul - x.leher; if (a <= 0) return null; const v = x.jk === "L" ? 495 / (1.0324 - .19077 * Math.log10(a) + .15456 * Math.log10(x.tb)) - 450 : 495 / (1.29579 - .35004 * Math.log10(a) + .221 * Math.log10(x.tb)) - 450; return v > 2 && v < 65 ? { v: Math.round(v * 10) / 10, cara: "perkiraan dari lingkar tubuh" } : null; }
  /* ---------- kelengkapan ---------- */
  const ada = (...k) => k.every((x) => S.isi[x] != null && S.isi[x] !== "");
  const adaMenu = () => { try { const m = JSON.parse(localStorage.getItem("mk-menu") || "null"); const s = m && (m.st || m); return !!(s && s.hr && s.hr[0] && s.hr[0].makan); } catch (e) { return false; } };
  const adaJad = (k) => { try { return !!localStorage.getItem(k); } catch (e) { return false; } };
  const MODUL = [
    ["gizi", "Kebutuhan gizi", () => ada("jk", "us", "bb", "tb", "cb") && (ada("dur") || adaJad("mk-hari") || adaJad("mk-jadwal"))],
    ["tubuh", "Komposisi tubuh", () => ada("lemak") || (ada("pinggang", "leher", "tb", "jk") && (S.isi.jk === "L" || ada("panggul")))],
    ["zona", "Zona latihan", () => ada("us", "ist")],
    ["cairan", "Kebutuhan cairan", () => ada("kpre", "kpost", "kdur")],
    ["bugar", "Kebugaran", () => ada("us", "jk") && (ada("cooper") || ada("ist"))],
    ["lomba", "Menuju lomba", () => ada("lomba") && S.isi.lomba > new Date().toISOString().slice(0, 10)],
    ["makan", "Kualitas makan", () => !!S.alat.adi],
    ["menu", "Menu harian", adaMenu]
  ];
  const status = () => { const o = MODUL.map(([k, n, f]) => ({ k, n, ok: !!f() })); return { daftar: o, isi: o.filter((x) => x.ok).length, dari: o.length, kurang: o.filter((x) => !x.ok) }; };

  /* ---------- pita penghubung di tiap kalkulator ---------- */
  function pita() {
    if (/^laporan/.test(hal) || /^akun/.test(hal)) return; let a = $("#ds-pita"); if (!a) { a = document.createElement("aside"); a.id = "ds-pita"; a.className = "ds-pita no-print"; a.setAttribute("aria-label", "Data dan laporan saya"); const t = $("main .kx") || $("#hitung5")?.closest("section") || $("#rujukan")?.closest("section") || $("#rujukan"); if (t && !/^(adi|pengukuran)/.test(hal)) t.after(a); else $("main")?.append(a); }
    const s = status(), n = s.kurang.find((x) => x.k !== "gizi") || s.kurang[0];
    a.innerHTML = `<div class="wrap"><div class="ds-in"><div><h2>${s.isi ? "Data Anda sudah tersambung" : "Isi sekali, dipakai semua kalkulator"}</h2><p>${s.isi ? `${s.isi} dari ${s.dari} bagian terisi.${n ? ` Lengkapi ${n.n.toLowerCase()} supaya laporannya lebih rinci.` : " Laporan Anda sudah lengkap."}` : "Berat, tinggi, dan latihan Anda otomatis terisi di kalkulator lain, lalu dirangkum menjadi satu laporan."}</p><div class="ds-ti" role="img" aria-label="${s.isi} dari ${s.dari} bagian terisi">${s.daftar.map((x) => `<i${x.ok ? ' class="on"' : ""}></i>`).join("")}</div></div><div class="ds-ak"><a class="ds-b u" href="${location.pathname.includes("/konsultasi") ? "../" : ""}laporan.html">${s.isi ? "Lihat laporan saya" : "Buat laporan saya"}</a></div></div></div>`;
  }
  let tm; window.addEventListener("mk-data", () => { clearTimeout(tm); tm = setTimeout(pita, 150); });
  const mulai = () => { if (P || /^(adi|menu|pengukuran)/.test(hal)) pita(); pasok(); };
  if (document.readyState === "complete") mulai(); else window.addEventListener("load", mulai);
  /* salinan yang ikut disimpan ke akun */
  const paket = () => { const b = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }, { nama, ...isian } = S.isi; return { isian, alat: S.alat, hari: b("mk-hari"), jad: b("mk-jadwal") }; };
  return { paket, get isi() { return S.isi; }, get data() { return S; }, set, alat, tarik, status, sport, umur, ada, lemak, hapus() { S = { v: 1, w: 0, isi: {}, alat: {}, email: S.email }; bersihLain(); tulis(); kabar("hapus"); }, tersimpan(w) { S.simpan = w; tulis(); } };
})();
