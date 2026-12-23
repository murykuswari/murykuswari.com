/* Rantai beban: makro > meso > mikro > sesi > item, dengan volume, intensitas, dan performa di setiap tingkat.
   Semua angka dihitung dari program (build, days, peak), tidak ada nilai yang ditulis tangan. */
const rtN=s=>{const m=String(s).match(/\d+(?:[.,]\d+)?/g)||[],n=m.map(x=>num(x,0));return n},rtAvg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const rtKata=[['kecepatan lomba',90],['intensitas lomba',90],['maksimal',100],['sedang',55],['ringan',30],['terkontrol',40]];
/* intensitas item 0–100: persen apa adanya, RPE x 10, kata ditaksir */
function rtInt(x){const s=x.i||'';if(/%/.test(s))return Math.max(...rtN(s.split('%')[0]));if(/RPE/.test(s)){const m=/RPE (\d+(?:,\d+)?)(?:–(\d+))?/.exec(s);return 10*(m[2]?(+m[1]+ +m[2])/2:num(m[1],0))}
  const k=rtKata.find(k=>s.toLowerCase().includes(k[0]));return k?k[1]:null}
/* set, repetisi, dan menit kasar satu item. null = mengisi sisa waktu sesi */
function rtVol(x){const v=x.v||'',a=v.split('×'),jd=x.j?rtAvg(rtN(x.j))*(/dtk/.test(x.j)?1/60:1):.75;
  if(/^\d+ set:/.test(v)){const n=rtN(v),r=n.slice(1);return{set:n[0],rep:sum(r),mnt:n[0]*jd+sum(r)*4/60}}
  if(a.length===2){const s=rtAvg(rtN(a[0])),q=rtAvg(rtN(a[1])),u=/mnt/.test(a[1])?q:/dtk/.test(a[1])?q/60:/\d m\b/.test(a[1])?q/6/60:q*4/60,rp=!/mnt|dtk|\d m\b/.test(a[1]);return{set:s,rep:rp?s*q:null,mnt:s*u+Math.max(0,s-1)*jd+(rp?.3:0)}}
  if(/mnt/.test(v))return{mnt:rtAvg(rtN(v)),tetap:1};return{mnt:null}}
/* menit tiap item, dijumlahkan tepat sama dengan durasi sesi */
function rtMnt(q){const v=q.it.map(rtVol),k=sum(v.map(x=>x.mnt||0)),z=v.filter(x=>x.mnt==null).length;
  if(z){const sisa=Math.max(q.m*.4,q.m-k),f=k?(q.m-sisa)/k:0;return v.map(x=>({...x,mnt:x.mnt==null?sisa/z:x.mnt*Math.min(1,f)}))}
  const t=sum(v.map(x=>x.tetap?x.mnt:0)),b=k-t,f=b&&q.m>t*1.4?(q.m-t)/b:null;return v.map(x=>({...x,mnt:f==null?x.mnt*q.m/k:x.tetap?x.mnt:x.mnt*f}))}

/* pengaruh satu beban pada proyeksi performa n hari kemudian, dalam poin skala 0–100 */
const rtEf=(K,L,n)=>n<1?0:L*(Math.exp(-n/45)-2*Math.exp(-n/15))/K.sk*100;
const rtPt=n=>(n>0?'+':n<0?'−':'')+f1(Math.abs(n)),rtJam=m=>f1(m/60)+' jam';

/* lengkapi pilihan yang belum ada: minggu berjalan, hari dan sesi terberat, item utama */
function rtSt(p,W,K,s){const ms=mesos(W),cw=W.find(w=>w.d===mon(today()))||W[0],has=(m,w)=>m.w.includes(w);
  if(s.a==null||!K.races[s.a])s.a=cw.mac;const A=ms.filter(m=>m.mac===s.a);
  let m=A.find(m=>m.n===s.m);if(!m){m=A.find(m=>has(m,cw))||A[0];s.m=m.n;s.w=null}
  const lw=w=>sum(days(p,w).map(load));let w=m.w.find(w=>w.d===s.w);if(!w){w=has(m,cw)?cw:m.w.reduce((a,b)=>lw(b)>lw(a)?b:a);s.w=w.d;s.d=null}
  const ds=days(p,w);if(s.d==null||s.d>6){s.d=ds.reduce((a,b,i)=>load(b)>load(ds[a])?i:a,0);s.j=null}
  const b=ds[s.d];if(!b.length)s.j=null;else if(s.j==null||!b[s.j]){s.j=b.reduce((a,q,i)=>q.m*q.r>b[a].m*b[a].r?i:a,0);s.i=null}
  const q=b[s.j];if(q&&(s.i==null||!q.it[s.i])){const u=q.it.map((x,i)=>({x,i})).filter(y=>!y.x.b);const k=u.find(y=>/% 1RM/.test(y.x.i))||u.reduce((a,y)=>!a||(rtInt(y.x)||0)>(rtInt(a.x)||0)?y:a,null);s.i=k?k.i:0}
  return{ms,A,m,w,ds,b,q,x:q?.it[s.i]}}

/* ---------- jalur grafik ---------- */
const rtLb=(t,v)=>`<div class="rtl"><span>${t}</span><b>${v}</b></div>`;
const rtBar=(a,mx,on,lab)=>`<div class="rtb" aria-hidden="true">${a.map((v,i)=>`<i class="${on(i)?'on':''}" style="height:${v?Math.max(3,v/mx*100).toFixed(1):0}%">${lab&&v?`<em>${lab(v,i)}</em>`:''}</i>`).join('')}</div>`;
/* garis bertingkat: satu nilai per kolom */
const rtStep=(a,lo,hi,lab)=>{const n=a.length,y=v=>100-clamp((v-lo)/(hi-lo)*100,0,100);let d='',up=0;a.forEach((v,i)=>{if(v==null){up=0;return}d+=(up?'V'+y(v).toFixed(1):`M${i} ${y(v).toFixed(1)}`)+`H${i+1}`;up=1});
  return`<div class="rtg int" aria-hidden="true"><svg viewBox="0 0 ${n} 100" preserveAspectRatio="none"><path d="${d}"/></svg>${lab?a.map((v,i)=>v==null?'':`<em style="left:${(i+.5)/n*100}%;bottom:${100-y(v)}%">${lab(v,i)}</em>`).join(''):''}</div>`};
/* garis harian proyeksi performa */
const rtLine=(a,dots,lab)=>{const n=a.length,y=v=>100-clamp(v/1.15,0,100),d=a.map((v,i)=>(i?'L':'M')+(i+.5)+' '+y(v).toFixed(1)).join('');
  return`<div class="rtg pf" aria-hidden="true"><svg viewBox="0 0 ${n} 100" preserveAspectRatio="none"><path class="ar" d="${d}L${n-.5} 100L.5 100z"/><path d="${d}"/></svg>${dots.map(k=>`<u style="left:${(k.i+.5)/n*100}%;bottom:${100-y(a[k.i])}%"></u>`).join('')}${lab||''}</div>`};
/* corong: bagian yang dipilih melebar menjadi tingkat berikutnya */
const rtF=(a,b)=>`<svg class="rtf" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M${a.toFixed(2)} 0H${b.toFixed(2)}C${b.toFixed(2)} 24 100 14 100 40H0C0 14 ${a.toFixed(2)} 24 ${a.toFixed(2)} 0z"/></svg>`;
const rtH=(n,t,s)=>`<div class="rth"><h3>${n}</h3><p><b>${t}</b> ${s}</p></div>`;
const rtTap=(L,cls)=>`<div class="rtx ${cls||''}" role="group">${L.map(k=>`<button data-rt="${k.v}" style="flex:${k.f||1} 1 0" aria-pressed="${!!k.on}" aria-label="${esc(k.l)}">${k.t?`<span>${k.t}</span>`:''}</button>`).join('')}</div>`;

function rantai(p,W,K,s,app){
  const {ms,A,m,w,ds,b,q,x}=rtSt(p,W,K,s),r=K.races[s.a],ws=W.filter(k=>k.mac===s.a),d0=W[0].d,ix=d=>K.day[diff(d0,d)],pf=d=>f0(clamp(ix(d),0,100)),rc=r.c.d,td=today();
  const n=ws.length,k0=ws.indexOf(m.w[0]),mxV=Math.max(...ws.map(k=>k.vol)),dayR=(a,len)=>[...Array(len)].map((_,i)=>ix(add(a,i))),mw=k=>sum(days(p,k).map(mins)),hd=add(w.d,s.d),lomba=(a,len)=>[...Array(len)].map((_,i)=>i).filter(i=>W.some(k=>k.c.some(c=>c.pr==='A'&&c.d===add(a,i)))).map(i=>({i}));
  const tM=sum(ws.map(mw)),tm=sum(m.w.map(mw)),tw=mw(w),tdy=mins(b),big=m.w.reduce((a,k)=>k.vol>a.vol?k:a),nm=esc(r.c.n||'lomba utama');
  const race=ws.find(k=>k.c.includes(r.c))||ws[n-1],V0=ws.reduce((a,k)=>k.vol>a.vol?k:a);

  /* 1. makro */
  let o=(K.races.length>1?`<div class="chips rtc">${K.races.map((k,i)=>`<button class="t" data-rt="a:${i}" aria-pressed="${i===s.a}">Makro ${i+1}: ${esc(k.c.n||'Lomba utama')}</button>`).join('')}</div>`:'')+
  `<section class="rts">${rtH('Makro',`${n} minggu, ${f0(tM/60)} jam`,`menuju ${nm}, ${tgl(rc,1)}.`)}
  <div class="rtp">${rtTap(A.map(k=>({v:'m:'+k.n,f:k.w.length,on:k===m,l:`Meso ${k.n}, ${k.name}, ${k.w.length} minggu`,t:k.n})),'rtm')}
  ${rtLb('Volume, %',`Mg ${w.n}: ${w.vol}%`)}${rtBar(ws.map(k=>k.vol),mxV,i=>m.w.includes(ws[i]))}
  ${rtLb('Intensitas, %',`${w.int}%`)}${rtStep(ws.map(k=>k.int),30,100)}
  ${rtLb('Performa, 0–100',`Hari lomba: ${pf(rc)}`)}${rtLine(dayR(ws[0].d,n*7),lomba(ws[0].d,n*7))}<div class="rta"><span>${tgl(ws[0].d)}</span><span>Nomor meso</span><span>${tgl(add(ws[n-1].d,6))}</span></div></div>
  <p class="rti">Volume tertinggi ada di minggu ${V0.n} (${V0.vol}%), saat proyeksi performa baru ${pf(add(V0.d,6))}. Di minggu lomba volume tinggal ${race.vol}% dengan intensitas ${race.int}%, dan proyeksi naik ke ${pf(rc)}.</p></section>${rtF(k0/n*100,(k0+m.w.length)/n*100)}`;

  /* 2. meso */
  const M=m.w.length,wi=m.w.indexOf(w),pa=pf(m.w[0].d),pb=pf(add(m.w[M-1].d,6));
  o+=`<section class="rts">${rtH('Meso '+m.n,esc(m.name)+'.',`${M} minggu, ${f0(tm/60)} jam. ${esc(ST[m.st[m.st.length-1]][5])}.`)}
  <div class="rtp">${rtTap(m.w.map(k=>({v:'w:'+k.d,on:k===w,l:`Minggu ${k.n}, ${k.ty.toLowerCase()}, volume ${k.vol} persen, intensitas ${k.int} persen`})))}
  ${rtLb('Volume, %',rtJam(tw))}${rtBar(m.w.map(k=>k.vol),mxV*1.22,i=>i===wi,v=>v)}
  ${rtLb('Intensitas, %','')}${rtStep(m.w.map(k=>k.int),30,112,v=>v)}
  ${rtLb('Performa',`${pa} ke ${pb}`)}${rtLine(dayR(m.w[0].d,M*7),lomba(m.w[0].d,M*7))}<div class="rtd">${m.w.map(k=>`<span class="${k===w?'on':''}">Mg ${k.n}<small>${k.ty}</small></span>`).join('')}</div></div>
  <p class="rti">${M<2?`Meso ini hanya satu minggu, dengan volume ${w.vol}% dan intensitas ${w.int}%.`:m.w[M-1].de?`Beban naik sampai ${big.vol}%, lalu minggu terakhir dipotong ke ${m.w[M-1].vol}% supaya tubuh pulih.`:m.ph==='TAP'?`Volume turun dari ${m.w[0].vol}% ke ${m.w[M-1].vol}%, intensitas bertahan di ${m.w[M-1].int}%. Kelelahan hilang lebih cepat daripada kebugaran.`:`Volume bergerak dari ${m.w[0].vol}% ke ${m.w[M-1].vol}%, intensitas dari ${m.w[0].int}% ke ${m.w[M-1].int}%.`}</p></section>${rtF(wi/M*100,(wi+1)/M*100)}`;

  /* 3. mikro */
  const dm=ds.map(mins),dr=ds.map(k=>k.length?load(k)/mins(k):null),L=ds.map(load),mo=mono(L);
  o+=`<section class="rts">${rtH('Mikro',`Minggu ${w.n}, ${w.ty.toLowerCase()}.`,`${tgl(w.d)} – ${tgl(add(w.d,6))}, ${rtJam(tw)}, ${sum(ds.map(k=>k.length))} sesi.`)}
  <div class="rtp">${rtTap(ds.map((k,i)=>({v:'d:'+i,on:i===s.d,l:`${HR[i]} ${tgl(add(w.d,i))}, ${k.length?`${mins(k)} menit, RPE ${f1(dr[i])}`:'istirahat'}`})))}
  ${rtLb('Volume, menit',f0(tdy)+' mnt')}${rtBar(dm,Math.max(1,...dm)*1.24,i=>i===s.d,v=>v)}
  ${rtLb('Intensitas, RPE',dr[s.d]==null?'Istirahat':'RPE '+f1(dr[s.d]))}${rtStep(dr,0,11.5,v=>f1(v))}
  ${rtLb('Performa pagi hari',pf(hd))}${rtLine(dayR(w.d,7),lomba(w.d,7))}<div class="rtd">${ds.map((k,i)=>`<span class="${i===s.d?'on':''}">${HR[i].slice(0,3)}</span>`).join('')}</div></div>
  <p class="rti">Rencana ${rtJam(w.min)}, tersusun ${rtJam(tw)}. Beban minggu ini ${f0(sum(L))} AU${mo?`, monotoni ${mo.toLocaleString('id-ID',{maximumFractionDigits:2})}`:''}. Hari berat menurunkan performa esok paginya, dan hari ringan mengembalikannya.</p></section>${rtF(s.d/7*100,(s.d+1)/7*100)}`;

  /* 4. sesi */
  const nd=diff(hd,rc);
  if(!q)return o+`<section class="rts">${rtH('Sesi',`${HR[s.d]}, ${tgl(hd)}.`,'Hari pemulihan.')}<p class="rti">Tidak ada sesi. Proyeksi performa ${pf(hd)} pagi ini, ${ix(add(hd,1))==null?'':`${pf(add(hd,1))} esok pagi`}. Pilih hari lain untuk melihat sesi dan itemnya.</p></section>`;
  let c0=0;b.slice(0,s.j).forEach(k=>c0+=k.m);const AU=q.m*q.r,e1=rtEf(K,AU,1),eR=rtEf(K,AU,nd);
  const kur=()=>{const N=nd,v=[...Array(N)].map((_,i)=>rtEf(K,AU,i+1)),mx=Math.max(...v.map(Math.abs))*1.1,y=k=>50-k/mx*50,X=i=>N>1?i/(N-1)*100:100,bk=v.findIndex(k=>k>=0),dd=v.map((k,i)=>(i?'L':'M')+X(i).toFixed(2)+' '+y(k).toFixed(1)).join('');
    return`${rtLb('Pengaruh pada performa, poin',`${N} hari ke lomba`)}<div class="rte" role="img" aria-label="Pengaruh sesi: besok ${rtPt(e1)} poin, hari lomba ${rtPt(eR)} poin"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path class="nol" d="M0 50H100"/><path class="neg" d="M0 50L${dd.slice(1)}L100 50z" clip-path="inset(50% 0 0 0)"/><path class="gr" d="${dd}"/></svg>${bk>0&&N-bk>5?`<em class="bk" style="left:${X(bk)}%">impas hari ke-${bk+1}</em>`:''}</div><div class="rta"><span>Besok ${rtPt(e1)}</span><span>Hari lomba ${rtPt(eR)}</span></div>`};
  o+=`<section class="rts">${rtH('Sesi',`${HR[s.d]}, ${tgl(hd)}.`,`${b.length} sesi, ${tdy} menit, ${f0(load(b))} AU.`)}
  <p class="s m rtk">Lebar: menit. Tinggi: RPE. Luas kotak: beban sesi.</p>
  <div class="rtq" role="group">${b.map((k,j)=>`<button data-rt="j:${j}" aria-pressed="${j===s.j}" style="flex:${k.m} 1 0;--h:${k.r*10}%;--cc:${CC[k.k][0]};--cf:${CC[k.k][1]}" aria-label="${esc(k.n)}, ${k.m} menit, RPE ${f1(k.r)}, beban ${f0(k.m*k.r)}"><i><b>${f0(k.m*k.r)}</b></i></button>`).join('')}</div>
  <div class="rtn">${b.map((k,j)=>`<span class="${j===s.j?'on':''}" style="flex:${k.m} 1 0">${k.m} mnt<small>RPE ${f1(k.r)}</small></span>`).join('')}</div>
  <p class="rti"><b>${esc(q.n)}</b><br>${q.m} menit × RPE ${f1(q.r)} = ${f0(AU)} AU. ${esc(tujS(p,w,q))}</p>
  ${nd>0?kur()+`<p class="rti">${eR>0?`Kelelahannya habis lebih dulu daripada kebugarannya, jadi di hari lomba sesi ini menambah performa.`:`Lomba tinggal ${nd} hari, terlalu dekat untuk menambah kebugaran. Karena itu volumenya dipangkas dan sesi ini hanya menjaga ketajaman.`}</p>`:''}</section>${rtF(c0/tdy*100,(c0+q.m)/tdy*100)}`;

  /* 5. item */
  const mt=rtMnt(q),mi=Math.max(...mt.map(k=>k.mnt)),bl=k=>k.b==='a'?'Pemanasan':k.b==='p'?'Pendinginan':'';let lb=null;
  o+=`<section class="rts">${rtH('Item',`${q.it.length} item`,`mengisi ${q.m} menit. Ketuk satu item untuk melihat jalannya sepanjang makro.`)}
  <div class="rtw"><div class="rtwh"><span>Volume</span><span>Intensitas</span></div>${q.it.map((k,i)=>{const v=rtInt(k),t=bl(k),g=kg(p,k),h=t!==lb&&q.it.some(z=>z.b)?`<h4>${t||'Latihan inti'}</h4>`:'';lb=t;return h+`<button data-rt="i:${i}" aria-pressed="${i===s.i}"><b>${esc(k.n)}</b><span class="v"><i style="width:${Math.max(4,mt[i].mnt/mi*100)}%"></i><em>${esc(k.v)}, ±${Math.max(1,Math.round(mt[i].mnt))} mnt</em></span><span class="n"><i style="width:${v==null?0:v}%"></i><em>${esc(k.i||'Tanpa beban')}${g?` = ${f1(g)} kg`:''}</em></span></button>`}).join('')}</div>`;
  /* satu item sepanjang makro */
  const rp=mt[s.i].rep!=null&&/%/.test(x.i),J=ws.map(k=>{let v=0,t=null;days(p,k).flat().forEach(z=>{let mm;z.it.forEach((y,i)=>{if(y.n!==x.n||(y.b||'')!==(x.b||''))return;mm=mm||rtMnt(z);v+=rp?mm[i].rep||0:mm[i].mnt;const g=rtInt(y);if(g!=null)t=Math.max(t??0,g)})});return{v:Math.round(v),t}}),iw=ws.indexOf(w),mj=Math.max(1,...J.map(k=>k.v)),ada=J.filter(k=>k.v),tj=J.filter(k=>k.t!=null),lf=/% 1RM/.test(x.i)&&(p.lifts||[]).find(l=>l.kg>0&&l.n.toLowerCase()===x.n.toLowerCase());
  o+=`<div class="rtp rtj">${rtH(esc(x.n),`${ada.length} dari ${n} minggu`,'dalam makro ini.')}
  ${rtLb(rp?'Volume, repetisi per minggu':'Volume, menit per minggu',`Mg ${w.n}: ${J[iw].v}`)}${rtBar(J.map(k=>k.v),mj,i=>i===iw)}
  ${tj.length?rtLb(/% 1RM/.test(x.i)?'Intensitas, % 1RM':'Intensitas, %',J[iw].t==null?'–':f0(J[iw].t)+'%'+(lf?` = ${f1(Math.round(lf.kg*J[iw].t/250)*2.5)} kg`:''))+rtStep(J.map(k=>k.v?k.t:null),0,100):''}
  ${rtLb('Performa',pf(rc)+' di hari lomba')}${rtLine(dayR(ws[0].d,n*7),lomba(ws[0].d,n*7))}<div class="rta"><span>${tgl(ws[0].d)}</span><span>${tgl(add(ws[n-1].d,6))}</span></div></div>
  <ol class="rtr">${[[esc(x.n),mt[s.i].mnt,`±${Math.max(1,Math.round(mt[s.i].mnt))} menit`],['Sesi',q.m,q.m+' menit'],[HR[s.d],tdy,tdy+' menit'],['Minggu '+w.n,tw,rtJam(tw)],['Meso '+m.n,tm,f0(tm/60)+' jam'],['Makro',tM,f0(tM/60)+' jam']].map((k,i,a)=>`<li><span>${k[0]}</span><b>${k[2]}</b><small>${i?`${f1(a[i-1][1]/k[1]*100)}% diisi ${i===1?'item ini':a[i-1][0].replace(/^Sesi$/,'sesi ini')}`:''}</small></li>`).join('')}</ol>
  ${app?`<div class="row"><button class="pri" data-a="tx" data-v="hari:${hd}">Buka hari ini di program</button><button data-a="tx" data-v="mik:${w.d}">Buka minggu ${w.n}</button></div>`:''}</section>`;
  return o}
const rtCat='<p class="s m">Performa adalah proyeksi model kebugaran dikurangi kelelahan (Banister), bukan hasil tes. Tes berkala tetap diperlukan. Menit per item ditaksir dari set, repetisi, dan jeda, lalu disesuaikan dengan durasi sesi. Volume 100% berarti jam latihan penuh per minggu. Item tanpa angka ditaksir dari kata intensitasnya, misalnya “ringan”.</p>';
const rtBox=(p,W,K,s,app)=>`<div class="rnt dsb" data-k="${app?'app':'site'}">${rantai(p,W,K,s,app)}${rtCat}</div>`;
let RTQ=null;
/* halaman publik: program contoh yang sama dengan mode demo, cabang dan tingkat bisa diganti */
function rtSite(){const e=$('rts');if(!e)return;const f=(sp,lv)=>{const q=norm({...copy(sample()),sport:sp,level:lv,hours:LV[lv][1]});q.logs={};const w=build(q);RTQ={p:q,W:w,K:peak(q,w),s:{}};{const z=RTQ.s,D=rtSt(q,w,RTQ.K,z).ds,h=D.findIndex(b=>b.some(x=>x.k==='S'));if(h>=0){z.d=h;z.j=D[h].findIndex(x=>x.k==='S');z.i=null}}e.innerHTML=rtBox(q,w,RTQ.K,RTQ.s)},a=$('rtsp'),l=$('rtlv');
  a.innerHTML=Object.entries(SPORT).map(([k,v])=>`<option value="${k}" ${k==='bulutangkis'?'selected':''}>${v.n}</option>`).join('');l.innerHTML=Object.entries(LV).map(([k,v])=>`<option value="${k}" ${k==='elite'?'selected':''}>${v[0]}</option>`).join('');a.onchange=l.onchange=()=>f(a.value,l.value);f('bulutangkis','elite')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-rt]');if(!b)return;const r=b.closest('.rnt'),app=r.dataset.k==='app',s=app?V.rt:RTQ.s,[k,v]=[b.dataset.rt[0],b.dataset.rt.slice(2)],U='amwdji';
  U.slice(U.indexOf(k)+1).split('').forEach(z=>s[z]=null);s[k]=k==='w'?v:+v;
  const y=b.getBoundingClientRect().top;r.innerHTML=(app?rantai(P(),W,K,s,1):rantai(RTQ.p,RTQ.W,RTQ.K,s))+rtCat;
  const z=r.querySelector(`[data-rt="${b.dataset.rt}"]`);if(z){z.focus({preventScroll:true});scrollBy({top:z.getBoundingClientRect().top-y,behavior:'instant'})}
  if(!calm()){const i={a:0,m:1,w:2,d:3,j:4,i:4}[k];[...r.querySelectorAll('.rts')].slice(i).forEach((c,j)=>c.animate([{opacity:.25},{opacity:1}],{duration:320,delay:j*60,easing:'ease-out',fill:'backwards'}))}});
