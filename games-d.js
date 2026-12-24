/* 미션 3-1(같은 색 공), 3-7(비둘기집), 3-10(양팔저울)의 놀이판과 단계, 풀이.
   바탕 그림과 조각은 characters/boards-d.js로 만든다. 책의 물음은 글자 그대로, 새 문제는 bank의 만들기를 쓴다. */
(()=>{
const won=n=>(n<0?'－':'')+Math.abs(n).toLocaleString('ko-KR'),sum=a=>a.reduce((x,y)=>x+y,0),img=k=>`<img src="board/d-${k}.webp" alt="" draggable="false">`;

/* 조각 층: 조각은 한 번 만들고 자리만 옮겨, 옮겨 가는 모습이 보인다 */
function layer(stg){const root=document.createElement('div');root.className='x-lay';stg.append(root);const M=new Map();let seen=null;
return{root,quiet(q){root.classList.toggle('x-now',!!q);root.style.setProperty('--x-t',(.5*PACE.v)+'s')},get:k=>M.get(k),
put(k,o){let e=M.get(k);const fresh=!e;if(fresh){e=document.createElement(o.tag||'div');if(o.tag==='button')e.type='button';M.set(k,e)}
const cls='x-p '+(o.cls||'');if(e._c!==cls){e.className=cls;e._c=cls}e.style.width=o.w+'px';e.style.height=o.h+'px';e.style.zIndex=o.z??1;if(e._h!==(o.html||'')){e.innerHTML=o.html||'';e._h=o.html||''}
if(o.label)e.setAttribute('aria-label',o.label);if(o.tag==='button')e.disabled=!!o.off;delete e.dataset.drop;for(const a in o.data||{})e.dataset[a]=o.data[a];e.onclick=o.on||null;e.onpointerdown=o.down||null;
const to=`translate(${o.x}px,${o.y}px) rotate(${o.r||0}deg)`;if(fresh){if(o.from){e.style.transform=`translate(${o.from[0]}px,${o.from[1]}px)`;root.append(e);e.getBoundingClientRect()}else{e.style.transform=to;root.append(e)}}e.style.transform=to;seen&&seen.add(k);return e},
draw(f){seen=new Set();f();for(const[k,e]of M)if(!seen.has(k)){e.remove();M.delete(k)}seen=null}}}

/* 끌어다 놓기. drop(놓인 조각의 data-drop, 끈 것) */
function dragger(el,drop){let d=null,skip=0;
const mv=e=>{if(!d)return;if(!d.g){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<8)return;const i=$('img',d.el)||d.el,q=i.getBoundingClientRect(),c=i.cloneNode(true);c.className='x-gh';c.style.cssText=`width:${q.width}px;height:${q.height}px`;d.w=q.width/2;d.h=q.height/2;document.body.append(c);d.g=c;d.el.classList.add('x-lift')}d.g.style.transform=`translate(${e.clientX-d.w}px,${e.clientY-d.h}px)`},
up=e=>{if(!d)return;const q=d;d=null;if(!q.g)return;q.g.remove();q.el.classList.remove('x-lift');skip=performance.now()+80;if(e.type==='pointercancel')return;const t=document.elementFromPoint(e.clientX,e.clientY),to=t&&t.closest('[data-drop]');if(to&&el.contains(to))drop(to.dataset.drop,q.what)};
addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up);
return{start:what=>e=>{d={what,x:e.clientX,y:e.clientY,el:e.currentTarget}},get dragged(){return performance.now()<skip},stop(){removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);d=null;$$('.x-gh').forEach(x=>x.remove())}}}
const btn=(L,k,x,y,w,text,on,o={})=>L.put(k,{tag:'button',x,y,w,h:o.h||36,cls:'x-b '+(o.cls||''),html:text,on,label:o.label,off:o.off,z:8});
const label=(L,k,x,y,w,text,o={})=>L.put(k,{x,y,w,h:o.h||24,cls:'x-tx '+(o.cls||''),html:text,z:o.z||6});

/* ---- 3-1: 주머니의 공 뽑기 ----
   S={R,B,w,f, mode:'draw'|'make', goal:'both'|'empty', deck, preset:['m','r','b'], T(맞춰야 하는 돈), check, quiet(돈 숨기기), ghost(빈 받침 수)} */
function ballBoard(el,g){let S,st,L,D,pairs,uid,sel,deck,ghost,hot,quietMoney;const api={};
const used=c=>sum(pairs.map(p=>p.t===c?2:p.t==='m'?1:0)),left=c=>(c==='r'?S.R:S.B)-used(c),total=()=>(S.R+S.B)/2,
money=()=>pairs.filter(p=>p.t!=='m').length*S.w-pairs.filter(p=>p.t==='m').length*(S.f||0),empty=()=>pairs.length===total();
const slot=i=>{const c=total()>16?11:8;return[200-c*33/2+(i%c)*33+1.5,6+Math.floor(i/c)*58]};
const pile=(c,j)=>[(c==='r'?10:214)+(j%8)*22,136+Math.floor(j/8)*25];
const draw=()=>L.draw(()=>{
for(let i=0;i<Math.max(ghost,0);i++){const[x,y]=slot(i);if(i>=pairs.length)L.put('g'+i,{x,y,w:30,h:53,cls:'x-gt',html:'',z:0})}
pairs.forEach((p,i)=>{const[x,y]=slot(i),make=S.mode==='make';L.put('t'+p.id,{tag:make?'button':'div',x,y,w:30,h:53,cls:'x-tray'+(hot&&hot.includes(p.t)?' wglow':''),html:img(p.t==='m'?'tray1':'tray2'),label:`${p.t==='m'?'서로 다른 색':p.t==='r'?'빨간색 두 개':'파란색 두 개'} 묶음${make?', 누르면 되돌려요':''}`,on:make?()=>back(i):null,z:2});
[p.t==='b'?'b':'r',p.t==='r'?'r':'b'].forEach((c,n)=>L.put('p'+p.id+n,{x:x+3,y:y+3+n*23,w:24,h:24,cls:'x-ball',html:img(c==='r'?'ball1':'ball2'),from:p.from&&p.from[n],z:3}))});
if(S.mode==='make'){for(const c of['r','b'])for(let j=0;j<left(c);j++){const[x,y]=pile(c,j);/* 낱개 공은 작아서 단추로 두지 않아요. 키보드와 큰 손가락은 아래 묶기 단추를 써요. */
L.put(c+j,{x,y,w:25,h:25,cls:'x-ball x-hit'+(sel===c&&j===left(c)-1?' x-sel':'')+(hot&&hot.includes(c==='r'?'R':'B')?' wglow':''),html:img(c==='r'?'ball1':'ball2'),label:c==='r'?'빨간 공':'파란 공',data:{drop:c},on:()=>tap(c),down:D.start(c),z:3})}
const two=(a,b)=>`<i class="x-dot ${a}"></i><i class="x-dot ${b}"></i>`;
btn(L,'brr',16,214,116,two('r','r')+'묶기',()=>add('r'),{label:'빨간 공 두 개 묶기',off:left('r')<2});btn(L,'brb',142,214,116,two('r','b')+'묶기',()=>add('m'),{label:'빨간 공과 파란 공 묶기',off:!left('r')||!left('b')});btn(L,'bbb',268,214,116,two('b','b')+'묶기',()=>add('b'),{label:'파란 공 두 개 묶기',off:left('b')<2});
btn(L,'re',12,258,82,'처음부터',()=>{reset()});if(S.check)btn(L,'ok',300,258,88,'확인',check,{cls:'x-go'})}
else{L.put('bag',{tag:'button',x:145,y:122,w:110,h:127,cls:'x-bag',html:img('bag'),label:'주머니에서 공 2개 뽑기',on:drawTwo,z:2});btn(L,'go',144,256,112,empty()?'다시 담기':'2개 뽑기',()=>empty()?reset():drawTwo(),{cls:'x-go'})}
if(!quietMoney){const x=S.mode==='make'?102:270;label(L,'m',x,S.mode==='make'?264:262,S.mode==='make'?190:118,`${S.f?'남은 상금':'상금'} <b>${won(money())}원</b>`,{cls:'x-sign'})}
if(S.mode==='draw')label(L,'n',12,262,118,`남은 공 <b>${S.R+S.B-2*pairs.length}개</b>`,{cls:'x-sign'})});
const push=(t,from)=>{pairs.push({id:uid++,t,from});};
const add=t=>{if(api.ready)return;if((t==='r'&&left('r')<2)||(t==='b'&&left('b')<2)||(t==='m'&&(!left('r')||!left('b'))))return;const at=(c,k)=>pile(c,Math.max(0,left(c)-k)),from=t==='m'?[at('r',1),at('b',1)]:[at(t,1),at(t,2)];sel='';snd('tap');push(t,from);draw();after()};
const tap=c=>{if(api.ready||D.dragged)return;if(!sel){sel=c;snd('tick');return draw()}const a=sel;sel='';add(a===c?c:'m')};
const back=i=>{if(api.ready)return;pairs.splice(i,1);snd('tick');draw()};
const reset=()=>{if(api.ready)return;pairs=[];sel='';deck=[...(S.deck||[])];snd('tick');draw()};
const drawTwo=()=>{if(api.ready||empty())return;const a=deck.shift(),b=deck.shift(),t=a===b?a:'m';push(t,[[188,130],[188,130]]);snd(t==='m'?'tick':'gem');draw();after()};
const after=()=>{if(S.goal==='both'&&pairs.some(p=>p.t==='m')&&pairs.some(p=>p.t!=='m')){api.ready=true;return g.good(0)}if(S.goal==='empty'&&empty()){api.ready=true;return g.good(0,money())}
if(S.mode==='draw')g.note(pairs[pairs.length-1].t==='m'?'서로 다른 색이에요. 상금은 없어요.':'같은 색이에요. 상금을 받아요.',pairs[pairs.length-1].t==='m'?'think':'joy');else if(empty()&&!S.check)g.note('주머니의 공을 모두 꺼냈어요.')};
const check=()=>{if(api.ready)return;if(!empty())return g.wrong('주머니가 빌 때까지 공을 모두 꺼내 보세요.');if(money()===S.T){api.ready=true;draw();return g.good(0)}g.wrong(money()>S.T?'남은 상금이 더 많아요. 서로 다른 색을 더 뽑아 보세요.':'남은 상금이 모자라요. 서로 다른 색을 덜 뽑아 보세요.')};
return give(api,{ready:false,get S(){return S},get money(){return money()},get pairs(){return pairs.map(p=>p.t)},add,drawTwo,
set(s){S=s;pairs=[];uid=0;sel='';ghost=0;hot=null;quietMoney=!!s.quiet;deck=[...(s.deck||[])];api.ready=false;D&&D.stop();D=dragger(el,(to,what)=>add(to===what?what:'m'));st&&st.stop();st=stage(el,'desk');L=layer(st.stg);L.quiet(1);(s.preset||[]).forEach(t=>push(t));draw();L.quiet(0)},
/* 풀이용: 한 번에 여러 묶음 */
async show(h,list,o={}){L.quiet(h.fast);hot=o.hot||null;if(o.ghost!==undefined)ghost=o.ghost;if(o.money!==undefined)quietMoney=!o.money;draw();for(const t of list||[]){const at=(c,k)=>pile(c,Math.max(0,left(c)-k));push(t,S.mode==='make'?t==='m'?[at('r',1),at('b',1)]:[at(t,1),at(t,2)]:[[188,130],[188,130]]);draw();await h.wait(list.length>6?170:420)}await h.wait(400)},
clear(){pairs=[];draw()},
solve(){if(S.goal==='both'){while(!api.ready&&!empty())drawTwo()}else if(S.goal==='empty'){while(!api.ready)drawTwo()}else if(S.check){pairs=[];const m=S.sol.m,r=(S.R-m)/2,b=(S.B-m)/2;for(let i=0;i<m;i++)push('m');for(let i=0;i<r;i++)push('r');for(let i=0;i<b;i++)push('b');draw();check()}},
reset,close(){D&&D.stop();st&&st.stop()}})}

/* ---- 3-7: 비둘기집 ----  S={n(집 수), total(비둘기 수), goal, names} */
function nestBoard(el,g){let S,st,L,D,cnt,hot,told;const api={};
const cols=()=>S.n>9?4:3,size=()=>cols()===4?[70,73]:[80,83],
pos=i=>{const c=cols(),r=Math.floor(i/c),[w,h]=size(),X=c===4?[44,116,188,260]:[62,154,246];return[X[i%c]-w/2,[102,196,290][r]-h]},
left=()=>S.total-sum(cnt);
const draw=()=>L.draw(()=>{const[w,h]=size();for(let i=0;i<S.n;i++){const[x,y]=pos(i),n=cnt[i],k=w/100;
L.put('h'+i,{tag:'button',x,y,w,h,cls:'x-house'+(hot&&hot.includes(i)?' wglow':''),html:img('house'+(Math.floor(i/cols())%3+1)),label:`${i+1}번 비둘기집, 비둘기 ${n}마리`,data:{drop:'h'+i},on:()=>D.dragged||put(i),z:2});
const fly=[318,104];
if(n>0)L.put('a'+i,{x:x+50*k-16*k,y:y+62*k-15*k,w:32*k,h:32*k,cls:'x-pc',html:img('peek'),from:fly,z:3});
for(let j=1;j<n;j++)L.put('d'+i+'-'+j,{x:x+w/2-19+(j-1)*9,y:y-13+(j-1)*2,w:40,h:34,cls:'x-pc',html:img('dove'),from:fly,z:3+j});
if(n>1)label(L,'c'+i,x+w-30,y+h-24,34,`${n}마리`,{cls:'x-badge',h:20,z:12});
if(S.names)label(L,'nm'+i,x+w/2-21,y+h-13,42,S.names[i],{cls:'x-name',h:15})}
const rest=left();if(rest>0)L.put('wait',{tag:'button',x:308,y:92,w:82,h:70,cls:'x-pc',html:img('dove'),label:'남은 비둘기, 집으로 끌어 놓아요',down:D.start('dove'),z:5});
if(!S.quiet){label(L,'left',302,168,94,`남은 비둘기<b>${rest}마리</b>`,{cls:'x-sign x-two',h:44})}
btn(L,'re',308,240,82,'처음부터',()=>reset())});
const put=i=>{if(api.ready)return;if(!left())return g.note('비둘기를 모두 넣었어요.');cnt[i]++;snd('tap');draw();
if(S.goal==='all'&&!left()){api.ready=true;return g.good(0)}if(cnt[i]>1&&!told){told=1;g.note('한 집에 2마리가 들어갔어요.')}};
const reset=()=>{if(api.ready)return;cnt=cnt.map(()=>0);told=0;snd('tick');draw()};
return give(api,{ready:false,get S(){return S},get cnt(){return cnt},put,
set(s){S=s;cnt=Array(s.n).fill(0);hot=null;told=0;api.ready=false;D&&D.stop();D=dragger(el,(to,what)=>to[0]==='h'&&put(+to.slice(1)));st&&st.stop();st=stage(el,'d-yard');L=layer(st.stg);L.quiet(1);(s.preset||[]).forEach((n,i)=>cnt[i]=n);draw();L.quiet(0)},
async fill(h,list,o={}){L.quiet(h.fast);hot=o.hot||null;draw();for(const i of list){cnt[i]++;draw();await h.wait(list.length>5?200:450)}await h.wait(500)},
solve(){let i=0;while(!api.ready&&left())put(i++%S.n)},reset,close(){D&&D.stop();st&&st.stop()}})}

/* ---- 3-7: 상자 속 양말 ----  S={colors:[색 번호], per(색마다 켤레 수), goal(켤레), random(골라 꺼내기 없음), seed, quiet} */
const SN=['주황색','노란색','파란색','초록색','보라색','분홍색'];
function sockBoard(el,g){let S,st,L,socks,pc,uid,rnd,tm=[],hot,counter;const api={};
const count=c=>socks.filter(s=>s.c===c).length,pairs=()=>pc;
const slotX=c=>{const n=S.colors.length;return 200-n*31+S.colors.indexOf(c)*62+7};
const draw=()=>L.draw(()=>{const busy=api.ready;
L.put('box',{tag:'button',x:10,y:8,w:118,h:94,cls:'x-chest',html:img('chest'),label:'눈 감고 양말 1개 꺼내기',on:()=>blind(),z:2});
btn(L,'blind',14,104,110,'눈 감고 1개',()=>blind(),{cls:S.random?'x-go':''});
if(!S.random){label(L,'pl',140,6,250,'색을 골라 꺼낼 수도 있어요',{cls:'x-small',h:18});S.colors.forEach((c,i)=>btn(L,'k'+c,146+(i%6)*40+(6-S.colors.length)*20,26,38,img('sock'+(c+1)),()=>take(c),{cls:'x-chip',h:44,label:SN[c]+' 양말 꺼내기'}))}
btn(L,'undo',146,80,108,'하나 되돌리기',()=>undo(),{off:!socks.length||busy,h:36});btn(L,'re',262,80,90,'처음부터',()=>reset(),{off:busy,h:36});
if(counter)label(L,'cnt',140,116,230,`꺼낸 양말 <b>${socks.length}개</b>`,{cls:'x-sign x-mid'});
S.colors.forEach(c=>L.put('s'+c,{x:slotX(c),y:146,w:48,h:61,cls:'x-slot',html:'',z:0}));
if(pc)label(L,'pt',12,206,60,'켤레',{cls:'x-small x-st',h:18});
for(const s of socks){let x,y,z=3;if(s.p===undefined){x=slotX(s.c)+(s.up?12:0);y=146+(s.up?-8:0);z=s.up?4:3}else{x=12+s.p*77+s.j*19;y=228+s.j*4;z=3+s.j}
L.put('sk'+s.id,{x,y,w:48,h:61,cls:'x-sock'+(hot&&hot.includes(s.p===undefined?'left':'p'+s.p)?' wglow':''),html:img('sock'+(s.c+1)),from:[45,30],z})}});
const match=()=>{let did=0;for(const c of S.colors){const a=socks.filter(s=>s.c===c&&s.p===undefined);if(a.length>=2){a[0].p=a[1].p=pc;a[0].j=0;a[1].j=1;pc++;did=1}}if(did){snd('gem');draw();if(S.goal&&pc>=S.goal&&!api.ready){api.ready=true;counter=true;draw();g.good(0,socks.length)}}};
const flush=()=>{tm.forEach(clearTimeout);tm=[];match()};
const take=(c,fast)=>{if(api.ready)return;if(tm.length)flush();if(api.ready)return;if(count(c)>=2*S.per)return g.note(`${SN[c]} 양말은 상자에 더 없어요.`,'think');if(pc>=5)return g.note('켤레를 둘 자리가 꽉 찼어요. 처음부터 눌러 주세요.');
const one=socks.some(s=>s.c===c&&s.p===undefined);socks.push({id:uid++,c,up:one});snd('tap');draw();if(one){if(fast||calm())match();else tm.push(setTimeout(()=>{tm=[];el.isConnected&&match()},520*Math.max(.1,PACE.v)))}};
const blind=()=>{const pool=S.colors.flatMap(c=>Array(Math.max(0,2*S.per-count(c))).fill(c));if(pool.length)take(pool[Math.floor(rnd()*pool.length)])};
const undo=()=>{if(api.ready||!socks.length)return;tm.forEach(clearTimeout);tm=[];const s=socks.pop();if(s.p!==undefined){const q=socks.find(o=>o.p===s.p);if(q){delete q.p;delete q.j}pc--;socks.forEach(o=>{if(o.p>s.p)o.p--})}snd('tick');draw()};
const reset=()=>{if(api.ready)return;tm.forEach(clearTimeout);tm=[];socks=[];pc=0;snd('tick');draw()};
return give(api,{ready:false,get S(){return S},get n(){return socks.length},get pairs(){return pc},take,blind,
set(s){tm.forEach(clearTimeout);tm=[];S=s;socks=[];pc=0;uid=0;hot=null;counter=!s.quiet;rnd=R0((s.seed||5)*13+3);rnd();api.ready=false;st&&st.stop();st=stage(el,'desk');L=layer(st.stg);L.quiet(1);draw();L.quiet(0)},
/* 풀이용: 색을 차례로 꺼낸다. 짝이 되면 켤레 자리로 옮긴다 */
async pull(h,list,o={}){L.quiet(h.fast);hot=o.hot||null;if(o.count!==undefined)counter=o.count;draw();for(const c of list){const one=socks.some(s=>s.c===c&&s.p===undefined);socks.push({id:uid++,c,up:one});draw();await h.wait(380);if(one){await h.wait(300);for(const d of S.colors){const a=socks.filter(s=>s.c===d&&s.p===undefined);if(a.length>=2){a[0].p=a[1].p=pc;a[0].j=0;a[1].j=1;pc++}}draw();await h.wait(600)}}await h.wait(300)},
solve(){let guard=0;for(const c of S.colors){take(c,1);if(api.ready)return}while(!api.ready&&guard++<40){take(S.colors[(guard-1)%S.colors.length],1)}},
reset,close(){tm.forEach(clearTimeout);st&&st.stop()}})}

/* ---- 3-10: 양팔저울 ----
   S={w:[추], L(한쪽 접시는 이보다 가벼워야), D(견디는 차이), mode:'step'|'free'|'cross'|'bundle', goal, sum(접시 무게 보이기), preset:{L,R}, ans, sol:{L,R}, plan:[[0|1,추]], T} */
function scaleBoard(el,g){let S,st,L,D,pan,cross,sel,ang,busy,tm,hot,sums;const api={};
const max=()=>Math.max(...S.w),bw=v=>18+20*v/max(),PV=[200,28],ARM=128;
const tot=()=>pan.map(sum),diff=()=>tot()[1]-tot()[0];
const tilt=()=>Math.max(-9,Math.min(9,diff()/(S.D||50)*9));
const hook=s=>{const a=ang*Math.PI/180,q=s?1:-1;return[PV[0]+q*ARM*Math.cos(a),PV[1]+9+q*ARM*Math.sin(a)]};
const rackX=i=>{const n=S.w.length,d=Math.min(39.6,396/n);return 200-n*d/2+i*d+(d-40)/2};
/* 접시 위의 자리: 한 줄에 셋씩, 뒤로 올라간다 */
const spot=(s,i,n)=>{const[x,y]=hook(s),r=Math.floor(i/3),m=Math.min(3,n-r*3),j=i%3;return[x+(j-(m-1)/2)*31+(r===1&&m===3?8:0),y+82+8-r*27]};
const wt=(v,onPan,cls,o)=>{const W=bw(v)*48/42,H=W*5/3;L.put('w'+v,{tag:'button',w:40,h:66,cls:'x-wt'+(onPan?' on':'')+cls,html:`<img src="board/d-wt.webp" alt="" draggable="false" style="width:${W}px;height:${H}px;left:${20-W/2}px;top:${50-H*75/80}px"><b style="top:${50-bw(v)*.62}px">${v}</b><small>${v} g</small>`,label:`추 ${v} g${onPan?', 접시 위':''}`,...o})};
const draw=()=>L.draw(()=>{
L.put('stand',{x:100,y:14,w:200,h:190,cls:'x-pc',html:img('stand'),z:0});
L.put('beam',{x:55,y:8,w:290,h:40,r:ang,cls:'x-pc x-beam'+(busy?' x-wob':''),html:img('beam'),z:1});
for(const s of[0,1]){const[x,y]=hook(s);L.put('pan'+s,{x:x-56,y:y-6,w:112,h:116,cls:'x-pc'+(hot&&hot.includes(s)?' wglow':''),html:img('pan'),z:2});
L.put('drop'+s,{tag:'button',x:x-52,y:y+26,w:104,h:88,cls:'x-drop',html:'',label:s?'오른쪽 접시':'왼쪽 접시',data:{drop:s},on:()=>sel!==null&&!D.dragged?put(s,sel):g.note('먼저 추를 눌러 골라요.'),z:3});
if(sums)label(L,'sum'+s,x-37,y+100,74,`${tot()[s]} g`,{cls:'x-sign x-mid'+(tot()[s]>=S.L?' x-bad':''),h:22,z:9})}
S.w.forEach((v,i)=>{const s=pan[0].includes(v)?0:pan[1].includes(v)?1:-1;
if(s<0)wt(v,0,(sel===v?' x-sel':'')+(cross.has(v)?' x-x':''),{x:rackX(i),y:233,z:6,on:()=>tap(v),down:S.mode==='cross'?null:D.start(v)});
else{const n=pan[s].length,k=pan[s].indexOf(v),[x,y]=spot(s,k,n);wt(v,1,'',{x:x-20,y:y-50,z:6-Math.floor(k/3),data:{drop:s},on:()=>sel!==null&&!D.dragged?put(s,sel):lift(s,v)})}});
if(S.mode!=='cross')btn(L,'undo',6,203,84,'하나 내리기',()=>undo(),{h:32,off:!hist.length});
btn(L,'re',S.mode==='cross'?6:96,203,72,'처음부터',()=>reset(),{h:32});
if(S.mode==='cross'||S.mode==='bundle')btn(L,'ok',318,203,76,'확인',check,{h:32,cls:'x-go'})});
let hist=[];
const tap=v=>{if(api.ready||busy||D.dragged)return;if(S.mode==='cross'){cross.has(v)?cross.delete(v):cross.add(v);snd('tap');return draw()}sel=sel===v?null:v;snd('tick');draw()};
const goalOK=()=>{const G=S.goal;if(!G||G==='fall')return 0;if(typeof G==='number')return pan[0].length+pan[1].length>=G;return G.L&&[0,1].every(s=>[...pan[s]].sort((a,b)=>a-b).join()===[...(s?G.R:G.L)].sort((a,b)=>a-b).join())};
const canMore=()=>{const t=tot();return S.w.filter(v=>!pan[0].includes(v)&&!pan[1].includes(v)).some(v=>[0,1].some(s=>t[s]+v<S.L&&Math.abs(t[s]+v-t[1-s])<=S.D))};
const put=(s,v)=>{if(api.ready||busy)return;if(pan[0].includes(v)||pan[1].includes(v))return;sel=null;const t=tot(),x=t[s]+v,d=Math.abs(x-t[1-s]);pan[s].push(v);hist.push([s,v]);ang=tilt();snd('clack');
if(S.mode==='step'){const heavy=x>=S.L,fall=d>S.D;if(heavy||fall){busy=true;ang=(s?1:-1)*(diff()*(s?1:-1)<0?-8:22);if(heavy&&!fall)ang=(s?1:-1)*16;draw();snd('door');tm=setTimeout(()=>{if(!el.isConnected)return;busy=false;pan[s].pop();hist.pop();ang=tilt();draw();
if(S.goal==='fall'&&fall){api.ready=true;return g.good(0)}g.wrong(fall?`차이가 ${S.D} g을 넘어서 저울이 쓰러졌어요. 다시 올려 볼까요?`:`한쪽 접시에는 ${S.L} g 미만까지만 올릴 수 있어요.`)},calm()?350:1200);return}}
draw();if(goalOK()){api.ready=true;return g.good(0)}if(S.mode==='step'&&typeof S.goal==='number'&&!canMore())g.note('더 올릴 수 있는 추가 없어요. 처음부터 다시 해 볼까요?','think')};
const lift=(s,v)=>{if(api.ready||busy||D.dragged)return;const last=hist[hist.length-1];if(S.mode==='step'&&(!last||last[1]!==v))return g.note('마지막에 올린 추부터 내릴 수 있어요.');if(S.preset&&[...(S.preset.L||[]),...(S.preset.R||[])].includes(v))return;pan[s].splice(pan[s].indexOf(v),1);hist=hist.filter(h=>h[1]!==v);ang=tilt();snd('tick');draw()};
const undo=()=>{if(api.ready||busy||!hist.length)return;const[s,v]=hist.pop();pan[s].splice(pan[s].indexOf(v),1);ang=tilt();snd('tick');draw()};
const reset=()=>{if(api.ready||busy)return;pan=[[...(S.preset&&S.preset.L||[])],[...(S.preset&&S.preset.R||[])]];hist=[];cross.clear();sel=null;ang=tilt();snd('tick');draw()};
const check=()=>{if(api.ready||busy)return;const win=()=>{api.ready=true;draw();g.good(0)};
if(S.mode==='cross'){if(!cross.size)return g.wrong('쓸 수 없는 추를 눌러 표시해 주세요.');if([...cross].sort((a,b)=>a-b).join()===S.ans.join())return win();return g.wrong(cross.size<S.ans.length?'아직 모자라요. 남은 추를 모두 더해도 400 g이 넘지 않는지 살펴보세요.':'다시 생각해 볼까요? 가벼운 추부터 더해 보면 도움이 돼요.')}
const t=tot(),n=pan[0].length+pan[1].length;
if(t[0]>=S.L||t[1]>=S.L)return g.wrong(`한쪽 접시가 ${S.L} g 이상이에요.`);if(n<S.T)return g.wrong('올릴 수 있는 추를 남김없이 묶어 보세요.');if(Math.abs(t[0]-t[1])>(S.equal?0:S.D))return g.wrong(S.equal?'양쪽 무게가 아직 똑같지 않아요.':`양쪽의 차이가 ${S.D} g을 넘어요.`);win()};
return give(api,{ready:false,get S(){return S},get pans(){return pan},get cross(){return cross},put,check,
set(s){clearTimeout(tm);S={L:200,D:50,mode:'step',...s};busy=false;sel=null;cross=new Set();hot=null;sums=!!S.sum;pan=[[...(S.preset&&S.preset.L||[])],[...(S.preset&&S.preset.R||[])]];hist=[];ang=0;api.ready=false;D&&D.stop();D=dragger(el,(to,v)=>put(+to,+v));st&&st.stop();st=stage(el,'d-lab');L=layer(st.stg);L.quiet(1);ang=tilt();draw();L.quiet(0)},
/* 풀이용: 조건과 상관없이 차례로 올린다 */
async place(h,list,o={}){L.quiet(h.fast);hot=o.hot||null;if(o.sum!==undefined)sums=o.sum;if(o.clear){pan=[[],[]];hist=[];cross.clear()}draw();for(const[s,v]of list){pan[s].push(v);hist.push([s,v]);ang=tilt();draw();await h.wait(620)}await h.wait(300)},
async strike(h,list){L.quiet(h.fast);for(const v of list){cross.add(v);draw();await h.wait(500)}},
solve(){const G=S.goal;if(S.mode==='cross'){cross=new Set(S.ans);draw();return check()}if(S.mode==='bundle'){pan=[[...S.sol.L],[...S.sol.R]];ang=tilt();draw();return check()}
if(G==='fall'){put(0,S.w[S.w.length-1]);return}if(typeof G==='number'){for(const[s,v]of S.plan){put(s,v)}return}
const q=G.order||[...G.L.map(v=>[0,v]),...G.R.map(v=>[1,v])];for(const[s,v]of q)put(s,v)},
undo,reset,close(){clearTimeout(tm);D&&D.stop();st&&st.stop()}})}

/* ======== 3-1 ======== */
const Q31='안이 보이지 않는 주머니에 빨간색 공 16개와 파란색 공 14개가 들어 있습니다. 주머니 안을 보지 않고 동시에 2개의 공을 뽑아 같은 색깔의 공이 나오면 상금으로 1,000원을 받을 수 있습니다. 한 번 뽑은 공은 다시 주머니에 넣지 않으며 주머니에 공이 하나도 없을 때까지 게임을 진행합니다.';
const B3={R:16,B:14,w:1000};
/* 새 문제의 조건 글: Q31에서 숫자만 바꾼다 */
const q31=({R,B,w})=>Q31.replace('16개',R+'개').replace('14개',B+'개').replace('1,000원',won(w)+'원');
/* 낮은 화면(휴대폰 가로)에서는 조건을 줄인 글로 */
const fit=(long,short)=>`<span class="x-long">${long}</span><span class="x-short">${short}</span>`;
const deckOf=(R,B,seed,head=[])=>{const r=R0(seed*7+11);r();const c={r:R,b:B};head.forEach(x=>c[x]--);const a=[...Array(c.r).fill('r'),...Array(c.b).fill('b')].map(x=>[r(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);return[...head,...a]};
const ob=B=>B.o(),go31=s=>B=>ob(B).set(s),rep=(t,n)=>Array(n).fill(t);
/* 책 해설의 순서: 같은 색 횟수 → 모두 몇 번 → 다른 색 → 남은 공 → 2개씩 */
const howPrize=({R,B,w,g:prize,e,m,r,b,P})=>[
{t:`상금은 같은 색이 나올 때만 ${won(w)}원씩이에요. ${won(prize)}원을 받으려면 같은 색이 몇 번 나와야 할까요?`,f:`같은 색: ${won(prize)}÷${won(w)}＝${e}(번)`,ask:{q:`${won(prize)}원은 ${won(w)}원을 몇 번 받은 것일까요?`,a:e,u:'번'},go:(B_,h)=>ob(B_).show(h,[],{ghost:0,money:0})},
{t:`공 ${R+B}개를 2개씩 뽑으면 모두 ${P}번 뽑아요.`,f:`뽑는 횟수: ${R+B}÷2＝${P}(번)`,ask:{q:`공 ${R+B}개를 2개씩 뽑으면 모두 몇 번 뽑을까요?`,a:P,u:'번'},go:(B_,h)=>ob(B_).show(h,[],{ghost:P})},
{t:`그러면 나머지 ${m}번은 서로 다른 색이에요. 먼저 그만큼 빨간 공과 파란 공을 하나씩 묶어요.`,f:`다른 색: ${P}－${e}＝${m}(번)`,ask:{q:'그중에서 서로 다른 색을 뽑는 것은 몇 번일까요?',a:m,u:'번'},go:(B_,h)=>ob(B_).show(h,rep('m',m))},
{t:`서로 다른 색에 빨간 공과 파란 공을 ${m}개씩 썼어요. 남은 공은 이만큼이에요.`,f:[`남은 빨간 공: ${R}－${m}＝${R-m}(개)`,`남은 파란 공: ${B}－${m}＝${B-m}(개)`],ask:{q:'남은 빨간색 공은 몇 개일까요?',a:R-m,u:'개'},go:(B_,h)=>ob(B_).show(h,[],{hot:['R','B']})},
{t:'남은 빨간 공을 2개씩 묶어요.',f:`빨간색 2개: ${R-m}÷2＝${r}(번)`,ask:{q:'빨간색 공 2개를 몇 번 뽑게 될까요?',a:r,u:'번'},go:(B_,h)=>ob(B_).show(h,rep('r',r))},
{t:`파란 공도 2개씩 묶으면 ${b}번이에요. 같은 색이 모두 ${e}번이라 상금이 ${won(prize)}원이 맞아요.`,f:[`파란색 2개: ${B-m}÷2＝${b}(번)`,`상금: (${r}＋${b})×${won(w)}＝${won(prize)}(원)`],go:(B_,h)=>ob(B_).show(h,rep('b',b),{money:1})}];
/* 돌려주는 돈이 있을 때: 모두 같은 색에서 시작해 다른 색 한 번에 줄어드는 돈을 센다 */
const howRefund=({R,B,w,f,g:prize,e,m,r,b,P},book)=>[
book?{t:'책처럼 다른 색을 8번 뽑아 보면, 같은 색 7번으로 7,000원을 받고 500×8＝4,000원을 돌려줘요.',f:'7,000－4,000＝3,000(원)',go:(B_,h)=>ob(B_).show(h,[...rep('r',4),...rep('b',3),...rep('m',8)],{money:1})}:
{t:`모두 같은 색으로 뽑았다고 생각해 봐요. ${P}번 모두 상금을 받아요.`,f:['모두 같은 색이면',`${P}×${won(w)}＝${won(P*w)}(원)`],ask:{q:`${P}번 모두 상금을 받으면 몇 원일까요?`,a:P*w,u:'원'},go:(B_,h)=>ob(B_).show(h,[],{ghost:P,money:0})},
{t:`다른 색이 한 번 늘면 상금 ${won(w)}원을 못 받고 ${won(f)}원을 돌려줘요.`,f:`한 번에: ${won(w)}＋${won(f)}＝${won(w+f)}(원)`,ask:{q:'다른 색이 한 번 늘 때마다 남는 돈은 몇 원씩 줄어들까요?',a:w+f,u:'원'},go:(B_,h)=>{ob(B_).clear();return ob(B_).show(h,[],{ghost:P,money:0})}},
{t:`${won(prize)}원이 남으려면 다른 색은 ${m}번이에요.`,f:[`차이: ${won(P*w)}－${won(prize)}＝${won(P*w-prize)}`,`다른 색: ${won(P*w-prize)}÷${won(w+f)}＝${m}(번)`],ask:{q:`${won(prize)}원이 남으려면 서로 다른 색을 몇 번 뽑아야 할까요?`,a:m,u:'번'},go:(B_,h)=>ob(B_).show(h,rep('m',m))},
{t:`남은 빨간 공 ${R-m}개를 2개씩 묶어요.`,f:`빨간색 2개: ${R-m}÷2＝${r}(번)`,ask:{q:'빨간색 공 2개는 몇 번 뽑게 될까요?',a:r,u:'번'},go:(B_,h)=>ob(B_).show(h,rep('r',r))},
{t:`파란 공 ${B-m}개는 ${b}번이에요. 그래서 ${won(prize)}원이 남아요.`,f:[`파란색 2개: ${B-m}÷2＝${b}(번)`,`${won(e*w)}－${won(m*f)}＝${won(prize)}(원)`],ask:{q:'파란색 공 2개는 몇 번 뽑게 될까요?',a:b,u:'번'},go:(B_,h)=>ob(B_).show(h,rep('b',b),{money:1})}];
const howMin=[
{t:'상금을 가장 적게 받으려면 서로 다른 색끼리 뽑아야 해요.',f:'다른 색끼리 → 상금 없음',go:(B,h)=>ob(B).show(h,['m','m','m'])},
{t:'파란 공이 다 떨어질 때까지 하나씩 짝지으면 남는 것은 빨간 공 2개예요.',f:['다른 색: 14번','남은 빨간 공: 16－14＝2(개)'],ask:{q:'빨간색과 파란색을 하나씩 뽑는 것은 몇 번까지 할 수 있을까요?',a:14,u:'번',tip:'파란 공은 14개예요.'},go:(B,h)=>ob(B).show(h,rep('m',11))},
{t:'남은 빨간 공 2개는 같은 색이니까 상금을 한 번 받아요.',f:'가장 적게: 1×1,000＝1,000(원)',go:(B,h)=>ob(B).show(h,['r'],{money:1})}];
const howMax=[
{t:'상금을 가장 많이 받으려면 같은 색끼리 뽑아야 해요. 빨간 공부터 2개씩 묶어요.',f:'빨간색 2개: 16÷2＝8(번)',ask:{q:'빨간색 공 2개씩은 몇 번 뽑을 수 있을까요?',a:8,u:'번'},go:(B,h)=>ob(B).show(h,rep('r',8))},
{t:'파란 공도 2개씩 묶어요.',f:'파란색 2개: 14÷2＝7(번)',ask:{q:'파란색 공 2개씩은 몇 번 뽑을 수 있을까요?',a:7,u:'번'},go:(B,h)=>ob(B).show(h,rep('b',7))},
{t:'15번 모두 상금을 받아요.',f:['모두: 8＋7＝15(번)','상금: 15×1,000＝15,000(원)'],go:(B,h)=>ob(B).show(h,[],{money:1,hot:['r','b']})}];
const make31=(o={})=>go31({...B3,mode:'make',...o});

/* ======== 3-7 ======== */
const nb=B=>B.n(),sb=B=>B.s(),nest=s=>B=>nb(B).set(s),socks=s=>B=>sb(B).set(s);
/* 가장 운이 나쁠 때: 색 하나씩 → 한 켤레 → 빼고 2개 더 → … */
const howSocks=(cols,k)=>{const c=cols.length,out=[
{t:`가장 운이 나쁠 때를 생각해요. 꺼내는 양말마다 색이 달라서 ${c}가지 색이 한 짝씩 나와요.`,f:`색이 모두 다르게: ${c}짝`,go:(B,h)=>sb(B).pull(h,cols,{count:false})},
{t:'하나를 더 꺼내면 어떤 색이든 이미 있는 색이에요. 첫 켤레가 생겨요.',f:`첫 켤레: ${c}＋1＝${c+1}(짝)`,ask:{q:'한 켤레가 반드시 생기려면 양말을 몇 개 꺼내야 할까요?',a:c+1,u:'개',tip:'색의 수보다 하나 더 많으면 돼요.'},go:(B,h)=>sb(B).pull(h,[cols[c-1]])}];
if(k>1){out.push({t:`짝을 맞춘 한 켤레를 따로 빼놓으면 양말 ${c-1}개가 남아요.`,f:`남은 양말: ${c+1}－2＝${c-1}(개)`,ask:{q:'짝을 맞춘 한 켤레를 빼면 양말은 몇 개가 남을까요?',a:c-1,u:'개'},go:(B,h)=>sb(B).pull(h,[],{hot:['left']})});
const used=cols[c-1];out.push({t:`상자에서 2개를 더 꺼내요. 운이 나빠도 ${c+1}개가 되어 한 켤레가 또 생겨요.`,f:`둘째 켤레: ${c-1}＋2＝${c+1}(개)`,ask:{q:'남은 양말에 2개를 더 꺼내면 모두 몇 개가 될까요?',a:c+1,u:'개'},go:(B,h)=>sb(B).pull(h,[used,cols[0]])});
let gone=cols[0];for(let i=3;i<=k;i++){const a=gone,d=cols[(i-2)%c];out.push({t:'또 한 켤레를 빼고 상자에서 2개를 더 꺼내요. 다시 한 켤레가 생겨요.',f:`${i}번째 켤레: ${c-1}＋2＝${c+1}(개)`,go:(B,h)=>sb(B).pull(h,[a,d])});gone=d}
const n=c+1+2*(k-1);out.push({t:`처음 ${c+1}개에 2개씩 ${k-1}번 더 꺼냈으니 모두 ${n}개예요.`,f:`모두: ${c+1}${'＋2'.repeat(k-1)}＝${n}(개)`,ask:{q:`${k}켤레를 만들려면 양말을 모두 몇 개 꺼내야 할까요?`,a:n,u:'개'},go:(B,h)=>sb(B).pull(h,[],{count:true,hot:Array.from({length:k},(_,i)=>'p'+i)})})}
else out[1].go=(B,h)=>sb(B).pull(h,[cols[c-1]],{count:true});
return out};
const howNest=p=>{const m=p.m,N=['학생','사람'].includes(p.c[1])?p.c[1]:'사람',idx=Array.from({length:m},(_,i)=>i),q=p.t?p.k-1:Math.floor(p.n/m);
const each=n=>Array(n).fill(idx).flat(),first={t:`${josa(p.c[0],'은','는')} ${m}가지예요. 비둘기집이 ${m}개 있다고 생각해요.`,f:`상자의 수: ${m}개`,ask:{q:`${p.c[0]}의 종류는 몇 가지일까요?`,a:m,u:'가지'},go:(B,h)=>nb(B).fill(h,[])};
if(p.t)return[first,{t:`가장 운이 나쁠 때는 모든 집에 ${p.k-1}명씩만 들어가요.`,f:`고르게: ${m}×${p.k-1}＝${m*(p.k-1)}(명)`,ask:{q:`집마다 ${p.k-1}명씩 들어가면 모두 몇 명일까요?`,a:m*(p.k-1),u:'명'},go:(B,h)=>nb(B).fill(h,each(p.k-1))},
{t:`한 명이 더 오면 어느 집에 들어가도 그 집이 ${p.k}명이 돼요.`,f:`${m*(p.k-1)}＋1＝${p.v}(명)`,ask:{q:`${p.k}명인 집이 반드시 생기려면 적어도 몇 명이어야 할까요?`,a:p.v,u:'명'},go:(B,h)=>nb(B).fill(h,[0],{hot:[0]})}];
return[first,{t:`${p.n}명을 ${m}개의 집에 고르게 나누면 한 집에 ${q}명씩 들어가고 ${p.n%m}명이 남아요.`,f:`${p.n}÷${m}＝${q} … ${p.n%m}`,ask:{q:`${p.n}명을 ${m}집에 고르게 나누면 한 집에 몇 명씩일까요?`,a:q,u:'명'},go:(B,h)=>nb(B).fill(h,each(q))},
{t:'남은 사람도 어느 집엔가 들어가야 하니까 한 명이 더 많은 집이 생겨요.',f:`적어도: ${q}＋1＝${p.v}(명)`,ask:{q:'적어도 몇 명은 같다고 할 수 있을까요?',a:p.v,u:'명'},go:(B,h)=>nb(B).fill(h,idx.slice(0,p.n%m),{hot:[0]})}]};

/* ======== 3-10 ======== */
const WT=[10,15,30,40,55,60,80,100,135,165],wb=B=>B.w(),scale=s=>B=>wb(B).set({w:WT,...s});
const COND='① 저울 한쪽 접시에 올려놓을 수 있는 최대 질량은 200 g 미만이다. ② 저울은 양쪽 접시의 질량 차이를 최대 50 g까지 견딜 수 있다. ③ 추는 한 개씩 올릴 수 있으며, 접시 및 저울의 질량은 무시한다.';
/* 책 133쪽 방법 1 */
const PLAN=[[0,30],[1,80],[0,100],[1,60],[0,55],[1,40],[1,15],[0,10]];
const step8=(a,b,o)=>(B,h)=>wb(B).place(h,PLAN.slice(a,b),{sum:true,...o});
const howBook=[
{t:'한쪽 접시는 200 g 미만이라 양쪽을 합해도 400 g이 안 돼요. 그래서 135 g과 165 g은 쓸 수 없어요.',f:['양쪽 합: 400 g 미만','가벼운 8개: 390 g'],ask:{q:'접시에 올릴 수 있는 추는 가장 많으면 몇 개일까요?',a:8,u:'개',tip:'가벼운 추부터 차례로 더해 400 g을 넘지 않게 세어 보세요.'},go:(B,h)=>wb(B).strike(h,[135,165])},
{t:'추는 한 개씩 올려요. 먼저 왼쪽에 30 g, 다음에 오른쪽에 80 g을 올려요.',f:['1번: 왼쪽 30 g','2번: 오른쪽 80 g'],ask:{q:'왼쪽 30 g, 오른쪽 80 g이면 차이는 몇 g일까요?',a:50,u:'g'},go:step8(0,2)},
{t:'왼쪽에 100 g, 오른쪽에 60 g을 올려요. 차이는 늘 50 g 안쪽이에요.',f:['왼쪽: 30＋100＝130(g)','오른쪽: 80＋60＝140(g)'],go:step8(2,4)},
{t:'왼쪽에 55 g, 오른쪽에 40 g을 올려요.',f:['왼쪽: 130＋55＝185(g)','오른쪽: 140＋40＝180(g)'],ask:{q:'왼쪽이 185 g일 때 오른쪽 140 g에 40 g을 올리면 몇 g일까요?',a:180,u:'g'},go:step8(4,6)},
{t:'오른쪽에 15 g, 왼쪽에 10 g을 올리면 양쪽이 똑같아져요.',f:['오른쪽: 180＋15＝195(g)','왼쪽: 185＋10＝195(g)'],go:step8(6,8)},
{t:'올린 횟수는 8번, 올린 추는 8개예요. 다른 차례로 올리는 방법도 있어요.',f:'8＋8＝16',ask:{q:'올린 횟수와 올린 추의 개수를 더하면 얼마일까요?',a:16},go:(B,h)=>wb(B).place(h,[],{hot:[0,1]})}];
const howCross=[
{t:'한쪽 접시는 200 g 미만이에요. 그래서 양쪽에 올린 추를 모두 더해도 400 g이 될 수 없어요.',f:'양쪽의 합: 400 g 미만',go:(B,h)=>wb(B).place(h,[],{hot:[0,1]})},
{t:'10개를 모두 더하면 690 g이고, 165 g을 빼도 525 g이에요. 둘 다 400 g이 넘어요.',f:['10개 모두: 690 g','165 g을 빼면: 525 g'],go:(B,h)=>wb(B).strike(h,[165])},
{t:'135 g까지 빼면 390 g이에요. 165 g과 135 g은 쓸 수 없어요.',f:'690－165－135＝390(g)',ask:{q:'165 g과 135 g을 뺀 8개의 무게를 더하면 몇 g일까요?',a:390,u:'g',tip:'525에서 135를 빼요.'},go:(B,h)=>wb(B).strike(h,[165,135])}];
const howBundle=[
{t:'쓸 수 있는 추 8개는 390 g이에요. 양쪽이 200 g 미만이려면 똑같이 나누어야 해요.',f:'390÷2＝195(g)',ask:{q:'390 g을 양쪽에 똑같이 나누면 한쪽은 몇 g일까요?',a:195,u:'g'},go:(B,h)=>{wb(B).place(h,[],{sum:true,clear:true});return Promise.resolve()}},
{t:'왼쪽에 10 g, 30 g, 55 g, 100 g을 묶으면 195 g이에요.',f:'왼쪽: 10＋30＋55＋100＝195',go:(B,h)=>wb(B).place(h,[[0,10],[0,30],[0,55],[0,100]],{sum:true})},
{t:'남은 15 g, 40 g, 60 g, 80 g은 오른쪽이에요. 다르게 묶는 방법도 있어요.',f:'오른쪽: 15＋40＋60＋80＝195',go:(B,h)=>wb(B).place(h,[[1,15],[1,40],[1,60],[1,80]],{sum:true})}];
/* 도전 */
/* 긴 덧셈식은 두 줄로 */
const adds=(a,head='',tail='')=>{const one=`${head}${a.join('＋')}＝${sum(a)}${tail}`;if(one.length<=25)return[one];const k=Math.ceil(a.length/2);return[head+a.slice(0,k).join('＋'),`＋${a.slice(k).join('＋')}＝${sum(a)}${tail}`]};
const howMany=p=>{const w=p.w,v=p.v,L=p.L,plan=p.step;const t=[0,1].map(s=>plan.filter(x=>x[0]===s).map(x=>x[1]));
return[{t:`한쪽 접시는 ${L} g 미만이에요. 그러면 양쪽을 합해도 ${2*L} g이 될 수 없어요.`,f:`양쪽의 합: ${2*L} g 미만`,ask:{q:'양쪽 접시에 올린 추의 합은 몇 g보다 가벼워야 할까요?',a:2*L,u:'g'},go:(B,h)=>wb(B).place(h,[],{hot:[0,1]})},
{t:`가벼운 추부터 ${v+1}개를 더하면 ${p.low} g이라 ${2*L} g이 넘어요. 많아야 ${v}개예요.`,f:adds(w.slice(0,v+1)),ask:{q:'올릴 수 있는 추는 가장 많으면 몇 개일까요?',a:v,u:'개',tip:'가벼운 추부터 더해 보세요.'},go:(B,h)=>wb(B).place(h,[],{hot:[0,1]})},
{t:`조건에 맞게 한 개씩 올리면 ${v}개를 모두 올릴 수 있어요.`,f:[...adds(t[0],'왼쪽: ','(g)'),...adds(t[1],'오른쪽: ','(g)')],go:(B,h)=>wb(B).place(h,plan,{sum:true,clear:true})},
{t:`${v}번 올려서 추 ${v}개를 썼어요.`,f:`${v}＋${v}＝${2*v}`,ask:{q:'올린 횟수와 추의 개수를 더하면 얼마일까요?',a:2*v},go:(B,h)=>wb(B).place(h,[],{hot:[0,1]})}]};
const howEqual=p=>{const{w,T,set}=p,big=set[set.length-1],other=w.filter(x=>!set.includes(x)),h2=T/2;
return[{t:'먼저 추를 모두 더해요.',f:adds(w),ask:{q:'추를 모두 더하면 몇 g일까요?',a:T,u:'g'},go:(B,h)=>wb(B).place(h,[],{clear:true,sum:true})},
{t:`양쪽이 똑같으려면 한쪽에 ${h2} g씩이에요.`,f:`${T}÷2＝${h2}(g)`,ask:{q:'한쪽 접시의 무게는 몇 g이어야 할까요?',a:h2,u:'g'},go:(B,h)=>wb(B).place(h,[],{hot:[0,1]})},
{t:`가장 무거운 ${big} g 추를 왼쪽에 놓고, 모자란 만큼을 채워요.`,f:`${h2}－${big}＝${h2-big}(g)`,ask:{q:`${big} g 추가 있는 접시에는 몇 g을 더 올려야 할까요?`,a:h2-big,u:'g'},go:(B,h)=>wb(B).place(h,[[0,big]],{sum:true,clear:true})},
{t:'그 무게가 되는 추를 함께 올리고, 남은 추는 모두 반대쪽에 올려요.',f:[...adds(set),...adds(other)],go:(B,h)=>wb(B).place(h,[...set.slice(0,-1).map(v=>[0,v]),...other.map(v=>[1,v])],{sum:true})}]};

/* ======== 새 문제 twin(n): 책과 같은 물음, 다른 숫자. 0~2는 정해 둔 세 문제 ======== */
const ye=n=>[2,4,5,9].includes(n%10)?'예요':'이에요';
/* 3-1: [빨강, 파랑, 상금, 돌려주는 돈, 첫 물음의 다른 색 횟수, 둘째 물음의 다른 색 횟수] */
const TW31=[[20,14,1000,500,8,4],[19,13,2000,1000,9,5],[14,22,3000,1000,10,6]];
const pick31=n=>{if(n<TW31.length)return TW31[n];for(let i=0;;i++){const r=R0(n*131+i*17+3);r();const int=(a,b)=>a+Math.floor(r()*(b-a+1)),R=int(11,22),B=int(11,22),w=1000*int(1,3),f=w>1000?1000:500,M=Math.min(R,B),m=int(3,M-2),m2=m-2*int(1,2),P=(R+B)/2;
if(R!==B&&(R+B)%2===0&&!(R===16&&B===14)&&m2>0&&(R-m)%2===0&&(P-m)*w-m*f>0&&P-m2>0)return[R,B,w,f,m,m2]}};
const nums31=(R,B,w,m,f=0)=>{const P=(R+B)/2,e=P-m;return{R,B,w,f,P,m,e,r:(R-m)/2,b:(B-m)/2,g:e*w-m*f}};
/* 책 97쪽의 길: 앞 문제의 다른 색 횟수에서 남는 돈을 구하고, 모자란 만큼 다른 색을 줄인다 */
const howBack=(a,q)=>{const step=q.w+q.f,net=a.e*q.w-a.m*q.f,k=a.m-q.m;return[
{t:`앞 문제처럼 다른 색을 ${a.m}번 뽑아 보면, 같은 색 ${a.e}번으로 ${won(a.e*q.w)}원을 받고 ${won(q.f)}×${a.m}＝${won(a.m*q.f)}원을 돌려줘요.`,f:`${won(a.e*q.w)}－${won(a.m*q.f)}＝${won(net)}(원)`,go:(B,h)=>{ob(B).clear();return ob(B).show(h,[...rep('r',a.r),...rep('b',a.b),...rep('m',a.m)],{money:1})}},
{t:`다른 색을 한 번 줄이면 상금 ${won(q.w)}원을 더 받고 ${won(q.f)}원을 덜 돌려줘요.`,f:`한 번: ${won(q.w)}＋${won(q.f)}＝${won(step)}`,ask:{q:'다른 색을 한 번 줄일 때마다 남는 돈은 몇 원씩 늘어날까요?',a:step,u:'원'},go:(B,h)=>{ob(B).clear();return ob(B).show(h,[],{ghost:q.P,money:0})}},
{t:`${won(q.g)}원이 남으려면 다른 색을 ${k}번 줄여야 해요.`,f:[`차이: ${won(q.g)}－${won(net)}＝${won(q.g-net)}`,`줄일 횟수: ${won(q.g-net)}÷${won(step)}＝${k}(번)`],ask:{q:`${won(q.g)}원이 남으려면 다른 색을 몇 번 줄여야 할까요?`,a:k,u:'번',tip:'모자란 돈을 한 번에 늘어나는 돈으로 나누어요.'},go:(B,h)=>ob(B).show(h,[],{ghost:q.P,money:0})},
{t:`그러면 다른 색은 ${q.m}번이에요. 그만큼 빨간 공과 파란 공을 하나씩 묶어요.`,f:`다른 색: ${a.m}－${k}＝${q.m}(번)`,ask:{q:'다른 색은 몇 번 뽑아야 할까요?',a:q.m,u:'번'},go:(B,h)=>{ob(B).clear();return ob(B).show(h,rep('m',q.m))}},
{t:`남은 빨간 공 ${q.R-q.m}개를 2개씩 묶어요.`,f:`빨간색 2개: ${q.R-q.m}÷2＝${q.r}(번)`,ask:{q:'빨간색 공 2개는 몇 번 뽑게 될까요?',a:q.r,u:'번'},go:(B,h)=>ob(B).show(h,rep('r',q.r))},
{t:`파란 공 ${q.B-q.m}개는 ${q.b}번이에요. 그래서 ${won(q.g)}원이 남아요.`,f:[`파란색 2개: ${q.B-q.m}÷2＝${q.b}(번)`,`${won(q.e*q.w)}－${won(q.m*q.f)}＝${won(q.g)}(원)`],ask:{q:'파란색 공 2개는 몇 번 뽑게 될까요?',a:q.b,u:'번'},go:(B,h)=>ob(B).show(h,rep('b',q.b),{money:1})}]};
const twin31=n=>{const[R,B,w,f,m,m2]=pick31(n),a=nums31(R,B,w,m),q=nums31(R,B,w,m2,f),set=o=>go31({R,B,w,mode:'make',...o});
return[{d:{p:a},q:`이 게임으로 ${won(a.g)}원의 상금을 받았습니다. 빨간색 공 2개를 몇 번 뽑았을까요?`,sub:fit(q31({R,B,w}),`빨간색 공 ${R}개, 파란색 공 ${B}개를 2개씩 모두 뽑아요. 같은 색이면 ${won(w)}원을 받아요.`),src:NEW,kind:'num',a:a.r,u:'번',go:set({}),
tips:['공을 모두 꺼냈을 때 받을 수 있는 상금의 최소 금액과 최대 금액을 구해 보세요.',`공을 모두 뽑으면 ${a.P}번이에요. ${won(a.g)}원이면 같은 색은 몇 번일까요?`,'서로 다른 색을 한 번 뽑으면 빨간 공과 파란 공이 하나씩 없어져요.','다른 색을 뽑은 다음 남은 공을 색깔끼리 2개씩 묶어 보세요.'],
win:`같은 색 ${a.e}번, 다른 색 ${a.m}번이에요. 남은 빨간 공 ${R-m}개로 빨간색 2개를 ${a.r}번 뽑았어요.`,how:howPrize(a)},
{d:{p:q,first:a},q:`만약 이 게임에서 다른 색깔의 공을 뽑은 횟수만큼 상금에서 ${won(f)}원씩 돌려주어야 한다면 게임에서 ${won(q.g)}원의 상금을 받았을 때 빨간색 공 2개와 파란색 공 2개를 각각 몇 번씩 뽑았을까요?`,sub:`빨간색 공 ${R}개, 파란색 공 ${B}개이고, 같은 색이면 ${won(w)}원이에요.`,src:NEW,bub:`공을 모두 짝지어 ${won(q.g)}원이 남게 만든 다음 확인을 눌러요.`,kind:'do',go:set({f,T:q.g,check:1,sol:{m:m2}}),
tips:[`다른 색을 ${m}번 뽑으면 얼마가 남는지부터 살펴보세요.`,'다른 색이 적을수록 남는 상금이 많아져요.',`다른 색을 한 번 줄일 때마다 ${won(w+f)}원씩 늘어나요.`],
win:`다른 색 ${q.m}번, 빨간색 2개 ${q.r}번, 파란색 2개 ${q.b}번이에요. ${won(q.e*w)}－${won(q.m*f)}＝${won(q.g)}(원)`,how:howBack(a,q)}]};

/* 3-7: [색의 수, 켤레 수]. 가짓수가 정해져 있어 돌아가며 낸다 */
const TW37=[[5,4],[3,3],[6,4],[4,3],[5,2],[3,4],[6,2],[4,4],[5,3],[3,2],[4,2]],CNT={2:'두',3:'세',4:'네'};
const twin37=n=>{const[c,k]=TW37[n%TW37.length],cols=Array.from({length:c},(_,i)=>i),v=c+1+2*(k-1);
return[{d:{c,k},q:`상자에 서로 다른 ${c}가지 색깔의 양말이 20켤레씩 섞여 있습니다. 양말을 보지 않고 1개씩 꺼낼 때, 색이 같은 두 짝을 한 켤레로 하여 ${CNT[k]} 켤레(색은 서로 달라도 돼요)를 만들려면 최소한 몇 개를 꺼내야 할까요?`,src:NEW,bub:'비둘기집 원리를 이용해 보세요.',kind:'num',a:v,u:'개',after:1,go:socks({colors:cols,per:20}),
tips:['먼저 한 켤레가 반드시 생기려면 몇 개가 필요할지 생각해요.','짝을 맞춘 한 켤레를 빼놓으면 몇 개가 남을까요?','남은 양말에 2개를 더 꺼낼 때마다 한 켤레가 또 생겨요.'],
win:`${c+1}개면 한 켤레, 빼놓고 2개씩 ${k-1}번 더 꺼내면 ${c+1}${'＋2'.repeat(k-1)}＝${v}(개)예요.`,how:howSocks(cols,k)}]};

/* 3-10: {추, 한쪽의 한계 L, 견디는 차이 D, 올릴 수 있는 개수 v} */
const TW310=[{w:[10,20,25,45,50,65,75,115,140],L:150,D:40,v:7},{w:[10,25,35,40,55,65,95,110],L:120,D:40,v:6},{w:[10,15,25,35,50,65,80,95,115,180],L:250,D:60,v:9}];
/* 가벼운 v개를 한 개씩 올리는 차례. 가벼운 접시부터, 무거운 추부터 찾아본다 */
const order=(w,L,D)=>{const seen=new Set();const go=(left,A,B,plan)=>{const d=plan.filter(x=>!x[0]).length*2-plan.length;if(Math.abs(d)>1)return null;/* 양쪽의 추 수는 하나 넘게 벌어지지 않게 */if(!left.length)return plan;const key=left.join()+'/'+A+'/'+(plan.length===1?plan[0][0]:'')+'/'+d;if(seen.has(key))return null;seen.add(key);for(const s of A<=B?[0,1]:[1,0])for(let i=left.length-1;i>=0;i--){const x=left[i],X=A+(s?0:x),Y=B+(s?x:0);if(X<L&&Y<L&&Math.abs(X-Y)<=D&&!(plan.length===1&&plan[0][0]===s)){const r=go(left.filter((_,j)=>j!==i),X,Y,[...plan,[s,x]]);if(r)return r}}return null};return go(w,0,0,[])};
const pick310=n=>{if(n<TW310.length){const p=TW310[n];return{...p,plan:order(p.w.slice(0,p.v),p.L,p.D)}}
for(let i=0;;i++){const r=R0(n*977+i*13+7);r();const one=a=>a[Math.floor(r()*a.length)],L=one([120,150,200]),D=one([30,40,50]),v=one([6,7]),all=Array.from({length:L/5-2},(_,j)=>10+5*j),w=all.map(x=>[r(),x]).sort((a,b)=>a[0]-b[0]).slice(0,v+2).map(x=>x[1]).sort((a,b)=>a-b),low=sum(w.slice(0,v));
if(!(L===200&&D===50)&&low===2*L-10&&low-w[v-1]+w[v]>2*L-10){const plan=order(w.slice(0,v),L,D);if(plan)return{w,L,D,v,plan}}}};
const SIDE=['왼쪽','오른쪽'];
const howTwin=({w,L,D,v,plan})=>{const low=sum(w.slice(0,v)),heavy=w.slice(v),cut=v>6?[0,2,4,6,v]:[0,2,4,6],tot=a=>[0,1].map(s=>sum(plan.slice(0,a).filter(x=>x[0]===s).map(x=>x[1])));
const chunk=(a,b,n)=>{const part=plan.slice(a,b),was=tot(a),now=tot(b),end=b===v&&now[0]===now[1],o={t:part.map(([s,x])=>`${SIDE[s]}에 ${x} g`).join(', ')+'을 올려요.',go:(B,h)=>wb(B).place(h,part,{sum:true})};
if(!n){o.t='추는 한 개씩 올려요. 먼저 '+part.map(([s,x])=>`${SIDE[s]}에 ${x} g`).join(', 다음에 ')+'을 올려요.';o.f=part.map(([s,x],i)=>`${i+1}번: ${SIDE[s]} ${x} g`);o.go=(B,h)=>wb(B).place(h,part,{sum:true,clear:true});o.ask={q:`${SIDE[0]} ${now[0]} g, ${SIDE[1]} ${now[1]} g이면 차이는 몇 g일까요?`,a:Math.abs(now[0]-now[1]),u:'g'}}
else{o.f=[0,1].filter(s=>was[s]!==now[s]).map(s=>`${SIDE[s]}: ${[...(was[s]?[was[s]]:[]),...part.filter(x=>x[0]===s).map(x=>x[1])].join('＋')}${was[s]||part.filter(x=>x[0]===s).length>1?'＝'+now[s]+'(g)':' g'}`);
if(end)o.t+=' 양쪽이 똑같아져요.';else if(n===1)o.t+=` 차이는 늘 ${D} g 안쪽이에요.`;
if(n===2){const[s,x]=part[part.length-1];o.ask={q:`${SIDE[s]} ${now[s]-x} g에 ${x} g을 더 올리면 몇 g일까요?`,a:now[s],u:'g'}}}return o};
return[{t:`한쪽 접시는 ${L} g 미만이라 양쪽을 합해도 ${2*L} g이 안 돼요. 그래서 ${heavy.map(x=>x+' g').join('과 ')}은 쓸 수 없어요.`,f:[`양쪽 합: ${2*L} g 미만`,`가벼운 ${v}개: ${low} g`],ask:{q:'접시에 올릴 수 있는 추는 가장 많으면 몇 개일까요?',a:v,u:'개',tip:`가벼운 추부터 차례로 더해 ${2*L} g을 넘지 않게 세어 보세요.`},go:(B,h)=>wb(B).strike(h,heavy)},
...cut.slice(1).map((b,i)=>chunk(cut[i],b,i)),
{t:`올린 횟수는 ${v}번, 올린 추는 ${v}개예요. 다른 차례로 올리는 방법도 있어요.`,f:`${v}＋${v}＝${2*v}`,ask:{q:'올린 횟수와 올린 추의 개수를 더하면 얼마일까요?',a:2*v},go:(B,h)=>wb(B).place(h,[],{hot:[0,1]})}]};
const twin310=n=>{const p=pick310(n),{w,L,D,v}=p;
return[{d:{p},q:'양팔저울이 쓰러지지 않게 최소 횟수로 최대한 많은 추를 접시에 올릴 수 있는 방법을 찾으려고 합니다. 최소 횟수와 사용한 추의 최대 개수의 합은 얼마일까요?',sub:fit(`① 저울 한쪽 접시에 올려놓을 수 있는 최대 질량은 ${L} g 미만이다. ② 저울은 양쪽 접시의 질량 차이를 최대 ${D} g까지 견딜 수 있다. ③ 추는 한 개씩 올릴 수 있으며, 접시 및 저울의 질량은 무시한다.`,`한쪽은 ${L} g 미만, 차이는 ${D} g까지예요. 추는 한 개씩 올려요.`),src:NEW,kind:'num',a:2*v,after:1,go:B=>wb(B).set({w,L,D}),
tips:[`조건에 맞춰 최대한 많은 추를 접시에 올릴 때 ${w.length}개의 추 중 사용할 수 없는 추를 찾아보세요.`,`양쪽 접시를 합하면 ${2*L} g을 넘을 수 없어요.`,'가벼운 추부터 더해 몇 개까지 올릴 수 있는지 세어 보세요.','한 번에 한 개씩 올리니까 올리는 횟수는 추의 개수와 같아요.'],
win:`추 ${v}개를 ${v}번 만에 올려요. ${v}＋${v}＝${2*v}${ye(2*v)}.`,how:howTwin(p)}]};

/* ======== 단계 ======== */
const NB=(extra={})=>({n:9,total:10,...extra}),NAMES={태어난요일:['일','월','화','수','목','금','토']};
Object.assign(GAME,{
'3-1':{board:multi({o:ballBoard}),
twin:twin31,
idea:()=>[{q:'주머니에서 공을 2개씩 뽑아 보세요. 같은 색이 나올 때와 다른 색이 나올 때를 모두 살펴봐요.',src:'책 94쪽',kind:'do',say:'주머니를 눌러 2개씩 뽑아요.',go:go31({...B3,mode:'draw',goal:'both',deck:deckOf(16,14,3,['r','b','r','r'])}),tips:['주머니나 뽑기 단추를 눌러요.','같은 색이 한 번, 다른 색이 한 번 나올 때까지 뽑아 보세요.','빨간 공끼리나 파란 공끼리 나오면 같은 색이에요.'],win:'같은 색이 나오면 상금 1,000원을 받아요. 뽑은 공은 다시 주머니에 넣지 않아요.',
how:[{t:'서로 다른 색이 나오면 상금이 없어요.',f:'빨강과 파랑 → 0원',go:(B,h)=>ob(B).show(h,['m'],{money:1})},{t:'같은 색이 나오면 상금 1,000원을 받아요.',f:'빨강과 빨강 → 1,000원',go:(B,h)=>ob(B).show(h,['r'],{money:1})}]},
{q:'빨간색 공 16개와 파란색 공 14개를 2개씩 뽑으면 모두 몇 번 뽑을 수 있을까요?',src:'책 96쪽',kind:'num',a:15,u:'번',go:make31({quiet:1}),tips:['공이 모두 몇 개인지 먼저 세어 보세요.','한 번에 2개씩 없어져요.','30개를 2개씩 묶어 보세요.'],win:'공 30개를 2개씩 뽑으니까 30÷2＝15(번)이에요.',
how:[{t:'빨간 공 16개와 파란 공 14개를 합하면 30개예요.',f:'모든 공: 16＋14＝30(개)',go:(B,h)=>ob(B).show(h,[],{hot:['R','B']})},{t:'한 번에 2개씩 꺼내니까 15번 뽑으면 주머니가 비어요.',f:'뽑는 횟수: 30÷2＝15(번)',go:(B,h)=>ob(B).show(h,[...rep('m',14),'r'])}]},
{q:'같은 색을 2번, 서로 다른 색을 3번 뽑았어요. 받은 상금은 모두 몇 원일까요?',src:NEW,kind:'num',a:2000,len:5,u:'원',go:make31({preset:['r','m','m','b','m'],quiet:1}),tips:['상금을 받는 묶음만 골라 보세요.','보라색 받침이 같은 색 묶음이에요.','1,000원씩 두 번 받아요.'],win:'같은 색 2번에만 상금이 있어서 2×1,000＝2,000(원)이에요.',
how:[{t:'서로 다른 색 3번은 상금이 없어요.',f:'다른 색 3번 → 0원',go:(B,h)=>ob(B).show(h,[],{hot:['m']})},{t:'같은 색 2번에서 1,000원씩 받아요.',f:'상금: 2×1,000＝2,000(원)',go:(B,h)=>ob(B).show(h,[],{hot:['r','b'],money:1})}]}],
hint:()=>[{q:'이 게임에서 받을 수 있는 상금의 최소 금액은 얼마일까요?',sub:'주머니에 빨간색 공 16개와 파란색 공 14개가 들어 있습니다. 한 번에 공을 2개씩 뽑으므로 총 15번 공을 뽑을 수 있습니다.',src:'책 96쪽 Q1',kind:'num',a:1000,len:5,u:'원',go:make31(),tips:['상금이 적으려면 같은 색을 되도록 뽑지 않아야 해요.','빨간색과 파란색을 하나씩 짝지어 보세요. 몇 번까지 될까요?','파란 공이 다 떨어지면 빨간 공만 남아요. 몇 개가 남을까요?'],win:'다른 색을 14번 뽑고 남은 빨간 공 2개를 뽑으면 상금은 1,000원이에요.',how:howMin},
{q:'이 게임을 해서 받을 수 있는 상금의 최대 금액은 얼마일까요?',sub:'주머니에 빨간색 공 16개와 파란색 공 14개가 들어 있습니다. 한 번에 공을 2개씩 뽑으므로 총 15번 공을 뽑을 수 있습니다.',src:'책 96쪽 Q2',kind:'num',a:15000,len:5,u:'원',go:make31(),tips:['상금이 많으려면 같은 색끼리 뽑아야 해요.','빨간 공끼리, 파란 공끼리 묶어 보세요.','빨간색은 몇 번, 파란색은 몇 번 묶을 수 있는지 세어 보세요.'],win:'빨간색 2개를 8번, 파란색 2개를 7번 뽑으면 15번 모두 상금이라 15,000원이에요.',how:howMax}],
book:()=>[{q:'이 게임으로 7,000원의 상금을 받았습니다. 빨간색 공 2개를 몇 번 뽑았을까요?',sub:fit(Q31,'빨간색 공 16개, 파란색 공 14개를 2개씩 모두 뽑아요. 같은 색이면 1,000원을 받아요.'),src:'책 95쪽',kind:'num',a:4,u:'번',go:make31(),tips:['공을 모두 꺼냈을 때 받을 수 있는 상금의 최소 금액과 최대 금액을 구해 보세요.','공을 모두 뽑으면 15번이에요. 7,000원이면 같은 색은 몇 번일까요?','서로 다른 색을 한 번 뽑으면 빨간 공과 파란 공이 하나씩 없어져요.','다른 색을 뽑은 다음 남은 공을 색깔끼리 2개씩 묶어 보세요.'],win:'같은 색 7번, 다른 색 8번이에요. 남은 빨간 공 8개로 빨간색 2개를 4번 뽑았어요.',how:howPrize({R:16,B:14,w:1000,g:7000,e:7,m:8,r:4,b:3,P:15})},
{q:'만약 이 게임에서 다른 색깔의 공을 뽑은 횟수만큼 상금에서 500원씩 돌려주어야 한다면 게임에서 6,000원의 상금을 받았을 때 빨간색 공 2개와 파란색 공 2개를 각각 몇 번씩 뽑았을까요?',src:'책 97쪽',bub:'공을 모두 짝지어 6,000원이 남게 만든 다음 확인을 눌러요.',kind:'do',go:make31({f:500,T:6000,check:1,sol:{m:6}}),tips:['다른 색을 8번 뽑으면 얼마가 남는지부터 살펴보세요.','다른 색이 적을수록 남는 상금이 많아져요.','다른 색을 한 번 줄일 때마다 1,500원씩 늘어나요.'],win:'다른 색 6번, 빨간색 2개 5번, 파란색 2개 4번이에요. 9,000－3,000＝6,000(원)',how:howRefund({R:16,B:14,w:1000,f:500,g:6000,e:9,m:6,r:5,b:4,P:15},1)}],
hard:s=>{const p=deal('3-1',1,s),q=deal('3-1',2,s+1,x=>x.r>0&&x.b>0);const tx=x=>`빨간색 공 ${x.R}개와 파란색 공 ${x.B}개가 있습니다. 색이 같으면 ${won(x.w)}원을 받`;
return[{d:{p},q:`${tx(p)}습니다. 2개씩 모두 꺼내 상금을 ${won(p.g)}원 받았다면 빨간색 공 2개를 몇 번 꺼냈을까요?`,src:NEW,kind:'num',a:p.r,u:'번',go:go31({R:p.R,B:p.B,w:p.w,mode:'make'}),tips:['모두 몇 번 꺼내는지부터 구해요.','상금을 보면 같은 색이 몇 번인지 알 수 있어요.','다른 색을 뺀 뒤 남은 빨간 공을 2개씩 묶어요.'],win:`같은 색 ${p.e}번, 다른 색 ${p.m}번이라 빨간색 2개는 (${p.R}－${p.m})÷2＝${p.r}(번)이에요.`,how:howPrize(p)},
{d:{p:q},q:`${tx(q)}고, 색이 다르면 ${won(q.f)}원을 돌려줍니다. 마지막에 ${won(q.g)}원이 남게 공을 모두 짝지어 보세요.`,src:NEW,kind:'do',go:go31({R:q.R,B:q.B,w:q.w,f:q.f,T:q.g,check:1,mode:'make',sol:{m:q.m}}),tips:['모두 같은 색이면 얼마인지부터 구해요.','다른 색이 한 번 늘면 얼마가 줄어드는지 살펴보세요.','줄어든 돈을 한 번에 줄어드는 돈으로 나누어요.'],win:`다른 색 ${q.m}번, 빨간색 2개 ${q.r}번, 파란색 2개 ${q.b}번이에요.`,how:howRefund(q)}]},
play:s=>{const p=deal('3-1',0,s,x=>x.R<=12&&x.B<=12),deck=deckOf(p.R,p.B,s);let got=0;for(let i=0;i<deck.length;i+=2)got+=deck[i]===deck[i+1];
return[{d:{p,deck},q:`빨간색 공 ${p.R}개, 파란색 공 ${p.B}개가 든 주머니예요. 같은 색이면 ${won(p.w)}원! 주머니가 빌 때까지 뽑아 보세요.`,src:NEW,kind:'do',say:'주머니를 눌러 2개씩 뽑아요.',go:go31({R:p.R,B:p.B,w:p.w,mode:'draw',goal:'empty',deck}),tips:['주머니를 누르면 공이 2개 나와요.','남은 공이 0개가 될 때까지 뽑아요.','뽑기 전에 상금이 얼마쯤일지 어림해 보세요.'],win:`상금 ${won(got*p.w)}원을 받았어요. 가장 적게는 ${won(p.lo*p.w)}원, 가장 많게는 ${won(p.hi*p.w)}원까지 받을 수 있어요.`,
how:[{t:'가장 운이 나쁘면 서로 다른 색끼리 계속 나와요.',f:`가장 적게: ${won(p.lo*p.w)}원`,go:(B,h)=>{ob(B).clear();const k=Math.min(p.R,p.B);return ob(B).show(h,[...rep('m',k),...rep(p.R>p.B?'r':'b',p.lo)],{money:1})}},{t:'가장 운이 좋으면 같은 색끼리 계속 나와요.',f:`가장 많게: ${won(p.hi*p.w)}원`,go:(B,h)=>{ob(B).clear();const r=p.R>>1,b=p.B>>1;return ob(B).show(h,[...rep('r',r),...rep('b',b),...(p.R%2?['m']:[])],{money:1})}}]}]}},

'3-7':{board:multi({n:nestBoard,s:sockBoard}),
twin:twin37,
idea:()=>[{q:'비둘기 10마리를 9개의 비둘기집에 모두 넣어 보세요. 한 집에 한 마리씩만 넣을 수 있을까요?',src:'책 118쪽',kind:'do',say:'비둘기집을 누르거나 비둘기를 끌어 넣어요.',go:nest(NB({goal:'all'})),tips:['비둘기집을 누르면 한 마리가 들어가요.','빈 집부터 한 마리씩 넣어 보세요.','마지막 비둘기는 어디로 가야 할까요?'],win:'9마리까지는 한 집에 한 마리씩이지만 10번째 비둘기가 들어가는 집에는 2마리가 돼요.',
how:[{t:'9개의 비둘기집에 한 마리씩 넣어요. 이때까지 최대 9마리예요.',f:'한 마리씩: 9마리',go:(B,h)=>nb(B).fill(h,[0,1,2,3,4,5,6,7,8])},{t:'10번째 비둘기는 어느 집에 가도 그 집에 2마리가 돼요.',f:'10번째 → 한 집에 2마리',go:(B,h)=>nb(B).fill(h,[4],{hot:[4]})}]},
{q:'9개의 비둘기집에 한 마리씩만 넣으면 비둘기는 최대 몇 마리까지 들어갈 수 있을까요?',src:'책 118쪽',kind:'num',a:9,u:'마리',go:nest(NB({quiet:1})),tips:['집 하나에 몇 마리씩인지 살펴보세요.','빈 집이 없게 넣어 보세요.','집의 수를 세어 보세요.'],win:'집이 9개이니 한 마리씩 최대 9마리예요.',
how:[{t:'집마다 한 마리씩 넣어요.',f:'집 9개, 한 마리씩',go:(B,h)=>nb(B).fill(h,[0,1,2,3,4,5,6,7,8])},{t:'빈 집이 없으니 한 마리씩으로는 9마리까지예요.',f:'최대: 9×1＝9(마리)',go:(B,h)=>nb(B).fill(h,[],{hot:[0,1,2,3,4,5,6,7,8]})}]},
{q:'비둘기집이 5개예요. 어떻게 넣어도 2마리 이상 들어가는 집이 반드시 생기려면 비둘기는 적어도 몇 마리 있어야 할까요?',src:NEW,kind:'num',a:6,u:'마리',go:nest({n:5,total:6,quiet:1}),tips:['한 마리씩만 넣을 수 있는 가장 많은 수를 먼저 생각해요.','집이 5개면 한 마리씩 몇 마리까지 넣을 수 있을까요?','거기에 한 마리가 더 있으면 돼요.'],win:'5마리까지는 한 마리씩 넣을 수 있고, 6번째 비둘기가 들어가면 2마리인 집이 생겨요. 5＋1＝6',
how:[{t:'가장 운이 나쁘면 5개의 집에 한 마리씩 들어가요.',f:'한 마리씩: 5마리',go:(B,h)=>nb(B).fill(h,[0,1,2,3,4])},{t:'한 마리가 더 있으면 2마리인 집이 꼭 생겨요.',f:'5＋1＝6(마리)',go:(B,h)=>nb(B).fill(h,[2],{hot:[2]})}]}],
hint:()=>[{q:'상자 안에 주황색 양말과 파란색 양말이 각각 2켤레씩 섞여 있습니다. 보지 않고 양말을 꺼낼 때 같은 색깔의 양말 한 켤레가 만들어지게 하려면 양말을 최소한 몇 개 꺼내야 할까요?',src:'책 120쪽 Q1',kind:'num',a:3,u:'개',go:socks({colors:[0,2],per:2}),tips:['가장 운이 나쁠 때를 생각해요.','처음 2개의 색이 다를 수 있어요. 그다음 양말은 어떤 색일까요?','세 번째 양말은 둘 중 하나와 색이 같아요.'],win:'처음 2개의 색이 달라도 세 번째 양말은 둘 중 하나와 같은 색이에요. 최소 3개예요.',
how:[{t:'가장 운이 나쁘면 처음 2개의 색이 서로 달라요.',f:'1번째 주황, 2번째 파랑',go:(B,h)=>sb(B).pull(h,[0,2],{count:false})},{t:'세 번째 꺼낸 양말은 둘 중 하나와 반드시 같은 색이에요.',f:'2＋1＝3(개)',ask:{q:'한 켤레가 반드시 생기려면 몇 개를 꺼내야 할까요?',a:3,u:'개'},go:(B,h)=>sb(B).pull(h,[0],{count:true})}]},
{q:'상자 안에 주황색, 노란색, 파란색, 초록색 양말이 각각 4켤레씩 섞여 있습니다. 보지 않고 양말을 꺼낼 때 같은 색깔의 양말 한 켤레가 만들어지게 하려면 양말을 최소한 몇 개 꺼내야 할까요?',src:'책 120쪽 Q2',kind:'num',a:5,u:'개',go:socks({colors:[0,1,2,3],per:4}),tips:['색이 모두 몇 가지인지 살펴보세요.','색이 모두 다르게 나오는 것은 몇 개까지일까요?','그다음 양말은 이미 꺼낸 색 가운데 하나예요.'],win:'처음 4개의 색이 달라도 다섯 번째 양말은 짝이 맞아요. 최소 5개예요.',
how:[{t:'가장 운이 나쁘면 4가지 색이 한 짝씩 나와요.',f:'색이 모두 다르게: 4개',go:(B,h)=>sb(B).pull(h,[0,1,2,3],{count:false})},{t:'다섯 번째 양말은 이미 꺼낸 양말 가운데 하나와 짝이 맞아요.',f:'4＋1＝5(개)',ask:{q:'한 켤레가 반드시 생기려면 몇 개를 꺼내야 할까요?',a:5,u:'개'},go:(B,h)=>sb(B).pull(h,[2],{count:true})}]}],
book:()=>[{q:'상자에 서로 다른 6가지 색깔의 양말이 각각 20켤레씩 섞여 있습니다. 양말을 보지 않고 1개씩 꺼낼 때 같은 색깔의 양말 세 켤레가 만들어지게 하려면 양말을 최소한 몇 개 꺼내야 할까요?',src:'책 119쪽',bub:'비둘기집 원리를 이용해 보세요.',kind:'num',a:11,u:'개',after:1,go:socks({colors:[0,1,2,3,4,5],per:20}),tips:['먼저 한 켤레가 반드시 생기려면 몇 개가 필요할지 생각해요.','짝을 맞춘 한 켤레를 빼놓으면 몇 개가 남을까요?','남은 양말에 2개를 더 꺼낼 때마다 한 켤레가 또 생겨요.'],win:'7개면 한 켤레, 빼놓고 2개씩 두 번 더 꺼내면 7＋2＋2＝11(개)예요.',how:howSocks([0,1,2,3,4,5],3)}],
hard:s=>{const p=deal('3-7',1,s,x=>x.c>=3&&x.c<=6&&x.k<=4),q=deal('3-7',0,s+2,x=>x.t?x.k<=4:x.n%x.m!==0&&x.n<=3*x.m);const cols=Array.from({length:p.c},(_,i)=>i),names=q.m===7?NAMES['태어난요일']:Array.from({length:12},(_,i)=>q.c[0]==='띠'?'자축인묘진사오미신유술해'[i]:(i+1)+'월');
return[{d:{p},q:`서로 다른 ${p.c}가지 색의 양말이 색마다 20켤레씩 섞여 있습니다. 양말을 보지 않고 한 짝씩 꺼낼 때 반드시 ${p.k}켤레를 짝지으려면 최소한 몇 짝을 꺼내야 할까요?`,src:NEW,kind:'num',a:p.v,u:'짝',go:socks({colors:cols,per:20}),tips:['먼저 한 켤레가 반드시 생기는 수를 구해요.','한 켤레를 빼면 몇 짝이 남는지 살펴보세요.','2짝을 더 꺼낼 때마다 한 켤레가 또 생겨요.'],win:`${p.c+1}＋2×${p.k-1}＝${p.v}(짝)이에요.`,how:howSocks(cols,p.k)},
{d:{p:q},q:q.t?`${josa(q.c[0],'이','가')} 같은 ${q.c[1]}이 반드시 ${q.k}명 있으려면 ${q.c[1]}이 적어도 몇 명 있어야 할까요?`:`${q.c[1]} ${q.n}명이 있습니다. ${josa(q.c[0],'이','가')} 같은 ${q.c[1]}은 적어도 몇 명 있다고 할 수 있을까요?`,src:NEW,kind:'num',a:q.v,u:'명',go:nest({n:q.m,total:q.t?q.m*(q.k-1)+1:q.n,names,quiet:1}),tips:[`${q.c[0]} 하나를 비둘기집 하나라고 생각해요.`,'골고루 나누어 넣는 것이 가장 운이 나쁜 경우예요.',q.t?'그다음에 한 명이 더 오면 어떻게 될까요?':'남는 사람도 어느 집엔가 들어가야 해요.'],win:q.t?`${q.m}×${q.k-1}＋1＝${q.v}(명)이에요.`:`${q.n}÷${q.m}의 몫에 1을 더해 ${q.v}명이에요.`,how:howNest(q)}]},
play:s=>{const r=R0(s*17+5);r();const c=4+Math.floor(r()*3),k=c>4?3:3+Math.floor(r()*2),cols=Array.from({length:c},(_,i)=>i),v=c+1+2*(k-1);
return[{d:{c,k},q:`${c}가지 색 양말이 든 상자예요. 눈 감고 꺼내서 ${k}켤레를 맞춰 보세요.`,src:NEW,kind:'do',say:'상자를 눌러 한 개씩 꺼내요.',go:socks({colors:cols,per:20,goal:k,random:1,seed:s}),tips:['상자를 누르면 양말이 1개 나와요.','같은 색 두 짝이 모이면 켤레가 돼요.',`${k}켤레가 될 때까지 꺼내요.`],win:(_,d)=>`${k}켤레를 맞췄어요. 아무리 운이 나빠도 ${v}개면 ${k}켤레가 돼요.`,
how:[{t:'가장 운이 나쁘면 색이 모두 다르게 먼저 나와요.',f:`다르게: ${c}개`,go:(B,h)=>{sb(B).reset();return sb(B).pull(h,cols,{count:false})}},{t:`한 켤레가 생긴 뒤에는 2개를 더 꺼낼 때마다 한 켤레가 또 생겨요.`,f:`${c+1}＋2×${k-1}＝${v}(개)`,go:(B,h)=>sb(B).pull(h,[cols[c-1],...Array.from({length:k-1},(_,i)=>i?[cols[(i-1)%c],cols[i%c]]:[cols[c-1],cols[0]]).flat()],{count:true})}]}]}},

'3-10':{board:multi({w:scaleBoard}),
twin:twin310,
idea:()=>[{q:'30 g 추는 왼쪽 접시에, 80 g 추는 오른쪽 접시에 올려 보세요.',src:'책 130쪽',kind:'do',say:'추를 끌어 올리거나, 추를 누르고 접시를 눌러요.',go:scale({sum:1,goal:{L:[30],R:[80]}}),tips:['추를 누른 다음 접시를 눌러요.','어느 추를 먼저 올려야 저울이 쓰러지지 않을까요?','가벼운 추부터 올려 보세요.'],win:'양쪽 차이가 50 g이에요. 저울은 50 g까지 견딜 수 있어요.',
how:[{t:'먼저 30 g 추를 왼쪽에 올려요. 차이가 30 g이라 괜찮아요.',f:'왼쪽: 30 g',go:(B,h)=>wb(B).place(h,[[0,30]],{clear:true})},{t:'80 g 추를 오른쪽에 올려요. 차이는 50 g이라 아직 견뎌요.',f:'80－30＝50(g)',go:(B,h)=>wb(B).place(h,[[1,80]])}]},
{q:'이번에는 저울이 쓰러지게 해 보세요.',src:'책 130쪽',kind:'do',say:'양쪽의 차이가 크게 나도록 올려 봐요.',go:scale({sum:1,goal:'fall'}),tips:['양쪽 무게의 차이를 크게 만들어요.','50 g보다 무거운 추를 빈 저울에 올려 보세요.','100 g 추를 한쪽에 올려 보세요.'],win:'양쪽의 차이가 50 g이 넘으면 저울이 쓰러져요.',
how:[{t:'빈 저울에 60 g 추를 올리면 차이가 60 g이에요.',f:'차이: 60－0＝60(g)',go:(B,h)=>wb(B).place(h,[[0,60]],{clear:true})},{t:'50 g이 넘으니까 저울이 쓰러져요. 그래서 이렇게는 올릴 수 없어요.',f:'60>50 → 쓰러져요',go:(B,h)=>wb(B).place(h,[],{hot:[0]})}]},
{q:'추의 무게는 모두 5 g씩 커져요. 한쪽 접시에 올릴 수 있는 가장 무거운 무게는 몇 g일까요?',src:'책 130쪽',kind:'num',a:195,u:'g',go:scale({sum:1,mode:'free'}),tips:['한쪽 접시의 최대 질량은 200 g 미만이에요.','200 g은 올릴 수 있을까요?','200 g보다 5 g 가벼운 무게예요.'],win:'200 g 미만이라 5 g 단위로는 195 g까지예요.',
how:[{t:'200 g 미만은 200 g보다 가볍다는 뜻이에요. 200 g은 안 돼요.',f:'한쪽 접시: 200 g 미만',go:(B,h)=>wb(B).place(h,[],{clear:true,hot:[0]})},{t:'100 g, 55 g, 40 g을 올리면 195 g이에요. 이보다 무겁게는 못 올려요.',f:'100＋55＋40＝195(g)',go:(B,h)=>wb(B).place(h,[[1,80],[0,100],[0,55],[1,60],[0,40],[1,30]],{sum:true,clear:true})}]}],
hint:()=>[{q:'양쪽 접시 위에 추를 최대한 많이 올릴 때 10개의 추 중에서 사용할 수 없는 추는 어느 것일까요?',src:'책 132쪽 Q1',kind:'do',say:'사용할 수 없는 추를 눌러 표시하고 확인을 눌러요.',go:scale({mode:'cross',ans:[135,165]}),tips:['양쪽 접시의 합은 400 g을 넘을 수 없어요.','10개를 모두 더하면 몇 g인지 구해 보세요.','무거운 추부터 빼면서 합이 400 g보다 작아지는지 살펴보세요.'],win:'165 g과 135 g을 빼야 남은 8개가 390 g이 되어 400 g을 넘지 않아요.',how:howCross},
{q:'양쪽 접시의 질량의 합이 각각 200 g 미만이 되도록 왼쪽과 오른쪽 접시에 올릴 수 있는 추를 묶어보세요.',src:'책 132쪽 Q2',kind:'do',say:'추를 양쪽에 나누어 올리고 확인을 눌러요.',go:scale({mode:'bundle',T:8,sol:{L:[10,30,55,100],R:[15,40,60,80]}}),tips:['사용할 수 있는 추는 8개예요.','8개의 무게를 모두 더해 반으로 나누어 보세요.','한쪽이 195 g이 되게 묶어 보세요.'],win:'양쪽이 195 g씩이에요. 책에는 10＋30＋55＋100과 15＋40＋60＋80 같은 방법이 있어요.',how:howBundle}],
book:()=>[{q:'양팔저울이 쓰러지지 않게 최소 횟수로 최대한 많은 추를 접시에 올릴 수 있는 방법을 찾으려고 합니다. 최소 횟수와 사용한 추의 최대 개수의 합은 얼마일까요?',sub:fit(COND,'한쪽은 200 g 미만, 차이는 50 g까지예요. 추는 한 개씩 올려요.'),src:'책 131쪽',kind:'num',a:16,after:1,go:scale({}),tips:['조건에 맞춰 최대한 많은 추를 접시에 올릴 때 10개의 추 중 사용할 수 없는 추를 찾아보세요.','양쪽 접시를 합하면 400 g을 넘을 수 없어요.','가벼운 추부터 더해 몇 개까지 올릴 수 있는지 세어 보세요.','한 번에 한 개씩 올리니까 올리는 횟수는 추의 개수와 같아요.'],win:'추 8개를 8번 만에 올려요. 8＋8＝16이에요.',how:howBook}],
hard:s=>{const p=deal('3-10',2,s),q=deal('3-10',1,s+3),low=p.low;
return[{d:{p},q:`한쪽 접시에는 ${p.L} g 미만까지, 양쪽의 차이는 ${p.D} g까지 견딥니다. 저울이 쓰러지지 않게 최소 횟수로 최대한 많은 추를 올릴 때, 횟수와 추의 개수의 합은 얼마일까요?`,src:NEW,kind:'num',a:2*p.v,go:B=>wb(B).set({w:p.w,L:p.L,D:p.D}),tips:['양쪽을 합한 무게가 얼마를 넘을 수 없는지 먼저 구해요.','가벼운 추부터 더해 몇 개까지 되는지 세어 보세요.','한 번에 한 개씩 올려요.'],win:`추는 가장 많아야 ${p.v}개이고 ${p.v}번 올려요. ${p.v}＋${p.v}＝${2*p.v}`,how:howMany(p)},
{d:{p:q},q:'추를 모두 써서 양쪽 접시의 무게를 똑같게 만들어 보세요.',src:NEW,kind:'do',say:'추를 양쪽에 나누어 올리고 확인을 눌러요.',go:B=>wb(B).set({w:q.w,L:1e4,mode:'bundle',equal:1,D:0,T:q.w.length,sol:{L:q.set,R:q.w.filter(x=>!q.set.includes(x))}}),tips:['추를 모두 더해 보세요.','한쪽에 올릴 무게는 전체의 반이에요.','가장 무거운 추부터 놓고 모자란 만큼을 채워 보세요.'],win:`양쪽이 ${q.T/2} g씩이에요.`,how:howEqual(q)}]},
play:s=>{const p=deal('3-10',2,s);
return[{d:{p},q:`저울이 쓰러지지 않게 추를 ${p.v}개 올려 보세요. 한쪽 접시는 ${p.L} g 미만, 차이는 ${p.D} g까지예요.`,src:NEW,kind:'do',say:'추를 끌어 올려요.',go:B=>wb(B).set({w:p.w,L:p.L,D:p.D,sum:1,goal:p.v,plan:p.step}),tips:['가벼운 추부터 생각해요.','무거워진 쪽의 반대쪽에 올려 차이를 줄여요.','막히면 하나 내리고 다른 추를 올려 보세요.'],win:`${p.v}개를 쓰러뜨리지 않고 올렸어요.`,
how:[{t:'가벼운 쪽에 번갈아 가며 차이가 크지 않게 올려요.',f:`차이는 ${p.D} g까지`,go:(B,h)=>wb(B).place(h,p.step.slice(0,Math.ceil(p.v/2)),{sum:true,clear:true})},{t:'남은 추도 조건에 맞는 접시에 올려요. 다른 차례로 올리는 방법도 있어요.',f:`올린 추: ${p.v}개`,go:(B,h)=>wb(B).place(h,p.step.slice(Math.ceil(p.v/2)),{sum:true})}]}]}}
});
})();
