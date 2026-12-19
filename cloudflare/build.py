"""Build Aaschi from the templates in cloudflare/ and the repository image tree."""
from pathlib import Path
from lxml import html
from hashlib import sha256
import json, re, zipfile
from enhance import prepare_page, titles, trim_css

here=Path(__file__).resolve().parent
src=here
base=here
repo=here.parent
dest=here/'public'
root='https://www.aaschi.com'
raw='https://raw.githubusercontent.com/SMsyem/aaschi-website/main/images/'
paths=['home','products','recipe','services','order-contact','about','about/policies']
bn0='গুগল সাইটস, ফেসবুক ও হোয়াটসঅ্যাপ ব্যবহারে তাদের নিজস্ব গোপনীয়তা নীতিও প্রযোজ্য।'
bn1='সাইটটি Cloudflare Pages-এ চলে। কোন পেজ কতবার দেখা হচ্ছে আর কতজন যোগাযোগের বোতাম চাপছেন, তা বুঝতে আমরা Google Analytics ও Meta Pixel ব্যবহার করি। এসব সেবা কুকি ব্যবহার করতে পারে। Cloudflare, Google, Facebook ও WhatsApp-এর নিজস্ব গোপনীয়তা নীতিও প্রযোজ্য।'
en0='The privacy policies of Google Sites, Facebook and WhatsApp also apply when you use them.'
en1='This site runs on Cloudflare Pages. We use Google Analytics and Meta Pixel to measure page views and clicks on contact buttons. These services may use cookies. The privacy policies of Cloudflare, Google, Facebook and WhatsApp also apply.'
bn1+=' অনুমতি দিলে Microsoft Clarity ক্লিক, স্ক্রল ও পেজ ব্যবহারের রেকর্ড থেকে হিটম্যাপ তৈরি করে। এতে কুকি ব্যবহার হয়। ফর্মের লেখা গোপন রাখা হয়। নিচের “Clarity সেটিংস” থেকে অনুমতি বদলাতে পারবেন।'
en1+=' With your permission, Microsoft Clarity uses cookies and records page interactions, including clicks and scrolling, for session replay and heatmaps. Form text is masked. Change your choice in Clarity settings in the footer.'
def replace(s,a,b):
    assert s.count(a)==1,(a[:70],s.count(a))
    return s.replace(a,b)
def text(f):return f.read_text('utf8')
def js(data):return json.dumps(data,ensure_ascii=False,separators=(',',':'))
def digest(data):return sha256(data).hexdigest()
files={}
def put(k,data):
    assert k not in files
    files[k]=data.encode('utf8') if isinstance(data,str) else data
def asset(stem,ext,data):
    k='assets/'+stem+'-'+digest(data.encode('utf8'))[:12]+'.'+ext
    put(k,data)
    return '/'+k
# Keep the original lockup readable on both light and dark browser tabs.
icon_links=(
    '<link rel="icon" type="image/png" sizes="96x96" href="/aaschi-favicon.png">'
    '<link rel="icon" type="image/png" sizes="96x96" media="(prefers-color-scheme: dark)" href="/aaschi-favicon-dark.png">'
    '<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">'
)
for name,size in [('aaschi-favicon.png',96),('aaschi-favicon-dark.png',96),('apple-touch-icon.png',180)]:
    data=(src/name).read_bytes()
    assert data.startswith(b'\x89PNG\r\n\x1a\n') and data[16:24]==size.to_bytes(4,'big')*2,name
    put(name,data)
ico=(src/'favicon.ico').read_bytes()
assert ico[:6]==b'\x00\x00\x01\x00\x03\x00' and [ico[6+16*i] for i in range(3)]==[16,32,48]
put('favicon.ico',ico)
def prepare(page):
    d=html.document_fromstring(replace(text(base/(Path(page).name+'.html')),bn0,bn1).replace(raw,root+'/images/'))
    d.xpath('//meta[@name="referrer"]')[0].set('content','strict-origin-when-cross-origin')
    d.xpath('//meta[@name="robots"]')[0].set('content','index, follow, max-image-preview:large')
    # Also covers inactive views before they are serialized for client-side navigation.
    for node in d.xpath('//form | //textarea | //input[not(@type="radio")] | //*[@id="cf-search" or @id="no-results"]'):
        node.set('data-clarity-mask','true')
    for node in d.xpath('//a[@id="wa-draft"]'):
        node.tag='button'
        for attr in ['href','target','rel']:node.attrib.pop(attr,None)
        node.set('type','button')
    for node in d.xpath('//*[@id="page-blog"]//img')[:1]:
        if page=='recipe':
            node.set('loading','eager')
            node.set('fetchpriority','high')
    return prepare_page(d,page)
def inner(t):
    return ''.join(html.tostring(c,encoding='unicode') for c in t).strip()
docs={p:prepare(p) for p in paths}
used_markup=''.join(html.tostring(d,encoding='unicode') for d in docs.values())
panels={}
for page,d in docs.items():
    for node in d.xpath('//template[@data-as-inactive]'):
        key=node.getparent().get('data-as-page')
        markup=inner(node)
        assert not node.xpath('.//script') and markup.startswith('<')
        if key not in panels:panels[key]=asset('view-'+key,'json',js(markup))
        else:assert json.loads(files[panels[key][1:]])==markup
        if page=='about' and key=='portfolio':continue
        node.clear()
        node.set('data-as-inactive','')
assert len(panels)==8
enfile,=list((repo/'images/site').glob('aaschi-en-*.json'))
dictionary=json.loads(replace(replace(text(enfile),bn0,bn1),en0,en1))
dictionary.update({'তালিকা দেখুন':'View list','মেনু দেখুন':'View menu'})
english=asset('english','json',js(dictionary))
for f in (repo/'images').rglob('*'):
    assert not f.is_symlink()
    if not f.is_file() or f==enfile or 'thumbs' in f.parts or f.name in ('aaschi-logo.png','aaschi-icon.svg'):continue
    assert f.suffix in ('.webp','.avif','.svg','.png','.json')
    put(f.relative_to(repo).as_posix(),f.read_bytes())
common=text(base/'site.js')
common=replace(common,text(src/'preview-events.js').strip(),text(src/'analytics.js').strip()+'\n'+text(src/'clarity.js').strip())
common=common[:common.rindex('(()=>{if("function"!=typeof window.fbq')].rstrip()
common=replace(common,raw,root+'/images/')
for key,(bn,en) in titles.items():
    # SEO metadata must also survive a language or client-side page change.
    pattern=r'(\["'+re.escape(key)+r'","(?:WebPage|ContactPage)",)"[^"]*"(,"[^"]*",)"[^"]*"'
    common,count=re.subn(pattern,lambda m:m[1]+js(bn)+m[2]+js(en),common)
    assert count==1,key
common=replace(common,"token==='about' && menu.contains(a)", "token==='portfolio/menu-directory' && menu.contains(a)")
common=replace(common,"  function prefill(route) {",text(src/'navigation.js')+'\n  function prefill(route) {')
common=replace(common,'/images/site/'+enfile.name,english)
common=replace(common,'r.href=i.href.replace','r.draftURL=i.href.replace')
common=replace(common,'o(),t.reportValidity()||e.preventDefault()','e.preventDefault();o();if(t.reportValidity())window.open(r.draftURL,"_blank","noopener,noreferrer")')
common=replace(common,'  function show(route,scroll=true) {',text(src/'routes.js').replace('__PANELS__',js(panels))+'\n  function show(route,scroll=true) {')
common=replace(common,"    if(active.token!==route.token || active.query!==route.query) history.pushState(null,'',href(route));\n    show(route);","    openRoute(route,true);")
common=replace(common,'    if(active.token!==route.token||active.query!==route.query)show(route);','    if(active.token!==route.token||active.query!==route.query||app.hasAttribute("aria-busy"))openRoute(route,false);')
common=replace(common,'  show(start,Boolean(start.section));','  if(start.page!==app.dataset.entry && !views.get(start.page).querySelector("template")?.content.firstElementChild){\n    show(state(app.dataset.entry),false);\n    openRoute(start,false,Boolean(start.section));\n  }else show(start,Boolean(start.section));')
common=replace(common,'    prefill(route);','    prefill(route);\n    breadcrumb(route);')
common=replace(common,'  function show(route,scroll=true) {',text(src/'breadcrumb.js')+'\n  function show(route,scroll=true) {')
assert 'aaschi:preview-event' not in common and common.count("track('PageView')")==1
css=replace(text(base/'site.css'),'html.as-has-js .as-layout .as-local,html:not(.as-has-js) .as-layout a[data-as-route],html:not(.as-has-js) .as-skip{display:none!important}', 'html .as-layout .as-local{display:none!important}')+'\n'+text(src/'first-paint.css')+'\n'+text(src/'interaction.css')
catalog={stem:text(base/(stem+'.js')) for stem in ('products','catalog-loader')}
css=trim_css(css,used_markup,common+''.join(catalog.values()))
assets={'site.js':asset('site','js',common),
        'site.css':asset('site','css',css+'\n#wa-draft{cursor:pointer;font-family:inherit}\n')}
for stem,data in catalog.items():
    assets[stem+'.js']=asset(stem,'js',data)
for page,d in docs.items():
    for el in d.xpath('//link[starts-with(@href,"/assets/")]|//script[starts-with(@src,"/assets/")]'):
        attr='href' if el.tag=='link' else 'src'
        el.set(attr,assets[el.get(attr).split('/')[-1]])
    head=d.find('head')
    schema=d.xpath('//script[@data-as-seo]')[0]
    graph=json.loads(schema.text)['@graph']
    pageurl=root+'/'+page
    assert graph[2]['url']==pageurl==d.xpath('//link[@rel="canonical"]/@href')[0]
    if page in titles:graph[2]['name']=titles[page][0]
    if page!='home':
        trail=[('আসছি হোম ডেলিভারি','home')]
        if page=='about/policies':trail.append(('আমাদের কথা','about'))
        trail.append((graph[2]['name'].split(' | ')[0],page))
        graph[2]['breadcrumb']={'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':i+1,'name':title,'item':root+'/'+path} for i,(title,path) in enumerate(trail)]}
    schema.text=js({'@context':'https://schema.org','@graph':graph}).replace('<',r'\u003c')
    assert len(d.xpath('//h1'))==1 and not d.xpath('//iframe|//img[not(@alt)]')
    pagehtml=html.tostring(d,encoding='unicode',doctype='<!doctype html>')
    assert 'noindex' not in pagehtml and raw not in pagehtml
    put(page+'.html',replace(pagehtml,'<link rel="icon" href="/images/site/aaschi-icon.svg">',icon_links))
error_page=text(base/'404.html').replace('alt="Aaschi"','width="250" height="212" style="height:auto" alt="Aaschi"')
put('404.html',replace(error_page,'</head>',icon_links+'</head>'))
put('index.html','<!doctype html><html lang="bn"><meta charset="utf-8">'+icon_links+'<meta http-equiv="refresh" content="0;url=/home"><title>আসছি হোম ডেলিভারি</title><a href="/home">আসছি হোম ডেলিভারি</a></html>')
put('robots.txt','User-agent: *\nAllow: /\n\nSitemap: '+root+'/sitemap.xml\n')
put('sitemap.xml',text(repo/'sitemap.xml'))
put('_headers',text(src/'_headers'))
put('_redirects','/ /home 301\n/images/site/aaschi-icon.svg /aaschi-favicon.png 301\n')
alltext='\n'.join(v.decode('utf8') for k,v in files.items() if k.endswith(('.html','.js','.css','.json')))
for ref in re.findall(r'/(?:assets|images)/[\w./-]+\.(?:avif|webp|png|svg|json|js|css)',alltext):
    assert ref.lstrip('/') in files,ref
rows=json.loads(next(v for k,v in files.items() if 'aaschi-catalog-' in k))
assert len(rows)==32 and len([i for r in rows for i in r])==906
assert all('images/'+i[4] in files for r in rows for i in r)
assert {root+'/'+p for p in paths} == set(re.findall(r'<loc>([^<]+)</loc>', files['sitemap.xml'].decode()))
assert len(files)<=20000
assert not re.search('aaschi:preview-event|raw.githubusercontent.com|aaschi-web-preview',alltext)
for k,value in files.items():
    out=dest/k
    out.parent.mkdir(parents=True,exist_ok=True)
    if not out.exists() or out.read_bytes()!=value:out.write_bytes(value)
archive=here/'aaschi-production.zip'
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED) as pack:
    for k,content in sorted(files.items()):
        pack.writestr(zipfile.ZipInfo(k,(2026,12,17,12,0,0)),content,compress_type=zipfile.ZIP_DEFLATED)
with zipfile.ZipFile(archive) as pack:assert pack.testzip() is None and set(pack.namelist())==set(files)
(here/'release.json').write_text(js({'sha256':digest(archive.read_bytes()),'files':sorted(files)}),'utf8')
print('Files',len(files),'ZIP',archive.stat().st_size,'SHA256',digest(archive.read_bytes()))
print('HTML (before, after):',[(key,(base/(Path(key).name+'.html')).stat().st_size,len(files[key+'.html'])) for key in paths])
