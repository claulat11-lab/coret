# Menggambar ulang video: python film.py a1 a2 ... a8 (perlu playwright dan ffmpeg)
import asyncio,sys,base64,json,subprocess,http.server,threading,os
from playwright.async_api import async_playwright
D=os.path.dirname(os.path.abspath(__file__))
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=D,**k)
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q); threading.Thread(target=srv.serve_forever,daemon=True).start(); U=f'http://127.0.0.1:{srv.server_port}/film.html'
J=json.load(open(D+'/jadwal.json'))
async def buka(pw):
    b=await pw.chromium.launch(); p=await b.new_page(); p.on('pageerror',lambda e:print('ERR',e)); await p.goto(U); await p.evaluate('siap'); return b,p
async def papan(ts,out):
    from PIL import Image; import io
    async with async_playwright() as pw:
        b,p=await buka(pw); im=[Image.open(io.BytesIO(base64.b64decode(await p.evaluate('t=>bingkai(t)',t)))).resize((640,360)) for t in ts]; await b.close()
    C=Image.new('RGB',(1290,365*((len(im)+1)//2)),'white')
    for i,x in enumerate(im): C.paste(x,((i%2)*650,(i//2)*365))
    C.save(out)
async def rekam(ids):
    async with async_playwright() as pw:
        b,p=await buka(pw)
        for s in J['adegan']:
            if s['id'] not in ids: continue
            f0,f1=round(s['a']*30),round(s['z']*30); o=f'{D}/s-{s["id"]}'
            ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-c:v','libx264','-crf','19','-preset','veryfast','-pix_fmt','yuv420p','-color_range','tv','-vf','scale=in_range=full:out_range=tv',o+'.tmp.mp4'],stdin=subprocess.PIPE)
            for f in range(f0,f1): ff.stdin.write(base64.b64decode(await p.evaluate('t=>bingkai(t)',f/30)))
            ff.stdin.close()
            if ff.wait()==0: os.rename(o+'.tmp.mp4',o+'.mp4'); print(s['id'],f1-f0,flush=True)
        await b.close()
if __name__=='__main__':
    if sys.argv[1]=='papan': asyncio.run(papan([float(x) for x in sys.argv[3:]],sys.argv[2]))
    else: asyncio.run(rekam(sys.argv[1:]))
