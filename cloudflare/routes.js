// Non-entry panels come from the same build, on first use. Deep links still work without JS.
  const panels = __PANELS__;
  const pending = new Map();
  function warm(key) {
    const template=views.get(key)?.querySelector('template[data-as-inactive]');
    if(!template || template.content.firstElementChild) return null;
    if(!pending.has(key)) {
      const req=fetch(panels[key],{credentials:'omit',signal:AbortSignal.timeout(8000)})
        .then(r=>{if(!r.ok)throw Error('Panel unavailable');return r.json()})
        .then(raw=>{
          if(typeof raw!=='string'||!raw.startsWith('<'))throw Error('Invalid panel');
          template.innerHTML=raw;
          return true;
        }).catch(()=>false).finally(()=>pending.delete(key));
      pending.set(key,req);
    }
    return pending.get(key);
  }
  function hint(e) {
    const key=e.target.closest?.('a[data-as-route]')?.dataset.asRoute.split('/')[0];
    if(key&&key!==active?.page&&!navigator.connection?.saveData) warm(key);
  }
  document.addEventListener('pointerover',hint,{passive:true});
  document.addEventListener('focusin',hint);
  let transition=0;
  async function openRoute(route,push,scroll=true){
    const id=++transition;
    const req=warm(route.page);
    if(req){
      app.setAttribute('aria-busy','true');
      const ok=await req;
      if(id!==transition)return;
      if(!ok){
        app.removeAttribute('aria-busy');
        const url=new URL(href(route),location.origin);
        if(location.href!==url.href)location.assign(url);
        else if(app.dataset.entry!==route.page)location.reload();
        return;
      }
    }
    app.removeAttribute('aria-busy');
    if(push&&(active.token!==route.token||active.query!==route.query))history.pushState(null,'',href(route));
    show(route,scroll);
  }
