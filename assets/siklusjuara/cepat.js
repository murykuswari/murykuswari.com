/* Program cepat: satu halaman untuk atlet, satu kali isi untuk banyak atlet bagi pelatih. Catat dua ketukan. Porsi menurut usia. */

/* ---------- usia ----------
   Batas jam mengikuti anjuran bahwa jam latihan per minggu tidak melebihi usia, dan paling banyak lima hari per minggu.
   hr = hari awal, mn = menit awal, jm = batas jam per minggu */
const UK={anak:['Di bawah 13 tahun',3,60,6],remaja:['13–17 tahun',4,60,12],dewasa:['18 tahun ke atas',4,90,40]};
const LVS={pemula:['Baru mulai','Latihan belum rutin'],menengah:['Sudah rutin','Rutin lebih dari setahun'],elite:['Atlet prestasi','Terbiasa latihan berat']};
const usiaKu=()=>G==='masuk'&&prof?.role==='atlet'?umur(pv0().lahir):null,ukDari=n=>n==null?'':n<13?'anak':n<18?'remaja':'dewasa';
const jmMaks=(u,n)=>u==='dewasa'||!UK[u]?40:Math.min(UK[u][3],n||99);

/* anak: beban tubuh dan permainan, tanpa persen 1RM */
const AK={S:()=>['S','Kekuatan beban tubuh',[it('Jongkok lalu berdiri','2 × 10','Gerakan rapi','60 dtk'),it('Push-up, boleh bertumpu lutut','2 × 8','Gerakan rapi','60 dtk'),it('Glute bridge','2 × 10','Terkontrol','60 dtk'),it('Plank','3 × 15–20 dtk','','45 dtk')]],E:()=>['E','Permainan aktif',[it('Kejar-kejaran atau estafet','6 × 2 mnt','Seru, napas cepat lalu istirahat','2 mnt')]]};
const beratA=x=>/1RM|RPE [6-9]|RPE 10|Maksimal|9\d%/.test(x.i);
const anakkan=(k,n,items)=>k==='S'?AK.S():k==='E'&&items.some(beratA)?AK.E():[k,n,items.map(x=>beratA(x)||/Intensitas lomba/.test(x.i)?{...x,i:'Cepat dan tetap terkontrol'}:x)];
{const s0=sess;sess=(p,w,role,k)=>{const o=s0(p,w,role,k);return p.u!=='anak'?o:o.map(q=>{const [a,b,c]=anakkan(q[0],q[1],q[3]);return[a,b,q[2],c]})};
 const o0=opsi;opsi=(p,w,q)=>{const o=o0(p,w,q);if(p.u!=='anak')return o;const v=new Set();return o.map(x=>{const [,n,i]=anakkan(q.k,x.n,x.it),z=q.k==='S'||n!==x.n;return{...x,n,why:z?'Sesuai untuk anak: gerakan sederhana dan tanpa beban luar.':x.why,g:z?'Bangun kebiasaan gerak yang benar.':x.g,r:Math.min(x.r,5),it:i}}).filter(x=>!v.has(x.n)&&v.add(x.n))}}
const tesU=(s,u)=>u==='anak'?['s20','bj','plank','flex'].map(k=>({id:k,n:TS[k][0],u:TS[k][1],hi:TS[k][2],t:null})):battery(s);

/* ---------- isian ---------- */
const co7=()=>G==='masuk'&&isEd&&prof.role!=='pengurus';
function cq(){if(V.cq&&V.cq.own===S.own)return V.cq;const p=dr(),n=usiaKu(),u=co7()?UK[p.u]?p.u:'':ukDari(n)||'dewasa',at=S.own!==me?[S.own]:co7()?myAth().filter(a=>!R.d[a.id]||R.d[a.id].no).map(a=>a.id):[];
  const q=V.cq={own:S.own,at,s:p.sport,u,n,lv:u==='anak'||u==='remaja'?'pemula':p.level,d:okDate(p.comps[0].d)?p.comps[0].d:'',nm:p.comps[0].n||'',st:today(),hr:0,mn:0};porsi(q);return q}
function porsi(q){const k=UK[q.u]||UK.dewasa,y=q.u==='anak'||q.u==='remaja';q.hr=y?k[1]:{pemula:3,menengah:4,elite:6}[q.lv];q.mn=y?k[2]:{pemula:60,menengah:90,elite:120}[q.lv];jepit(q)}
const jepit=q=>{const m=jmMaks(q.u,q.n);if(q.u!=='dewasa'&&q.u)q.hr=Math.min(q.hr,5);while(q.hr*q.mn/60>m&&q.mn>45)q.mn={120:90,90:60,60:45}[q.mn]||45;while(q.hr*q.mn/60>m&&q.hr>2)q.hr--};
const cAkhir=q=>q.d||add(q.st,12*7-1),cMg=q=>q.d?Math.round(diff(q.st,q.d)/7):0;
function cPlan(q,a){const p=blank(),own_=a||(S.own===me?null:S.own),x=own_&&people.find(y=>y.id===own_),b=fresh();
  Object.assign(p,{name:x?x.name:prof?.role==='atlet'?b.name:q.nama||'Program '+SPORT[q.s].n.toLowerCase(),sport:x?.sport&&!q.sx?x.sport:q.s,club:x?x.club||'':b.club,coach:x?people.find(y=>y.id===x.coach)?.name||'':b.coach,level:q.lv,u:q.u,start:q.st,days:q.hr,hours:Math.max(1,Math.round(q.hr*q.mn/30)/2),comps:[{d:cAkhir(q),n:q.nm||(q.d?'':'Evaluasi 12 minggu'),pr:'A'}]});p.tests.items=tesU(p.sport,p.u);return p}
const cb=(f,v,on,t,s)=>`<button class="t" data-a="cqs" data-f="${f}" data-v="${v}" aria-pressed="${!!on}">${t}${s?`<small>${s}</small>`:''}</button>`;
function vCepat(kepala=1){const q=cq(),co=co7(),at=co&&S.own===me?myAth():[],pakai=at.filter(a=>!(R.d[a.id]&&!R.d[a.id].no)),y=q.u==='anak'||q.u==='remaja',m=jmMaks(q.u,q.n),mg=cMg(q),n=q.at.length;let no=0;const H=t=>`<h3><i>${++no}</i>${t}</h3>`;
  return`${kepala?`<h1>${co&&at.length?'Buat program untuk atlet':'Buat program latihan'}</h1><p class="m">Jawab pertanyaan di bawah. Semua sesi latihan disusunkan otomatis dan bisa diubah nanti.</p>`:''}<section class="card cq">
  ${co&&S.own===me&&at.length?`<div>${H('Untuk siapa?')}${pakai.length?`<div class="chips">${pakai.map(a=>`<button class="t" data-a="cqa" data-v="${esc(a.id)}" aria-pressed="${q.at.includes(a.id)}">${esc(a.name)}</button>`).join('')}<button class="t" data-a="cqa" data-v="" aria-pressed="${!n}">Atlet tanpa akun</button></div>`:'<p class="s m">Semua atlet Anda sudah punya program. Yang ini untuk atlet tanpa akun.</p>'}${n>1?'<p class="s m">Usia dan porsi latihan di bawah berlaku untuk semua yang dipilih. Kalau berbeda, buat bergantian.</p>':''}</div>`:''}
  ${n&&S.own===me?'':`<div>${H('Cabang olahraga')}<select id="cqsp" data-c="cqsp" aria-label="Cabang olahraga">${sportOpt(q.s)}</select></div>`}
  ${co?`<div>${H('Berapa usianya?')}<div class="chips">${Object.entries(UK).map(([k,v])=>cb('u',k,q.u===k,v[0])).join('')}</div></div>`:''}
  ${y?'':`<div>${H(co?'Seberapa rutin latihannya?':'Seberapa rutin Anda latihan?')}<div class="role x3">${Object.entries(LVS).map(([k,v])=>cb('lv',k,q.lv===k,v[0],v[1])).join('')}</div></div>`}
  <div>${H('Kapan lombanya?')}<div class="chips">${cb('mg',0,!q.d,'Belum ada')}${[[4,'1 bulan lagi'],[8,'2 bulan'],[13,'3 bulan'],[26,'6 bulan']].map(k=>cb('mg',k[0],q.d&&!q.dt&&mg===k[0],k[1])).join('')}</div><label>Atau pilih tanggalnya<input id="cqd" type="date" data-c="cqd" min="${add(today(),7)}" max="${add(today(),420)}" value="${q.d}"></label></div>
  <div>${H('Berapa hari latihan seminggu?')}<div class="dys">${[2,3,4,5,6,7].filter(k=>!y||k<6).map(k=>cb('hr',k,q.hr===k,k)).join('')}</div><p style="margin:18px 0 0"><b>Lama latihan, rata-rata</b></p><div class="chips">${[45,60,90,120].filter(k=>!y||k<120).map(k=>cb('mn',k,q.mn===k,k+' menit')).join('')}</div>${y?`<p class="s m">Untuk usia ini, latihan dibatasi ${f1(m)} jam dan 5 hari per minggu. ${q.u==='anak'?'Latihan kekuatan memakai beban tubuh sendiri.':'Latihan beban perlu didampingi pelatih.'}</p>`:''}</div>
  <div class="cqr"><p><b>${q.d?mg+' minggu':'12 minggu'}, ${q.hr} hari per minggu</b><br>Sekitar ${f1(q.hr*q.mn/60)} jam pada minggu terberat. Mulai hari ini.</p><p class="err" id="cqe" role="status"></p><button class="pri big" data-a="cqgo">${n>1?`Buat program untuk ${n} atlet`:'Buat program'}</button></div></section>
  <p class="s m">Ingin mengisi target, hasil tes, atau fokus latihan? <button class="tx_" data-a="cqlk">Buka pengaturan lengkap</button></p>`}

/* ---------- beranda ---------- */
const minta7=()=>{const c=G==='masuk'&&S.own===me&&prof.coach&&people.find(x=>x.id===prof.coach);return c?`<div class="tip"><b>${esc(c.name)} juga bisa menyusunkan program Anda.</b><p class="s" style="margin:6px 0 10px">Ingatkan lewat WhatsApp, atau isi sendiri di bawah.</p><button data-a="cqwa">Ingatkan pelatih</button></div>`:''};
const siap7=p=>{if(V.siap!==p.id)return'';let d=today(),i=0;while(i<14&&!dayOf(p,W,d).length){d=add(d,1);i++}const b=dayOf(p,W,d);return`<section class="card sp7"><span class="vst v-sah">✓ Program siap</span><h2>${d===today()?'Latihan pertama hari ini':`Latihan pertama ${HR[diff(mon(d),d)]}, ${tgl(d)}`}</h2><p>${esc(b.map(q=>q.n).join(', '))}${b.length?`, ${mins(b)} menit`:''}. Setelah latihan, buka halaman ini dan ketuk seberapa berat rasanya.</p><div class="row"><button class="pri" data-a="tx" data-v="hari:${d}">Lihat isi latihan</button><button data-a="cqtutup">Tutup</button></div></section>`};
/* program lama yang porsinya tidak wajar */
function berat7(p){if(ro_()||G!=='masuk')return'';const h=p.hours/p.days,n=S.own===me?usiaKu():null,k=ukDari(n);
  if(n!=null&&n<18&&(!p.u||p.u==='dewasa'))return`<section class="card sp7"><h2>Sesuaikan program dengan usia ${n} tahun</h2><p>Program ini memakai porsi orang dewasa: ${p.days} hari dan ${f1(p.hours)} jam per minggu. Yang disarankan ${UK[k][1]} hari, ${UK[k][2]} menit setiap latihan.</p><button class="pri" data-a="cqusia">Sesuaikan sekarang</button></section>`;
  return h>3?`<section class="card sp7"><h2>Latihannya terlalu panjang?</h2><p>Program ini berisi sekitar ${f1(h)} jam setiap hari latihan pada minggu terberat. Umumnya 1 sampai 2 jam sudah cukup.</p><div class="row"><button class="pri" data-a="cqringan">Jadikan 90 menit</button><button data-a="nav" data-v="program">Atur sendiri</button></div></section>`:''}
/* langkah awal pelatih: selalu satu tindakan berikutnya */
function mulai7(at,nop,ok){if(G!=='masuk'||pantau()||prof.role==='pengurus')return'';const s=[[at.length>0,'Undang atlet'],[at.length>0&&!nop.length&&ok.length>0,'Buat program'],[ok.some(x=>Object.keys(x.r.q.logs).length),'Atlet mencatat latihan']],k=s.findIndex(x=>!x[0]);if(k<0)return'';
  return`<section class="card ml7"><h2>${['Mulai dengan mengundang atlet',`${nop.length} atlet belum punya program`,'Tinggal menunggu catatan atlet'][k]}</h2><ol>${s.map((x,i)=>`<li class="${x[0]?'y':i===k?'k':''}"><i>${x[0]?'✓':i+1}</i>${x[1]}</li>`).join('')}</ol>${k===0?`<p>Kirim tautannya ke grup WhatsApp tim. Atlet yang mendaftar langsung masuk ke tim Anda.</p><div class="row"><button class="pri" data-a="undwa" data-v="atlet">Undang lewat WhatsApp</button><button data-a="new">Buat program dulu</button></div>`:k===1?`<p>Isi satu kali, langsung berlaku untuk ${nop.length>1?'semua atlet yang Anda pilih':esc(nop[0]?.a.name||'atlet ini')}.</p><button class="pri" data-a="new">Buatkan program</button>`:`<p>Atlet cukup mengetuk dua kali setelah latihan.</p><button class="pri" data-a="ps7">Ingatkan atlet</button>`}</section>`}

/* ---------- aksi ---------- */
const kond7=()=>{const l=P().logs[today()];return l&&l.dur&&!rdy(l)&&!ro_()?`<div class="lq v kd7"><b>Bagaimana kondisi tubuh? <span class="m">boleh dilewati</span></b><div class="fcs">${[1,2,3,4,5].map(n=>`<button class="t" data-a="kd7" data-v="${n}" aria-label="${FL[n-1]}">${face(n)}<small>${FL[n-1]}</small></button>`).join('')}</div></div>`:''};
const ubah7=(p,f)=>{f(p);for(const d in p.weeks)if(d>=mon(today()))delete p.weeks[d];p.updated=Date.now();save(p);render();top0()};
const ACT7={
 new(){V.cq=null;V.wt=null;V.lk=0;V.ws=0;V.draft=fresh();V.view='program';render();top0()},
 cqs(v,b){const q=cq(),f=b.dataset.f;if(f==='mg'){q.dt=0;q.d=+v?add(today(),+v*7):''}else if(f==='u'){q.u=v;q.lv=v==='dewasa'?q.lv:'pemula';porsi(q)}else if(f==='lv'){q.lv=v;porsi(q)}else{q[f]=+v;const a=q.hr+'_'+q.mn;jepit(q);if(a!==q.hr+'_'+q.mn)note(`Disesuaikan agar tidak lebih dari ${f1(jmMaks(q.u,q.n))} jam per minggu.`)}render()},
 cqa(v){const q=cq();if(!v)q.at=[];else q.at=q.at.includes(v)?q.at.filter(x=>x!==v):[...q.at,v];render()},
 cqlk(){const q=cq();V.draft=cPlan(q);if(!q.d)V.draft.comps=[{d:'',n:'',pr:'A'}];V.cq=null;V.lk=1;V.ws=0;V.view='program';render();top0()},
 async cqgo(v,b){const q=cq(),er=t=>{$('cqe').textContent=t};if(!UK[q.u])return er('Pilih usianya dulu. Porsi latihan bergantung pada usia.');if(q.d&&(q.d<add(today(),7)||q.d>add(today(),420)))return er('Tanggal lomba paling cepat minggu depan dan paling lama 60 minggu lagi.');
  if(!(q.at.length&&S.own===me)){const p=norm(cPlan(q));V.wt=null;V.draft=p;V.cq=null;V.siap=p.id;ACT.fsave();V.view='tahunan';render();top0();note('Program siap.');return}
  b.disabled=true;b.textContent='Menyusun program…';let n=0,ada=0,gg=[];for(const id of q.at)try{if((await db.collection(`space/${id}/plans`).get()).docs.length){ada++;continue}const {logs,evals,tests,...pl}=norm(cPlan(q,id));pl.updated=Date.now();await db.doc(`space/${id}/plans/${pl.id}`).set(pl);n++;await db.doc(`space/${id}/tests/${pl.id}`).set({tests,updated:Date.now()})}catch(e){gg.push(id)}
  R.at=0;if(gg.length){q.at=gg;render();return $('cqe').textContent=`${n} program tersimpan, ${gg.length} belum. Periksa koneksi, lalu ketuk tombolnya lagi.`}V.cq=V.draft=null;V.th=null;V.view='tahunan';render();top0();note(`Program siap untuk ${n} atlet.${ada?` ${ada} atlet sudah punya program dan tidak diubah.`:''} Mereka bisa membukanya sekarang.`)},
 cqtutup(){V.siap=null;render()},
 cqwa(){open('https://wa.me/?text='+encodeURIComponent(`Coach, saya ${prof.name}. Mohon dibuatkan program latihan di Siklus Juara. Buka di sini: ${location.origin}/siklus-juara.html#dasbor`),'_blank','noopener')},
 cqusia(){const n=usiaKu(),k=ukDari(n);if(!UK[k])return;const t=Math.min(UK[k][1]*UK[k][2]/60,jmMaks(k,n));ubah7(P(),p=>{p.u=k;p.level='pemula';p.days=UK[k][1];p.hours=t;p.lifts=[];if(k==='anak'){const a=p.tests.items.filter(i=>!['sq','bp','dl','pu','yy'].includes(i.id));tesU(p.sport,k).forEach(i=>{if(!a.some(x=>x.id===i.id))a.push(i)});p.tests.items=a;saveT()}});note('Program sudah disesuaikan dengan usia.')},
 cqringan(){ubah7(P(),p=>{p.hours=p.days*1.5});note('Setiap latihan sekarang paling lama sekitar 90 menit.')},
 ps7(){V.view='tim';ACT.pstpl?V.ps={a:[],j:PSN[0][1],i:PSN[0][2]}:0;render();$('pscard')?.scrollIntoView({block:'start'})},
 rp(v,b){ACT3.rp(v,b);const l=ld();if(V.view==='tahunan'&&l.d===today()&&!P().logs[l.d]&&lsx(l)==='full'&&l.dur>0)ACT.lsave()},
 kd7(v){V.ld=null;const l=ld();l.ready=+v;putLog(l,'Kondisi tubuh tersimpan.')}
};
const INP7={},CHG7={cqsp(t){const q=cq();q.s=t.value;q.sx=1;t.blur();render()},cqd(t){const q=cq();q.d=okDate(t.value)?t.value:'';q.dt=1;t.blur();render()}};
