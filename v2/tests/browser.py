"""End-to-end browser regression checks for both distributions. No external APIs."""
from look import browser,base,shot
from playwright.sync_api import sync_playwright
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.request import urlopen
from contextlib import contextmanager
import json,sys,os
errors=[]
@contextmanager
def run(w=1260,h=820,offline=True,simulate_model=False):
    ctx=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=w<600,
                     permissions=['clipboard-read','clipboard-write'],reduced_motion='reduce')
    p=ctx.new_page();p.set_default_timeout(3600)
    if simulate_model:
        # The app checks availability on load, before requesting a question.
        p.route('**/api/status',lambda r:r.fulfill(json={'local':True}))
    p.on('pageerror',lambda exc:errors.append(str(exc)))
    req=[]
    p.on('request',lambda r:req.append(r.url))
    p.goto(base+('Systems-Engineering.html' if offline else ''))
    if offline:ctx.set_offline(True)
    try:
        yield p
        assert not errors,errors
        if offline:assert not [u for u in req[1:] if u.startswith('http')],req
    except Exception:
        print('Failure page:',p.locator('body').inner_text()[:1000],errors)
        shot(p,'failure')
        raise
    finally:ctx.close()
def click(p,action):
    p.locator('[data-do="'+action+'"]:visible').first.click()
def choose(p,val='v0'):
    p.locator(f'[data-choice="{val}"] label.option').click()
def go(p):
    p.locator('#qa .primary:visible').click()
def start(p,idea):
    p.locator('#idea').fill(idea)
    p.locator('.composer button[type=submit]').click()
def active(p):
    obj=json.loads(p.evaluate('localStorage.getItem("folio.personal.v1")') or '[]')
    return obj[0] if obj else {}
def nextkey(p):return active(p).get('step')
def actionVisible(p):
    return p.locator('#qa .primary').evaluate('(b)=>b.getBoundingClientRect().bottom<=innerHeight+2')
def finish(p,choices=None,checkmobile=False):
    choices=choices or {}
    for _ in range(22):
        if p.locator('.review-sheet').count():return
        if p.locator('.final-sheet').count():return
        current=nextkey(p)
        if checkmobile:
            assert actionVisible(p),(p.viewport_size,current,p.locator('#qa .primary').bounding_box())
        assert not p.evaluate('document.documentElement.scrollWidth > innerWidth + 2')
        step=choices.get(current,'clear' if current=='limits' else None)
        if callable(step):step(p)
        elif step:choose(p,step)
        else:p.locator('label.option').first.click()
        go(p)
    raise AssertionError("Couldn't finish")
def report(label):
    print('PASS:',label,flush=True)
def output(p):
    click(p,'approve');return p.locator('#final-text').input_value()
def base_cases():
    with run() as p:
        p.locator('button[type=submit]').click()
        assert p.locator('#idea-error').is_visible()
        click(p,'sample')
        assert 'architecture' in p.locator('#idea').input_value()
        p.locator('#notes').set_input_files({'name':'contact.txt','mimeType':'text/plain','buffer':b'Highlight townhouses.'})
        p.get_by_text('Notes added to your idea.',exact=True).wait_for()
        p.locator('#idea').press('Control+Enter')
        assert nextkey(p)=='deliver'
        go(p);assert p.locator('#answer-error').is_visible()
        choose(p);go(p)
        click(p,'back')
        assert p.locator('#ans-v0').is_checked()
        choose(p,'v1');go(p)
        choose(p,'own');go(p)
        assert p.locator('#answer-error').is_visible()
        p.locator('[data-field=own]').fill('Architecture clients in Delft')
        click(p,'detail');p.locator('#detail-text').fill('Mostly first-time buyers.')
        go(p)
        finish(p)
        p.locator('[data-do=check-edit][data-id=must]').first.click()
        p.locator('#judge').fill('Check the gallery on my iPhone and on a desktop.')
        click(p,'save-check')
        assert 'Check the gallery' in p.locator('.answer-set').inner_text()
        out=output(p)
        assert 'Check the gallery on my iPhone' in out and 'Check the main journey at narrow' not in out
        for term in ['Delft','first-time buyers','A clickable prototype','townhouses']:
            assert term in out,term
        assert 'A working website with source files' not in out
        click(p,'copy')
        assert p.evaluate('navigator.clipboard.readText()')==out
        with TemporaryDirectory() as temp:
            with p.expect_download() as info:click(p,'download')
            path=Path(temp)/info.value.suggested_filename
            info.value.save_as(path)
            assert path.read_text()==out+'\n' and path.suffix=='.md'
        p.locator('#final-text').fill(out+'\n\nHand edit: use my own photos.')
        click(p,'library');click(p,'rename');p.locator('#rename').fill('Townhouses');click(p,'rename-save')
        p.get_by_text('Townhouses',exact=True).wait_for();click(p,'open')
        assert 'Hand edit:' in p.locator('#final-text').input_value()
        click(p,'restore');click(p,'confirm')
        assert 'Hand edit:' not in p.locator('#final-text').input_value()
        click(p,'new');assert p.locator('#idea').input_value()==''
        click(p,'library');click(p,'delete');click(p,'confirm');assert not p.locator('.draft-row').count()
        report('Offline. Text import, sample, validation, edits, exact copy, export, restore, rename, delete')
    with run(390,844) as p:
        start(p,'Write a feature article for busy parents so that they can compare school opening times.')
        assert nextkey(p)=='deliver'
        choose(p,'own');p.locator('[data-field=own]').fill('An 800-word column')
        click(p,'home');click(p,'library');click(p,'open')
        assert p.locator('[data-field=own]').input_value()=='An 800-word column'
        go(p);assert nextkey(p)=='focus'
        click(p,'another');choose(p,'trial');go(p)
        assert nextkey(p)=='must'
        choose(p);choose(p,'v1')
        assert len(p.locator('.choice.on').all())==2
        choose(p,'base');assert p.locator('.choice.on').count()==1
        choose(p,'v0');choose(p,'own')
        p.locator('[data-field=own]').fill('Preserve the head teacher’s phrasing')
        p.locator('[data-field=check]').fill('Compare with the interview notes')
        go(p);choose(p,'format');go(p);assert p.locator('#answer-error').is_visible()
        p.locator('[data-field=format]').fill('Markdown')
        choose(p,'resources');p.locator('[data-field=resources]').fill('Friday afternoon')
        go(p);assert nextkey(p)=='follow'
        assert active(p)['answers']['people']['inferred']
        finish(p,checkmobile=True)
        click(p,'deepen');p.locator('[data-do=more][data-id=reference]').click()
        choose(p);go(p);assert p.locator('#answer-error').is_visible()
        p.locator('#detail-text').fill('The article in my notes');go(p)
        for key in ['smart','pitfalls','freedom','style','ambition','must']:
            click(p,'deepen');p.locator(f'[data-do=more][data-id={key}]').click()
            choose(p);go(p)
        assert len(active(p)['extras'])==7
        click(p,'remove-extra');click(p,'confirm')
        assert len(active(p)['extras'])==6
        body=output(p)
        for item in ['800-word column','teacher’s phrasing','interview notes','Friday afternoon','Markdown','wait for my choice','busy parents']:
            assert item in body,item
        assert 'The article in my notes' not in body
        report('Phone. Partial save, custom options, multiple conditions, trial route, 7 further questions')
    with run() as p:
        start(p,'Write an article about cities. I need at least 1000 words.')
        def bounds(p):
            choose(p,'format');p.locator('[data-field=format]').fill('at most 800 words')
        finish(p,{'limits':bounds})
        assert p.locator('.conflict').is_visible()
        assert p.locator('[data-do=approve]').is_disabled()
        p.locator('[data-do=edit-answer][data-id=limits]').click()
        p.locator('[data-field=format]').fill('at most 1200 words')
        go(p)
        assert not p.locator('.conflict').count()
        p.locator('[data-do=edit-answer][data-id=wish]').click()
        choose(p,'v2');go(p)
        body=output(p)
        assert 'at most 1200 words' in body and 'at most 800 words' not in body
        click(p,'review');click(p,'original')
        p.locator('#revised').fill('Design an accessible kitchen for a retired couple')
        click(p,'update');click(p,'confirm')
        assert nextkey(p)=='deliver' and active(p)['answers']['kind']['ids']==['product']
        finish(p);assert '1200' not in output(p)
        report('Conflicting thresholds, targeted corrections and a change of project type')


def screen_cases():
    with run(1000,780) as p:
        sizes=[(320,568),(360,740),(375,667),(390,844),(430,932),(540,810),(600,900),(768,1024),(820,820),(1024,768),(1180,820),(1280,720),(1366,768),(1440,900),(1920,1080)]
        p.evaluate("document.fonts.ready")
        def inspect(stage):
            for w,h in sizes:
                p.set_viewport_size(dict(width=w,height=h))
                ok=p.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
                assert ok,(w,h,stage,'overflow')
                if p.locator('#qa').count() and (w<=760 or h<=830):
                    assert actionVisible(p),(stage,w,h,p.locator('#qa .primary').bounding_box())
                if stage=='home':
                    assert p.locator('button.primary').bounding_box()['y']+50<h
        inspect('home')
        start(p,'Design a new thing for a train station')
        inspect('kind')
        choose(p,'app');go(p)
        for _ in range(15):
            k=nextkey(p)
            if k=='must':
                for v in ('v1','v2','own'):
                    choose(p,v)
                p.locator('[data-field=own]').fill('Usable with patchy Wi-Fi')
                inspect('mandatory')
            elif k=='limits':choose(p,'clear')
            elif not k:break
            else:p.locator('.option').first.click()
            go(p)
        inspect('review')
        output(p);inspect('prompt')
        report('15 phone, tablet and desktop sizes. Start, categories, long multiple selection, review and final prompt')
def other_cases():
    with run(1200,820) as p:
        start(p,'Produce a photo essay about sailing. Use <i>italics</i> in captions.')
        click(p,'preview')
        assert '<i>italics</i>' in p.locator('.answer-value.orig').inner_text()
        assert not p.locator('.answer-value.orig i').count()
        p.locator('dialog [data-do=edit-answer][data-id=kind]').click()
        choose(p,'visual');go(p);click(p,'confirm')
        assert nextkey(p)=='deliver'
        p.keyboard.press('1');p.keyboard.press('Enter')
        assert nextkey(p)=='people'
        finish(p)
        body=output(p)
        assert 'Finished artwork' in body
        p.locator('#final-text').fill(body+'\n\nEnds with — last printed line.')
        pdf=p.pdf(format='A4')
        assert len(pdf)>5000
        import fitz
        parts='\n'.join(t.get_text() for t in fitz.open(stream=pdf,filetype='pdf'))
        assert 'last printed line' in parts and 'programme of requirements' in parts
        report('Safe plain text, category changes, keyboard navigation and complete printed PDF')
    with run(1250,800,offline=False,simulate_model=True) as p:
        attempts=[]
        def fail_question(route):
            attempts.append(route.request.url)
            route.abort()
        p.route('**/api/question',fail_question)
        start(p,'Create a website for a small pottery studio')
        finish(p)
        assert attempts, 'The question request should have been attempted'
        assert 'pottery' in output(p)
        p.reload();click(p,'library');click(p,'open')
        assert 'pottery' in p.locator('#final-text').input_value()
        report('Network failure during interview and storage across a full reload')
    with run(1250,800,offline=False,simulate_model=True) as p:
        p.route('**/api/question',lambda r:r.fulfill(json={'question':'Which style of display makes the catalogue most useful?','options':['Search by colour','Group by maker','Group by price'],'source':'local'}))
        start(p,'Design a website for a tile retailer')
        def inspect(p):
            assert 'catalogue' in p.locator('h1').inner_text()
            choose(p,'v1')
        finish(p,{'focus':inspect})
        body=output(p)
        assert 'Group by maker' in body and 'Search by colour' not in body
        report('Tailored questions only add selected answers to the brief')
def additional_cases():
    with run(1440,900) as p:
        start(p,'A photo essay about farmers.')
        for _ in range(15):
            if p.locator('.review-sheet').count():break
            p.keyboard.press('5' if nextkey(p)=='limits' else '1')
            p.keyboard.press('Enter')
        assert p.locator('.review-sheet').is_visible()
        for _ in range(40):
            if p.evaluate("document.activeElement.dataset.do==='approve'"):break
            p.keyboard.press('Tab')
        p.keyboard.press('Enter')
        assert p.locator('#final-text').is_visible()
        p.locator('#final-text').fill('My own sentence to keep.')
        click(p,'review')
        p.locator('[data-do=edit-answer][data-id=goal]').click()
        choose(p,'v2');go(p)
        finish(p);updated=output(p)
        assert 'My own sentence to keep.' not in updated
        click(p,'earlier'); assert p.locator('#old-output').input_value()=='My own sentence to keep.'
        report('Entire keyboard interview and recovery of hand edits')
    with run() as p:
        start(p,'Build an app for new customers to follow an order.')
        choose(p,'v0');go(p)
        choose(p,'own')
        p.locator('[data-field=own]').fill('Check the delivery time')
        click(p,'preview')
        p.locator('dialog [data-do=edit-answer][data-id=deliver]').click()
        choose(p,'v1');go(p)
        assert p.locator('[data-field=own]').input_value()=='Check the delivery time'
        go(p);finish(p)
        out=output(p)
        assert 'Check the delivery time' in out and 'An interactive prototype' in out
        report('Draft answer survives a detour to edit a previous decision')
if __name__=='__main__':
    with sync_playwright() as pw:
        b=browser(pw)
        cases={'base':base_cases,'screen':screen_cases,'other':other_cases,'additional':additional_cases}
        for key,f in cases.items():
            if len(sys.argv)==1 or key in sys.argv[1:]:f()
        b.close()
