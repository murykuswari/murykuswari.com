/* Buat akun langsung di bawah kalkulator: email, kode enam angka, profil singkat, lalu hasil tersimpan.
   Memakai aksi server yang sama dengan /konsultasi/: kons-kirim, kons-masuk, kons-profil, kons-ukur-simpan (jenis "dasar"). */
(function () {
  const S = window.SITE || {}, URL_ = S.programEndpoint || S.otpEndpoint || "", SK = "mk-program-sesi", IK = "mk-ingat", $ = (i) => document.getElementById(i);
  const esc = (s) => MK.esc(String(s == null ? "" : s)), G = MK.GRATIS;
  const baca = (st, k) => { try { return JSON.parse(st.getItem(k) || "null"); } catch (e) { return null; } }, tulis = (st, k, v) => { try { st.setItem(k, JSON.stringify(v)); } catch (e) { /* penyimpanan diblokir */ } };
  const PETA = { larijauh: "maraton", renangjauh: "renang", renangsprint: "renang", tenismeja: "tenis", padel: "tenis", beladiri: "pencaksilat", gym: "kebugaran", lompat: "sprint", takraw: "voli" }, KENAL = "bulutangkis sepakbola basket voli tenis hoki maraton sepeda renang dayung sprint angkatbesi binaraga senam taekwondo pencaksilat judo karate tinju panahan golf esport hyrox kebugaran".split(" ");
  let L = "baru", eml = "", tok = "", akun = null, tunda = false, simpan_ = "", jk = "", peran = "atlet";
  async function kirim(p) { const c = new AbortController(), t = setTimeout(() => c.abort(), 45000); try { const r = await fetch(URL_, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(p), redirect: "follow", signal: c.signal }); return await r.json(); } finally { clearTimeout(t); } }
  const terima = (j) => { tok = j.token || tok; eml = j.email || eml; akun = j; if (j.token) tulis(sessionStorage, SK, { token: j.token, email: eml, sampai: Date.now() + (j.jam || 6) * 3600e3 }); if (j.ingat) tulis(localStorage, IK, { token: j.ingat.token, sampai: j.ingat.sampai, email: eml }); L = j.profil ? "siap" : "profil"; if (j.profil) window.MKData?.tarik({ ...j, email: eml }); };
  const H = () => window.MKHitung.hasil(), JUDUL = { gizi: "Simpan hasil gizi Anda", periodisasi: "Lanjutkan jadi program harian", zona: "Simpan zona latihan Anda" };

  const langkah = (n) => `<p class="kal" aria-label="Langkah ${n} dari 3">${[1, 2, 3].map((i) => `<i${i <= n ? ' class="on"' : ""}></i>`).join("")}<span>Langkah ${n} dari 3</span></p>`;
  function isi() {
    if (L === "baru") return `${langkah(1)}<form data-f="eml" novalidate><label>Email<input id="ka-eml" type="email" inputmode="email" autocomplete="email" maxlength="120" placeholder="nama@email.com" value="${esc(eml)}"></label><input id="ka-web" class="ka-sembunyi" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="kb u" type="submit">Buat akun gratis</button><p class="kn">Tanpa kata sandi. Kami kirim kode enam angka ke email Anda. Sudah punya akun? Isi email yang sama untuk masuk.</p></form>`;
    if (L === "kode") return `${langkah(2)}<form data-f="kode" novalidate><label>Kode enam angka<input id="ka-kode" class="ka-otp" inputmode="numeric" autocomplete="one-time-code" maxlength="6"></label><p class="kn">Dikirim ke <b>${esc(eml)}</b>, berlaku 10 menit. Periksa juga folder spam.</p><label class="kcek"><input type="checkbox" id="ka-ingat" checked> Ingat perangkat ini 30 hari</label><button class="kb u" type="submit">Lanjut</button><p class="kn"><button type="button" class="ka-l" data-a="ulang">Kirim ulang kode</button> <button type="button" class="ka-l" data-a="ganti">Ganti email</button></p></form>`;
    if (L === "profil") { const h = H(); jk = jk || h.jk; const pr = (v, t, n, w) => `<button type="button" data-${n}="${v}" aria-pressed="${w === v}">${t}</button>`;
      return `${langkah(3)}<form data-f="profil" novalidate><div class="ka-2"><label>Nama lengkap<input id="ka-nama" autocomplete="name" maxlength="80"></label><label>Tanggal lahir<input id="ka-lahir" type="date" min="1935-01-01" max="${new Date().getFullYear() - 8}-12-31"></label><label>WhatsApp<input id="ka-wa" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="08xxxxxxxxxx"></label><label>Kota atau klub<input id="ka-asal" maxlength="120"></label></div>
        <div><span class="kl">Jenis kelamin</span><div class="kc" role="group" aria-label="Jenis kelamin">${pr("L", "Laki-laki", "jk", jk)}${pr("P", "Perempuan", "jk", jk)}</div></div><div><span class="kl">Anda sebagai</span><div class="kc" role="group" aria-label="Peran">${pr("atlet", "Atlet atau pribadi", "peran", peran)}${pr("pelatih", "Pelatih", "peran", peran)}${pr("ahligizi", "Dietisien / ahli gizi", "peran", peran)}</div></div>
        <label id="ka-prof-w"${peran === "atlet" ? " hidden" : ""}>Lisensi atau instansi<input id="ka-prof" maxlength="120"></label>
        <label class="kcek" id="ka-wali-w" hidden><input type="checkbox" id="ka-wali"> Orang tua atau wali saya setuju data ini disimpan</label><label class="kcek"><input type="checkbox" id="ka-nl"> Kirimi saya newsletter Riset ke Lapangan (boleh dilewati)</label>
        <button class="kb u" type="submit">Selesai dan simpan hasil</button><p class="kn">Data disimpan untuk layanan yang Anda pakai. <a href="informasi.html">Penggunaan data</a></p></form>`; }
    const h = H(), n = (akun?.profil?.nama || eml).split(" ")[0], per = h.tab === "periodisasi";
    return `<div class="ka-siap"><h3>${simpan_ ? "Hasil Anda tersimpan" : "Halo, " + esc(n)}</h3><p>${simpan_ ? "Hitung lagi kapan saja. Setiap hasil yang disimpan masuk ke grafik Anda." : h.ubah ? "Hasil di atas siap disimpan ke akun Anda." : "Ganti contoh di atas dengan data Anda, lalu simpan."}</p><div class="kact">${simpan_ ? "" : `<button type="button" class="kb u" data-simpan${h.ubah ? "" : " disabled"}>${per ? "Susun program harian" : "Simpan hasil ini"}</button>`}${simpan_ ? '<a class="kb u" href="laporan.html">Buka laporan saya</a>' : ""}<a class="kb" href="akun.html">Lihat grafik saya</a>${akun?.profil?.peran && akun.profil.peran !== "atlet" ? '<a class="kb" href="klien.html">Tambah klien saya</a>' : ""}</div>
      <ul class="ka-lnj">${simpan_ ? "" : '<li><a href="laporan.html">Laporan lengkap saya</a></li>'}<li><a href="menu.html">Rancang menu 1–7 hari</a></li><li><a href="gizi.html">Komposisi tubuh dan VO2max</a></li><li><a href="siklus-juara.html#dasbor">Program dan catatan latihan</a></li><li><a href="pengukuran.html">Pengukuran lengkap</a></li></ul></div>`;
  }
  function gambar(fokus) {
    const m = L === "siap", o = $("akun"); o.className = "kak" + (m ? " siap" : L === "baru" ? "" : " isi");
    o.innerHTML = `<div class="ka-i"><h2 id="ka-h">${m ? "Akun Anda" : JUDUL[H().tab]}</h2>${m ? "" : `<p>Akun gratis membuka semua fitur di dashboard Anda.</p><ul class="ka-f"><li><b>Grafik perubahan</b> berat badan, energi, dan kebugaran</li><li><b>Menu 1–7 hari</b> yang porsinya mengikuti kebutuhan gizi Anda</li><li><b>Program latihan harian</b> dengan catatan sampai hari lomba</li><li><b>Alat lengkap:</b> komposisi tubuh, VO2max, laju keringat, makan sekitar latihan</li><li><b>Terhubung dengan pelatih</b> dan bahan siap untuk konsultasi</li></ul>${G ? `<p class="kn">Semua layanan digital gratis sampai ${esc(G)}. Konsultasi langsung dengan ahli tetap berbayar.</p>` : ""}`}</div><div class="ka-o">${isi()}<p class="ka-er" role="alert"></p></div>`;
    if (fokus) { const f = o.querySelector(".ka-o input:not(.ka-sembunyi),.ka-o button"); f && f.focus({ preventScroll: true }); }
  }
  const salah = (t) => { const e = $("akun").querySelector(".ka-er"); if (e) e.textContent = t || ""; }, sibuk = (b, t) => { if (!b) return; if (t) { b.dataset.t = b.textContent; b.textContent = t; b.disabled = true; } else { b.textContent = b.dataset.t || b.textContent; b.disabled = false; } }, GAGAL = "Layanan belum bisa dihubungi. Periksa internet, lalu coba lagi.";
  const keAkun = () => $("akun").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });

  async function simpan() {
    const h = H(); if (!h.data) return;
    if (h.isian) { tulis(sessionStorage, "mk-kalk", h.isian); }
    if (h.tab === "periodisasi") { tulis(sessionStorage, "sj-awal", h.awal); window.mkTrack?.("kalkulator_ke_program"); location.href = "siklus-juara.html#dasbor"; return; }
    const { modul, ...d } = h.data, tgl = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    const j = await kirim({ aksi: "kons-ukur-simpan", token: tok, jenis: "dasar", modul, ringkas: Object.values(d.ringkas).join("\n"), data: { tanggal: tgl, jenis: "dasar", ...d, ...(window.MKData?.paket() || {}) } });
    if (!j.ok) { if (j.ulang) { try { sessionStorage.removeItem(SK); } catch (e) { /* abaikan */ } tok = ""; tunda = true; L = "baru"; gambar(); } throw Object.assign(new Error("tolak"), { pesan: j.pesan }); }
    simpan_ = h.tab; window.mkTrack?.("kalkulator_simpan");
  }
  async function mintaKode(b) { sibuk(b, "Mengirim kode…"); try { const j = await kirim({ aksi: "kons-kirim", email: eml, website: $("ka-web")?.value || "" }); if (!j.ok) return salah(j.pesan || GAGAL); L = "kode"; gambar(1); } catch (e) { salah(GAGAL); } finally { sibuk(b); } }
  const usia = (d) => { const t = new Date(), x = new Date(d + "T00:00"); return isNaN(x) ? null : t.getFullYear() - x.getFullYear() - (t.getMonth() * 100 + t.getDate() < x.getMonth() * 100 + x.getDate() ? 1 : 0); };

  function pasang() {
    const o = $("akun"); gambar();
    o.addEventListener("input", (e) => { salah(""); if (e.target.id === "ka-lahir") { const u = usia(e.target.value); $("ka-wali-w").hidden = !(u != null && u >= 8 && u < 18); } if (e.target.id === "ka-kode" && e.target.value.replace(/\D/g, "").length === 6) o.querySelector("form").requestSubmit(); });
    o.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.jk || b.dataset.peran) { if (b.dataset.jk) { jk = b.dataset.jk; if ($("g-jk").dataset.v !== jk) $("g-jk").querySelector(`[data-v=${jk}]`).click(); } else { peran = b.dataset.peran; $("ka-prof-w").hidden = peran === "atlet"; } b.parentNode.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); } if (b.dataset.a === "ganti") { L = "baru"; gambar(1); } if (b.dataset.a === "ulang") mintaKode(b); });
    o.addEventListener("submit", async (e) => {
      e.preventDefault(); const f = e.target.dataset.f, b = e.target.querySelector("[type=submit]"); if (b.disabled) return; salah("");
      if (f === "eml") { eml = $("ka-eml").value.trim().toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(eml)) return salah("Tulis email yang lengkap, misalnya nama@email.com."); tunda = tunda || H().ubah; return mintaKode(b); }
      if (f === "kode") {
        const k = $("ka-kode").value.replace(/\D/g, ""); if (k.length !== 6) return salah("Masukkan enam angka dari email."); sibuk(b, "Memeriksa…");
        try { const j = await kirim({ aksi: "kons-masuk", email: eml, otp: k, ingat: $("ka-ingat").checked }); if (!j.ok) { sibuk(b); return salah(j.pesan || "Kode salah."); } terima(j); window.mkTrack?.("kalkulator_masuk"); } catch (x) { sibuk(b); return salah(GAGAL); }
        return selesai();
      }
      const p = { nama: $("ka-nama").value.trim(), jk, tglLahir: $("ka-lahir").value, wa: $("ka-wa").value.replace(/\D/g, "").replace(/^0/, "62").replace(/^8/, "628"), asal: $("ka-asal").value.trim(), cabor: "", caborLain: "", level: "Klub / sekolah", peran, profesi: $("ka-prof").value.trim() }, c = H().cabor, u = usia(p.tglLahir);
      p.cabor = KENAL.includes(c) ? c : PETA[c] || "kebugaran";
      const er = p.nama.length < 3 ? ["nama", "Isi nama lengkap."] : u == null || u < 8 || u > 90 ? ["lahir", "Isi tanggal lahir yang benar."] : !/^\d{9,16}$/.test(p.wa) ? ["wa", "Isi nomor WhatsApp yang benar."] : p.asal.length < 3 ? ["asal", "Isi kota atau klub."] : peran !== "atlet" && p.profesi.length < 3 ? ["prof", "Isi lisensi atau instansi."] : u < 18 && !$("ka-wali").checked ? ["wali", "Minta persetujuan orang tua atau wali, lalu centang kotaknya."] : null;
      if (er) { $("ka-" + er[0]).focus(); return salah(er[1]); }
      const nl = $("ka-nl").checked; sibuk(b, "Menyimpan…");
      try { const j = await kirim({ aksi: "kons-profil", token: tok, profil: p }); if (!j.ok) { sibuk(b); return salah(j.pesan || GAGAL); } akun = { ...akun, profil: j.profil }; window.MKData?.tarik({ ...akun, email: eml }); L = "siap"; window.mkTrack?.("kalkulator_daftar"); if (nl) kirim({ aksi: "mk3-join", email: eml, consent: true, website: "" }).catch(() => {}); } catch (x) { sibuk(b); return salah(GAGAL); }
      selesai();
    });
    $("kalk").addEventListener("click", async (e) => {
      const b = e.target.closest("[data-simpan]"); if (!b) return; tunda = true;
      if (L !== "siap") { keAkun(); setTimeout(() => $("akun").querySelector(".ka-o input:not(.ka-sembunyi)")?.focus({ preventScroll: true }), 350); return; }
      sibuk(b, "Menyimpan…"); try { await simpan(); gambar(); keAkun(); } catch (x) { salah(x.pesan || GAGAL); keAkun(); } finally { sibuk(b); }
    });
    /* angka berubah atau tab berganti: tombol simpan aktif lagi */
    const segar = () => { if (L === "siap") { simpan_ = ""; gambar(); } else { const t = $("ka-h"); if (t) t.textContent = JUDUL[H().tab]; } };
    window.addEventListener("mk-kalk-tab", segar);
    $("kalk").addEventListener("input", (e) => { if (!e.target.closest("#akun")) segar(); }); $("kalk").addEventListener("click", (e) => { if (e.target.closest(".kp .kc")) segar(); });
    lanjut();
  }
  const kembali = () => { const k = baca(sessionStorage, "mk-lanjut"); if (L !== "siap" || k !== "menu.html") return false; try { sessionStorage.removeItem("mk-lanjut"); } catch (e) { /* abaikan */ } location.href = k; return true; };
  async function selesai() {
    if (kembali()) return;
    if (L === "siap" && tunda && H().ubah) { try { await simpan(); } catch (x) { gambar(); return salah(x.pesan || GAGAL); } }
    gambar(L === "profil"); if (L !== "profil") keAkun();
  }
  /* pengunjung yang sudah masuk */
  async function lanjut() {
    if (!URL_) return; const s = baca(sessionStorage, SK), t = baca(localStorage, IK);
    try { if (s && s.sampai > Date.now()) { const j = await kirim({ aksi: "kons-riwayat", token: s.token }); if (j.ok) { tok = s.token; eml = s.email; terima({ ...j, token: "" }); return gambar(); } } if (t && t.sampai > Date.now()) { const j = await kirim({ aksi: "kons-lanjut", ingat: t.token }); if (j.ok) { terima(j); gambar(); } } } catch (e) { /* tetap sebagai pengunjung */ }
  }
  window.addEventListener("mk-kalk-siap", pasang, { once: true });
})();
