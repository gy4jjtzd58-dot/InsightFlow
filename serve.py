import json,re,urllib.request,urllib.error,threading,webbrowser,secrets
from http.server import ThreadingHTTPServer,BaseHTTPRequestHandler
from pathlib import Path
PAGE=Path(__file__).with_name('InsightFlow-Dawn.html').read_bytes()
class Handler(BaseHTTPRequestHandler):
    def send(self,status,body,kind='application/json'):
        self.send_response(status)
        self.send_header('Content-Type',kind+'; charset=utf-8')
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Frame-Options','DENY')
        self.send_header('Content-Length',str(len(body)))
        self.end_headers()
        self.wfile.write(body)
    def do_GET(self):
        if self.path!='/' or self.headers.get('Host')!=self.server.host:return self.send_error(404)
        self.send(200,PAGE,'text/html')
    def do_POST(self):
        host=self.server.host
        if self.path not in ('/workflow','/deepseek') or self.headers.get('Host')!=host or self.headers.get('Origin')!='http://'+host:return self.send_error(403)
        token=self.headers.get('Authorization','')
        deep=self.path=='/deepseek'
        if not re.fullmatch('Bearer '+('sk-' if deep else 'app-')+'[A-Za-z0-9_-]{8,160}',token):return self.send_error(401)
        try:
            size=int(self.headers['Content-Length'])
            if not 0<size<=100000:return self.send_error(413)
            data=json.loads(self.rfile.read(size))
            if deep:
                if data.get('model') not in ('deepseek-flash','deepseek-v4-pro'):return self.send_error(400)
                messages=data.get('messages')
                if not isinstance(messages,list) or len(messages)!=2:return self.send_error(400)
                body=json.dumps(dict(model=data['model'],messages=messages,stream=False,
                    response_format={'type':'json_object'},thinking={'type':'disabled'},
                    max_tokens=8192),ensure_ascii=False).encode()
                url='https://api.deepseek.com/chat/completions'
            else:
                payload=data['inputs']['payload']
                if not isinstance(payload,str) or len(payload)>20000:return self.send_error(400)
                body=json.dumps(dict(inputs=dict(payload=payload),user='insightflow-local',response_mode='blocking')).encode()
                url='https://api.dify.ai/v1/workflows/run'
            req=urllib.request.Request(url,data=body,headers={'Content-Type':'application/json','Authorization':token})
            class Fixed(urllib.request.HTTPRedirectHandler):
                def redirect_request(self,*a,**kw):return None
            with urllib.request.build_opener(Fixed).open(req,timeout=120) as response:self.send(200,response.read(2000000))
        except urllib.error.HTTPError as e:self.send(e.code,b'{}')
        except Exception:self.send(502,b'{}')
if __name__=='__main__':
    s=ThreadingHTTPServer(('127.0.0.1',0),Handler)
    s.host='127.0.0.1:'+str(s.server_port)
    print('http://'+s.host,flush=True)
    threading.Timer(.4,webbrowser.open,args=['http://'+s.host]).start()
    s.serve_forever()
