/* 미션 1-1(칠교 조각), 1-3(폴리오미노), 1-10(성냥개비)의 놀이판과 단계. 조각 그림은 characters/boards-a.js.
   놀이판은 모두 가로 400, 세로 300칸 무대 위에 놓는다. 책의 물음은 글자 그대로, 새 문제는 씨앗에서 만든다. */
(()=>{
const R2=Math.SQRT2,sumA=a=>a.reduce((x,y)=>x+y,0),seq=n=>Array.from({length:n},(_,i)=>i);
const rnd=s=>{const r=R0(s*7919+31);r();r();const int=(a,b)=>a+Math.floor(r()*(b-a+1)),mix=a=>a.map(x=>[r(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);return{int,mix,one:a=>a[int(0,a.length-1)]}};
/* 화면 좌표를 무대 칸으로 */
const at=(stg,e)=>{const r=stg.getBoundingClientRect(),k=r.width/400;return[(e.clientX-r.left)/k,(e.clientY-r.top)/k]};
/* 끌기와 누르기를 함께 다룬다. 닫을 때 off()를 부른다 */
const dragger=()=>{let d=null;const mv=e=>{if(!d)return;const p=at(d.stg,e);if(!d.on&&Math.hypot(p[0]-d.p[0],p[1]-d.p[1])<6)return;d.on=true;d.move(p[0]-d.p[0],p[1]-d.p[1],p)},up=e=>{if(!d)return;const q=d;d=null;if(e.type==='pointercancel')return q.cancel&&q.cancel();q.on?q.drop(at(q.stg,e)):q.tap&&q.tap()};
addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up);
return{start(e,stg,h){if(e.button>0)return;e.preventDefault();d={stg,p:at(stg,e),on:false,...h}},off(){d=null;removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up)}}};

/* ================= 칠교 조각 ================= */
const TAN={B:[[0,2],[2,0],[4,2]],M:[[0,0],[2,0],[2,2]],S:[[0,0],[R2,0],[R2,R2],[0,R2]],P:[[0,0],[R2,0],[2*R2,R2],[R2,R2]],T:[[0,1],[1,0],[2,1]]};
const KIND={by:'B',bg:'B',md:'M',sq:'S',pa:'P',to:'T',tb:'T'},AREA={B:4,M:2,S:2,P:2,T:1};
const box=q=>{const X=q.map(p=>p[0]),Y=q.map(p=>p[1]),x=Math.min(...X),y=Math.min(...Y);return{x,y,w:Math.max(...X)-x,h:Math.max(...Y)-y}};
const local=k=>{const b=box(TAN[k]);return TAN[k].map(([x,y])=>[x-b.x-b.w/2,y-b.y-b.h/2])};
/* f 뒤집기, r 45도씩 돌리기, (x,y) 가운데 */
const turn=(q,f,r,x=0,y=0)=>{const t=r*Math.PI/4,c=Math.cos(t),s=Math.sin(t);return q.map(([a,b])=>{if(f)a=-a;return[a*c-b*s+x,a*s+b*c+y]})};
const near=(a,b,e=.04)=>Math.hypot(a[0]-b[0],a[1]-b[1])<e;
function fit(k,q){const mid=p=>[sumA(p.map(v=>v[0]))/p.length,sumA(p.map(v=>v[1]))/p.length],m=mid(q);for(const f of[0,1])for(let r=0;r<8;r++){const v=turn(local(k),f,r),n=mid(v),x=m[0]-n[0],y=m[1]-n[1],w=v.map(p=>[p[0]+x,p[1]+y]);if(w.every(p=>q.some(o=>near(p,o)))&&q.every(o=>w.some(p=>near(p,o))))return{f,r,x,y}}return null}
const inPoly=(q,x,y)=>{let c=false;for(let i=0,j=q.length-1;i<q.length;j=i++){const[a,b]=q[i],[d,e]=q[j];if(b>y!==e>y&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
const edgeD=(q,x,y)=>Math.min(...q.map((a,i)=>{const b=q[(i+1)%q.length],dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy)}));
/* 조각 안쪽의 점들. 겹침과 삐져나감을 이 점들로 본다 */
const SAMP={};for(const k in TAN){const q=local(k),b=box(q),o=[];for(let x=b.x+.0637;x<b.x+b.w;x+=.11)for(let y=b.y+.0571;y<b.y+b.h;y+=.11)if(inPoly(q,x,y)&&edgeD(q,x,y)>.035)o.push([x,y]);SAMP[k]=o}
const sampAt=(k,s)=>turn(SAMP[k],s.f,s.r,s.x,s.y),vertsAt=(k,s)=>turn(local(k),s.f,s.r,s.x,s.y);
const centroid=q=>[sumA(q.map(p=>p[0]))/q.length,sumA(q.map(p=>p[1]))/q.length];
/* 조각 하나를 ㉠ 크기의 삼각형으로 나눈다 */
function split(k,q){const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
if(k==='B'){const[a,b,c]=q,x=m(a,b),y=m(b,c),z=m(c,a);return[[a,x,z],[x,b,y],[z,y,c],[x,y,z]]}
if(k==='M'){const E=[[0,1,2],[1,2,0],[2,0,1]].sort((u,v)=>d(q[v[0]],q[v[1]])-d(q[u[0]],q[u[1]]))[0],o=m(q[E[0]],q[E[1]]);return[[q[E[0]],o,q[E[2]]],[o,q[E[1]],q[E[2]]]]}
if(k==='T')return[q];
const[a,b,c,e]=q;return d(a,c)<=d(b,e)?[[a,b,c],[a,c,e]]:[[a,b,e],[b,c,e]]}

function tanBoard(el,g){let S,st,P,sel,done,miss,hist,drags=dragger();const api={};
const X=x=>S.o[0]+x*S.u,Y=y=>S.o[1]+y*S.u;
const sz=(img,u)=>{const b=box(TAN[KIND[img]]);return[b.w*u,b.h*u]};
const clip=img=>{const b=box(TAN[KIND[img]]);return'polygon('+TAN[KIND[img]].map(([x,y])=>`${((x-b.x)/b.w*100).toFixed(2)}% ${((y-b.y)/b.h*100).toFixed(2)}%`).join(',')+')'};
const inner=(img,u,inside='')=>{const[w,h]=sz(img,u);return`<div class="a-in" style="left:${-w/2}px;top:${-h/2}px;width:${w}px;height:${h}px"><i style="background-image:url(board/a-${img}.webp)"></i>${inside}</div>`};
const tf=(e,x,y,f,r,s=1)=>{e.style.transform=`translate(${x}px,${y}px)`;e.firstElementChild.style.transform=`rotate(${r*45}deg) scale(${f?-s:s},${s})`};
const fixed=(q,img,o,u,cls='')=>{const s=fit(KIND[img],q);return`<div class="a-pc a-st ${cls}" data-f="${s.x},${s.y},${s.f},${s.r}" style="transform:translate(${o[0]+s.x*u}px,${o[1]+s.y*u}px)"><div class="a-in" style="left:${-sz(img,u)[0]/2}px;top:${-sz(img,u)[1]/2}px;width:${sz(img,u)[0]}px;height:${sz(img,u)[1]}px;transform:rotate(${s.r*45}deg) scale(${s.f?-1:1},1)"><i style="background-image:url(board/a-${img}.webp)"></i></div></div>`};
const PTS=q=>q.map(([x,y])=>`${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(' ');
const okOnes=skip=>P.filter(p=>p!==skip&&p.at&&p.ok);
const region=()=>S.target||S.fig.map(f=>f.q);
const valid=(p,s)=>{const R=region(),others=okOnes(p).map(o=>vertsAt(KIND[o.img],o.at));return sampAt(KIND[p.img],s).every(([x,y])=>R.some(q=>inPoly(q,x,y))&&!others.some(q=>inPoly(q,x,y)))};
const touching=(p,s)=>{const R=region();return sampAt(KIND[p.img],s).some(([x,y])=>R.some(q=>inPoly(q,x,y)))};
const points=p=>[...region().flatMap(q=>q.flatMap((a,i)=>{const b=q[(i+1)%q.length];return[a,[(a[0]+b[0])/2,(a[1]+b[1])/2]]})),...(S.sol||[]).flatMap(s=>s.q),...(S.fig||[]).flatMap(f=>f.q),...okOnes(p).flatMap(o=>vertsAt(KIND[o.img],o.at))];
function snap(p,s){const V=vertsAt(KIND[p.img],s),c=[],seen=new Set;for(const v of V)for(const t of points(p)){const dx=t[0]-v[0],dy=t[1]-v[1],d=Math.hypot(dx,dy),k=dx.toFixed(2)+','+dy.toFixed(2);if(d<.75&&!seen.has(k)){seen.add(k);c.push([d,dx,dy])}}
c.sort((a,b)=>a[0]-b[0]);for(const[,dx,dy]of c){const n={f:s.f,r:s.r,x:s.x+dx,y:s.y+dy};if(valid(p,n))return n}return null}
const el2=i=>$(`[data-i="${i}"]`,st.stg);
const show=(p,i)=>{const e=el2(i);if(!e)return;const rest=!p.at;e.classList.toggle('rest',rest);e.classList.toggle('sel',sel===i);e.classList.toggle('bad',!rest&&!p.ok);e.classList.toggle('in',!rest&&p.ok);
rest?tf(e,p.sx,p.sy,p.f,p.r):tf(e,X(p.at.x),Y(p.at.y),p.at.f,p.at.r)};
const paint=()=>P.forEach(show);
const piece=(p,i)=>{const e=document.createElement('div');e.className=p.disp?'a-pc one':'a-pc';e.dataset.i=i;e.innerHTML=inner(p.img,S.u,`<button type="button" style="--clip:${clip(p.img)}" aria-label="${p.label||'칠교 조각'}"></button>`);st.stg.append(e);const b=$('button',e);b.onpointerdown=v=>grab(v,i);b.onclick=v=>{if(v.detail===0)tap(i)}};
const save=()=>hist.push(JSON.stringify(P));
const finish=()=>{if(done||!S.check)return;const area=sumA(okOnes().map(p=>AREA[KIND[p.img]])),need=sumA(region().map(q=>{let a=0;q.forEach((v,i)=>{const w=q[(i+1)%q.length];a+=v[0]*w[1]-w[0]*v[1]});return Math.abs(a)/2}));
if(area<need-.02)return;done=true;api.ready=true;sel=-1;paint();if(S.okText){snd('ok');g.note(S.okText,'joy')}else g.good(miss)};
const tap=i=>{if(done&&S.check)return;if(sel===i)return rotate();sel=i;snd('tap');paint()};
const grab=(ev,i)=>{if(done)return;if(S.tapOnly)return tap(i);let n=i,p=P[i];
const from=()=>p.at?[X(p.at.x),Y(p.at.y)]:[p.sx,p.sy];const c=from();let pos=c;
drags.start(ev,st.stg,{tap:()=>{if(p.disp)return g.note('조각을 끌어다 모양 위에 놓아요.');tap(i)},
move:(dx,dy)=>{if(n===i&&p.disp&&!p.moving){save();n=P.length;p={img:p.img,f:p.f,r:p.r,sx:p.sx,sy:p.sy,at:null,ok:false,copy:1,label:p.label};P.push(p);piece(p,n);p.moving=1}else if(!p.moving){save();p.moving=1}
sel=n;pos=[c[0]+dx,c[1]+dy];const e=el2(n);e.classList.add('drag');e.classList.remove('rest','bad','in');const s=p.at||p;tf(e,pos[0],pos[1],s.f,s.r)},
drop:()=>{const e=el2(n);e.classList.remove('drag');delete p.moving;const s=p.at||p;land(p,n,{f:s.f,r:s.r,x:(pos[0]-S.o[0])/S.u,y:(pos[1]-S.o[1])/S.u})},
cancel:()=>{delete p.moving;paint()}})};
const drop=(n)=>{P.splice(n,1);sel=-1;rebuild()};
const rebuild=()=>{$$('[data-i]',st.stg).forEach(e=>e.remove());P.forEach(piece);paint()};
/* ㉠ 덮기: 지금 방향으로 안 맞으면 가장 적게 돌려 맞는 방향으로 붙인다(놓은 자리에서 가장 가까운 곳) */
const spin=(p,s)=>{if(S.mode!=='cover'||!(p.disp||p.copy))return null;const far=t=>Math.hypot(t.x-s.x,t.y-s.y);for(let k=1;k<=4;k++){const c=(k<4?[k,-k]:[k]).map(d=>snap(p,{...s,r:s.r+d})).filter(Boolean).sort((a,b)=>far(a)-far(b));if(c.length)return c[0]}return null};
const land=(p,n,s,turned)=>{const t=snap(p,s)||(turned?null:spin(p,s));if(t){p.at=t;p.ok=true;snd('tap');paint();return finish()}
if(touching(p,s)){p.at=s;p.ok=false;miss++;snd('dead');paint();return g.note('삐져나가거나 다른 조각과 겹쳐요. 돌리거나 자리를 옮겨 봐요.','think')}
if(p.copy)return drop(n);p.f=s.f;p.r=s.r;p.at=null;p.ok=false;snd('tick');paint()};
const change=(fr)=>{const p=P[sel];if(!p)return g.note('조각을 먼저 눌러요.');if(done)return;save();snd('tick');const s=p.at||p,n=fr({f:s.f,r:s.r});if(p.at){land(p,sel,{...n,x:p.at.x,y:p.at.y},1)}else{p.f=n.f;p.r=n.r;paint()}};
const rotate=()=>change(s=>({f:s.f,r:(s.r+1)%8})),flip=()=>change(s=>({f:1-s.f,r:(8-s.r)%8}));
function build(){st&&st.stop();st=stage(el,'desk');let h='';
if(S.ref){const r=S.ref;h+=r.pieces.map((q,i)=>fixed(q.q,q.img,r.o,r.u,'a-ref')).join('');if(r.mark){const c=centroid(r.pieces.find(q=>q.mark).q);h+=`<span class="a-mk" style="left:${r.o[0]+c[0]*r.u}px;top:${r.o[1]+c[1]*r.u}px">㉠</span>`}}
if(S.target){const d=S.target.map(PTS);h+=`<svg class="a-sh" viewBox="0 0 400 300" aria-hidden="true"><defs><pattern id="a-pp" patternUnits="userSpaceOnUse" width="90" height="90"><image href="board/a-paper.webp" width="90" height="90"/></pattern></defs><g transform="translate(1.6 2.6)">${d.map(p=>`<polygon class="o" points="${p}"/>`).join('')}</g>${d.map(p=>`<polygon class="i" fill="url(#a-pp)" points="${p}"/>`).join('')}</svg>`}
if(S.fig)h+=S.fig.map(f=>fixed(f.q,f.img,S.o,S.u)).join('');
if(S.given)h+=S.given.map(f=>fixed(f.q,f.img,S.o,S.u)).join('');
if(S.disp)h+=`<span class="a-lab" style="left:${S.disp.sx-30}px;top:${S.disp.sy+Math.max(24,S.u/2+3)}px">㉠</span>`;
if(S.btn)h+=`<div class="a-btns${S.vbtn?' v':''}" style="left:${S.btn[0]}px;top:${S.btn[1]}px"><button type="button" class="n-b" data-r="r">돌리기</button>${S.flip?'<button type="button" class="n-b" data-r="f">뒤집기</button>':''}</div>`;
st.stg.innerHTML=h;const b=$('[data-r="r"]',st.stg),f=$('[data-r="f"]',st.stg);if(b)b.onclick=rotate;if(f)f.onclick=flip;P.forEach(piece);paint();
if(S.tapOnly)$$('.a-st',st.stg).forEach(e=>e.classList.add('a-tap'))}
function fresh(){P=[];if(S.tray)S.tray.forEach(t=>P.push({img:t.img,sx:t.sx,sy:t.sy,f:t.f||0,r:t.r||0,at:null,ok:false}));if(S.disp)P.push({img:S.disp.img,sx:S.disp.sx,sy:S.disp.sy,f:0,r:S.disp.r||0,at:null,ok:false,disp:1,label:'조각 ㉠'});sel=-1;done=false;api.ready=false;miss=0;hist=[]}
/* 풀이: j번째 자리를 채운다 */
const put=(j,fast)=>{const s=S.sol[j],t=fit(KIND[s.img],s.q);let i=P.findIndex(p=>!p.at&&!p.disp&&p.img===s.img);if(i<0&&!S.disp)i=P.findIndex(p=>!p.at&&KIND[p.img]===KIND[s.img]);
if(i<0){const d=S.disp;i=P.length;P.push({img:s.img,sx:d.sx,sy:d.sy,f:0,r:d.r||0,at:null,ok:false,copy:1});piece(P[i],i);show(P[i],i);if(!fast)void el2(i).offsetWidth}
const e=el2(i);e.classList.toggle('fast',!!fast);P[i].at=t;P[i].ok=true;show(P[i],i)};
return give(api,{ready:false,get S(){return S},get P(){return P},split,put,
set(s){S=s;fresh();build()},
clear(){fresh();build()},
/* 설명용: 그려 놓은 조각 k를 살짝 띄운다 */
lift(k){$$('.a-st',st.stg).forEach((e,i)=>e.classList.toggle('up',i===k))},
undo(){const s=hist.pop();if(!s)return;P=JSON.parse(s);sel=-1;done=false;api.ready=false;rebuild()},reset(){fresh();build()},
solve(){fresh();build();if(S.sol){S.sol.forEach((_,j)=>put(j,true));finish()}},
close(){drags.off();st&&st.stop()}})}

/* ---- 칠교 문제 ---- */
/* 책 7쪽의 큰 정사각형(㉠은 작은 직각삼각형)과 집 모양 */
const SQ=[['bg',[[0,0],[4,0],[2,2]]],['by',[[0,0],[2,2],[0,4]]],['tb',[[4,0],[4,2],[3,1]]],['sq',[[3,1],[4,2],[3,3],[2,2]]],['to',[[2,2],[3,3],[1,3]]],['pa',[[1,3],[3,3],[2,4],[0,4]]],['md',[[4,2],[4,4],[2,4]]]].map(([img,q])=>({img,q,mark:img==='to'}));
const H0=2*R2-2,HOUSE=[['by',[[0,0],[2,-2],[4,0]]],['sq',[[4-R2,-2*R2],[4,-2*R2],[4,-R2],[4-R2,-R2]]],['pa',[[4-R2,-R2],[4,-R2],[4+R2,0],[4,0]]],['to',[[H0,0],[H0+1,1],[H0,2]]],['tb',[[H0,0],[H0+2,0],[H0+1,1]]],['bg',[[H0,2],[H0+2,0],[H0+4,2]]],['md',[[H0+2,0],[H0+4,0],[H0+4,2]]]].map(([img,q])=>({img,q}));
/* 모양을 ㉠ 크기로 나눈 자리 */
const tiles=fig=>fig.flatMap(f=>split(KIND[f.img],f.q).map(q=>({img:'to',q})));
const coverSpec=(fig,o,u,disp,more)=>({mode:'cover',u,o,fig,disp:{img:'to',sx:disp[0],sy:disp[1]},btn:[150,252],sol:tiles(fig),...more});
const house=(more)=>coverSpec(HOUSE,[174,140],38,[52,226],{ref:{o:[14,46],u:26,pieces:SQ,mark:1},...more});
/* 받침 조각은 판의 조각과 같은 크기(1배). 줄마다 [조각들, 가운데 높이] */
const trayAt=(u,...rows)=>rows.flatMap(([imgs,y])=>{const w=imgs.map(i=>box(TAN[KIND[i]]).w*u),gap=(392-sumA(w))/(imgs.length+1);let x=4+gap;return imgs.map((img,i)=>{const c=x+w[i]/2;x+=w[i]+gap;return{img,sx:c,sy:y}})});
const fill=(o)=>({mode:'fill',u:36,flip:1,check:1,btn:[130,130],...o});
const Q1T=[[0,0],[4,0],[2,2]],Q1G=[{img:'by',q:[[0,2],[2,0],[4,2]]}];
const Q1WAYS=[[['tb',[[0,0],[2,0],[1,1]]],['pa',[[2,0],[4,0],[3,1],[1,1]]],['to',[[1,1],[3,1],[2,2]]]],
[['to',[[0,0],[2,0],[1,1]]],['tb',[[2,0],[4,0],[3,1]]],['sq',[[2,0],[3,1],[2,2],[1,1]]]],
[['md',[[0,0],[2,0],[2,2]]],['tb',[[2,0],[4,0],[3,1]]],['to',[[2,0],[3,1],[2,2]]]]].map(w=>w.map(([img,q])=>({img,q})));
const shift=(q,dx,dy=0)=>q.map(([x,y])=>[x+dx,y+dy]),mv=(L,dx,dy)=>L.map(p=>({img:p.img,q:shift(p.q,dx,dy)}));
const q1spec=way=>fill({o:[30,8],given:Q1G,target:[shift(Q1T,5.2)],sol:mv(Q1WAYS[way],5.2,0),tray:trayAt(36,[['bg','md','pa'],180],[['sq','tb','to'],258]),btn:[126,94]});
const h2=R2,Q2G=[{img:'sq',q:[[0,0],[h2,0],[h2,h2],[0,h2]]},{img:'tb',q:[[h2,0],[2*h2,h2],[h2,h2]]}],Q2T=[[0,0],[h2,0],[2*h2,h2],[0,h2]],Q2S=[{img:'to',q:[[0,0],[h2,h2],[0,h2]]},{img:'pa',q:[[0,0],[h2,0],[2*h2,h2],[h2,h2]]}];
const q2spec=()=>fill({u:40,o:[32,14],given:Q2G,target:[shift(Q2T,5.4)],sol:mv(Q2S,5.4,0),tray:trayAt(40,[['bg','by'],170],[['md','pa','to'],256]),btn:[126,86]});
const s2=2*R2,Q3G=[{img:'bg',q:[[0,0],[s2,0],[0,s2]]},{img:'by',q:[[s2,0],[s2,s2],[0,s2]]}],Q3T=[[0,0],[s2,0],[s2,s2],[0,s2]],
Q3S=[['to',[[0,0],[R2,0],[R2,R2]]],['sq',[[R2,0],[2*R2,0],[2*R2,R2],[R2,R2]]],['md',[[0,0],[R2,R2],[0,2*R2]]],['pa',[[0,2*R2],[R2,R2],[2*R2,R2],[R2,2*R2]]],['tb',[[2*R2,R2],[2*R2,2*R2],[R2,2*R2]]]].map(([img,q])=>({img,q}));
const q3spec=()=>fill({u:36,o:[48,20],given:Q3G,target:[shift(Q3T,5.6)],sol:mv(Q3S,5.6,0),tray:trayAt(36,[['md','sq','pa','tb','to'],240]),btn:[130,150]});
/* 새 모양: 학습지 만들기의 칠교 모양을 가져온다 */
const imgOf=(P)=>{let b=0,t=0;return P.map(p=>({img:p.k==='B'?['by','bg'][b++%2]:p.k==='T'?['to','tb'][t++%2]:{M:'md',S:'sq',P:'pa'}[p.k],q:p.q.map(([x,y])=>[x*R2,y*R2]),k:p.k}))};
const figFit=(fig,w,h,max)=>{const b=box(fig.flatMap(f=>f.q)),u=Math.min(max,w/b.w,h/b.h);return{u,b}};
const hardSpec=p=>{const F=imgOf(p.P),{u,b}=figFit(F,290,196,42);return coverSpec(F,[200-(b.x+b.w/2)*u,116-(b.y+b.h/2)*u],u,[52,236],{})};
/* 새 모양의 받침: 돌아간 모습 그대로의 자리를 재어 모양 둘레의 빈 곳에 겹치지 않게 놓는다. 다 안 들어가면 판과 조각을 함께 줄인다 */
const pack=(items,taken)=>{const got=[...taken],out=[];for(const it of items){let at=null;for(const[w,h,v]of it){for(let y=298-h;!at&&y>=2;y-=2)for(let x=2;x<=398-w;x+=2)if(!got.some(o=>x<o[0]+o[2]+4&&o[0]<x+w+4&&y<o[1]+o[3]+4&&o[1]<y+h+4)){at={x,y,w,h,v};break}if(at)break}if(!at)return null;got.push([at.x,at.y,at.w,at.h]);out.push(at)}return out};
const playSpec=(p,s)=>{const F=imgOf(p.P),b=box(F.flatMap(f=>f.q)),r=rnd(s),P0=r.mix(F.map(f=>f.img)).map(img=>({img,r:r.int(0,7),f:img==='pa'?r.int(0,1):0}));
const area=t=>AREA[KIND[t.img]],order=seq(P0.length).sort((i,j)=>area(P0[j])-area(P0[i]));
for(let u=Math.min(38,280/b.w,208/b.h);u>12;u-=.5){const fw=b.w*u,fh=b.h*u,bb=P0.map(t=>box(turn(local(KIND[t.img]),t.f,t.r)));
for(const[fx,fy]of[[200-fw/2,6],[6,6],[394-fw,6],[6,(300-fh)/2],[394-fw,(300-fh)/2]]){const got=pack([[[150,40,0],[72,82,1]],...order.map(i=>[[Math.max(bb[i].w*u,34),Math.max(bb[i].h*u,34)]])],[[fx,fy,fw,fh]]);
if(!got)continue;const tray=P0.map((t,i)=>{const g=got[order.indexOf(i)+1];return{...t,sx:g.x+g.w/2-(bb[i].x+bb[i].w/2)*u,sy:g.y+g.h/2-(bb[i].y+bb[i].h/2)*u}});
return fill({u,o:[fx-b.x*u,fy-b.y*u],target:F.map(f=>f.q),sol:F,tray,btn:[got[0].x,got[0].y],vbtn:got[0].v})}}};

/* ---- 칠교 풀이 ---- */
const stagePt=(S,[x,y])=>[S.o[0]+x*S.u,S.o[1]+y*S.u];
/* 조각 n개를 나눈 모습: fig의 i번째를 ㉠ 크기로 나누고 번호를 쓴다 */
const divide=async(B,h,i,from,o={})=>{const b=B.t(),S=b.S,f=(o.fig||S.fig)[i],parts=split(KIND[f.img],f.q);for(const q of parts)await h.poly(q.map(p=>stagePt(S,p)),{c:'white',w:3});let n=from;for(const q of parts){const c=stagePt(S,centroid(q));await h.text(c[0],c[1]+6,String(++n),{c:'ink',size:17,bg:1,ms:120});await h.wait(140)}};

/* ================= 폴리오미노 ================= */
const cellsOf=t=>t.split(' ').map(c=>c.split(',').map(Number));
const nz=c=>{const x=Math.min(...c.map(p=>p[0])),y=Math.min(...c.map(p=>p[1]));return c.map(p=>[p[0]-x,p[1]-y]).sort((a,b)=>a[1]-b[1]||a[0]-b[0])};
const D8=[p=>p,([x,y])=>[-y,x],([x,y])=>[-x,-y],([x,y])=>[y,-x],([x,y])=>[-x,y],([x,y])=>[y,x],([x,y])=>[x,-y],([x,y])=>[-y,-x]];
const str=c=>c.map(p=>p.join()).join(' '),faces=c=>[...new Set(D8.map(f=>str(nz(c.map(f)))))],canon=c=>faces(c).sort()[0];
const joined=c=>{const S=new Set(c.map(p=>p.join())),o=new Set([c[0].join()]),q=[c[0]];while(q.length){const[x,y]=q.pop();for(const p of[[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){const k=p.join();if(S.has(k)&&!o.has(k)){o.add(k);q.push(p)}}}return o.size===c.length};
/* n칸으로 만드는 모양 모두 */
const allPoly=n=>{let L=new Map([['0,0',[[0,0]]]]);for(let k=1;k<n;k++){const N=new Map;for(const c of L.values())for(const[x,y]of c)for(const p of[[x+1,y],[x-1,y],[x,y+1],[x,y-1]])if(!c.some(q=>q[0]===p[0]&&q[1]===p[1])){const d=[...c,p],id=canon(d);N.has(id)||N.set(id,nz(d))}L=N}return[...L.values()]};
const PENT={F:'1,0 2,0 0,1 1,1 1,2',I:'0,0 1,0 2,0 3,0 4,0',L:'0,0 0,1 0,2 0,3 1,3',N:'0,0 0,1 1,1 1,2 1,3',P:'0,0 1,0 0,1 1,1 0,2',T:'0,0 1,0 2,0 1,1 1,2',U:'0,0 2,0 0,1 1,1 2,1',V:'0,0 0,1 0,2 1,2 2,2',W:'0,0 0,1 1,1 1,2 2,2',X:'1,0 0,1 1,1 2,1 1,2',Y:'0,0 0,1 0,2 0,3 1,1',Z:'0,0 1,0 1,1 1,2 2,2'};
const PCOL={F:'orange',I:'blue',L:'green',N:'purple',P:'pink',T:'red',U:'teal',V:'indigo',W:'yellow',X:'orange',Y:'blue',Z:'green'};
const colFor=c=>{const id=canon(c),k=Object.keys(PENT).find(k=>canon(cellsOf(PENT[k]))===id);return k?PCOL[k]:['blue','green','orange','purple','red'][[...id].reduce((a,x)=>a+x.charCodeAt(0),0)%5]};
const mini=(c,z,col)=>{const b=box(c);return`<span class="a-mini" style="width:${(b.w+1)*z}px;height:${(b.h+1)*z}px">${c.map(([x,y])=>`<i style="left:${(x-b.x)*z}px;top:${(y-b.y)*z}px;width:${z}px;height:${z}px;${pic2('solid-'+col)}"></i>`).join('')}</span>`};

function polyBoard(el,g){let S,st,sel,found,busy,paintOn=null,miss,ready,msg;const api={},key=p=>p.join();
const c0=()=>({2:52,3:48,4:42,5:36}[S.N]),x0=()=>S.gx??14,y0=()=>S.gy??34;
const draw=(hi=-1)=>{const c=c0(),n=S.N,has=new Set(sel.map(key));let h=`<div class="a-tray" style="${at2(x0()-6,y0()-6,n*c+12,n*c+12)}"></div>`;
for(let y=0;y<n;y++)for(let x=0;x<n;x++){const on=has.has(x+','+y);h+=`<button type="button" class="a-cell ${on?'on':''}" data-c="${x},${y}" aria-pressed="${on}" aria-label="${y+1}째 줄 ${x+1}째 칸" style="${at2(x0()+x*c,y0()+y*c,c)};${pic2(on?'solid-'+(S.col||'blue'):'slot-white')}"></button>`}
const big=found.length&&found[0].length<=3;
h+=`<ol class="a-found ${big?'few':''}" style="left:${S.lx??208}px;top:${S.ly??14}px;width:${S.lw??186}px">${found.map((f,i)=>`<li class="${i===hi?'hi':''}">${mini(f,S.z||(big?16:10),colFor(f))}</li>`).join('')}</ol>`;
if(!S.view)h+=`<div class="a-btns" style="left:${x0()-6}px;top:${Math.min(258,y0()+n*c+12)}px"><button type="button" class="n-b" data-x="1">모두 지우기</button>${S.cond?'<button type="button" class="n-b go" data-ok="1">다 찾았어요</button>':''}</div>`;
st.stg.innerHTML=h;const x=$('[data-x]',st.stg);if(x)x.onclick=()=>{sel=[];snd('tick');draw()};const k=$('[data-ok]',st.stg);if(k)k.onclick=submit;
$$('.a-cell',st.stg).forEach(b=>{b.onpointerdown=e=>{if(S.view||busy)return;e.preventDefault();b.releasePointerCapture&&b.hasPointerCapture(e.pointerId)&&b.releasePointerCapture(e.pointerId);const p=b.dataset.c.split(',').map(Number);paintOn=!sel.some(q=>key(q)===b.dataset.c);set1(p,paintOn)};
b.onpointerenter=e=>{if(paintOn===null||busy||!e.buttons)return;set1(b.dataset.c.split(',').map(Number),paintOn)};b.onclick=e=>{if(e.detail===0&&!S.view&&!busy){const p=b.dataset.c.split(',').map(Number);set1(p,!sel.some(q=>key(q)===key(p)))}}})};
const up=()=>{paintOn=null};addEventListener('pointerup',up);addEventListener('pointercancel',up);
const set1=(p,on)=>{const i=sel.findIndex(q=>key(q)===key(p));if(on===(i>=0))return;if(on&&sel.length>=S.n)return g.note(`칸은 ${S.n}개까지예요. 색칠한 칸을 눌러 지워요.`);on?sel.push(p):sel.splice(i,1);snd('tap');draw();if(on&&sel.length===S.n)judge()};
const judge=()=>{if(!joined(sel)){miss++;return g.note('변이 맞닿게 이어 붙여야 해요. 꼭짓점만 닿으면 안 돼요.','think')}
const c=nz(sel),id=canon(c),i=found.findIndex(f=>canon(f)===id);
if(S.cond&&!S.cond(c)){miss++;snd('dead');return g.note('조건에 맞지 않는 모양이에요. 조건을 다시 읽어 봐요.','think')}
busy=true;if(i<0){found.push(c);snd('gem');g.note('새 모양을 찾았어요. 또 있을까요?','joy')}else{snd('tick');g.note('돌리거나 뒤집으면 이미 찾은 모양과 같아요.','think')}
draw(i<0?found.length-1:i);const mine=sel;setTimeout(()=>{if(!el.isConnected||sel!==mine)return;busy=false;sel=[];draw()},calm()?250:800)};
const submit=()=>{if(ready)return;if(found.length===S.goal){ready=api.ready=true;return g.good(miss)}miss++;g.wrong('아직 더 있어요. 돌리거나 뒤집어도 다른 모양을 더 찾아봐요.')};
return give(api,{ready:false,get S(){return S},get found(){return found},
set(s){S=s;sel=[];found=(s.list||[]).map(t=>nz(cellsOf(t)));busy=false;miss=0;ready=api.ready=false;st&&st.stop();st=stage(el,'desk');draw()},
/* 풀이: 칸을 색칠하고, 찾은 모양을 늘어놓는다 */
grid(cells,col){S.col=col;sel=cells;busy=true;draw()},list(L,hi){found=L.map(c=>nz(c));draw(hi)},
paint(cells){sel=[];busy=false;for(const p of cells)set1(p,true)},
undo(){sel.pop();busy=false;draw()},reset(){sel=[];busy=false;draw()},
solve(){if(!S.cond&&!S.goal)return;found=allPoly(S.n).filter(c=>!S.cond||S.cond(c));sel=[];draw();if(S.cond)submit()},
close(){removeEventListener('pointerup',up);removeEventListener('pointercancel',up);st&&st.stop()}})}

/* ---- 입체 테트로미노: 바닥 2×2 칸에 쌓는다 ---- */
const ROT3=(()=>{const o=[],P=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]],E=[1,-1,-1,1,1,-1];P.forEach((p,i)=>{for(const a of[1,-1])for(const b of[1,-1])for(const c of[1,-1])if(a*b*c*E[i]===1)o.push(v=>[v[p[0]]*a,v[p[1]]*b,v[p[2]]*c])});return o})();
const nz3=c=>{const m=[0,1,2].map(i=>Math.min(...c.map(p=>p[i])));return c.map(p=>p.map((v,i)=>v-m[i])).sort((a,b)=>a[2]-b[2]||a[1]-b[1]||a[0]-b[0])};
const canon3=c=>ROT3.map(f=>nz3(c.map(f)).join(';')).sort()[0];
const flat=c=>[0,1,2].some(i=>c.every(p=>p[i]===c[0][i]));
const cubesOf=H=>H.flatMap((h,i)=>seq(h).map(z=>[i%2,i>>1,z]));
const joined3=c=>{const o=new Set([0]),q=[0];while(q.length){const a=c[q.pop()];c.forEach((b,i)=>{if(!o.has(i)&&Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2])===1){o.add(i);q.push(i)}})}return o.size===c.length};
const iso=(c,cx,cy,a,cls='')=>[...c].sort((p,q)=>p[0]+p[1]+p[2]-q[0]-q[1]-q[2]).map(([x,y,z])=>`<i class="a-cube ${cls}" style="${at2(cx+(x-y)*a*.7071-a*.7071,cy+(x+y)*a*.4082-z*a*.8165-a*.8165,a*1.4142,a*1.633)}"></i>`).join('');
const isoBox=(c,a)=>{const P=c.map(([x,y,z])=>[(x-y)*a*.7071,(x+y)*a*.4082-z*a*.8165]),b=box(P);return{w:b.w+a*1.42,h:b.h+a*1.64,cx:-b.x+a*.71,cy:-b.y+a*.82}};
const isoMini=(c,a)=>{const b=isoBox(c,a);return`<span class="a-mini" style="width:${b.w}px;height:${b.h}px">${iso(c,b.cx,b.cy,a)}</span>`};
function cubeBoard(el,g){let S,st,H,found,busy;const api={};
const draw=(hi=-1)=>{const c=cubesOf(H),b=c.length?isoBox(c,54):null;let h=`<div class="a-tray" style="${at2(12,120,124,124)}"></div>`+H.map((v,i)=>`<button type="button" class="a-cell ${v?'on':''}" data-h="${i}" aria-label="바닥 ${i+1}번 칸, ${v}층" style="${at2(18+(i%2)*56,126+(i>>1)*56,56)};${pic2(v?'solid-blue':'slot-white')}">${v?`<b>${v}</b>`:''}</button>`).join('')+'<p class="a-cap" style="left:12px;width:124px;top:250px">위에서 본 칸</p>';
if(b)h+=iso(c,218-b.w/2+b.cx,140-b.h/2+b.cy,54);
h+=`<ol class="a-found col" style="left:306px;top:14px;width:88px">${found.map((f,i)=>`<li class="${i===hi?'hi':''}">${isoMini(f,22)}</li>`).join('')}</ol>`;
if(!S.view)h+='<div class="a-btns" style="left:158px;top:250px"><button type="button" class="n-b" data-x="1">모두 지우기</button></div>';
st.stg.innerHTML=h;const x=$('[data-x]',st.stg);if(x)x.onclick=()=>{H=[0,0,0,0];busy=false;snd('tick');draw()};
$$('[data-h]',st.stg).forEach(e=>e.onclick=()=>tap(+e.dataset.h))};
const tap=i=>{if(busy||S.view)return;H[i]=(H[i]+1)%3;snd('tap');draw();const c=cubesOf(H);if(c.length>4)return g.note('정육면체는 4개만 써요. 칸을 더 누르면 다시 비워져요.');if(c.length!==4)return;
if(!joined3(c))return g.note('면끼리 맞닿게 이어 붙여야 해요.','think');
if(flat(c)){snd('dead');return g.note('한 겹으로 납작해요. 그건 평면 조각과 같은 모양이에요.','think')}
const id=canon3(c),k=found.findIndex(f=>canon3(f)===id);busy=true;if(k<0){found.push(nz3(c));snd('gem');g.note('새 입체 모양을 찾았어요. 또 있을까요?','joy')}else{snd('tick');g.note('돌려 보면 이미 찾은 모양과 같아요.','think')}
draw(k<0?found.length-1:k);setTimeout(()=>{if(!el.isConnected||!busy)return;busy=false;H=[0,0,0,0];draw()},calm()?250:1000)};
return give(api,{ready:false,get S(){return S},get found(){return found},tap,
set(s){S=s;H=[0,0,0,0];found=[];busy=false;st&&st.stop();st=stage(el,'desk');draw()},
show(heights){H=heights;busy=true;draw()},list(L){found=L.map(nz3);draw(L.length-1)},
undo(){busy=false;H=[0,0,0,0];draw()},reset(){H=[0,0,0,0];found=[];busy=false;draw()},
solve(){H=[0,0,0,0];found=CUBE3.map(h=>nz3(cubesOf(h)));draw()},close(){busy=false;st&&st.stop()}})}
/* 삼발이 모양 하나와 서로 거울 모양인 둘 */
const CUBE3=[[2,1,1,0],[1,1,0,2],[2,1,0,1]];

/* ---- 상자 채우기 ---- */
function boxBoard(el,g){let S,st,P,sel,done,miss,hist,L,drags=dragger();const api={};
const c=()=>L.c,gx=()=>L.gx;
/* 상자와 받침 조각의 칸 크기는 같다. 조각이 상자 둘레에 다 안 놓이면 함께 줄인다 */
const lay=()=>{const span=(cells,z)=>{const b=box(cells);return[(b.w+1)*z,(b.h+1)*z]},order=seq(P.length).sort((i,j)=>Math.max(...span(P[j].cells,1))-Math.max(...span(P[i].cells,1)));
for(let z=Math.min(34,Math.floor(176/S.H));z>12;z--)for(const x of[200-S.W*z/2+30,200-S.W*z/2,392-S.W*z,8])for(const y of[12,8]){const got=pack([[[150,40,0],[72,82,1]],...order.map(i=>{const q=P[i].cells,t=nz(q.map(([a,b])=>[-b,a]));return[[...span(q,z),q],[...span(t,z),t]]})],[[x-6,y-6,S.W*z+12,S.H*z+12]]);
if(!got)continue;L={c:z,gx:x,gy:y,btn:got[0]};order.forEach((i,k)=>{const g=got[k+1];Object.assign(P[i],{cells:g.v.map(v=>[...v]),sx:g.x+g.w/2,sy:g.y+g.h/2})});return}};
const tilesH=(cells,z,col)=>cells.map(([x,y])=>`<i style="left:${x*z}px;top:${y*z}px;width:${z}px;height:${z}px;${pic2('solid-'+col)}"></i>`).join('');
const el2=i=>$(`[data-i="${i}"]`,st.stg);
const place=(p,i)=>{const e=el2(i),z=c(),b=box(p.cells),w=(b.w+1)*z,h=(b.h+1)*z;e.style.width=w+'px';e.style.height=h+'px';e.innerHTML=tilesH(p.cells,z,p.col)+p.cells.map(([x,y])=>`<button type="button" aria-label="펜토미노 조각" style="${at2(x*z,y*z,z)}"></button>`).join('');
e.classList.toggle('rest',!p.at);e.classList.toggle('sel',sel===i);
const cx=p.at?gx()+p.at[0]*z+w/2:p.sx,cy=p.at?L.gy+p.at[1]*z+h/2:p.sy;e.style.transform=`translate(${cx-w/2}px,${cy-h/2}px)`;e.dataset.c=cx+','+cy;
$$('button',e).forEach(b=>{b.onpointerdown=v=>grab(v,i);b.onclick=v=>{if(v.detail===0)tap(i)}})};
const paint=()=>P.forEach(place);
const free=(cells,x,y,self)=>cells.every(([a,b])=>a+x>=0&&b+y>=0&&a+x<S.W&&b+y<S.H&&!P.some(q=>q!==self&&q.at&&q.cells.some(([u,v])=>u+q.at[0]===a+x&&v+q.at[1]===b+y)));
const finish=()=>{if(done||!P.every(p=>p.at))return;done=true;api.ready=true;sel=-1;paint();g.good(miss)};
const tap=i=>{if(done)return;if(sel===i)return change(0);sel=i;snd('tap');paint()};
const change=flip=>{const p=P[sel];if(!p)return g.note('조각을 먼저 눌러요.');if(done)return;hist.push(JSON.stringify(P));p.cells=nz(p.cells.map(flip?([x,y])=>[-x,y]:([x,y])=>[-y,x]));if(p.at&&!free(p.cells,p.at[0],p.at[1],p))p.at=null;snd('tick');paint();finish()};
const grab=(ev,i)=>{if(done)return;const p=P[i],e=el2(i),from=e.dataset.c.split(',').map(Number),z=c(),b=box(p.cells),w=(b.w+1)*z,h=(b.h+1)*z;let pos=from;
drags.start(ev,st.stg,{tap:()=>tap(i),move:(dx,dy)=>{pos=[from[0]+dx,from[1]+dy];e.classList.add('drag');e.classList.remove('rest');sel=i;e.style.transform=`translate(${pos[0]-w/2}px,${pos[1]-h/2}px)`},
drop:()=>{e.classList.remove('drag');hist.push(JSON.stringify(P));const x=Math.round((pos[0]-w/2-gx())/z),y=Math.round((pos[1]-h/2-L.gy)/z);if(free(p.cells,x,y,p)){p.at=[x,y];snd('tap')}else{p.at=null;if(pos[0]>gx()&&pos[0]<gx()+S.W*z&&pos[1]<L.gy+S.H*z){miss++;snd('dead');g.note('상자 밖으로 나가거나 겹쳐요.','think')}}paint();finish()},cancel:paint})};
const build=()=>{st&&st.stop();st=stage(el,'desk');let h=`<div class="a-tray" style="${at2(gx()-6,L.gy-6,S.W*c()+12,S.H*c()+12)}"></div>`;for(let y=0;y<S.H;y++)for(let x=0;x<S.W;x++)h+=`<span class="a-slot" style="${at2(gx()+x*c(),L.gy+y*c(),c())};${pic2('slot-white')}"></span>`;
h+=`<div class="a-btns${L.btn.v?' v':''}" style="left:${L.btn.x}px;top:${L.btn.y}px"><button type="button" class="n-b" data-r="0">돌리기</button><button type="button" class="n-b" data-r="1">뒤집기</button></div>`;st.stg.innerHTML=h+P.map((p,i)=>`<div class="a-pent" data-i="${i}"></div>`).join('');$$('[data-r]',st.stg).forEach(b=>b.onclick=()=>change(+b.dataset.r));paint()};
const fresh=()=>{P=S.pieces.map(p=>({k:p.k,cells:p.cells.map(v=>[...v]),col:PCOL[p.k],at:null}));lay();sel=-1;done=false;api.ready=false;miss=0;hist=[]};
return give(api,{ready:false,get S(){return S},
set(s){S=s;fresh();build()},
/* 풀이: j번째 조각을 답의 자리에 */
put(j,fast){const s=S.sol[j],i=P.findIndex(p=>p.k===s.k),e=el2(i);e.classList.toggle('fast',!!fast);const b=box(s.at);P[i].cells=nz(s.at);P[i].at=[b.x,b.y];place(P[i],i)},
undo(){const s=hist.pop();if(!s)return;P=JSON.parse(s);done=false;api.ready=false;sel=-1;paint()},reset(){fresh();build()},
solve(){fresh();build();S.sol.forEach((_,j)=>this.put(j,true));finish()},close(){drags.off();st&&st.stop()}})}
/* 상자 빈틈없이 채우기: 씨앗마다 다른 조각. 조각을 하나씩만 써서 풀리는 것을 찾는다 */
function boxGen(s){const r=rnd(s),[W,Hh]=r.one([[5,3],[5,4],[5,5]]),n=W*Hh/5,grid=Array(W*Hh).fill(0),used=new Set,sol=[],keys=r.mix(Object.keys(PENT)),O=Object.fromEntries(keys.map(k=>[k,r.mix(faces(cellsOf(PENT[k]))).map(cellsOf)]));
let steps=0;const go=()=>{const i=grid.indexOf(0);if(i<0)return true;if(++steps>20000)return false;const x=i%W,y=i/W|0;for(const k of keys){if(used.has(k))continue;for(const f of O[k]){const dx=x-f[0][0],dy=y-f[0][1],c=f.map(([a,b])=>[a+dx,b+dy]);if(c.some(([a,b])=>a<0||a>=W||b<0||b>=Hh||grid[b*W+a]))continue;c.forEach(([a,b])=>grid[b*W+a]=1);used.add(k);sol.push({k,at:c});if(go())return true;sol.pop();used.delete(k);c.forEach(([a,b])=>grid[b*W+a]=0)}}return false};
if(!go())return boxGen(s+101);
return{W,H:Hh,c:Math.min(34,Math.floor(176/Hh)),sol,pieces:r.mix(sol.map(p=>p.k)).map(k=>({k,cells:cellsOf(r.one(faces(cellsOf(PENT[k]))))}))}}

/* ================= 성냥개비 ================= */
/* 자리 [방향,X,Y]: 좌표는 성냥개비 반 개가 1. h는 (X,Y)에서 오른쪽으로, v는 아래로 */
const seg=([d,x,y])=>[`${d},${x},${y}`,d==='h'?`h,${x+1},${y}`:`v,${x},${y+1}`],sk=m=>m[0]+','+m[1]+','+m[2];
function squares(L){const E=new Set(L.flatMap(seg)),used=new Set,sizes=[],found=[];if(!L.length)return{n:0,sizes,loose:0,found};const X=L.map(m=>m[1]),Y=L.map(m=>m[2]),x0=Math.min(...X),x1=Math.max(...X)+2,y0=Math.min(...Y),y1=Math.max(...Y)+2;
for(let s=1;s<=Math.max(x1-x0,y1-y0);s++)for(let y=y0;y+s<=y1;y++)for(let x=x0;x+s<=x1;x++){const side=[];for(let i=0;i<s;i++)side.push(`h,${x+i},${y}`,`h,${x+i},${y+s}`,`v,${x},${y+i}`,`v,${x+s},${y+i}`);if(side.every(k=>E.has(k))){sizes.push(s);found.push([x,y,s]);side.forEach(k=>used.add(k))}}
return{n:sizes.length,sizes,loose:[...E].filter(k=>!used.has(k)).length,found}}
const moved=(start,now)=>{const S=new Set(now.map(sk));return start.filter(m=>!S.has(sk(m))).length};

function matchBoard(el,g){let S,st,L,done,miss,hist,sel,drags=dragger(),ghost;const api={};
const U=()=>S.u,mid=([d,x,y])=>[S.o[0]+(x+(d==='h'?1:0))*U()/2,S.o[1]+(y+(d==='v'?1:0))*U()/2];
const ang=m=>m[0]==='h'?(m[3]==='L'?180:0):(m[3]==='B'?90:-90);
const w=()=>U()*.98,h=()=>w()*.18;
const tf=(e,[x,y],a)=>{e.style.transform=`translate(${x-w()/2}px,${y-h()/2}px) rotate(${a}deg)`};
const el2=i=>$(`[data-i="${i}"]`,st.stg);
const paint=()=>{L.forEach((m,i)=>{const e=el2(i);if(!e)return;e.classList.toggle('sel',sel===i);e.classList.toggle('gone',!!m.gone);if(m.gone)e.style.transform=`translate(${m.gone[0]-w()/2}px,${m.gone[1]-h()/2}px) rotate(${m.gone[2]}deg) scale(${Math.min(1,52/w())})`;else tf(e,mid(m),ang(m))});
const now=new Set(L.filter(m=>!m.gone).map(sk));$$('[data-o]',st.stg).forEach(e=>e.hidden=now.has(e.dataset.o))};
const build=()=>{st&&st.stop();st=stage(el,'desk');const sty=`width:${w()}px;height:${h()}px`;let H=S.start.map(m=>{const[x,y]=mid(m);return`<i class="a-m a-gh" data-o="${sk(m)}" hidden style="${sty};transform:translate(${x-w()/2}px,${y-h()/2}px) rotate(${ang(m)}deg)"></i>`}).join('');
if(S.mode==='remove')H+='<p class="a-bin" style="left:322px;top:222px;width:70px;height:68px"><span>빼는 곳</span></p>';
H+=L.map((m,i)=>S.mode==='view'?`<i class="a-m" data-i="${i}" style="${sty}"></i>`:`<span class="a-m" data-i="${i}" style="${sty}"><button type="button" aria-label="성냥개비" style="top:${(h()-Math.max(32,h()))/2}px;height:${Math.max(32,h())}px"></button></span>`).join('')+`<i class="a-m a-ghost" hidden style="${sty}"></i>`;
st.stg.innerHTML=H;ghost=$('.a-ghost',st.stg);$$('[data-i] button',st.stg).forEach((b,i)=>{b.onpointerdown=e=>grab(e,i);b.onclick=e=>{if(e.detail===0)pickUp(i)}});
st.stg.onpointerdown=e=>{if(sel<0||done||e.target.closest('button'))return;const p=at(st.stg,e),m=slot(p,sel);if(S.mode==='remove'&&inBin(p))return remove(sel);if(m)move1(sel,m)};paint()};
const inBin=([x,y])=>x>310&&y>212;
/* 가리키는 곳에서 가장 가까운 빈 자리 */
const slot=(p,i)=>{const used=new Set(L.flatMap((m,j)=>j===i||m.gone?[]:seg(m))),m0=L[i],u=U();let best=null,bd=u*.44;const X=Math.round((p[0]-S.o[0])/(u/2)),Y=Math.round((p[1]-S.o[1])/(u/2));
for(const d of['h','v'])for(let x=X-2;x<=X+2;x++)for(let y=Y-2;y<=Y+2;y++){const c=[d,x,y],[a,b]=mid(c);if(a<14||a>386||b<12||b>288||seg(c).some(k=>used.has(k)))continue;const dist=Math.hypot(p[0]-a,p[1]-b)-(x%2===0&&y%2===0?u*.16:0)-(d===m0[0]?u*.03:0);if(dist<bd){bd=dist;best=c}}return best};
const head=(m,d)=>d===m[0]?m[3]:d==='h'?'R':'T';
const save=()=>hist.push(JSON.stringify(L));
const move1=(i,c)=>{if(sk(c)===sk(L[i])&&!L[i].gone){sel=-1;return paint()}save();L[i]=[c[0],c[1],c[2],head(L[i],c[0])];sel=-1;snd('tap');paint();judge()};
const remove=i=>{save();const n=L.filter(m=>m.gone).length;L[i].gone=[357+(n%3-1)*3,262+(n%4)*6,-14+(n%5)*7];sel=-1;snd('tap');paint();judge()};
const pickUp=i=>{if(done)return;sel=sel===i?-1:i;snd('tick');paint()};
const grab=(ev,i)=>{if(done)return;const m=L[i],c=m.gone||mid(m),e=el2(i);let pos=c,to=null;
drags.start(ev,st.stg,{tap:()=>pickUp(i),move:(dx,dy)=>{pos=[c[0]+dx,c[1]+dy];sel=-1;e.classList.add('drag');to=slot(pos,i);const a=to?ang([to[0],0,0,head(m,to[0])]):ang(m);tf(e,pos,a);ghost.hidden=!to;if(to)tf(ghost,mid(to),a)},
drop:()=>{e.classList.remove('drag');ghost.hidden=true;if(S.mode==='remove'&&inBin(pos))return remove(i);if(to)return move1(i,to);snd('tick');paint()},cancel:()=>{ghost.hidden=true;paint()}})};
const cur=()=>L.filter(m=>!m.gone);
const judge=()=>{if(done||!S.k)return;const n=S.mode==='remove'?L.length-cur().length:moved(S.start,cur()),verb=S.mode==='remove'?'뺐':'옮겼';if(n>S.k)return g.note(`성냥개비를 ${S.k}개보다 많이 ${verb}어요. 한 칸 뒤로 가 봐요.`,'think');
const a=squares(cur()),sizeOk=!S.same||a.sizes.every(s=>s===(S.same===true?a.sizes[0]:S.same)),good=!a.loose&&a.n===S.m&&sizeOk;
if(n<S.k){if(good)g.note(`성냥개비 ${S.k}개를 ${S.mode==='remove'?'빼야':'옮겨야'} 해요.`,'think');return}
if(good){done=true;api.ready=true;return g.good(miss)}miss++;g.wrong(a.loose?'정사각형의 변이 아닌 성냥개비가 있어요.':a.n!==S.m?`지금 정사각형은 ${a.n}개예요. 다시 살펴볼까요?`:'정사각형의 크기가 서로 달라요.')};
const fresh=()=>{L=S.start.map(m=>[...m]);done=false;api.ready=false;miss=0;hist=[];sel=-1};
/* 풀이: 자리 a의 성냥개비를 자리 b로 */
const shift=(a,b,fast)=>{const i=L.findIndex(m=>!m.gone&&sk(m)===sk(a));if(i<0)return;const e=el2(i);e.classList.toggle('fast',!!fast);if(!b){const n=L.filter(m=>m.gone).length;L[i].gone=[357+(n%3-1)*3,262+(n%4)*6,-14+(n%5)*7]}else L[i]=[b[0],b[1],b[2],head(L[i],b[0])];paint()};
return give(api,{ready:false,get S(){return S},get now(){return cur()},shift,mid,
set(s){S=s;fresh();build()},
undo(){const s=hist.pop();if(!s)return;const t=JSON.parse(s);L=t;done=false;api.ready=false;sel=-1;build()},reset(){fresh();build()},
solve(){if(!S.sol)return;fresh();build();const t=new Set(S.sol.map(sk)),o=new Set(S.start.map(sk)),from=S.start.filter(m=>!t.has(sk(m))),to=S.sol.filter(m=>!o.has(sk(m)));from.forEach((m,i)=>shift(m,to[i],true));judge()},
close(){drags.off();st&&st.stop()}})}

/* ---- 성냥개비 모양 ---- */
/* 정사각형 칸을 둘레의 성냥개비로. 위쪽 변은 머리가 오른쪽, 아래와 가운데 변은 왼쪽 */
const ROW=(y,xs,hd)=>xs.map(x=>['h',x*2,y*2,hd]),COL=(y,xs)=>xs.map(x=>['v',x*2,y*2,'T']);
const M2x2=[...ROW(0,[0,1],'R'),...COL(0,[0,1,2]),...ROW(1,[0,1],'L'),...COL(1,[0,1,2]),...ROW(2,[0,1],'L')];
const PLUS=[...ROW(0,[1],'R'),...COL(0,[1,2]),...ROW(1,[0,1,2],'R'),...COL(1,[0,1,2,3]),...ROW(2,[0,1,2],'L'),...COL(2,[1,2]),...ROW(3,[1],'L')];
const swap=(start,pairs)=>{const off=new Set(pairs.map(p=>sk(p[0])));return[...start.filter(m=>!off.has(sk(m))),...pairs.map(p=>p[1])]};
const PLUSM=[[['v',2,0],['h',0,0,'R']],[['h',0,2],['v',0,0,'T']],[['h',4,4],['v',6,4,'T']],[['v',4,4],['h',4,6,'L']]],
Q1M=[[['h',0,0],['h',4,2,'R']],[['v',0,0],['v',6,2,'T']],[['h',2,4],['h',4,4,'L']]],
Q2M=[[['v',4,2],['v',1,0,'T']],[['h',2,4],['h',0,1,'R']]],
IDM=[[['h',0,2],['h',1,1,'R']],[['h',2,2],['h',1,3,'L']],[['v',2,0],['v',1,1,'T']],[['v',2,2],['v',3,1,'T']]];
const mspec=(start,pairs,o)=>({mode:'move',start,sol:swap(start,pairs),k:pairs.length,...o});
const plusSpec=o=>mspec(PLUS,PLUSM,{u:72,o:[92,42],m:3,...o}),sqSpec=o=>({u:84,o:[96,66],start:M2x2,...o});
const viewSpec=start=>({mode:'view',start,u:84,o:[116,66]});
/* 학습지 만들기의 성냥개비 문제를 판의 자리로. 모양의 크기에 맞춰 가운데에 놓는다 */
const bankSpec=(p,l)=>{const conv=keys=>keys.map(k=>{const[x,y]=k.slice(1).split(',').map(Number);return[k[0],x*2,y*2,k[0]==='v'?'T':'R']}),start=conv(p.A),sol=conv(p.S);
const all=[...start,...sol],X=all.flatMap(m=>[m[1],m[1]+(m[0]==='h'?2:0)]),Y=all.flatMap(m=>[m[2],m[2]+(m[0]==='v'?2:0)]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y),W=(x1-x0)/2,H=(y1-y0)/2,u=Math.floor(Math.min(72,330/(W+.6),268/(H+.4)));
const cx=l===1?186:200;return{mode:l===1?'remove':'move',start,sol,k:p.k,m:p.m,same:2,u,o:[cx-(x0+x1)*u/4,150-(y0+y1)*u/4]}};

/* ---- 성냥개비 풀이 ---- */
const ring=async(B,h,[x,y,s],o={})=>{const b=B.m(),S=b.S,px=v=>S.o[0]+v*S.u/2,py=v=>S.o[1]+v*S.u/2,p=o.pad??6;await h.poly([[px(x)+p,py(y)+p],[px(x+s)-p,py(y)+p],[px(x+s)-p,py(y+s)-p],[px(x)+p,py(y+s)-p]],{c:o.c||'blue',w:o.w||4,fill:o.fill,op:.18})};
const count=async(B,h,L,o={})=>{let n=o.from||0;for(const q of L){await ring(B,h,q,o);const b=B.m(),S=b.S;await h.text(S.o[0]+(q[0]+q[2]/2)*S.u/2,S.o[1]+(q[1]+q[2]/2)*S.u/2+7,String(++n),{c:'ink',bg:1,size:19,ms:140});await h.wait(220)}};
const moves=async(B,h,pairs,from=0,to=pairs.length)=>{const b=B.m();for(const[a,c]of pairs.slice(from,to)){const p=b.mid(a),q=b.mid(c);if(!h.fast){await h.ring(p[0],p[1],14,{c:'orange',w:3,ms:250});await h.arrow(p,q,{c:'orange',w:3,dash:'6 6'})}b.shift(a,c,h.fast);await h.wait(650);h.clear()}};
const markM=async(B,h,L,c='red')=>{const b=B.m();for(const m of L){const[x,y]=b.mid(m),d=b.S.u*.4;await h.line(m[0]==='h'?[x-d,y]:[x,y-d],m[0]==='h'?[x+d,y]:[x,y+d],{c,w:5,ms:220})}};

/* ================= 1-1 칠교 ================= */
const t1=b=>b.t(),sqView={mode:'view',u:52,o:[96,44],ref:null,fig:SQ.map(s=>({img:s.img,q:s.q})),tapOnly:1};
const SHOW_T={mode:'view',u:58,o:[30,70],fig:[{img:'to',q:[[0,0],[1,1],[0,2]]},{img:'tb',q:[[2.6,0],[4.6,0],[3.6,1]]}],tapOnly:1};
const overlap=async(B,h,on)=>{const b=B.t();b.lift(-1);const e=$$('#board .a-st')[0],S=b.S,a=fit('T',S.fig[0].q),c=fit('T',S.fig[1].q);if(!e)return;if(on){e.classList.toggle('fast',!!h.fast);e.style.transform=`translate(${S.o[0]+c.x*S.u}px,${S.o[1]+c.y*S.u}px)`;e.firstElementChild.style.transform=`rotate(${c.r*45}deg) scale(${c.f?-1:1},1)`;await h.wait(800)}};
const putAll=async(B,h,n,from=0)=>{for(let j=from;j<n;j++){B.t().put(j,h.fast);await h.wait(700)}};
const fillHow=(n,lines)=>lines.map((l,j)=>({...l,go:async(B,h)=>{if(j>0&&j<=n)B.t().put(j-1,h.fast),await h.wait(700);else await h.wait(200)}}));

const G11={board:multi({t:tanBoard}),
idea:()=>[
{q:'칠교놀이 조각은 모두 몇 개일까요? 큰 정사각형을 나눈 조각을 세어 보세요.',src:'책 6쪽',kind:'num',a:7,u:'개',go:b=>t1(b).set(sqView),tips:['조각의 색이 저마다 달라요. 색을 하나씩 짚어 세어요.','큰 직각삼각형과 작은 직각삼각형은 두 개씩 있어요.'],win:'정사각형 1개, 평행사변형 1개, 직각삼각형이 큰 것 2개, 중간 것 1개, 작은 것 2개로 모두 7조각이에요.',
how:[{t:'칠교놀이는 큰 정사각형을 여러 조각으로 나눈 놀이예요. 먼저 삼각형이 아닌 조각부터 볼게요.',f:'큰 정사각형을 나눈 조각',go:async(B,h)=>{t1(B).lift(3);await h.wait(700);t1(B).lift(5);await h.wait(700);t1(B).lift(-1)}},
{t:'이제 삼각형 조각을 크기별로 짚어 볼게요. 큰 것, 중간 것, 작은 것이 있어요.',ask:{q:'삼각형 조각은 모두 몇 개일까요?',a:5,u:'개',tip:'큰 것 2개, 중간 것 1개, 작은 것 2개를 더해요.'},f:'삼각형: 2＋1＋2＝5(개)',go:async(B,h)=>{for(const i of[0,1,6,2,4]){t1(B).lift(i);await h.wait(450)}t1(B).lift(-1)}},
{t:'삼각형이 아닌 조각 2개까지 더해요.',ask:{q:'칠교 조각은 모두 몇 개일까요?',a:7,u:'개'},f:'모두: 5＋2＝7(개)',go:async(B,h)=>{t1(B).lift(-1);await h.wait(400)}}]},
{q:'두 작은 직각삼각형처럼 모양과 크기가 같아서 완전히 포개어지는 도형을 무엇이라고 할까요?',src:'책 8쪽',kind:'pick',picks:['합동','대칭','평행'],a:0,go:b=>t1(b).set(SHOW_T),tips:['돌려서 포개면 꼭 맞는 두 도형을 부르는 말이에요.','힌트 방에서 만들 도형도 이 말로 불러요.'],win:'모양과 크기가 모두 같아서 완전히 포개어지는 도형을 합동이라고 해요.',
how:[{t:'두 조각은 놓인 방향이 달라요. 주황 조각을 돌려서 파란 조각 위로 옮겨 볼게요.',f:'주황 조각을 돌려 포개기',go:(B,h)=>overlap(B,h,1)},{t:'빈틈없이 꼭 맞게 포개졌어요. 모양과 크기가 같다는 뜻이에요.',f:'모양도 같고 크기도 같아요',go:(B,h)=>overlap(B,h,1)}]},
{q:'작은 직각삼각형 ㉠을 끌어다 큰 직각삼각형 모양을 빈틈없이 덮어 보세요.',src:NEW,kind:'board',say:'㉠을 끌어다 놓아요. 돌리기 단추로 방향을 바꿔요.',go:b=>t1(b).set({...coverSpec([{img:'by',q:[[0,2],[2,0],[4,2]]}],[72,40],64,[74,232],{}),check:1,fig:undefined,target:[[[0,2],[2,0],[4,2]]]}),tips:['꼭짓점이 있는 구석부터 하나씩 놓아 보세요.','가운데에는 방향이 거꾸로인 조각이 필요해요.'],win:'큰 직각삼각형은 작은 직각삼각형 ㉠ 4개와 크기가 같아요.',
how:[{t:'왼쪽 구석에 ㉠을 하나 놓아요.',f:'㉠ 1개',go:async(B,h)=>{t1(B).put(0,h.fast);await h.wait(700)}},{t:'꼭대기와 오른쪽 구석에도 같은 방향으로 놓아요.',ask:{q:'세 구석에 놓으면 ㉠은 모두 몇 개가 될까요?',a:3,u:'개'},f:'세 구석: 1＋1＋1＝3(개)',go:async(B,h)=>{await putAll(B,h,3,1)}},{t:'가운데에 남은 자리는 거꾸로 놓으면 꼭 맞아요.',ask:{q:'㉠ 몇 개로 다 덮게 될까요?',a:4,u:'개',tip:'세 개에 가운데 하나를 더해요.'},f:'큰 직각삼각형＝㉠ 4개',go:async(B,h)=>{await putAll(B,h,4,3)}}]},
{q:'정사각형 조각은 작은 직각삼각형 ㉠ 몇 개와 크기가 같을까요? ㉠을 끌어다 덮어 보세요.',src:NEW,kind:'num',a:2,u:'개',go:b=>t1(b).set(coverSpec([{img:'sq',q:[[0,0],[R2,0],[R2,R2],[0,R2]]}],[152,54],68,[74,232],{})),tips:['㉠의 가장 긴 변을 정사각형의 대각선에 맞춰 보세요.','㉠ 하나는 정사각형의 반쪽이에요.'],win:'정사각형, 평행사변형, 중간 직각삼각형은 모두 ㉠ 2개와 크기가 같아요.',
how:[{t:'정사각형에 대각선 하나를 그어 볼게요. 두 쪽이 똑같은 삼각형이에요.',f:'대각선으로 둘로 나누기',go:async(B,h)=>{const S=t1(B).S;await h.line(stagePt(S,[0,0]),stagePt(S,[R2,R2]),{c:'ink',w:3})}},{t:'한 쪽에 ㉠을 놓으면 꼭 맞아요. 다른 쪽에도 놓아요.',ask:{q:'㉠은 몇 개 들어갈까요?',a:2,u:'개'},f:'정사각형＝㉠ 2개',go:async(B,h)=>{await putAll(B,h,2)}}]}],
hint:()=>[
{q:'여러 개의 칠교 조각으로 아래 큰 직각삼각형 조각과 합동인 도형을 만들어 보세요.',src:'책 8쪽 Q1',kind:'board',say:'아래 조각을 끌어다 빈 모양에 놓아요. 조각을 누르면 돌릴 수 있어요.',go:b=>t1(b).set(q1spec(0)),tips:['큰 직각삼각형은 작은 직각삼각형 4개와 크기가 같아요.','작은 직각삼각형 2개에, 크기가 작은 직각삼각형 2개와 같은 조각 하나를 더해 보세요.'],win:'만드는 방법은 여러 가지예요. 평행사변형, 정사각형, 중간 직각삼각형 가운데 하나에 작은 직각삼각형 2개를 더하면 돼요.',
how:[{t:'큰 직각삼각형은 ㉠ 4개와 크기가 같아요. 먼저 작은 직각삼각형 하나를 구석에 놓아요.',f:'큰 조각＝㉠ 4개',go:async(B,h)=>{t1(B).set(q1spec(0));t1(B).put(0,h.fast);await h.wait(700)}},{t:'그 옆에 평행사변형을 돌려서 놓아요.',ask:{q:'평행사변형은 ㉠ 몇 개와 크기가 같을까요?',a:2,u:'개'},f:'평행사변형＝㉠ 2개',go:async(B,h)=>{t1(B).set(q1spec(0));t1(B).put(0,true);t1(B).put(1,h.fast);await h.wait(700)}},{t:'남은 자리에 작은 직각삼각형을 하나 더 놓으면 완성이에요.',ask:{q:'작은 조각 하나, 평행사변형, 작은 조각 하나는 ㉠ 몇 개일까요?',a:4,u:'개',tip:'1＋2＋1을 계산해요.'},f:'1＋2＋1＝4(개) 합동!',go:async(B,h)=>{t1(B).set(q1spec(0));t1(B).put(0,true);t1(B).put(1,true);t1(B).put(2,h.fast);await h.wait(700)}},{t:'평행사변형 대신 정사각형을 써도 만들 수 있어요.',f:'정사각형을 쓰는 방법',go:async(B,h)=>{t1(B).set(q1spec(1));await putAll(B,h,3)}},{t:'중간 직각삼각형을 써도 돼요. 방법은 여러 가지예요.',f:'중간 직각삼각형을 쓰는 방법',go:async(B,h)=>{t1(B).set(q1spec(2));await putAll(B,h,3)}}]},
{q:'여러 개의 칠교 조각으로 아래 사다리꼴과 합동인 도형을 만들어 보세요.',src:'책 8쪽 Q2',kind:'board',say:'왼쪽 모양에 쓴 조각은 아래에 없어요.',go:b=>t1(b).set(q2spec()),tips:['사다리꼴은 정사각형 하나와 작은 직각삼각형 하나예요. ㉠ 몇 개일까요?','㉠ 2개와 크기가 같은 조각 하나와 ㉠ 1개를 써 보세요.'],win:'정사각형 대신 평행사변형을 쓰면 합동인 사다리꼴이 돼요. 다른 방법도 있어요.',
how:[{t:'왼쪽 사다리꼴은 정사각형과 작은 직각삼각형으로 되어 있어요.',f:'사다리꼴＝㉠ 2개＋1개',ask:{q:'이 사다리꼴은 ㉠ 몇 개와 크기가 같을까요?',a:3,u:'개'},go:async(B,h)=>{t1(B).set(q2spec());const F=t1(B).S.given;await divide(B,h,0,0,{fig:F});await divide(B,h,1,2,{fig:F})}},{t:'작은 직각삼각형을 왼쪽에 놓아요.',f:'작은 조각: ㉠ 1개',go:async(B,h)=>{t1(B).set(q2spec());t1(B).put(0,h.fast);await h.wait(700)}},{t:'남은 자리에는 평행사변형이 꼭 맞아요.',ask:{q:'남은 자리는 ㉠ 몇 개만큼일까요?',a:2,u:'개'},f:'1＋2＝3(개) 합동!',go:async(B,h)=>{t1(B).set(q2spec());t1(B).put(0,true);t1(B).put(1,h.fast);await h.wait(700)}}]},
{q:'여러 개의 칠교 조각으로 아래 정사각형과 합동인 도형을 만들어 보세요.',src:'책 8쪽 Q3',kind:'board',say:'조각을 누르면 돌리거나 뒤집을 수 있어요.',go:b=>t1(b).set(q3spec()),tips:['이 정사각형은 큰 직각삼각형 2개예요. ㉠ 몇 개일까요?','남은 다섯 조각을 모두 모으면 크기가 꼭 맞아요.'],win:'중간 직각삼각형, 정사각형, 평행사변형, 작은 직각삼각형 2개를 모으면 합동인 정사각형이 돼요.',
how:[{t:'왼쪽 정사각형은 큰 직각삼각형 2개예요.',ask:{q:'이 정사각형은 ㉠ 몇 개와 크기가 같을까요?',a:8,u:'개',tip:'큰 직각삼각형 하나가 ㉠ 4개예요.'},f:'4＋4＝8(개)',go:async(B,h)=>{t1(B).set(q3spec());const F=t1(B).S.given;await divide(B,h,0,0,{fig:F});await divide(B,h,1,4,{fig:F})}},{t:'남은 다섯 조각의 크기를 하나씩 살펴볼게요.',ask:{q:'평행사변형 조각은 ㉠ 몇 개와 크기가 같을까요?',a:2,u:'개',tip:'평행사변형을 대각선으로 나누어 생각해요.'},f:'2＋2＋2＋1＋1＝8(개)',go:async(B,h)=>{t1(B).set(q3spec());await h.glow('.a-pc.rest',1200)}},{t:'위쪽에 작은 직각삼각형과 정사각형을 놓아요.',f:'위: 작은 조각, 정사각형',go:async(B,h)=>{t1(B).set(q3spec());await putAll(B,h,2)}},{t:'왼쪽에는 중간 직각삼각형, 아래에는 평행사변형과 작은 조각을 놓으면 완성이에요.',f:'정사각형과 합동!',go:async(B,h)=>{t1(B).set(q3spec());t1(B).put(0,true);t1(B).put(1,true);await putAll(B,h,5,2)}}]}],
book:()=>[{q:'칠교 조각으로 집 모양을 만들었습니다. 만약 집 모양을 조각 ㉠으로 빈틈없이 덮는다면 몇 조각이 필요할까요?',src:'책 7쪽',bub:'각 칠교 조각의 크기를 비교해 보세요.',kind:'num',a:16,u:'조각',len:3,go:b=>t1(b).set(house({})),
tips:['각 칠교 조각의 크기를 비교해 보세요.','큰 직각삼각형 하나는 ㉠ 4개와 크기가 같아요.','조각마다 ㉠ 몇 개인지 구해서 모두 더해요.'],
win:'큰 직각삼각형은 4개씩, 정사각형, 평행사변형, 중간 직각삼각형은 2개씩, 작은 직각삼각형은 1개씩이에요. 모두 16조각이에요.',
how:(()=>{const go=(list)=>async(B,h)=>{const b=t1(B);let n=0,all=[];for(const[i,from]of list.slice(0,-1)){const keep=h.fast;h.fast=true;await divide(B,h,i,from);h.fast=keep}const[i,from]=list[list.length-1];await divide(B,h,i,from)};
/* HOUSE 순서: 큰 노랑0, 정사각1, 평행2, 주황3, 파랑4, 큰 초록5, 중간6 */
const D=[[0,0],[5,4],[1,8],[2,10],[6,12],[3,14],[4,15]],upto=k=>go(D.slice(0,k));
return[{t:'조각 ㉠은 가장 작은 직각삼각형이에요. 집 모양의 조각을 ㉠ 크기로 하나씩 나누어 셀게요.',f:'㉠: 작은 직각삼각형',go:async(B,h)=>{await h.glow('.a-mk',900)}},
{t:'지붕의 큰 직각삼각형은 ㉠ 크기로 나누면 이렇게 돼요.',ask:{q:'큰 직각삼각형 하나는 ㉠ 몇 개일까요?',a:4,u:'개',tip:'긴 변에 ㉠이 2개 놓여요. 가운데 자리도 세어요.'},f:'지붕 큰 삼각형: 4',go:upto(1)},
{t:'아래의 큰 직각삼각형도 크기가 같아요.',f:'큰 삼각형 2개: 4＋4＝8',go:upto(2)},
{t:'굴뚝의 정사각형과 지붕의 평행사변형을 나누어요.',ask:{q:'정사각형 하나는 ㉠ 몇 개일까요?',a:2,u:'개'},f:['정사각형: 8＋2＝10','평행사변형: 10＋2＝12'],go:upto(4)},
{t:'오른쪽의 중간 직각삼각형도 둘로 나뉘어요.',ask:{q:'여기까지 ㉠은 몇 개일까요?',a:14,u:'개',tip:'12개에 2개를 더해요.'},f:'중간 삼각형: 12＋2＝14',go:upto(5)},
{t:'마지막으로 작은 직각삼각형 2개는 ㉠과 똑같은 조각이에요.',ask:{q:'집 모양은 ㉠ 몇 조각일까요?',a:16,u:'조각'},f:'모두: 14＋1＋1＝16(조각)',go:upto(7)}]})()}],
hard:s=>{const p=deal('1-1',2,s),spec=hardSpec(p),n=spec.fig.length,cnt=spec.fig.map(f=>AREA[KIND[f.img]]);let acc=0;const beats=spec.fig.map((f,i)=>{const from=acc;acc+=cnt[i];return[i,from]});
const upto=k=>async(B,h)=>{for(const[i,from]of beats.slice(0,k)){const keep=h.fast;if(i<beats[k-1][0])h.fast=true;await divide(B,h,i,from);h.fast=keep}};
const N={B:'큰 직각삼각형',M:'중간 직각삼각형',S:'정사각형',P:'평행사변형',T:'작은 직각삼각형'};
const half=Math.ceil(n/2),a1=sumA(cnt.slice(0,half));
return[{q:'칠교 조각으로 만든 모양이에요. 이 모양을 가장 작은 직각삼각형 조각 ㉠으로 빈틈없이 덮으면 몇 조각이 필요할까요?',src:NEW,kind:'num',a:p.u,u:'조각',len:3,d:p,go:b=>t1(b).set(spec),tips:['조각마다 ㉠ 몇 개와 크기가 같은지 생각해요.','큰 것은 4개, 정사각형과 평행사변형과 중간 것은 2개, 작은 것은 1개예요.'],win:`${cnt.join('＋')}＝${p.u}, 모두 ${p.u}조각이에요.`,
how:[{t:'조각을 ㉠ 크기로 하나씩 나누어 셀게요. 먼저 '+N[KIND[spec.fig[0].img]]+'부터 볼게요.',ask:{q:N[KIND[spec.fig[0].img]]+' 하나는 ㉠ 몇 개일까요?',a:cnt[0],u:'개'},f:`첫 조각: ${cnt[0]}개`,go:upto(1)},
{t:'같은 방법으로 앞쪽 조각들을 이어서 나누어요.',f:`앞 조각 ${half}개: ${cnt.slice(0,half).join('＋')}＝${a1}`,go:upto(half)},
{t:'남은 조각도 모두 나누어요.',ask:{q:'모두 몇 조각일까요?',a:p.u,u:'조각',tip:'번호가 적힌 가장 큰 수를 찾아요.'},f:`모두: ${a1}＋${p.u-a1}＝${p.u}(조각)`,go:upto(n)}]}]},
play:s=>{const p=deal('1-1',0,s*3+1),spec=playSpec(p,s),n=spec.sol.length;return[{q:'칠교 조각을 끌어 흰 그림자를 빈틈없이 채워 보세요. 한 번도 겹치지 않으면 별을 받아요.',src:NEW,kind:'board',steps:1,d:p,say:'조각을 누르면 돌리거나 뒤집을 수 있어요.',go:b=>t1(b).set(spec),tips:['뾰족하게 튀어나온 곳부터 맞춰 보세요.','가장 큰 조각의 자리를 먼저 찾아요.'],win:m=>m?'그림자를 다 채웠어요!':'한 번에 그림자를 다 채웠어요!',star:m=>m===0,
how:[{t:'큰 조각부터 자리를 찾는 것이 좋아요. 첫 조각을 놓을게요.',f:'첫 조각 놓기',go:async(B,h)=>{t1(B).set(spec);t1(B).put(0,h.fast);await h.wait(700)}},
{t:'남은 모양에 맞는 조각을 돌려 가며 놓아요.',f:`남은 조각 ${n-1}개 놓기`,go:async(B,h)=>{t1(B).set(spec);t1(B).put(0,true);await putAll(B,h,n,1)}}]}]}};

/* ================= 1-3 폴리오미노 ================= */
const pb=b=>b.p(),cb=b=>b.c();
const P4={I:'0,0 1,0 2,0 3,0',O:'0,0 1,0 0,1 1,1',Z:'0,0 1,0 1,1 2,1',L:'0,0 0,1 1,1 2,1',T:'0,1 1,1 2,1 1,0'};
/* 4칸 모양마다 하나를 붙여 처음 나오는 5칸 모양. 더한 칸의 자리까지 */
const GROW=(()=>{const start={I:[[0,2],[1,2],[2,2],[3,2]],O:[[1,1],[2,1],[1,2],[2,2]],Z:[[1,1],[2,1],[2,2],[3,2]],L:[[1,1],[1,2],[2,2],[3,2]],T:[[1,2],[2,2],[3,2],[2,1]]},seen=new Set;
return Object.entries(start).map(([k,c])=>{const got=[];for(let y=0;y<5;y++)for(let x=0;x<5;x++){if(c.some(p=>p[0]===x&&p[1]===y)||!c.some(p=>Math.abs(p[0]-x)+Math.abs(p[1]-y)===1))continue;const n=[...c,[x,y]],id=canon(n);if(!seen.has(id)){seen.add(id);got.push(n)}}return{k,c,got}})})();
const growGo=(upto,base)=>async(B,h)=>{const b=pb(B),before=GROW.slice(0,upto).flatMap(g=>g.got),g=GROW[upto];b.list(before);b.grid([...g.c],'indigo');await h.wait(500);for(let i=0;i<g.got.length;i++){b.grid(g.got[i],'orange');await h.wait(350);b.list([...before,...g.got.slice(0,i+1)],before.length+i);b.grid(g.got[i],'orange');await h.wait(450)}};
const NAME4={I:'일자 모양',O:'네모 모양',Z:'지그재그 모양',L:'ㄴ자 모양',T:'ㅜ자 모양'};
const growBeats=(withAsk)=>GROW.map((g,i)=>({t:`4칸짜리 ${NAME4[g.k]}에 정사각형 하나를 여러 자리에 붙여 보고, 처음 보는 모양만 모아요.`,f:`${NAME4[g.k]}에서 새로: ${g.got.length}개`,go:growGo(i),...(withAsk&&[0,3].includes(i)?{ask:{q:`${NAME4[g.k]}에 하나를 붙여 처음 보는 모양은 몇 개 나올까요?`,a:g.got.length,u:'개',tip:'붙인 자리를 옮겨 가며 생각해요. 돌려서 같은 것은 빼요.'}}:{})}));
const polySpec=(n,N,o={})=>({n,N,...o});
/* 조건에 맞는 펜토미노: 씨앗이 조건을 고른다 */
const COND=[
['가로 3칸, 세로 3칸인 정사각형 안에 들어가는 펜토미노',c=>{const b=box(c);return b.w<3&&b.h<3}],
['한 줄로 곧게 4칸 이상 이어진 곳이 있는 펜토미노',c=>[0,1].some(i=>c.some(p=>[0,1,2,3].every(k=>c.some(q=>q[1-i]===p[1-i]&&q[i]===p[i]+k))))],
['두 줄에 꼭 맞게 들어가는 펜토미노',c=>{const b=box(c);return Math.min(b.w,b.h)===1}],
['반으로 접으면 완전히 겹치는 선대칭도형인 펜토미노',c=>{const id=str(nz(c));return D8.slice(4).some(f=>str(nz(c.map(f)))===id)}],
['가로 3칸, 세로 2칸인 직사각형 안에 들어가는 펜토미노',c=>{const b=box(c);return Math.max(b.w,b.h)===2&&Math.min(b.w,b.h)===1}],
['정사각형 4개가 모인 큰 네모를 품은 펜토미노',c=>c.some(([x,y])=>[[1,0],[0,1],[1,1]].every(([a,d])=>c.some(q=>q[0]===x+a&&q[1]===y+d)))],
['곧은 3칸이 있지만 곧은 4칸은 없는 펜토미노',c=>{const run=n=>[0,1].some(i=>c.some(p=>Array.from({length:n},(_,k)=>k).every(k=>c.some(q=>q[1-i]===p[1-i]&&q[i]===p[i]+k))));return run(3)&&!run(4)}],
['둘레의 길이가 가장 짧은 펜토미노',c=>{let e=20;for(const p of c)for(const q of c)if(Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1])===1)e--;return e===10}]];

const G13={board:multi({p:polyBoard,c:cubeBoard,x:boxBoard,l:latBoard}),
idea:()=>[
{q:'정사각형 2개를 변이 맞닿게 이어 붙여 만들 수 있는 모양은 몇 가지일까요? 칸을 눌러 만들어 보세요.',src:'책 14쪽',kind:'num',a:1,u:'가지',go:b=>pb(b).set(polySpec(2,3,{gx:30,gy:50})),tips:['가로로 붙인 것을 돌리면 어떤 모양이 되는지 살펴봐요.','돌리거나 뒤집어 같아지면 한 가지로 세요.'],win:'정사각형 2개로 만든 도형은 도미노이고 1가지예요.',
how:[{t:'두 칸을 가로로 붙여 볼게요.',f:'가로로 붙이기',go:async(B,h)=>{const b=pb(B);b.list([]);b.grid([[0,1],[1,1]]);await h.wait(600);b.list([[[0,0],[1,0]]],0);b.grid([[0,1],[1,1]])}},{t:'이번에는 세로로 붙여요. 돌려 보면 가로 모양과 똑같아요.',ask:{q:'돌려서 같은 것을 한 번만 세면 몇 가지일까요?',a:1,u:'가지'},f:'도미노: 1가지',go:async(B,h)=>{const b=pb(B);b.list([[[0,0],[1,0]]]);b.grid([[1,0],[1,1]],'orange');await h.wait(700)}}]},
{q:'정사각형 3개를 이어 붙여 만들 수 있는 서로 다른 모양은 몇 가지일까요?',src:'책 14쪽',kind:'num',a:2,u:'가지',go:b=>pb(b).set(polySpec(3,3,{gx:30,gy:50,lx:220})),tips:['2개짜리 모양에 한 칸을 더 붙여 보세요.','끝에 곧게 붙이는 것과 꺾어 붙이는 것을 살펴봐요.'],win:'정사각형 3개로 만든 도형은 트리미노이고 곧은 모양과 꺾인 모양 2가지예요.',
how:[{t:'2칸짜리 끝에 곧게 한 칸을 붙여요.',f:'곧은 모양',go:async(B,h)=>{const b=pb(B);b.list([]);b.grid([[0,1],[1,1]],'indigo');await h.wait(500);b.grid([[0,1],[1,1],[2,1]],'orange');b.list([[[0,0],[1,0],[2,0]]],0);b.grid([[0,1],[1,1],[2,1]],'orange')}},{t:'이번에는 옆으로 꺾어 붙여요.',ask:{q:'3칸짜리 모양은 모두 몇 가지일까요?',a:2,u:'가지'},f:'트리미노: 2가지',go:async(B,h)=>{const b=pb(B);b.list([[[0,0],[1,0],[2,0]]]);b.grid([[0,1],[1,1]],'indigo');await h.wait(500);b.list([[[0,0],[1,0],[2,0]],[[0,0],[1,0],[1,1]]],1);b.grid([[0,1],[1,1],[1,2]],'orange')}}]},
{q:'돌리거나 뒤집었을 때 같은 모양이 되는 두 도형은 어떻게 셀까요?',src:'책 14쪽',kind:'pick',picks:['서로 다른 것으로 세요','같은 것으로 세요'],a:1,go:b=>pb(b).set({n:3,N:4,view:1,gx:20,gy:50,z:18,list:['0,0 1,0 1,1','0,0 0,1 1,0','1,0 0,1 1,1']}),tips:['조각을 손으로 돌려 놓아도 새 조각이 되지는 않아요.','폴리오미노를 세는 약속을 떠올려요.'],win:'돌리거나 뒤집었을 때 같은 모양이 되면 같은 것으로 생각해요.',
how:[{t:'꺾인 모양을 하나 색칠해 볼게요.',f:'처음 모양',go:async(B,h)=>{pb(B).grid([[0,0],[1,0],[1,1]]);await h.wait(500)}},{t:'이것을 돌리면 이렇게 보여요. 조각은 그대로이고 방향만 바뀌었어요.',f:'돌려도 같은 조각',go:async(B,h)=>{const b=pb(B);for(const c of[[[1,0],[1,1],[0,1]],[[1,1],[0,1],[0,0]],[[0,1],[0,0],[1,0]]]){b.grid(c,'orange');await h.wait(500)}}},{t:'뒤집어도 마찬가지예요. 그래서 한 번만 세어요.',f:'같은 것으로 세요',go:async(B,h)=>{pb(B).grid([[0,0],[1,0],[0,1]],'indigo');await h.wait(600)}}]}],
hint:()=>[
{q:'테트리스 게임은 4개의 정사각형을 이어붙여 만든 테트로미노를 이용합니다. 서로 다른 테트로미노의 평면 퍼즐 조각의 모양은 모두 몇 개일까요?',src:'책 16쪽 Q1',kind:'num',a:5,u:'개',go:b=>pb(b).set(polySpec(4,4,{gx:16,gy:44})),tips:['트리미노 2가지에 정사각형 하나를 더 붙여 보세요.','곧은 것, 네모난 것, 꺾인 것, 튀어나온 것, 어긋난 것을 찾아봐요.'],win:'서로 다른 테트로미노는 모두 5개예요.',
how:[{t:'3칸짜리 곧은 모양에 하나를 붙여요. 붙일 수 있는 자리를 하나씩 살펴볼게요.',f:'곧은 3칸에서: 3개',ask:{q:'곧은 3칸에 하나를 붙이면 서로 다른 모양이 몇 개일까요?',a:3,u:'개',tip:'끝에 붙일 때와 옆에 붙일 때를 나누어 생각해요.'},go:async(B,h)=>{const b=pb(B),L=[P4.I,P4.L,P4.T].map(cellsOf);b.list([]);for(let i=0;i<3;i++){b.grid(L[i],'orange');b.list(L.slice(0,i+1),i);b.grid(L[i],'orange');await h.wait(700)}}},
{t:'이번에는 꺾인 3칸에 하나를 붙여요. 네모 모양과 지그재그 모양이 새로 나와요.',ask:{q:'꺾인 3칸에서 처음 보는 모양은 몇 개일까요?',a:2,u:'개'},f:'꺾인 3칸에서 새로: 2개',go:async(B,h)=>{const b=pb(B),L=[P4.I,P4.L,P4.T,P4.O,P4.Z].map(cellsOf);b.list(L.slice(0,3));for(let i=3;i<5;i++){b.grid(L[i],'orange');b.list(L.slice(0,i+1),i);b.grid(L[i],'orange');await h.wait(700)}}},
{t:'두 가지를 모두 더해요.',ask:{q:'테트로미노는 모두 몇 개일까요?',a:5,u:'개'},f:'테트로미노: 3＋2＝5(개)',go:async(B,h)=>{const b=pb(B);b.grid([]);b.list([P4.I,P4.L,P4.T,P4.O,P4.Z].map(cellsOf));await h.wait(400)}}]},
{q:'정육면체를 이용하면 테트로미노를 입체도형으로 만들 수 있습니다. 서로 다른 테트로미노의 입체 퍼즐 조각의 모양은 모두 몇 개일까요?',src:'책 16쪽 Q2',kind:'num',a:3,u:'개',go:b=>cb(b).set({}),say:'바닥 칸을 누를 때마다 정육면체가 한 층씩 쌓여요. 4개를 써요.',tips:['평면 조각과 같은 납작한 모양은 빼고, 위로 솟은 모양을 만들어요.','돌리면 같아지는지 살펴봐요. 거울에 비춘 모양은 돌려서 안 겹칠 수 있어요.'],win:'입체 모양은 3개예요. 그중 둘은 거울에 비춘 것처럼 생겼지만 돌려서는 겹치지 않아요.',
how:[{t:'정육면체 3개를 ㄱ자로 놓고, 모서리 칸 위에 하나를 올려요. 세 방향으로 뻗은 모양이에요.',f:'첫째: 세 방향 모양',go:async(B,h)=>{const b=cb(B);b.list([]);b.show([1,1,1,0]);await h.wait(600);b.show([...CUBE3[0]]);await h.wait(500);b.list([cubesOf(CUBE3[0])])}},
{t:'이번에는 끝 칸 위에 올려요. 나사처럼 비틀린 모양이 돼요.',f:'둘째: 비틀린 모양',go:async(B,h)=>{const b=cb(B),L=CUBE3.map(cubesOf);b.list(L.slice(0,1));b.show([...CUBE3[1]]);await h.wait(700);b.list(L.slice(0,2));b.show([...CUBE3[1]])}},
{t:'반대쪽 끝 칸 위에 올리면 둘째의 거울 모양이 돼요. 돌려서는 둘째와 겹치지 않아요.',ask:{q:'입체 모양은 모두 몇 개일까요?',a:3,u:'개'},f:'입체 조각: 1＋2＝3(개)',go:async(B,h)=>{const b=cb(B),L=CUBE3.map(cubesOf);b.list(L.slice(0,2));b.show([...CUBE3[2]]);await h.wait(700);b.list(L);b.show([...CUBE3[2]])}}]}],
book:()=>[{q:'정사각형 5개를 이어붙여 만들 수 있는 서로 다른 펜토미노의 평면 퍼즐 조각의 모양은 모두 몇 개일까요?',src:'책 15쪽',bub:'정사각형 5개를 이어붙여 서로 다른 모양의 퍼즐 조각을 만들어 보세요.',kind:'num',a:12,u:'개',go:b=>pb(b).set(polySpec(5,5,{gx:14,gy:30})),
tips:['4개짜리 모양에 정사각형을 하나씩 붙여 보세요.','돌리거나 뒤집어 같아지는 모양은 한 번만 세요.','테트로미노 5개를 차례로 쓰면 빠뜨리지 않아요.'],
win:'테트로미노 5개에 하나씩 붙여 빠짐없이 찾으면 펜토미노는 모두 12개예요.',
how:[{t:'작은 것부터 살펴볼게요. 2칸은 1가지, 3칸은 2가지였어요. 4칸짜리 테트로미노도 떠올려 볼게요.',f:'1칸부터 4칸: 1, 1, 2, 5가지',ask:{q:'4칸짜리 테트로미노는 몇 가지였을까요?',a:5,u:'가지'},go:async(B,h)=>{const b=pb(B);b.grid([]);b.list([P4.I,P4.O,P4.Z,P4.L,P4.T].map(cellsOf))}},
...growBeats(true),
{t:'새로 나온 모양을 모두 더해요.',ask:{q:'펜토미노는 모두 몇 개일까요?',a:12,u:'개',tip:josa(GROW.map(g=>g.got.length).join('＋'),'을','를')+' 계산해요.'},f:`${GROW.map(g=>g.got.length).join('＋')}＝12(개)`,go:async(B,h)=>{const b=pb(B);b.grid([]);b.list(GROW.flatMap(g=>g.got))}}]}],
hard:s=>{const i=rnd(s).int(0,COND.length-1),[name,cond]=COND[i],L=allPoly(5).filter(cond),lone=L.length===1;return[{q:`${name}를 모두 만들어 보세요.`,src:NEW,kind:'board',steps:1,d:{i},say:'다 찾았으면 「다 찾았어요」를 눌러요.',go:b=>pb(b).set(polySpec(5,5,{gx:14,gy:30,cond,goal:L.length})),tips:['펜토미노 12개를 하나씩 떠올리며 조건에 맞는지 살펴봐요.','4칸짜리 모양에 하나를 붙여 가면 빠뜨리지 않아요.'],win:`조건에 맞는 펜토미노는 ${L.length}개예요.`,
how:[{t:'12개를 모두 살펴봐야 해요. 먼저 조건을 다시 읽어요.',f:'조건 확인하기',go:async(B,h)=>{const b=pb(B);b.grid([]);b.list(Object.values(PENT).map(cellsOf));await h.wait(500)}},
{t:'조건에 맞는 모양을 하나 찾아볼게요.',ask:{q:'돌리거나 뒤집어 같아지는 모양은 어떻게 셀까요?',picks:['따로따로 세요','한 번만 세요'],a:1},f:'하나씩 대어 보기',go:async(B,h)=>{const b=pb(B);b.list([]);b.grid(L[0],'orange');await h.wait(600);b.list(L.slice(0,1),0);b.grid(L[0],'orange')}},
{t:lone?'나머지는 조건에 맞지 않아요. 하나뿐이에요.':'나머지도 하나씩 대어 보며 모아요.',ask:{q:'조건에 맞는 펜토미노는 모두 몇 개일까요?',a:L.length,u:'개',tip:'12개를 하나씩 떠올리며 세어요.'},f:`조건에 맞는 모양: ${L.length}개`,go:async(B,h)=>{const b=pb(B);b.list(L.slice(0,1));for(let k=1;k<L.length;k++){b.grid(L[k],'orange');b.list(L.slice(0,k+1),k);b.grid(L[k],'orange');await h.wait(550)}}}]}]},
play:s=>{const p=boxGen(s),n=p.sol.length;return[{q:`펜토미노 ${n}개로 가로 ${p.W}칸, 세로 ${p.H}칸인 상자를 빈틈없이 채워 보세요. 겹치지 않고 채우면 별을 받아요.`,src:NEW,kind:'board',steps:1,d:p,say:'조각을 누르면 돌리거나 뒤집을 수 있어요.',go:b=>b.x().set(p),tips:['상자의 구석에 들어갈 조각부터 정해 보세요.','길쭉한 조각은 가장자리에 붙여 보세요.'],win:m=>m?'상자를 빈틈없이 채웠어요!':'한 번도 틀리지 않고 상자를 채웠어요!',star:m=>m===0,
how:[{t:`상자는 ${p.W}칸씩 ${p.H}줄이고, 조각 하나는 5칸이에요.`,ask:{q:'상자를 채우려면 조각이 몇 개 필요할까요?',a:n,u:'개',tip:'전체 칸 수를 5로 나누어요.'},f:`${p.W*p.H}÷5＝${n}(개)`,go:async(B,h)=>{B.x().set(p);await h.wait(300)}},
{t:'구석을 먼저 채우는 조각을 놓아요.',f:'구석부터 놓기',go:async(B,h)=>{B.x().set(p);B.x().put(0,h.fast);await h.wait(700)}},
{t:'남은 모양을 보며 나머지 조각을 돌려 놓아요.',f:`남은 조각 ${n-1}개`,go:async(B,h)=>{const b=B.x();b.set(p);b.put(0,true);for(let j=1;j<n;j++){b.put(j,h.fast);await h.wait(700)}}}]}]}};

/* ================= 1-10 성냥개비 ================= */
const mb=b=>b.m();
/* (x,y)에 한 변이 성냥개비 2개인 정사각형의 자리 */
const big=(x,y)=>[0,2].flatMap(i=>[['h',x+i,y],['h',x+i,y+4],['v',x,y+i],['v',x+4,y+i]]),one=([x,y])=>[['h',x,y],['v',x+2,y],['h',x,y+2],['v',x,y]];
/* 정사각형을 성냥개비 하나씩 놓아 만든다 */
const sqStep=n=>({mode:'view',u:90,o:[155,105],start:[['h',0,0,'R'],['h',0,2,'L'],['v',0,0,'T'],['v',2,0,'T']].slice(0,n)});
const u2=L=>L.map(([x,y,s])=>[x*2,y*2,s*2]);
const PLUSQ=u2([[1,0,1],[0,1,1],[1,1,1],[2,1,1],[1,2,1]]),TRI=[[0,0,4],[2,2,4],[2,2,2]];
const SHARE=[['h',2,2],['v',2,2],['v',4,2],['h',2,4]];
/* 풀이에서 모양을 되돌려 놓는다: 처음 n개를 옮긴 모습 */
const upTo=(B,pairs,n)=>{const b=mb(B);for(const[a,c]of pairs.slice(0,n))b.shift(a,c,true)};
const G110={board:multi({m:matchBoard}),
idea:()=>[
{q:'성냥개비 한 개를 한 변으로 하는 정사각형 1개를 만들려면 성냥개비가 몇 개 필요할까요?',src:'책 42쪽',kind:'num',a:4,u:'개',go:b=>mb(b).set(sqStep(1)),tips:['정사각형의 변이 몇 개인지 생각해 보세요.','변 하나에 성냥개비 하나를 놓아요.'],win:'정사각형의 변은 4개라서 성냥개비가 4개 필요해요.',
how:[{t:'하나를 위에 놓았어요. 아래에도 하나 놓아요.',f:'위와 아래: 2개',go:async(B,h)=>{mb(B).set(sqStep(1));await h.wait(500);mb(B).set(sqStep(2));await h.wait(500)}},
{t:'왼쪽과 오른쪽에도 하나씩 놓아야 닫혀요.',ask:{q:'정사각형의 변은 몇 개일까요?',a:4,u:'개'},f:'정사각형 1개: 4개',go:async(B,h)=>{mb(B).set(sqStep(3));await h.wait(500);mb(B).set(sqStep(4));await h.wait(500)}}]},
{q:'성냥개비 12개로 만든 이 모양에서 크고 작은 정사각형은 모두 몇 개일까요?',src:'책 42쪽',kind:'num',a:5,u:'개',go:b=>mb(b).set(viewSpec(M2x2)),tips:['작은 정사각형만 있는 것이 아니에요.','둘레 전체도 하나의 정사각형이에요.'],win:'작은 정사각형 4개와 큰 정사각형 1개, 모두 5개예요.',
how:[{t:'작은 정사각형부터 하나씩 셀게요.',ask:{q:'작은 정사각형은 몇 개일까요?',a:4,u:'개'},f:'작은 정사각형: 4개',go:async(B,h)=>{h.clear();await count(B,h,u2([[0,0,1],[1,0,1],[0,1,1],[1,1,1]]))}},
{t:'둘레를 따라가면 큰 정사각형도 보여요.',ask:{q:'크고 작은 정사각형은 모두 몇 개일까요?',a:5,u:'개'},f:'모두: 4＋1＝5(개)',go:async(B,h)=>{h.clear();await count(B,h,u2([[0,0,1],[1,0,1],[0,1,1],[1,1,1]]));await ring(B,h,[0,0,4],{c:'red',w:6,pad:-2})}}]},
{q:'성냥개비 4개를 옮겨서 정사각형 2개를 만들어 보세요.',src:'책 42쪽',kind:'board',steps:1,say:'성냥개비를 끌어 옮겨요. 만드는 방법은 한 가지가 아니에요.',go:b=>mb(b).set(sqSpec({sol:swap(M2x2,IDM),k:4,m:2,mode:'move'})),tips:['안쪽의 성냥개비 4개를 떼어 내면 큰 정사각형 1개가 남아요.','떼어 낸 4개로 작은 정사각형 1개를 더 만들어요.'],win:'큰 정사각형 1개와 작은 정사각형 1개가 되었어요. 책에는 이런 방법이 2가지 나와요.',
how:[{t:'둘레의 8개로는 큰 정사각형이 그대로 남아요. 안쪽의 성냥개비들이 옮길 후보예요.',ask:{q:'안쪽에 있는 성냥개비는 몇 개일까요?',a:4,u:'개'},f:'안쪽 성냥개비: 4개',go:async(B,h)=>{h.clear();await markM(B,h,IDM.map(p=>p[0]))}},
{t:'안쪽 4개를 모아 큰 정사각형 한가운데에 작은 정사각형을 만들어요.',f:'4개로 작은 정사각형',go:async(B,h)=>{h.clear();await moves(B,h,IDM)}},
{t:'큰 것 하나, 작은 것 하나예요. 작은 정사각형을 아래쪽 바깥에 따로 만드는 방법도 있어요.',ask:{q:'지금 정사각형은 몇 개일까요?',a:2,u:'개'},f:'정사각형: 1＋1＝2(개)',go:async(B,h)=>{upTo(B,IDM,4);await count(B,h,[[1,1,2]],{c:'red'});await ring(B,h,[0,0,4],{pad:-2,w:6})}}]}],
hint:()=>[
{q:'성냥개비 12개로 다음과 같은 모양을 만들었습니다. 이 중 3개를 옮겨서 같은 크기의 정사각형 3개를 만들어 보세요.',src:'책 44쪽 Q1',kind:'board',steps:1,say:'성냥개비를 끌어 빈 곳에 놓아요.',go:b=>mb(b).set(mspec(M2x2,Q1M,{u:76,o:[86,74],m:3,same:true})),tips:['정사각형은 4개의 변으로 이루어져요. 12개로 3개를 만들려면 어떻게 될까요?','변이 겹쳐지지 않아야 해요. 꼭짓점만 닿게 해 보세요.'],win:'4×3＝12이므로 변이 겹치지 않는 정사각형 3개를 만들면 돼요. 옮기는 방법은 여러 가지예요.',
how:[{t:'정사각형 하나에는 변이 4개예요. 3개를 따로 만들면 성냥개비가 몇 개 필요한지 볼게요.',ask:{q:'변이 겹치지 않는 정사각형 3개에는 성냥개비가 몇 개 필요할까요?',a:12,u:'개'},f:'3개의 변: 4×3＝12(개)',go:async(B,h)=>{h.clear();await markM(B,h,one([0,0]),'blue')}},
{t:'가진 것도 12개예요. 그러니 지금 두 정사각형이 함께 쓰는 성냥개비가 없어야 해요. 빨갛게 표시하는 것이 지금 함께 쓰는 성냥개비예요.',ask:{q:'지금 두 정사각형이 함께 쓰는 성냥개비는 몇 개일까요?',a:4,u:'개'},f:'함께 쓰는 성냥: 4개',go:async(B,h)=>{h.clear();await markM(B,h,[['v',2,0],['v',2,2],['h',0,2],['h',2,2]])}},
{t:'왼쪽 위의 정사각형을 허물어요. 그 위쪽 성냥개비를 오른쪽으로 옮겨 새 정사각형의 윗변을 만들어요.',f:'첫째: 위 → 오른쪽',go:async(B,h)=>{h.clear();await moves(B,h,Q1M,0,1)}},
{t:'왼쪽 성냥개비는 새 정사각형의 오른쪽 변이 돼요. 오른쪽 아래의 아랫변도 옮겨 아랫변을 채워요.',f:'둘째, 셋째: 옮겨 닫기',go:async(B,h)=>{h.clear();upTo(B,Q1M,1);await moves(B,h,Q1M,1,3)}},
{t:'이제 어느 성냥개비도 두 번 쓰이지 않아요. 같은 크기의 정사각형을 세어 봐요.',ask:{q:'작은 정사각형은 몇 개일까요?',a:3,u:'개'},f:'같은 크기 3개',go:async(B,h)=>{h.clear();upTo(B,Q1M,3);await count(B,h,u2([[1,0,1],[0,1,1],[2,1,1]]))}}]},
{q:'성냥개비 12개로 다음과 같은 모양을 만들었습니다. 이 중 2개를 옮겨서 정사각형 7개를 만들어 보세요.',src:'책 44쪽 Q2',kind:'board',steps:1,say:'성냥개비를 정사각형 안쪽에 걸쳐 놓을 수도 있어요.',go:b=>mb(b).set(mspec(M2x2,Q2M,{u:96,o:[104,54],m:7})),tips:['만들어져 있는 정사각형을 많이 남기면서 새로운 정사각형을 만들어요.','모퉁이의 성냥개비 2개를 옮겨, 한 정사각형 안쪽에서 서로 만나게 놓아 보세요.'],win:'작은 정사각형 4개와 원래 크기의 정사각형 3개, 모두 7개예요. 다른 정사각형 안에 놓는 방법도 있어요.',
how:[{t:'정사각형을 7개로 늘려야 해요. 먼저 모퉁이 하나의 성냥개비 2개를 떼어 낸다고 생각해요.',ask:{q:'모퉁이의 성냥개비 2개를 빼면 작은 정사각형은 몇 개 남을까요?',a:3,u:'개'},f:'남는 정사각형: 3개',go:async(B,h)=>{h.clear();await markM(B,h,Q2M.map(p=>p[0]))}},
{t:'떼어 낸 세로 성냥개비는 왼쪽 위 정사각형의 가운데에 세워요.',f:'가운데에 세우기',go:async(B,h)=>{h.clear();await moves(B,h,Q2M,0,1)}},
{t:'가로 성냥개비는 가운데에 눕혀서 서로 만나게 해요.',ask:{q:'십자로 만나면 그 안에 아주 작은 정사각형이 몇 개 생길까요?',a:4,u:'개'},f:'안쪽 작은 정사각형: 4개',go:async(B,h)=>{h.clear();upTo(B,Q2M,1);await moves(B,h,Q2M,1,2);await count(B,h,[[0,0,1],[1,0,1],[0,1,1],[1,1,1]],{pad:5})}},
{t:'처음 크기의 정사각형 3개도 그대로 있어요.',ask:{q:'정사각형은 모두 몇 개일까요?',a:7,u:'개'},f:'모두: 4＋3＝7(개)',go:async(B,h)=>{h.clear();upTo(B,Q2M,2);await count(B,h,[[0,0,2],[2,0,2],[0,2,2]],{from:4,c:'red',pad:-3});}}]}],
book:()=>[{q:'성냥개비 16개로 다음과 같은 모양을 만들었습니다. 성냥개비 4개를 옮겨서 정사각형 3개를 만들려고 합니다. 옮겨야 할 성냥개비에 표시하고, 알맞은 모양을 그려 보세요. (단, 성냥개비를 부러뜨리거나 새로 더해서는 안 됩니다.)',src:'책 43쪽',bub:'정사각형의 특징을 생각해 보세요.',kind:'board',steps:1,go:b=>mb(b).set(plusSpec({})),
tips:['정사각형의 특징을 생각해 보세요.','정사각형을 크게 만들면 한 변에 성냥개비를 여러 개 놓을 수 있어요.','끝에 튀어나온 쪽의 성냥개비를 하나씩 살펴보세요.'],
win:'한 변에 성냥개비 2개를 놓은 큰 정사각형 2개와, 두 큰 정사각형이 겹친 곳의 작은 정사각형 1개로 모두 3개예요. 거울에 비춘 방법도 있어요.',
how:[{t:'지금 모양에서 정사각형을 하나씩 세어 볼게요.',ask:{q:'지금 정사각형은 몇 개일까요?',a:5,u:'개'},f:'지금 정사각형: 5개',go:async(B,h)=>{h.clear();await count(B,h,PLUSQ)}},
{t:'16개를 모두 쓰면서 3개로 줄여야 해요. 그러려면 정사각형을 크게 만들어요. 한 변에 성냥개비 2개를 놓을게요.',ask:{q:'한 변에 2개씩인 정사각형 1개에는 성냥개비가 몇 개 필요할까요?',a:8,u:'개',tip:'변 4개에 2개씩이에요.'},f:'큰 정사각형 1개: 2×4＝8',go:async(B,h)=>{h.clear();await markM(B,h,big(0,0),'blue')}},
{t:'이번에는 큰 정사각형을 2개 만든다고 생각해 볼게요.',ask:{q:'큰 정사각형 2개에는 성냥개비가 몇 개 필요할까요?',a:16,u:'개'},f:'큰 것 2개: 8＋8＝16',go:async(B,h)=>{h.clear();await markM(B,h,big(0,0),'blue');await markM(B,h,big(2,2),'green')}},
{t:'가운데의 성냥개비 4개는 지금 팔의 정사각형과 가운데 정사각형이 함께 써요. 이 4개는 그대로 둬요.',f:'함께 쓰는 가운데 4개',go:async(B,h)=>{h.clear();await markM(B,h,SHARE)}},
{t:'위 팔의 왼쪽 성냥개비와 왼쪽 팔의 윗변을 옮겨, 왼쪽 위 큰 정사각형의 모서리를 만들어요.',f:'위와 왼쪽의 2개 옮기기',go:async(B,h)=>{h.clear();await moves(B,h,PLUSM,0,2)}},
{t:'같은 방법으로 오른쪽 아래의 2개를 옮겨, 오른쪽 아래 큰 정사각형의 모서리를 만들어요.',f:'오른쪽과 아래의 2개 옮기기',go:async(B,h)=>{h.clear();upTo(B,PLUSM,2);await moves(B,h,PLUSM,2,4)}},
{t:'가운데 4개는 이제 작은 정사각형의 변이면서 큰 정사각형 두 개의 변이에요.',ask:{q:'큰 정사각형과 작은 정사각형을 모두 세면 몇 개일까요?',a:3,u:'개'},f:'큰 것 2개＋작은 것 1개＝3개',go:async(B,h)=>{h.clear();upTo(B,PLUSM,4);const S=mb(B).S,num=(x,y,n)=>h.text(S.o[0]+x*S.u/2,S.o[1]+y*S.u/2+7,n,{c:'ink',bg:1,size:19,ms:140});await ring(B,h,TRI[0],{c:'red',pad:-3});await num(1.2,1.2,'1');await ring(B,h,TRI[1],{c:'red',pad:-3});await num(4.8,4.8,'2');await ring(B,h,TRI[2],{fill:'blue'});await num(3,3,'3');await markM(B,h,SHARE,'orange')}}]}],
hard:s=>[matchStep(2,s)],
play:s=>[matchStep(s%3?1:2,s*31+7,1)]};
/* 학습지 만들기의 성냥개비 문제를 직접 옮기거나 빼는 단계로 */
function matchStep(l,s,fun){const p=deal('1-10',l,s),spec=bankSpec(p,l),o=new Set(spec.start.map(sk)),t=new Set(spec.sol.map(sk)),from=spec.start.filter(m=>!t.has(sk(m))),to=spec.sol.filter(m=>!o.has(sk(m))),pairs=from.map((m,i)=>[m,to[i]]),now=squares(spec.start),end=squares(spec.sol),verb=l===1?'빼':'옮기',have=spec.sol.length,need=4*p.m;
const q=`성냥개비 ${p.A.length}개로 만든 모양이에요. 성냥개비 ${p.k}개를 ${l===1?'빼내어':'옮겨서'} 작은 정사각형 ${p.m}개만 남기세요. 정사각형의 변이 아닌 성냥개비가 남으면 안 돼요.`;
return{q,src:NEW,kind:'board',steps:1,d:{p,l},say:l===1?'뺄 성냥개비를 끌어 「빼는 곳」에 놓아요.':'성냥개비를 끌어 옮겨요.',go:b=>mb(b).set(spec),
tips:[`정사각형 ${p.m}개의 변을 따로 세면 ${need}개예요. 남는 성냥개비는 ${have}개예요.`,have===need?'변이 겹치지 않는 모양을 만들어야 해요.':`변 ${need-have}개는 두 정사각형이 함께 써야 해요.`],
win:m=>`작은 정사각형 ${p.m}개가 되었어요.${fun&&!m?' 한 번에 성공했어요!':' 다른 방법이 있을 수도 있어요.'}`,star:m=>m===0,
how:[{t:'지금 모양에서 정사각형을 세어 볼게요.',ask:{q:'작은 정사각형은 몇 개일까요?',a:now.found.filter(f=>f[2]===2).length,u:'개'},f:`작은 정사각형: ${now.found.filter(f=>f[2]===2).length}개`,go:async(B,h)=>{h.clear();await count(B,h,now.found.filter(f=>f[2]===2))}},
{t:`정사각형 ${p.m}개의 변을 따로 세어 보고, 남는 성냥개비와 견주어 볼게요.`,ask:{q:`정사각형 ${p.m}개의 변을 따로 세면 몇 개일까요?`,a:need,u:'개',tip:'4에 정사각형 수를 곱해요.'},f:[`변: 4×${p.m}＝${need}(개)`,need===have?`성냥개비 ${have}개: 겹침 없음`:`함께 쓰는 변: ${need}－${have}＝${need-have}`],go:async(B,h)=>{h.clear();await markM(B,h,one(now.found.find(f=>f[2]===2)),'blue')}},
{t:`남길 모양에 필요 없는 성냥개비를 ${verb==='빼'?'빼내요':'옮겨요'}.`,f:`${p.k}개 ${l===1?'빼기':'옮기기'}`,go:async(B,h)=>{h.clear();if(l===1){await markM(B,h,from);h.clear();for(const m of from){mb(B).shift(m,null,h.fast);await h.wait(500)}}else await moves(B,h,pairs)}},
{t:'남은 정사각형을 세어 봐요. 다른 방법이 있을 수도 있어요.',ask:{q:'남은 정사각형은 몇 개일까요?',a:p.m,u:'개'},f:`남은 정사각형: ${p.m}개`,go:async(B,h)=>{h.clear();for(const[a,b]of pairs)mb(B).shift(a,b||null,true);await count(B,h,end.found)}}]}}


/* ================= 미션 방의 새 문제 twin(n): 책과 같은 것을 묻고, 같은 길로 푼다 ================= */
/* ---- 1-1: 칠교 한 벌에서 고른 조각으로 만든 다른 모양 ---- */
const TW11=[
['물고기',[['by',[[4,0],[2,-2],[0,0]]],['bg',[[0,0],[2,2],[4,0]]],['md',[[4,0],[6,0],[6,-2]]],['to',[[4,0],[5,1],[6,0]]],['tb',[[6,0],[5,1],[6,2]]]]],
['나무',[['by',[[4,0],[2,-2],[0,0]]],['bg',[[3,2],[1,0],[-1,2]]],['md',[[3,2],[3,0],[1,0]]],['to',[[3,2],[4,1],[3,0]]],['tb',[[5,2],[4,1],[3,2]]],['sq',[[3,3],[2,2],[1,3],[2,4]]]]],
['나비',[['by',[[0,2],[2,0],[0,-2]]],['bg',[[4,-2],[2,0],[4,2]]],['sq',[[3,-1],[2,-2],[1,-1],[2,0]]],['to',[[2,2],[3,1],[2,0]]]]],
['배',[['by',[[5,0],[3,-2],[1,0]]],['bg',[[0,0],[2,2],[4,0]]],['md',[[2,2],[4,2],[4,0]]],['to',[[4,0],[5,1],[6,0]]],['tb',[[4,2],[5,1],[4,0]]]]],
['돛단배',[['by',[[5,0],[3,-2],[1,0]]],['bg',[[0,0],[2,2],[4,0]]],['md',[[3,-4],[3,-2],[5,-2]]],['pa',[[2,2],[4,2],[5,1],[3,1]]],['to',[[5,1],[4,0],[3,1]]],['tb',[[4,0],[5,1],[6,0]]]]]];
/* 나누어 세는 차례: 큰 것, 네모난 것, 중간 것, 작은 것 */
const KINDS11=[['B','큰 직각삼각형'],['SP',''],['M','중간 직각삼각형'],['T','작은 직각삼각형']];
function twin11(n){const[name,list]=TW11[n%TW11.length],fig=list.map(([img,q])=>({img,q})),b=box(fig.flatMap(f=>f.q)),u=Math.round(Math.min(38,232/b.w,196/b.h)*100)/100,
spec=coverSpec(fig,[Math.round(264-(b.x+b.w/2)*u),Math.round(122-(b.y+b.h/2)*u)],u,[52,226],{ref:{o:[14,46],u:26,pieces:SQ,mark:1}});
const groups=KINDS11.map(([ks,label])=>{const idx=fig.map((f,i)=>i).filter(i=>ks.includes(KIND[fig[i].img]));if(!idx.length)return null;const k=KIND[fig[idx[0]].img],nm=ks==='SP'?[...new Set(idx.map(i=>KIND[fig[i].img]==='S'?'정사각형':'평행사변형'))].join(', '):label;return{ks,idx,nm,first:k==='S'?'정사각형':k==='P'?'평행사변형':label,each:AREA[k]}}).filter(Boolean);
const order=[],ends=[];let acc=0;for(const g of groups){for(const i of g.idx){order.push([i,acc]);acc+=AREA[KIND[fig[i].img]]}ends.push([order.length,acc,acc-g.idx.length*g.each])}
const total=acc,upto=gi=>async(B,h)=>{const from=gi?ends[gi-1][0]:0;for(let j=0;j<ends[gi][0];j++){const keep=h.fast;if(j<from)h.fast=true;await divide(B,h,order[j][0],order[j][1]);h.fast=keep}};
const sum=g=>{const e=ends[groups.indexOf(g)];return e[2]?`${g.nm}: ${e[2]}＋${g.idx.length*g.each}＝${e[1]}`:`${g.nm}: ${g.idx.map(()=>g.each).join('＋')}＝${e[1]}`};
const beats=[{t:`조각 ㉠은 가장 작은 직각삼각형이에요. ${name} 모양의 조각을 ㉠ 크기로 하나씩 나누어 셀게요.`,f:'㉠: 작은 직각삼각형',go:async(B,h)=>{await h.glow('.a-mk',900)}}];
groups.forEach((g,gi)=>{const last=gi===groups.length-1,[k,now]=ends[gi],cnt=g.idx.length;
const ask=last?{q:`${name} 모양은 ㉠ 몇 조각일까요?`,a:total,u:'조각',tip:'번호가 적힌 가장 큰 수를 찾아요.'}:gi===0||g.ks==='SP'?{q:`${g.first} 하나는 ㉠ 몇 개일까요?`,a:g.each,u:'개',tip:g.each===4?'긴 변에 ㉠이 2개 놓여요. 가운데 자리도 세어요.':'대각선으로 나누어 생각해요.'}:{q:'여기까지 ㉠은 몇 개일까요?',a:now,u:'개',tip:'앞에서 센 수에 더해요.'};
beats.push({t:last?`마지막으로 ${g.nm} ${cnt}개를 나누어 세고 모두 더해요.`:`${g.nm} ${cnt}개를 ㉠ 크기로 나누어 이어서 세어요.`,ask,f:last?`모두: ${now}(조각)`:sum(g),go:upto(gi)})});
const parts=groups.map(g=>`${g.nm}은 ${g.each}개${g.idx.length>1?'씩':''}`);
return[{q:`칠교 조각으로 ${name} 모양을 만들었습니다. 만약 ${name} 모양을 조각 ㉠으로 빈틈없이 덮는다면 몇 조각이 필요할까요?`,src:NEW,bub:'각 칠교 조각의 크기를 비교해 보세요.',kind:'num',a:total,u:'조각',len:3,d:{name},go:b=>t1(b).set(spec),
tips:['각 칠교 조각의 크기를 비교해 보세요.','큰 직각삼각형 하나는 ㉠ 4개와 크기가 같아요.','조각마다 ㉠ 몇 개인지 구해서 모두 더해요.'],
win:`${parts.join(', ')}${/씩$/.test(parts[parts.length-1])?'이':''}예요. 모두 ${total}조각이에요.`,how:beats}]}
G11.twin=twin11;

/* ---- 1-3: 정사각형 대신 정육각형, 성냥개비, 정삼각형 ---- */
const PERM=[[0,1,2],[1,2,0],[2,0,1],[0,2,1],[2,1,0],[1,0,2]],SYM3=[1,-1].flatMap(g=>PERM.map(p=>c=>[g*c[p[0]],g*c[p[1]],g*c[p[2]]]));
const md=(v,m)=>((v%m)+m)%m,plus=(a,b)=>a.map((v,i)=>v+b[i]),minus=(a,b)=>a.map((v,i)=>v-b[i]),R3=Math.sqrt(3);
/* 자리마다 수로 된 좌표. 정삼각형은 가운데 점의 3배, 성냥개비는 가운데 점의 2배 */
const LAT={
hex:{name:'정육각형',mod:1,sym:SYM3,seed:[[0,0,0]],nb:c=>[[1,-1,0],[1,0,-1],[0,1,-1],[-1,1,0],[-1,0,1],[0,-1,1]].map(d=>plus(c,d)),
 cells:()=>{const o=[];for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++)if(Math.abs(x+y)<=2)o.push([x,y,-x-y]);return o},
 size:38,pos:([x,,z],w)=>[w*(x+z/2),w*R3/2*z],shape:(c,w)=>({w,h:w*2/R3,img:'hex',clip:'50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%'})},
tri:{name:'정삼각형',mod:3,sym:SYM3,seed:[[-1,-1,2]],nb:c=>[[2,-1,-1],[-1,2,-1],[-1,-1,2]].map(d=>md(c[0],3)===2?plus(c,d):minus(c,d)),
 cells:()=>{const o=[];for(let a=-3;a<=4;a++)for(let b=-3;b<=4;b++)for(const s of[1,2]){const c=s-a-b,q=[3*a-s,3*b-s,3*c-s];if(Math.max(...q.map(Math.abs))<=5)o.push(q)}return o},
 size:49,pos:([a,b,c],w)=>{const k=w/(3*R3);return[k*(c-b)*R3/2,k*(-a+(b+c)/2)]},
 /* 나머지가 2인 자리는 꼭짓점이 아래, 1인 자리는 꼭짓점이 위. 그림의 가운데는 삼각형의 무게중심에서 조금 비켜 있다 */
 shape:(c,w)=>md(c[0],3)===2?{w,h:w*R3/2,dy:w*R3/12,img:'dn',clip:'0 0,100% 0,50% 100%'}:{w,h:w*R3/2,dy:-w*R3/12,img:'up',clip:'50% 0,100% 100%,0 100%'}},
stick:{name:'성냥개비',mod:2,sym:D8,seed:[[1,0]],nb:([x,y])=>{const E=md(x,2)?[[x-1,y],[x+1,y]]:[[x,y-1],[x,y+1]];return E.flatMap(([a,b])=>[[a+1,b],[a-1,b],[a,b+1],[a,b-1]]).filter(p=>p[0]!==x||p[1]!==y)},
 cells:()=>{const o=[];for(let y=0;y<=8;y++)for(let x=0;x<=8;x++)if((x+y)%2)o.push([x,y]);return o},
 size:44,pos:([x,y],w)=>[x*w/2,y*w/2],shape:(c,w)=>({w,h:w,img:'stick',v:!md(c[0],2),clip:'50% 0,100% 50%,50% 100%,0 50%'})}};
const lkey=c=>c.join(),lsort=c=>[...c].sort((a,b)=>{for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];return 0});
const lcanon=(k,c)=>{const L=LAT[k];return L.sym.map(f=>{const q=lsort(c.map(f));return q[0].map(v=>md(v,L.mod)).join()+'|'+q.map(p=>minus(p,q[0]).join()).join(';')}).sort()[0]};
/* 자리 하나를 더 붙인 모양들. 더한 자리는 맨 뒤 */
const lnext=(k,c)=>{const has=new Set(c.map(lkey)),out=[];for(const p of c)for(const q of LAT[k].nb(p))if(!has.has(lkey(q))){has.add(lkey(q));out.push([...c,q])}return out};
const lall=(k,n)=>{let L=[LAT[k].seed];for(let i=1;i<n;i++){const M=new Map;for(const c of L)for(const d of lnext(k,c)){const id=lcanon(k,d);M.has(id)||M.set(id,d)}L=[...M.values()]}return L};
const ljoined=(k,c)=>{const S=new Set(c.map(lkey)),o=new Set([lkey(c[0])]),q=[c[0]];while(q.length)for(const p of LAT[k].nb(q.pop())){const key=lkey(p);if(S.has(key)&&!o.has(key)){o.add(key);q.push(p)}}return o.size===c.length};
/* 놀이판 안의 가운데 가까운 자리로 옮긴다. 차례는 그대로 */
const lplace=(k,c)=>{const L=LAT[k],B=L.cells(),has=new Set(B.map(lkey)),mean=a=>a.map(p=>L.pos(p,1)).reduce((s,p)=>[s[0]+p[0]/a.length,s[1]+p[1]/a.length],[0,0]),mid=mean(B);
for(const f of[p=>p,...L.sym]){const d=c.map(f);let best=null,bd=1e9;for(const t of B){if(t.some((v,i)=>md(v-d[0][i],L.mod)))continue;const q=d.map(p=>plus(p,minus(t,d[0])));if(!q.every(p=>has.has(lkey(p))))continue;const m=mean(q),e=Math.hypot(m[0]-mid[0],m[1]-mid[1]);if(e<bd-1e-9){bd=e;best=q}}if(best)return best}return null};
const limg=(s,on)=>s.img==='stick'?'match':s.img+'-'+on;
/* 자리들을 한 칸 크기 w로 그린 모습: 위치와 전체 크기 */
const llay=(k,cells,w)=>{const L=LAT[k],I=cells.map(c=>{const s=L.shape(c,w),[x,y]=L.pos(c,w);return{c,s,x:x-s.w/2,y:y+(s.dy||0)-s.h/2}}),x0=Math.min(...I.map(i=>i.x)),y0=Math.min(...I.map(i=>i.y));return{I:I.map(i=>({...i,x:i.x-x0,y:i.y-y0})),x0,y0,w:Math.max(...I.map(i=>i.x+i.s.w))-x0,h:Math.max(...I.map(i=>i.y+i.s.h))-y0}};
const stickPic=(s,cls)=>`<i class="a-st3 ${cls}" style="width:${s.w*.98}px;height:${s.w*.18}px;left:${s.w*.01}px;top:${s.w*.41}px;transform:rotate(${s.v?90:0}deg)"></i>`;
const lmini=(k,c,z)=>{const w0=LAT[k].size,a=llay(k,c,w0),f=Math.min(z/a.w,z/a.h,.34),m=llay(k,c,w0*f);return`<span class="a-mini" style="width:${m.w}px;height:${m.h}px">${m.I.map(i=>i.s.img==='stick'?`<i class="a-lm" style="${at2(i.x,i.y,i.s.w,i.s.h)}">${stickPic(i.s,'')}</i>`:`<i style="${at2(i.x,i.y,i.s.w,i.s.h)};background-image:url(board/a-${limg(i.s,'blue')}.webp)"></i>`).join('')}</span>`};

function latBoard(el,g){let S,st,sel,found,busy,paintOn=null,extra=-1;const api={};
const draw=(hi=-1)=>{const k=S.k,L=LAT[k],w=L.size,all=llay(k,L.cells(),w),ox=108-all.w/2,oy=132-all.h/2,has=new Map(sel.map((c,i)=>[lkey(c),i]));
/* 성냥개비 판의 틀은 점을 두른다. 누르는 자리(마름모)는 틀보다 조금 나가도 된다 */
let h=`<div class="a-tray" style="${k==='stick'?at2(ox-all.x0-12,oy-all.y0-12,4*w+24,4*w+24):at2(ox-9,oy-9,all.w+18,all.h+18)}"></div>`;
if(k==='stick')for(let y=0;y<=4;y++)for(let x=0;x<=4;x++)h+=`<i class="a-dot" style="${at2(ox-all.x0+x*w-5,oy-all.y0+y*w-5,10,10)}"></i>`;
all.I.forEach((i,n)=>{const j=has.get(lkey(i.c)),on=j!==undefined,col=on&&j===extra?'orange':'blue';/* 그림은 그림자가 잘리지 않게 따로, 누르는 자리는 모양대로 */
const box=at2(ox+i.x,oy+i.y,i.s.w,i.s.h),nw=on&&j===extra?'new':'';h+=(k==='stick'?`<i class="a-latp ${nw}" style="${box}">${stickPic(i.s,on?'':'off')}</i>`:`<i class="a-latp ${on?'on':''}" style="${box};background-image:url(board/a-${limg(i.s,on?col:'off')}.webp)"></i>`)+`<button type="button" class="a-lat ${on?'on':''}" data-c="${n}" aria-pressed="${on}" aria-label="${L.name} 자리 ${n+1}" style="${box};clip-path:polygon(${i.s.clip})"></button>`});
const many=(S.most||found.length)>9,z=many?30:38;
h+=`<ol class="a-found a-lf ${many?'many':''}" style="left:214px;top:12px;width:184px">${found.map((f,i)=>`<li class="${i===hi?'hi':''}">${lmini(k,f,z)}</li>`).join('')}</ol>`;
h+='<div class="a-btns" style="left:12px;top:258px"><button type="button" class="n-b" data-x="1">모두 지우기</button></div>';
st.stg.innerHTML=h;$('[data-x]',st.stg).onclick=()=>{sel=[];busy=false;extra=-1;snd('tick');draw()};
$$('.a-lat',st.stg).forEach(b=>{const cell=all.I[+b.dataset.c].c,on=()=>sel.some(q=>lkey(q)===lkey(cell));
b.onpointerdown=e=>{if(busy)return;e.preventDefault();b.hasPointerCapture&&b.hasPointerCapture(e.pointerId)&&b.releasePointerCapture(e.pointerId);paintOn=!on();set1(cell,paintOn)};
b.onpointerenter=e=>{if(paintOn===null||busy||!e.buttons||S.k==='stick')return;set1(cell,paintOn)};b.onclick=e=>{if(e.detail===0&&!busy)set1(cell,!on())}})};
const up=()=>{paintOn=null};addEventListener('pointerup',up);addEventListener('pointercancel',up);
const set1=(p,on)=>{const i=sel.findIndex(q=>lkey(q)===lkey(p));if(on===(i>=0))return;if(on&&sel.length>=S.n)return g.note(`${S.n}개까지만 놓아요. 놓은 곳을 눌러 지워요.`);on?sel.push(p):sel.splice(i,1);extra=-1;snd('tap');draw();if(on&&sel.length===S.n)judge()};
const judge=()=>{if(!ljoined(S.k,sel))return g.note(S.k==='stick'?'끝과 끝이 닿게 이어야 해요.':'변이 맞닿게 이어 붙여야 해요. 꼭짓점만 닿으면 안 돼요.','think');
const id=lcanon(S.k,sel),i=found.findIndex(f=>lcanon(S.k,f)===id);busy=true;if(i<0){found.push([...sel]);snd('gem');g.note('새 모양을 찾았어요. 또 있을까요?','joy')}else{snd('tick');g.note('돌리거나 뒤집으면 이미 찾은 모양과 같아요.','think')}
draw(i<0?found.length-1:i);const mine=sel;setTimeout(()=>{if(!el.isConnected||sel!==mine)return;busy=false;sel=[];draw()},calm()?250:800)};
return give(api,{ready:false,get S(){return S},get found(){return found},
set(s){S=s;sel=[];found=[];busy=false;extra=-1;paintOn=null;st&&st.stop();st=stage(el,'desk');draw()},
/* 풀이: 모양을 놓고, 더한 자리(맨 뒤)는 주황으로 */
grid(c,last){sel=c.length?lplace(S.k,c):[];extra=last?c.length-1:-1;busy=true;draw()},list(L,hi){found=L.map(c=>[...c]);draw(hi)},
undo(){sel.pop();busy=false;extra=-1;draw()},reset(){sel=[];busy=false;extra=-1;draw()},
solve(){found=lall(S.k,S.n);sel=[];draw()},close(){removeEventListener('pointerup',up);removeEventListener('pointercancel',up);st&&st.stop()}})}

/* 4종류 가운데 정해 둔 차례. 붙이는 재료와 개수 */
const TW13=[['hex',4],['stick',4],['tri',5],['tri',6]];
const lgrow=(k,n)=>{const seen=new Set;return lall(k,n-1).map(c=>({c,got:lnext(k,c).filter(d=>{const id=lcanon(k,d);if(seen.has(id))return false;seen.add(id);return true})}))};
function twin13(n){const[k,N]=TW13[n%TW13.length],nm=LAT[k].name,G=lgrow(k,N),got=G.flatMap(g=>g.got),total=got.length,unit=k==='stick'?'개짜리':'개를 붙인',ORD=['첫째','둘째','셋째','넷째','다섯째'];
const spec={k,n:N,most:total},lb=B=>B.l(),base=B=>{const b=lb(B);if(!b.S||b.S.k!==k)b.set(spec);return b};
const askAt=[0,G.findIndex((g,i)=>i>0&&g.got.length>0)];
const beats=[{t:`${k==='stick'?'성냥개비':nm} ${N-1}${unit} 모양부터 살펴볼게요. 여기에 하나를 더 붙이면 ${N}개가 돼요.`,ask:{q:`${nm} ${N-1}${unit} 모양은 몇 가지일까요?`,a:G.length,u:'가지',tip:'돌리거나 뒤집어 같아지는 것은 한 번만 세요.'},f:`${N-1}개: ${G.length}가지`,go:async(B,h)=>{const b=base(B);b.grid([]);b.list(G.map(g=>g.c))}},
...G.map((g,i)=>({t:`${ORD[i]} 모양에 하나를 여러 자리에 붙여 보고, 처음 보는 모양만 모아요.`,f:g.got.length?`${ORD[i]}에서 새로: ${g.got.length}개`:`${ORD[i]}에서 새로: 없어요`,
...(askAt.includes(i)?{ask:{q:`${ORD[i]} 모양에 하나를 붙여 처음 보는 모양은 몇 개 나올까요?`,a:g.got.length,u:'개',tip:'붙인 자리를 옮겨 가며 생각해요. 돌려서 같은 것은 빼요.'}}:{}),
go:async(B,h)=>{const b=base(B),before=G.slice(0,i).flatMap(x=>x.got);b.list(before);b.grid(g.c);await h.wait(600);for(let j=0;j<g.got.length;j++){b.grid(g.got[j],1);await h.wait(400);b.list([...before,...g.got.slice(0,j+1)],before.length+j);await h.wait(300)}}})),
{t:'새로 나온 모양을 모두 더해요.',ask:{q:`${N}개로 만든 모양은 모두 몇 개일까요?`,a:total,u:'개',tip:josa(G.map(g=>g.got.length).filter(Boolean).join('＋'),'을','를')+' 계산해요.'},f:`${G.map(g=>g.got.length).filter(Boolean).join('＋')}＝${total}(개)`,go:async(B,h)=>{const b=base(B);b.grid([]);b.list(got)}}];
const q=k==='stick'?`성냥개비 ${N}개를 끝끼리 이어붙여 만들 수 있는 서로 다른 모양은 모두 몇 개일까요?`:`${nm} ${N}개를 이어붙여 만들 수 있는 서로 다른 평면 퍼즐 조각의 모양은 모두 몇 개일까요?`;
return[{q,sub:k==='stick'?'곧게 또는 직각으로만 이어요. 머리 방향은 따지지 않고, 돌리거나 뒤집어 같아지면 한 가지예요.':'변이 맞닿게 붙여요. 돌리거나 뒤집어 같아지면 한 가지예요.',src:NEW,bub:k==='stick'?`성냥개비 ${N}개를 이어 서로 다른 모양을 만들어 보세요.`:`${nm} ${N}개를 이어붙여 서로 다른 모양의 퍼즐 조각을 만들어 보세요.`,kind:'num',a:total,u:'개',d:{k,n:N},go:b=>b.l().set(spec),
tips:[`${N-1}개짜리 모양에 하나씩 붙여 보세요.`,'돌리거나 뒤집어 같아지는 모양은 한 번만 세요.',`${N-1}개짜리 모양 ${G.length}가지를 차례로 쓰면 빠뜨리지 않아요.`],
win:`${N-1}개짜리 모양 ${G.length}가지에 하나씩 붙여 빠짐없이 찾으면 모두 ${total}개예요.`,how:beats}]}
G13.twin=twin13;

/* ---- 1-10: 다른 처음 모양. [칸, 옮기기 전, 옮긴 뒤] ---- */
const cellSticks=t=>{const M=new Map;for(const[x,y]of cellsOf(t))for(const m of[['h',x*2,y*2,'R'],['v',x*2,y*2,'T'],['h',x*2,y*2+2,'L'],['v',x*2+2,y*2,'T']])M.has(sk(m))||M.set(sk(m),m);return[...M.values()]};
const stickOf=t=>{const[d,x,y]=t.split(' ');return[d,+x,+y,d==='v'?'T':'L']};
const TW110=[
['0,0 1,0 2,0 0,1 1,1 2,1','h 0 2,h 2 2,h 4 2','h -2 0,h -2 2,v -2 0'],
['1,0 1,1 0,2 1,2 2,2 2,3','h 2 6,h 4 6,v 6 4,v 6 6','v 8 4,h 6 4,h 6 8,v 8 6'],
['0,0 0,1 0,2 1,2 2,2','h 0 2,h 0 4,v 2 4,v 4 4','h 2 0,v 6 0,h 4 0,v 6 2'],
['0,0 1,0 0,1 1,1 2,1 2,2','h 2 2,v 2 2,h 4 2','h 6 2,h 6 4,v 8 2'],
['0,0 1,0 0,1 1,1 0,2','h 0 0,v 2 0,h 2 0,v 0 2','h 0 -2,v 0 -2,v 4 -2,h 2 -2']];
/* 번호를 쓸 자리: 정사각형 안에서 어느 테두리와도 가장 먼 곳. 크기와 자리는 성냥개비 반 개가 1 */
const spot=(q,L,used)=>{const[x,y,s]=q;let best=null,bd=-1;for(let i=1;i<8;i++)for(let j=1;j<8;j++){const a=x+s*i/8,b=y+s*j/8,d=Math.min(.9,...L.map(([X,Y,S])=>{const inX=a>=X&&a<=X+S,inY=b>=Y&&b<=Y+S;return Math.min(inY?Math.abs(a-X):9,inY?Math.abs(a-X-S):9,inX?Math.abs(b-Y):9,inX?Math.abs(b-Y-S):9)}),...used.map(([u,v])=>Math.hypot(a-u,b-v)*.6))-Math.hypot(i-4,j-4)*.001;if(d>bd){bd=d;best=[a,b]}}return best};
/* 테두리를 모두 그린 다음 번호를 쓴다 */
const tally=async(B,h,L,o={})=>{for(const q of L){await ring(B,h,q,o);await h.wait(160)}const S=B.m().S,used=[];let n=0;for(const q of L){const p=spot(q,L,used);used.push(p);await h.text(S.o[0]+p[0]*S.u/2,S.o[1]+p[1]*S.u/2+6,String(++n),{c:'ink',bg:1,size:17,ms:140});await h.wait(160)}};
const sizeWord=s=>s===1?'작은 정사각형':`한 변에 ${s}개인 정사각형`;
function twin110(n){const[cells,offT,onT]=TW110[n%TW110.length],start=cellSticks(cells),off=offT.split(',').map(t=>start.find(m=>sk(m).startsWith(stickOf(t).slice(0,3).join()+','))||stickOf(t)),on=onT.split(',').map(stickOf),pairs=off.map((m,i)=>[m,on[i]]),
sol=swap(start,pairs),N=start.length,K=pairs.length,now=squares(start),end=squares(sol),M=end.n,big=[...end.found].sort((a,b)=>b[2]-a[2]),/* squares()의 크기와 자리는 성냥개비 반 개가 1. 변에 놓는 개수는 그 절반 */
len=big.map(q=>q[2]/2),need=sumA(len.map(s=>4*s)),top=len[0],
X=start.flatMap(m=>[m[1],m[1]+(m[0]==='h'?2:0)]),Y=start.flatMap(m=>[m[2],m[2]+(m[0]==='v'?2:0)]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y),
u=Math.floor(Math.min(76,368/((x1-x0)/2+2.1),272/((y1-y0)/2+2.1))),spec={mode:'move',start,sol,k:K,m:M,u,o:[Math.round(200-(x0+x1)*u/4),Math.round(150-(y0+y1)*u/4)]};
const list=len.map(sizeWord),kinds=[...new Set(list)].map(w=>`${w} ${list.filter(x=>x===w).length}개`).join(', ');
const half=Math.ceil(K/2);
const sides=(s,x,y)=>seq(s).flatMap(i=>[['h',x+2*i,y],['h',x+2*i,y+2*s],['v',x,y+2*i],['v',x+2*s,y+2*i]]);
const shared=(()=>{const c=new Map;for(const[x,y,s]of big)for(const m of sides(s/2,x,y))c.set(sk(m),[m,(c.get(sk(m))?c.get(sk(m))[1]:0)+1]);return[...c.values()].filter(v=>v[1]>1).map(v=>v[0])})();
const how=[{t:'지금 모양에서 정사각형을 하나씩 세어 볼게요.',ask:{q:'지금 정사각형은 몇 개일까요?',a:now.n,u:'개',tip:'작은 것뿐 아니라 큰 정사각형도 살펴봐요.'},f:`지금 정사각형: ${now.n}개`,go:async(B,h)=>{h.clear();await tally(B,h,now.found)}},
{t:`${N}개를 모두 쓰면서 ${M}개로 줄여야 해요. 그러려면 정사각형을 크게 만들어요. 한 변에 성냥개비 ${top}개를 놓을게요.`,ask:{q:`한 변에 ${top}개씩인 정사각형 1개에는 성냥개비가 몇 개 필요할까요?`,a:4*top,u:'개',tip:`변 4개에 ${top}개씩이에요.`},f:`큰 정사각형 1개: ${top}×4＝${4*top}`,go:async(B,h)=>{h.clear();await markM(B,h,sides(top,big[0][0],big[0][1]),'blue')}},
{t:`${kinds}를 만든다고 생각해 볼게요. 변을 모두 따로 세어요.`,ask:{q:`${kinds}의 변을 따로 세면 성냥개비가 몇 개 필요할까요?`,a:need,u:'개',tip:josa(len.map(s=>4*s).join('＋'),'을','를')+' 계산해요.'},f:`따로: ${len.map(s=>4*s).join('＋')}＝${need}`,go:async(B,h)=>{h.clear();const C=['blue','green','orange','red'];for(let i=0;i<big.length;i++)await markM(B,h,sides(len[i],big[i][0],big[i][1]),C[i%4])}},
{t:need>N?`가진 성냥개비는 ${N}개예요. 모자라는 만큼은 두 정사각형이 함께 써야 해요.`:`가진 성냥개비가 ${N}개라서 변이 겹치지 않아야 해요.`,ask:{q:'두 정사각형이 함께 써야 하는 성냥개비는 몇 개일까요?',a:need-N,u:'개',tip:'따로 센 수에서 가진 수를 빼요.'},f:`함께 쓰기: ${need}－${N}＝${need-N}`,go:async(B,h)=>{h.clear();for(const q of big)await ring(B,h,q,{c:'blue',pad:0});if(shared.length)await markM(B,h,shared,'orange')}},
{t:`먼저 성냥개비 ${half}개를 옮겨요. 큰 정사각형의 변을 이어 가요.`,f:`먼저 ${half}개 옮기기`,go:async(B,h)=>{h.clear();await moves(B,h,pairs,0,half)}},
{t:`남은 ${K-half}개도 옮기면 빈 변이 모두 닫혀요.`,f:`남은 ${K-half}개 옮기기`,go:async(B,h)=>{h.clear();upTo(B,pairs,half);await moves(B,h,pairs,half,K)}},
{t:'만들어진 정사각형을 큰 것부터 세어 봐요. 다른 방법이 있을 수도 있어요.',ask:{q:'정사각형은 모두 몇 개일까요?',a:M,u:'개'},f:`정사각형: ${M}개`,go:async(B,h)=>{h.clear();upTo(B,pairs,K);await tally(B,h,big,{c:'red',pad:-2})}}];
return[{q:`성냥개비 ${N}개로 다음과 같은 모양을 만들었습니다. 성냥개비 ${K}개를 옮겨서 정사각형 ${M}개를 만들려고 합니다. 옮겨야 할 성냥개비에 표시하고, 알맞은 모양을 그려 보세요. (단, 성냥개비를 부러뜨리거나 새로 더해서는 안 됩니다.)`,sub:'정사각형의 크기는 서로 달라도 돼요. 정사각형의 변이 아닌 성냥개비는 남기지 않아요.',src:NEW,bub:'정사각형의 특징을 생각해 보세요.',kind:'board',steps:1,d:{n:n%TW110.length},go:b=>mb(b).set(spec),
tips:['정사각형의 특징을 생각해 보세요.','정사각형을 크게 만들면 한 변에 성냥개비를 여러 개 놓을 수 있어요.','안쪽이나 끝에 있는 성냥개비를 하나씩 살펴보세요.'],
win:`${kinds}로 정사각형 ${M}개를 만들 수 있어요. 다른 방법이 있을 수도 있어요.`,how}]}
G110.twin=twin110;

Object.assign(GAME,{'1-1':G11,'1-3':G13,'1-10':G110});
/* 시험용: 검사 파일이 셈 함수를 가져다 쓴다 */
window.AKIT={TAN,KIND,fit,split,tiles,HOUSE,SQ,squares,moved,canon,allPoly,canon3,cubesOf,flat,joined3,boxGen,COND,GROW,CUBE3,M2x2,PLUS,swap,PLUSM,Q1M,Q2M,IDM,TW11,TW13,TW110,LAT,lall,lcanon,lplace,cellSticks};
})();
