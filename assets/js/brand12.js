(()=>{
 const $=id=>document.getElementById(id),en=document.documentElement.lang==='en',make=(tag,t)=>{const x=document.createElement(tag);x.textContent=t;return x};
 if($('count12')){
  const records=window.PUBLIKASI||[],years=[...new Set(records.map(x=>x[0]))].sort((a,b)=>b-a);
  const kind=$('type12'),year=$('year12'),word=$('word12');
  years.forEach(y=>year.add(new Option(y,String(y))));
  function update(){
   const list=records.filter(x=>(!kind.value||x[1]===kind.value)&&(!year.value||String(x[0])===year.value)&&x[2].toLowerCase().includes(word.value.trim().toLowerCase())).sort((a,b)=>b[5]-a[5]||b[0]-a[0]);
   $('count12').textContent=list.length+' dari '+records.length+' entri'+(list.length?'':' · Ubah kata kunci atau filter.');
   $('list12').replaceChildren();$('bars12').replaceChildren();
   const bins=years.map(y=>[y,list.filter(x=>x[0]===y).length]).filter(x=>x[1]);
   const peak=Math.max(1,...bins.map(x=>x[1]));
   for(const [y,n] of bins){
    const r=make('div',''),bar=make('progress','');r.className='bar12';bar.max=peak;bar.value=n;bar.setAttribute('aria-label',y+' · '+n+' entri');
    r.append(make('span',String(y)),bar,make('b',String(n)));$('bars12').append(r)
   }
   for(const x of list.slice(0,10)){
    const li=make('li',''),a=make('a',x[2]);a.href='https://scholar.google.com/scholar?q='+encodeURIComponent('"'+x[2]+'"');
    li.append(a,make('div',x[0]+' · '+x[5]+' sitasi tercatat · Cari di Scholar'));$('list12').append(li)
   }
  }
  for(const e of [kind,year,word])e.oninput=()=>{update();if(e!==word)window.mkTrack?.('research_filter')};
  update()
 }
 for(const button of document.querySelectorAll('[data-bio]'))button.onclick=async()=>{
  const english=button.dataset.bio==='bioEN12';
  try{await navigator.clipboard.writeText($(button.dataset.bio).textContent);$('copied12').textContent=english?'Introduction copied.':'Pengantar disalin.';window.mkTrack?.('media_bio')}
  catch{$('copied12').textContent=english?'Select the introduction and copy it manually.':'Sorot teks dan salin secara manual.'}
 };
 const sponsor=!!$('partner12'),box=$('partner12')||$('speaker12');if(!box)return;
 const topics=sponsor?['Seri belajar mandiri','Lokakarya kasus','Program partisipasi pekerja']:en?['Match day nutrition','Interpreting research evidence','Evaluating workplace exercise']:['Gizi di hari pertandingan','Menilai bukti penelitian','Evaluasi kebugaran pekerja'];
 const take=sponsor?['Satu artikel dan lembar latihan. Ukur kunjungan serta unduhan yang tersedia.','Satu lokakarya dan kuis. Ukur kehadiran dan hasil tes berpasangan.','Uji coba empat minggu. Tinjau jangkauan dan kehadiran kembali.']:en?['Map meal, travel and warm-up times on a sample team schedule.','Identify the comparison group and rewrite a headline to reflect the evidence.','Calculate unique attendance and return rates from two shifts.']:['Susun jadwal makan, perjalanan dan pemanasan tim.','Kenali pembanding dan perbaiki judul berita agar sesuai hasil studi.','Hitung peserta unik dan tingkat kehadiran kembali lintas shift.'];
 const speaker=!sponsor,L=(id,eng)=>en?eng:id,KEY='mk-undangan';
 let place=box;
 function field(t,choices,o={}){
  const label=make('label',t),el=make(choices?'select':'input','');
  if(choices)choices.forEach((v,i)=>el.add(new Option(v,String(i))));
  else if(o.type)Object.assign(el,{required:true,...o});
  else{el.type='number';el.value='40';el.required=true;el.min='1';el.max='1000000'}
  label.append(el);place.append(label);return el
 }
 function group(t){const f=make('fieldset','');f.className='isi12';f.append(make('legend',t));box.append(f);place=f}
 const kinds=en?['Seminar','Webinar','Workshop','Guest lecture','Training','Private class','Other event']:['Seminar','Webinar','Lokakarya','Kuliah tamu','Pelatihan','Kelas privat','Kegiatan lain'];
 if(speaker)group(L('Kegiatan','Event'));
 const kind12=speaker?field(L('Jenis kegiatan','Event type'),kinds):null,
  event12=speaker?field(L('Nama kegiatan','Event name'),null,{type:'text',maxLength:100,placeholder:L('Contoh: Seminar Nasional Gizi Olahraga','Example: National Sports Nutrition Seminar')}):null;
 const topic=field(en?'Choose a topic':sponsor?'Bentuk dukungan':'Topik',speaker?[...topics,L('Tulis topik sendiri…','Write your own topic…')]:topics),
  own=speaker?field(L('Topik yang diinginkan','Your topic'),null,{type:'text',maxLength:120,placeholder:L('Contoh: Hidrasi atlet di cuaca panas','Example: Athlete hydration in hot weather')}):null,
  time=sponsor?null:field(en?'Session length':'Durasi',[30,60,90].map(n=>n+(en?' minutes':' menit'))),people=field(en?'Expected audience size':'Perkiraan jumlah peserta');
 if(time)time.selectedIndex=1;
 let bio=null;
 if(speaker){
  group(L('Biodata pemohon','Your details'));
  bio={nama:field(L('Nama lengkap','Full name'),null,{type:'text',maxLength:80,autocomplete:'name'}),
   instansi:field(L('Instansi','Organisation'),null,{type:'text',maxLength:100,autocomplete:'organization',placeholder:L('Kampus, klub, federasi, atau perusahaan','University, club, federation or company')}),
   wa:field('WhatsApp',null,{type:'tel',maxLength:20,autocomplete:'tel',pattern:'[+]?[0-9][0-9 \\-]{7,18}',title:L('Tulis nomor saja, contoh 0812 3456 7890','Numbers only, for example +62 812 3456 7890'),placeholder:L('0812 3456 7890','+62 812 3456 7890')}),
   email:field('Email',null,{type:'email',maxLength:200,autocomplete:'email',placeholder:L('nama@instansi.ac.id','name@organisation.org')})};
  // Draf hanya disimpan di tab ini supaya isian tidak hilang saat pemohon kembali dari halaman kontak.
  try{
   const d=JSON.parse(sessionStorage.getItem(KEY));
   if(d&&d.en===en){kind12.selectedIndex=d.jenis;topic.selectedIndex=d.pilihan;own.value=d.topikSendiri;time.selectedIndex=d.durasi;people.value=d.peserta;event12.value=d.kegiatan;for(const k in bio)bio[k].value=d[k]||''}
  }catch{}
 }
 const topicText=()=>speaker&&topic.selectedIndex===topics.length?own.value.trim():topics[topic.selectedIndex];
 const people12=()=>speaker?[[L('Nama','Name'),bio.nama],[L('Instansi','Organisation'),bio.instansi],['WhatsApp',bio.wa],['Email',bio.email]].filter(x=>x[1].value.trim()).map(x=>x[0]+': '+x[1].value.trim()).join('\n'):'';
 const out=make('output',''),actions=make('div',''),go=make(speaker?'button':'a',en?'Draft email invitation →':sponsor?'Tinjau formulir →':'Lengkapi jadwal dan kirim →'),print=make('button',en?'Print or save PDF':'Cetak atau simpan PDF');
 actions.className='mkact';go.className=print.className='mkbtn';print.type='button';if(speaker)go.type='button';actions.append(go,print);box.append(out,actions);
 const paper=make('div','');paper.id='paper12';document.body.append(paper);
 print.onclick=()=>{if((speaker&&!own.disabled&&!own.reportValidity())||!people.reportValidity())return;const who=people12();paper.textContent='MURY KUSWARI    /    '+(sponsor?'KEMITRAAN':'SPEAKING')+'\n\n'+out.textContent+(who?'\n\n'+L('Pemohon','Requested by')+'\n'+who:'')+'\n\n'+(en?'Draft only. Fees, scheduling and recording rights require written agreement.':'Usulan awal. Biaya, jadwal dan hak rekam memerlukan persetujuan tertulis.')+'\n\nmurykuswari.com   ·   mury@esaunggul.ac.id';document.body.classList.add('print12');window.print()};
 window.addEventListener('afterprint',()=>{document.body.classList.remove('print12');paper.textContent=''});
 go.onclick=()=>{
  if(speaker){
   const all=[event12,own,people,...Object.values(bio)];
   for(const x of all)if(x.type!=='number'&&x.type!=='email')x.value=x.value.trim();
   const bad=all.find(x=>!x.disabled&&!x.checkValidity());
   if(bad){bad.reportValidity();return}
   try{sessionStorage.setItem(KEY,JSON.stringify({en,jenis:kind12.selectedIndex,pilihan:topic.selectedIndex,topikSendiri:own.value,topik:topicText(),durasi:time.selectedIndex,menit:[30,60,90][time.selectedIndex],peserta:people.value,kegiatan:event12.value,...Object.fromEntries(Object.entries(bio).map(([k,x])=>[k,x.value.trim()]))}))}catch{}
   location.href=en?'mailto:mury@esaunggul.ac.id?subject=Speaking%20invitation&body='+encodeURIComponent('Dear Dr. Kuswari,\nWe would like to enquire about the following session.\n\n'+out.textContent+'\n\n'+people12()+'\n\nDate, time zone, venue, preferred language and recording plans: '):'kontak.html?jenis=seminar&agenda=undangan'
  }
  window.mkTrack?.(sponsor?'partner_brief':'speaker_brief')
 };
 function update(){
  if(speaker){const custom=topic.selectedIndex===topics.length;own.disabled=own.parentNode.hidden=!custom}
  const i=topic.selectedIndex,n=Number(people.value),m=time?[30,60,90][time.selectedIndex]:0;
  if(!people.validity.valid||!Number.isInteger(n)||n<1||n>1000000){if(sponsor)go.removeAttribute('href');print.disabled=true;out.textContent=en?'Enter a whole number from 1 to 1,000,000.':'Masukkan 1 hingga 1.000.000 peserta.';return}
  print.disabled=false;
  const agenda=sponsor?'Rencana kerja · Tinjau konflik kepentingan, sepakati lingkup, umumkan sponsor, lalu evaluasi dengan data agregat.':en?'Agenda · '+m/3+' min introduction, '+(m-m/3-10)+' min case discussion, 10 min questions.':'Agenda · '+m/3+' menit pengantar, '+(m-m/3-10)+' menit diskusi kasus, 10 menit tanya jawab.';
  out.textContent=(topicText()||L('Topik belum ditulis','Topic not written yet'))+' · '+n+(en?' participants':' peserta')+(speaker?'\n'+kinds[kind12.selectedIndex]+(event12.value.trim()?' · '+event12.value.trim():''):'')+'\n'+(take[i]||L('Materi dan studi kasus disesuaikan dengan topik serta peserta Anda.','Content and case studies are tailored to your topic and audience.'))+'\n'+agenda;
  if(sponsor)go.href='kontak.html?jenis=perusahaan&mitra='+i+'&peserta='+n
 }
 box.oninput=update;update()
})();
