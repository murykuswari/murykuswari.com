/* Panduan harian, mingguan, blok, dan musim: latihan dan gizi dalam satu layar, untuk atlet dan pelatih.
   Semua angka gizi dihitung dari beban latihan di program (build, days), jadi ikut berubah bila pelatih mengubah sesi.
   Karbohidrat, bekal sebelum dan selama latihan: ACSM/AND/DC 2016. Protein 1,7–2,0 g/kg dan lemak 0,8–1,0 g/kg: ketentuan Dr. Mury Kuswari.
   Skala makro, meso, mikro: Stellingwerff 2019. Piring: The Athlete's Plate. Porsi: Permenkes 41/2014. Dewasa saja; di bawah 18 tahun gram tidak ditampilkan. */
/* nama, rentang karbohidrat g/kg, bagian piring [pokok, lauk, sayur dan buah] */
const GZ={
 libur:['Hari istirahat',[3,5],[1/4,1/4,1/2],'Istirahat'],
 ringan:['Hari ringan',[3,5],[1/4,1/4,1/2],'Ringan'],
 sedang:['Hari sedang',[5,7],[1/3,1/4,5/12],'Sedang'],
 berat:['Hari berat',[6,10],[1/2,1/4,1/4],'Berat'],
 isi:['Isi tenaga',[7,12],[1/2,1/4,1/4],'Isi tenaga'],
 lomba:['Hari lomba',[6,10],[1/2,1/4,1/4],'Lomba']};
const GZF={
 GPP:['Bangun kebiasaan makan teratur dan cukupi energi saat jam latihan bertambah.',['Makan 4–5 kali sehari, jangan lewatkan sarapan','Bagi protein merata di tiap waktu makan','Catat berat badan sekali seminggu, pagi hari']],
 SPP:['Naikkan karbohidrat pada hari berat, turunkan pada hari ringan.',['Bawa bekal sebelum sesi berat','Latih minum dan makan di tengah sesi panjang','Makan dalam 1 jam setelah sesi berat']],
 PRA:['Uji menu lomba pada sesi yang mirip lomba.',['Pilih satu menu sebelum lomba dan ulangi','Coba minuman dan bekal yang akan dipakai','Catat makanan yang membuat perut tidak nyaman']],
 KOM:['Pulihkan tenaga dengan cepat di antara lomba.',['Pakai menu yang sudah teruji','Siapkan makanan untuk perjalanan','Makan dan minum segera setelah lomba']],
 TAP:['Latihan berkurang, karbohidrat tetap cukup supaya simpanan tenaga penuh.',['Jangan mencoba makanan atau suplemen baru','Isi tenaga sehari sebelum lomba','Jaga jam makan dan jam tidur']],
 TRA:['Sesuaikan porsi dengan latihan yang berkurang, mutu makan tetap dijaga.',['Porsi nasi mengikuti hari ringan','Pertahankan lauk, sayur, dan buah','Pulihkan hubungan yang santai dengan makanan']]};
const GZW={'Lomba utama':'Isi tenaga sehari sebelumnya, lalu pakai menu yang sudah teruji.',Taper:'Jangan kurangi karbohidrat terlalu banyak. Tubuh sedang mengisi simpanan tenaga.',Transisi:'Porsi nasi mengikuti hari ringan. Lauk, sayur, dan buah tetap.',Pemulihan:'Karbohidrat turun mengikuti latihan. Protein tetap supaya otot pulih.',Lomba:'Isi tenaga sehari sebelum lomba dan pulihkan sesudahnya.','Beban puncak':'Minggu terberat di blok ini. Karbohidrat paling tinggi, jangan lewatkan makan setelah latihan.','Beban naik':'Tambah karbohidrat pada hari berat, bukan di semua hari.'};

/* ---------- data: berat badan (kg), dewasa, dan centang harian. Disimpan di berkas program ---------- */
const GZK=['sr','pr','du','ps','sg','cm','ml','td'];
function normGz(g){g=g&&typeof g==='object'?g:{};const o={bb:num(g.bb,0)>=30&&num(g.bb,0)<=200?Math.round(num(g.bb,0)*10)/10:0,dw:g.dw===1||g.dw===0?g.dw:null,c:{}};for(const d in g.c||{})if(okDate(d)){const v=String(g.c[d]).split(' ').filter(k=>GZK.includes(k.slice(0,2))&&k.length<=3);if(v.length)o.c[d]=v.join(' ')}return o}
const gzS=p=>p.gz||(p.gz=normGz());
/* dewasa: pilihan di layar ini, lalu tanggal lahir akun sendiri, lalu kelompok umur program */
const gzD=p=>{const g=gzS(p);if(g.dw!=null)return!!g.dw;if(p.u)return p.u==='dewasa';if(G==='masuk'&&S.own===me&&P()===p){const u=umur(pv0().lahir);if(u!=null)return u>=18}return null};
const r05=x=>Math.round(x*2)/2,ptn=n=>f1(n).replace(/,5$/,'½').replace(/^0½/,'½');

/* ---------- tingkat hari dan kebutuhan ---------- */
const gzB=(p,ws,d)=>{const w=ws.find(w=>w.d===mon(d));return w?days(p,w)[diff(w.d,d)]:null};
function gz(p,ws,d){const w=ws.find(w=>w.d===mon(d)),b=gzB(p,ws,d)||[],m=mins(b),r=m?load(b)/m:0,bs=gzB(p,ws,add(d,1))||[],a=sp(p).a,low=p.focus==='kuat'||['kuat','presisi','estetik'].includes(a);
  let t='libur',c=4.5;
  if(b.some(isRace)){t='lomba';c=low?6:7}
  else if(bs.some(isRace)&&!low){t='isi';c=8}
  else if(m&&(b.every(q=>q.k==='R')||(m<=90&&r<=3.5)||m<=30)){t='ringan';c=5}
  else if(m&&(low||m<=75||r<4.5)){t='sedang';c=clamp(5.2+(r-3)*.25+(m-45)/200,5,7)}
  else if(m){t='berat';c=clamp(6.5+(m-75)/90+(r-5)*.25,6,10)}
  const hy=w&&w.st==='HY',pr=t==='libur'||t==='ringan'?1.7:hy&&b.some(q=>q.k==='S')?2:1.8,f=t==='libur'||t==='ringan'?1:.9;
  c=Math.round(c*10)/10;const bb=gzS(p).bb,ok=bb&&gzD(p);return{t,c,pr,f,m,r,b,w,g:ok?{C:c*bb,P:pr*bb,F:f*bb,E:4*c*bb+4*pr*bb+9*f*bb}:null,bb}}

/* ---------- susunan satu hari: makan, latihan, tidur ---------- */
const jmM=s=>{const m=/^(\d\d):(\d\d)$/.exec(s||'');return m?+m[1]*60+ +m[2]:null},mJ=n=>{n=clamp(Math.round(n/5)*5,240,1435);return String(n/60|0).padStart(2,'0')+':'+String(n%60).padStart(2,'0')};
function gzJ(p,ws,d,jam){const z=gz(p,ws,d),b=z.b,o=[],bb=z.g?z.bb:0,blk=[];
  b.forEach((q,j)=>{const l=blk[blk.length-1],t=jmM(jam?jam(d,j,q):q.t);if(l&&l.w===q.w&&!(t!=null&&j&&t>=l.e+60)){l.q.push(q);l.m+=q.m;l.e+=q.m}else{const s=t!=null?t:q.w==='Pagi'?360:960;blk.push({w:q.w,q:[q],m:q.m,s,e:s+q.m,j})}});blk.sort((x,y)=>x.s-y.s);
  const big='berat isi lomba'.includes(z.t),sed=z.t==='sedang',pagi=blk[0]&&blk[0].s<540;let pakai=0,pP=0,ml=1140,sr=pagi?null:420,sg=720,sgx=1;
  const snack=(k,t,n,c,pt,ket)=>{o.push({k,t,n,c:bb?c*bb:0,p:bb?pt*bb:0,ket,sn:1});pakai+=c;pP+=pt};
  blk.forEach((x,i)=>{const u=i||'';const lom=x.q.some(isRace),be=load(x.q)/x.m>=4.5;
    if(x.q.every(q=>q.k==='R')){o.push({k:'ses'+i,t:x.s,x});return}
    const lunch=x.s>=750&&x.s<900;if(lunch)sg=x.s-180;
    if(be||x.m>60)snack('pr'+u,x.s-(x.s<540?45:75),i?'Bekal sebelum sesi kedua':'Sebelum latihan',i?.6:.8,0,'Roti, pisang, kentang, atau nasi sedikit. Rendah lemak dan serat.');
    o.push({k:'ses'+i,t:x.s,x});
    if(lom)o.push({k:'du'+u,t:x.s+1,n:'Selama lomba',tx:'Minum sesuai rasa haus. Makan kecil di jeda antar pertandingan, pakai yang sudah teruji.'});
    else if(x.m>=75&&be){const e=x.q.some(q=>q.k==='E'),c=Math.min(z.c*bb*.15,30*x.m/60);o.push({k:'du'+u,t:x.s+1,n:'Selama latihan',c:bb&&e?c:0,tx:e?'Minum sesuai rasa haus, ditambah minuman olahraga, pisang, atau kurma sedikit demi sedikit.':'Air putih sesuai rasa haus. Siapkan minuman olahraga bila sesinya berat tanpa henti.'});if(bb&&e)pakai+=c/bb}
    else if(x.m>=45)o.push({k:'du'+u,t:x.s+1,n:'Selama latihan',tx:'Air putih, sesuai rasa haus.'});
    if(i===0&&pagi)sr=x.e+30;else if(x.e>=1110)ml=x.e+45;else if(be||x.m>60)snack('ps'+u,x.e+20,'Setelah latihan',big?1:.7,.3,'Nasi dan lauk, atau susu dengan roti dan pisang.');
    if(x.e>=1050&&x.e<1110)ml=Math.max(ml,x.e+110);if(x.s<750&&x.e>690)sg=x.e+(x.e>=1110?0:45)});
  if(!o.some(x=>x.sn&&(!bb||x.p)&&x.k!=='pr'))snack('cm',blk.length&&!pagi?600:960,'Camilan',.5,.25,'Buah, yoghurt, susu, atau kacang.');
  const sisaC=Math.max(z.c*.5,z.c-pakai),sisaP=Math.max(.9,z.pr-pP),mk=(k,t,n,a,s,ket)=>o.push({k,t,n,c:bb?sisaC*a*bb:0,p:bb?sisaP*s*bb:0,mk:1,ket});
  mk('sr',sr,pagi?'Sarapan setelah latihan':'Sarapan',.31,.32);mk('sg',sg,'Makan siang',.37,.35);mk('ml',ml,ml>1140&&blk.length?'Makan malam setelah latihan':'Makan malam',.32,.33);
  o.push({k:'td',t:Math.max(1320,ml+90),n:'Tidur',tx:'Paling sedikit 7 jam. Letakkan ponsel 30 menit sebelumnya.'});
  o.sort((x,y)=>x.t-y.t);return{...z,o,blk}}
/* porsi: nasi 100 g = 40 g karbohidrat dan 4 g protein; lauk hewani 40 g = 7 g protein (Permenkes 41/2014) */
const gzP=x=>{if(!x.c)return'';if(x.mk){const n=Math.max(.5,r05((x.c-15)/40)),l=Math.max(1,r05((x.p-4*n-1)/7));return`${ptn(n)} porsi nasi, ${ptn(l)} porsi lauk, sayur dan buah`}return x.ket};
const gzCk=(p,d)=>new Set(String(gzS(p).c[d]||'').split(' ').filter(Boolean));
const gzN=(p,ws,d,jam)=>{const o=gzJ(p,ws,d,jam).o.filter(x=>!x.x),c=gzCk(p,d);return[o.filter(x=>c.has(x.k)).length,o.length]};

/* ---------- bagian tampilan ---------- */
const chipG=(t,x)=>`<span class="lv l-${t}">${x||GZ[t][3]}</span>`;
function piring(t,s=132){const q=GZ[t][2],C=['#ffc65c','#f05828','#5fb58a'];let a=-Math.PI/2;const R=46,seg=q.map((v,i)=>{const e=a+v*2*Math.PI,P=[50+R*Math.cos(a),50+R*Math.sin(a),50+R*Math.cos(e),50+R*Math.sin(e)].map(n=>n.toFixed(2)),d=`<path d="M50 50L${P[0]} ${P[1]}A${R} ${R} 0 ${v>.5?1:0} 1 ${P[2]} ${P[3]}Z" fill="${C[i]}" stroke="#fff" stroke-width="2.5"/>`;a=e;return d}).join('');return`<svg class="prg" viewBox="0 0 100 100" width="${s}" height="${s}" role="img" aria-label="Isi piring: ${gzPr(t)}"><circle cx="50" cy="50" r="50" fill="#fff"/>${seg}</svg>`}
const pc_=v=>v===1/4?'¼':v===1/3?'⅓':v===1/2?'½':'sisanya',gzPr=t=>{const q=GZ[t][2];return`${pc_(q[0])} nasi atau pengganti, ${pc_(q[1])} lauk, ${pc_(q[2])} sayur dan buah`};
const skl=[['hari','Hari ini'],['mikro','Minggu'],['meso','Blok'],['makro','Musim']],gzSk=()=>`<div class="pdk" role="group" aria-label="Rentang panduan">${skl.map(x=>`<button data-a="pds" data-v="${x[0]}" aria-pressed="${(V.gs||'hari')===x[0]}">${x[1]}</button>`).join('')}</div>`;
const gzRj=()=>`<details class="pdr"><summary>Dasar angka gizi</summary><p class="s">Karbohidrat mengikuti beban latihan hari itu, dengan rentang dari ACSM, AND, dan DC (2016). Protein 1,7–2,0 g/kg dan lemak 0,8–1,0 g/kg menurut ketentuan Dr. Mury Kuswari. Pembagian makro, meso, dan mikro mengikuti Stellingwerff dkk. (2019). Isi piring memakai The Athlete's Plate. Satu porsi nasi 100 g (¾ gelas), satu porsi lauk hewani 40 g (1 potong sedang), menurut Permenkes 41/2014.</p><p class="s">Ini titik awal untuk orang dewasa sehat, bukan resep diet. Jika performa turun terus, haid berhenti, atau punya penyakit tertentu, periksa ke dokter atau ahli gizi.</p></details>`;
function gzForm(p){const g=gzS(p),dw=gzD(p);if(ro_())return'';
  if(dw===false&&!V.gf)return`<div class="tip"><b>Porsi untuk atlet di bawah 18 tahun</b><br>Ikuti isi piring dan jam makannya. Gram tidak ditampilkan karena anak dan remaja masih tumbuh. Susun porsinya bersama orang tua dan ahli gizi.<div class="row" style="margin-top:10px"><button data-a="gzu">Ubah data</button></div></div>`;
  if(g.bb&&dw&&!V.gf)return`<p class="s m pdb">Dihitung untuk ${f1(g.bb)} kg. <button class="lnk" data-a="gzu">Ubah berat badan</button></p>`;
  return`<section class="card" id="gzf"><h2 style="margin:0">Lengkapi untuk melihat porsi</h2><p class="s m">Porsi dihitung dari berat badan dan latihan hari itu.</p><label>Berat badan (kg)<input id="gzbb" type="number" inputmode="decimal" min="30" max="200" step="0.1" value="${g.bb||''}"></label><div class="chips" role="group" aria-label="Umur" style="margin-top:12px"><button class="t" data-a="gzdw" data-v="1" aria-pressed="${dw===true}">18 tahun ke atas</button><button class="t" data-a="gzdw" data-v="0" aria-pressed="${dw===false}">Di bawah 18 tahun</button></div><p class="err" id="gze" role="status"></p><div class="row"><button class="pri" data-a="gzbb">Simpan</button>${g.bb?'<button data-a="gzu">Batal</button>':''}</div></section>`}
/* dua grafik batang sejajar, sumbu waktu sama, skala terpisah */
const gzBar=(L,jdl,sat,mx,cl,act)=>`<div class="gb"><p><b>${jdl}</b> <span class="s m">${sat}</span></p><div class="gbr ${cl}" style="--n:${L.length}">${L.map(x=>`<${act?`button data-a="${act}" data-v="${x.v}"`:'div'} class="${x.on?'on':''}" ${act?`aria-label="${esc(x.l)}, ${jdl.toLowerCase()} ${x.s} ${sat}"`:''}><em>${x.s}</em><i style="height:${Math.max(x.y?4:0,Math.min(1,x.y/mx)*84).toFixed(1)}px"></i></${act?'button':'div'}>`).join('')}</div></div>`;
const gzHr=(L)=>`<div class="gbx" style="--n:${L.length}">${L.map(x=>`<span class="${x.on?'on':''}">${x.h}</span>`).join('')}</div>`;
const duaF=(a,b,c)=>`<div class="pdf"><div class="f1"><h3>Latihan</h3><p>${a}</p></div><div class="f2"><h3>Gizi</h3><p>${b}</p></div>${c?`<div class="f3"><h3>Pemulihan</h3><p>${c}</p></div>`:''}</div>`;
const gzAvg=(p,ws,w)=>sum([0,1,2,3,4,5,6].map(i=>gz(p,ws,add(w.d,i)).c))/7;

/* ---------- atlet ---------- */
function pdHari(){const p=P(),a=W[0].d,z_=add(W[W.length-1].d,6),d=clampD(V.gd||today(),a,z_),z=gzJ(p,W,d,jamR),ck=gzCk(p,d),l=p.logs[d],mk=z.o.filter(x=>!x.x),n=mk.filter(x=>ck.has(x.k)).length,rc=K.races.find(r=>r.c.d>=d),td=d===today(),nt=p.weeks[z.w.d]?.nt;
  const no=ro_()||d>today();
  return`<div class="row sb nw txn"><button data-a="pdd" data-v="${add(d,-1)}" ${d<=a?'disabled':''} aria-label="Hari sebelumnya">←</button><div class="c"><b>${td?'Hari ini':HR[diff(mon(d),d)]}</b><br><span class="s m">${tgl(d,1)}</span></div><button data-a="pdd" data-v="${add(d,1)}" ${d>=z_?'disabled':''} aria-label="Hari berikutnya">→</button></div>
  <section class="pdh l-${z.t}"><div><h1>${GZ[z.t][0]}</h1><p>${z.m?`${z.b.some(isRace)?'Lomba':f0(z.m)+' menit latihan, RPE '+f1(z.r)}`:'Tidak ada latihan'}. ${PH[z.w.ph][0]}, minggu ${z.w.n}${rc?`, ${diff(d,rc.c.d)||'hari'} ${diff(d,rc.c.d)?'hari ke':'H'} ${esc(rc.c.n||'lomba')}`:''}.</p></div>${piring(z.t)}
  <p class="prk"><span><i style="background:#ffc65c"></i>${pc_(GZ[z.t][2][0])} nasi</span><span><i style="background:#f05828"></i>${pc_(GZ[z.t][2][1])} lauk</span><span><i style="background:#5fb58a"></i>${pc_(GZ[z.t][2][2])} sayur, buah</span></p></section>
  ${z.g?`<div class="kpi pdg"><div><b>${f0(z.g.C)} g</b><span>karbohidrat, ${f1(z.c)} g/kg</span></div><div><b>${f0(z.g.P)} g</b><span>protein, ${f1(z.pr)} g/kg</span></div><div><b>${f0(z.g.F)} g</b><span>lemak, ${f1(z.f)} g/kg</span></div><div><b>${f0(Math.round(z.g.E/10)*10)}</b><span>kkal, sekitar</span></div></div>`:''}${gzForm(p)}
  ${nt?`<div class="tip"><b>Catatan pelatih</b><br>${esc(nt)}</div>`:''}
  <div class="row sb nw pdt"><h2>Urutan ${td?'hari ini':'hari itu'}</h2><span class="s m">${n} dari ${mk.length} selesai</span></div><div class="pdp" aria-hidden="true"><i style="width:${n/mk.length*100}%"></i></div>
  <ol class="pdl">${z.o.map(x=>{if(x.x){const b=x.x.q,dn=l&&l.dur;return`<li class="ls"><time>${mJ(x.t)}</time><div><b>${b.map(q=>esc(q.n)).join(', ')}</b><span class="s">${f0(x.x.m)} menit, RPE ${f1(load(b)/x.x.m)}</span><div class="row"><button data-a="tx" data-v="hari:${d}">Rincian</button>${d<=today()&&!ro_()?`<button data-a="god" data-v="${d}">${dn?'Ubah catatan':'Catat'}</button>`:''}</div></div>${dn?'<span class="ck on" aria-label="Sudah dicatat">✓</span>':''}</li>`}
    const on=ck.has(x.k),t=x.tx||gzP(x)||(x.mk?'Isi piring: '+gzPr(z.t)+'.':x.ket);return`<li class="${x.k==='td'?'lt':'lm'} ${on?'dn':''}"><time>${mJ(x.t)}</time><div><b>${x.n}</b><span class="s">${t}</span>${x.c?`<span class="s m">Karbohidrat ${f0(x.c)} g${x.p?`, protein ${f0(x.p)} g`:''}</span>`:''}</div>${no?'':`<button class="ck ${on?'on':''}" data-a="gzk" data-v="${x.k}" data-d="${d}" aria-pressed="${on}" aria-label="${x.n} selesai">${on?'✓':''}</button>`}</li>`}).join('')}</ol>
  <p class="s m">Jam makan mengikuti jam latihan di jadwal. Geser sesuai kegiatan Anda.</p>`}
const clampD=(d,a,b)=>d<a?a:d>b?b:d;
const gzMg=(p,ws,w)=>[0,1,2,3,4,5,6].map(i=>{const d=add(w.d,i),z=gz(p,ws,d);return{d,z,v:d,h:HR[i].slice(0,3),l:HR[i],on:d===today(),L:load(z.b)}});
function pdMinggu(){const p=P(),w=selW(),i=W.indexOf(w),L=gzMg(p,W,w),mx=Math.max(1,...L.map(x=>x.L)),bb=z=>z.g;
  const br=L.filter(x=>x.z.t==='berat').sort((a,b)=>b.L-a.L)[0];
  return`<div class="row sb nw txn"><button data-a="pdw" data-v="${W[i-1]?.d||''}" ${i?'':'disabled'} aria-label="Minggu sebelumnya">←</button><div class="c"><h1>Minggu ${w.n}</h1><span class="s m">${w.ty}, ${tgl(w.d)} – ${tgl(add(w.d,6))}</span></div><button data-a="pdw" data-v="${W[i+1]?.d||''}" ${W[i+1]?'':'disabled'} aria-label="Minggu berikutnya">→</button></div>
  <section class="card">${gzHr(L)}${gzBar(L.map(x=>({...x,y:x.L,s:x.z.m?f0(x.z.m):'–'})),'Latihan','menit, tinggi batang = beban',mx,'b1','pdh')}${gzBar(L.map(x=>({...x,y:x.z.c,s:f1(x.z.c)})),'Karbohidrat','g/kg berat badan',10,'b2','pdh')}</section>
  ${duaF(TJM[w.ty]||PH[w.ph][1],GZW[w.ty]||GZF[w.ph][0],w.de||w.ph==='TAP'?'Tambah waktu tidur dan kurangi kegiatan berat di luar latihan.':'Tidur paling sedikit 7 jam, terutama setelah hari berat.')}
  ${br&&!w.de&&br.d>=today()&&['SPP','PRA'].includes(w.ph)?`<div class="tip"><b>Uji menu lomba ${HR[diff(w.d,br.d)]}</b><br>Hari terberat minggu ini paling mirip dengan lomba.</div>`:''}
  <h2>Tujuh hari</h2>${L.map(x=>`<button class="tlr pdr7 ${x.on?'now':''}" data-a="pdh" data-v="${x.d}"><span class="tlt"><b>${x.l}, ${tgl(x.d)}</b><span class="s m">${x.z.b.length?x.z.b.map(q=>esc(q.n)).join(', '):'Istirahat'}</span></span>${chipG(x.z.t)}<span class="tls">${x.z.g?`<b>${f0(x.z.g.C)} g</b><small>karbohidrat</small>`:`<b>${f1(x.z.c)}</b><small>g/kg</small>`}</span></button>`).join('')}${gzForm(p)}`}
function pdBlok(){const p=P(),ms=mesos(W),c=V.gm!=null&&ms[V.gm]?V.gm:curW().me,m=ms[c],fk=(m.w.find(w=>w===curW())||m.w[m.w.length-1]).ph,b=add(m.w[m.w.length-1].d,6),L=m.w.map(w=>({w,v:w.d,h:'M'+w.n,l:'Minggu '+w.n,on:w===curW(),a:gzAvg(p,W,w),L:mins(days(p,w).flat())/60})),mx=Math.max(1,...L.map(x=>x.L)),f=GZF[fk],st=m.st.map(s=>ST[s][5].replace(/^./,q=>q.toLowerCase())).join(', lalu ');
  return`<div class="row sb nw txn"><button data-a="pdm" data-v="${c-1}" ${c?'':'disabled'} aria-label="Blok sebelumnya">←</button><div class="c"><h1>Blok ${m.n}</h1><span class="s m">${esc(m.name)}, ${rent(m.w[0].d,b)}</span></div><button data-a="pdm" data-v="${c+1}" ${ms[c+1]?'':'disabled'} aria-label="Blok berikutnya">→</button></div>
  ${duaF(`${PH[fk][1]}. Kekuatan: ${st}.`,f[0])}
  <section class="card">${gzHr(L)}${gzBar(L.map(x=>({...x,y:x.L,s:f1(x.L)})),'Latihan','jam per minggu',mx,'b1','pdq')}${gzBar(L.map(x=>({...x,y:x.a,s:f1(x.a)})),'Karbohidrat','rata-rata g/kg per hari',10,'b2','pdq')}</section>
  <h2>Yang dibiasakan di blok ini</h2><ul class="pdc">${f[1].map(x=>`<li>${x}</li>`).join('')}</ul>
  <h2>Minggu di blok ini</h2>${L.map(x=>`<button class="tlr pdr7 ${x.on?'now':''}" data-a="pdq" data-v="${x.v}"><span class="tlt"><b>${x.l}: ${x.w.ty.toLowerCase()}</b><span class="s m">${tgl(x.w.d)} – ${tgl(add(x.w.d,6))}, volume ${x.w.vol}, intensitas ${x.w.int}</span></span><span class="tls"><b>${f1(x.a)}</b><small>g/kg per hari</small></span></button>`).join('')}`}
const gzSeg=ws=>{const s=[];ws.forEach(w=>{const l=s[s.length-1];if(l&&l.ph===w.ph&&l.mac===w.mac)l.w.push(w);else s.push({ph:w.ph,mac:w.mac,w:[w]})});return s};
function pdMusim(){const p=P(),c=curW(),s=gzSeg(W),L=W.map(w=>({w,a:gzAvg(p,W,w),L:mins(days(p,w).flat())/60})),mx=Math.max(1,...L.map(x=>x.L));
  const g=(j,sat,y,mi)=>`<div class="gb"><p><b>${j}</b> <span class="s m">${sat}</span></p><div class="gms" style="--n:${W.length}">${L.map(x=>`<i class="${x.w===c?'on':''}" style="height:${Math.max(3,y(x)/mi*100)}%;background:${PC[x.w.ph][0]}"></i>`).join('')}</div></div>`;
  return`<h1>Musim ini</h1><p class="s m">${rent(W[0].d,add(W[W.length-1].d,6))}. ${K.races.map(r=>`${esc(r.c.n||'Lomba utama')} ${tgl(r.c.d)}`).join(', ')}.</p>
  <section class="card">${g('Latihan','jam per minggu, tertinggi '+f1(mx),x=>x.L,mx)}${g('Karbohidrat','rata-rata g/kg per hari, '+f1(Math.min(...L.map(x=>x.a)))+'–'+f1(Math.max(...L.map(x=>x.a))),x=>x.a,8)}<p class="s m">Garis jingga menandai minggu ini.</p></section>
  <h2>Fase demi fase</h2>${s.map(x=>{const on=x.w.includes(c);return`<button class="pdz ${on?'now':''}" data-a="pdm" data-v="${x.w[0].me}" style="--pc:${PC[x.ph][0]}"><span class="row sb nw"><b>${PH[x.ph][0]}</b><span class="s m">${on?'Sekarang, ':''}${x.w.length} minggu</span></span><span class="s m">${tgl(x.w[0].d)} – ${tgl(add(x.w[x.w.length-1].d,6))}</span><span class="pz2"><span><small>Latihan</small>${PH[x.ph][1]}.</span><span><small>Gizi</small>${GZF[x.ph][0]}</span></span></button>`}).join('')}`}

/* jam sesi atlet lain, dari program atau jadwal tim */
const jamC=id=>(d,j,q)=>{if(q?.t)return q.t;const L=kejadian(d,d,id).filter(x=>x.j==='latihan'&&x.t).sort((a,b)=>a.t<b.t?-1:1);return L[j]?.t||(j?'':L[0]?.t)||''};
/* ---------- pelatih: satu tim, satu layar ---------- */
const gzTim=()=>{const at=myAth();if(G==='demo'){demoRoster();[['d2',54],['d3',61]].forEach(([i,b])=>{const q=R.d[i]?.q;if(q&&!q._b){q._b=1;q.gz=normGz({bb:b,dw:1,c:i==='d2'?{[today()]:'sr sg'}:{}})}})}else roster(at.map(a=>a.id));return at.map(a=>({a,r:R.d[a.id]}))};
function pdTim(){const D_=gzTim(),L=D_.filter(x=>x.r?.w?.length),nop=D_.filter(x=>x.r?.no).length,s=V.gs||'hari',td=today(),d=V.gd||td,wk=mon(V.gw||td);
  const kop=`<div><h1>Panduan tim</h1><p class="s m">Latihan dan gizi semua atlet, dari program masing-masing.</p></div>${gzSk()}`;
  if(!D_.length)return kop+undang();if(!L.length)return kop+(D_.some(x=>!x.r)?'<p>Menyusun panduan tim…</p>':'<div class="tip">Belum ada atlet yang punya program. Buat programnya dari beranda.</div>');
  const kp=(x,sub,kn,cl='')=>`<button class="pta ${cl}" data-a="pdo" data-v="${esc(x.a.id)}">${ava(x.a,44)}<span class="acn"><b>${esc(x.a.name)}</b><span class="s m">${sub}</span></span>${kn}</button>`,inR=(x,q)=>q>=x.r.w[0].d&&q<=add(x.r.w[x.r.w.length-1].d,6);let h='';
  if(s==='hari'){const T=L.map(x=>({...x,z:inR(x,d)?gz(x.r.q,x.r.w,d):null})),n=t=>T.filter(x=>x.z&&t.includes(x.z.t)).length,bl=T.filter(x=>x.z&&!x.z.g);
    h=`<div class="row sb nw txn"><button data-a="pdd" data-v="${add(d,-1)}" aria-label="Hari sebelumnya">←</button><div class="c"><b>${d===td?'Hari ini':HR[diff(mon(d),d)]}</b><br><span class="s m">${tgl(d,1)}</span></div><button data-a="pdd" data-v="${add(d,1)}" aria-label="Hari berikutnya">→</button></div>
    <div class="kpi pdg t3"><div><b>${n(['berat','isi','lomba'])}</b><span>hari berat atau lomba</span></div><div><b>${n(['sedang'])}</b><span>hari sedang</span></div><div><b>${n(['ringan','libur'])}</b><span>ringan atau istirahat</span></div></div>
    ${T.map(x=>{if(!x.z)return kp(x,'Program tidak mencakup hari ini','');const[c,t]=gzN(x.r.q,x.r.w,d,jamC(x.a.id)),rd=rdy(x.r.q.logs[d]||{});return`<div class="ptb">${kp(x,x.z.b.length?x.z.b.map(q=>esc(q.n)).join(', '):'Istirahat',chipG(x.z.t))}<div class="ptn"><span><b>${x.z.m||'–'}</b><small>menit</small></span><span><b>${x.z.g?f0(x.z.g.C)+' g':f1(x.z.c)}</b><small>${x.z.g?'karbohidrat':'g/kg karbo'}</small></span><span><b>${c}/${t}</b><small>panduan selesai</small></span><span><b>${rd?f1(rd):'–'}</b><small>kesiapan</small></span></div></div>`}).join('')}
    ${bl.length?`<p class="s m">Gram muncul setelah berat badan dan umur diisi: ${bl.map(x=>esc(x.a.name)).join(', ')}.</p>`:''}`}
  else if(s==='mikro'){h=`<div class="row sb nw txn"><button data-a="pdw" data-v="${add(wk,-7)}" aria-label="Minggu sebelumnya">←</button><div class="c"><b>${tgl(wk)} – ${tgl(add(wk,6))}</b></div><button data-a="pdw" data-v="${add(wk,7)}" aria-label="Minggu berikutnya">→</button></div>
    <section class="card ptw"><div class="ptg"><span></span>${HR.map((x,i)=>`<b class="${add(wk,i)===td?'on':''}">${x.slice(0,3)}</b>`).join('')}</div>${L.map(x=>`<p>${esc(x.a.name)}<span class="s m">${(w=>w?', '+w.ty.toLowerCase():'')(x.r.w.find(w=>w.d===wk))}</span></p><div class="ptg">${[0,1,2,3,4,5,6].map(i=>{const q=add(wk,i);if(!inR(x,q))return'<i></i>';const z=gz(x.r.q,x.r.w,q);return`<i class="l-${z.t}" title="${HR[i]}: ${GZ[z.t][0].toLowerCase()}, ${f1(z.c)} g/kg karbohidrat">${f1(z.c)}</i>`}).join('')}</div>`).join('')}
    <p class="s m">Angka: karbohidrat dalam g/kg berat badan.</p><div class="row ptl">${['libur','sedang','berat','isi','lomba'].map(t=>chipG(t,t==='libur'?'Istirahat, ringan':'')).join('')}</div></section>`}
  else if(s==='meso')h=L.map(x=>{const ms=mesos(x.r.w),w=x.r.w.find(w=>w.d===mon(td))||(td<x.r.w[0].d?x.r.w[0]:x.r.w[x.r.w.length-1]),m=ms[w.me];return`<section class="card ptm">${kp(x,`Blok ${m.n}: ${esc(m.name)}`,`<span class="tg">${w.mi}/${m.w.length} minggu</span>`)}<div class="pz2"><span><small>Latihan</small>${PH[w.ph][1]}.</span><span><small>Gizi</small>${GZF[w.ph][0]}</span></div></section>`}).join('');
  else h=L.map(x=>{const g=gzSeg(x.r.w),n=x.r.w.length,a=x.r.w[0].d,X=q=>clamp(diff(a,q)/(n*7)*100,0,100),w=x.r.w.find(w=>w.d===mon(td)),rc=x.r.q.comps.filter(c=>c.pr==='A'&&okDate(c.d));return`<section class="card ptm">${kp(x,x.r.race?`${diff(td,x.r.race.d)} hari ke ${esc(x.r.race.n||'lomba utama')}`:'Tidak ada lomba berikutnya','')}<div class="ptt"><div>${g.map(q=>`<i style="flex:${q.w.length};background:${PC[q.ph][0]};color:${PC[q.ph][1]}">${q.w.length/n>.17?PH[q.ph][0].replace('Persiapan ','').replace(/^./,c=>c.toUpperCase()):''}</i>`).join('')}</div>${td>=a?`<u style="left:${X(td)}%"></u>`:''}${rc.map(c=>`<s style="left:${X(c.d)}%">▲</s>`).join('')}</div>${w?`<p class="s"><b>${PH[w.ph][0]}.</b> ${GZF[w.ph][0]}</p>`:''}</section>`}).join('')+'<p class="s m">Garis: hari ini. Segitiga: lomba utama.</p>';
  return kop+h+(nop?`<p class="s m">${nop} atlet belum punya program.</p>`:'')+(PR().role==='pengurus'?'':`<div class="row" style="margin-top:18px"><button class="pri" data-a="pdpesan">Kirim pengingat ke atlet</button></div>`)+gzRj()}
function vPanduan(){if(coHome())return pdTim();return gzSk()+({hari:pdHari,mikro:pdMinggu,meso:pdBlok,makro:pdMusim}[V.gs||'hari'])()+gzRj()}

/* kartu pembuka di beranda atlet */
function pdCard(){const p=P(),d=today();if(!gzB(p,W,d))return'';const z=gzJ(p,W,d,jamR),[c,n]=gzN(p,W,d,jamR),ck=gzCk(p,d),now=new Date(),mn=now.getHours()*60+now.getMinutes(),nx=z.o.find(x=>!x.x&&!ck.has(x.k)&&x.t>=mn-45);
  return`<button class="pdo l-${z.t}" data-a="nav" data-v="panduan">${piring(z.t,72)}<span><b>Panduan hari ini: ${GZ[z.t][0].toLowerCase()}</b><span>${nx?`Berikutnya ${mJ(nx.t)}, ${nx.n.toLowerCase()}`:'Latihan dan makan dalam satu urutan'}. ${c} dari ${n} selesai.</span></span></button>`}
const ACT8={
 pds(v){V.gs=v;V.gd=V.gw=V.gm=null;if(v==='mikro')V.wk=null;render();top0()},pdd(v){V.gd=v;render()},pdh(v){V.gs='hari';V.gd=v;render();top0()},pdw(v){V.gw=v;V.wk=v;render()},pdq(v){V.gs='mikro';V.gw=v;V.wk=v;render();top0()},pdm(v){V.gs='meso';V.gm=+v;render();top0()},
 pdo(v){V.th=null;if(G==='demo')V.dr='a';else if(v!==S.own){openSpace(v);SJA.segarRuang(v).catch(()=>{})}V.view='panduan';V.gm=null;render();top0()},
 gzk(v,b){const p=P(),d=b.dataset.d,s=gzCk(p,d);s.has(v)?s.delete(v):s.add(v);if(s.size)gzS(p).c[d]=[...s].join(' ');else delete gzS(p).c[d];save();render()},
 gzu(){V.gf=!V.gf;render();$('gzbb')?.focus()},
 gzdw(v){const x=$('gzbb')?.value;gzS(P()).dw=+v;V.gf=1;render();if($('gzbb'))$('gzbb').value=x||''},
 gzbb(){const p=P(),x=num($('gzbb').value,0),dw=gzD(p);if(dw==null)return $('gze').textContent='Pilih umurnya.';if(dw&&!(x>=30&&x<=200))return $('gze').textContent='Isi berat badan antara 30 dan 200 kg.';if(x>=30&&x<=200)gzS(p).bb=Math.round(x*10)/10;gzS(p).dw=dw?1:0;V.gf=0;save();render();note('Tersimpan.')},
 pdpesan(){V.ps={a:[],j:'Panduan hari ini',i:'Panduan latihan dan makan hari ini sudah ada di Siklus Juara. Buka menu Latihan, lalu Panduan. Centang yang sudah dijalankan.'};V.view='tim';render();$('pscard')?.scrollIntoView({block:'start'})}};
