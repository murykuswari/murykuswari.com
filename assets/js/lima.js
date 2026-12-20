(()=>{
const q=s=>document.querySelector(s);
if(q('#cari5')){
 const box=q('#cari5'),topic=q('#top5'),cards=[...document.querySelectorAll('#panduan .m4tile,#catatan .mkcard')];
 const filter=()=>{
 let n=0;
 cards.forEach((c,i)=>{
 const tags=(c.dataset.topic||'')+(c.closest('#catatan')?' Catatan lapangan':'');
 c.hidden=!tags.includes(topic.value)||!box.value.trim().toLowerCase().split(/\s+/).every(w=>(tags+' '+c.textContent).toLowerCase().includes(w));
 if(!c.hidden)n++;
 });
 q('#catatan').hidden=!q('#catatan .mkcard:not([hidden])');
 q('#jumlah5').textContent=n?n+' dari '+cards.length+' bacaan':'Tidak ada hasil. Coba kata lain atau atur ulang.';
 };
 box.oninput=topic.onchange=filter;
 q('#reset5').onclick=()=>{box.value=topic.value='';filter();box.focus()};
 q('.s5filter').hidden=false;filter();
}
const form=q('#hitung5');
if(!form)return;
const inputs=[...form.querySelectorAll('input')],out=q('#hasil5'),start=out.textContent;
const fmt=n=>n.toLocaleString('id-ID',{maximumFractionDigits:2});
form.onreset=form.oninput=()=>{out.textContent=start;inputs.forEach(x=>x.removeAttribute('aria-invalid'))};
function run(){
 const v=inputs.map(x=>/^\d+(?:[.,]\d{1,3})?$/.test(x.value.trim())?Number(x.value.trim().replace(',','.')):NaN);
 const bad=v.findIndex((x,i)=>!Number.isFinite(x)||x<[20,20,0,0,1][i]||x>[350,350,20000,20000,1440][i]||(i>=2&&!Number.isInteger(x)));
 if(bad>=0){
 out.textContent='Periksa '+inputs[bad].parentElement.textContent+'. '+(bad<2?'Batas alat 20–350 kg.':bad<4?'Masukkan bilangan bulat 0–20000 mL.':'Gunakan menit bulat 1–1440.');
 inputs[bad].setAttribute('aria-invalid','true');inputs[bad].focus();return;
 }
 const [a,b,m,u,t]=v,loss=(Math.round(a*1000)-Math.round(b*1000)+m-u)/1000,rate=loss*60/t;
 if(loss<0.01||rate<0.01||rate>4){out.textContent='Hasil di luar rentang tampilan alat (0,01–4 L/jam). Periksa kembali satuan, durasi, berat, minum dan urine. Bila ragu, diskusikan catatan dengan ahli gizi olahraga.'}
 else{
 out.textContent='';const big=document.createElement('strong');big.textContent=fmt(rate)+' L/jam';out.append(big,'Sekitar '+fmt(loss)+' liter selama '+t+' menit.'+(b>a?' Berat akhir meningkat. Tinjau kembali asupan cairan bersama tenaga kesehatan.':''));
 }
 out.focus();
}
form.onsubmit=e=>{e.preventDefault();run()};
q('#contoh5').onclick=()=>{form.reset();inputs.forEach(x=>x.value=x.placeholder);run()};
})();
