// Public, optional privacy controls. No banner, preselection or implicit upgrades from legacy preferences.
;(() => {
  'use strict';
  if(location.origin!=='https://www.aaschi.com'||window!==window.top)return;
  const footer=document.querySelector('.as-foot-base');
  if(!footer||document.getElementById('as-clarity-settings'))return;
  const key='aaschi-choices-v2',lifetime=180*86400000;
  const off=()=>navigator.globalPrivacyControl===true||navigator.doNotTrack==='1';
  const choices=['ga','meta','replay'];
  const panel=document.createElement('details');
  panel.id='as-clarity-settings';
  panel.style.cssText='max-width:100%;white-space:normal;text-align:start;flex:0 1 auto';
  const summary=document.createElement('summary');
  summary.style.cssText='cursor:pointer;text-decoration:underline;padding:8px;line-height:1.55';
  const body=document.createElement('div');
  body.style.cssText='width:min(35rem,74vw);max-width:100%;box-sizing:border-box;padding:16px;line-height:1.65;font:15px/1.65 system-ui,sans-serif;color:#231d20;border-radius:12px;background:#fff;text-align:start';
  body.setAttribute('data-clarity-mask','true');
  const note=document.createElement('div');
  body.append(note);
  const daily=document.createElement('label'),noCounts=document.createElement('input'),dailyNote=document.createElement('span');
  daily.style.cssText='display:flex;gap:10px;align-items:flex-start;border-top:1px solid #e9e4e6;padding:10px 0;cursor:pointer;font:inherit';
  noCounts.id='as-no-counts';noCounts.type='checkbox';noCounts.autocomplete='off';
  noCounts.style.cssText='appearance:auto;position:static;opacity:1;width:19px;height:19px;margin:3px 0;flex:none;accent-color:#a21026';
  daily.append(noCounts,dailyNote);
  body.append(daily);
  const options=choices.map(name=>{
    const label=document.createElement('label'),input=document.createElement('input'),text=document.createElement('span');
    input.id='as-'+name;input.type='checkbox';input.autocomplete='off';
    input.style.cssText='appearance:auto;width:19px;height:19px;flex:none;margin:3px 0;accent-color:#a21026;position:static;opacity:1';
    label.style.cssText='display:flex;align-items:flex-start;gap:10px;color:#231d20;cursor:pointer;border-top:1px solid #e9e4e6;margin-top:8px;padding:8px 0 0;font:inherit';
    label.append(input,text);body.append(label);
    return {input,text,name};
  });
  const info=document.createElement('div');
  info.style.cssText='display:flex;gap:12px;flex-wrap:wrap;margin:10px 0';
  for(const [name,url] of [['Google','https://policies.google.com/privacy'],['Meta','https://www.facebook.com/privacy/policy/'],['Microsoft','https://privacy.microsoft.com/en-us/privacystatement']]){
    const link=document.createElement('a');link.href=url;link.textContent=name;
    link.target='_blank';link.rel='noopener noreferrer';link.style.cssText='color:#99122a;text-decoration:underline;font:inherit';
    info.append(link);
  }
  const buttons=document.createElement('div');
  buttons.style.cssText='display:flex;gap:8px;flex-wrap:wrap';
  const [deny,save]=['decline','save'].map(name=>{
    const button=document.createElement('button');button.type='button';button.id='as-'+name;
    button.style.cssText='display:block;min-height:44px;cursor:pointer;background:white;color:#98122a;border:1px solid;border-radius:9px;padding:8px 12px;font:inherit';
    buttons.append(button);return button;
  });
  const status=document.createElement('div');status.setAttribute('role','status');
  status.style.cssText='padding-top:8px;font-size:14px;color:#494243';
  body.append(info,buttons,status);panel.append(summary,body);footer.append(panel);
  const tr=(bn,en)=>document.documentElement.lang.startsWith('en')?en:bn;
  function read(){
    try{
      const p=JSON.parse(localStorage.getItem(key));
      if(p&&Number.isSafeInteger(p.until)&&p.until>Date.now()&&!off())return p;
    }catch{}
    return {};
  }
  let timer;
  function render(){
    const pref=read();
    const n=choices.filter(k=>pref[k]===true).length;
    const paused=off()||pref.totals===false;
    summary.textContent=tr('গোপনীয়তা','Privacy')+' · '+(paused?tr('দৈনিক গণনা বন্ধ','Daily counts off'):tr('দৈনিক ভিউ গণনা চালু','Daily view counts on'))+(n?' · '+n+'/3':'');
    dailyNote.textContent=tr('আমার ভিউ দৈনিক মোট হিসাব থেকে বাদ দিন। এতে শুধু দিন, পেজ বা মেনুর কোড ও সংখ্যা রাখা হয়।','Exclude my views from daily totals. Only the day, page or menu code and total are stored.');
    noCounts.checked=paused;
    noCounts.disabled=off();
    note.textContent=tr('সাইট ব্যবহারে এগুলো জরুরি নয়। পছন্দ ১৮০ দিন এই ব্রাউজারে থাকে। টুলগুলো কুকি ও ডিভাইসের তথ্য ব্যবহার করতে পারে। বন্ধ করলে পেজ আবার লোড হবে।',
      'These tools are optional. Your choice lasts 180 days on this browser. Tools may use cookies and device information. Switching a tool off reloads this page.');
    const labels=[
      tr('Google Analytics (GTM) দিয়ে পেজ, মেনু, খসড়া ও যোগাযোগের হিসাব।','Google Analytics via GTM for pages, menus, drafts and contact clicks.'),
      tr('Meta Pixel ও Conversions API দিয়ে বিজ্ঞাপনের ফলাফল মাপা। পেজ, মেনু ও যোগাযোগের ইভেন্ট Meta পাবে।','Meta Pixel and Conversions API for ad measurement. Meta receives page, menu and contact events.'),
      tr('Microsoft Clarity দিয়ে ক্লিক, স্ক্রল, হিটম্যাপ ও সংবেদনশীল অংশ ঢাকা সেশন রিপ্লে।','Microsoft Clarity for clicks, scrolls, heatmaps and masked session replay.')];
    options.forEach(({input,text,name},i)=>{
      input.checked=pref[name]===true;
      input.disabled=off();
      text.textContent=labels[i];
    });
    deny.textContent=tr('সব বন্ধ রাখুন','Keep all off');
    save.textContent=tr('পছন্দ সংরক্ষণ','Save choices');
    save.disabled=off();
    status.textContent=off()?tr('ব্রাউজারের গোপনীয়তা সংকেত অনুযায়ী টুলগুলো বন্ধ।','Your browser privacy signal keeps tools off.'):
      tr('উপরে সেবাগুলোর গোপনীয়তা নীতির লিংক আছে।','The links above open each provider’s privacy policy.');
    clearTimeout(timer);
    if(n)timer=setTimeout(refresh,Math.max(1,Math.min(86400000,pref.until-Date.now()+10)));
  }
  function refresh(){
    render();
    document.dispatchEvent(new Event('aaschi:preferences'));
  }
  function choose(event,allow){
    if(!event.isTrusted||!panel.open||(allow&&off()))return;
    const pref={until:Date.now()+lifetime,totals:allow&&!noCounts.checked};
    for(const {input,name} of options)pref[name]=allow&&input.checked;
    try{
      localStorage.setItem(key,JSON.stringify(pref));
    }catch{
      if(!allow){try{localStorage.removeItem(key)}catch{}}
      refresh();
      status.textContent=tr('পছন্দ সংরক্ষণ করা যায়নি। ব্রাউজারের সাইট ডেটা সেটিংস দেখুন।','Could not save. Check site storage settings.');
      return;
    }
    refresh();
    status.textContent=tr('পছন্দ সংরক্ষণ হয়েছে।','Choices saved.');
  }
  deny.onclick=e=>choose(e,false);
  save.onclick=e=>choose(e,true);
  document.addEventListener('aaschi:lang',render);
  window.addEventListener('storage',e=>{if(e.key===key||e.key===null)refresh()});
  window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&read().until===undefined)refresh()});
  render();
})();
