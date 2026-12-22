/* Gerak: masuk bertahap, geser searah, cincin dan grafik tumbuh. Mati bila pengguna memilih gerak minimal. */
let vkey='',vdir=0,grow=true,segAt={},lastT=0;
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,EZ='cubic-bezier(.2,.8,.2,1)';
const viewKey=()=>[G,V.view,V.wk,V.day,V.pg,V.ev.t,V.ev.k,V.log,V.pst,V.ws,V.th,V.dr,V.pe,V.tkey,S.own].join('|');
const DIR={wk:v=>+v,dsel:v=>+v-dayI(selW()),ld:v=>+v,ldd:v=>v>ld().d?1:-1,pst:v=>+v-(V.pst||0),ws:v=>+v-(V.ws||0),nav:v=>{const n=NAV.map(x=>x[0]),a=n.indexOf(tabOf(V.view)),b=n.indexOf(tabOf(v));if(a===b&&GR[tabOf(v)]){const g=GR[tabOf(v)].map(x=>x[0]);return g.indexOf(v)-g.indexOf(V.view)}return b-a}};
function act(b){const a=b.dataset.a,f=DIR[a];vdir=f?Math.sign(f(b.dataset.v))||0:0;return ACT[a](b.dataset.v,b)}
/* dipanggil setelah setiap render */
function after(){const k=viewKey(),nw=k!==vkey,main=$('main');vkey=k;
  document.querySelectorAll('.seg').forEach(s=>{const c=s.querySelector('[aria-current],[aria-pressed=true]');if(!c)return;const i=document.createElement('i'),g=s.dataset.g,x=c.offsetLeft,w=c.offsetWidth,o=segAt[g];i.style.cssText=`width:${w}px;transform:translateX(${x}px)`;s.prepend(i);s.scrollLeft=x-(s.clientWidth-w)/2;if(o&&(o.x!==x||o.w!==w)&&!calm())i.animate([{width:o.w+'px',transform:`translateX(${o.x}px)`},{width:w+'px',transform:`translateX(${x}px)`}],{duration:420,easing:EZ});segAt[g]={x,w}});
  document.querySelectorAll('.car').forEach(c=>{const e=c.querySelector('[data-cur]');if(e)c.scrollLeft=e.offsetLeft-c.offsetLeft-18});
  if(!nw)return;const d=vdir;vdir=0;if(calm())return;grow=true;
  const part=['latihan'].includes(V.view)&&$('dayp')&&lastV===V.view&&lastW===V.wk?[$('dayp')]:$('pstep')&&lastV===V.view?[$('pstep')]:[...main.children].filter(e=>!e.matches('.seg,.ctx,.demo')).slice(0,9);lastV=V.view;lastW=V.wk;
  part.forEach((e,i)=>e.animate([{opacity:0,transform:d?`translateX(${d*46}px)`:'translateY(26px)'},{opacity:1,transform:'none'}],{duration:460,delay:i*45,easing:EZ,fill:'backwards'}));
  const q=(s,f,t=700)=>document.querySelectorAll(s).forEach((e,i)=>e.animate(f,{duration:t,delay:120+Math.min(i,12)*40,easing:EZ,fill:'backwards'}));
  q('.bar i,.cmp i,.need i',[{transform:'scaleX(0)'},{transform:'none'}]);q('.str i,.wks u',[{transform:'scaleY(0)'},{transform:'none'}]);
  document.querySelectorAll('.ring .v').forEach((e,i)=>{const a=e.getAttribute('stroke-dasharray');e.animate([{strokeDasharray:'0 101'},{strokeDasharray:a}],{duration:900,delay:140+Math.min(i,12)*50,easing:EZ,fill:'backwards'})});
  const r=$('rn');if(r){const t=+r.dataset.t,p=document.querySelector('.run'),s=performance.now(),id=++lastT;(function f(n){if(id!==lastT||!r.isConnected)return;const u=clamp((n-s-200)/1500,0,1),z=t*(1-(1-u)**3),[x,y]=tpt(z,66.5);r.setAttribute('cx',x);r.setAttribute('cy',y);p.setAttribute('stroke-dasharray',Math.max(.1,z*100)+' 100');if(u<1)requestAnimationFrame(f)})(s)}}
let lastV='',lastW=null;
function chartIn(s){if(calm())return;s.querySelectorAll('.gb').forEach((e,i)=>{e.style.transformBox='fill-box';e.style.transformOrigin='bottom';e.animate([{transform:'scaleY(0)'},{transform:'none'}],{duration:620,delay:i*14,easing:EZ,fill:'backwards'})});s.querySelectorAll('.gl').forEach((e,i)=>e.animate([{strokeDasharray:'0 1'},{strokeDasharray:'1 0'}],{duration:1300,delay:300+i*200,easing:'ease-in-out',fill:'backwards'}))}
/* geser jari untuk pindah hari */
{let x0=0,y0=0,on=false;document.addEventListener('touchstart',e=>{on=!!e.target.closest('#dayp')&&!e.target.closest('input,textarea,select');x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
document.addEventListener('touchend',e=>{if(!on)return;const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;if(Math.abs(dx)<70||Math.abs(dy)>50)return;const n=dayI(selW())+(dx<0?1:-1);if(n<0||n>6)return;vdir=dx<0?1:-1;ACT.dsel(n)},{passive:true})}
