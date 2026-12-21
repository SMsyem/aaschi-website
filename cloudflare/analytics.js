// Keep refusals from prior releases. Never convert a legacy
// choice into permission for Clarity cookies, or modify delivery storage.
function aaschiMeasurementBlocked(service) {
  if (window !== window.top || navigator.globalPrivacyControl === true || navigator.doNotTrack === '1') return true;
  if ([...new URLSearchParams(location.search).keys()].some(k =>
      !/^(utm_(source|medium|campaign|term|content|id)|gclid|fbclid|msclkid)$/i.test(k))) return true;
  if (location.hash && !/^#page-[a-z-]+(\/[a-z0-9-]+)?$/i.test(location.hash)) return true;
  try {
    if (localStorage.getItem('aaschi-no-counts') === '1') return true;
    const saved = JSON.parse(localStorage.getItem('aaschi-choices-v2'));
    return !!(saved && saved.until > Date.now() && (saved.totals === false || saved[service] === false));
  } catch { return true; }
}

// Run the existing stream and pixel on Aaschi's canonical production domain only.
(() => {
  if (location.origin !== 'https://www.aaschi.com') return;
  const google = !aaschiMeasurementBlocked('ga');
  const meta = !aaschiMeasurementBlocked('meta');
  if (!google && !meta) return;
  const container='GTM-PRD8LFM4', pixel='1155788390519926';
  const load=src=>{
    const script=document.createElement('script');
    script.async=true;
    script.fetchPriority='low';
    script.src=src;
    document.head.append(script);
  };
  const gtag=function(){if(google)window.dataLayer.push(arguments)};
  if (google) {
    window.dataLayer=window.dataLayer||[];
    window.gtag=gtag;
    gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    // Send a single opening hit. Enhanced measurement handles subsequent history changes.
    gtag('set','send_page_view',false);
    gtag('set',{allow_google_signals:false,allow_ad_personalization_signals:false});
    // One initialization tag in GTM owns the G-VTYZD6HGEP configuration.
    window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});
    gtag('event','page_view');
    load('https://www.googletagmanager.com/gtm.js?id='+container);
  }
  if(meta && !window.fbq){
    const fbq=window.fbq=window._fbq=function(){
      if(fbq.callMethod)fbq.callMethod.apply(fbq,arguments);
      else fbq.queue.push(arguments);
    };
    fbq.push=fbq;fbq.loaded=true;fbq.version='2.0';fbq.queue=[];

    fbq('set','autoConfig',false,pixel);
    fbq('init',pixel);
    load('https://connect.facebook.net/en_US/fbevents.js');
  }
  const track=name=>{try{
    if(!meta)return;
    if(window.crypto?.randomUUID)window.fbq('track',name,{}, {eventID:crypto.randomUUID()});
    else window.fbq('track',name);
  }catch{}};
  let previous;
  document.addEventListener('aaschi:navigate',({detail})=>{
    const key=detail.page+'/'+(detail.section||'');
    if(key===previous)return;
    previous=key;
    track('PageView');
  });
  document.addEventListener('click',event=>{
    const draft=event.target.closest?.('#wa-draft');
    if(draft) {
      const form=draft.closest('form');
      if(!form?.querySelector('#items')?.value.trim() || !form.querySelector('#area')?.value.trim() || !form.checkValidity())return;
      track('Lead');
      gtag('event','generate_lead',{method:'whatsapp'});
      return;
    }
    const link=event.target.closest?.('a[href]');
    if(!link||!/^https:\/\/(wa\.me|m\.me)\//.test(link.href))return;
    track('Contact');
    gtag('event','contact',{method:link.hostname==='wa.me'?'whatsapp':'messenger'});
  },true);
})();
