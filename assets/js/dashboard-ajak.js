/*
 * Dashboard pengelola: email ajakan memakai dasbor (program latihan dan konsultasi gizi) ke semua peserta atau anggota.
 * Daftar penerima dan pengiriman ditangani server (aksi kons-sj-tim, sub ajak, SiklusJuara.gs), hanya untuk KONS.ADMIN.
 */
document.addEventListener("DOMContentLoaded", () => {
  const MK = window.MK, S = window.SITE || {}, $ = (id) => document.getElementById(id), esc = (s) => MK.esc(String(s == null ? "" : s));
  const ENDPOINT = S.programEndpoint || S.otpEndpoint || "", demo = new URLSearchParams(location.search).has("demo");
  const JUDUL = { gizi: "Peserta Program Gizi", siklus: "Anggota Siklus Juara" };
  let token = "", sibuk = false;
  const naskah = {
    judul: "Mulai program latihan dan konsultasi gizi Anda di murykuswari.com",
    atlet: "Terima kasih sudah mendaftar di murykuswari.com. Dasbor Anda sudah siap dipakai untuk menyusun program latihan sampai hari lomba dan untuk konsultasi gizi olahraga.\n\nCara memulai:\n1. Tekan Mulai program latihan, lalu masuk memakai alamat email ini. Kode masuknya dikirim ke email Anda.\n2. Isi cabang olahraga dan tanggal lomba. Program latihannya tersusun otomatis.\n3. Catat setiap latihan: jam mulai, durasi, dan seberapa berat.\n4. Tekan Konsultasi gizi atlet, lalu isi asesmen untuk mendapat hitungan kebutuhan energi dan zat gizi.\n\nAtlet di bawah 18 tahun sebaiknya mengisinya bersama orang tua atau wali. Kalau ada yang membingungkan, balas saja email ini.",
    pelatih: "Terima kasih sudah mendaftar di murykuswari.com. Dasbor Anda sudah siap dipakai untuk menyusun program latihan atlet sampai hari lomba dan untuk konsultasi gizi mereka.\n\nCara memulai:\n1. Tekan Mulai program latihan, lalu masuk memakai alamat email ini. Kode masuknya dikirim ke email Anda.\n2. Buka menu Tim, tekan Undang atlet, lalu kirim tautannya ke atlet Anda.\n3. Susun program dan jadwal latihan tiap atlet. Rekomendasi sesinya tersedia dan bisa Anda ubah.\n4. Tekan Konsultasi gizi atlet untuk mengisi asesmen gizi bersama atlet Anda.\n\nKalau ada yang membingungkan, balas saja email ini."
  };
  // Selama masa gratis (SITE.gratis di config.js), isi email menyebut tanggal akhirnya setelah paragraf pembuka.
  if (MK.GRATIS) ["atlet", "pelatih"].forEach((p) => { naskah[p] = naskah[p].replace("\n\n", `\n\nGratis sampai ${MK.GRATIS}: program latihan, Pengukuran Lengkap, Pendampingan Atlet, dan Academy Premium bisa ${p === "atlet" ? "Anda pakai" : "Anda dan atlet Anda pakai"} tanpa biaya. Konsultasi langsung dengan ahli tetap berbayar.\n\n`); });
  window.addEventListener("mk-dash-muat", (e) => { token = e.detail.token; });
  async function api(p) {
    if (demo) return contoh(p);
    const r = await fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ aksi: "kons-sj-tim", sub: "ajak", token, ...p }), redirect: "follow" });
    if (!r.ok) throw new Error("http");
    const j = await r.json(); if (!j.ok) throw j; return j;
  }
  const contoh = (p) => p.lihat ? { ok: true, kuota: 58, orang: [["Rina Wulandari", "pelatih", 0, 1, ""], ["Bima Pratama", "atlet", 1, 1, ""], ["Laras Ayu", "atlet", 1, 1, new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 19).replace("T", " ")], ["Yoga Saputra", "atlet", 0, 1, ""], ["Nadia Putri", "atlet", 1, 0, ""], ["Dedi Hartono", "pelatih", 1, 1, "", 1]].map((q, i) => ({ n: q[0], e: `contoh${i}@contoh.id`, p: q[1], g: !!q[2], s: !!q[3], t: q[4], b: !!q[5] })) } : { ok: true, demo: true };
  const hari = (t) => t ? (Date.now() - Date.parse(String(t).slice(0, 10) + "T00:00:00")) / 864e5 : 999;
  const tgl = (t) => new Date(String(t).slice(0, 10) + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
  const tutup = (asal) => { $("d-modal").hidden = true; document.body.style.overflow = ""; if (asal && asal.isConnected) asal.focus(); };
  const bingkai = (g, isi) => `<button type="button" class="db-x" id="aj-tutup" aria-label="Tutup">×</button><div class="dj-dhead"><span class="eyebrow">Email ajakan</span><h2 id="dm-nama">${JUDUL[g]}</h2></div><div class="db-dbody" id="aj-badan">${isi}</div>`;

  async function buka(g, asal) {
    $("d-detail").innerHTML = bingkai(g, '<p class="note">Memuat daftar penerima…</p>');
    $("d-modal").hidden = false; $("d-modal").scrollTop = 0; document.body.style.overflow = "hidden"; $("aj-tutup").onclick = () => tutup(asal); $("aj-tutup").focus();
    const badan = $("aj-badan"); let j;
    try { j = await api({ lihat: true }); if (!j.orang) throw { pesan: "Fitur email ajakan belum aktif di server." }; } catch (er) {
      if (!badan.isConnected) return;
      badan.innerHTML = `<p class="note">${esc(er.pesan || "Daftar penerima belum bisa dimuat. Periksa koneksi.")}</p><button type="button" class="btn btn-ghost pg-sm" id="aj-ulang">Coba lagi</button>`; $("aj-ulang").onclick = () => buka(g, asal); return;
    }
    if (badan.isConnected) isi(g, asal, badan, j);
  }
  function isi(g, asal, badan, j) {
    const L = j.orang.filter((x) => g === "gizi" ? x.g : x.s).sort((a, b) => a.b - b.b || a.n.localeCompare(b.n)), adaP = L.some((x) => x.p === "pelatih" && !x.b), adaA = L.some((x) => x.p !== "pelatih" && !x.b);
    if (!L.some((x) => !x.b)) { badan.innerHTML = '<p class="note">Belum ada orang yang bisa dikirimi email di daftar ini. Akun pengelola dan akun demo tidak dihitung.</p>'; return; }
    const ket = (x) => [x.p === "pelatih" ? "Pelatih" : "Atlet", x.g && x.s ? "gizi dan Siklus Juara" : x.g ? "program gizi" : "Siklus Juara", x.b ? "mematikan email" : x.t ? "diajak " + tgl(x.t) : "belum pernah diajak"].join(" · ");
    badan.innerHTML = `<p class="note">Setiap orang menerima emailnya sendiri, jadi alamat email orang lain tidak terlihat. Yang sudah diajak dalam 7 hari terakhir tidak dicentang.</p>
      <div class="db-tanya-head"><h3 id="aj-jml" aria-live="polite"></h3><button type="button" class="btn btn-ghost pg-sm" id="aj-semua"></button></div>
      <div class="aj-list" role="group" aria-labelledby="aj-jml">${L.map((x, i) => `<label><input type="checkbox" data-i="${i}" ${x.b ? "disabled" : hari(x.t) >= 7 ? "checked" : ""}><span><strong>${esc(x.n || x.e)}</strong><small>${esc(x.n ? x.e : "")}</small><small>${esc(ket(x))}</small></span></label>`).join("")}</div>
      <div class="ds-form"><label class="ds-lebar">Judul email<input id="aj-judul" maxlength="120"></label>
        ${adaA ? '<label class="ds-lebar">Isi untuk atlet<textarea id="aj-atlet" rows="11" maxlength="2000"></textarea></label>' : ""}${adaP ? '<label class="ds-lebar">Isi untuk pelatih<textarea id="aj-pelatih" rows="11" maxlength="2000"></textarea></label>' : ""}</div>
      <p class="note">Sapaan "Halo" dan nama penerima, tombol Mulai program latihan, tombol Konsultasi gizi atlet, salam Anda, dan logo MK ditambahkan otomatis.</p>
      <div class="db-info aj-aksi"><button type="button" class="btn btn-primary pg-sm" id="aj-kirim"></button>${adaA ? '<button type="button" class="btn btn-ghost pg-sm" data-coba="atlet">Kirim contoh atlet ke saya</button>' : ""}${adaP ? '<button type="button" class="btn btn-ghost pg-sm" data-coba="pelatih">Kirim contoh pelatih ke saya</button>' : ""}</div>
      <p class="note" id="aj-hasil" role="status"></p>`;
    const kotak = [...badan.querySelectorAll("[data-i]")], bisa = kotak.filter((k) => !k.disabled), pilih = () => bisa.filter((k) => k.checked).map((k) => L[+k.dataset.i]), kirim = $("aj-kirim"), hasil = $("aj-hasil");
    $("aj-judul").value = naskah.judul; ["atlet", "pelatih"].forEach((p) => { if ($("aj-" + p)) $("aj-" + p).value = naskah[p]; });
    const segar = () => { const n = pilih().length; $("aj-jml").textContent = `${n} dari ${L.length} penerima dipilih`; $("aj-semua").textContent = n === bisa.length ? "Kosongkan pilihan" : "Pilih semua"; delete kirim.dataset.ya; kirim.textContent = `Kirim ke ${n} orang`; kirim.disabled = !n || sibuk; };
    const muatan = () => ({ judul: naskah.judul.trim(), teks: { atlet: naskah.atlet.trim(), pelatih: naskah.pelatih.trim() } });
    badan.addEventListener("input", (e) => { const k = e.target.id.replace("aj-", ""); if (k in naskah) naskah[k] = e.target.value; segar(); });
    $("aj-semua").onclick = () => { const v = pilih().length !== bisa.length; bisa.forEach((k) => { k.checked = v; }); segar(); };
    badan.querySelectorAll("[data-coba]").forEach((b) => { b.onclick = async () => {
      b.disabled = true; hasil.textContent = "Mengirim contoh…";
      try { const r = await api({ coba: b.dataset.coba, ...muatan() }); hasil.textContent = r.demo ? "Mode contoh tidak mengirim email." : `Contoh terkirim ke ${r.ke}.`; } catch (er) { hasil.textContent = er.pesan || "Contoh belum terkirim. Coba lagi."; }
      b.disabled = false;
    }; });
    kirim.onclick = async () => {
      const P = pilih(), m = muatan(); if (sibuk || !P.length) return;
      if (m.judul.length < 5 || P.some((x) => m.teks[x.p === "pelatih" ? "pelatih" : "atlet"].length < 10)) { hasil.textContent = "Isi judul dan isi emailnya dulu."; return; }
      if (!kirim.dataset.ya) { kirim.dataset.ya = 1; kirim.textContent = `Tekan lagi untuk mengirim ke ${P.length} orang`; if (j.kuota < P.length) hasil.textContent = `Kuota email hari ini cukup untuk ${j.kuota} orang. Sisanya bisa dikirim besok.`; return; }
      sibuk = true; kirim.disabled = true; kirim.textContent = "Mengirim…"; hasil.textContent = "Tunggu sampai selesai, jangan tutup halaman ini.";
      let t = "", baru = null;
      try {
        const r = await api({ ke: P.map((x) => x.e), ...m });
        t = r.demo ? "Mode contoh tidak mengirim email." : [`Terkirim ke ${r.terkirim} orang.`, r.lewat ? `${r.lewat} orang dilewati karena baru diajak kurang dari 12 jam lalu.` : "", r.gagal ? `${r.gagal} email gagal dikirim. Periksa alamatnya.` : "", r.sisa ? `${r.sisa} orang belum terkirim karena batas kirim. Kirim lagi nanti.` : ""].filter(Boolean).join(" ");
        if (!r.demo) baru = await api({ lihat: true }).catch(() => null);
      } catch (er) { t = er.pesan || "Koneksi terputus, jadi hasilnya belum pasti. Tutup lalu buka lagi: orang yang sudah dikirimi ditandai tanggalnya."; }
      sibuk = false; if (!badan.isConnected) { MK.toast(t); return; }
      if (baru) { isi(g, asal, badan, baru); $("aj-hasil").textContent = t; $("aj-hasil").scrollIntoView({ block: "center" }); } else { segar(); hasil.textContent = t; }
    };
    segar();
  }
  document.querySelectorAll("[data-ajak]").forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); buka(b.dataset.ajak, b); }));
});
