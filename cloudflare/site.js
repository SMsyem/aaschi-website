// Retain the existing PageView, Contact and Lead handlers without sending any analytics.
(() => {
  const emit=(provider,name)=>document.dispatchEvent(new CustomEvent('aaschi:preview-event',
    {detail:{provider,name,page:document.getElementById('as-app').dataset.activePage||document.getElementById('as-app').dataset.entry}}));
  window.fbq=(mode,name)=>{if(mode==='track')emit('Meta',name)};
  window.fbq('track','PageView');
  let previous;
  document.addEventListener('aaschi:navigate',({detail})=>{
    if(detail.page!==previous){
      previous=detail.page;
      emit('GA4','page_view');
    }
  });
})();

;
(()=>{const e={home:["home","WebPage","আসছি হোম ডেলিভারি","পছন্দের রেস্টুরেন্টের খাবার বা ঘরের বাজার পৌঁছে দিই আপনার ঠিকানায়। কী লাগবে আর কোন এলাকায়, হোয়াটসঅ্যাপে জানিয়ে দাম ও ডেলিভারি খরচ জেনে নিন।","Aaschi Home Delivery","Order restaurant meals or groceries for home delivery. Message Aaschi on WhatsApp with your list and area to check prices and delivery fees."],about:["about","AboutPage","আমাদের কথা ও সহযোগী দোকান | আসছি","আসছির সঙ্গে কোন কোন রেস্টুরেন্ট, বেকারি ও মুদি দোকান যুক্ত আছে দেখুন। আমরা কীভাবে অর্ডার নিই আর দোকান থেকে খাবার ও বাজার পৌঁছে দিই, জেনে নিন।","Our story and partner shops | Aaschi","Meet our partner restaurants, bakeries and grocery shops. Learn what happens from the time you send your order to the moment we deliver it."],products:["products","CollectionPage","রেস্টুরেন্টের খাবার ও বাজারের পণ্য | আসছি","চাল, ডাল, সবজি, মাছ, মাংস থেকে শুরু করে বিরিয়ানি, বার্গার আর মিষ্টি। নাম লিখে বা বিভাগ ধরে খুঁজুন। পছন্দের পণ্যের আজকের দাম জানতে মেসেজ দিন।","Groceries, fish, meat and restaurant food | Aaschi","Find rice, vegetables, fish, meat, biryani, burgers and sweets by name or category. Message Aaschi to check today’s prices and availability."],services:["services","WebPage","খাবার ও বাজারের ডেলিভারি সেবা | আসছি","দুপুরের খাবার বা সপ্তাহের বাজার কীভাবে অর্ডার করবেন দেখে নিন। আপনার এলাকায় ডেলিভারি হবে কি না, কত সময় লাগবে আর খরচ কত হবে জেনে নিন।","Food and grocery delivery services | Aaschi","Learn how to order lunch or your weekly groceries and how to check delivery coverage, timing and fees for your area."],order:["order-contact","ContactPage","অর্ডার ও যোগাযোগ | আসছি","কী লাগবে, কতটুকু আর কোন এলাকায় পৌঁছে দেব লিখে পাঠান। অর্ডার করতে ০১৬১৫২৩১০১৯ নম্বরে হোয়াটসঅ্যাপ করুন অথবা ফেসবুকে আসছিকে মেসেজ দিন।","Order food and groceries or contact us | Aaschi","Send your shopping list, quantities and area to Aaschi. Order on WhatsApp at 01615231019 or contact us on Facebook Messenger."],blog:["recipe","CollectionPage","ঘরোয়া রান্নার ছয়টি রেসিপি | আসছির রান্নাঘর","সবজি নুডলস, রসুন ফোড়নের ডাল, ডিমের ঝোল, পুডিং, রসুন ভর্তা আর আদা দুধ চা। ছয়টি রেসিপিতে উপকরণের পরিমাণ, রান্নার সময় ও ধাপে ধাপে রান্নার পদ্ধতি দেখুন।","Six easy recipes for home cooking | Aaschi","Find ingredients, cooking times and steps for vegetable noodles, lentils, egg curry, caramel pudding, garlic bhorta and ginger milk tea."],policies:["about/policies","WebPage","অর্ডার বাতিল, পণ্য ও টাকা ফেরতের নিয়ম | আসছি","অর্ডার কখন নিশ্চিত হয়, কীভাবে বদলাবেন বা বাতিল করবেন, ভুল পণ্য পেলে কী করবেন আর টাকা ফেরত কীভাবে চাইবেন, দেখে নিন।","Cancellations, returns and refunds | Aaschi","Read the terms for confirming, changing and cancelling orders, what to do about an incorrect item and how to request a refund."],portfolio:["about","CollectionPage","সহযোগী দোকান ও রেস্টুরেন্টের মেনু | আসছি","রাজভবন, বার্গারইট আর ফ্রুট ক্যাফেসহ আমাদের সহযোগী দোকানগুলোর মেনু দেখুন। কোন দোকানের কোন খাবার লাগবে জানিয়ে দাম জেনে নিন।","Partner shops and restaurant menus | Aaschi","Browse partner menus including Rajbhaban, Burgerit and Fruit Cafe. Tell us the shop and dish to ask about today’s prices."]},a=e=>document.querySelector(e),t=a('[data-as-seo="graph"]'),r=JSON.parse(t.textContent),[o,n,i]=r["@graph"],s=(e,t)=>{a("meta["+(e.startsWith("og:")?"property":"name")+'="'+e+'"]').content=t};function c(e,a){const t=document.createElement(a);"div"===a&&(t.className="as-section-heading",t.setAttribute("role","heading"),t.setAttribute("aria-level","2")),t.append(...e.childNodes),e.replaceWith(t)}function d(){const d=a("#as-app"),l=d.dataset.activePage||d.dataset.entry,g=a("#page-"+l);if(!e[l]||!g)return;const u=g.querySelector(".as-section-heading");if(u){const e=d.querySelector("h1");e&&c(e,"div"),c(u,"h1")}const h="en"===document.documentElement.lang,p=e[l],m="https://www.aaschi.com/"+p[0],y=p[h?4:2],b=p[h?5:3],f=g.querySelector('img:not([aria-hidden="true"])'),v=f?"https://raw.githubusercontent.com/SMsyem/aaschi-website/main/images/"+(f.dataset.src||f.getAttribute("src")).split("images/").pop():o.logo,w=f?.alt||n.name;document.title=y,a('link[rel="canonical"]').href=m,s("description",b),s("og:url",m),s("og:locale",h?"en_US":"bn_BD"),s("twitter:card",f?"summary_large_image":"summary");for(const e of["og:","twitter:"])s(e+"title",y),s(e+"description",b),s(e+"image",v),s(e+"image:alt",w);Object.assign(i,{"@type":p[1],"@id":m+"#webpage",url:m,name:y,description:b,inLanguage:h?"en":"bn"}),i.primaryImageOfPage=f?{"@type":"ImageObject",contentUrl:v}:void 0,i.about=["home","about","order"].includes(l)?i.publisher:void 0,i.mainEntity="services"===l?{"@type":"Service",name:y.split(" | ")[0],provider:i.publisher,url:m}:void 0,t.textContent=JSON.stringify(r).replace(/</g,"\\u003c")}for(const e of["aaschi:navigate","aaschi:lang"])document.addEventListener(e,d)})();
;
window.asReadData=async function(e){for(let t=0;t<2;t++){let o,n=new AbortController;try{o=setTimeout(()=>n.abort(),9e3);const a=await fetch(e,{mode:"cors",credentials:"omit",referrerPolicy:"no-referrer",signal:n.signal,cache:t?"reload":"default"});if(!a.ok)throw Error("Download");return await a.json()}catch(e){if(t)throw e}finally{clearTimeout(o)}}},window.AASCHI_SAME_TAB=!1,(()=>{const e={bn:{home:"হোম",about:"আমাদের কথা",products:"খাবার ও বাজার",services:"সেবা",order:"অর্ডার ও যোগাযোগ",portfolio:"আমাদের কাজ",policies:"সেবার নিয়ম",blog:"রেসিপি"},en:{home:"Home",about:"About us",products:"Food & grocery",services:"Services",order:"Order & Contact",portfolio:"Our work",policies:"Terms of service",blog:"Recipes"}},t={pause:["স্লাইড থামান","Pause slides"],play:["স্লাইড চালান","Play slides"],shopMenu:["দোকানের মেনু","Shop's menu"],samplePhoto:["নমুনা ছবি","Sample photo"],askPhoto:["দোকানের ছবি চেয়ে নিতে পারেন","You can ask the shop for a photo"],askPrice:["দাম জেনে নিন","Ask the price"],askPhotoPrice:["ছবি ও দাম জানুন","Ask photo & price"],askAbout:[e=>e+" সম্পর্কে হোয়াটসঅ্যাপে জানতে চাই",e=>"Ask about "+e+" on WhatsApp"],count:[(e,t,o)=>e+"টি পণ্য · দেখছেন "+t+" থেকে "+o,(e,t,o)=>e+" items · showing "+t+"–"+o],none:["কোনো পণ্য পাওয়া যায়নি","No items found"]},o=(e,t)=>Object.prototype.hasOwnProperty.call(e,t),n=e=>e.replace(/\u09AF\u09BC/g,"য়").replace(/\u09A1\u09BC/g,"ড়").replace(/\u09A2\u09BC/g,"ঢ়"),a=n(" পাওয়া যাবে? দামটা জানাবেন।"),r=new RegExp(n("^(.+) থেকে (.+) নিতে চাই। আজ পাওয়া যাবে\\? দামটা জানাবেন।$")),s=e=>e.replace(/\s+/g," ").trim(),c=e=>e.replace(/[০-৯]/g,e=>"০১২৩৪৫৬৭৮৯".indexOf(e)),l=/[\u0980-\u09E5\u09F0-\u09FF]/;let i,u="bn",d="bn",f=null;try{"en"===localStorage.getItem("aaschi-lang")&&(d="en")}catch{}function m(e){d=e;try{localStorage.setItem("aaschi-lang",e)}catch{}const t=document.querySelectorAll(".as-lang-btn");document.getElementById("as-lang-note")?.remove(),"bn"===e||f?e!==u&&I(e):i||(t.forEach(e=>e.setAttribute("aria-busy","true")),i=asReadData("/images/site/aaschi-en-e93f00a9c8b4.json").then(e=>{if(!e||Object.keys(e).length<1500)throw Error("Translation");f=e,"en"===d&&I("en")}).catch(()=>{if(f=null,"en"!==d)return;const e=document.createElement("div");e.id="as-lang-note",e.setAttribute("role","status"),e.textContent="Translation could not load. Tap EN to try again.",document.querySelector(".as-mast").after(e)}).finally(()=>{i=null,t.forEach(e=>e.removeAttribute("aria-busy"))}))}const p=e=>{if("en"!==u)return e;const t=s(e);return o(f,t)?f[t]:c(e)},h=e=>{if("en"!==u)return e;const t=e.indexOf("text=");if(t<0)return e;let c;try{c=decodeURIComponent(e.slice(t+5))}catch(t){return e}let l=null;const i=n(c).match(r);return i?l="I would like to get "+p(i[2])+" from "+p(i[1])+". Is it available today? Please let me know the price.":c.endsWith(a)?l="Is "+p(c.slice(0,-a.length))+" available? Please let me know the price.":o(f,s(c))&&(l=f[s(c)]),null===l?e:e.slice(0,t+5)+encodeURIComponent(l)},g="script,style,noscript,#c5-cards,#result-count,#c5-page-count,#v7-page-select",b="script,style,noscript,#c5-cards",A="#c5-cards,#wa-draft",y=["aria-label","alt","title","placeholder","data-order-example"],w=new Map,S=new Map,E=new Map;function k(){const e=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),t=[];for(;e.nextNode();)t.push(e.currentNode);for(const e of t){const t=e.parentElement;if(!t||t.closest(g)||w.has(e))continue;const n=e.nodeValue,a=s(n);if(!a)continue;let r=null;l.test(a)?o(f,a)&&(r=f[a]):/[০-৯]/.test(a)&&(r=c(a)),null!==r&&(w.set(e,n),e.nodeValue=n.match(/^\s*/)[0]+r+n.match(/\s*$/)[0])}for(const e of document.querySelectorAll("[aria-label],[alt],[title],[placeholder],[data-order-example]")){if(e.closest(b)||S.has(e))continue;const t={};for(const n of y){const a=e.getAttribute(n);if(null===a)continue;const r=s(a);l.test(r)&&o(f,r)&&(t[n]=a,e.setAttribute(n,f[r]))}Object.keys(t).length&&S.set(e,t)}for(const e of document.querySelectorAll('a[href*="wa.me"]')){if(e.closest(A)||E.has(e))continue;const t=e.getAttribute("href"),o=h(t);o!==t&&(E.set(e,t),e.setAttribute("href",o))}}const v=()=>{const e=document.getElementById("as-app");return e&&(e.dataset.activePage||e.dataset.entry)||"home"},C=t=>e[u][t]+" | "+("en"===u?"Aaschi":"আসছি");function I(e){u=e,document.documentElement.lang="en"===u?"en":"bn","en"===u?k():function(){for(const[e,t]of w)e.nodeValue=t;w.clear();for(const[e,t]of S)for(const o in t)e.setAttribute(o,t[o]);S.clear();for(const[e,t]of E)e.setAttribute("href",t);E.clear()}(),document.title=C(v());for(const e of document.querySelectorAll(".as-lang-btn"))e.setAttribute("aria-pressed",String(e.dataset.lang===u));document.dispatchEvent(new CustomEvent("aaschi:lang",{detail:{lang:u}}))}window.AASCHI={lang:()=>u,t:p,waHref:h,pageTitle:C,num:e=>Number(e).toLocaleString("en"===u?"en-US":"bn-BD"),ui:(e,...o)=>{const n=t[e]["en"===u?1:0];return"function"==typeof n?n(...o):n},set:m,translate:()=>{"en"===u&&k()},init:()=>{if(document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest(".as-lang-btn");t&&window.AASCHI.set(t.dataset.lang)}),window.AASCHI_SAME_TAB)for(const e of document.querySelectorAll("a[data-xpage]"))e.target="_top",e.removeAttribute("rel");for(const e of document.querySelectorAll(".as-lang-btn"))e.setAttribute("aria-pressed",String(e.dataset.lang===u));"en"===d&&m("en")}}})();
;
(()=>{if(!window.ResizeObserver||!window.IntersectionObserver)return;const e=matchMedia("(prefers-reduced-motion: reduce)"),t=new Map;let n=null,r=null,o=null,i=!1,a=null,s=null;function l(e){const n=e?.closest?.("[data-v5-track]");return t.get(n)}function d(e){if(e===n)return;const t=n;n=e,t?.sync(),e?.sync()}function c(e){if(e===r)return;const t=r;r=e,t?.sync(),e?.sync()}function u(){const e=o&&document.elementFromPoint(o.x,o.y);d(l(e?.closest(".v5-cell"))||null)}function f(){o=null,d(null)}function p(e){if(!a)return;const{gallery:t,id:n,dragged:r,owner:o}=a;a=null,o.hasPointerCapture(n)&&o.releasePointerCapture(n),r&&!e&&(s={gallery:t,until:performance.now()+350}),t.sync()}function m(e){"mouse"!==e.pointerType&&"pen"!==e.pointerType||(o={x:e.clientX,y:e.clientY},u())}function h(){p(!0),f(),i=!1,c(null)}function v(o){const i=o.querySelector("[data-v5-track]");if(!i)return;const s=Array.from(i.children);if(s.length<3||!s.every(e=>e.querySelector("img")))return;const l=[...s];let d=!1;const c=document.createElement("button");c.type="button",c.className="as-pause",c.setAttribute("aria-pressed","false");const f=()=>AASCHI.ui(d?"play":"pause");c.textContent=f(),document.addEventListener("aaschi:lang",()=>{c.textContent=f()}),c.addEventListener("click",()=>{d=!d,c.setAttribute("aria-pressed",String(d)),c.textContent=f(),A()}),i.parentNode.insertBefore(c,i);let p=0,m=1,h=0,v=!1,y=0,g=0,w=null;i.tabIndex=0;const b=(e,t)=>(e%t+t)%t;function E(){const e=m*l.length;for(let t=0;t<l.length;t++){const n=b(t*m-h+e/2,e)-e/2,r=Math.min(1.5,Math.abs(n)/m),o=l[t];o.style.transform="translateX(-50%) translate3d("+n.toFixed(2)+"px,"+(2+14*r).toFixed(2)+"px,0) scale("+(1-.105*r).toFixed(4)+")",o.style.zIndex=String(100-Math.round(25*r)),o.inert=Math.abs(n)>p/2+.43*m}}function L(e){h=b(h+e,m*l.length),E()}function x(e){null!==w&&L(Math.min(e-w,80)*(p<660?.024:.036)),w=e,y=requestAnimationFrame(x)}function A(){const t=a?.gallery===M&&"mouse"!==a.type,o=v&&p&&!document.hidden&&!e.matches&&n!==M&&r!==M&&!t&&!d;o&&!y?(w=null,y=requestAnimationFrame(x)):!o&&y&&(cancelAnimationFrame(y),y=0,w=null)}const M={track:i,sync:A,shift:L};function I(e){const t=s[e%s.length].cloneNode(!0);t.dataset.v6Copy=String(e%s.length),t.setAttribute("aria-hidden","true");for(const e of[t,...t.querySelectorAll("[id]")])e.removeAttribute("id");for(const e of t.querySelectorAll("a,button,input,select,textarea,[tabindex],summary"))e.tabIndex=-1;i.append(t),l.push(t)}function X(){g=0;const t=i.clientWidth;if(!t)return p=0,void A();if(p=t,e.matches)return c.hidden=!0,function(){for(const e of l.splice(s.length))e.remove();o.removeAttribute("data-v6-ready"),i.style.removeProperty("height");for(const e of s)e.style.removeProperty("transform"),e.style.removeProperty("z-index"),e.inert=!1}(),void A();c.hidden=!1;const n=m,r=Math.min(p*(p<690?.76:.36),460);m=.927*r+Math.min(20,.018*p),h=h/n*m,o.style.setProperty("--v6-card",r+"px");const a=Math.max(1,Math.ceil((p+1.4*r)/(m*s.length))),d=s.length*a;for(const e of l.splice(d))e.remove();for(;l.length<d;)I(l.length);o.dataset.v6Ready="";const f=Math.max(...s.map(e=>e.offsetHeight));i.style.height=Math.ceil(f+29)+"px",E(),u(),A()}function k(){g||(g=requestAnimationFrame(X))}t.set(i,M),M.queueLayout=k;const T=new ResizeObserver(k);s.forEach(e=>T.observe(e)),new ResizeObserver(([e])=>{Math.abs(e.contentRect.width-p)>1&&k()}).observe(i),new IntersectionObserver(([e])=>{v=e.isIntersecting,v&&k(),A()}).observe(i),i.addEventListener("keydown",t=>{if(e.matches||!["ArrowLeft","ArrowRight","Home","End"].includes(t.key))return;t.preventDefault(),i.focus({preventScroll:!0});const n="Home"===t.key?0:"End"===t.key?s.length-1:Math.round(h/m)+("ArrowRight"===t.key?1:-1);h=b(n,s.length)*m,E()}),k()}window.addEventListener("pointerover",m,!0),window.addEventListener("pointermove",e=>{if(a&&a.id===e.pointerId&&"mouse"===e.pointerType&&!e.buttons&&p(!0),e.isTrusted&&i&&(i=!1,c(null)),m(e),!a||a.id!==e.pointerId)return;if("mouse"===e.pointerType){const t=a.gallery.track.getBoundingClientRect();if(e.clientX<t.left||e.clientX>=t.right||e.clientY<t.top||e.clientY>=t.bottom)return void p(!1)}const t=e.clientX-a.firstX,n=e.clientY-a.firstY;if(!a.dragged){if(Math.max(Math.abs(t),Math.abs(n))<8)return;a.vertical=Math.abs(n)>Math.abs(t),a.dragged=!0}a.vertical||(a.gallery.shift(a.lastX-e.clientX),a.lastX=e.clientX)},!0),window.addEventListener("pointerout",e=>{null===e.relatedTarget&&(f(),"mouse"===e.pointerType&&p(!0))},!0),window.addEventListener("pointerdown",t=>{if(s=null,i=!1,c(null),!t.isPrimary||0!==t.button)return;const n=l(t.target);if(!n||e.matches)return;p(!0);const r=t.target;a={gallery:n,owner:r,id:t.pointerId,type:t.pointerType,firstX:t.clientX,firstY:t.clientY,lastX:t.clientX,dragged:!1,vertical:!1};try{r.setPointerCapture(t.pointerId)}catch{}n.sync()},!0),window.addEventListener("pointerup",e=>{m(e),a?.id===e.pointerId&&p(!1),"touch"===e.pointerType&&f()},!0),window.addEventListener("pointercancel",e=>{a?.id===e.pointerId&&p(!0),f()},!0),window.addEventListener("lostpointercapture",e=>{a?.id===e.pointerId&&e.target===a.owner&&p(!0)},!0),window.addEventListener("dragstart",e=>{l(e.target)&&e.preventDefault()},!0),window.addEventListener("click",e=>{s&&performance.now()<s.until&&s.gallery===l(e.target)&&(e.preventDefault(),e.stopImmediatePropagation()),s=null},!0),window.addEventListener("keydown",e=>{["Tab","ArrowLeft","ArrowRight","Home","End","Enter"," "].includes(e.key)&&(i=!0,c(l(document.activeElement)||null))},!0),document.addEventListener("focusin",e=>{c(i&&l(e.target)||null)}),document.addEventListener("focusout",e=>{c(i&&l(e.relatedTarget)||null)}),window.addEventListener("blur",h),document.addEventListener("visibilitychange",()=>{document.hidden&&h();for(const e of t.values())e.sync()}),window.addEventListener("scroll",u,{capture:!0,passive:!0}),window.addEventListener("resize",u,{passive:!0});const y=e=>e.querySelectorAll("[data-v5-carousel]").forEach(v);function g(){h();for(const e of t.values())e.queueLayout()}y(document),document.addEventListener("aaschi:mount",e=>y(e.detail.view)),e.addEventListener("change",g),document.addEventListener("aaschi:navigate",g),window.addEventListener("pageshow",g)})();
;
!function(){let e=!1;function t(){!e&&document.querySelector("#order-form")&&(e=!0,(()=>{const e=(e,t)=>"en"===AASCHI.lang()?t:e,t=document.querySelector("#order-form"),n=t.querySelector("#items"),a=t.querySelector("#area"),r=t.querySelector("#wa-draft");function o(){const t=n.value.trim(),o=a.value.trim();n.setCustomValidity(t?"":e("পণ্যের নাম ও পরিমাণ লিখুন।","Please enter the item names and quantities.")),a.setCustomValidity(o?"":e("এলাকার নাম লিখুন।","Please enter your area."));const i=new URL("https://wa.me/8801615231019");t&&o&&i.searchParams.set("text",e("আসসালামু আলাইকুম। আমার লাগবে: "+t+"\nএলাকা: "+o+"\nদাম ও ডেলিভারি চার্জ জানাবেন।","Assalamu Alaikum. I need: "+t+"\nArea: "+o+"\nPlease let me know the price and delivery charge.")),r.href=i.href.replace(/\+/g,"%20")}t.addEventListener("input",o),r.addEventListener("click",e=>{o(),t.reportValidity()||e.preventDefault()}),t.addEventListener("submit",e=>{e.preventDefault(),r.click()}),a.addEventListener("keydown",e=>{"Enter"!==e.key||e.isComposing||(e.preventDefault(),r.click())});for(const t of document.querySelectorAll("button[data-order-example]"))t.addEventListener("click",()=>{const a=[n.value.trim(),t.dataset.orderExample].filter(Boolean).join("\n");n.maxLength<0||a.length<=n.maxLength?(n.value=a,o()):(n.setCustomValidity(e("তালিকাটি বড় হয়ে গেছে। ছোট করে লিখুন।","The list is too long. Please shorten it.")),n.reportValidity()),n.focus()});document.addEventListener("aaschi:lang",o),o(),t.hidden=!1})())}t(),document.addEventListener("aaschi:mount",t)}();
;
window.AaschiIndex={"catalog":"/images/site/aaschi-catalog-7ca9c5133fb1.json","images":"/images/","kinds":{"home":"Home","products":"Products","blog":"Recipe","services":"Services","order":"Order & Contact","about":"About","policies":"Policies","portfolio":"Shop menus"},"links":[["home","হোম","Home","home"],["about","আমাদের কথা","About","about"],["products","খাবার ও বাজার","Products","products"],["services","সেবা","Services","services"],["order","অর্ডার ও যোগাযোগ","Order & Contact","order"],["portfolio","দোকানের মেনু","Shop menus","portfolio"],["policies","সেবার নিয়ম","Policies","policies"],["blog","রেসিপি","Recipe","blog"],["products/cat-fish","মাছ ও শুঁটকি নদীর মাছ, সাগরের মাছ ও শুঁটকি","Fish & dried fish","মাছ ও শুঁটকি নদীর মাছ, সাগরের মাছ ও শুঁটকি cat fish"],["products/cat-meat","মাংস ও ডিম মুরগি, গরুর মাংস ও ডিম","Meat & eggs","মাংস ও ডিম মুরগি, গরুর মাংস ও ডিম cat meat"],["products/cat-grocery","মুদি ও কাঁচাবাজার চাল, ডাল, তেল, সবজি ও ফল","Groceries & vegetables","মুদি ও কাঁচাবাজার চাল, ডাল, তেল, সবজি ও ফল cat grocery"],["products/cat-fast","ফাস্ট ফুড ও নাশতা বার্গার, পিৎজা, ফ্রাই ও স্যান্ডউইচ","Fast food & snacks","ফাস্ট ফুড ও নাশতা বার্গার, পিৎজা, ফ্রাই ও স্যান্ডউইচ cat fast"],["products/cat-food","রেস্টুরেন্টের খাবার কাচ্চি, তেহারি আর দুপুরের খাবার","Restaurant meals","রেস্টুরেন্টের খাবার কাচ্চি, তেহারি আর দুপুরের খাবার cat food"],["products/cat-sweet","মিষ্টি ও পানীয় পুডিং, মিষ্টি, জুস আর শেক","Sweets & drinks","মিষ্টি ও পানীয় পুডিং, মিষ্টি, জুস আর শেক cat sweet"],["portfolio/menu-raj","রাজভবন","Rajbhaban","রাজভবন তেহারি ও কাচ্চি menu raj"],["portfolio/menu-fruit","ফ্রুট ক্যাফে","Fruit Cafe","ফ্রুট ক্যাফে বার্গার, নুডলস আর পুডিং menu fruit"],["portfolio/menu-nawab","নবাববাড়ী","Nababbari","নবাববাড়ী মাংসের ঝোল ও তরকারি menu nawab"],["portfolio/menu-premium","প্রিমিয়াম বাইট","Premium Bite","প্রিমিয়াম বাইট মোমো ও নাশতা menu premium"],["blog/sobji-noodles","বিকেলের সবজি নুডলস","Afternoon vegetable noodles","নাশতা বিকেলের সবজি নুডলস ২০ মিনিট · ২ জন রেসিপি পড়ুন sobji noodles"],["blog/roshun-dal","রসুন ফোড়নের মসুর ডাল","Garlic-tempered masur dal","ভাতের সঙ্গে রসুন ফোড়নের মসুর ডাল ৩০ মিনিট · ৩ জন রেসিপি পড়ুন roshun dal"],["blog/caramel-pudding","চুলায় ভাপ দেওয়া ক্যারামেল পুডিং","Steamed caramel pudding on the stove","মিষ্টি চুলায় ভাপ দেওয়া ক্যারামেল পুডিং ১ ঘণ্টা ও ঠান্ডা করার সময় · ৪ জন রেসিপি পড়ুন caramel pudding"],["portfolio/menu-burger","বার্গারইট","Burgerit","মেনু দেখুন menu burger"],["portfolio/menu-shampan","শাম্পান রেস্টুরেন্ট","Sampan Restaurant","মেনু দেখুন menu shampan"],["portfolio/menu-haji","হাজী বিরিয়ানি হাউস","Haji Biryani House","মেনু দেখুন menu haji"],["portfolio/menu-nasir","নাসির স্টোর","Nasir Store","পণ্যের তালিকা দেখুন menu nasir"],["portfolio/menu-sizzle","সিজল","Sizzle","মেনু দেখুন menu sizzle"],["portfolio/menu-banoful","বনফুল","Bonoful","মেনু দেখুন menu banoful"],["blog/roshun-bhorta","সরিষার তেলে রসুন ভর্তা","Garlic bhorta in mustard oil","রসুন ভর্তার মাপ দেখুন roshun bhorta"],["blog/alu-dimer-jhol","আলু দিয়ে ডিমের ঝোল","Egg curry with potato","ডিমের ঝোলের রেসিপি alu dimer jhol"],["blog/ada-dudh-cha","দুই কাপ আদা দুধ চা","Two cups of ginger milk tea","চায়ের মাপ দেখুন ada dudh cha"],["policies/payment","দাম, বিল ও টাকা দেওয়া","Price, bill & payment","বিলের নিয়ম দেখুন payment"],["portfolio/menu-kashmiri","কাশ্মিরি ডাইন","Kashmiri Dine","কাশ্মিরি ডাইন বাংলা খাবার, বিরিয়ানি, চাইনিজ ও পানীয় menu kashmiri"],["policies/terms","অর্ডার ও ডেলিভারি","Orders & delivery","অর্ডার ও ডেলিভারি terms"],["policies/cancellation","অর্ডার বদলানো বা বাতিল","Changing or cancelling an order","অর্ডার বদলানো বা বাতিল cancellation"],["policies/food-returns","রান্না করা খাবার ও পচনশীল পণ্য","Cooked food & perishables","রান্না করা খাবার ও পচনশীল পণ্য food returns"],["policies/grocery-returns","মুদি ও প্যাকেটজাত পণ্য ফেরত","Returning grocery & packaged items","মুদি ও প্যাকেটজাত পণ্য ফেরত grocery returns"],["policies/refunds","টাকা ফেরত","Refunds","টাকা ফেরত refunds"],["policies/privacy","অর্ডারের তথ্য ও গোপনীয়তা","Order information & privacy","অর্ডারের তথ্য ও গোপনীয়তা privacy"],["policies/complaints","সমস্যা হলে কোথায় জানাবেন","Where to report a problem","সমস্যা হলে কোথায় জানাবেন complaints"]]}
;
// Connect the existing Aaschi panels to the public paths, including back/forward and reload.
(() => {
  'use strict';
  const app = document.getElementById('as-app');
  const get = id => document.getElementById(id);
  const paths = {home:'/home',products:'/products',blog:'/recipe',services:'/services',
    order:'/order-contact',about:'/about',policies:'/about/policies',portfolio:'/about'};
  const file = location.protocol === 'file:';
  const views = new Map([...app.querySelectorAll('[data-as-page]')].map(el=>[el.dataset.asPage,el]));
  const inputs = new Map([...document.querySelectorAll('.as-route-input')].map(el=>[el.value,el]));
  const menu=get('as-nav'), toggle=get('as-menu-btn'), more=get('cf-more'), dialog=get('cf-search');
  let active, searchObserver;
  const state = (token, query='') => {
    if(!inputs.has(token)) return null;
    const [page,section='']=token.split('/');
    return {token,page,section,query:page==='products' && !section ? query : ''};
  };
  function href(route) {
    const params=route.query?'?q='+encodeURIComponent(route.query):'';
    if(file) return '#page-'+route.token+params;
    return paths[route.page]+params+((route.section||route.page==='portfolio')?'#page-'+route.token:'');
  }
  function fromLocation() {
    const [fragment,qs] = location.hash.slice(1).split('?');
    const base=Object.keys(paths).find(k=>paths[k]===location.pathname) || app.dataset.entry;
    const q = new URLSearchParams(file?qs:location.search).get('q') || '';
    return state(fragment.replace(/^page-/,'') || base,q) || state(base);
  }
  function closeMenus() {
    toggle.setAttribute('aria-expanded','false');
    menu.classList.remove('as-open');
    more.setAttribute('aria-expanded','false');
  }
  toggle.onclick=()=>{
    const on=!menu.classList.contains('as-open');
    menu.classList.toggle('as-open',on);
    toggle.setAttribute('aria-expanded',String(on));
  };
  more.onclick=()=>more.setAttribute('aria-expanded',String(more.getAttribute('aria-expanded')!=='true'));
  document.addEventListener('click',event=>{
    if(!event.target.closest('.cf-about')) more.setAttribute('aria-expanded','false');
    if(!event.target.closest('.cf-head')) closeMenus();
  });
  document.addEventListener('focusin',event=>{
    if(!event.target.closest('.cf-head')) closeMenus();
    if(!event.target.closest('.cf-about')) more.setAttribute('aria-expanded','false');
  });
  document.addEventListener('keydown',event=>{
    if(event.key!=='Escape'||dialog.open) return;
    if(more.getAttribute('aria-expanded')==='true') more.focus();
    else if(menu.classList.contains('as-open')) toggle.focus();
    closeMenus();
  });
  matchMedia('(max-width:960px)').addEventListener('change',closeMenus);
  function prefill(route) {
    searchObserver?.disconnect();
    if(route.page!=='products'||!route.query) return;
    const view = views.get('products');
    const apply=()=>{
      if(!view.querySelector('.c5-ready')) return false;
      searchObserver?.disconnect();
      get('c4-clear').click();
      const box=get('search');
      box.value=route.query;
      box.dispatchEvent(new Event('input',{bubbles:true}));
      box.focus({preventScroll:true});
      get('product-tools').scrollIntoView({block:'center',behavior:'instant'});
      return true;
    };
    if(!apply()){
      searchObserver=new MutationObserver(apply);
      searchObserver.observe(view,{subtree:true,attributes:true,attributeFilter:['class']});
    }
  }
  function show(route,scroll=true) {
    const view=views.get(route.page);
    const template=view.querySelector('template[data-as-inactive]');
    if(template) {
      template.replaceWith(template.content);
      AASCHI.translate();
      document.dispatchEvent(new CustomEvent('aaschi:mount',{detail:{view}}));
    }
    const changed=active && active.page!==route.page;
    const clearSearch=active?.query && !route.query && !route.section && route.page==='products';
    active=route;
    inputs.get(route.token).checked=true;
    app.dataset.activePage=route.page;
    app.dataset.currentSection=route.section;
    const section=route.section && document.getElementById(route.section);
    const target=section && view.contains(section)?section:null;
    const blog=views.get('blog');
    blog.querySelectorAll('[data-as-selected]').forEach(el=>el.removeAttribute('data-as-selected'));
    if(route.page==='blog'&&target?.hasAttribute('data-v4-recipe')){
      blog.dataset.activeRecipe=route.section;
      target.setAttribute('data-as-selected','');
    } else delete blog.dataset.activeRecipe;
    for(const a of document.querySelectorAll('a[data-as-route]')) {
      const token=a.dataset.asRoute;
      if(token===route.token&&route.section) a.setAttribute('aria-current','location');
      else if(token===route.page || (route.page==='portfolio' && token==='about' && menu.contains(a)))
        a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    }
    closeMenus();
    document.title=AASCHI.pageTitle(route.page);
    document.dispatchEvent(new CustomEvent('aaschi:navigate',{detail:{page:route.page,section:route.section}}));
    if(changed){
      view.classList.add('as-arrive');
      view.addEventListener('animationend',()=>view.classList.remove('as-arrive'),{once:true});
    }
    if(scroll) {
      const dest=target||view;
      for(let parent=dest;parent&&parent!==view;parent=parent.parentElement)
        if(parent.tagName==='DETAILS') parent.open=true;
      if(!dest.hasAttribute('tabindex'))dest.tabIndex=-1;
      dest.focus({preventScroll:true});
      if(target)dest.scrollIntoView({block:'start',behavior:'instant'});
      else window.scrollTo({top:0,behavior:'instant'});
    }
    if(clearSearch)get('c4-clear')?.click();
    prefill(route);
  }
  document.addEventListener('click',event=>{
    const a=event.target.closest?.('a[data-as-route]');
    if(!a || event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return;
    const route=state(a.dataset.asRoute,a.dataset.query);
    if(!route)return;
    event.preventDefault();
    if(dialog.open)dialog.close();
    if(active.token!==route.token || active.query!==route.query) history.pushState(null,'',href(route));
    show(route);
  },true);
  function restore() {
    const route=fromLocation();
    if(dialog.open)dialog.close();
    if(active.token!==route.token||active.query!==route.query)show(route);
  }
  window.addEventListener('popstate',restore);
  window.addEventListener('hashchange',restore);
  document.querySelector('.as-skip').onclick=event=>{
    event.preventDefault();
    views.get(active.page).focus({preventScroll:true});
    views.get(active.page).scrollIntoView({block:'start'});
  };
  const start=fromLocation();
  document.documentElement.classList.add('as-has-js');
  show(start,Boolean(start.section));
  AASCHI.init();

  // Google Sites supplied site-wide search. Its replacement runs entirely on this device.
  const term=get('cf-term'), results=get('cf-results');
  const norm=s=>s.normalize('NFC').toLowerCase().replace(/[\u200b-\u200d]/g,'').replace(/ী/g,'ি').replace(/ূ/g,'ু').replace(/ঁ/g,'').trim();
  let products=[],loading=false,failed=false;
  const index=window.AaschiIndex;
  async function loadItems(){
    if(loading||products.length)return;
    loading=true;
    failed=false;
    try{
      const rows=await asReadData(index.catalog);
      products=rows.flat().map(([id,keys,shop,title,picture])=>({title,picture,text:norm(title+' '+keys)}));
    } catch {failed=true}
    finally {loading=false;render()}
  }
  function render() {
    const english=AASCHI.lang()==='en';
    const q=norm(term.value);
    const match=text=>q.split(/\s+/).every(part=>text.includes(part));
    const fragment=document.createDocumentFragment();
    const add=(token,title,kind,product)=>{
      const a=document.createElement('a');
      a.dataset.asRoute=token;
      a.href=href(state(token,product?.title));
      if(product) {
        a.dataset.query=product.title;
        const img=document.createElement('img');
        img.src=index.images+product.picture;
        img.width=42;img.height=42;img.alt='';
        a.append(img);
      }
      const tag=document.createElement('small');
      tag.textContent=kind;
      a.append(title,tag);fragment.append(a);
    };
    for(const [token,bn,en,keywords] of index.links) {
      if(!q&&token.includes('/'))continue;
      if(q&&!match(norm([bn,en,keywords].join(' '))))continue;
      add(token,english?en:bn,token.includes('/')?index.kinds[token.split('/')[0]]:'');
      if(fragment.childElementCount>=10)break;
    }
    if(q)for(const product of products) {
      if(!match(product.text))continue;
      add('products',AASCHI.t(product.title),'Products',product);
      if(fragment.childElementCount>=18)break;
    }
    if(!fragment.childElementCount){
      const message=document.createElement('p');
      message.textContent=loading?(english?'Searching…':'খুঁজছি…'):failed?
        (english?'Open search again to retry.':'আবার খুঁজতে সার্চটি খুলুন।'):
        (english?'No matches found.':'কিছু পাওয়া যায়নি।');
      fragment.append(message);
    }
    results.replaceChildren(fragment);
  }
  get('cf-find').onclick=()=>{
    closeMenus();
    term.placeholder=AASCHI.lang()==='en'?'Search for products, shops or recipes':'পণ্য, দোকান বা রেসিপি খুঁজুন';
    term.value='';
    dialog.showModal();term.focus();loadItems();render();
  };
  term.oninput=render;
  dialog.querySelector('form').onsubmit=e=>{e.preventDefault();results.querySelector('a')?.click()};
  get('cf-cancel').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
})();

;
(()=>{if("function"!=typeof window.fbq)return;const t=t=>{try{window.fbq("track",t)}catch{}};document.addEventListener("click",e=>{const a=e.target.closest?.("a[href]");if(a)if("wa-draft"===a.id){const e=a.closest("form");e&&e.querySelector("#items")?.value.trim()&&e.querySelector("#area")?.value.trim()&&e.checkValidity()&&t("Lead")}else/^https:\/\/(wa\.me|m\.me)\//.test(a.getAttribute("href")||"")&&t("Contact")},!0);const e=document.getElementById("as-app");let a=e.dataset.activePage+"/"+(e.dataset.currentSection||"");document.addEventListener("aaschi:navigate",e=>{const c=e.detail.page+"/"+(e.detail.section||"");a!==c&&(a=c,t("PageView"))})})();