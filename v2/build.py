from pathlib import Path
import base64, mimetypes, re, json
ROOT=Path(__file__).parent
FILES=['profiles.js','logic.js','prompt.js','ui.js']
def bundle(offline=False):
    src=ROOT/'src'
    css=(src/'style.css').read_text()
    def url(m):
        f=ROOT/m[1]
        if offline:
            data=base64.b64encode(f.read_bytes()).decode()
            return "url('data:%s;base64,%s')"%(mimetypes.guess_type(str(f))[0],data)
        return m[0]
    css=re.sub(r"url\('(assets/[^']+)'\)",url,css)
    js='\n'.join((src/f).read_text() for f in FILES)
    js="(()=>{'use strict';\nconst OFFLINE="+json.dumps(offline)+";\n"+js+"\n})();"
    font_licences='\n\n'.join((ROOT/'assets'/n).read_text() for n in ['dm-sans-license.txt','newsreader-license.txt'])
    markup=(src/'index.html').read_text().replace('/*CSS*/',css).replace('/*JS*/',js)
    return markup.replace('</body>', '<script type="text/plain" id="font-licences">'+font_licences+'</script>\n</body>')
if __name__=='__main__':
    dst=ROOT/'dist'
    dst.mkdir(exist_ok=True)
    # Both static entry points work when the dist directory is moved on its own.
    # The optional live server calls bundle(False) at request time instead.
    standalone=bundle(True)
    for name in ['Systems-Engineering.html','index.html']:
        (dst/name).write_text(standalone,encoding='utf-8')
    (ROOT/'index.html').write_text(standalone,encoding='utf-8')
    print("Built Systems Engineering for download and static hosting")
