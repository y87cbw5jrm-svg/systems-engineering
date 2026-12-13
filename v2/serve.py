"""Systems Engineering local preview. Only the app and its own public assets are served."""
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
import os,json,mimetypes,sys,re,threading
from urllib.parse import urlsplit
from build import ROOT,bundle
from engine import MODEL,InterviewModel
engine=None
slots=threading.BoundedSemaphore(2)
def load_model():
    global engine
    if not MODEL.exists() or '--offline' in sys.argv:return
    try:
        engine=InterviewModel()
        print('Local question model loaded.',flush=True)
    except Exception as error:
        print('Built-in mode only.',type(error).__name__,flush=True)

class Handler(BaseHTTPRequestHandler):
    def log_message(self,*a):pass
    def send(self,body,mime='application/json',code=200):
        if isinstance(body,dict):body=json.dumps(body).encode()
        elif isinstance(body,str):body=body.encode()
        self.send_response(code)
        self.send_header('Content-Type',mime)
        self.send_header('Content-Length',str(len(body)))
        self.send_header('Cache-Control','private, max-age=7200' if mime.startswith(('font/','image/')) else 'no-store')
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Referrer-Policy','no-referrer')
        if mime.startswith('text/html'):
            self.send_header('Content-Security-Policy',"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'none'; object-src 'none'")
        self.end_headers()
        if self.command!='HEAD':
            try:self.wfile.write(body)
            except (BrokenPipeError,ConnectionResetError):pass
    def do_GET(self):
        path=urlsplit(self.path).path
        if path in ('/','/index.html'):return self.send(bundle(),'text/html; charset=utf-8')
        if path=='/api/status':return self.send({'local':bool(engine)})
        if path in ('/Systems-Engineering.html','/Folio.html'):return self.send((ROOT/'dist'/'Systems-Engineering.html').read_bytes(),'text/html; charset=utf-8')
        if re.fullmatch(r'/assets/[a-z0-9-]+\.(?:woff2|webp|txt)',path):
            asset=ROOT/path[1:]
            if asset.is_file():return self.send(asset.read_bytes(),mimetypes.guess_type(str(asset))[0])
        return self.send({},code=404)
    do_HEAD=do_GET
    def do_POST(self):
        if self.path!='/api/question':return self.send({},code=404)
        if self.headers.get('Sec-Fetch-Site')=='cross-site':return self.send({},code=403)
        if self.headers.get_content_type()!='application/json':return self.send({},code=415)
        if not engine:return self.send({},code=503)
        try:
            n=int(self.headers.get('Content-Length','0'))
            if not 1<=n<=12000:raise ValueError()
            data=json.loads(self.rfile.read(n))
            if not isinstance(data,dict) or not all(type(v) is str for v in data.values()) or not data.get('idea','').strip():raise ValueError()
        except (ValueError,TypeError,RecursionError):return self.send({},code=400)
        if not slots.acquire(False):return self.send({},code=429)
        try:
            angle=data.get('angle','')[:140]
            kind=data.get('kind','')[:80]
            info=engine.suggest(data['idea'],data.get('context',''),angle,kind)
            self.send(info or {})
        except Exception as err:
            print('Could not generate question:',type(err).__name__,flush=True)
            self.send({},code=503)
        finally:slots.release()
if __name__=='__main__':
    port=int(os.environ.get('PORT','3000'))
    svc=ThreadingHTTPServer((os.environ.get('HOST','127.0.0.1'),port),Handler)
    print(f'Listening on port {port}',flush=True)
    load_model()
    svc.serve_forever()
