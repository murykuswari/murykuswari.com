/* Contoh hitungan dari latihan sampai menu (kalkulator.html). Angkanya dihitung langsung oleh kalkulator dan perancang menu, bukan ditulis tangan. */
(function () {
  const W = document.getElementById("contoh"), H = window.MKHitung, M = window.MKMenu, J = window.MKJadwal; if (!W || !H || !H.urai || !M || !J) return;
  const Q = { jk: "P", bb: 58, tb: 162, us: 30, cb: "kebugaran", dur: 0, it: 0 }, PILIH = { karbo: ["nasi", "roti", "kentang", "ubi"], hewani: ["ayam", "telur", "tongkol", "kembung"], nabati: ["tempe", "tahu"], sayur: ["bayam", "kangkung", "wortel", "buncis"], buah: ["pisang", "pepaya", "jeruk"], susu: ["susu"], lemak: ["alpukat", "kacangtanah"] };
  const D = [["BodyPump", [{ t: "bodypump", dur: 60, it: 1 }]], ["HYROX", [{ t: "hyrox", dur: 75, it: 2 }]], ["Zumba", [{ t: "zumba", dur: 60, it: 1 }]], ["2× sehari", [{ t: "bodypump", dur: 60, it: 1, w: "pagi" }, { t: "zumba", dur: 60, it: 1, w: "sore" }]]];
  const f = (n, d = 0) => Number(n).toLocaleString("id-ID", { maximumFractionDigits: d }), p10 = (n) => f(Math.round(n / 10) * 10), WK = Object.fromEntries(J.WK); let a = 3;
  function gambar() {
    const S = D[a][1], u = H.urai(Q, S), r = u.total, d = u.dasar, h = { sesi: S, dur: S.reduce((x, s) => x + s.dur, 0), tipe: window.MKRumus.utama(S), t: { E: 4 * r.K + 4 * r.P + 9 * r.F, K: r.K, P: r.P, F: r.F } }; M.hari(h, PILIH, "sore", 0); const j = M.jumlah(M.semua(h));
    W.innerHTML = `<h2>Contoh: dari latihan sampai menu</h2><p class="ct-p">Rani, 30 tahun, 58 kg, 162 cm, ikut kelas kebugaran. Pilih latihannya, lihat angkanya berubah.</p>
      <div class="kc" role="group" aria-label="Pilih contoh latihan">${D.map((x, i) => `<button type="button" data-ct="${i}" aria-pressed="${i === a}">${x[0]}</button>`).join("")}</div>
      <ol class="ct"><li><h3>Latihannya</h3><p>Catat jenis, lama, dan zonanya.</p><ul class="ct-s">${u.sesi.map((x) => `<li style="--w:${x.T.c}"><b>${x.T.n}</b><span>${S.length > 1 ? WK[x.s.w] + ", " : ""}${x.s.dur} menit</span><span>Zona ${J.IT[x.s.it].toLowerCase()}, sekitar ${x.z[0]}–${x.z[1]} denyut per menit</span></li>`).join("")}</ul></li>
      <li><h3>Kebutuhannya</h3><p class="ct-e"><b>${p10(r.E)}</b> kkal sehari</p><ul class="ct-j"><li><span>Tanpa latihan</span><b>${p10(d.E)}</b></li>${u.sesi.map((x) => `<li><span>${x.T.s}</span><b>+${p10(x.x)}</b></li>`).join("")}</ul><dl class="ct-m"><div><dt>Karbohidrat</dt><dd>${f(r.K)} g</dd></div><div><dt>Protein</dt><dd>${f(r.P)} g</dd></div><div><dt>Lemak</dt><dd>${f(r.F)} g</dd></div></dl><p>Di hari libur, karbohidratnya cukup ${f(d.K)} g.</p></li>
      <li class="ct-l"><h3>Menunya</h3><p>Porsi disusun mendekati kebutuhan tadi: ${p10(j.E)} kkal, karbohidrat ${f(j.K)} g, protein ${f(j.P)} g, lemak ${f(j.F)} g.</p><ul class="ct-w">${h.makan.map((m) => { const q = M.jumlah(m.isi); return `<li class="${/^(sebelum|setelah)/.test(m.w) ? "l" : ""}"><b>${M.W[m.w]}</b><span>${m.isi.map((i, n) => { const x = `${M.nama(i)} ${M.urt(i)}`; return n ? x[0].toLowerCase() + x.slice(1) : x; }).join(", ")}</span><em>${f(q.K)} g karbohidrat</em></li>`; }).join("")}</ul></li></ol>
      <div class="mkact"><button type="button" class="mkbtn" data-ctp>Pakai contoh ini, ganti dengan data saya</button><a class="mkbtn" href="contoh-gizi.html">Lihat contoh tenis, padel, dan lainnya</a></div>`;
  }
  W.addEventListener("click", (e) => { const b = e.target.closest("[data-ct]"); if (b) { a = +b.dataset.ct; gambar(); W.querySelector(`[data-ct="${a}"]`).focus({ preventScroll: true }); } if (e.target.closest("[data-ctp]")) H.pakai(D[a][1]); });
  gambar();
})();
