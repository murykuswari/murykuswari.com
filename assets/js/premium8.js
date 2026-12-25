(()=>{
 const $=id=>document.getElementById(id),session='mk8-session';
 let token='',cfg,user,mail='';const GR=window.MK?.GRATIS||'';
 try{token=sessionStorage.getItem(session)||''}catch{}
 const fmt=x=>new Date(x).toLocaleDateString('id-ID',{dateStyle:'long',timeZone:'Asia/Jakarta'});
 function node(tag,label){const e=document.createElement(tag);e.textContent=label;return e}
 function link(url,label){const e=node('a',label);e.href=url;e.className='mkbtn';return e}
 function clear(){
  token='';user=null;try{sessionStorage.removeItem(session)}catch{}
  $('msg8').textContent='';$('account8').hidden=true;$('login8').hidden=false;$('content8').replaceChildren();$('print8').replaceChildren();$('code8').value='';
 }
 async function api(aksi,data={}){
  const res=await fetch(window.SITE.programEndpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},credentials:'omit',referrerPolicy:'no-referrer',body:JSON.stringify({aksi,token,...data})});
  const j=await res.json();if(!j.ok){if(j.ulang)clear();throw Error(j.pesan||'Permintaan belum berhasil.')}return j
 }
 async function run(b,fn){
  b.disabled=true;$('notice8').textContent='Memproses…';
  try{$('notice8').textContent=await fn()||''}catch(e){$('notice8').textContent=e.name==='TypeError'?'Koneksi terganggu. Muat ulang sebelum mencoba lagi.':e.message}
  finally{b.disabled=false}
 }
 if($('verify8')){
  const input=$('serial8');input.value=location.hash.slice(1).toUpperCase();
  $('verify8').onsubmit=e=>{e.preventDefault();$('result8').replaceChildren();run($('check8'),async()=>{
   const name=$('match8').value.trim(),data=await api('mk8-verify',{code:input.value.trim().toUpperCase(),name});
   $('result8').append(node('h3','Sertifikat terdaftar'),node('p','Membaca Data Olahraga · Studi Kasus Lanjutan'),node('p',data.initials+' · '+fmt(data.issued)+' · '+(data.required||2)+' asesmen wajib'),node('strong',name?(data.match?'Nama cocok dengan catatan.':'Nama yang dimasukkan tidak cocok.'):'Masukkan nama untuk mencocokkan pemegangnya.'))
  })};$('verify8').oninput=()=>{$('result8').replaceChildren();$('notice8').textContent=''};return
 }
 function printCert(c){
  const plate=$('print8'),url='https://murykuswari.com/sertifikat.html#'+c.code;
  plate.replaceChildren(node('b','MURY KUSWARI    /    ACADEMY'),node('h1','Sertifikat Penyelesaian'),node('p','Diberikan kepada'),node('h2',c.name),node('p','atas keberhasilan menyelesaikan '+(c.required===6?'enam':'dua')+' asesmen pada kelas'),node('h3','Membaca Data Olahraga · Studi Kasus Lanjutan'),node('p',c.required===6?'Pencatatan, gizi olahraga, hidrasi, evaluasi dan literasi riset':'Audit catatan atlet dan evaluasi partisipasi pekerja'),node('p',fmt(c.issued)+'   ·   '+c.code),link(url,'Verifikasi di murykuswari.com/sertifikat.html'),node('small','Bukti penyelesaian kelas mandiri. Tidak menyatakan lisensi profesi atau kredit pendidikan.'));
  window.print()
 }
 function show(data){
  user=data;$('account8').hidden=false;$('login8').hidden=true;const box=$('content8');box.replaceChildren();
  const expired=!data.active&&['Lunas'].includes(data.status);
  box.append(node('h3',data.active?'Akses aktif hingga '+new Date(data.until).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'})+' WIB':expired?'Akses telah berakhir':data.status));
  if(data.active){
   const target=data.required||2,passed=data.done.slice(0,target).filter(Boolean).length;
   const progress=node('progress','');progress.max=target;progress.value=passed;progress.setAttribute('aria-label','Asesmen wajib selesai');
   box.append(node('p',data.name+' · '+passed+' dari '+target+' asesmen wajib selesai. Kemajuan tersimpan di akun email Anda.'),progress);
   const book=node('button','Unduh modul Premium · PDF');
   book.type='button';book.onclick=()=>run(book,async()=>{
    const result=await api('mk9-book'),bytes=Uint8Array.from(atob(result.pdf),x=>x.charCodeAt(0));
    const href=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'})),a=link(href,'Unduh');
    a.download='Modul-Premium-Mury-Kuswari.pdf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),60000);
    return 'Modul siap. Periksa unduhan browser Anda.'
   });box.append(book);
   const next=data.done.slice(0,target).indexOf(false);
   if(next>=0)box.append(link('#case9-'+next,'Lanjutkan asesmen '+(next+1)));
   const days=Math.ceil((Date.parse(data.until)-Date.now())/86400000);
   box.append(node('p','Sisa akses sekitar '+days+' hari. '+(days<=5?'Unduh modul dan simpan hasil sebelum akses berakhir. Tidak ada penagihan otomatis.':'Pilih satu latihan setiap minggu.')));
   const calendar=node('button','Unduh pengingat kalender (.ics)');
   calendar.type='button';
   calendar.onclick=()=>{
    const date=ms=>new Date(ms+7*3600000).toISOString().slice(0,10).replace(/-/g,'');
    const stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
    const events=['Jadwal makan','Audit hidrasi','Pemulihan','Memo hasil','Akses berakhir dalam 3 hari'].map((title,i)=>{
     const day=Date.parse(data.until)-[29,22,15,8,3][i]*86400000;
     if(date(day)<date(Date.now()))return '';
     return ['BEGIN:VEVENT','UID:mk10-'+date(day)+'-'+i+'@murykuswari.com','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+date(day),'DTEND;VALUE=DATE:'+date(day+86400000),'SUMMARY:Academy - '+title,'URL:https://murykuswari.com/premium.html#masuk','BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:PT9H','DESCRIPTION:Academy - '+title,'END:VALARM','END:VEVENT'].join('\r\n')
    }).filter(Boolean);
    if(!events.length){$('notice8').textContent='Semua tanggal pengingat sudah lewat. Periksa batas akses di atas.';return}
    const body=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Mury Kuswari//Academy//ID',...events,'END:VCALENDAR',''].join('\r\n');
    const href=URL.createObjectURL(new Blob([body],{type:'text/calendar'})),a=link(href,'Kalender');a.download='Agenda-Academy.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),30000)
   };box.append(calendar,node('p','Impor satu kali ke aplikasi kalender untuk mengingat jadwal belajar dan batas akses. Hanya agenda yang belum lewat yang disertakan.'));
   if(data.labs){
    const part=node('section','');part.id='studio10';part.className='studio10';
    const count=data.labs.filter(x=>x.when).length,first=data.labs.findIndex(x=>!x.when);
    part.append(node('b','SPORTS NUTRITION MASTERCLASS'),node('h3',count+' dari 4 latihan selesai'),node('p','Latihan pendalaman pilihan. Syarat sertifikat mengikuti asesmen wajib pada akun Anda.'));
    if(first>=0)part.append(link('#lab10-'+first,'Lanjutkan latihan '+(first+1)));
    else part.append(node('p','Empat latihan tuntas. Simpan memo dan bandingkan dengan contoh pembahasan.' ));
    part.append(link('masterclass.html#memo','Tulis memo dan cetak'));
    data.labs.forEach((x,i)=>{
     const details=node('details','');details.id='lab10-'+i;details.open=first===i;
     details.append(node('summary',(x.when?'✓ ':'')+(i+1)+' · '+x.title),node('p',x.lesson),node('strong',x.problem));
     if(x.when)details.append(node('p','Selesai '+fmt(x.when)),node('p',x.review),node('strong','Latihan mandiri'),node('p',x.practice));
     else{
      const msg=node('p','');msg.role='status';
      const opts=x.options.map((label,k)=>{
       const btn=node('button',label);btn.type='button';
       btn.onclick=async()=>{
        opts.forEach(o=>o.disabled=true);msg.textContent='Memeriksa pilihan…';
        try{const result=await api('mk8-lab',{order:data.order,unit:i,choice:k});if(!token||user!==data)return;show(result);const d=$('lab10-'+i);if(d){d.open=true;d.scrollIntoView({block:'start'})}}
        catch(e){msg.textContent=e.message;if(!token)$('notice8').textContent=e.message}finally{opts.forEach(o=>o.disabled=false)}
       };return btn
      });details.append(...opts,msg)
     }
     part.append(details)
    });box.append(part)
   }
   if(target===2)box.append(node('p','Pesanan edisi awal. Kasus 03–06 adalah latihan tambahan pilihan.'));
   const titles=['Audit catatan atlet','Partisipasi pekerja','Waktu makan','Laju keringat','Retensi kelas','Kekuatan klaim'];
   data.cases.forEach((unit,i)=>{
    const f=node('form','');f.className='assess8';f.id='case9-'+i;
    f.append(node('h3',('0'+(i+1)+' / '+titles[i])+(data.done[i]?' ✓':'')),node('p',unit.intro));
    if(data.done[i])f.append(node('p',unit.task));else{
     const inputs=unit.questions.map(q=>{
       const label=node('label',q),input=node('input','');input.required=true;input.type='number';input.min='0';input.max='100000';input.step='1';label.append(input);f.append(label);return input
     });
     const submit=node('button','Kirim jawaban'),message=node('p','');message.role='status';f.append(submit,message);
     f.onsubmit=async e=>{
      e.preventDefault();submit.disabled=true;message.textContent='Memeriksa…';
      try{const result=await api('mk8-exam',{unit:i,answers:inputs.map(x=>Number(x.value))});show(result);$('case9-'+i)?.scrollIntoView({block:'center'});$('notice8').textContent=result.code?'Kelas selesai. Sertifikat tersedia di bawah.':'Asesmen selesai dan tersimpan.'}
      catch(err){message.textContent=err.message;if(!token)$('notice8').textContent=err.message}finally{submit.disabled=false}
     }
    }
    f.append(link('#video'+(i+1),'Tinjau video '+(i+1)));box.append(f)
   })
  }else if(GR&&['Menunggu','Diajukan'].includes(data.status)){
   box.append(node('p','Academy Premium gratis sampai '+GR+'. Pesanan sebelumnya tidak perlu dibayar.'));const b=node('button','Aktifkan akses gratis');b.type='button';
   b.onclick=()=>run(b,async()=>show(await api('mk8-join',{name:data.name,agree:true,fee:0})));box.append(b);
  }else if(data.status==='Menunggu'){
   box.append(node('p','Selesaikan pembayaran di Midtrans, lalu kembali ke sini dan pilih Periksa status. Nomor pesanan '+data.order));
   if(/^https:\/\/app\.midtrans\.com\//.test(data.checkout))box.append(link(data.checkout,'Buka Midtrans ↗'));
  }else if(data.status==='Diajukan'){
   box.append(node('p','Sampaikan nomor pesanan ini kepada admin untuk meminta instruksi pembayaran Rp99.000. Akses aktif setelah admin mengonfirmasi dana masuk.'),node('strong',data.order),link('mailto:mury@esaunggul.ac.id?subject='+encodeURIComponent('Academy Premium '+data.order)+'&body='+encodeURIComponent('Mohon petunjuk pembayaran akses 30 hari Academy Premium Rp99.000 untuk pesanan '+data.order+'. Terima kasih.'),'Minta instruksi melalui email'));
  }else if(data.status==='Ditinjau')box.append(link('kontak.html','Hubungi pengelola'));
  else if(!window.SITE?.academy)box.append(node('p','Academy sedang disiapkan, jadi pendaftaran baru ditutup sementara. Sambil menunggu, kalkulator gizi atlet dan periodisasi bisa dipakai gratis.'),link('kalkulator.html','Coba kalkulator'));
  else{
   const f=node('form','');f.className='assess8';
   const l=node('label','Nama lengkap pada sertifikat'),n=node('input','');n.required=true;n.minLength=2;n.maxLength=69;n.value=data.name||'';l.append(n);
   const consent=node('label',' '+(GR?'Akses gratis sampai '+GR+', tanpa biaya dan tanpa perpanjangan otomatis.':'Saya setuju dengan biaya Rp99.000 untuk 30 hari tanpa perpanjangan otomatis.')+' Nama, email, status pembayaran, kemajuan dan sertifikat disimpan untuk mengelola akses. Pemegang kode dapat memeriksa inisial dan mencocokkan nama.'),check=node('input','');check.type='checkbox';check.required=true;consent.prepend(check);
   const submit=node('button',GR?'Aktifkan akses gratis':cfg?.online?'Buat tagihan Midtrans · Rp99.000':'Ajukan pembayaran admin · Rp99.000');
   f.append(l,consent,link('informasi.html#premium8','Penggunaan data'),submit);
   f.onsubmit=e=>{e.preventDefault();run(submit,async()=>show(await api('mk8-join',{name:n.value.trim(),agree:check.checked,fee:GR?0:99000})))};box.append(f)
  }
  if(data.history?.length){
   const log=node('details','');log.append(node('summary','Riwayat periode belajar'));
   for(const h of data.history)log.append(node('p',fmt(h.start)+' – '+fmt(h.end)+' · '+h.completed+'/'+h.total+' asesmen · '+h.labs+'/4 latihan Masterclass'));
   box.append(log)
  }
  for(const c of data.certs||[]){
   const b=node('button','Cetak atau simpan PDF');b.onclick=()=>printCert(c);
   box.append(node('h3','Sertifikat · '+fmt(c.issued)),node('p',c.name+' · '+c.code),b,link('sertifikat.html#'+c.code,'Verifikasi sertifikat'))
  }
 }
 const stop=location.hash.match(/^#stop=([a-zA-Z0-9_-]{43})$/);
 if(stop){
  $('stop8').hidden=false;$('stop8').scrollIntoView();
  $('cancel8').onclick=()=>run($('cancel8'),async()=>{
   const r=await api('mk8-stop',{stop:stop[1]});history.replaceState(null,'',location.pathname);$('stop8').hidden=true;return r.info
  })
 }
 for(const id of ['opt8','end8'])$(id).onclick=async()=>{
  $('opt8').disabled=$('end8').disabled=true;
  try{$('msg8').textContent=(await api('mk8-series',{on:id==='opt8'})).info}
  catch(err){$('msg8').textContent=err.message}
  finally{$('opt8').disabled=$('end8').disabled=false}
 };
 $('ask8').onsubmit=e=>{e.preventDefault();run($('request8'),async()=>{
  mail=$('mail8').value.trim();await api('kons-kirim',{email:mail});$('confirm8').hidden=false;$('code8').focus();return 'Periksa email untuk kode masuk Program Gizi. Berlaku 10 menit.'
 })};
 $('mail8').oninput=()=>{$('confirm8').hidden=true;$('code8').value=''};
 $('confirm8').onsubmit=e=>{e.preventDefault();run($('enter8'),async()=>{
  const s=await api('mk8-login',{email:mail,otp:$('code8').value.trim()});token=s.token;try{sessionStorage.setItem(session,token)}catch{}
  $('code8').value='';show(await api('mk8-me'))
 })};
 $('refresh8').onclick=()=>run($('refresh8'),async()=>show(await api('mk8-refresh')));
 $('exit8').onclick=()=>run($('exit8'),async()=>{try{await api('mk8-logout')}finally{clear();$('ask8').reset();$('confirm8').hidden=true}});
 window.addEventListener('pagehide',()=>{$('content8').replaceChildren();$('print8').replaceChildren()});
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
 run($('request8'),async()=>{cfg=await api('mk8-config');$('series10').hidden=!cfg.series;$('channel8').textContent=GR?'Gratis sampai '+GR+'. Tidak ada pembayaran.':cfg.online?'Pembayaran melalui Midtrans Snap.':'Pembayaran melalui admin setelah pengajuan.';if(token)show(await api('mk8-me'))})
})();
