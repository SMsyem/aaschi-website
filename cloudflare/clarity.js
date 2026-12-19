// Microsoft Clarity for the production site. This choice controls Clarity alone.
;(() => {
  'use strict';
  if (location.origin !== 'https://www.aaschi.com' || window !== window.top) return;
  const footer = document.querySelector('.as-foot-base');
  if (!footer || document.getElementById('as-clarity-settings')) return;
  const key = 'aaschi-clarity-v1';
  const lifetime = 180 * 24 * 60 * 60 * 1000;
  const optedOut = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
  const read = () => {
    try {
      const pref = JSON.parse(localStorage.getItem(key));
      if (pref?.until > Date.now() && typeof pref.allowed === 'boolean') return pref.allowed;
    } catch {}
    return null;
  };
  let allowed = read();
  let started = false;
  let current = '';
  const pageNames = new Map([
    ['home','Home'],['products','Products'],['portfolio','Menu'],['blog','Recipe'],
    ['services','Services'],['about','About'],['order','Order'],['policies','Policies']
  ]);
  const emit = (name) => {
    if (started && allowed) window.clarity?.('event',name);
  };
  function visit() {
    const app = document.getElementById('as-app');
    const page = pageNames.get(app?.dataset.activePage);
    if (!page || !started || !allowed) return;
    const section = app.dataset.currentSection || '';
    if (current === page + '/' + section) return;
    current = page + '/' + section;
    window.clarity('set','AaschiPage',page);
    emit('View' + page);
    if (page === 'Menu' && section && section !== 'menu-directory') emit('OpenShopMenu');
    if (page === 'Recipe' && section) emit('OpenRecipe');
  }
  function start() {
    if (!allowed || started || optedOut || window.clarity) return;
    // Do not initialize on landing URLs that can contain free text.
    if ([...new URLSearchParams(location.search).keys()].some(k =>
      !/^(utm_(source|medium|campaign|term|content|id)|gclid|fbclid|msclkid)$/i.test(k))) return;
    if (location.hash && !/^#page-[a-z-]+(\/[a-z0-9-]+)?$/i.test(location.hash)) return;
    started = true;
    const queue = window.clarity = function(){ (queue.q ||= []).push(arguments); };
    queue('consentv2',{analytics_Storage:'granted',ad_Storage:'denied'});
    const tag = document.createElement('script');
    tag.src = 'https://www.clarity.ms/tag/zvej19te0k';
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    document.head.append(tag);
    visit();
  }
  document.addEventListener('aaschi:navigate', () => { start(); visit(); });
  // Fixed event names only. Never pass raw URLs, search terms, draft text or form fields.
  document.addEventListener('click', e => {
    if (!started || !allowed) return;
    const button = e.target.closest?.('button,a');
    if (!button) return;
    if (button.id === 'wa-draft') {
      const form = button.closest('form');
      if (form?.querySelector('#items')?.value.trim() && form.querySelector('#area')?.value.trim()
          && form.matches(':valid')) emit('WhatsAppDraftClick');
    } else if (button.id === 'cf-find') emit('OpenSearch');
    else if (button.matches('[data-cat]')) emit('ChooseCategory');
    else if (button.hostname === 'wa.me') emit(button.matches('.c5-ask')?'AskProductPrice':'WhatsAppClick');
    else if (button.hostname === 'm.me') emit('MessengerClick');
  },true);

  const settings = document.createElement('button');
  settings.type = 'button';
  settings.id = 'as-clarity-settings';
  settings.style.cssText = 'background:none;color:inherit;font:inherit;border:0;padding:8px;text-decoration:underline;cursor:pointer';
  footer.append(settings);
  const box = document.createElement('section');
  box.setAttribute('aria-labelledby','as-clarity-label');
  box.id = 'as-clarity-choice';
  box.style.cssText = 'position:fixed;z-index:2147483000;bottom:max(12px,env(safe-area-inset-bottom));left:12px;width:min(420px,calc(100vw - 24px));max-height:72dvh;overflow:auto;background:white;color:#171717;border:1px solid #ccc;border-top:3px solid #bb101e;box-shadow:0 6px 30px #0002;border-radius:12px;padding:15px;box-sizing:border-box;font:16px/1.45 system-ui,sans-serif;text-align:left';
  const label = document.createElement('strong');
  label.id='as-clarity-label';
  const copy = document.createElement('p');
  copy.style.cssText='font:inherit;color:inherit;margin:5px 0 12px';
  const more = document.createElement('a');
  more.href='https://privacy.microsoft.com/privacystatement';
  more.target='_blank'; more.rel='noopener noreferrer';
  more.style.cssText='color:#a60917;text-decoration:underline';
  const actions = document.createElement('div');
  actions.style.cssText='display:flex;gap:10px';
  const buttons = [false,true].map(value => {
    const btn = document.createElement('button');
    btn.type='button';
    btn.style.cssText='flex:1;background:#fff;color:#a60917;cursor:pointer;border:1px solid #b30d1b;border-radius:8px;min-height:44px;font:600 15px/1.3 system-ui,sans-serif';
    btn.onclick = () => {
      allowed = value;
      try {localStorage.setItem(key,JSON.stringify({allowed,until:Date.now()+lifetime}));} catch {}
      box.hidden = true;
      if (value) start();
      else if (started) revoke();
    };
    actions.append(btn);
    return btn;
  });
  function revoke(){
    allowed = false;
    window.clarity?.('consentv2',{analytics_Storage:'denied',ad_Storage:'denied'});
    window.clarity?.('stop');
    for (const name of ['_clck','_clsk']) {
      for (const suffix of ['', '; Domain=aaschi.com','; Domain=www.aaschi.com'])
        document.cookie = name+'=; Max-Age=0; Path=/; Secure; SameSite=Lax'+suffix;
    }
    location.reload();
  }
  function translate(){
    const en = document.documentElement.lang === 'en';
    settings.textContent = en ? 'Clarity settings' : 'Clarity সেটিংস';
    label.textContent = en ? 'Allow Microsoft Clarity?' : 'Microsoft Clarity চালু করবেন?';
    copy.textContent = en
      ? 'To improve this site, Clarity uses cookies and records clicks, scrolling and page interactions for heatmaps and replay. Form text is masked. You can change this in the footer. '
      : 'সাইট উন্নত করতে Clarity কুকি ব্যবহার করে ক্লিক, স্ক্রল ও পেজ ব্যবহারের রেকর্ড রাখে। এগুলো দিয়ে হিটম্যাপ তৈরি হয়। ফর্মের লেখা গোপন রাখা হয়। নিচের সেটিংস থেকে সিদ্ধান্ত বদলাতে পারবেন। ';
    more.textContent=en?'Microsoft privacy':'মাইক্রোসফটের গোপনীয়তা নীতি';
    copy.append(more);
    buttons[0].textContent = en?'Decline':'না, ধন্যবাদ';
    buttons[1].textContent = en?'Allow':'অনুমতি দিন';
    if (started) copy.append(en?' Turning off reloads this page. Save unfinished work first.':' বন্ধ করলে পেজ আবার লোড হবে। অসমাপ্ত লেখা আগে সংরক্ষণ করুন।');
  }
  box.append(label,copy,actions);
  box.hidden = optedOut || allowed !== null;
  if (optedOut) {settings.hidden=true;return;}
  document.body.append(box);
  settings.onclick = () => {translate();box.hidden=false;buttons[0].focus({preventScroll:true});};
  document.addEventListener('aaschi:lang',translate);
  window.addEventListener('storage',e=>{
    if (e.key !== key && e.key !== null) return;
    allowed=read();
    box.hidden=allowed!==null;
    if (started && !allowed) revoke();
    else start();
  });
  window.addEventListener('pageshow',e=>{
    if (e.persisted && started && !read()) revoke();
  });
  translate();
  start();
})();
