/* 数字のテンキーと、2つの数で答えるわく（分数の「分子／分母」と、わり算の「商 あまり あまりの数」）。キーは、指をはなすのを待たずに、押した瞬間に入る */
const tapOn=(sel,f,root)=>root.querySelectorAll(sel).forEach(e=>{e.onpointerdown=x=>{if(x.button)return;x.preventDefault();e.classList.add('pr');setTimeout(()=>e.classList.remove('pr'),110);f(e)};e.onclick=x=>{if(!x.detail)f(e)}});
/* 2つの数で答える問題。c 間の文字、n わくの名前、h 案内。Z.s は「1つめ＋c＋2つめ」。Z.fp は、いま入れている所（0 か 1）。赤いわくの所に数字が入る */
const TWO={f:{c:'/',n:['分子','分母'],h:['上の数（分子）を入れよう','下の数（分母）を入れよう']},r:{c:'あまり',n:['商','あまり'],h:['商を入れよう','あまりを入れよう']}};
const two=z=>z&&z.t==='m'&&TWO[z.a.t]||null,fNow=()=>Z&&!Z.done&&!Z.ch&&two(Z.l[Z.i]),fND=()=>{const[n='',d='']=Z.s.split(two(Z.l[Z.i]).c);return[n,d]},fSet=(n,d)=>{Z.s=d?n+two(Z.l[Z.i]).c+d:n};
shown=(f=>function(z){const t=two(z);if(!t||Z.done)return f(z);const v=fND(),b=i=>`<button class="fbx ${Z.fp===i?'on':''}" data-fb="${i}" aria-label="${t.n[i]} ${v[i]}">${v[i]||`<small>${t.n[i]}</small>`}</button>`;return z.a.t==='f'?`<span class="frb">${b(0)}<u></u>${b(1)}</span>`:`<span class="rmb">${b(0)}<b>あまり</b>${b(1)}</span>`})(shown);
function fShow(){const F=$('full'),i=F.querySelector('.inp'),t=fNow();if(!i||!t)return;i.innerHTML=shown(Z.l[Z.i]);tapOn('[data-fb]',e=>{Z.fp=+e.dataset.fb;fShow()},F);const[,d]=fND(),h=F.querySelector('#fh');for(const x of[F.querySelector('.keys .ok'),F.querySelector('.kbr button')])if(x)x.textContent=!d&&Z.fp===0?'つぎは'+t.n[1]:'答える';if(h)h.textContent=t.h[Z.fp]}
key=(f=>function(c){if(!fNow())return f(c);let[n,d]=fND();if(c==='del'){if(Z.fp&&!d)Z.fp=0;else if(Z.fp)d=d.slice(0,-1);else n=n.slice(0,-1)}else if(c==='/'||c==='.'||c==='あまり')Z.fp=1;else if(/^\d$/.test(c)){if(Z.fp){if(d.length<4)d+=c}else if(n.length<4)n+=c}fSet(n,d);fShow()})(key);
/* 2つめがまだのときに「答える」をおすと、2つめへ進む */
answer=(f=>function(){if(fNow()){const[n,d]=fND();if(!n||!d){Z.fp=n?1:0;return fShow()}}return f()})(answer);
/* 問題の画面をかいたあとに呼ぶ */
function nOn(){const F=$('full');tapOn('.keys [data-c]',e=>key(e.dataset.c),F);tapOn('.keys [data-f=del]',()=>key('del'),F);if(fNow()){const k=Z.i+'-'+Z.try;if(Z.fk!==k){Z.fk=k;Z.fp=0}fShow()}}
