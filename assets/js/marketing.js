(() => {
 const get=id=>document.getElementById(id);
 const api=async(aksi,payload={})=>{
   const r=await fetch(window.SITE.programEndpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({aksi:'mk3-'+aksi,...payload}),credentials:'omit',referrerPolicy:'no-referrer'});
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
     get('brief').querySelectorAll('input,select,textarea,button').forEach(control=>control.disabled=true);contact.hidden=true;get('leadstatus').textContent='Permintaan sudah tersimpan. Anda tidak perlu mengirim ulang melalui email atau WhatsApp.';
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
 function render(){
   const q=get('query').value.trim().toLowerCase(),sel=get('filter').value,box=get('records');box.replaceChildren();
   const matches=rows.filter(r=>(!sel||(sel==='due'?due(r):r[7]===sel))&&r.slice(2,7).join(' ').toLowerCase().includes(q));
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
     box.append(el);
   }
 }
 async function load(message=''){
   get('crm').hidden=true;get('loginmsg').textContent='Memeriksa sesi…';
   try{
     if(!token())throw Error('Masuk di Dashboard Konsultasi, lalu pilih Prospek di tab yang sama.');
     const data=await api('list',{token:token()});rows=data.rows;
     const metrics=get('metrics');metrics.replaceChildren();
     for(const [label,value] of [['Prospek',rows.length],['Baru',rows.filter(r=>r[7]==='Baru').length],['Jatuh tempo',rows.filter(due).length],['Sepakat',rows.filter(r=>r[7]==='Sepakat').length],['Pelanggan aktif',data.active],['Menunggu konfirmasi',data.pending]]){
       const card=text('div',label);card.append(text('strong',value));metrics.append(card);
     }
     get('schedule').textContent='Newsletter · '+(data.timer?'Otomatis, sekitar pukul 08 WIB':'Pemicu belum aktif')+' · '+(data.last||'Belum ada laporan kirim');
     get('crm').hidden=false;get('loginmsg').textContent=message;render();
   }catch(e){rows=[];get('records').replaceChildren();get('loginmsg').textContent=e.message||'Tidak dapat memuat data.';}
 }
 stages.forEach(v=>get('filter').add(new Option(v,v)));
 get('filter').onchange=get('query').oninput=render;get('refreshcrm').onclick=()=>load();
 window.addEventListener('pagehide',()=>{rows=[];get('records').replaceChildren();get('crm').hidden=true;});
 window.addEventListener('pageshow',e=>{if(e.persisted)load();});
 document.addEventListener('visibilitychange',()=>{
   if(!document.hidden && !token()){get('records').replaceChildren();rows=[];get('crm').hidden=true;get('loginmsg').textContent='Silakan masuk kembali.';}
 });
 setInterval(()=>{
   let current;
   try{current=JSON.parse(sessionStorage.getItem('mk-program-sesi'));}catch{}
   if(!current || !current.token || current.sampai<=Date.now()){
     rows=[];get('records').replaceChildren();get('crm').hidden=true;
     get('loginmsg').textContent='Masuk melalui Dashboard Konsultasi untuk melihat prospek.';
   }
 },30000);
 load();
})();
