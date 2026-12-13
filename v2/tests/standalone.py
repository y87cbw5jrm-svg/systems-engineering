"""Test the file using an in-memory document response with networking switched off."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import browser as t
from tempfile import TemporaryDirectory
import hashlib

with sync_playwright() as pw:
    with TemporaryDirectory() as temp:
        file=Path(temp)/'Systems-Engineering.html'
        file.write_bytes((Path(__file__).resolve().parents[1]/'dist/Systems-Engineering.html').read_bytes())
        b=t.browser(pw)
        ctx=b.new_context(viewport=dict(width=390,height=844),offline=True,reduced_motion='reduce')
        p=ctx.new_page()
        p.set_default_timeout(5000)
        requests=[]
        p.on('request',lambda r:requests.append(r.url))
        p.on('pageerror',lambda e:t.errors.append(str(e)))
        url='http://127.0.0.1:3000/test-standalone'
        p.route(url,lambda r:r.fulfill(path=file,content_type='text/html; charset=utf-8'))
        p.goto(url)
        p.evaluate('document.fonts.ready')
        assert p.evaluate("document.fonts.check('16px News') && document.fonts.check('16px DM')")
        t.start(p,'Make me an app')
        t.choose(p,'v0');t.go(p)
        assert 'Which task' in p.locator('h1').inner_text()
        t.choose(p,'v1')
        t.shot(p,'specific390')
        t.go(p)
        t.finish(p,checkmobile=True)
        text=t.output(p)
        assert 'Track my spending against a budget' in text
        assert 'Plan my day and prioritise tasks' not in text
        with p.expect_download() as dl:t.click(p,'download')
        path=Path(temp)/dl.value.suggested_filename
        dl.value.save_as(path)
        assert path.read_text()==text+'\n'
        p.reload();t.click(p,'library');t.click(p,'open')
        assert p.locator('#final-text').input_value()==text
        assert not t.errors,t.errors
        assert [r for r in requests if r.startswith(('http:','https:'))]==[url,url],requests
        t.report('Standalone document offline, specific project question, export and reload')
        print('SHA-256',hashlib.sha256(file.read_bytes()).hexdigest())
        ctx.close();b.close()
