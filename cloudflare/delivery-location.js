/* Route on the device. Private fields do not appear in URLs, element attributes or tracking events. */
(()=>{
  'use strict';
  const $=id=>document.getElementById(id), picker=$('delivery-picker');
  const english=()=>document.documentElement.lang==='en', t=(bn,en)=>english()?en:bn;
  const number=(n,places=0)=>n.toLocaleString(english()?'en-US':'bn-BD',{maximumFractionDigits:places});
  const km=m=>m<1000?number(m)+t(' মিটার',' m'):number(m/1000,m%1000>0&&m%1000<5?3:2)+t(' কিমি',' km');
  const coords=p=>R.gps(p).map(x=>x.toFixed(6)).join(', ');
  const local=['127.0.0.1','localhost'].includes(location.hostname);
  const query=$('dl-query'),results=$('dl-results'),selector=$('dl-shop'),address=$('dl-address');
  const key='aaschi-delivery-chakaria-v2';
  const empty=()=>({shop:'raj',pins:{},drop:null});
  const syncedAreas=new WeakMap();
  let state=empty(),data,roads,cfg,map,loadPending,draft,pricing,editing='home',gpsRequest=0,R;
  let manual=false,remembered=false,rulesPending;
  function restore(){
    const point=p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&Math.abs(v)<25000);
    const valid=v=>v?.drop&&typeof v.shop==='string'&&typeof v.drop.address==='string'&&v.drop.address.length<=120&&
      (v.drop.manual?v.drop.address.trim():point(v.drop.p))&&(!v.drop.name||Array.isArray(v.drop.name)&&v.drop.name.length===2&&v.drop.name.every(x=>typeof x==='string'))&&
      v.pins&&typeof v.pins==='object'&&Object.values(v.pins).every(point);
    try{
      const saved=JSON.parse(localStorage.getItem(key));
      if(saved?.until>Date.now()&&valid(saved.value)){state=saved.value;remembered=true;return}
      if(saved)localStorage.removeItem(key);
    }catch{}
    try{const tab=JSON.parse(sessionStorage.getItem(key));if(valid(tab))state=tab}catch{}
  }
  restore();
  const read=async url=>{const r=await fetch(url);if(!r.ok)throw Error('data');return r.json()};
  const rulesOnly=()=>rulesPending||=read('/assets/rates.json').then(r=>cfg=r).catch(err=>{rulesPending=null;throw err});
  const script=url=>new Promise((resolve,reject)=>{
    const s=document.createElement('script');s.src=url;s.onload=resolve;
    s.onerror=()=>{s.remove();reject(Error('map'))};document.head.append(s);
  });
  function ready(){
    if(loadPending)return loadPending;
    loadPending=Promise.all([rulesOnly(),read('/assets/chakaria.json'),
      window.AaschiRoads||script('/assets/roads.js'),window.createDeliveryMap||script('/assets/map.js')]).then(([rules,carto])=>{
      R=window.AaschiRoads;
      cfg=rules;data=carto;
      for(const [bn,en,lat,lon] of Object.values(cfg.landmarks||{}))data.labels.push([bn,en,...R.project(lat,lon),1]);
      const names=new Set(cfg.shops.map(row=>row[2]));
      data.labels=data.labels.filter(row=>!names.has(row[1]));
      for(const [,bn,en,lat,lon] of cfg.shops){
        if(Number.isFinite(lat)&&Number.isFinite(lon))data.labels.push([bn,en,...R.project(lat,lon),0]);
      }
      roads=R.build(data);
      if(!getShop(state.shop))state.shop=cfg.shops[0][0];
      map=window.createDeliveryMap($('dl-canvas'),data,p=>choose(p,null,false),t);
    }).catch(e=>{loadPending=null;throw e});
    return loadPending
  }
  const getShop=id=>cfg?.shops.find(s=>s[0]===id);
  function origin(s){
    const store=getShop(s.shop),landmark=cfg.landmarks?.[cfg.places?.[s.shop]?.landmark];
    if(landmark&&!s.pins[s.shop])return R.project(landmark[2],landmark[3]);
    return s.pins[s.shop]||(Number.isFinite(store?.[3])&&Number.isFinite(store?.[4])?R.project(store[3],store[4]):null);
  }
  const shopName=id=>{const r=getShop(id);return r?t(r[1],r[2]):''};
  const closed=id=>!!cfg?.places?.[id]?.temporarilyClosed;
  const temporary=id=>getShop(id)?.[5]==='temporary';
  function routeQuote(s,p){
    const r=R.quote(roads,origin(s),p,cfg);
    if(!r.reason&&(temporary(s.shop)||s.pins[s.shop]||getShop(s.shop)?.[5]==='manual'))r.fee=null;
    return r;
  }
  const optionLabel=id=>shopName(id)+(closed(id)?t(' · খোঁজ নিন',' · Check opening'):
    temporary(id)?t(' · অস্থায়ী পিন',' · Approx. pickup'):getShop(id)?.[3]===null&&!draft.pins[id]?t(' · পিন বাকি',' · No pin'):'');
  const dropName=d=>d?.name?t(...d.name):t('ম্যাপে বাছাই করা ঠিকানা','Pinned address');
  const addressOf=d=>d?.address||dropName(d);
  const sample=()=>!cfg?.approved&&local;
  const feeLabel=()=>sample()?t('নমুনা চার্জ','Sample fee'):t('ডেলিভারি চার্জ','Delivery fee');
  const price=r=>r.fee==null?t('জেনে নিন','Ask shop'):'৳'+number(r.fee);
  const eta=r=>r.eta.map(n=>number(n)).join('–')+t(' মিনিট',' min');
  function labelAll(){
    for(const node of $('delivery-ui').querySelectorAll('[data-bn]'))node.textContent=t(node.dataset.bn,node.dataset.en);
    $('location-kicker').textContent=t('ডেলিভারি লোকেশন','Deliver to');
    $('location-now').textContent=state.drop?addressOf(state.drop):t('ঠিকানা বেছে নিন','Choose address');
    $('delivery-trigger').title=t('ডেলিভারি চার্জ দেখুন','Check delivery fee');
    $('dl-method').setAttribute('aria-label',t('ঠিকানা দেওয়ার পদ্ধতি','Address method'));
    for(const node of document.querySelectorAll('#delivery-ui [data-close]'))node.setAttribute('aria-label',t('বন্ধ করুন','Close'));
    for(const [id,bn,en] of [['dl-in','বড় করুন','Zoom in'],['dl-out','ছোট করুন','Zoom out'],['dl-fit','পুরো পথ দেখুন','Fit route']])$(id).setAttribute('aria-label',t(bn,en));
  }
  function setupOptions(){
    selector.replaceChildren(...cfg.shops.map(([id])=>new Option(optionLabel(id),id)));
    selector.value=draft.shop;
    $('dl-region').textContent=t(...cfg.area.name)+(local?t(' · লোকাল প্রিভিউ',' · Local preview'):'');
    $('dl-fee-label').textContent=feeLabel();
    let n=0;
    $('dl-rates').replaceChildren(...cfg.tiers.map(([limit,cost])=>{
      let cell=document.createElement('span');
      cell.textContent=number(n/1000,3)+'–'+number(limit/1000,3)+t(' কিমি',' km')+' · ৳'+number(cost);
      n=limit;return cell
    }));
  }
  function cancelGps(){
    gpsRequest++;$('dl-locate').disabled=false;$('dl-message').textContent='';
  }
  function clearResults(){results.hidden=true;results.replaceChildren()}
  function mode(next){
    cancelGps();editing=next;query.value='';clearResults();
    renderMode();
  }
  function renderMode(){
    const shop=editing==='shop';
    $('dl-method').hidden=shop;
    $('dl-manual-mode').setAttribute('aria-pressed',String(manual));
    $('dl-pin-mode').setAttribute('aria-pressed',String(!manual));
    picker.classList.toggle('is-manual',manual);
    $('dl-mapcol').hidden=$('dl-search-box').hidden=manual;
    $('dl-address-box').hidden=$('dl-save').hidden=shop;
    $('dl-manual-note').hidden=!manual;
    $('dl-destination').hidden=manual||shop;
    $('dl-label').textContent=shop?t('দোকানের ঠিকানা','Shop location'):t('ডেলিভারির ঠিকানা','Delivery location');
    $('dl-address-label').textContent=manual?t('সম্পূর্ণ ঠিকানা','Full address'):t('বাড়ি, রোড বা নির্দেশনা (ঐচ্ছিক)','House, road or instructions (optional)');
    address.placeholder=t('এলাকা, রাস্তা, বাড়ি বা ল্যান্ডমার্ক','Area, street, house or landmark');
    $('dl-edit').hidden=manual;
    $('dl-edit').textContent=shop?t('বাসার পিন বাছুন','Set home pin'):t('দোকানের পিন বদলান','Edit pickup pin');
    $('dl-map').classList.toggle('editing-shop',shop);
    $('dl-locate').hidden=shop||manual;
    query.placeholder=t('জায়গা খুঁজুন বা স্থানাঙ্ক দিন','Search or paste coordinates');
    $('dl-map-help').textContent=shop?t('দোকান যেখানে, ম্যাপে সেখানে চাপুন।','Tap the map to set the pickup.'):t('বাসার জায়গায় চাপুন। ম্যাপ সরাতে টানুন।','Tap to place the home pin. Drag to pan.');
    $('dl-canvas').setAttribute('aria-label',$('dl-map-help').textContent+t(' তীরচিহ্নের কী দিয়ে সরান, Enter দিয়ে পিন বসান।',' Use arrow keys to move, Enter to drop a pin.'));
  }
  function draw(refit=true){
    const a=origin(draft),d=manual?null:draft.drop,p=d?.p,custom=!!draft.pins[draft.shop];
    const source=getShop(draft.shop)[5],place=cfg.places?.[draft.shop];
    const warning=$('dl-warning'),apply=$('dl-apply');
    const link=$('dl-listing'),notice=$('dl-status');
    link.hidden=custom||!place?.url;
    if(link.hidden)link.removeAttribute('href');
    else{
      link.href=place.url;
      link.title=shopName(draft.shop)+' · '+place.code;
      link.setAttribute('aria-label',shopName(draft.shop)+t(' Google Maps-এ দেখুন',' on Google Maps'));
    }
    notice.hidden=!closed(draft.shop);
    notice.textContent=notice.hidden?'':t('সাময়িকভাবে বন্ধ থাকার তথ্য আছে। অর্ডারের আগে খোলা আছে কি না জেনে নিন।','Reported temporarily closed. Please check before ordering.');
    $('dl-origin-note').textContent=custom?t('আপনার বাছাই করা পিন','Your pickup pin'):
      temporary(draft.shop)?t('অস্থায়ী পিন · ','Temporary pin · ')+t(...cfg.landmarks[place.landmark].slice(0,2)):
      place?.address?t(...place.address):
      source==='pending'?t('দোকানের পিন নিশ্চিত হয়নি।','Pickup not yet confirmed.'):t('দোকানের পিন বসান','Place a pickup pin');
    selector.selectedOptions[0].textContent=optionLabel(draft.shop);
    $('dl-reset').hidden=!custom||manual;
    $('dl-demo').hidden=!local||!!d?.demo;
    $('dl-home').textContent=d?dropName(d):t('ঠিকানা বাছুন','Select an address');
    $('dl-coords').textContent=p?(d.demo?t('নমুনা ঠিকানা · ','Example · '):'')+coords(p):'';
    const r=pricing=manual?{reason:'manual'}:routeQuote(draft,p);
    $('dl-length').textContent=Number.isFinite(r.meters)?km(r.meters):'—';
    $('dl-price').textContent=r.reason?'—':price(r);
    $('dl-eta').textContent=r.reason?'—':eta(r);
    const why={
      missing:!a?t('দোকানের পিন নেই। ঠিকানা লিখে চার্জ জেনে নিতে পারবেন।','No pickup pin. Type an address to request a quote.'):t('চার্জ দেখতে গন্তব্য বাছুন।','Choose a destination to see your estimate.'),
      outside:t('এই ঠিকানাটি চকরিয়ার ম্যাপের বাইরে। অন্য ঠিকানা বেছে নিন।','Outside our Chakaria map. Choose a different address.'),
      zone:t('দুঃখিত, এখানে এখনও ডেলিভারি নেই। অন্য ঠিকানা বাছুন।','Sorry, we don’t deliver here yet. Try another address.'),
      limit:t('এখানে এখন ডেলিভারি নেই। এই দোকান থেকে সর্বোচ্চ ','Outside delivery range. The limit from this shop is ')+km(cfg.area.maxMeters||0)+t('। কাছের দোকান বাছুন।','. Try a closer shop.'),
      unsnapped:t('কাছে রাস্তা পাওয়া যায়নি। রাস্তার কাছে পিন দিন বা ঠিকানা লিখুন।','No nearby mapped road. Adjust your pin or type the address.'),
      noRoute:t('সংযুক্ত রাস্তা মেলেনি। পিন সরান বা ঠিকানা লিখুন।','No connected route. Adjust a pin or type your address.')
    };
    warning.textContent=why[r.reason]||(!r.reason&&r.fee==null?t('চূড়ান্ত চার্জ WhatsApp-এ জেনে নিন।','Confirm the fee on WhatsApp.'):'');
    if(!r.reason&&temporary(draft.shop))warning.textContent=t('দোকানের সঠিক পিন এখনও নিশ্চিত নয়। দূরত্ব ও সময় আনুমানিক। চার্জ জেনে নিন।','Estimated from a temporary pickup. Confirm the delivery fee.');
    else if(!r.reason&&r.meters>cfg.tiers.at(-1)?.[0])warning.textContent=km(cfg.tiers.at(-1)[0])+t(' এর বেশি। চার্জ সরাসরি জেনে নিন।',' exceeded. Ask us for the fee.');
    warning.classList.toggle('dl-alert',['outside','zone','limit','unsnapped','noRoute'].includes(r.reason));
    if(editing==='shop'&&a)warning.textContent=t('দোকানের পিন · ','Pickup · ')+coords(a)+(warning.textContent?' · '+warning.textContent:'');
    apply.disabled=manual?!address.value.trim():!!r.reason||editing==='shop';
    apply.textContent=editing==='shop'?t('দোকানের পিন বাছুন','Set pickup pin'):d?.demo?t('নমুনা ঠিকানা ব্যবহার করুন','Use demo address'):t('এই ঠিকানা রাখুন','Use this address');
    if(manual)return;
    if(r.reason==='outside')map(a&&roads.route(a,a).reason!=='outside'?a:null,null,r,editing,true);
    else map(a,p,r,editing,refit);
  }
  function choose(p,name,refit=true,accuracy){
    cancelGps();query.value='';clearResults();
    if(editing==='shop'){draft.pins[draft.shop]=p;mode('home')}
    else draft.drop={p,name,accuracy};
    draw(refit);
    if(accuracy)$('dl-message').textContent=t('GPS নির্ভুলতা প্রায় ±','GPS accuracy ±')+km(Math.round(accuracy))+t('। পিন মিলিয়ে নিন।','. Check the pin.');
  }
  function contextShop(){
    const app=$('as-app'),section=app?.dataset.currentSection||'';
    if(app?.dataset.activePage==='portfolio'&&section.startsWith('menu-'))return section.slice(5);
    if(app?.dataset.activePage==='products')return $('shop')?.value;
  }
  let openVersion=0;
  async function open(id){
    if(picker.open)return;
    const version=++openVersion;
    if($('as-menu-btn').getAttribute('aria-expanded')==='true')$('as-menu-btn').click();
    picker.classList.add('dl-loading');$('dl-message').textContent=t('ম্যাপ খুলছে…','Opening map…');
    $('dl-apply').disabled=true;$('dl-clear').hidden=!state.drop;
    $('dl-info').open=false;picker.showModal();picker.scrollTop=0;
    try{await ready()}catch{
      $('dl-message').textContent=t('ম্যাপ খোলা যায়নি। অর্ডার ফর্মে ঠিকানা লিখে অর্ডার করতে পারবেন।','Map unavailable. Enter your address on the order form.');return
    }
    if(!picker.open||openVersion!==version)return;
    draft=structuredClone(state);
    const preferred=id||contextShop();
    if(getShop(preferred))draft.shop=preferred;
    if(!getShop(draft.shop))draft.shop=cfg.shops[0][0];
    manual=!!draft.drop?.manual;
    address.value=draft.drop?.address||'';
    if(manual)draft.drop=null;
    $('dl-remember').checked=remembered;
    setupOptions();mode('home');picker.classList.remove('dl-loading');
    draw();
  }
  function setManual(value){
    manual=value;mode('home');draw();
    if(value)address.focus({preventScroll:true});
  }
  $('dl-pin-mode').onclick=()=>setManual(false);
  $('dl-manual-mode').onclick=()=>setManual(true);
  address.oninput=()=>{if(manual)$('dl-apply').disabled=!address.value.trim()};
  address.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('dl-apply').click()}};
  selector.onchange=()=>{draft.shop=selector.value;mode('home');draw()};
  $('dl-edit').onclick=()=>{mode(editing==='home'?'shop':'home');draw()};
  $('dl-reset').onclick=()=>{delete draft.pins[draft.shop];mode('home');draw()};
  $('dl-demo').onclick=()=>{
    if(!local)return;
    const l=data.labels.find(row=>row[1]==='Zidda Bazar Bus Stand');
    if(l){mode('home');address.value='';draft.drop={p:l.slice(2,4),name:l.slice(0,2),demo:true};draw()}
  };
  const normalize=s=>s.toLowerCase().normalize('NFC').replace(/[\s\u200c\u200d]/g,'').replace(/ী/g,'ি').replace(/ূ/g,'ু');
  function suggest(){
    if(!data)return;
    const raw=query.value.trim().replace(/[০-৯]/g,a=>'০১২৩৪৫৬৭৮৯'.indexOf(a));
    // In a Maps place link the @ pair can point at the previous camera centre.
    const parsed=raw.match(/!3d(-?\d{1,2}(?:\.\d+)?)!4d(-?\d{1,3}(?:\.\d+)?)(?=[!?#&/]|$)/i)||
      raw.match(/^(?:.*?[?&](?:q|query)=)?(-?\d{1,2}(?:\.\d+)?)(?:\s*,\s*|%2c|\s+)(-?\d{1,3}(?:\.\d+)?)(?:[,?&#/].*)?$/i);
    clearResults();
    function add(name,p,title){
      let btn=document.createElement('button');btn.type='button';btn.textContent=title;
      if(name){
        let sub=document.createElement('small');
        sub.textContent=coords(p);btn.append(sub);
      }
      btn.onclick=()=>{choose(p,name);$('dl-canvas').focus({preventScroll:true})};
      results.append(btn);
    }
    if(parsed&&Math.abs(+parsed[1])<90&&Math.abs(+parsed[2])<=180){
      const p=R.project(+parsed[1],+parsed[2]);add(null,p,coords(p));
    }else{
      const q=normalize(raw);
      let matches=data.labels.filter(l=>normalize(l[0]+' '+l[1]).includes(q));
      const rank=l=>Math.min(...l.slice(0,2).map(n=>normalize(n)===q?0:normalize(n).startsWith(q)?1:2));
      matches.sort((a,b)=>rank(a)-rank(b));
      if(!q)matches=['Zidda Bazar Bus Stand','Chakaria Shopping Complex','Chakaria Grammar School','Chakaria Upazila Health Complex'].map(n=>data.labels.find(l=>l[1]===n)).filter(Boolean);
      for(const l of matches.slice(0,8))add(l.slice(0,2),l.slice(2,4),t(l[0],l[1]));
    }
    if(!results.childElementCount)results.textContent=t('মেলেনি। ম্যাপে চাপুন অথবা ‘ঠিকানা লিখুন’ বেছে নিন।','No match. Tap the map or choose “Type address”.');
    results.hidden=false;
  }
  query.onfocus=query.oninput=suggest;
  query.onkeydown=e=>{
    if(e.key==='ArrowDown'){e.preventDefault();results.querySelector('button')?.focus()}
    if(e.key==='Enter'){e.preventDefault();results.querySelector('button')?.click()}
  };
  results.onkeydown=e=>{
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();
      (e.key==='ArrowDown'?e.target.nextElementSibling:e.target.previousElementSibling)?.focus()
    }
  };
  picker.addEventListener('keydown',e=>{if(e.key==='Escape'&&!results.hidden){e.preventDefault();clearResults()}});
  for(const kind of ['pointerdown','focusin'])picker.addEventListener(kind,e=>{if(!e.target.closest('.dl-search'))clearResults()});
  $('dl-locate').onclick=()=>{
    const id=++gpsRequest;
    $('dl-locate').disabled=true;$('dl-message').textContent=t('লোকেশন খুঁজছি…','Finding location…');
    const error=()=>{
      if(id!==gpsRequest)return;
      cancelGps();$('dl-message').textContent=t('লোকেশন পাওয়া যায়নি। নাম খুঁজুন বা ম্যাপে পিন বসান।','Location unavailable. Search or place a pin.');
    };
    if(!navigator.geolocation)return error();
    navigator.geolocation.getCurrentPosition(({coords:c})=>{
      if(id!==gpsRequest||!picker.open)return;
      const p=R.project(c.latitude,c.longitude);
      if(roads.route(origin(draft),p).reason==='outside'){
        cancelGps();$('dl-message').textContent=t('আপনার অবস্থান চকরিয়ার ম্যাপের বাইরে। ম্যাপে ঠিকানা বাছুন।','Outside this map. Select an address on the map.');return
      }
      choose(p,['বর্তমান লোকেশন','Current location'],true,c.accuracy)
    },error,{enableHighAccuracy:true,maximumAge:15000,timeout:11000})
  };
  function quoteFor(id){
    if(!state.drop?.p||!roads)return null;
    const temp={...state,shop:getShop(id)?id:state.shop};
    const r=routeQuote(temp,temp.drop.p);
    if(r.reason)return null;
    const note=temporary(temp.shop)?t(' · অস্থায়ী পিন',' · Temporary pin'):closed(temp.shop)?t(' · আগে খোলা আছে কি না জেনে নিন',' · Check opening status'):'';
    return {r,id:temp.shop,label:shopName(temp.shop)+' · '+km(r.meters)+' · '+price(r)+' · '+eta(r)+note}
  }
  const prefix=()=>sample()?t('নমুনা · ','Sample · '):'';
  function refresh(){
    labelAll();
    const focusQuote=quoteFor(contextShop());
    if(focusQuote)$('location-kicker').textContent=prefix()+km(focusQuote.r.meters)+' · '+price(focusQuote.r);
    const form=$('order-form');
    if(form&&!$('dl-order')){
      let holder=document.createElement('div');holder.id='dl-order';
      holder.dataset.clarityMask='true';
      form.querySelector('#area').parentNode.after(holder);
      holder.innerHTML='<button type="button" data-delivery-open="" class="dl-inline" aria-haspopup="dialog"></button>';
    }
    if(form){
      const q=quoteFor(state.shop),area=$('area');
      form.querySelector('.hint').textContent=t('শেয়ার করার আগে ঠিকানা, পিন ও চার্জ দেখে নিন।','Review the address, pin and fee before sharing.');
      $('wa-draft').firstChild.nodeValue=t('অর্ডারের খসড়া দেখুন ','Review order ');
      if(!area.value||area.value===syncedAreas.get(area)){
        area.value=state.drop?addressOf(state.drop):'';syncedAreas.set(area,area.value);
        area.dispatchEvent(new Event('input',{bubbles:true}));
      }
      const update=()=>{
        const same=state.drop&&area.value.trim()===addressOf(state.drop);
        $('dl-order').firstElementChild.textContent=same&&q?prefix()+q.label+'  ↗':t('ম্যাপে ডেলিভারি চার্জ দেখুন ↗','Check delivery fee on map ↗');
      };
      area.oninput=update;update();
    }
    const app=$('as-app'),page=app.dataset.activePage,shop=contextShop();
    const book=page==='portfolio'&&shop?$('menu-'+shop)?.querySelector('header'):null;
    const target=book||(page==='products'?$('product-tools'):null);
    if(target){
      let btn=target.querySelector('.dl-estimate');
      if(!btn){
        btn=document.createElement('button');btn.type='button';btn.className='dl-inline dl-estimate';btn.setAttribute('aria-haspopup','dialog');btn.dataset.clarityMask='true';target.append(btn);
      }
      const use=getShop(shop)?shop:state.shop;
      btn.dataset.deliveryOpen=shop||'';
      const q=quoteFor(use);
      const missing=getShop(use)?.[3]===null&&!state.pins[use];
      btn.textContent=q?prefix()+q.label+' ↗':missing?t('দোকানের পিন দিন ↗','Set pickup pin ↗'):t('ডেলিভারি চার্জ দেখুন ↗','Check delivery fee ↗');
    }
  }
  function persist(next){
    const keep=!!next.drop&&$('dl-remember').checked;
    try{
      if(keep)localStorage.setItem(key,JSON.stringify({value:next,until:Date.now()+30*86400000}));
      else localStorage.removeItem(key);
    }catch{
      if(keep||remembered){
        $('dl-message').textContent=keep?t('সংরক্ষণ করা যায়নি। টিক তুলে শুধু এই ট্যাবে ব্যবহার করুন।','Could not save. Uncheck to use in this tab.'):t('ডিভাইসের সেভ করা ঠিকানা মুছতে ব্রাউজারের সাইট ডেটা পরিষ্কার করুন।','Clear site data to remove the saved address.');
        return
      }
    }
    state=next;remembered=keep;
    try{
      if(state.drop&&!remembered)sessionStorage.setItem(key,JSON.stringify(state));
      else sessionStorage.removeItem(key)
    }catch{}
    if($('area')&&state.drop)syncedAreas.set($('area'),$('area').value);
    picker.close();refresh()
  }
  $('dl-apply').onclick=()=>{
    if(!draft||editing!=='home'||(manual?!address.value.trim():pricing.reason))return;
    const next=structuredClone(draft);
    if(manual)next.drop={manual:true};
    next.drop.address=address.value.trim();
    persist(next)
  };
  $('dl-clear').onclick=()=>persist(empty());
  window.addEventListener('storage',e=>{
    if(e.key!==key||!remembered)return;
    state=empty();remembered=false;restore();
    if(picker.open)picker.close();
    if($('dl-draft').open)$('dl-draft').close();
    refresh()
  });
  document.addEventListener('click',e=>{
    const button=e.target.closest('[data-delivery-open]');
    if(button)open(button.dataset.deliveryOpen);
    if(e.target.closest('[data-close]'))e.target.closest('dialog').close();
    if(e.target.closest('#c4-clear,#filters button'))requestAnimationFrame(refresh);
  });
  document.addEventListener('change',e=>{if(e.target.id==='shop')refresh()});
  picker.addEventListener('close',()=>{
    if(picker.open)return;
    cancelGps();clearResults();query.value='';address.value='';draft=null;pricing=null;
    $('dl-coords').textContent='';$('dl-home').textContent='';
    if(map)map(null,null,null,'home',false);
  });
  function refreshPage(){
    refresh();
    if(!state.drop||roads)return;
    const view=$('as-app')?.dataset.activePage;
    if(state.drop.p&&['products','portfolio','order'].includes(view))ready().then(refresh).catch(()=>{});
    else if(view==='order'&&!cfg)rulesOnly().then(refresh).catch(()=>{});
  }
  document.addEventListener('aaschi:navigate',refreshPage);
  document.addEventListener('aaschi:lang',()=>{
    refresh();
    if(picker.open&&draft){
      setupOptions();renderMode();draw(false);
      if(!results.hidden)suggest();
    }
  });
  window.AaschiDelivery={review(url){
    const original=new URL(url),share=$('dl-share'),details=$('dl-details');
    if(original.origin!=='https://wa.me'||original.pathname!=='/8801615231019')return;
    const area=$('area').value.trim(),items=$('items').value.trim();
    const same=state.drop&&area===addressOf(state.drop);
    const q=same?quoteFor(state.shop):null;
    const send=$('dl-send');
    const message=new URL(original.pathname,original.origin);
    send.href=message.href;
    send.onclick=e=>{e.preventDefault();window.open(message.href,'_blank','noopener,noreferrer')};
    $('dl-include').hidden=!q;share.checked=false;details.checked=false;
    const render=()=>{
      share.disabled=!details.checked;
      if(!details.checked)share.checked=false;
      let body=t('আসসালামু আলাইকুম। আমার লাগবে ','Assalamu Alaikum. I need ')+items;
      if(details.checked){
        body+='\n'+t('ঠিকানা','Address')+' · '+area;
        if(same&&getShop(state.shop))body+='\n'+t('দোকান','Pickup')+' · '+shopName(state.shop);
        if(q){
          if(temporary(q.id))body+='\n'+t('অস্থায়ী পিন থেকে আনুমানিক দূরত্ব','Estimated from a temporary pickup');
          if(state.drop.demo)body+='\n'+t('নমুনা ঠিকানা','Example location');
          body+='\n'+feeLabel()+' · '+km(q.r.meters)+' · '+price(q.r)+' · '+eta(q.r);
          if(closed(q.id))body+='\n'+t('দোকানটি এখন খোলা আছে কি না জানাবেন।','Please confirm whether this shop is open.');
          if(share.checked)body+='\nhttps://www.google.com/maps/search/?api=1&query='+coords(state.drop.p).replace(' ','');
        }
      }
      body+='\n'+t('দাম ও ডেলিভারি চার্জ জানাবেন।','Please confirm the price and delivery fee.');
      $('dl-body').textContent=body;message.searchParams.set('text',body);
    };
    details.onchange=share.onchange=render;render();$('dl-draft').showModal();
  }};
  $('dl-draft').onclose=()=>{
    $('dl-body').textContent='';$('dl-send').onclick=null;$('dl-send').removeAttribute('href');
    $('dl-details').onchange=$('dl-share').onchange=null;
  };
  refreshPage();
  if(new URLSearchParams(location.search).get('delivery')==='1')open();
})();
