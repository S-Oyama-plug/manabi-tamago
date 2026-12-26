/* まなびたまご：育成ゲームの本体 */
const HOUR=36e5,DAY=864e5,KEY='zenmai-tamago';

/* ---------- 決まり（数字を変えると、遊びやすさが変わる） ---------- */
const RULE={
 nightFrom:21,nightTo:6,   // この間は、時間が進んでも世話の数字は変わらない
 weekend:.5,               // 土日の、よごれ・空腹の速さ
 hun:6.7,dirt:3,mood:2,  // 起きている1時間に変わる量（おなか100は約1日でなくなる）
 trash:5,trashMax:8,       // 何時間でごみが1つふえるか、ごみの上限
 messy:5,                  // ごみがこの数になると、部屋がよごれた絵になり、成長が止まる
 leave:15,                 // ごみだらけのまま、起きている時間がこれだけたつと家出する
 clean:5,                  // ごみ1つを片づけるのに必要な問題数
 sewa:5,                   // おふろと遊ぶ：1回の問題数（散歩は分かれ道5回で5問）
 evoQ:15,evoMin:60,        // 進化の問題：何問で、成長の時間が何分進むか
 hungry:30,                // おなかがこれより少ないと「おなかがすいた」になり、進化の問題に取り組めない
 warm:5,                   // たまごをかえすのに必要な問題数
 grow:{1:{d:3/24,q:15},2:{d:3,q:60}}, // 赤ちゃん→子ども、子ども→大人に必要な日数と問題数
 exBaby:10,exChild:30,     // 運動が多いと見なす量（散歩1周で10、遊ぶ1回で5）
 okashi:.45,care:75,      // おかしが多いと見なす割合、世話がよいと見なす点
 keshi:100,keshiEx:10,     // 消しゴム：1つの値段、運動の消しゴムで減る量（食べ物は1回分）
 egg:5000,petMax:8};     // 新しいたまごの値段、いっしょに暮らせる数
const PAY={m:[8,12,18],k:10,w:15,rate:{i:1,r:.7,c:.5},bonus:30};

/* 絵の番号。絵は img/たまごの種類.webp に、番号-表情（1-1〜9-6）で入っている（位置は sprites.js）。表情は 1ふつう 2うれしい 3食べる 4空腹 5よごれ 6ねる */
const FORM={1:{n:'赤ちゃん',c:'たまごから生まれる'},2:{n:'活発な子',c:'赤ちゃんのときに、よく運動する'},3:{n:'のんびりした子',c:'赤ちゃんのときに、あまり運動しない'},
 4:{n:'力持ち',c:'肉・魚が多く、運動も多い'},5:{n:'足が速い',c:'野菜・くだものが多く、運動も多い'},6:{n:'物知り',c:'肉・魚が多く、運動は少なめ'},7:{n:'おだやか',c:'野菜・くだものが多く、運動は少なめ'},8:{n:'陽気',c:'おかしが多い'},9:{n:'特別な姿',c:'3種類の食べ物をかたよりなくあげ、運動も世話も十分にする'}};
/* [絵の名前, 名前, 好きな食べ物, 短い説明, くわしい説明] */
const EGG=[['ki','木の実','yasai','森の生き物が生まれる','赤ちゃんは頭に葉っぱがある。大きくなると、クマやウサギ、キツネに似た姿になる。'],['umi','海','niku','海の生き物が生まれる','赤ちゃんは頭に白い波がのっている。大きくなると、クジラやクラゲ、トビウオに似た姿になる。'],['hoseki','宝石','niku','恐竜の仲間が生まれる','おなかに宝石がある。大きくなると、角やえりかざりのある恐竜や、つばさのある竜になる。'],['hoshi','星','okashi','星から来た生き物が生まれる','頭やおなかに星がある。大きくなると、星のマントや、流れ星のような毛並みをもつ姿になる。'],['kaze','風','yasai','空を飛ぶ生き物が生まれる','雲のようにふわふわしている。大きくなると、つばさや、風になびく毛をもつ姿になる。'],['hikari','光','okashi','光る生き物が生まれる','体が金色で、頭やしっぽの先が光る。大きくなると、光の輪やよろいをもつ姿になる。'],['tsuki','月','yasai','月夜の生き物が生まれる','頭に三日月がのっている。大きくなると、月のかざりのある角や、マントをもつ姿になる。'],['haguruma','歯車','niku','ぜんまいで動く生き物が生まれる','頭にぜんまいのねじがある。大きくなると、よろいや機械のつばさをもつ姿になる。']],EID=Object.fromEntries(EGG.map(e=>[e[0],e]));
/* よごれた絵が「ふつう」とほとんど同じもの。どろを重ねてわかるようにする */
const MUD={haguruma:'59',tsuki:'69',hikari:'69',kaze:'',hoseki:'69',umi:'59',hoshi:'9',ki:''};
const eggSrc=(k,m='')=>`img/egg-${k}${m||(night()?'-6':'')}.webp?v=2`; // たまごの絵。-2 うれしい、-6 ねる
const pic=(f,p=1,sp=S.egg)=>{const[W,H,m]=SPR[sp],[x,y,w,h]=m[f+'-'+p],q=n=>+n.toFixed(3);return`<i class="pic" role="img" aria-label="${FORM[f].n}" style="aspect-ratio:${w}/${h};background-image:url(img/${sp}.webp?v=2);background-size:${q(100*W/w)}% ${q(100*H/h)}%;background-position:${q(100*x/(W-w))}% ${q(100*y/(H-h))}%"></i>`},
 eggInfo=k=>`<div class="ei">${zpic(k,1)}<div><h3>${EID[k][1]}のたまご</h3><p>${EID[k][3]}。${EID[k][4]}</p><small>好きな食べ物：${GRP[EID[k][2]]}（あげると、きげんが大きく上がる）</small></div></div>`,
 zpic=(sp,f,lk)=>`<i class="zp${lk?' lk':''}" style="background-position:${(f-1)*12.5}% ${Object.keys(SPR).indexOf(sp)*100/7}%"></i>`;

/* ---------- 保存 ---------- */
let S=null;
/* 1匹ごとの記録。S.pets にならび、S.i が、いま世話をしている子。S.hun のように書くと、その子の記録を読み書きする */
const PET0=()=>({k:0,f:0,egg:'',name:'',warm:0,born:0,gd:0,gq:0,hun:80,mood:70,dirt:0,food:{niku:0,yasai:0,okashi:0},lf:'',ex:0,cs:0,cn:0,hist:{}});
const bind=s=>{for(const k in PET0())Object.defineProperty(s,k,{get(){return this.pets[this.i][k]},set(v){this.pets[this.i][k]=v},configurable:true});return s};
const base=()=>({v:1,i:0,pets:[PET0()],last:Date.now(),off:0,tot:0,trash:[],th:0,cl:0,bad:0,away:0,coin:100,bag:{},zk:{},miss:[],q:{unit:TAN5.length,lv:0},snd:0,walks:0,own:[],rm:{...RM0}}),fresh=()=>bind(base());
let sT=0;const save=()=>{clearTimeout(sT);sT=setTimeout(saveNow,120)},saveNow=()=>{try{if(S)localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
/* 読みこんだデータの形を確かめて、おかしな値を直す */
const num=(v,x)=>Number.isFinite(+v)?+v:x,ob=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
function fixPet(d){d=ob(d);const o=PET0();for(const k in o)if(typeof o[k]==='number')o[k]=num(d[k],o[k]);o.k=clamp(Math.floor(o.k),0,3);o.f=o.k?clamp(Math.floor(o.f),1,9):0;o.egg=EID[d.egg]?d.egg:'';if(!o.egg)o.k=o.f=0;o.warm=clamp(Math.floor(o.warm),0,RULE.warm);o.name=String(d.name||'').slice(0,8);for(const k of['hun','mood','dirt'])o[k]=clamp(o[k]);for(const k in GRP)o.food[k]=Math.max(0,num(ob(d.food)[k],0));o.lf=GRP[d.lf]?d.lf:'';o.hist=d.hist&&d.hist.food?{ex:num(d.hist.ex,0),care:num(d.hist.care,80),food:Object.fromEntries(Object.keys(GRP).map(k=>[k,Math.max(0,num(ob(d.hist.food)[k],0))]))}:{};return o}
/* pets がないのは、1匹だけだったころのデータ */
function check(d){if(!d||d.v!==1||!Array.isArray(d.trash)||!d.q)return null;const o=base();for(const k in o)if(typeof o[k]==='number')o[k]=num(d[k],o[k]);
 o.pets=(Array.isArray(d.pets)&&d.pets.length?d.pets:[d]).slice(0,RULE.petMax).map(fixPet);if(o.pets.length>1)o.pets=o.pets.filter(p=>p.egg);if(!o.pets.length)o.pets=[PET0()];o.i=clamp(Math.floor(o.i),0,o.pets.length-1);o.coin=Math.max(0,Math.floor(o.coin));
 o.trash=d.trash.slice(0,RULE.trashMax).map((t,i)=>({p:clamp(Math.floor(num(t.p,i)),0,7),t:clamp(Math.floor(num(t.t,0)),0,TRASH.length-1)}));for(const k of Object.keys(FID))if(num(ob(d.bag)[k],0)>0)o.bag[k]=Math.floor(+d.bag[k]);
 for(const[k,v]of Object.entries(ob(d.zk))){const q=k.includes(':')?k:'haguruma:'+k,[sp,n]=q.split(':');if(EID[sp]&&FORM[n])o.zk[q]={n:Math.floor(num(ob(v).n,1)),d:num(ob(v).d,0)}}
 o.q={unit:clamp(Math.floor(num(d.q.unit,TAN5.length)),1,TAN5.length),lv:clamp(Math.floor(num(d.q.lv,0)),0,2)};o.miss=Array.isArray(d.miss)?d.miss.filter(m=>m&&m.z&&['m','k','w'].includes(m.z.t)).slice(-60):[];o.own=Array.isArray(d.own)?d.own.filter(x=>DI[x]):[];for(const k in RM0)if(DI[k+':'+ob(d.rm)[k]])o.rm[k]=d.rm[k];return bind(o)}
const load=()=>{try{return check(JSON.parse(localStorage.getItem(KEY)))}catch(e){return null}};
const now=()=>Date.now()+S.off,clamp=(v,a=0,b=100)=>Math.max(a,Math.min(b,v)),hourOf=t=>{const d=new Date(t);return d.getHours()+d.getMinutes()/60};
const night=(t=now())=>{const h=hourOf(t);return h>=RULE.nightFrom||h<RULE.nightTo},yen=n=>Math.round(n).toLocaleString('ja-JP')+'円';
const nm=()=>esc(S.name||'この子'),messy=()=>S.trash.length>=RULE.messy;

/* ---------- 時間を進める。30分きざみで計算する。閉じていた間の分も、開いたときにまとめて進む ---------- */
function newTrash(){const used=S.trash.map(t=>t.p),p=shuf([...Array(RULE.trashMax).keys()]).find(i=>!used.includes(i));if(p!==undefined)S.trash.push({p,t:RND(TRASH.length)})}
function tick(){if(!S)return;const L=S.pets.filter(p=>p.k);if(!L.length){S.last=now();return}
 const to=now();if(to<S.last)S.last=to;const H=.5;let t=Math.max(S.last,to-60*DAY);
 while(t+H*HOUR<=to){t+=H*HOUR;const M=messy();
  if(!S.away&&!M)for(const p of L)if(p.hun>0)p.gd+=H*HOUR;
  if(night(t))continue;const wd=new Date(t).getDay(),r=H*(wd%6===0?RULE.weekend:1);
  /* ごみは、1匹ふえるごとに少し早くたまる（2倍まで） */
  S.th+=r*Math.min(2,1+.2*(L.length-1));if(S.th>=RULE.trash){S.th-=RULE.trash;if(S.trash.length<RULE.trashMax)newTrash()}
  if(S.away)continue;
  for(const p of L){p.hun=clamp(p.hun-RULE.hun*r);p.dirt=clamp(p.dirt+(RULE.dirt+(M?2:0))*r);p.mood=clamp(p.mood-(RULE.mood+(p.hun<30?1.5:0)+(M?1.5:0))*r);
   p.cs+=(clamp(100-S.trash.length*16)+(100-p.dirt)+(p.hun>25?100:20))/3*r;p.cn+=r}
  S.bad=M?S.bad+r:0;if(S.bad>=RULE.leave){S.away=1;S.bad=0}}
 S.last=t}
const care=(p=S)=>p.cn?p.cs/p.cn:80;

/* ---------- 成長 ---------- */
/* 育て方の記録 → 次の姿の番号 */
function nextForm(s){if(s.k===1)return s.ex>=RULE.exBaby?2:3;const{niku:a,yasai:b,okashi:c}=s.food,n=a+b+c,act=s.ex>=RULE.exChild,cr=s.cn?s.cs/s.cn:80;
 if(n>=6&&Math.min(a,b,c)/n>=.25&&act&&cr>=RULE.care)return 9;if(n&&c/n>=RULE.okashi)return 8;const meat=a===b?s.lf==='niku':a>b;return act?meat?4:5:meat?6:7}
const ready=(p=S)=>{const g=RULE.grow[p.k];return!!g&&!S.away&&p.gd>=g.d*DAY&&p.gq>=g.q};
const rec=f=>{const k=S.egg+':'+f;S.zk[k]=S.zk[k]||{n:0,d:now()};S.zk[k].n++};
const eatT=()=>{const f=S.food,l=Object.keys(f).sort((a,b)=>f[b]-f[a]);return f[l[0]]?`${GRP[l[0]]}をよく食べた`:'おかゆで育った'};
async function evolve(){const f=nextForm(S),old=S.f,why=S.k===1?S.ex>=RULE.exBaby?'たくさん運動した':'ゆったりすごした':`${f===9?'いろいろな物を、かたよりなく食べた':eatT()}。${S.ex>=RULE.exChild?'運動もたくさんした':'運動は少なめだった'}`;
 seDone();modal(`<h2>${nm()}のようすが変わってきた…</h2><div class="ev">${pic(old,2)}</div><button class="go" id="m1">見守る</button>`);
 $('m1').onclick=()=>{S.k++;S.f=f;S.gd=0;S.gq=0;S.hist={ex:S.ex,care:care(),food:{...S.food}};if(S.k===2){S.ex=0;S.food={niku:0,yasai:0,okashi:0};S.cs=S.cn=0}S.mood=clamp(S.mood+30);rec(f);save();draw();seDone();
  modal(`<h2>${nm()}は「${FORM[f].n}」に育った！</h2><div class="ev">${pic(f,2)}</div><p>${why}。</p>${S.k===3?'<small>図鑑に、この姿になる条件がのったよ。これからもいっしょに暮らせる。お店で新しいたまごを買うと、仲間をふやせるよ。</small>':''}<button class="go" id="m1">やった！</button>`);$('m1').onclick=()=>{closeModal();act(2,3000)}}}

/* ---------- 部屋の画面 ---------- */
const modal=h=>{$('toast').hidden=true;$('modal').innerHTML=`<div role="dialog" aria-modal="true">${h}</div>`;$('modal').hidden=false;$('modal').querySelector('button,input')?.focus({preventScroll:true})},closeModal=()=>{$('modal').hidden=true;$('modal').innerHTML=''};
let A=null,rKey='',pKey='',line='';/* A：いまだけの表情 {p,to} */
function act(p,ms=2600,cls='hop'){A={p,to:Date.now()+ms};const e=$('pet');e.classList.remove('hop','sway');void e.offsetWidth;if(cls)e.classList.add(cls);drawPet();setTimeout(()=>{e.classList.remove('hop','sway');drawPet()},ms+30)}
const poseOf=p=>night()?6:p.hun<30?4:p.dirt>=60?5:1,pose=()=>A&&Date.now()<A.to?A.p:poseOf(S);
/* 大人の「よごれ」は絵のちがいが小さいので、どろを重ねる */
const mud=()=>`<svg class="mk mud" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><g fill="#5c4128" opacity=".82"><ellipse cx="38" cy="30" rx="6" ry="3.500"/><ellipse cx="60" cy="52" rx="7" ry="4.500"/><ellipse cx="42" cy="66" rx="5" ry="4"/><ellipse cx="57" cy="80" rx="4.500" ry="4"/><circle cx="66" cy="60" r="1.600"/><circle cx="34" cy="36" r="1.400"/></g></svg>`,
 noteM='<svg class="mk note" viewBox="0 0 40 40" aria-hidden="true"><path d="M14 30V9L32 5V26" fill="none" stroke="#fffaf0" stroke-width="7" stroke-linejoin="round"/><path d="M14 30V9L32 5V26" fill="none" stroke="#b8431c" stroke-width="3.500" stroke-linejoin="round"/><circle cx="10" cy="31" r="5" fill="#b8431c"/><circle cx="28" cy="27" r="5" fill="#b8431c"/></svg>',
 sweat='<svg class="mk note" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 5Q33 22 29 29Q20 38 11 29Q7 22 20 5Z" fill="#6bb7dc" stroke="#fffaf0" stroke-width="3"/></svg>';
/* いま世話をしていない子。後ろにならび、タップすると交代する */
const SLOT=[17,83,31,69,5,95,50];let oKey='';
function drawOthers(){const l=S.away?[]:S.pets.map((p,i)=>({p,i})).filter(x=>x.i!==S.i&&x.p.egg),h=l.map(({p,i},j)=>{const q=poseOf(p),al=p.k&&!night()&&(ready(p)||p.hun<30||p.dirt>=60);return`<button class="ot${p.k?p.k<2?' s':'':' e'}${q===6&&p.k?' z':''}" data-p="${i}" style="left:${SLOT[j]}%" aria-label="${esc(p.name||'たまご')}の世話をする"><span>${p.k?pic(p.f,q,p.egg):`<img src="${eggSrc(p.egg)}" alt="">`}${p.k&&q===5&&MUD[p.egg].includes(p.f)?mud():''}</span><b class="${al?ready(p)?'rd':'al':''}">${p.k?esc(p.name):'たまご'}${al?ready(p)?'　成長！':'　！':''}</b></button>`}).join('');
 if(h===oKey)return;oKey=h;$('ots').innerHTML=h;on('[data-p]',e=>swap(+e.dataset.p),$('ots'))}
function swap(i){S.i=i;A=null;line='';pKey='';wx=50;$('pet').style.left=$('say').style.left='50%';save();draw();if(S.k&&!S.name)return hatch();$('pet').classList.remove('hop','sway');void $('pet').offsetWidth;$('pet').classList.add('sway');setTimeout(()=>$('pet').classList.remove('sway'),900)}
function drawPet(){const e=$('pet');if(!S.egg||S.away){e.hidden=true;pKey='';return}e.hidden=false;
 if(!S.k){const c=S.warm,k=eggSrc(S.egg)+c;if(k!==pKey){pKey=k;const cr=['','M50 22L45 34L54 42','M50 22L45 34L54 42L46 52M54 42L66 46','M50 22L45 34L54 42L46 52L55 60M54 42L66 46L70 38M46 52L34 50','M50 22L45 34L54 42L46 52L55 60L47 70M54 42L66 46L70 38M46 52L34 50L28 58M55 60L68 64'][Math.min(4,c)];e.className='k0';e.innerHTML=`<span><img src="${eggSrc(S.egg)}" alt="たまご">${c&&!night()?`<svg class="mk mud" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${cr}" fill="none" stroke="#2a1a12" stroke-width="2.200" stroke-linejoin="round"/></svg>`:''}</span>`}return}
 const p=pose(),big=S.f>3,ov=(MUD[S.egg].includes(S.f)&&S.dirt>=60&&p!==6?mud():'')+(p===2?noteM:p===4?sweat:''),k=S.egg+S.f+'-'+p+ov.length;e.classList.toggle('k1',S.k===1);e.classList.toggle('big',S.k===3);e.classList.toggle('ly',p===6);e.classList.remove('k0');
 if(k!==pKey){pKey=k;e.innerHTML=`<span>${pic(S.f,p)}${ov}</span>`}}
const TP=[[8,20],[22,6],[36,3],[64,3],[78,8],[90,22],[14,34],[84,36]],/* 仲間がいるときは、後ろの子に重ならないように手前へ出す */TP2=[[5,6],[17,1],[29,4],[71,4],[83,1],[95,6],[41,0],[59,0]];
function drawTrash(){const P=S.pets.length>1?TP2:TP;$('trs').innerHTML=S.trash.map((t,i)=>`<button class="tr" data-t="${i}" style="left:calc(${P[t.p][0]}% - 40px);bottom:${P[t.p][1]}%" aria-label="ごみを片づける">${sv(TRASH[t.t])}</button>`).join('');on('[data-t]',e=>doClean(+e.dataset.t),$('trs'))}
const bar=(n,v,c='')=>`<span>${n}</span><i class="${v<30&&!c?'lo':c}" role="img" aria-label="${n} ${Math.round(v)}"><b style="width:${Math.round(v)}%"></b></i>`;
function talk(){const N=night();if(!S.egg)return'';if(!S.k)return S.warm?`あと${RULE.warm-S.warm}問で生まれそう`:'問題を解くと、たまごがあたたまる';
 if(S.away)return`${S.pets.filter(p=>p.k).length>1?'みんな':nm()}は家出中。部屋をきれいにすると帰ってくる（ごみは、あと${S.trash.length}つ）`;if(line)return line;if(N)return'すやすや…（朝6時に起きる）';
 if(S.hun<=0)return'おなかがぺこぺこで動けない…';if(messy())return'部屋がごみだらけで、落ち着かない…';if(S.hun<30)return'おなかがすいた…';if(S.dirt>=60)return'体がべたべたする。おふろに入りたい';if(S.trash.length>2)return'部屋がちらかってきたよ';if(S.mood<35)return'たいくつだな。散歩に行きたい';
 return trend()}
/* 育ち方のヒント。条件はそのまま見せない */
function trend(){const l=[],f=S.food,n=f.niku+f.yasai+f.okashi,ex=S.k===1?RULE.exBaby:RULE.exChild;if(S.k===3)return['今日は何をして遊ぶ？','いっしょにいると楽しいね',`${FORM[S.f].n}になれてうれしい`][Math.floor(now()/HOUR)%3];
 if(S.ex>=ex*.6)l.push('最近、足が速くなってきた気がする');else if(S.gd>RULE.grow[S.k].d*DAY/2)l.push('部屋でのんびりするのが好き');
 if(n>2){if(f.okashi/n>=.4)l.push('あまいもののことばかり考えちゃう');else if(f.niku>f.yasai)l.push('うでに力がついてきた');else if(f.yasai>f.niku)l.push('体が軽くて、気分がいい')}
 if(!l.length)l.push('今日は何をして遊ぶ？');return l[Math.floor(now()/HOUR)%l.length]}
function draw(){if(!S)return;if(S.away&&!S.k){S.i=Math.max(0,S.pets.findIndex(p=>p.k));pKey=''}const h=Math.floor(hourOf(now())*12)/12,d=messy()||S.away,rk=h+'-'+d+Object.values(S.rm);if(rk!==rKey){rKey=rk;$('room').innerHTML=roomArt(h,d,S.rm)}$('shade').style.background=night()?'#0d1c3a66':'';
 $('coin').innerHTML=coinI()+yen(S.coin);
 $('st').innerHTML=!S.k?`<div class="r"><h1>${EID[S.egg]?.[1]||''}のたまご</h1></div><div class="mt">${bar('あたため',100*S.warm/RULE.warm,'gr')}</div>`:`<div class="r"><h1>${nm()}</h1><span class="tag">${FORM[S.f].n}</span></div><div class="mt">${S.away?'':bar('おなか',S.hun)+bar('きげん',S.mood)+bar('清けつ',100-S.dirt)}</div>`;
 drawYs();drawTrash();drawOthers();drawPet();const t=talk();$('say').innerHTML=t;$('say').hidden=!t;$('st').hidden=!S.egg;/* 吹き出しは、いまの絵の頭の上に出す */$('say').style.bottom=S.away?'45%':`calc(9% + ${Math.min($('pet').offsetHeight,$('stage').offsetHeight*.62)+14}px)`;
 const N=!S.k?S.pets.length>1?[['warm','あたためる','play'],['work','仕事'],['clean','そうじ'],['shop','お店']]:[['warm','たまごをあたためる','play']]:[['work','仕事'],['food','ごはん'],['walk','散歩'],['clean','そうじ'],['bath','おふろ'],['play','遊ぶ'],['shop','お店']],off=k=>S.away?!['work','clean'].includes(k):night()&&['food','walk','bath','play'].includes(k)||k==='clean'&&!S.trash.length;
 const nv=$('nav');nv.style.gridTemplateColumns=N.length<5?`repeat(${N.length},1fr)`:'';nv.innerHTML=N.map(([k,n,i])=>`<button data-n="${k}" class="${off(k)?'off':''}">${sv(NAVI[i||k])}${n}${k==='clean'&&S.trash.length?`<em>${S.trash.length}</em>`:''}</button>`).join('');on('[data-n]',e=>go(e.dataset.n),nv)}
let wx=50;function wander(){const e=$('pet');if(!S||!S.k||S.away||night()||A&&Date.now()<A.to||S.hun<30||document.hidden||full()||matchMedia('(prefers-reduced-motion:reduce)').matches){if(S&&(!S.k||night()))e.style.left=$('say').style.left='50%';return}const n=38+RND(25);e.classList.toggle('L',n<wx);wx=n;e.style.left=$('say').style.left=n+'%'}
const say=(t,ms=6000)=>{line=t;draw();setTimeout(()=>{if(line===t){line='';draw()}},ms)};

/* ---------- すること ---------- */
const okFoot=d=>S.k?`<span class="ft">${pic(S.f,d===1?2:night()?6:1)}</span>`:`<span class="ft"><img src="${eggSrc(S.egg,d===1?'-2':'')}" alt=""></span>`;
const ALL=['m','k','w'];
function go(k){if(k==='warm')return doWarm();if(S.away&&!['work','clean'].includes(k))return toast('先に、部屋をきれいにしよう');if(night()&&['food','walk','bath','play'].includes(k))return toast('いまは、ねているよ。仕事とそうじはできる');
 ({work:panWork,food:panFood,walk:doWalk,clean:()=>S.trash.length?doClean():toast('部屋はきれいだよ'),bath:doBath,play:doPlay,shop:()=>panShop()})[k]()}
async function doWarm(){LOG('たまごをあたためる');const n=RULE.warm-S.warm,r=await runQuiz({n,kinds:['m','k'],lv:0,title:'たまごをあたためる',bg:'#7d4a24',foot:okFoot,tip:'1問正解すると、たまごが少しあたたまる',ok:()=>{S.warm++;return' たまごがあたたまった'}});save();draw();
 if(S.warm>=RULE.warm)return hatch();if(r.n)act(1,1800,'sway')}
function hatch(){if(!S.k){seDone();S.k=1;S.f=1;S.born=now();S.gq=0;rec(1)}save();draw();modal(`<h2>たまごがかえった！</h2><div class="ev">${pic(1,2)}</div><p>名前をつけよう（8文字まで）</p><small>自分や友だちの本名は使わないでね。</small><input id="nm" maxlength="8" aria-label="名前" autocomplete="off"><button class="go" id="m1">決める</button>`);
 const f=()=>{const v=$('nm').value.trim().slice(0,8);if(!v)return $('nm').focus();S.name=v;save();closeModal();act(2,3000);say(`はじめまして！ ${esc(v)}だよ`)};$('m1').onclick=f;$('nm').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)f()}}
/* ごみ1つにつき RULE.clean 問。とちゅうでやめても、解いた分（S.cl）は残る */
async function doClean(i){if(!S.trash.length)return;if(i>0){const[t]=S.trash.splice(i,1);S.trash.unshift(t)}const was=S.away,n0=S.trash.length;LOG('そうじ');
 const r=await runQuiz({n:Math.max(1,RULE.clean-S.cl),kinds:ALL,title:'そうじ',bg:'#2c6b58',foot:okFoot,tip:`${RULE.clean}問正解すると、ごみが1つ片づくよ${S.cl?`（いま${S.cl}問）`:''}`,ok:()=>{S.cl++;if(S.cl<RULE.clean)return` あと${RULE.clean-S.cl}問で片づく`;S.cl=0;S.trash.shift();return' ごみを1つ片づけた！'}});
 if(was&&!S.trash.length){const L=S.pets.filter(p=>p.k);S.away=0;for(const p of L){p.hun=Math.max(p.hun,30);p.mood=Math.max(p.mood,45);p.dirt=Math.min(p.dirt,50)}S.bad=0;S.th=0;if(!S.k)S.i=S.pets.indexOf(L[0]);save();draw();modal(`<h2>${L.length>1?'みんな':nm()}が帰ってきた！</h2><div class="ev">${pic(S.f,2)}</div><p>部屋がきれいになったので、もどってきたよ。</p><button class="go" id="m1">おかえり</button>`);$('m1').onclick=()=>{closeModal();act(2)};return}
 if(!S.trash.length&&n0)for(const p of S.pets)p.mood=clamp(p.mood+8);save();draw();
 if(!S.trash.length){say('部屋がぴかぴか！ ありがとう');if(S.k&&!night())act(2)}
 else if(S.trash.length<n0){modal(`<h2>ごみを1つ片づけた！</h2><p>残りは${S.trash.length}つ。</p><div class="rw"><button class="pl" id="m2">部屋へもどる</button><button class="go" id="m1">つぎのごみも片づける</button></div>`);$('m2').onclick=closeModal;$('m1').onclick=()=>{closeModal();doClean()}}
 else if(!r.quit)toast(`あと${RULE.clean-S.cl}問で、ごみが1つ片づくよ`)}
/* 進化の問題：解いた分だけ、いま世話をしている子の成長の時間が進む。部屋がよごれているときと、おなかがすいているときはできない */
const minT=m=>{m=Math.round(m*10)/10;const h=Math.floor(m/60),r=+(m-h*60).toFixed(1);return(h?h+'時間':'')+(r||!h?r+'分':'')};
const evoNG=()=>S.away?'家出中は、進化の問題に取り組めない。先に部屋をきれいにしよう':messy()?`部屋がよごれているので、取り組めない。ごみを${RULE.messy-1}つ以下にしよう（いま${S.trash.length}つ）`:S.hun<RULE.hungry?'おなかがすいているので、取り組めない。先にごはんをあげよう':'';
async function doEvo(){const g=RULE.grow[S.k],e=evoNG();if(!g)return;if(e)return toast(e);const u=RULE.evoMin*6e4/RULE.evoQ,t=u>=6e4?`${+(u/6e4).toFixed(1)}分`:`${Math.round(u/1000)}秒`;closePan();LOG('進化の問題');let c=0;
 const r=await runQuiz({n:RULE.evoQ,kinds:ALL,title:'進化の問題',bg:'#5a4390',foot:okFoot,tip:`${RULE.evoQ}問で、成長の時間が${minT(RULE.evoMin)}進むよ`,ok:()=>{c++;S.gd+=u;return` 成長が${t}進んだ`}});
 save();draw();if(!c)return;if(ready()&&!night())return panYousu();const m=c*u/6e4;modal(`<h2>成長の時間が${minT(m)}進んだ！</h2><div class="ev">${pic(S.f,night()?6:2)}</div><div class="rw"><button class="pl" id="m2">部屋へもどる</button><button class="go" id="m1">もう${RULE.evoQ}問</button></div>`);$('m2').onclick=closeModal;$('m1').onclick=()=>{closeModal();doEvo()}}
async function doBath(){if(S.dirt<12)return toast('まだ、よごれていないよ');LOG('おふろ');const r=await runQuiz({n:RULE.sewa,kinds:ALL,title:'おふろ',bg:'#2f6f9a',foot:okFoot,tip:`${RULE.sewa}問で、体がきれいになるよ`,ok:()=>{S.dirt=clamp(S.dirt-Math.ceil(100/RULE.sewa));return' 体のよごれが落ちた'}});if(r.ok>=RULE.sewa)S.dirt=0;save();draw();if(r.ok){act(2);say(S.dirt<5?'さっぱりした！':'もう少し洗いたいな')}}
async function doPlay(){if(S.hun<=5)return toast('おなかがすいて、遊べないみたい');LOG('遊ぶ');const r=await runQuiz({n:RULE.sewa,kinds:ALL,title:'ボール遊び',bg:'#8a3d5c',foot:okFoot,tip:'1問正解すると、ボールを1回投げるよ',ok:()=>{S.mood=clamp(S.mood+8);S.ex+=1;return' ボールをキャッチした！'}});if(r.ok){S.hun=clamp(S.hun-3);S.dirt=clamp(S.dirt+4)}save();draw();if(r.ok){act(2);say('楽しかった！ また遊ぼう')}}

/* 散歩：分かれ道を選んで1問。5回で1周 */
async function doWalk(){if(S.hun<=10)return toast('おなかがすいて、歩けないみたい。先にごはんをあげよう');LOG('散歩');const got=[];let ok=0,i=0,ps=shuf([...PLACE.keys()]);
 for(;i<5;i++){const a=ps[i%6],b=ps[(i+1+(i>3?1:0))%6],pk=await fork(i,a,b===a?ps[(i+3)%6]:b,got);if(pk===null)break;
  const r=await runQuiz({n:1,kinds:ALL,title:`散歩：${PLACE[pk][0]}`,bg:'#3b7446',foot:okFoot,tip:'正解すると、先へ進めるよ',ok:()=>{ok++;S.ex+=2;S.mood=clamp(S.mood+4);let t;if(Math.random()<.35){const f=PICK(['apple','cookie','fish']);S.bag[f]=(S.bag[f]||0)+1;t=FID[f].n}else{const c=5+RND(4)*5;S.coin+=c;t=yen(c)}got.push(t);return` ${t}を見つけた！`}});if(r.quit)break}
 $('full').hidden=true;$('full').innerHTML='';if(ok){S.hun=clamp(S.hun-2*ok);S.dirt=clamp(S.dirt+2*ok);S.walks++}save();draw();if(!ok)return;act(2);
 modal(`<h2>散歩から帰ってきた</h2><div class="ev">${pic(S.f,2)}</div><p>${i>=5?'最後まで歩いた！ ':''}見つけた物：${got.join('、')}</p><button class="go" id="m1">OK</button>`);$('m1').onclick=closeModal}
const fork=(i,a,b,got)=>new Promise(res=>{const F=$('full');F.hidden=false;F.className='';F.style.background='#3b7446';F.innerHTML=`<div class="wk"><header><button class="pl" id="wq" style="color:var(--ink)">帰る</button><h1 style="flex:1">どっちへ行く？（${i+1}／5）</h1><span class="ft" style="height:70px">${pic(S.f,2)}</span></header><div class="fk2">${[a,b].map(k=>`<button data-k="${k}">${PLACE[k][1]}<span>${PLACE[k][0]}</span></button>`).join('')}</div>${got.length?`<div class="fd">${got.map(g=>`<span>${g}</span>`).join('')}</div>`:''}</div>`;$('wq').onclick=()=>res(null);on('[data-k]',e=>res(+e.dataset.k),F)});

/* ---------- 開く画面（仕事・ごはん・ようす・図鑑・設定） ---------- */
function pan(t,h){const y=$('pan').hidden?0:$('pan').scrollTop;$('pan').innerHTML=`<div class="pn"><header><h1>${t}</h1><span class="card" style="display:flex;gap:6px;align-items:center;box-shadow:none;white-space:nowrap">${coinI(22)}${yen(S.coin)}</span><button class="go" id="px">とじる</button></header>${h}</div>`;$('pan').hidden=false;$('pan').scrollTop=y;$('px').onclick=closePan}
const closePan=()=>{$('pan').hidden=true;$('pan').innerHTML='';draw()};
const JOB=[['m','パン屋','計算の仕事。パンの数やお金を計算する','#a5611f'],['k','本屋','漢字の読みの仕事。本を読んで、お客さんに紹介する','#1d5663'],['w','看板屋','漢字の書きの仕事。店の看板を書く','#7c3b4d']],
JART={m:`<path d="M8 40Q6 18 24 20Q32 10 42 20Q60 18 56 40Q54 50 32 50T8 40Z" fill="#e0a052" ${ln}/><path d="M22 26L28 36M32 24L36 36M42 26L46 35" stroke="#fff1d6" stroke-width="4" stroke-linecap="round"/>`,k:`<path d="M32 18Q20 10 6 14V50Q20 46 32 54Q44 46 58 50V14Q44 10 32 18Z" fill="#fffef6" ${ln}/><path d="M32 18V54M13 24L25 26M13 33L25 35M39 26L51 24M39 35L51 33" fill="none" ${ln}/>`,w:`<path d="M44 6L56 16L30 44L20 34Z" fill="#b8743f" ${ln}/><path d="M20 34L30 44Q26 58 8 56Q14 50 12 44Q12 36 20 34Z" fill="#2a2320" ${ln}/>`};
function panWork(){pan('仕事に出る',`<p>10問で1回。4択や手本を使うと、給料は少なくなる。8問以上を1回で正解すると、ボーナス${yen(PAY.bonus)}。</p><div class="gd">${JOB.map(([k,n,d])=>`<div class="it">${sv(JART[k])}<h3>${n}</h3><small>${d}</small>${k==='m'?`<div class="rw sg" role="group" aria-label="計算のレベル">${KEI.LN.map((l,i)=>`<button data-lv="${i}" aria-pressed="${S.q.lv===i}">${l}</button>`).join('')}</div>`:''}<b>1問 ${yen(k==='m'?PAY.m[S.q.lv]:PAY[k])}</b><button class="go" data-j="${k}">働く</button></div>`).join('')}</div>`);
 on('[data-lv]',e=>{S.q.lv=+e.dataset.lv;save();panWork()},$('pan'));on('[data-j]',e=>doWork(e.dataset.j),$('pan'))}
async function doWork(k){const j=JOB.find(x=>x[0]===k),lv=S.q.lv,b=k==='m'?PAY.m[lv]:PAY[k];closePan();LOG(`仕事：${j[1]}`,k==='m'?'計算 '+KEI.LN[lv]:k==='k'?'漢字の読み':'漢字の書き');let got=0,one=0;
 const r=await runQuiz({n:10,kinds:[k],lv,title:`${j[1]}の仕事${k==='m'?`<small style="color:inherit">${KEI.LN[lv]}</small>`:''}`,bg:j[3],foot:okFoot,tip:`入力で正解すると${yen(b)}`,ok:(t,z)=>{if(z.ag)return' やり直しは給料なし';const v=Math.round(b*PAY.rate[t]);if(t==='i')one++;got+=v;S.coin+=v;return` 給料${yen(v)}`}});
 const bo=!r.quit&&one>=8?PAY.bonus:0;S.coin+=bo;save();draw();if(!r.ok)return;seDone();
 modal(`<h2>${r.quit?'仕事をとちゅうで終えた':'仕事が終わった！'}</h2><p style="font-size:34px;font-weight:900;display:flex;gap:8px;align-items:center">${coinI(38)}${yen(got+bo)}</p><p>1回で正解した問題は${one}問${bo?`。ボーナス${yen(bo)}が入ったよ`:''}。</p><div class="rw"><button class="pl" id="m2">もう1回働く</button><button class="go" id="m1">部屋へもどる</button></div>`);$('m1').onclick=closeModal;$('m2').onclick=()=>{closeModal();doWork(k)}}
function panFood(){const poor=S.coin<40&&!Object.values(S.bag).some(n=>n>0);pan('ごはん',`<div class="bx"><div class="mt" style="font-size:16px;grid-template-columns:70px 1fr">${bar('おなか',S.hun)}${bar('きげん',S.mood)}</div><small>あげた物で、どんな大人に育つかが変わる。</small></div><div class="gd">${FOOD.filter(f=>f.id!=='kayu'||poor).map(f=>{const n=S.bag[f.id]||0;return`<div class="it">${sv(f.s)}<h3>${f.n}</h3><small>${f.g?GRP[f.g]:'お金が足りないときの、ただのごはん'}</small><button class="go" data-f="${f.id}" ${n||S.coin>=f.p?'':'disabled'}>${n?`持っている物をあげる（${n}）`:f.p?yen(f.p):'0円'}</button></div>`}).join('')}</div>`);
 on('[data-f]',e=>feed(FID[e.dataset.f]),$('pan'))}
function feed(f){if(S.hun>=90)return toast('おなかがいっぱいだよ');if(S.bag[f.id]>0)S.bag[f.id]--;else{if(S.coin<f.p)return;S.coin-=f.p}S.hun=clamp(S.hun+f.h);const like=f.g===EID[S.egg][2];S.mood=clamp(S.mood+f.m+(like?8:0));S.dirt=clamp(S.dirt+3);if(f.g){S.food[f.g]++;S.lf=f.g}save();closePan();act(3,3000,'');say(like?`${f.n}、大好き！`:f.g?`${f.n}、おいしい！`:'おかゆ、あたたかい…')}
/* ゲージ。at は目印の位置（％）、on は条件をこえているか */
const gau=(n,v,t,at,on)=>`<div class="gg${on?' on':''}"><b>${n}</b><i role="img" aria-label="${n} ${t}"><u style="width:${clamp(v)}%"></u>${at?`<s style="left:${at}%"></s>`:''}</i><span>${t}</span></div>`;
/* 「ようす」の中身。部屋の画面（drawYs）と「くわしいようす」（panYousu）で使う */
function ysData(){const g=RULE.grow[S.k],d=Math.floor((now()-S.born)/DAY)+1,rd=ready(),nf=g?nextForm(S.pets[S.i]):0,H=g?{ex:S.ex,care:care(),food:S.food}:S.hist.food?{care:80,...S.hist}:null,
  n=H?sum(Object.values(H.food)):0,sh=k=>n?100*H.food[k]/n:0,lim=S.k===1?RULE.exBaby:RULE.exChild,
  dn=g?Math.min(S.gd,g.d*DAY):0,left=g?g.d*DAY-dn:0,lt=left<=0?'十分':left>=DAY?`あと約${Math.ceil(left/DAY)}日`:`あと約${Math.ceil(left/HOUR)}時間`;
 const ex=H?gau('運動',100*H.ex/lim,H.ex>=lim?'多い':`${Math.round(H.ex)}／${lim}`,0,H.ex>=lim):'',
 el=H&&S.k>1?Object.entries(GRP).map(([k,t])=>gau(t,sh(k),`${H.food[k]}回`,k==='okashi'?RULE.okashi*100:0,k==='okashi'?sh(k)>=RULE.okashi*100:n&&H.food[k]===Math.max(H.food.niku,H.food.yasai))).join('')+ex+gau('世話',H.care,H.care>=RULE.care?'よい':H.care>=50?'ふつう':'足りない',RULE.care,H.care>=RULE.care):ex;
 return{g,d,rd,nf,H,n,el,nx:g?gau('時間',100*dn/(g.d*DAY),lt,0,left<=0)+gau('問題',100*S.gq/g.q,S.gq>=g.q?'十分':`${S.gq}／${g.q}問`,0,S.gq>=g.q):''}}
let yKey='';
function drawYs(){const Y=$('ys');Y.hidden=!S.k||!!S.away;if(Y.hidden)return;/* たまごのときと家出中は、出すことがない */
 const y=ysData(),f=y.g?y.nf:S.f,ng=y.g&&evoNG();
 const h=`<div class="ya">${zpic(S.egg,f)}<div><small>${y.g?'このまま育つと':'大人になった'}</small><h3>${FORM[f].n}</h3>${y.g?'':`<small>生まれて${y.d}日目</small>`}</div></div><div class="yb">${y.el}</div>${y.g?`<div class="yc"><h3>つぎの成長まで</h3>${y.nx}</div>`:''}<div class="yd">${!y.g?'':y.rd?`<button class="go" id="yev" ${night()?'disabled':''}>${night()?'朝に成長できる':'成長を見守る'}</button>`:`<button class="go" id="yeq" ${ng?'disabled':''}>進化の問題</button>${ng?`<small class="ngt">${messy()?`ごみを${RULE.messy-1}つ以下にすると解ける`:'ごはんをあげると解ける'}</small>`:''}`}<button class="pl" id="ymore">くわしく</button></div>`;
 if(h===yKey)return;yKey=h;Y.innerHTML=h;if($('yeq'))$('yeq').onclick=doEvo;if($('yev'))$('yev').onclick=evolve;if($('ymore'))$('ymore').onclick=panYousu}
function panYousu(){const{g,d,rd,nf,H,n,el,nx}=ysData();
 pan('くわしいようす',`${S.pets.length>1?`<div class="rw sg">${S.pets.map((p,i)=>`<button data-w="${i}" aria-pressed="${i===S.i}" ${p.k?'':'disabled'}>${p.k?esc(p.name):'たまご'}</button>`).join('')}</div>`:''}
 <div class="bx" style="grid-template-columns:auto 1fr;align-items:center;gap:18px"><span style="height:min(150px,28vw);display:block">${pic(S.f,pose())}</span><div style="display:grid;gap:4px"><h2>${nm()}</h2><p>${EID[S.egg][1]}のたまごの「${FORM[S.f].n}」。生まれて${d}日目</p><small>好きな食べ物：${GRP[EID[S.egg][2]]}</small></div></div>
 ${g?`<div class="bx pr"><span class="ph">${pic(nf,1)}</span><div style="display:grid;gap:6px"><small>このまま育つと</small><h2>${FORM[nf].n}</h2><p>${S.k>1&&!n?'まだ、ごはんをあげていない。あげた物で変わるよ。':'条件：'+FORM[nf].c}</p>${rd?`<button class="go" id="ev" ${night()?'disabled':''}>${night()?'朝になったら成長できる':'成長を見守る'}</button>`:''}</div></div>
 <div class="bx"><h3>姿を決めるもの</h3>${el}<small>${S.k===1?'赤ちゃんのときは、運動の量で決まる。ごはんの種類は、子どもになってから数える。':'肉・魚と野菜・くだものは、多いほうで決まる。おかしが目印（全体の45％）をこえると「陽気」。3種類がどれも4分の1以上で、運動が多く、世話が目印をこえると「特別な姿」。'}</small><button class="pl" id="ks">消しゴムでへらす（お店）</button></div>
 <div class="bx"><h3>つぎの成長まで</h3>${nx}${rd?'':`<button class="go" id="eq" ${evoNG()?'disabled':''}>進化の問題を解く（${RULE.evoQ}問で${minT(RULE.evoMin)}進む）</button>${evoNG()?`<p class="ngt">${evoNG()}</p>`:''}`}<small>時間は、何もしなくても進む。部屋がごみだらけのときや、おなかが空っぽのときは止まる。</small></div>`
 :`<div class="bx"><h3>大人になった</h3><p>「${FORM[S.f].n}」になる条件：${FORM[S.f].c}</p>${H?`<small>子どものときの記録</small>${el}`:''}${S.pets.length>=RULE.petMax?`<button class="pl" id="ne">${nm()}を旅に送り出す</button><small>部屋がいっぱいのときだけ、送り出せる。図鑑の記録は残る。</small>`:''}</div>`}
 <div class="bx"><h3>これまで</h3><p>散歩 ${S.walks}回　解いた問題 ${S.tot}問</p></div>`);
 if($('ks'))$('ks').onclick=()=>{RT='keshi';$('pan').scrollTop=0;panShop()};if($('eq'))$('eq').onclick=doEvo;on('[data-w]',e=>{swap(+e.dataset.w);panYousu()},$('pan'));
 if($('ev'))$('ev').onclick=()=>{closePan();evolve()};if($('ne'))$('ne').onclick=()=>{closePan();modal(`<h2>${nm()}を旅に送り出す？</h2><p>もうこの部屋にはもどらない。図鑑の記録は残るよ。</p><div class="rw"><button class="pl" id="m2">まだいっしょにいる</button><button class="go" id="m1">送り出す</button></div>`);$('m2').onclick=closeModal;$('m1').onclick=()=>{S.pets.splice(S.i,1);S.i=0;pKey='';save();closeModal();draw()}}}
let ZT='';
function panZukan(){const sp=ZT||S.egg||'ki',cnt=k=>[4,5,6,7,8,9].filter(f=>S.zk[k+':'+f]).length,all=sum(EGG,e=>cnt(e[0])),e=EID[sp],met=S.zk[sp+':1'];
 pan('図鑑',`<p>大人の姿は、全部で48種類。いま${all}種類を育てた。</p><div class="zt" role="group" aria-label="たまごの種類">${EGG.map(([k,n])=>`<button data-z="${k}" aria-pressed="${k===sp}"><img src="img/egg-${k}.webp?v=2" alt="">${n}<small>${cnt(k)}／6</small></button>`).join('')}</div><h2>${e[1]}のたまご</h2><p>${e[3]}。${met?`${GRP[e[2]]}が大好き。`:''}</p><div class="gd">${Object.entries(FORM).map(([k,f])=>{const z=S.zk[sp+':'+k];return`<div class="it">${zpic(sp,+k,!z)}<h3>${z?f.n:'？？？'}</h3><small>${z?`${f.c}<br>${z.n}回育てた`:'まだ会っていない'}</small></div>`}).join('')}</div>`);on('[data-z]',e=>{ZT=e.dataset.z;panZukan()},$('pan'))}
/* お店。たまごと、部屋の物を買う。部屋の物は、買ったあといつでも入れかえられる */
let RT='egg';
/* 消しゴム：いま世話をしている子の、姿を決める記録を減らす。世話は、多くて困ることがないので売らない */
const KESHI=[...Object.entries(GRP).map(([k,t])=>[k,t,'#'+{niku:'d9785a',yasai:'6fae5c',okashi:'e58fb0'}[k]]),['ex','運動','#5b9fd0']],kN=k=>k==='ex'?S.ex:S.food[k],
 kArt=c=>sv(`<path d="M10 42L36 14Q40 10 44 14L55 25Q58 29 55 33L30 55H20L10 47Q8 44 10 42Z" fill="#fffaf0" ${ln}/><path d="M24 27L36 14Q40 10 44 14L55 25Q58 29 55 33L42 45Z" fill="${c}" ${ln}/><path d="M34 56H56" ${ln}/><path d="M8 57h5M16 60h4" ${ln}/>`);
function keshiH(){const g=RULE.grow[S.k];if(!g)return`<p>${S.k?`${nm()}はもう大人なので、姿は変わらない。`:'たまごには使えない。'}消しゴムは、赤ちゃんと子どもに使える。</p>`;const y=ysData();
 return`<p>${nm()}がこれまでに食べた回数や、運動した量をへらせる。なりたい姿に近づけたいときに使おう。買うと、すぐに使う。</p><div class="bx pr kesi">${zpic(S.egg,y.nf)}<div style="display:grid;gap:6px"><p>このまま育つと「${FORM[y.nf].n}」</p>${y.el}</div></div><div class="gd">${KESHI.filter(x=>S.k>1||x[0]==='ex').map(([k,t,c])=>`<div class="it">${kArt(c)}<h3>${t}の消しゴム</h3><small>${k==='ex'?`運動を${RULE.keshiEx}へらす（いま${Math.round(S.ex)}）`:`食べた回数を1回へらす（いま${S.food[k]}回）`}</small><button class="go" data-k="${k}" ${kN(k)>0&&S.coin>=RULE.keshi?'':'disabled'}>${yen(RULE.keshi)}</button></div>`).join('')}</div>`}
function keshi(k){if(!RULE.grow[S.k]||!(kN(k)>0)||S.coin<RULE.keshi)return;const a=nextForm(S);S.coin-=RULE.keshi;if(k==='ex')S.ex=Math.max(0,S.ex-RULE.keshiEx);else S.food[k]--;const b=nextForm(S);LOG('消しゴム',KESHI.find(x=>x[0]===k)[1]);save();seOk();panShop();toast(`${k==='ex'?'運動':GRP[k]}をへらした${a===b?'':`。このまま育つと「${FORM[b].n}」になる`}`)}
function panShop(){const eg=RT==='egg',ks=RT==='keshi',fl=S.pets.length>=RULE.petMax;pan('お店',`<div class="rw sg tb" role="group" aria-label="種類">${[['egg','たまご'],['keshi','消しゴム'],...Object.entries(DN)].map(([k,n])=>`<button data-r="${k}" aria-pressed="${k===RT}">${n}</button>`).join('')}</div>${eg?`<p>新しいたまごを買うと、仲間がふえる。同じ種類を何回買ってもよい。いま${S.pets.length}匹（${RULE.petMax}匹まで）。${fl?'部屋がいっぱいなので、いまは買えない。':''}</p>`:''}${ks?keshiH():`<div class="gd">${eg?EGG.map(([k,t,l,ds,d2])=>`<div class="it"><img src="img/egg-${k}.webp?v=2" alt=""><h3>${t}のたまご</h3><small>${ds}。${d2}<br>好きな食べ物：${GRP[l]}</small><button class="go" data-g="${k}" ${fl||S.coin<RULE.egg?'disabled':''}>${yen(RULE.egg)}</button></div>`).join(''):DECOR[RT].map(([id])=>{const d=DI[RT+':'+id],own=!d.p||S.own.includes(RT+':'+id),us=S.rm[RT]===id;return`<div class="it">${dPic(d)}<h3>${d.n}</h3>${us?'<button class="pl" disabled>使っている</button>':own?`<button class="go" data-u="${id}">これにする</button>`:`<button class="go" data-u="${id}" ${S.coin>=d.p?'':'disabled'}>${yen(d.p)}</button>`}</div>`}).join('')}</div>`}`);
 on('[data-k]',e=>keshi(e.dataset.k),$('pan'));on('[data-r]',e=>{RT=e.dataset.r;panShop()},$('pan'));on('[data-g]',e=>buyEgg(e.dataset.g),$('pan'));on('[data-u]',e=>{const id=e.dataset.u,q=RT+':'+id,d=DI[q];if(d.p&&!S.own.includes(q)){if(S.coin<d.p)return;S.coin-=d.p;S.own.push(q);S.mood=clamp(S.mood+10);seDone()}S.rm[RT]=id;save();closePan();toast(`${DN[RT]}を「${d.n}」にした`)},$('pan'))}
function buyEgg(k){modal(`<h2>${EID[k][1]}のたまごを買う？</h2><div style="height:120px"><img src="img/egg-${k}.webp?v=2" alt="" style="height:100%"></div>${eggInfo(k)}<p>${yen(RULE.egg)}。買うと、残りは${yen(S.coin-RULE.egg)}になる。</p><div class="rw"><button class="pl" id="m2">やめる</button><button class="go" id="m1">買う</button></div>`);$('m2').onclick=closeModal;$('m1').onclick=()=>{if(S.coin<RULE.egg||S.pets.length>=RULE.petMax)return closeModal();S.coin-=RULE.egg;S.pets.push({...PET0(),egg:k});closeModal();closePan();seDone();swap(S.pets.length-1);toast('新しいたまごが来た！ 問題を解いてあたためよう')}}
const unitSel=id=>`<select id="${id}" aria-label="漢字で習ったところ">${TAN5.map((t,i)=>`<option value="${i+1}" ${S.q.unit===i+1?'selected':''}>${i+1} ${t}</option>`).join('')}</select>`;
let DV=false;
function panSet(){pan('設定',`<div class="bx"><h3>漢字の問題</h3><small>5年生（光村図書）。どこまで習ったかを選ぶ。</small>${unitSel('un')}</div><div class="bx"><h3>音</h3><div class="rw sg"><button data-sn="0" aria-pressed="${!S.snd}">出さない</button><button data-sn="1" aria-pressed="${!!S.snd}">出す</button></div></div>
 <div class="bx"><h3>ほかの端末で遊ぶ</h3><small>QRコードで同じページを開き、10けたのパスキーで、続きから遊べる。</small><div class="rw"><button class="pl" id="dvb">ほかの端末で遊ぶ</button></div></div>
 ${PUB?'':`<details class="bx"${DV?' open':''}><summary>試作の確認用</summary><small>時間や問題数を進めて、成長やよごれ方をすぐに確かめられる。児童が使う版では外す。</small><p>ゲーム内の時刻：${new Date(now()).toLocaleString('ja-JP',{month:'numeric',day:'numeric',weekday:'short',hour:'numeric',minute:'2-digit'})}</p><div class="rw"><button class="pl" data-dv="3">3時間進める</button><button class="pl" data-dv="24">1日進める</button><button class="pl" data-dv="q">問題を30問解いたことにする</button><button class="pl" data-dv="c">お金を5000円ふやす</button><button class="pl" data-dv="x">はじめからやり直す</button></div></details>`}`);
 if(!PUB)$('pan').querySelector('details').ontoggle=e=>DV=e.target.open;$('dvb').onclick=()=>openDev();
 $('un').onchange=e=>{S.q.unit=+e.target.value;save()};on('[data-sn]',e=>{S.snd=+e.dataset.sn;save();seOk();panSet()},$('pan'));
 on('[data-dv]',e=>{const v=e.dataset.dv;if(v==='x'){closePan();modal('<h2>はじめからやり直す？</h2><p>いまのデータと図鑑は、すべて消える。</p><div class="rw"><button class="pl" id="m2">やめる</button><button class="go" id="m1">消してやり直す</button></div>');$('m2').onclick=closeModal;$('m1').onclick=()=>{S=fresh();saveNow();closeModal();draw();pickEgg()};return}
  if(v==='q'){for(const p of S.pets)if(p.k)p.gq+=30}else if(v==='c')S.coin+=5000;else{S.off+=v*HOUR;tick()}save();panSet();toast(v==='q'?`成長に必要な問題数が30問進んだ`:v==='c'?'5000円ふえた':`${v}時間進んだ`)},$('pan'))}
/* たまごを選ぶ */
function pickEgg(){let sel=EGG[RND(EGG.length)][0];const show=()=>{modal(`<h2>どのたまごを育てる？</h2><div class="eggs">${EGG.map(([k,t])=>`<button data-e="${k}" class="${k===sel?'on':''}" aria-pressed="${k===sel}"><img src="img/egg-${k}.webp?v=2" alt="">${t}</button>`).join('')}</div>${eggInfo(sel)}<small>${RULE.warm}問解くと赤ちゃんが生まれる。ごはんと運動、世話のしかたで、6種類の大人のどれかに育つ。</small><div style="display:grid;gap:4px;width:100%"><small>漢字は、どこまで習った？（あとから設定で変えられる）</small>${unitSel('un')}</div><button class="go" id="m1">${EID[sel][1]}のたまごにする</button><button class="pl" id="m3">ほかの端末の続きから遊ぶ</button>`);$('m3').onclick=()=>openDev(true);
 $('modal').querySelector('.on').focus({preventScroll:true});on('[data-e]',e=>{sel=e.dataset.e;show()},$('modal'));$('un').onchange=e=>{S.q.unit=+e.target.value;save()};$('m1').onclick=()=>{S.egg=sel;save();closeModal();draw();act(1,1700,'sway');new Image().src=`img/${sel}.webp?v=2`}};show()}

/* ---------- はじめる ---------- */
$('bz').onclick=panZukan;$('bs').onclick=panSet;
$('pet').onclick=()=>{if(!S.k)return doWarm();if(night())return toast('ぐっすりねているよ');if(S.hun<30||S.dirt>=60)return act(pose(),1700,'sway');act(2,1700)};
addEventListener('resize',()=>draw());
addEventListener('keydown',e=>{if(e.key==='Escape'&&!full()&&!$('pan').hidden)closePan()});
S=load();if(!S){S=fresh();draw();pickEgg()}else{const n0=S.trash.length,g=now()-S.last,aw=S.away;tick();save();draw();const un=S.pets.findIndex(p=>p.k&&!p.name);if(!S.egg)pickEgg();else if(un>=0){S.i=un;pKey='';hatch()}else if(!S.away&&S.k&&g>3*HOUR&&S.trash.length>n0&&!night())say(`おかえり！ ごみが${S.trash.length-n0}つふえたよ`)}
setInterval(()=>{if(document.hidden||full()||!$('pan').hidden||!$('modal').hidden)return;tick();save();draw()},30000);setInterval(wander,6500);
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveNow();else if(!full()){tick();draw()}});addEventListener('pagehide',saveNow);
pullCfg();logOpen();
