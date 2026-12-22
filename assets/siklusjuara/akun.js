/* Siklus Juara: lapisan akun dan penyimpanan. Memakai sesi login murykuswari.com (kode email) dan Apps Script (apps-script/SiklusJuara.gs).
   Bentuk antarmukanya meniru basis data dokumen: doc(jalur).get/set/update/delete dan collection(jalur).onSnapshot. */
(function(){
const S=window.SITE||{},URL_=S.programEndpoint||S.otpEndpoint||'',SK='mk-program-sesi',IK='mk-ingat';
const baca=(s,k)=>{try{return JSON.parse(s.getItem(k)||'null')}catch(e){return null}},tulis=(s,k,v)=>{try{v?s.setItem(k,JSON.stringify(v)):s.removeItem(k)}catch(e){}};
const salin=o=>o===undefined?undefined:JSON.parse(JSON.stringify(o)),gagal=(j,k)=>Object.assign(Error(j?.pesan||'gagal'),{code:k||(j?.ulang?'sesi':j?.tolak?'invalid_argument':j?.penuh?'quota_exceeded':j?.besar?'too_large':j?.tipe?'unsupported_type':'server'),pesan:j?.pesan});
let ingatan=null;
async function kirim(p){const c=new AbortController(),t=setTimeout(()=>c.abort(),60000);try{const r=await fetch(URL_,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(p),redirect:'follow',signal:c.signal});return await r.json()}finally{clearTimeout(t)}}
const token=()=>{const s=ingatan||baca(sessionStorage,SK);return s&&s.sampai>Date.now()?s.token:''};
const catatSesi=j=>{ingatan={token:j.token,email:j.email,sampai:Date.now()+(j.jam||6)*3600e3-6e4};tulis(sessionStorage,SK,ingatan)};
let lanjutan=null;
const lanjut=()=>lanjutan||(lanjutan=(async()=>{const t=baca(localStorage,IK);if(!t||t.sampai<Date.now())return false;const j=await kirim({aksi:'kons-lanjut',ingat:t.token});if(j.ok){catatSesi(j);return true}if(j.ulang)tulis(localStorage,IK,null);return false})().finally(()=>{lanjutan=null}));
/* satu panggilan yang butuh login; sesi yang habis disambung sekali lewat "ingat perangkat" */
async function api(aksi,p={}){if(!token()&&!await lanjut())throw gagal({ulang:1});let j=await kirim({aksi,token:token(),...p});if(!j.ok&&j.ulang){ingatan=null;tulis(sessionStorage,SK,null);if(await lanjut())j=await kirim({aksi,token:token(),...p})}if(!j.ok){if(j.ulang)A.habis?.();throw gagal(j)}return j}

const LHT=/[?&]pantau=\w/.test(location.search)?{lihat:true}:{};
const A={id:null,admin:false,email:'',akun:null,pribadi:null,tautan:null,orang:[],tim:{},jadwal:[],notif:[],surel:true,minta:[],kode:''},R={},L=[];
const terima=j=>{Object.assign(A,{id:j.id,admin:j.admin,email:j.email,akun:j.akun,pribadi:j.pribadi,tautan:j.tautan,orang:j.orang,tim:j.tim,jadwal:j.jadwal||[],notif:j.notif||[],surel:j.surel!==false,minta:j.minta||[],kode:j.kode||''});siar('profiles');siar('teams')};
const saya=()=>A.orang.find(x=>x.id===A.id),snap=c=>{const q=c.split('/');let o={};if(c==='profiles')A.orang.forEach(x=>o[x.id]={...x.d,st:x.st,vf:x.vf});else if(c==='teams')o=A.tim;else if(q[0]==='space')o=R[q[1]]?.data[q[2]]||{};return{metadata:{fromCache:false},docs:Object.keys(o).map(id=>({id,exists:true,data:()=>o[id]}))}};
const siar=c=>L.forEach(l=>{if(l.c===c&&l.on)l.f(snap(c))});
const tunggu={};
function ruang(id,baru){if(R[id]&&!baru)return Promise.resolve(R[id]);return tunggu[id]||(tunggu[id]=api('kons-sj-ruang',{pemilik:id,sejak:R[id]?.data.v}).then(j=>{if(!j.sama){R[id]={data:j.data,hak:j.hak};['plans','logs','tests','evals'].forEach(k=>siar(`space/${id}/${k}`))}return R[id]}).finally(()=>{delete tunggu[id]}))}
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x),urut=x=>Array.isArray(x)?x.map(urut):x&&typeof x==='object'?Object.keys(x).sort().reduce((o,k)=>(x[k]!==undefined&&(o[k]=urut(x[k])),o),{}):x,sama=(a,b)=>JSON.stringify(urut(a))===JSON.stringify(urut(b));
/* beda dua dokumen, paling dalam 3 tingkat, supaya yang dikirim hanya bagian yang berubah */
function beda(a,b,j=[],o=[]){for(const k in b)if(b[k]!==undefined&&!sama(a?.[k],b[k])){if(j.length<2&&obj(b[k])&&obj(a?.[k]))beda(a[k],b[k],[...j,k],o);else o.push([[...j,k],b[k]])}for(const k in a||{})if(!(k in b)||b[k]===undefined)o.push([[...j,k]]);return o}
async function set(jalur,d){const q=jalur.split('/');d=salin(d);
  if(q[0]==='profiles'){const {priv,sportName,mig,...p}=d;terima(await api('kons-sj-profil',{profil:{...p,sportName},pribadi:priv||A.pribadi||{}}));return}
  if(q[0]==='teams'){const j=await api('kons-sj-tim',{tim:d});A.tim[j.id]=j.tim;siar('teams');return}
  if(q[0]!=='space')return;const [,id,k,x]=q,r=await ruang(id),lama=r.data[k]?.[x],u=beda(lama||{},d);if(!u.length&&lama)return;
  const j=await api('kons-sj-simpan',{pemilik:id,jenis:k,id:x,ubah:u,v:r.data.v});(r.data[k]=r.data[k]||{})[x]=d;if(j.basi){r.data.v=-1;ruang(id,true).catch(()=>{})}else r.data.v=j.v}
const db={doc:p=>({async get(){const q=p.split('/');let v=null;if(q[0]==='space')v=(await ruang(q[1])).data[q[2]]?.[q[3]]||null;else v=snap(q[0]).docs.find(x=>x.id===q[1])?.data()||null;return{exists:!!v,data:()=>v}},set:d=>set(p,d),async update(){},async delete(){const [t,id,k,x]=p.split('/');if(t!=='space')return;const r=await ruang(id);if(!r.data[k]?.[x])return;const j=await api('kons-sj-simpan',{pemilik:id,jenis:k,id:x,hapus:true,v:r.data.v});delete r.data[k][x];r.data.v=j.basi?-1:j.v}}),
  collection:c=>({async get(){const q=c.split('/');if(q[0]==='space')await ruang(q[1]);return snap(c)},onSnapshot(f,er){const l={c,f,on:true},q=c.split('/');L.push(l);(q[0]==='space'?ruang(q[1]):Promise.resolve()).then(()=>l.on&&f(snap(c))).catch(e=>er?.(e));return()=>{l.on=false;L.splice(L.indexOf(l),1)}}})};

/* berkas: diambil lewat server karena tetap privat di Drive */
const B={},KOSONG='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"/>');
const ambil=id=>B[id]?.p||((B[id]=B[id]||{}).p=api('kons-sj-berkas',{id}).then(j=>{const b=Uint8Array.from(atob(j.isi),c=>c.charCodeAt(0)),t=/^(image\/(jpeg|png|webp)|application\/pdf)$/.test(j.tipe)?j.tipe:'application/octet-stream',f=new Blob([b],{type:t});B[id].u=URL.createObjectURL(f);document.querySelectorAll('img').forEach(i=>{if(i.getAttribute('src')===KOSONG+'#'+id)i.src=B[id].u});return f}).catch(e=>{delete B[id];throw e}));
const alamat=id=>{if(B[id]?.u)return B[id].u;ambil(id).catch(()=>{});return KOSONG+'#'+id};
const b64=f=>new Promise((r,j)=>{const x=new FileReader();x.onload=()=>r(String(x.result).split(',')[1]||'');x.onerror=j;x.readAsDataURL(f)});
const assets={async upload(f,o={}){if(f.size>8*1024*1024)throw gagal(null,'too_large');const j=await api('kons-sj-unggah',{jenis:o.jenis||'latihan',pemilik:o.pemilik,nama:o.nama||f.name||'',isi:await b64(f)});B[j.id]={u:URL.createObjectURL(f),p:Promise.resolve(f)};return{id:j.id}},async delete(id){await api('kons-sj-hapus-berkas',{id});delete B[id]}};
const downloads={async save({filename,data}){const b=data instanceof Blob?data:new Blob([data],{type:'text/plain;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);return{status:'saved'}}};

let siapP=null;
window.SJA={A,ambil,alamat,ruang,db,assets,downloads,
  staf(){const p=saya();return!!p&&p.d.role!=='atlet'&&p.st==='aktif'},
  /* 'belum' = server Siklus Juara belum dipasang, 'keluar' = perlu login, 'masuk' */
  siap(){return siapP||(siapP=kirim({aksi:'kons-sj-cek'}).then(j=>!!j.sj).catch(e=>{siapP=null;throw e}))},
  async mulai(){if(!token()&&!await lanjut())return false;terima(await api('kons-sj-muat',LHT));return true},
  async segar(id){terima(await api('kons-sj-muat',LHT));if(id&&R[id])await ruang(id,true)},
  async segarSemua(ids){terima(await api('kons-sj-muat',LHT));ids.forEach(i=>{if(i!==A.id)delete R[i]});await this.siapkan(ids)},
  segarRuang:id=>R[id]?ruang(id,true):Promise.resolve(),
  async siapkan(ids){ids=ids.filter(i=>!R[i]);for(let i=0;i<ids.length;i+=10){const j=await api('kons-sj-ruang',{pemilik:ids.slice(i,i+10)});for(const k in j.ruang)if(j.ruang[k].ok)R[k]={data:j.ruang[k].data,hak:j.ruang[k].hak}}},
  async kode(email,hp){const j=await kirim({aksi:'kons-kirim',email,website:hp||''});if(!j.ok)throw gagal(j);return j},
  async masuk(email,otp,ingat){const j=await kirim({aksi:'kons-masuk',email,otp,ingat});if(!j.ok)throw gagal(j);catatSesi(j);if(j.ingat)tulis(localStorage,IK,{token:j.ingat.token,sampai:j.ingat.sampai,email});terima(await api('kons-sj-muat',LHT))},
  async keluar(){const t=baca(localStorage,IK);kirim({aksi:'kons-keluar',token:token(),ingat:t?.token}).catch(()=>{});await new Promise(r=>setTimeout(r,350));ingatan=null;tulis(sessionStorage,SK,null);tulis(localStorage,IK,null)},
  async jadwal(p){A.jadwal=(await api('kons-sj-tim',{sub:'jadwal',...p})).jadwal},
  async grup(p){terima(await api('kons-sj-tim',{sub:'grup',...p}))},
  pesan:p=>api('kons-sj-tim',{sub:'pesan',...p}),
  jejak:(id,plan)=>R[id]?.data.jejak?.[plan]||null,
  async baca(ids){A.notif.forEach(n=>{if(!ids||ids.includes(n.id))n.b=true});A.notif=(await api('kons-sj-tim',{sub:'baca',...(ids?{ids}:{semua:true})})).notif},
  async aturSurel(ya){A.surel=(await api('kons-sj-tim',{sub:'surel',ya})).surel},
  async setujui(id,ya){terima(await api('kons-sj-setujui',{id,ya}))}};
})();
