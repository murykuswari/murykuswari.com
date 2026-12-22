/* Poster periodisasi tahunan di kanvas. o: {p,W,k,theme,logo,tag} */
const FMT={feed:['Feed 4:5',1080,1350],story:['Story 9:16',1080,1920],land:['Lanskap 16:9',1920,1080]};
const BLN='Jan Feb Mar Apr Mei Jun Jul Agu Sep Okt Nov Des'.split(' ');
function poster(cv,f,o){
  const [,w,h]=FMT[f],{p,W,k}=o,L=f==='land',c=cv.getContext('2d'),dk=o.theme==='dark',M=L?64:56;cv.width=w;cv.height=h;
  const bg=dk?'#061727':'#ffffff',ink=dk?'#ffffff':'#0b1e33',mu=dk?'#b3c6e4':'#4b6178',ln=dk?'#1d3f5c':'#dbe3ee',bar=dk?'#4aa3e0':'#0070b8',barl=dk?'#1f5c85':'#a8d2ee',or='#f05828',pk=dk?'#ffffff':'#0b1e33';
  const F=(s,b=500)=>{c.font=`${b} ${s}px Outfit, Arial, sans-serif`},X=(t,x,y,col=ink,al='left')=>{c.fillStyle=col;c.textAlign=al;c.fillText(t,x,y)};
  const fit=(t,s,b,mx,mn=16)=>{F(s,b);while(c.measureText(t).width>mx&&s>mn)F(--s,b);if(c.measureText(t).width>mx){while(t.length>1&&c.measureText(t+'…').width>mx)t=t.slice(0,-1);t+='…'}return t};
  const box=(x,y,W,H,col,r=0)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,W,H,r);c.fill()};
  const tg=(s,y)=>{const d=D(s);return d.getDate()+' '+BLN[d.getMonth()]+(y?' '+d.getFullYear():'')};
  c.textBaseline='alphabetic';{const g=c.createLinearGradient(0,0,w,h);(dk?['#00213a','#003a63','#00527f']:['#ffffff','#f5f9fd','#e1eff9']).forEach((q,i)=>g.addColorStop(i/2,q));box(0,0,w,h,g)}
  const pcol=q=>dk&&q==='GPP'?'#2a78b0':PC[q][0];
  /* kepala */
  const hh=L?236:300;{const g=c.createLinearGradient(0,0,w,hh);['#002b4b','#003a63','#0070b8'].forEach((q,i)=>g.addColorStop([0,.45,1][i],q));box(0,0,w,hh,g);const r=c.createRadialGradient(w,0,0,w,0,hh*1.7);r.addColorStop(0,'#f05828b0');r.addColorStop(1,'#f0582800');box(0,0,w,hh,r);const b=c.createLinearGradient(0,0,w,0);b.addColorStop(0,'#f05828');b.addColorStop(1,'#f7a35f');box(0,hh,w,10,b)}
  let lw=0;if(o.logo){const s=L?120:112,r=Math.min(s*1.8/o.logo.width,s/o.logo.height),a=o.logo.width*r,b=o.logo.height*r;lw=a+36;box(w-M-a-20,40,a+20,b+20,'#fff',10);c.drawImage(o.logo,w-M-a-10,50,a,b)}
  const y0=D(W[0].d).getFullYear(),y1=D(W[W.length-1].d).getFullYear();
  F(L?26:28,600);X('Periodisasi tahunan '+(y0===y1?y0:y0+'/'+y1),M,L?68:74,'#ffb394');
  const nm=fit(p.name||'Atlet',L?74:76,800,w-2*M-lw,34);X(nm,M,L?146:158,'#fff');
  const sub=[sp(p).n,p.coach&&'Pelatih: '+p.coach,p.club].filter(Boolean);
  if(L)X(fit(sub.join('   |   '),30,500,w-2*M-lw),M,198,'#dfe9f8');else{X(fit(sub.filter((_,i)=>i!==1||!p.coach).join('   |   '),31,600,w-2*M),M,212,'#dfe9f8');if(p.coach)X(fit(sub[1],31,500,w-2*M),M,258,'#dfe9f8')}
  /* angka kunci */
  const R=W.flatMap(x=>x.c.filter(e=>e.pr==='A')),last=R[R.length-1],hrs=W.reduce((a,x)=>a+mins(days(p,x).flat()),0)/60,ms=mesos(W),rk=k.races[k.races.length-1];
  const kp=[[tg(last.d,1),fitN(last.n||'Lomba utama')],[W.length+' minggu',R.length+' makro, '+ms.length+' meso'],[Math.round(hrs)+' jam','total latihan'],[rk.ix+' / 100','proyeksi puncak']];
  function fitN(t){return t.length>24?t.slice(0,23)+'…':t}
  let y=hh+10+(L?28:34);const kw=(w-2*M)/4;kp.forEach((q,i)=>{const x=M+i*kw;X(fit(q[0],L?38:34,800,kw-18),x,y+(L?34:34),ink);X(fit(q[1],L?22:22,500,kw-18),x,y+(L?64:64),mu)});y+=L?92:96;
  /* grid */
  const lb=L?170:128,gx=M+lb,gw=w-M-gx,bw=gw/W.length,rowH=L?34:36,gap=5;
  const row=(name,segs,H=rowH)=>{F(L?21:20,600);X(name,M,y+H/2+7,mu);segs.forEach(s=>{const x=gx+s.i*bw,sw=s.n*bw;box(x+1,y,sw-2,H,s.bg,4);if(s.t){const t=s.t.find(t=>{F(L?20:19,600);return c.measureText(t).width<sw-10});if(t){F(L?20:19,600);X(t,x+sw/2,y+H/2+7,s.fg,'center')}}});y+=H+gap};
  const grp=fn=>{const o=[];W.forEach((x,i)=>{const v=fn(x),l=o[o.length-1];if(l&&l.v===v)l.n++;else o.push({v,i,n:1,x})});return o};
  row('Bulan',grp(x=>D(add(x.d,3)).getMonth()).map(s=>({...s,bg:dk?'#0c3553':'#edf2f9',fg:ink,t:[BLN[s.v],BLN[s.v][0]]})));
  row('Makro',grp(x=>x.mac).map(s=>({...s,bg:dk?'#e7eefb':'#0b1e33',fg:dk?'#0b1e33':'#fff',t:['Makro '+(s.v+1)+': '+fitN(R[s.v].n||'lomba utama'),'Makro '+(s.v+1)]})));
  row('Fase',grp(x=>x.ph).map(s=>({...s,bg:pcol(s.v),fg:PC[s.v][1],t:[PH[s.v][0],{GPP:'Umum',SPP:'Khusus',PRA:'Pra',KOM:'Kompetisi',TAP:'Taper',TRA:'Transisi'}[s.v],{TAP:'Tp',TRA:'Tr'}[s.v]||'']})),L?40:44);
  row('Meso',grp(x=>x.me).map((s,i)=>({...s,bg:i%2?(dk?'#15527d':'#cfe0f5'):(dk?'#0f4167':'#e4eefa'),fg:ink,t:['Meso '+(s.v+1),String(s.v+1)]})));
  if(f!=='feed'){const sc={AA:'Adaptasi',HY:'Hipertrofi',MX:'Maksimal',MH:'Maks. berat',KV:'Daya ledak',PL:'Jaga',PK:'Puncak',TR:'Pulih'};row('Kekuatan',grp(x=>x.st).map((s,i)=>({...s,bg:i%2?(dk?'#7a4413':'#fde3cb'):(dk?'#5f3610':'#fdeedd'),fg:ink,t:[sc[s.v],{AA:'Adp',HY:'Hip',MX:'Maks',MH:'Maks',KV:'Daya',PL:'Jaga',PK:'Pk',TR:'Pu'}[s.v]]})))}
  /* mikro: titik jenis */
  F(L?21:20,600);X('Mikro',M,y+22,mu);W.forEach((x,i)=>{const cx=gx+(i+.5)*bw,r=Math.min(9,bw*.36);c.beginPath();c.arc(cx,y+15,r,0,7);c.fillStyle=x.de?barl:x.ph==='TAP'?or:x.ph==='TRA'?PC.TRA[0]:bar;c.fill();if(x.c.length){c.beginPath();c.moveTo(cx,y+34);c.lineTo(cx-8,y+48);c.lineTo(cx+8,y+48);c.fillStyle=or;c.fill()}});F(L?19:18,500);X('Lomba',M,y+47,mu);y+=62;
  /* legenda */
  F(L?21:20,600);let lx=gx;[[bar,'Volume'],[or,'Intensitas'],[pk,'Proyeksi puncak']].forEach(([q,t],i)=>{if(i)box(lx,y+7,26,6,q,3);else box(lx,y,16,18,q,3);X(t,lx+(i?34:24),y+16,ink);lx+=c.measureText(t).width+(i?66:56)});y+=34;
  /* grafik */
  const phs=Object.keys(PH).filter(q=>W.some(x=>x.ph===q)),cols=L?phs.length:2,rows=Math.ceil(phs.length/cols),ch=L?104:86,bot=h-(L?52:64)-rows*ch-(L?16:20),gy=y,gh=bot-y-10,Y=v=>gy+gh*(1-v/118);
  [0,50,100].forEach(v=>{c.fillStyle=ln;c.fillRect(gx,Y(v),gw,2);F(18,500);X(String(v),gx-12,Y(v)+6,mu,'right')});
  W.forEach((x,i)=>box(gx+i*bw+Math.min(2,bw*.12),Y(x.vol),bw-Math.min(4,bw*.24),Y(0)-Y(x.vol),x.de?barl:bar,[4,4,0,0]));
  const line=(fn,col,lw)=>{const go=()=>{c.beginPath();W.forEach((x,i)=>{const a=gx+(i+.5)*bw,b=Y(fn(x,i));i?c.lineTo(a,b):c.moveTo(a,b)})};c.lineJoin='round';go();c.strokeStyle=bg;c.lineWidth=lw+5;c.stroke();go();c.strokeStyle=col;c.lineWidth=lw;c.stroke()};
  line(x=>x.int,or,5);line((x,i)=>k.week[i],pk,6);
  W.forEach((x,i)=>{if(x.c.some(e=>e.pr==='A')){const a=gx+(i+.5)*bw,b=Y(k.week[i]);c.beginPath();c.arc(a,b,13,0,7);c.fillStyle=bg;c.fill();c.beginPath();c.arc(a,b,9,0,7);c.fillStyle=or;c.fill()}});
  /* ringkasan fase */
  y=bot+(L?22:20);const cw=(w-2*M)/cols;phs.forEach((q,i)=>{const x=M+(i%cols)*cw,yy=y+Math.floor(i/cols)*ch,s=W.filter(x=>x.ph===q),mx=cw-34;box(x,yy,10,ch-20,pcol(q),3);X(fit(PH[q][0],L?24:25,700,mx),x+22,yy+22,ink);F(L?20:20,500);X(fit(s.length+' minggu, mulai '+tg(s[0].d),L?20:20,500,mx),x+22,yy+48,mu);if(L)X(fit(PH[q][1],18,500,mx,14),x+22,yy+74,mu)});
  F(L?20:21,700);X(APP,w-M,h-(L?26:34),ink,'right');F(13,500);X('murykuswari.com',w-M,h-(L?9:14),mu,'right');X(fit(o.tag||'Puncak adalah proyeksi model, bukan jaminan hasil',L?19:20,500,w-2*M-220),M,h-(L?20:26),mu)}
