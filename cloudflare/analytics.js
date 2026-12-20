// First-party totals only. This never starts a vendor SDK or identifies a visitor.
;(() => {
  'use strict';
  if(location.origin!=='https://www.aaschi.com'||window!==window.top)return;
  const app=document.getElementById('as-app');
  if(!app)return;
  const codes=new Set(__ROUTE_CODES__);
  const retired='aaschi-choices-v2', skip='aaschi-no-counts';
  // Discard the retired opt-ins. A prior refusal is honored across visits.
  // Never clear unrelated storage, including language or delivery preferences.
  let blocked=false;
  function migrate(){
    try{
      const old=localStorage.getItem(retired);
      if(old!==null){
        if(JSON.parse(old)?.totals===false)localStorage.setItem(skip,'1');
        localStorage.removeItem(retired);
      }
      blocked=localStorage.getItem(skip)==='1';
    }catch{blocked=true}
  }
  migrate();
  window.addEventListener('storage',e=>{
    if(e.key===retired||e.key===skip||e.key===null)migrate();
  });
  try{sessionStorage.removeItem('_cltk')}catch{}
  try{
    for(const pair of document.cookie.split(';')){
      const name=pair.trim().split('=',1)[0];
      if(!/^(?:_ga(?:_[a-z0-9]+)?|_gid|_gat(?:_[a-z0-9_-]+)?|_fb[pc]|_clck|_clsk)$/i.test(name))continue;
      for(const domain of ['','; Domain=www.aaschi.com','; Domain=aaschi.com'])
        document.cookie=name+'=; Max-Age=0; Path=/; Secure; SameSite=Lax'+domain;
    }
  }catch{}
  let last='';
  function count(){
    if(document.prerendering||blocked||navigator.doNotTrack==='1'||navigator.globalPrivacyControl===true)return;
    const {activePage:page,currentSection:part}=app.dataset;
    const code=(part?page+'/'+part:page||'').replace(/[/-]/g,'_');
    if(!codes.has(code)||last===code)return;
    last=code;
    fetch('/_counts',{method:'POST',body:code,headers:{'Content-Type':'text/plain','X-Aaschi-Count':'1'},
      mode:'same-origin',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',
      redirect:'error',keepalive:true}).catch(()=>{});
  }
  document.addEventListener('aaschi:navigate',count);
  document.addEventListener('prerenderingchange',count,{once:true});
})();
