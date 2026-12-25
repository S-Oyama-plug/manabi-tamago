// 手書き漢字の読みとり。書いた線を KYOIKU（小学校で習う1026字の筆順データ）と見比べる。
// 線の順番と向きは問わずに字を決め、筆順・向きのちがいは別に返す。
const Yomi=(()=>{
const N=8,AB='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const PEN=.3;      // 余った画・足りない画1つの重さ
const LIMIT=.21;   // 平均のずれがこれより大きければ「読みとれない」
const STROKE=.55;  // 1画のずれがこれより大きければ、その画がちがう
const NEAR=1.15;   // 1位の字とほぼ同点なら、問題の字とみなす
const TWIN=1.35,LEAN=1.1; // 似た字を比べ直す範囲と、相手の字とみなす境目
const EXACT=.95; // 画数が足りない時、その画数ちょうどの別の字にこれ以上よく合えば、別の字とみなす
const SUBS='太大犬大本木体休玉王目日自白百白白日天大夫大未木末木氷水永水王土正止止上雲雪開閉間問鳥島'; // 1画ぬけると別の字になる組は、画数の不足を見のがさない（問題の字・別の字のくり返し）
const PART=(k,t)=>{for(let i=0;i<SUBS.length;i+=2)if(SUBS[i]===t&&SUBS[i+1]===k)return true;return false};
const resample=s=>{const L=[0];for(let i=1;i<s.length;i++)L.push(L[i-1]+Math.hypot(s[i][0]-s[i-1][0],s[i][1]-s[i-1][1]));
 const T=L[L.length-1],o=[];let j=1;for(let k=0;k<N;k++){const t=T*k/(N-1);while(j<s.length-1&&L[j]<t)j++;
  if(!T||s.length<2){o.push([...s[0]]);continue}const r=Math.min(1,Math.max(0,(t-L[j-1])/((L[j]-L[j-1])||1)));
  o.push([s[j-1][0]+(s[j][0]-s[j-1][0])*r,s[j-1][1]+(s[j][1]-s[j-1][1])*r])}return o};
// 大きさと位置をそろえる
const norm=S=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const s of S)for(const[x,y]of s){a=Math.min(a,x);c=Math.max(c,x);b=Math.min(b,y);d=Math.max(d,y)}
 const m=Math.max(c-a,d-b)||1,w=((c-a)+m)/2,h=((d-b)+m)/2;return S.map(s=>s.map(([x,y])=>[(x-(a+c)/2)/w,(y-(b+d)/2)/h]))};
const cost=(p,q)=>{let f=0,r=0;for(let i=0;i<N;i++){f+=Math.hypot(p[i][0]-q[i][0],p[i][1]-q[i][1]);r+=Math.hypot(p[i][0]-q[N-1-i][0],p[i][1]-q[N-1-i][1])}
 const vx=p[N-1][0]-p[0][0],vy=p[N-1][1]-p[0][1],wx=q[N-1][0]-q[0][0],wy=q[N-1][1]-q[0][1];
 f=f/N+.35*Math.hypot(vx-wx,vy-wy);r=r/N+.35*Math.hypot(vx+wx,vy+wy);return r<f*.6?[r,true]:[f,false]};
// 線どうしの組み合わせを、ずれの合計が最小になるように決める（ハンガリー法）
const assign=C=>{const n=C.length,u=Array(n+1).fill(0),v=Array(n+1).fill(0),p=Array(n+1).fill(0),way=Array(n+1).fill(0);
 for(let i=1;i<=n;i++){p[0]=i;let j0=0;const mv=Array(n+1).fill(1e9),us=Array(n+1).fill(false);
  do{us[j0]=true;const i0=p[j0];let dl=1e9,j1=0;for(let j=1;j<=n;j++)if(!us[j]){const c=C[i0-1][j-1]-u[i0]-v[j];if(c<mv[j]){mv[j]=c;way[j]=j0}if(mv[j]<dl){dl=mv[j];j1=j}}
   for(let j=0;j<=n;j++)if(us[j]){u[p[j]]+=dl;v[j]-=dl}else mv[j]-=dl;j0=j1}while(p[j0]);
  do{const j1=way[j0];p[j0]=p[j1];j0=j1}while(j0)}
 const o=[];for(let j=1;j<=n;j++)o[p[j]-1]=j-1;return o};
// 続けて書いた字（画数が少ない字）用。書いた線1本を、手本の続いた数画をつないだ線と見比べる
const join=(U,t)=>{const n=U.length,k=t.length,M=k-n+1,D=Array.from({length:n+1},()=>Array(k+1).fill([1e9,0]));D[0][0]=[0,0];
 for(let i=1;i<=n;i++)for(let j=i;j<=k-(n-i);j++)for(let w=1;w<=Math.min(M,4,j);w++){const a=D[i-1][j-w];if(a[0]>=1e9)continue;const c=cost(U[i-1],w===1?t[j-1]:resample([].concat(...t.slice(j-w,j))));const v=c[1]?c[0]+.2:c[0];if(a[0]+v<D[i][j][0])D[i][j]=[a[0]+v,Math.max(a[1],v)]}
 return{score:D[n][k][0]/n,max:D[n][k][1]}};
// 画数が足りなくても正解にする上限。続け書きは手本の半分まで、書き落としは画数に応じて1〜3画
const LACK=n=>n<4?0:n<8?1:n<14?2:3;
let T=null;
let B0=null,X=null;const build=src=>{const T={};for(const k in src){const s=src[k],S=[];for(let i=0;i<s.length;i+=N*2){const q=[];for(let j=0;j<N;j++)q.push([AB.indexOf(s[i+j*2]),AB.indexOf(s[i+j*2+1])]);S.push(q)}T[k]=norm(S)}return T};
const load=()=>{if(!T)T=B0=build(KYOIKU)};
// 中学用：教育漢字以外の常用漢字も見比べる相手に加える。nullで元にもどす
const more=src=>{load();if(src&&!X)X={...B0,...build(src)};T=src?X:B0};
const match=(U,t)=>{const n=Math.max(U.length,t.length),C=[],B=[];for(let i=0;i<n;i++){C.push([]);B.push([]);for(let j=0;j<n;j++){const[c,b]=i<U.length&&j<t.length?cost(U[i],t[j]):[PEN*1.5,false];C[i].push(c);B[i].push(b)}}
 const a=assign(C),pair=[];let s=0;for(let i=0;i<n;i++){const j=a[i],real=i<U.length&&j<t.length;s+=real?C[i][j]:PEN;if(i<U.length)pair.push(real?{to:j,c:C[i][j],back:B[i][j]}:{to:-1,c:1,back:false})}
 return{score:s/n,pair}};
// 同じ画数の似た字（未と末、力と刀など）は、形のちがう画だけを重く見て比べ直す。1より大きいほど、相手の字に近い
const lean=(U,m,t,o)=>{const O=match(U,o),A=[],D=match(t,o).pair;m.pair.forEach((p,i)=>A[p.to]=p.c);const B=[];O.pair.forEach(p=>B[p.to]=p.c);let a=0,b=0;D.forEach((d,i)=>{const w=d.c*d.c;a+=w*A[i];b+=w*B[d.to]});return a/(b||1e-9)};
// 見分ける所が決まっている字。len：上の横画と下の横画の長さ、top：たて・はらいが横画より上に出るか（字：[種類, どちら向き, 横画の番号, 相手の画の番号]）
const POINT={未:['len',-1,0,1],末:['len',1,0,1],土:['len',-1,0,2],士:['len',1,0,2],力:['top',1,0,1],刀:['top',-1,0,1],夫:['top',1,0,2],天:['top',-1,0,2],右:['top',1,1,0],石:['top',-1,0,1]},SWAP={未:'末',末:'未',土:'士',士:'土',力:'刀',刀:'力',夫:'天',天:'夫',右:'石',石:'右'};
const point=(U,m,t)=>{const p=POINT[t];if(!p)return false;const at=j=>U[m.pair.findIndex(e=>e.to===j)],a=at(p[2]),b=at(p[3]),wd=s=>Math.abs(s[N-1][0]-s[0][0]);if(!a||!b)return false;
 if(p[0]==='len')return p[1]*Math.log((wd(a)+.01)/(wd(b)+.01))<-.05;
 const top=b.reduce((x,q)=>q[1]<x[1]?q:x),x0=top[0];let y=9;for(let i=1;i<N;i++){const[c,d]=[a[i-1],a[i]];if((c[0]-x0)*(d[0]-x0)<=0)y=Math.min(y,c[1]+(d[1]-c[1])*(x0-c[0])/((d[0]-c[0])||1))}if(y===9)y=(x0<Math.min(a[0][0],a[N-1][0])?a[0]:a[N-1])[1];return p[1]>0?y-top[1]<.03:y-top[1]>.13};
// strokes: 書いた線 [[ [x,y],… ],…]  target: 問題の漢字
function read(strokes,target){load();const U=norm(strokes.map(resample)),R=[];
 for(const k in T)if(Math.abs(T[k].length-U.length)<=2)R.push([k,match(U,T[k]).score]);
 R.sort((a,b)=>a[1]-b[1]);const m=match(U,T[target]),need=T[target].length,best=R[0]||['',9];
 const got=m.score<=LIMIT&&m.score<=best[1]*(best[0]===SWAP[target]?TWIN:NEAR)?target:best[1]<=LIMIT?best[0]:null;
 const twin=got===target&&U.length===need&&R.find(([k,v])=>k!==target&&k!==SWAP[target]&&T[k].length===need&&v<=m.score*TWIN&&lean(U,m,T[target],T[k])>LEAN);
 const off=m.pair.flatMap((p,i)=>p.to<0||p.c>STROKE?[i]:[]);
 const pt=!twin&&got===target&&U.length===need&&point(U,m,target);const res={got:twin?twin[0]:pt?SWAP[target]:got,score:m.score,best,count:U.length,need,off,ok:!twin&&!pt&&got===target&&U.length===need&&!off.length};
 // 入れかえても差が小さい時は、筆順ちがいとは言わない
 const same=res.ok?U.reduce((a,q,i)=>a+cost(q,T[target][i])[0],0)-m.pair.reduce((a,p)=>a+p.c,0):0;
 // 画数が足りない時：続け書きか書き落としとして問題の字に合い、ほかの字のほうが近くなければ正解
 const d=need-U.length;if(!res.ok&&d>0){const e=R.find(([k,v])=>k!==target&&T[k].length===U.length&&v<=LIMIT&&(PART(k,target)||k===(R.find(q=>T[q[0]].length===U.length)||[])[0])),real=m.pair.reduce((x,p)=>x+Math.min(p.c,1),0)/U.length;if(e&&e[1]<=real*(PART(e[0],target)?1.6:EXACT)){res.got=e[0];return res}const o=R.find(e=>e[0]!==target)?.[1]??9,a=d<=LACK(need)&&m.pair.every(p=>p.to>=0&&p.c<=STROKE)?m.score:9,j=d<=need/2?join(U,T[target]):{score:9,max:9},b=j.max<=STROKE?j.score:9,v=Math.min(a,b);
  if(v<=LIMIT&&v<=o*NEAR){res.ok=true;res.got=target;res.off=[];res.short=d;res.joined=b<=a}}
 res.order=same>.25?m.pair.findIndex((p,i)=>p.to!==i):-1;res.back=res.ok&&!res.short?m.pair.findIndex(p=>p.back):-1;return res}
return{read,more}})();
if(typeof module!=='undefined')module.exports=Yomi;
