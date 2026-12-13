"""Build the standalone app and a source archive without caches, logs or model weights."""
from pathlib import Path
import subprocess
import sys
import zipfile

root=Path(__file__).resolve().parents[1]
subprocess.run([sys.executable,'build.py'],cwd=root,check=True)
paths=[
    'README.md','build.py','serve.py','engine.py','build/model.py','build/pack.py',
    'build/art.py','build/landscape.js',
    'src/index.html','src/style.css','src/profiles.js','src/logic.js','src/prompt.js','src/ui.js',
    'assets/lake.webp','assets/lake-small.webp',
    'assets/dm-sans-latin-wght-normal.woff2','assets/dm-sans-license.txt',
    'assets/newsreader-latin-wght-normal.woff2','assets/newsreader-latin-wght-italic.woff2',
    'assets/newsreader-license.txt','tests/browser.py','tests/look.py','tests/accessible.py',
    'tests/ask_model.py','tests/core.cjs','tests/live.py','tests/standalone.py',
    'dist/Systems-Engineering.html'
]
archive=root/'Systems-Engineering-source.zip'
with zipfile.ZipFile(archive,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
    for name in paths:
        z.write(root/name,'Systems-Engineering/'+name)
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
    assert len(z.namelist())==len(paths)
print(f'Verified {archive.name} with {len(paths)} files ({archive.stat().st_size:,} bytes)')
