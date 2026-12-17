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
