"""Run against the optional local model. No response substitution."""
from playwright.sync_api import sync_playwright
from urllib.request import urlopen
import json
import browser as t

def verify_options(page, data):
    assert page.locator('.ai-caption').is_visible()
    assert data['question']==page.locator('h1').inner_text()
    assert page.locator('.option-text').all_inner_texts()[:3]==data['options']
    t.choose(page,'v1')

def verify_prompt(page, data):
    out=t.output(page)
    assert data['question'] in out and data['options'][1] in out
    assert data['options'][0] not in out and data['options'][2] not in out
    print('Selected',data['options'][1],flush=True)

if __name__=='__main__':
    assert json.load(urlopen(t.base+'api/status'))['local']
    with sync_playwright() as pw:
        t.b=t.browser(pw)
        with t.run(1280,920,offline=False) as p:
            with p.expect_response(lambda r:r.url.endswith('/api/question'),timeout=30000) as response:
                t.start(p,'I want a website for a vintage motorcycle museum. The main audience is potential visitors.')
            s=response.value.json()
            assert s.get('source')=='local',s
            print(s,flush=True)
            p.wait_for_function("JSON.parse(localStorage.getItem('folio.personal.v1'))[0].suggestion")
            def inspect(page):
                verify_options(page,s)
                t.shot(page,'tailored')
            t.finish(p,{'focus':inspect,'goal':'v3'})
            verify_prompt(p,s)
            t.report('Live question before the decision. Exactly the chosen option enters the prompt')
        with t.run(390,844,offline=False) as p:
            with p.expect_response(lambda r:r.url.endswith('/api/question'),timeout=30000) as response:
                t.start(p,'Create a website for a pottery studio to exhibit its latest work.')
                while t.nextkey(p)!='focus':
                    t.choose(p,'v3' if t.nextkey(p)=='goal' else 'v0')
                    t.go(p)
                title=p.locator('h1').inner_text()
                t.choose(p)
            s=response.value.json()
            print(s,flush=True)
            assert s.get('source')=='local',s
            p.wait_for_function("JSON.parse(localStorage.getItem('folio.personal.v1'))[0].alternative")
            assert title==p.locator('h1').inner_text()
            assert p.locator('#ans-v0').is_checked()
            t.go(p)
            t.finish(p)
            t.click(p,'deepen')
            p.locator('[data-do=more][data-id=smart]').click()
            verify_options(p,s)
            t.go(p)
            verify_prompt(p,s)
            t.report('Late question leaves the current selection unchanged and can be requested at review')
        t.b.close()
