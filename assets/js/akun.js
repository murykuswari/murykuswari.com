/*
 * Dashboard klien (akun.html): menggabungkan semua hasil tersimpan (kalkulator dasar, Pengukuran Lengkap,
 * dan Program Gizi Personal) menjadi grafik perubahan, ringkasan angka terbaru, riwayat, dan kartu profil
 * untuk media sosial (story, feed, persegi, landscape).
 */
document.addEventListener("DOMContentLoaded", async () => {
  const MK = window.MK, PG = window.PG || {};
  const $ = (id) => document.getElementById(id);
  const esc = (s) => MK.esc(String(s == null ? "" : s));
  const fx = (x, d = 1) => Number(x).toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d });
  const st = { j: null, untuk: "", charts: [] };

  let j = null;
  try { j = await window.MKKunci.ambilAkun(); } catch (e) { j = null; }
  if (!j || !j.profil) {
    const kembali = "konsultasi/?kembali=akun.html";
    $("ak-gerbang").innerHTML = `<span class="uk-tier-h">🔑 Khusus anggota (gratis)</span>
      <h2 class="uk-g-h">${j ? "Lengkapi profil Anda" : "Masuk untuk melihat dashboard"}</h2>
      <p>Dashboard menampilkan grafik perubahan berat badan, IMT, lemak tubuh, VO2max, kekuatan, dan beban latihan dari setiap pengukuran yang Anda simpan, serta kartu profil siap posting.</p>
      <div class="uk-aksi"><a class="btn btn-primary" href="${kembali}">${j ? "Lengkapi profil" : "Masuk / daftar gratis"}</a><a class="btn btn-ghost" href="gizi.html">Kalkulator dasar</a></div>`;
    return;
  }
  st.j = j;
  const minta = new URLSearchParams(location.search).get("klien"); if ((j.klienPraktisi || []).some((k) => k.id === minta)) st.untuk = minta;
  $("ak-gerbang").hidden = true; $("ak-app").hidden = false;

  /* ---------- Data ---------- */
  const lokal = () => { try { const d = JSON.parse(localStorage.getItem("mk-ukur-lokal") || "{}"); return d[j.email] || []; } catch (e) { return []; } };
  const num = (v) => { const x = Number(v); return isFinite(x) && v !== "" && v != null && x > 0 ? x : null; };
  function titik() {
    const P = [];
    (st.untuk ? subjek().riwayat || [] : j.riwayat || []).forEach((r) => {
      const i = r.input || {}, g = r.ringkas || {};
      P.push({ t: i.tanggal || String(r.waktu).slice(0, 10), sumber: "Program Gizi Personal", bb: num(i.bb), tb: num(i.tb), lemak: num(g.pct), ffm: num(g.ffm), energi: num(g.energi), ket: [g.energi ? `Energi ${fx(g.energi, 0)} kkal` : "", g.pct ? `lemak ${fx(g.pct)}%` : ""].filter(Boolean).join(", ") });
    });
    const ukur = (j.pengukuran || []).concat(lokal()).filter((u) => (u.klienId || "") === st.untuk);
    ukur.forEach((u) => {
      const d = u.data || {}, a = d.angka || {}, h = d.hasil || {}, inp = d.input || {};
      const p = { t: d.tanggal || String(u.waktu).slice(0, 10), sumber: /^Dasar/.test(u.modul) || d.jenis === "dasar" ? "Kalkulator dasar" : "Pengukuran Lengkap", ket: u.ringkas, modul: u.modul, lokal: u.lokal };
      p.bb = num(a.bb) || num((inp.somato || {}).bb) || num((inp.kekuatan || {}).bb) || num((inp.protein || {}).bb);
      p.tb = num(a.tb) || num((inp.somato || {}).tb);
      p.lemak = num(a.lemak); p.vo2 = num(a.vo2); p.energi = num(a.energi); p.imt = num(a.imt);
      const n = (k) => (h[k] || {}).nilai || {};
      p.rm = num(n("kekuatan").rm); p.cmj = num(n("lompatan").cmj); p.rsi = num(n("lompatan").rsi);
      p.sig3 = num(n("somato").sig3); p.beban = num(n("beban").total);
      const hi = (n("intermiten").hasil || []).map((x) => x.vo2).filter(Boolean);
      if (hi.length) p.vo2 = p.vo2 || Math.max(...hi);
      P.push(p);
    });
    P.forEach((p) => { if (!p.imt && p.bb && p.tb) p.imt = p.bb / Math.pow(p.tb / 100, 2); });
    return P.filter((p) => p.t).sort((a, b) => String(a.t).localeCompare(String(b.t)));
  }
  const seri = (P, k) => P.filter((p) => p[k] != null).map((p) => ({ t: p.t, v: p[k] }));

  /* ---------- Profil ---------- */
  function subjek() {
    if (!st.untuk) return { ...j.profil, foto: j.foto };
    const k = (j.klienPraktisi || []).find((x) => x.id === st.untuk) || {};
    return { ...k, foto: "" };
  }
  function subLabel(s) {
    const c = (PG.CABOR_MAP || {})[s.cabor];
    const usia = PG.usiaDari ? PG.usiaDari(s.tglLahir) : null;
    return [c ? c.n : s.cabor, s.caborLain, usia != null ? usia + " tahun" : "", s.level].filter(Boolean).join(" · ");
  }
  function renderProfil(P) {
    const s = subjek();
    const klien = j.klienPraktisi || [];
    const foto = s.foto ? `<img src="${esc(s.foto)}" alt="">` : `<span>${esc(String(s.nama || "?").trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase())}</span>`;
    $("ak-profil").innerHTML = `<div class="ak-kartu">
        <div class="ak-foto">${foto}</div>
        <div class="ak-id">
          <span class="ak-eyebrow">${st.untuk ? "Klien" : ({ pelatih: "Pelatih", ahligizi: "Dietisien / ahli gizi" })[j.profil.peran] || "Atlet"} · murykuswari.com</span>
          <h2>${esc(s.nama || j.email)}</h2>
          <p>${esc(subLabel(s)) || "&nbsp;"}</p>
          ${klien.length ? `<label class="ak-untuk">Tampilkan data <select id="ak-untuk"><option value="">${esc(j.profil.nama)} (saya)</option>${klien.map((k) => `<option value="${esc(k.id)}"${k.id === st.untuk ? " selected" : ""}>${esc(k.nama)}</option>`).join("")}</select></label>` : ""}
        </div>
        <div class="ak-tombol">
          <button type="button" class="btn btn-primary" id="ak-kartu">Kartu profil untuk posting</button>
          ${j.profil.peran && j.profil.peran !== "atlet" ? '<a class="btn btn-ghost ak-putih" href="klien.html">Klien saya</a><a class="btn btn-ghost ak-putih" href="profil-profesional.html">Profil profesional</a>' : ""}
          ${st.untuk ? `<a class="btn btn-ghost ak-putih" href="pengukuran.html?klien=${encodeURIComponent(st.untuk)}">Ukur klien ini</a>
          <a class="btn btn-ghost ak-putih" href="konsultasi/?klien=${encodeURIComponent(st.untuk)}">Program gizi</a>
          <a class="btn btn-ghost ak-putih" href="pendampingan.html?klien=${encodeURIComponent(st.untuk)}">Pantau harian</a>` : `<a class="btn btn-ghost ak-putih" href="laporan.html">Laporan saya</a>
          <a class="btn btn-ghost ak-putih" href="menu.html">Rancang menu</a>
          <a class="btn btn-ghost ak-putih" href="gizi.html">+ Pengukuran dasar</a>
          <a class="btn btn-ghost ak-putih" href="pengukuran.html">Pengukuran Lengkap</a>
          <a class="btn btn-ghost ak-putih" href="siklus-juara.html#dasbor">Siklus Juara</a>`}
        </div>
      </div>`;
    const sel = $("ak-untuk"); if (sel) sel.onchange = (e) => { st.untuk = e.target.value; render(); };
    $("ak-kartu").onclick = () => kartu(P);
  }

  /* ---------- Angka terbaru ---------- */
  const KPI = [["bb", "Berat badan", "kg", 1, -1], ["imt", "IMT", "", 1, 0], ["lemak", "Lemak tubuh", "%", 1, -1], ["vo2", "VO2max", "mL/kg/mnt", 1, 1], ["rm", "1RM", "kg", 1, 1], ["energi", "Energi", "kkal", 0, 0]];
  function renderKpi(P) {
    const isi = KPI.map(([k, l, u, d, arah]) => {
      const s = seri(P, k); if (!s.length) return "";
      const last = s[s.length - 1].v, first = s[0].v, delta = s.length > 1 ? last - first : null;
      const baik = delta == null || arah === 0 ? "" : delta * arah > 0 ? "naik-baik" : delta * arah < 0 ? "turun-buruk" : "";
      return `<div class="card ak-k"><span>${l}</span><b>${fx(last, d)}<small> ${u}</small></b>${delta != null ? `<em class="${baik}">${delta > 0 ? "▲ +" : delta < 0 ? "▼ −" : "± "}${fx(Math.abs(delta), d)} sejak ${esc(String(s[0].t).slice(0, 10))}</em>` : "<em>1 data</em>"}</div>`;
    }).join("");
    $("ak-kpi").innerHTML = isi + `<div class="card ak-k"><span>Pengukuran tersimpan</span><b>${P.length}</b><em>${P.length ? "terakhir " + esc(String(P[P.length - 1].t).slice(0, 10)) : "belum ada"}</em></div>`;
  }

  /* ---------- Grafik ---------- */
  const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim() || "#0070b8";
  const GRAFIK = [
    ["Berat badan & IMT", [["bb", "Berat badan (kg)", "--blue"], ["imt", "IMT", "--orange", "y2"]]],
    ["Komposisi tubuh", [["lemak", "Lemak tubuh (%)", "--orange"], ["ffm", "Massa bebas lemak (kg)", "--green", "y2"], ["sig3", "Σ3 lipatan (mm)", "--blue", "y2"]]],
    ["Kapasitas aerobik", [["vo2", "VO2max (mL/kg/menit)", "--green"]]],
    ["Kekuatan & daya", [["rm", "1RM (kg)", "--blue"], ["cmj", "CMJ (cm)", "--orange", "y2"], ["rsi", "RSI", "--green", "y2"]]],
    ["Energi & beban latihan", [["energi", "Energi (kkal/hari)", "--orange"], ["beban", "Beban latihan (AU/minggu)", "--blue", "y2"]], "bar"]
  ];
  const PILIH_KEY = "mk-akun-grafik";
  function pilihan() { try { const v = JSON.parse(localStorage.getItem(PILIH_KEY) || "null"); return Array.isArray(v) ? v : null; } catch (e) { return null; } }
  function renderCharts(P) {
    st.charts.forEach((c) => c.destroy()); st.charts = [];
    const ada = GRAFIK.filter(([, ds]) => ds.some(([k]) => seri(P, k).length));
    if (!ada.length) {
      $("ak-charts").innerHTML = `<div class="card ak-kosong"><h3>Belum ada data untuk grafik</h3><p class="note">Isi kalkulator dasar (IMT, % lemak, VO2max, energi) lalu tekan <b>Simpan hasil ke akun</b>. Setiap simpanan menjadi satu titik di grafik, sehingga perubahan Anda terlihat dari waktu ke waktu.</p><a class="btn btn-primary btn-sm" href="gizi.html">Mulai pengukuran dasar</a></div>`;
      return;
    }
    const simpan = pilihan();
    const tampil = ada.filter(([j]) => !simpan || simpan.indexOf(j) >= 0);
    const chips = `<div class="ak-pilih card"><span class="ak-pilih-h">Tampilkan grafik</span><div class="ak-pilih-c">
        <button type="button" class="kp-chip" data-semua aria-pressed="${tampil.length === ada.length}">Semua</button>
        ${ada.map(([j]) => `<button type="button" class="kp-chip" data-j="${esc(j)}" aria-pressed="${tampil.some((t) => t[0] === j)}">${esc(j)}</button>`).join("")}</div></div>`;
    const n = tampil.length;
    $("ak-charts").className = "ak-charts ak-n" + Math.min(n, 5) + (n % 2 && n >= 3 ? " ak-ganjil" : "");
    $("ak-charts").innerHTML = chips + (n ? tampil.map(([judul, ds], i) => {
      const satu = !ds.some(([k]) => seri(P, k).length > 1);
      return `<div class="card ak-ch"><h3>${esc(judul)}</h3><div class="ak-cv"><canvas id="ak-c${i}"></canvas></div>${satu ? '<p class="note ak-satu">Baru 1 data. Simpan pengukuran berikutnya untuk melihat perubahan.</p>' : ""}</div>`;
    }).join("") : '<div class="card ak-kosong"><p class="note">Pilih minimal satu grafik di atas.</p></div>');
    $("ak-charts").querySelector(".ak-pilih").onclick = (e) => {
      const b = e.target.closest("button"); if (!b) return;
      let v = b.hasAttribute("data-semua") ? null : (pilihan() || ada.map((a) => a[0]));
      if (v) { const j = b.dataset.j; v = v.indexOf(j) >= 0 ? v.filter((x) => x !== j) : v.concat([j]); if (ada.every(([a]) => v.indexOf(a) >= 0)) v = null; }
      try { if (v) localStorage.setItem(PILIH_KEY, JSON.stringify(v)); else localStorage.removeItem(PILIH_KEY); } catch (er) { /* abaikan */ }
      renderCharts(P);
    };
    if (!window.Chart) return;
    const ink = css("--ink-2"), line = css("--line");
    tampil.forEach(([, ds, tipe], i) => {
      const tgl = [...new Set(P.filter((p) => ds.some(([k]) => p[k] != null)).map((p) => String(p.t).slice(0, 10)))];
      const pakaiY2 = ds.some((d) => d[3] && seri(P, d[0]).length);
      const sets = ds.filter(([k]) => seri(P, k).length).map(([k, l, c, ax]) => {
        const m = new Map(seri(P, k).map((s) => [String(s.t).slice(0, 10), s.v]));
        return tipe === "bar"
          ? { type: ax ? "line" : "bar", label: l, data: tgl.map((t) => (m.has(t) ? +m.get(t).toFixed(2) : null)), borderColor: css(c), backgroundColor: ax ? css(c) : css(c) + "cc", yAxisID: ax || "y", borderRadius: 8, maxBarThickness: 46, tension: .3, spanGaps: true, pointRadius: 5, borderWidth: ax ? 3 : 0 }
          : { label: l, data: tgl.map((t) => (m.has(t) ? +m.get(t).toFixed(2) : null)), borderColor: css(c), backgroundColor: css(c), yAxisID: ax || "y", tension: .3, spanGaps: true, pointRadius: 5, pointHoverRadius: 7, borderWidth: 3 };
      });
      st.charts.push(new window.Chart($("ak-c" + i), {
        type: tipe === "bar" ? "bar" : "line", data: { labels: tgl, datasets: sets },
        options: { responsive: true, maintainAspectRatio: false, interaction: { mode: "index", intersect: false },
          plugins: { legend: { labels: { color: ink, boxWidth: 12, font: { family: "Outfit", weight: "600" } } }, tooltip: { callbacks: { label: (c) => `${c.dataset.label}: ${fx(c.parsed.y, 1)}` } } },
          scales: { x: { ticks: { color: ink }, grid: { color: line } }, y: { ticks: { color: ink }, grid: { color: line } }, ...(pakaiY2 ? { y2: { position: "right", ticks: { color: ink }, grid: { display: false } } } : {}) } }
      }));
    });
  }

  /* ---------- Riwayat ---------- */
  function renderRiwayat(P) {
    $("ak-jumlah").textContent = `${P.length} catatan`;
    $("ak-riwayat").innerHTML = P.length ? P.slice().reverse().map((p) => `<div class="ak-rw">
        <span class="ak-rw-t">${esc(String(p.t).slice(0, 10))}</span>
        <span class="ak-rw-s ak-s-${p.sumber === "Kalkulator dasar" ? "dasar" : p.sumber === "Pengukuran Lengkap" ? "lengkap" : "program"}">${esc(p.sumber)}${p.lokal ? " · perangkat ini" : ""}</span>
        <span class="ak-rw-k">${esc(p.ket || p.modul || "").replace(/\n/g, "<br>")}</span></div>`).join("")
      : '<p class="note">Belum ada pengukuran tersimpan.</p>';
  }

  /* ---------- Kartu profil ---------- */
  // [kunci, judul, satuan, desimal, arah baik (1 naik, -1 turun, 0 netral), tipe grafik]
  const KARTU_GRAFIK = [
    ["bb", "Berat badan", "kg", 1, 0, "garis"], ["imt", "IMT", "", 1, 0, "garis"], ["lemak", "Lemak tubuh", "%", 1, -1, "garis"],
    ["ffm", "Massa bebas lemak", "kg", 1, 1, "garis"], ["vo2", "VO2max", "mL/kg/mnt", 1, 1, "garis"], ["rm", "Kekuatan 1RM", "kg", 0, 1, "garis"],
    ["cmj", "Lompatan CMJ", "cm", 1, 1, "garis"], ["energi", "Energi harian", "kkal", 0, 0, "batang"], ["beban", "Beban latihan", "AU", 0, 0, "batang"]
  ];
  function kartu(P) {
    const s = subjek();
    const last = (k) => { const x = seri(P, k); return x.length ? x[x.length - 1].v : null; };
    const tiles = [["Berat badan", last("bb") ? fx(last("bb")) + " kg" : null], ["Lemak tubuh", last("lemak") ? fx(last("lemak")) + "%" : null], ["VO2max", last("vo2") ? fx(last("vo2")) : null], ["IMT", last("imt") ? fx(last("imt")) : null], ["1RM", last("rm") ? fx(last("rm"), 0) + " kg" : null]].filter((t) => t[1]).slice(0, 3);
    tiles.push(["Pengukuran", String(P.length)]);
    const c = (PG.CABOR_MAP || {})[s.cabor];
    window.MKKartu.tampilkan({
      nama: s.nama || "Member", eyebrow: "Profil Atlet", sub: subLabel(s), foto: s.foto,
      tiles, tilesPrivat: [["Pengukuran", String(P.length)], ["Cabang", c ? c.n.split(" ")[0] : s.cabor || "-"]],
      seri: seri(P, "bb").map((x) => ({ t: String(x.t).slice(0, 10), bb: x.v })),
      grafik: KARTU_GRAFIK.map(([k, n, u, dd, arah, tipe]) => ({ k, n, u, d: dd, arah, tipe, seri: seri(P, k).map((x) => ({ t: String(x.t).slice(0, 10), v: x.v })) })),
      tanggal: P.length ? String(P[P.length - 1].t).slice(0, 10) : undefined
    });
  }

  function render() { const P = titik(); renderProfil(P); renderKpi(P); renderCharts(P); renderRiwayat(P); }
  render();
});
