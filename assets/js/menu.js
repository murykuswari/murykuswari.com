/* Perancang menu 1–7 hari (menu.html). Perlu akun dengan profil lengkap. Hitungan: kalkulator.js (MKHitung), pangan.js, menu-mesin.js. */
(function () {
  const S = window.SITE || {}, URL_ = S.programEndpoint || S.otpEndpoint || "", SK = "mk-program-sesi", IK = "mk-ingat", KL = (new URLSearchParams(location.search).get("klien") || "").replace(/[^\w-]/g, ""), LK = KL ? "mk-menu-" + KL : "mk-menu", JK = KL ? "mk-jadwal-" + KL : "mk-jadwal", $ = (i) => document.getElementById(i), esc = (s) => MK.esc(String(s == null ? "" : s));
  const M = window.MKMenu, D = window.PANGAN, B = D.B, fmt = (n, d = 0) => Number(n).toLocaleString("id-ID", { maximumFractionDigits: d }), R = $("mn");
  const baca = (st, k) => { try { return JSON.parse(st.getItem(k) || "null"); } catch (e) { return null; } }, tulis = (st, k, v) => { try { st.setItem(k, JSON.stringify(v)); } catch (e) { /* penyimpanan diblokir */ } };
  const HR = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"], LT = [["0-0", "Istirahat"], ["45-0", "Ringan 45 menit"], ["60-0", "Ringan 60 menit"], ["60-1", "Sedang 60 menit"], ["90-1", "Sedang 90 menit"], ["120-1", "Sedang 120 menit"], ["90-2", "Berat 90 menit"], ["120-2", "Berat 120 menit"], ["150-2", "Berat 150 menit"], ["180-2", "Berat 180 menit"]];
  const SET = { umum: { karbo: ["nasi", "roti", "kentang", "mi"], hewani: ["ayam", "telur", "tongkol", "sapi"], nabati: ["tempe", "tahu"], sayur: ["bayam", "kangkung", "wortel", "buncis"], buah: ["pisang", "pepaya", "jeruk"], susu: ["susu"], lemak: ["alpukat", "kacangtanah", "minyak"] },
    hemat: { karbo: ["nasi", "ubi", "singkong", "jagung"], hewani: ["telur", "kembung", "lele"], nabati: ["tempe", "tahu", "oncom"], sayur: ["kangkung", "bayam", "taoge", "kacangpanjang"], buah: ["pisang", "pepaya", "semangka"], susu: ["susukedelai"], lemak: ["kacangtanah", "minyak", "kelapa"] },
    nabati: { karbo: ["nasimerah", "ubi", "kentang", "roti"], hewani: ["telur"], nabati: ["tempe", "tahu", "kacangmerah"], sayur: ["bayam", "daunsingkong", "buncis", "wortel"], buah: ["pisang", "pepaya", "alpukat", "jeruk"].filter((x) => B[x].g === "buah"), susu: ["susukedelai", "yoghurt"], lemak: ["alpukat", "kacangtanah", "minyak"] } };
  let st = null, tok = "", email = "", profil = null, klien = null, L = "muat", buka = null, info = "", simpan_ = "";
  async function kirim(p) { const c = new AbortController(), t = setTimeout(() => c.abort(), 45000); try { const r = await fetch(URL_, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(p), redirect: "follow", signal: c.signal }); return await r.json(); } finally { clearTimeout(t); } }

  const umur = (l) => { const x = new Date(l + "T00:00"), t = new Date(); return isNaN(x) ? 25 : t.getFullYear() - x.getFullYear() - (t.getMonth() * 100 + t.getDate() < x.getMonth() * 100 + x.getDate() ? 1 : 0); };
  const target = (d) => { const g = MKHitung.gizi({ ...st.q, dur: d.dur, it: d.it, sesi: d.sesi || undefined }); return { E: 4 * g.K + 4 * g.P + 9 * g.F, K: g.K, P: g.P, F: g.F }; };
  const baru = (q) => ({ v: 2, mode: q && (q.jad || q.sesi) ? "detail" : "cepat", satu: !!(q && q.sesi), jad: q && window.MKJadwal.sah(q.jad) ? q.jad : q && window.MKJadwal.sahH(q.sesi) ? [q.sesi, ...Array.from({ length: 6 }, () => [{ t: "libur", dur: 0, it: 0 }])] : null, q: q || ((d) => ({ jk: profil?.jk || d.jk || "L", bb: d.bb || "", tb: d.tb || "", us: umur(profil?.tglLahir || ""), cb: d.cb && MKHitung.CB.some((c) => c[0] === d.cb) ? d.cb : "bulutangkis", dur: d.dur ?? 90, it: d.it ?? 1, lemak: window.MKData?.lemak()?.v }))(window.MKData?.isi || {}), jam: "sore", hr: [], pilih: JSON.parse(JSON.stringify(SET.umum)), a: 0, n: 3 });
  const lat = (d) => d.sesi ? window.MKJadwal.label(d.sesi) : LT.find((x) => x[0] === `${d.dur}-${d.it}`)?.[1] || (d.dur ? ["Ringan", "Sedang", "Berat"][d.it] + ` ${d.dur} menit` : "Istirahat");
  const ingat = () => { tulis(localStorage, LK, { email, st }); };
  const sah = (q) => q.bb >= 30 && q.bb <= 250 && q.tb >= 130 && q.tb <= 230 && q.us >= 18 && q.us <= 90;
  /* mode detail: hari mengikuti jadwal seminggu */
  function pakaiMode() { const Q = window.MKRumus; if (st.mode === "detail") { if (!st.jad) { const j = baca(localStorage, JK); st.jad = window.MKJadwal.sah(j) ? j : window.MKJadwal.contoh(); } st.hr.forEach((d, i) => { const a = Q.latihan(st.jad[i]); d.sesi = st.jad[i]; d.dur = a.reduce((x, y) => x + y.dur, 0); d.it = a.reduce((x, y) => Math.max(x, y.it), 0); d.tipe = Q.utama(st.jad[i]); }); } else st.hr.forEach((d) => { delete d.sesi; delete d.tipe; }); }
  function setHari(n) { while (st.hr.length < n) { const d = st.hr.length ? st.hr[st.hr.length - 1] : { dur: st.q.dur, it: st.q.dur ? st.q.it : 0 }; st.hr.push({ dur: d.dur, it: d.it }); } st.hr.length = n; st.n = n; st.a = Math.min(st.a, n - 1); pakaiMode(); }
  function susun(i) { const d = st.hr[i]; d.t = target(d); M.hari(d, st.pilih, st.jam, i + (d.geser || 0)); }

  /* ---------- tampilan ---------- */
  const langkah = (n) => `<ol class="mn-l">${["Kebutuhan", "Pilih bahan", "Menu"].map((t, i) => `<li${i === n ? ' aria-current="step"' : ""}><button type="button" data-ke="${i}"${i > n && !(st.hr[0] && st.hr[0].makan) ? " disabled" : ""}>${i + 1}. ${t}</button></li>`).join("")}</ol>`;
  const pil = (n, o, v) => `<div class="kc" role="group">${o.map((x) => `<button type="button" data-${n}="${x[0]}" aria-pressed="${String(x[0]) === String(v)}">${x[1]}</button>`).join("")}</div>`;
  function vTarget() {
    const q = st.q, ok = sah(q);
    return `${langkah(0)}<div class="mn-2"><section class="mn-k"><h2>${klien ? "Data " + esc(klien.nama) : "Data atlet"}</h2><p>${klien ? 'Menu ini disusun untuk klien Anda. <a href="klien.html">Kembali ke daftar klien</a>' : "Terisi dari kalkulator gizi. Ubah bila perlu."}</p>
      <span class="kl">Jenis kelamin</span>${pil("jk", [["L", "Laki-laki"], ["P", "Perempuan"]], q.jk)}<div class="k3"><label>Berat, kg<input id="m-bb" inputmode="decimal" maxlength="5" value="${esc(q.bb)}"></label><label>Tinggi, cm<input id="m-tb" inputmode="decimal" maxlength="5" value="${esc(q.tb)}"></label><label>Usia<input id="m-us" inputmode="numeric" maxlength="2" value="${esc(q.us)}"></label></div>
      <label>Cabang olahraga<select id="m-cb">${MKHitung.CB.map((c) => `<option value="${c[0]}"${c[0] === q.cb ? " selected" : ""}>${c[1]}</option>`).join("")}</select></label></section>
      <section class="mn-k"><h2>Jadwal latihan</h2><span class="kl">Menu untuk berapa hari?</span>${pil("n", [1, 2, 3, 5, 7].map((x) => [x, x + " hari"]), st.n)}<span class="kl">Biasanya latihan kapan?</span>${pil("jam", [["pagi", "Pagi"], ["siang", "Siang"], ["sore", "Sore"]], st.jam)}
      <span class="kl">Seberapa detail?</span>${pil("md", [["cepat", "Cepat"], ["detail", "Detail, lebih presisi"]], st.mode)}<p>${st.mode === "detail" ? "Pilih jenis latihan tiap hari. Porsi dan pembagian makannya mengikuti." : "Cukup pilih lama dan beratnya latihan."}</p>${st.mode === "detail" ? window.MKJadwal.html(st.satu && st.n < 7 ? st.jad.slice(0, st.n) : st.jad, (d, h) => h < st.n ? (ok ? fmt(Math.round(target(st.hr[h]).E / 10) * 10) + " kkal" : "") : "tidak dibuatkan menu") : `<span class="kl">Latihan tiap hari</span><ul class="mn-hr">${st.hr.map((d, i) => `<li><label><span>${HR[i]}</span><select data-hr="${i}">${(LT.some((x) => x[0] === `${d.dur}-${d.it}`) ? LT : [[`${d.dur}-${d.it}`, lat(d)], ...LT]).map((x) => `<option value="${x[0]}"${x[0] === `${d.dur}-${d.it}` ? " selected" : ""}>${x[1]}</option>`).join("")}</select></label><b>${ok ? fmt(Math.round(target(d).E / 10) * 10) + " kkal" : ""}</b></li>`).join("")}</ul>`}</section></div>
      <p class="mn-er" role="alert">${esc(info)}</p><div class="mn-bw"><button type="button" class="kb u" data-ke="1">Lanjut pilih bahan</button></div>`;
  }
  function vBahan() {
    return `${langkah(1)}<h2>Bahan apa yang tersedia dan disukai?</h2><p>Pilih beberapa di tiap kelompok supaya menunya bergilir. Mulai dari paket ini, lalu sesuaikan.</p><div class="kc mn-pk"><button type="button" data-set="umum">Umum</button><button type="button" data-set="hemat">Hemat</button><button type="button" data-set="nabati">Lebih banyak nabati</button></div>
      <div class="mn-g">${Object.keys(D.KEL).map((g) => `<fieldset class="mn-k g-${g}"><legend>${D.KEL[g]}</legend><div class="mn-c">${Object.values(B).filter((b) => b.g === g).map((b) => `<label><input type="checkbox" data-b="${b.id}"${(st.pilih[g] || []).includes(b.id) ? " checked" : ""}><span>${b.n}</span></label>`).join("")}</div></fieldset>`).join("")}</div>
      <p class="mn-er" role="alert">${esc(info)}</p><div class="mn-bw"><button type="button" class="kb u" data-susun>Susun menu ${st.n} hari</button><button type="button" class="kb" data-ke="0">Kembali</button></div>`;
  }
  const beda = (a, b) => Math.abs(a - b) / b <= .1;
  const meter = (n, a, t, s, k) => `<div class="mt ${k}"><span>${n}</span><b>${fmt(a)}<small> / ${fmt(t)} ${s}</small></b><i><em style="width:${Math.min(100, 100 * a / t)}%"></em></i></div>`;
  const status = (h) => { const u = [["karbohidrat", h.j.K, h.t.K], ["protein", h.j.P, h.t.P], ["lemak", h.j.F, h.t.F]].filter((x) => !beda(x[1], x[2])); return u.length ? `<p class="mn-st w">Belum pas: ${u.map((x) => `${x[0]} ${x[1] < x[2] ? "kurang" : "lebih"} ${fmt(Math.abs(x[1] - x[2]))} g`).join(", ")}. Ubah bahan atau tekan Susun ulang.</p>` : '<p class="mn-st">Sesuai kebutuhan, selisih di bawah 10%.</p>'; };
  function vMenu() {
    const h = st.hr[st.a], z = M.jumlah(M.semua(h)); h.j = z;
    return `${langkah(2)}<div class="mn-tab" role="tablist" aria-label="Hari">${st.hr.map((d, i) => `<button type="button" role="tab" aria-selected="${i === st.a}" data-a="${i}"><b>${HR[i]}</b><span>${lat(d)}</span></button>`).join("")}</div>
      <div class="mn-mt">${meter("Energi", z.E, h.t.E, "kkal", "e")}${meter("Karbohidrat", z.K, h.t.K, "g", "k")}${meter("Protein", z.P, h.t.P, "g", "p")}${meter("Lemak", z.F, h.t.F, "g", "l")}</div>${status(h)}
      <p class="mn-pt">Ketuk satu bahan untuk mengganti, mengubah cara olah, atau porsinya. Porsi lain menyesuaikan otomatis.</p>
      <div class="mn-w">${h.makan.map((m, a) => { const q = M.jumlah(m.isi); return `<section class="mn-m w-${m.w}"><header><h3>${M.W[m.w]}</h3><span>${fmt(q.E)} kkal</span></header><ul>${m.isi.map((i, b) => `<li><button type="button" data-ubah="${a}-${b}"><b>${M.nama(i)}</b><span>${M.urt(i)} (${fmt(i.n * B[i.b].pk)} g)${i.kunci ? ", dikunci" : ""}</span><em>${fmt(M.gizi(i).E)} kkal</em></button></li>`).join("")}</ul><p>Karbohidrat ${fmt(q.K)} g, protein ${fmt(q.P)} g, lemak ${fmt(q.F)} g</p><button type="button" class="mn-t" data-tambah="${a}">+ Tambah bahan</button></section>`; }).join("")}</div>
      <div class="mn-ak"><button type="button" class="kb u" data-kartu>Unduh menu hari ini untuk Story atau feed</button>${st.n > 1 ? '<button type="button" class="kb" data-kminggu>Unduh ringkasan minggu</button>' : ""}<button type="button" class="kb" data-simpan>${simpan_ || "Simpan ke akun"}</button><button type="button" class="kb" data-ulang>Susun ulang hari ini</button>${st.n > 1 ? '<button type="button" class="kb" data-salin>Pakai menu ini di hari dengan latihan sama</button>' : ""}</div><p class="mn-er" role="status">${esc(info)}</p>
      <details class="mn-d"><summary>Cara membaca porsi dan sumber angkanya</summary><p>Kebutuhan energi memakai rumus Kemenkes RI (2021) dan nilai MET tiap jenis latihan. Lemak 0,8–1,0 g/kg, protein 1,5–2,0 g/kg menurut jenis latihan, dan karbohidrat mengisi sisanya. Pembagian ke waktu makan berubah: hari gim dan daya tahan memberi porsi lebih besar di sekitar latihan, hari latihan beban memberi protein lebih banyak setelahnya. Bila latihan lebih dari sekali sehari, makan utama di antara sesi menjadi waktu pemulihan.</p><p>Porsi dihitung dari satuan penukar. Berat adalah berat bersih: nasi, umbi kukus, jagung, dan sayur dalam keadaan matang, sedangkan lauk, kentang, mi, bihun, dan pasta dalam keadaan mentah.</p><p>Kandungan gizi memakai Tabel Komposisi Pangan Indonesia (Kemenkes RI, 2020). Bahan yang tidak ada di tabel itu, yaitu ayam tanpa kulit, lele, havermut, dan kurma, dihitung dari Daftar Bahan Makanan Penukar.</p><p>Tambahan minyak saat digoreng, per 100 g bahan: tempe 10 g, tahu 6 g, telur 4 g, ikan dan daging 5 g. Angkanya titik tengah dari pasangan mentah dan goreng di tabel yang sama serta hasil ukur Sundari dkk. (2015). Tumis memakai takaran ½ sendok teh minyak, kuah santan 40 g santan. Merebus, mengukus, dan membakar tidak menambah minyak.</p></details>`;
  }
  function vMasuk() { return `<section class="mn-gate"><h2>Rancang menu dengan akun gratis</h2><p>${L === "profil" ? "Tinggal melengkapi profil Anda, lalu menu bisa langsung disusun." : "Hitung kebutuhan gizi, buat akun dengan email, lalu susun menu sampai tujuh hari. Menunya tersimpan di akun Anda."}</p><div class="kact"><button type="button" class="kb u" data-akun>${L === "profil" ? "Lengkapi profil" : "Buat akun atau masuk"}</button><a class="kb" href="kalkulator.html#gizi">Hitung kebutuhan dulu</a></div></section>`; }
  function gambar(atas) { R.innerHTML = L === "muat" ? '<p class="mn-mu">Membuka akun Anda…</p>' : L === "masuk" || L === "profil" ? vMasuk() : [vTarget, vBahan, vMenu][st.l || 0](); info = ""; if (atas) R.scrollIntoView({ block: "start" }); }

  /* ---------- lembar ubah bahan ---------- */
  let dlg; const lembar = () => { if (dlg) return dlg; dlg = document.createElement("dialog"); dlg.className = "krt mn-dl"; document.body.append(dlg); dlg.addEventListener("click", klikLembar); dlg.addEventListener("change", (e) => { if (e.target.id === "u-b") { const i = isi(); i.b = e.target.value; const o = B[i.b].ol; if (!o.includes(i.o)) i.o = o[0]; i.kunci = 0; i.n = Math.max(1, M.langkah(B[i.b])[1]); ubah(); } }); return dlg; };
  const isi = () => st.hr[st.a].makan[buka.a].isi[buka.b];
  const ubah = () => { M.cocok(st.hr[st.a]); simpan_ = ""; ingat(); gambarLembar(); };
  function gambarLembar() {
    const i = isi(), b = B[i.b], g = M.gizi(i), m = st.hr[st.a].makan[buka.a], ol = b.ol.filter(Boolean), kl = b.g === "hewani" || b.g === "nabati" ? ["hewani", "nabati"] : [b.g];
    dlg.innerHTML = `<div class="kr-atas"><h2>${M.nama(i)}</h2><button type="button" class="kr-x" aria-label="Tutup">×</button></div><div class="kr-form"><p>${M.W[m.w]}, ${HR[st.a]}</p>
      <label>Ganti bahan<select id="u-b">${kl.map((k) => `<optgroup label="${D.KEL[k]}">${Object.values(B).filter((x) => x.g === k).map((x) => `<option value="${x.id}"${x.id === b.id ? " selected" : ""}>${x.n}</option>`).join("")}</optgroup>`).join("")}</select></label>
      ${ol.length > 1 ? `<div><span class="kl">Cara olah, untuk porsi ini</span><div class="mn-ol">${ol.map((o) => `<button type="button" data-o="${o}" aria-pressed="${o === i.o}"><b>${o === "biasa" ? "Nasi biasa" : D.OLAH[o][0].toUpperCase() + D.OLAH[o].slice(1)}</b><span>${fmt(M.gizi({ ...i, o }).E)} kkal</span></button>`).join("")}</div></div>` : ""}
      <div><span class="kl">Porsi</span><div class="mn-ps"><button type="button" data-p="-1" aria-label="Kurangi porsi">−</button><div><b>${M.urt(i)}</b><span>${fmt(i.n * b.pk)} g, ${M.angka(i.n) || "¼"} penukar</span></div><button type="button" data-p="1" aria-label="Tambah porsi">+</button></div></div>
      ${i.kunci ? '<button type="button" class="kr-l" data-lepas>Kembalikan porsi otomatis</button>' : ""}<p class="mn-iz">${fmt(g.E)} kkal, karbohidrat ${fmt(g.K)} g, protein ${fmt(g.P)} g, lemak ${fmt(g.F)} g</p>
      <div class="kr-aksi"><button type="button" class="kr-u" data-tutup>Selesai</button><button type="button" class="kr-b" data-buang>Hapus dari menu</button></div></div>`;
  }
  function klikLembar(e) {
    if (e.target === dlg || e.target.closest(".kr-x,[data-tutup]")) { dlg.close(); return gambar(); } const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.tb) { const m = st.hr[st.a].makan[buka.a], x = B[b.dataset.tb]; m.isi.push({ b: x.id, o: x.ol[0], n: Math.max(1, M.langkah(x)[1]) }); buka.b = m.isi.length - 1; return ubah(); }
    const i = isi();
    if (b.dataset.o != null) { const k = i.kunci; i.o = b.dataset.o; i.kunci = 1; M.cocok(st.hr[st.a]); i.kunci = k; simpan_ = ""; ingat(); gambarLembar(); }
    if (b.dataset.p) { const l = M.langkah(B[i.b]); i.n = Math.min(l[2] + 2, Math.max(l[1], Math.round((i.n + b.dataset.p * l[0]) * 100) / 100)); i.kunci = 1; ubah(); }
    if ("lepas" in b.dataset) { i.kunci = 0; ubah(); }
    if ("buang" in b.dataset) { st.hr[st.a].makan[buka.a].isi.splice(buka.b, 1); M.cocok(st.hr[st.a]); simpan_ = ""; ingat(); dlg.close(); gambar(); }
  }
  function lembarTambah(a) { buka = { a, b: -1 }; lembar().innerHTML = `<div class="kr-atas"><h2>Tambah ke ${M.W[st.hr[st.a].makan[a].w].toLowerCase()}</h2><button type="button" class="kr-x" aria-label="Tutup">×</button></div><div class="kr-form">${Object.keys(D.KEL).map((g) => `<div><span class="kl">${D.KEL[g]}</span><div class="mn-c">${Object.values(B).filter((x) => x.g === g).map((x) => `<button type="button" data-tb="${x.id}">${x.n}</button>`).join("")}</div></div>`).join("")}</div>`; dlg.showModal(); }

  const jadwalBaru = () => { pakaiMode(); st.basi = 1; if (!st.satu || st.n > 1) tulis(localStorage, JK, st.jad); ingat(); gambar(); };
  /* ---------- kejadian ---------- */
  function bacaIsian() { const q = st.q, a = (i) => parseFloat(String($(i).value).replace(",", ".")) || 0; if ($("m-bb")) { q.bb = a("m-bb"); q.tb = a("m-tb"); q.us = a("m-us"); q.cb = $("m-cb").value; } }
  R.addEventListener("input", (e) => { if (/^m-/.test(e.target.id)) { bacaIsian(); if (sah(st.q)) R.querySelectorAll(".mn-hr b").forEach((b, i) => { b.textContent = fmt(Math.round(target(st.hr[i]).E / 10) * 10) + " kkal"; }); st.basi = 1; ingat(); } });
  R.addEventListener("change", (e) => {
    const t = e.target; if (st && st.jad && window.MKJadwal.ubah(st.jad, e)) { bacaIsian(); return jadwalBaru(); } if (t.dataset.hr) { const [d, i] = t.value.split("-").map(Number); Object.assign(st.hr[t.dataset.hr], { dur: d, it: i }); st.basi = 1; ingat(); gambar(); }
    if (t.dataset.b) { const g = B[t.dataset.b].g, s = new Set(st.pilih[g] || []); t.checked ? s.add(t.dataset.b) : s.delete(t.dataset.b); st.pilih[g] = Object.keys(B).filter((x) => s.has(x)); ingat(); }
  });
  R.addEventListener("click", async (e) => {
    if (st && st.jad && window.MKJadwal.ubah(st.jad, e)) { bacaIsian(); jadwalBaru(); return; }
    const b = e.target.closest("button"); if (!b) return; const x = b.dataset;
    if ("akun" in x) { tulis(sessionStorage, "mk-lanjut", "menu.html"); location.href = "kalkulator.html#akun"; return; }
    if (x.jk) { bacaIsian(); st.q.jk = x.jk; st.basi = 1; } else if (x.jam) { bacaIsian(); st.jam = x.jam; st.basi = 1; } else if (x.n) { bacaIsian(); setHari(+x.n); st.basi = 1; } else if (x.md) { bacaIsian(); st.mode = x.md; if (x.md === "detail" && st.n < 7) setHari(7); else { if (x.md === "cepat") st.hr.forEach((d) => { if (d.dur) { const L = LT.map((z) => z[0].split("-").map(Number)).filter((z) => z[0]); const p = L.reduce((a, z) => Math.abs(z[0] - d.dur) + 40 * Math.abs(z[1] - d.it) < Math.abs(a[0] - d.dur) + 40 * Math.abs(a[1] - d.it) ? z : a); d.dur = p[0]; d.it = p[1]; } }); pakaiMode(); } st.basi = 1; }
    else if (x.set) st.pilih = JSON.parse(JSON.stringify(SET[x.set]));
    else if (x.ke) { bacaIsian(); if (+x.ke && !sah(st.q)) { info = st.q.us < 18 ? "Kalkulator ini untuk usia 18 tahun ke atas. Atlet yang lebih muda sebaiknya dibantu ahli gizi bersama orang tua." : "Lengkapi berat, tinggi, dan usia dulu."; return gambar(); } if (x.ke === "2" && st.basi) x.ke = "1"; st.l = +x.ke; ingat(); return gambar(1); }
    else if ("susun" in x) { const p = st.pilih; if (!(p.karbo || []).length) { info = "Pilih minimal satu sumber karbohidrat."; return gambar(); } if (!(p.hewani || []).length && !(p.nabati || []).length) { info = "Pilih minimal satu lauk hewani atau nabati."; return gambar(); } st.hr.forEach((d, i) => { d.geser = 0; susun(i); }); st.basi = 0; st.l = 2; st.a = 0; simpan_ = ""; ingat(); window.mkTrack?.("menu_susun"); return gambar(1); }
    else if (x.a) st.a = +x.a;
    else if (x.ubah) { const [a, c] = x.ubah.split("-").map(Number); buka = { a, b: c }; lembar(); gambarLembar(); dlg.showModal(); return; }
    else if (x.tambah) return lembarTambah(+x.tambah);
    else if ("ulang" in x) { const d = st.hr[st.a]; d.geser = (d.geser || 0) + 1; susun(st.a); simpan_ = ""; }
    else if ("salin" in x) { const h = st.hr[st.a]; let n = 0; st.hr.forEach((d, i) => { if (i !== st.a && lat(d) === lat(h)) { d.makan = JSON.parse(JSON.stringify(h.makan)); d.t = { ...h.t }; n++; } }); info = n ? `Menu ${HR[st.a]} dipakai di ${n} hari lain.` : "Tidak ada hari lain dengan latihan yang sama."; simpan_ = ""; }
    else if ("kartu" in x) return kartu(); else if ("kminggu" in x) return kartuMinggu();
    else if ("simpan" in x) return simpan(b); else return;
    ingat(); gambar();
  });
  const pendek = (n) => n.replace(" tanpa kulit", "").replace("Daging sapi kurus", "Daging sapi").replace("Minyak goreng untuk memasak", "minyak").replace(" ambon", "").replace(" atau pasta", "").replace(" jalar kuning", "");
  function kartu() {
    const h = st.hr[st.a], z = h.j, mn = h.makan.map((m) => [M.W[m.w], m.isi.filter((i) => !["minyak", "zaitun"].includes(i.b)).map((i) => `${pendek(M.nama(i))} ${M.urt(i)}`).join(", ")]);
    const cb = MKHitung.CB.find((c) => c[0] === st.q.cb)?.[1] || "";
    window.MKKartu.buka({ berkas: "menu-" + HR[st.a].toLowerCase(), jenis: "menu", warna: h.tipe === "gim" || (h.dur && h.it === 2) ? "o" : "b", pita: "Menu Atlet", label: `${HR[st.a]}, ${lat(h).toLowerCase()}`, judul: h.dur ? "Menu hari latihan" : "Menu hari istirahat", makro: { K: z.K, P: z.P, F: z.F }, kkal: z.E, menu: mn, ajak: "Susun menumu, gratis", kaki: "www.murykuswari.com/menu", nama: profil?.peran === "atlet" ? profil?.nama : "", cabor: cb });
  }
  function kartuMinggu() {
    const T = window.MKRumus.TIPE, cb = MKHitung.CB.find((c) => c[0] === st.q.cb)?.[1] || "";
    window.MKKartu.buka({ berkas: "gizi-seminggu", jenis: "minggu", warna: "b", pita: "Menu Atlet", label: "Karbohidrat dan protein tiap hari", judul: "Minggu latihan saya", minggu: st.hr.map((d, i) => { const z = M.jumlah(M.semua(d)); return { h: HR[i], l: d.sesi ? window.MKJadwal.pendek(d.sesi) : lat(d), c: T[d.sesi ? d.tipe : d.dur ? ["teknik", "interval", "gim"][d.it] : "libur"].c, K: z.K, P: z.P, E: z.E }; }), ajak: "Susun minggumu, gratis", kaki: "www.murykuswari.com/menu", nama: profil?.peran === "atlet" ? profil?.nama : "", cabor: cb });
  }
  async function simpan(b) {
    b.disabled = true; b.textContent = "Menyimpan…"; const h0 = st.hr[0], ring = { q: st.q, jam: st.jam, pilih: st.pilih, n: st.n, mode: st.mode, jad: st.jad, hr: st.hr.map((d) => ({ dur: d.dur, it: d.it, sesi: d.sesi, tipe: d.tipe, makan: d.makan })) };
    try {
      const tgl = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10), j = await kirim({ aksi: "kons-ukur-simpan", token: tok, klienId: KL, jenis: "dasar", modul: [`Menu ${st.n} hari`], ringkas: st.hr.map((d, i) => `${HR[i]} (${lat(d)}): ${fmt(M.jumlah(M.semua(d)).E)} kkal`).join("\n"), data: { tanggal: tgl, jenis: "dasar", angka: {}, ringkas: { menu: `Menu ${st.n} hari, mulai ${fmt(h0.t.E)} kkal` }, menu: ring } });
      if (!j.ok) { if (j.ulang) { try { sessionStorage.removeItem(SK); } catch (e) { /* abaikan */ } L = "masuk"; return gambar(); } info = j.pesan || "Belum tersimpan. Coba lagi."; } else { simpan_ = klien ? "Tersimpan untuk " + klien.nama : "Tersimpan di akun"; window.mkTrack?.("menu_simpan"); }
    } catch (e) { info = "Belum tersimpan. Periksa internet, lalu coba lagi."; } gambar();
  }

  /* Menu untuk klien pelatih atau ahli gizi (?klien=ID): data tubuh dari asesmen atau pengukuran terakhirnya. */
  function qKlien(j) {
    const r = (klien.riwayat || []).slice(-1)[0], i = (r && r.input) || {}, c = klien.cabor, o = {};
    (j.pengukuran || []).filter((x) => x.klienId === KL).sort((a, b) => String(a.waktu) < String(b.waktu) ? -1 : 1).forEach((x) => { const a = { ...((x.data || {}).input || {}), ...((x.data || {}).angka || {}) }; if (+a.bb) o.bb = +a.bb; if (+a.tb) o.tb = +a.tb; });
    return { jk: klien.jk, bb: o.bb || i.bb || "", tb: o.tb || i.tb || "", us: umur(klien.tglLahir), cb: MKHitung.CB.some((x) => x[0] === c) ? c : ({ pencaksilat: "beladiri", taekwondo: "beladiri", karate: "beladiri", judo: "beladiri", maraton: "larijauh", renang: "renangjauh", kebugaran: "gym", binaraga: "gym" })[c] || "bulutangkis", dur: 90, it: 1 };
  }

  /* ---------- mulai ---------- */
  async function mulai() {
    gambar(); const s = baca(sessionStorage, SK), t = baca(localStorage, IK); let j = null;
    try { if (s && s.sampai > Date.now()) { j = await kirim({ aksi: "kons-riwayat", token: s.token }); if (j.ok) tok = s.token; } if (!(j && j.ok) && t && t.sampai > Date.now()) { j = await kirim({ aksi: "kons-lanjut", ingat: t.token }); if (j.ok) { tok = j.token; tulis(sessionStorage, SK, { token: j.token, email: j.email, sampai: Date.now() + (j.jam || 6) * 3600e3 }); if (j.ingat) tulis(localStorage, IK, { token: j.ingat.token, sampai: j.ingat.sampai, email: j.email }); } } }
    catch (e) { R.innerHTML = '<p class="mn-mu">Layanan belum bisa dihubungi. Periksa internet, lalu muat ulang halaman ini.</p>'; return; }
    if (!(j && j.ok)) { L = "masuk"; return gambar(); } email = j.email; profil = j.profil; window.MKData?.tarik(j); if (!profil) { L = "profil"; return gambar(); }
    if (KL) { klien = (j.klienPraktisi || []).find((k) => k.id === KL); if (!klien) { R.innerHTML = '<p class="mn-mu">Klien ini tidak ada di akun Anda. <a href="klien.html">Buka daftar klien</a></p>'; return; } }
    const q = KL ? null : baca(sessionStorage, "mk-menu-q"), lk = baca(localStorage, LK); L = "siap";
    if (lk && lk.email === email && lk.st && lk.st.v) st = lk.st;
    else { const u = (j.pengukuran || []).filter((x) => x.data && x.data.menu && (x.klienId || "") === KL).sort((a, b) => String(a.waktu) < String(b.waktu) ? 1 : -1)[0]; if (u) { const m = u.data.menu; st = { ...baru(m.q), ...m, v: 2, a: 0, l: 2 }; st.hr.forEach((d) => { d.t = target(d); M.cocok(d); }); } }
    if (st && st.v !== 2) { st = { ...st, v: 2, mode: "cepat", jad: null }; st.hr.forEach((d) => { if (d.makan) { d.t = target(d); M.cocok(d); } }); }
    if (q) { try { sessionStorage.removeItem("mk-menu-q"); } catch (e) { /* abaikan */ } const lama = st; st = baru(q); if (lama) { st.pilih = lama.pilih; st.jam = lama.jam; if (st.mode !== "detail") st.n = lama.n; } if (st.mode === "detail") { st.n = st.satu ? 1 : 7; if (!st.satu) tulis(localStorage, JK, st.jad); } }
    if (!st) st = baru(KL ? qKlien(j) : undefined); if (st.hr.length !== st.n) setHari(st.n); if (st.l === 2 && !st.hr[0].makan) st.l = 0; ingat(); gambar();
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", mulai) : mulai();
})();
