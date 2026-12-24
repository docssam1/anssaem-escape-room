/* 미션 3-2(말 옮기기), 3-3(경기 수), 3-5(택배)의 놀이판과 단계. 무대 400×300, 바탕과 조각은 characters/boards-e.js */
(()=>{
const ABC=[...'ABCDEFGHIJKL'],GN=['㉠','㉡','㉢','㉣','㉤'],C2=n=>n*(n-1)/2,sum=a=>a.reduce((x,y)=>x+y,0),pace=()=>typeof PACE==='undefined'?1:PACE.v;
const pairs=n=>Array.from({length:n},(_,a)=>Array.from({length:n-1-a},(_,j)=>[a,a+1+j])).flat();
/* 0에서 1까지 p를 넘긴다. ms가 0이면 바로 끝 */
const tween=(alive,ms,f)=>{if(!ms||calm()){f(1);return Promise.resolve()}return new Promise(r=>{const d=ms*pace(),t0=performance.now();const go=now=>{if(!alive())return r();const p=Math.min(1,Math.max(0,(now-t0)/d));f(p);p<1?requestAnimationFrame(go):r()};requestAnimationFrame(go)})};
const rest=(alive,ms)=>!ms||calm()?Promise.resolve():new Promise(r=>setTimeout(()=>alive()&&r(),ms*pace()));
const svg=(body,cls='')=>`<svg class="e-l ${cls}" viewBox="0 0 400 300" aria-hidden="true">${body}</svg>`;
const ctl=(x,y)=>`<button type="button" class="e-btn" data-u="0" style="${at2(x,y,66,35)}">뒤로</button><button type="button" class="e-btn" data-u="1" style="${at2(x+72,y,66,35)}">처음부터</button>`;
const wire=(st,api)=>$$('[data-u]',st.stg).forEach(b=>b.onclick=()=>{snd('tick');+b.dataset.u?api.reset():api.undo()});
const chip=(x,y,w,t,cls='')=>`<p class="e-chip ${cls}" style="left:${x}px;top:${y}px;width:${w}px">${t}</p>`;

/* ---- 말 옮기기 ---- */
const best=t=>{const n=t.length,memo={},bits=m=>[...Array(n).keys()].filter(i=>m>>i&1);
const f=(m,side)=>{const key=m+','+side;if(memo[key])return memo[key];let out=null;const L=side?bits((1<<n)-1&~m):bits(m);const moves=side?L.map(i=>[i]):L.flatMap((a,x)=>L.slice(x+1).map(b=>[a,b]));
for(const mv of moves){const bit=mv.reduce((s,i)=>s|1<<i,0),m2=side?m|bit:m&~bit,rest=!side&&!m2?[0,[]]:f(m2,side?0:1),c=Math.max(...mv.map(i=>t[i]))+rest[0];if(!out||c<out[0])out=[c,[mv,...rest[1]]]}return memo[key]=out};
return f((1<<n)-1,0)};
function horseBoard(el,g){let S,st,log,sel,busy,miss,tok=0;const api={};
const state=()=>{const side=[...(S.side||S.t.map(()=>0))];let drv=S.drv||0;for(const m of log){m.forEach(i=>side[i]^=1);drv^=1}return{side,drv}};
const hours=m=>Math.max(...m.map(i=>S.t[i])),total=()=>sum(log.map(hours)),done=()=>state().side.every(x=>x);
const slot=(i,side)=>[(side?264:8)+(i%2)*64+(S.t.length<3?32:0),44+Math.floor(i/2)*(S.t.length>4?59:72)+(S.t.length>4?0:14)];
const bar=()=>{const tot=total(),k=368/Math.max(16,tot);let x=16;const d0=S.drv||0;return log.map((m,j)=>{const w=hours(m)*k,back=(d0+j)%2,o=`<i class="e-seg ${back?'back':''}" style="${at2(x,240,w-2,24)}"><b>${hours(m)}</b></i>`;x+=w;return o}).join('')+`<p class="e-sum" style="${at2(16,268,368,22)}">${log.length?`지금까지 <b>${tot}</b>시간`:'걸린 시간이 여기에 쌓여요.'}</p>`};
const draw=()=>{const{side,drv}=state(),end=done()||api.ready;
st.stg.innerHTML=chip(18,8,104,'서쪽 마을')+chip(278,8,104,'동쪽 마을')+S.t.map((h,i)=>{const[x,y]=slot(i,side[i]);return`<button type="button" class="e-horse ${sel.includes(i)?'sel':''}" data-i="${i}" style="${at2(x,y,62,57)}" aria-label="말 ${ABC[i]}, ${h}시간, ${side[i]?'동쪽':'서쪽'} 마을"><span class="e-hi ${side[i]?'flip':''}" style="${pic2('e-h'+'abcde'[i])}"></span><b>${ABC[i]} ${h}시간</b></button>`}).join('')+
`<span class="e-rider" style="${at2(drv?234:134,130,32,34)};${pic2('e-rider')}"></span><p class="e-clock" style="${at2(140,66,120,30)}"></p>`+(end||S.fixed?'':`<button type="button" class="e-btn go" data-go="1" style="${at2(140,192,120,32)}">${drv?'← 타고 돌아오기':'함께 옮기기 →'}</button>`)+bar()+(S.ctl&&!end?ctl(131,8):'');wire(st,api);
$$('[data-i]',st.stg).forEach(b=>b.onclick=()=>tap(+b.dataset.i));const go=$('[data-go]',st.stg);if(go)go.onclick=start};
const tap=i=>{if(busy||api.ready||done())return;const{side,drv}=state();if(side[i]!==drv){snd('dead');return g.note('마부가 있는 마을의 말을 골라요.','think')}
sel=sel.includes(i)?sel.filter(x=>x!==i):[...sel,i].slice(-(drv?1:2));snd('tap');draw()};
const trip=async(m,ms)=>{const my=++tok,alive=()=>my===tok&&el.isConnected,{side,drv}=state(),h=hours(m),dir=drv?-1:1;sel=[...m];busy=true;draw();
const els=m.map(i=>$(`[data-i="${i}"]`,st.stg)),from=m.map(i=>slot(i,side[i])),to=m.map((i,k)=>[drv?84:256,96+k*52]),end=m.map(i=>slot(i,side[i]^1)),rd=$('.e-rider',st.stg),ck=$('.e-clock',st.stg),go=$('[data-go]',st.stg),mid=m.map((i,k)=>[drv?256:82,96+k*52]);if(go)go.hidden=true;
els.forEach(e=>{e.classList.add('run');$('.e-hi',e).classList.toggle('flip',!!drv)});
await tween(alive,ms,p=>{els.forEach((e,k)=>{const q=p<.2?p/.2:p>.8?(p-.8)/.2:(p-.2)/.6,A=p<.2?from[k]:p>.8?to[k]:mid[k],B=p<.2?mid[k]:p>.8?end[k]:to[k],x=A[0]+(B[0]-A[0])*q,y=A[1]+(B[1]-A[1])*q;e.style.left=x+'px';e.style.top=y-(p>0&&p<1?Math.abs(Math.sin(p*38+k))*5:0)+'px';if(!k&&rd){rd.style.left=x+14+'px';rd.style.top=y-14+'px'}});
ck.textContent=`${drv?'동 → 서':'서 → 동'} ${Math.max(1,Math.ceil(p*h))}시간`;ck.classList.add('on')});
if(my!==tok)return false;log.push(m);sel=[];busy=false;draw();return true};
const start=async()=>{if(busy||api.ready)return;const{drv}=state(),need=drv?1:2;if(sel.length!==need){snd('dead');return g.note(drv?'타고 돌아올 말 한 마리를 골라요.':'함께 옮길 말 두 마리를 골라요.','think')}
const m=[...sel].sort();snd('tick');if(await trip(m,500+hours(m)*170))check(m,drv)};
const check=(m,drv)=>{if(S.need){if(drv===(S.drv||0)&&m.join()===S.need.join()){api.ready=true;draw();return g.good(0)}miss++;g.wrong(S.no);const my=tok;return setTimeout(()=>{if(my===tok&&el.isConnected){log.pop();draw()}},calm()?200:1100)}
if(!done()){snd('gem');return}if(S.goal===undefined){snd('ok');return g.note(`말을 모두 옮겼어요. ${total()}시간 걸렸어요.`,'joy')}
if(total()===S.goal){api.ready=true;draw();return g.good(miss)}miss++;g.wrong(`모두 옮기는 데 ${total()}시간 걸렸어요. 더 줄일 수 있어요. 처음부터 다시 해 봐요.`)};
return give(api,{ready:false,get S(){return S},get sum(){return total()},tap,start,
set(s){tok++;S=s;log=[...(s.log||[])];sel=[];busy=false;miss=0;api.ready=false;st&&st.stop();st=stage(el,'e-field');draw()},
/* 풀이: plan의 from번째까지는 바로, 그 뒤 to번째까지는 달려서 */
async play(plan,from,to,fast){tok++;busy=false;log=plan.slice(0,from);sel=[];draw();for(let j=from;j<to;j++){if(!await trip(plan[j],fast?0:500+hours(plan[j])*190))return;if(!fast)await rest(()=>el.isConnected,250)}},
pick(ids){tok++;busy=false;sel=[...ids];draw()},
undo(){if(busy||api.ready||log.length<=(S.log||[]).length)return;log.pop();sel=[];draw()},reset(){tok++;busy=false;log=[...(S.log||[])];sel=[];api.ready=false;draw()},
solve(){tok++;busy=false;if(S.need){log.push(S.need);api.ready=true;draw();return g.good(0)}log=best(S.t)[1];api.ready=true;sel=[];draw();g.good(0)},
close(){tok++;st&&st.stop()}})}

/* ---- 리그전: 두 선수를 이어 경기를 만든다 ---- */
const PC=['blue','orange','green','red'],LC=['#0b84d8','#f0651f','#18a058','#e0402b','#6b3fe0','#12a08a','#d6478f','#20262d'];
const circle=(n,cx,cy,r)=>Array.from({length:n},(_,i)=>{const a=-Math.PI/2+(i-(n===4?.5:0))*2*Math.PI/n;return[cx+r*Math.cos(a),cy+r*Math.sin(a)]});
const pawn=(x,y,s,i,o={})=>`<${o.tag||'button type="button"'} class="e-pawn ${o.cls||''}" ${o.data||''} style="${at2(x-s/2,y-s/2,s)};${pic2('e-p-'+(o.col||PC[i%4]))}" ${o.label?`aria-label="${o.label}"`:''}>${o.name===''?'':`<b style="font-size:${Math.max(10,s*.34)}px">${o.name??ABC[i]}</b>`}</${o.tag?o.tag:'button'}>`;
const seg=(p,q,c,w=4,cls='')=>`<path class="${cls}" d="M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}" style="stroke:${c};stroke-width:${w}"/>`;
const grow=(path,alive,ms)=>{let L=0;try{L=path.getTotalLength()}catch(e){}if(!L||!ms)return Promise.resolve();path.style.strokeDasharray=L+' '+L;return tween(alive,ms,p=>path.style.strokeDashoffset=L*(1-p)).then(()=>{path.style.strokeDasharray=path.style.strokeDashoffset=''})};
function leagueBoard(el,g){let S,st,edges,sel,pos,tok=0;const api={};
const draw=()=>{st.stg.innerHTML=svg(edges.map(([a,b])=>seg(pos[a],pos[b],LC[a%8])).join(''))+pos.map(([x,y],i)=>pawn(x,y,S.n>6?40:48,i,{data:`data-i="${i}"`,cls:i===sel?'sel':'',label:`선수 ${ABC[i]}`})).join('')+chip(8,8,104,`이은 경기 <b>${edges.length}</b>`,'cnt');
$$('[data-i]',st.stg).forEach(b=>b.onclick=()=>tap(+b.dataset.i))};
const tap=i=>{if(api.ready)return;if(sel===null){sel=i;snd('tap');return draw()}if(sel===i){sel=null;return draw()}const a=Math.min(sel,i),b=Math.max(sel,i);sel=null;
if(edges.some(e=>e[0]===a&&e[1]===b)){snd('dead');draw();return g.note('이미 이은 경기예요. 두 선수는 한 번만 겨뤄요.','think')}
edges.push([a,b]);snd('gem');draw();if(S.goal&&edges.length===C2(S.n)){api.ready=true;g.good(0)}};
return give(api,{ready:false,tap,get S(){return S},get edges(){return edges},
set(s){tok++;S=s;edges=pairs(s.n).slice(0,s.pre||0);sel=null;api.ready=false;pos=circle(s.n,200,155,s.n>6?120:104);st&&st.stop();st=stage(el,'e-court');draw()},
/* from개는 바로, to개까지는 하나씩 긋는다 */
async show(from,to,fast,who=null){const my=++tok,alive=()=>my===tok&&el.isConnected,all=pairs(S.n);sel=who;edges=all.slice(0,fast?to:from);draw();if(fast)return;
for(let k=from;k<to;k++){edges=all.slice(0,k+1);sel=who===null?all[k][0]:who;draw();snd('tick');const P=$$('.e-l path',st.stg);await grow(P[P.length-1],alive,380);if(!alive())return}sel=who;draw()},
undo(){if(!api.ready){edges.pop();sel=null;draw()}},reset(){tok++;edges=pairs(S.n).slice(0,S.pre||0);sel=null;api.ready=false;draw()},
solve(){edges=pairs(S.n);sel=null;api.ready=true;draw();g.good(0)},close(){tok++;st&&st.stop()}})}

/* ---- 토너먼트 대진표: 이긴 선수가 올라간다 ---- */
const tree=n=>{const N=Array.from({length:n},(_,i)=>({x:16+(i+.5)*368/n,lv:0}));let row=[...Array(n).keys()];const M=[];while(row.length>1){const next=[];for(let i=0;i<row.length;i+=2){if(i+1>=row.length){next.push(row[i]);continue}const a=row[i],b=row[i+1];next.push(N.length);M.push(N.length);N.push({kid:[a,b],x:(N[a].x+N[b].x)/2,lv:Math.max(N[a].lv,N[b].lv)+1})}row=next}
const top=N[row[0]].lv,step=Math.min(64,196/top);N.forEach(o=>o.y=256-o.lv*step);return{N,M,root:row[0]}};
function cupBoard(el,g){let S,st,T,win,busy,tok=0;const api={};
const who=k=>k<S.n?k:win[k],parent=k=>T.M.find(m=>T.N[m].kid.includes(k)),played=()=>T.M.filter(m=>win[m]!==undefined).length;
const size=()=>Math.min(42,368/S.n+6);
const draw=()=>{const s=size(),lost=k=>{const p=parent(k);return p!==undefined&&win[p]!==undefined&&win[p]!==who(k)};
st.stg.innerHTML=svg(T.M.map(m=>{const o=T.N[m],my=o.y+(T.N[0].y-o.y)/o.lv*.62;return o.kid.map(k=>{const c=T.N[k],on=win[m]!==undefined&&win[m]===who(k);return`<path d="M${c.x} ${c.y}V${my}H${o.x}V${o.y}" style="stroke:${on?'#f0651f':'#8aa0b0'};stroke-width:${on?5:3}"/>`}).join('')}).join(''))+
T.N.map((o,k)=>{const p=who(k);if(p===undefined)return`<i class="e-hole" data-t="${k}" style="${at2(o.x-9,o.y-9,18)}"></i>`;const out=lost(k);return pawn(o.x,o.y,s,p,{data:`data-t="${k}"`,cls:out?'out':'',col:out?'grey':null,label:`선수 ${ABC[p]}${out?', 탈락':''}`})}).join('')+chip(8,6,120,`남은 선수 <b>${S.n-played()}</b>명`,'cnt');
$$('button[data-t]',st.stg).forEach(b=>b.onclick=()=>tap(+b.dataset.t))};
const rise=async(m,k,ms)=>{const my=++tok,alive=()=>my===tok&&el.isConnected,o=T.N[m],c=T.N[k],p=who(k),s=size();busy=true;const d=document.createElement('div');d.innerHTML=pawn(c.x,c.y,s,p,{col:null});const e=d.firstChild;st.stg.append(e);
await tween(alive,ms,q=>{e.style.left=c.x+(o.x-c.x)*q-s/2+'px';e.style.top=c.y+(o.y-c.y)*q-s/2+'px'});if(!alive())return false;win[m]=p;busy=false;draw();return true};
const tap=async k=>{if(busy||api.ready)return;const m=parent(k);if(m===undefined||win[m]!==undefined){snd('dead');return g.note('아직 겨루지 않은 경기의 선수를 눌러요.','think')}
if(T.N[m].kid.some(x=>who(x)===undefined)){snd('dead');return g.note('상대가 정해진 뒤에 겨룰 수 있어요.','think')}
snd('tap');if(!await rise(m,k,320))return;snd('gem');if(S.goal&&played()===T.M.length){api.ready=true;g.good(0)}};
const auto=(k)=>{win={};T.M.slice(0,k).forEach(m=>win[m]=who(T.N[m].kid[0]))};
return give(api,{ready:false,tap,get S(){return S},get tree(){return T},get played(){return played()},
set(s){tok++;S=s;T=tree(s.n);win={};busy=false;api.ready=false;st&&st.stop();st=stage(el,'e-court');draw()},
async show(from,to,fast){const my=++tok;busy=false;auto(fast?to:from);draw();if(fast)return;let mine=my;for(let k=from;k<to;k++){const m=T.M[k];if(!await rise(m,T.N[m].kid[0],420))return;mine=tok}},
undo(){if(api.ready||busy)return;const L=T.M.filter(m=>win[m]!==undefined),m=L.reverse().find(m=>{const p=parent(m);return p===undefined||win[p]===undefined});if(m!==undefined){delete win[m];draw()}},
reset(){tok++;win={};busy=false;api.ready=false;draw()},solve(){auto(T.M.length);api.ready=true;draw();g.good(0)},close(){tok++;st&&st.stop()}})}

/* ---- 100명: 한 경기에 한 명씩 빠지고, 6명은 리그전 ---- */
const ORDER=(()=>{const a=[...Array(100).keys()];let n=17;for(let i=99;i>0;i--){n=(n*16807)%2147483647;const j=n%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a})();
function crowdBoard(el,g){let S,st,m,lines,sel,N,K,order,LEFT,SIX,RING,P6,tok=0;const api={};
const home=i=>[20+(i%10)*19.4,46+Math.floor(i/10)*22.4+(10-Math.ceil(N/10))*11.2];
const draw=()=>{const out=new Set(order.slice(0,m)),end=m===LEFT;
st.stg.innerHTML=svg(lines.map(([a,b])=>seg(RING[a],RING[b],LC[a],3.4)).join(''))+Array.from({length:N},(_,i)=>{const k=SIX.indexOf(i);if(end&&k>=0)return pawn(...RING[k],40,k,{data:`data-six="${k}"`,cls:k===sel?'sel':'',label:`남은 선수 ${ABC[k]}`});const[x,y]=home(i);return pawn(x,y,22,i,{tag:'i',data:`data-c="${i}"`,name:'',cls:out.has(i)?'out':'',col:out.has(i)?'grey':'blue'})}).join('')+
chip(10,8,190,end?`남은 선수 <b>${K}</b>명`:`남은 선수 <b>${N-m}</b>명`,'cnt')+(end?chip(238,8,128,`이은 경기 <b>${lines.length}</b>`,'cnt'):`<button type="button" class="e-btn" data-k="1" style="${at2(232,104,136,36)}">한 경기 하기</button><button type="button" class="e-btn" data-k="10" style="${at2(232,154,136,36)}">10경기 하기</button>`)+`<button type="button" class="e-btn" data-u="1" style="${at2(250,258,100,35)}">처음부터</button>`;wire(st,api);
$$('[data-k]',st.stg).forEach(b=>b.onclick=()=>{m=Math.min(LEFT,m+ +b.dataset.k);snd('tick');draw()});$$('[data-c]',st.stg).forEach(b=>b.onclick=()=>{const i=+b.dataset.c;if(m>=LEFT||order.slice(0,m).includes(i))return;if(SIX.includes(i)){snd('dead');return g.note('이 선수는 이겼어요. 다른 선수를 눌러요.')}const at=order.indexOf(i);[order[m],order[at]]=[order[at],order[m]];m++;snd('tick');draw()});
$$('[data-six]',st.stg).forEach(b=>b.onclick=()=>tap(+b.dataset.six))};
const tap=k=>{if(sel===null){sel=k;snd('tap');return draw()}if(sel===k){sel=null;return draw()}const a=Math.min(sel,k),b=Math.max(sel,k);sel=null;if(lines.some(e=>e[0]===a&&e[1]===b)){snd('dead');draw();return g.note('이미 이은 경기예요. 두 선수는 한 번만 겨뤄요.','think')}lines.push([a,b]);snd('gem');draw()};
return give(api,{ready:false,tap,get S(){return S},get left(){return N-m},get lines(){return lines},
set(s){tok++;S=s;N=s.n||100;K=s.k||6;order=ORDER.filter(i=>i<N);LEFT=N-K;SIX=order.slice(LEFT);RING=circle(K,302,150,74);P6=pairs(K);m=0;lines=[];sel=null;api.ready=false;st&&st.stop();st=stage(el,'e-court');draw()},
/* 풀이: 경기 수 from→to, 리그 선 lf→lt */
async show(from,to,lf,lt,fast){const my=++tok,alive=()=>my===tok&&el.isConnected;sel=null;m=fast?to:from;lines=P6.slice(0,fast?lt:lf);draw();if(fast)return;
if(to-from>0){if(to-from<4){for(let k=from;k<to;k++){const i=order[k],w=SIX[k%K],A=home(i),B=home(w);st.stg.insertAdjacentHTML('beforeend',svg(seg(A,B,'#f0651f',4),'vs'));const p=$$('.vs path',st.stg).pop();await grow(p,alive,500);await rest(alive,500);if(!alive())return;m=k+1;snd('tick');draw()}}else await tween(alive,2200,q=>{const v=Math.round(from+(to-from)*q);if(v!==m){m=v;draw()}})}
if(!alive())return;for(let k=lf;k<lt;k++){lines=P6.slice(0,k+1);sel=P6[k][0];draw();snd('tick');const P=$$('.e-l path',st.stg);await grow(P[P.length-1],alive,300);if(!alive())return}sel=null;draw()},
undo(){if(lines.length)lines.pop();else if(m)m--;draw()},reset(){tok++;m=0;lines=[];sel=null;draw()},solve(){m=LEFT;lines=[...P6];draw()},close(){tok++;st&&st.stop()}})}

/* ---- 조별 리그 뒤 토너먼트 ---- */
function groupBoard(el,g){let S,st,on,adv,ko,tok=0;const api={};
const layout=()=>{const cols=S.G<=2?S.G:S.G===4?2:4,rows=Math.ceil(S.G/cols),w=380/cols,h=(rows>1?182:150)/rows;return{cols,w,h,box:k=>[10+(k%cols)*w,28+Math.floor(k/cols)*h]}};
const pts=k=>{const{box,w,h}=layout(),[x,y]=box(k),r=Math.min(w/2-16,h/2-14,52);return circle(S.g,x+w/2,y+h/2+2,r)};
const draw=()=>{const{box,w,h}=layout(),F=S.G*S.t,fs=Math.min(30,372/F),fx=j=>14+(j+.5)*372/F,ps=S.G>4?20:24;
let lines='',body='';for(let k=0;k<S.G;k++){const[x,y]=box(k),P=pts(k);body+=`<button type="button" class="e-box" data-g="${k}" style="${at2(x+2,y+2,w-4,h-4)}" aria-label="${k+1}조"><b>${k+1}조</b></button>`;if(on.has(k))lines+=pairs(S.g).map(([a,b])=>seg(P[a],P[b],LC[k%8],2)).join('');body+=P.map(([px,py],i)=>pawn(px,py,ps,i,{tag:'i',name:'',col:adv&&i<S.t?'orange':'blue',cls:'thru'})).join('')}
if(adv)body+=chip(120,218,160,`토너먼트 <b>${F-ko}</b>명`,'cnt')+Array.from({length:F},(_,j)=>pawn(fx(j),270,fs,j,{tag:'i',name:'',col:j>=F-ko?'grey':'orange',cls:j>=F-ko?'out':''})).join('');
st.stg.innerHTML=body+svg(lines,'top');$$('[data-g]',st.stg).forEach(b=>b.onclick=()=>{const k=+b.dataset.g;on.has(k)?on.delete(k):on.add(k);snd('tap');draw()})};
return give(api,{ready:false,get S(){return S},
set(s){tok++;S=s;on=new Set;adv=false;ko=0;st&&st.stop();st=stage(el,'e-court');draw()},
async show(o,fast){const my=++tok,alive=()=>my===tok&&el.isConnected;on=new Set(Array.from({length:o.groups},(_,i)=>i));adv=!!o.adv;ko=o.ko||0;if(fast||!o.from&&o.from!==0){draw();return}
if(o.what==='g'){for(let k=o.from;k<o.groups;k++){on=new Set(Array.from({length:k+1},(_,i)=>i));draw();snd('tick');await rest(alive,420);if(!alive())return}}
if(o.what==='k'){for(let k=o.from;k<=o.ko;k++){ko=k;draw();snd('tick');await rest(alive,260);if(!alive())return}}draw()},
undo(){},reset(){on=new Set;adv=false;ko=0;draw()},solve(){},close(){tok++;st&&st.stop()}})}

/* ---- 배달 지도: 트럭이 고른 길을 달린다 ---- */
const BOOKMAP={p:[[177,50],[55,240],[345,210],[147,126]],
E:[[0,1,'C120 50 96 80 70 120S40 190 55 240',60,[45,96]],[0,2,'C260 46 300 80 322 120S350 175 345 210',45,[329,84]],[0,3,'C180 80 150 92 147 126',10,[196,94]],[1,2,'C75 275 140 270 200 278S340 280 345 210',65,[206,256]],[1,3,'',30,[114,187]],[2,3,'',40,[270,164]]]};
const POS4=[[200,52],[58,246],[342,246],[200,148]],POS5=[[200,50],[52,256],[348,256],[200,126],[200,200]];
const mapOf=p=>{const pos=p.n===4?POS4:POS5;return{p:pos,E:p.E.map(([a,b],i)=>[a,b,'',p.w[i],[(pos[a][0]+pos[b][0])/2,(pos[a][1]+pos[b][1])/2]])}};
const edgeOf=(M,a,b)=>M.E.find(e=>(e[0]===a&&e[1]===b)||(e[0]===b&&e[1]===a));
const legs=(M,q)=>q.slice(1).map((b,i)=>edgeOf(M,q[i],b)[3]),cost=(M,q)=>sum(legs(M,q));
const circuits=M=>{const n=M.p.length,o=[],go=q=>{if(q.length===n){if(edgeOf(M,q[n-1],0))o.push([...q,0]);return}for(let k=1;k<n;k++)if(!q.includes(k)&&edgeOf(M,q[q.length-1],k))go([...q,k])};go([0]);return o};
const oneWay=M=>circuits(M).filter(q=>q[1]<q[q.length-2]);
const way=q=>q.map(k=>GN[k]).join('');
function mapBoard(el,g){let S,st,path,busy,miss,tok=0;const api={};
const d=e=>`M${S.map.p[e[0]]}${e[2]||'L'+S.map.p[e[1]]}`;
const draw=()=>{const M=S.map,cur=path[path.length-1],driven=path.slice(1).map((b,i)=>edgeOf(M,path[i],b));
st.stg.innerHTML=svg(M.E.map(e=>`<path class="road" data-e="${e[0]}${e[1]}" d="${d(e)}"/>`).join('')+driven.map(e=>`<path class="drv" d="${d(e)}"/>`).join(''))+
M.E.map(e=>`<p class="e-min ${driven.includes(e)?'on':''}" style="left:${e[4][0]-23}px;top:${e[4][1]-11}px">${e[3]}분</p>`).join('')+
M.p.map(([x,y],k)=>`<button type="button" class="e-node ${path.includes(k)?'on':''}" data-k="${k}" style="${at2(x-17,y-17,34)};${pic2('e-n-'+(path.includes(k)?'orange':'yellow'))}" aria-label="${GN[k]}${k?'':' 물류 창고'}"></button><b class="e-name" style="${at2(x+(k===2||k===3||k===4?13:-37),y+(k===3?2:-9),24,22)}">${GN[k]}</b>`).join('')+
`<span class="e-truck" style="${at2(M.p[cur][0]-27,M.p[cur][1]-44,54,42)};${pic2('e-truck')}"></span>`+chip(8,6,124,path.length>1?`지금까지 <b>${cost(M,path)}</b>분`:'㉠에서 출발','cnt')+(S.ctl&&!api.ready?ctl(254,6):'');wire(st,api);
$$('[data-k]',st.stg).forEach(b=>b.onclick=()=>tap(+b.dataset.k))};
const home=()=>path.length>S.map.p.length;
const drive=async(k,ms)=>{const my=++tok,alive=()=>my===tok&&el.isConnected,a=path[path.length-1],e=edgeOf(S.map,a,k),rev=e[0]!==a;busy=true;
const P=$(`[data-e="${e[0]}${e[1]}"]`,st.stg),tr=$('.e-truck',st.stg);let L=0;try{L=P.getTotalLength()}catch(x){}
const lit=P.cloneNode();lit.setAttribute('class','drv');P.parentNode.append(lit);const flip=S.map.p[k][0]<S.map.p[a][0];tr.classList.toggle('flip',flip);
if(L){lit.style.strokeDasharray=L+' '+L;await tween(alive,ms,q=>{const pt=P.getPointAtLength((rev?1-q:q)*L);tr.style.left=pt.x-27+'px';tr.style.top=pt.y-36+'px';lit.style.strokeDashoffset=(rev?-1:1)*L*(1-q)})}
if(my!==tok)return false;path.push(k);busy=false;draw();return true};
const tap=async k=>{if(busy||api.ready||home())return;const a=path[path.length-1],n=S.map.p.length;if(k===a)return;if(!edgeOf(S.map,a,k)){snd('dead');return g.note('길이 이어진 곳으로만 갈 수 있어요.','think')}
if(!k&&path.length<n){snd('dead');return g.note('아직 배달하지 않은 곳이 있어요.','think')}if(k&&path.includes(k)){snd('dead');return g.note('이미 배달한 곳이에요.','think')}
snd('tick');if(!await drive(k,500+edgeOf(S.map,a,k)[3]*9))return;if(!home()){snd('gem');if(k&&!S.map.p.some((_,j)=>j&&!path.includes(j)&&edgeOf(S.map,k,j))&&(path.length<n||!edgeOf(S.map,k,0)))g.note('더 갈 곳이 없어요. 한 칸 뒤로 가 보세요.','think');return}check()};
const check=()=>{const t=cost(S.map,path);if(S.goal===undefined){snd('ok');return g.note(`배달을 마치고 돌아왔어요. ${t}분 걸렸어요.`,'joy')}
if(t===S.goal){api.ready=true;return g.good(miss)}miss++;g.wrong(`모두 ${t}분 걸렸어요. 더 빠른 길이 있어요. 처음부터 다시 달려 봐요.`)};
return give(api,{ready:false,tap,get S(){return S},get path(){return path},
set(s){tok++;S=s;path=[0];busy=false;miss=0;api.ready=false;st&&st.stop();st=stage(el,'e-town');draw()},
/* 풀이: route를 처음부터 달린다. n길만 */
async show(route,fast,n=route.length-1){const my=++tok;busy=false;path=fast?route.slice(0,n+1):[0];draw();if(fast)return;for(let i=1;i<=n;i++){if(!await drive(route[i],300+edgeOf(S.map,route[i-1],route[i])[3]*7))return}},
undo(){if(busy||api.ready||path.length<2)return;path.pop();draw()},reset(){tok++;busy=false;path=[0];api.ready=false;draw()},
solve(){tok++;busy=false;path=circuits(S.map).sort((a,b)=>cost(S.map,a)-cost(S.map,b))[0];api.ready=true;draw();g.good(0)},close(){tok++;st&&st.stop()}})}

/* ---- 점을 이어 그리는 판 ---- */
const fig=(pts,E,r,cx=200,cy=165,w=300,h=216)=>{const X=pts.map(p=>p[0]),Y=pts.map(p=>p[1]),x0=Math.min(...X),y0=Math.min(...Y),W=Math.max(...X)-x0,H=Math.max(...Y)-y0,k=Math.min(w/W,h/H);return{p:pts.map(([x,y])=>[+(cx+(x-x0-W/2)*k).toFixed(1),+(cy+(y-y0-H/2)*k).toFixed(1)]),E,r:r?r*k:0}};
/* 책 112쪽 Q1의 네 도형. 'a'는 원의 둘레(시계 방향) */
const Q1=[fig([[198,63],[86,175],[311,175],[86,358],[311,358]],[[0,1],[0,2],[1,2],[1,3],[2,4],[3,4],[1,4],[3,2]]),
fig([[437,98],[662,98],[662,323],[437,323],[496,157],[604,157],[604,265],[496,265]],[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[1,5],[3,7]]),
fig([[934,66],[1079,211],[934,356],[789,211],[934,211]],[[0,1,'a'],[1,2,'a'],[2,3,'a'],[3,0,'a'],[4,0],[4,1],[4,2],[4,3]],145),
fig([[1359,66],[1323,175],[1397,175],[1206,175],[1513,175],[1300,244],[1418,244],[1359,284],[1265,356],[1453,351]],[[3,1],[1,2],[2,4],[0,1],[1,5],[5,8],[0,2],[2,6],[6,9],[3,5],[5,7],[7,9],[4,6],[6,7],[7,8]])];
/* 책 112쪽 Q2: 왼쪽 위 0, 오른쪽 위 1, 오른쪽 아래 2, 왼쪽 아래 3, 안쪽 왼쪽 4, 안쪽 오른쪽 5 */
const Q2E=[[0,1],[1,2],[2,3],[3,0],[0,4],[3,4],[1,5],[2,5],[4,5]],Q2P=[[194,561],[301,561],[301,627],[194,627],[224,594],[271,594]];
const Q2=fig(Q2P,Q2E,0,200,120,290,170),BOOK6=[[3,4,0,1,5,2],[3,0,1,2,5,4],[3,0,4,5,1,2],[3,2,5,1,0,4],[3,2,1,5,4,0],[3,4,5,2,1,0]];
/* 책 110쪽의 집 모양 */
const HOUSE=fig([[150,666],[273,666],[273,789],[150,789],[212,728]],[[0,1],[1,2],[2,3],[3,0],[3,4],[4,2]],0,200,155,220,210);
const has=(F,a,b)=>F.E.find(e=>(e[0]===a&&e[1]===b)||(e[0]===b&&e[1]===a));
const keyOf=q=>[q.join(),[...q].reverse().join()].sort()[0];
const walks=(F,mode)=>{const n=F.p.length,o=[],used=q=>new Set(q.slice(1).map((b,i)=>has(F,q[i],b)));
const go=q=>{const end=mode==='euler'?q.length===F.E.length+1:mode==='circuit'?q.length===n+1:q.length===n;if(end){o.push(q);return}const a=q[q.length-1];for(let k=0;k<n;k++){const e=has(F,a,k);if(!e)continue;if(mode==='euler'){if(used(q).has(e))continue}else if(q.includes(k)&&!(mode==='circuit'&&k===q[0]&&q.length===n))continue;go([...q,k])}};
for(let s=0;s<n;s++)go([s]);return o};
const segD=(F,a,b)=>{const e=has(F,a,b);return`M${F.p[a]}${e[2]==='a'?`A${F.r} ${F.r} 0 0 ${e[0]===a?1:0} ${F.p[b]}`:'L'+F.p[b]}`};
function graphBoard(el,g){let S,st,f,paths,done,found,busy,tok=0,drag=false;const api={};
const F=()=>S.figs[f],path=()=>paths[f];
const whole=(G,q)=>q.slice(1).map((b,i)=>segD(G,q[i],b)).join('');
const mini=q=>{const G=fig(Q2P,Q2E,0,28,20,46,30);return`<svg viewBox="0 0 56 40" aria-hidden="true">${G.E.map(e=>`<path d="${segD(G,e[0],e[1])}"/>`).join('')}<path class="on" d="${whole(G,q)}"/></svg>`};
const draw=()=>{const G=F(),q=path();
st.stg.innerHTML=svg(G.E.map(e=>`<path class="line" d="${segD(G,e[0],e[1])}"/>`).join('')+`<g class="tr">${q.slice(1).map((b,i)=>`<path class="drv" d="${segD(G,q[i],b)}"/>`).join('')}</g>`)+
G.p.map(([x,y],k)=>`<button type="button" class="e-node ${q.includes(k)?'on':''} ${q[0]===k?'first':''} ${q[q.length-1]===k?'last':''}" data-k="${k}" style="${at2(x-17,y-17,34)};${pic2('e-n-'+(q.includes(k)?'orange':'ink'))}" aria-label="점 ${k+1}${q.includes(k)?', 지남':''}"></button>`).join('')+
(S.figs.length>1?S.figs.map((_,i)=>`<button type="button" class="e-tab ${i===f?'sel':''} ${done[i]?'ok':''}" data-f="${i}" style="${at2(70+i*68,6,56,34)}" aria-label="${i+1}번 도형${done[i]?', 그림':''}">${'①②③④'[i]}</button>`).join(''):'')+
(S.collect?Array.from({length:S.collect},(_,i)=>`<div class="e-slot ${found[i]?'on':''}" style="${at2(10+i*64,244,60,46)}">${found[i]?mini(found[i]):''}</div>`).join(''):'');
$$('[data-f]',st.stg).forEach(b=>b.onclick=()=>{tok++;busy=false;f=+b.dataset.f;snd('tick');draw()});
$$('[data-k]',st.stg).forEach(b=>{b.onpointerdown=e=>{e.preventDefault();drag=true;tap(+b.dataset.k)};b.onclick=e=>{if(e.detail===0)tap(+b.dataset.k)}})};
const complete=q=>S.mode==='euler'?q.length===F().E.length+1:S.mode==='circuit'?q.length===F().p.length+1:q.length===F().p.length;
const ok=(q,k)=>{const G=F(),a=q[q.length-1],e=has(G,a,k);if(!e)return'선으로 이어진 점으로만 갈 수 있어요.';if(S.mode==='euler')return q.slice(1).some((b,i)=>has(G,q[i],b)===e)?'이미 지난 선이에요.':'';if(q.includes(k)&&!(S.mode==='circuit'&&k===q[0]&&q.length===G.p.length))return'이미 지난 점이에요.';return''};
const tap=k=>{if(busy||api.ready||done[f]&&!S.collect)return;const q=path();
if(!q.length){q.push(k);snd('tap');return draw()}if(k===q[q.length-1])return;if(k===q[q.length-2]){q.pop();snd('tick');return draw()}
const no=ok(q,k);if(no){snd('dead');return g.note(no,'think')}q.push(k);snd('tap');draw();
if(complete(q))return finish();if(!F().p.some((_,j)=>!ok(q,j)))g.note('더 갈 곳이 없어요. 한 칸 뒤로 가거나 처음부터 해 보세요.','think')};
const later=(ms,fn)=>{const my=tok;busy=true;setTimeout(()=>{if(my===tok&&el.isConnected){busy=false;fn()}},calm()?150:ms)};
const finish=()=>{const q=path();if(S.collect){const key=keyOf(q),dup=found.some(x=>keyOf(x)===key);if(dup){snd('tick');g.note('이미 찾은 길이에요. 거꾸로 가도 같은 길이에요.','think')}else{found.push([...q]);snd('gem');draw();if(found.length===S.collect){api.ready=true;return g.good(0)}g.note('새로운 길을 찾았어요. 또 다른 길도 찾아보세요.','joy')}return later(900,()=>{paths[f]=[];draw()})}
done[f]=true;draw();if(done.every(x=>x)){api.ready=true;return g.good(0)}snd('gem');g.note('찾았어요! 다음 도형도 그려 보세요.','joy');later(800,()=>{f=done.findIndex(x=>!x);draw()})};
const up=()=>drag=false,move=e=>{if(!drag)return;const t=document.elementFromPoint(e.clientX,e.clientY),b=t&&t.closest('.e-node');if(b&&el.contains(b)){const k=+b.dataset.k,q=path();if(q.length&&k!==q[q.length-1]&&(k===q[q.length-2]||has(F(),q[q.length-1],k)&&!ok(q,k)))tap(k)}};
addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up);
const clear=()=>{f=0;paths=S.figs.map(()=>[]);done=S.figs.map(()=>false);found=[];busy=false;drag=false;api.ready=false};
return give(api,{ready:false,tap,get S(){return S},get found(){return found},get path(){return path()},
set(s){tok++;S=s;clear();st&&st.stop();st=stage(el,'e-court');draw()},
/* 풀이: i번 도형에 q를 차례로 긋는다. keep은 아래 칸에 이미 놓인 길의 수 */
async show(i,q,fast,keep=0){const my=++tok,alive=()=>my===tok&&el.isConnected;clear();f=i;found=S.collect?BOOK6.slice(0,keep):[];done=done.map((_,j)=>j<i);paths[f]=fast?[...q]:q.slice(0,1);draw();
if(!fast)for(let j=1;j<q.length;j++){paths[f]=q.slice(0,j+1);draw();snd('tick');const P=$$('.e-l .drv',st.stg);await grow(P[P.length-1],alive,360);if(!alive())return}
if(S.collect&&q.length===F().p.length){found=BOOK6.slice(0,keep).concat([q]);draw()}},
undo(){if(!busy&&!api.ready&&!(done[f]&&!S.collect)){path().pop();draw()}},reset(){tok++;busy=false;api.ready=false;if(!S.collect)done[f]=false;paths[f]=[];draw()},
solve(){tok++;clear();if(S.collect){found=BOOK6.slice(0,S.collect);paths[0]=[...BOOK6[0]]}else S.figs.forEach((G,i)=>{f=i;paths[i]=walks(G,S.mode)[0];done[i]=true});api.ready=true;draw();g.good(0)},
close(){tok++;removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);st&&st.stop()}})}

/* ============ 3-2 말 옮기기 ============ */
const H4=[1,2,4,5],PLAN=[[0,1],[0],[2,3],[1],[0,1]],PLAN2=[[0,1],[1],[2,3],[0],[0,1]];
const hb=(B,o)=>B.h().set({t:H4,...o}),hp=(plan,from,to,o={})=>(B,h)=>{h.clear();if(o.pre)B.h().set({t:o.t||H4});return B.h().play(plan,from,to,h.fast)};
const RIDER='빠른 말 A 또는 말 B를 타면';
/* 새 문제의 풀이: 가장 빠른 방법을 한 번 오갈 때마다 */
const roundHow=(t,plan,v,last)=>{const order=t.map((_,i)=>i),slow2=order.slice(-2),out=[];
for(let j=0;j<plan.length;j+=2){const go=plan[j],back=plan[j+1],m=Math.max(...go.map(i=>t[i])),who=go.map(i=>ABC[i]),kind=go[0]===0&&go[1]===1?'가장 빠른 두 마리':go.join()===slow2.join()&&t.length>3?'가장 느린 두 마리':go[0]<2?'빠른 말과 느린 말':'느린 말끼리';
const b=back?t[back[0]]:0;
out.push({t:`${kind} ${who[0]}, ${who[1]}를 함께 보내요.${back?` 그리고 ${josa(ABC[back[0]],'을','를')} 타고 돌아와요.`:' 이제 서쪽 마을에는 말이 없어요.'}`,f:back?`${who[0]}, ${who[1]} ${m}시간 ＋ ${ABC[back[0]]} ${b}시간`:`${who[0]}, ${who[1]}: ${m}시간`,
ask:{q:`${josa(who[0],'과','와')} ${josa(who[1],'을','를')} 함께 옮기면 몇 시간이 걸릴까요?`,a:m,u:'시간',tip:'느린 말의 시간만큼 걸려요.'},go:(B,h)=>{h.clear();return B.h().play(plan,j,Math.min(plan.length,j+2),h.fast)}})}
const L=plan.map(x=>Math.max(...x.map(i=>t[i])));
out.push({t:last||'오간 시간을 모두 더하면 가장 짧은 시간이에요.',f:[L.join('＋'),`모두 ${v}(시간)`],ask:{q:'오간 시간을 모두 더하면 몇 시간일까요?',a:v,u:'시간',tip:'아래 시간 막대의 수를 차례로 더해요.'},go:(B,h)=>{h.clear();return B.h().play(plan,plan.length,plan.length,h.fast)}});return out};

/* 미션 3-2의 풀이. 책(1, 2, 4, 5시간)과 새 문제가 함께 쓴다. 느린 두 마리를 함께 보내는 쪽이 빠른 수(B×2＜A＋C)에서만 맞다 */
const MQ='서쪽 마을에 있는 4마리의 말을 동쪽 마을로 옮기는 데 걸리는 최소 시간은 몇 시간일까요? (단, 느린 말은 빠른 말을 따라갈 수 없으므로 두 마리의 말을 옮기는 데 걸리는 시간은 느린 말을 기준으로 합니다.)';
const MSUB='마부는 한 번에 서쪽 마을에서 동쪽 마을로 말을 2마리씩 옮기고, 돌아올 때는 동쪽 마을로 옮긴 말 중에서 1마리를 타고 옵니다.';
const moveStep=t=>{const[a,b,c,d]=t,v=a+3*b+d,one=[b,a,d,b,b].join('＋'),two=[b,b,d,a,b].join('＋'),go=(plan,from,to)=>hp(plan,from,to);return{bub:'어떤 말들을 두 마리씩 같이 옮기면 좋을지 생각해 보세요.',kind:'num',a:v,u:'시간',go:B=>hb(B,{t,ctl:1}),
tips:['가장 빠른 말 두 마리를 먼저 옮겨 보세요.','느린 말 C와 D는 함께 옮겨요. 그때 돌아올 빠른 말이 동쪽에 있어야 해요.','돌아올 때마다 동쪽에 있는 가장 빠른 말을 타요.'],
win:`${one}＝${v}(시간)이에요. B를 타고 먼저 돌아오고 나중에 A를 타도 ${two}＝${v}(시간)이에요.`,
how:[{t:'가장 빠른 말 A와 B를 먼저 옮겨요. B가 느리니까 B의 시간이 걸려요.',f:`A, B 옮기기: ${b}시간`,ask:{q:'A와 B를 함께 옮기면 몇 시간이 걸릴까요?',a:b,u:'시간',tip:'느린 말의 시간을 보세요.'},go:go(PLAN,0,1)},
{t:'빠른 말 A를 타고 돌아와요.',f:`A 타고 돌아오기: ${a}시간`,go:go(PLAN,1,2)},
{t:'빠르기가 비슷한 C와 D를 함께 옮겨요. 느린 D의 시간이 걸려요.',f:`C, D 옮기기: ${d}시간`,ask:{q:'C와 D를 함께 옮기면 몇 시간이 걸릴까요?',a:d,u:'시간',tip:'느린 말의 시간을 보세요.'},go:go(PLAN,2,3)},
{t:'동쪽에 남아 있는 말 가운데 가장 빠른 B를 타고 돌아와요.',f:`B 타고 돌아오기: ${b}시간`,ask:{q:'B를 타고 돌아오면 몇 시간이 걸릴까요?',a:b,u:'시간',tip:'B의 시간을 보세요.'},go:go(PLAN,3,4)},
{t:'마지막으로 A와 B를 함께 옮겨요.',f:`A, B 옮기기: ${b}시간`,go:go(PLAN,4,5)},
{t:'오간 시간을 모두 더해요.',f:[one,`＝${v}(시간)`],ask:{q:'네 마리를 모두 옮기는 데 모두 몇 시간일까요?',a:v,u:'시간',tip:'아래 시간 막대의 수를 차례로 더해요.'},go:go(PLAN,5,5)},
{t:'처음에 B를 타고 돌아오고 다음에 A를 타는 방법도 있어요. 시간은 같아요.',f:[`다른 방법: ${two}`,`＝${v}(시간)`],go:go(PLAN2,0,5)}]}};
/* 새 문제의 시간: 0~2는 정해 둔 것, 3부터는 조건에 맞는 것을 차례로 */
const MT=[[1,2,6,7],[2,3,7,8],[1,3,6,8]],MT_MORE=(()=>{const o=[];for(let a=1;a<=3;a++)for(let b=a+1;b<=5;b++)for(let c=b+1;c<=9;c++)for(let d=c+1;d<=Math.min(10,c+2);d++){const t=[a,b,c,d];if(2*b<a+c&&![H4,...MT].some(x=>x.join()===t.join()))o.push(t)}return o})();
const moveTimes=n=>n<3?MT[n]:MT_MORE[(n-3)*7%MT_MORE.length];

const G32={board:multi({h:horseBoard}),
idea:()=>[
{q:'말 A와 B를 골라 동쪽 마을로 옮겨 보세요.',sub:'A는 1시간, B는 2시간, C는 4시간, D는 5시간이 걸려요. 두 마리가 함께 가면 느린 말은 빠른 말을 따라갈 수 없어요.',src:NEW,kind:'board',say:'말 두 마리를 누른 다음 「함께 옮기기」를 눌러요.',go:B=>hb(B,{need:[0,1],no:'말 A와 B를 골라 옮겨 보세요.'}),tips:['서쪽 마을의 말 A와 B를 차례로 눌러요.','두 마리를 골랐으면 「함께 옮기기」 단추를 눌러요.'],win:'B가 A를 따라갈 수 없으니 느린 말 B의 2시간이 걸렸어요.',
how:[{t:'서쪽 마을에서 A와 B를 함께 골라요.',f:'A 1시간, B 2시간',go:(B,h)=>{B.h().pick([0,1])}},{t:'두 마리가 함께 가면 느린 말에 맞춰 가요. 그래서 2시간이 걸려요.',f:'A, B 함께: 2시간',go:hp(PLAN,0,1)}]},
{q:'말 C와 D를 함께 옮기면 몇 시간이 걸릴까요?',src:NEW,kind:'num',a:5,u:'시간',go:B=>hb(B,{}),tips:['두 말 가운데 더 느린 말을 찾아보세요.','느린 말은 빠른 말을 따라갈 수 없어요. 느린 말의 시간만큼 걸려요.'],win:'느린 말 D를 기준으로 하니까 5시간이에요.',
how:[{t:'C는 4시간, D는 5시간이 걸리는 말이에요.',f:'C 4시간, D 5시간',go:(B,h)=>{B.h().pick([2,3])}},{t:'함께 보내면 더 느린 D의 시간만큼 걸려요.',f:'C, D 함께: 5시간',go:(B,h)=>{h.clear();return B.h().play([[2,3]],0,1,h.fast)}}]},
{q:'A와 B가 동쪽 마을에 있어요. 마부가 가장 빨리 돌아올 수 있는 말을 골라 돌아와 보세요.',src:NEW,kind:'board',say:'타고 올 말 한 마리를 누르고 「타고 돌아오기」를 눌러요.',go:B=>hb(B,{side:[1,1,0,0],drv:1,need:[0],no:'더 빨리 돌아올 수 있는 말이 있어요.'}),tips:['돌아올 때는 타고 오는 말의 시간이 걸려요.','두 말 가운데 걸리는 시간이 짧은 말을 골라요.'],win:'A를 타면 1시간 만에 돌아와요. 돌아올 때는 빠른 말이 좋아요.',
how:[{t:'동쪽 마을에는 A와 B가 있어요. 빠른 쪽을 골라요.',f:'A 1시간 < B 2시간',go:(B,h)=>{B.h().set({t:H4,side:[1,1,0,0],drv:1,fixed:1});B.h().pick([0])}},{t:'A를 타고 돌아오면 1시간이면 돼요.',f:'돌아오기: A 1시간',go:(B,h)=>{h.clear();return B.h().play([[0]],0,1,h.fast)}}]},
{q:'두 마리를 함께 옮길 때 걸리는 시간은 어느 말을 기준으로 할까요?',src:NEW,kind:'pick',picks:['느린 말','빠른 말','두 말의 시간을 더해요'],a:0,go:B=>hb(B,{}),tips:['앞에서 A와 B를 함께 옮겼을 때를 떠올려 보세요.','빠른 말이 먼저 가 버릴 수 있을까요?'],win:'느린 말은 빠른 말을 따라갈 수 없으니 느린 말의 시간이 걸려요.',
how:[{t:'B와 C를 함께 보내 볼게요.',f:'B 2시간, C 4시간',go:(B,h)=>{B.h().pick([1,2])}},{t:'두 말은 함께 가니까 느린 C의 시간이 걸려요.',f:'느린 말 기준: 4시간',go:(B,h)=>{h.clear();return B.h().play([[1,2]],0,1,h.fast)}}]}],
hint:()=>{const head='말 A, B, C, D 4마리가 서쪽 마을에서 동쪽 마을을 가는 데 걸리는 시간은 다음과 같습니다.<br>A 1시간, B 2시간, C 4시간, D 5시간';return[
{q:'말 A와 말 D를 함께 옮기면 몇 시간이 걸릴까요?',sub:head,src:'책 100쪽 Q1',kind:'num',a:5,u:'시간',go:B=>hb(B,{}),tips:['느린 말은 빠른 말을 따라갈 수 없어요.','A와 D 가운데 느린 말의 시간을 보세요.'],win:'느린 말이 빠른 말을 따라갈 수 없으므로 느린 말 D가 가는데 걸리는 시간인 5시간이 걸려요.',
how:[{t:'A는 1시간, D는 5시간이 걸리는 말이에요.',f:'A 1시간, D 5시간',go:(B,h)=>{B.h().pick([0,3])}},{t:'함께 옮기면 A도 D와 같이 가야 해요. 그래서 D의 시간이 걸려요.',f:'A, D 함께: 5시간',ask:{q:'A와 D를 함께 옮기면 몇 시간이 걸릴까요?',a:5,u:'시간',tip:'느린 말의 시간을 보세요.'},go:(B,h)=>{h.clear();return B.h().play([[0,3]],0,1,h.fast)}}]},
{q:'가장 먼저 옮겨야 하는 2마리는 어떤 말일까요?',src:'책 100쪽 Q2',kind:'pick',picks:['A와 B','A와 D','C와 D','B와 C'],a:0,go:B=>hb(B,{}),tips:['2마리를 옮긴 뒤에는 1마리를 타고 돌아와야 해요.','돌아올 말과 동쪽에 남을 말이 모두 빠르면 좋아요.'],win:'2마리를 옮긴 후 1마리를 다시 타고 돌아와야 하므로 빠른 말 A와 B를 먼저 옮겨야 해요.',
how:[{t:'두 마리를 옮긴 다음에는 한 마리를 타고 돌아와야 해요.',f:'옮기기 2마리, 돌아오기 1마리',go:(B,h)=>{h.clear();B.h().pick([])}},{t:'그래서 빠른 말 A와 B를 먼저 옮겨요.',f:'먼저 A, B: 2시간',go:hp(PLAN,0,1)},{t:'그러면 돌아올 때 빠른 말을 탈 수 있어요.',f:'돌아오기: A 1시간',go:hp(PLAN,1,2)}]},
{q:'가장 느린 말 D는 어떤 말과 함께 옮겨야 할까요?',src:'책 100쪽 Q3',kind:'pick',picks:['말 A','말 B','말 C'],a:2,go:B=>hb(B,{}),tips:['D와 함께 가는 말은 어차피 5시간이 걸려요.','느린 말이 두 번 따로 가면 시간이 많이 들어요.'],win:'이동 속도가 비슷한 말끼리 함께 옮겨야 시간을 줄일 수 있으므로 D는 C와 함께 옮겨요.',
how:[{t:'D를 A와 보내면 D에 5시간, 나중에 C를 옮길 때 또 4시간이 들어요.',f:'따로 가면: 5＋4＝9(시간)',go:(B,h)=>{h.clear();B.h().set({t:H4});return B.h().play([[0,3],[0],[0,2]],0,3,h.fast)}},{t:'C와 D를 함께 보내면 느린 말 두 마리를 5시간 한 번에 옮겨요.',f:'함께 가면: 5시간',go:(B,h)=>{h.clear();B.h().set({t:H4,side:[1,1,0,0]});return B.h().play([[2,3]],0,1,h.fast)}}]},
{q:'마부가 다시 돌아올 때 어떤 말을 타고 오는 것이 좋을까요?',src:'책 100쪽 Q4',kind:'pick',picks:['말 A 또는 말 B','말 C','말 D'],a:0,go:B=>hb(B,{}),tips:['돌아올 때도 타고 오는 말의 시간이 걸려요.','걸리는 시간이 짧은 말을 생각해 보세요.'],win:'이동 속도가 빠른 말 A 또는 말 B를 타는 것이 좋아요.',
how:[{t:'D를 타고 돌아오면 돌아오는 데만 5시간이 걸려요.',f:'D를 타면: 5시간',go:(B,h)=>{h.clear();B.h().set({t:H4,side:[1,1,1,1],drv:1,fixed:1});return B.h().play([[3]],0,1,h.fast)}},{t:`${RIDER} 1시간이나 2시간이면 돼요.`,f:'A는 1시간, B는 2시간',go:(B,h)=>{h.clear();B.h().set({t:H4,side:[1,1,1,1],drv:1,fixed:1});return B.h().play([[0]],0,1,h.fast)}}]}]},
book:()=>[{q:MQ,sub:MSUB,src:'책 99쪽',...moveStep(H4)}],
twin:n=>{const t=moveTimes(n);return[{d:{t},q:MQ,sub:MSUB,src:NEW,...moveStep(t)}]},
hard:s=>{const p=deal('3-2',2,s),t=p.t,[v,plan]=best(t),names=t.map((x,i)=>`말 ${ABC[i]}는 ${x}시간`).join(', ');return[{d:{t,v},q:'서쪽 마을에 있는 5마리의 말을 동쪽 마을로 옮기는 데 걸리는 최소 시간은 몇 시간일까요?',sub:`${names}이 걸려요. 한 번에 2마리씩 옮기고, 돌아올 때는 옮긴 말 중 1마리를 타고 와요. 두 마리가 함께 가면 느린 말의 시간이 걸려요.`,src:NEW,kind:'num',a:v,u:'시간',go:B=>B.h().set({t,ctl:1}),
tips:['가장 빠른 말 두 마리를 먼저 옮겨 보세요.','돌아올 때는 동쪽에 있는 빠른 말을 타요.','느린 말끼리 함께 가면 좋은지, 빠른 말이 하나씩 데려가면 좋은지 두 방법을 모두 해 보세요.'],
win:`${plan.map(m=>Math.max(...m.map(i=>t[i]))).join('＋')}＝${v}(시간)이에요.`,how:roundHow(t,plan,v)}]},
play:s=>{const p=deal('3-2',s%2,s),t=p.t,[v,plan]=best(t),n=t.length;return[{d:{t,v},q:`말 ${n===3?'세':'네'} 마리를 가장 빠른 시간 안에 동쪽 마을로 옮겨 보세요.`,sub:t.map((x,i)=>`${ABC[i]} ${x}시간`).join(', '),src:NEW,kind:'board',steps:1,say:'말을 고르고 가운데 단추를 눌러요.',go:B=>B.h().set({t,goal:v}),
tips:['가장 빠른 말 두 마리를 먼저 옮겨요.','돌아올 때는 동쪽에 있는 빠른 말을 타요.','느린 말끼리 함께 가면 시간을 줄일 수 있는지 살펴봐요.'],win:`${v}시간 만에 모두 옮겼어요. 가장 짧은 시간이에요.`,star:m=>m===0,how:roundHow(t,plan,v)}]}};

/* ============ 3-3 경기 수 ============ */
const lg=(B,o)=>B.l().set(o),lh=(n,from,to,who=null)=>(B,h)=>{h.clear();B.l().set({n});return B.l().show(from,to,h.fast,who)},ch=(n,from,to)=>(B,h)=>{h.clear();B.c().set({n});return B.c().show(from,to,h.fast)},kh=(from,to,lf,lt)=>(B,h)=>{h.clear();return B.w().show(from,to,lf,lt,h.fast)};
/* 미션 3-3의 풀이. 책(100명, 6명)과 새 문제가 함께 쓴다 */
const cupQ=(N,K,sp)=>`전국체전에 ${N}명의 ${sp} 선수가 모였습니다. 개인전으로 ${K}명이 남을 때까지는 토너먼트전으로 진행하고, 남은 ${K}명은 리그전으로 우승자를 가리기로 하였습니다. 준비위원회는 1위를 결정하기 위해 몇 번의 경기를 준비해야 할까요?`;
const cupStep=(N,K,set={})=>{const L=N-K,C=C2(K),v=L+C;return{bub:'리그전과 토너먼트전에서 치르는 경기 수를 각각 구해 보세요.',kind:'num',a:v,u:'번',go:B=>B.w().set(set),
tips:[`${N}명에서 ${K}명이 남으려면 몇 명이 탈락해야 할까요?`,'토너먼트전은 경기를 한 번 하면 1명이 탈락해요.',`남은 ${K}명의 리그전 경기 수를 구해서 더해요.`],
win:`토너먼트전 ${L}번과 리그전 ${C}번을 더해 ${L}＋${C}＝${v}(번)이에요.`,
how:[{t:`먼저 ${N}명에서 ${K}명이 남으려면 탈락자가 몇 명 있어야 하는지 구해요.`,f:`탈락자: ${N}－${K}＝${L}(명)`,ask:{q:'탈락해야 하는 선수는 몇 명일까요?',a:L,u:'명',tip:`${N}명에서 남는 ${K}명을 빼요.`},go:kh(0,0,0,0)},
{t:'토너먼트전은 경기를 한 번 하면 진 사람 1명이 빠져요.',f:'1경기 → 탈락 1명',go:kh(0,3,0,0)},
{t:`한 경기에 한 명씩이니까 ${L}명이 빠지려면 ${L}번 겨뤄야 해요.`,f:`토너먼트전: ${L}번`,ask:{q:`${L}명이 탈락하려면 몇 번 겨뤄야 할까요?`,a:L,u:'번',tip:'경기 한 번에 한 명씩 빠져요.'},go:kh(3,L,0,0)},
{t:`남은 ${K}명은 리그전을 해요. A는 ${K-1}번, B는 새로 ${K-2}번, 이렇게 이어 가요.`,f:[Array.from({length:K-1},(_,i)=>K-1-i).join('＋'),`(${K}×${K-1})÷2＝${C}(번)`],ask:{q:`${K}명의 리그전은 몇 번일까요?`,a:C,u:'번',tip:'(인원수×(인원수－1))÷2로 구해요.'},go:kh(L,L,0,C)},
{t:'이제 두 경기 수를 더해요. 준비위원회는 이만큼 경기를 준비해야 해요.',f:[`모두: ${L}＋${C}`,`＝${v}(번)`],ask:{q:'토너먼트전과 리그전을 더하면 모두 몇 번일까요?',a:v,u:'번'},go:kh(L,L,C,C)}]}};
/* 새 문제의 수: [모인 선수, 리그전에 남는 선수, 종목] */
const CUP=[[80,5,'배드민턴'],[64,8,'씨름'],[90,7,'테니스']];
const cupNums=n=>n<3?CUP[n]:(()=>{let N=40+n*17%57;const K=4+n%5;while(CUP.some(x=>x[0]===N&&x[1]===K))N++;return[N,K,CUP[n%3][2]]})();

const G33={board:multi({l:leagueBoard,c:cupBoard,w:crowdBoard,g:groupBoard}),
idea:()=>[
{q:'리그전은 어떤 방식일까요?',src:NEW,kind:'pick',picks:['참가자끼리 서로 한 번씩 모두 겨뤄요','진 사람은 바로 빠지고 이긴 사람끼리 겨뤄요','가장 잘하는 두 사람만 겨뤄요'],a:0,go:B=>lg(B,{n:4}),tips:['모두가 평등하게 시합할 기회를 얻는 방식이에요.','진 사람이 바로 빠지는 방식은 다른 이름이 있어요.'],win:'리그전은 참가자끼리 서로 한 번씩 모두 겨루어 순위를 가려요.',
how:[{t:'리그전에서 A는 다른 선수 모두와 한 번씩 겨뤄요.',f:'A: B, C, D와 겨루기',go:lh(4,0,3,0)},{t:'B, C, D도 서로 한 번씩 겨뤄요. 져도 다음 경기를 할 수 있어요.',f:'리그전: 모두 한 번씩',go:lh(4,3,6)}]},
{q:'4명이 리그전을 해요. 선수끼리 선을 이어 모든 경기를 만들어 보세요.',src:NEW,kind:'board',steps:1,say:'선수 두 명을 차례로 눌러요.',go:B=>lg(B,{n:4,goal:1}),tips:['A가 겨루는 경기부터 모두 이어 보세요.','B와 C, B와 D처럼 A가 없는 경기도 있어요.'],win:'선 하나가 한 경기예요. 4명의 리그전은 모두 6경기예요.',
how:[{t:'먼저 A가 겨루는 경기를 모두 이어요.',f:'A의 경기: 3경기',go:lh(4,0,3,0)},{t:'B는 A와 이미 겨뤘으니 C, D와 이어요.',f:'B의 새 경기: 2경기',go:lh(4,3,5,1)},{t:'남은 것은 C와 D의 경기예요.',f:'3＋2＋1＝6(경기)',go:lh(4,5,6,2)}]},
{q:'이번에는 4명이 토너먼트전을 해요. 이긴 선수를 눌러 우승자를 뽑아 보세요.',src:NEW,kind:'board',steps:1,say:'이길 선수를 눌러 위로 올려요.',go:B=>B.c().set({n:4,goal:1}),tips:['두 명씩 먼저 겨뤄요.','이긴 두 선수 가운데 한 명을 눌러 우승자를 정해요.'],win:'토너먼트전은 진 사람은 빠지고 이긴 사람끼리 다시 겨뤄요.',
how:[{t:'먼저 두 명씩 겨뤄요. 진 사람은 빠져요.',f:'첫 경기: 2경기',go:ch(4,0,2)},{t:'이긴 두 사람이 다시 겨루면 우승자가 정해져요.',f:'마지막 경기: 1경기',go:ch(4,2,3)}]},
{q:'토너먼트전에서 경기를 한 번 하면 몇 명이 탈락할까요?',src:NEW,kind:'num',a:1,u:'명',go:B=>B.c().set({n:4}),tips:['이긴 선수를 눌러 보고 남은 선수를 세어 보세요.','두 명이 겨루면 진 사람은 몇 명일까요?'],win:'한 경기에서 1명이 탈락해요.',
how:[{t:'A와 B가 겨루어 B가 지면 B는 빠져요.',f:'1경기 → 탈락 1명',go:ch(4,0,1)},{t:'다음 경기에서도 진 사람 한 명만 빠져요.',f:'2경기 → 탈락 2명',go:ch(4,1,2)}]}],
hint:()=>[
{q:'A, B, C 3명이 리그전을 할 경우에 몇 번의 경기를 해야 할까요?',src:'책 104쪽 Q1',kind:'num',a:3,u:'번',go:B=>lg(B,{n:3}),tips:['모든 팀이 한 번씩 경기를 해야 해요.','선수끼리 선을 이어 보세요.'],win:'(A, B), (A, C), (B, C)로 모두 3번이에요.',
how:[{t:'A는 B, C와 한 번씩 겨뤄요.',f:'A의 경기: (A,B), (A,C)',go:lh(3,0,2,0)},{t:'B와 C의 경기가 하나 더 있어요.',f:['B의 새 경기: (B,C)','2＋1＝3(번)'],ask:{q:'3명의 리그전은 모두 몇 번일까요?',a:3,u:'번',tip:'선을 하나씩 세어 보세요.'},go:lh(3,2,3,1)}]},
{q:'A, B, C, D 4명이 리그전을 할 경우에 몇 번의 경기를 해야 할까요?',src:'책 104쪽 Q2',kind:'num',a:6,u:'번',go:B=>lg(B,{n:4}),tips:['3명일 때보다 D가 겨루는 경기가 더 생겨요.','A부터 차례로, 이미 이은 경기는 빼고 이어 보세요.'],win:'모두 6번이에요. (4×3)÷2＝6(번)',
how:[{t:'A부터 차례로 선을 이어요. A는 3번, B는 새로 2번, C는 새로 1번이에요.',f:'3＋2＋1＝6(번)',go:lh(4,0,6)},{t:'다르게 세면, 4명이 저마다 3번씩 겨뤄서 4×3이에요.',f:'4×3＝12',go:lh(4,6,6)},{t:'그런데 한 경기를 두 사람이 한 번씩 세었어요. 그래서 2로 나눠요.',f:'(4×3)÷2＝6(번)',ask:{q:'4×3을 2로 나누면 몇일까요?',a:6,u:'번',tip:'12의 절반이에요.'},go:lh(4,6,6)}]},
{q:'리그전 경기 수를 구하는 방법은 무엇일까요?',src:'책 104쪽 Q3',kind:'pick',picks:['{참가한 인원수×(참가한 인원수－1)}÷2','참가한 인원수×(참가한 인원수－1)','참가한 인원수－1'],a:0,go:B=>lg(B,{n:5}),tips:['한 사람은 자기를 뺀 사람들과 겨뤄요.','한 경기를 두 번 세지 않아야 해요.'],win:'리그전 경기 수＝{참가한 인원수×(참가한 인원수－1)}÷2예요.',
how:[{t:'5명이라면 한 사람은 나를 뺀 4명과 겨뤄요.',f:'한 사람의 경기: 5－1＝4',go:lh(5,0,4,0)},{t:'5명이 저마다 4번씩이면 5×4번이에요.',f:'5×4＝20',go:lh(5,4,10)},{t:'선 하나를 양쪽에서 한 번씩 세었으니 2로 나눠요.',f:['{5×(5－1)}÷2','＝10(번)'],go:lh(5,10,10)}]},
{q:'A~H 8명이 토너먼트전을 할 경우에 몇 번의 경기를 해야 할까요?',src:'책 104쪽 Q4',kind:'num',a:7,u:'번',go:B=>B.c().set({n:8}),tips:['첫 번째에는 두 명씩 몇 경기를 할까요?','이긴 사람끼리 다시 겨루는 경기를 차례로 더해요.'],win:'4＋2＋1＝7(번)이에요.',
how:[{t:'먼저 8명이 두 명씩 겨뤄요.',f:'8명 → 4경기',ask:{q:'8명이 두 명씩 겨루면 몇 경기일까요?',a:4,u:'경기',tip:'두 명씩 묶어 보세요.'},go:ch(8,0,4)},{t:'이긴 4명이 다시 두 명씩 겨뤄요.',f:'4명 → 2경기',ask:{q:'4명이 두 명씩 겨루면 몇 경기일까요?',a:2,u:'경기'},go:ch(8,4,6)},{t:'마지막에 남은 2명이 겨뤄요.',f:['2명 → 1경기','4＋2＋1＝7(번)'],ask:{q:'모두 더하면 몇 번일까요?',a:7,u:'번',tip:'세 번에 나누어 한 경기 수를 더해요.'},go:ch(8,6,7)}]},
{q:'토너먼트전의 경기 수를 구하는 방법은 무엇일까요?',src:'책 104쪽 Q5',kind:'pick',picks:['참가한 인원수－1','참가한 인원수÷2','참가한 인원수'],a:0,go:B=>B.c().set({n:6}),tips:['경기를 한 번 하면 몇 명이 빠질까요?','우승자 1명만 빼고 모두 한 번은 져요.'],win:'토너먼트전 경기 수＝참가한 인원수－1이에요.',
how:[{t:'6명이 겨뤄 볼게요. 경기를 한 번 할 때마다 1명이 빠져요.',f:'1경기 → 탈락 1명',go:ch(6,0,3)},{t:'우승자 1명이 남으려면 5명이 빠져야 해요.',f:'6－1＝5(번)',ask:{q:'6명 가운데 우승자만 남으려면 몇 번 겨룰까요?',a:5,u:'번',tip:'빠져야 하는 사람 수와 같아요.'},go:ch(6,3,5)},{t:'그래서 토너먼트전의 경기 수는 인원수에서 1을 빼면 돼요.',f:'인원수－1',go:ch(6,5,5)}]}],
book:()=>[{q:cupQ(100,6,'탁구'),src:'책 103쪽',...cupStep(100,6)}],
twin:n=>{const[N,K,sp]=cupNums(n);return[{d:{n:N,k:K,sp},q:cupQ(N,K,sp),src:NEW,...cupStep(N,K,{n:N,k:K})}]},
hard:s=>{const p=deal('3-3',2,s),{sp,g,G,t,v}=p,F=G*t,a=C2(g),gh=o=>(B,h)=>{h.clear();return B.g().show(o,h.fast)};return[{d:p,q:`${sp} 대회에 ${g*G}명이 나왔습니다. ${g}명씩 ${G}개 조로 나누어 조마다 리그전을 하고, 각 조의 ${t>1?'1위와 2위':'1위'}가 토너먼트전으로 우승자를 가립니다. 3위를 정하는 경기는 하지 않을 때 모두 몇 경기를 해야 할까요?`,src:NEW,kind:'num',a:v,u:'경기',go:B=>B.g().set({g,G,t}),
tips:['한 조의 리그전 경기 수부터 구해요.','조가 여러 개이니 조의 수를 곱해요.','토너먼트전에 올라가는 선수가 몇 명인지 세고, 그 수에서 1을 빼요.'],win:`리그전 ${a}×${G}＝${a*G}(경기), 토너먼트전 ${F}－1＝${F-1}(경기)로 모두 ${v}경기예요.`,
how:[{t:'먼저 한 조를 봐요. 조 안에서는 서로 한 번씩 겨뤄요.',f:`한 조: (${g}×${g-1})÷2＝${a}`,ask:{q:`${g}명의 리그전은 몇 경기일까요?`,a,u:'경기',tip:'(인원수×(인원수－1))÷2로 구해요.'},go:gh({groups:1,from:0,what:'g'})},
{t:'다른 조도 똑같이 겨뤄요.',f:`리그전: ${a}×${G}＝${a*G}`,ask:{q:`${G}개 조의 리그전은 모두 몇 경기일까요?`,a:a*G,u:'경기',tip:'한 조의 경기 수에 조의 수를 곱해요.'},go:gh({groups:G,from:1,what:'g'})},
{t:`조마다 ${t}명씩 올라가서 토너먼트전을 해요. 한 경기에 한 명씩 빠져요.`,f:[`올라간 선수: ${G}×${t}＝${F}(명)`,`토너먼트전: ${F}－1＝${F-1}`],ask:{q:'올라간 선수들 가운데 우승자를 가리려면 몇 경기가 필요할까요?',a:F-1,u:'경기',tip:'올라간 선수 수에서 1을 빼요.'},go:gh({groups:G,adv:1,ko:F-1,from:0,what:'k'})},
{t:'리그전과 토너먼트전의 경기 수를 더해요.',f:`모두: ${a*G}＋${F-1}＝${v}`,ask:{q:'모두 몇 경기일까요?',a:v,u:'경기'},go:gh({groups:G,adv:1,ko:F-1})}]}]},
play:s=>{const r=R0(s*19+7);r();const n=5+Math.floor(r()*8),k=Math.ceil(n/2)-1||1;return[{d:{n},q:`선수 ${n}명의 대진표를 채워 우승자를 뽑아 보세요.`,src:NEW,kind:'board',steps:1,say:'이길 선수를 눌러 위로 올려요.',go:B=>B.c().set({n,goal:1}),tips:['아래쪽에서 두 명씩 선이 이어진 경기부터 해요.','위의 빈 자리에 선수가 올라오면 그 선수끼리 다시 겨뤄요.'],win:`우승자가 정해졌어요. ${n}명이 겨루어 ${n-1}번 만에 끝났어요. 한 경기에 한 명씩 빠졌어요.`,star:()=>true,
how:[{t:'아래에서 두 명씩 먼저 겨뤄요. 진 선수는 회색이 돼요.',f:`첫 경기: ${Math.floor(n/2)}번`,go:ch(n,0,Math.floor(n/2))},{t:'이긴 선수끼리 다시 겨루어 한 명이 남을 때까지 해요.',f:`남은 경기: ${n-1-Math.floor(n/2)}번`,go:ch(n,Math.floor(n/2),n-1)},{t:`경기를 한 번 할 때마다 한 명씩 빠졌어요. 빠진 선수는 ${n-1}명이에요.`,f:`경기 수: ${n}－1＝${n-1}`,go:ch(n,n-1,n-1)}]}]}};

/* ============ 3-5 배달 ============ */
const gr=(B,o)=>B.g().set({mode:'path',figs:[HOUSE],...o}),gw=(o,i,q,keep)=>(B,h)=>{h.clear();if(o)B.g().set(o);return B.g().show(i,q,h.fast,keep)},mb=(B,map,o={})=>B.m().set({map,...o}),md=(route,n)=>(B,h)=>{h.clear();return B.m().show(route,h.fast,n)};
const BOOKQ='택배 기사 A 씨는 물류 창고가 있는 ㉠에서 물건을 차에 싣고 ㉠~㉣ 4개 지역에 물건을 모두 배달한 후 다시 물류 창고가 있는 ㉠으로 돌아와야 합니다. 택배 기사가 물건을 배달하고 다시 돌아오는 데 걸리는 최소 시간은 몇 분일까요?';
const eq=(M,q)=>`${legs(M,q).join('＋')}＝${cost(M,q)}`;
const R1=[0,1,2,3,0],R2=[0,1,3,2,0],R3=[0,3,1,2,0];
const Q1SET={figs:Q1,mode:'path'},Q2SET={figs:[Q2],mode:'path',collect:6},EU={figs:[HOUSE],mode:'euler'},PA={figs:[HOUSE],mode:'path'},CI={figs:[HOUSE],mode:'circuit'};
/* 미션 3-5의 풀이. 책 지도의 짜임은 그대로 두고 시간 여섯 개(㉠㉡ ㉠㉢ ㉠㉣ ㉡㉢ ㉡㉣ ㉢㉣)만 바꾼다 */
const timed=w=>({p:BOOKMAP.p,E:BOOKMAP.E.map((e,i)=>[e[0],e[1],e[2],w[i],e[4]])});
const tourStep=M=>{const R=[R1,R2,R3],T=R.map(q=>cost(M,q)),v=Math.min(...T),k=T.indexOf(v),N=['첫째','둘째','셋째'];return{bub:'오일러 경로, 해밀턴 경로, 해밀턴 회로 중 어떤 것을 이용하면 좋을지 생각해 보세요.',kind:'num',a:v,u:'분',go:B=>mb(B,M,{ctl:1}),
tips:['모든 곳에 들르고 ㉠으로 돌아오는 해밀턴 회로를 찾아요.','거꾸로 도는 길은 걸리는 시간이 같아요.','세 가지 길의 시간을 모두 구해서 견주어 보세요.'],
win:`${R[k].map(i=>GN[i]).join('-')}으로 가면 ${legs(M,R[k]).map(x=>x+'분').join('＋')}＝${v}분이에요.`,
how:[{t:'배달을 모두 하고 창고로 돌아와야 해요. 어떤 길을 찾아야 할지 골라 봐요.',f:'모든 곳 → 다시 ㉠',ask:{q:'무엇을 이용하면 좋을까요?',picks:['오일러 경로','해밀턴 경로','해밀턴 회로'],a:2,tip:'모든 점을 지나고 출발점으로 돌아와요.'},go:(B,h)=>{h.clear();return B.m().show([0],h.fast,0)}},
{t:'이런 길은 여섯 가지예요. 거꾸로 도는 것끼리 시간이 같으니 세 가지만 재면 돼요.',f:'6÷2＝3(가지)',ask:{q:'여섯 가지 길은 거꾸로 도는 것끼리 두 개씩 짝이에요. 몇 가지만 재면 될까요?',a:3,u:'가지',tip:'6을 2로 나누어요.'},go:(B,h)=>{h.clear();return B.m().show([0],h.fast,0)}},
...R.map((q,i)=>{const sum3=legs(M,q).join('＋');return{t:`${N[i]} 길은 ${q.map(j=>GN[j]).join('-')}이에요.${i?'':' 트럭이 달리며 시간이 쌓여요.'}`,f:[`${N[i]}: ${sum3}`,`＝${T[i]}(분)`],ask:{q:`${josa(sum3,'은','는')} 몇 분일까요?`,a:T[i],u:'분'},go:md(q)}}),
{t:`세 길 가운데 ${N[k]} 길이 가장 빨라요. 걸리는 최소 시간을 알았어요.`,f:[T.join(', '),`최소 시간: ${v}분`],ask:{q:'걸리는 최소 시간은 몇 분일까요?',a:v,u:'분',tip:'세 수 가운데 가장 작은 수예요.'},go:md(R[k])}]}};
/* 새 문제의 시간: 0~2는 정해 둔 것(가장 빠른 길이 셋째, 첫째, 둘째), 3부터는 만들어서. 가장 빠른 길은 하나 */
const TT=[[55,50,15,70,25,35],[35,60,20,40,55,25],[55,65,25,75,20,30]];
const tourTimes=n=>{if(n<3)return TT[n];const r=R0(n*131+5);r();for(;;){const pick=(a,b,used)=>{let x;do x=a+5*Math.floor(r()*((b-a)/5+1));while(used.includes(x));used.push(x);return x},u=[];
const w03=pick(10,25,u),w13=pick(20,45,u),w01=pick(35,75,u),w02=pick(35,75,u),w12=pick(35,75,u),w23=pick(25,50,u),w=[w01,w02,w03,w12,w13,w23],T=[w01+w12+w23+w03,w01+w13+w23+w02,w03+w13+w12+w02],v=Math.min(...T);
if(T.filter(x=>x===v).length===1&&v!==150&&![[60,45,10,65,30,40],...TT].some(x=>x.join()===w.join()))return w}};

const G35={board:multi({m:mapBoard,g:graphBoard}),
idea:()=>[
{q:'모든 선을 정확하게 한 번씩만 지나는 길을 그려 보세요.',src:NEW,kind:'board',steps:1,say:'점을 차례로 눌러 선을 그어요.',go:B=>B.g().set(EU),tips:['선이 3개 모인 점에서 출발해 보세요.','아래쪽의 두 점 가운데 하나에서 출발해요.'],win:'모든 선을 한 번씩만 지나는 길을 한붓그리기 또는 오일러 경로라고 해요.',
how:[{t:'선이 3개 모인 왼쪽 아래 점에서 출발해요.',f:'출발: 선 3개인 점',go:gw(EU,0,[3,0,1])},{t:'선 6개를 모두 한 번씩 지나 오른쪽 아래에서 끝나요. 이것이 오일러 경로예요.',f:'선 6개를 한 번씩',go:gw(EU,0,[3,0,1,2,3,4,2])}]},
{q:'이번에는 모든 점을 지나는 길을 그려 보세요. 모든 선을 지나지 않아도 돼요.',src:NEW,kind:'board',steps:1,say:'점을 차례로 눌러 선을 그어요.',go:B=>B.g().set(PA),tips:['한 번 지난 점은 다시 가지 않아요.','바깥쪽 점부터 돌고 가운데 점을 마지막에 가 보세요.'],win:'모든 점을 지나가는 길을 해밀턴 경로라고 해요.',
how:[{t:'네 귀퉁이의 점을 차례로 지나요.',f:'지난 점: 4개',go:gw(PA,0,[3,0,1,2])},{t:'가운데 점까지 가면 모든 점을 지났어요. 남는 선이 있어도 괜찮아요.',f:'점 5개를 모두: 해밀턴 경로',go:gw(PA,0,[3,0,1,2,4])}]},
{q:'모든 점을 지나 출발한 점으로 되돌아오는 길을 그려 보세요.',src:NEW,kind:'board',steps:1,say:'점을 차례로 눌러 선을 그어요.',go:B=>B.g().set(CI),tips:['마지막에 출발한 점으로 가야 해요.','가운데 점을 지날 때는 아래쪽 두 점을 이어서 지나가요.'],win:'다시 출발점으로 되돌아올 수 있는 길은 해밀턴 회로라고 해요.',
how:[{t:'왼쪽 위에서 출발해 오른쪽으로 돌고 가운데를 지나요.',f:'점 5개를 차례로',go:gw(CI,0,[0,1,2,4,3])},{t:'마지막에 출발한 점으로 돌아오면 해밀턴 회로예요.',f:'출발점으로 돌아오기',go:gw(CI,0,[0,1,2,4,3,0])}]},
{q:'택배 기사가 창고에서 나가 모든 곳을 한 번씩 들르고 창고로 돌아오는 길은 어느 것일까요?',src:NEW,kind:'pick',picks:['해밀턴 회로','해밀턴 경로','오일러 경로'],a:0,go:B=>B.g().set(CI),tips:['모든 길을 지나야 할까요, 모든 곳을 들러야 할까요?','마지막에는 처음 출발한 곳으로 돌아와야 해요.'],win:'모든 곳을 들르고 출발한 곳으로 돌아오니 해밀턴 회로예요.',
how:[{t:'배달할 곳이 점이라고 생각해요. 모든 점에 들러야 해요.',f:'배달할 곳 → 점',go:gw(CI,0,[0,1,2,4,3])},{t:'그리고 창고로 돌아와야 하니 해밀턴 회로예요.',f:'돌아오기 → 회로',go:gw(CI,0,[0,1,2,4,3,0])}]}],
hint:()=>[
{q:'다음 도형 중에서 해밀턴 경로가 있는 것을 찾고, 경로를 그려보세요.',sub:'오일러 경로와 달리 해밀턴 경로는 일반화된 이론이나 규칙이 없으므로, 시행착오를 겪으며 가능한 모든 경우를 찾아야 합니다.',src:'책 112쪽 Q1',kind:'board',steps:1,say:'①부터 ④까지 하나씩 그려 보세요.',go:B=>B.g().set(Q1SET),tips:['모든 점을 한 번씩만 지나면 돼요. 남는 선이 있어도 괜찮아요.','바깥쪽 끝에 있는 점에서 출발해 보세요.','막히면 처음부터 다시 다른 점에서 출발해요.'],win:'①부터 ④까지 네 도형에 모두 해밀턴 경로가 있어요.',
how:[{t:'①은 왼쪽 아래에서 위로 올라가 지붕을 넘어 내려와요.',f:'①: 점 5개를 모두',go:gw(Q1SET,0,[3,1,0,2,4])},{t:'②는 바깥 네모를 돌다가 이어진 선으로 안쪽 네모에 들어가요.',f:'②: 바깥 → 안쪽',go:gw(Q1SET,1,[0,3,2,1,5,6,7,4])},{t:'③은 위에서 가운데, 왼쪽으로 가서 원을 따라 돌아요.',f:'③: 점 5개를 모두',go:gw(Q1SET,2,[0,4,3,2,1])},{t:'④는 별의 바깥 테두리를 따라가면 모든 점을 지나요. 네 도형 모두 있어요.',f:'④: 점 10개를 모두',go:gw(Q1SET,3,[0,1,3,5,8,7,9,6,4,2])}]},
{q:'다음 도형에서 찾을 수 있는 해밀턴 경로를 모두 그려보세요.',src:'책 112쪽 Q2',kind:'board',steps:1,say:'아래 칸은 여섯 개예요. 서로 다른 길 여섯 가지를 찾아보세요. 거꾸로 가면 같은 길이에요.',go:B=>B.g().set(Q2SET),tips:['왼쪽 아래 점에서 출발하는 길부터 찾아보세요.','바깥 네모를 먼저 돌지, 안쪽 점을 먼저 갈지 바꾸어 보세요.','출발하는 점을 바꾸어도 새로운 길이 나와요.'],win:'여섯 가지를 찾았어요. 책의 정답은 왼쪽 아래 점에서 출발한 여섯 가지예요. 다른 점에서 출발한 길도 더 있어요.',
how:[{t:'책처럼 왼쪽 아래 점에서 출발해 봐요. 첫째 길이에요.',f:'첫째 길',go:gw(Q2SET,0,BOOK6[0],0)},{t:'둘째 길은 바깥을 먼저 크게 돌고 안쪽으로 들어가요.',f:'둘째 길',go:gw(Q2SET,0,BOOK6[1],1)},{t:'셋째와 넷째 길이에요. 가는 차례를 바꾸었어요.',f:'셋째, 넷째 길',go:async(B,h)=>{h.clear();B.g().set(Q2SET);await B.g().show(0,BOOK6[2],h.fast,2);await B.g().show(0,BOOK6[3],h.fast,3)}},{t:'다섯째와 여섯째 길이에요. 다른 점에서 출발하는 길도 더 찾을 수 있어요.',f:'다섯째, 여섯째 길',go:async(B,h)=>{h.clear();B.g().set(Q2SET);await B.g().show(0,BOOK6[4],h.fast,4);await B.g().show(0,BOOK6[5],h.fast,5)}}]}],
book:()=>[{q:BOOKQ,src:'책 111쪽',...tourStep(BOOKMAP)}],
twin:n=>{const w=tourTimes(n);return[{d:{w},q:BOOKQ.replace('A 씨','BCDEFGH'[n%7]+' 씨'),src:NEW,...tourStep(timed(w))}]},
hard:s=>{const p=deal('3-5',2,s),M=mapOf(p),Q=oneWay(M),v=p.v,all=Q.length,low=Math.min(...Q.map(q=>cost(M,q)));const groups=[];for(let i=0;i<Q.length;i+=2)groups.push(Q.slice(i,i+2));
return[{d:p,q:'물류 창고 ㉠에서 출발하여 네 곳에 모두 한 번씩 배달하고 다시 ㉠으로 돌아옵니다. 걸리는 최소 시간은 몇 분일까요?',src:NEW,kind:'num',a:v,u:'분',go:B=>mb(B,M,{ctl:1}),
tips:['모든 곳에 들르고 돌아오는 해밀턴 회로를 찾아요.','㉤에서 이어진 길 두 개를 먼저 골라 보세요.','회로를 하나씩 찾아 시간을 더해서 견주어요.'],win:`${way(Q.find(q=>cost(M,q)===v))} 길로 ${eq(M,Q.find(q=>cost(M,q)===v))}(분)이에요.`,
how:[{t:'거꾸로 도는 길은 시간이 같으니 하나만 세요. 먼저 회로가 몇 가지인지 살펴봐요.',f:`회로: ${all}가지`,ask:{q:'㉤에 이어진 세 길 가운데 두 길을 고르는 방법은 3가지이고, 한 방법마다 회로가 2개예요. 모두 몇 가지일까요?',a:all,u:'가지',tip:'3에 2를 곱해요.'},go:(B,h)=>{h.clear();return B.m().show([0],h.fast,0)}},
...groups.map((G,i)=>({t:`${G.map(q=>way(q)).join('과 ')} 길을 달려요.`,f:G.map(q=>`${way(q)}: ${cost(M,q)}분`),ask:{q:`${way(G[0])} 길은 몇 분이 걸릴까요?`,a:cost(M,G[0]),u:'분',tip:'지나는 길의 시간을 차례로 더해요.'},go:async(B,h)=>{h.clear();await B.m().show(G[0],h.fast);if(G[1])await B.m().show(G[1],h.fast)}})),
{t:'모두 견주어 가장 짧은 시간을 골라요.',f:`최소 시간: ${low}분`,ask:{q:'가장 짧은 시간은 몇 분일까요?',a:low,u:'분'},go:md(Q.find(q=>cost(M,q)===low))}]}]},
play:s=>{const p=deal('3-5',1,s),M=mapOf(p),v=p.v,Q=oneWay(M),top=Q.find(q=>cost(M,q)===v);return[{d:p,q:'트럭을 움직여 네 곳을 모두 배달하고 ㉠으로 돌아오는 가장 빠른 길을 찾아보세요.',src:NEW,kind:'board',steps:1,say:'갈 곳의 점을 눌러 트럭을 움직여요.',go:B=>mb(B,M,{goal:v}),
tips:['거꾸로 도는 길은 시간이 같아요. 서로 다른 길은 세 가지예요.','길마다 걸리는 시간을 더해 견주어 보세요.'],win:`${way(top)} 길이 ${v}분으로 가장 빨라요.`,star:m=>m===0,
how:[...Q.map((q,i)=>({t:`${['첫째','둘째','셋째'][i]} 길을 달려 봐요.`,f:[`${way(q)}`,`${eq(M,q)}(분)`],ask:{q:'이 길은 모두 몇 분이 걸릴까요?',a:cost(M,q),u:'분'},go:md(q)})),{t:'세 길 가운데 가장 짧은 길이 답이에요.',f:`가장 빠른 길: ${v}분`,go:md(top)}]}]}};

Object.assign(GAME,{'3-2':G32,'3-3':G33,'3-5':G35});
})();
