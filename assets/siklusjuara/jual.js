/* Halaman depan: bagan, grafik, dan ringkasan digambar langsung oleh fungsi dasbor dengan data contoh (sample()).
   Keadaan dasbor (akun yang sedang masuk) disimpan dulu lalu dikembalikan, jadi contoh ini tidak menyentuh data siapa pun. */
let JQ=null,JR=null;
/* jalankan f seolah dasbor sedang memuat program q */
function contohkan(q,f,dr='a'){
  const s=[G,demo,W,K,V,R.d,R.demo];
  try{demoTeam();G='demo';demo=q;W=build(q);K=peak(q,W);V={...V,dr,th:null,wk:null,xn:7,asa:0,gn:null,tx:null,qe:0};R.demo=0;return f()}
  finally{[G,demo,W,K,V,R.d,R.demo]=s}}
/* tampilan dasbor menjadi gambar: tanpa id, aksi, dan tombol yang bisa difokus */
function mati(html){const d=document.createElement('div');d.innerHTML=html;
  d.querySelectorAll('button').forEach(b=>{const e=document.createElement(b.matches('.ac,.tkr,.pr')?'div':'span');e.className=b.className+(e.tagName==='SPAN'?' btn':'');if(b.getAttribute('style'))e.setAttribute('style',b.getAttribute('style'));e.innerHTML=b.innerHTML;b.replaceWith(e)});
  d.querySelectorAll('*').forEach(e=>{[...e.attributes].forEach(a=>{if(a.name==='id'||a.name==='tabindex'||a.name.startsWith('data-'))e.removeAttribute(a.name)})});return d}
const kartuJ=(d,t)=>[...d.querySelectorAll('.card')].find(c=>c.querySelector('h2,h3')?.textContent.startsWith(t))?.outerHTML||'';
const rbJ=n=>Math.round(n).toLocaleString('id-ID');

function jual(){
  const q0=norm(copy(sample()));q0.sample=true;
  /* ---------- isi program contoh ---------- */
  const w0=build(q0),D0=w0.flatMap(w=>days(q0,w)),B0=D0.flat(),nS=B0.length,nI=B0.reduce((a,b)=>a+b.it.length,0);
  $('jsum').textContent=`Program contoh di halaman ini berjalan ${w0.length} minggu, dengan ${rbJ(nS)} sesi dan ${rbJ(nI)} item latihan. Tidak satu pun diketik.`;
  $('jb1').textContent=`Isi cabang, tanggal lomba, dan jam latihan. ${rbJ(nS)} sesi dan ${rbJ(nI)} item tersusun seketika, lalu bisa Anda sunting.`;

  /* ---------- bagan yang bisa diubah ---------- */
  const st={lomba:0,jam:q0.hours,ringan:false,uji:false},dep=add(mon(today()),7);let lama=null;
  const teks=()=>{const m=new Map();let r='';$('jbg').querySelectorAll('.bgx>*').forEach(e=>{const g=e.style.gridRow+'|'+e.style.gridColumn;m.set(g,e)});return m};
  const susun=()=>{const q=norm(copy(q0));q.comps[0].d=add(q0.comps[0].d,st.lomba);q.hours=st.jam;if(st.uji)q.comps.push({d:add(today(),33-(diff(mon(today()),today())-5)),n:'Uji coba',pr:'B'});
    if(st.ringan){const w=build(q).find(x=>x.d===dep);if(w)q.weeks[dep]={vol:Math.max(5,Math.round(w.vol*.7)),nt:'Diringankan pelatih'}}return q};
  const gambar=awal=>{
    const q=JQ=susun(),b=$('jbg').querySelector('.bagan'),x=b?b.scrollLeft:null,dulu=awal?null:new Map([...teks()].map(([k,e])=>[k,e.innerHTML+e.getAttribute('style')]));
    const h=contohkan(q,()=>({h:vBagan(),tp:W.find(w=>w.ph==='TAP'),n:W.length,ix:nextRace(q,K).ix,c:W.indexOf(curW())}));
    const d=mati(h.h);d.querySelector('.bgk1')?.remove();const bg=d.querySelector('.bagan'),gx=bg.querySelector('.bgx'),tl=[...gx.querySelectorAll('.bgl')].find(e=>e.textContent.startsWith('Terlaksana'));
    /* baris terlaksana butuh catatan nyata, jadi tidak ikut dalam simulasi ubah rencana */
    if(tl){const r=+tl.style.gridRowStart,h_=gx.style.gridTemplateRows.split(' ');h_[r-1]='0px';gx.style.gridTemplateRows=h_.join(' ');[...gx.children].forEach(e=>{if(e.style.gridRowStart===String(r))e.remove()})}
    bg.tabIndex=0;bg.setAttribute('aria-label',`Bagan periodisasi contoh, ${h.n} minggu. Geser ke samping untuk melihat seluruh musim.`);
    $('jbg').innerHTML='<div class="lg"><span><i style="background:#5cb0e2"></i>Volume</span><span><i style="background:#f05828"></i>Intensitas</span><span><i style="background:repeating-linear-gradient(90deg,#fff 0 4px,transparent 4px 8px)"></i>Proyeksi puncak</span></div>';$('jbg').append(bg);
    if(x!=null)bg.scrollLeft=x;else{const u=bg.querySelector('u'),l=bg.querySelector('.bgl').offsetWidth;bg.scrollLeft=Math.max(0,u.offsetLeft-l-90)}
    let n=0;if(dulu)teks().forEach((e,k)=>{if(e.tagName==='SPAN'&&dulu.get(k)!==e.innerHTML+e.getAttribute('style')){n++;if(!calm())e.classList.add('jub')}});
    const r=q.comps[0].d;$('jv1').textContent=tgl(r,1);$('jv2').textContent=st.jam+' jam';
    document.querySelectorAll('[data-j]').forEach(b=>{const k=b.dataset.j,v=+b.dataset.v;if(k==='lomba')b.disabled=st.lomba+v<-28||st.lomba+v>42;if(k==='jam')b.disabled=st.jam+v<8||st.jam+v>20;if(k==='ringan'||k==='uji')b.setAttribute('aria-pressed',st[k])});
    const tp=`Taper mulai ${tgl(h.tp.d)}, puncak diproyeksikan ${Math.min(100,h.ix)} dari 100 pada ${tgl(r)}.`;
    $('jrs').innerHTML=awal?`<b>${h.n} minggu.</b> ${tp}`:`<b>${rbJ(n)} kotak di bagan ikut menyesuaikan.</b> ${tp}`;
    const jam=new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'});
    $('jjk').textContent=awal?'Di dasbor, nama penyusun dan orang yang terakhir mengubah program selalu tercatat.':`Yang tercatat di dasbor: terakhir diubah Rina Wulandari (pelatih), hari ini pukul ${jam}. Bima mendapat kabar perubahan ini.`};
  $('jprog').querySelector('.jct').onclick=e=>{const b=e.target.closest('[data-j]');if(!b||b.disabled)return;const k=b.dataset.j;if(k==='lomba'||k==='jam')st[k]+=+b.dataset.v;else st[k]=!st[k];gambar()};
  gambar(true);

  /* ---------- galeri grafik ---------- */
  const layar={
    a:()=>contohkan(q0,()=>{const d=mati(vAna()),t=mati(vTest());return[
      ['Apakah latihan saya sesuai rencana?',kartuJ(d,'Beban per minggu')],['Apakah tubuh saya sudah pulih?',kartuJ(d,'Kesiapan 28 hari')],['Seberapa rutin saya berlatih?',kartuJ(d,'Kalender konsistensi')],
      ['Terlalu berat atau terlalu ringan?',kartuJ(d,'Sebaran intensitas')],['Waktu latihan saya habis untuk apa?',kartuJ(d,'Isi latihan')],['Apakah hasil tes saya membaik?',`<div class="card"><h3>Hasil tes</h3><div class="jts">${[...t.querySelectorAll('.tst')].slice(0,1).map(e=>`<div>${e.innerHTML}</div>`).join('')}</div></div>`]]}),
    p:()=>contohkan(q0,()=>{demoRoster();
      /* tiga atlet dengan musim berbeda, dibuat mesin yang sama */
      [['d2',49,'Piala Gubernur'],['d3',-21,'Kejurda']].forEach(([i,s,n])=>{const q=norm(copy(R.d[i].q));q.comps=q.comps.map((c,j)=>({...c,d:add(c.d,j?s>0?21:-14:s),n:j?c.n:n}));R.d[i]=ath1(q,build(q))});
      const d=mati(vCoach());d.querySelectorAll('.xcd .row:last-child').forEach(e=>e.remove());d.querySelectorAll('.tk .s.m').forEach(e=>e.remove());const as=d.querySelector('.asp');[...as.querySelectorAll('.asr')].slice(3).forEach(e=>e.remove());
      as.querySelector('.s.m')?.remove();const tk=d.querySelector('.tk');tk.insertAdjacentHTML('afterbegin','<h3>Kalender periodisasi tim</h3>');
      return[['Siapa yang perlu saya lihat dulu?',kartuJ(d,'Ringkasan eksekutif tim')||d.querySelector('.xcd').outerHTML],['Apa yang harus saya putuskan hari ini?',as.outerHTML],['Siapa yang terlewat atau belum pulih?',`<div class="card">${mati(kartuJ(d,'Sesi terlaksana')).firstChild.innerHTML}<div class="hb2">${mati(kartuJ(d,'Kesiapan rata-rata')).firstChild.innerHTML}</div></div>`],
        ['Bagaimana keadaan tiap atlet?',`<div class="jac">${[...d.querySelectorAll('.ac')].map(e=>e.outerHTML).join('')}</div>`,1],
        ['Kapan setiap atlet memuncak?',tk.outerHTML,1]]},'p')};
  const galeri=k=>{$('jgr').innerHTML=layar[k]().map(([t,h,w])=>`<figure${w?' class="lb"':''}><figcaption>${t}</figcaption>${h}</figure>`).join('');$('jgr').scrollLeft=0;$('jgraf').querySelectorAll('.jtb button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===k));if(!calm())[...$('jgr').children].forEach((e,i)=>e.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:420,delay:i*50,easing:EZ,fill:'backwards'}))};
  $('jgraf').querySelector('.jtb').onclick=e=>{const b=e.target.closest('button');if(b)galeri(b.dataset.l)};galeri('a');

  /* ---------- laporan atlet ke ringkasan pelatih ---------- */
  const rn=dayOf(q0,w0,today()),mr=rn.length?mins(rn):60,L={s:'full',rpe:rn.length?Math.max(1,Math.round(load(rn)/mr)):4,r:4,n:'Lutut kanan agak kaku setelah sesi lompat.'};
  const FS=['Sangat lelah','Lelah','Biasa','Segar','Sangat segar'];
  $('jfm').innerHTML=`<p class="jhr">Hari ini: ${rn.length?esc(rn.map(x=>x.n).join(', ')).toLowerCase().replace(/^./,c=>c.toUpperCase()):'latihan mandiri'}, ${mr} menit</p>
  <fieldset><legend>Bagaimana latihannya?</legend><div class="jp3">${[['full','Sesuai rencana'],['part','Sebagian'],['no','Tidak latihan']].map(x=>`<button data-s="${x[0]}">${x[1]}</button>`).join('')}</div></fieldset>
  <fieldset id="jfr"><legend>Seberapa berat? <span id="jrt"></span></legend><div class="jp10">${[...Array(10)].map((_,i)=>`<button data-r="${i+1}" style="--h:${i+1}" aria-label="RPE ${i+1}, ${RL[i+1]}">${i+1}</button>`).join('')}</div></fieldset>
  <fieldset><legend>Kondisi tubuh? <span id="jkt"></span></legend><div class="jp5">${FS.map((t,i)=>`<button data-k="${i+1}" aria-label="${t}">${face(i+1)}</button>`).join('')}</div></fieldset>
  <label>Catatan untuk pelatih<input id="jnt" maxlength="120" value="${esc(L.n)}"></label><p class="jau" id="jau"></p>`;
  const lapor=awal=>{
    const q=copy(q0),on=L.s!=='no',m=L.s==='part'?Math.round(mr/10)*5:mr,l={dur:on?m:0,rpe:on?L.rpe:0,ready:L.r,t:'16:00',ok:{},...(L.s==='part'?{pt:.5}:on?{}:{why:'Lelah'})};
    q.logs[today()]=l;const p=norm(q),x=contohkan(p,()=>({e:exec(p,W,K,7),tag:exTag(exec(p,W,K,7).st)}));
    $('jfm').querySelectorAll('[data-s]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===L.s));$('jfm').querySelectorAll('[data-r]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.r===L.rpe));$('jfm').querySelectorAll('[data-k]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.k===L.r));
    $('jfr').hidden=!on;$('jrt').textContent=L.rpe+', '+RL[L.rpe].toLowerCase();$('jkt').textContent=FS[L.r-1].toLowerCase();
    $('jau').innerHTML=on?`<b>${rbJ(m*L.rpe)} AU</b> beban sesi, terhitung otomatis dari ${m} menit × RPE ${L.rpe}`:'<b>0 AU</b> tidak ada beban hari ini';
    const lm=JR,br=x.e.pts.map(t=>esc(t));JR=br;
    $('jex').innerHTML=`<div class="card xcd x-${x.e.st}"><div class="row sb">${x.tag}<span class="s m">7 hari terakhir</span></div><h2>Ringkasan eksekutif Bima</h2><p class="xh">${esc(x.e.h)}</p><ul>${br.map((t,i)=>`<li${lm&&lm[i]!==t&&!calm()?' class="jub"':''}>${t}</li>`).join('')}</ul></div><div class="card jnw"><h3>Catatan baru</h3><p><b>${on?`${m} menit, RPE ${L.rpe}, kesiapan ${L.r} dari 5`:`Tidak latihan, kesiapan ${L.r} dari 5`}</b></p>${L.n.trim()?`<p>“${esc(L.n.trim())}”</p>`:''}</div>`};
  $('jfm').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.s)L.s=b.dataset.s;if(b.dataset.r)L.rpe=+b.dataset.r;if(b.dataset.k)L.r=+b.dataset.k;lapor()};$('jnt').oninput=e=>{L.n=e.target.value;lapor()};lapor(true)}
