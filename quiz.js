/* 問題を出すところ。問題・答え方・ヒントは「まなびタウン」と同じ。keisan.js kanji5.js mondai5.js yomi.js kana.js pad.js kbd.js は、まなびタウンの部品をそのまま使う */
const $=i=>document.getElementById(i),RND=n=>Math.floor(Math.random()*n),PICK=a=>a[RND(a.length)];
const shuf=a=>{a=[...a];for(let i=a.length;i>1;){const j=RND(i--);[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),sum=(a,f=x=>x)=>a.reduce((s,x)=>s+f(x),0);
const full=()=>!$('full').hidden,on=(sel,f,root=document)=>root.querySelectorAll(sel).forEach(e=>e.onclick=()=>f(e));
let tt;const toast=m=>{const t=$('toast');t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,2800)};
let AC;const beep=(f,t=.12,at=0)=>{if(!S||!S.snd)return;try{AC=AC||new AudioContext();const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime+at;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.12,n);g.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(g).connect(AC.destination);o.start(n);o.stop(n+t)}catch(e){}};
const seOk=()=>{beep(660);beep(990,.18,.09)},seDone=()=>[523,659,784,1047].forEach((f,i)=>beep(f,.25,i*.11));

let Z=null;

/* ---------- 問題を選ぶ ---------- */
/* 習ったところまでの漢字が30問より少ないときは、4年の漢字もまぜる */
const KMIN=30,few=()=>KANJI5.filter(x=>x[0]<=S.q.unit).length<KMIN;
const kq=(i,g)=>{const[,s,w,y,m]=(g===4?KANJI4:KANJI5)[i];return{t:'k',i:g===4?'4-'+i:i,...(g===4?{g}:{}),s,w,y,m}};
const wq=(i,g)=>{const[k,,w,y,s,m,alt]=MONDAI[g||5][i];return{t:'w',i:g===4?'4-'+i:i,...(g===4?{g}:{}),k,w,y,s,m,alt}};
const addJs=f=>new Promise((ok,ng)=>{const e=document.createElement('script');e.src=f;e.onload=ok;e.onerror=()=>{e.remove();ng()};document.body.append(e)});
let wReady=0;
async function loadW(m4){if(wReady>(m4?1:0))return true;toast('書く問題を準備しているよ…');try{if(typeof KYOIKU==='undefined')await addJs('kanji.js');if(typeof Yomi==='undefined')await addJs('yomi.js');if(typeof MONDAI==='undefined')await addJs('mondai5.js');if(typeof JIKEI==='undefined')await addJs('jikei5.js');if(m4&&!MONDAI[4])await addJs('mondai4.js');wReady=MONDAI[4]?2:1;$('toast').hidden=true;return true}catch(e){toast('読みこめなかったよ。もう一度ためしてね');return false}}
const kList=()=>[...KANJI5.map((x,i)=>x[0]<=S.q.unit&&kq(i)).filter(Boolean),...(few()?KANJI4.map((x,i)=>kq(i,4)):[])];
const wList=()=>[...MONDAI[5].map((x,i)=>x[1]>0&&x[1]<=S.q.unit&&wq(i)).filter(Boolean),...(few()&&MONDAI[4]?MONDAI[4].map((x,i)=>wq(i,4)):[])];
const mq=(lv,seen)=>{const l=KEI.readUnits(CALC[lv]);let u,q,t=0;do{let x=Math.random()*sum(l,a=>KEI.WT[a.w]);u=(l.find(a=>(x-=KEI.WT[a.w])<0)||l[0]).u;q=u.f()}while(t++<200&&seen.some(z=>z.q===q.q));return{t:'m',q:q.q,a:q.a,w:q.w,u:u.id,lv}};
/* 同じ回に同じ言葉・同じ式は出さない。前にまちがえた問題を、2問までまぜる */
function makeQ(kinds,n,lv){const out=[],K=shuf(kList()),Wl=kinds.includes('w')?shuf(wList()):[];
 for(const m of shuf(S.miss).filter(m=>kinds.includes(m.z.t)&&(m.z.t!=='m'||m.z.lv===lv||kinds.length>1)).slice(0,n>=5?2:0))out.push({...m.z,rv:m.id});
 const has=z=>out.some(x=>x.t!=='m'&&(x.w===z.w||x.k&&x.k===z.k));let c=0;
 while(out.length<n&&c++<400){const t=kinds[(out.length+c)%kinds.length];if(t==='m')out.push(mq(lv??RND(2),out));else{const l=t==='k'?K:Wl,z=l.pop();if(z&&!has(z))out.push(z)}}
 return shuf(out)}
function kChoice(z){const KA=z.g===4?KANJI4:KANJI5;const same=(a,b)=>{let n=0;while(n<a.length&&n<b.length&&a[a.length-1-n]===b[b.length-1-n])n++;return n},oku=(z.w.match(/[ぁ-ん]+$/)||[''])[0];
 const c=[...new Set(shuf(KA).map(x=>x[3]))].filter(y=>y!==z.y&&!KA.some(x=>x[2]===z.w&&x[3]===y)).map(y=>[y,(oku&&y.endsWith(oku)?6:0)+(oku?0:same(y,z.y))-Math.abs(y.length-z.y.length)*2]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]);return shuf([z.y,...c])}

/* ---------- 1回分の問題 ----------
 * o：n 問題数、kinds ['m','k','w']、lv 計算のレベル、title、bg、foot() 下に出す絵、tip 案内、ok(kind,z) 正解したとき（返した文を出す）。
 * kind は i 入力で1回で正解、r 2回目で正解、c 4択や手本で正解。
 * 終わると {ok 正解した数, n 問題数, quit 途中でやめた} を返す */
async function runQuiz(o){const wr=o.kinds.includes('w');if(wr&&!await loadW(few()))return{ok:0,n:0,quit:1};
 return new Promise(res=>{Z={o,l:makeQ(o.kinds,o.n,o.lv),i:0,ok:0,cor:0,res};$('full').className='';$('full').hidden=false;ask()})}
function endQ(quit){const z=Z;Z=null;$('full').hidden=true;$('full').innerHTML='';z.res({ok:z.ok,n:z.o.n,quit:quit?1:0})}
function ask(){const z=Z.l[Z.i];if(!z)return endQ();Object.assign(Z,{s:'',try:0,done:0,ch:0,ink:[],bad:[],te:0,msg:'',op:null,tip:'',fk:''});drawQ()}
const glyph=(k,c)=>`<svg class="${c}" viewBox="0 0 1024 1024" role="img" aria-label="手本"><g transform="translate(0,900) scale(1,-1)">${JIKEI[k].map(p=>`<path d="${p}"/>`).join('')}</g></svg>`;
const wSen=z=>esc(z.s).replace(/\{(.+?)\|(.+?)\}/g,'<ruby>$1<rt>$2</rt></ruby>').replace(/【(.+?)】/,(_,w)=>`<ruby class="wd">${Z.done?w.split(z.k).join(`<u>${z.k}</u>`):w.split(z.k).join('<s></s>')}<rt>${esc(z.y)}</rt></ruby>`);
function shown(z){if(z.t==='k')return Z.s||'<em>　</em>';return Z.s?esc(Z.s):'<em>　</em>'}
function drawQ(){const z=Z.l[Z.i],o=Z.o,F=$('full');
 const txt=z.t==='w'?`<p class="sen wsen">${wSen(z)}</p><span class="hint">□に入る漢字は？</span>`:z.t==='k'?`<p class="sen">${esc(z.s).replace(/【(.+?)】/,'<b>$1</b>')}</p><span class="hint">赤い言葉の読みは？</span>`:`<span class="hint">${z.a.t==='r'?'商とあまりは？':z.a.t==='f'?'分数で答えよう':'答えは？'}</span><p class="cal ${z.q.length>9?'s':''}">${KEI.html(z.q)}</p>`;
 let pad='';if(z.t==='w')pad=Z.done?'':`<div class="wp"><div class="pd" id="pd">${Z.te?glyph(z.k,'te'):''}<canvas id="pc" aria-label="漢字を書くところ"></canvas></div><div class="kf"><button data-w="un">1画もどす</button><button data-w="cl">全部けす</button><button class="ok" data-w="ok">答える</button></div></div>`;
 else if(!Z.done){if(Z.ch){if(!Z.op)Z.op=z.t==='k'?kChoice(z):KEI.choicesFor(z);pad=`<div class="four">${Z.op.map((x,i)=>`<button data-o="${i}">${z.t==='k'?x:KEI.html(x)}</button>`).join('')}</div>`}
  else pad=z.t==='k'?kPad():`<div class="keys">${[7,8,9,4,5,6,1,2,3].map(n=>`<button data-c="${n}">${n}</button>`).join('')}${two(z)?'<span></span>':'<button data-c=".">．</button>'}<button data-c="0">0</button><button data-f="del">けす</button><button class="ok w3" data-f="ok">答える</button></div>`}
 F.style.background=o.bg;
 F.innerHTML=`<div class="qz"><header><button class="pl" id="qx">やめる</button><h1>${o.title}</h1><i class="bar"><b style="width:${100*Z.i/Z.l.length}%"></b></i><span>${Z.i+1}／${Z.l.length}問</span></header><main${z.t==='k'&&!Z.ch?' class="mk1"':''}><section class="q">${z.rv||z.ag?'<span class="tag">まちがい直し</span>':''}${txt}${Z.ch||z.t==='w'?'':`<div class="inp${two(z)&&!Z.done?' fin':''}" aria-live="polite">${shown(z)}</div>${!Z.done&&two(z)?'<span class="hint" id="fh"></span>':''}${!Z.done&&z.t==='m'?kbRow(z):''}`}${Z.done?`<div class="ans ${Z.done===1?'good':''}">${Z.done===1?'正解！':'答えは'} ${z.t==='w'?glyph(z.k,'gl'):`<b>${z.t==='k'?z.y:KEI.html(KEI.txt(z.a))}</b>`}${z.t!=='m'&&z.m?`<small>${esc(z.w)}：${esc(z.m)}</small>`:''}</div>`:''}</section><section class="p">${pad}${Z.done===2?'<button class="go nx" id="nx">つぎへ</button>':''}${Z.done===1?'<div class="maru" aria-hidden="true"></div>':''}</section></main>
 <footer>${o.foot?o.foot(Z.done):''}<div id="qm" role="status">${Z.msg||(z.t==='w'?Z.te?'手本をなぞって書こう':'書けたら「答える」をおそう':o.tip||'')}</div>${z.t==='w'?!Z.done&&!Z.te?'<button class="pl" id="tb">手本を見る</button>':'':!Z.done&&!Z.ch?'<button class="pl" id="tc">4択にする</button>':''}${!Z.done&&z.t==='m'?'<button class="pl" id="hn">ヒント</button>':''}</footer></div>`;
 $('qx').onclick=()=>endQ(1);on('[data-o]',e=>choose(+e.dataset.o),F);
 on('[data-f=ok]',()=>answer(),F);if(F.querySelector('.kp'))kOn();if(F.querySelector('.keys'))nOn();if($('pc'))padOn();
 on('[data-w]',e=>({un:()=>key('del'),cl:()=>{Z.ink=[];Z.bad=[];ink()},ok:()=>answer()}[e.dataset.w])(),F);
 if($('tb'))$('tb').onclick=()=>{Z.te=1;Z.ink=[];Z.bad=[];Z.msg='';drawQ()};if($('tc'))$('tc').onclick=()=>{Z.ch=1;Z.op=null;Z.msg='';drawQ()};
 if($('hn'))$('hn').onclick=()=>{let h='';try{h=KEI.HINT[z.u](z)}catch(e){}Z.msg=h?KEI.html(h):'ゆっくり考えてみよう';const s=Z.s;drawQ();Z.s=s};
 if($('nx')){$('nx').onclick=next;$('nx').focus()}}

/* ---------- 漢字を書くところ。0〜100の座標で線を残す ---------- */
let pen=null;const at=e=>{const r=$('pc').getBoundingClientRect();return[100*(e.clientX-r.left)/r.width,100*(e.clientY-r.top)/r.height]};
function padOn(){const c=$('pc');pen=null;c.onpointerdown=e=>{if(e.button||pen&&!(e.pointerType==='pen'&&pen.t!=='pen'))return;e.preventDefault();c.setPointerCapture(e.pointerId);if(pen)Z.ink.pop();Z.bad=[];pen={id:e.pointerId,t:e.pointerType};Z.ink.push([at(e)]);ink()};
 c.onpointermove=e=>{if(!pen||e.pointerId!==pen.id)return;const l=e.getCoalescedEvents?.()||[];for(const w of l.length?l:[e])Z.ink[Z.ink.length-1].push(at(w));ink()};c.onpointerup=c.onpointercancel=e=>{if(pen&&e.pointerId===pen.id)pen=null};ink()}
function ink(){const c=$('pc');if(!c)return;const r=c.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1),k=r.width*d/100;c.width=c.height=r.width*d;const g=c.getContext('2d');g.scale(k,k);g.strokeStyle='#b9d3d8';g.lineWidth=.5;g.setLineDash([2,2]);g.beginPath();g.moveTo(50,0);g.lineTo(50,100);g.moveTo(0,50);g.lineTo(100,50);g.stroke();g.setLineDash([]);g.lineCap=g.lineJoin='round';g.lineWidth=2.6;
 Z.ink.forEach((s,i)=>{g.strokeStyle=Z.bad.includes(i)?'#e23b3b':'#17242b';g.beginPath();s.forEach(([x,y],j)=>j?g.lineTo(x,y):g.moveTo(x,y));if(s.length<2)g.lineTo(s[0][0]+.1,s[0][1]);g.stroke()})}
function writeAns(z){if(!Z.ink.length||pen)return;const r=Yomi.read(Z.ink,z.k);if(r.ok||r.got&&(z.alt||'').includes(r.got)){Z.tip=r.ok&&r.order>=0?`${r.order+1}画目の筆順を、手本でたしかめよう`:'';return right(Z.te?'c':Z.try?'r':'i')}
 const d=r.count-r.need;Z.try++;Z.bad=r.got===z.k&&d>=0?r.off:[];Z.msg=r.got&&r.got!==z.k&&!(d&&r.score<.24)?`「${r.got}」に見えるよ。ちがう字かな？`:d&&r.score<.24?`おしい！画が${Math.abs(d)}つ${d<0?'足りない':'多い'}よ`:r.got?'おしい！赤い線をたしかめよう':'読み取れなかったよ。ゆっくり、大きく書いてみよう';
 if(Z.te&&Z.try>=5)return wrong();if(!Z.te&&Z.try>=2){Z.te=1;Z.ink=[];Z.bad=[];Z.msg+=' 手本を出すから、なぞってみよう'}drawQ()}

/* ---------- 入力と答え合わせ ---------- */
const CYC=['かが','きぎ','くぐ','けげ','こご','さざ','しじ','すず','せぜ','そぞ','ただ','ちぢ','つづっ','てで','とど','はばぱ','ひびぴ','ふぶぷ','へべぺ','ほぼぽ','やゃ','ゆゅ','よょ'];
function key(c){if(!Z||Z.done||Z.ch)return;const z=Z.l[Z.i];if(z.t==='w'){if(c==='del'){Z.ink.pop();Z.bad=[];ink()}return}if(c==='del')Z.s=Z.s.endsWith('あまり')?Z.s.slice(0,-3):Z.s.slice(0,-1);else if(c==='cyc'){const l=Z.s.slice(-1),g=CYC.find(x=>x.includes(l));if(l&&g)Z.s=Z.s.slice(0,-1)+g[(g.indexOf(l)+1)%g.length]}
 else if(c==='あまり'||c==='/'||c==='.'){if(/^\d+$/.test(Z.s))Z.s+=c}else if(Z.s.length<14)Z.s+=c;const i=$('full').querySelector('.inp');if(i)i.innerHTML=shown(z)}
function answer(){if(!Z||Z.done||Z.ch)return;const z=Z.l[Z.i];if(z.t==='w')return writeAns(z);if(!Z.s)return;const r=z.t==='k'?Z.s===z.y||(z.g===4?KANJI4:KANJI5).some(x=>x[2]===z.w&&x[1]===z.s&&x[3]===Z.s)?'ok':'ng':KEI.judge(z.a,Z.s);
 if(r==='ok')return right(Z.try?'r':'i');if(r.hint){Z.msg=r.hint;return drawQ()}
 if(!Z.try){Z.try=1;Z.s='';Z.fk='';Z.msg='おしい！もう一度入力するか、4択にしてみよう';return drawQ()}wrong()}
function choose(i){if(!Z||Z.done)return;const z=Z.l[Z.i],o=Z.op[i];(z.t==='k'?o===z.y:KEI.judge(z.a,o)==='ok')?right('c'):wrong()}
function right(k){const z=Z.l[Z.i];Z.done=1;Z.ok++;S.tot++;/* 解いた問題は、いっしょにいる全員の成長になる */for(const p of S.pets)if(p.k)p.gq++;if(z.rv)S.miss=S.miss.filter(m=>m.id!==z.rv);Z.msg='正解！'+((Z.o.ok&&Z.o.ok(k,z))||'')+(z.t==='w'&&Z.tip?' '+Z.tip:'');seOk();save();drawQ();const me=Z,at=Z.i;setTimeout(()=>{if(Z===me&&Z.i===at)next()},z.t==='w'?2000:1200)}
/* まちがえた問題は、少しあとでもう一度出す。次の回にも出るように、記録しておく */
function wrong(){const z=Z.l[Z.i];Z.done=2;Z.msg=z.ag?'答えを確かめておこう':'答えを確かめておこう。あとでもう一度出るよ';if(!z.ag){const{rv,...c}=z;Z.l.splice(Math.min(Z.i+3,Z.l.length),0,{...c,ag:1});const id=z.t==='m'?'m'+z.q:z.t+z.i;if(!S.miss.some(m=>m.id===id)){S.miss.push({id,z:c});S.miss=S.miss.slice(-60)}}save();drawQ()}
function next(){if(!Z)return;Z.i++;ask()}

/* ---------- キーボード ---------- */
let rom='';const RO={};{const v='aiueo',t={'':'あいうえお',k:'かきくけこ',s:'さしすせそ',t:'たちつてと',n:'なにぬねの',h:'はひふへほ',m:'まみむめも',r:'らりるれろ',g:'がぎぐげご',z:'ざじずぜぞ',d:'だぢづでど',b:'ばびぶべぼ',p:'ぱぴぷぺぽ'};for(const c in t)[...t[c]].forEach((x,i)=>RO[c+v[i]]=x);Object.assign(RO,{xtu:'っ',xya:'ゃ',xyu:'ゅ',xyo:'ょ',ltu:'っ',ya:'や',yu:'ゆ',yo:'よ',wa:'わ',wo:'を',nn:'ん',shi:'し',chi:'ち',tsu:'つ',fu:'ふ',ji:'じ','-':'ー'});for(const[a,b]of Object.entries({ky:'き',sy:'し',sh:'し',ty:'ち',ch:'ち',ny:'に',hy:'ひ',my:'み',ry:'り',gy:'ぎ',zy:'じ',j:'じ',jy:'じ',by:'び',py:'ぴ'}))for(const[c,d]of[['a','ゃ'],['u','ゅ'],['o','ょ']])RO[a+c]=b+d}
function romaji(c){if(Z.done||Z.ch)return;rom+=c;if(/^([^aiueon])\1$/.test(rom)){Z.s+='っ';rom=c}if(/^n[^aiueoyn]$/.test(rom)){Z.s+='ん';rom=c}if(/[ぁ-ん]$/.test(Z.s))FT=null;if(RO[rom]){if(Z.s.length<14)Z.s+=RO[rom];rom=''}else if(rom.length>3)rom=c;const i=$('full').querySelector('.inp');if(i)i.innerHTML=(Z.s||'')+(rom?`<em>${esc(rom)}</em>`:'')||'<em>　</em>'}
addEventListener('keydown',e=>{if(e.isComposing||e.ctrlKey||e.metaKey||!Z||!full())return;if(e.target.id!=='kbd'&&e.target.closest?.('select,input,textarea'))return;const z=Z.l[Z.i];if(!z||Z.done===2&&e.key==='Enter')return;if(Z.ch&&/^[1-4]$/.test(e.key)&&!Z.done)return choose(+e.key-1);if(e.key==='Enter'){e.preventDefault();answer()}else if(e.key==='Backspace'){e.preventDefault();if(z.t==='k')kDel();else key('del')}else if(z.t==='m'){if(/^[\d./]$/.test(e.key)){e.preventDefault();key(e.key)}else if(/^[ra ]$/i.test(e.key)&&z.a.t==='r'){e.preventDefault();key('あまり')}}else if(z.t==='k'&&/^[a-z-]$/i.test(e.key)){e.preventDefault();romaji(e.key.toLowerCase())}});
