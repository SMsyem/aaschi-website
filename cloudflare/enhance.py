"""Production-only presentation changes. Preview templates remain reusable."""
from lxml import html, etree
import re

# Retired Google Sites layouts. Only prune a rule when every selector
# requires an absent class. Never infer usage from a single page or viewport.
legacy = frozenset("""
area-note as-brand as-brand-caption as-menu-icon as-menu-switch as-nav-bg as-navline as-social band
c4-ask c4-body c4-chips c4-cta c4-empty c4-fields c4-grid c4-guide c4-head c4-item c4-narrowed
c4-shelf c4-state c4-sub-shelf c4-sub-title c4-tools c5-photo-item cat-intro catalog-aisle
catalog-query catalog-shop catalog-tail catalog-tools catalog-types ctrl-title dept-copy dept-photo
dept-tile dot feature-pair footlink footwrap front-art front-copy head-contact hero-frame hero-home
hero-ink hero-layers hero-loc hero-photo hero-photo-0 hero-photo-1 hero-photo-2 hero-switch identity
market-band motion-play noresults number order-grid padend photo-credit pick-0 pick-1 pick-2
product-shelf product-tile quick quick-list rail rail-count rail-tools scene-choice searchbox
service-grid service-pic service-text slide-picks stories story-copy story-photo tile-body tile-meta
v3-example v3-gallery v3-partner v3-partner-body v3-partners v3-photo v3-stories v4-dept-grid v4-depts
v4-gallery v4-hero v4-hero-copy v4-lede v4-local v4-shelf v4-story-strip v5-about-history v5-about-start
v5-menu-note v6-image-pending v6-market-copy v6-market-cover v6-market-head
""".split())

def trim_css(css, markup, scripts):
    obsolete = {cls for cls in legacy if cls not in markup and cls not in scripts}
    def keep_rule(match):
        selectors=match[1]
        if any(c in selectors for c in ('@','(','/*','\\','"',"'",'[')):
            return match[0]
        for selector in selectors.split(','):
            if obsolete.isdisjoint(re.findall(r'\.([a-zA-Z][\w-]*)',selector)):
                return match[0]
        return ''
    return re.sub(r'([^{}]+)\{[^{}]*\}',keep_rule,css)

titles = {
    'home': ('আসছি হোম ডেলিভারি | রেস্টুরেন্টের খাবার ও ঘরের বাজার',
             'Aaschi Home Delivery | Restaurant food and groceries'),
    'order-contact': ('খাবার ও বাজারের অর্ডার ও যোগাযোগ | আসছি', 'Order food and groceries or contact us | Aaschi'),
}
sizes = {
    'home': '(max-width: 620px) 100vw, 65vw',
    'products': '(max-width: 650px) 55vw, 60vw',
    'about': '(max-width: 730px) 100vw, 66vw',
    'services': '(max-width: 730px) 100vw, 53vw',
}
icons = {
    'home':'M3 10 12 3l9 7v11H3z M9 21v-8h6v8',
    'products':'M3 9h18l-2 11H5z M7 9l3-6m7 6-3-6M9 13v3m6-3v3',
    'portfolio/menu-directory':'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14 M5 9h3m-3 4h3m8-4h3m-3 4h3',
    'blog':'M6 14a5 5 0 0 1 0-10 6 6 0 0 1 12 0 5 5 0 0 1 0 10v7H6zM6 17h12',
    'services':'M2 6h12v11H8M4 17H2 M14 9h4l4 5v3h-2m-4 0h-2 M8 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0m12 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
    'about':'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 11v6m0-10v.3',
    'order':'M4 7h16l1 14H3z M8 10V7a4 4 0 1 1 8 0v3',
    'policies':'M12 2 3 6v5q0 7 9 11 9-4 9-11V6z M8 12l3 3 5-6',
}

def navigation(d, page):
    nav = d.get_element_by_id('as-nav')
    anchor = html.fromstring('<a href="/about#page-portfolio/menu-directory" data-as-route="portfolio/menu-directory" target="_self">Menus</a>')
    nav.xpath('./a[@data-as-route="products"]')[0].addnext(anchor)
    for link in nav.xpath('.//a'):
        token = link.get('data-as-route')
        if link.get('href') == '/'+page:
            link.set('aria-current','page')
        svg = etree.Element('svg',viewBox='0 0 24 24',attrib={'aria-hidden':'true'})
        etree.SubElement(svg,'path',d=icons[token])
        svg.tail,link.text = link.text,None
        link.insert(0,svg)
    # Put the mobile disclosure before its controlled links in keyboard order.
    btn = d.get_element_by_id('as-menu-btn')
    nav.addprevious(btn)
    svg = btn.find('svg')
    svg.remove(svg.find('path'))
    for y in (6,12,18):
        etree.SubElement(svg,'path',d=f'M3 {y}h18')

def books(d):
    # Keep original links, image dimensions and text in the cover's normal flow.
    for tile in d.xpath('//a[@class="v7-menu-tile"]|//a[@class="v5-tile" and starts-with(@data-as-route,"portfolio/menu-")]'):
        photo = tile.get('class') == 'v5-tile'
        tile.set('class',tile.get('class')+' menu-volume')
        cover = etree.Element('div',{'class':'menu-cover'})
        for child in list(tile):
            cover.append(child)
        leaf = etree.Element('div',{'class':'menu-leaf','aria-hidden':'true'})
        name = cover.find('.//h3' if photo else 'strong').text
        etree.SubElement(leaf,'b').text=name
        if photo:
            etree.SubElement(leaf,'span').text=cover.find('.//p').text
        text = 'তালিকা দেখুন' if tile.get('data-as-route') in ('portfolio/menu-fruit','portfolio/menu-nasir') else 'মেনু দেখুন'
        etree.SubElement(leaf,'em').text=text
        tile.extend([leaf,cover])

def prepare_page(d,page):
    navigation(d,page)
    # The standalone version uses real anchors. Remove duplicate, hidden Google Sites labels.
    for label in d.xpath('//label[starts-with(@class,"as-local ")]'):
        assert label.getprevious().tag=='a' and not label.xpath('.//*[@id]')
        label.drop_tree()
    for node in d.xpath('//span[@class="c5-anchor"]'):
        # Keep category targets focusable and give them readable, translatable text.
        node.text=node.attrib.pop('aria-label')
    books(d)
    for key,value in sizes.items():
        view = 'page-'+key
        image=d.xpath('//*[@id=$key]//img[@srcset]',key=view)[0]
        image.set('sizes',value)
        if page==key:
            preload=d.xpath('//link[@rel="preload" and @as="image"]')[0]
            assert preload.get('href')==image.get('src')
            preload.set('imagesizes',value)
    if page=='recipe':
        img=d.xpath('//*[@id="page-blog"]//img')[0]
        d.find('head').insert(3,etree.Element('link',{'rel':'preload','as':'image','href':img.get('src'),'fetchpriority':'high'}))
    if page in titles:
        name=titles[page][0]
        d.find('head/title').text=name
        for node in d.xpath('//meta[@property="og:title" or @name="twitter:title"]'):
            node.set('content',name)
    return d
