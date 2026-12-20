(()=>{
const $=id=>document.getElementById(id),track=name=>window.mkTrack?.(name);
const paths=['coach','work','study'],key='mk-academy-1';
let profile='',done=new Set();
try{
 const v=JSON.parse(localStorage.getItem(key));
 if(v&&paths.includes(v.path)&&Array.isArray(v.done)){profile=v.path;done=new Set(v.done.filter(n=>[1,2,3].includes(n)))}
}catch{}
function localStorageAvailable(){try{return !!localStorage.getItem(key)}catch{return false}}
function store(){
 try{localStorage.setItem(key,JSON.stringify({path:profile,done:[...done]}));return true}catch{return false}
}
function link(box,href,title){
 const a=document.createElement('a');a.className='mkbtn';a.href=href;a.textContent=title+' →';box.append(a);
}
const next=()=>[paths.indexOf(profile)+1,1,2,3].find(n=>n&&!done.has(n));
if($('member7')){
 const form=$('member7'),p=$('path7'),msg=$('state7'),del=$('remove7');form.hidden=false;
 function show(){
   del.hidden=!profile;$('activate7').textContent=profile?'Simpan pilihan':'Aktifkan profil gratis';
   if(!profile)return;
   p.value=profile;msg.textContent=done.size+' dari 3 modul selesai di perangkat ini. ';
   link(msg,'academy.html#'+(next()?'modul-'+next():'next7'),next()?'Lanjutkan kelas':'Lihat hasil');
 }
 show();
 function plan7(){
 const slot=$('plan7');slot.replaceChildren();
 const path=$('path7').value,all={coach:['Catatan latihan','Mulai dari audit botol minum, lalu gunakan jurnal untuk mendokumentasikan sesi berikutnya.','assets/cv/Jurnal-Latihan-Mury-Kuswari.pdf','Unduh jurnal','kontak.html?jenis=seminar&kelas=tim','Bahas kelas klub'],work:['Partisipasi pekerja','Mulai dengan pembagi yang tepat. Gunakan dua jadwal sebagai contoh sebelum memetakan kebutuhan perusahaan.','durasi-tele-exercise.html','Baca riset','kontak.html?jenis=perusahaan','Mulai asesmen HR'],study:['Menilai bukti','Tinjau kekuatan klaim di modul ketiga, lalu gunakan lembar kerja untuk diskusi kelompok.','assets/cv/Field-Lab-Mury-Kuswari.pdf','Unduh Field Lab','kontak.html?jenis=seminar&kelas=riset','Ajukan kelas kampus']};
 const [title,desc,url,label,service,call]=all[path];
 const b=document.createElement('h3'),p=document.createElement('p');b.textContent=title;p.textContent=desc;slot.append(b,p);
 link(slot,'academy.html#modul-'+(paths.indexOf(path)+1),'Mulai modul');link(slot,url,label);link(slot,service,call);
}
p.onchange=plan7;plan7();
$('agenda7').onclick=()=>{
 const order=[...new Set([paths.indexOf(p.value)+1,1,2,3])];
 const rows=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Mury Kuswari//Academy//ID'];
 const now=new Date(),stamp=now.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
 const date7=n=>{const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+n);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('')};
 order.forEach((n,i)=>{
   const day=1+i*3;
   rows.push('BEGIN:VEVENT','UID:mkacademy-'+date7(day)+'-'+n+'@murykuswari.com','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+date7(day),'DTEND;VALUE=DATE:'+date7(day+1),'SUMMARY:Academy - '+['Catatan latihan','Partisipasi','Menilai bukti'][n-1],'DESCRIPTION:https://murykuswari.com/academy.html#modul-'+n,'TRANSP:TRANSPARENT','END:VEVENT');
 });
 rows.push('END:VCALENDAR','');
 const u=URL.createObjectURL(new Blob([rows.join('\r\n')],{type:'text/calendar;charset=utf-8'}));
 const a=document.createElement('a');a.href=u;a.download='Academy-Mury-Kuswari.ics';a.click();setTimeout(()=>URL.revokeObjectURL(u),3000);
};
 form.onsubmit=e=>{
   e.preventDefault();const prev=profile;profile=p.value;
   if(!store()){profile=prev;msg.textContent='Penyimpanan browser tidak tersedia. Anda tetap dapat belajar tanpa profil.';return}
   if(!prev)track('academy_profile');show();
 };
 del.onclick=()=>{
  if(!confirm('Hapus profil dan seluruh kemajuan Academy di browser ini?'))return;
  try{localStorage.removeItem(key)}catch{msg.textContent='Profil belum dapat dihapus.';return}
  profile='';done.clear();p.value='coach';plan7();msg.textContent='Profil dan kemajuan lokal telah dihapus.';show();
 };
}
if($('score7')){
 $('score7').parentElement.hidden=false;
 function update(){
   $('score7').textContent=done.size+' dari 3 modul selesai';document.querySelector('.v7meter progress').value=done.size;
   $('save7').textContent=profile?'Kemajuan tersimpan di browser ini.':'Kemajuan sementara. Aktifkan penyimpanan di bawah sebelum meninggalkan kelas.';
   const box=$('next7');box.replaceChildren();
   if(!profile){
    const b=document.createElement('button');b.textContent='Simpan di browser ini';b.className='mkbtn';
    b.onclick=()=>{profile=paths[([...done][0]||1)-1];if(store()){track('academy_profile');update()}else{profile='';$('save7').textContent='Penyimpanan diblokir oleh browser.'}};
    box.append(b);
   }
   if(next())link(box,'#modul-'+next(),'Buka modul '+next());
   else {
    const title=document.createElement('h3');title.textContent='Kelas selesai · 6 soal terjawab benar';box.prepend(title);
    link(box,profile==='work'?'kontak.html?jenis=perusahaan':profile==='study'?'kontak.html?jenis=seminar&kelas=riset':'pusat-belajar.html#kelas','Rancang kelas lanjutan');
    link(box,'membership.html#edisi','Ikuti artikel terbaru');
   }
 }
 document.querySelectorAll('.quiz7').forEach((f,i)=>{
  f.hidden=false;const feedback=f.querySelector('[role=status]'),detail=f.querySelector('div'),summary=f.closest('details').querySelector('summary small');
  function badge(){if(done.has(i+1))summary.textContent='✓ Selesai'}
  badge();f.onchange=()=>{feedback.textContent='';detail.hidden=true};
  f.onsubmit=e=>{
   e.preventDefault();const answer=new FormData(f);const wrong=[1,2].filter(n=>answer.get('q'+n)!==f.dataset.key[n-1]);
   detail.hidden=false;
   if(wrong.length){feedback.textContent='Periksa kembali soal '+wrong.join(' dan ')+'. Baca pembahasan lalu coba lagi.';return}
   feedback.textContent='Benar keduanya. Modul selesai.';
   if(!done.has(i+1)){done.add(i+1);track('academy_pass');if(done.size===3)track('academy_finish')}
   badge();update();if(profile&&(!localStorageAvailable()||!store()))$('save7').textContent='Kemajuan terbaru belum tersimpan. Periksa penyimpanan browser.';
  };
 });
 function reveal(){if(/^#modul-[123]$/.test(location.hash)){const d=$(location.hash.slice(1));d.open=true;d.scrollIntoView()}}
 window.addEventListener('hashchange',reveal);update();reveal();
}
if($('filter7')){
 const filter=$('filter7'),cards=[...document.querySelectorAll('[data-group]')];
 filter.closest('.v7filters').hidden=false;
 const find=$('find11');
 filter.onchange=()=>{let count=0;const q=(find?.value||'').trim().toLowerCase();for(const c of cards){c.hidden=(!!filter.selectedIndex&&+c.dataset.group!==filter.selectedIndex)||!!q&&!c.textContent.toLowerCase().includes(q);if(!c.hidden)count++}$('count7').textContent=count+' pilihan';if($('empty11'))$('empty11').hidden=!!count};
 if(find)find.oninput=filter.onchange;
 filter.onchange();
 for(const c of cards)c.onclick=()=>track(c.dataset.group==='1'?'store_download':['4','5'].includes(c.dataset.group)?'store_class':'store_service');
}
})();
