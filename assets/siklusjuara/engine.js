/* Mesin periodisasi: tanggal, fase, meso, mikro, sesi, item, proyeksi puncak */
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),num=(v,d)=>{const n=parseFloat(String(v).replace(',','.'));return isFinite(n)?n:d},lerp=(a,b,x)=>a+(b-a)*x;
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const D=s=>{const a=String(s).split('-').map(Number);return new Date(a[0],a[1]-1,a[2])};
const add=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return iso(d)},diff=(a,b)=>Math.round((D(b)-D(a))/864e5);
const mon=s=>add(s,-((D(s).getDay()+6)%7)),today=()=>iso(new Date()),okDate=s=>/^\d{4}-\d\d-\d\d$/.test(s||'')&&!isNaN(D(s));
const copy=o=>JSON.parse(JSON.stringify(o)),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const PAT={2:'H..M...',3:'H.M.H..',4:'HM.HM..',5:'HML.HM.',6:'HMLHML.',7:'HMLHMLL'},WT={H:1.4,M:1,L:.55};
const sp=p=>SPORT[p.sport]||SPORT.tim;

function stage(p,w){
  const g=p.focus==='kuat'?p.goal:'',a=Math.max(1,Math.round(w.m*LV[p.level][4])),half=w.i<a+Math.ceil((w.m-a)/2);
  if(w.ph==='KOM')return'PL';if(w.ph==='TAP')return'PK';if(w.ph==='TRA')return'TR';
  if(w.ph==='GPP'){if(w.i<a)return'AA';if(g==='hip'||g==='max')return'HY';return p.hyp&&half?'HY':'MX'}
  if(g==='max')return w.ph==='SPP'?'MX':'MH';if(g==='hip')return w.ph==='SPP'?'HY':'MX';
  return w.ph==='SPP'?(w.i<w.m/2?'MX':'KV'):'KV'}

function build(p){
  const A=p.comps.filter(c=>c.pr==='A'&&okDate(c.d)&&c.d>=p.start).sort((a,b)=>a.d<b.d?-1:1),W=[];if(!A.length)return W;
  const lv=LV[p.level],r=p.ratio,m0=mon(p.start);let cur=m0;
  /* penyesuaian dari beban nyata: mulai di k, naik 10 poin per minggu sampai kembali ke rencana */
  const fac=d=>{const a=(p.adj||[]).filter(a=>a.from<=d).pop();return a?Math.min(1,a.k+.1*diff(a.from,d)/7):1};
  A.forEach((c,ai)=>{
    const n=diff(cur,mon(c.d))/7+1;if(n<1)return;
    const tr=ai&&n>=7?1:0,T=Math.min(p.taperW||(n>32?3:2),Math.max(1,Math.floor(n/4))),P=Math.max(0,n-T-tr),seg=[];
    let K=0;if(okDate(p.season))for(let i=0;i<P;i++)if(add(cur,(tr+i)*7)>=mon(p.season))K++;
    const Q=P-K,pre=Q>=4?Math.max(1,Math.round(Q*(1-lv[2]-lv[3]))):Q>=2?1:0,s=Q>=2?Math.round(Q*lv[3]):Q,g=Math.max(0,Q-pre-s);
    const push=(ph,m)=>{for(let i=0;i<m;i++)seg.push({ph,x:m>1?i/(m-1):.5,i,m})};
    push('TRA',tr);push('GPP',g);push('SPP',s);push('PRA',pre);push('KOM',K);
    const L=seg.length,ld=[];
    seg.forEach((w,i)=>{w.d=add(cur,i*7);const q=PH[w.ph];w.vol=lerp(q[2],q[3],w.x);w.int=lerp(q[4],q[5],w.x);if(w.ph==='TRA')return;
      const m=(L-1-i)%(r+1);if(m===r&&i>tr){w.de=1;w.vol*=.6;w.int-=5}else{const pos=r-1-Math.min(m,r-1);w.vol*=1+(pos-(r-1)/2)*.07;w.top=m===0}
      w.vol*=fac(w.d);if(!w.de)ld.push(w.vol)});
    const ref=ld.length?ld.slice(-r).reduce((a,b)=>a+b,0)/Math.min(r,ld.length):80;
    for(let i=0;i<T;i++){const cut=clamp(p.cut+(T>1?lerp(-10,10,i/(T-1)):0),10,80);seg.push({ph:'TAP',x:i,i,m:T,vol:ref*(1-cut/100),int:88})}
    seg.forEach(w=>{w.mac=ai;W.push(w)});cur=add(mon(c.d),7)});
  for(let i=0;i<p.transW;i++)W.push({ph:'TRA',x:.5,i,m:p.transW,vol:30,int:40,mac:A.length-1});
  let me=-1,no=0;
  W.forEach((w,i)=>{w.n=i+1;w.d=add(m0,i*7);w.c=p.comps.filter(c=>okDate(c.d)&&mon(c.d)===w.d).sort((a,b)=>a.pr<b.pr?-1:1);
    if(w.ph!=='TAP'&&!w.de&&w.c.some(c=>c.pr==='B'))w.vol*=.8;w.st=stage(p,w);
    const q=W[i-1];const sol=x=>'TAP TRA KOM'.includes(x)?x:'';if(!q||sol(q.ph)!==sol(w.ph)||q.mac!==w.mac||q.de){me++;no=0}w.me=me;w.mi=++no;
    const o=p.weeks[w.d]||{};if(o.vol!=null)w.vol=o.vol;if(o.int!=null)w.int=o.int;w.vol=clamp(Math.round(w.vol),5,130);w.int=clamp(Math.round(w.int),20,100);
    w.min=p.hours*60*w.vol/100;w.rpe=2+w.int/100*4.5;
    w.ty=w.c.some(c=>c.pr==='A')?'Lomba utama':w.ph==='TAP'?'Taper':w.ph==='TRA'?'Transisi':w.de?'Pemulihan':w.c.length?'Lomba':w.top?'Beban puncak':'Beban naik'});
  return W}

/* ---------- item ---------- */
const it=(n,v,i,j)=>({n,v,i:i||'',j:j||''});
const WARM=it('Pemanasan dinamis','10–15 mnt','RPE 2–3');
function strengthItems(p,w,role,k){
  const s=sp(p),l=s.l||LL[s.a];let [,set,rep,pc,j]=ST[w.st];
  if(p.model==='und'&&role!=='H'&&w.st!=='TR'){pc-=10;rep+=2}if(w.ph==='GPP'||w.ph==='SPP')pc+=Math.round((w.x-.5)*4);if(w.de){set=Math.max(2,set-1);pc-=5}
  const a=role==='H'?(k%2?[2,0]:[0,2]):[1,3],fast=w.st==='KV',o=[it(l[a[0]],`${set} × ${rep}`,`${pc}% 1RM${fast?', cepat':''}`,j)];
  if(fast)o.push(it(s.a==='raket'||s.a==='laga'?'Lempar bola medis rotasi':'Box jump','4 × 4','Maksimal','2–3 mnt'));
  o.push(it(l[a[1]],`${Math.max(2,set-1)} × ${rep}`,`${pc}% 1RM`,j));
  if(w.ph!=='TAP')o.push(it(l[role==='H'?4:5],'3 × 8–10','RPE 7','90 dtk'));
  o.push(it(s.inj,'2–3 × 6–8','Terkontrol','60 dtk'),it(k%2?'Pallof press':'Plank','3 × 30–45 dtk','','45 dtk'));return o}
function sess(p,w,role,k){
  const s=sp(p),g=w.ph,early=g==='GPP',m=s.m,S=(n,f)=>['S',n,f,strengthItems(p,w,role,k)],T=(n,f,o)=>['T',n+': '+s.t[k%3].toLowerCase(),f,o||[it(s.t[k%3],early?'4 × 6 mnt':'4–5 × 5 mnt',role==='L'?'Ringan, fokus kualitas':early?'Sedang':'Intensitas lomba','2 mnt'),it(s.t[(k+1)%3],'2–3 × 5 mnt',role==='L'?'Ringan':'Sedang','2 mnt')]];
  const mob=f=>['R','Mobilitas dan pemulihan',f,[it('Mobilitas panggul, punggung, bahu','8–10 mnt'),it('Latihan inti ringan','2 × 8'),it('Pernapasan','3–5 mnt')]];
  const easy=f=>['E',`${m} ringan`,f,[it(`${m} ringan`,'Terus-menerus','RPE 2–3, masih nyaman berbicara')]];
  const V=f=>early?['V','Akselerasi',f,[it('Akselerasi','6–8 × 10–20 m','90–95%','1–2 mnt'),it('Lompat dua kaki','3 × 5','Ringkas','90 dtk')]]:['V','Kecepatan maksimal',f,[it(s.a==='tahan'?`${m} cepat singkat`:'Sprint','4–6 × 20–30 m','Maksimal','2–3 mnt'),it(['raket','laga'].includes(s.a)?'Reaksi dan ubah arah':'Lompat satu kaki','4 × 4','Maksimal','2 mnt')]];
  const hard=f=>['E',early?'Tempo ambang':g==='SPP'?'Interval VO2max':'Interval kecepatan lomba',f,[early?it(`${m} tempo`,'2–3 × 10–15 mnt','RPE 6, sekitar ambang','3 mnt'):g==='SPP'?it(`${m} interval`,'4–6 × 3–4 mnt','RPE 8','2–3 mnt'):it(`${m} kecepatan lomba`,g==='TAP'?'4–5 × 1 mnt':'6–8 × 1–2 mnt','Kecepatan lomba','2–3 mnt')]];
  const inter=f=>['E','Conditioning spesifik',f,[early?it(`${m} interval`,'4 × 4 mnt','RPE 7','3 mnt'):it(s.a==='raket'?'Multishuttle / multibola':s.a==='laga'?'Ronde pad intensif':'Permainan kecil','6–8 × 45–60 dtk','RPE 8–9','60–90 dtk')]];
  if(g==='TRA')return p.focus==='kuat'||role==='M'?[S('Kekuatan ringan',.6),mob(.4)]:[['E','Olahraga lain yang disukai',.75,[it('Aktivitas lintas cabang','Terus-menerus','RPE 2–3')]],mob(.25)];
  if(p.focus==='kuat')return role==='H'?[S('Kekuatan utama',1)]:role==='M'?[S('Kekuatan pendamping',.85),mob(.15)]:[['S','Teknik angkat ringan',.6,[it((s.l||LL[s.a])[k%4],'4 × 3','60% 1RM, teknik bersih','2 mnt'),it(s.inj,'3 × 8','Terkontrol','60 dtk')]],mob(.4)];
  let o={
   tim:{H:early?[T('Permainan kecil',.45),inter(.3),S('Kekuatan utama',.25)]:[V(.2),T('Taktik intensitas lomba',.55),S('Kekuatan utama',.25)],M:[T('Teknik tim',.6),S('Kekuatan pendamping',.4)],L:[T('Teknik ringan',.55),easy(.25),mob(.2)]},
   raket:{H:early?[T('Drill teknik',.45),inter(.25),S('Kekuatan utama',.3)]:[V(.15),T('Pola permainan',.6),inter(.25)],M:[T('Teknik',.55),S('Kekuatan',.45)],L:[T('Teknik ringan',.6),easy(.2),mob(.2)]},
   laga:{H:early?[T('Drill berpasangan',.5),inter(.25),V(.25)]:[V(.15),T('Sparring terarah',.55),inter(.3)],M:[S('Kekuatan',.5),T('Teknik',.5)],L:[T('Teknik tanpa kontak keras',.5),easy(.3),mob(.2)]},
   tahan:{H:[hard(.8),V(.2)],M:[easy(.6),S('Kekuatan',.4)],L:[easy(.8),T('Drill teknik',.1),mob(.1)]},
   cepat:{H:[V(.45),T('Teknik nomor',.2),S('Kekuatan utama',.35)],M:[S('Kekuatan pendamping',.6),T('Teknik nomor',.4)],L:[['E','Tempo ringan',.45,[it('Lari tempo terputus','10 × 100 m','65–70%','60 dtk')]],T('Drill ringan',.25),mob(.3)]},
   kuat:{H:[S('Kekuatan utama',.7),T('Teknik',.3)],M:[S('Kekuatan pendamping',.7),['V','Pliometrik',.3,[it('Box jump','4 × 4','Maksimal','2 mnt'),it('Lempar bola medis','4 × 5','Maksimal','2 mnt')]]],L:[T('Teknik ringan',.55),easy(.2),mob(.25)]},
   presisi:{H:[T('Volume tembakan',.75),S('Kekuatan stabilisasi',.25)],M:[T('Teknik',.6),S('Kekuatan stabilisasi',.4)],L:[T('Rutinitas mental',.5),easy(.3),mob(.2)]},
   estetik:{H:[T('Teknik intensif',.6),S('Kekuatan utama',.4)],M:[T('Teknik',.5),S('Kekuatan pendamping',.35),V(.15)],L:[T('Teknik ringan',.55),easy(.2),mob(.25)]}}[s.a][role];
  if(p.focus==='fisik'){o=o.filter(q=>q[0]!=='T');if(role==='H'){if(!o.some(q=>q[0]==='V')&&s.d[2]>=3)o.unshift(V(.25));if(!o.some(q=>q[0]==='E')&&s.d[1]>=3)o.push(inter(.3));if(!o.some(q=>q[0]==='S'))o.push(S('Kekuatan utama',.35))}
    if(role==='M'&&s.d[1]>=4&&!o.some(q=>q[0]==='E'))o.push(hard(.4));const t=o.reduce((a,q)=>a+q[2],0);o=o.map(q=>[q[0],q[1],q[2]/t,q[3]])}
  return o}
const r5=x=>Math.max(5,Math.round(x/5)*5);
function autoDays(p,w){
  let pt=PAT[p.days].split('');if(w.ph==='TRA')pt=pt.map(c=>c==='H'?'L':c);
  w.c.forEach(c=>{const k=diff(w.d,c.d);if(c.pr==='A')for(let i=0;i<7;i++){if(i>k||i===k-2)pt[i]='.';else if(i===k-1)pt[i]='L';else if(i===k-3)pt[i]='H';else if(pt[i]==='H')pt[i]='M'}
    else if(c.pr==='B'){if(k>0&&pt[k-1]!=='.')pt[k-1]='L';if(k<6)pt[k+1]='.'}});
  w.c.forEach(c=>pt[diff(w.d,c.d)]='X');
  const sum=a=>a.reduce((x,c)=>x+(WT[c]||0),0),tot=sum(pt)||1,div=w.c.some(c=>c.pr==='A')?Math.max(tot,sum(PAT[p.days].split(''))):tot,cnt={};
  return pt.map((c,i)=>{if(c==='.')return[];if(c==='X'){const e=w.c.find(e=>diff(w.d,e.d)===i);return[{k:'T',n:'Lomba: '+(e.n||'prioritas '+e.pr),m:60,r:9,w:'',it:[{...copy(WARM),b:'a'},it('Lomba','Sesuai jadwal','Maksimal'),{...it('Pendinginan','10 mnt','RPE 2'),b:'p'}]}]}
    const m=w.min*WT[c]/div,r=clamp(Math.round((w.rpe+({H:1.2,M:0,L:-2})[c])*2)/2,2,9),k=cnt[c]=(cnt[c]??-1)+1;
    return sess(p,w,c,k+w.n%3).map((q,j,a)=>{const dbl=p.dbl&&c!=='L',main=q[0]==='S'?q[3].find(x=>/% 1RM/.test(x.i)):null;return{k:q[0],n:q[1],m:r5(m*q[2]),r:q[0]==='R'?2:r,w:p.dbl&&c!=='L'?(j?'Sore':'Pagi'):'',it:[...(j===0||(dbl&&j===1)?awal(p,q[0],main):q[0]==='S'&&main?awal(p,'S',main).slice(-1):[]),...copy(q[3]),...(j===a.length-1||(dbl&&j===0)?penutup(q[0]):[])]}})})}
const days=(p,w)=>(p.weeks[w.d]||{}).days||autoDays(p,w);
const load=b=>b.reduce((a,q)=>a+q.m*q.r,0),mins=b=>b.reduce((a,q)=>a+q.m,0);
function mono(a){const m=a.reduce((x,y)=>x+y,0)/a.length,s=Math.sqrt(a.reduce((x,y)=>x+(y-m)**2,0)/(a.length-1));return s?m/s:null}
const kg=(p,x)=>{const m=/(\d+(?:[.,]\d+)?)\s*% 1RM/.exec(x.i),l=m&&(p.lifts||[]).find(l=>l.kg>0&&l.n.toLowerCase()===x.n.toLowerCase());return l?Math.round(l.kg*num(m[1])/250)*2.5:null};

/* ---------- proyeksi puncak (Banister sederhana) ---------- */
function curve(p,W,real){
  const t=today(),x=[];W.forEach(w=>days(p,w).forEach((b,i)=>{const d=add(w.d,i),l=real&&d<=t&&p.logs[d];x.push(l?l.dur*l.rpe:load(b))}));
  const a=Math.exp(-1/45),b=Math.exp(-1/15),n=Math.min(14,x.length),w0=x.slice(0,n).reduce((s,v)=>s+v,0)/n;let g=w0*a/(1-a),h=w0*b/(1-b);
  /* nilai pagi hari: sebelum beban hari itu masuk */
  return x.map(v=>{const y=g-2*h;g=(g+v)*a;h=(h+v)*b;return y})}
function peak(p,W){
  if(!W.length)return null;const base=copy(p);base.weeks={};base.adj=[];base.logs={};
  const y=curve(p,W,true),B=build(base),z=curve(base,B,false),R=W.flatMap(w=>w.c.filter(c=>c.pr==='A')).map(c=>({c,i:diff(W[0].d,c.d)})),last=R[R.length-1].i;
  const lo=Math.min(...z.slice(0,last+1)),hi=Math.max(...R.map(r=>z[r.i])),ix=v=>clamp((v-lo)/((hi-lo)||1)*100,0,115);
  const races=R.map((r,k)=>{const from=Math.max(k?R[k-1].i+1:0,r.i-56);let j=from;for(let i=from;i<=r.i;i++)if(y[i]>y[j])j=i;return{c:r.c,ix:Math.round(ix(y[r.i])),best:add(W[0].d,j),lag:r.i-j,over:Math.round(ix(y[j])-ix(y[r.i]))}});
  return{week:W.map((w,i)=>{const c=w.c.find(c=>c.pr==='A');return ix(y[c?diff(W[0].d,c.d):Math.min(y.length-1,i*7+6)])}),races,day:y.map(ix),sk:(hi-lo)||1}}
const mesos=W=>{const o=[];W.forEach(w=>{(o[w.me]=o[w.me]||{ph:w.ph,mac:w.mac,w:[]}).w.push(w)});return o.map((m,i)=>{const st=[...new Set(m.w.map(w=>w.st))];return Object.assign(m,{n:i+1,st,name:m.ph==='TAP'?'Taper dan puncak':m.ph==='TRA'?'Transisi':st.map(s=>ST[s][0]).join(' ke ').replace(/ ke K/,' ke k')})})};
