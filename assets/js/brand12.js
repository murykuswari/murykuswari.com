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
 function field(t,choices){
  const label=make('label',t),el=make(choices?'select':'input','');
  if(choices)choices.forEach((v,i)=>el.add(new Option(v,String(i))));
  else{el.type='number';el.value='40';el.required=true;el.min='1';el.max='1000000'}
  label.append(el);box.append(label);return el
 }
 const topic=field(en?'Choose a topic':sponsor?'Bentuk dukungan':'Topik',topics),time=sponsor?null:field(en?'Session length':'Durasi',[30,60,90].map(n=>n+(en?' minutes':' menit'))),people=field(en?'Expected audience size':'Perkiraan jumlah peserta');
 if(time)time.selectedIndex=1;
 const out=make('output',''),actions=make('div',''),go=make('a',en?'Draft email invitation →':'Tinjau formulir →'),print=make('button',en?'Print or save PDF':'Cetak atau simpan PDF');
 actions.className='mkact';go.className=print.className='mkbtn';print.type='button';actions.append(go,print);box.append(out,actions);
 const paper=make('div','');paper.id='paper12';document.body.append(paper);
 print.onclick=()=>{if(!people.reportValidity())return;paper.textContent='MURY KUSWARI    /    '+(sponsor?'KEMITRAAN':'SPEAKING')+'\n\n'+out.textContent+'\n\n'+(en?'Draft only. Fees, scheduling and recording rights require written agreement.':'Usulan awal. Biaya, jadwal dan hak rekam memerlukan persetujuan tertulis.')+'\n\nmurykuswari.com   ·   mury@esaunggul.ac.id';document.body.classList.add('print12');window.print()};
 window.addEventListener('afterprint',()=>{document.body.classList.remove('print12');paper.textContent=''});
 go.onclick=()=>window.mkTrack?.(sponsor?'partner_brief':'speaker_brief');
 function update(){
  const i=topic.selectedIndex,n=Number(people.value),m=time?[30,60,90][time.selectedIndex]:0;
  if(!people.validity.valid||!Number.isInteger(n)||n<1||n>1000000){go.removeAttribute('href');print.disabled=true;out.textContent=en?'Enter a whole number from 1 to 1,000,000.':'Masukkan 1 hingga 1.000.000 peserta.';return}
  print.disabled=false;
  const agenda=sponsor?'Rencana kerja · Tinjau konflik kepentingan, sepakati lingkup, umumkan sponsor, lalu evaluasi dengan data agregat.':en?'Agenda · '+m/3+' min introduction, '+(m-m/3-10)+' min case discussion, 10 min questions.':'Agenda · '+m/3+' menit pengantar, '+(m-m/3-10)+' menit diskusi kasus, 10 menit tanya jawab.';
  out.textContent=topics[i]+' · '+n+(en?' participants':' peserta')+'\n'+take[i]+'\n'+agenda;
  go.href=en?'mailto:mury@esaunggul.ac.id?subject=Speaking%20invitation&body='+encodeURIComponent('Dear Dr. Kuswari,\nWe would like to enquire about the following session.\n'+out.textContent+'\nOrganisation, date, time zone, venue, preferred language and recording plans: '):'kontak.html?jenis='+(sponsor?'perusahaan&mitra='+i:'seminar&agenda='+i+'&menit='+m)+'&peserta='+n
 }
 box.oninput=update;update()
})();
