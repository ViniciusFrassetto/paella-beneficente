from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
server = ThreadingHTTPServer(('127.0.0.1', 8765), partial(SimpleHTTPRequestHandler, directory='/mnt/data/paella-institucional-v3'))
Thread(target=server.serve_forever,daemon=True).start()
site = 'http://127.0.0.1:8765/'
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium', headless=True, args=['--no-sandbox'])
    for width,height,label in [(1440,900,'desktop'),(390,844,'mobile'),(768,1024,'tablet')]:
        page=browser.new_page(viewport={'width':width,'height':height},device_scale_factor=1)
        errors=[]
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(site,wait_until='load')
        page.wait_for_timeout(800)
        page.screenshot(path=f'/mnt/data/paella-v3-{label}.png',full_page=True,animations='disabled')
        print(label, 'title:',page.title(),'errors:',errors, 'dimensions:',page.evaluate('''() => ({viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth,hero:document.querySelector('.hero').getBoundingClientRect().height})'''))
        page.locator('[data-app-download]').first.click()
        print('dialog opened?',page.locator('#appDialog').evaluate('(d)=>d.open'))
        page.locator('#dialogOk').click()
        page.locator('#nextScreen').click()
        print('preview after arrow:',page.locator('#previewDescription').inner_text())
        if width < 980:
           page.locator('#menuButton').click()
           print('menu:',page.locator('#menuButton').get_attribute('aria-expanded'))
           page.locator('#mobileMenu a').first.click()
        page.close()
    browser.close()
