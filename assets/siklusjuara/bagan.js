/* Bagan periodisasi lengkap di grafik utama, khusus program berlevel Pro */
const bgPro=p=>!!p&&p.level==='elite',skI=v=>clamp(Math.round((v-20)/10)+1,1,9),skV=v=>clamp(Math.round(v/14),1,9);
const BGI=['#4a3a44','#6b4238','#8c4a34','#ab5030','#cb552c','#ea5a2a','#f57a4c','#fb9f7b','#fdc7b0'],BGV=['#17456b','#1d5786','#2369a1','#2e7dba','#4191cf','#5cb0e2','#7fc3ea','#a5d6f2','#cbe8f9'],bgT=(v,c)=>v>(c===BGI?5:4)?'#0b1e33':'#fff';
const BGF={AA:'Adaptasi anatomi',HY:'Hipertrofi',MX:'Kekuatan maksimal',MH:'Maksimal berat',KV:'Daya ledak',PL:'Pemeliharaan',PK:'Puncak',TR:'Pemulihan aktif'};
const BGK={AA:'Adaptasi',HY:'Hipertrofi',MX:'Maksimal',MH:'Maksimal',KV:'Daya ledak',PL:'Pelihara',PK:'Puncak',TR:'Pulih'};
/* gabungkan minggu berurutan yang nilainya sama */
const bgSeg=f=>{const o=[];W.forEach((w,i)=>{const k=f(w,i),l=o[o.length-1];if(l&&l.k===k)l.n++;else o.push({k,i,n:1,w})});return o};
function vBagan(){const p=P(),n=W.length,ms=mesos(W),c=curW(),sel=selW(),td=today(),end=add(W[n-1].d,6),ts=p.tests.items.length?sched(p):[],jt=kejadian(W[0].d,end,atlJ()||undefined).filter(x=>x.j==='tes'),D7=W.map(w=>days(p,w)),wi=d=>{const i=Math.floor(diff(W[0].d,d)/7);return i>=0&&i<n?i:-1};let r=0,h='';const rows=[];
  const cell=(i,s,x,st,cl,ti,tx)=>`<span ${tx?`data-tx="${tx}"`:''} class="${cl||''}" style="grid-row:${r};grid-column:${i+2}/span ${s};${st||''}"${ti?` title="${esc(ti)}"`:''}>${s>2&&x?`<q>${x}</q>`:x}</span>`;
  const row=(lb,ht,cells,cl)=>{r++;rows.push(ht);h+=`<b class="bgl ${cl||''}" style="grid-row:${r}">${lb}</b>`+cells()};
  const head=t=>{r++;rows.push(26);h+=`<b class="bgl bgh" style="grid-row:${r}">${t}</b><i class="bgh" style="grid-row:${r};grid-column:2/-1"></i>`};
  row('Bulan',24,()=>bgSeg(w=>w.d.slice(0,7)).map(s=>cell(s.i,s.n,s.n>1?BLN[D(s.w.d).getMonth()]:'','','bgm')).join(''));
  row('Minggu mulai',24,()=>W.map((w,i)=>cell(i,1,D(w.d).getDate(),'',w===c?'bgn':'bgd','Rincian minggu '+w.n,'mik:'+w.d)).join(''));
  const lom=(t,f,bg,fg)=>{if(W.some(w=>w.c.some(f)))row(t,26,()=>W.map((w,i)=>{const e=w.c.filter(f);return e.length?cell(i,1,e.map(q=>D(q.d).getDate()).join(','),`background:${bg};color:${fg}`,'bgc',e.map(q=>`${q.n||'Lomba'}, ${tgl(q.d,1)}`).join('. ')):cell(i,1,'','','bgo')}).join(''))};
  lom('Lomba utama',q=>q.pr==='A','#f05828','#2b0d00');lom('Lomba lain',q=>q.pr!=='A','#fbc3a6','#3b1204');
  head('Fase latihan');
  row('Makro',34,()=>bgSeg(w=>w.mac+w.ph).map(s=>cell(s.i,s.n,s.n>2?PH[s.w.ph][0]:s.n>1?SH[s.w.ph]:'',`background:${RC[s.w.ph]};color:${s.w.ph==='GPP'?'#fff':'#0b1e33'}`,'bgc',`${PH[s.w.ph][0]}, ${s.n} minggu`,'mac:'+s.w.mac)).join(''));
  row('Fokus fisik',66,()=>bgSeg(w=>w.me+w.st+(w.de?'r':'')).map(s=>s.w.de&&s.n<2?cell(s.i,s.n,'<em>Ringan</em>','','bgf bgr','Minggu pemulihan','mes:'+s.w.me):cell(s.i,s.n,s.n<2?`<em>${BGK[s.w.st]}</em>`:BGF[s.w.st],'',s.n<2?'bgf bgv':'bgf',ST[s.w.st][5],'mes:'+s.w.me)).join(''));
  row('Meso',26,()=>ms.map(m=>cell(W.indexOf(m.w[0]),m.w.length,m.n,'','bgf bgk','Rincian meso '+m.n,'mes:'+(m.n-1))).join(''));
  head('Beban');
  const heat=(t,f,C,g)=>row(t,28,()=>W.map((w,i)=>{const v=f(w);return cell(i,1,v,`background:${C[v-1]};color:${bgT(v,C)}`,'bgc',g(w))}).join(''));
  heat('Intensitas 1–9',w=>skI(w.int),BGI,w=>'Intensitas '+w.int);
  row('Grafik beban',150,()=>{const y=v=>(144-v/118*138).toFixed(1),l=f=>W.map((w,i)=>(i?'L':'M')+(i*10+5)+' '+y(f(w,i))).join(''),ln=(d,s,q,x)=>`<path d="${d}" fill="none" stroke="${s}" stroke-width="${q}" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round" ${x||''}/>`;
    return`<svg class="bgg" style="grid-row:${r}" viewBox="0 0 ${n*10} 150" preserveAspectRatio="none" aria-hidden="true">${[0,50,100].map(v=>ln(`M0 ${y(v)}H${n*10}`,'#ffffff2e',1)).join('')}${ln(l(w=>w.vol),'#5cb0e2',3.5)}${ln(l(w=>w.int),'#f05828',3.5)}${ln(l((w,i)=>K.week[i]),'#fff',3,'stroke-dasharray="2 6"')}</svg>`});
  heat('Volume 1–9',w=>skV(w.vol),BGV,w=>'Volume '+w.vol);
  row('Jam latihan',26,()=>D7.map((b,i)=>cell(i,1,f1(mins(b.flat())/60),'','bgd')).join(''));
  head('Isi latihan');
  const ku=D7.map(b=>{for(const q of b.flat())if(q.k==='S')for(const x of q.it){if(x.b==='a')continue;const m=/(\d+(?:[.,]\d+)?)\s*% 1RM/.exec(x.i);if(m)return{v:x.v.replace(/\s/g,''),p:m[1],n:x.n}}return null});
  row('Kekuatan utama<small>set × rep, % 1RM</small>',46,()=>ku.map((q,i)=>cell(i,1,q?`${esc(q.v)}<br><b>${q.p}%</b>`:'–','','bgd bgs',q?q.n:'')).join(''));
  [['T','Teknik'],['S','Kekuatan'],['V','Kecepatan'],['E','Daya tahan'],['R','Pemulihan']].forEach(([k,t])=>{const a=D7.map(b=>sum(b.flat().filter(q=>q.k===k).map(q=>q.m)));if(sum(a))row(t+'<small>menit</small>',32,()=>a.map((v,i)=>cell(i,1,v||'–','',v?'bgd':'bgd bgz')).join(''))});
  head('Pantau');
  row('Menuju puncak',28,()=>W.map((w,i)=>{const a=w.ph==='TAP'||w.c.some(q=>q.pr==='A');return cell(i,1,a?Math.round(K.week[i]):'',a?'background:#fff;color:#0b1e33;font-weight:700':'',a?'bgc':'bgo','Proyeksi puncak '+Math.round(K.week[i]))}).join(''));
  row('Tes fisik',28,()=>{const t={};ts.forEach(x=>{const i=wi(x.r?x.r.d:x.d);if(i>=0)(t[i]=t[i]||[]).push([x.n+' '+tgl(x.r?x.r.d:x.d),!!x.r])});jt.forEach(x=>{const i=wi(x.k);if(i>=0)(t[i]=t[i]||[]).push([x.n+' '+tgl(x.k),false])});return W.map((w,i)=>t[i]?cell(i,1,t[i].some(q=>q[1])?'✓':'T','background:#f2b23a;color:#2b1a00','bgc',t[i].map(q=>q[0]).join('. ')):cell(i,1,'','','bgo')).join('')});
  row('Evaluasi',28,()=>{const ev=Object.keys(p.evals).filter(k=>p.evals[k].r||p.evals[k].ok||p.evals[k].fix||p.evals[k].at);return W.map((w,i)=>{const m=ms[w.me],l=m.w[m.w.length-1]===w,ok=ev.some(k=>k==='w:'+w.d)||l&&ev.includes('m:'+m.w[0].d);return l||ok?cell(i,1,ok?'✓':'E','background:#8fd3b0;color:#07301d','bgc',ok?'Sudah dievaluasi':'Evaluasi akhir meso '+m.n):cell(i,1,'','','bgo')}).join('')});
  if(W[0].d<=td)row('Terlaksana<small>% beban</small>',32,()=>W.map((w,i)=>{if(w.d>td)return cell(i,1,'','','bgo');const g=agg(p,W,w.d,add(w.d,6)),v=g.pl?Math.round(g.al/g.pl*100):null;return cell(i,1,v==null?'–':v,'','bgd'+(v!=null&&(v<80||v>120)?' bgw':''),`${g.ds} dari ${g.ps} sesi`)}).join(''));
  row('Tujuan',62,()=>bgSeg(w=>w.mac+w.ph).map(s=>cell(s.i,s.n,s.n>1?PH[s.w.ph][1]:'','','bgf',PH[s.w.ph][1])).join(''));
  return`<div class="bagan" id="bagan" tabindex="0" role="group" aria-label="Bagan periodisasi ${n} minggu. Geser ke samping, atau pakai panah kiri dan kanan untuk memilih minggu. Rincian minggu terpilih ada di bawah bagan."><div class="bgx" style="--n:${n};grid-template-rows:${rows.map(x=>x+'px').join(' ')}">${h}<u id="bgp" style="grid-column:${W.indexOf(sel)+2}"></u></div></div>
  <p class="bgk1">Angka 1–9: makin besar, makin tinggi. T: jadwal tes. E: jadwal evaluasi. ✓: sudah diisi. Ketuk tanggal minggu, fase makro, fokus, atau nomor meso untuk membuka rinciannya. Ketuk kolom lain untuk memilih minggu.</p>`}
/* grafik utama: bagan lengkap untuk Pro, grafik ringkas untuk level lain */
const vGrafik=()=>bgPro(P())?`<section class="stage bgst"><h2>${peakTxt()}</h2><div class="lg"><span><i style="background:#5cb0e2"></i>Volume</span><span><i style="background:#f05828"></i>Intensitas</span><span><i style="background:repeating-linear-gradient(90deg,#fff 0 4px,transparent 4px 8px)"></i>Proyeksi puncak</span></div>${vBagan()}<div class="pick" id="pick">${pick()}</div></section>`
  :`<section class="stage"><h2>${peakTxt()}</h2><div class="lg"><span><i style="background:#5cb0e2;height:14px;width:10px"></i>Volume</span><span><i style="background:#f05828"></i>Intensitas</span><span><i style="background:#fff"></i>Proyeksi puncak</span></div><svg id="ch" tabindex="0" role="img" aria-label="Grafik volume, intensitas, dan proyeksi puncak per minggu. Panah kiri dan kanan memilih minggu."></svg><div class="pick" id="pick">${pick()}</div></section>`;
const bgLb=()=>document.querySelector('#bagan .bgl').offsetWidth,bgTampak=()=>{const b=$('bagan'),u=$('bgp'),l=bgLb(),x=u.offsetLeft;if(x<b.scrollLeft+l||x+u.offsetWidth>b.scrollLeft+b.clientWidth)b.scrollLeft=x-l-(b.clientWidth-l)/3};
function bgSiap(){const b=$('bagan');if(!b)return;const k=P().id+V.view;if(V.bgx&&V.bgx.k===k)b.scrollLeft=V.bgx.x;else bgTampak();b.onscroll=()=>{V.bgx={k,x:b.scrollLeft}}}
function bgPilih(g){const u=$('bgp');if(!u)return;u.style.gridColumn=W.indexOf(selW())+2;if(g)bgTampak()}
document.addEventListener('click',e=>{const b=e.target.closest?.('#bagan');if(!b||e.target.closest('.bgl'))return;const tx=e.target.closest('[data-tx]');if(tx)return ACT.tx(tx.dataset.tx);const u=$('bgp'),x=e.clientX-b.getBoundingClientRect().left+b.scrollLeft-bgLb(),i=Math.floor(x/u.getBoundingClientRect().width);if(i>=0&&i<W.length)choose(W[i])});
document.addEventListener('keydown',e=>{if(e.target.id==='bagan'&&/^Arrow(Left|Right)$/.test(e.key)){e.preventDefault();choose(W[W.indexOf(selW())+(e.key==='ArrowRight'?1:-1)]);bgPilih(1)}});
