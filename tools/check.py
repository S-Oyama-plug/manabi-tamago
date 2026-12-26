#!/usr/bin/env python3
"""まなびたまごの動作確認。画面を1つずつ開いて調べる。

  python3 tools/check.py              全部の画面を開き、開くか、エラー、横のはみ出しを調べる
  python3 tools/check.py work quiz-m    名前を書いた画面だけ（名前は SCR）
  python3 tools/check.py --shot work  その画面の写真も tools/out/ に残す
  --pc  パソコンの幅（はじめはスマホの幅）

外へは何も送らない（Google の受け取り口への通信は止める）。児童のデータにもさわらない。"""
import sys,re,threading,functools,http.server,pathlib,time
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parent.parent;OUT=ROOT/'tools'/'out'
# 始まったと見なす条件と、はじめに用意するデータ
READY="typeof S!=='undefined'&&!!S&&typeof panSet==='function'"
SETUP="S.egg='ki';S.name='みほん';S.k=2;S.f=2;S.born=now();S.coin=5000;S.off=(new Date().setHours(12,0,0,0)-Date.now());S.last=now();newTrash();newTrash();S.hun=80;S.mood=70;closeModal();draw();saveNow()"
WAIT=0  # 始まってから、おせるようになるまで（ミリ秒）
# 画面の名前：（開く命令, 開いたら見えるもの）。画面をふやしたら、ここに足す
SCR={
 'room':('', '#room'),
 'egg':("S.egg='';S.k=0;pickEgg()", '#modal:not([hidden])'),
 'work':('panWork()', '#pan:not([hidden])'),
 'food':('panFood()', '#pan:not([hidden])'),
 'yousu':('panYousu()', '#ys,#pan'),
 'zukan':('panZukan()', '#pan:not([hidden])'),
 'shop':('panShop()', '#pan:not([hidden])'),
 'shop-wall':("RT='wall';panShop()", '#pan:not([hidden])'),
 'shop-keshi':("RT='keshi';panShop()", '#pan:not([hidden])'),
 'set':('panSet()', '#pan:not([hidden])'),
 'dev':('openDev()', '#pan:not([hidden]),#full:not([hidden]),#modal:not([hidden])'),
 'quiz-m':("doWork('m')", '#full:not([hidden])'),
 'quiz-k':("doWork('k')", '#full:not([hidden])'),
 'quiz-w':("doWork('w')", '#full:not([hidden])'),
 'walk':('doWalk()', '#full:not([hidden])'),
 'evo':('doEvo()', '#full:not([hidden])'),
 'play':('doPlay()', '#full:not([hidden])'),
}
def main():
    a=sys.argv[1:];shot='--shot' in a;pc='--pc' in a;want=[x for x in a if not x.startswith('--')]
    miss=[w for w in want if w not in SCR]
    if miss:sys.exit(f'その名前の画面はない：{" ".join(miss)}\n使える名前：{" ".join(SCR)}')
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self,*_):pass
        def copyfile(self,s,o):
            try:super().copyfile(s,o)
            except (BrokenPipeError,ConnectionResetError):pass
    srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(ROOT)));threading.Thread(target=srv.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{srv.server_port}/';bad=[];t0=time.time()
    with sync_playwright() as p:
        try:br=p.chromium.launch()
        except Exception:br=p.chromium.launch(executable_path='/usr/bin/google-chrome')
        c=br.new_context(viewport={'width':1100,'height':800} if pc else {'width':390,'height':780},has_touch=not pc,is_mobile=not pc,timezone_id='Asia/Tokyo',locale='ja-JP')
        c.route(re.compile(r'^https?://(?!127\.0\.0\.1)'),lambda r:r.abort())
        g=c.new_page();err=[];g.on('pageerror',lambda e:err.append(str(e)));g.on('response',lambda r:err.append(f'{r.status} {r.url}') if r.status>=400 and 'favicon' not in r.url else None)
        g.goto(url);g.wait_for_function(READY)
        if SETUP:g.evaluate('async()=>{'+SETUP+'}');g.wait_for_timeout(300)
        keep=g.evaluate('JSON.stringify(localStorage)')
        for n in want or SCR:
            js,sel=SCR[n]
            try:
                g.goto(url+'config.js');g.evaluate("k=>{localStorage.clear();Object.assign(localStorage,JSON.parse(k))}",keep);g.goto(url);g.wait_for_function(READY);g.wait_for_timeout(WAIT);g.evaluate('()=>{'+js+'}');g.wait_for_selector(sel,state='visible',timeout=4000)
            except Exception as e:bad.append(f'{n}：開かない（{str(e).splitlines()[0]}）')
            g.wait_for_timeout(2000 if n.startswith(('game','battle')) else 350);w=g.evaluate('document.documentElement.scrollWidth-innerWidth')
            if w>1:bad.append(f'{n}：横に{w}pxはみ出している')
            while err:bad.append(f'{n}：{err.pop(0)}')
            if shot:OUT.mkdir(exist_ok=True);g.screenshot(path=str(OUT/f'{n}.png'))
        br.close()
    srv.shutdown();print(f'{len(want or SCR)}画面を確認（{time.time()-t0:.0f}秒）')
    if bad:print('問題あり');[print(' -',b) for b in dict.fromkeys(bad)];sys.exit(1)
    print('問題なし')
main()
