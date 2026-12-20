// Aaschi · public navigation labels only. Never replay activity from before consent.
;(() => {
  'use strict';
  if (location.origin!=='https://www.aaschi.com' || window!==window.top) return;
  const app=document.getElementById('as-app');
  if (!app) return;
  const key='aaschi-choices-v2', pixel='1155788390519926';
  const pages={home:'Home',products:'Products',services:'Services',about:'About',order:'Order',
    policies:'Policies',blog:'Recipe',portfolio:'Menu'};
  const shops='raj fruit nawab premium burger shampan haji nasir sizzle banoful kashmiri'.split(' ');
  const codes=new Set([...Object.keys(pages),'portfolio_menu_directory',
    ...shops.map(id=>'portfolio_menu_'+id),
    ...'fish meat grocery fast food sweet'.split(' ').map(id=>'products_cat_'+id),
    ...'sobji_noodles roshun_dal caramel_pudding roshun_bhorta alu_dimer_jhol ada_dudh_cha'.split(' ').map(id=>'blog_'+id),
    ...'payment terms cancellation food_returns grocery_returns refunds privacy complaints'.split(' ').map(id=>'policies_'+id)]);
  const toCode=s=>s.replace(/[/-]/g,'_');
  const privacy=()=>navigator.globalPrivacyControl===true || navigator.doNotTrack==='1';
  // Vendors can read the landing URL. Permit only fixed, public campaign labels.
  // Check the raw query so even unknown keys, click IDs or encoded text stay out.
  const campaign={
    utm_source:['facebook','instagram','whatsapp','messenger','google','youtube','aaschi'],
    utm_medium:['social','organic','paid_social','cpc','referral','qr'],
    utm_campaign:['aaschi','home','delivery','products','menu',...shops],
    utm_content:['home','products','order','menu',...shops]
  };
  const publicQuery=()=>{
    if(!location.search)return true;
    const fields=location.search.slice(1).split('&');
    const seen=new Set();
    if(fields.length>4)return false;
    for(const field of fields){
      const [k,v]=field.split('=');
      if(!Object.hasOwn(campaign,k)||seen.has(k)||!campaign[k].includes(v)||field!==k+'='+v)return false;
      seen.add(k);
    }
    return seen.has('utm_source');
  };
  const cleanUrl=()=>publicQuery() && (!location.hash || (location.hash.startsWith('#page-') &&
    /^#page-[a-z-]+(?:\/[a-z-]+)?$/.test(location.hash) && codes.has(toCode(location.hash.slice(6)))));
  // Do not load third-party libraries on an entry with free text or an unknown fragment.
  const safeEntry=cleanUrl() && ['/home','/products','/services','/order-contact','/about','/about/policies','/recipe'].includes(location.pathname);
  // The SDK can read document.referrer separately from the tag request.
  const publicReferrer=(()=>{
    if(!document.referrer)return true;
    try{
      const u=new URL(document.referrer);
      if(u.username||u.password||u.search||u.hash||u.protocol!=='https:')return false;
      return u.pathname==='/'||(u.origin===location.origin&&
        ['/home','/products','/services','/order-contact','/about','/about/policies','/recipe'].includes(u.pathname));
    }catch{return false}
  })();
  function preference(){
    try{
      const p=JSON.parse(localStorage.getItem(key));
      if(p && Number.isSafeInteger(p.until) && p.until>Date.now() && !privacy())return p;
    }catch{}
    return {};
  }
  const load=src=>{
    const script=document.createElement('script');
    script.async=true;
    script.fetchPriority='low';
    script.referrerPolicy='no-referrer';
    if (src.startsWith('https://www.clarity.ms/'))script.crossOrigin='anonymous';
    script.src=src;
    document.head.append(script);
  };
  let ga=false,meta=false,replay=false,stopping=false;
  let checked=false, lastCount='';
  // Public daily totals, not a visitor/session trail. Don't read a client ID, cookie,
  // URL, referrer, form value or delivery state into this request.
  function count(code){
    if(lastCount===code)return;
    lastCount=code;
    if(privacy()||preference().totals===false||document.prerendering)return;
    fetch('/_counts',{method:'POST',body:code,headers:{'Content-Type':'text/plain','X-Aaschi-Count':'1'},
      mode:'same-origin',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',
      redirect:'error',keepalive:true}).catch(()=>{});
  }
  let gaLast='',metaLast='',replayLast='',current=null;
  const send=(name,params)=>window.gtag('event',name,params);
  function track(name){
    if(!meta || !current || stopping || !cleanUrl())return;
    const id=crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
    window.fbq('track',name,{route_id:current.code,...(current.shop?{menu_id:current.shop}:{})},{eventID:id});
  }
  const emit=name=>{if(replay&&!stopping)window.clarity('event',name)};
  function startGA(){
    if(ga)return;
    const q=window.dataLayer=window.dataLayer||[];
    const gtag=window.gtag=function(){q.push(arguments)};
    // The Google tag is first created after an explicit Analytics choice.
    // Avoid broadcasting a later Google storage grant to the independent Clarity SDK.
    gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    gtag('set','send_page_view',false);
    gtag('set',{allow_google_signals:false,allow_ad_personalization_signals:false,ads_data_redaction:true});
    q.push({'gtm.start':Date.now(),event:'gtm.js'});
    ga=true;
    load('https://www.googletagmanager.com/gtm.js?id=GTM-PRD8LFM4');
  }
  function startMeta(){
    if(meta||window.fbq)return;
    const fbq=window.fbq=window._fbq=function(){
      if(fbq.callMethod)fbq.callMethod.apply(fbq,arguments);
      else fbq.queue.push(arguments);
    };
    fbq.push=fbq;fbq.loaded=true;fbq.version='2.0';fbq.queue=[];
    fbq('set','autoConfig',false,pixel);
    fbq('init',pixel);
    meta=true;
    load('https://connect.facebook.net/en_US/fbevents.js');
  }
  function startReplay(){
    if(replay||window.clarity||!publicReferrer||document.prerendering||privacy())return;
    // A pre-existing Clarity ID could opt the SDK into persistent tracking.
    try{if(/(?:^|;\s*)_cl(?:ck|sk)=/i.test(document.cookie||''))return}catch{return}
    const queue=window.clarity=function(){
      if(arguments[0]==='start'&&arguments[1]?.projectId==='zvej19te0k'){
        const cfg=arguments[1];
        arguments[1]={...cfg,track:false,cookies:[],content:false,unmask:[],fraud:false,
          mask:[...(cfg.mask||[]),'form','input','textarea','#cf-search','#no-results','#delivery-ui','#as-clarity-settings'],
          drop:[...(cfg.drop||[]),'q','text','fbclid','gclid','msclkid','address','lat','lng','phone','email']};
      }
      (queue.q ||= []).push(arguments);
    };
    queue('consentv2',{analytics_Storage:'denied',ad_Storage:'denied'});
    replay=true;
    load('https://www.clarity.ms/tag/zvej19te0k');
  }
  function removeCookies(names){
    // Blocking cookies must not interrupt the catalogue or delivery app.
    try{
      for(const name of document.cookie.split(';').map(c=>c.trim().split('=')[0])){
        if(!names.test(name))continue;
        for(const domain of ['','; Domain=aaschi.com','; Domain=www.aaschi.com'])
          document.cookie=name+'=; Max-Age=0; Path=/; Secure; SameSite=Lax'+domain;
      }
    }catch{}
  }
  function sync(){
    if(stopping)return;
    const p=preference();
    const stopGA=ga&&p.ga!==true,stopMeta=meta&&p.meta!==true,stopReplay=replay&&p.replay!==true;
    if(stopGA||stopMeta||stopReplay){
      stopping=true;
      if(stopGA){
        window['ga-disable-G-VTYZD6HGEP']=true;
        window.gtag('consent','update',{analytics_storage:'denied'});
      }
      if(stopMeta)window.fbq('consent','revoke');
      if(stopReplay){
        window.clarity('consentv2',{analytics_Storage:'denied',ad_Storage:'denied'});
        window.clarity('stop');
      }
    }
    if(p.ga!==true)removeCookies(/^_ga(?:_[a-z0-9]+)?$|^_gid$/i);
    if(p.meta!==true)removeCookies(/^_fb[pc]$/);
    removeCookies(/^_cl(ck|sk)$/i);
    try{sessionStorage.removeItem('_cltk')}catch{}
    if(stopping){location.reload();return}
    if(!safeEntry||!cleanUrl()||!current||document.prerendering)return;
    checked=true;
    if(p.ga===true)startGA();
    if(p.meta===true)startMeta();
    if(p.replay===true)startReplay();
    view();
  }
  function view(){
    if(!current||stopping||!cleanUrl()||privacy()||!safeEntry)return;
    const {code,label,shop}=current;
    if(ga&&gaLast!==code){
      // GTM's send_page_view is false. Enhanced Measurement owns subsequent history views.
      if(!gaLast)window.gtag('event','page_view');
      gaLast=code;
      send('aaschi_view',{route_id:code});
      if(shop)send('menu_view',{route_id:code,menu_id:shop});
    }
    if(meta&&metaLast!==code){
      metaLast=code;
      track('PageView');
    }
    if(replay&&replayLast!==code){
      replayLast=code;
      window.clarity('set','AaschiPage',label);
      window.clarity('set','AaschiRoute',code);
      emit('View'+label);
      if(shop)emit('OpenShopMenu');
      if(code.startsWith('blog_'))emit('OpenRecipe');
    }
  }
  document.addEventListener('aaschi:navigate',()=>{
    const {activePage:page,currentSection:part}=app.dataset;
    const code=toCode(part?page+'/'+part:page||'');
    if(!codes.has(code)||!Object.hasOwn(pages,page)){current=null;return}
    const shop=code.startsWith('portfolio_menu_')?code.slice('portfolio_menu_'.length):'';
    current={code,label:pages[page],shop:shops.includes(shop)?shop:''};
    count(code);
    if(!safeEntry||!cleanUrl())return;
    if(!checked)sync();else view();
  });
  document.addEventListener('prerenderingchange',()=>{
    if(!document.prerendering&&current){lastCount='';count(current.code);sync()}
  },{once:true});
  document.addEventListener('aaschi:preferences',sync);
  document.addEventListener('click',event=>{
    if(!current||stopping||privacy()||!cleanUrl()||(!ga&&!meta&&!replay))return;
    const button=event.target.closest?.('button,a');
    if(!button)return;
    if(button.id==='wa-draft'){
      const form=button.closest('form');
      if(!form?.querySelector('#items')?.value.trim()||!form.querySelector('#area')?.value.trim()||!form.checkValidity())return;
      track('Lead');
      if(ga)send('generate_lead',{method:'whatsapp',route_id:current.code});
      emit('WhatsAppDraftClick');
    }else if(button.matches('a[href]')&&button.protocol==='https:'&&['wa.me','m.me'].includes(button.hostname)){
      const wa=button.hostname==='wa.me';
      track('Contact');
      if(ga)send('contact',{method:wa?'whatsapp':'messenger',route_id:current.code,...(current.shop?{menu_id:current.shop}:{})});
      emit(!wa?'MessengerClick':button.matches('.c5-ask')?'AskProductPrice':'WhatsAppClick');
    }else if(button.id==='cf-find')emit('OpenSearch');
    else if(button.matches('[data-cat]'))emit('ChooseCategory');
  },true);
  sync();
})();
