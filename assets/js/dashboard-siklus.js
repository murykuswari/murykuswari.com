/*
 * Dashboard pengelola: tampilan Siklus Juara. Berapa pelatih dan atlet yang mendaftar, dan siapa yang benar-benar memakainya.
 * Data dari Apps Script (aksi kons-sj-muat dengan pantau: true, SiklusJuara.gs), hanya untuk email di KONS.ADMIN.
 */
document.addEventListener("DOMContentLoaded", () => {
  const MK = window.MK, S = window.SITE || {}, Chart = window.Chart;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => MK.esc(String(s == null ? "" : s));
  const ENDPOINT = S.programEndpoint || S.otpEndpoint || "";
  const CABANG = {"sepakbola":"Sepak bola","futsal":"Futsal","basket":"Bola basket","voli":"Bola voli","rugby":"Rugbi","tim":"Olahraga tim lain","bulutangkis":"Bulu tangkis","tenis":"Tenis","padel":"Padel","hyrox":"HYROX","tenismeja":"Tenis meja","silat":"Pencak silat","taekwondo":"Taekwondo","karate":"Karate","judo":"Judo dan gulat","tinju":"Tinju","laga":"Bela diri lain","lari":"Lari jarak menengah dan jauh","renang":"Renang 200 m ke atas","sepeda":"Balap sepeda","dayung":"Dayung","triatlon":"Triatlon","tahan":"Daya tahan lain","sprint":"Lari sprint 100–400 m","lompat":"Lompat jauh dan tinggi","cepat":"Kecepatan lain","angkatbesi":"Angkat besi","powerlifting":"Angkat berat (powerlifting)","lempar":"Lempar dan tolak peluru","kuat":"Kekuatan lain","panahan":"Panahan","menembak":"Menembak","panjat":"Panjat tebing","senam":"Senam","kebugaran":"Fisik umum"};
  const PERAN = { pelatih: "Pelatih", atlet: "Atlet", asisten: "Asisten pelatih", pengurus: "Pengurus", "": "Belum lengkap" };
  const st = { token: "", A: [], tautan: null, lengkap: false, tampil: false, charts: {}, demo: false };

  async function api(p) {
    const r = await fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(p), redirect: "follow" });
    if (!r.ok) throw new Error("http");
    return r.json();
  }

  /* ---------- Waktu (WIB) ---------- */
  const wib = (ms) => new Date(ms + 7 * 36e5).toISOString().slice(0, 10);
  const hariIni = () => wib(Date.now());
  const selisih = (t) => t ? Math.round((Date.parse(hariIni()) - Date.parse(String(t).slice(0, 10))) / 864e5) : null;
  const lalu = (t) => { const n = selisih(t); return n == null || isNaN(n) ? "Belum tercatat" : n <= 0 ? "Hari ini" : n === 1 ? "Kemarin" : n + " hari lalu"; };

  /* ---------- Status pemakaian ---------- */
  const aktif7 = (x) => { const n = selisih(x.aktif); return n != null && n < 7; };
  const atletnya = (id) => st.A.filter((x) => x.peran === "atlet" && x.pelatih === id);
  const mulai = (x) => x.peran === "pelatih" ? atletnya(x.id).length > 0 || x.program > 0 : x.peran === "atlet" ? x.program > 0 || x.hari > 0 : x.status === "aktif";
  function status(x) {
    if (x.status === "menunggu") return ["setuju", "Menunggu persetujuan", "ds-tunda"];
    if (x.status === "ditolak") return ["tolak", "Ditolak", ""];
    if (!x.peran) return ["belum", "Pendaftaran belum selesai", "ds-tunda"];
    if (!st.lengkap) return ["", "Terdaftar", ""];
    if (!mulai(x)) return ["belum", x.peran === "pelatih" ? "Belum ada atlet" : "Belum mulai", "ds-tunda"];
    if (aktif7(x)) return ["aktif", "Aktif", "ds-ok"];
    return ["diam", "Tidak aktif", "dj-cek"];
  }

  /* ---------- Muat ---------- */
  window.addEventListener("mk-dash-muat", (e) => { st.token = e.detail.token; muat(); });
  window.addEventListener("mk-dash-jenis", (e) => { st.tampil = e.detail === "siklus"; if (st.tampil && st.A.length) grafik(); });
  st.tampil = !$("dv-siklus").hidden;
  const gagal = (t) => { window.MKTindak.gagal("siklus"); $("ds-ringkas").innerHTML = `<p>${esc(t)}</p><button type="button" class="btn btn-ghost pg-sm" id="ds-ulang">Coba lagi</button>`; $("ds-ulang").onclick = muat; };
  async function muat() {
    if (!st.token || !ENDPOINT) return;
    try {
      const j = await api({ aksi: "kons-sj-muat", token: st.token, pantau: true });
      if (!j.ok) return gagal(j.pesan || "Data Siklus Juara belum bisa dimuat.");
      st.lengkap = !!j.pantau; st.tautan = j.tautan || null; st.sisa = j.sisa || 0; st.grup = j.grup || null;
      // Server lama hanya mengirim daftar orang tanpa data pemakaian.
      st.A = j.pantau ? j.anggota : (j.orang || []).map((o) => ({ id: o.id, status: o.st, vf: o.vf, nama: o.d.name, peran: o.d.role, cabang: o.d.sport, klub: o.d.club, pelatih: o.d.coach, namaPelatih: ((j.orang.find((q) => q.id === o.d.coach) || {}).d || {}).name || "", terdaftar: "", aktif: "" }));
      render();
    } catch (er) { gagal("Data Siklus Juara belum bisa dimuat. Periksa koneksi, lalu coba lagi."); }
  }

  /* ---------- Render ---------- */
  function render() {
    const A = st.A, P = A.filter((x) => x.peran === "pelatih"), T = A.filter((x) => x.peran === "atlet"), n = (l, f) => l.filter(f).length;
    $("dj-n-siklus").innerHTML = `<b>${A.length}</b><small>${P.length} pelatih · ${T.length} atlet</small>`;
    const tanpa = n(T, (x) => !x.pelatih && !x.minta), nanti = n(T, (x) => !x.pelatih && x.minta), tunda = n(T, (x) => x.minta), catat = n(T, (x) => x.hari > 0), belum = n(T, (x) => !mulai(x)), tunggu = A.filter((x) => x.status === "menunggu"), vf = n(P, (x) => !x.vf), kosong = n(P, (x) => !atletnya(x.id).length), putus = n(A, (x) => !x.peran);
    const akt = n(A, aktif7), poin = [];
    if (st.lengkap) {
      if (akt) poin.push(`${akt} dari ${A.length} anggota membuka atau mengisi dasbor dalam 7 hari terakhir.`);
      if (belum) poin.push(`${belum} atlet belum punya program dan belum mencatat latihan.`);
    }
    if (tanpa) poin.push(`${tanpa} atlet belum memilih pelatih.`);
    if (tunda) poin.push(`${tunda} atlet menunggu validasi pelatih yang dipilihnya.`);
    if (kosong) poin.push(`${kosong} pelatih belum punya atlet. Ingatkan untuk menekan Undang atlet di menu Tim.`);
    if (putus) poin.push(`${putus} orang belum menyelesaikan pendaftaran.`);
    if (tunggu.length) poin.push(`${tunggu.length} orang menunggu persetujuan.`);
    if (vf) poin.push(`${vf} pelatih belum diverifikasi.`);
    const ak = n(A, (x) => x.akses === "belum"); if (ak) poin.push(`${ak} anggota yang sudah sah belum menerima konfirmasi akses.`);
    if (st.sisa) poin.push(`Pemakaian ${st.sisa} anggota lama masih dihitung. Tekan Muat ulang.`);
    const judul = !A.length ? "Belum ada yang mendaftar." : !T.length ? `${P.length} pelatih terdaftar, belum ada atlet.` : st.lengkap ? `${P.length} pelatih dan ${T.length} atlet terdaftar. ${catat ? catat + " atlet sudah mencatat latihan." : "Belum ada atlet yang mencatat latihan."}` : `${P.length} pelatih dan ${T.length} atlet terdaftar.`;
    if (!A.length) poin.push("Bagikan poster atau tautan murykuswari.com/siklusjuara. Nama pendaftar langsung muncul di sini.");
    if (!st.lengkap && A.length) poin.push("Data pemakaian belum tersedia karena server perlu diperbarui.");
    $("ds-ringkas").innerHTML = `<span class="note">Ringkasan eksekutif</span><h3>${esc(judul)}</h3>${poin.length ? `<ul>${poin.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}
      <div class="db-info"><a class="btn btn-primary pg-sm" href="siklus-juara.html#dasbor">Buka Siklus Juara</a>${st.tautan ? `<a class="btn btn-ghost pg-sm" href="${esc(st.tautan.sheet)}" target="_blank" rel="noopener">Data di Sheet</a><a class="btn btn-ghost pg-sm" href="${esc(st.tautan.folder)}" target="_blank" rel="noopener">Folder Drive</a>` : ""}${ak ? `<button type="button" class="btn btn-ghost pg-sm" id="ds-akses">Kirim konfirmasi akses (${ak})</button>` : ""}</div>`;
    if (ak) $("ds-akses").onclick = async (e) => {
      const b = e.currentTarget;
      if (!b.dataset.ya) { b.dataset.ya = 1; b.textContent = `Tekan lagi untuk mengirim email ke ${ak} orang`; return; }
      if (st.demo) { MK.toast("Mode contoh tidak mengirim email"); return; }
      b.disabled = true;
      try { const j = await api({ aksi: "kons-sj-tim", token: st.token, sub: "akses" }); if (!j.ok) throw j; MK.toast(`Konfirmasi dikirim ke ${j.terkirim} anggota`); muat(); } catch (er) { b.disabled = false; MK.toast(er.pesan || "Konfirmasi belum terkirim. Coba lagi."); }
    };
    const L = (v) => st.lengkap ? v : "–";
    $("ds-kpi").innerHTML = [
      ["Pelatih", P.length, `${P.length - kosong} sudah punya atlet`, "k1"],
      ["Atlet", T.length, `${T.length - tanpa - nanti} terhubung ke pelatih`, "k6"],
      ["Aktif 7 hari", L(akt), "Membuka atau mengisi dasbor", "k3"],
      ["Punya program", L(n(T, (x) => x.program > 0)), "Atlet dengan program latihan", "k2"],
      ["Sudah mencatat", L(catat), `${T.reduce((a, x) => a + (x.hari || 0), 0)} hari latihan tercatat`, "k4"],
      ["Belum mulai", L(belum), "Atlet yang perlu dihubungi", "k5"]
    ].map(([l, v, s, c], i) => `<button type="button" class="db-k ${c}" data-kartu="${i}" aria-haspopup="dialog"><span>${l}</span><b>${esc(v)}</b><small>${esc(s)}</small><em>${i === 3 ? "Buka program" : i === 4 ? "Buka catatan" : "Lihat daftar"} ›</em></button>`).join("");
    const bar = (l, v, max, s) => `<div class="ds-bar"><span>${esc(l)}${s ? `<br><small>${esc(s)}</small>` : ""}</span><b>${v}</b><i><u style="width:${max ? Math.round(v / max * 100) : 0}%"></u></i></div>`;
    const tahap = [["Mendaftar", T.length], ["Terhubung ke pelatih", T.length - tanpa - nanti]].concat(st.lengkap ? [["Punya program", n(T, (x) => x.program > 0)], ["Mencatat latihan", catat], ["Target disahkan pelatih", n(T, (x) => x.sah > 0)]] : []);
    $("ds-tahap").innerHTML = T.length ? tahap.map(([l, v]) => bar(l, v, T.length)).join("") : '<p class="note">Belum ada atlet.</p>';
    const PL = P.map((p) => ({ p, a: atletnya(p.id) })).sort((x, y) => y.a.length - x.a.length), mx = Math.max(1, ...PL.map((x) => x.a.length));
    $("ds-pelatih").innerHTML = PL.length ? PL.map(({ p, a }) => bar(p.nama, a.length, mx, [p.klub, st.lengkap && a.length ? `${n(a, (x) => x.hari > 0)} dari ${a.length} atlet sudah mencatat` : a.length ? "" : "Belum ada atlet"].filter(Boolean).join(" · "))).join("") : '<p class="note">Belum ada pelatih.</p>';
    daftar(); grup(); penerima();
    // Hanya yang bisa disahkan pengelola: pelatih belum diverifikasi dan pengurus yang menunggu. Asisten disetujui pelatihnya.
    window.MKTindak.siap("siklus", A.filter((x) => x.status !== "ditolak" && ((x.peran === "pelatih" && !x.vf) || (x.peran === "pengurus" && x.status === "menunggu")))
      .map((x) => ({ jenis: "siklus", macam: "sah", nama: x.nama || x.email, ket: [x.peran === "pelatih" ? "Pelatih belum diverifikasi" : "Pengurus menunggu persetujuan", x.klub].filter(Boolean).join(" · "), waktu: x.terdaftar, buka: (asal) => buka(x.id, asal) })));
    if (st.tampil) grafik();
  }
  function grafik() {
    if (!Chart) return;
    const css = getComputedStyle(document.documentElement), tinta = css.getPropertyValue("--muted").trim() || "#5b6b7c", garis = css.getPropertyValue("--line").trim() || "#dde7f1", T = st.A.filter((x) => x.peran === "atlet");
    const buat = (id, c) => { if (st.charts[id]) st.charts[id].destroy(); st.charts[id] = new Chart($(id), c); };
    const f = { family: "Outfit" }, sumbu = (x) => ({ stacked: true, border: { display: false }, grid: { color: x ? "transparent" : garis }, ticks: { color: tinta, font: f, precision: 0 } });
    const H = Array.from({ length: 14 }, (_, i) => wib(Date.now() - (13 - i) * 864e5)), per = (r) => H.map((h) => st.A.filter((x) => x.peran === r && x.terdaftar.slice(0, 10) === h).length);
    const seri = (label, data, w) => ({ label, data, backgroundColor: w, borderRadius: 4, maxBarThickness: 26 });
    buat("ds-hari", { type: "bar", data: { labels: H.map((h) => new Date(h + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "short" })), datasets: [seri("Pelatih", per("pelatih"), "#f05828"), seri("Atlet", per("atlet"), "#2b8fd0")] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: tinta, font: f, boxWidth: 12 } } }, scales: { x: sumbu(1), y: { ...sumbu(0), beginAtZero: true, suggestedMax: 4 } } } });
    const c = {}; T.forEach((x) => { const k = CABANG[x.cabang] || x.cabang || "Belum diisi"; c[k] = (c[k] || 0) + 1; });
    const E = Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 8);
    buat("ds-cabang", { type: "bar", data: { labels: E.map((e) => e[0]), datasets: [{ label: "Atlet", data: E.map((e) => e[1]), backgroundColor: "#2b8fd0", borderRadius: 4, maxBarThickness: 22 }] },
      options: { responsive: true, maintainAspectRatio: false, indexAxis: "y", plugins: { legend: { display: false } }, scales: { x: { ...sumbu(0), beginAtZero: true, suggestedMax: 4 }, y: sumbu(1) } } });
  }

  /* ---------- Grup: pelatih, asisten, dan atletnya ---------- */
  const namaGrup = (c) => (st.grup && st.grup[c.id] && st.grup[c.id].nama) || c.klub || "Tim " + c.nama;
  const tandaAtlet = (a) => a.hari ? ["ds-ok", `${a.hari} hari tercatat`] : a.program ? ["ds-tunda", "Ada program, belum mencatat"] : ["dj-cek", "Belum ada program"];
  const barisAtlet = (a) => { const t = tandaAtlet(a); return `<button type="button" class="ds-ang" data-ds="${esc(a.id)}"><span><strong>${esc(a.nama)}</strong><small>${esc([CABANG[a.cabang], a.minta ? "menunggu validasi " + a.minta : ""].filter(Boolean).join(", "))}</small></span>${st.lengkap ? `<span class="dj-tag ${t[0]}">${t[1]}</span>` : ""}</button>`; };
  function grup() {
    const P = st.A.filter((x) => x.peran === "pelatih").sort((a, b) => atletnya(b.id).length - atletnya(a.id).length), lepas = st.A.filter((x) => x.peran === "atlet" && !P.some((p) => p.id === x.pelatih));
    $("ds-grup").innerHTML = P.map((p) => {
      const a = atletnya(p.id), as = st.A.filter((x) => x.peran === "asisten" && x.pelatih === p.id && x.status === "aktif"), g = (st.grup && st.grup[p.id]) || {};
      return `<section class="ds-g"><h4>${esc(namaGrup(p))}</h4><p class="note">${g.nama ? "" : "Nama grup belum diisi. "}${a.length} atlet, ${a.filter((x) => x.program > 0).length} punya program, ${a.filter((x) => x.hari > 0).length} sudah mencatat.${g.usul ? ` ${g.usul} usulan nama menunggu pelatih.` : ""}</p>
        <button type="button" class="ds-ang" data-ds="${esc(p.id)}"><span><strong>${esc(p.nama)}</strong><small>Pelatih${as.length ? ", asisten " + esc(as.map((x) => x.nama).join(", ")) : ""}</small></span><span class="dj-tag">${p.vf ? "Terverifikasi" : "Belum diverifikasi"}</span></button>
        ${a.map(barisAtlet).join("") || '<p class="note">Belum ada atlet.</p>'}${(g.tim || []).length ? `<p class="note">Tim di dalamnya: ${esc(g.tim.map((t) => `${t.n} (${t.ids.length})`).join(", "))}</p>` : ""}</section>`;
    }).join("") + (lepas.length ? `<section class="ds-g"><h4>Belum bergabung ke grup</h4><p class="note">Belum memilih pelatih, atau masih menunggu validasi pelatihnya.</p>${lepas.map(barisAtlet).join("")}</section>` : "") || '<p class="note">Belum ada pelatih atau atlet.</p>';
  }
  $("ds-grup").addEventListener("click", (e) => { const b = e.target.closest("[data-ds]"); if (b) { e.stopPropagation(); buka(b.dataset.ds, b); } });

  /* ---------- Pesan ke anggota ---------- */
  const TPL = [
    ["Isi jadwal dan latihan", "", "Isi jadwal dan catatan latihan di Siklus Juara", "Mohon lengkapi dasbor Siklus Juara Anda.\n\nUntuk pelatih: isi jadwal latihan (tanggal, jam, dan tempat) dan periksa program tiap atlet.\nUntuk atlet: catat setiap sesi latihan yang dijalankan, yaitu jam mulai, durasi, dan seberapa berat.\n\nCatatan yang lengkap membuat program bisa disesuaikan sampai hari lomba."],
    ["Untuk pelatih: isi jadwal", "pelatih", "Isi jadwal latihan atlet Anda", "Mohon isi jadwal latihan minggu ini: tanggal, jam mulai, tempat, dan atletnya. Buka menu Latihan, lalu Jadwal.\n\nProgram dan rekomendasi sesi sudah tersusun otomatis, dan semuanya bisa Anda ubah."],
    ["Untuk atlet: catat sesi", "belum", "Catat latihan Anda hari ini", "Mohon catat latihan yang sudah Anda jalankan: jam mulai, durasi, dan seberapa berat. Buka menu Catat, cukup beberapa ketukan.\n\nHari yang terlewat masih bisa diisi."],
    ["Untuk atlet: buat program", "tanpa", "Susun program latihan Anda", "Program latihan Anda belum ada. Isi cabang olahraga dan tanggal lomba, lalu rencananya tersusun otomatis. Kalau Anda punya pelatih, minta beliau menyusunnya dari menu Tim."]
  ];
  const tujuan = () => { const k = $("ds-p-ke").value; return st.A.filter((x) => x.peran && x.status !== "ditolak" && (k === "pelatih" ? x.peran === "pelatih" || x.peran === "asisten" : k === "atlet" ? x.peran === "atlet" : k === "belum" ? x.peran === "atlet" && !x.hari : k === "tanpa" ? x.peran === "atlet" && !x.program : x.peran !== "pengurus")); };
  function penerima() { const n = tujuan().length, b = $("ds-p-kirim"); $("ds-p-jml").textContent = `${n} penerima`; delete b.dataset.ya; b.textContent = "Kirim pesan"; b.disabled = !n; }
  function pakai(i) { const t = TPL[i]; $("ds-p-ke").value = t[1]; $("ds-p-judul").value = t[2]; $("ds-p-isi").value = t[3]; $("ds-p-hasil").textContent = ""; $("ds-p-tpl").querySelectorAll("button").forEach((b, k) => b.setAttribute("aria-pressed", k === i)); penerima(); }
  $("ds-p-tpl").innerHTML = TPL.map((t, i) => `<button type="button" class="btn btn-ghost pg-sm" data-i="${i}">${esc(t[0])}</button>`).join("");
  $("ds-p-tpl").addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) pakai(+b.dataset.i); });
  ["ds-p-ke", "ds-p-judul", "ds-p-isi"].forEach((id) => $(id).addEventListener("input", penerima));
  $("ds-p-salin").onclick = async () => { try { await navigator.clipboard.writeText(`*${$("ds-p-judul").value.trim()}*\n\n${$("ds-p-isi").value.trim()}\n\nhttps://murykuswari.com/siklusjuara/`); MK.toast("Pesan disalin"); } catch (e) { MK.toast("Pesan belum tersalin. Pilih teksnya, lalu salin sendiri."); } };
  $("ds-p-kirim").onclick = async () => {
    const b = $("ds-p-kirim"), L = tujuan(), isi = $("ds-p-isi").value.trim(), h = $("ds-p-hasil");
    if (isi.length < 10) { h.textContent = "Tulis isi pesannya dulu."; return; }
    if (!b.dataset.ya) { b.dataset.ya = 1; b.textContent = `Tekan lagi untuk mengirim ke ${L.length} orang`; return; }
    if (st.demo) { penerima(); h.textContent = "Mode contoh tidak mengirim pesan."; return; }
    b.disabled = true; b.textContent = "Mengirim…";
    try { const j = await api({ aksi: "kons-sj-tim", token: st.token, sub: "pesan", semua: true, ids: L.map((x) => x.id), judul: $("ds-p-judul").value.trim(), isi }); if (!j.ok) throw j; penerima(); h.textContent = `Terkirim ke ${j.penerima} anggota, ${j.surel} lewat email.${j.surel < j.penerima ? " Sisanya hanya di dasbor karena mematikan email atau kuota email harian hampir habis." : ""}`; } catch (er) { penerima(); h.textContent = er.pesan || "Pesan belum terkirim. Coba lagi."; }
  };
  pakai(0);

  /* ---------- Program dan catatan satu atlet ---------- */
  const tglI = (d) => /^\d{4}-\d\d-\d\d/.test(d || "") ? new Date(d.slice(0, 10) + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "";
  const LEVEL = { pemula: "Pemula", menengah: "Intermediet", elite: "Pro" }, FOKUS = { penuh: "Lengkap", fisik: "Fisik saja", kuat: "Kekuatan saja" };
  function isiProgram(data) {
    const pl = Object.entries(data.plans || {}).sort((a, b) => (b[1].updated || 0) - (a[1].updated || 0)), or = (q) => `${q.n} (${(PERAN[q.p] || "Anggota").toLowerCase()}), ${tglI(q.w)}`;
    if (!pl.length) return '<p class="note">Belum ada program yang disusun.</p>';
    return pl.map(([id, p]) => {
      const j = (data.jejak || {})[id] || {}, lo = ((data.logs || {})[id] || {}).logs || {}, h = Object.keys(lo).filter((k) => /^\d{4}-\d\d-\d\d$/.test(k)).sort().reverse(), c = (p.comps || [])[0] || {}, ub = Object.values(p.weeks || {}).filter((w) => w && (w.days || w.vol != null || w.int != null)).length, lat = h.filter((d) => lo[d].dur);
      return `<div class="ds-prog"><strong>${esc(p.name || "Program latihan")}</strong><dl class="dj-dl">${[["Cabang", CABANG[p.sport] || p.sport], ["Level dan fokus", `${LEVEL[p.level] || "-"}, ${(FOKUS[p.focus] || "").toLowerCase()}`], ["Mulai", tglI(p.start)], ["Lomba utama", [c.n, tglI(c.d)].filter(Boolean).join(", ")], ["Beban puncak", `${p.hours} jam, ${p.days} hari per minggu`], ["Disusun oleh", j.o ? or(j.o) : "Belum tercatat"], ["Terakhir diubah", j.a ? or(j.a) : p.updated ? tglI(new Date(p.updated).toISOString()) : ""], ["Penyesuaian", ub ? `${ub} minggu diubah dari rencana otomatis` : "Belum ada, masih rencana otomatis"], ["Target", Object.keys(p.tg || {}).length]].filter((q) => q[1] !== "" && q[1] != null).map((q) => `<div><dt>${esc(q[0])}</dt><dd>${esc(q[1])}</dd></div>`).join("")}</dl>
        <b>Latihan yang dijalankan</b>${h.length ? `<p class="note">${lat.length} hari latihan tercatat, total ${String(Math.round(lat.reduce((a, d) => a + (+lo[d].dur || 0), 0) / 6) / 10).replace(".", ",")} jam.</p><div class="ds-tab"><table><thead><tr><th>Tanggal</th><th>Mulai</th><th>Durasi</th><th>RPE</th></tr></thead><tbody>${h.slice(0, 10).map((d) => `<tr><td>${esc(tglI(d))}</td><td>${esc(lo[d].t || "–")}</td><td>${lo[d].dur ? esc(lo[d].dur) + " mnt" : "Tidak latihan"}</td><td>${lo[d].dur ? esc(String(lo[d].rpe || "–").replace(".", ",")) : "–"}</td></tr>`).join("")}</tbody></table></div>${h.length > 10 ? `<p class="note">Menampilkan 10 catatan terbaru dari ${h.length}.</p>` : ""}` : '<p class="note">Belum ada latihan yang dicatat.</p>'}</div>`;
    }).join("");
  }
  async function muatProgram(x) {
    const e = $("ds-program"); if (!e) return;
    try { const j = st.demo ? { ok: true, data: contohProgram(x) } : await api({ aksi: "kons-sj-ruang", token: st.token, pemilik: x.id }); if (!j.ok) throw j; if ($("ds-program") === e) e.innerHTML = isiProgram(j.data) + (Object.keys(j.data.plans || {}).length && !st.demo ? `<div class="db-info"><a class="btn btn-primary pg-sm" href="siklus-juara.html?pantau=${encodeURIComponent(x.id)}#dasbor">Buka program lengkap</a></div>` : ""); } catch (er) { if ($("ds-program") === e) e.innerHTML = `<p class="note">${esc(er.pesan || "Program belum bisa dimuat. Tutup, lalu buka lagi.")}</p>`; }
  }
  const contohProgram = (x) => !x.program ? {} : { plans: { p: { name: x.nama, sport: x.cabang, level: "menengah", focus: "penuh", start: wib(Date.now() - 20 * 864e5), comps: [{ n: "Kejuaraan contoh", d: wib(Date.now() + 90 * 864e5) }], hours: 10, days: 6, weeks: { a: { vol: 60 } }, tg: { a: 1 } } }, jejak: { p: { o: { n: x.namaPelatih, p: "pelatih", w: x.terdaftar }, a: { n: x.namaPelatih, p: "pelatih", w: hariIni() } } }, logs: { p: { logs: Object.fromEntries(Array.from({ length: x.hari }, (_, i) => [wib(Date.now() - (i + 1) * 864e5), { t: "16:0" + i % 6, dur: 70 + i * 3 % 25, rpe: 5 + i % 3 }])) } } };

  /* ---------- Daftar anggota ---------- */
  function tersaring() {
    const q = $("ds-cari").value.trim().toLowerCase(), r = $("ds-peran").value, s = $("ds-status").value;
    return st.A.filter((x) => (!q || [x.nama, x.email, x.klub, x.namaPelatih, x.kota, CABANG[x.cabang]].some((v) => String(v || "").toLowerCase().includes(q))) && (!r || x.peran === r) && (!s || status(x)[0] === s))
      .sort((a, b) => String(b.terdaftar).localeCompare(String(a.terdaftar)));
  }
  const isi = (x) => x.peran === "atlet" ? [x.namaPelatih ? "Pelatih " + x.namaPelatih : x.minta ? "Menunggu validasi " + x.minta : "Belum memilih pelatih", st.lengkap ? `${x.program} program, ${x.hari} hari tercatat` : ""].filter(Boolean).join(" · ") : x.peran === "pelatih" ? `${atletnya(x.id).length} atlet · ${x.vf ? "terverifikasi" : "belum diverifikasi"}` : x.peran === "asisten" ? "Asisten " + (x.namaPelatih || "–") : x.klub || "";
  function daftar() {
    const L = tersaring();
    $("ds-jumlah").textContent = `${L.length} dari ${st.A.length} anggota`;
    $("ds-list").innerHTML = L.length ? L.map((x) => { const s = status(x); return `
      <button type="button" class="dj-row" data-ds="${esc(x.id)}">
        <span class="dj-row-tgl">${esc(x.terdaftar.slice(0, 10))}</span>
        <span class="dj-row-nm"><strong>${esc(x.nama || x.email)}</strong><small>${esc([PERAN[x.peran], x.peran ? CABANG[x.cabang] : "", x.klub].filter(Boolean).join(" · "))}</small></span>
        <span class="dj-row-info">${esc(isi(x))}</span>
        <span class="dj-row-imt">${st.lengkap ? esc(lalu(x.aktif)) + "<small>terakhir aktif</small>" : ""}</span>
        <span class="dj-row-tag"><span class="dj-tag ${s[2]}">${s[1]}</span></span>
      </button>`; }).join("") : `<p class="note">${st.A.length ? "Tidak ada anggota yang cocok dengan filter." : "Belum ada yang mendaftar."}</p>`;
  }
  ["ds-cari", "ds-peran", "ds-status"].forEach((id) => $(id).addEventListener("input", daftar));
  $("ds-list").addEventListener("click", (e) => { const b = e.target.closest("[data-ds]"); if (b) { e.stopPropagation(); buka(b.dataset.ds, b); } });

  /* ---------- Kartu angka: daftar orang di baliknya ---------- */
  const atl = (x) => x.peran === "atlet";
  const KARTU = [
    ["Pelatih", (x) => x.peran === "pelatih", "Ketuk nama pelatih untuk melihat atlet dan programnya.", "Belum ada pelatih yang mendaftar."],
    ["Atlet", atl, "Ketuk nama atlet untuk melihat program dan latihannya.", "Belum ada atlet yang mendaftar."],
    ["Aktif 7 hari", aktif7, "Anggota yang membuka atau mengisi dasbor dalam 7 hari terakhir.", "Belum ada yang membuka dasbor dalam 7 hari terakhir."],
    ["Punya program", (x) => atl(x) && x.program > 0, "Ketuk nama atlet untuk membuka program latihannya.", "Belum ada atlet yang punya program latihan.", 3],
    ["Sudah mencatat", (x) => atl(x) && x.hari > 0, "Ketuk nama atlet untuk melihat latihan yang dijalankan.", "Belum ada atlet yang mencatat latihan.", 2],
    ["Belum mulai", (x) => atl(x) && !mulai(x), "Belum punya program dan belum mencatat latihan. Ketuk nama untuk menghubungi.", "Semua atlet sudah mulai.", 3]
  ];
  const isiKartu = (i) => st.A.filter(KARTU[i][1]).sort((a, b) => i === 0 ? atletnya(b.id).length - atletnya(a.id).length : i === 4 ? b.hari - a.hari : String(b.aktif).localeCompare(String(a.aktif)));
  const tutupModal = (asal) => { $("d-modal").hidden = true; document.body.style.overflow = ""; if (asal && asal.isConnected) asal.focus(); };
  function kartu(i, asal, daftarnya) {
    const [judul, , ket, kosong, tpl] = KARTU[i], L = isiKartu(i);
    if (L.length === 1 && !daftarnya) return buka(L[0].id, asal, i);
    const baris = (x) => { const s = status(x), kiri = [i === 2 || !x.peran ? PERAN[x.peran] : "", CABANG[x.cabang], x.klub].filter(Boolean).join(" · "); return `<button type="button" class="ds-ang" data-ds="${esc(x.id)}"><span><strong>${esc(x.nama || x.email)}</strong><small>${esc(kiri)}</small><small>${esc([isi(x), st.lengkap ? "aktif " + lalu(x.aktif).toLowerCase() : ""].filter(Boolean).join(" · "))}</small></span><span class="dj-tag ${s[2]}">${s[1]}</span></button>`; };
    const perlu = tpl != null && (i === 5 ? L.length : i === 4 ? st.A.some((x) => atl(x) && !x.hari) : st.A.some((x) => atl(x) && !x.program));
    $("d-detail").innerHTML = `<button type="button" class="db-x" id="ds-tutup" aria-label="Tutup">×</button>
      <div class="dj-dhead"><span class="eyebrow">Siklus Juara · ${L.length} orang</span><h2 id="dm-nama">${judul}</h2></div>
      <div class="db-dbody"><p class="note">${L.length ? ket : kosong}</p><div class="ds-gd">${L.map(baris).join("")}</div>
        ${perlu ? `<div class="db-info"><button type="button" class="btn btn-ghost pg-sm" id="ds-ingat">${i === 4 ? "Tulis pesan ke atlet yang belum mencatat" : "Tulis pesan ke atlet yang belum punya program"}</button></div>` : ""}</div>`;
    $("d-detail").querySelectorAll("[data-ds]").forEach((b) => { b.onclick = (e) => { e.stopPropagation(); buka(b.dataset.ds, asal, i); }; });
    if (perlu) $("ds-ingat").onclick = () => { tutupModal(); pakai(tpl); $("ds-p-judul").scrollIntoView({ block: "center" }); $("ds-p-isi").focus({ preventScroll: true }); };
    $("d-modal").hidden = false; $("d-modal").scrollTop = 0; document.body.style.overflow = "hidden"; $("ds-tutup").onclick = () => tutupModal(asal); $("ds-tutup").focus();
  }
  $("ds-kpi").addEventListener("click", (e) => { const b = e.target.closest("[data-kartu]"); if (b) { e.stopPropagation(); kartu(+b.dataset.kartu, b); } });

  /* ---------- Rincian satu anggota ---------- */
  function sapaan(x) {
    const h = `Halo ${x.nama.split(" ")[0]}, terima kasih sudah mendaftar uji coba Siklus Juara. `;
    if (!x.peran) return "Halo, pendaftaran Siklus Juara Anda belum selesai. Lanjutkan di https://murykuswari.com/siklusjuara/ ya. Kalau ada yang membingungkan, balas pesan ini.";
    if (x.peran === "pelatih" && !atletnya(x.id).length) return h + "Langkah berikutnya: buka menu Tim, tekan Undang atlet, lalu kirim tautannya ke atlet Anda. Ada yang bisa saya bantu?";
    if (x.peran === "atlet" && !mulai(x)) return h + "Langkah berikutnya: isi cabang dan tanggal lomba agar program latihannya tersusun, lalu catat latihan pertama. Ada yang membingungkan?";
    return h + "Bagaimana pengalaman Anda sejauh ini? Apa yang membantu, dan apa yang masih membingungkan?";
  }
  function buka(id, asal, dari) {
    const x = st.A.find((a) => a.id === id); if (!x) return;
    const s = status(x), D = [["Status", s[1]], ["Email", x.email], ["WhatsApp", x.wa ? "+" + x.wa : ""], ["Kota", x.kota], ["Cabang", CABANG[x.cabang]], ["Klub atau instansi", x.klub], ["Grup", (c => c ? namaGrup(c) : "")(st.A.find((c) => c.peran === "pelatih" && c.id === (x.peran === "pelatih" ? x.id : x.pelatih)))], ["Pelatih", x.namaPelatih], ["Menunggu validasi", x.minta], ["Terdaftar", x.terdaftar]];
    const U = x.peran === "pelatih" ? [["Terakhir aktif", lalu(x.aktif)], ["Atlet", atletnya(x.id).map((a) => a.nama).join(", ") || "Belum ada"], ["Verifikasi", x.vf ? "Terverifikasi" : "Belum diverifikasi"], ["Konfirmasi akses", { ya: "Sudah dikirim", belum: "Belum dikirim" }[x.akses]], ["Foto profil", x.foto ? "" : "Belum ada"]]
      : x.peran === "atlet" ? [["Terakhir aktif", lalu(x.aktif)], ["Program", x.program], ["Hari latihan tercatat", x.hari], ["Catatan terakhir", x.catatan || "Belum ada"], ["Target", x.target ? `${x.target} target, ${x.sah} disahkan, ${x.tunggu} menunggu` : "Belum ada"]] : [["Terakhir aktif", lalu(x.aktif)]];
    const dl = (r) => `<dl class="dj-dl">${r.filter((q) => q[1] !== "" && q[1] != null).map((q) => `<div><dt>${esc(q[0])}</dt><dd>${esc(q[1])}</dd></div>`).join("")}</dl>`;
    const atur = x.peran === "pelatih" ? [!x.vf, x.vf ? "Batalkan verifikasi" : "Verifikasi pelatih"] : x.peran === "pengurus" ? [x.status !== "aktif", x.status === "aktif" ? "Cabut akses" : "Setujui pengurus"] : null;
    const muda = sapaan(x), pakaiHtml = st.lengkap ? `<h3>Pemakaian</h3>${dl(U)}` : "";
    const progHtml = x.peran === "atlet" ? '<h3>Program dan latihan</h3><div id="ds-program"><p class="note">Memuat program…</p></div>' : x.peran === "pelatih" && atletnya(x.id).length ? `<h3>Atlet dan programnya</h3><div class="ds-gd">${atletnya(x.id).map(barisAtlet).join("")}</div>` : "";
    const kembali = dari != null && !(isiKartu(dari).length === 1 && isiKartu(dari)[0].id === id);
    $("d-detail").innerHTML = `
      <button type="button" class="db-x" id="ds-tutup" aria-label="Tutup">×</button>
      <div class="dj-dhead"><span class="eyebrow">Siklus Juara · ${esc(PERAN[x.peran])}</span>${x.foto ? '<img class="ds-foto" id="ds-foto" alt="" hidden>' : ""}<h2 id="dm-nama">${esc(x.nama || x.email)}</h2></div>
      <div class="db-dbody">
        ${kembali ? `<button type="button" class="btn btn-ghost pg-sm" id="ds-kembali">‹ Kembali ke daftar ${esc(KARTU[dari][0])}</button>` : ""}
        ${dari === 0 || dari === 3 || dari === 4 ? progHtml + pakaiHtml : pakaiHtml + progHtml}<h3>Data anggota</h3>${dl(D)}
        <h3>Tindak lanjut</h3><p class="note">Pesannya sudah terisi sesuai kondisi anggota dan masih bisa Anda ubah sebelum dikirim.</p>
        <div class="db-info">
          ${x.wa ? `<a class="btn btn-primary pg-sm" href="https://wa.me/${esc(x.wa)}?text=${encodeURIComponent(muda)}" target="_blank" rel="noopener">Hubungi lewat WhatsApp</a>` : ""}
          ${x.email ? `<a class="btn btn-ghost pg-sm" href="mailto:${esc(x.email)}?subject=${encodeURIComponent("Uji coba Siklus Juara")}&body=${encodeURIComponent(muda)}">Email</a>` : ""}
          ${/^https:\/\/drive\.google\.com\//.test(x.folder || "") ? `<a class="btn btn-ghost pg-sm" href="${esc(x.folder)}" target="_blank" rel="noopener">Berkas di Drive</a>` : ""}
          ${atur ? `<button type="button" class="btn btn-ghost pg-sm" id="ds-atur">${atur[1]}</button>` : ""}
        </div>
      </div>`;
    if (x.peran === "atlet") muatProgram(x);
    $("d-detail").querySelectorAll(".ds-gd [data-ds]").forEach((b) => { b.onclick = (e) => { e.stopPropagation(); buka(b.dataset.ds, asal, dari); }; });
    if (kembali) $("ds-kembali").onclick = (e) => { e.stopPropagation(); kartu(dari, asal, true); };
    if (x.foto && !st.demo) api({ aksi: "kons-sj-berkas", token: st.token, id: x.foto }).then((j) => { const g = $("ds-foto"); if (j.ok && g && /^image\/(jpeg|png|webp)$/.test(j.tipe)) { g.src = `data:${j.tipe};base64,${j.isi}`; g.alt = "Foto " + x.nama; g.hidden = false; } }).catch(() => {});
    const tutup = () => tutupModal(asal);
    $("d-modal").hidden = false; $("d-modal").scrollTop = 0; document.body.style.overflow = "hidden"; $("ds-tutup").onclick = tutup; $("ds-tutup").focus();
    if (atur) $("ds-atur").onclick = async () => {
      const b = $("ds-atur");
      if (!atur[0] && !b.dataset.ya) { b.dataset.ya = 1; b.textContent = "Tekan lagi untuk " + atur[1].toLowerCase(); return; }
      if (st.demo) { MK.toast("Mode contoh tidak menyimpan perubahan"); return; }
      b.disabled = true;
      try { const j = await api({ aksi: "kons-sj-setujui", token: st.token, id: x.id, ya: atur[0] }); if (!j.ok) throw j; MK.toast(atur[0] ? "Disimpan. Konfirmasi akses dikirim ke anggota." : "Perubahan disimpan"); tutup(); muat(); } catch (er) { b.disabled = false; MK.toast(er.pesan || "Perubahan belum tersimpan. Coba lagi."); }
    };
  }

  /* ---------- CSV ---------- */
  $("ds-csv").addEventListener("click", () => {
    const L = tersaring(); if (!L.length) { MK.toast("Tidak ada data untuk diunduh"); return; }
    const K = [["Terdaftar", (x) => x.terdaftar], ["Nama", (x) => x.nama], ["Peran", (x) => PERAN[x.peran]], ["Status", (x) => status(x)[1]], ["Cabang", (x) => CABANG[x.cabang] || ""], ["Klub", (x) => x.klub], ["Pelatih", (x) => x.namaPelatih], ["Email", (x) => x.email], ["WhatsApp", (x) => x.wa], ["Kota", (x) => x.kota], ["Terakhir aktif", (x) => x.aktif], ["Program", (x) => x.program], ["Hari tercatat", (x) => x.hari], ["Catatan terakhir", (x) => x.catatan], ["Target", (x) => x.target], ["Target disahkan", (x) => x.sah]];
    const q = (v) => { const s = String(v == null ? "" : v); return '"' + (/^[=+\-@]/.test(s) ? "'" + s : s).replace(/"/g, '""') + '"'; };
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + [K.map((k) => q(k[0])).join(",")].concat(L.map((x) => K.map((k) => q(k[1](x))).join(","))).join("\r\n")], { type: "text/csv;charset=utf-8" }));
    a.download = `siklus-juara-anggota-${hariIni()}.csv`; document.body.appendChild(a); a.click(); a.remove();
  });

  /* ---------- Mode contoh (dashboard.html?demo#siklus) ---------- */
  if (new URLSearchParams(location.search).has("demo")) {
    const h = (n) => wib(Date.now() - n * 864e5), y = (id, nama, peran, d, o) => ({ id, nama, peran, status: "aktif", vf: false, cabang: "bulutangkis", klub: "Klub contoh", pelatih: "", namaPelatih: "", wa: "", kota: "Jakarta", email: id + "@contoh.id", folder: "", terdaftar: h(d) + " 09:10:00", aktif: "", program: 0, hari: 0, catatan: "", target: 0, tunggu: 0, sah: 0, ...o });
    const c1 = { pelatih: "c1", namaPelatih: "Rina Wulandari" }, c2 = { pelatih: "c2", namaPelatih: "Dedi Hartono", cabang: "sprint" };
    st.demo = true; st.lengkap = true; st.grup = { c1: { nama: "Garuda Contoh", usul: 1, tim: [{ n: "Tunggal utama", ids: ["a1", "a2"] }] } };
    st.A = [y("c1", "Rina Wulandari", "pelatih", 11, { vf: true, aktif: h(0) }), y("c2", "Dedi Hartono", "pelatih", 8, { cabang: "sprint", aktif: h(3) }), y("c3", "Maya Sari", "pelatih", 2, { cabang: "renang", aktif: h(2) }),
      y("a1", "Bima Pratama", "atlet", 10, { ...c1, aktif: h(0), program: 1, hari: 9, catatan: h(0), target: 3, sah: 2, tunggu: 1 }), y("a2", "Laras Ayu", "atlet", 9, { ...c1, aktif: h(1), program: 1, hari: 6, catatan: h(1), target: 1, sah: 1 }), y("a3", "Yoga Saputra", "atlet", 9, { ...c1, aktif: h(9) }),
      y("a4", "Sari Melati", "atlet", 6, { ...c2, aktif: h(8), program: 1, hari: 2, catatan: h(8) }), y("a5", "Fajar Nugroho", "atlet", 5, { ...c2, aktif: h(4), program: 1 }), y("a6", "Nadia Putri", "atlet", 1, { cabang: "renang", aktif: h(1) }),
      y("s1", "Tono Wijaya", "asisten", 4, { ...c1, status: "menunggu", aktif: h(4) })];
    render();
  }
});
