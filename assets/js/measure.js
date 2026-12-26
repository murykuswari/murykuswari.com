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
    // Explicit campaign codes only. Never forward arbitrary query or fragment data.
    const incoming=new URLSearchParams(location.search);
    const clean=new URL(location.pathname,location.origin);
    const allowed={utm_source:['instagram','linkedin','whatsapp','tiktok','youtube'],utm_medium:['organic_social','messaging'],utm_campaign:['riset_lapangan_01','academy_10','mury90','kalkulator'],utm_content:/^d0[1-9]$|^d[1-8][0-9]$|^d90$|^(makan|hidrasi|protein|kantor|masterclass|institusi)_(story|carousel|video|post|pesan|bio)$|^(gizi|periodisasi|keduanya)(_(story|carousel|post))?$/};
    for(const [key,rule] of Object.entries(allowed)){
      const value=incoming.get(key);
      if(value && (Array.isArray(rule)?rule.includes(value):rule.test(value)))clean.searchParams.set(key,value);
    }
    gtag('config',id,{page_location:clean.href,page_referrer:ref,allow_google_signals:false,allow_ad_personalization_signals:false});
    window.mkTrack=action=>{
      if(choice==='yes' && ['kalkulator_gizi','kalkulator_periodisasi','kalkulator_ke_program','kalkulator_zona','kalkulator_masuk','kalkulator_daftar','kalkulator_simpan','kartu_unduh','kartu_bagikan','menu_susun','menu_simpan','email_open','whatsapp_open','pdf_open','brief_open','feed_open','profile_play','generate_lead','newsletter_request','academy_pass','academy_finish','academy_profile','store_service','store_class','store_download','masterclass_trial','institution_brief','field_class_complete','membership_path','wellness_plan','speaker_brief','partner_brief','media_bio','research_filter','showreel_play','showreel_finish','speaker_kit_open'].includes(action))gtag('event',action);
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
  document.addEventListener('click',e=>{if(e.target.closest?.('a[href*="Premium-Media-Kit-"]'))window.mkTrack?.('speaker_kit_open')});
  if(choice==='yes')enable();
})();
