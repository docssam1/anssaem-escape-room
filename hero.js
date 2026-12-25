/* 첫 화면: 문이 열리면 글자와 친구들이 튀어나와 놀고, 번갈아 이곳을 설명한다.
   배경(hero/stage.webp)과 팔다리 조각은 characters/scenes.html이 그렸고, 사람 자리는 그때 쓴 카메라와 같은 셈으로 놓는다. */
(()=>{
const PART={"key":{"head":[0.1062,0.0344,0.8109,0.8531],"body":[0.2641,0.8094,0.4547,0.4719],"armL":[0.1516,1.0031,0.2047,0.1437],"armR":[0.6234,0.8828,0.2859,0.3219],"sh":[[0.3416,1.0255],[0.6398,1.0304]],"eye":[[0.2766,0.6383],[0.6856,0.6415]],"neck":[0.4913,0.8391]},"plus":{"head":[0.1,0.0344,0.8172,0.85],"body":[0.2641,0.8094,0.4547,0.4719],"armL":[0.1516,1.0031,0.2047,0.1437],"armR":[0.6234,1.0078,0.1969,0.15],"sh":[[0.3416,1.0255],[0.6398,1.0304]],"eye":[[0.3566,0.6391],[0.6036,0.6411]],"neck":[0.4913,0.8391]},"minus":{"head":[0.0953,0.0344,0.8219,0.8609],"body":[0.2641,0.8094,0.4547,0.4719],"armL":[0.1516,1.0031,0.2047,0.1437],"armR":[0.6234,1.0078,0.1969,0.15],"sh":[[0.3416,1.0255],[0.6398,1.0304]],"eye":[[0.3268,0.6389],[0.6337,0.6413]],"neck":[0.4913,0.8391]},"times":{"head":[0.1047,0.0344,0.8125,0.8953],"body":[0.2641,0.8094,0.4547,0.4719],"armL":[0.1516,1.0031,0.2047,0.1437],"armR":[0.6234,1.0078,0.1969,0.15],"sh":[[0.3416,1.0255],[0.6398,1.0304]],"eye":[[0.3601,0.6515],[0.6,0.6535]],"neck":[0.4913,0.8391]},"div":{"head":[0.1,0.0344,0.8172,0.8172],"body":[0.2641,0.7625,0.4547,0.5188],"armL":[0.1516,1.0359,0.2062,0.1625],"armR":[0.6219,1.0406,0.1984,0.1688],"sh":[[0.3417,1.0566],[0.6397,1.0617]],"eye":[[0.3373,0.639],[0.6231,0.6413]],"neck":[0.4913,0.9122]},"eq":{"head":[0.1062,0.0344,0.8109,0.8172],"body":[0.2641,0.775,0.4547,0.5062],"armL":[0.1516,1.0031,0.2031,0.1437],"armR":[0.6234,1.0078,0.1969,0.15],"sh":[[0.3416,1.0255],[0.6398,1.0304]],"eye":[[0.3269,0.7043],[0.6336,0.7072]],"neck":[0.4913,0.8391]},"eye":[-0.0922,-0.1117,0.1844,0.2234],"pupil":[-0.0704,-0.0664,0.1328,0.1422],"smile":[-0.0704,-0.0524,0.1391,0.0641],"footL":[0.3016,1.2375,0.1656,0.0938]};
/* 설명 차례: [누가, 말, 자세, 그림, 갈 곳]. 말을 고치면 voice/lines.mjs → make.py → fx.py */
const TOUR=[['an','안녕하세요! 문제를 풀어 자물쇠를 여는 수학 방탈출 마을이에요.','hi'],
['times','도형과 측정 방이야. 조각을 돌려 보고 쌓아 보면서 답을 찾아.','joy','room-1','#room-1'],
['plus','여기는 수와 연산 방이야. 고장 난 계산기로도 답을 만들 수 있어!','joy','room-2','#room-2'],
['eq','규칙성과 문제해결 방이야. 되풀이되는 규칙을 찾으면 문이 열려.','joy','room-3','#room-3'],
['an','막히면 힌트를 보고, 단계로 풀고, 제가 그림 위에 쓰는 풀이도 볼 수 있어요.','teach','how'],
['key','미션 하나를 풀면 도장 하나! 서른 개를 다 모으면 탈출 대장이야.','joy','stamp'],
['an','친구를 누르면 이야기를 들려줘요. 이제 마을로 들어가 볼까요?','joy']];
const TAP={times:[ROOMS[0].say,'room-1','#room-1'],plus:[ROOMS[1].say,'room-2','#room-2'],eq:[ROOMS[2].say,'room-3','#room-3'],minus:[EXTRA[4].say,'room-4','#room-4'],div:[EXTRA[5].say,'room-5','#room-5'],key:['나는 열쇠를 지키는 키봇이야. 나를 들어서 옮겨도 돼!'],qu:['크하하! 나는 물음표 대왕이다! 세상의 답을 모두 자물쇠로 잠가 버렸지!',0,'#tale']};
window.HERO={TOUR,TAP,PART};
const NAME=k=>k==='an'?'안쌤':k==='qu'?'물음표 대왕':FRIENDS[k].n,PLACE={'room-1':'도형과 측정 방','room-2':'수와 연산 방','room-3':'규칙성과 문제해결 방','room-4':'힌트 방','room-5':'놀이방'};
const BOTS=['key','plus','minus','times','div','eq'],SC={key:.36,plus:.335,minus:.335,times:.335,div:.33,eq:.33},HOME={an:[.2,0],eq:[.44,.1],key:[.66,0],div:[.88,.3],plus:[.36,1.9],times:[.62,1.7],minus:[.92,2]};/* [놀 자리 안의 가로 분수, 앞줄에서 뒤로] */
/* 카메라: 자리 (1.2,2.7,12.2), 화각 30도, 가로세로 2:1 */
const TH=Math.atan(.6/14.2),CT=Math.cos(TH),ST=Math.sin(TH),F=1/Math.tan(Math.PI/12),DOOR={x:4.4,z:-3.95,w:.92*1.18,h:3.57*1.18};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a),wait=ms=>new Promise(r=>setTimeout(r,ms));
const IM={},img=n=>IM[n]||(IM[n]=(()=>{const i=new Image();i.decoding='async';i.src=n;return i})()),got=i=>i.complete&&i.naturalWidth;
let seen=false;

window.heroHome=()=>{head();const still=calm(),first=!seen;seen=true;
const L=(s,c)=>`<span class="hero-ln ${c||''}">${[...s].map(x=>`<img src="hero/g-${x.charCodeAt(0).toString(16)}.webp" width="300" height="348" alt="">`).join('')}</span>`;
main.innerHTML=`<section class="scene home live"><div class="back"><img class="bg" src="hero/stage.webp" alt="" width="2000" height="1000"><div class="leaf"><img src="hero/leaf.webp" alt="" width="440" height="849"></div></div><canvas class="hero-cv" aria-hidden="true"></canvas>
<div class="words"><h1 aria-label="신나는 수학 방탈출"><span aria-hidden="true">${L('신나는')}${L('수학')}${L('방탈출','out')}</span></h1><p>${['세 개의','방,','서른 개의','자물쇠를','열고','탈출해요.'].map(w=>`<span>${w}</span>`).join(' ')}</p></div>
<div class="acts"><a class="btn talk start" href="#menu"><span>접속하기</span></a></div>
<div class="hero-who"></div><div class="hero-say" hidden></div><div class="tourw"><a class="btn line sm" href="ad.html">소개 보기</a><button type="button" class="btn line sm tourb">설명 듣기</button></div></section>`;
const box=$('.home'),cv=$('.hero-cv'),x=cv.getContext('2d'),back=$('.back'),leaf=$('.leaf'),hb=$('.hero-say'),who=$('.hero-who'),tb=$('.tourb');
let on=true,raf=0,W=0,H=0,PW=0,PX=0,PY=0,dpr=1,t0=performance.now(),last=t0,open=0,run=0,talkK=null,ptr=null,ptrT=-9e9,A={},order=[],lim={};
const alive=()=>on&&box.isConnected;
/* 세계 자리 → 화면 */
const pj=(wx,wy,wz)=>{const dx=wx-1.2,dy=wy-2.7,dz=wz-12.2,d=-dy*ST-dz*CT,v=dy*CT-dz*ST,k=F/d*PW/4;return[PX+PW/2+dx*k,PY+PW/4-v*k,k]};
const un=(sx,wz)=>{const k=pj(0,0,wz)[2];return(sx-PX-PW/2)/k+1.2};
const size=()=>{const r=box.getBoundingClientRect(),b=back.getBoundingClientRect();W=r.width;H=r.height;PW=b.width;PX=b.left-r.left;PY=b.top-r.top;dpr=Math.min(2,devicePixelRatio||1);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
const rel=s=>{const L=$$(s,box).map(e=>[e.offsetLeft,e.offsetTop,e.offsetWidth,e.offsetHeight,e.offsetParent]).map(([l,t,w,h,p])=>{while(p&&p!==box){l+=p.offsetLeft;t+=p.offsetTop;p=p.offsetParent}return[l,t,l+w,t+h]});return{r:Math.max(...L.map(q=>q[2])),t:Math.min(...L.map(q=>q[1]))}},a=rel('.acts .btn'),up=W<H&&W<=760;
/* 글과 단추를 피해 놀 수 있는 자리 */
lim={up,left:up?0:Math.max(rel('.hero-ln img').r,a.r,rel('.words p span').r)+14,right:W,bottom:up?a.t-8:H-Math.max(8,H*.045),tt:tb.parentNode.offsetTop-6,tw:tb.parentNode.offsetWidth+22};
const m=pj(DOOR.x-DOOR.w,DOOR.h,DOOR.z),n=pj(DOOR.x+DOOR.w,0,DOOR.z);Object.assign(leaf.style,{left:(m[0]-PX)/PW*100+'%',top:(m[1]-PY)/PW*200+'%',width:(n[0]-m[0])/PW*100+'%',height:(n[1]-m[1])/PW*200+'%'});back.style.perspective=PW*.933+'px';
/* 가장 앞줄: 발이 화면 아래에 걸리지 않는 z */
let z=1.6;while(z>-2.4&&pj(0,0,z)[1]>lim.bottom)z-=.1;lim.z=z;
const s=clamp(Math.min((lim.right-lim.left)/pj(0,0,Math.min(z,.5))[2]/7,up?1:(pj(0,0,z)[1]-6)/pj(0,0,z)[2]/3.6),.6,1);/* 낮은 화면에서는 안쌤 머리가 잘리지 않게 줄인다 */lim.s=s;Object.values(A).forEach(o=>{o.sc=(o.k==='an'?3.55:SC[o.k]||.42)*s})};
const span=(z,o)=>{const half=o.k==='an'?.95*o.sc/3.55:2.3*o.sc,a=un(lim.left,z)+half,b=un(lim.right-(!lim.up&&pj(0,0,z)[1]>lim.tt?lim.tw:0),z)-half*.92;return a<b?[a,b]:[(a+b)/2,(a+b)/2]};
const put=(o,x,z)=>{o.tz=clamp(z,-2.3,lim.z);const[a,b]=span(o.tz,o);o.tx=clamp(x,a,b)};
const mk=(k,i)=>({k,i,x:0,z:0,y:0,vy:0,ph:rnd(0,6),al:0,ar:0,hr:0,lean:0,sq:0,lx:0,ly:0,bl:rnd(1,4),smile:0,mode:'idle',until:performance.now()/1e3+(k==='an'?9:rnd(0,2)),pose:'hi',sc:1,sp:0});
[...BOTS,'an'].forEach((k,i)=>A[k]=mk(k,i));const Q=A.qu=mk('qu',9);Q.hide=true;
size();
const homeOf=k=>{const h=HOME[k];if(lim.up){const n=['times','plus','minus','eq','div','key','an'].indexOf(k);return[un(W*[.2,.5,.82,.14,.5,.86,.5][n],0),[lim.z-2.1,lim.z-2.6,lim.z-2.2,lim.z-.5,lim.z-1.7,lim.z-.4,lim.z-.1][n]]}const z=lim.z-h[1];return[un(lerp(lim.left,lim.right,h[0]),z),z]};
const settle=()=>{for(const k in A){if(k==='qu')continue;const o=A[k];put(o,...homeOf(k));o.x=o.tx;o.z=o.tz}apart(.05,260);for(const k in A){const o=A[k];o.tx=o.x;o.tz=o.z}};
/* 서로 겹쳐 서지 않게 밀어 낸다 */
function apart(dt,n=1){const L=[...BOTS,'an'].map(k=>A[k]).filter(o=>!o.hide&&!o.drag&&!o.out);for(let q=0;q<n;q++)for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],dx=b.x-a.x,dz=(b.z-a.z)*1.25,r=(a.k==='an'||b.k==='an'?1.6:1.62)*lim.s,d=Math.hypot(dx,dz);const A1=a.k==='an'?a:b.k==='an'?b:0,o1=A1===a?b:a;if(A1&&Math.abs(dx)<(o1.z>A1.z-.35?1.75:1.25)*lim.s){/* 안쌤 앞은 비워 둔다 */if(o1.k===talkK&&o1.mode!=='tour')continue;const s=Math.sign(o1.x-A1.x)||1,[l,h]=span(o1.z,o1),nx=o1.x+s*dt*2.4;if(nx<l||nx>h)o1.z=Math.max(-2.2,o1.z-dt*2);else o1.x=nx;continue}if(d<r){const m=(r-d)*Math.min(1,dt*3)*.5,ux=d>.01?dx/d:1,uz=d>.01?dz/d:0;for(const[o,s]of[[a,-1],[b,1]]){if(o.k===talkK||o.k==='an')continue;o.x+=ux*m*s;o.z=clamp(o.z+uz*m*s*.8,-2.3,lim.z);const[l,h]=span(o.z,o);o.x=clamp(o.x,l,h)}}}}
/* ---------- 그리기 ---------- */
const sh=document.createElement('canvas');sh.width=256;sh.height=64;{const c=sh.getContext('2d'),g=c.createRadialGradient(0,0,4,0,0,124);g.addColorStop(0,'rgba(70,38,0,.62)');g.addColorStop(.5,'rgba(70,38,0,.3)');g.addColorStop(1,'rgba(70,38,0,0)');c.translate(128,32);c.scale(1,.25);c.fillStyle=g;c.fillRect(-128,-128,256,256)}
const im=(n,b,ox=0,oy=0)=>{const i=img('hero/'+n+'.webp');if(got(i))x.drawImage(i,b[0]+ox,b[1]+oy,b[2],b[3])};
const turnAt=(p,a,f)=>{x.save();x.translate(p[0],p[1]);x.rotate(a);x.translate(-p[0],-p[1]);f();x.restore()};
function bot(o,t){const P=PART[o.k],w=5.7*o.sc,[sx,sy,k]=pj(o.x,0,o.z),u=k*w,air=clamp(o.y/1.6,0,1);x.globalAlpha=1-air*.55;x.drawImage(sh,sx-u*.36*(1-air*.35),sy-u*.075,u*.72*(1-air*.35),u*.15);x.globalAlpha=1;
const s=Math.sin(o.ph),c=Math.cos(o.ph),m=o.mv,bob=Math.abs(c)*.022*m,br=Math.sin(t*1.9+o.i)*.004,hang=o.drag?1:0;
x.save();x.translate(sx,sy-o.y*k);x.rotate(o.lean+s*.05*m+(hang?Math.sin(t*7+o.i)*.07:0));x.scale(u*(1+o.sq*.5),u*(1-o.sq));x.translate(-.4914,-1.3069);
/* 발 */for(const[side,fx]of[[-1,0],[1,.2018]]){const q=side*s,lift=m*Math.max(0,q)*.05+hang*(.02+.02*Math.sin(t*9+side));im('footL',PART.footL,fx+m*c*side*.018*o.dir,-lift+(hang?.05:0)+(fx?.0045:0))}
const up=-bob-br;x.translate(0,up);const back=[],front=[];(o.al>.55?front:back).push(()=>turnAt(P.sh[0],o.al,()=>im(o.k+'-armL',P.armL)));(o.ar>.55?front:back).push(()=>turnAt(P.sh[1],-o.ar,()=>im(o.k+'-armR',P.armR)));
back.forEach(f=>f());im(o.k+'-body',P.body);
/* 머리와 눈 */turnAt(P.neck,o.hr,()=>{x.translate(o.lx*.006,-bob*.5+o.ly*.004);im(o.k+'-head',P.head);const cl=o.bl<.13?Math.abs(o.bl-.065)/.065:1;for(const e of P.eye){const ex=e[0]+o.lx*.008,ey=e[1]+o.ly*.004;if(o.smile>.5){im('smile',PART.smile,ex,ey);continue}x.save();x.translate(ex,ey);x.scale(1,Math.max(.08,cl));im('eye',PART.eye);im('pupil',PART.pupil,o.lx*.024,o.ly*.03);x.restore()}});
front.forEach(f=>f());x.restore();o.box=[sx-u*.43,sy-o.y*k-u*1.27,u*.86,u*1.29];o.head=[sx,sy-o.y*k-u*1.27]}
const AH=880/640;function anD(o,t){const p=o.pose,[sx,sy,k]=pj(o.x,0,o.z),h=o.sc*k*1.02,w=h/AH,lip=document.body.classList.contains('talking')&&talkK==='an'&&Math.sin(t*10.5)>.05,bl=o.bl<.13,n=AN[p]>1?(bl?'-b':lip?'-m':''):'',main_=img('cast/an-'+p+'.webp'),i=n?img('cast/an-'+p+n+'.webp'):main_,air=clamp(o.y/1.2,0,1);
x.globalAlpha=1-air*.5;x.drawImage(sh,sx-w*.36,sy-h*.045,w*.72,h*.09);x.globalAlpha=1;const g=got(i)?i:got(main_)?main_:got(img('cast/an-hi.webp'))?img('cast/an-hi.webp'):null;
if(g){x.save();x.translate(sx,sy-o.y*k);x.rotate(o.lean+Math.sin(t*1.5)*.012+Math.sin(o.ph)*.045*o.mv);x.scale(1+o.sq*.5,1-o.sq-Math.sin(t*1.7)*.004);x.drawImage(g,-w*.47,-h*.988,w,h);x.restore()}o.box=[sx-w*.33,sy-o.y*k-h*.98,w*.66,h*.98];o.head=[sx,sy-o.y*k-h*.98]}
function quD(o,t){const i=img('cast/qu-'+(o.pose||'hi')+'.webp');if(!got(i))return;const[sx,sy,k]=pj(o.x,0,o.z),w=5.7*.42*k,h=w*AH;x.save();x.translate(sx,sy-o.y*k);x.rotate(o.lean+Math.sin(t*3)*.03);x.scale(1+o.sq*.5,1-o.sq);x.drawImage(i,-w*.4914,-h*.955,w,h);x.restore();o.box=[sx-w*.4,sy-h*.93,w*.8,h*.93];o.head=[sx,sy-h*.93]}
const clipDoor=f=>{const a=pj(DOOR.x-DOOR.w,DOOR.h,DOOR.z),b=pj(DOOR.x+DOOR.w,0,DOOR.z);x.save();x.beginPath();x.rect(a[0],a[1],b[0]-a[0],b[1]-a[1]+PW*.03);x.clip();f();x.restore()};
function draw(t){x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);x.imageSmoothingQuality='high';Object.values(A).filter(o=>!o.hide).sort((a,b)=>a.z-b.z).forEach(o=>{const f=()=>o.k==='an'?anD(o,t):o.k==='qu'?quD(o,t):bot(o,t);o.z<DOOR.z-.02?clipDoor(f):f()});if(!hb.hidden)bub()}
/* ---------- 움직임 ---------- */
const hop=(o,v=3.4)=>{if(o.y<=0&&!o.drag)o.vy=v},near=o=>BOTS.map(k=>A[k]).filter(b=>b!==o&&!b.out&&Math.hypot(b.x-o.x,b.z-o.z)<2.4)[0];
function think(o,t){if(o.k==='an'){const r=Math.random();if(r<.4){put(o,homeOf('an')[0]+rnd(-.45,.5),homeOf('an')[1]+rnd(-.4,.4));o.mode='walk';o.until=t+4}else if(r<.6){o.pose=['hi','teach','joy'][Math.random()*3|0];hop(o,2.2);o.mode='idle';o.until=t+rnd(3,5)}else{o.pose='hi';o.mode='idle';o.until=t+rnd(3,6)}return}
const r=Math.random(),p=near(o);if(r<.46){let best=-1,bx=o.x,bz=o.z;for(let i=0;i<5;i++){const z=rnd(-2.2,lim.z),[a,b]=span(z,o),x=rnd(a,b),d=Math.min(...[...BOTS,'an'].map(k=>A[k]).filter(q=>q!==o).map(q=>Math.hypot(q.tx-x,(q.tz-z)*1.2)));if(d>best){best=d;bx=x;bz=z}}put(o,bx,bz);o.mode='walk';o.until=t+7}
else if(r<.58){o.mode='wave';o.until=t+rnd(1.6,2.6)}else if(r<.7){o.mode='dance';o.until=t+rnd(2.4,3.6);if(p&&p.mode==='idle'&&p.k!==talkK){p.mode='dance';p.until=o.until}}
else if(r<.8){o.mode='jump';o.until=t+rnd(1,1.8)}else if(r<.88&&p&&p.mode==='idle'){o.mode=p.mode='chat';o.pal=p;p.pal=o;o.until=p.until=t+rnd(2.4,4)}else{o.mode='idle';o.until=t+rnd(1.4,3.4)}}
function step(o,dt,t){if(o.k==='qu'){o.y=Math.max(0,o.y+o.vy*dt);o.vy-=9*dt;return}
o.bl-=dt;if(o.bl<0)o.bl=rnd(2,5.5);const me=o.k===talkK;
if(!o.drag){if(o.y>0||o.vy>0){o.y+=o.vy*dt;o.vy-=(o.k==='an'?13:11)*dt;if(o.y<=0){o.y=0;const v=-o.vy;o.vy=v>5?v*.32:0;o.sq=Math.min(.2,v*.03);if(o.land){o.land=0;snd('tick')}}}
if(!o.out&&!me&&t>o.until&&o.mode!=='tour')think(o,t);}
o.sq+=(0-o.sq)*Math.min(1,dt*9);
let mv=0,dx=0;if(!o.drag&&(o.mode==='walk'||o.mode==='tour'||o.out)){dx=o.tx-o.x;const dz=o.tz-o.z,d=Math.hypot(dx,dz),sp=(o.out?3.1:o.mode==='tour'?2.6:o.k==='an'?1:1.35)*o.go;if(d>.05){const s=Math.min(d,sp*dt);o.x+=dx/d*s;o.z+=dz/d*s;mv=1;o.dir=dx<0?-1:1;if(o.k==='an'&&o.y<=0)o.vy=1.5}else{if(o.out)o.out=0;if(o.mode==='walk'||o.mode==='idle'){o.mode='idle';if(o.until<t+.6)o.until=t+rnd(.6,2.4)}o.there=true}o.go=Math.min(1,o.go+dt*3)}else o.go=.15;
o.mv+=(mv-o.mv)*Math.min(1,dt*10);o.ph+=dt*(o.out||o.mode==='tour'?15:10)*(mv?1:0);
/* 팔, 고개, 눈의 목표 */let al=.05+Math.sin(t*1.9+o.i)*.05,ar=al,hr=Math.sin(t*.9+o.i*2)*.02,ln=0,sm=0,lk=null;
if(o.mv>.3){al=.25+Math.sin(o.ph)*.3;ar=.25-Math.sin(o.ph)*.3;hr=-Math.sin(o.ph)*.03;ln=clamp(dx,-1,1)*.05;lk=[o.dir*.9,.1]}
if(o.drag){al=1.05+Math.sin(t*12)*.16;ar=1.05-Math.sin(t*12)*.16;lk=[0,-.6]}
else if(me){ar=o.k==='key'?.5+Math.sin(t*4)*.14:.95+Math.sin(t*7)*.24;al=.2+Math.sin(t*3.2)*.18;hr=Math.sin(t*3.4)*.045;sm=o.smileT?1:0;if(o.y<=0&&Math.sin(t*2.1+o.i)>.995)o.vy=1.6}
else if(o.mode==='wave'){ar=1+Math.sin(t*9)*.27;hr=.05;sm=1}else if(o.mode==='dance'){const b=Math.sin(t*6.6);al=.65+b*.5;ar=.65-b*.5;ln=b*.09;hr=-b*.07;sm=1;if(o.y<=0&&Math.abs(b)>.97)o.vy=1.25}
else if(o.mode==='jump'){al=ar=o.y>.05?1.1:.2;sm=1;if(o.y<=0)o.vy=rnd(2.8,3.8)}else if(o.mode==='chat'&&o.pal){lk=[Math.sign(o.pal.x-o.x)*.95,0];hr=lk[0]*.05;const b=Math.sin(t*4+(o.i>o.pal.i?Math.PI:0));ar=b>0?.75+b*.2:.1;al=.15}
if(!lk){const sp=talkK&&talkK!==o.k&&A[talkK];if(sp)lk=[clamp((sp.x-o.x)/2.2,-1,1),clamp((o.z-sp.z)*.12-.15,-.5,.4)];else if(ptr&&t*1e3-ptrT<4e3&&o.head){const ex=o.head[0],ey=o.head[1]+(o.box?o.box[3]*.45:0),d=Math.hypot(ptr[0]-ex,ptr[1]-ey)||1,g=Math.min(1,d/120);lk=[(ptr[0]-ex)/d*g,(ptr[1]-ey)/d*g]}else lk=[Math.sin(t*.7+o.i*1.7)*.55,Math.sin(t*.5+o.i)*.25]}
const e=Math.min(1,dt*11);o.al+=(al-o.al)*e;o.ar+=(ar-o.ar)*e;o.hr+=(hr+lk[0]*.03-o.hr)*e;o.lean+=(ln-o.lean)*e;o.lx+=(lk[0]-o.lx)*e;o.ly+=(lk[1]-o.ly)*e;o.smile=sm}
for(const k in A)Object.assign(A[k],{mv:0,go:.15,dir:1});
/* 누르는 자리: 캐릭터마다 단추 하나 */
[...BOTS,'an','qu'].forEach(k=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',k==='an'?'안쌤, 설명 듣기':NAME(k)+', 이야기 듣기');b.dataset.k=k;who.append(b);A[k].btn=b;b.onclick=e=>{if(b.skip){b.skip=0;return}tap(k)};
if(k!=='an'&&k!=='qu'&&!still)b.onpointerdown=e=>{if(e.button>0)return;const o=A[k],s=[e.clientX,e.clientY],r=box.getBoundingClientRect();let g=0;const hold=box.clientWidth/r.width;const mv=q=>{const dx=q.clientX-s[0],dy=q.clientY-s[1];if(!g&&Math.hypot(dx,dy)<9)return;if(!g){g=1;b.skip=1;o.drag=1;o.out=0;o.mode='idle';box.classList.add('grab');snd('tap');o.gx=q.clientX-r.left-pj(o.x,0,o.z)[0];o.gy=pj(o.x,0,o.z)[1]-o.y*pj(0,0,o.z)[2]-(q.clientY-r.top)}
const p=pj(0,0,o.z);o.x=un((q.clientX-r.left)*hold-o.gx,o.z);o.y=clamp((p[1]-((q.clientY-r.top)*hold+o.gy))/p[2],0,3.4)},up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);if(!g)return;o.drag=0;o.vy=0;o.land=1;if(o.y<=0)o.y=.02;box.classList.remove('grab');put(o,o.x,o.z);o.mode='walk';o.until=performance.now()/1e3+5;setTimeout(()=>b.skip=0,60)};addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)}});
const spots=()=>{for(const k in A){const o=A[k],b=o.btn;b.hidden=!!o.hide||!o.box||!!o.out;if(b.hidden)continue;const[l,t,w,h]=o.box;b.style.cssText=`width:${w.toFixed(0)}px;height:${h.toFixed(0)}px;transform:translate(${l.toFixed(0)}px,${t.toFixed(0)}px);z-index:${Math.round((o.z+8)*10)}`}};
/* ---------- 말풍선 ---------- */
let bw=0,bh=0;function bub(){const o=A[talkK];if(!o||!o.head)return;const g=10,hx=o.head[0],hy=o.head[1],lo=lim.up?8:Math.max(8,lim.left-6);/* 친구가 말할 때 안쌤 얼굴을 가리지 않는다 */const an_=A.an,q=talkK!=='an'&&an_.box,al=q?an_.box[0]+an_.box[2]*.98:0;let lo2=q&&!lim.up&&o.x>an_.x?Math.min(Math.max(lo,al),W-bw-8):lo,l=clamp(hx-bw*.5,lo2,W-bw-8),t=hy-bh-g-6,sd='b';if(q&&l<al&&l+bw>an_.box[0]&&t+bh>an_.head[1]&&an_.head[1]-bh-8>6)t=Math.min(t,an_.head[1]-bh-8);if(t<6){t=clamp(hy+6,6,H-bh-6);const half=o.box[2]*.5,rt=hx+half+g,lt=hx-half-g-bw;if(rt+bw<W-6){l=rt;sd='l'}else if(lt>lo){l=lt;sd='r'}else{t=6;sd='b'}}
hb.dataset.s=sd;hb.style.transform=`translate(${l.toFixed(1)}px,${t.toFixed(1)}px)`;hb.style.setProperty('--tx',clamp(hx-l,24,bw-24)+'px')}
const say=(k,text,o={})=>{talkK=k;const a=A[k];a.smileT=o.pose==='joy';if(k==='an')a.pose=o.pose||'hi';if(k==='qu')a.pose='joy';const pic_=o.pic==='stamp'?`<span class="hero-pic st">${stamp()}</span>`:o.pic?(o.to?`<a class="hero-pic" href="${o.to}" aria-label="${PLACE[o.pic]||''}으로 들어가기"><img src="hero/${o.pic}.webp" width="288" height="180" alt=""><span>들어가기</span></a>`:`<span class="hero-pic"><img src="hero/${o.pic}.webp" width="288" height="180" alt=""></span>`):'';
hb.innerHTML=`${pic_}<div class="hero-txt"><b>${NAME(k)}</b><p>${text.replace('고장 난','고장\u00a0난')}</p></div>${o.next?'<button type="button" class="hero-next">다음</button>':o.to&&k==='qu'?`<a class="hero-next" href="${o.to}">공주 구하러 가기</a>`:''}`;hb.className='hero-say'+(pic_?' has':'');hb.hidden=false;hb.style.setProperty('--who',k==='an'?'var(--deep)':k==='qu'?'var(--navy)':FRIENDS[k].c);bw=hb.offsetWidth;bh=hb.offsetHeight;tell(NAME(k)+': '+text);
if(!still)hb.firstElementChild.parentNode.animate([{opacity:0,scale:.7},{opacity:1,scale:1.04,offset:.7},{opacity:1,scale:1}],{duration:320,easing:'cubic-bezier(.2,.8,.2,1)'});if(still)draw(0)};
const quiet=()=>{hb.hidden=true;hb.innerHTML='';talkK=null};
/* 말이 끝나고 읽을 시간도 지나야 다음으로 간다. 「다음」을 누르면 바로 */
const line=(k,t,o)=>new Promise(ok=>{const n=run;say(k,t,o);const nx=$('.hero-next',hb);let d=0;const fin=v=>{if(!d){d=1;ok(v)}};if(o.next)nx.onclick=()=>{snd('tap');hush();fin(1)};if(still){talk(t,k);return}const least=wait(1500+t.length*105);(async()=>{if(!store.mute&&talk(t,k))await new Promise(r=>{vend=r;setTimeout(r,t.length*330+5000)});await least;await wait(350);if(run===n&&alive())fin(0)})()});
const front=k=>{const o=A[k];if(k==='an')put(o,homeOf('an')[0],Math.min(lim.z,homeOf('an')[1]));else{const c=lim.up?W*.5:lerp(lim.left,lim.right,k==='key'?.64:.58+.07*(BOTS.indexOf(k)%3));put(o,un(c,lim.z),lim.z);if(!lim.up&&Math.abs(o.tx-A.an.x)<2*lim.s)put(o,A.an.x+2.1*lim.s,lim.z)}};
async function goTo(k){const o=A[k];if(k==='qu')return;if(still){settle();front(k);o.x=o.tx;o.z=o.tz;return}front(k);o.out=0;o.mode='tour';o.there=false;for(let i=0;i<40&&!o.there&&alive();i++)await wait(60);hop(o,2.6)}
const free=k=>{const o=A[k];if(o&&o.mode==='tour'){o.mode='idle';o.until=performance.now()/1e3+rnd(.4,1.2)}};
const stop=()=>{run++;hush();if(talkK)free(talkK);Object.keys(A).forEach(free);quiet();tb.textContent='설명 듣기'};
async function tour(){stop();const n=run;tb.textContent='설명 그만';for(const[k,t,p,pic,to]of TOUR){if(run!==n||!alive())return;await goTo(k);if(run!==n||!alive())return;if(k==='key')snd('stamp');await line(k,t,{pose:p,pic,to,next:k!=='an'||t!==TOUR[TOUR.length-1][1]});if(run!==n||!alive())return;free(k);quiet()}if(run===n)stop()}
async function tap(k){snd('tap');if(k==='an')return tour();stop();const n=run,o=A[k],[t,pic,to]=TAP[k];if(still)await goTo(k);else hop(o,3.2);if(k==='qu')Q.stay=1;else{o.mode='tour';o.tx=o.x;o.tz=o.z}await line(k,t,{pose:'joy',pic,to});if(run!==n||!alive())return;await wait(900);if(run!==n)return;free(k);quiet();if(k==='qu')Q.stay=0}
tb.onclick=()=>{snd('tap');talkK||tb.textContent==='설명 그만'?stop():tour()};
/* 물음표 대왕이 이따금 문에서 엿본다 */
async function peek(){for(;;){await wait(rnd(15e3,24e3));if(!alive())return;if(talkK||document.hidden)continue;Object.assign(Q,{hide:false,x:DOOR.x+1.9,z:-5.1,pose:'hi',y:0});const go=async to=>{const a=Q.x,s=performance.now();for(;;){const q=clamp((performance.now()-s)/520,0,1);Q.x=lerp(a,to,q*q*(3-2*q));if(q>=1||!alive())return;await wait(16)}};await go(DOOR.x+.1);BOTS.forEach(b=>{if(Math.random()<.6&&A[b].mode!=='tour'){hop(A[b],2.8)}});Q.pose='joy';Q.vy=2.2;await wait(3200);while(Q.stay&&alive())await wait(300);await go(DOOR.x+2);Q.hide=true}}
/* ---------- 들어올 때 ---------- */
const G=$$('.hero-ln img',box),out=$$('.hero-ln.out img',box);
const fall=(e,d,h=1)=>e.animate([{transform:`translateY(${-135*h}%) rotate(${rnd(-22,22)}deg)`,opacity:0,easing:'cubic-bezier(.5,0,.9,.6)'},{opacity:1,offset:.12},{transform:'translateY(0) rotate(0)',offset:.46,easing:'cubic-bezier(.2,.8,.4,1)'},{transform:'translateY(4%) scale(1.13,.8)',offset:.56},{transform:'translateY(-17%) scale(.96,1.06)',offset:.7,easing:'cubic-bezier(.5,0,.9,.6)'},{transform:'none',offset:.84},{transform:'scale(1.04,.95)',offset:.9},{transform:'none'}],{duration:880,delay:d,fill:'backwards'});
const fly=(e,d)=>{const r=e.getBoundingClientRect(),b=box.getBoundingClientRect(),p=pj(DOOR.x,1.6,DOOR.z),dx=b.left+p[0]-r.left-r.width/2,dy=b.top+p[1]-r.top-r.height/2,K=[];for(let i=0;i<=14;i++){const q=i/14,arc=-Math.sin(q*Math.PI)*Math.min(H*.42,Math.abs(dx)*.4);K.push({transform:`translate(${dx*(1-q)}px,${dy*(1-q)+arc}px) scale(${lerp(.22,1,Math.min(1,q*1.35))}) rotate(${(1-q)*-300}deg)`,opacity:q<.04?0:1,offset:q*.72})}K.push({transform:'translateY(5%) scale(1.18,.74)',offset:.79},{transform:'translateY(-14%) scale(.94,1.08)',offset:.88},{transform:'none'});return e.animate(K,{duration:1080,delay:d,fill:'backwards'})};
const swing=ms=>{leaf.style.transition=ms?`transform ${ms}ms cubic-bezier(.3,1.35,.5,1)`:'none';leaf.style.transform='rotateY(-104deg)'};
async function enterAll(){if(still){swing(0);settle();Promise.all([...G.map(e=>e.decode().catch(()=>{}))]);return}
if(!first){swing(0);settle();G.forEach((e,i)=>fall(e,i*45,.5));$$('.acts .btn',box).forEach((e,i)=>e.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:320,delay:160+i*60,fill:'backwards',easing:'cubic-bezier(.2,.8,.2,1)'}));return}
settle();A.an.x=A.an.tx;BOTS.forEach(k=>{const o=A[k];o.fx=o.x;o.fz=o.z;o.hide=true});
G.filter(e=>!out.includes(e)).forEach((e,i)=>fall(e,120+i*95));
$$('.words p span',box).forEach((e,i)=>e.animate([{opacity:0,transform:'translateY(70%)'},{opacity:1,transform:'none'}],{duration:420,delay:620+i*80,fill:'backwards',easing:'cubic-bezier(.2,.8,.2,1)'}));
$$('.acts .btn',box).forEach((e,i)=>e.animate([{opacity:0,transform:'translateY(18px) scale(.92)'},{opacity:1,transform:'translateY(-3px) scale(1.02)',offset:.7},{opacity:1,transform:'none'}],{duration:420,delay:420+i*90,fill:'backwards',easing:'cubic-bezier(.2,.8,.2,1)'}));
out.forEach((e,i)=>fly(e,1000+i*150));
leaf.animate([{transform:'rotateY(0) translateX(0)'},{transform:'rotateY(0) translateX(-1.5%)'},{transform:'rotateY(0) translateX(1.5%)'},{transform:'rotateY(0) translateX(-1.2%)'},{transform:'rotateY(0) translateX(0)'}],{duration:340,delay:480});
await wait(860);if(!alive())return;swing(560);snd('door');await wait(520);
for(const k of['key','eq','plus','div','times','minus']){if(!alive())return;const o=A[k];Object.assign(o,{hide:false,x:DOOR.x+rnd(-.15,.15),z:-6.2,tx:DOOR.x,tz:-3.2,out:1,go:.6});(async()=>{while(o.out&&alive())await wait(30);if(!alive()||o.drag)return;put(o,o.fx,o.fz);o.go=.6;o.out=1;if(k==='key'||k==='div')hop(o,3)})();await wait(300)}
await wait(1500)}
/* ---------- 돌리기 ---------- */
const frame=n=>{if(!alive())return;raf=requestAnimationFrame(frame);const dt=Math.min(.05,(n-last)/1e3),t=n/1e3;last=n;if(document.hidden)return;for(const k in A)if(!A[k].hide)step(A[k],dt,t);apart(dt);draw(t);if((frame.c=(frame.c||0)+1)%4===0)spots()};
const mvp=e=>{const r=box.getBoundingClientRect();ptr=[e.clientX-r.left,e.clientY-r.top];ptrT=performance.now()};
const rs=()=>{if(!alive())return;size();if(still){settle();draw(0);spots()}else{for(const k in A){const o=A[k];if(k==='qu')continue;if(o.fx!==undefined)[o.fx,o.fz]=homeOf(k);put(o,o.tx||o.x,o.tz||o.z);if(!o.out){const[a,b]=span(o.z,o);o.x=clamp(o.x,a,b);o.z=Math.min(o.z,lim.z)}}}if(!hb.hidden){bw=hb.offsetWidth;bh=hb.offsetHeight}};
const ro=new ResizeObserver(rs);ro.observe(box);box.addEventListener('pointermove',mvp);
G.forEach(e=>e.parentNode.addEventListener('click',q=>{if(q.target===e&&!still){snd('gem');fall(e,0,.25)}}));
Object.values(IM).length;BOTS.forEach(k=>['head','body','armL','armR'].forEach(p=>img(`hero/${k}-${p}.webp`)));['footL','eye','pupil','smile'].forEach(p=>img(`hero/${p}.webp`));['hi','teach','joy'].forEach(p=>['','-m','-b'].forEach(q=>AN[p]>1||!q?img(`cast/an-${p}${q}.webp`):0));img('cast/qu-hi.webp');img('cast/qu-joy.webp');
const old=closeGame;closeGame=()=>{closeGame=()=>{};on=false;run++;cancelAnimationFrame(raf);ro.disconnect();hush()};
V.heroNow=()=>({A,lim,talkK,still,stop,tour,tap,pj,size:[W,H,PW]});
Promise.race([Promise.all([...G.map(e=>e.decode().catch(()=>{})),...Object.values(IM).filter(i=>/key-|eye|foot|an-hi\.webp/.test(i.src)).map(i=>i.decode().catch(()=>{}))]),wait(2500)]).then(async()=>{if(!alive())return;size();box.classList.add('go');if(!still)raf=requestAnimationFrame(n=>{last=n;frame(n)});await enterAll();if(!alive())return;if(still){Promise.all(Object.values(IM).map(i=>i.decode().catch(()=>{}))).then(()=>{if(alive()){draw(0);spots()}});return}peek();if(first&&!talkK)tour()})};
})();
