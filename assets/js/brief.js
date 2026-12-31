(() => {
  const el = id => document.getElementById(id);
  const kind = el('kind');
  const requested = new URLSearchParams(location.search).get('jenis');
  if ([...kind.options].some(o=>o.value===requested)) kind.value=requested;
  const value=id=>el(id+'6').value;
  const preset=new URLSearchParams(location.search).get('kelas');
  if(kind.value==='seminar' && ['tim','riset'].includes(preset)){
    el('format6').value='Kelas privat';
    el('duration6').value=preset==='tim'?'90 menit':'60 menit';
    el('what').value=preset==='tim'?'Gizi di hari latihan untuk pelatih. Mohon penawaran kelas.':'Dari jurnal ke praktik untuk kampus. Mohon penawaran kelas.';
  }
  if(kind.value==='seminar'&&['profesional','institusi'].includes(preset)){
   el('format6').value='Kelas privat';
   el('what').value=preset==='profesional'?'Academy Profesional · Mohon penawaran sesi pendalaman kasus.':'Academy Institusi · Mohon penawaran untuk kelas tim dan akses peserta.';
  }
  if(kind.value==='seminar'&&preset==='institusi'){
   const q=new URLSearchParams(location.search),track={kampus:'Kampus · telaah penelitian dan memo ilmiah',klub:'Klub · logistik latihan dan audit hidrasi',kantor:'Perusahaan · evaluasi program kebugaran'}[q.get('jalur')];
   if(typeof track==='string'){
    const size=Number(q.get('jumlah')),duration=q.get('durasi');
    if(Number.isInteger(size)&&size>0&&size<=1000000)el('size6').value=size;
    if(['60','90','120'].includes(duration))el('duration6').value=duration+' menit';
    el('what').value='Institutional Academy · '+track+'. Mohon penawaran, pilihan jadwal, lembar praktik dan opsi akses Premium untuk peserta.'
   }
  }
  if(kind.value==='perusahaan'){
   const p=new URLSearchParams(location.search),n=Number(p.get('tim')),i=p.get('paket'),s=p.get('pola');
   if(['0','1','2'].includes(i)&&['0','1','2'].includes(s)&&Number.isInteger(n)&&n>=1&&n<=1000000){
    el('goal6').selectedIndex=Number(i);el('shift6').selectedIndex=Number(s);el('people6').selectedIndex=n<=30?1:n<=100?2:n<=500?3:4;
    el('what').value='Corporate Wellness · '+['Edukasi gizi 1 sesi','Partisipasi 4 minggu','Evaluasi 12 minggu'][i]+' untuk '+n+' pekerja. Mohon usulan jadwal, metode evaluasi dan biaya.'
   }
  }
  const q12=new URLSearchParams(location.search),slot=q12.get('agenda'),minutes=q12.get('menit'),size=Number(q12.get('peserta'));
  const sponsor=q12.get('mitra');
  if(kind.value==='seminar'&&['0','1','2'].includes(slot)&&['30','60','90'].includes(minutes)&&Number.isInteger(size)&&size>=1&&size<=1000000){
   el('duration6').value=minutes+' menit';el('size6').value=size;
   el('format6').value=minutes==='90'?'Lokakarya':'Seminar';
   el('what').value='Undangan pembicara · '+['Gizi di hari pertandingan','Menilai bukti penelitian','Evaluasi kebugaran pekerja'][slot]+'. Mohon informasi jadwal dan biaya.'
  }
  // Rancangan dari halaman Pembicara. Biodata dibawa lewat tab ini, tidak lewat alamat halaman.
  if(kind.value==='seminar'&&slot==='undangan'){
   let d=null;try{d=JSON.parse(sessionStorage.getItem('mk-undangan'))}catch{}
   if(d&&d.topik&&d.nama){
    const both=d.nama+' · '+d.instansi,fits=both.length<=90;
    el('who').value=fits?both:d.nama;
    el('format6').value=['Seminar','Webinar','Lokakarya','Kuliah tamu','Pelatihan','Kelas privat','Kegiatan lain'][d.jenis]||'Seminar';
    el('duration6').value=d.menit+' menit';el('size6').value=d.peserta;el('leadmail').value=d.email;
    el('what').value=['Undangan pembicara','Kegiatan: '+d.kegiatan,'Topik: '+d.topik,fits?'':'Instansi: '+d.instansi,'WhatsApp: '+d.wa,'Mohon informasi jadwal dan biaya.'].filter(Boolean).join('\n');
    el('what').rows=6;
   }
  }
  const partner=kind.value==='perusahaan'&&['0','1','2'].includes(sponsor)&&Number.isInteger(size)&&size>=1&&size<=1000000;
  if(partner)el('what').value='Kemitraan edukasi · '+['Seri belajar mandiri','Lokakarya kasus','Program partisipasi pekerja'][sponsor]+'. Sasaran '+size+' orang. Mohon diskusi lingkup, biaya, pengungkapan sponsor dan hak penggunaan.';
  const local=new Date();
  el('date6').min=new Date(local.getTime()-local.getTimezoneOffset()*60000).toISOString().slice(0,10);
  function update(){
    for(const [id,type] of [['event6','seminar'],['org6','perusahaan']]){
      el(id).disabled=el(id).hidden=kind.value!==type||(partner&&id==='org6');
    }
    el('what').maxLength=kind.value==='perusahaan'?300:kind.value==='seminar'?490:600;
    el('what').placeholder=kind.value==='perusahaan'?'Kendala, periode dan tujuan tim':'Topik, tujuan atau kebutuhan khusus';
    el('date6').required=!!value('time');
    const option=(id,arr)=>arr[el(id+'6').selectedIndex];
    el('idea6').textContent=option('goal',['Seminar gizi dan kuis singkat.','Uji dua jadwal, bandingkan kehadiran.','Lokakarya evaluasi dan retensi.'])+' '+option('shift',['Coba jeda siang.','Ulangi per shift.','Sediakan akses daring.'])+' '+option('data',['Catat jumlah pendaftar dan peserta.','Tinjau tren kehadiran agregat.'])+(el('people6').selectedIndex>=3?' Mulai dari satu unit.':'');
  }
  update();
  function summary(){
    if(kind.value==='seminar')return [value('format'),value('duration'),value('size')?value('size')+' peserta':'',value('date'),value('time')?value('time')+' '+value('zone'):''].filter(Boolean).join(' · ');
    if(kind.value==='perusahaan'&&partner)return '';
    if(kind.value==='perusahaan')return [value('goal'),value('people')+' pekerja',value('shift'),'Data hadir: '+value('data'),'Usulan: '+el('idea6').textContent].join(' · ');
    return '';
  }
  el('brief').addEventListener('input',update);
  el('brief').addEventListener('input',()=>{
    delete el('brief').dataset.detail; el('send').hidden=true; el('leadok').checked=false;
    el('draft').textContent='Siapkan kembali pesan setelah mengubah isian.';
    for (const id of ['who','what']) el(id).setCustomValidity('');
  });
  el('brief').addEventListener('submit',event=>{
    event.preventDefault();
    for(const id of ['who','what']) if(!el(id).value.trim()){
      el(id).setCustomValidity('Lengkapi bagian ini.'); el(id).reportValidity(); return;
    }
    const detail=[summary(),el('what').value.trim()].filter(Boolean).join('\n');
    const simpan=detail.replace(/\s*\n+\s*/g,' · '); // server menyimpan satu baris
    if(simpan.length>600){el('what').setCustomValidity('Ringkas catatan agar total pesan maksimal 600 karakter.');el('what').reportValidity();return}
    el('brief').dataset.detail=simpan;
    const title=kind.selectedOptions[0].text;
    const msg=['Yth. Dr. Mury Kuswari,','',el('who').value.trim()+' ingin berdiskusi tentang '+title.toLowerCase()+'.',el('when').value.trim(),detail,el('leadmail').value.trim()?'Email: '+el('leadmail').value.trim():'','','Terima kasih.'].join('\n');
    el('draft').textContent=msg;
    el('email').href='mailto:'+window.SITE.email+'?subject='+encodeURIComponent(title)+'&body='+encodeURIComponent(msg);
    el('wa').hidden=!window.SITE.whatsapp;
    el('wa').href=window.MK.waLink(msg);
    el('send').hidden=false;
    el('leadmail').focus();
  });
  el('copy').onclick=()=>window.MK.copyText(el('draft').textContent);
})();
