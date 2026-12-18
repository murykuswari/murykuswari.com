// Only public pages include this file. Do not pass query strings, anchor tokens, contact links or form data.
(() => {
  const id='G-FKM7Z5YH46', key='mk-analytics-v1';
  if(!['murykuswari.com','www.murykuswari.com'].includes(location.hostname))return;
  let choice='';
  try { choice=localStorage.getItem(key)||''; } catch {}
  const root=document.createElement('aside');
  root.className='measure';root.setAttribute('aria-label','Google Analytics');
  const en=document.documentElement.lang==='en';
  root.innerHTML=en?
    '<p>Allow Google Analytics cookies to measure visits and clicks on public pages? You can change this in the footer. <a href="informasi.html">Details (ID)</a></p><button value="no">Decline</button><button value="yes">Allow</button>':
    '<p>Izinkan cookie Google Analytics untuk mengukur kunjungan dan klik di halaman publik? Pilihan bisa diubah di bagian bawah halaman. <a href="informasi.html">Selengkapnya</a></p><button value="no">Tolak</button><button value="yes">Izinkan</button>';
  const settings=document.createElement('button');
  settings.textContent=en?'Analytics settings':'Pengaturan analitik';
  settings.className='mksettings';
  settings.onclick=()=>{root.hidden=false;root.querySelector('button').focus()};
  root.hidden=Boolean(choice || location.hash);
  document.body.append(settings,root);
  if(!root.hidden && document.querySelector('.mkhero')){
    root.classList.add('measureHome');
    document.querySelector('.mkhero').after(root);
    settings.onclick=()=>{root.classList.remove('measureHome'); document.body.append(root);root.hidden=false;root.querySelector('button').focus();};
  }
  let started=false;
  function enable(){
    if(started)return;started=true;
    window['ga-disable-'+id]=false;
    const tag=document.createElement('script');tag.async=true;
    tag.src='https://www.googletagmanager.com/gtag/js?id='+id;
    tag.referrerPolicy='no-referrer';
    window.dataLayer=window.dataLayer||[];
    function gtag(){window.dataLayer.push(arguments);}
    gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    gtag('js',new Date());
    let ref='';
    try{ref=new URL(document.referrer).origin}catch{}
    gtag('config',id,{page_location:location.origin+location.pathname,page_referrer:ref,allow_google_signals:false,allow_ad_personalization_signals:false});
    window.mkTrack=action=>{
      if(choice==='yes' && ['email_open','whatsapp_open','pdf_open','brief_open','feed_open','profile_play','generate_lead','newsletter_request'].includes(action))gtag('event',action);
    };
    document.head.append(tag);
  }
  root.onclick=e=>{
    if(e.target.tagName!=='BUTTON')return;
    choice=e.target.value;root.hidden=true;
    try{localStorage.setItem(key,choice)}catch{}
    if(choice==='yes')enable();
    else{
      window['ga-disable-'+id]=true;
      for(const k of document.cookie.split(';').map(c=>c.trim().split('=')[0]).filter(k=>/^_ga($|_)/.test(k))){
        for(const suffix of ['','; Domain=murykuswari.com'])document.cookie=k+'=; Max-Age=0; Path=/'+suffix;
      }
      if(started)location.reload();
    }
  };
  if(choice==='yes')enable();
})();
