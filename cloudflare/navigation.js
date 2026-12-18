// Keep native links and Tab order. Arrow keys are optional shortcuts.
  const smallNav = matchMedia('(max-width:960px)');
  const reduce = matchMedia('(prefers-reduced-motion:reduce)');
  const menuLinks = () => [...menu.querySelectorAll('a,button')].filter(el=>el.getClientRects().length);
  toggle.addEventListener('keydown',event=>{
    if(event.key!=='ArrowDown'||!smallNav.matches)return;
    event.preventDefault();
    if(!menu.classList.contains('as-open'))toggle.click();
    menuLinks()[0]?.focus();
  });
  menu.addEventListener('keydown',event=>{
    if(event.altKey||event.metaKey||event.ctrlKey)return;
    const key=event.key;
    if(event.target===more && key==='ArrowDown'){
      event.preventDefault();
      more.setAttribute('aria-expanded','true');
      get('cf-sub').querySelector('a').focus();
      return;
    }
    const links=menuLinks();
    const i=links.indexOf(event.target);
    if(i<0)return;
    const step=smallNav.matches?2:1;
    const next={Home:0,End:links.length-1,ArrowLeft:i-1,ArrowRight:i+1,ArrowDown:i+step,ArrowUp:i-step}[key];
    if(typeof next!=='number')return;
    event.preventDefault();
    links[(next+links.length)%links.length].focus();
  });
  // Slide the indicator using compositor transforms only, never resizing the links.
  let current=menu.querySelector('[aria-current]');
  document.addEventListener('aaschi:navigate',()=>{
    const link=menu.querySelector('[aria-current]');
    if(current && link && current!==link && !smallNav.matches && !reduce.matches &&
       link.animate && current.offsetWidth && link.offsetWidth &&
       !link.closest('#cf-sub') && !current.closest('#cf-sub')){
      const dx=current.getBoundingClientRect().left-link.getBoundingClientRect().left;
      const ratio=current.offsetWidth/link.offsetWidth;
      try{
        link.animate([{transform:'translateX('+dx+'px) scaleX('+ratio+')'},{transform:'none'}],
          {pseudoElement:'::before',duration:285,easing:'cubic-bezier(.2,.7,.2,1)'});
      }catch{} // Static active state is enough on older engines.
    }
    current=link;
  });
  // Close a mobile overlay when the next keyboard target leaves the menu.
  get('cf-find').addEventListener('focus',()=>{if(smallNav.matches)closeMenus()});
