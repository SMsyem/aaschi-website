function breadcrumb(route){
    const graph=document.querySelector('script[data-as-seo]');
    const data=JSON.parse(graph.textContent);
    const page=data['@graph'][2];
    const en=document.documentElement.lang==='en';
    const links=[[en?'Aaschi Home Delivery':'আসছি হোম ডেলিভারি','https://www.aaschi.com/home']];
    if(route.page==='policies')links.push([en?'About':'আমাদের কথা','https://www.aaschi.com/about']);
    links.push([page.name.split(' | ')[0],page.url]);
    if(route.page==='home')delete page.breadcrumb;
    else page.breadcrumb={'@type':'BreadcrumbList',itemListElement:links.map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))};
    graph.textContent=JSON.stringify(data).replace(/</g,'\\u003c');
  }
  document.addEventListener('aaschi:lang',()=>{if(active)breadcrumb(active)});
