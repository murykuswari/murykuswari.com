(()=>{
 const $=id=>document.getElementById(id),session='mk8-session';
 let token='',cfg,user,mail='';
 try{token=sessionStorage.getItem(session)||''}catch{}
 const fmt=x=>new Date(x).toLocaleDateString('id-ID',{dateStyle:'long',timeZone:'Asia/Jakarta'});
 function node(tag,label){const e=document.createElement(tag);e.textContent=label;return e}
 function link(url,label){const e=node('a',label);e.href=url;e.className='mkbtn';return e}
 function clear(){
  token='';user=null;try{sessionStorage.removeItem(session)}catch{}
  $('account8').hidden=true;$('login8').hidden=false;$('content8').replaceChildren();$('print8').replaceChildren();$('code8').value='';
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
  }else if(data.status==='Menunggu'){
   box.append(node('p','Selesaikan pembayaran di Midtrans, lalu kembali ke sini dan pilih Periksa status. Nomor pesanan '+data.order));
   if(/^https:\/\/app\.midtrans\.com\//.test(data.checkout))box.append(link(data.checkout,'Buka Midtrans ↗'));
  }else if(data.status==='Diajukan'){
   box.append(node('p','Sampaikan nomor pesanan ini kepada admin untuk meminta instruksi pembayaran Rp99.000. Akses aktif setelah admin mengonfirmasi dana masuk.'),node('strong',data.order),link('mailto:mury@esaunggul.ac.id?subject='+encodeURIComponent('Academy Premium '+data.order)+'&body='+encodeURIComponent('Mohon petunjuk pembayaran akses 30 hari Academy Premium Rp99.000 untuk pesanan '+data.order+'. Terima kasih.'),'Minta instruksi melalui email'));
  }else if(data.status==='Ditinjau')box.append(link('kontak.html','Hubungi pengelola'));
  else{
   const f=node('form','');f.className='assess8';
   const l=node('label','Nama lengkap pada sertifikat'),n=node('input','');n.required=true;n.minLength=2;n.maxLength=69;n.value=data.name||'';l.append(n);
   const consent=node('label',' Saya setuju dengan biaya Rp99.000 untuk 30 hari tanpa perpanjangan otomatis. Nama, email, status pembayaran, kemajuan dan sertifikat disimpan untuk mengelola akses. Pemegang kode dapat memeriksa inisial dan mencocokkan nama.'),check=node('input','');check.type='checkbox';check.required=true;consent.prepend(check);
   const submit=node('button',cfg?.online?'Buat tagihan Midtrans · Rp99.000':'Ajukan pembayaran admin · Rp99.000');
   f.append(l,consent,link('informasi.html#premium8','Penggunaan data'),submit);
   f.onsubmit=e=>{e.preventDefault();run(submit,async()=>show(await api('mk8-join',{name:n.value.trim(),agree:check.checked,fee:99000})))};box.append(f)
  }
  for(const c of data.certs||[]){
   const b=node('button','Cetak atau simpan PDF');b.onclick=()=>printCert(c);
   box.append(node('h3','Sertifikat · '+fmt(c.issued)),node('p',c.name+' · '+c.code),b,link('sertifikat.html#'+c.code,'Verifikasi sertifikat'))
  }
 }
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
 run($('request8'),async()=>{cfg=await api('mk8-config');$('channel8').textContent=cfg.online?'Pembayaran melalui Midtrans Snap.':'Pembayaran melalui admin setelah pengajuan.';if(token)show(await api('mk8-me'))})
})();
