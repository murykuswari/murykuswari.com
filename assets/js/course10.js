
(()=>{
 const $=id=>document.getElementById(id),btn=$('print10');
 const routes={kampus:['Kampus','Telaah kritis','Bandingkan dua kelompok, periksa penyebut dan susun ringkasan bukti untuk diskusi mahasiswa.','Memo ilmiah satu halaman'],klub:['Klub olahraga','Gizi hari latihan','Petakan jadwal, audit catatan minum dan diskusikan keterbatasan pengukuran bersama pelatih.','Lembar audit sesi latihan'],kantor:['Perusahaan','Evaluasi kebugaran','Hitung peserta unik lintas shift, tinjau retensi dan rancang pengukuran tindak lanjut tanpa data kesehatan individu.','Ringkasan untuk HR']};
 if($('jalur')){
  const update=()=>{
   const [group,title,lesson,product]=routes[$('jalur').value],mins=Number($('durasi').value),n=$('jumlah').valueAsNumber;
   $('plan10').textContent=group+' · '+title;
   $('goal10').textContent=lesson;
   $('agenda10').textContent='Pembukaan 10 menit · konsep '+(mins/3)+' menit · praktik '+(mins-20-mins/3)+' menit · ulasan 10 menit.';
   $('result10').textContent='Luaran yang diusulkan • '+product+'.'+($('jumlah').validity.valid?' Untuk '+n+' peserta, siapkan '+Math.ceil(n/5)+' kelompok berisi maksimal lima orang.':'');
  };
  $('program10').oninput=update;update();
  $('program10').onsubmit=()=>window.mkTrack?.('institution_brief');
  btn.onclick=()=>{
   if(!$('program10').reportValidity())return;
   $('paper10').textContent=['MURY KUSWARI   /   INSTITUTIONAL ACADEMY',$('plan10').textContent,$('jumlah').value+' peserta · '+$('durasi').value+' menit',...['goal10','agenda10','result10'].map(k=>$(k).textContent),'Usulan awal untuk diskusi. Biaya, ketersediaan pengajar dan akses peserta mengikuti penawaran tertulis.','murykuswari.com/institusi.html · mury@esaunggul.ac.id'].join('\n\n');window.print()
  }
 }else{
  $('trial10').oninput=()=>{
   const n=Number($('paired10').value);
   $('answer10').textContent=n===32?'Tepat. Sebanyak 24 dari 32 orang dengan tes lengkap membaik (75%). Cakupan data lengkap adalah 32 dari 40 orang (80%).':n===40?'24/40 menunjukkan bagian dari seluruh pendaftar yang diketahui membaik. Untuk pertanyaan ini, gunakan peserta dengan dua hasil tes.':'Pilih kelompok yang menjadi dasar perbandingan.';
   if(n===32)window.mkTrack?.('masterclass_trial')
  };
  $('memoform10').onsubmit=e=>{
   e.preventDefault();const values=['find10','limit10','act10'].map(k=>$(k).value.trim());
   if(values.some(x=>!x))return;
   $('paper10').textContent=['MURY KUSWARI   /   SPORTS NUTRITION MASTERCLASS','Memo latihan mandiri',...values.map((v,i)=>['01   Temuan','02   Keterbatasan','03   Tindakan'][i]+'\n'+v),'murykuswari.com/masterclass.html · Kasus simulasi'].join('\n\n');window.print()
  };
  $('memoform10').onreset=()=>{$('paper10').textContent=''};
 }
 window.addEventListener('afterprint',()=>{$('paper10').textContent=''})
})();
