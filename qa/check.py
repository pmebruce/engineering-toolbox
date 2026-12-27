"""Real browser smoke checks for the toolbox catalog and each calculator."""
import os, re, sys, threading, functools, http.server
from pathlib import Path
from urllib.parse import urlsplit, parse_qs
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ROOT = 'https://pmebruce.github.io/'
CHECK = (HERE/'inspect.js').read_text()
CASES = {
 'fluid-properties': ('.metric strong',1.184),
 'glycol-flow': ('.total-pressure strong',6.622),
 'cold-plate-calculator': ('.temperature-value',32.1),
 'heat-exchanger-estimator': ('.hero-value strong',38.9),
 'rack-liquid': ('.metric strong',144),
 'cabinet-solar': ('.metric b',210.9),
 'heatsink-sizing': ('.capacity-value',161.8),
 'mosfet-heatsink': ('.tile b',24.22),
 'enclosure-thermal': ('.result .big',38.7),
 'thermal-resistance-converter': ('.hero-result strong',0.020667),
 'thermal-chain': ('.result .big',59.7),
 'pcb-k-v2': ('.metric b',1.6),
 'fan-filter': ('#operating .metric b',122.96),
 'fan-noise': ('.result>strong',32),
 'noise-quick': ('section output',33.98),
 'busbar-loss': ('.card>.big',5.53476),
 'capacitor-life': ('#lifeHours',32000),
 'battery-lab': ('.result-primary .result-value',6),
 'battery-thermal-rc': ('.metric strong',2.379),
 'humidity-lab': ('.metric-value>span',60),
 'pipe-condensation': ('.tile b',25.1),
 'cabinet-humidity-stop': ('.highlight strong',-1.32),
 'cabinet-humidity-dehumidify': ('.highlight strong',40.22),
 'forced-heatsink': ('.result .big',75.0),
 'spreading-resistance': ('.result .big',50.7),
 'pcb-via-ipc': ('.result .big',35.5),
 'heat-pipe': ('.result .big',20.7)
}
TABS = {
 'glycol-flow':['矩形流道','系統分析','CoolProp 物性'],
 'heatsink-sizing':['公式與目前計算過程','適用條件與參考資料','比較數據表'],
 'thermal-resistance-converter':['多層串聯','單位轉換'],
 'fan-noise':['噪音疊加','距離換算','降載與轉速'],
 'noise-quick':['噪音疊加'],'capacitor-life':['電容損耗'],'humidity-lab':['條件 B']
}
webkit = '--webkit' in sys.argv
widths = [390,320,430] if webkit else [390,320,375,430,768,1280]
local = '--local' in sys.argv
if local:
    server = http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(
        http.server.SimpleHTTPRequestHandler,directory=sys.argv[sys.argv.index('--local')+1]))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    ROOT = f'http://127.0.0.1:{server.server_port}/'

# Assert actual painted SVG dimensions, including charts in secondary tabs.
FIGURES = {
    'fluid-properties': ('svg#chart',1),
    'glycol-flow': ('.pressure-chart svg.recharts-surface',1),
    'glycol-flow矩形流道': ('.pressure-chart svg.recharts-surface',1),
    'glycol-flow系統分析': ('.system-chart svg.recharts-surface',1),
    'heat-exchanger-estimator': ('.flow-schematic svg',1),
    'cabinet-solar': ('main svg[role="img"]',2),
    'mosfet-heatsink': ('#assembly,#plot',2),
    'enclosure-thermal': ('#chart svg',1),
    'thermal-chain': ('#chart svg',1),
    'pcb-k-v2': ('main svg[role="img"]',2),
    'fan-filter': ('#chart svg',1),
    'fan-noise': ('#noise-chart svg',1),
    'fan-noise距離換算': ('#prop-chart svg',1),
    'fan-noise降載與轉速': ('#derating-chart svg',1),
    'fan-noise實測風量': ('#speed-flowChart svg,#derating-chart svg',2),
    'busbar-loss': ('svg.schematic',1),
    'battery-lab#hvac-sizing': ('.chart-scroll svg',2),
    'battery-thermal-rc': ('svg#chart',1),
    'humidity-lab': ('#psych-chart svg',1),
    'humidity-lab條件 B': ('#psych-chart svg',1),
    'pipe-condensation': ('main svg[role="img"]',1),
    'cabinet-humidity-stop': ('main svg[role="img"]',1),
    'cabinet-humidity-dehumidify': ('main svg[role="img"]',1),
    'forced-heatsink': ('#chart svg',1),
    'spreading-resistance': ('#schematic-plan,#schematic-section,#chart svg',3),
    'pcb-via-ipc': ('#chart svg',1),
    'heat-pipe': ('#chart svg',1)
}

def verify_graphics(page,tag):
    if tag not in FIGURES:
        return
    selector,minimum=FIGURES[tag]
    page.wait_for_function("""([selector,minimum])=>{
        const figures=[...document.querySelectorAll(selector)].filter(svg=>svg.getClientRects().length)
        if(figures.length<minimum)return false
        return figures.every(svg=>{
            const r=svg.getBoundingClientRect()
            if(r.width<90||r.height<40||getComputedStyle(svg).visibility!=='visible')return false
            const painted=el=>{
                const c=getComputedStyle(el), b=el.getBoundingClientRect()
                return c.visibility==='visible' && Number(c.opacity)>0 &&
                    (c.stroke!=='none'||c.fill!=='none') &&
                    b.right>r.left && b.left<r.right && b.bottom>r.top && b.top<r.bottom
            }
            if(svg.matches('.recharts-surface')){
                const lines=[...svg.querySelectorAll('.recharts-line-curve')]
                return lines.length===2 && lines.every(line=>painted(line) &&
                    getComputedStyle(line).stroke!=='none' &&
                    line.getBoundingClientRect().width>r.width/2) &&
                    svg.querySelectorAll('.recharts-cartesian-axis-tick-value').length>1
            }
            return [...svg.querySelectorAll('path,polyline,rect,circle,polygon,line,ellipse')]
                .filter(el=>!el.closest('defs')&&painted(el)).length>=2
        })
    }""",arg=[selector,minimum],timeout=4500)

errors = []
def inspect(page, tag, width):
    page.set_viewport_size(dict(width=width,height=844))
    page.wait_for_timeout(350 if 'glycol' in tag else 100)
    verify_graphics(page,tag)
    d = page.evaluate(CHECK)
    if d['w']>width or d['low'] or d['clip'] or not d['count']:
        errors.append((tag,width,d))
    if width<=430:
        geometry = page.evaluate("""() => {
            const h=document.querySelector('header.tool-hero,header.et-heading')
            const a=h?.querySelector('a.tool-home-link')
            if (!a) return []
            const box=h.getBoundingClientRect(), back=a.getBoundingClientRect()
            return [box.left,innerWidth-box.right,back.left,back.height,
                    parseFloat(getComputedStyle(h.querySelector('h1')).fontSize)].map(Math.round)
        }""")
        if geometry != [16,16,32,46,24]:
            errors.append((tag,width,'header',geometry))
    links = page.locator('a:visible').filter(has_text='工程工具箱')
    if links.count()!=1 or urlsplit(links.first.evaluate('a=>a.href')).path!='/engineering-toolbox/':
        errors.append((tag,width,'back link'))

def expand(page):
    page.evaluate("document.querySelectorAll('details').forEach(x=>x.open=true)")

def check_fin_chart(p):
    p.wait_for_function("""() => {
        const chart = document.querySelector('.chart-panel .chart-container')
        const svg = chart?.querySelector('svg.recharts-surface')
        if (!svg || chart.clientWidth < 100) return false
        const rect = svg.getBoundingClientRect()
        const lines = [...svg.querySelectorAll('path.recharts-line-curve')]
        return Math.abs(rect.width-chart.clientWidth)<2 && rect.height>100 &&
            lines.length===3 && lines.every(line=>{
                const r=line.getBoundingClientRect()
                return r.width>rect.width/2 && r.left>=rect.left-1 &&
                       r.right<=rect.right+1 && r.top>=rect.top-1 && r.bottom<=rect.bottom+1 &&
                       getComputedStyle(line).stroke!=='none'
            })
    }""",timeout=6000)

def horizontal_chart(p):
    p.locator('#orientation').click()
    p.get_by_role('option',name='水平擺放・鰭片朝上').click()
    for _ in range(4):
        p.get_by_role('button',name='減少一片鰭片').click()
    assert p.locator('.fin-adjust span').inner_text().strip()=='10 片'
    assert '水平鰭片朝上' in p.locator('.chart-description').inner_text()
    check_fin_chart(p)

def run(b):
    p=b.new_page(is_mobile=webkit,has_touch=webkit,device_scale_factor=3 if webkit else 1,service_workers='block',color_scheme='dark',viewport=dict(width=390,height=844))
    if '--candidate' in sys.argv:
        p.route('**/engineering-toolbox/appearance.js*',lambda r:r.fulfill(path=HERE.parent/'appearance.js'))
        p.route('**/engineering-toolbox/guide.js*',lambda r:r.fulfill(path=HERE.parent/'guide.js',content_type='text/javascript'))
    resize_notices = {}
    def page_error(e):
        # WebKit may defer one chart notification when we resize the viewport.
        if str(e) == 'ResizeObserver loop completed with undelivered notifications.':
            k=(p.url,p.viewport_size['width'])
            resize_notices[k]=resize_notices.get(k,0)+1
            print('ResizeObserver',k,resize_notices[k])
            if resize_notices[k]<=1:
                return
        errors.append((p.url,str(e)))
    p.on('pageerror',page_error)
    p.goto(ROOT+'engineering-toolbox/',wait_until='domcontentloaded')
    p.wait_for_selector('#et-ui',state='attached')
    links=p.locator('#catalog a.open').evaluate_all('els=>els.map(x=>x.href)')
    seen=set()
    for link in links:
        assert link.startswith((ROOT,'https://pmebruce.github.io/')),link
        u=urlsplit(link)
        key=u.path.removesuffix('index.html').strip('/').split('/')[-1]
        if key=='cabinet-humidity':
            key+='-'+parse_qs(u.query)['mode'][0]
        assert key not in seen,key
        seen.add(key)
        path=u.path.lstrip('/')
        if local:
            path=path.replace('humidity-lab/','humidity-lab/dist/').replace('heatsink-sizing/','heatsink-sizing/docs/')
        url=ROOT+path+'?'+u.query
        p.goto(url,wait_until='domcontentloaded')
        p.wait_for_selector('#et-ui',state='attached')
        guide = p.locator('#et-guide')
        guide.locator('#fold').wait_for(timeout=10000)
        if guide.locator('#fold').get_attribute('aria-expanded')=='false':
            guide.locator('#fold').click()
        guide.locator('#picture svg').wait_for(timeout=10000)
        guide.locator('.params button').first.wait_for(state='visible',timeout=10000)
        assert guide.locator('#help').inner_text().strip(),key
        assert not guide.locator('#zoom,dialog').count(),key
        guide.locator('#picture svg').evaluate('el=>el.dispatchEvent(new MouseEvent("click",{bubbles:true,composed:true}))')
        assert not p.locator('dialog[open]').count(),key
        assert not guide.get_by_role('button',name=re.compile('放大')).count(),key
        card = p.locator('#et-info')
        toggle = card.get_by_role('button',name='工程資訊')
        toggle.wait_for(timeout=8000)
        assert card.count()==1 and not card.locator('dl').is_visible(),key
        assert card.get_attribute('data-topic')==('heat' if key=='battery-lab' else key),key
        for state in [True,False,True]:
            toggle.click(timeout=3500)
            assert card.locator('dl').is_visible()==state,key
            assert toggle.get_attribute('aria-expanded')==str(state).lower(),key
        assert card.locator('dt').all_text_contents()==['計算原理','輸入與單位','適用條件','判讀提醒']
        assert len(card.locator('dd:visible').all_text_contents())==4
        if key=='mosfet-heatsink':
            assert p.locator('#n').input_value()=='4'
            assert '3 條風道' in p.locator('#drawing-note').inner_text()
            for view in ['side','back','front']:
                p.locator(f'button[data-view="{view}"]').click()
                assert p.locator(f'[data-view="{view}"]').get_attribute('aria-pressed')=='true'
            p.fill('#n','12')
            assert '41.33 W' in p.locator('#tiles').inner_text()
            p.fill('#n','4')
        selector,expected=CASES[key]
        out=p.locator(selector+':visible').first
        out.wait_for()
        p.wait_for_timeout(400)
        value=out.inner_text().replace(',','').replace('−','-')
        actual=float(re.search(r'-?\d+(?:\.\d+)?',value)[0])
        print(key,actual,flush=True)
        if actual!=expected:
            errors.append((key,actual,expected))
        if key=='cold-plate-calculator':
            assert p.locator('.calculation-step:visible').count()==6
        if key=='fan-filter':
            grades=p.locator('#grade-guide')
            assert not grades.evaluate('e=>e.open')
            grades.locator('summary').click()
            assert grades.locator('tr[data-grade]').count()==9
        expand(p)
        for width in widths:
            inspect(p,key,width)
            if key=="heatsink-sizing":
                check_fin_chart(p)
        p.set_viewport_size(dict(width=390,height=844))
        if key=='heatsink-sizing':
            horizontal_chart(p)
            print('Horizontal, 10 fins',out.inner_text(),flush=True)
        if key=='battery-lab':
            p.get_by_text('全部',exact=True).first.click()
            refs=p.locator('a.finder-card').evaluate_all('es=>es.map(e=>e.hash)')
            assert len(refs)>=12 and all(refs)
            for ref in refs:
                p.goto(url+ref)
                p.wait_for_timeout(180)
                expand(p)
                assert card.get_attribute('data-topic')==ref[1:],ref
                inspect(p,key+ref,390)
        if key=='glycol-flow':
            p.fill('#flow','8')
            p.wait_for_timeout(450)
            verify_graphics(p,key)
            p.fill('#flow','6')
        if key=='fan-filter':
            original=p.locator('#filterText').input_value()
            p.select_option('#count','3')
            for variant in ['g2','g3a','g3b','g4a','g4b','mesh','none','m5']:
                p.select_option('#media',variant)
                selected=grades.locator('tr[aria-current=true]')
                if variant in ('mesh','none'):
                    assert selected.count()==0
                else:
                    assert selected.get_attribute('data-grade')==variant[:2].upper()
                assert grades.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
                assert p.locator('#count').input_value()=='3'
                assert p.locator('#width').input_value()=='263'
                assert p.locator('#advanced-output').is_visible(),variant
                assert not p.locator('#error').is_visible(),variant
                if variant!='m5':
                    assert '面風速' in p.locator('#media-result').inner_text(),variant
                if variant=='none':
                    assert '濾網壓降 0 Pa' in p.locator('#media-result').inner_text()
                if variant=='g4b':
                    assert '2 m/s　69 Pa' in p.locator('#preset-values').text_content()
            p.select_option('#media','')
            assert selected.count()==0
            grades.locator('summary').click()
            p.select_option('#count','2')
            assert p.locator('#filterText').input_value()==original
            p.select_option('#dustMode','1.25')
            assert p.locator('#dirty').input_value()=='1.25'
            p.select_option('#dustMode','ratio')
            p.fill('#cleanPa','50')
            p.fill('#finalPa','150')
            assert p.locator('#dirty').input_value()=='3'
            assert '81.32' in p.locator('#dustReadout').inner_text()
            assert p.locator('#dustPlot svg').is_visible()
            p.fill('#cleanPa','0')
            assert p.locator('#error').is_visible()
            p.fill('#cleanPa','50')
            p.select_option('#dustMode','custom')
            p.fill('#dirty','1.75')
            assert '1.75' in p.locator('#dustReadout').inner_text()
            p.select_option('#dustMode','1.5')
        if key in ('fluid-properties','fan-filter'):
            dropdown,options = ('#chart-property',['rho','cp','k','mu']) if key=='fluid-properties' else ('#displayFlow',['m3/h','L/s','m3/s','CFM'])
            for option in options:
                p.select_option(dropdown,option)
                verify_graphics(p,key)
        for label in TABS.get(key,[]):
            p.get_by_text(label,exact=True).first.click(timeout=5000)
            expand(p)
            p.wait_for_timeout(300)
            inspect(p,key+label,390)
        if key=='fan-noise':
            p.select_option('#speed-flowMode','measured')
            p.fill('#speed-flowPoints','3200,3.9\n6000,7.2\n9360,11.3')
            verify_graphics(p,'fan-noise實測風量')
    assert seen==set(CASES),set(CASES)-seen

with sync_playwright() as w:
    browser=w.webkit.launch() if webkit else w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    run(browser)
    browser.close()
for issue in errors:
    print(issue)
sys.exit(bool(errors))
