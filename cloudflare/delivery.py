"""Integrate delivery controls into the existing Aaschi static pages."""
import json
from lxml import html, etree


def delivery_assets(src, asset):
    def read(name):
        return (src / ('delivery-' + name)).read_text('utf8')

    script = read('location.js')
    for name in ('rates.json', 'chakaria.json', 'roads.js', 'map.js'):
        data = read(name)
        if name == 'rates.json':
            rates = json.loads(data)
            if rates.get('approved') is not True:
                rates['approved'] = False
                rates['tiers'] = []
                rates['area']['maxMeters'] = None
                data = json.dumps(rates, ensure_ascii=False, separators=(',', ':'))
        path = '/assets/' + name
        if path not in script:
            raise ValueError('Missing lazy asset reference ' + path)
        script = script.replace(path, asset(*name.split('.'), data))
    return asset('location', 'css', read('location.css')), asset('location', 'js', script)


def add_delivery(doc, src, urls):
    brand, = doc.xpath('//a[@class="cf-brand"]')
    brand.find('span').drop_tree()
    brand.set('aria-label', 'Aaschi Home')
    brand.addnext(html.fromstring((src / 'delivery-trigger.html').read_text('utf8')))
    bar, = doc.xpath('//*[@class="as-contact-mini"]')
    wa, = bar.xpath('./a[starts-with(@href,"https://wa.me/")]')
    for link in bar.xpath('./a'):
        bar.remove(link)
    wa.text = None
    for el in list(wa):
        wa.remove(el)
    wa.set('class', 'as-soc-ico mini-wa')
    wa.set('title', 'WhatsApp · 01615231019')
    wa.set('aria-label', 'WhatsApp 01615231019')
    wa.append(html.fromstring('<svg class="as-ico as-ico-wa" aria-hidden="true"><use href="#as-i-wa"></use></svg>'))
    bar.find('span').insert(0, wa)
    ig = doc.get_element_by_id('as-i-ig')
    ig.getparent().append(html.fromstring(
        '<radialGradient id="ig-spectrum" cx="25%" cy="105%" r="120%">'
        '<stop stop-color="#ffdc80"/><stop offset=".28" stop-color="#ff7a00"/>'
        '<stop offset=".59" stop-color="#ff0069"/><stop offset=".84" stop-color="#d300c5"/>'
        '<stop offset="1" stop-color="#7638fa"/></radialGradient>'))
    ig.insert(0, etree.Element('rect', x='0', y='0', width='24', height='24', rx='6', fill='url(#ig-spectrum)'))
    for child in list(ig)[1:]:
        child.set('stroke' if child.get('stroke') else 'fill', '#fff')
    css, script = urls
    head = doc.find('head')
    head.append(etree.Element('link', rel='stylesheet', href=css))
    head.append(etree.Element('script', src=script, defer='defer'))
    doc.find('body').append(html.fromstring((src / 'delivery-dialog.html').read_text('utf8')))
