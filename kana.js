/* 漢字の読みの入力。五十音の表、かな入力（スマホと同じ12のキー。フリックもできる）、ローマ字入力の3つを切りかえる。どれも、入るのはひらがなだけ */
const KM=[['kn','かな入力'],['rm','ローマ字入力'],['gj','五十音入力']];
let kMode=(()=>{try{const v=localStorage.getItem('manabi-town-kana');return KM.some(m=>m[0]===v)?v:'gj'}catch(e){return'gj'}})();
/* 五十音は、教科書の表と同じで、右から あ行・か行… とならぶ */
const GJ=['あいうえお','かきくけこ','さしすせそ','たちつてと','なにぬねの','はひふへほ','まみむめも','や　ゆ　よ','らりるれろ','わ　を　ん'],
/* かな入力のキー。[まん中, 左, 上, 右, 下] */
FK=['あいうえお','かきくけこ','さしすせそ','たちつてと','なにぬねの','はひふへほ','まみむめも','や　ゆ　よ','らりるれろ','わをんー　'],
DKT={},HDT={},SMT={};
for(const g of['かが','きぎ','くぐ','けげ','こご','さざ','しじ','すず','せぜ','そぞ','ただ','ちぢ','つづ','てで','とど','はば','ひび','ふぶ','へべ','ほぼ'])DKT[g[0]]=g[1];
for(const g of['はぱ','ひぴ','ふぷ','へぺ','ほぽ'])HDT[g[0]]=g[1];for(const g of['やゃ','ゆゅ','よょ','つっ'])SMT[g[0]]=g[1];
/* 最後の字に、゛や゜を付ける、小さくする。もう一度おすと、もとにもどる */
const BASE={};for(const t of[DKT,HDT,SMT])for(const k in t)BASE[t[k]]=k;
function kMark(t){if(!Z||Z.done||Z.ch)return;const l=Z.s.slice(-1),b=BASE[l]||l,n=t[b];if(!n)return;Z.s=Z.s.slice(0,-1)+(l===n?b:n);kShow()}
const kShow=()=>{const i=$('full').querySelector('.inp');if(i)i.innerHTML=(Z.s?FT&&kMode==='kn'?`${Z.s.slice(0,-1)}<u class="fu">${Z.s.slice(-1)}</u>`:Z.s:'')+(rom?`<em>${rom.toUpperCase()}</em>`:'')||'<em>　</em>'};
/* かな入力で、同じキーを続けておしたときに字を送る。FT は、いま送っているキーの番号と何番めか */
let FT=null;
const kPut=c=>{if(!Z||Z.done||Z.ch||Z.s.length>=14)return;Z.s+=c;kShow()};
function fTap(r,d){if(!Z||Z.done||Z.ch)return;const L=[...FK[r]].filter(c=>c!=='　');if(d>0){const c=FK[r][d];FT=null;if(c!=='　')kPut(c);return}
 if(FT&&FT.r===r&&Z.s){FT.i=(FT.i+1)%L.length;Z.s=Z.s.slice(0,-1)+L[FT.i]}else{if(Z.s.length>=14)return;FT={r,i:0};Z.s+=L[0]}kShow()}
const kDel=()=>{if(!Z||Z.done||Z.ch)return;FT=null;if(rom)rom=rom.slice(0,-1);else Z.s=Z.s.slice(0,-1);kShow()};
function kPad(){const tab=`<div class="ktab" role="group" aria-label="入力のしかた">${KM.map(([k,n])=>`<button data-km="${k}" aria-pressed="${k===kMode}">${n}</button>`).join('')}</div>`,del='<button class="kd" data-kx="del">けす</button>',ok='<button class="ok" data-kx="ok">答える</button>';
 if(kMode==='kn'){const fk=r=>{const f=FK[r],s=(i,c)=>f[i]&&f[i]!=='　'?`<i class="${c}">${f[i]}</i>`:'';return`<button class="fk" data-fk="${r}" aria-label="${f.replace(/　/g,'')}"><b>${f[0]}</b>${s(1,'l')}${s(2,'up')}${s(3,'r')}${s(4,'d')}</button>`};
  return`<div class="kp">${tab}<div class="fp">${fk(0)}${fk(1)}${fk(2)}${del}${fk(3)}${fk(4)}${fk(5)}<button class="kd" data-kx="nx">つぎの字</button>${fk(6)}${fk(7)}${fk(8)}<button class="ok tall" data-kx="ok">答える</button><button class="kd" data-kx="cyc">゛゜小</button>${fk(9)}<span></span></div><p class="kh">くり返しおすと「か→き→く」とかわる。字のほうへ指をすべらせてもよい</p></div>`}
 if(kMode==='rm')return`<div class="kp">${tab}<div class="rp">${['QWERTYUIOP','ASDFGHJKL-','ZXCVBNM'].map((r,i)=>`<div class="r${i}">${[...r].map(c=>`<button data-rk="${c.toLowerCase()}" class="${/[AIUEO]/.test(c)?'vw':''}">${c==='-'?'ー':c}</button>`).join('')}${i===2?del:''}</div>`).join('')}</div>${ok}<p class="kh">「ん」は NN。小さい「っ」は、つぎの字を2回（きって＝KITTE）</p></div>`;
 return`<div class="kp">${tab}<div class="gj">${GJ.map((r,i)=>`<div class="${i%2?'e':''}" style="grid-column:${10-i}">${[...r].map(c=>c==='　'?'<span></span>':`<button data-kc="${c}">${c}</button>`).join('')}</div>`).join('')}</div><div class="gf"><button class="kd" data-kx="dk">゛<small>が・ざ</small></button><button class="kd" data-kx="hd">゜<small>ぱ・ぴ</small></button><button class="kd" data-kx="sm">小<small>っ・ゃ</small></button><button class="kd" data-kc="ー">ー<small>のばす</small></button>${del}${ok}</div></div>`}
function kOn(){rom='';FT=null;const F=$('full'),X={del:kDel,ok:()=>answer(),nx:()=>{FT=null;kShow()},cyc:()=>{if(Z&&!Z.done){key('cyc');kShow()}},dk:()=>kMark(DKT),hd:()=>kMark(HDT),sm:()=>kMark(SMT)};
 on('[data-km]',e=>{kMode=e.dataset.km;try{localStorage.setItem('manabi-town-kana',kMode)}catch(x){}F.querySelector('.kp').outerHTML=kPad();kOn();kShow()},F);
 tapOn('[data-kc]',e=>kPut(e.dataset.kc),F);tapOn('[data-kx]:not([data-kx=ok])',e=>X[e.dataset.kx](),F);on('[data-kx=ok]',()=>answer(),F);tapOn('[data-rk]',e=>{romaji(e.dataset.rk);kShow()},F);
 F.querySelectorAll('[data-fk]').forEach(b=>{const r=+b.dataset.fk;let p=null,d=0,o=null;/* 押した瞬間に1つ目の字を入れ、指をすべらせたら、その字に入れかえる */const back=()=>{Z.s=o.s;FT=o.f&&{...o.f}},dir=e=>{const x=e.clientX-p[0],y=e.clientY-p[1];return Math.hypot(x,y)<22?0:Math.abs(x)>Math.abs(y)?x<0?1:3:y<0?2:4},end=()=>{p=null;b.removeAttribute('data-d')};
  b.onpointerdown=e=>{if(e.button)return;e.preventDefault();b.setPointerCapture(e.pointerId);if(!Z||Z.done||Z.ch)return;p=[e.clientX,e.clientY];d=0;b.dataset.d=0;o={s:Z.s,f:FT&&{...FT}};fTap(r,0)};b.onpointermove=e=>{if(!p||!Z||Z.done)return;const n=dir(e);if(n===d)return;d=n;b.dataset.d=d;back();fTap(r,d);kShow()};b.onpointerup=()=>{if(p)end()};b.onpointercancel=()=>{if(p&&Z&&!Z.done){back();kShow()}end()};b.onkeydown=e=>{if(e.key===' '){e.preventDefault();fTap(r,0)}}})}
/* 打ちかけのローマ字の n は、答えるときに「ん」にする。キーボードの Backspace は、打ちかけのローマ字から消す */
answer=(f=>function(){if(Z&&!Z.done&&!Z.ch&&Z.l[Z.i]&&Z.l[Z.i].t==='k'){if(rom==='n'&&Z.s.length<14)Z.s+='ん';rom='';FT=null}return f()})(answer);
