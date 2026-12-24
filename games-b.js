/* 도형과 측정 모둠 b: 1-2 사각형의 개수, 1-6 스프링클러, 1-7 시트지. 놀이판은 가로 400, 세로 300칸 무대.
   바탕과 조각은 characters/boards-b.js. 책의 물음은 글자 그대로, 새 문제는 src:NEW */
(()=>{
const B_=n=>`board/b-${n}.webp`,bpic=n=>`background-image:url(${B_(n)})`;
const sum=a=>a.reduce((x,y)=>x+y,0),span=(a,b)=>Array.from({length:Math.max(0,b-a+1)},(_,i)=>a+i);
const rnd=seed=>{const r=R0(seed);r();return{f:r,int:(a,b)=>a+Math.floor(r()*(b-a+1)),one:A=>A[Math.floor(r()*A.length)]}};

/* ================= 1-2 크고 작은 사각형 ================= */
const RING=['red','green','orange','purple','pink'];
/* 판 안의 w×h 자리(빠진 칸은 뺀다) */
const spots=(a,b,w,h,out=[])=>{const P=[];for(let y=0;y+h<=b;y++)for(let x=0;x+w<=a;x++)if(span(x,x+w-1).every(i=>span(y,y+h-1).every(j=>!out.includes(i+','+j))))P.push([x,y,w,h]);return P};
const allRects=(a,b,out,sq)=>span(1,a).flatMap(w=>span(1,b).flatMap(h=>sq&&w!==h?[]:spots(a,b,w,h,out)));
/* 사각형인 것과 아닌 것(책 10쪽) */
const SHAPES=[['M8 8H56V56H8Z',1],['M14 10L56 18L42 44L10 56Z',1],['M20 10H48L58 54H6Z',1],['M6 54L52 10H18L58 54Z',0],['M20 16L12 54H58L50 10H22',0],['M14 12H50L58 54H8ZM14 12Q32 26 50 12',0]];
SHAPES[5]=['M10 12Q32 28 54 12L58 54H6Z',0];

function sqBoard(el,g){let S,st,A,Bn,out,u,x0,y0,fw,fh,at,found,tally,ready,corner,down=null,picked;const api={};
const layout=()=>{u=Math.min(S.u||72,Math.floor(262/A),Math.floor(266/Bn));x0=Math.round(145-A*u/2);y0=Math.round(150-Bn*u/2)};
const has=(x,y)=>x>=0&&y>=0&&x<A&&y<Bn&&!out.includes(x+','+y);
const frame=([x,y,w,h],cls='')=>{const t=Math.max(5,Math.min(10,Math.round(u*.17))),c=RING[(Math.max(w,h)-1)%5];return`<i class="b-fr ${cls}" style="${at2(x0+x*u-2,y0+y*u-2,w*u+4,h*u+4)};border-width:${t}px;border-image-source:url(${B_('ring-'+c)})"></i>`};
const key=(x,y,w,h)=>[x,y,w,h].join();
const mine=()=>[...found].map(k=>k.split(',').map(Number)).filter(p=>p[2]===fw&&p[3]===fh);
const side=()=>{if(tally.length)return`<div class="b-tal" style="${at2(290,8,104,284)}">${tally.slice(-10).map(t=>t.head?`<p class="hd">${t.l}</p>`:`<p><i style="background:var(--t-${RING[(t.c-1)%5]})"></i><span>${t.l}</span><b>${t.n}</b></p>`).join('')}</div>`;
if(S.tool==='frame'){const step=(k,v,n)=>`<div class="b-stp" style="${at2(290,k==='w'?14:80,104,58)}"><em>${n} ${v}칸</em><button type="button" class="n-b" data-${k}="-1" aria-label="틀 ${n} 줄이기">－</button><button type="button" class="n-b" data-${k}="1" aria-label="틀 ${n} 늘리기">＋</button></div>`;
return(S.fixed?'':step('w',fw,'가로')+step('h',fh,'세로'))+`<p class="b-ct" style="${at2(294,150,96,50)}">이 틀로 찾은 곳<b>${mine().length}</b></p><p class="b-ct" style="${at2(294,206,96,42)}">모두<b>${found.size}</b></p><button type="button" class="n-b" data-x="1" style="${at2(302,254,80,36)}">지우기</button>`}
if(S.tool==='draw')return`<p class="b-ct" style="${at2(294,70,96,60)}">찾은 것<b>${found.size}${S.goal?`<small>/${S.goal}</small>`:''}</b></p><p class="b-ct wide" style="${at2(292,140,102,60)}">${S.sq?'정사각형만 세요':'직사각형을 세요'}</p>`;return''};
const marks=()=>S.tool==='frame'&&!tally.length?mine().map(([x,y,w,h])=>`<i class="b-mk" style="${at2(x0+(x+w/2)*u-4,y0+(y+h/2)*u-4,8)}"></i>`).join(''):'';
const draw=()=>{if(S.shapes){st.stg.innerHTML=SHAPES.map(([d],i)=>`<button type="button" class="b-shp ${picked.has(i)?'sel':''}" data-s="${i}" style="${at2(30+i%3*118,28+Math.floor(i/3)*128,106,116)}" aria-label="${i+1}번 도형" aria-pressed="${picked.has(i)}"><svg viewBox="0 0 64 64"><path d="${d}"/></svg><b>${i+1}</b></button>`).join('');$$('[data-s]',st.stg).forEach(b=>b.onclick=()=>shape(+b.dataset.s));return}
st.stg.innerHTML=span(0,Bn-1).flatMap(y=>span(0,A-1).filter(x=>has(x,y)).map(x=>`<button type="button" class="b-cell" data-c="${x},${y}" style="${at2(x0+x*u,y0+y*u,u)};${bpic('tile')}" aria-label="${y+1}번째 줄 ${x+1}번째 칸">${S.star&&S.star[0]===x&&S.star[1]===y?`<span style="font-size:${u*.6}px">★</span>`:''}</button>`)).join('')+(at?frame(at):'')+(corner?frame([...corner,1,1],'pre'):'')+marks()+side();
$$('[data-x]',st.stg).forEach(b=>b.onclick=()=>{found.clear();at=null;snd('tick');draw()});for(const k of['w','h'])$$(`[data-${k}]`,st.stg).forEach(b=>b.onclick=()=>{const d=+b.dataset[k];if(k==='w')fw=Math.max(1,Math.min(A,fw+d));else fh=Math.max(1,Math.min(Bn,fh+d));at=null;tally=[];snd('tap');draw()})};
const shape=i=>{if(ready)return;picked.has(i)?picked.delete(i):picked.add(i);snd('tap');draw();if(picked.size===3){if([...picked].every(k=>SHAPES[k][1])){ready=api.ready=true;g.good(0)}else g.wrong('사각형이 아닌 것이 섞여 있어요. 선분 네 개로 둘러싸였는지 살펴보세요.')}};
const cellAt=e=>{const t=document.elementFromPoint(e.clientX,e.clientY),c=t&&t.closest('[data-c]');return c&&el.contains(c)?c.dataset.c.split(',').map(Number):null};
const slide=([cx,cy])=>{const x=Math.max(0,Math.min(cx,A-fw)),y=Math.max(0,Math.min(cy,Bn-fh));if(!spots(A,Bn,fw,fh,out).some(p=>p[0]===x&&p[1]===y)){g.note('틀이 빠진 칸에 걸쳐요. 다른 곳에 놓아 보세요.','think');return}
if(at&&at[0]===x&&at[1]===y&&at[2]===fw)return;at=[x,y,fw,fh];tally=[];const k=key(x,y,fw,fh);if(!found.has(k)){found.add(k);snd('tap')}else snd('tick');draw();
if(S.goal&&!ready&&mine().length>=S.goal){ready=api.ready=true;g.good(0)}};
const rectOf=(a,b)=>[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.abs(a[0]-b[0])+1,Math.abs(a[1]-b[1])+1];
const take=r=>{const[x,y,w,h]=r;at=r;corner=null;if(!span(x,x+w-1).every(i=>span(y,y+h-1).every(j=>has(i,j)))){snd('dead');at=null;draw();return g.note('빠진 칸이 들어가면 사각형이 아니에요.','think')}if(S.sq&&w!==h){snd('dead');draw();return g.note('가로와 세로의 칸 수가 같아야 정사각형이에요.','think')}
const k=key(x,y,w,h),old=found.has(k);found.add(k);snd(old?'tick':'gem');draw();if(old)return g.note('이미 찾은 사각형이에요.');if(S.goal&&found.size===S.goal){ready=api.ready=true;return g.good(0)}g.note('찾았어요. 또 있어요.','joy')};
const pd=e=>{const c=cellAt(e);if(!c||ready||S.tool==='none')return;e.preventDefault();down={c,moved:0};if(S.tool==='frame')slide(c)};
const pm=e=>{if(!down||ready&&S.tool==='draw')return;const c=cellAt(e);if(!c)return;if(S.tool==='frame'){if(c.join()!==down.c.join()){down.c=c;slide(c)}}else if(c.join()!==down.c.join()){down.moved=1;down.to=c;at=rectOf(down.c,c);corner=null;draw()}};
const pu=e=>{if(!down)return;const d=down;down=null;if(S.tool!=='draw'||ready)return;if(e.type==='pointercancel'){at=null;return draw()}if(d.moved)return take(rectOf(d.c,d.to));if(corner)return take(rectOf(corner,d.c));corner=d.c;at=null;snd('tick');draw();g.note('마주 보는 끝 칸을 눌러요. 같은 칸을 누르면 한 칸짜리예요.')};
el.addEventListener('pointerdown',pd);addEventListener('pointermove',pm);addEventListener('pointerup',pu);addEventListener('pointercancel',pu);
const reset=()=>{found=new Set();tally=[];at=null;corner=null;ready=api.ready=false;picked=new Set()};
return give(api,{ready:false,get S(){return S},get found(){return found},
set(s){S={tool:'none',...s};A=S.a||1;Bn=S.b||1;out=S.out||[];fw=(S.fixed||[1,1])[0];fh=(S.fixed||[1,1])[1];reset();st&&st.stop();st=stage(el,S.bg||'desk');layout();draw()},
reset(){reset();draw()},
/* 풀이용: 판을 바꾸고, 틀을 한 칸씩 밀며 센다 */
grid(a,b,o={}){A=a;Bn=b;out=o.out||[];S={...S,star:o.star,tool:'none'};if(!o.keep)tally=[];at=null;layout();draw()},
head(l){tally.push({head:1,l});draw()},clearTally(){tally=[];at=null;draw()},
async sweep(h,list,label){if(!list.length)return;const t={l:label,n:0,c:Math.max(list[0][2],list[0][3])};tally.push(t);const d=Math.max(70,Math.min(420,2200/list.length));for(let i=0;i<list.length;i++){at=list[i];t.n=i+1;if(!h.fast){draw();snd('tick');await h.wait(d)}}draw()},
/* 센 수를 한 줄에 적는다 */
line(label,n,c=1){tally.push({l:label,n,c});draw()},
show(r){at=r;draw()},
solve(){if(S.shapes){for(const i of[0,1,2])if(!picked.has(i))shape(i);return}if(S.tool==='frame'){for(const p of spots(A,Bn,fw,fh,out))slide([p[0],p[1]]);return}if(S.tool==='draw')for(const r of allRects(A,Bn,out,S.sq))if(!ready&&!found.has(key(...r)))take(r)},
close(){down=null;el.removeEventListener('pointerdown',pd);removeEventListener('pointermove',pm);removeEventListener('pointerup',pu);removeEventListener('pointercancel',pu);st&&st.stop()}})}

/* ================= 1-6 스프링클러 ================= */
const CM=300/9.8,FX=10,FY=11,PT=[...'ABCD'],NO=[...'①②③'];
const xy=([a,b])=>[FX+a*CM,FY+b*CM],far=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
/* 책 27쪽 그림의 자리(cm). 거리는 「~m까지」이므로 올려서 잰다 */
const BOOK={sp:[[2.141,1.429],[2.141,7.425],[8.286,5.591]],pts:[[4.226,3.157],[5.735,5.298],[6.691,3.986],[4.783,7.855]]};
const R0B={a:3,W:100,k:15},dist=(s,p)=>Math.ceil(far(s,p)-1e-6),water=(r,d)=>Math.max(0,r.W-r.k*Math.max(0,d-r.a));
const amounts=(sp,pts,r)=>pts.map(p=>sum(sp.map(s=>water(r,dist(s,p)))));
const RCOL=['#4a525a','#0064a6','#b83c0c'];
function fieldBoard(el,g){let S,st,sp,pts,bk,rul,sel,vals,bad,tot,ready,miss,hand=null,side,drops=[];const api={};
const max=()=>S.max||S.rule.W*Math.max(1,S.sp.length);
/* 거리 글자가 양동이, 이름, 물의 양과 겹치지 않는 자리를 선 가까이에서 찾는다 */
let tags='',used=[];
const hitB=(x,y,q)=>Math.max(0,Math.min(x+17,q[2])-Math.max(x-17,q[0]))*Math.max(0,Math.min(y+10,q[3])-Math.max(y-10,q[1]));
const spot=(a,b,L,ux,uy)=>{const Q=[...used];sp.forEach(s=>{const[x,y]=xy(s);Q.push([x-18,y-18,x+18,y+18],[x+8,y-24,x+28,y-4])});pts.forEach((p,i)=>{const[x,y]=xy(p),on=bk[i]!==null||S.mode==='move';if(on){Q.push([x-20,y-33,x+28,y+12],[x-37,y-31,x-17,y-11]);if(y>262)Q.push([x-30,y-52,x+30,y-35]);else Q.push([x-30,y+13,x+30,y+30])}else Q.push([x-10,y-10,x+10,y+10],[x-28,y-10,x-9,y+9])});
let best=null;for(const o of[14,-14,19,-19,0,26,-26])for(const f of[.45,.55,.35,.65,.28,.72,.2,.8]){const x=a[0]+ux*L*f-uy*o,y=a[1]+uy*L*f+ux*o;if(x<30||x>300||y<22||y>280)continue;const c=sum(Q.map(q=>hitB(x,y,q)))*10+Math.abs(o)*.4+Math.abs(f-.45)*20;if(!best||c<best[0])best=[c,x,y]}
const[,x,y]=best||[0,a[0]+ux*L*.45,a[1]+uy*L*.45];used.push([x-18,y-11,x+18,y+11]);return[x,y]};
const ruler=(j,i,n,label)=>{const a=xy(sp[j]),b=xy(pts[i]),L=far(a,b),ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L,D=dist(sp[j],pts[i]),k=n===undefined?D:n,end=Math.min(L,k*CM);let s=`<path class="rl" style="stroke:${RCOL[j]}" d="M${a}L${a[0]+ux*end} ${a[1]+uy*end}"/>`;
for(let t=1;t<=k;t++){const d=Math.min(L,t*CM),x=a[0]+ux*d,y=a[1]+uy*d;s+=`<path class="rl tk" style="stroke:${RCOL[j]}" d="M${x-uy*5} ${y+ux*5}L${x+uy*5} ${y-ux*5}"/>`}
if(label){const[x,y]=spot(a,b,L,ux,uy);tags+=`<g class="lb"><rect x="${x-16}" y="${y-9}" width="32" height="18" rx="6"/><text x="${x}" y="${y+4.5}" style="fill:${RCOL[j]}">${label}</text></g>`}return s};
const bucket=(x,y,v,full,cls='')=>`<i class="b-bk ${cls}" style="${at2(x-20,y-33,40,45)};${bpic(full?'bucket-full':'bucket')}"></i><i class="b-gg" style="${at2(x+18,y-24,9,34)}"><b style="height:${Math.min(100,v/max()*100)}%"></b></i>`;
const spr=(j,x,y)=>`<button type="button" class="b-sp ${sel==='s'+j?'sel':''}" data-s="${j}" style="${at2(x-19,y-19,38)};${bpic('sprinkler')}" aria-label="스프링클러 ${NO[j]}" ${S.mode==='move'?'':'tabindex="-1"'}></button>`+(S.num?`<em class="b-no" style="${at2(x+10,y-22,16)}">${NO[j]}</em>`:'');
const gauge=()=>{const D=span(3,9);return`<button type="button" class="b-sp" tabindex="-1" style="${at2(340,26,40)};${bpic('sprinkler')}" aria-label="스프링클러"></button><svg class="b-l" viewBox="0 0 400 300" aria-hidden="true">${drops.join('')}<path class="ax" d="M24 172H300"/>${D.map((d,k)=>`<path class="ax" d="M${39+k*41} 167v10"/>`).join('')}</svg>`+D.map((d,k)=>{const x=39+k*41,v=vals[k],full=v!==undefined;return bucket(x-4,92,full?v:0,full)+`<p class="b-d" style="${at2(x-20,180,40,18)}">${d} m</p><button type="button" class="b-slot ${sel===k?'sel':''} ${bad.includes(k)?'bad':''}" data-k="${k}" style="${at2(x-19,202,38,36)}" aria-label="${d} m 칸${full?' '+v:''}">${full?v:''}</button>`}).join('')+S.chips.map((v,i)=>`<button type="button" class="n-b" data-v="${v}" style="${at2(14+i*42,246,40,38)};padding:0">${v}</button>`).join('')};
const draw=()=>{if(S.mode==='gauge'){st.stg.innerHTML=gauge();wire();return}
const am=S.mode==='move'?amounts(sp,pts,S.rule):null;tags='';used=[];
st.stg.innerHTML=(S.mode==='move'?'<div class="b-hit" data-f="1" style="left:10px;top:11px;width:300px;height:278px"></div>':'')+`<svg class="b-l" viewBox="0 0 400 300" aria-hidden="true">${rul.map(r=>ruler(r.j,r.i,r.n,r.label)).join('')}</svg>`
+pts.map((p,i)=>{const[x,y]=xy(p),on=bk[i]!==null||am,v=am?am[i]:bk[i]??vals[i]??0,txt=am?`${v} L`:bk[i]!==null?(S.tags?`${v} L`:''):vals[i]!==undefined?`${vals[i]} L`:'';return(on?bucket(x,y,v,v>0,am&&v>=S.goal?'ok':''):`<i class="b-pt" style="${at2(x-9,y-9,18)};${bpic('dot')}"></i>`)+`<em class="b-nm" style="${at2(x-(on?36:28),y-(on?30:10),18)}">${S.names?S.names[i]:PT[i]}</em>`+(txt?`<p class="b-v ${bad.includes(i)?'bad':''} ${am&&v>=S.goal?'ok':''}" style="${at2(x-30,y+(y>262?-52:13),60,17)}">${txt}</p>`:'')+(S.mode==='move'?'':`<button type="button" class="b-tap ${sel===i?'sel':''}" data-p="${i}" style="${at2(x-22,y-22,44)}" aria-label="지점 ${PT[i]}"></button>`)}).join('')
+(tags?`<svg class="b-l top" viewBox="0 0 400 300" aria-hidden="true">${tags}</svg>`:'')+drops.join('').replace(/^(.+)$/,'<svg class="b-l top" viewBox="0 0 400 300" aria-hidden="true">$1</svg>')+sp.map((s,j)=>spr(j,...xy(s))).join('')
+(S.mode==='choose'&&!side.length?S.chips.map((v,i)=>`<button type="button" class="n-b" data-v="${v}" style="${at2(333,20+i*44,52,38)};padding:0">${v}</button>`).join(''):'')
+(S.mode==='move'&&!side.length?`<p class="b-ct wide" style="${at2(330,100,58,90)}">목표<b>${S.goal}</b>L 이상</p>`:'')
+(side.length?`<div class="b-tal sh" style="${at2(330,18,58,264)}">${side.map(t=>`<p><span>${t[0]}</span><b>${t[1]}</b></p>`).join('')}</div>`:'');wire()};
const wire=()=>{$$('[data-p]',st.stg).forEach(b=>b.onclick=()=>point(+b.dataset.p));$$('[data-v]',st.stg).forEach(b=>b.onclick=()=>chip(+b.dataset.v));$$('[data-k]',st.stg).forEach(b=>b.onclick=()=>{if(ready)return;sel=+b.dataset.k;snd('tick');draw()});
if(S.mode==='move'){$$('[data-s]',st.stg).forEach(b=>b.onpointerdown=e=>{if(ready)return;e.preventDefault();const j=+b.dataset.s;hand={j,from:sp[j].slice(),x:e.clientX,y:e.clientY,moved:0}});const f=$('[data-f]',st.stg);if(f)f.onclick=e=>{if(ready||!String(sel).startsWith('s')||!e.clientX&&!e.clientY)return;const j=+sel.slice(1),from=sp[j].slice();sp[j]=toCm(e);drop(j,from)}}};
const toCm=e=>{const q=st.stg.getBoundingClientRect(),k=q.width/400,snap=(v,m)=>Math.max(.5,Math.min(m,Math.round(v*2)/2));return[snap(((e.clientX-q.left)/k-FX)/CM,9),snap(((e.clientY-q.top)/k-FY)/CM,8.5)]};
const drop=(j,from)=>{if(sp.some((s,i)=>i!==j&&far(s,sp[j])<3-1e-9)){sp[j]=from;snd('dead');draw();return g.note('스프링클러끼리 3 m보다 가까이 놓을 수 없어요.','think')}snd('tap');sel=null;draw();check()};
const mv=e=>{if(!hand)return;if(!hand.moved&&Math.hypot(e.clientX-hand.x,e.clientY-hand.y)<6)return;hand.moved=1;const c=toCm(e);if(c.join()!==sp[hand.j].join()){sp[hand.j]=c;draw()}},up=e=>{if(!hand)return;const d=hand;hand=null;if(!d.moved){sel=sel==='s'+d.j?null:'s'+d.j;snd('tick');draw();if(sel!==null)g.note('옮길 자리를 눌러요.');return}if(e.type==='pointercancel'){sp[d.j]=d.from;return draw()}drop(d.j,d.from)};
addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up);
const check=()=>{if(ready)return;if(S.mode==='move'){const am=amounts(sp,pts,S.rule);if(am.every(v=>v>=S.goal)){ready=api.ready=true;g.good(miss)}return}
const n=S.mode==='gauge'?7:pts.length,ans=S.ans;if(span(0,n-1).some(i=>vals[i]===undefined))return;bad=span(0,n-1).filter(i=>vals[i]!==ans[i]);if(!bad.length){ready=api.ready=true;sel=null;draw();return g.good(miss)}miss++;sel=bad[0];draw();g.wrong(S.mode==='gauge'?'빨간 칸을 다시 살펴볼까요? 1 m 멀어질 때마다 같은 양씩 줄어들어요.':'빨간 곳의 물의 양이 맞지 않아요. 거리를 다시 재어 볼까요?')};
const point=i=>{if(S.mode==='choose'){sel=i;rul=sp.map((_,j)=>({j,i,label:S.label?dist(sp[j],pts[i])+' m':''}));snd('tap');return draw()}if(S.mode==='measure'){sel=i;rul=sp.map((_,j)=>({j,i,label:S.label?dist(sp[j],pts[i])+' m':''}));snd('tap');draw()}};
const chip=v=>{if(ready)return;if(S.mode==='choose'){if(sel===null){return g.note('먼저 지점을 눌러 골라요.')}vals[sel]=v;bad=bad.filter(b=>b!==sel);snd('tap');draw();return check()}
const k=sel!==null&&sel!==undefined?sel:span(0,6).find(i=>vals[i]===undefined);if(k===undefined)return;vals[k]=v;bad=bad.filter(b=>b!==k);snd('tap');const nx=span(0,6).find(i=>vals[i]===undefined);sel=nx===undefined?null:nx;draw();check()};
const init=()=>{sp=S.sp.map(p=>p.slice());pts=S.pts.map(p=>p.slice());bk=pts.map(()=>null);rul=[];sel=null;vals={};bad=[];miss=0;side=[];drops=[];ready=api.ready=false};
/* 물방울이 ㄱ에서 ㄴ으로 포물선을 그리며 간다 */
const fly=async(h,a,b)=>{if(h.fast||calm())return;snd('whoosh');const lift=40+far(a,b)*.12;await h.tween(950,p=>{drops=span(0,11).flatMap(n=>{const t=p*1.55-n*.05;if(t<0||t>1)return[];const x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t-Math.sin(t*Math.PI)*lift;return[`<circle class="dp" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(4.4-n*.2).toFixed(1)}"/>`]});draw()});drops=[];draw()};
return give(api,{ready:false,get S(){return S},get vals(){return vals},get sp(){return sp},
set(s){S=s;init();st&&st.stop();st=stage(el,'b-field');draw()},reset(){init();draw()},
clean(){init();draw()},
/* 자를 한 칸씩 늘여 가며 센다 */
async measure(h,j,i){const D=dist(sp[j],pts[i]),r={j,i,n:0,label:''};rul.push(r);for(let t=1;t<=D;t++){r.n=t;if(!h.fast){r.label=t+' m';draw();snd('tick');await h.wait(260)}}r.n=D;r.label=D+' m';draw()},
rulers(i){rul=sp.map((_,j)=>({j,i,label:dist(sp[j],pts[i])+' m'}));draw()},noRuler(){rul=[];draw()},
/* j번 스프링클러의 물이 i번 지점에 떨어진다 */
async pour(h,j,i){await fly(h,xy(sp[j]),xy(pts[i]));bk[i]=(bk[i]||0)+water(S.rule,dist(sp[j],pts[i]));S={...S,tags:1};draw()},
async fill(h,k){const d=3+k;await fly(h,[360,46],[35+k*41,82]);vals[k]=water(S.rule,d);draw()},
side(t,v){side.push([t,v]);draw()},
amount(i,v){vals[i]=v;draw()},
async move(h,j,to){const from=sp[j].slice();await h.tween(600,p=>{sp[j]=[from[0]+(to[0]-from[0])*p,from[1]+(to[1]-from[1])*p];draw()})},
solve(){if(S.mode==='move'){sp=S.sol.map(p=>p.slice());draw();return check()}const n=S.mode==='gauge'?7:pts.length;for(let i=0;i<n;i++){vals[i]=S.ans[i]}draw();check()},
close(){hand=null;removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);st&&st.stop()}})}

/* ================= 1-7 시트지 ================= */
/* 가로가 a인 조각을 열마다 잘라 채울 때: 세로 b인 온장을 q줄 붙이고 남는 r(=b/m) */
const cutsFor=(x,m)=>Math.floor(x/m)*(m-1)+x%m;
function filmBoard(el,g){let S,st,wins,tray,sel,cuts,len,rot,ready,miss,found,n,fly=null,line=0,scis=null,stack=null,uid=0,done_=[];const api={};
/* 창과 손에 든 시트지는 같은 배율. 시트지가 왼쪽 아래 자리(104×96)에 들어가도록 함께 줄인다 */
const Z=()=>Math.min((386-(S.n-1)*10)/(S.n*S.W),130/S.H,96/Math.max(S.a||1,S.b||1));
const winX=k=>{const z=Z(),w=S.W*z;return 200-(S.n*w+(S.n-1)*10)/2+k*(w+10)};
const free=(k,w,h)=>{const P=wins[k],hit=(x,y)=>P.some(p=>x<p.x+p.w&&p.x<x+w&&y<p.y+p.h&&p.y<y+h),ys=[0,...P.map(p=>p.y+p.h)].sort((a,b)=>a-b),xs=[0,...P.map(p=>p.x+p.w)].sort((a,b)=>a-b);for(const y of ys)for(const x of xs)if(x+w<=S.W&&y+h<=S.H&&!hit(x,y))return{x,y,w,h};return null};
const covered=()=>wins.every(P=>sum(P.map(p=>p.w*p.h))===S.W*S.H);
const sheetAt=(x,y,w,h,cut,cls='',txt='')=>`<i class="b-sh ${cls}" style="${at2(x,y,w,h)};${bpic(cut?'sheet-cut':'sheet')}">${txt}</i>`;
const isCut=p=>!(p.w===S.a&&p.h===S.b||p.w===S.b&&p.h===S.a);
const win=(x,y,w,h,inner='')=>`<i class="b-gl" style="${at2(x,y,w,h)};${bpic('glass')}"></i>${inner}<i class="b-wf" style="${at2(x-5,y-5,w+10,h+10)};border-image-source:url(${B_('wframe')})"></i>`;
const size=(x,y,t,w=70)=>`<p class="b-d" style="${at2(x-w/2,y,w,18)}">${t}</p>`;
const drawWins=()=>{const z=Z(),y=22;let s='';wins.forEach((P,k)=>{const x=winX(k),w=S.W*z,h=S.H*z;s+=win(x,y,w,h,P.map(p=>sheetAt(x+p.x*z,y+p.y*z,p.w*z,p.h*z,isCut(p),p.id===fly?'fly':'')).join(''))+`<button type="button" class="b-tap" data-w="${k}" style="${at2(x,y,w,h)}" aria-label="${k+1}번째 창에 붙이기"></button>`;if(!k)s+=size(x+w/2,y-20,`${S.W} cm`)+`<p class="b-d v" style="${at2(x-4,y+h+6,70,18)}">세로 ${S.H} cm</p>`});return s};
const drawMat=()=>{const z=Z(),p=sel!==null?tray[sel]:null,bx=p?58-p.w*z/2:14,by=p?247-p.h*z/2:200;let s=`<p class="b-d v" style="${at2(14,178,150,18)}">자른 횟수 <b>${cuts}</b>번</p>`;
if(p){const w=p.w*z,h=p.h*z;s+=sheetAt(bx,by,w,h,isCut(p),'big');const l=Math.min(len,p.h-1);if(l>0&&!ready&&S.mode!=='show')s+=`<i class="b-cl" style="${at2(bx-6,by+l*z-1,w+12,2)}"></i>`;if(line)s+=`<i class="b-cl" style="${at2(bx-6,by+line*z-1,w+12,2)}"></i>`;if(scis!==null)s+=`<i class="b-sc" style="${at2(bx-28+scis*(w+16),by+line*z-12,40,27)};${bpic('scissors')}"></i>`;/* 작은 시트지는 이름표가 가리지 않게 아래에 쓴다 */s+=`<p class="b-d b-on" style="${at2(bx+w/2-27,h<=56?by+h+4:by+h/2-9,54,18)}">${p.w}×${p.h}</p>`}
if(S.mode!=='show'&&!ready){s+=`<button type="button" class="n-b" data-new="1" style="${at2(122,178,84,36)}">새 시트지</button><button type="button" class="n-b" data-rot="1" style="${at2(122,220,84,36)}">돌리기</button>`
+`<button type="button" class="n-b" data-l="-1" style="${at2(212,178,36,36)};padding:0" aria-label="자를 길이 줄이기">－</button><p class="b-d v c" style="${at2(249,187,52,18)}">${p?Math.min(len,Math.max(1,p.h-1)):len} cm</p><button type="button" class="n-b" data-l="1" style="${at2(302,178,36,36)};padding:0" aria-label="자를 길이 늘리기">＋</button><button type="button" class="n-b go" data-cut="1" style="${at2(342,178,52,36)};padding:0">자르기</button>`
+(S.whole?`<button type="button" class="n-b" data-all="1" style="${at2(212,220,90,36)};padding:0">온장 채우기</button>`:'')+`<button type="button" class="n-b" data-x="1" style="${at2(308,220,86,36)};padding:0">처음부터</button>`}
if(S.mode==='show'&&done_.length)done_.forEach((d,i)=>{const gap=done_.length>4?40:54,w=Math.min(S.a*Z(),gap-6),x=150+i*gap,hh=w*S.b/S.a;s+=sheetAt(x,196,w,hh,0)+span(1,d.n).map(c=>`<i class="b-cl" style="${at2(x-3,196+hh*c*d.r/S.b-1,w+6,2)}"></i>`).join('')+`<p class="b-d" style="${at2(x,200+hh,w,18)}">${d.n}번</p>`});
if(!(S.mode==='show'&&done_.length))s+=`<div class="b-tray" style="${at2(S.mode==='show'?150:116,S.mode==='show'?220:262,S.mode==='show'?244:280,36)}">${tray.map((q,i)=>`<button type="button" class="${i===sel?'sel':''} ${isCut(q)?'c':''}" data-t="${i}" aria-label="${q.w}×${q.h} 조각">${q.w}×${q.h}</button>`).slice(-7).join('')}</div>`;return s};
/* 한 줄로 이어 붙이기(Hint Q1, Q2) */
const drawLine=()=>{const z=Math.min(5,(S.max>4?344:372)/(S.u*S.max)),x=200-S.u*S.max*z/2,y=70,h=Math.min(90,S.hh*z);return span(0,n-1).map(i=>sheetAt(x+i*S.u*z,y,S.u*z,h,0,i===n-1&&fly?'fly':'')+`<p class="b-d" style="${at2(x+(i+1)*S.u*z-26,y+h+18,52,18)}">${(i+1)*S.u} cm</p>`).join('')+size(x+S.u*z/2,y-24,`${S.u} cm`)+(S.mode!=='line'?'':`<button type="button" class="n-b go" data-add="1" style="${at2(146,220,108,38)}" ${n>=S.max?'disabled':''}>이어 붙이기</button><button type="button" class="n-b" data-clr="1" style="${at2(266,221,80,36)}">처음부터</button>`)};
/* 세로 길이가 같은 시트지를 위아래로(Hint Q3) */
const drawFit=()=>{const z=216/S.H,x=44,y=34,w=110,L=stack||len,k=stack?Math.ceil(S.H/stack):0,exact=stack&&S.H%stack===0;let inner='';if(stack){const c=Math.floor(S.H/stack);inner=span(0,c-1).map(i=>sheetAt(x,y+i*stack*z,w,stack*z,0,stack*z<5?'thin':'')).join('')+(exact?'':sheetAt(x,y+c*stack*z,w,stack*z,1,'over'))}
return win(x,y,w,216,inner)+size(x+w/2,y-24,`세로 ${S.H} cm`,110)+`<p class="b-d v" style="${at2(182,38,200,22)}">시트지의 세로: <b>${len}</b> cm</p>`+(S.mode==='show'?'':[[-10,'－10'],[-1,'－1'],[1,'＋1'],[10,'＋10']].map(([d,t],i)=>`<button type="button" class="n-b" data-l="${d}" style="${at2(182+i*52,66,46,36)};padding:0">${t}</button>`).join('')+`<button type="button" class="n-b go" data-try="1" style="${at2(220,110,132,38)}">이어 붙여 보기</button>`)+(stack?`<p class="b-d v" style="${at2(182,156,210,22)}">${exact?`${k}장으로 딱 맞아요`:'딱 맞지 않아요'}</p>`:'')+`<p class="b-d v" style="${at2(182,188,200,18)}">딱 맞는 길이</p><ol class="b-fd" style="${at2(182,210,212,70)}">${found.map(v=>`<li>${v} cm <small>${S.H/v}장</small></li>`).join('')}</ol>`};
/* 눈높이 아래에 붙이기(개념) */
const drawRoom=()=>`${win(110,40,180,200,n?sheetAt(110,140,180,100,0,'soft'+(fly?' fly':'')):'')}<i class="b-eye" style="${at2(70,139,260,2)}"></i><p class="b-d v" style="${at2(304,130,80,20)}">눈높이</p>`;
const draw=()=>{st.stg.innerHTML=S.mode==='room'?drawRoom():S.mode==='line'||S.mode==='linez'?drawLine():S.fit?drawFit():drawWins()+drawMat();wire();fly=null};
const wire=()=>{const on=(q,f)=>$$(q,st.stg).forEach(b=>b.onclick=()=>f(b));
on('[data-add]',()=>{if(n<S.max){n++;fly=1;snd('tap');draw()}});on('[data-clr]',()=>{n=1;snd('tick');draw()});
on('[data-l]',b=>{const d=+b.dataset.l,top=S.fit?S.H:(sel!==null?tray[sel].h-1:S.b-1);len=Math.max(1,Math.min(Math.max(1,top),(S.fit?len:Math.min(len,Math.max(1,top)))+d));stack=null;snd('tick');draw()});
on('[data-try]',()=>attempt(len));on('[data-new]',()=>{take();snd('tap');draw()});on('[data-rot]',()=>{if(sel===null){rot=!rot;take();}else{const p=tray[sel];[p.w,p.h]=[p.h,p.w]}snd('tick');draw()});
on('[data-cut]',()=>cut());on('[data-all]',()=>{if(ready)return;const p=sel!==null?tray[sel]:null,whole=p&&!isCut(p)?p:{w:S.a,h:S.b};let any=0;wins.forEach((_,k)=>{let q;while((q=free(k,whole.w,whole.h))){wins[k].push({...q,id:++uid});any=1}});if(!any)return g.note('온장이 더 들어갈 자리가 없어요.');if(p&&!isCut(p)){tray.splice(sel,1);sel=tray.length?tray.length-1:null}snd('gem');draw();done()});
on('[data-x]',()=>{init();snd('tick');draw()});on('[data-t]',b=>{sel=+b.dataset.t;snd('tick');draw()});on('[data-w]',b=>paste(+b.dataset.w))};
const take=()=>{tray.push({w:rot?S.b:S.a,h:rot?S.a:S.b});sel=tray.length-1;if(tray.length>12){tray.shift();sel--}};
const cut=()=>{if(ready)return;if(sel===null)return g.note('먼저 새 시트지를 꺼내요.');const p=tray[sel];if(p.h<2)return g.note('더 자를 수 없어요. 돌려서 잘라 보세요.');const l=Math.min(len,p.h-1);tray.splice(sel,1,{w:p.w,h:l},{w:p.w,h:p.h-l});cuts++;snd('stamp0');draw()};
const paste=k=>{if(ready||S.mode==='show')return;if(sel===null)return g.note('먼저 새 시트지를 꺼내요.');const p=tray[sel],q=free(k,p.w,p.h);if(!q){snd('dead');return g.note(`이 창에는 ${p.w}×${p.h} 조각이 들어갈 자리가 없어요. 돌리거나 잘라 보세요.`,'think')}q.id=fly=++uid;wins[k].push(q);tray.splice(sel,1);const same=tray.findIndex(t=>t.w===p.w&&t.h===p.h);sel=same>=0?same:tray.length?tray.length-1:null;snd('tap');draw();done()};
const done=()=>{if(!covered())return;if(S.goal!==undefined){if(cuts<=S.goal){ready=api.ready=true;draw();return g.good(miss)}miss++;return g.wrong(`창은 다 덮었는데 ${cuts}번 잘랐어요. 더 적게 자를 수 있어요. 「처음부터」를 눌러 다시 해 봐요.`)}g.note(`창을 빈틈없이 덮었어요. 자른 횟수는 ${cuts}번이에요. 더 적게 자를 수 있는지도 생각해 봐요.`,'joy')};
const attempt=v=>{stack=v;if(S.H%v){snd('dead');draw();return g.note(`${v} cm씩 이어 붙이면 ${S.H} cm에 딱 맞지 않아요.`,'think')}if(v===S.H&&S.many){snd('tick');draw();return g.note('한 장으로 딱 맞아요. 여러 장을 이어 붙이는 길이를 찾아봐요.')}if(!found.includes(v)){found.push(v);found.sort((a,b)=>a-b);snd('gem');g.note('찾았어요. 또 있을까요?','joy')}else{snd('tick');g.note('이미 찾은 길이예요.')}draw();if(!ready&&found.length===S.goal){ready=api.ready=true;g.good(0)}};
const init=()=>{wins=span(1,S.n||1).map(()=>[]);tray=[];sel=null;cuts=0;rot=false;len=S.fit?1:Math.floor((S.b||2)/2);found=[];miss=0;line=0;scis=null;stack=null;done_=[];n=S.start??1;ready=api.ready=false;if(!S.fit&&S.mode!=='line'&&S.mode!=='room'&&S.mode!=='show')take()};
return give(api,{ready:false,get S(){return S},get cuts(){return cuts},get wins(){return wins},
set(s){S=s;init();st&&st.stop();st=stage(el,s.bg||'desk');draw()},reset(){init();draw()},
/* 풀이용 */
/* 창마다 아직 비어 있는 아래 띠를 가로 한 장 너비씩 점선으로 두른다 */
async gaps(h){const z=Z(),r=S.H%S.b;if(!r)return;for(let k=0;k<S.n;k++)for(let i=0;i<S.W/S.a;i++){const x=winX(k)+i*S.a*z,y=22+(S.H-r)*z;await h.poly([[x+1,y],[x+S.a*z-1,y],[x+S.a*z-1,y+r*z],[x+1,y+r*z]],{c:'red',w:2,ms:110})}},
show(){done_=[];S={...S,mode:S.mode==='line'?'linez':'show'};tray=[];sel=null;cuts=0;wins=wins.map(()=>[]);draw()},
async join(h,k){while(n<k){n++;fly=1;if(!h.fast){draw();snd('tap');await h.wait(420)}}n=k;draw()},
eye(){n=1;fly=1;draw()},
async tryLen(h,v){len=v;stack=v;if(S.H%v===0&&v!==S.H&&!found.includes(v))found.push(v);else if(v===S.H&&!found.includes(v))found.push(v);draw();if(!h.fast){snd('tap');await h.wait(650)}},
/* 온장을 차례로 붙인다. 가로 방향(turn=0)이나 세로 방향(turn=1) */
async lay(h,turn){const w=turn?S.b:S.a,hh=turn?S.a:S.b;wins=wins.map(()=>[]);for(let k=0;k<S.n;k++){let q;while((q=free(k,w,hh))){q.id=fly=++uid;wins[k].push(q);if(!h.fast){draw();await h.wait(Math.max(40,900/(S.n*Math.floor(S.W/w)*Math.floor(S.H/hh))))}}}draw()},
wipe(){done_=[];wins=wins.map(()=>[]);tray=[];sel=null;cuts=0;line=0;scis=null;draw()},
/* 시트지 한 장을 높이 r로 count번 잘라 띠를 만들고 창의 빈 곳에 붙인다 */
async slice(h,r,count,use){tray=[{w:S.a,h:S.b}];sel=0;draw();const strips=[];for(let c=0;c<count;c++){const p=tray[sel];line=r;if(!h.fast){snd('stamp0');await h.tween(520,q=>{scis=q;draw()})}scis=null;line=0;tray.splice(sel,1,{w:p.w,h:r},{w:p.w,h:p.h-r});strips.push(tray[sel]);sel++;cuts++;if(!c)done_.push({r,n:0});done_[done_.length-1].n++;draw();if(!h.fast)await h.wait(200)}
if(tray[sel]&&tray[sel].w===S.a&&tray[sel].h===r)strips.push(tray[sel]);for(const t of strips.slice(0,use)){const k=span(0,S.n-1).find(i=>free(i,t.w,t.h));if(k===undefined)break;const q=free(k,t.w,t.h);q.id=fly=++uid;wins[k].push(q);tray.splice(tray.indexOf(t),1);sel=tray.length?0:null;draw();if(!h.fast){snd('tap');await h.wait(260)}}},
solve(){if(S.fit){for(let v=1;v<=S.H;v++)if(S.H%v===0&&!(S.many&&v===S.H)&&!ready)attempt(v);return}if(S.goal===undefined)return;init();const{a,b,m}=S,r=b/m,x=S.W/a;for(let k=0;k<S.n;k++){let q;while((q=free(k,a,b)))wins[k].push({...q,id:++uid})}let left=x*S.n;while(left>0){const t=Math.min(m,left),c=t===m?m-1:t;cuts+=c;for(let i=0;i<t;i++){const k=span(0,S.n-1).find(j=>free(j,a,r));wins[k].push({...free(k,a,r),id:++uid})}left-=t}draw();done()},
close(){st&&st.stop()}})}

const MB=multi({q:sqBoard,f:fieldBoard,w:filmBoard});

/* ================= 1-2 단계 ================= */
const sq=(o)=>b=>b.q().set(o);
const Q=b=>b.q();
/* 한 판에서 크기별 정사각형을 차례로 센다 */
const sweepSq=async(h,q,a,b,k,label)=>q.sweep(h,spots(a,b,k,k),label||`${k}×${k}`);
const small=(n,f,extra={})=>({...extra,go:async(B,h)=>{const q=Q(B);q.grid(n,n);q.head(`${n}×${n} 판`);for(let k=1;k<=n;k++)await sweepSq(h,q,n,n,k)},f});
const HOWSQ=n=>{const c=span(1,n).map(k=>(n-k+1)**2),t=sum(c);return[
...span(1,n).map(k=>({t:k===1?'가장 작은 1×1 틀을 한 칸씩 밀어 볼게요.':`${k}×${k} 틀도 밀어 봐요.`,f:`${k}×${k} 틀: ${c[k-1]}개`,go:async(B,h)=>{const q=Q(B);if(k===1)q.clearTally();await sweepSq(h,q,n,n,k)}})),
{t:n===1?'틀이 놓인 곳은 한 곳뿐이에요.':'크기별로 센 수를 모두 더해요.',f:n===1?'총 개수: 1개':`총 개수: ${c.join('＋')}＝${t}(개)`}]};
const NEED2='빠뜨린 크기가 없는지, 작은 틀부터 차례로 밀어 보세요.';
const hintQ1=[[1,1],[2,5],[3,14]].map(([n,a])=>({q:'다음 각 도형에서 찾을 수 있는 크고 작은 정사각형의 개수는 몇 개일까요?',sub:`작은 정사각형 (${n}×${n})개로 이루어진 도형`,src:'책 12쪽 Q1',kind:'num',a,say:'틀의 크기를 바꾸고 밀어 보세요.',go:sq({a:n,b:n,tool:'frame'}),tips:['1×1 정사각형만 있는 것이 아니에요. 더 큰 정사각형도 찾아보세요.',NEED2],win:n===1?'1×1 정사각형 1개예요. 총 개수는 1개예요.':`${span(1,n).map(k=>`(${k}×${k})`).reverse().join('＋')}＝${a}(개)예요.`,how:HOWSQ(n)}));
const line3=(a,len,w,title,isRow)=>async(B,h)=>{const q=Q(B);q.head(title);for(let k=1;k<=len;k++){const P=isRow?spots(a[0],a[1],k,1).filter(p=>p[1]===0):spots(a[0],a[1],1,k).filter(p=>p[0]===0);await q.sweep(h,P,`${k}칸`)}};
const HINT2={q:'다음 도형에서 찾을 수 있는 크고 작은 직사각형의 개수는 몇 개일까요?',src:'책 12쪽 Q2',kind:'num',a:18,say:'틀의 가로와 세로를 바꾸며 밀어 보세요.',go:sq({a:3,b:2,tool:'frame'}),tips:['가로 한 줄에서 찾을 수 있는 직사각형부터 세어 보세요.','가로 한 줄의 개수와 세로 한 줄의 개수를 곱해요. 정사각형도 직사각형이에요.'],win:'가로 한 줄에 3＋2＋1＝6(개), 세로 한 줄에 2＋1＝3(개)예요. 6×3＝18(개)예요.',
how:[{t:'먼저 가로 한 줄만 봐요. 길이가 다른 틀을 차례로 밀어요.',f:'가로 한 줄: 3＋2＋1＝6(개)',go:line3([3,2],3,1,'가로 한 줄',1)},
{t:'이번에는 세로 한 줄이에요.',f:'세로 한 줄: 2＋1＝3(개)',ask:{q:'세로 한 줄에서 찾을 수 있는 직사각형은 몇 개일까요?',a:3,u:'개',tip:'한 칸짜리와 두 칸짜리를 모두 세요.'},go:line3([3,2],2,1,'세로 한 줄',0)},
{t:'가로에서 고른 길이 하나와 세로에서 고른 길이 하나가 만나면 직사각형 하나가 돼요. 그래서 두 수를 곱해요.',f:'직사각형: 6×3＝18(개)',ask:{q:'직사각형은 모두 몇 개일까요?',a:18,u:'개',tip:'6개짜리 줄이 3가지 있어요.'},go:async(B,h)=>{const q=Q(B);q.clearTally();q.line('가로',6,1);q.line('세로',3,2);await h.wait(300);q.show([0,0,3,2])}}]};
const BOOK12={q:'다음 그림과 같은 모양의 도형에서 찾을 수 있는 크고 작은 정사각형과 직사각형 개수의 합은 얼마일까요?',src:'책 11쪽',bub:'정사각형과 직사각형을 만드는 데 사용된 작은 사각형을 개수 별로 찾아보세요.',kind:'num',a:130,go:sq({a:4,b:4,tool:'frame'}),tips:['작은 판부터 생각해 보세요. 2×2 판에는 정사각형이 4개와 1개 있어요.','정사각형의 개수와 직사각형의 개수를 따로 구해요.','직사각형은 가로 한 줄의 개수와 세로 한 줄의 개수를 곱해요.'],
win:'정사각형은 16＋9＋4＋1＝30(개), 직사각형은 10×10＝100(개)예요. 합은 30＋100＝130(개)예요.',
how:[small(1,'1×1 판: 1개',{t:'작은 판부터 세어 봐요. 1×1 판에는 정사각형이 1개뿐이에요.'}),
small(2,'2×2 판: 4＋1＝5(개)',{t:'2×2 판에서는 1×1 틀이 4곳, 2×2 틀이 1곳에 놓여요.'}),
small(3,'3×3 판: 9＋4＋1＝14(개)',{t:'3×3 판에서는 틀이 한 칸 커질 때마다 놓을 곳이 줄어들어요.',ask:{q:'3×3 판의 정사각형은 모두 몇 개일까요?',a:14,u:'개',tip:'1×1, 2×2, 3×3 틀이 놓이는 곳을 모두 더해요.'}}),
{t:'규칙을 찾았어요. 같은 수를 두 번 곱한 수를 1까지 더하면 돼요. 이제 큰 판이에요. 1×1 틀은 16곳, 2×2 틀은 9곳에 놓여요.',f:['1×1 틀: 4×4＝16(개)','2×2 틀: 3×3＝9(개)'],go:async(B,h)=>{const q=Q(B);q.grid(4,4);q.head('정사각형');for(const k of[1,2])await sweepSq(h,q,4,4,k)}},
{t:'3×3 틀과 4×4 틀까지 밀고 모두 더해요.',f:['3×3 틀: 4개, 4×4 틀: 1개','정사각형: 16＋9＋4＋1＝30(개)'],ask:{q:'4×4 판의 정사각형은 모두 몇 개일까요?',a:30,u:'개',tip:'3×3 틀과 4×4 틀이 놓이는 곳을 세고 16과 9에 더해요.'},go:async(B,h)=>{const q=Q(B);for(const k of[3,4])await sweepSq(h,q,4,4,k)}},
{t:'직사각형은 먼저 가로 한 줄에서 세어요.',f:'가로 한 줄: 4＋3＋2＋1＝10(개)',ask:{q:'가로 한 줄에서 찾을 수 있는 직사각형은 몇 개일까요?',a:10,u:'개',tip:'한 칸, 두 칸, 세 칸, 네 칸짜리를 모두 세요.'},go:async(B,h)=>{const q=Q(B);q.clearTally();await line3([4,4],4,1,'가로 한 줄',1)(B,h)}},
{t:'세로 한 줄도 똑같아요. 가로와 세로의 개수를 곱해요.',f:['세로 한 줄: 4＋3＋2＋1＝10(개)','직사각형: 10×10＝100(개)'],go:line3([4,4],4,1,'세로 한 줄',0)},
{t:'마지막으로 정사각형의 개수와 직사각형의 개수를 더해요.',f:'합: 30＋100＝130(개)',ask:{q:'두 개수의 합은 얼마일까요?',a:130,u:'개',tip:'30과 100을 더해요.'},go:async(B,h)=>{const q=Q(B);q.clearTally();q.line('정사각형',30,1);q.line('직사각형',100,2);await h.wait(200);q.show([0,0,4,4])}}]};
/* 미션 방의 새 문제: 칸 수만 바꾼다. 정사각형의 수에 모든 직사각형(정사각형 포함)의 수를 더하는 책의 셈 그대로 */
const TWIN12=[[5,4],[5,5],[5,3],[6,4],[6,3],[6,5],[7,3],[7,4]];
const twin12=n=>{const[a,b]=TWIN12[n%TWIN12.length],K=Math.min(a,b),sc=span(1,K).map(k=>(a-k+1)*(b-k+1)),S=sum(sc),row=c=>span(1,c).reverse().join('＋'),ta=a*(a+1)/2,tb=b*(b+1)/2,R=ta*tb,v=S+R;
return[{d:{a,b},q:BOOK12.q,src:NEW,bub:BOOK12.bub,kind:'num',a:v,go:sq({a,b,tool:'frame'}),tips:BOOK12.tips,
win:`정사각형은 ${sc.join('＋')}＝${S}(개), 직사각형은 ${ta}×${tb}＝${R}(개)예요. 합은 ${S}＋${R}＝${v}(개)예요.`,
how:[...BOOK12.how.slice(0,3),
{t:`규칙을 찾았어요. ${a===b?'같은 수를 두 번 곱한 수를 1까지 더하면 돼요':'틀이 놓이는 곳은 가로의 수와 세로의 수를 곱하면 돼요'}. 이제 큰 판이에요. 1×1 틀은 ${sc[0]}곳, 2×2 틀은 ${sc[1]}곳에 놓여요.`,f:[`1×1 틀: ${a}×${b}＝${sc[0]}(개)`,`2×2 틀: ${a-1}×${b-1}＝${sc[1]}(개)`],go:async(B,h)=>{const q=Q(B);q.grid(a,b);q.head('정사각형');for(const k of[1,2])await sweepSq(h,q,a,b,k)}},
{t:`${K>3?`3×3 틀부터 ${K}×${K} 틀까지`:'3×3 틀까지'} 밀고 모두 더해요.`,f:[span(3,K).map(k=>`${k}×${k}: ${sc[k-1]}개`).join(', '),`정사각형: ${sc.join('＋')}＝${S}(개)`],ask:{q:`${a===b?`${a}×${b} 판`:`가로 ${a}칸, 세로 ${b}칸 판`}의 정사각형은 모두 몇 개일까요?`,a:S,u:'개',tip:`${K>3?`3×3 틀부터 ${K}×${K} 틀까지`:'3×3 틀이'} 놓이는 곳을 세고 ${josa(sc[0],'과','와')} ${sc[1]}에 더해요.`},go:async(B,h)=>{const q=Q(B);for(const k of span(3,K))await sweepSq(h,q,a,b,k)}},
{t:'직사각형은 먼저 가로 한 줄에서 세어요.',f:`가로 한 줄: ${row(a)}＝${ta}(개)`,ask:{q:'가로 한 줄에서 찾을 수 있는 직사각형은 몇 개일까요?',a:ta,u:'개',tip:`한 칸짜리부터 ${a}칸짜리까지 모두 세요.`},go:async(B,h)=>{const q=Q(B);q.clearTally();await line3([a,b],a,1,'가로 한 줄',1)(B,h)}},
{t:'세로 한 줄도 같은 방법이에요. 가로와 세로의 개수를 곱해요.',f:[`세로 한 줄: ${row(b)}＝${tb}(개)`,`직사각형: ${ta}×${tb}＝${R}(개)`],go:async(B,h)=>{const q=Q(B);q.clearTally();q.line('가로 한 줄',ta,1);await line3([a,b],b,1,'세로 한 줄',0)(B,h)}},
{t:'마지막으로 정사각형의 개수와 직사각형의 개수를 더해요.',f:`합: ${S}＋${R}＝${v}(개)`,ask:{q:'두 개수의 합은 얼마일까요?',a:v,u:'개',tip:`${josa(S,'과','와')} ${josa(R,'을','를')} 더해요.`},go:async(B,h)=>{const q=Q(B);q.clearTally();q.line('정사각형',S,1);q.line('직사각형',R,2);await h.wait(200);q.show([0,0,a,b])}}]}]};
const idea12=()=>[{q:'사각형은 네 개의 선분과 네 개의 꼭짓점으로 이루어진 다각형이에요. 사각형인 것을 세 개 모두 골라 보세요.',src:'책 10쪽',kind:'board',say:'도형을 눌러 골라요.',go:sq({shapes:1}),tips:['선분이 끊겨 있거나 서로 엇갈리면 사각형이 아니에요.','굽은 선이 있는 도형은 사각형이 아니에요.'],win:'1번, 2번, 3번이 사각형이에요. 선분이 엇갈리거나 끊겨 있거나 굽은 선이 있으면 사각형이 아니에요.',
how:[{t:'사각형은 선분 네 개가 끝과 끝이 이어진 도형이에요. 1번, 2번, 3번이 그래요.',f:'사각형: 선분 4개, 꼭짓점 4개'},{t:'4번은 선분이 엇갈리고, 5번은 끊겨 있고, 6번은 굽은 선이 있어요.',f:'4번, 5번, 6번: 사각형이 아니에요',go:async(B,h)=>{for(const i of[3,4,5]){await h.ring(83+(i%3)*118,82+Math.floor(i/3)*128,44,{c:'red'})}}}]},
{q:'네 각이 모두 직각인 사각형을 무엇이라고 할까요?',src:'책 10쪽',kind:'pick',picks:['사다리꼴','마름모','직사각형'],a:2,go:sq({a:3,b:2}),tips:['마름모는 네 변의 길이가 모두 같은 사각형이에요.','판의 큰 네모는 네 각이 모두 직각이에요.'],win:'네 각이 모두 직각인 사각형은 직사각형이에요.',
how:[{t:'판의 큰 네모를 봐요. 네 각이 모두 직각이에요.',f:'네 각이 모두 직각: 직사각형',go:async(B,h)=>{Q(B).show([0,0,3,2]);for(const[x,y,a,b]of[[55,90,1,1],[235,90,-1,1],[55,210,1,-1],[235,210,-1,-1]])await h.path(`M${x+a*16} ${y}v${b*16}h${-a*16}`,{c:'red'})}}]},
{q:'정사각형은 직사각형이라고 할 수 있을까요?',src:'책 10쪽',kind:'pick',picks:['할 수 있어요','할 수 없어요'],a:0,go:sq({a:2,b:2}),tips:['직사각형의 뜻을 다시 떠올려 보세요. 네 각이 어떠해야 하나요?','정사각형의 네 각은 어떤가요?'],win:'정사각형은 네 각이 모두 직각이므로 직사각형이라고 할 수 있어요.',
how:[{t:'정사각형은 네 각이 모두 직각이고 네 변의 길이가 같아요. 그러니 직사각형이기도 해요.',f:['정사각형: 네 각이 직각, 네 변이 같음','정사각형도 직사각형이에요'],go:B=>Q(B).show([0,0,2,2])}]},
{q:'1×1 틀을 밀어 작은 정사각형을 모두 찾아보세요.',src:NEW,kind:'board',say:'칸을 누르거나 틀을 끌어 밀어요.',go:sq({a:3,b:2,tool:'frame',fixed:[1,1],goal:6}),tips:['윗줄을 다 지나면 아랫줄로 내려가요.','점이 찍힌 칸은 이미 센 칸이에요.'],win:'작은 정사각형은 6개예요. 한 줄에 3개씩 2줄이에요.',
how:[{t:'윗줄에서 틀을 한 칸씩 밀어요. 빠뜨리지 않고 차례로 세는 것이 중요해요.',f:'윗줄: 3개',go:async(B,h)=>{const q=Q(B);q.clearTally();await q.sweep(h,spots(3,2,1,1).slice(0,3),'윗줄')}},{t:'아랫줄로 내려가 똑같이 밀어요.',f:'모두: 3×2＝6(개)',go:async(B,h)=>{await Q(B).sweep(h,spots(3,2,1,1).slice(3),'아랫줄')}}]}];
const GRIDS=[[5,5],[5,4],[6,4],[5,3],[6,3],[6,5],[7,3],[7,4]];
const hard12=s=>{const k=s%3;
if(k===0){const[a,b]=GRIDS[Math.floor(s/3)%GRIDS.length],sc=span(1,Math.min(a,b)).map(n=>(a-n+1)*(b-n+1)),S=sum(sc),ta=a*(a+1)/2,tb=b*(b+1)/2,R=ta*tb,v=S+R;
return[{d:{type:'sum',a,b},q:`가로 ${a}칸, 세로 ${b}칸인 도형에서 찾을 수 있는 크고 작은 정사각형과 직사각형 개수의 합은 얼마일까요?`,src:NEW,kind:'num',a:v,say:'틀을 밀며 규칙을 찾아보세요.',go:sq({a,b,tool:'frame'}),tips:['정사각형의 개수를 크기별로 먼저 세어 보세요.','직사각형은 가로 한 줄의 개수와 세로 한 줄의 개수를 곱해요.'],win:`정사각형은 ${sc.join('＋')}＝${S}(개), 직사각형은 ${ta}×${tb}＝${R}(개)예요. ${S}＋${R}＝${v}(개)예요.`,
how:[{t:'1×1 틀부터 밀어 봐요. 가로에 놓을 곳의 수와 세로에 놓을 곳의 수를 곱해요.',f:`1×1 틀: ${a}×${b}＝${a*b}(개)`,go:async(B,h)=>{const q=Q(B);q.clearTally();await sweepSq(h,q,a,b,1)}},
{t:'틀이 한 칸 커질 때마다 가로와 세로의 놓을 곳이 하나씩 줄어요.',f:`정사각형: ${sc.join('＋')}＝${S}(개)`,ask:{q:'정사각형은 모두 몇 개일까요?',a:S,u:'개',tip:`2×2 틀은 ${a-1}×${b-1}곳에 놓여요.`},go:async(B,h)=>{for(let n=2;n<=Math.min(a,b);n++)await sweepSq(h,Q(B),a,b,n)}},
{t:'직사각형은 가로 한 줄과 세로 한 줄을 따로 세어 곱해요.',f:[`가로 한 줄: ${ta}개, 세로 한 줄: ${tb}개`,`직사각형: ${ta}×${tb}＝${R}(개)`],ask:{q:'직사각형은 모두 몇 개일까요?',a:R,u:'개',tip:`가로 한 줄은 ${a}부터 1까지 더해요.`},go:async(B,h)=>{const q=Q(B);q.clearTally();await line3([a,b],a,1,'가로 한 줄',1)(B,h);await line3([a,b],b,1,'세로 한 줄',0)(B,h)}},
{t:'두 개수를 더해요.',f:`합: ${S}＋${R}＝${v}(개)`,go:async(B,h)=>{const q=Q(B);q.clearTally();q.line('정사각형',S,1);q.line('직사각형',R,2)}}]}]}
if(k===1){const p=deal('1-2',1,s,p=>p.a>=3&&p.b>=2),L=p.x+1,Rr=p.a-p.x,T=p.y+1,Bt=p.b-p.y;
return[{d:{type:'star',p},q:'★을 포함하는 크고 작은 직사각형은 모두 몇 개일까요?',sub:'정사각형도 직사각형입니다.',src:NEW,kind:'num',a:p.v,say:'틀의 크기를 바꾸며 ★을 덮어 보세요.',go:sq({a:p.a,b:p.b,tool:'frame',star:[p.x,p.y]}),tips:['★이 있는 가로 한 줄에서, ★을 덮는 직사각형을 먼저 세어 보세요.','왼쪽 끝을 고르는 방법과 오른쪽 끝을 고르는 방법을 곱해요. 위와 아래도 같아요.'],win:`가로로 ${L}×${Rr}＝${L*Rr}(가지), 세로로 ${T}×${Bt}＝${T*Bt}(가지)이므로 ${L*Rr}×${T*Bt}＝${p.v}(개)예요.`,
how:[{t:'★이 있는 가로줄만 봐요. 왼쪽 끝과 오른쪽 끝을 하나씩 고르면 돼요.',f:`가로: ${L}×${Rr}＝${L*Rr}(가지)`,ask:{q:'★이 있는 가로줄에서 ★을 덮는 직사각형은 몇 개일까요?',a:L*Rr,u:'개',tip:'★을 덮는 길이를 하나씩 밀어 보세요.'},go:async(B,h)=>{const q=Q(B);q.clearTally();const P=span(0,p.x).flatMap(l=>span(p.x,p.a-1).map(r=>[l,p.y,r-l+1,1]));await q.sweep(h,P,'가로')}},
{t:'★이 있는 세로줄도 똑같이 세어요.',f:`세로: ${T}×${Bt}＝${T*Bt}(가지)`,ask:{q:'★이 있는 세로줄에서 ★을 덮는 직사각형은 몇 개일까요?',a:T*Bt,u:'개',tip:'위쪽 끝과 아래쪽 끝을 골라요.'},go:async(B,h)=>{const P=span(0,p.y).flatMap(t=>span(p.y,p.b-1).map(d=>[p.x,t,1,d-t+1]));await Q(B).sweep(h,P,'세로')}},
{t:'가로에서 하나, 세로에서 하나를 고르면 직사각형 하나가 정해져요.',f:`★: ${L*Rr}×${T*Bt}＝${p.v}(개)`,go:B=>Q(B).show([0,0,p.a,p.b])}]}]}
const p=deal('1-2',2,s),out=p.edge,areas=Object.keys(p.n).map(Number).sort((a,b)=>a-b),list=n=>allRects(p.a,p.b,out).filter(r=>r[2]*r[3]===n);
return[{d:{type:'hole',p},q:'칸이 빠진 모양이에요. 크고 작은 직사각형은 모두 몇 개일까요?',sub:'정사각형도 직사각형입니다.',src:NEW,kind:'num',a:p.v,say:'틀을 밀며 찾아보세요. 빠진 칸은 덮을 수 없어요.',go:sq({a:p.a,b:p.b,out,tool:'frame'}),tips:['작은 정사각형 1개짜리, 2개짜리처럼 칸 수대로 세어 보세요.','빠진 칸이 들어가는 자리는 세지 않아요.'],win:`칸 수대로 ${areas.map(n=>p.n[n]).join('＋')}＝${p.v}(개)예요.`,
how:[{t:'작은 사각형의 개수별로 나누어 세어요. 먼저 1칸짜리예요.',f:`1칸: ${p.n[1]}개`,ask:{q:'1칸짜리는 몇 개일까요?',a:p.n[1],u:'개',tip:'남아 있는 칸을 세요.'},go:async(B,h)=>{const q=Q(B);q.clearTally();await q.sweep(h,list(1),'1칸')}},
{t:'이번에는 2칸짜리예요. 가로로 긴 것과 세로로 긴 것이 있어요.',f:`2칸: ${p.n[2]}개`,ask:{q:'2칸짜리는 몇 개일까요?',a:p.n[2],u:'개',tip:'틀을 눕혀서도, 세워서도 밀어 보세요.'},go:async(B,h)=>{await Q(B).sweep(h,list(2),'2칸')}},
{t:'더 큰 것들도 칸 수대로 세고 모두 더해요.',f:`모두: ${areas.map(n=>p.n[n]).join('＋')}＝${p.v}(개)`,go:async(B,h)=>{for(const n of areas.slice(2))await Q(B).sweep(h,list(n),`${n}칸`)}}]}]};
const PLAY12=[[3,2,0,[]],[3,3,1,[]],[4,3,1,[]],[3,2,0,['2,1']],[4,2,1,[]],[3,3,1,['2,2']]];
const play12=s=>{const[a,b,s2,out]=PLAY12[s%PLAY12.length],P=allRects(a,b,out,s2),v=P.length,W=s2?'정사각형':'직사각형',by={};P.forEach(r=>{const k=r[2]*r[3];(by[k]=by[k]||[]).push(r)});const ks=Object.keys(by).map(Number).sort((x,y)=>x-y);
return[{d:{a,b,sq:s2,out},q:`손으로 그어 숨은 ${josa(W,'을','를')} 모두 찾아보세요.`,sub:'한 칸에서 마주 보는 칸까지 그어요.',src:NEW,kind:'board',say:'끌어서 긋거나, 두 끝 칸을 차례로 눌러요.',go:sq({a,b,out,sq:s2,tool:'draw',goal:v}),tips:['작은 것부터 차례로 찾아보세요.',`${ks.length}가지 크기가 있어요. 칸 수가 ${ks.join(', ')}인 것을 찾아보세요.`],win:`숨은 ${W} ${v}개를 모두 찾았어요!`,star:()=>true,
how:[{t:'작은 것부터 찾아요. 1칸짜리를 차례로 표시해요.',f:`1칸: ${by[1].length}개`,go:async(B,h)=>{const q=Q(B);q.clearTally();await q.sweep(h,by[1],'1칸')}},
{t:'그다음 큰 것들을 칸 수대로 찾고 모두 더해요.',f:`모두: ${ks.map(k=>by[k].length).join('＋')}＝${v}(개)`,go:async(B,h)=>{for(const k of ks.slice(1))await Q(B).sweep(h,by[k],`${k}칸`)}}]}]};

/* ================= 1-6 단계 ================= */
const fd=o=>b=>b.f().set(o),F=b=>b.f();
const COND='① 그림의 1 cm는 실제의 1 m와 같다. ② 스프링클러는 중심에서 3 m까지는 시간당 100 L의 물이 떨어지고, 1 m 멀어질 때마다 떨어지는 물의 양이 15 L씩 줄어든다. ③ 각 지점에서 얻는 물의 양은 각 스프링클러에서 떨어지는 물의 양의 합이다.';
const TIP16='스프링클러로부터의 거리와 떨어지는 물의 양의 관계를 생각해 보세요.';
const pourAt=(sp,pts,r,i)=>{const d=sp.map(s=>dist(s,pts[i])),w=d.map(x=>water(r,x));return{d,w,v:sum(w)}};
/* 한 지점: 거리를 재고, 물을 받고, 더한다 */
const onePoint=(sp,pts,r,i,o={})=>{const{d,w,v}=pourAt(sp,pts,r,i),N=o.names?o.names[i]:PT[i];return[
{t:`지점 ${N}에서 스프링클러 세 곳까지의 거리를 1 m씩 재어요.`,f:`${N}의 거리: ${d.join(' m, ')} m`,go:async(B,h)=>{const b=F(B);b.noRuler();for(let j=0;j<sp.length;j++)await b.measure(h,j,i)}},
{t:'거리에 따라 떨어지는 물을 차례로 받아요. 양동이에 받은 양을 더해요.',f:`${N}: ${w.join('＋')}＝${v}(L)`,...(o.ask?{ask:{q:`지점 ${N}에서 얻는 물은 모두 몇 L일까요?`,a:v,u:'L',tip:'거리마다의 물의 양을 구해서 세 수를 더해요.'}}:{}),go:async(B,h)=>{const b=F(B);for(let j=0;j<sp.length;j++)await b.pour(h,j,i);b.side(N,v)}}]};
const bookAm=amounts(BOOK.sp,BOOK.pts,R0B);
const allFour=(names)=>BOOK.pts.map((p,i)=>{const{w,v}=pourAt(BOOK.sp,BOOK.pts,R0B,i);return{t:`지점 ${PT[i]}에 물을 받아 더해요.`,f:`${PT[i]}: ${w.join('＋')}＝${v}(L)`,ask:{q:`지점 ${PT[i]}에서 얻을 수 있는 물은 몇 L일까요?`,a:v,u:'L',tip:'자에 적힌 거리마다 물의 양을 구해 더해요.'},go:async(B,h)=>{const b=F(B);b.rulers(i);for(let j=0;j<3;j++)await b.pour(h,j,i);b.side(PT[i],v)}}});
const LINE3=[[1,4.5]],LPTS=[[3.6,4.5],[5.9,4.5],[8.2,4.5]];
const idea16=()=>[{q:'스프링클러에서 멀어질수록 떨어지는 물의 양은 어떻게 될까요?',src:'책 27쪽',bub:TIP16,kind:'pick',picks:['많아져요','줄어들어요','같아요'],a:1,go:fd({mode:'view',sp:LINE3,pts:LPTS,rule:R0B,max:100,names:['가','나','다']}),tips:['마당에 물을 뿌릴 때 어디가 더 많이 젖는지 떠올려 보세요.','문제의 조건에서 「1 m 멀어질 때마다」 뒤의 말을 살펴보세요.'],win:'스프링클러에서 멀어질수록 떨어지는 물의 양이 줄어들어요.',
how:[{t:'가까운 가 지점에 물을 받아 봐요.',f:'가: 3 m까지 → 100 L',go:async(B,h)=>{await F(B).pour(h,0,0)}},{t:'더 먼 나 지점과 다 지점에도 받아 봐요. 멀수록 적게 담겨요.',f:'멀수록 물이 적어요',go:async(B,h)=>{await F(B).pour(h,0,1);await F(B).pour(h,0,2)}}]},
{q:'스프링클러에서 5 m 떨어진 곳에는 한 시간에 몇 L의 물이 떨어질까요?',sub:'3 m까지는 시간당 100 L, 1 m 멀어질 때마다 15 L씩 줄어들어요.',src:'책 26쪽',kind:'num',a:70,u:'L',go:fd({mode:'view',sp:LINE3,pts:[[5.9,4.5]],rule:R0B,max:100,names:['가']}),tips:['3 m에서 5 m까지는 몇 m 더 멀어졌나요?','1 m마다 15 L씩 두 번 줄어요.'],win:'5 m는 3 m보다 2 m 멀어요. 100－15×2＝70(L)예요.',
how:[{t:'거리를 1 m씩 재어요.',f:'거리: 5 m',go:async(B,h)=>{await F(B).measure(h,0,0)}},{t:'3 m보다 2 m 더 멀어요. 15 L씩 두 번 줄어요.',f:'100－15×2＝70(L)',ask:{q:'몇 L가 떨어질까요?',a:70,u:'L',tip:'100에서 30을 빼요.'},go:async(B,h)=>{await F(B).pour(h,0,0)}}]},
{q:'지점 가에서는 두 스프링클러의 물을 모두 받아요. 한 시간에 몇 L를 받을까요?',sub:'3 m까지는 시간당 100 L, 1 m 멀어질 때마다 15 L씩 줄어들어요.',src:NEW,kind:'num',u:'L',go:fd({mode:'measure',label:1,sp:[[1.6,4.5],[7.6,4.5]],pts:[[3.9,4.5]],rule:R0B,names:['가'],num:1}),tips:['지점 가를 눌러 거리를 살펴보세요.','두 스프링클러에서 떨어지는 양을 따로 구해 더해요.'],...idea3()}];
/* 개념 3: 책의 조건 ③. 자리에서 값을 셈해 답과 풀이를 만든다 */
const idea3=()=>{const sp=[[1.6,4.5],[7.6,4.5]],p=[3.9,4.5],d=sp.map(s=>dist(s,p)),w=d.map(x=>water(R0B,x)),v=sum(w);return{a:v,win:`거리는 ${d[0]} m와 ${d[1]} m예요. ${w[0]}＋${w[1]}＝${v}(L)예요.`,
how:[{t:'두 스프링클러까지의 거리를 재어요.',f:`거리: ${d[0]} m, ${d[1]} m`,go:async(B,h)=>{const b=F(B);b.noRuler();await b.measure(h,0,0);await b.measure(h,1,0)}},{t:'두 곳에서 오는 물을 한 양동이에 받아 더해요.',f:`${w[0]}＋${w[1]}＝${v}(L)`,ask:{q:'두 물의 양을 더하면 몇 L일까요?',a:v,u:'L',tip:'각 거리의 물의 양을 먼저 구해요.'},go:async(B,h)=>{const b=F(B);await b.pour(h,0,0);await b.pour(h,1,0)}}]}};
const Q1ANS=span(3,9).map(d=>water(R0B,d));
const hint16=()=>[{q:'스프링클러로부터의 거리에 따라 시간당 떨어지는 물의 양을 구해보세요.',sub:'3 m까지는 시간당 100 L, 1 m 멀어질 때마다 15 L씩 줄어들어요.',src:'책 28쪽 Q1',kind:'board',say:'칸을 누르고 물의 양을 골라요.',go:fd({mode:'gauge',sp:LINE3,pts:[],rule:R0B,max:100,ans:Q1ANS,chips:[25,55,100,10,70,40,85]}),tips:['3 m까지는 100 L예요. 4 m는 1 m 더 멀어요.','한 칸 갈 때마다 15 L를 빼요.'],win:'3 m까지는 100 L, 4 m까지는 85 L, 5 m까지는 70 L, 6 m까지는 55 L, 7 m까지는 40 L, 8 m까지는 25 L, 9 m까지는 10 L예요.',
how:[{t:'3 m까지는 시간당 100 L의 물이 떨어져요.',f:'3 m: 100 L',go:async(B,h)=>{await F(B).fill(h,0)}},{t:'1 m 더 멀어지면 15 L가 줄어요.',f:'4 m: 100－15＝85(L)',ask:{q:'4 m에는 몇 L가 떨어질까요?',a:85,u:'L',tip:'100에서 15를 빼요.'},go:async(B,h)=>{await F(B).fill(h,1)}},{t:'같은 방법으로 15 L씩 빼면서 9 m까지 채워요.',f:['5 m 70, 6 m 55, 7 m 40','8 m 25, 9 m 10 (L)'],go:async(B,h)=>{for(let k=2;k<7;k++)await F(B).fill(h,k)}}]},
{q:'각 지점 A, B, C, D에서 얻을 수 있는 물의 양을 구해보세요.',sub:COND,src:'책 28쪽 Q2',kind:'board',say:'지점을 누르고 물의 양을 골라요.',go:fd({mode:'choose',label:1,...BOOK,rule:R0B,num:1,ans:bookAm,chips:[255,240,225,210,195,180]}),tips:['지점을 누르면 세 스프링클러까지의 거리가 보여요.','거리마다의 물의 양을 구한 다음 세 수를 더해요.'],win:'A는 240 L, B는 225 L, C는 210 L, D는 210 L예요.',how:allFour()}];
/* 책 해설의 순서: 네 지점을 차례로 재어 받고, 거리의 합을 견준다. 책 문제와 새 문제가 함께 쓴다 */
const how16=({sp,pts},r)=>{const D=pts.map((p,i)=>pourAt(sp,pts,r,i)),best=D.reduce((m,x,i)=>x.v>D[m].v?i:m,0);
return[...D.map(({d,w,v},i)=>({t:`지점 ${PT[i]}에서 거리를 재고, 물을 받아 더해요.`,f:[`${PT[i]}의 거리: ${d.join(', ')} (m)`,`${PT[i]}: ${w.join('＋')}＝${v}(L)`],...(i<2?{ask:{q:`지점 ${PT[i]}의 물은 모두 몇 L일까요?`,a:v,u:'L',tip:`${r.a} m는 ${r.W} L이고 1 m마다 ${r.k} L씩 줄어요.`}}:{}),go:async(B,h)=>{const b=F(B);b.noRuler();for(let j=0;j<3;j++)await b.measure(h,j,i);for(let j=0;j<3;j++)await b.pour(h,j,i);b.side(PT[i],v)}})),
{t:'네 곳의 물을 견주어요. 거리의 합을 견주어도 같은 곳이 나와요.',f:[`거리의 합: ${D.map(x=>sum(x.d)).join(', ')}`,`가장 많은 곳: ${PT[best]}`],ask:{q:'가장 많은 물을 얻는 곳은 어디일까요?',picks:PT,a:best,tip:'양동이에 담긴 양이 가장 큰 곳을 골라요.'},go:async(B,h)=>{F(B).noRuler();const[x,y]=xy(pts[best]);await h.ring(x-2,y,46,{c:'red'})}}]};
const BOOK16={q:'아래 그림에서 ＋는 스프링클러가 설치된 곳의 위치입니다. 지점 A, B, C, D 중 가장 많은 양의 물을 얻을 수 있는 곳은 어디일까요?',sub:COND,src:'책 27쪽',kind:'pick',picks:PT,a:bookAm.indexOf(Math.max(...bookAm)),say:'지점을 누르면 자를 대어 볼 수 있어요.',go:fd({mode:'measure',...BOOK,rule:R0B,num:1}),tips:[TIP16,'지점을 눌러 자를 대고, 1 m 칸을 세어 보세요. 마지막 칸은 다 차지 않아도 1 m까지로 생각해요.','가까울수록 물이 많아요. 거리의 합을 견주어 보아도 돼요.'],
win:`지점 A는 240 L, B는 225 L, C는 210 L, D는 210 L예요. 거리의 합이 가장 작은 A가 가장 많아요.`,
how:how16(BOOK,R0B)};
/* 새 밭. 거리의 끝자리가 애매하지 않고 가장 많은 곳이 하나뿐이게 */
const RULES=[R0B,{a:3,W:130,k:20},{a:2,W:90,k:10},{a:3,W:110,k:10}];
const clear=(sp,pts)=>pts.every(p=>sp.every(s=>{const d=far(s,p),f=d-Math.floor(d);return f>.18&&f<.82&&d>2.1&&d<8.9}));
const apart=(P,m)=>P.every((p,i)=>P.every((q,j)=>i>=j||far(p,q)>=m));
function newField(seed){const R=rnd(seed*101+17),rule=R.one(RULES),rp=()=>[R.int(12,86)/10,R.int(12,76)/10];for(let t=0;t<3000;t++){const sp=[rp(),rp(),rp()];if(!apart(sp,3.5))continue;const pts=[];for(let k=0;k<200&&pts.length<4;k++){const p=rp();if(clear(sp,[p])&&apart([...pts,p],1.8)&&apart([p,...sp],0)&&sp.every(s=>water(rule,dist(s,p))>0))pts.push(p)}if(pts.length<4)continue;const am=amounts(sp,pts,rule),m=Math.max(...am);if(am.filter(v=>v===m).length!==1||sp.every(s=>dist(s,pts[am.indexOf(m)])<=rule.a)||am.filter(v=>v>=m-rule.k*3).length<2)continue;return{rule,sp,pts,am,i:am.indexOf(m),v:m}}throw Error('밭을 만들지 못함')}
/* 미션 방의 새 문제: 거리가 재기 쉽게 ~cm에 딱 맞는 자리. 모두 3 m 이상이라 거리의 합이 가장 작은 곳이 하나뿐이면 답도 하나 */
const RULE16=[{a:3,W:120,k:15},{a:3,W:90,k:10},{a:3,W:150,k:20},{a:3,W:110,k:15},{a:3,W:130,k:20},{a:3,W:80,k:10},{a:3,W:140,k:15}];
const made16=[];
function twinField(n){if(made16[n])return made16[n];const R=rnd(n*137+11),rule=RULE16[n%RULE16.length],want=[1,3,2,0][n%4];
for(let t=0;t<4000;t++){const sp=[0,1,2].map(()=>[R.int(10,90)/10,R.int(10,80)/10]);if(!apart(sp,4))continue;const C=[];
for(let x=130;x<=850;x+=4)for(let y=100;y<=800;y+=4){const p=[x/100,y/100];if(sp.every(s=>{const d=far(s,p),c=Math.ceil(d-1e-6),e=c-d;return e>=.002&&e<=.1&&c>=3&&c<=8}))C.push(p)}
if(C.length<4)continue;for(let u=0;u<30;u++){const pts=[];for(let k=0;k<80&&pts.length<4;k++){const p=R.one(C);if(apart([...pts,p],2.6))pts.push(p)}if(pts.length<4)continue;
const tot=pts.map(p=>sum(sp.map(s=>dist(s,p)))),lo=Math.min(...tot),two=[...tot].sort((x,y)=>x-y)[1];if(tot.filter(v=>v===lo).length!==1||two-lo>2)continue;
const best=pts.splice(tot.indexOf(lo),1)[0];pts.splice(want,0,best);return made16[n]={rule,sp,pts,i:want,am:amounts(sp,pts,rule)}}}throw Error('밭을 만들지 못함')}
const cond=r=>`① 그림의 1 cm는 실제의 1 m와 같다. ② 스프링클러는 중심에서 ${r.a} m까지는 시간당 ${r.W} L의 물이 떨어지고, 1 m 멀어질 때마다 떨어지는 물의 양이 ${r.k} L씩 줄어든다. ③ 각 지점에서 얻는 물의 양은 각 스프링클러에서 떨어지는 물의 양의 합이다.`;
const twin16=n=>{const p=twinField(n),am=p.am;return[{d:p,q:BOOK16.q,sub:cond(p.rule),src:NEW,kind:'pick',picks:PT,a:p.i,say:BOOK16.say,go:fd({mode:'measure',sp:p.sp,pts:p.pts,rule:p.rule,num:1}),tips:BOOK16.tips,
win:`지점 A는 ${am[0]} L, B는 ${am[1]} L, C는 ${am[2]} L, D는 ${am[3]} L예요. 거리의 합이 가장 작은 ${PT[p.i]}가 가장 많아요.`,how:how16(p,p.rule)}]};
const ruleText=r=>`스프링클러에서 ${r.a} m까지는 시간당 ${r.W} L의 물이 떨어지고, 1 m 멀어질 때마다 ${r.k} L씩 줄어듭니다.`;
const hard16=s=>{const p=newField(s),o={mode:'measure',sp:p.sp,pts:p.pts,rule:p.rule,num:1},N=PT[p.i],{d,w}=pourAt(p.sp,p.pts,p.rule,p.i);
const how=[...p.pts.map((q,i)=>onePoint(p.sp,p.pts,p.rule,i,{ask:i===0})).flatMap((a,i)=>i?[{t:a[1].t.replace('거리에 따라','이번에도 거리에 따라'),f:a[1].f,go:async(B,h)=>{const b=F(B);b.noRuler();for(let j=0;j<3;j++)await b.measure(h,j,i);for(let j=0;j<3;j++)await b.pour(h,j,i);b.side(PT[i],p.am[i])}}]:a),
{t:'네 양동이를 견주어 가장 많은 곳을 골라요.',f:`가장 많은 곳: ${N}, ${p.v} L`,ask:{q:'가장 많은 물을 얻는 곳은 어디일까요?',picks:PT,a:p.i,tip:'받은 양이 가장 큰 곳을 골라요.'},go:async(B,h)=>{F(B).noRuler();const[x,y]=xy(p.pts[p.i]);await h.ring(x-2,y,46,{c:'red'})}}];
return[{d:p,q:'새 밭이에요. 지점 A, B, C, D 중 가장 많은 양의 물을 얻을 수 있는 곳은 어디일까요?',sub:ruleText(p.rule),src:NEW,kind:'pick',picks:PT,a:p.i,say:'지점을 누르면 자를 대어 볼 수 있어요.',go:fd(o),tips:['지점을 하나씩 눌러 거리를 재어 보세요.','거리마다의 물의 양을 구해 세 수를 더해요.'],win:`${p.am.map((v,i)=>`${PT[i]} ${v} L`).join(', ')}이므로 ${josa(N,'이','가')} 가장 많아요.`,how},
{d:p,q:`지점 ${N}에서 한 시간 동안 얻는 물은 모두 몇 L일까요?`,sub:ruleText(p.rule),src:NEW,kind:'num',a:p.v,u:'L',go:fd(o),tips:['지점을 눌러 세 거리를 다시 재어 보세요.',`${p.rule.a} m를 넘는 만큼 1 m마다 ${p.rule.k} L씩 빼요.`],win:`${w.join('＋')}＝${p.v}(L)예요.`,
how:[{t:`지점 ${N}까지의 거리를 재어요.`,f:`거리: ${d.join(', ')} (m)`,ask:{q:`스프링클러 ①에서 지점 ${N}까지는 몇 m까지일까요?`,a:d[0],u:'m',tip:'1 m 칸을 세고, 남는 부분도 한 칸으로 세요.'},go:async(B,h)=>{const b=F(B);b.noRuler();for(let j=0;j<3;j++)await b.measure(h,j,p.i)}},{t:'세 곳의 물을 받아 더해요.',f:`${N}: ${w.join('＋')}＝${p.v}(L)`,ask:{q:'모두 몇 L일까요?',a:p.v,u:'L',tip:'거리마다의 물의 양을 더해요.'},go:async(B,h)=>{const b=F(B);for(let j=0;j<3;j++)await b.pour(h,j,p.i)}}]}]};
/* 놀이: 숨겨 둔 배치의 가장 적은 양을 목표로 삼으니 언제나 풀 수 있다 */
function newGarden(seed){const R=rnd(seed*71+29),rule=R0B,pts=[[2.5,2.5],[7.5,2.5],[2.5,6.5],[7.5,6.5]].map(([x,y])=>[x+R.int(-4,4)/4,y+R.int(-3,3)/4]),start=[[.5,.5],[.5,4],[.5,7.5]];let best=null;
for(let t=0;t<700;t++){const sp=[0,1,2].map(()=>[R.int(2,17)/2,R.int(2,16)/2]);if(!apart(sp,3))continue;const m=Math.min(...amounts(sp,pts,rule));if(!best||m>best.m)best={sp,m}}
const goal=best.m-[0,5,10][seed%3];return{rule,pts,start,sol:best.sp,goal}}
const play16=s=>{const p=newGarden(s),am=amounts(p.sol,p.pts,p.rule);return[{d:p,q:`스프링클러를 옮겨 네 지점이 모두 ${p.goal} L 이상 받게 해 보세요.`,sub:'3 m까지는 100 L, 1 m마다 15 L씩 줄어요. 스프링클러끼리는 3 m보다 가까이 놓지 않아요.',src:NEW,kind:'board',say:'스프링클러를 끌거나, 누른 다음 자리를 눌러요.',go:fd({mode:'move',sp:p.start,pts:p.pts,rule:p.rule,sol:p.sol,goal:p.goal,num:1,max:300}),tips:['물을 가장 적게 받는 지점 가까이로 옮겨 보세요.','네 지점의 가운데 둘레에 스프링클러를 나누어 놓아 보세요.'],win:'네 지점이 모두 목표만큼 물을 받았어요. 고르게 잘 주었어요!',star:v=>v===0,
how:[{t:'스프링클러를 지점들 가까이로 하나씩 옮겨 볼게요.',f:`목표: 모두 ${p.goal} L 이상`,go:async(B,h)=>{const b=F(B);for(let j=0;j<3;j++)await b.move(h,j,p.sol[j])}},{t:'이렇게 놓으면 네 곳이 모두 목표를 넘어요. 다른 방법도 있어요.',f:am.map((v,i)=>`${PT[i]} ${v}`).join(', ')+' (L)',go:()=>0}]}]};

/* ================= 1-7 단계 ================= */
const fm=o=>b=>b.w().set(o),W=b=>b.w();
const TIP17='유리창에 시트지를 어떤 방향으로 붙여야 할지 생각해 보세요.';
const WIN={n:3,W:60,H:52,a:15,b:12,m:3,whole:1};
const idea17=()=>[{q:'낮에 빛이 너무 강하면 눈이 부시고 밖에서 안이 훤히 보여요. 빛도 들어오고 바깥 경치도 볼 수 있게 하려면 불투명 시트지를 어디에 붙일까요?',src:'책 30쪽',kind:'pick',picks:['창문 전체','눈높이 윗부분','눈높이 아랫부분'],a:2,go:fm({mode:'room',start:0,n:1}),tips:['바깥 경치는 눈높이보다 위로도 보여요.','밖에서 안쪽이 보이지 않아야 해요.'],win:'눈높이 아랫부분에만 붙이면 빛도 들어오고, 밖에서는 안쪽 전체를 볼 수 없어요.',
how:[{t:'눈높이 아랫부분에 불투명 시트지를 붙여요.',f:'시트지: 눈높이 아래에만',go:B=>W(B).eye()}]},
{q:'가로가 15 cm인 시트지를 옆으로 4장 이어 붙이면 전체 길이는 몇 cm일까요?',src:NEW,kind:'num',a:60,u:'cm',go:fm({mode:'line',u:15,hh:12,max:4,n:1}),tips:['「이어 붙이기」를 눌러 길이를 살펴보세요.','한 장 늘 때마다 15 cm씩 길어져요.'],win:'15×4＝60(cm)예요. 60은 15의 배수예요.',
how:[{t:'시트지를 한 장씩 이어 붙여요. 15 cm씩 길어져요.',f:'15, 30, 45, …',go:async(B,h)=>{W(B).show();await W(B).join(h,3)}},{t:'네 장째를 붙여요. 어떤 수를 1배, 2배, 3배 한 수가 배수예요.',f:'15의 배수: 15×4＝60',ask:{q:'네 장을 이으면 몇 cm일까요?',a:60,u:'cm',tip:'15를 네 번 더해요.'},go:async(B,h)=>{await W(B).join(h,4)}}]},
{q:'세로가 12 cm인 창에 세로 길이가 모두 같은 시트지를 위아래로 딱 맞게 이어 붙여요. 가능한 길이를 모두 찾아보세요.',src:NEW,kind:'board',say:'길이를 바꾸고 「이어 붙여 보기」를 눌러요.',go:fm({fit:1,H:12,goal:6,n:1}),tips:['12를 나누어떨어지게 하는 수를 찾아요.','1 cm부터 12 cm까지 차례로 해 보세요.'],win:'1, 2, 3, 4, 6, 12로 6개예요. 모두 12의 약수예요.',
how:[{t:'어떤 수를 나누어떨어지게 하는 수가 약수예요. 짧은 것부터 이어 붙여 봐요.',f:'12÷1, 12÷2, 12÷3',go:async(B,h)=>{for(const v of[1,2,3])await W(B).tryLen(h,v)}},{t:'4 cm, 6 cm, 12 cm도 딱 맞아요.',f:'12의 약수: 1, 2, 3, 4, 6, 12',go:async(B,h)=>{for(const v of[4,6,12])await W(B).tryLen(h,v)}}]}];
const lineHow=u=>[{t:`가로가 ${u} cm인 시트지를 옆으로 한 장씩 이어 붙여요.`,f:`${u} cm, ${u*2} cm, …`,go:async(B,h)=>{W(B).show();await W(B).join(h,2)}},{t:`한 장을 더 붙일 때마다 ${u} cm씩 늘어나요.`,f:[`${span(1,5).map(k=>k*u).join(', ')} (cm)`,`모두 ${u}의 배수`],ask:{q:'세 장을 이으면 몇 cm일까요?',a:u*3,u:'cm',tip:`${u}씩 세 번 더해요.`},go:async(B,h)=>{await W(B).join(h,5)}}];
const hintLine=(u,no,a)=>{const picks=a===0?[`${u}의 배수로 늘어나요`,`${u}의 약수로 늘어나요`,`늘 ${u} cm예요`]:[`늘 ${u} cm예요`,`${u}의 배수로 늘어나요`,`${u}의 약수로 늘어나요`];return{q:`가로가 ${u} cm 시트지를 옆으로 계속 이어붙이면 시트지의 전체 길이는 어떻게 되나요?`,src:`책 32쪽 Q${no}`,kind:'pick',picks,a,go:fm({mode:'line',u,hh:u===15?12:15,max:5,n:1}),say:'「이어 붙이기」를 눌러 길이를 살펴보세요.',tips:['두 장, 세 장을 붙였을 때의 길이를 살펴보세요.','늘어나는 길이가 늘 같은지 보세요.'],win:`${span(1,4).map(k=>k*u+' cm').join(', ')}, …으로 ${u}씩 증가해요. 이때 ${span(1,4).map(k=>k*u).join(', ')}, …은 ${u}의 배수예요.`,how:lineHow(u)}};
const hint17=()=>[hintLine(15,1,1),hintLine(12,2,0),{q:'세로의 길이가 52 cm인 유리창에 세로의 길이가 같은 시트지를 여러 장 이어붙이려고 합니다. 가능한 시트지의 세로 길이와 개수는 몇 개인가요?',sub:'(단, 시트지의 세로 길이는 1 cm 단위의 자연수만 가능합니다.)',src:'책 32쪽 Q3',kind:'board',say:'여러 장을 붙여 딱 맞는 길이를 모두 찾아보세요.',go:fm({fit:1,H:52,goal:5,many:1,n:1}),tips:['52를 나누어떨어지게 하는 수를 찾아요.','1, 2처럼 작은 수부터 해 보고, 52를 그 수로 나눈 몫도 살펴보세요.'],win:'1 cm 52장, 2 cm 26장, 4 cm 13장, 13 cm 4장, 26 cm 2장이에요. 1, 2, 4, 13, 26, 52는 52의 약수예요.',
how:[{t:'짧은 시트지부터 이어 붙여 봐요. 1 cm는 52장, 2 cm는 26장이 필요해요.',f:['1 cm × 52장','2 cm × 26장'],go:async(B,h)=>{await W(B).tryLen(h,1);await W(B).tryLen(h,2)}},{t:'3 cm는 딱 맞지 않아요. 4 cm는 맞아요.',f:'4 cm × 13장',ask:{q:'4 cm 시트지는 몇 장이 필요할까요?',a:13,u:'장',tip:'52를 4로 나누어요.'},go:async(B,h)=>{await W(B).tryLen(h,3);await W(B).tryLen(h,4)}},{t:'13 cm와 26 cm도 딱 맞아요. 이 길이들은 52의 약수예요.',f:['13 cm × 4장, 26 cm × 2장','52의 약수: 1, 2, 4, 13, 26, 52'],go:async(B,h)=>{await W(B).tryLen(h,13);await W(B).tryLen(h,26)}}]}];
/* 책 해설의 순서. 책 문제와 새 문제가 시트지, 창의 크기, 창의 수만 달리해 함께 쓴다 */
const CNT=['','한','두','세','네','다섯','여섯','일곱'];
const sheet17=({a,b,W:WW,H,n})=>{const x=WW/a,q=Math.floor(H/b),r=H%b,m=b/r,T=x*n,s=T/m,c=m-1,v=c*s,r2=H%a,line=k=>`${k}장: ${c*k}번 → 띠 ${m*k}개`;
return{v,tips:[TIP17,`${josa(WW,'은','는')} ${josa(b,'과','와')} ${a}의 배수예요. ${josa(H,'은','는')} ${josa(b,'과','와')} ${a}의 배수가 아니에요. 어느 쪽을 잘라야 할까요?`,`시트지 한 장을 ${CNT[c]} 번 자르면 ${r} cm 띠가 몇 개 나오는지 살펴보세요.`],
win:`가로 방향으로 ${x}장씩 붙이고 남는 ${r} cm는 띠로 채워요. 띠 ${T}개가 필요하고, 한 장을 ${c}번 자르면 ${m}개가 나와요. 그래서 ${v}번 자르면 돼요.`,
how:[{t:`창의 가로 ${WW} cm는 ${a} cm의 배수예요. 그래서 가로로 ${x}장이 딱 맞아요.`,f:`가로: ${WW}÷${a}＝${x}(장)`,go:async(B,h)=>{const bd=W(B);bd.show();await bd.lay(h,0)}},
{t:`${b} cm씩 ${CNT[q]} 줄을 붙였어요. 아래에 남는 높이를 구해요.`,f:`남는 높이: ${H}－${b}×${q}＝${r}(cm)`,ask:{q:'아래에 남는 부분의 세로는 몇 cm일까요?',a:r,u:'cm',tip:`${H}에서 ${josa(b,'을','를')} ${CNT[q]} 번 빼요.`},go:(B,h)=>W(B).gaps(h)},
{t:`창 하나에 ${r} cm 띠가 ${x}개 필요해요. 창은 ${n}개예요.`,f:`띠: ${x}×${n}＝${T}(개)`,ask:{q:`창 ${n}개에 필요한 ${r} cm 띠는 몇 개일까요?`,a:T,u:'개',tip:`창 하나에 ${x}개씩이에요.`},go:(B,h)=>W(B).gaps(h)},
{t:`시트지 한 장을 ${CNT[c]} 번 자르면 ${r} cm 띠가 ${m}개 나와요. 첫 번째 장이에요.`,f:`1장: ${c}번 자름 → 띠 ${m}개`,go:async(B,h)=>{await W(B).slice(h,r,c,m)}},
{t:`${span(2,s).map(k=>`${CNT[k]} 번째 장`).join(', ')}도 똑같이 잘라요. 자른 횟수가 올라가요.`,f:s>4?[line(2),line(3),'……',line(s)]:span(2,s).map(line),ask:{q:`띠 ${T}개를 만들려면 모두 몇 번 잘라야 할까요?`,a:v,u:'번',tip:`한 장에서 ${c}번 잘라 띠 ${m}개를 얻어요.`},go:async(B,h)=>{for(let i=1;i<s;i++)await W(B).slice(h,r,c,m)}},
{t:`세로로 돌려 붙이면 남는 곳이 ${r2} cm라서 더 많이 잘라야 해요. 그래서 가장 적게는 ${v}번이에요.`,f:`최소 횟수: ${c}×${s}＝${v}(번)`,go:()=>0}]}};
const q17=({a,b,W:WW,H,n})=>`시트지 한 개의 크기는 가로 ${a} cm, 세로 ${b} cm이고, 유리창 한 개에 시트지를 붙이는 부분은 가로 ${WW} cm, 세로 ${H} cm입니다. 유리창 ${n}개에 시트지를 붙일 때 시트지를 잘라야 하는 최소 횟수는 몇 번일까요?`;
const B17=sheet17(WIN);
const BOOK17={q:q17(WIN),src:'책 31쪽',bub:TIP17,kind:'num',a:B17.v,u:'번',say:'시트지를 붙이고 잘라 볼 수 있어요.',go:fm(WIN),tips:B17.tips,win:B17.win,how:B17.how};
/* 미션 방의 새 문제 [a, b, 창 가로, 창 세로, 창 수]. 여러 방향으로 섞어 붙여도 더 적게 자를 수 없음을 검산에서 확인한 것만 */
const TWIN17=[[18,15,90,50,3],[20,12,60,54,4],[16,12,48,39,4],[12,10,60,45,2],[18,15,90,65,3],[16,12,48,42,4],[20,12,60,51,4],[14,10,70,35,2]];
const twin17=k=>{const[a,b,WW,H,n]=TWIN17[k%TWIN17.length],p={a,b,W:WW,H,n},o={...p,m:b/(H%b),whole:1},t=sheet17(p);
return[{d:p,q:q17(p),sub:'(단, 시트지는 겹쳐 자르지 않고 한 장씩 곧게 잘라요.)',src:NEW,bub:TIP17,kind:'num',a:t.v,u:'번',say:BOOK17.say,go:fm(o),tips:t.tips,win:t.win,how:t.how}]};
/* 새 문제: 남는 높이가 시트지 세로의 1/2이나 1/3이 되게 */
const newWin=s=>deal('1-7',2,s,p=>(p.m===2||p.m===3)&&p.N<=3&&p.W<=72&&p.H<=60&&p.x<=6&&p.q>=2&&p.q<=4&&p.b>=6);
const winSpec=p=>({n:p.N,W:p.W,H:p.H,a:p.a,b:p.b,m:p.m,whole:1});
const sliceHow=p=>{const full=Math.floor(p.T/p.m),rest=p.T%p.m;return[...span(1,Math.min(1,full)).map(()=>({t:`시트지 한 장을 ${p.m-1}번 자르면 ${p.r} cm 띠가 ${p.m}개 나와요.`,f:`1장: ${p.m-1}번 자름 → 띠 ${p.m}개`,go:async(B,h)=>{await W(B).slice(h,p.r,p.m-1,p.m)}})),
{t:'필요한 띠의 수만큼 같은 방법으로 잘라 붙여요.',f:`자른 횟수: ${p.v}번`,ask:{q:'모두 몇 번 잘라야 할까요?',a:p.v,u:'번',tip:rest?`${p.m}개씩 묶고 남는 띠 ${rest}개도 잘라요.`:`띠를 ${p.m}개씩 묶어 세어요.`},go:async(B,h)=>{for(let i=1;i<full;i++)await W(B).slice(h,p.r,p.m-1,p.m);if(rest)await W(B).slice(h,p.r,rest,rest)}}]};
const hard17=s=>{const p=newWin(s),rows=p.q;return[{d:p,q:`시트지 한 개는 가로 ${p.a} cm, 세로 ${p.b} cm이고, 유리창 한 개에 붙이는 부분은 가로 ${p.W} cm, 세로 ${p.H} cm입니다. 창의 가로에 시트지의 가로를 맞추어 유리창 ${p.N}개에 붙일 때 시트지를 잘라야 하는 최소 횟수는 몇 번일까요?`,src:NEW,kind:'num',a:p.v,u:'번',say:'시트지를 붙이고 잘라 볼 수 있어요.',go:fm(winSpec(p)),tips:['온장을 먼저 붙이고 아래에 남는 높이를 구해 보세요.','시트지 한 장에서 띠가 몇 개 나오는지 생각해 보세요.'],win:`띠가 ${p.T}개 필요해요. 그래서 ${p.v}번 잘라요.`,
how:[{t:'온장을 먼저 붙여요. 자르지 않아도 되는 곳이에요.',f:`가로: ${p.W}÷${p.a}＝${p.x}(장)`,go:async(B,h)=>{const b=W(B);b.show();await b.lay(h,0)}},
{t:'아래에 남는 높이를 구해요.',f:`남는 높이: ${p.H}－${p.b}×${rows}＝${p.r}(cm)`,ask:{q:'남는 부분의 세로는 몇 cm일까요?',a:p.r,u:'cm',tip:`${p.H}에서 ${josa(p.b,'을','를')} ${rows}번 빼요.`},go:(B,h)=>W(B).gaps(h)},
{t:'창마다 필요한 띠를 모두 세어요.',f:`띠: ${p.x}×${p.N}＝${p.T}(개)`,ask:{q:'필요한 띠는 모두 몇 개일까요?',a:p.T,u:'개',tip:'창 하나의 가로 장 수에 창의 수를 곱해요.'},go:(B,h)=>W(B).gaps(h)},
...sliceHow(p)]}]};
const play17=s=>{const p={...newWin(s*5+3),N:1},T=p.x,v=cutsFor(T,p.m),o={...winSpec(p),n:1,goal:v};return[{d:{...p,T,v},q:`창의 가로 ${p.W} cm, 세로 ${p.H} cm를 시트지로 빈틈없이 덮어 보세요. ${v}번보다 많이 자르지 않아요.`,sub:`시트지 한 장은 가로 ${p.a} cm, 세로 ${p.b} cm예요. 돌려 붙여도 돼요.`,src:NEW,kind:'board',say:'「온장 채우기」부터 해 보세요. 남는 곳은 잘라서 채워요.',go:fm(o),tips:['온장을 붙이고 남는 높이를 먼저 확인해요.',`남는 높이는 ${p.r} cm예요. 시트지 한 장에서 ${p.r} cm 띠를 여러 개 만들어요.`],win:`창을 빈틈없이 덮었어요. ${v}번 안에 해냈어요!`,star:n=>n===0,
how:[{t:'온장을 먼저 붙여요.',f:`온장: ${p.x}×${p.q}＝${p.x*p.q}(장)`,go:async(B,h)=>{const b=W(B);b.show();await b.lay(h,0)}},
{t:`남는 높이 ${p.r} cm에 맞춰 띠를 잘라 붙여요. 다른 방법도 있어요.`,f:`자른 횟수: ${v}번`,go:async(B,h)=>{for(let i=0;i<Math.floor(T/p.m);i++)await W(B).slice(h,p.r,p.m-1,p.m);if(T%p.m)await W(B).slice(h,p.r,T%p.m,T%p.m)}}]}]};

Object.assign(GAME,{
'1-2':{board:MB,idea:idea12,hint:()=>[...hintQ1,HINT2],book:()=>[BOOK12],hard:hard12,twin:twin12,play:play12},
'1-6':{board:MB,idea:idea16,hint:hint16,book:()=>[BOOK16],hard:hard16,twin:twin16,play:play16},
'1-7':{board:MB,idea:idea17,hint:hint17,book:()=>[BOOK17],hard:hard17,twin:twin17,play:play17}
});
})();
