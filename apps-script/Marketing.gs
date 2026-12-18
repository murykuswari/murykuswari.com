// Separate private workbook. Never import health records or existing account emails.
const MK3_STAGES = ['Baru','Dihubungi','Proposal','Sepakat','Ditutup'];
const MK3_TYPES = ['seminar','atlet','perusahaan','riset','media'];
const MK3_BASE = 'https://murykuswari.com/';
function mk3Db_(){
  const p=PropertiesService.getScriptProperties(), id=p.getProperty('MK3_BOOK');
  if(id)return SpreadsheetApp.openById(id);
  const ss=SpreadsheetApp.create('Mury Kuswari | Prospek dan newsletter');
  ss.getSheets()[0].setName('Prospek').appendRow(['ID','Masuk','Tujuan','Nama','Email','Waktu','Kebutuhan','Status','Catatan','Tindak lanjut','Persetujuan','Diperbarui']);
  ss.insertSheet('Langganan').appendRow(['Email','Status','Tanggal','Konfirmasi','Berhenti','Edisi','Diperbarui','Persetujuan']);
  ss.getSheets().forEach(s=>{s.setFrozenRows(1);s.getRange(1,1,1,s.getLastColumn()).setBackground('#092841').setFontColor('#ffffff').setFontWeight('bold');});
  p.setProperty('MK3_BOOK',ss.getId());
  return ss;
}
function mk3Lock_(fn){
  const lock=LockService.getScriptLock();
  if(!lock.tryLock(10000))return {ok:false,pesan:'Sistem sibuk, silakan coba kembali.'};
  try{return fn();}finally{try{SpreadsheetApp.flush();}finally{lock.releaseLock();}}
}
function mk3Timer_(){
  if(!ScriptApp.getProjectTriggers().some(t=>t.getHandlerFunction()==='mk3Newsletter')){
    ScriptApp.newTrigger('mk3Newsletter').timeBased().everyDays(1).atHour(8).inTimezone('Asia/Jakarta').create();
  }
}
function mk3Setup(){
  return mk3Lock_(()=>{mk3Db_();mk3Timer_();return {ok:true};});
}
function mk3Rows_(s){
  return s.getLastRow()<2?[]:s.getRange(2,1,s.getLastRow()-1,s.getLastColumn()).getDisplayValues();
}
function mk3Text_(x,n){
  return aman_(String(x||'').replace(/[\u0000-\u001f]/g,' ').trim().slice(0,n));
}
function mk3Rate_(key,cap,seconds){
  const cache=CacheService.getScriptCache(), k='mk3:'+hash_(key), count=Number(cache.get(k)||0);
  if(count>=cap)return false;
  cache.put(k,String(count+1),seconds);return true;
}
function mk3Api_(d){
  const action=d.aksi;
  const invalid={ok:false,pesan:'Periksa isian atau tautan. Silakan coba lagi.'};
  if(action==='mk3-status')return {ok:true,version:3};
  if(['mk3-list','mk3-edit'].includes(action)){
    const admin=sesi_(d);
    if(!admin||!isAdmin_(admin))return {ok:false,pesan:'Masuk melalui dashboard sebagai pengelola.'};
    return mk3Lock_(()=>{
      const db=mk3Db_(), sheet=db.getSheetByName('Prospek'), rows=mk3Rows_(sheet);
      if(action==='mk3-edit'){
        const i=rows.findIndex(r=>r[0]===d.id);
        if(i<0||!MK3_STAGES.includes(d.status)||!/^([0-9]{4}-[0-9]{2}-[0-9]{2})?$/.test(String(d.next)))return invalid;
        if(rows[i][11]!==d.version)return {ok:false,pesan:'Data berubah. Muat ulang terlebih dahulu.'};
        sheet.getRange(i+2,8,1,3).setValues([[d.status,mk3Text_(d.note,500),d.next]]);
        sheet.getRange(i+2,12).setValue(new Date().toISOString());
        return {ok:true};
      }
      const subs=mk3Rows_(db.getSheetByName('Langganan'));
      return {ok:true,rows:rows.reverse(),active:subs.filter(r=>r[1]==='Aktif').length,
        pending:subs.filter(r=>r[1]==='Menunggu').length,
        timer:ScriptApp.getProjectTriggers().some(t=>t.getHandlerFunction()==='mk3Newsletter'),
        last:PropertiesService.getScriptProperties().getProperty('MK3_LAST')||''};
    });
  }
  if(action==='mk3-confirm'||action==='mk3-stop'){
    if(!/^[a-zA-Z0-9_-]{36,43}$/.test(d.code||''))return invalid;
    return mk3Lock_(()=>{
      const s=mk3Db_().getSheetByName('Langganan'), rows=mk3Rows_(s), stop=action==='mk3-stop';
      const i=rows.findIndex(r=>r[stop?4:3]===hash_(d.code));
      if(i<0)return invalid;
      const r=rows[i], now=new Date().toISOString();
      if(stop){s.getRange(i+2,1,1,8).setValues([['','Berhenti',r[2],'','','',now,'Dicabut']]);return {ok:true};}
      if(r[1]!=='Menunggu'||Date.now()-Date.parse(r[2])>86400000)return invalid;
      s.getRange(i+2,2,1,7).setValues([['Aktif',r[2],'','','',now,'Konfirmasi email v1 · '+now]]);
      return {ok:true};
    });
  }
  const email=String(d.email||'').trim().toLowerCase();
  if(!['mk3-lead','mk3-join'].includes(action)||d.consent!==true||d.website||email.length>200||
    !/^[a-z0-9][a-z0-9._%+-]*@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email))return invalid;
  return mk3Lock_(()=>{
    const now=new Date().toISOString(), lead=action==='mk3-lead';
    if(!mk3Rate_(action,lead?50:20,1800)||!mk3Rate_(action+email,lead?3:2,1800))
      return {ok:false,pesan:'Terlalu banyak permintaan. Coba lagi dalam 30 menit.'};
    if(lead){
      if(!MK3_TYPES.includes(d.type)||!mk3Text_(d.who,90)||!mk3Text_(d.what,600))return invalid;
      const s=mk3Db_().getSheetByName('Prospek');
      s.appendRow([Utilities.getUuid(),now,d.type,mk3Text_(d.who,90),email,mk3Text_(d.when,110),mk3Text_(d.what,600),'Baru','','','Kontak v1 · '+now,now]);
      return {ok:true};
    }
    mk3Timer_();
    const s=mk3Db_().getSheetByName('Langganan'),rows=mk3Rows_(s),i=rows.findIndex(r=>r[0]===email);
    if(i>=0 && (rows[i][1]==='Aktif'||Date.now()-Date.parse(rows[i][2])<300000))return {ok:true};
    if(MailApp.getRemainingDailyQuota()<25)return {ok:false,pesan:'Kuota email terbatas. Coba lagi besok.'};
    const code=Utilities.getUuid();
    MailApp.sendEmail({to:email,name:'Mury Kuswari',subject:'Konfirmasi langganan Riset ke Lapangan',
      body:'Klik tautan ini lalu pilih Konfirmasi dalam 24 jam untuk menerima kabar artikel baru dari MuryKuswari.com.\n\n'+MK3_BASE+'langganan.html#confirm='+code+'\n\nAbaikan email ini bila Anda tidak mendaftar.'});
    s.getRange(i<0?s.getLastRow()+1:i+2,1,1,8).setValues([[email,'Menunggu',now,hash_(code),'','',now,'Formulir v1']]);
    return {ok:true};
  });
}
// Feed order is newest first. The same URL is sent only once per consecutive edition.
function mk3Newsletter(){
  const response=UrlFetchApp.fetch(MK3_BASE+'feed.xml');
  const item=XmlService.parse(response.getContentText()).getRootElement().getChild('channel').getChild('item');
  const url=item.getChildText('link'), title=item.getChildText('title');
  if(!/^https:\/\/murykuswari\.com\/[a-z0-9-]+\.html$/.test(url)||!title)throw Error('Periksa feed.xml');
  const s=mk3Db_().getSheetByName('Langganan'), rows=mk3Rows_(s);
  let limit=Math.min(60,MailApp.getRemainingDailyQuota()-25),sent=0,failed=0;
  rows.forEach((r,i)=>{
    if(r[1]==='Menunggu' && Date.now()-Date.parse(r[2])>86400000){
      mk3Lock_(()=>{if(s.getRange(i+2,4).getDisplayValue()===r[3])s.getRange(i+2,1,1,8).clearContent();});return;
    }
    if(limit<=0||r[1]!=='Aktif'||r[5]===url)return;
    try{mk3Lock_(()=>{
      const current=s.getRange(i+2,1,1,8).getDisplayValues()[0];
      if(current[0]!==r[0]||current[1]!=='Aktif'||current[5]===url)return;
      const code=Utilities.getUuid(), key='MK3_UNSUB';
      const props=PropertiesService.getScriptProperties();
      if(!props.getProperty(key))props.setProperty(key,code);
      const stop=Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(r[0]+r[2],props.getProperty(key))).replace(/=/g,'');
      s.getRange(i+2,5).setValue(hash_(stop));SpreadsheetApp.flush();
      MailApp.sendEmail({to:r[0],name:'Mury Kuswari',subject:'Riset ke Lapangan • '+title,
        body:title+'\n\n'+item.getChildText('description')+'\n\nBaca artikel\n'+url+'\n\nAnda menerima kabar ini setelah mengonfirmasi langganan di MuryKuswari.com.\nBerhenti berlangganan\n'+MK3_BASE+'langganan.html#stop='+stop});
      s.getRange(i+2,6,1,2).setValues([[url,new Date().toISOString()]]);sent++;limit--;
    });}catch(e){failed++;}
  });
  PropertiesService.getScriptProperties().setProperty('MK3_LAST',new Date().toISOString()+' · '+sent+' terkirim · '+failed+' gagal');
}

