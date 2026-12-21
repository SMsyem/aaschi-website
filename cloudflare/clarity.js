// Microsoft Clarity for the production site. No popup. Only an affirmative choice enables analytics cookies.
;(() => {
  'use strict';
  if (location.origin !== 'https://www.aaschi.com' || window !== window.top) return;
  const footer = document.querySelector('.as-foot-base');
  if (!footer || document.getElementById('as-clarity-settings')) return;
  const key = 'aaschi-clarity-v1';
  const lifetime = 180 * 24 * 60 * 60 * 1000;
  const optedOut = aaschiMeasurementBlocked('replay');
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
    if (started && allowed !== false) window.clarity?.('event',name);
  };
  function visit() {
    const app = document.getElementById('as-app');
    const page = pageNames.get(app?.dataset.activePage);
    if (!page || !started || allowed === false) return;
    const section = app.dataset.currentSection || '';
    if (current === page + '/' + section) return;
    current = page + '/' + section;
    window.clarity('set','AaschiPage',page);
    emit('View' + page);
    if (page === 'Menu' && section && section !== 'menu-directory') emit('OpenShopMenu');
    if (page === 'Recipe' && section) emit('OpenRecipe');
  }
  function start() {
    if (allowed === false || started || optedOut || window.clarity) return;
    // Do not initialize on landing URLs that can contain free text.
    if ([...new URLSearchParams(location.search).keys()].some(k =>
      !/^(utm_(source|medium|campaign|term|content|id)|gclid|fbclid|msclkid)$/i.test(k))) return;
    if (location.hash && !/^#page-[a-z-]+(\/[a-z0-9-]+)?$/i.test(location.hash)) return;
    started = true;
    const queue = window.clarity = function(){
      // Start the SDK without implicit cookies even when the project tag defaults to tracking.
      // Only consentv2 may enable analytics storage. Do not import advertising identifiers.
      if (arguments[0] === 'start' && arguments[1]?.projectId === 'zvej19te0k') {
        arguments[1] = {...arguments[1],track:false,cookies:[],content:false};
      }
      (queue.q ||= []).push(arguments);
    };
    queue('consentv2',{analytics_Storage:allowed === true ? 'granted' : 'denied',ad_Storage:'denied'});
    const tag = document.createElement('script');
    tag.crossOrigin = 'anonymous';
    tag.src = 'https://www.clarity.ms/tag/zvej19te0k';
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    document.head.append(tag);
    visit();
  }
  document.addEventListener('aaschi:navigate', () => { start(); visit(); });
  // Fixed event names only. Never pass raw URLs, search terms, draft text or form fields.
  document.addEventListener('click', e => {
    if (!started || allowed === false) return;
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

  // Keep the notice and controls in the footer, closed until the visitor opens them.
  const panel = document.createElement('details');
  panel.id = 'as-clarity-settings';
  panel.style.cssText = 'max-width:100%;white-space:normal;text-align:start';
  const summary = document.createElement('summary');
  summary.style.cssText = 'cursor:pointer;text-decoration:underline;padding:8px';
  const body = document.createElement('div');
  body.style.cssText = 'max-width:38rem;padding:12px;line-height:1.6;font-size:15px;background:#fff;color:#171717;border-radius:8px';
  const note = document.createElement('span');
  const link = document.createElement('a');
  link.href = 'https://privacy.microsoft.com/en-us/privacystatement';
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.style.cssText = 'color:#a60917;text-decoration:underline';
  const status = document.createElement('p');
  status.setAttribute('role','status');
  status.style.cssText = 'color:inherit;margin:10px 0;font:inherit';
  const actions = document.createElement('div');
  actions.style.cssText='display:flex;gap:8px;flex-wrap:wrap';
  const buttons = [false,true].map(value => {
    const btn = document.createElement('button');
    btn.type='button';
    btn.style.cssText='background:white;color:#a60917;border:1px solid;border-radius:6px;padding:8px;cursor:pointer;min-height:42px;font:inherit';
    btn.onclick = () => {
      if (optedOut) return;
      try {localStorage.setItem(key,JSON.stringify({allowed:value,until:Date.now()+lifetime}));} catch {}
      apply(value);
    };
    actions.append(btn);
    return btn;
  });
  function clearCookies(){
    for (const name of ['_clck','_clsk']) {
      for (const suffix of ['', '; Domain=aaschi.com','; Domain=www.aaschi.com'])
        document.cookie = name+'=; Max-Age=0; Path=/; Secure; SameSite=Lax'+suffix;
    }
  }
  function apply(value) {
    const before = allowed;
    allowed = value;
    translate();
    if (before === value) return;
    if (started && value !== true) {
      window.clarity?.('consentv2',{analytics_Storage:'denied',ad_Storage:'denied'});
      window.clarity?.('stop');
      clearCookies();
      location.reload();
    } else if (started) {
      window.clarity('consentv2',{analytics_Storage:'granted',ad_Storage:'denied'});
    } else start();
  }
  function translate(){
    const en = document.documentElement.lang === 'en';
    summary.textContent = en ? 'Site data & privacy' : 'সাইটের তথ্য ও গোপনীয়তা';
    note.textContent = en
      ? 'Google Analytics and Meta Pixel may use cookies. Microsoft Clarity measures page activity, clicks and scrolling for heatmaps and masked replay. Microsoft may receive personal data for analytics and advertising. Clarity ad storage is disabled. '
      : 'Google Analytics ও Meta Pixel কুকি ব্যবহার করতে পারে। হিটম্যাপ ও মাস্ক করা রিপ্লের জন্য Microsoft Clarity পেজের ব্যবহার, ক্লিক ও স্ক্রল বিশ্লেষণ করে। বিশ্লেষণ ও বিজ্ঞাপনের জন্য Microsoft ব্যক্তিগত তথ্য পেতে পারে। Clarity-র বিজ্ঞাপন কুকি বন্ধ। ';
    link.textContent = en ? 'Microsoft Privacy Statement' : 'Microsoft-এর গোপনীয়তা নীতি';
    actions.hidden = optedOut;
    actions.style.display = optedOut ? 'none' : 'flex';
    buttons[0].hidden = allowed === false;
    buttons[1].hidden = allowed === true;
    buttons[0].textContent = en ? 'Turn off Clarity' : 'Clarity বন্ধ করুন';
    buttons[1].textContent = en ? 'Allow cookies for session replay' : 'সেশন রিপ্লের জন্য কুকি চালু করুন';
    status.textContent = optedOut || allowed === false
      ? (en ? 'Clarity is off.' : 'Clarity বন্ধ আছে।')
      : (allowed === true
        ? (en ? 'Clarity analytics cookies are enabled.' : 'Clarity-র বিশ্লেষণ কুকি চালু আছে।')
        : (en ? 'Clarity runs without analytics cookies.' : 'Clarity বিশ্লেষণ কুকি ছাড়া চলে।'))
        + (en ? ' Turning Clarity off reloads this page.' : ' Clarity বন্ধ করলে পেজ আবার লোড হবে।');
  }
  body.append(note,link,status,actions);
  panel.append(summary,body);
  footer.append(panel);
  document.addEventListener('aaschi:lang',translate);
  window.addEventListener('storage',e=>{
    if (e.key === key || e.key === null) apply(read());
  });
  window.addEventListener('pageshow',e=>{
    if (e.persisted) apply(read());
  });
  translate();
  if (optedOut || allowed !== true) clearCookies();
  start();
})();
