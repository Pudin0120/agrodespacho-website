from playwright.sync_api import sync_playwright
from pathlib import Path
from subprocess import Popen,DEVNULL
import time, os
server=Popen(['python','-m','http.server','8765','--bind','127.0.0.1','--directory','dist'],stdout=DEVNULL,stderr=DEVNULL)
try:
 time.sleep(.5)
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM') or ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),headless=True,args=['--no-sandbox'])
  page=browser.new_page(viewport={'width':1440,'height':1000},reduced_motion='reduce'); errors=[]; page.on('pageerror',lambda e:errors.append(str(e)))
  def load(path='/'):
   if not os.environ.get('OFFLINE_DOM'):
    page.goto('http://127.0.0.1:8765'+path);return
   # Local DOM smoke test; no network navigation, server or CSP validation.
   import base64,re
   file=Path('dist')/path.lstrip('/')/'index.html'
   html=file.read_text();css=Path('dist/assets/site.css').read_text()
   html=html.replace('<link rel="stylesheet" href="/assets/site.css">','<style>'+css+'</style>')
   html=html.replace('<link rel="stylesheet" href="/assets/conversion.css">','<style>'+Path('dist/assets/conversion.css').read_text()+'</style>')
   html=html.replace('<script src="/assets/conversion.js" defer></script>','')
   html=re.sub(r'<script src="/assets/site.js" type="module"></script>','',html)
   for filename in ['logo.svg','territory.svg']:
    data=base64.b64encode((Path('dist/assets')/filename).read_bytes()).decode()
    html=html.replace('src="/assets/'+filename+'"','src="data:image/svg+xml;base64,'+data+'"')
   page.set_content(html)
   if path=='/':
    model=Path('dist/assets/model.js').read_text().replace('export ','')
    script=Path('dist/assets/site.js').read_text().split('\n',1)[1]
    page.add_script_tag(content='(()=>{'+model+'\n'+script+'})()')
    page.add_script_tag(content=Path('dist/assets/conversion.js').read_text())
  load();page.wait_for_selector('.demo-kpis');
  if not os.environ.get('OFFLINE_DOM'):
   page.locator('.hero a[href="#finanzas"]').click()
   page.wait_for_selector('#fi-events li')
   assert page.url.endswith('#finanzas')
   assert len(page.locator('#fi-events li').all()) == 3
   assert page.locator('#fi-line').get_attribute('d').startswith('M48 50')
   for control, value in [('fi-days','30'), ('fi-cost','1000000')]:
    page.eval_on_selector('#'+control, "el => {el.selectedIndex=-1; el.dispatchEvent(new Event('change'))}")
    assert page.locator('#fi-results').is_hidden()
    assert 'Selecciona' in page.locator('#fi-message').inner_text()
    page.select_option('#'+control,value)
    assert page.locator('#fi-results').is_visible()
   assert '2.000.000' in page.locator('#fi-gap').inner_text()
   page.select_option('#fi-days','15')
   assert 'antes' in page.locator('#fi-message').inner_text()
   page.select_option('#fi-cost','1500000')
   page.select_option('#fi-days','45')
   assert '25 días' in page.locator('#fi-message').inner_text()
   assert 'H378 V54' in page.locator('#fi-line').get_attribute('d')
   assert page.locator('#fi-events li').last.inner_text().startswith('Día 45')
   assert page.locator('#finanzas a[href^="https://wa.me/"]').count()==1
   page.evaluate('window.scrollTo(0,0)')
   assert '2.500.000' in page.locator('#fi-margin').inner_text()
   assert '2.500.000' in page.locator('#fi-gap').inner_text()
  for width in [320,360,390,600,768,1024,1440,1920]:
   page.set_viewport_size({'width':width,'height':950});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),f'Horizontal overflow: {width}';print('Responsive:',width)
  page.set_viewport_size({'width':1440,'height':1000});page.screenshot(path=str(Path(os.environ.get('SCREENSHOT_DIR','/mnt/data'))/'agrodespacho-preview-desktop.png'),full_page=False)
  page.locator('[data-fit=cuentas]').click();assert 'Entiende cuánto' in page.locator('#fit-result-title').inner_text();assert 'finance'==page.locator('#fit-demo').get_attribute('data-view');assert 'Precios%20y%20cuentas' in page.locator('#fit-whatsapp').get_attribute('href');page.locator('#fit-demo').click();assert page.locator('[data-tab=finance]').get_attribute('aria-pressed')=='true'
  page.locator('[data-view=dispatch]').first.click();assert page.locator('[data-tab=dispatch]').get_attribute('aria-pressed')=='true'
  page.locator('[name=kg]').fill('999999');page.locator('#dispatch-form button').click();assert 'Revisa' in page.locator('#demo-status').inner_text()
  page.locator('[name=kg]').fill('500');page.locator('#dispatch-form button').click();assert 'AD-1045 creado' in page.locator('#demo-status').inner_text();page.locator('[data-tab=inventory]').click();assert page.locator('meter').first.get_attribute('value')=='1000';page.locator('[data-tab=dispatch]').click()
  page.locator('[data-advance=AD-1045]').click();assert 'En tránsito' in page.locator('#demo-status').inner_text();page.locator('[data-advance=AD-1045]').click();assert 'Entregado' in page.locator('#demo-status').inner_text()
  page.locator('[data-tab=finance]').click();assert '12.050.000' in page.locator('#demo-panel').inner_text()
  page.locator('[data-tab=trace]').click();assert 'Entrega registrada' in page.locator('#demo-panel').inner_text()
  page.locator('#reset').click();assert 'restauraron' in page.locator('#demo-status').inner_text();page.locator('#demo').scroll_into_view_if_needed();page.screenshot(path=str(Path(os.environ.get('SCREENSHOT_DIR','/mnt/data'))/'agrodespacho-preview-demo.png'))
  page.locator('[data-sector=transportador]').click();assert 'Cada viaje' in page.locator('#sector-detail').inner_text();page.locator('#sector-detail a').click();assert page.locator('[name=interest]').input_value()=='Operadores logísticos'
  page.locator('#lead-form [name=name]').fill('Persona de prueba');page.locator('[name=company]').fill('Empresa ficticia');page.locator('[name=email]').fill('demo@example.com');page.locator('[name=consent]').check();page.locator('#lead-form button[type=submit]').click();assert 'demo%40example.com' in page.locator('#lead-email').get_attribute('href');assert page.locator('#lead-result').is_visible();page.locator('[name=company]').fill('Otra');assert page.locator('#lead-result').is_hidden()
  page.locator('[name=email]').fill('');page.locator('[name=company]').fill('');page.locator('#lead-form button[type=submit]').click();assert page.locator('#lead-result').is_visible();assert 'No%20indicado' in page.locator('#lead-email').get_attribute('href')
  page.locator('#hourly').fill('20000');assert '1.386.667' in page.locator('#money-result').inner_text()
  page.set_viewport_size({'width':390,'height':844});load();page.wait_for_selector('.demo-kpis');page.evaluate('window.scrollTo(0,0)');page.screenshot(path=str(Path(os.environ.get('SCREENSHOT_DIR','/mnt/data'))/'agrodespacho-preview-mobile.png'));page.locator('.menu').click();assert page.locator('#navigation').is_visible();page.keyboard.press('Escape');assert page.locator('#navigation').is_hidden()
  load('/en/');assert page.locator('h1').is_visible();assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');assert not errors, errors
  print('Browser checks passed: flows, calculator, form, mobile navigation and English page. No JS errors.');browser.close()
finally:server.terminate();server.wait()
