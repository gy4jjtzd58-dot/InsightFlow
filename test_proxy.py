"""Exercise the localhost boundary without a vendor key or network calls to the provider."""
import http.client,io,json,threading
from unittest.mock import patch
from serve import Handler,ThreadingHTTPServer,PAGE
def check():
    server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
    server.host='127.0.0.1:'+str(server.server_port)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    def call(path,origin,model):
        c=http.client.HTTPConnection(server.host,timeout=5)
        c.request('POST',path,json.dumps(dict(model=model,messages=[{},{}])),{'Origin':origin,'Authorization':'Bearer sk-testmockonly'})
        resp=c.getresponse()
        resp.read()
        c.close()
        return resp.status
    try:
        origin='http://'+server.host
        with patch('serve.urllib.request.build_opener') as op:
            assert call('/deepseek','http://example.org','deepseek-flash')==403
            assert call('/deepseek',origin,'invalid')==400
            assert not op.called
            for model in ('deepseek-flash','deepseek-v4-pro'):
                op.return_value.open.return_value=io.BytesIO(b'{}')
                assert call('/deepseek',origin,model)==200
                request=op.return_value.open.call_args.args[0]
                assert request.full_url=='https://api.deepseek.com/chat/completions'
                body=json.loads(request.data)
                assert body['model']==model and body['thinking']['type']=='disabled'
                assert body['response_format']['type']=='json_object'
        print('LOCAL PROXY OK')
    finally:
        server.shutdown()
        server.server_close()
if __name__=='__main__':check()
