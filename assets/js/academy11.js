(()=>{
 const $=id=>document.getElementById(id);
 if($('quiz11')){
  const f=$('quiz11'),out=$('result11');
  f.onsubmit=e=>{
   e.preventDefault();
   const hints=['Convert both times into minutes before subtracting.','Use the first session as your denominator.','Add only the newcomers to the first group.'];
   const wrong=['minutes11','rate11','total11'].map((id,i)=>Number($(id).value)===[75,60,65][i]?'':hints[i]).filter(Boolean);
   out.textContent=wrong.length?(3-wrong.length)+'/3 correct. '+wrong.join(' '):'3/3 correct. You have 75 minutes. The return rate is 30 out of 50, or 60%. The 15 newcomers bring the total to 65 different people.';
   if(!wrong.length)window.mkTrack?.('field_class_complete')
  };f.onreset=()=>out.textContent=''
 }
 if($('tier11')){
  const el=$('tier11'),a=$('tierGo11');
  el.onchange=()=>{
   const [detail,url,label]=[
    ['Terbuka · Video dan kuis pengantar tanpa biaya. Progres kuis tersimpan di perangkat jika diizinkan.','academy.html','Mulai gratis'],
    ['Premium · '+(window.MK?.GRATIS?'Gratis sampai '+window.MK.GRATIS+'.':'Rp99.000 untuk 30 hari, tanpa perpanjangan otomatis.')+' Modul, empat latihan pilihan dan asesmen bersertifikat penyelesaian.','premium.html#masuk','Akses Premium'],
    ['Profesional · Ajukan diskusi privat tentang kasus atau riset. Tarif berdasarkan penawaran.','kontak.html?jenis=seminar&kelas=profesional','Ajukan sesi profesional'],
    ['Institusi · Pilih durasi, peserta dan agenda untuk tim. Harga sesuai penawaran.','institusi.html','Rancang kelas tim']
   ][el.selectedIndex];$('tierResult11').textContent=detail;a.href=url;a.textContent=label+' →'
  };el.onchange();a.onclick=()=>window.mkTrack?.('membership_path')
 }
 if($('staff11')){
  const input=$('staff11'),link=$('offer11');
  const update=()=>{
   const n=Number(input.value),i=$('pack11').selectedIndex,s=$('shift11').selectedIndex;
   if(!input.validity.valid||!Number.isInteger(n)||n<1){link.hidden=true;link.removeAttribute('href');$('plan11').textContent='Masukkan jumlah pekerja antara 1 dan 1.000.000.';$('phase11').textContent='';return}
   const groups=Math.ceil(n/25);
   $('plan11').textContent='Untuk '+n+' pekerja, siapkan '+groups+' kelompok diskusi berisi maksimal 25 orang. '+['Gunakan satu waktu bersama sesuai jam kerja.','Ulangi sesi inti pada tiap shift dan hitung peserta unik.','Sediakan sesi daring dengan lembar latihan yang sama.'][s];
   $('phase11').textContent=['Satu sesi · Survei awal, pembahasan kasus dan kuis penutup. Laporkan jumlah hadir dan skor peserta dengan dua hasil tes.','Minggu 1 petakan jadwal. Minggu 2–3 uji dua waktu kelas. Minggu 4 tinjau peserta unik dan proporsi yang kembali.','Minggu 1–2 sepakati indikator. Minggu 3–10 jalankan kegiatan dan tinjau kehadiran. Minggu 11–12 bandingkan data berpasangan dan susun rekomendasi HR.'][i];
   link.hidden=false;link.href='kontak.html?jenis=perusahaan&paket='+i+'&tim='+n+'&pola='+s
  };
  for(const id of ['pack11','staff11','shift11'])$(id).oninput=update;
  update();link.onclick=()=>window.mkTrack?.('wellness_plan')
 }
})();
