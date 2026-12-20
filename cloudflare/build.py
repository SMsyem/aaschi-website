"""Build Aaschi from the templates in cloudflare/ and the repository image tree."""
from pathlib import Path
from lxml import html
from hashlib import sha256
import json, re, zipfile
from delivery import add_delivery, delivery_assets
from enhance import prepare_page, titles, trim_css

here=Path(__file__).resolve().parent
src=here
base=here
repo=here.parent
dest=here/'public'
root='https://www.aaschi.com'
raw='https://raw.githubusercontent.com/SMsyem/aaschi-website/main/images/'
paths=['home','products','recipe','services','order-contact','about','about/policies']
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

# Use the same copy in direct visits, lazy panels and the English dictionary.
order_intro = (
    'তালিকা ও এলাকা লিখে খসড়া দেখে নিন। দাম ও ডেলিভারি চার্জ জেনে তারপর অর্ডার নিশ্চিত করুন।',
    'Enter your list and area to review your draft. Check the price and delivery fee before confirming your order.',
)
order_hint = ('শেয়ার করার আগে ঠিকানা, পিন ও চার্জ দেখে নিন।', 'Review the address, pin and fee before sharing.')
review_label = ('অর্ডারের খসড়া দেখুন', 'Review order')
draft_notice = (
    'খসড়াটি আগে এই সাইটেই দেখবেন। ঠিকানা ও ডেলিভারির হিসাব যোগ করতে টিক দিন। ম্যাপ পিন যোগ করতে আলাদা টিক দিন। WhatsApp খুললে খসড়াটি সেখানে যায়। মেসেজ পাঠাবেন আপনি। অর্ডার নিশ্চিত করতে ফোন নম্বর ও ঠিকানা চাইতে পারি।',
    'Review your draft here first. Tick the box to include your address and delivery estimate. A separate box adds your map pin. Opening WhatsApp shares the draft with WhatsApp. You decide when to send it. We may ask for a phone number and address to confirm your order.',
)
privacy_notes = (
    (
        'অনুমতি দিলে ডিভাইসের অবস্থান দিয়ে ম্যাপে পিন বসাতে পারবেন। দূরত্বের হিসাব এই ডিভাইসেই হয়। ঠিকানা ও পিন শুধু এই ট্যাবে থাকে। চাইলে এই ডিভাইসে ৩০ দিন রাখতে পারেন। লোকেশন মেনু থেকে মুছতে পারবেন।',
        'With your permission, the map can use your device location to place a pin. Distance is calculated on your device. Your address and pin stay in this tab unless you choose to save them on this device for 30 days. You can clear them in the location menu.',
    ),
    (
        'আসছির দৈনিক ভিউ গণনা সাধারণত চালু থাকে। এতে শুধু দিন, পাবলিক পেজ বা মেনুর নির্দিষ্ট কোড ও মোট ভিউ রাখি। কাউকে শনাক্ত করার তথ্য রাখি না। পৃষ্ঠার নিচে গোপনীয়তা সেটিংস থেকে বা ব্রাউজারে DNT বা GPC চালু করে এই গণনা বন্ধ করতে পারেন।',
        'Aaschi counts daily views by default. These separate totals store only the date, a fixed public page or menu code and the view count, with no visitor identifiers. Opt out in the footer privacy settings or turn on DNT or GPC in your browser.',
    ),
    (
        'পৃষ্ঠার নিচে যে তৃতীয় পক্ষের সেবার জন্য আলাদা অনুমতি দেবেন, শুধু সেটিই চালু হবে। Google Tag Manager দিয়ে Google Analytics পেজ ও মেনু দেখা মাপে। Meta Pixel ও Conversions API বিজ্ঞাপন থেকে আসা ভিজিট ও যোগাযোগ মাপে। Microsoft Clarity ক্লিক, স্ক্রল ও সংবেদনশীল তথ্য আড়াল করা সেশন রিপ্লে দেখায়। Clarity-তে বিজ্ঞাপনের কুকি বন্ধ।',
        'Each third-party service starts only if you allow it in the footer. Google Analytics via Google Tag Manager measures page and menu views. Meta Pixel and Conversions API measure visits and contacts from ads. Microsoft Clarity shows clicks, scrolling and session replays with sensitive details masked. Clarity advertising cookies are off.',
    ),
    (
        'এই সেবাগুলো কুকি ব্যবহার করতে পারে। আমাদের তৈরি ইভেন্টে GPS অবস্থান, ঠিকানা, ফর্মের লেখা বা মেসেজ পাঠাই না। আপনার পছন্দ এই ব্রাউজারে ১৮০ দিন মনে রাখি। পৃষ্ঠার নিচে যেকোনো সময় অনুমতি ফিরিয়ে নিতে পারেন।',
        'These services may use cookies. Our custom events exclude GPS coordinates, addresses, form entries and messages. This browser remembers your choices for 180 days. You can withdraw permission at any time in the footer.',
    ),
)
retired_copy=set()

def prepare(page):
    d=html.document_fromstring(text(base/(Path(page).name+'.html')).replace(raw,root+'/images/'))
    d.xpath('//meta[@name="referrer"]')[0].set('content','strict-origin-when-cross-origin')
    d.xpath('//meta[@name="robots"]')[0].set('content','index, follow, max-image-preview:large')
    # Keep the existing explanation of which details the shop and rider receive.
    clause=d.get_element_by_id('privacy')
    first,usage,obsolete=clause.findall('p')
    assert obsolete.text.startswith('আপনার পাঠানো মেসেজ সংশ্লিষ্ট চ্যাটে থাকে।')
    intro,=d.xpath('//*[@id="page-order"]//p[starts-with(., "তালিকা আর এলাকা")]')
    hint,=d.xpath('//form[@id="order-form"]/p[@class="hint"]')
    review=d.get_element_by_id('wa-draft')
    retired_copy.update(n.text.strip() for n in (first,obsolete,intro,hint,review))
    first.text=draft_notice[0]
    intro.text=order_intro[0]
    hint.text=order_hint[0]
    review.text=review_label[0]+' '
    clause.remove(obsolete)
    for bn,_ in privacy_notes:
        paragraph=html.Element('p')
        paragraph.text=bn
        clause.append(paragraph)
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
dictionary=json.loads(text(enfile))
for old_notice in retired_copy:
    del dictionary[old_notice]
dictionary.update((order_intro,order_hint,review_label,draft_notice,*privacy_notes))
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
common=replace(common,'o(),t.reportValidity()||e.preventDefault()','e.preventDefault();o();if(t.reportValidity())window.AaschiDelivery.review(r.draftURL)')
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
location_assets=delivery_assets(src,asset)
for page,d in docs.items():
    for el in d.xpath('//link[starts-with(@href,"/assets/")]|//script[starts-with(@src,"/assets/")]'):
        attr='href' if el.tag=='link' else 'src'
        el.set(attr,assets[el.get(attr).split('/')[-1]])
    add_delivery(d,src,location_assets)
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
# The router accepts only these published tokens. Match analytics.js toCode().
def route_codes(doc):
    tokens=doc.xpath('//input[@class="as-route-input"]/@value')
    codes=sorted(re.sub(r'[/-]', '_', token) for token in tokens)
    assert len(codes)==len(set(codes))==40
    assert all(re.fullmatch(r'[a-z]+(?:_[a-z]+)*', code) for code in codes)
    return codes
codes=route_codes(docs['home'])
assert all(route_codes(doc)==codes for doc in docs.values())
put('_worker.js',replace(text(src/'counts-worker.js'),'__ROUTE_CODES__',js(codes)))
put('_routes.json',js({'version':1,'include':['/_counts'],'exclude':[]}))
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
