/* Komponen bersama: header, footer, tema, helper data kegiatan. */
(function () {
  const S = window.SITE || {};

  const ICON = {
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    sun: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.2-.3-.3-.6-.4zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M8 4h8v5a4 4 0 0 1-8 0V4zM8 6H4a3 3 0 0 0 4 4M16 6h4a3 3 0 0 1-4 4M12 13v4M8 21h8M9 17h6"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M20.8 8.6a5 5 0 0 0-8.8-3.2 5 5 0 0 0-8.8 3.2c0 5.4 8.8 11 8.8 11s8.8-5.6 8.8-11z"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5zM4 19a2 2 0 0 1 2-2h13"/></svg>',
    run: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="14" cy="4" r="2"/><path d="M6 21l3-6 3 2v5M9 15l2-6 4 2 3-1M11 9 8 8l-3 3"/></svg>'
  };
  const KAT_ICON = { Internasional: "globe", Media: "mic", Narasumber: "mic", Pengabdian: "heart", Mengajar: "book", Penghargaan: "trophy", "Pendampingan Atlet": "run" };

  const NAV = [
    ["kalkulator.html", "Kalkulator"],
    ["profil.html", "Profil"],
    ["layanan.html", "Layanan"],
    ["publikasi.html", "Riset"],
    ["insight.html", "Artikel"],
    ["berita.html", "Media"],
    ["siklus-juara.html", "Siklus Juara"],
    ...(S.academy ? [["academy.html", "Academy"]] : []), ["kontak.html", "Kontak"],
    [({"hidrasi-olahraga-laju-keringat.html":"athlete-sweat-rate.html","pusat-belajar.html":"learning.html","durasi-tele-exercise.html":"workplace-tele-exercise.html","layanan.html":"services.html","publikasi.html":"research.html","pembicara.html":"speaking.html"})[location.pathname.split("/").pop()] || "en.html", "EN"]
  ];

  // Masa gratis layanan digital (SITE.gratis di config.js). GRATIS berisi tanggal akhirnya, atau "" di luar masa itu.
  const GRATIS = (() => {
    const g = S.gratis; if (!g) return "";
    const now = Date.now(), a = Date.parse(g.mulai + "T00:00:00+07:00"), b = Date.parse(g.sampai + "T23:59:59+07:00");
    return now >= a && now <= b ? new Date(b).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" }) : "";
  })();
  function tampilGratis() {
    if (!GRATIS) return;
    document.querySelectorAll("[data-gratis]").forEach((e) => { e.textContent = e.dataset.gratis.replace("{s}", GRATIS); });
    if (![...(S.academy ? ["toko.html", "membership.html", "academy.html", "premium.html", "masterclass.html"] : []), "index.html", "kalkulator.html", "menu.html", "laporan.html", "contoh-gizi.html", "layanan.html", "pengukuran.html", "pendampingan.html", "gizi.html", "adi.html", "wellness.html", "konsultasi/"].includes(currentPage())) return;
    const h = document.getElementById("site-header"), d = document.createElement("div"); if (!h) return;
    d.className = "gr-bar no-print"; d.setAttribute("role", "note");
    d.innerHTML = `<div class="wrap"><p><b>Gratis sampai ${GRATIS}.</b> Semua layanan digital untuk yang terdaftar, kecuali konsultasi langsung dengan ahli.</p>${currentPage() === "konsultasi/" ? "" : '<a href="kalkulator.html#akun">Daftar</a>'}</div>`;
    h.after(d);
  }

  // Academy disimpan (SITE.academy di config.js): bagian bertanda data-academy tampil hanya bila true.
  function tampilAcademy() {
    if (S.academy) { document.querySelectorAll("[data-academy]").forEach((e) => { e.hidden = false; }); return; }
    if (!["academy.html", "premium.html", "masterclass.html", "membership.html", "international-academy.html", "learning.html", "pusat-belajar.html", "institusi.html", "toko.html"].includes(currentPage())) return;
    const m = document.createElement("meta"); m.name = "robots"; m.content = "noindex"; document.head.append(m);
    document.querySelectorAll("#paket, a[href*='#paket']").forEach((e) => { e.hidden = true; });
    const h = document.getElementById("site-header"), d = document.createElement("div"), en = document.documentElement.lang === "en"; if (!h) return;
    d.className = "gr-bar no-print"; d.setAttribute("role", "note");
    d.innerHTML = en ? '<div class="wrap"><p><b>The Academy is being prepared.</b> New enrolment is paused. Existing participants can still sign in.</p><a href="kalkulator.html">Try the calculators</a></div>'
      : '<div class="wrap"><p><b>Academy sedang disiapkan.</b> Pendaftaran baru ditutup sementara. Peserta lama tetap bisa masuk.</p><a href="kalkulator.html">Coba kalkulator</a></div>';
    h.after(d);
  }

  // Ajakan mencoba kalkulator di akhir artikel dan newsletter, sesuai topiknya.
  function ajakKalkulator() {
    const p = currentPage(), m = document.querySelector("main.ten, main.mk"); if (!m || document.documentElement.lang === "en") return;
    const art = m.classList.contains("ten") || [...document.querySelectorAll('script[type="application/ld+json"]')].some((s) => /"@type":\s*"Article"/.test(s.textContent)); if (!art) return;
    const per = /periodisasi\.html|cedera|intensitas|tidur|aktivitas|tele/.test(p), d = document.createElement("div"); d.className = "wrap";
    d.innerHTML = per ? '<aside class="kbx b"><h2>Kapan latihan berat, kapan ringan?</h2><p>Masukkan tanggal lomba. Fase latihannya langsung tersusun, gratis dan tanpa daftar.</p><a href="kalkulator.html#periodisasi">Coba kalkulator periodisasi</a></aside>'
      : '<aside class="kbx o"><h2>Berapa kebutuhan gizi Anda di hari latihan?</h2><p>Isi enam data. Energi, karbohidrat, protein, dan lemak langsung keluar, gratis dan tanpa daftar.</p><a href="kalkulator.html#gizi">Coba kalkulator gizi atlet</a></aside>';
    m.append(d);
  }

  function currentPage() {
    if (/^\/konsultasi\/?/.test(location.pathname)) return "konsultasi/";
    const p = location.pathname.split("/").pop() || "index.html";
    return p === "" ? "index.html" : p;
  }

  // Menu Masuk: klien (konsultasi/), daftar klien baru (pendaftaran/), dan admin (dashboard.html).
  function menuAkun() {
    let email = "";
    try {
      const a = JSON.parse(sessionStorage.getItem("mk-program-sesi") || "null"), b = JSON.parse(localStorage.getItem("mk-ingat") || "null");
      if (a && a.sampai > Date.now()) email = a.email || ""; else if (b && b.sampai > Date.now()) email = b.email || "";
    } catch (e) { /* penyimpanan diblokir */ }
    const label = email ? "Akun saya" : "Masuk";
    return `<details class="nav-akun">
            <summary>${ICON.user || ""}<span>${label}</span></summary>
            <div class="nav-akun-menu">
              ${email ? `<p class="nav-akun-who">Masuk sebagai<br><b>${email.replace(/[<>&"]/g, "")}</b></p>` : ""}
              ${email ? `<a href="akun.html"><b>Dashboard saya</b><small>Grafik perkembangan &amp; kartu profil untuk posting</small></a>` : ""}
              <a href="klien.html"><b>Pelatih &amp; ahli gizi</b><small>Bawa atlet atau klien Anda, susun program, dan pantau</small></a>
              <a href="siklus-juara.html#dasbor"><b>Siklus Juara</b><small>Program latihan, catatan, dan tim · atlet, pelatih, asisten, pengurus</small></a>
              ${email ? "" : `<a href="kalkulator.html#akun"><b>Buat akun gratis</b><small>Cukup email, tanpa kata sandi</small></a>`}
              <a href="konsultasi/"><b>Masuk sebagai klien</b><small>Atlet atau individu</small></a>
              <a href="pengukuran.html"><b>Pengukuran Lengkap</b><small>Profil performa lengkap untuk klien terdaftar</small></a>
              <a href="pendampingan.html"><b>Pendampingan Atlet</b><small>Cek kesiapan harian atlet · ${GRATIS ? "gratis sampai " + GRATIS : "langganan Rp75.000/bulan"}</small></a>
              <a href="pendaftaran/"><b>Daftar klien baru</b><small>Belum punya akun? Daftar konsultasi Atlet atau Wellness Korporat</small></a>
              <a href="dashboard.html"><b>Masuk sebagai admin</b><small>Dashboard pengelola</small></a>
            </div>
          </details>`;
  }

  function renderHeader() {
    const el = document.getElementById("site-header");
    if (!el) return;
    const cur = currentPage();
    if(document.documentElement.lang==="en"){
      el.className="site-header";
      el.innerHTML=`<div class="wrap"><a class="brand" href="en.html"><img class="brand-logo" src="assets/img/logo-mk.svg" alt="" width="40" height="40">Mury Kuswari</a><button class="menu-toggle" aria-label="Menu" aria-expanded="false">${ICON.menu}</button><nav class="nav" aria-label="Primary"><a href="en.html">Profile</a>${S.academy ? '<a href="learning.html">Learn</a>' : ""}<a href="research.html">Research</a><a href="services.html">Services</a><a href="speaking.html">Speaking</a><a href="${({"athlete-sweat-rate.html":"hidrasi-olahraga-laju-keringat.html","learning.html":"pusat-belajar.html","workplace-tele-exercise.html":"durasi-tele-exercise.html","services.html":"layanan.html","research.html":"publikasi.html","speaking.html":"pembicara.html"})[cur] || "index.html"}">ID</a><a class="btn btn-primary btn-sm" href="mailto:mury@esaunggul.ac.id">Contact</a></nav></div>`;
      const button=el.querySelector("button");
      button.onclick=()=>button.setAttribute("aria-expanded",el.querySelector("nav").classList.toggle("open"));
      return;
    }
    el.className = "site-header";
    el.innerHTML = `
      <div class="wrap">
        <a class="brand" href="index.html" aria-label="Beranda Mury Kuswari">
          <img class="brand-logo" src="assets/img/logo-mk.svg?v=6" alt="" width="40" height="40">
          <span>Mury Kuswari<small>Gizi Olahraga &amp; Kebugaran</small></span>
        </a>
        <button class="menu-toggle" aria-label="Buka menu" aria-expanded="false">${ICON.menu}</button>
        <nav class="nav" aria-label="Navigasi utama">
          ${NAV.map(([href, label]) => `<a href="${href}"${href === "kalkulator.html" ? ' class="nav-k"' : ""}${href === cur ? ' aria-current="page"' : ""}>${label}</a>`).join("")}
          ${menuAkun()}
          <button class="theme-toggle" type="button" aria-label="Ganti tema terang/gelap"></button>
          <a class="btn btn-primary btn-sm" href="pembicara.html">Undang saya</a>
        </nav>
      </div>`;
    const nav = el.querySelector(".nav");
    const tog = el.querySelector(".menu-toggle");
    tog.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      tog.setAttribute("aria-expanded", open);
    });
    nav.addEventListener("click", (e) => { if (e.target.closest("a")) { nav.classList.remove("open"); tog.setAttribute("aria-expanded","false"); } });
    setupTheme(el.querySelector(".theme-toggle"));
    const akun = el.querySelector(".nav-akun");
    document.addEventListener("click", (e) => { if (akun.open && !akun.contains(e.target)) akun.open = false; });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") akun.open = false; });
  }

  function setupTheme(btn) {
    let saved = null;
    try { saved = localStorage.getItem("theme"); } catch (e) {}
    if (saved) document.documentElement.setAttribute("data-theme", saved);
    const isDark = () => {
      const t = document.documentElement.getAttribute("data-theme");
      return t ? t === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    };
    const paint = () => { btn.innerHTML = isDark() ? ICON.sun : ICON.moon; };
    paint();
    btn.addEventListener("click", () => {
      const next = isDark() ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
      paint();
    });
  }

  function renderFooter() {
    const el = document.getElementById("site-footer");
    if (!el) return;
    el.className = "site-footer";
    const year = new Date().getFullYear();
    const KOLOM = [
      ["Untuk Atlet", [["kalkulator.html", "Kalkulator Gizi &amp; Latihan"], ["laporan.html", "Laporan Saya"], ["menu.html", "Rancang Menu Atlet"], ["contoh-gizi.html", "Contoh Gizi per Latihan"], ["siklus-juara.html", "Siklus Juara"], ["konsultasi/", "Konsultasi Gizi Personal"], ["pendampingan.html", "Pendampingan Atlet"], ["pengukuran.html", "Pengukuran Lengkap"], ["adi.html", "Indeks Kualitas Diet Atlet"]]],
      ["Alat Ukur", [...(S.academy ? [["academy.html", "Mury Kuswari Academy"], ["membership.html", "Keanggotaan"], ["toko.html", "Toko Digital"]] : []), ["gizi.html", "Atlet &amp; Fitness"], ["kalkulator-laju-keringat.html", "Laju Keringat"], ["wellness.html", "Kebugaran Karyawan"]]],
      ["Riset &amp; Media", [["publikasi.html", "Penelitian, Buku &amp; Abdimas"], ["berita.html", "Berita &amp; Liputan Media"], ["kegiatan.html", "Kabar Kegiatan"], ["insight.html#berlangganan", "Ikuti Artikel"], ["unduhan.html", "Unduhan Modul"]]],
      ["Kerja Sama", [["pembicara.html", "Portofolio Pembicara"], ["dampak.html", "Studi Kasus"], ["kontak.html", "Ajukan Kerja Sama"], ["bio.html", "Tautan Cepat"], [S.cv, "Unduh CV / Profil", "download"]]]
    ];
    const luar = 'target="_blank" rel="noopener"';
    const KONTAK = [["mailto:" + S.email, "Email", S.email, ""], [S.instagram, "Instagram", "@murykuswari", luar], [S.linkedin, "LinkedIn", "Mury Kuswari", luar], [S.scholar, "Google Scholar", "Daftar publikasi", luar]];
    el.innerHTML = `
      <div class="wrap">
        <div class="ft-atas">
          <div class="ft-merek">
            <a class="brand" href="index.html" style="color:#fff"><img class="brand-logo" src="assets/img/logo-mk.svg?v=6" alt="" width="40" height="40"><span>Mury Kuswari<small style="color:#9fb3c8">${S.tagline}</small></span></a>
            <p class="ft-nama">${S.nama}</p>
          </div>
          <div class="ft-pesan">
            <p class="ft-sign">Dari riset untuk prestasi Indonesia.</p>
            <p>Menghubungkan riset gizi olahraga dengan prestasi atlet, kebugaran pekerja, dan kesehatan masyarakat Indonesia.</p>
          </div>
          <a class="ft-ueu" href="https://www.esaunggul.ac.id" target="_blank" rel="noopener"><img src="assets/img/logo-esaunggul.png" alt="Universitas Esa Unggul" width="170" height="96"></a>
        </div>
        <nav class="ft-kolom" aria-label="Tautan situs">
          ${KOLOM.map(([h, L]) => `<div><h2>${h}</h2><ul>${L.map(([u, t, x]) => `<li><a href="${u}" ${x || ""}>${t}</a></li>`).join("")}</ul></div>`).join("")}
        </nav>
        <div class="ft-kontak">
          ${KONTAK.map(([u, l, t, x]) => `<a href="${u}" ${x}><small>${l}</small><span>${t}</span></a>`).join("")}
        </div>
        <div class="ft-bawah">
          <span>© ${year} Mury Kuswari. Seluruh hak cipta dilindungi.</span>
          <span><a href="informasi.html">Data &amp; layanan</a> · <a href="media-kit.html">Kontak media</a></span>
        </div>
      </div>`;
  }

  function renderFab() {
    if (!S.whatsapp || document.querySelector(".fab")) return;
    const a = document.createElement("a");
    a.className = "fab no-print";
    a.href = waLink("Halo Dr. Mury, saya ingin berkonsultasi tentang gizi olahraga.");
    a.target = "_blank"; a.rel = "noopener";
    a.setAttribute("aria-label", "Konsultasi via WhatsApp");
    a.innerHTML = ICON.wa;
    document.body.appendChild(a);
  }

  function waLink(text) {
    return `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(text)}`;
  }

  function toast(msg) {
    let t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._h);
    t._h = setTimeout(() => t.classList.remove("show"), 2200);
  }

  async function copyText(text, msg) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (e2) {}
      ta.remove();
    }
    toast(msg || "Tersalin ke clipboard");
  }

  function revealOnScroll() {
    const els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -40px 0px" });
    els.forEach((e) => io.observe(e));
  }

  /* ---------- Data kegiatan ---------- */
  const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

  function parseTgl(s) {
    const [y, m, d] = String(s || "").split("-").map(Number);
    return { y, m, d };
  }
  function fmtTanggal(a, b) {
    const s = parseTgl(a);
    if (!s.y) return "";
    if (!s.m) return String(s.y);
    if (!s.d) return `${BULAN[s.m - 1]} ${s.y}`;
    if (b) {
      const e = parseTgl(b);
      if (e.y === s.y && e.m === s.m) return `${s.d}–${e.d} ${BULAN[s.m - 1]} ${s.y}`;
      return `${s.d} ${BULAN[s.m - 1]} ${s.y} – ${e.d} ${BULAN[e.m - 1]} ${e.y}`;
    }
    return `${s.d} ${BULAN[s.m - 1]} ${s.y}`;
  }
  function sortKey(t) {
    const s = parseTgl(t);
    return (s.y || 0) * 10000 + (s.m || 12) * 100 + (s.d || 28);
  }

  // Ubah link/ID Google Drive menjadi URL gambar yang bisa ditampilkan.
  function imgSrc(src) {
    if (!src) return "";
    const s = String(src).trim();
    const m = s.match(/(?:\/d\/|id=)([\w-]{20,})/);
    if (m) return `https://lh3.googleusercontent.com/d/${m[1]}=w1200`;
    if (/^[\w-]{25,}$/.test(s)) return `https://lh3.googleusercontent.com/d/${s}=w1200`;
    return s;
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function hashtagText(k) {
    const tags = Array.isArray(k.hashtag) ? k.hashtag : String(k.hashtag || "").split(/[\s,]+/).filter(Boolean);
    return tags.map((t) => "#" + t.replace(/^#/, "")).join(" ");
  }

  function fullCaption(k) {
    const tags = hashtagText(k);
    return (k.caption || "") + (tags ? "\n\n" + tags : "");
  }

  function placeholder(k) {
    const s = parseTgl(k.tanggal);
    const kat = (k.kategori || "").replace(/\s+/g, "-");
    return `<div class="ph k-${esc(kat)}">${ICON[KAT_ICON[k.kategori] || "globe"]}
      <span class="sm">${esc(k.kategori || "Kegiatan")}</span>
      <span class="big">${s.m ? BULAN[s.m - 1].slice(0, 3) + " " : ""}${s.y || ""}</span></div>`;
  }

  function mediaHtml(k) {
    const src = imgSrc(k.foto);
    const alt = esc(k.fotoKeterangan || k.judul);
    return `<div class="act-media">
      ${placeholder(k)}
      ${src ? `<img src="${esc(src)}" alt="${alt}" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}
      <div class="cat"><span class="chip">${esc(k.kategori || "Kegiatan")}</span></div>
    </div>`;
  }

  // Tombol bagikan satu ketukan; gambarnya dibuat oleh assets/js/bagi.js.
  function bagiHtml(kunci, en, ringkas) {
    const ik = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V4M8 8l4-4 4 4M5 13v6h14v-6"/></svg>';
    return `<button type="button" class="btn btn-primary btn-sm btn-bagi" aria-label="${en ? "Share to Story" : "Bagikan ke Story"}" data-bagi="${esc(kunci)}">${ik}<span>${ringkas ? "Story" : en ? "Share to Story" : "Bagikan ke Story"}</span></button><button type="button" class="btn btn-ghost btn-sm btn-bagi" data-bagi="${esc(kunci)}" data-u="feed" aria-label="${en ? "Share to feed" : "Bagikan ke feed"}"><span>Feed</span></button>`;
  }

  function cardHtml(k, opts) {
    opts = opts || {};
    const meta = `<div class="act-meta">
        <span>${ICON.cal}${esc(fmtTanggal(k.tanggal, k.sampai))}</span>
        ${k.tempat ? `<span>${ICON.pin}${esc(k.tempat)}</span>` : ""}
      </div>`;
    const capId = "cap-" + esc(k.id);
    return `<article class="card act-card${opts.feature ? " feature" : ""}"${opts.feature ? "" : ` id="${esc(k.id)}"`}>
      ${mediaHtml(k)}
      <div class="act-body">
        ${meta}
        <h3>${esc(k.judul)}</h3>
        ${k.peran ? `<div class="role">${esc(k.peran)}</div>` : ""}
        ${opts.short ? "" : `<p class="desc">${esc(k.deskripsi || "")}</p>`}
        <div class="act-actions">
          ${opts.short ? `<a class="btn btn-ghost btn-sm" href="kegiatan.html#${esc(k.id)}">Selengkapnya</a>` : ""}
          ${!opts.short ? bagiHtml("kegiatan:" + k.id) : ""}
          ${!opts.short ? `<button class="btn btn-ghost btn-sm" data-share-event="${esc(k.id)}">Salin tautan</button>` : ""}
          ${k.dokumentasi ? `<a class="btn btn-ghost btn-sm" href="${esc(k.dokumentasi)}" target="_blank" rel="noopener">${ICON.link} Dokumentasi</a>` : ""}
        </div>
      </div>
    </article>`;
  }

  // CSV sederhana yang mendukung tanda kutip dan baris baru di dalam sel.
  function parseCSV(text) {
    const rows = []; let row = [], cell = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (c === '"') q = false;
        else cell += c;
      } else if (c === '"') q = true;
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(cell); rows.push(row); row = []; cell = "";
      } else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    const head = (rows.shift() || []).map((h) => h.trim().toLowerCase());
    return rows.filter((r) => r.some((c) => c.trim())).map((r) => {
      const o = {}; head.forEach((h, i) => { o[h] = (r[i] || "").trim(); }); return o;
    });
  }

  async function loadKegiatan() {
    let list = (window.KEGIATAN || []).slice();
    if (S.sheetKegiatanCsv) {
      try {
        const res = await fetch(S.sheetKegiatanCsv, { cache: "no-store" });
        if (res.ok) {
          const rows = parseCSV(await res.text());
          const fromSheet = rows.filter((r) => r.judul && r.tanggal).map((r, i) => ({
            id: r.id || "sheet-" + i + "-" + r.tanggal,
            judul: r.judul, tanggal: r.tanggal, sampai: r.sampai, tempat: r.tempat,
            kategori: r.kategori || "Narasumber", peran: r.peran, penyelenggara: r.penyelenggara,
            deskripsi: r.deskripsi, caption: r.caption, hashtag: r.hashtag,
            foto: r.foto, dokumentasi: r.dokumentasi
          }));
          const ids = new Set(fromSheet.map((k) => k.id));
          list = fromSheet.concat(list.filter((k) => !ids.has(k.id)));
        }
      } catch (e) { console.warn("Gagal memuat Google Sheet kegiatan:", e); }
    }
    return list.sort((a, b) => sortKey(b.tanggal) - sortKey(a.tanggal));
  }

  function bindCopyCaption(root, list) {
    root.addEventListener("click", (e) => {
      const share = e.target.closest("[data-share-event]");
      if (share) return copyText(new URL("kegiatan.html#" + encodeURIComponent(share.dataset.shareEvent), document.baseURI).href);
      const b = e.target.closest("[data-copy-caption]");
      if (!b) return;
      const k = list.find((x) => x.id === b.dataset.copyCaption);
      if (k) copyText(fullCaption(k), "Caption tersalin, siap diunggah");
    });
  }

  /* ---------- Popup umum: sinopsis buku, abstrak, dan berita ---------- */
  function modal(html, label) {
    let d = document.getElementById("mk-modal");
    if (!d) {
      d = document.createElement("dialog");
      d.id = "mk-modal";
      d.className = "mk-modal";
      d.innerHTML = '<div class="mk-inner"><button class="mk-close" type="button" aria-label="Tutup">&times;</button><div class="mk-body"></div></div>';
      document.body.appendChild(d);
      d.addEventListener("click", (e) => { if (e.target === d || e.target.closest(".mk-close")) d.close(); });
    }
    d.setAttribute("aria-label", label || "Detail");
    d.querySelector(".mk-body").innerHTML = html;
    if (!d.open) d.showModal();
    d.querySelector(".mk-inner").scrollTop = 0;
    return d;
  }

  /* ---------- Rak buku: klik sampul untuk membaca sinopsis ---------- */
  function coverHtml(b) {
    return b.sampul
      ? `<img src="${esc(b.sampul)}" alt="Sampul buku ${esc(b.judul)}" loading="lazy" draggable="false">`
      : `<div class="design"><span>${b.tahun}</span><b>${esc(b.judul)}</b><span>${esc(b.penerbit)}</span></div>`;
  }
  function shelfHtml(books) {
    return books.map((b) => `
      <article class="shelf-item">
        <button class="shelf-open" type="button" data-book="${esc(b.judul)}" aria-label="Lihat sinopsis ${esc(b.judul)}">
          <span class="shelf-cover">${coverHtml(b)}</span>
          <span class="shelf-meta">
            <span class="y">${b.tahun}${b.unduh ? ' · <em>Bisa diunduh</em>' : ""}</span>
            <strong>${esc(b.judul)}</strong>
            <small>${esc(b.penerbit)}</small>
          </span>
        </button>
        <div class="bagi">${bagiHtml("buku:" + b.judul, false, true)}</div>
      </article>`).join("");
  }
  function bookModal(b) {
    modal(`
      <div class="mk-book">
        <div class="shelf-cover mk-cover">${coverHtml(b)}</div>
        <div>
          <span class="eyebrow">Sinopsis buku</span>
          <h2>${esc(b.judul)}</h2>
          ${b.sub ? `<p class="mk-sub">${esc(b.sub)}</p>` : ""}
          <p class="mk-by">${esc(b.penulis)}<br>${esc(b.penerbit)}, ${b.tahun}</p>
          <p>${esc(b.sinopsis || "Sinopsis buku ini belum tersedia.")}</p>
          ${b.unduh
            ? `<a class="btn btn-primary" href="unduhan.html?item=${esc(b.unduh)}">Unduh dengan verifikasi email</a>`
            : `<p class="mk-note">Buku ini ditampilkan sebagai referensi dan tidak tersedia untuk diunduh.</p>`}
          <div class="bagi">${bagiHtml("buku:" + b.judul)}</div>
        </div>
      </div>`, "Sinopsis " + b.judul);
  }
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-book]");
    if (!t) return;
    const b = (window.BUKU || []).find((x) => x.judul === t.dataset.book);
    if (b) bookModal(b);
  });
  // Sampul hanya untuk dilihat: matikan menu klik kanan dan seret gambar di rak buku.
  document.addEventListener("contextmenu", (e) => { if (e.target.closest(".shelf-cover")) e.preventDefault(); });
  document.addEventListener("dragstart", (e) => { if (e.target.closest(".shelf-cover")) e.preventDefault(); });

  window.MK = { GRATIS, bagiHtml, ICON, esc, modal, bookModal, fmtTanggal, imgSrc, cardHtml, shelfHtml, loadKegiatan, bindCopyCaption, fullCaption, hashtagText, copyText, toast, waLink, parseCSV, revealOnScroll, BULAN };

  document.addEventListener("DOMContentLoaded", () => {
    renderHeader();
    if (document.documentElement.lang !== "en") tampilGratis();
    tampilAcademy();
    ajakKalkulator();
    if(document.documentElement.lang==="en"){
      document.getElementById("site-footer").innerHTML='<div class="wrap mkband">Dr. Mury Kuswari · <a href="mailto:mury@esaunggul.ac.id">mury@esaunggul.ac.id</a> · <a href="index.html">Bahasa Indonesia</a></div>';
    } else {
      renderFooter();
      if(!["kontak.html","bio.html","prospek.html","langganan.html"].includes(currentPage()))renderFab();
    }
    document.querySelectorAll("[data-cv]").forEach((a) => { a.href = S.cv; a.setAttribute("download", ""); });
    revealOnScroll();
    // Mesin gambar bagikan hanya dimuat di halaman yang membutuhkannya.
    if (window.MKHitung || window.KEGIATAN || window.BUKU || window.BERITA || document.querySelector("main.ten, main.mk")) { const s = document.createElement("script"); s.src = "assets/js/bagi.js?v=2"; document.body.append(s); }
  });
})();

// Only fixed interaction categories. No form fields, emails or destination URLs.
if(document.querySelector('main.mk') || /pembicara|berita|publikasi/.test(location.pathname)){
  const record = action => window.mkTrack?.(action);
  document.addEventListener('click', e=>{
    const a=e.target.closest('a');
    if(!a)return;
    const path=a.pathname.split('/').pop();
    if(a.protocol==='mailto:') record('email_open');
    else if(a.hostname==='wa.me')record('whatsapp_open');
    else if(path.endsWith('.pdf'))record('pdf_open');
    else if(path==='kontak.html')record('brief_open');
    else if(path==='feed.xml')record('feed_open');
  });
  document.querySelectorAll('video').forEach(v=>v.addEventListener('play',()=>record('profile_play'),{once:true}));
}
