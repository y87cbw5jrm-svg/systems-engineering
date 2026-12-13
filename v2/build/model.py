"""Download and verify the optional language model. Rerunning resumes partial files."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
import subprocess
import shutil
root=Path(__file__).resolve().parents[1]/'.engine'
root.mkdir(exist_ok=True)
model=root/'Qwen3-4B-Instruct-2507-Q4_K_M.gguf'
url='https://huggingface.co/unsloth/Qwen3-4B-Instruct-2507-GGUF/resolve/main/'+model.name
size=2497281120
digest='3605803b982cb64aead44f6c1b2ae36e3acdb41d8e46c8a94c6533bc4c67e597'
def valid(file):
    if not file.exists() or file.stat().st_size!=size:return False
    h=sha256()
    with file.open('rb') as f:
        for chunk in iter(lambda:f.read(1024*1024),b''): h.update(chunk)
    return h.hexdigest()==digest
if valid(model):
    print("Verified",model)
    raise SystemExit
def download(j):
    path=root/f'part-{j}.gguf'
    a,b=j*size//4,(j+1)*size//4
    for _ in range(3):
        start=a+(path.stat().st_size if path.exists() else 0)
        if start==b:return path
        if start>b:raise ValueError('Wrong file length')
        with path.open('ab') as out:
            subprocess.run(['curl','-fsSL','--max-time','1200','--range',f'{start}-{b-1}',url],stdout=out)
    if path.stat().st_size!=b-a:raise ValueError('Incomplete download')
    return path
with ThreadPoolExecutor(max_workers=3) as worker:
    parts=list(worker.map(download,range(4)))
tmp=root/'working.gguf'
with tmp.open('wb') as out:
    for piece in parts:
        with piece.open('rb') as f:shutil.copyfileobj(f,out)
        piece.unlink()
if not valid(tmp):raise ValueError("Unexpected checksum")
tmp.rename(model)

print('Verified',model)
