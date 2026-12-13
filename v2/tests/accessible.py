"""Optional: extract axe-core's axe.min.js into build/ to run."""
from pathlib import Path
import browser as t
import json
from playwright.sync_api import sync_playwright
results={}
def audit(p,state):
    raw=p.evaluate("""async ()=>(await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa','best-practice']}})).violations.map(v=>[v.id,v.nodes.map(n=>[n.target,n.failureSummary])])""")
    if raw:results[state]=raw
    print(state,'-',len(raw),'axe findings',flush=True)
with sync_playwright() as pw:
    t.b=t.browser(pw)
    with t.run(1280,810) as p:
        p.add_script_tag(content=Path('build/axe.min.js').read_text())
        audit(p,'home')
        t.click(p,'help');audit(p,'help');t.click(p,'close')
        t.start(p,'Something to help doctors plan shifts')
        audit(p,'category')
        t.choose(p,'app');t.go(p)
        while t.nextkey(p)!='must':
            t.choose(p);t.go(p)
        t.choose(p);t.choose(p,'own')
        p.locator('[data-field=own]').fill('Display shifts in a weekly schedule')
        audit(p,'multi')
        t.click(p,'preview');audit(p,'preview');t.click(p,'close')
        t.go(p);t.finish(p)
        audit(p,'review')
        t.output(p);audit(p,'done')
        t.click(p,'library');audit(p,'library')
    t.b.close()
print(json.dumps(results)[:2000])
assert not results
