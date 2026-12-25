/* 教師モードの設定と、遊ばれた記録。
 * 計算の単元と出す量は、まなびタウンの教師モードで決めたものを使う（設定は読むだけで、書きかえない）。前に受け取った設定は端末に残り、つながらないときに使う */
const PUB=/\.github\.io$/.test(location.hostname);// 公開しているページだけで、受け取りと記録をする。ほかの場所では「試作の確認用」を出す
let CALC=KEI.DEF;
const readCfg=t=>{const m=typeof t==='string'&&t.replace(/\s/g,'').match(/^MTK\.\d\.[a-z0-9]+\.([a-f0-9]+)\.([a-f0-9]+)\.([a-f0-9]+)\./);if(!m)return false;const u=m.slice(1,4).map(s=>(s.match(/.{3}/g)||[]).map(x=>x.slice(0,2)+':'+x[2]).join(','));if(!KEI.okCfg(u))return false;CALC=u;return true};
try{readCfg(localStorage.getItem('manabi-tamago-cfg')||'')}catch(e){}
async function pullCfg(){const u=String(window.MT_API||'').trim();if(!PUB||!u)return;try{const r=await(await fetch(u,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({a:'cfg'})})).json();if(r.ok&&readCfg(r.c))localStorage.setItem('manabi-tamago-cfg',r.c)}catch(e){}}
/* 記録：遊び方と、習ったところ・計算のレベル・育てている姿だけを送る。名前は送らない */
const LOG=(m,x='')=>{if(PUB&&typeof ALOG!=='undefined')ALOG.log('manabi-tamago',m,[`5年 単元${S.q.unit}まで`,x,S.egg?`${EID[S.egg][1]}の${S.k?FORM[S.f].n:'たまご'}`:''].filter(Boolean).join('・'))};
const logOpen=()=>{if(!PUB||!S.egg)return;const d=new Date(),k=`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;try{if(localStorage.getItem('manabi-tamago-op')===k)return;localStorage.setItem('manabi-tamago-op',k)}catch(e){return}LOG('部屋を開く（1日1回）',`${S.pets.length}匹`)};
