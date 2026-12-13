from playwright.sync_api import sync_playwright
from pathlib import Path
import base64
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
    p=browser.new_page()
    p.set_content('<!doctype html><meta charset="utf-8"><title>Systems Engineering landscape</title>')
    p.add_script_tag(path="build/landscape.js")
    for mode,name in [('1600,560,false','lake'),('640,440,true','lake-small')]:
        raw=base64.b64decode(p.evaluate('() => paint('+mode+')'))
        Path('assets/'+name+'.webp').write_bytes(raw)
        print(name,len(raw))
    browser.close()
