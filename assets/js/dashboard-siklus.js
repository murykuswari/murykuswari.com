/*
 * Dashboard pengelola: tampilan Siklus Juara. Berapa pelatih dan atlet yang mendaftar, dan siapa yang benar-benar memakainya.
 * Data dari Apps Script (aksi kons-sj-muat dengan pantau: true, SiklusJuara.gs), hanya untuk email di KONS.ADMIN.
 */
document.addEventListener("DOMContentLoaded", () => {
  const MK = window.MK, S = window.SITE || {}, Chart = window.Chart;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => MK.esc(String(s == null ? "" : s));
  const ENDPOINT = S.programEndpoint || S.otpEndpoint || "";
  const CABANG = {"sepakbola":"Sepak bola","futsal":"Futsal","basket":"Bola basket","voli":"Bola voli","rugby":"Rugbi","tim":"Olahraga tim lain","bulutangkis":"Bulu tangkis","tenis":"Tenis","tenismeja":"Tenis meja","silat":"Pencak silat","taekwondo":"Taekwondo","karate":"Karate","judo":"Judo dan gulat","tinju":"Tinju","laga":"Bela diri lain","lari":"Lari jarak menengah dan jauh","renang":"Renang 200 m ke atas","sepeda":"Balap sepeda","dayung":"Dayung","triatlon":"Triatlon","tahan":"Daya tahan lain","sprint":"Lari sprint 100–400 m","lompat":"Lompat jauh dan tinggi","cepat":"Kecepatan lain","angkatbesi":"Angkat besi","powerlifting":"Angkat berat (powerlifting)","lempar":"Lempar dan tolak peluru","kuat":"Kekuatan lain","panahan":"Panahan","menembak":"Menembak","panjat":"Panjat tebing","senam":"Senam","kebugaran":"Fisik umum"};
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
  const gagal = (t) => { $("ds-ringkas").innerHTML = `<p>${esc(t)}</p><button type="button" class="btn btn-ghost pg-sm" id="ds-ulang">Coba lagi</button>`; $("ds-ulang").onclick = muat; };
  async function muat() {
    if (!st.token || !ENDPOINT) return;
    try {
      const j = await api({ aksi: "kons-sj-muat", token: st.token, pantau: true });
      if (!j.ok) return gagal(j.pesan || "Data Siklus Juara belum bisa dimuat.");
      st.lengkap = !!j.pantau; st.tautan = j.tautan || null; st.sisa = j.sisa || 0;
      // Server lama hanya mengirim daftar orang tanpa data pemakaian.
      st.A = j.pantau ? j.anggota : (j.orang || []).map((o) => ({ id: o.id, status: o.st, vf: o.vf, nama: o.d.name, peran: o.d.role, cabang: o.d.sport, klub: o.d.club, pelatih: o.d.coach, namaPelatih: ((j.orang.find((q) => q.id === o.d.coach) || {}).d || {}).name || "", terdaftar: "", aktif: "" }));
      render();
    } catch (er) { gagal("Data Siklus Juara belum bisa dimuat. Periksa koneksi, lalu coba lagi."); }
  }

  /* ---------- Render ---------- */
  function render() {
    const A = st.A, P = A.filter((x) => x.peran === "pelatih"), T = A.filter((x) => x.peran === "atlet"), n = (l, f) => l.filter(f).length;
    $("dj-n-siklus").innerHTML = `<b>${A.length}</b><small>${P.length} pelatih · ${T.length} atlet</small>`;
    const tanpa = n(T, (x) => !x.pelatih), catat = n(T, (x) => x.hari > 0), belum = n(T, (x) => !mulai(x)), tunggu = A.filter((x) => x.status === "menunggu"), vf = n(P, (x) => !x.vf), kosong = n(P, (x) => !atletnya(x.id).length), putus = n(A, (x) => !x.peran);
    const akt = n(A, aktif7), poin = [];
    if (st.lengkap) {
      if (akt) poin.push(`${akt} dari ${A.length} anggota membuka atau mengisi dasbor dalam 7 hari terakhir.`);
      if (belum) poin.push(`${belum} atlet belum punya program dan belum mencatat latihan.`);
    }
    if (tanpa) poin.push(`${tanpa} atlet belum memilih pelatih.`);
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
      ["Atlet", T.length, `${T.length - tanpa} terhubung ke pelatih`, "k6"],
      ["Aktif 7 hari", L(akt), "Membuka atau mengisi dasbor", "k3"],
      ["Punya program", L(n(T, (x) => x.program > 0)), "Atlet dengan program latihan", "k2"],
      ["Sudah mencatat", L(catat), `${T.reduce((a, x) => a + (x.hari || 0), 0)} hari latihan tercatat`, "k4"],
      ["Belum mulai", L(belum), "Atlet yang perlu dihubungi", "k5"]
    ].map(([l, v, s, c]) => `<div class="db-k ${c}"><span>${l}</span><b>${esc(v)}</b><small>${esc(s)}</small></div>`).join("");
    const bar = (l, v, max, s) => `<div class="ds-bar"><span>${esc(l)}${s ? `<br><small>${esc(s)}</small>` : ""}</span><b>${v}</b><i><u style="width:${max ? Math.round(v / max * 100) : 0}%"></u></i></div>`;
    const tahap = [["Mendaftar", T.length], ["Terhubung ke pelatih", T.length - tanpa]].concat(st.lengkap ? [["Punya program", n(T, (x) => x.program > 0)], ["Mencatat latihan", catat], ["Target disahkan pelatih", n(T, (x) => x.sah > 0)]] : []);
    $("ds-tahap").innerHTML = T.length ? tahap.map(([l, v]) => bar(l, v, T.length)).join("") : '<p class="note">Belum ada atlet.</p>';
    const PL = P.map((p) => ({ p, a: atletnya(p.id) })).sort((x, y) => y.a.length - x.a.length), mx = Math.max(1, ...PL.map((x) => x.a.length));
    $("ds-pelatih").innerHTML = PL.length ? PL.map(({ p, a }) => bar(p.nama, a.length, mx, [p.klub, st.lengkap && a.length ? `${n(a, (x) => x.hari > 0)} dari ${a.length} atlet sudah mencatat` : a.length ? "" : "Belum ada atlet"].filter(Boolean).join(" · "))).join("") : '<p class="note">Belum ada pelatih.</p>';
    daftar();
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

  /* ---------- Daftar anggota ---------- */
  function tersaring() {
    const q = $("ds-cari").value.trim().toLowerCase(), r = $("ds-peran").value, s = $("ds-status").value;
    return st.A.filter((x) => (!q || [x.nama, x.email, x.klub, x.namaPelatih, x.kota, CABANG[x.cabang]].some((v) => String(v || "").toLowerCase().includes(q))) && (!r || x.peran === r) && (!s || status(x)[0] === s))
      .sort((a, b) => String(b.terdaftar).localeCompare(String(a.terdaftar)));
  }
  const isi = (x) => x.peran === "atlet" ? [x.namaPelatih ? "Pelatih " + x.namaPelatih : "Belum memilih pelatih", st.lengkap ? `${x.program} program, ${x.hari} hari tercatat` : ""].filter(Boolean).join(" · ") : x.peran === "pelatih" ? `${atletnya(x.id).length} atlet · ${x.vf ? "terverifikasi" : "belum diverifikasi"}` : x.peran === "asisten" ? "Asisten " + (x.namaPelatih || "–") : x.klub || "";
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

  /* ---------- Rincian satu anggota ---------- */
  function sapaan(x) {
    const h = `Halo ${x.nama.split(" ")[0]}, terima kasih sudah mendaftar uji coba Siklus Juara. `;
    if (!x.peran) return "Halo, pendaftaran Siklus Juara Anda belum selesai. Lanjutkan di https://murykuswari.com/siklusjuara/ ya. Kalau ada yang membingungkan, balas pesan ini.";
    if (x.peran === "pelatih" && !atletnya(x.id).length) return h + "Langkah berikutnya: buka menu Tim, tekan Undang atlet, lalu kirim tautannya ke atlet Anda. Ada yang bisa saya bantu?";
    if (x.peran === "atlet" && !mulai(x)) return h + "Langkah berikutnya: isi cabang dan tanggal lomba agar program latihannya tersusun, lalu catat latihan pertama. Ada yang membingungkan?";
    return h + "Bagaimana pengalaman Anda sejauh ini? Apa yang membantu, dan apa yang masih membingungkan?";
  }
  function buka(id, asal) {
    const x = st.A.find((a) => a.id === id); if (!x) return;
    const s = status(x), D = [["Status", s[1]], ["Email", x.email], ["WhatsApp", x.wa ? "+" + x.wa : ""], ["Kota", x.kota], ["Cabang", CABANG[x.cabang]], ["Klub atau instansi", x.klub], ["Pelatih", x.namaPelatih], ["Terdaftar", x.terdaftar]];
    const U = x.peran === "pelatih" ? [["Terakhir aktif", lalu(x.aktif)], ["Atlet", atletnya(x.id).map((a) => a.nama).join(", ") || "Belum ada"], ["Verifikasi", x.vf ? "Terverifikasi" : "Belum diverifikasi"], ["Konfirmasi akses", { ya: "Sudah dikirim", belum: "Belum dikirim" }[x.akses]], ["Foto profil", x.foto ? "" : "Belum ada"]]
      : x.peran === "atlet" ? [["Terakhir aktif", lalu(x.aktif)], ["Program", x.program], ["Hari latihan tercatat", x.hari], ["Catatan terakhir", x.catatan || "Belum ada"], ["Target", x.target ? `${x.target} target, ${x.sah} disahkan, ${x.tunggu} menunggu` : "Belum ada"]] : [["Terakhir aktif", lalu(x.aktif)]];
    const dl = (r) => `<dl class="dj-dl">${r.filter((q) => q[1] !== "" && q[1] != null).map((q) => `<div><dt>${esc(q[0])}</dt><dd>${esc(q[1])}</dd></div>`).join("")}</dl>`;
    const atur = x.peran === "pelatih" ? [!x.vf, x.vf ? "Batalkan verifikasi" : "Verifikasi pelatih"] : x.peran === "pengurus" ? [x.status !== "aktif", x.status === "aktif" ? "Cabut akses" : "Setujui pengurus"] : null;
    const muda = sapaan(x);
    $("d-detail").innerHTML = `
      <button type="button" class="db-x" id="ds-tutup" aria-label="Tutup">×</button>
      <div class="dj-dhead"><span class="eyebrow">Siklus Juara · ${esc(PERAN[x.peran])}</span>${x.foto ? '<img class="ds-foto" id="ds-foto" alt="" hidden>' : ""}<h2 id="dm-nama">${esc(x.nama || x.email)}</h2></div>
      <div class="db-dbody">
        ${st.lengkap ? `<h3>Pemakaian</h3>${dl(U)}` : ""}<h3>Data anggota</h3>${dl(D)}
        <h3>Tindak lanjut</h3><p class="note">Pesannya sudah terisi sesuai kondisi anggota dan masih bisa Anda ubah sebelum dikirim.</p>
        <div class="db-info">
          ${x.wa ? `<a class="btn btn-primary pg-sm" href="https://wa.me/${esc(x.wa)}?text=${encodeURIComponent(muda)}" target="_blank" rel="noopener">Hubungi lewat WhatsApp</a>` : ""}
          ${x.email ? `<a class="btn btn-ghost pg-sm" href="mailto:${esc(x.email)}?subject=${encodeURIComponent("Uji coba Siklus Juara")}&body=${encodeURIComponent(muda)}">Email</a>` : ""}
          ${/^https:\/\/drive\.google\.com\//.test(x.folder || "") ? `<a class="btn btn-ghost pg-sm" href="${esc(x.folder)}" target="_blank" rel="noopener">Berkas di Drive</a>` : ""}
          ${atur ? `<button type="button" class="btn btn-ghost pg-sm" id="ds-atur">${atur[1]}</button>` : ""}
        </div>
      </div>`;
    if (x.foto && !st.demo) api({ aksi: "kons-sj-berkas", token: st.token, id: x.foto }).then((j) => { const g = $("ds-foto"); if (j.ok && g && /^image\/(jpeg|png|webp)$/.test(j.tipe)) { g.src = `data:${j.tipe};base64,${j.isi}`; g.alt = "Foto " + x.nama; g.hidden = false; } }).catch(() => {});
    const tutup = () => { $("d-modal").hidden = true; document.body.style.overflow = ""; if (asal && asal.isConnected) asal.focus(); };
    $("d-modal").hidden = false; document.body.style.overflow = "hidden"; $("ds-tutup").onclick = tutup; $("ds-tutup").focus();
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
    st.demo = true; st.lengkap = true;
    st.A = [y("c1", "Rina Wulandari", "pelatih", 11, { vf: true, aktif: h(0) }), y("c2", "Dedi Hartono", "pelatih", 8, { cabang: "sprint", aktif: h(3) }), y("c3", "Maya Sari", "pelatih", 2, { cabang: "renang", aktif: h(2) }),
      y("a1", "Bima Pratama", "atlet", 10, { ...c1, aktif: h(0), program: 1, hari: 9, catatan: h(0), target: 3, sah: 2, tunggu: 1 }), y("a2", "Laras Ayu", "atlet", 9, { ...c1, aktif: h(1), program: 1, hari: 6, catatan: h(1), target: 1, sah: 1 }), y("a3", "Yoga Saputra", "atlet", 9, { ...c1, aktif: h(9) }),
      y("a4", "Sari Melati", "atlet", 6, { ...c2, aktif: h(8), program: 1, hari: 2, catatan: h(8) }), y("a5", "Fajar Nugroho", "atlet", 5, { ...c2, aktif: h(4), program: 1 }), y("a6", "Nadia Putri", "atlet", 1, { cabang: "renang", aktif: h(1) }),
      y("s1", "Tono Wijaya", "asisten", 4, { ...c1, status: "menunggu", aktif: h(4) })];
    render();
  }
});
