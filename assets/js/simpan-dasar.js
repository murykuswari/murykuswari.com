/*
 * Simpan hasil kalkulator dasar (gizi.html) ke akun klien, agar perubahan terlihat di dashboard (akun.html).
 * Membaca window.MKGizi (gizi.js) dan sesi dari kunci.js. Aksi server: kons-ukur-simpan dengan jenis "dasar".
 */
(function () {
  const S = window.SITE || {};
  const ENDPOINT = S.programEndpoint || S.otpEndpoint || "";
  const LOKAL_KEY = "mk-ukur-lokal";
  const NAMA = { imt: "IMT", lemak: "% Lemak Tubuh", bbi: "Berat Badan Ideal", energi: "Energi & Makro", makan: "Makan Sekitar Latihan", keringat: "Laju Keringat", performa: "VO2max" };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const toast = (m) => (window.MK && window.MK.toast ? window.MK.toast(m) : null);
  const hariIni = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  function sesi() { try { return JSON.parse(sessionStorage.getItem("mk-program-sesi") || "null"); } catch (e) { return null; } }
  function simpanLokal(email, u) {
    try { const d = JSON.parse(localStorage.getItem(LOKAL_KEY) || "{}"); d[email] = (d[email] || []).concat([u]).slice(-80); localStorage.setItem(LOKAL_KEY, JSON.stringify(d)); } catch (e) { /* abaikan */ }
  }

  function pasang(e) {
    const j = (e && e.detail) || (window.MKKunci && window.MKKunci.akun) || {};
    if (document.getElementById("sd-bar")) return;
    const bar = document.createElement("div");
    bar.id = "sd-bar"; bar.className = "sd-bar no-print";
    bar.innerHTML = `<div class="wrap sd-in">
        <span class="sd-info"><b>${esc((j.profil && j.profil.nama) || j.email || "Akun Anda")}</b> · <span id="sd-n">Belum ada hasil</span></span>
        <span class="sd-aksi"><a class="btn btn-ghost btn-sm" href="laporan.html">Laporan saya</a><a class="btn btn-ghost btn-sm" href="akun.html">Dashboard &amp; grafik</a><button type="button" class="btn btn-primary btn-sm" id="sd-simpan" disabled>Simpan hasil ke akun</button></span>
      </div>`;
    document.body.appendChild(bar);
    document.body.classList.add("ada-sd-bar");
    const G = window.MKGizi || { ringkas: {}, angka: {} };
    const terisi = () => Object.keys(G.ringkas).filter((k) => NAMA[k]);
    const segarkan = () => {
      const k = terisi();
      document.getElementById("sd-n").textContent = k.length ? `${k.length} hasil siap disimpan: ${k.map((x) => NAMA[x]).join(", ")}` : "Isi kalkulator, lalu simpan hasilnya";
      document.getElementById("sd-simpan").disabled = !k.length;
    };
    document.addEventListener("input", () => setTimeout(segarkan, 50));
    document.addEventListener("change", () => setTimeout(segarkan, 50));
    document.addEventListener("click", () => setTimeout(segarkan, 50));
    // Data dari kalkulator cepat (kalkulator.js) langsung terisi di sini.
    try {
      const q = JSON.parse(sessionStorage.getItem("mk-kalk") || "null");
      if (q) {
        sessionStorage.removeItem("mk-kalk");
        const isi = (i, v) => { const x = document.getElementById(i); if (!x) return; x.value = v; ["input", "change"].forEach((n) => x.dispatchEvent(new Event(n, { bubbles: true }))); };
        const g = document.querySelector('[data-share-seg="jk"] [data-v="' + (q.jk === "P" ? "P" : "L") + '"]'); if (g) g.click();
        [["en-cabor", q.cb], ["en-dur", q.dur], ["en-int", q.it], ["en-bb", q.bb], ["en-tb", q.tb], ["en-usia", q.us]].forEach((x) => isi(x[0], x[1]));
      }
    } catch (e) { /* abaikan */ }
    segarkan();
    document.getElementById("sd-simpan").addEventListener("click", async (ev) => {
      const b = ev.currentTarget, k = terisi();
      if (!k.length) return;
      const angka = {}; k.forEach((x) => Object.assign(angka, G.angka[x] || {}));
      const ringkasTeks = k.map((x) => `${NAMA[x]}: ${G.ringkas[x]}`).join("\n");
      const data = { tanggal: hariIni(), jenis: "dasar", angka, ringkas: Object.fromEntries(k.map((x) => [x, G.ringkas[x]])), ...(window.MKData?.paket() || {}) };
      const s = sesi();
      b.disabled = true; b.textContent = "Menyimpan…";
      try {
        if (!ENDPOINT || !s) throw new Error("sesi");
        const r = await fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ aksi: "kons-ukur-simpan", token: s.token, jenis: "dasar", modul: k.map((x) => NAMA[x]), ringkas: ringkasTeks, data }) });
        const jj = await r.json();
        if (!jj.ok) throw Object.assign(new Error("tolak"), { pesan: jj.pesan });
        toast("Tersimpan. Lihat perubahannya di Dashboard.");
      } catch (er) {
        if (er.pesan && !/tidak dikenali|belum disetujui/i.test(er.pesan)) { toast(er.pesan); b.disabled = false; b.textContent = "Simpan hasil ke akun"; return; }
        simpanLokal((s && s.email) || j.email || "anon", { id: "L" + Date.now(), waktu: new Date().toISOString().slice(0, 16).replace("T", " "), klienId: "", modul: "Dasar: " + k.map((x) => NAMA[x]).join(", "), ringkas: ringkasTeks, data, lokal: true });
        toast("Tersimpan di perangkat ini. Lihat di Dashboard.");
      }
      b.textContent = "Tersimpan ✓";
      setTimeout(() => { b.textContent = "Simpan hasil ke akun"; segarkan(); }, 2500);
    });
  }
  window.addEventListener("mk-kunci-terbuka", pasang);
})();
