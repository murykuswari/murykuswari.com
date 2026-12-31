(() => {
 const get=id=>document.getElementById(id);
 const api=async(aksi,payload={})=>{
   const r=await fetch(window.SITE.programEndpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({aksi:aksi.startsWith('mk8-')?aksi:'mk3-'+aksi,...payload}),credentials:'omit',referrerPolicy:'no-referrer'});
   if(!r.ok)throw Error();
   const j=await r.json();
   if(!j.ok)throw new Error(j.pesan||'Layanan belum siap.');
   return j;
 };
 async function send(button,status,fn){
   button.disabled=true;status.textContent='Memproses…';
   try{await fn();}catch(e){status.textContent=e.name==='TypeError'||!e.message?'Koneksi terputus. Periksa jaringan dan coba kembali.':e.message;button.disabled=false;}
 }
 const join=get('mkjoin');
 if(join) join.onsubmit=e=>{
   e.preventDefault();
   send(join.querySelector('button'),get('joinstatus'),async()=>{
     await api('join',{email:get('joinmail').value,consent:get('joinok').checked,website:get('trap').value});
     get('joinstatus').textContent='Jika belum terdaftar, periksa email dan folder spam. Konfirmasi dalam 24 jam. Tautan sebelumnya tetap berlaku jika baru diminta.';
     join.reset();window.mkTrack?.('newsletter_request');
   });
 };
 const confirm=get('mkconfirm');
 if(confirm){
   const parts=new URLSearchParams(location.hash.slice(1)), stop=parts.has('stop'), code=parts.get(stop?'stop':'confirm');
   confirm.textContent=stop?'Berhenti berlangganan':'Konfirmasi langganan';
   get('mkinstruction').textContent=stop?'Hentikan pengiriman artikel ke alamat email ini.':'Terima artikel terbaru melalui email. Anda bisa berhenti kapan saja.';
   if(!code){confirm.hidden=true;get('mkinstruction').textContent='Buka tautan yang dikirim melalui email Anda.';}
   confirm.onclick=()=>send(confirm,get('result'),async()=>{
     await api(stop?'stop':'confirm',{code});history.replaceState(null,'',location.pathname);
     get('result').textContent=stop?'Langganan telah dihentikan.':'Langganan aktif. Edisi terbaru akan dikirim pada jadwal berikutnya.';
     get('mkinstruction').hidden=confirm.hidden=true;
   });
 }
 const contact=get('savelead');
 if(contact)contact.onsubmit=e=>{
   e.preventDefault();if(!get('brief').reportValidity() || !get('brief').dataset.detail)return;
   send(get('leadbtn'),get('leadstatus'),async()=>{
     await api('lead',{type:get('kind').value,who:get('who').value,when:get('when').value,what:get('brief').dataset.detail,email:get('leadmail').value,consent:get('leadok').checked,website:get('trap').value});
     get('brief').querySelectorAll('input,select,textarea,button').forEach(control=>control.disabled=true);contact.hidden=true;try{sessionStorage.removeItem('mk-undangan')}catch{}get('leadstatus').textContent='Permintaan sudah tersimpan. Anda tidak perlu mengirim ulang melalui email atau WhatsApp.';
     window.mkTrack?.('generate_lead');
   });
 };
 if(!get('crm'))return;
 const stages=['Baru','Dihubungi','Proposal','Sepakat','Ditutup'];
 const token=()=>{try{return JSON.parse(sessionStorage.getItem('mk-program-sesi')).token||'';}catch{return ''}};
 let rows=[];
 const text=(tag,value)=>{const node=document.createElement(tag);node.textContent=value;return node;};
 const day=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Jakarta'}).format(new Date());
 const due=r=>r[9] && r[9]<=day() && !stages.slice(3).includes(r[7]);
 const channels={seminar:'Seminar dan kelas',perusahaan:'Perusahaan',atlet:'Atlet',media:'Media',riset:'Riset'};
 function overview(){
  const list=get('summary7'),days=Number(get('days7').value);
  const from=new Date(day()+'T00:00:00Z');from.setUTCDate(from.getUTCDate()-days+1);
  const start=from.toISOString().slice(0,10);
  const fmt=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Jakarta'});
  const cohort=rows.filter(r=>!days||(Number.isFinite(Date.parse(r[1]))&&fmt.format(new Date(r[1]))>=start));
  const won=cohort.filter(r=>r[7]==='Sepakat').length;
  const open=cohort.filter(r=>!stages.slice(3).includes(r[7]));
  const ratio=cohort.length?(100*won/cohort.length).toLocaleString('id-ID',{maximumFractionDigits:1})+'%':'—';
  list.replaceChildren();
  const totals=text('div','');totals.append(text('h3','Konversi '+ratio),text('p',won+' sepakat dari '+cohort.length+' permintaan'),text('p',open.length+' masih terbuka'),text('p',open.filter(r=>!r[9]).length+' tanpa tanggal tindak lanjut'));
  list.append(totals);
  for(const [title,keys,index] of [['Status saat ini',stages,7],['Jenis permintaan',Object.keys(channels),2]]){
   const box=text('div','');box.append(text('h3',title));
   for(const k of keys){
    const n=cohort.filter(r=>r[index]===k).length;
    const p=text('p',(channels[k]||k)+' · '+n),meter=document.createElement('progress');
    meter.max=cohort.length||1;meter.value=n;meter.setAttribute('aria-label',channels[k]||k);p.append(meter);box.append(p);
   }
   list.append(box);
  }
 }
 const idr8=n=>n.toLocaleString('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0});
 let business8,sequence8=0;
 function render8(){
  if(!business8)return;
  const days=Number(get('days7').value),from=new Date(day()+'T00:00:00Z');
  from.setUTCDate(from.getUTCDate()-days+1);
  const start=from.toISOString().slice(0,10);
  const included=x=>{
   if(!days)return true;
   const s=String(x||'');
   const iso=/(?:Z|[+-]\d\d:\d\d)$/.test(s)&&Number.isFinite(Date.parse(s))?new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Jakarta'}).format(new Date(s)):s.slice(0,10);
   return /^\d{4}-\d{2}-\d{2}$/.test(iso)&&iso>=start&&iso<=day()
  };
  const {orders,payments,requests}=business8;
  const paid=orders.filter(r=>r[1]==='Lunas'&&included(r[3]));
  const consult=payments.filter(r=>included(r[0]));
  const academy=paid.reduce((s,r)=>s+r[2],0),other=consult.reduce((s,r)=>s+r[1],0);
  if(get('report11')){
   const tz=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Jakarta'});
   const local=v=>{const s=String(v||'');return /(?:Z|[+-]\d\d:\d\d)$/.test(s)&&Number.isFinite(Date.parse(s))?tz.format(new Date(s)):s.slice(0,10)};
   const prevStart=new Date(from.getTime()-days*86400000).toISOString().slice(0,10);
   const previous=v=>days>0&&local(v)>=prevStart&&local(v)<start;
   const prevA=orders.filter(r=>r[1]==='Lunas'&&previous(r[3])).reduce((a,x)=>a+x[2],0);
   const prevB=payments.filter(r=>previous(r[0])).reduce((a,x)=>a+x[1],0);
   const prev=prevA+prevB,total=academy+other,count=paid.length+consult.length;
   const leads=rows.filter(r=>included(r[1])),won=leads.filter(r=>r[7]==='Sepakat').length;
   const org=leads.filter(r=>r[2]==='perusahaan'||String(r[6]).includes('Institutional Academy'));
   const speakerRequests=leads.filter(r=>r[2]==='seminar'&&String(r[6]).includes('Undangan pembicara'));
   const partnershipRequests=leads.filter(r=>r[2]==='perusahaan'&&String(r[6]).includes('Kemitraan edukasi'));
   const pressRequests=leads.filter(r=>r[2]==='media');
   const pending=rows.filter(due).length,complete=paid.filter(r=>r[5]).length;
   const ratio=(n,d)=>d?(100*n/d).toLocaleString('id-ID',{maximumFractionDigits:1})+'%':'—';
   get('headline11').textContent=idr8(total)+' · '+count+' pembayaran lunas';
   get('delta11').textContent=days?'Periode sebelumnya '+idr8(prev)+' · '+(prev?((total>=prev?'Naik ':'Turun ')+ratio(Math.abs(total-prev),prev)):'Persentase perubahan tidak tersedia karena periode sebelumnya nol.'):'Seluruh periode · Tidak ada periode pembanding.';
   if(days&&total===prev)get('delta11').textContent='Tetap sama dengan periode sebelumnya · '+idr8(prev);
   const bands=get('bands11');bands.replaceChildren();
   for(const [label,value,detail] of [
    ['Kontribusi Academy',ratio(academy,total),idr8(academy)+' dari pembayaran bruto'],
    ['Rata-rata transaksi',count?idr8(Math.round(total/count)):'—','Seluruh pembayaran lunas dalam periode'],
    ['Penyelesaian Academy',ratio(complete,paid.length),complete+' bersertifikat dari '+paid.length+' pesanan yang lunas dalam periode'],
    ['Undangan pembicara',speakerRequests.length,speakerRequests.filter(r=>r[7]==='Sepakat').length+' sepakat · hanya pesan berlabel Undangan pembicara'],
    ['Kemitraan edukasi',partnershipRequests.length,partnershipRequests.filter(r=>r[7]==='Sepakat').length+' sepakat · bagian dari prospek organisasi dengan label kemitraan'],
    ['Permintaan media',pressRequests.length,'Hanya formulir tersimpan, tanpa email dan WhatsApp langsung'],
    ['Prospek organisasi',org.length,org.filter(r=>r[7]==='Sepakat').length+' sepakat · perusahaan dan permintaan berlabel Institutional Academy']
   ]){const card=text('div','');card.append(text('p',label),text('h3',String(value)),text('small',detail));bands.append(card)}
   get('action11').textContent='Seluruh periode · '+requests.length+' pengajuan perlu diperiksa dan '+pending+' tindak lanjut jatuh tempo.';
   const lines=[['Indikator','Nilai'],['Awal',days?start:'Seluruh periode'],['Akhir',day()],['Pembayaran bruto IDR',total],['Academy IDR',academy],['Layanan IDR',other],['Jumlah transaksi',count],['Pesanan Academy lunas',paid.length],['Pesanan tersebut bersertifikat',complete],['Permintaan masuk',leads.length],['Sepakat',won],['Organisasi',org.length],['Tindak lanjut jatuh tempo semua periode',pending],['Pengajuan manual semua periode',requests.length]];
   lines.push(['Undangan berlabel pembicara',speakerRequests.length],['Kemitraan berlabel edukasi',partnershipRequests.length],['Permintaan media',pressRequests.length]);
   if(days)lines.push(['Bruto periode sebelumnya IDR',prev]);
   get('csv11').onclick=()=>{
    if(!token()||!business8||get('crm').hidden)return;
    const href=URL.createObjectURL(new Blob(['\uFEFF'+lines.map(x=>x.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'})),a=text('a','CSV');
    a.href=href;a.download='Ringkasan-Academy-'+day()+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(href),10000)
   };
   get('report11').hidden=false
  }
  const stats=get('stats8');stats.replaceChildren();
  if(business8.learning){
   const card=text('div','');card.append(text('p','Masterclass · Semua periode'),text('h3',business8.learning.join(' / ')),text('small','Jumlah pesanan lunas yang menuntaskan masing-masing latihan 1 hingga 4, termasuk akses yang telah berakhir.'));stats.append(card)
  }
  if(business8.readiness){
   const r=business8.readiness,panel=text('div','');
   panel.append(text('p','Kesiapan pembayaran Academy'),text('h3',r.online?'Midtrans dikonfigurasi':'Konfirmasi admin'),text('small','Mode produksi '+(r.mode?'aktif':'belum aktif')+' · Kunci server '+(r.configured?'terisi':'belum terisi')+'. Status konfigurasi belum menjamin keberhasilan transaksi.'));
   stats.append(panel)
  }
  const cohort=orders.filter(r=>included(r[0])),converted=cohort.filter(r=>r[1]==='Lunas').length;
  const fraction=cohort.length?(100*converted/cohort.length).toLocaleString('id-ID',{maximumFractionDigits:1})+'%':'—';
  const cohortCard=text('div','');cohortCard.append(text('p','Konversi pesanan Academy'),text('h3',fraction),text('small',converted+' lunas dari '+cohort.length+' pesanan dibuat pada periode ini'));stats.append(cohortCard);
  for(const [title,value,desc] of [['Pembayaran tercatat',idr8(academy+other),'Berdasarkan tanggal pelunasan'],['Academy',idr8(academy),paid.length+' pembayaran'],['Konsultasi dan layanan',idr8(other),consult.length+' transaksi pada tabel pembayaran'],['Akses aktif',orders.filter(r=>r[4]).length,'Semua periode · '+orders.filter(r=>r[5]).length+' sertifikat']]){
   const card=text('div','');card.append(text('p',title),text('h3',value),text('small',desc));stats.append(card)
  }
  const q=get('queue8');q.replaceChildren(text('h3','Konfirmasi manual · '+requests.length));
  for(const [order,name,email,created] of requests){
   const details=text('details','');details.append(text('summary',name+' · '+created.slice(0,10)),text('p',email+' · '+order),text('p','Cocokkan mutasi pembayaran Rp99.000 dan nomor pesanan di rekening penerima. Persetujuan membuka akses selama 30 hari.'));
   for(const choice of ['yes','no']){
    const b=text('button',choice==='yes'?'Konfirmasi dana masuk':'Tolak pengajuan');b.type='button';b.className='mkbtn';
    b.onclick=async()=>{
     if(!window.confirm((choice==='yes'?'Dana Rp99.000 sudah diterima dan akses akan diaktifkan untuk ':'Tolak pengajuan ')+name+' ('+order+')?'))return;
     b.disabled=true;
     try{await api('mk8-decision',{token:token(),choice,order,amount:99000});await businessLoad8()}
     catch(e){get('status8').textContent=e.message;b.disabled=false}
    };details.append(b)
   }q.append(details)
  }
 }
 function reset8(){if(get('report11')){get('report11').hidden=true;get('csv11').onclick=null;get('bands11').replaceChildren();for(const key of ['headline11','delta11','action11'])get(key).textContent=''}sequence8++;business8=null;get('stats8').replaceChildren();get('queue8').replaceChildren()}
 async function businessLoad8(){
  reset8();const seq=sequence8,session=token();get('status8').textContent='Memuat pembayaran…';
  try{
   const result=await api('mk8-business',{token:session});if(seq!==sequence8||session!==token())return;
   business8=result;get('status8').textContent='Hanya pembayaran berstatus lunas. Transaksi demo dan pesanan yang sedang ditinjau dikecualikan.';render8()
  }catch(e){if(seq===sequence8)get('status8').textContent='Data pembayaran belum tersedia. Muat ulang atau masuk kembali.'}
 }


 get('days7').onchange=()=>{overview();render8()};
 function draftFor(r){
  if(r[2]==='perusahaan'&&String(r[6]).includes('Kemitraan edukasi'))return 'Terima kasih atas usulan kemitraan edukasi. Mohon lengkapi nama sponsor, sumber pendanaan, audiens, jadwal, dan hak penggunaan yang diharapkan. Kami akan meninjau kesesuaian serta independensi ilmiah. https://murykuswari.com/kemitraan.html';
  const topics={seminar:['kelas atau seminar','pusat-belajar.html#kelas','topik, audiens, dan pilihan jadwal'],perusahaan:['program perusahaan','corporate-wellness.html','sasaran program dan pola kerja tim'],riset:['kolaborasi riset','publikasi.html','pertanyaan penelitian dan rencana waktu'],atlet:['pendampingan atlet','layanan.html#atlet','tujuan pendampingan dan kalender latihan tanpa data pribadi atlet'],media:['wawancara','berita.html#redaksi','format wawancara dan tenggat redaksi']};
  const [name,path,detail]=topics[r[2]]||['kerja sama','layanan.html','tujuan kegiatan'];
  const ask=r[7]==='Proposal'?'Apakah ada bagian usulan yang perlu kami jelaskan atau sesuaikan?':'Untuk menyiapkan pembahasan, bolehkah kami mengonfirmasi '+detail+'?';
  return ['Selamat siang,','Terima kasih atas permintaan terkait '+name+'. '+ask,'Bahan rujukan untuk diskusi kita tersedia di https://murykuswari.com/'+path,'Salam,','Tim Mury Kuswari'].join('\n\n');
 }


 function render(){
   const q=get('query').value.trim().toLowerCase(),sel=get('filter').value,box=get('records');box.replaceChildren();
   const matches=rows.filter(r=>(!sel||(sel==='missing'?(!r[9]&&!stages.slice(3).includes(r[7])):sel==='due'?due(r):r[7]===sel))&&r.slice(2,7).join(' ').toLowerCase().includes(q));
   get('total').textContent=matches.length+' permintaan';
   for(const r of matches){
     const el=document.createElement('details'), summary=text('summary',r[3]+' · '+r[2]+' · '+r[7]+(due(r)?' · Jatuh tempo':''));
     el.append(summary,text('p',new Date(r[1]).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'})+' WIB · '+r[5]),text('p',r[6]));
     const mail=text('a',r[4]);mail.href='mailto:'+r[4];el.append(mail);
     const status=document.createElement('select');stages.forEach(v=>status.add(new Option(v,v)));status.value=r[7];
     const note=document.createElement('textarea');note.value=r[8];note.maxLength=500;
     const next=document.createElement('input');next.type='date';next.value=r[9];
     for(const [title,input] of [['Status',status],['Tindak lanjut',next],['Catatan internal',note]]){
       const label=text('label',title);label.append(input);el.append(label);
     }
     const btn=text('button','Simpan perubahan'),msg=text('p','');msg.role='status';btn.className='mkbtn';el.append(btn,msg);
     btn.onclick=()=>send(btn,msg,async()=>{
       await api('edit',{token:token(),id:r[0],version:r[11],status:status.value,note:note.value,next:next.value});
       await load('Perubahan disimpan.');
     });
     if(!stages.slice(3).includes(r[7])){
       const draft=text('details','');draft.append(text('summary','Draf tindak lanjut'));
       const copy=text('textarea','');copy.value=draftFor(r);copy.rows=9;copy.setAttribute('aria-label','Draf untuk disalin');
       const copyButton=text('button','Salin draf');copyButton.className='mkbtn';copyButton.type='button';
       copyButton.onclick=()=>window.MK.copyText(copy.value);
       draft.append(text('p','Tinjau dan sesuaikan sebelum menghubungi pemohon. Draf ini tidak disimpan atau dikirim otomatis.'),copy,copyButton);el.append(draft);
     }
     box.append(el);
   }
 }
 async function load(message=''){
   get('crm').hidden=true;get('loginmsg').textContent='Memeriksa sesi…';
   try{
     if(!token())throw Error('Masuk di Dashboard Konsultasi, lalu pilih Prospek di tab yang sama.');
     const data=await api('list',{token:token()});rows=data.rows;
     const metrics=get('metrics');metrics.replaceChildren();
     for(const [label,value] of [['Prospek',rows.length],['Baru',rows.filter(r=>r[7]==='Baru').length],['Jatuh tempo',rows.filter(due).length],['Sepakat',rows.filter(r=>r[7]==='Sepakat').length],['Newsletter aktif',data.active],['Menunggu konfirmasi',data.pending]]){
       const card=text('div',label);card.append(text('strong',value));metrics.append(card);
     }
     get('schedule').textContent='Newsletter · '+(data.timer?'Otomatis, sekitar pukul 08 WIB':'Pemicu belum aktif')+' · '+(data.last||'Belum ada laporan kirim');
     overview();businessLoad8();get('crm').hidden=false;get('loginmsg').textContent=message;render();
   }catch(e){rows=[];reset8();get('summary7').replaceChildren();get('records').replaceChildren();get('loginmsg').textContent=e.message||'Tidak dapat memuat data.';}
 }
 stages.forEach(v=>get('filter').add(new Option(v,v)));
 get('filter').onchange=get('query').oninput=render;get('refreshcrm').onclick=()=>load();
 window.addEventListener('pagehide',()=>{rows=[];reset8();get('summary7').replaceChildren();get('records').replaceChildren();get('crm').hidden=true;});
 window.addEventListener('pageshow',e=>{if(e.persisted)load();});
 document.addEventListener('visibilitychange',()=>{
   if(!document.hidden && !token()){get('records').replaceChildren();rows=[];reset8();get('crm').hidden=true;get('loginmsg').textContent='Silakan masuk kembali.';}
 });
 setInterval(()=>{
   let current;
   try{current=JSON.parse(sessionStorage.getItem('mk-program-sesi'));}catch{}
   if(!current || !current.token || current.sampai<=Date.now()){
     rows=[];reset8();get('summary7').replaceChildren();get('records').replaceChildren();get('crm').hidden=true;
     get('loginmsg').textContent='Masuk melalui Dashboard Konsultasi untuk melihat prospek.';
   }
 },30000);
 load();
})();
