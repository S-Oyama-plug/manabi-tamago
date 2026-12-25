/* 計算の問題・ヒント・答え合わせ（あんざんファイターズの mondai.js と同じ中身） */
const KEI=(()=>{
/* 問題・ヒント・答え合わせ */
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[Math.floor(Math.random()*a.length)];

/* ===== 答えの形 ===== */
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const I=v=>({t:'i',v});
const D=v=>({t:'d',v:+v.toFixed(6)});
const Fr=(n,d,raw)=>{if(n%d===0)return{t:'i',v:n/d,raw:raw?[n,d]:null};if(raw)return{t:'f',n,d,raw:1};const g=gcd(n,d);return{t:'f',n:n/g,d:d/g}};
const Rm=(q,r)=>({t:'r',q,r});
const f1=x=>(x/10).toFixed(1),f2=x=>(x/100).toFixed(2);
const fmtD=v=>String(+v.toFixed(6));
const txt=a=>a.t==='i'?String(a.v):a.t==='d'?fmtD(a.v):a.t==='f'?`${a.n}/${a.d}`:`${a.q}あまり${a.r}`;
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const html=s=>esc(s).replace(/(\d+)\/(\d+)/g,'<span class="fr"><i>$1</i><i>$2</i></span>').replace(/あまり/g,' あまり ');
/* q: 問題文、a: 答え、w: よくある間違い（4択用） */
const Q=(q,a,w=[],word=false)=>({q,a,w,word});

/* ===== 単元 ===== */
const U=[
{id:'a1',g:1,n:'10までのたし算',ex:'4＋5',d:1,f(){const a=R(1,9),b=R(1,10-a);return Q(`${a}＋${b}`,I(a+b))}},
{id:'a2',g:1,n:'10までのひき算',ex:'9−3',d:1,f(){const a=R(2,10),b=R(1,a-1);return Q(`${a}−${b}`,I(a-b))}},
{id:'a3',g:1,n:'くり上がりのあるたし算',ex:'8＋5',d:1.2,f(){const a=R(2,9),b=R(11-a,9);return Q(`${a}＋${b}`,I(a+b),[a+b-10])}},
{id:'a4',g:1,n:'くり下がりのあるひき算',ex:'13−6',d:1.2,f(){const b=R(2,9),a=10+R(1,b-1);return Q(`${a}−${b}`,I(a-b),[b-a%10])}},
{id:'a5',g:1,n:'3つの数の計算',ex:'3＋4＋2',d:1.4,f(){const k=R(0,2);
 if(k===0){const a=R(1,8),b=R(1,9-a),c=R(1,9);return Q(`${a}＋${b}＋${c}`,I(a+b+c))}
 if(k===1){const a=R(2,9),b=R(1,9),c=R(1,a+b-1);return Q(`${a}＋${b}−${c}`,I(a+b-c))}
 const a=R(5,10),b=R(1,a-2),c=R(1,a-b-1);return Q(`${a}−${b}−${c}`,I(a-b-c))}},
{id:'b1',g:2,n:'何十のたし算・ひき算',ex:'40＋30',d:1.1,f(){if(R(0,1)){const a=R(1,9),b=R(1,10-a);return Q(`${a*10}＋${b*10}`,I((a+b)*10))}const a=R(2,10),b=R(1,a-1);return Q(`${a*10}−${b*10}`,I((a-b)*10))}},
{id:'b2',g:2,n:'2けた±1けた',ex:'46＋7',d:1.3,f(){const b=R(2,9);if(R(0,1)){const a=R(11,99-b);return Q(`${a}＋${b}`,I(a+b),[a+b-10,a+b+10])}const a=R(12,98);if(a-b<10)return this.f();return Q(`${a}−${b}`,I(a-b),[a-b+10,a-b-10])}},
{id:'b3',g:2,n:'2けた±2けた',ex:'35＋24',d:1.6,f(){if(R(0,1)){const a=R(11,88),b=R(11,99-a);return Q(`${a}＋${b}`,I(a+b),[a+b-10,a+b+10])}const a=R(30,99),b=R(11,a-10);return Q(`${a}−${b}`,I(a-b),[a-b+10,a-b-10])}},
{id:'b4',g:2,n:'九九',ex:'7×8',d:1,f(){const a=R(2,9),b=R(1,9);return Q(`${a}×${b}`,I(a*b),[a*(b+1),a*(b-1)].filter(x=>x>0))}},
{id:'c1',g:3,n:'わり算（九九のぎゃく）',ex:'56÷8',d:1.2,f(){const b=R(2,9),q=R(1,9);return Q(`${b*q}÷${b}`,I(q))}},
{id:'c2',g:3,n:'あまりのあるわり算',ex:'23÷4',d:1.6,k:'r',f(){const b=R(2,9),q=R(1,9),r=R(1,b-1);return Q(`${b*q+r}÷${b}`,Rm(q,r),[`${q+1}あまり${r}`,`${q}あまり${r+1}`,`${q-1>0?q-1:q+2}あまり${r}`])}},
{id:'c3',g:3,n:'何十・何百のかけ算',ex:'30×4',d:1.2,f(){const b=R(2,9);if(R(0,1)){const a=R(2,9);return Q(`${a*10}×${b}`,I(a*10*b),[a*b,a*b*100])}const a=R(1,9);return Q(`${a*100}×${b}`,I(a*100*b),[a*b*10,a*b*1000])}},
{id:'c4',g:3,n:'2けた×1けた',ex:'23×3',d:1.8,f(){let a,b;if(R(0,1)){a=R(11,39);b=R(2,5)}else{a=R(11,24);b=R(6,9)}const t=Math.floor(a/10),o=a%10;return Q(`${a}×${b}`,I(a*b),[t*10*b+o*b%10,t*b*10+o*b+10])}},
{id:'c5',g:3,n:'小数のたし算・ひき算',ex:'0.3＋0.5',d:1.4,k:'.',f(){if(R(0,1)){const x=R(1,29),y=R(1,9);return Q(`${f1(x)}＋${f1(y)}`,D((x+y)/10))}const x=R(5,29),y=R(1,Math.min(9,x-1));return Q(`${f1(x)}−${f1(y)}`,D((x-y)/10))}},
{id:'c6',g:3,n:'分数のたし算・ひき算（分母が同じ）',ex:'2/7＋3/7',d:1.4,k:'/',f(){const d=R(3,9);
 if(R(0,1)){const a=R(1,d-1),b=R(1,d-a);return Q(`${a}/${d}＋${b}/${d}`,Fr(a+b,d,1),[`${a+b}/${d+d}`])}
 if(R(0,2)===0){const b=R(1,d-1);return Q(`1−${b}/${d}`,Fr(d-b,d,1))}
 const a=R(2,d-1),b=R(1,a-1);return Q(`${a}/${d}−${b}/${d}`,Fr(a-b,d,1))}},
{id:'d1',g:4,n:'何十でわるわり算',ex:'80÷20',d:1.4,f(){const b=R(2,9)*10,q=R(2,9);return Q(`${b*q}÷${b}`,I(q),[q*10])}},
{id:'d2',g:4,n:'2けた÷1けた',ex:'84÷4',d:1.8,f(){const b=R(2,8),q=R(11,Math.floor(99/b));return Q(`${b*q}÷${b}`,I(q))}},
{id:'d8',g:4,n:'かんたんな2けた÷1けた',ex:'63÷3',d:1.5,f(){const b=R(2,4),x=R(1,Math.floor(9/b)),y=R(0,Math.floor(9/b)),q=x*10+y;return Q(`${b*q}÷${b}`,I(q),[x+y,q+10])}},
{id:'d3',g:4,n:'小数のたし算・ひき算（100分の1の位）',ex:'1.2＋0.35',d:1.8,k:'.',f(){const A=R(1,30)*10,B=R(1,99);if(R(0,1)||A<=B)return Q(`${f1(A/10)}＋${f2(B)}`,D((A+B)/100));return Q(`${f1(A/10)}−${f2(B)}`,D((A-B)/100))}},
{id:'d4',g:4,n:'小数×整数',ex:'0.3×4',d:1.6,k:'.',f(){const x=R(1,25),m=R(2,9);return Q(`${f1(x)}×${m}`,D(x*m/10),[fmtD(x*m/100),String(x*m)])}},
{id:'d5',g:4,n:'小数÷整数',ex:'1.2÷3',d:1.8,k:'.',f(){const m=R(2,9),q=R(1,19);if(q%10===0)return this.f();return Q(`${f1(m*q)}÷${m}`,D(q/10),[fmtD(q/100),String(q)])}},
{id:'d6',g:4,n:'計算の順じょ',ex:'3＋4×2',d:1.8,f(){const k=R(0,3);let a,b,c;
 if(k===0){a=R(1,20);b=R(2,9);c=R(2,9);return Q(`${a}＋${b}×${c}`,I(a+b*c),[(a+b)*c])}
 if(k===1){b=R(2,6);c=R(2,6);a=R(b*c+1,b*c+20);return Q(`${a}−${b}×${c}`,I(a-b*c),[(a-b)*c].filter(x=>x>0))}
 if(k===2){a=R(1,9);b=R(1,9);c=R(2,6);return Q(`(${a}＋${b})×${c}`,I((a+b)*c),[a+b*c])}
 a=R(2,9);b=R(2,9);c=R(1,a*b-1);return Q(`${a}×${b}−${c}`,I(a*b-c),[a*(b-c)].filter(x=>x>0))}},
{id:'d7',g:4,n:'分数のたし算・ひき算（仮分数）',ex:'4/5＋3/5',d:1.6,k:'/',f(){const d=R(3,9);if(R(0,1)){const a=R(1,d+2),b=R(1,d+2);return Q(`${a}/${d}＋${b}/${d}`,Fr(a+b,d,1),[`${a+b}/${d+d}`])}const a=R(3,2*d),b=R(1,a-1);return Q(`${a}/${d}−${b}/${d}`,Fr(a-b,d,1))}},
{id:'e1',g:5,n:'小数×小数',ex:'0.3×0.2',d:1.8,k:'.',f(){const x=R(1,25),y=R(1,9);return Q(`${f1(x)}×${f1(y)}`,D(x*y/100),[fmtD(x*y/10),fmtD(x*y/1000)])}},
{id:'e2',g:5,n:'小数÷小数',ex:'1.2÷0.4',d:2,f(){const q=R(2,9),b=R(1,9);return Q(`${f1(q*b)}÷${f1(b)}`,I(q),[fmtD(q/10),q*10])}},
{id:'e3',g:5,n:'分母がちがう分数のたし算・ひき算',ex:'1/2＋1/3',d:2.2,k:'/',f(){const ds=[2,3,4,5,6,8,10];let p=pick(ds),q=pick(ds);if(p===q)return this.f();const a=R(1,p-1),b=R(1,q-1);
 if(R(0,1))return Q(`${a}/${p}＋${b}/${q}`,Fr(a*q+b*p,p*q),[`${a+b}/${p+q}`]);
 if(a*q<b*p)return Q(`${b}/${q}−${a}/${p}`,Fr(b*p-a*q,p*q),[`${Math.abs(b-a)||1}/${Math.abs(q-p)}`]);
 if(a*q===b*p)return this.f();return Q(`${a}/${p}−${b}/${q}`,Fr(a*q-b*p,p*q),[`${Math.abs(a-b)||1}/${Math.abs(p-q)}`])}},
{id:'e4',g:5,n:'最小公倍数',ex:'4と6',d:1.8,f(){const a=R(2,12),b=R(2,12);if(a===b||a%b===0||b%a===0)return this.f();const l=a*b/gcd(a,b);return Q(`${a}と${b}の最小公倍数`,I(l),[a*b===l?l*2:a*b,gcd(a,b)],true)}},
{id:'e5',g:5,n:'最大公約数',ex:'12と18',d:1.8,f(){const g=R(2,9),m=R(1,6),n=R(1,6);if(m===n||gcd(m,n)!==1)return this.f();return Q(`${g*m}と${g*n}の最大公約数`,I(g),[g*m*n,g===2?4:g-1],true)}},
{id:'e6',g:5,n:'割合',ex:'20の30%',d:1.8,f(){const b=pick([20,40,50,60,80,100,200,300,400,500]),p=pick([10,20,25,30,40,50,60,75,80]);if(b*p%100)return this.f();return Q(`${b}の${p}%は？`,I(b*p/100),[b*p/10,b-b*p/100].filter(x=>x>0),true)}},
{id:'f1',g:6,n:'分数×整数・分数÷整数',ex:'2/5×3',d:1.8,k:'/',f(){const d=R(2,9),a=R(1,d-1),m=R(2,6);if(gcd(a,d)>1)return this.f();if(R(0,1))return Q(`${a}/${d}×${m}`,Fr(a*m,d),[`${a*m}/${d*m}`]);return Q(`${a}/${d}÷${m}`,Fr(a,d*m),[`${a*m}/${d}`])}},
{id:'f2',g:6,n:'分数×分数',ex:'2/3×3/4',d:2,k:'/',f(){const b=R(2,9),a=R(1,b-1),d=R(2,9),c=R(1,d-1);if(gcd(a,b)>1||gcd(c,d)>1)return this.f();return Q(`${a}/${b}×${c}/${d}`,Fr(a*c,b*d),[`${a*d}/${b*c}`,`${a+c}/${b+d}`])}},
{id:'f3',g:6,n:'分数÷分数',ex:'3/4÷1/2',d:2.2,k:'/',f(){const b=R(2,9),a=R(1,b-1),d=R(2,9),c=R(1,d-1);if(gcd(a,b)>1||gcd(c,d)>1)return this.f();return Q(`${a}/${b}÷${c}/${d}`,Fr(a*d,b*c),[`${a*c}/${b*d}`])}},
{id:'f4',g:6,n:'比',ex:'2:3＝6:□',d:1.6,f(){const a=R(1,9),b=R(1,9),k=R(2,6);if(a===b||gcd(a,b)>1)return this.f();if(R(0,1))return Q(`${a}:${b}＝${a*k}:□`,I(b*k),[b+k,a*k],true);return Q(`${a}:${b}＝□:${b*k}`,I(a*k),[a+k,b*k],true)}},
{id:'f5',g:6,n:'□にあてはまる数',ex:'□×4＝28',d:1.6,f(){const k=R(0,3),x=R(2,12),a=R(2,9);
 if(k===0)return Q(`□×${a}＝${x*a}`,I(x),[x*a*a],true);
 if(k===1){const y=R(11,60);return Q(`□＋${a+10}＝${y+a+10}`,I(y),[y+2*(a+10)],true)}
 if(k===2){const y=R(11,60);return Q(`□−${a+5}＝${y}`,I(y+a+5),[y-a-5],true)}
 return Q(`${x*a}÷□＝${a}`,I(x),[x*a*a],true)}},
];
const GN=['1年','2年','3年','4年','5年','6年'];

/* ===== 初級・中級・上級で出す単元 =====
 * 単元のid:出す量（1 少なめ、2 ふつう、3 多め）。教師モードで変えたものがあれば、そちらを使う。
 * ここにあるのは最初の設定（5年生向け） */
const LN=['初級','中級','上級'],WN=['出さない','少なめ','ふつう','多め'],WT=[0,1,3,6];
const DEF=[
// 1〜3年の基礎計算。1けたの計算などは少なめ
'a1:1,a2:1,a3:1,a4:1,a5:1,b1:1,b2:2,b3:2,b4:2,c1:2,c2:2,c3:2,c4:2',
// 九九以上の基礎計算と、小数を少し
'b4:2,c1:2,c2:2,c3:2,c4:2,d1:2,d8:2,d2:2,c5:1,d3:1,d4:1',
// 5年までの内容。小数はふつうの量
'c2:1,c4:2,d1:1,d2:2,d6:2,d3:2,d4:2,d5:2,e1:2,e2:2,c6:1,d7:2,e3:2,e4:1,e5:1,e6:1'];
/** 'a1:1,b2:3' を [{u:単元,w:量}] にする。知らない単元はとばす */
const readUnits=s=>String(s||'').split(',').map(x=>x.split(':')).map(([id,w])=>({u:U.find(u=>u.id===id),w:+w})).filter(x=>x.u&&WT[x.w]);
const okCfg=c=>Array.isArray(c)&&c.length===3&&c.every(s=>readUnits(s).length);

/* ===== ヒント（問題の数を使って、考え方を1つ示す） ===== */
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const nums=q=>(q.q.match(/\d+(\.\d+)?/g)||[]).map(Number);
const i10=x=>Math.round(x*10),i100=x=>Math.round(x*100);
const sameD=q=>{const n=nums(q),mn=q.q.includes('−'),o=mn?'−':'＋';return n.length===3?`1は ${n[2]}/${n[2]} と同じ。分子だけ計算：${n[2]}−${n[1]}`:`分母の${n[1]}はそのまま。分子だけ計算：${n[0]}${o}${n[2]}`};
const HINT={
a1:q=>{const[a,b]=nums(q);return'●'.repeat(a)+' と '+'○'.repeat(b)+'　ぜんぶで いくつ？'},
a2:q=>{const[a,b]=nums(q);return'●'.repeat(a-b)+'×'.repeat(b)+`　${a}から ${b}とると、●は いくつ？`},
a3:q=>{const[a,b]=nums(q),k=10-a;return b===k?`${a}に ${b}をたすと、ちょうど10`:`${a}に あと${k}で 10。${b}を ${k}と${b-k}に分けて、10＋${b-k}`},
a4:q=>{const[a,b]=nums(q);return`${a}を 10と${a-10}に分ける。10−${b}＝${10-b}。これに ${a-10}をたす`},
a5:q=>{const[a,b,c]=nums(q),o=q.q.match(/[＋−]/g),m=o[0]==='＋'?a+b:a-b;return`左から じゅんに。${a}${o[0]}${b}＝${m}。つぎは ${m}${o[1]}${c}`},
b1:q=>{const[a,b]=nums(q);return`10が いくつ分で考える：${a/10}${q.q.includes('＋')?'＋':'−'}${b/10}`},
b2:q=>{const[a,b]=nums(q),k=a%10;if(q.q.includes('＋'))return k+b>10?`${a}に ${10-k}をたして ${a+10-k}。のこりの ${b-10+k}をたす`:`一の位だけたす：${k}＋${b}`;
 return k>=b?`一の位だけひく：${k}−${b}`:k?`${a}から ${k}をひいて ${a-k}。のこりの ${b-k}をひく`:`${a}を ${a-10}と10に分ける。10−${b}＝${10-b}。これに ${a-10}をたす`},
b3:q=>{const[a,b]=nums(q),t=b-b%10,o=q.q.includes('＋')?'＋':'−',m=o==='＋'?a+t:a-t;return b%10?`${b}を ${t}と${b%10}に分ける。${a}${o}${t}＝${m}。つぎは ${m}${o}${b%10}`:`一の位はそのまま。十の位だけ計算：${Math.floor(a/10)}${o}${b/10}`},
b4:q=>{const[a,b]=nums(q);return b===1?`${a}が 1つ分`:`${a}×${b-1}＝${a*(b-1)}。これに ${a}をたす`},
c1:q=>{const[p,b]=nums(q);return`${b}のだん：${seq(p/b,i=>b*(i+1)).join('、')}　${p}は 何番目？`},
c2:q=>{const[p,b]=nums(q),k=Math.floor(p/b);return`${b}×${k}＝${k*b}、${b}×${k+1}＝${b*(k+1)}（こえてしまう）。あまりは ${p}−${k*b}`},
c3:q=>{const[a,b]=nums(q),z=a>=100?100:10;return`${a/z}×${b}＝${a/z*b}。これを ${z}倍する`},
c4:q=>{const[a,b]=nums(q),t=a-a%10;return a%10?`${a}を ${t}と${a%10}に分ける。${t}×${b}＝${t*b} と ${a%10}×${b}＝${a%10*b} をたす`:`${a/10}×${b}＝${a/10*b}。これを 10倍する`},
c5:q=>{const[a,b]=nums(q);return`0.1が いくつ分で考える：${i10(a)}${q.q.includes('＋')?'＋':'−'}${i10(b)}`},
c6:sameD,
d1:q=>{const[a,b]=nums(q);return`${a/10}÷${b/10} と 答えは同じ`},
d2:q=>{const[p,b]=nums(q),k=p/b,t=k-k%10;return k%10?`${p}を ${b*t}と${p-b*t}に分ける。${b*t}÷${b}＝${t} と ${p-b*t}÷${b}＝${k-t} をたす`:`${p/10}÷${b}＝${k/10}。これを 10倍する`},
d8:q=>HINT.d2(q),
d3:q=>{const[a,b]=nums(q);return`${f1(i10(a))}は ${f2(i100(a))} と同じ。0.01が いくつ分で考える：${i100(a)}${q.q.includes('＋')?'＋':'−'}${i100(b)}`},
d4:q=>{const[a,b]=nums(q);return`${i10(a)}×${b}＝${i10(a)*b}。0.1が ${i10(a)*b}こ分`},
d5:q=>{const[a,b]=nums(q);return`${i10(a)}÷${b}＝${i10(a)/b}。0.1が ${i10(a)/b}こ分`},
d6:q=>{const[a,b,c]=nums(q),t=q.q;return t[0]==='('?`( )の中が先：${a}＋${b}＝${a+b}。つぎは ${a+b}×${c}`:t.indexOf('×')<t.indexOf('−')?`かけ算が先：${a}×${b}＝${a*b}。つぎは ${a*b}−${c}`:`かけ算が先：${b}×${c}＝${b*c}。つぎは ${a}${t.includes('＋')?'＋':'−'}${b*c}`},
d7:sameD,
e1:q=>{const[a,b]=nums(q);return`${i10(a)}×${i10(b)}＝${i10(a)*i10(b)}。小数点より右が 2けたになるようにする`},
e2:q=>{const[a,b]=nums(q);return`どちらも10倍して ${i10(a)}÷${i10(b)}`},
e3:q=>{const[a,b,c,d]=nums(q),l=b*d/gcd(b,d);return`分母を ${l}にそろえる：${a*l/b}/${l}${q.q.includes('＋')?'＋':'−'}${c*l/d}/${l}`},
e4:q=>{const[a,b]=nums(q),x=Math.max(a,b),y=Math.min(a,b),l=a*b/gcd(a,b);return`${x}の倍数：${seq(l/x+1,i=>x*(i+1)).join('、')}　この中で、はじめに ${y}でわり切れる数は？`},
e5:q=>{const[a,b]=nums(q),y=Math.min(a,b);return`${y}の約数：${seq(y,i=>i+1).filter(i=>y%i===0).join('、')}　この中で、${Math.max(a,b)}もわり切れる いちばん大きい数は？`},
e6:q=>{const[b,p]=nums(q);return p===10?`10%は、10でわった数`:p%10===0?`10%は ${b/10}。その ${p/10}つ分`:p===25?`25%は、4つに分けた1つ分：${b}÷4`:`25%は ${b/4}。その 3つ分`},
f1:q=>{const[a,b,m]=nums(q);return q.q.includes('×')?`分母はそのまま、分子にかける：${a}×${m}。約分できるか見よう`:`分子はそのまま、分母にかける：${b}×${m}。約分できるか見よう`},
f2:q=>{const[a,b,c,d]=nums(q);return`分子は ${a}×${c}、分母は ${b}×${d}。約分できるか見よう`},
f3:q=>{const[a,b,c,d]=nums(q);return`後ろの分数をひっくり返して かける：${a}/${b}×${d}/${c}。約分できるか見よう`},
f4:q=>{const[a,b,c]=nums(q),l=q.q.endsWith('□'),[x,y]=l?[a,b]:[b,a];return`${x}を ${c/x}倍すると ${c}。${y}も ${c/x}倍する`},
f5:q=>{const[a,b]=nums(q),t=q.q;return'□＝'+(t.includes('×')?`${b}÷${a}`:t.includes('÷')?`${a}÷${b}`:t.includes('＋')?`${b}−${a}`:`${b}＋${a}`)}};

/* 入力した答えを調べる：ok / ng / {hint} */
function judge(a,s){
 let m;const num=/^(\d+\.?\d*|\.\d+)$/.test(s)?+s:null;
 if(a.t==='r'){m=s.match(/^(\d+)あまり(\d+)$/);return m&&+m[1]===a.q&&+m[2]===a.r?'ok':'ng'}
 m=s.match(/^(\d+)\/(\d+)$/);
 if(m){const n=+m[1],d=+m[2];if(!d)return'ng';const v=a.t==='f'?[a.n,a.d]:a.t==='i'?[a.v,1]:null;if(!v)return Math.abs(n/d-a.v)<1e-9?{hint:'小数で答えよう'}:'ng';
  if(n*v[1]!==v[0]*d)return'ng';if(a.raw||(gcd(n,d)===1&&d!==1))return'ok';return{hint:d===1||n%d===0?'整数で答えよう':'約分しよう'}}
 if(num===null)return'ng';
 if(a.t==='f')return Math.abs(num-a.n/a.d)<1e-9?{hint:'分数で答えよう'}:'ng';
 return Math.abs(num-a.v)<1e-9?'ok':'ng'}

/* 4択のまちがい選択肢 */
function choicesFor(q){const a=q.a,right=txt(a),set=new Set([right]),out=[];
 const add=x=>{const s=String(x);if(!set.has(s)&&s!==''&&!/^-|NaN|Infinity|^0\/|\/0$|\/1$/.test(s)&&judge(a,s)==='ng'){set.add(s);out.push(s)}};
 q.w.forEach(add);
 let tries=0;while(out.length<3&&tries++<60){
  if(a.t==='i'){const v=a.v,st=v>=100?pick([1,10,10,100]):v>=20?pick([1,1,2,10]):pick([1,1,2]);add(v+(R(0,1)?st:-st)*R(1,2))}
  else if(a.t==='d'){const p=(fmtD(a.v).split('.')[1]||'').length||1,st=10**-p;add(fmtD(+(a.v+(R(0,1)?1:-1)*st*R(1,3)).toFixed(p)));if(tries>20)add(fmtD(a.v*10))}
  else if(a.t==='f'){const{n,d}=a;add(pick([`${n+1}/${d}`,`${n>1?n-1:n+2}/${d}`,`${n}/${d+1}`,`${d}/${n}`,`${n+d}/${d}`,`${n}/${d*2}`]))}
  else add(`${a.q+R(-1,1)}あまり${Math.max(0,a.r+R(-1,1))}`)}
 const all=[right,...out.slice(0,3)];for(let i=all.length-1;i>0;i--){const j=R(0,i);[all[i],all[j]]=[all[j],all[i]]}return all}


return{U,GN,LN,WN,WT,DEF,readUnits,okCfg,judge,choicesFor,HINT,html,txt}})();
