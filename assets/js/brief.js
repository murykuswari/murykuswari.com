(() => {
  const el = id => document.getElementById(id);
  const kind = el('kind');
  const requested = new URLSearchParams(location.search).get('jenis');
  if ([...kind.options].some(o=>o.value===requested)) kind.value=requested;
  el('brief').addEventListener('input',()=>{
    el('send').hidden=true; el('leadok').checked=false;
    el('draft').textContent='Siapkan kembali pesan setelah mengubah isian.';
    for (const id of ['who','what']) el(id).setCustomValidity('');
  });
  el('brief').addEventListener('submit',event=>{
    event.preventDefault();
    for(const id of ['who','what']) if(!el(id).value.trim()){
      el(id).setCustomValidity('Lengkapi bagian ini.'); el(id).reportValidity(); return;
    }
    const title=kind.selectedOptions[0].text;
    const msg=['Yth. Dr. Mury Kuswari,','',el('who').value.trim()+' ingin berdiskusi tentang '+title.toLowerCase()+'.',el('when').value.trim(),el('what').value.trim(),'','Terima kasih.'].join('\n');
    el('draft').textContent=msg;
    el('email').href='mailto:'+window.SITE.email+'?subject='+encodeURIComponent(title)+'&body='+encodeURIComponent(msg);
    el('wa').hidden=!window.SITE.whatsapp;
    el('wa').href=window.MK.waLink(msg);
    el('send').hidden=false;
    el('leadmail').focus();
  });
  el('copy').onclick=()=>window.MK.copyText(el('draft').textContent);
})();