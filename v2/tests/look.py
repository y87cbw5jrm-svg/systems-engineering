from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
here=Path(__file__).parent/'screens'
here.mkdir(exist_ok=True)
base='http://127.0.0.1:3000/'
def shot(page,name):
    page.mouse.move(0,0)
    page.evaluate('document.fonts.ready')
    page.screenshot(path=here/(name+'.png'),animations='disabled',full_page=True)
def browser(pw):
    return pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
if __name__=='__main__':
    with sync_playwright() as pw:
        b=browser(pw)
        for w,h in [(1440,900),(1280,720),(390,844),(768,1024),(320,640),(1920,1080)]:
            if len(sys.argv)>1 and str(w) not in sys.argv[1:]:continue
            p=b.new_page(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=w<600)
            p.on('pageerror',lambda err: print("ERROR",err))
            p.on('console',lambda msg: print(msg.text[:240]) if msg.type=='error' else None)
            p.goto(base+'Systems-Engineering.html')
            p.set_default_timeout(3900)
            p.wait_for_selector('#idea')
            shot(p,'home'+str(w))
            print(w,h,p.evaluate("({w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight})"))
            if w in [390,1440,1280]:
                p.locator('.chip').first.click()
                p.locator('.primary').click()
                shot(p,'start'+str(w))
                for i in range(13):
                    if p.locator('#qa').count():
                        print(p.locator('h1').inner_text())
                        if p.locator('[data-choice=clear]').count():
                            p.get_by_text('No further limits',exact=True).click()
                        else:p.locator('.option').first.click()
                        if p.locator('[data-choice=base]').count():shot(p,'check'+str(w))
                        p.locator('.primary').click()
                    elif p.locator('.review-sheet').count():
                        shot(p,'review'+str(w))
                        p.locator('[data-do=approve]').click()
                    elif p.locator('.final-sheet').count():
                        shot(p,'done'+str(w))
                        print(p.locator('#final-text').input_value()[:300]);break
            p.close()
        b.close()
