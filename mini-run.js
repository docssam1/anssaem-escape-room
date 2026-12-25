/* design/mini-src/build.py가 만든 파일. 고칠 때는 mini-src/의 원본을 고친다 */
/* 미니게임의 자료와 문제 만들기(화면 없이 돈다: 검산은 mini.test.cjs). 화면은 m-*.js
   MINI[id]={n 이름, t 한 줄 규칙, z 영역, deal(seed,l 0 쉬움·1 보통·2 어려움)→문제} */
window.MINI={};
const MR=s=>{let t=(s*2654435761+97)>>>0;const f=()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,1|t);r=r+Math.imul(r^r>>>7,61|r)^r;return((r^r>>>14)>>>0)/4294967296};for(let i=0;i<4;i++)f();const int=(a,b)=>a+Math.floor(f()*(b-a+1)),pick=a=>a[int(0,a.length-1)],mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=int(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};return{f,int,pick,mix}};
/* ---------- 큐브 터널 ----------  지오메트리 월드 cube-tunnel의 규칙: 반대편까지 곧게 뚫고 남은 개수를 센다 */
const tunnelGone=(W,D,H,T)=>{const o=new Set();T.forEach(([a,p,q])=>{for(let i=0;i<{x:W,y:H,z:D}[a];i++)o.add((a==='z'?[p,q,i]:a==='x'?[i,q,p]:[p,i,q]).join())});return o};
/* 남은 것이 한 덩어리로 이어지는지(공중에 뜬 조각이 없는지) */
const whole=(W,D,H,gone)=>{const s=new Set(),q=[];for(let i=0;i<W*D*H&&!q.length;i++){const k=[i%W,Math.floor(i/W)%H,Math.floor(i/W/H)];if(!gone.has(k.join())){q.push(k);s.add(k.join())}}while(q.length){const[x,y,z]=q.pop();for(const[a,b,c]of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const X=x+a,Y=y+b,Z=z+c,k=[X,Y,Z].join();if(X<0||Y<0||Z<0||X>=W||Y>=H||Z>=D||gone.has(k)||s.has(k))continue;s.add(k);q.push([X,Y,Z])}}return s.size===W*D*H-gone.size};
MINI['q-tunnel']={n:'큐브 터널',t:'덩어리에 곧게 구멍을 뚫었어요. 남은 쌓기나무를 세요.',z:'cube',deal(s,l){const R=MR(s*3+l);for(;;){const[W,D,H]=R.pick([[[3,3,3],[3,3,2],[4,3,2],[4,3,3]],[[3,3,3],[4,4,3],[4,3,3],[4,4,4]],[[4,4,4],[5,4,4],[5,5,4],[5,5,5]]][l]);
/* 구멍 하나 [방향,가로,세로]: z 앞뒤(x,y), x 좌우(z,y), y 위아래(x,z) */
const all={z:[W,H],x:[D,H],y:[W,D]},mid=(n)=>n>2?R.int(1,n-2):R.int(0,n-1),T=[],add=(a,p,q)=>{if(p<0||q<0||p>=all[a][0]||q>=all[a][1]||T.some(t=>t.join()===[a,p,q].join()))return;T.push([a,p,q])};
if(l===0){const a=R.pick(['z','z','x','y']),n=R.int(1,2);for(let i=0;i<20&&T.length<n;i++){const q=mid(all[a][1]);add(a,mid(all[a][0]),T.length&&all[a][1]<4&&R.f()<.5?R.int(0,all[a][1]-1):q)}}
else{const A=R.mix(['x','y','z']).slice(0,l===1?2:3);A.forEach(a=>{const p=mid(all[a][0]),q=mid(all[a][1]);add(a,p,q);if(R.f()<(l===1?.35:.6)){const[u,v]=R.pick([[1,0],[0,1]]);add(a,p+u,q+v)}})}
const gone=tunnelGone(W,D,H,T);if(whole(W,D,H,gone))return{W,D,H,T,gone:[...gone],a:W*D*H-gone.size}}}};
/* ---------- 숨은 쌓기나무 ----------  구석에 앞과 옆으로 갈수록 낮아지게 쌓는다. 그래서 어느 쪽으로 돌려 보아도 숨은 것은 같다 */
const hiddenOf=g=>{const o=[],D=g.length,W=g[0].length;g.forEach((r,z)=>r.forEach((h,x)=>{for(let y=0;y<h-1;y++){let f=0,b=0;for(let k=z+1;k<D;k++)if(g[k][x]>y)f=1;for(let k=x+1;k<W;k++)if(r[k]>y)b=1;if(f&&b)o.push([x,y,z])}}));return o};
MINI['q-hidden']={n:'숨은 쌓기나무',t:'어디에서 보아도 보이지 않는 쌓기나무를 찾아 세요.',z:'cube',deal(s,l){const R=MR(s*5+l);for(let k=0;;k++){const[W,D,H]=R.pick([[[3,3,3],[4,3,3]],[[4,3,3],[4,4,3],[3,3,4]],[[4,4,4],[5,4,4],[5,4,3]]][l]),g=[];for(let z=0;z<D;z++){g.push([]);for(let x=0;x<W;x++){const top=Math.min(z?g[z-1][x]:H,x?g[z][x-1]:H);g[z].push(x||z?Math.max(0,R.f()<[.55,.5,.55][l]?top:top-1):H)}}
/* 셀 수 있게: 빈 줄이 없고, 숨은 것이 알맞게 */if(g[0].some(h=>!h)||g.some(r=>!r[0]))continue;const h=hiddenOf(g),n=h.length;if(n<[2,4,8][l]||n>[5,10,20][l])continue;return{g,hid:h,t:g.flat().reduce((a,b)=>a+b,0),a:n}}}};
/* ---------- 상자 채우기 ---------- */
MINI['q-fill']={n:'상자 가득 채우기',t:'유리 상자를 가득 채우려면 몇 개가 더 필요한지 구해요.',z:'cube',deal(s,l){const R=MR(s*7+l);for(;;){const[W,D,H]=R.pick([[[3,2,2],[3,3,2],[2,2,3]],[[3,3,3],[4,3,3],[4,2,3]],[[4,4,3],[4,4,4],[5,3,4],[5,4,4]]][l]),g=Array.from({length:D},(_,z)=>Array.from({length:W},(_,x)=>Math.max(0,Math.min(H,Math.round(H-(x*R.f()+z*R.f())*1.1-R.f()*1.4)))));const t=g.flat().reduce((a,b)=>a+b,0),c=W*D*H;if(t<c*.25||t>c*.75)continue;return{W,D,H,g,t,a:c-t}}}};

;/* 쌓기나무 미니게임 넷의 문제 만들기(화면 없이 돈다). 화면은 m-cube2.js, 검산은 mini-check/cube2.cjs
   단계 순서는 지오메트리 월드의 cube-memory, cube-piece-lab, minmax와 crystal-cubes, find-shape를 따른다.
   자리: x 왼쪽에서 오른쪽, y 아래에서 위. 색깔 기억과 빠진 조각의 z는 클수록 앞.
   가장 많이 쌓기와 단서로 찾기의 g[y][x]는 engine.js처럼 y=0이 앞줄이에요. */
(()=>{
const N6=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
/* ---------- 색깔 기억하기 ---------- */
MINI['q-memory']={n:'색깔 기억하기',t:'색깔 쌓기나무를 잘 보고 똑같이 다시 놓아요.',z:'cube',deal(s,l){const R=MR(s*11+l);
for(;;){const[W,D]=R.pick([[[3,3]],[[3,3],[4,3]],[[4,3],[4,4]]][l]),n=l===2?R.int(7,8):[4,6][l],colors=[3,4,4][l],rule=R.f()<.5?R.pick(['mirror','rows','turn']):'';
const col=new Map(),key=(x,z)=>x+','+z,pair=(x,z)=>rule==='mirror'?[W-1-x,z]:rule==='turn'?[W-1-x,D-1-z]:[x,z];
/* 바닥 자리 먼저, 그다음 2층 */const stacks=l===2?R.int(2,3):0,floor=n-stacks,cells=R.mix(Array.from({length:W*D},(_,i)=>[i%W,Math.floor(i/W)]));
for(const[x,z]of cells){if(col.size>=floor)break;if(col.has(key(x,z)))continue;const[p,q]=pair(x,z),twin=key(p,q)!==key(x,z);if(col.size+(twin?2:1)>floor)continue;col.set(key(x,z),1);if(twin)col.set(key(p,q),1)}
if(col.size!==floor)continue;
if(stacks){let left=stacks;for(const[x,z]of cells){if(!left)break;if(col.get(key(x,z))!==1)continue;const[p,q]=pair(x,z),L=[[x,z]];if(key(p,q)!==key(x,z))L.push([p,q]);if(L.length>left)continue;
/* 2층 앞뒤는 비워 두어 아래 색이 가려지지 않게 */if(!L.every(([a,b])=>col.get(key(a,b))===1&&!col.has(key(a,b+1))&&!col.has(key(a,b-1))&&col.get(key(a,b+2))!==2&&col.get(key(a,b-2))!==2))continue;L.forEach(([a,b])=>col.set(key(a,b),2));left-=L.length}if(left)continue}
const rowC=R.mix([0,1,2,3].slice(0,colors)),paint=new Map(),c=[];
for(const[k,h]of col){const[x,z]=k.split(',').map(Number);for(let y=0;y<h;y++){const[p,q]=pair(x,z),a=[x,y,z].join(),b=[p,y,q].join(),v=rule==='rows'?rowC[z%rowC.length]:paint.has(b)?paint.get(b):R.int(0,colors-1);paint.set(a,v);c.push([x,y,z,v])}}
if(c.length!==n||new Set(c.map(a=>a[3])).size<3)continue;c.sort((a,b)=>a[2]-b[2]||a[0]-b[0]||a[1]-b[1]);return{W,D,colors,rule,c}}}};
/* ---------- 빠진 조각 찾기 ---------- */
/* 정육면체를 돌리는 스물네 가지(줄마다 새 좌표) */
const ROT=[];for(const p of[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]])for(let m=0;m<8;m++){const M=p.map((a,i)=>[0,1,2].map(j=>j===a?(m>>i&1?-1:1):0)),[a,b,c]=M;if(a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0])===1)ROT.push(M)}
const turn=(M,v)=>M.map(r=>r[0]*v[0]+r[1]*v[1]+r[2]*v[2]);
const low=C=>{const m=[0,1,2].map(i=>Math.min(...C.map(c=>c[i])));return C.map(c=>c.map((v,i)=>v-m[i])).sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2])};
const form=C=>{let best='';for(const M of ROT){const s=low(C.map(c=>turn(M,c))).join(';');if(!best||s<best)best=s}return best};
const line=C=>[0,1,2].filter(i=>new Set(C.map(c=>c[i])).size>1).length<2;
const blob=(R,n)=>{const C=[[0,0,0]],has=new Set(['0,0,0']);while(C.length<n){const b=R.pick(C),e=R.pick(N6),v=b.map((a,i)=>a+e[i]);if(has.has(v.join())||[0,1,2].some(i=>Math.max(v[i],...C.map(c=>c[i]))-Math.min(v[i],...C.map(c=>c[i]))>2))continue;C.push(v);has.add(v.join())}return low(C)};
/* 위에서 뚫린 구멍: 빠진 칸 위는 모두 비어 있고, 두 칸 깊이는 앞이나 오른쪽이 트여 밖에서 보인다 */
const hole=(R,W,H,D,n)=>{const depth=new Map(),C=[],d=(a,b)=>depth.get(a+','+b)||0,add=(a,b)=>{C.push([a,H-1-d(a,b),b]);depth.set(a+','+b,d(a,b)+1)};add(R.int(0,W-1),R.int(0,D-1));
for(let t=0;t<60&&C.length<n;t++){const[a,y,b]=R.pick(C),e=R.pick(N6),p=a+e[0],q=y+e[1],r=b+e[2];if(p<0||r<0||p>=W||r>=D||q>=H||q<0||d(p,r)>=2||q!==H-1-d(p,r))continue;add(p,r)}
if(C.length<n)return null;for(const[a,,b]of C){const k=d(a,b);if(k<2)continue;let f=1,s=1;for(let r=b+1;r<D;r++)if(d(a,r)<k)f=0;for(let p=a+1;p<W;p++)if(d(p,b)<k)s=0;if(!f&&!s)return null}return C};
MINI['q-piece']={n:'빠진 조각 찾기',t:'덩어리에서 빠진 조각을 골라 끼워요.',z:'cube',deal(s,l){const R=MR(s*13+l);
for(;;){const[W,H,D]=R.pick([[[3,2,2],[3,2,3],[3,3,2]],[[3,3,3]],[[3,3,3],[4,3,3]]][l]),n=l===0?3:l===1?4:R.int(4,5),C=hole(R,W,H,D,n);if(!C||(n>3&&line(C)))continue;
const me=form(C),mir=C.map(c=>[-c[0],c[1],c[2]]),mf=form(mir),chiral=mf!==me;if(l===2&&!chiral&&R.f()<.7)continue;
const used=new Set([me,mf]),opts=[{c:low(C),why:'ok'}],push=(c,why)=>{const f=why==='mirror'?mf:form(c);if(why!=='mirror'){if(used.has(f))return;used.add(f)}opts.push({c,why})};
if(l===2&&chiral)push(low(mir),'mirror');
const counts=l===0?R.mix([n-1,n+1,R.pick([n-1,n+1])]):l===1?R.mix([R.pick([n-1,n+1]),n,n]):[n,n,R.pick([n,n+1])];
for(let t=0;t<200&&opts.length<4;t++){const m=counts[opts.length-1],c=blob(R,m);if(m>3&&line(c))continue;push(c,m===n?'shape':'count')}
if(opts.length<4)continue;const order=R.mix(opts);
/* 선반에서는 바닥에 닿는 것이 많게 놓되 구멍에 있던 방향 그대로는 피한다 */
for(const o of order){const seen=ROT.map(M=>{const c=low(o.c.map(v=>turn(M,v)));return{M,k:c.join(';'),s:c.filter(v=>v[1]===0).length*4-Math.max(...c.map(v=>v[1]))}}),best=Math.max(...seen.map(a=>a.s)),top=seen.filter(a=>a.s>=best-1),other=top.filter(a=>a.k!==o.c.join(';'));o.m=R.pick(other.length?other:top).M}
return{W,H,D,n,hole:low(C),at:[0,1,2].map(i=>Math.min(...C.map(c=>c[i]))),opts:order,a:order.findIndex(o=>o.why==='ok')}}}};
/* ---------- 가장 많이, 가장 적게 ---------- */
const top2=g=>g.map(r=>r.map(h=>h?1:0)),frontOf=g=>g[0].map((_,x)=>Math.max(...g.map(r=>r[x]))),rightOf=g=>g.map(r=>Math.max(...r)),sum=g=>g.flat().reduce((a,b)=>a+b,0);
/* 가장 적게: 높이 k가 필요한 앞 줄과 옆 줄을 짝지어 한 기둥이 둘을 함께 맡게 한다. 그렇게 쌓은 한 가지를 돌려준다 */
const least=(top,F,Rt)=>{const g=top2(top);for(let k=2;k<=Math.max(...F);k++){const rows=Rt.map((v,i)=>v===k?i:-1).filter(i=>i>=0),cols=F.map((v,i)=>v===k?i:-1).filter(i=>i>=0),match={};for(const y of rows){const seen=new Set(),go=a=>cols.some(x=>{if(!top[a][x]||seen.has(x))return false;seen.add(x);if(match[x]===undefined||go(match[x])){match[x]=a;return true}return false});go(y)}
for(const x in match)g[match[x]][x]=k;const used=new Set(Object.values(match));for(const y of rows)if(!used.has(y))g[y][top[y].findIndex((b,x)=>b&&F[x]>=k)]=k;for(const x of cols)if(match[x]===undefined)g[top.findIndex((r,y)=>r[x]&&Rt[y]>=k)][x]=k}return g};
MINI['q-max']={n:'가장 많이 쌓기',t:'위, 앞, 옆 모양을 지키며 쌓기나무를 쌓아요.',z:'cube',deal(s,l){const R=MR(s*17+l);
for(;;){const[W,D]=R.pick([[[3,3],[3,2]],[[3,3]],[[4,3],[3,4],[4,4]]][l]),H=l===0?2:l===1?3:R.int(3,4),g=Array.from({length:D},()=>Array.from({length:W},()=>R.f()<[.28,.22,.26][l]?0:R.int(1,H)));
const F=frontOf(g),Rt=rightOf(g);if(F.some(v=>!v)||Rt.some(v=>!v)||Math.max(...F)<H)continue;const top=top2(g),hi=top.map((r,y)=>r.map((b,x)=>b?Math.min(F[x],Rt[y]):0)),max=sum(hi),lo=least(top,F,Rt),min=sum(lo);
if(max-min<[1,2,3][l]||max>[11,19,30][l])continue;const few=l===2&&R.f()<.45;return{W,D,H,top,front:F,right:Rt,hi,lo,max,min,few,a:few?min:max}}}};
/* ---------- 단서로 찾기 ---------- */
const layers=(g,H)=>Array.from({length:H},(_,k)=>g.flat().filter(h=>h>k).length);
/* 처음 보는 눈높이에서 모든 칸의 윗면이 보이게: 앞, 오른쪽, 그 사이 이웃이 한 층 넘게 높지 않다 */
const seen=g=>g.every((r,y)=>r.every((h,x)=>{const m=h+1;return(y===0||g[y-1][x]<=m)&&(x===r.length-1||r[x+1]<=m)&&(y===0||x===r.length-1||g[y-1][x+1]<=m)}));
const linked=g=>{const all=[];g.forEach((r,y)=>r.forEach((h,x)=>h&&all.push(y+','+x)));const q=[all[0]],s=new Set(q);while(q.length){const[y,x]=q.pop().split(',').map(Number);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=(y+a)+','+(x+b);if(all.includes(k)&&!s.has(k)){s.add(k);q.push(k)}}}return s.size===all.length};
const fine=(g,H)=>Math.max(...g.flat())<=H&&frontOf(g).every(v=>v)&&rightOf(g).every(v=>v)&&linked(g)&&seen(g);
const clue=(g,H)=>({l:layers(g,H).join(),f:frontOf(g).join(),r:rightOf(g).join()});
MINI['q-find']={n:'단서로 찾기',t:'단서를 모두 만족하는 쌓기나무를 골라요.',z:'cube',deal(s,l){const R=MR(s*19+l),H=[2,3,4][l],W=3,D=3;
next:for(;;){const g=Array.from({length:D},()=>Array.from({length:W},()=>R.f()<[.22,.2,.15][l]?0:R.int(1,H)));
if(!fine(g,H)||Math.max(...g.flat())<H||sum(g)<[6,9,12][l]||sum(g)>[11,16,21][l])continue;const use=l?['l','f','r']:R.mix(['l','f','r']).slice(0,2),want=clue(g,H),count=l?4:3,list=[g],keys=new Set([JSON.stringify(g)]),miss=R.mix(use);
for(let i=0;list.length<count;i++){const need=miss[(list.length-1)%miss.length];let got=null;
for(let t=0;t<900&&!got;t++){const h=g.map(r=>r.slice()),moves=R.int(1,l===2?2:3);
for(let m=0;m<moves;m++){const a=[R.int(0,D-1),R.int(0,W-1)],b=[R.int(0,D-1),R.int(0,W-1)],k=R.f();if(k<.4){if(h[a[0]][a[1]]){h[a[0]][a[1]]--;h[b[0]][b[1]]++}}else if(k<.75){const v=h[a[0]][a[1]];h[a[0]][a[1]]=h[b[0]][b[1]];h[b[0]][b[1]]=v}else h[a[0]][a[1]]=Math.max(0,Math.min(H,h[a[0]][a[1]]+(R.f()<.5?1:-1)))}
if(keys.has(JSON.stringify(h))||!fine(h,H))continue;const c=clue(h,H),off=use.filter(u=>c[u]!==want[u]);if(off.length===1&&off[0]===need)got=h}
if(!got)continue next;list.push(got);keys.add(JSON.stringify(got))}
const order=R.mix(list.map((_,i)=>i));return{H,use,layers:layers(g,H),front:frontOf(g),right:rightOf(g),list:order.map(i=>list[i]),a:order.indexOf(0)}}}};
})();

;/* 미니게임 3: 상자 모양 놀이(주사위 굴리기, 전개도 접기, 접어서 구멍 뚫기, 맨 위에 오는 번호)의 문제 만들기.
   화면 없이 돈다(검산은 mini-check/box.cjs). 화면은 m-box.js. 좌표: x 오른쪽, z(둘째 값) 보는 사람 쪽 */
(()=>{
/* ---------- 주사위 ----------  die={U 위,S 앞,E 오른쪽}, 마주 보는 면의 합은 7 */
const full=d=>({U:d.U,S:d.S,E:d.E,D:7-d.U,N:7-d.S,W:7-d.E});
const ROLL={E:o=>({U:o.W,E:o.U,D:o.E,W:o.D,N:o.N,S:o.S}),W:o=>({U:o.E,W:o.U,D:o.W,E:o.D,N:o.N,S:o.S}),S:o=>({U:o.N,S:o.U,D:o.S,N:o.D,E:o.E,W:o.W}),N:o=>({U:o.S,N:o.U,D:o.N,S:o.D,E:o.E,W:o.W})};
const STEP={E:[1,0],W:[-1,0],S:[0,1],N:[0,-1]};
/* 눈의 놓임은 지오메트리 주사위 게임과 같다(위 1, 뒤 2, 오른쪽 3).
   24가지 놓임: 기본 주사위(위 1, 앞 5, 오른쪽 3)를 굴려서 모두 모은다 */
const ORI=(()=>{const q=[full({U:1,S:5,E:3})],seen=new Set([[q[0].U,q[0].S,q[0].E].join()]);for(let i=0;i<q.length;i++)for(const k in ROLL){const n=ROLL[k](q[i]),key=[n.U,n.S,n.E].join();if(!seen.has(key)){seen.add(key);q.push(n)}}return q.map(o=>({U:o.U,S:o.S,E:o.E}))})();
/* 스스로 만나지도, 옆으로 붙지도 않는 길 */
const walk=(R,n,maxW,maxD)=>{for(;;){const P=[[0,0]],dirs=[];while(dirs.length<n){const[x,z]=P[P.length-1],C=R.mix(['N','S','E','W']).find(k=>{const a=x+STEP[k][0],b=z+STEP[k][1];if(P.some((p,i)=>(p[0]===a&&p[1]===b)||(i<P.length-1&&Math.abs(p[0]-a)+Math.abs(p[1]-b)===1)))return false;const X=[...P.map(p=>p[0]),a],Z=[...P.map(p=>p[1]),b];return Math.max(...X)-Math.min(...X)<maxW&&Math.max(...Z)-Math.min(...Z)<maxD});if(!C)break;dirs.push(C);P.push([x+STEP[C][0],z+STEP[C][1]])}
if(dirs.length===n)return{P,dirs}}};
MINI['q-roll']={n:'주사위 굴리기',t:'길을 따라 주사위를 굴리고, 도착했을 때의 눈을 맞혀요.',z:'shape',deal(s,l){const R=MR(s*11+l+301);for(;;){const n=[R.int(2,3),R.int(4,5),R.int(6,8)][l],{P,dirs}=walk(R,n,[4,4,5][l],[3,4,4][l]),turns=dirs.filter((d,i)=>i&&d!==dirs[i-1]).length;if(l===1&&turns<1)continue;if(l===2&&turns<2)continue;
const mx=Math.min(...P.map(p=>p[0])),mz=Math.min(...P.map(p=>p[1])),path=P.map(p=>[p[0]-mx,p[1]-mz]),W=Math.max(...path.map(p=>p[0]))+1,D=Math.max(...path.map(p=>p[1]))+1,die=R.pick(ORI);let o=full(die);const tops=[o.U],bots=[o.D];dirs.forEach(k=>{o=ROLL[k](o);tops.push(o.U);bots.push(o.D)});
const ask=l<2?'top':R.pick(['bottom','sum','sum']),a=ask==='top'?o.U:ask==='bottom'?o.D:bots.slice(1).reduce((x,y)=>x+y,0);
return{die,path,dirs,W:Math.max(W,3),D:Math.max(D,2),ask,a,tops,bots}}}};
/* ---------- 정육면체 전개도 ---------- */
const norm=c=>{const x=Math.min(...c.map(p=>p[0])),z=Math.min(...c.map(p=>p[1]));return c.map(p=>[p[0]-x,p[1]-z]).sort((a,b)=>a[1]-b[1]||a[0]-b[0])};
const TF=[(x,z)=>[x,z],(x,z)=>[-z,x],(x,z)=>[-x,-z],(x,z)=>[z,-x],(x,z)=>[-x,z],(x,z)=>[z,x],(x,z)=>[x,-z],(x,z)=>[-z,-x]];
const canon=c=>TF.map(f=>norm(c.map(p=>f(...p))).join(';')).sort()[0];
/* 접었을 때 면마다의 방향 n. 두 면의 방향이 같으면 겹친다 */
const normals=c=>{const at=new Map(c.map((p,i)=>[p.join(),i])),F=Array(c.length),neg=v=>v.map(a=>-a);F[0]={u:[1,0,0],v:[0,0,1],n:[0,-1,0]};const q=[0];while(q.length){const i=q.shift(),[x,z]=c[i],{u,v,n}=F[i];for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const j=at.get((x+dx)+','+(z+dz));if(j===undefined||F[j])continue;F[j]=dx===1?{u:neg(n),v,n:u}:dx===-1?{u:n,v,n:neg(u)}:dz===1?{u,v:neg(n),n:v}:{u,v:n,n:neg(v)};q.push(j)}}return F.map(f=>f.n)};
const HEX=(()=>{let S=[[[0,0]]];for(let k=1;k<6;k++){const m=new Map();S.forEach(c=>c.forEach(([x,z])=>[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>{if(c.some(p=>p[0]===x+a&&p[1]===z+b))return;const g=norm([...c,[x+a,z+b]]);m.set(canon(g),g)})));S=[...m.values()]}return S})();
const isNet=c=>new Set(normals(c).map(String)).size===6;
const NETS=HEX.filter(isNet),BAD=HEX.filter(c=>!isNet(c)&&Math.max(...c.map(p=>p[0]))<5&&Math.max(...c.map(p=>p[1]))<5);
/* 돌리거나 뒤집어 놓되 가로가 더 긴 쪽으로 */
const lay=(R,c)=>{const all=TF.map(f=>norm(c.map(p=>f(...p)))).filter(g=>Math.max(...g.map(p=>p[0]))>=Math.max(...g.map(p=>p[1])));return R.pick(all)};
const opp=(c,i)=>{const N=normals(c),w=String(N[i].map(a=>-a||0));return N.findIndex(n=>String(n.map(a=>a||0))===w)};
const dist=(c,i,j)=>{const D=c.map(()=>99);D[i]=0;const q=[i];while(q.length){const k=q.shift();c.forEach((p,m)=>{if(D[m]>D[k]+1&&Math.abs(p[0]-c[k][0])+Math.abs(p[1]-c[k][1])===1){D[m]=D[k]+1;q.push(m)}})}return D[j]};
window.NET={normals,opp,isNet};
MINI['q-net']={n:'전개도 접기',t:'펼친 종이를 머릿속으로 접어 마주 보는 면을 찾아요.',z:'shape',deal(s,l){const R=MR(s*13+l+501);
/* 마주 보는 두 면이 전개도에서 너무 멀지 않게(이어진 거리 3 이하: 전개도 감사 문서의 기준) */
if(l===0)for(;;){const cells=lay(R,R.pick(NETS)),paint=R.int(0,5),color=R.int(0,3),a=opp(cells,paint);if(dist(cells,paint,a)<=3)return{l,cells,paint,color,a}}
if(l===1){const cells=lay(R,R.pick(NETS)),pairs=[],used=new Set();for(let i=0;i<6;i++)if(!used.has(i)){const j=opp(cells,i);used.add(i).add(j);pairs.push([i,j])}
const vals=R.mix([1,2,3]).map(v=>R.f()<.5?v:7-v),face=Array(6),given=[],empty=[];pairs.forEach((p,k)=>{const[i,j]=R.mix(p);face[i]=vals[k];face[j]=7-vals[k];given.push(i);empty.push(j)});return{l,cells,face,given:given.sort((a,b)=>a-b),empty:empty.sort((a,b)=>a-b),cards:empty.map(i=>face[i]).sort((a,b)=>a-b),a:empty.map(i=>face[i])}}
const ask=R.pick(['no','no','yes']),good=R.mix(NETS),bad=R.mix(BAD),list=ask==='no'?[...good.slice(0,3),bad[0]]:[good[0],...bad.slice(0,3)],one=ask==='no'?3:0,order=R.mix([0,1,2,3]),nets=order.map(k=>lay(R,list[k]));return{l,ask,nets,a:order.indexOf(one)}}};
/* ---------- 종이 접기 ----------  접는 선: c를 지나고 u에 수직. u 쪽이 넘어온다 */
const reflect=(p,f)=>{const k=2*((p[0]-f.c[0])*f.u[0]+(p[1]-f.c[1])*f.u[1]);return[p[0]-k*f.u[0],p[1]-k*f.u[1]].map(a=>Math.round(a*1e6)/1e6)};
const sideOf=(p,f)=>(p[0]-f.c[0])*f.u[0]+(p[1]-f.c[1])*f.u[1];
/* 지금 네모 box=[x0,z0,x1,z1]의 절반을 접는다. d: L 오른쪽 절반을 왼쪽에, R, U 아래 절반을 위에, B */
const half=(box,d)=>{const[x0,z0,x1,z1]=box,mx=(x0+x1)/2,mz=(z0+z1)/2;return d==='L'?{f:{d,c:[mx,0],u:[1,0]},box:[x0,z0,mx,z1]}:d==='R'?{f:{d,c:[mx,0],u:[-1,0]},box:[mx,z0,x1,z1]}:d==='U'?{f:{d,c:[0,mz],u:[0,1]},box:[x0,z0,x1,mz]}:{f:{d,c:[0,mz],u:[0,-1]},box:[x0,mz,x1,z1]}};
const HALF={L:'오른쪽 절반을 왼쪽에',R:'왼쪽 절반을 오른쪽에',U:'아래 절반을 위에',B:'위 절반을 아래에'};
const CORNER={TL:['왼쪽 위','오른쪽 아래',-1,-1],TR:['오른쪽 위','왼쪽 아래',1,-1],BL:['왼쪽 아래','오른쪽 위',-1,1],BR:['오른쪽 아래','왼쪽 위',1,1]};
const diag=(k,c)=>{const[,,x,z]=CORNER[k],h=Math.SQRT1_2;return{d:k,c,u:[x*h,z*h]}};
const foldName=f=>HALF[f.d]||`${CORNER[f.d][0]} 모서리를 ${CORNER[f.d][1]}으로`;
window.PAPER2={reflect,sideOf,foldName,HALF};
MINI['q-punch']={n:'접어서 구멍 뚫기',t:'접은 색종이에 구멍을 뚫고 펼쳤을 때의 자리를 찾아요.',z:'shape',deal(s,l){const R=MR(s*17+l+701);for(;;){let box=[0,0,4,4];const folds=[];
const H=()=>{const can=[...(box[2]-box[0]>1?['L','R']:[]),...(box[3]-box[1]>1?['U','B']:[])],h=half(box,R.pick(can));folds.push(h.f);box=h.box};
const kind=l<2?'half':R.pick(['three','three','two-diag','corner']);
if(l===0)H();else if(l===1){H();H()}else if(kind==='three'){H();H();H()}else if(kind==='two-diag'){const k=R.pick(Object.keys(CORNER));folds.push(diag(k,[2,2]));const[,,x,z]=CORNER[k],k2=R.pick(Object.keys(CORNER).filter(j=>CORNER[j][2]*x+CORNER[j][3]*z===0));folds.push(diag(k2,[2,2]))}
else{let d1=R.pick(['L','R']),d2=R.pick(['U','B']);if(R.f()<.5)[d1,d2]=[d2,d1];for(const d of[d1,d2]){const h=half(box,d);folds.push(h.f);box=h.box}folds.push(diag(R.pick(Object.keys(CORNER)),[(box[0]+box[2])/2,(box[1]+box[3])/2]))}
/* 뚫을 수 있는 칸: 접힌 모양 안에 온전히 들어오고 접은 선에 걸치지 않는 칸 */
const spots=[];for(let z=0;z<4;z++)for(let x=0;x<4;x++){const p=[x+.5,z+.5];if(p[0]<box[0]||p[0]>box[2]||p[1]<box[1]||p[1]>box[3])continue;if(folds.every(f=>Math.abs(f.u[0]*f.u[1])<.1||sideOf(p,f)<-.3))spots.push(p)}
if(!spots.length)continue;const n=l===2&&kind==='corner'?1:Math.min(spots.length,R.int(1,2)),punch=R.mix(spots).slice(0,n).sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
/* 거꾸로 펼치며 구멍을 하나씩 늘린다 */
let holes=punch.slice();const grow=[holes.slice()];for(let i=folds.length-1;i>=0;i--){holes=holes.concat(holes.map(p=>reflect(p,folds[i])));grow.push(holes.slice())}
const a=holes.map(p=>Math.floor(p[0])+4*Math.floor(p[1])).sort((x,y)=>x-y);if(new Set(a).size!==a.length)continue;return{folds,punch,grow,a,color:R.int(0,3)}}}};
/* ---------- 맨 위에 오는 번호 ---------- */
MINI['q-fold']={n:'맨 위에 오는 번호',t:'번호 종이를 차례로 접고 겹친 순서를 알아맞혀요.',z:'shape',deal(s,l){const R=MR(s*19+l+901),[W,D]=l===0?[2,2]:l===1?[4,2]:R.pick([[4,2],[4,4]]);
const axes=R.mix([...(W===4?['x','x']:['x']),...(D===4?['z','z']:['z'])]);let box=[0,0,W,D];const folds=axes.map(x=>{const h=half(box,R.pick(x==='x'?['L','R']:['U','B']));box=h.box;return h.f});
const num=R.mix(Array.from({length:W*D},(_,i)=>i+1));
/* 겹 번호 0이 맨 아래 */
const lay2=num.map((n,i)=>{let p=[i%W+.5,Math.floor(i/W)+.5],y=0,m=1;for(const f of folds){if(sideOf(p,f)>0){p=reflect(p,f);y=2*m-1-y}m*=2}return{n,y}}),order=lay2.sort((a,b)=>b.y-a.y).map(o=>o.n);
const at=l<2?0:R.pick([2,order.length-1,order.length-1,2]);return{W,D,folds,num,order,at,a:order[at]}}};
})();

;/* 수와 추리 미니게임 넷의 문제 만들기(화면 없이 돈다: 검산은 mini-check/num.cjs). 화면은 m-num.js */
(()=>{
/* ---------- 디지털 숫자 돌리기 ----------
   반 바퀴 돌려도 숫자가 되는 것은 0 2 5 8(그대로)과 6·9(서로 바뀜). 1은 돌리면 막대가 왼쪽으로 가서 원본처럼 쓰지 않는다 */
const ROT={0:0,2:2,5:5,6:9,8:8,9:6},DS=[0,2,5,6,8,9];
const turn=n=>+[...String(n)].reverse().map(c=>ROT[c]).join('');
const nums=len=>{let L=[''];for(let i=0;i<len;i++)L=L.flatMap(s=>DS.map(d=>s+d));return L.filter(s=>s[0]!=='0').map(Number)};
const two=nums(2),three=nums(3);
/* 돌려도 수가 되는 것: 맨 앞이 0이 되면 안 된다 */
const ok=n=>n%10!==0;
const T2=two.filter(n=>ok(n)&&turn(n)!==n),S2=two.filter(n=>ok(n)&&turn(n)===n),T3=three.filter(n=>ok(n)&&turn(n)!==n);
const digits=n=>[...String(n)].map(Number);
MINI['q-digit']={n:'디지털 숫자 돌리기',t:'숫자판을 반 바퀴 돌리면 어떤 수가 될까요?',z:'num',deal(s,l){const R=MR(s*11+l);
if(l===0){const v=R.pick(['turn','turn','back','same']);
 if(v==='same'){const a=R.pick(S2),o=R.mix(T2).slice(0,3),opts=R.mix([a,...o]);return{v,opts,a:opts.indexOf(a)}}
 const n=R.pick(T2);return v==='turn'?{v,show:n,a:turn(n)}:{v,show:turn(n),a:n}}
if(l===1){const n=R.pick(T3),op=R.pick(['sum','diff']),m=turn(n);return{v:op,show:n,a:op==='sum'?n+m:Math.abs(n-m)}}
for(;;){const n=R.pick(T3),D=turn(n)-n;if(D<=0)continue;for(const k of R.mix(['sum','mid'])){const val=x=>k==='sum'?digits(x).reduce((p,q)=>p+q,0):digits(x)[1],c=val(n);if(three.filter(x=>turn(x)-x===D&&val(x)===c).length===1)return{v:'make',D,k,c,a:n}}}}};
/* ---------- 카드 합 격자 ---------- */
const lines=(W,H)=>[...Array(H)].map((_,r)=>[...Array(W)].map((_,c)=>r*W+c)).concat([...Array(W)].map((_,c)=>[...Array(H)].map((_,r)=>r*W+c)));
/* 카드를 한 번씩 놓는 방법의 수(둘까지만 센다) */
const ways=(W,H,g,blank,sum)=>{const L=lines(W,H),a=g.slice(),cards=blank.map(i=>g[i]).sort((x,y)=>x-y),used=cards.map(()=>false),of=blank.map(i=>L.map((l,k)=>l.includes(i)?k:-1).filter(k=>k>=0));blank.forEach(i=>a[i]=0);let n=0,left=0;
const fits=k=>{let s=0,e=0;for(const i of L[k]){s+=a[i];if(!a[i])e++}if(!e)return s===sum[k];let lo=0,hi=0,c=e;for(let j=0;j<cards.length&&c;j++)if(!used[j]){lo+=cards[j];c--}c=e;for(let j=cards.length-1;j>=0&&c;j--)if(!used[j]){hi+=cards[j];c--}return s+lo<=sum[k]&&s+hi>=sum[k]};
const go=d=>{if(n>1)return;if(d===blank.length){n++;return}const i=blank[d];for(let j=0;j<cards.length;j++){if(used[j])continue;used[j]=true;a[i]=cards[j];if(of[d].every(fits))go(d+1);a[i]=0;used[j]=false;if(n>1)return}};go(0);return n};
/* 사람이 푸는 차례: 빈칸이 하나인 줄, 다음은 가로와 세로에 모두 맞는 카드가 하나뿐인 칸. 막히면 null */
const order=(W,H,g,blank,sum)=>{const L=lines(W,H),a=g.slice(),left=new Set(blank),cards=new Set(blank.map(i=>g[i])),steps=[];blank.forEach(i=>a[i]=0);
const can=(k,i,v)=>{const e=L[k].filter(j=>!a[j]&&j!==i),need=sum[k]-v-L[k].reduce((s,j)=>s+a[j],0),P=[...cards].filter(x=>x!==v);const sub=(n,t,from)=>n===0?t===0:P.some((x,p)=>p>=from&&sub(n-1,t-x,p+1));return sub(e.length,need,0)};
while(left.size){let st=null;for(let k=0;k<L.length&&!st;k++){const e=L[k].filter(i=>!a[i]);if(e.length===1)st={i:e[0],v:sum[k]-L[k].reduce((s,j)=>s+a[j],0),k}}
if(!st)for(const i of left){const ks=L.map((l,k)=>l.includes(i)?k:-1).filter(k=>k>=0),c=[...cards].filter(v=>ks.every(k=>can(k,i,v)));if(c.length===1){st={i,v:c[0],ks};break}}
if(!st)return null;a[st.i]=st.v;left.delete(st.i);cards.delete(st.v);steps.push(st)}return steps};
MINI['q-kakuro']={n:'카드 합 격자',t:'가로줄과 세로줄의 합에 맞게 숫자 카드를 놓아요.',z:'num',deal(s,l){const R=MR(s*13+l);for(let t=0;;t++){
const[W,H,nb]=l===0?R.pick([[3,2,4],[3,3,4]]):l===1?[3,3,6]:R.pick([[3,3,7],[3,3,7],[4,4,8]]);const N=W*H,g=R.mix([...Array(Math.max(9,N))].map((_,i)=>i+1)).slice(0,N),blank=R.mix([...Array(N).keys()]).slice(0,nb).sort((x,y)=>x-y),sum=lines(W,H).map(k=>k.reduce((p,i)=>p+g[i],0));
if(l===2&&(lines(W,H).filter(k=>k.filter(i=>blank.includes(i)).length===1).length>(W>3?3:1)||ways(W,H,g,blank,sum)!==1))continue;
if(l<2&&lines(W,H).every(k=>k.filter(i=>blank.includes(i)).length!==1))continue;
const steps=order(W,H,g,blank,sum);if(!steps)continue;
/* 논리로 놓은 답(쉬움·보통은 여러 답 가운데 하나) */const g2=g.slice();steps.forEach(p=>g2[p.i]=p.v);
return{W,H,g:g2,blank,sum,steps}}}};
/* ---------- 같은 모양 같은 수 ---------- */
const L9=lines(3,3);
/* 초등 걸음만 쓴다. 1 한 가지 모양만 모를 때 나누기, 2 두 줄을 견주어 하나만 다를 때 「x는 y보다 d 커요」,
   3 한 줄의 y를 x로 바꾸기, 4 큰 수에서 d를 빼기. 음수는 나오지 않는다 */
const chain=(cnt,sum,shown,k)=>{const val=Array(k).fill(null),steps=[],rest=j=>({c:cnt[j].map((n,i)=>val[i]===null?n:0),s:sum[j]-cnt[j].reduce((p,n,i)=>p+(val[i]===null?0:n*val[i]),0)}),un=c=>c.map((n,i)=>n?i:-1).filter(i=>i>=0);
for(let guard=0;guard<8&&val.includes(null);guard++){let done=false;
for(const j of shown){const r=rest(j),u=un(r.c);if(u.length!==1)continue;const x=u[0],v=r.s/r.c[x];if(!Number.isInteger(v)||v<1)return null;val[x]=v;steps.push({t:1,j,x,v});done=true;break}
if(done)continue;
for(const a of shown){for(const b of shown){const A=rest(a),B=rest(b),c=A.c.map((n,i)=>n-B.c[i]),u=un(c),d=A.s-B.s;if(u.length!==2||d<=0)continue;const x=c[u[0]]===1?u[0]:u[1],y=x===u[0]?u[1]:u[0];if(c[x]!==1||c[y]!==-1)continue;
for(const j of shown){const r=rest(j),w=un(r.c);if(!w.includes(y)||w.some(i=>i!==x&&i!==y))continue;const v=(r.s+r.c[y]*d)/(r.c[x]+r.c[y]);if(!Number.isInteger(v)||v<=d)return null;val[x]=v;val[y]=v-d;steps.push({t:2,a,b,x,y,d},{t:3,j,x,y,d,v},{t:4,x:y,from:x,d,v:v-d});done=true;break}
if(done)break}if(done)break}
if(!done)return null}
return val.includes(null)?null:steps};
MINI['q-value']={n:'같은 모양 같은 수',t:'같은 모양은 같은 수예요. 줄의 합을 보고 수를 알아내요.',z:'num',deal(s,l){const R=MR(s*17+l);for(;;){
const blankV=l===2&&R.f()<.5,k=l===0?2:l===1?3:blankV?3:4,shapes=R.mix([0,1,2,3]).slice(0,k),grid=[...Array(9)].map(()=>R.int(0,k-1)),val=R.mix([2,3,4,5,6,7,8,9,10,11,12].slice(0,l?11:8)).slice(0,k);
if(new Set(grid).size<k)continue;const cnt=L9.map(line=>{const c=Array(k).fill(0);line.forEach(i=>c[grid[i]]++);return c}),sum=cnt.map(c=>c.reduce((p,n,i)=>p+n*val[i],0)),homo=cnt.filter(c=>c.includes(3)).length;
if(new Set(cnt.map(String)).size<(l?5:3))continue;
if(l===0&&homo!==1)continue;if(l===1&&homo>1)continue;if(l===2&&(blankV?homo>0:homo>1))continue;
let shown=[0,1,2,3,4,5],q=-1,off=-1;if(blankV){q=R.int(0,2);off=R.int(3,5);if(R.f()<.5){const t=q;q=off;off=t}shown=shown.filter(j=>j!==q&&j!==off)}
const steps=chain(cnt,sum,shown,k);if(!steps)continue;
if(l===0&&steps.some(p=>p.t!==1))continue;if(l===2&&!blankV&&steps.every(p=>p.t===1))continue;
const ask=steps[steps.length-1].x;return{k,shapes,grid,val,sum,q,off,ask,steps,a:q<0?val[ask]:sum[q]}}}};
/* ---------- 누가 무엇을 골랐을까 ----------  단서 [0 P,X] P는 X가 아니다, [1 P,X,Y] P는 X나 Y, [2 P,X] X를 고른 친구는 P 바로 오른쪽, [3 P,X] 바로 왼쪽. P는 왼쪽부터의 자리 */
const perms=n=>n===1?[[0]]:perms(n-1).flatMap(p=>[...Array(n).keys()].map(i=>[...p.slice(0,i),n-1,...p.slice(i)]));
const holds=([t,P,X,Y],a)=>t===0?a[P]!==X:t===1?a[P]===X||a[P]===Y:t===2?a.indexOf(X)===P+1:a.indexOf(X)===P-1;
/* 「이 친구에게 남은 것이 하나」, 「이것을 고를 수 있는 친구가 하나」만으로 끝까지 풀리는가 */
const simple=(C,n)=>{const D=[...Array(n)].map(()=>new Set([...Array(n).keys()])),done=new Set();for(const[t,P,X,Y]of C){if(t>1){const Q=P+(t===2?1:-1);D.forEach((s,i)=>i===Q?[...s].forEach(v=>v!==X&&s.delete(v)):s.delete(X))}else if(t===0)D[P].delete(X);else[...D[P]].forEach(v=>v!==X&&v!==Y&&D[P].delete(v))}
for(let g=0;g<n;g++){let P=D.findIndex((s,i)=>!done.has(i)&&s.size===1),X;if(P>=0)X=[...D[P]][0];else for(let v=0;v<n&&P<0;v++){const w=D.map((s,i)=>s.has(v)?i:-1).filter(i=>i>=0);if(w.length===1&&!done.has(w[0])){P=w[0];X=v}}if(P<0)return false;done.add(P);D.forEach((s,i)=>i===P?D[i]=new Set([X]):s.delete(X))}return done.size===n};
MINI['q-logic']={n:'누가 무엇을 골랐을까',t:'단서를 읽고 친구마다 고른 물건을 찾아요.',z:'way',deal(s,l){const R=MR(s*19+l),n=3+l,all=perms(n),count=C=>all.filter(a=>C.every(c=>holds(c,a))).length;for(;;){
const bots=R.mix([0,1,2,3,4,5]).slice(0,n),items=R.mix([0,1,2,3,4,5]).slice(0,n),sol=R.pick(all),pool=[];
for(let P=0;P<n;P++)for(let X=0;X<n;X++){if(sol[P]!==X)pool.push([0,P,X]);else for(let Y=0;Y<n;Y++)if(Y!==X)pool.push(R.f()<.5?[1,P,X,Y]:[1,P,Y,X])}
if(l===2){const near=[];for(let P=0;P<n;P++){if(P+1<n)near.push([2,P,sol[P+1]]);if(P>0)near.push([3,P,sol[P-1]])}pool.push(...near,...near,...near)}
let C=[],left=all.length;for(const c of R.mix(pool)){const m=count([...C,c]);if(m<left){C.push(c);left=m}if(left===1)break}
for(const c of R.mix(C))if(count(C.filter(x=>x!==c))===1)C=C.filter(x=>x!==c);
if(C.length<[2,3,3][l]||C.length>[3,4,5][l])continue;if(l===2&&!C.some(c=>c[0]>1))continue;
if(C.filter(c=>c[0]===1).length>[1,2,2][l]||!simple(C,n))continue;
return{n,bots,items,clues:C,a:sol}}}};
})();

;/* 길과 모양 미니게임 넷의 문제 만들기(화면 없이 돈다). 화면은 m-path.js, 검산은 mini-check/path.cjs
   규칙은 지오메트리 월드 path-walk, mirror-manor, equal-partition의 설계를 따른다 */
(()=>{
const DIR=[[0,-1],[1,0],[0,1],[-1,0]]; /* 위, 오른쪽, 아래, 왼쪽 = 비트 1,2,4,8 */
/* ========== 물길 ========== */
const rot=(m,t)=>{for(t=(t%4+4)%4;t--;)m=((m<<1)&15)|((m>>3)&1);return m};
/* 물이 닿는 칸과 새는 곳. turns는 처음 상태에서 돌린 횟수 */
const flow=(d,turns)=>{const{W,H}=d,m=d.tiles.map((t,i)=>rot(t,turns[i])),wet=new Map(),leak=[],got=d.ends.map(()=>false),s=d.src*W;if(m[s]&8){wet.set(s,{from:3,depth:0});const q=[s];for(let h=0;h<q.length;h++){const i=q[h],x=i%W,y=(i-x)/W;for(let k=0;k<4;k++){if(!(m[i]>>k&1))continue;if(k===3&&x===0&&y===d.src)continue;const e=k===1&&x===W-1?d.ends.indexOf(y):-1;if(e>=0){got[e]=true;continue}const X=x+DIR[k][0],Y=y+DIR[k][1],j=Y*W+X;if(X<0||Y<0||X>=W||Y>=H||!(m[j]>>((k+2)%4)&1)){leak.push([i,k]);continue}if(!wet.has(j)){wet.set(j,{from:(k+2)%4,depth:wet.get(i).depth+1});q.push(j)}}}}return{m,wet,leak,got,solved:wet.size>0&&!leak.length&&got.every(Boolean)}};
/* 가장 적게 돌려 푸는 방법: 물이 닿는 칸만 차례로 정한다. 이어짐만 맞으면 어떤 답이든 좋다 */
const least=(d,limit=99)=>{const{W,H,src,ends,tiles}=d,N=W*H,opt=tiles.map(t=>{const o=[],seen=new Set();for(let k=0;k<4;k++){const m=rot(t,k);if(!seen.has(m)){seen.add(m);o.push([m,k])}}return o}),mask=new Array(N).fill(-1),turn=new Array(N).fill(0),need=new Array(N).fill(0),q=[src*W];need[src*W]=8;let best=limit,sol=null,cnt=0;
const go=(h,cost)=>{if(cost>=best||++cnt>200000)return;if(h===q.length){if(ends.every(r=>{const m=mask[r*W+W-1];return m>=0&&m&2})){best=cost;sol=turn.slice()}return}const i=q[h],x=i%W,y=(i-x)/W;
for(const[m,k]of opt[i]){if((m&need[i])!==need[i]||cost+k>=best)continue;let ok=true;for(let e=0;e<4&&ok;e++){const b=m>>e&1,X=x+DIR[e][0],Y=y+DIR[e][1];if(X<0||Y<0||X>=W||Y>=H){if(b&&!(e===3&&y===src)&&!(e===1&&ends.includes(y)))ok=false;continue}const j=Y*W+X;if(mask[j]>=0&&(mask[j]>>((e+2)%4)&1)!==b)ok=false}if(!ok)continue;mask[i]=m;turn[i]=k;const len=q.length,old=[];for(let e=0;e<4;e++){if(!(m>>e&1))continue;const X=x+DIR[e][0],Y=y+DIR[e][1];if(X<0||Y<0||X>=W||Y>=H)continue;const j=Y*W+X;if(mask[j]>=0)continue;old.push([j,need[j]]);if(!need[j])q.push(j);need[j]|=1<<((e+2)%4)}go(h+1,cost+k);old.reverse().forEach(([j,v])=>need[j]=v);q.length=len;mask[i]=-1;turn[i]=0}};
go(0,0);return sol&&{turns:sol,taps:best}};
/* 겹치지 않는 임의의 길 */
const walk=(R,W,H,from,goal,used,min,max)=>{const path=[from];const seen=new Set(used);seen.add(from);let n=0;const go=i=>{if(++n>400)return false;if(goal(i)&&path.length>=min)return true;if(path.length>=max)return false;const x=i%W,y=(i-x)/W;for(const[a,b]of R.mix(DIR)){const X=x+a,Y=y+b,j=Y*W+X;if(X<0||Y<0||X>=W||Y>=H||seen.has(j))continue;seen.add(j);path.push(j);if(go(j))return true;path.pop();seen.delete(j)}return false};return go(from)?path:null};
MINI['q-pipe']={n:'물길 돌려 잇기',t:'타일을 눌러 돌려 샘물을 끝까지 흘려 보내요.',z:'way',deal(s,l){const R=MR(s*11+l);for(;;){const[W,H]=l===0?[3,3]:l===1?R.pick([[4,3],[4,3],[4,4]]):[5,4],src=R.int(0,H-1),ends=[R.int(0,H-1)];if(l===2){const e=R.int(0,H-1);if(e===ends[0])continue;ends.push(e)}
const main=walk(R,W,H,src*W,i=>i===ends[0]*W+W-1,[],[4,5,6][l],[7,10,10][l]);if(!main)continue;const sol=new Array(W*H).fill(0);const link=(a,b)=>{const k=DIR.findIndex(([p,q])=>a%W+p===b%W&&Math.floor(a/W)+q===Math.floor(b/W));sol[a]|=1<<k;sol[b]|=1<<((k+2)%4)};const chain=p=>p.slice(1).forEach((c,i)=>link(p[i],c));chain(main);sol[src*W]|=8;sol[ends[0]*W+W-1]|=2;const net=new Set(main);
const adj=(a,b)=>Math.abs(a%W-b%W)+Math.abs(Math.floor(a/W)-Math.floor(b/W))===1,bit=(a,b)=>DIR.findIndex(([p,q])=>a%W+p===b%W&&Math.floor(a/W)+q===Math.floor(b/W));
/* 갈림길: 이미 물이 지나는 두 칸을 곧바로 잇는다 */
const extra=()=>{const L=[];for(const a of net)for(const b of net)if(a<b&&adj(a,b)&&!(sol[a]>>bit(a,b)&1))L.push([a,b]);return L};
if(l===2){const to=ends[1]*W+W-1;if(net.has(to))sol[to]|=2;else{let done=false;for(const a of R.mix(main.slice(1,-1))){const p=walk(R,W,H,a,i=>i===to,[...net],2,8);if(p){chain(p);p.forEach(i=>net.add(i));sol[to]|=2;done=true;break}}if(!done)continue}
let guard=0;while(!sol.some(m=>m===15)&&guard++<8){const L=extra();if(!L.length)break;const hot=L.filter(([a,b])=>[a,b].some(i=>[7,11,13,14].includes(sol[i])));const[a,b]=R.pick(hot.length?hot:L);link(a,b)}if(!sol.some(m=>m===15))continue}
else if(l===1&&R.f()<.55){const L=extra();if(L.length){const[a,b]=R.pick(L);link(a,b)}}
const fill=l===0?[5,3,3]:l===1?[5,3,3,7]:[5,3,3,7,7,15];const tiles=sol.map(m=>m?rot(m,R.int(0,3)):rot(R.pick(fill),R.int(0,3)));
const d={W,H,src,ends,tiles};const lo=[3,6,10][l],hi=[5,10,18][l];const r=least(d,hi+1);if(!r||r.taps<lo)continue;const f=flow(d,r.turns);if(!f.solved||f.wet.size<[4,6,9][l])continue;return{...d,sol:r.turns,taps:r.taps}}}};
/* ========== 거울로 빛 보내기 ========== */
/* 거울 1은 「/」, 2는 「\」. 방향 0 위, 1 오른쪽, 2 아래, 3 왼쪽 */
const bend=(k,o)=>o===1?[1,0,3,2][k]:[3,2,1,0][k];
const trace=(d,mir)=>{const{W,H}=d,M=new Map(mir.map(([x,y,o])=>[y*W+x,o])),P=new Set(d.pillars.map(([x,y])=>y*W+x)),lit=new Set(),hits=[],pts=[[-1,d.lamp]];let x=-1,y=d.lamp,k=1,end='wall';for(let n=0;n<80;n++){const X=x+DIR[k][0],Y=y+DIR[k][1];if(X<0||Y<0||X>=W||Y>=H)break;x=X;y=Y;const c=y*W+x;if(P.has(c)){end='pillar';pts.push([x,y]);break}lit.add(c);const o=M.get(c);if(o){const nk=bend(k,o);hits.push([x,y,k,nk]);pts.push([x,y]);k=nk}}if(end==='wall')pts.push([x,y]);const got=d.crystals.map(([a,b])=>lit.has(b*W+a));return{lit,hits,pts,end,dir:k,got,all:got.every(Boolean)}};
/* 모든 놓기: 거울 방향을 다 해 보기(1 모양), 받침 고르기(어려움) */
const configs=d=>{const out=[];if(d.mirrors){const n=d.mirrors.length;for(let b=0;b<1<<n;b++)out.push(d.mirrors.map(([x,y],i)=>[x,y,(b>>i&1)+1]))}else{const go=(i,cur)=>{if(i===d.stands.length){out.push(cur);return}go(i+1,cur);if(cur.length<d.stock){const[x,y]=d.stands[i];go(i+1,[...cur,[x,y,1]]);go(i+1,[...cur,[x,y,2]])}};go(0,[])}return out};
const W0=6,H0=5;
MINI['q-light']={n:'거울로 빛 보내기',t:'거울을 눌러 빛이 수정을 모두 지나게 해요.',z:'way',deal(s,l){const R=MR(s*13+l);for(;;){const W=W0,H=H0,lamp=R.int(0,H-1),K=l===0?R.int(2,3):l===1?R.int(4,5):3,sol=[],used=new Set(),corner=new Set(),segs=[];let x=-1,y=lamp,k=1,fail=false;
for(let i=0;i<=K;i++){let X=x,Y=y;const room=[];for(;;){X+=DIR[k][0];Y+=DIR[k][1];if(X<0||Y<0||X>=W||Y>=H||corner.has(Y*W+X))break;room.push([X,Y])}
if(i===K){if(!room.length||X>=0&&Y>=0&&X<W&&Y<H){fail=true;break}segs.push(room);room.forEach(([a,b])=>used.add(b*W+a));break}
const ok=room.map((c,j)=>[c,j]).filter(([[a,b]])=>!used.has(b*W+a));if(!ok.length){fail=true;break}const[[a,b],j]=R.pick(ok);segs.push(room.slice(0,j));room.slice(0,j+1).forEach(([p,q])=>used.add(q*W+p));corner.add(b*W+a);const nk=(k+R.pick([1,3]))%4;sol.push([a,b,bend(k,1)===nk?1:2]);x=a;y=b;k=nk}
if(fail)continue;
const free=a=>{const seen=new Set();return a.filter(([p,q])=>{const c=q*W+p;if(corner.has(c)||seen.has(c))return false;seen.add(c);return true})};
const nC=l===0?1:l===1?R.int(1,2):R.int(2,3),crystals=[],taken=new Set(),add=seg=>{const c=free(seg).filter(([p,q])=>!taken.has(q*W+p));if(!c.length)return false;const v=R.pick(c);taken.add(v[1]*W+v[0]);crystals.push(v);return true};
if(!add(segs[segs.length-1]))continue;for(const seg of R.mix(segs.slice(1,-1).concat(l===2?[segs[0]]:[])))if(crystals.length<nC)add(seg);if(crystals.length<nC)continue;
const empty=[];for(let q=0;q<H;q++)for(let p=0;p<W;p++)if(!used.has(q*W+p))empty.push([p,q]);
const E=R.mix(empty),pillars=E.splice(0,l===0?R.int(2,4):R.int(3,5));const d={W,H,lamp,pillars,crystals};
if(l<2){const decoy=E.length&&(l===1&&K===4&&R.f()<.5||l===0&&K===2&&R.f()<.4)?[E.shift()]:[];d.mirrors=R.mix(sol.map(v=>[v[0],v[1]]).concat(decoy)).map(([p,q])=>[p,q,R.int(1,2)])}
else{const near=R.mix(free(segs.flat()).filter(([p,q])=>!taken.has(q*W+p))),want=R.int(4,5),extra=[];for(const c of near.slice(0,R.int(1,2)).concat(E.slice(0,5)))if(extra.length<want&&!extra.some(e=>e[0]===c[0]&&e[1]===c[1]))extra.push(c);d.stands=R.mix(sol.map(v=>[v[0],v[1]]).concat(extra));d.stock=3}
const good=configs(d).filter(m=>trace(d,m).all);if(!good.length)continue;
if(d.mirrors){if(trace(d,d.mirrors).all)continue;const flips=Math.min(...good.map(m=>m.filter((v,i)=>v[2]!==d.mirrors[i][2]).length));if(flips<[1,2][l])continue;if(good.some(m=>trace(d,m).hits.length<(l?4:2)))continue}
else{if(trace(d,[]).all||good.some(m=>m.length<3))continue}
d.sol=good.map(m=>[m,trace(d,m).hits.length]).sort((a,b)=>b[1]-a[1])[0][0];return d}}};
/* ========== 똑같이 나누기 ========== */
const id=(x,y)=>x+','+y,norm=C=>{const a=Math.min(...C.map(c=>c[0])),b=Math.min(...C.map(c=>c[1]));return C.map(([x,y])=>[x-a,y-b]).sort((p,q)=>p[1]-q[1]||p[0]-q[0])};
const forms=C=>{const out=new Map();let c=C;for(let f=0;f<2;f++){for(let r=0;r<4;r++){const n=norm(c);out.set(n.join(';'),n);c=c.map(([x,y])=>[-y,x])}c=c.map(([x,y])=>[-x,y])}return[...out.values()]};
/* 합동: 돌리거나 뒤집어 겹치면 같은 열쇠 */
const canon=C=>forms(C).map(f=>f.join(';')).sort()[0];
const NB=[[1,0],[-1,0],[0,1],[0,-1]];
/* 모양 cells를 같은 모양 n칸 조각 여러 개로 나누는 방법(많아야 cap개) */
const splits=(cells,n,cap=60)=>{const all=norm(cells),res=[],free=new Set(all.map(c=>id(...c)));let guard=0,shape=null;
const first=()=>{for(const c of all)if(free.has(id(...c)))return c};
const grow=start=>{const found=new Map(),go=(cur,keys,front,banned)=>{if(++guard>24000)return;if(cur.length===n){found.set([...keys].sort().join(' '),cur.slice());return}const f=front.slice(),ban=new Set(banned);while(f.length){const c=f.shift(),k=id(...c);ban.add(k);const nf=f.slice(),inF=new Set(f.map(a=>id(...a)));for(const[a,b]of NB){const d=[c[0]+a,c[1]+b],dk=id(...d);if(free.has(dk)&&!keys.has(dk)&&!ban.has(dk)&&!inF.has(dk))nf.push(d)}keys.add(k);cur.push(c);go(cur,keys,nf,ban);cur.pop();keys.delete(k)}};const k0=id(...start),front=NB.map(([a,b])=>[start[0]+a,start[1]+b]).filter(c=>free.has(id(...c)));go([start],new Set([k0]),front,new Set([k0]));return[...found.values()]};
const solve=pieces=>{if(res.length>=cap||guard>24000)return;const s=first();if(!s){res.push(pieces.slice());return}for(const p of grow(s)){const c=canon(p);if(shape&&c!==shape)continue;const was=shape;shape=c;p.forEach(q=>free.delete(id(...q)));pieces.push(p);solve(pieces);pieces.pop();p.forEach(q=>free.add(id(...q)));shape=was}};solve([]);return res};
const PIECES={3:[[[0,0],[1,0],[2,0]],[[0,0],[0,1],[1,1]]],4:[[[0,0],[1,0],[2,0],[0,1]],[[0,0],[1,0],[2,0],[1,1]],[[1,0],[2,0],[0,1],[1,1]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[3,0]]],5:[[[0,0],[1,0],[0,1],[1,1],[0,2]],[[0,0],[1,0],[2,0],[3,0],[0,1]],[[0,0],[1,0],[2,0],[2,1],[3,1]],[[0,0],[0,1],[1,1],[2,1],[2,0]],[[0,0],[1,0],[1,1],[1,2],[2,1]],[[0,0],[0,1],[0,2],[1,2],[2,2]],[[0,0],[1,0],[2,0],[1,1],[1,2]]]};
const rect=(w,h,cut=()=>false)=>{const o=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!cut(x,y))o.push([x,y]);return o};
/* ㄱ자, 계단, ㅗ자, 구멍 뚫린 네모, 모서리 잘린 네모 */
const SHAPES=[rect(4,4,(x,y)=>x<2&&y>1),rect(3,3,(x,y)=>x<1&&y>0),rect(4,3,(x,y)=>x<2&&y>0),rect(3,3,(x,y)=>x>y),rect(4,4,(x,y)=>x>y),rect(6,3,(x,y)=>x>2*y+1),rect(5,3,(x,y)=>y<2&&(x<1||x>3)),rect(5,2,(x,y)=>y<1&&(x<1||x>3)),rect(6,3,(x,y)=>y<1&&(x<2||x>3)),rect(3,3,(x,y)=>x===1&&y===1),rect(4,4,(x,y)=>x>0&&x<3&&y>0&&y<3),rect(5,3,(x,y)=>y===1&&(x===1||x===3)),rect(5,4,(x,y)=>(y===1||y===2)&&x===2),rect(6,4,(x,y)=>(x===0||x===5)&&(y===0||y===3)),rect(5,5,(x,y)=>(x===0||x===4)&&(y===0||y===4)||x===2&&y===2),rect(6,4,(x,y)=>(y===1||y===2)&&(x===2||x===3)),rect(4,4,(x,y)=>x>1&&y<2),rect(6,4,(x,y)=>x>2&&y<2),rect(6,4,(x,y)=>x<y)];
const pinch=C=>{const S=new Set(C.map(c=>id(...c)));return C.some(([x,y])=>[1,-1].some(a=>S.has(id(x+a,y+1))&&!S.has(id(x+a,y))&&!S.has(id(x,y+1))))};
const whole=C=>{const S=new Set(C.map(c=>id(...c))),q=[C[0]],V=new Set([id(...C[0])]);while(q.length){const[x,y]=q.pop();for(const[a,b]of NB){const k=id(x+a,y+b);if(S.has(k)&&!V.has(k)){V.add(k);q.push([x+a,y+b])}}}return V.size===S.size};
const isRect=C=>{const n=norm(C),w=Math.max(...n.map(c=>c[0]))+1,h=Math.max(...n.map(c=>c[1]))+1;return w*h===C.length};
/* 조각을 이어 붙여 거꾸로 만든다. 그래서 늘 풀린다 */
const glue=(R,P,k)=>{const F=forms(P);let U=norm(R.pick(F));const out=[U.slice()];for(let i=1;i<k;i++){const S=new Set(U.map(c=>id(...c))),L=[];for(const f of F)for(const[ux,uy]of U)for(const[a,b]of NB)for(const[px,py]of f){const dx=ux+a-px,dy=uy+b-py,c=f.map(([x,y])=>[x+dx,y+dy]);if(c.some(q=>S.has(id(...q))))continue;let x0=9,x1=-9,y0=9,y1=-9;for(const A of[U,c])for(const[x,y]of A){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}const w=x1-x0+1,h=y1-y0+1;if(w>6||h>6||Math.min(w,h)>5)continue;let touch=0;c.forEach(([x,y])=>NB.forEach(([a,b])=>S.has(id(x+a,y+b))&&touch++));L.push([touch*3-w*h*.4+R.f()*3,c])}if(!L.length)return null;L.sort((a,b)=>b[0]-a[0]);const c=L[R.int(0,Math.min(7,L.length-1))][1];U=U.concat(c);out.push(c)}return{cells:U,pieces:out}};
MINI['q-part']={n:'똑같이 나누기',t:'선을 잘라 같은 모양, 같은 크기의 조각으로 나눠요.',z:'shape',deal(s,l){const R=MR(s*17+l);for(;;){let cells,pieces,k,n;
if(R.f()<(l===2?.2:.4)){const sh=R.pick(forms(R.pick(SHAPES)));const opt=[];for(const K of l===0?[2,3]:l===1?[4]:[4,5])if(sh.length%K===0){const m=sh.length/K;if(m>=3&&m<=[6,5,5][l])opt.push([K,m])}if(!opt.length)continue;[k,n]=R.pick(opt);cells=sh;const all=splits(cells,n,8);if(!all.length)continue;pieces=R.pick(all)}
else{k=l===0?R.int(2,3):l===1?4:R.int(4,5);n=l===0?R.int(3,5):l===1?R.pick([3,4,4,5]):k===5?R.pick([3,4]):R.pick([4,4,5]);const g=glue(R,R.pick(PIECES[n]),k);if(!g)continue;cells=g.cells;pieces=g.pieces}
const ox=Math.min(...cells.map(c=>c[0])),oy=Math.min(...cells.map(c=>c[1]));cells=cells.map(([x,y])=>[x-ox,y-oy]);pieces=pieces.map(p=>p.map(([x,y])=>[x-ox,y-oy]));
let W=Math.max(...cells.map(c=>c[0]))+1,H=Math.max(...cells.map(c=>c[1]))+1;/* 화면이 가로라서 넓게 눕힌다 */if(H>W){cells=cells.map(([x,y])=>[y,x]);pieces=pieces.map(p=>p.map(([x,y])=>[y,x]));[W,H]=[H,W]}
if(W>6||H>5||!whole(cells)||pinch(cells))continue;if(l&&isRect(pieces[0]))continue;
cells=norm(cells);const sol=cells.map(([x,y])=>pieces.findIndex(p=>p.some(q=>q[0]===x&&q[1]===y)));const d={W,H,cells,k,n,mark:'none',sol};
if(l===2){if(R.f()<.5){d.mark='star';d.stars=pieces.map(p=>R.pick(p));const all=splits(cells,n,8),okS=all.filter(a=>a.every(p=>p.filter(c=>d.stars.some(t=>t[0]===c[0]&&t[1]===c[1])).length===1));if(all.length<2||okS.length===all.length&&R.f()<.85)continue}
else{d.mark='sum';const S=R.int(n*2,n*3),v={};for(const p of pieces){const a=p.map(()=>1);for(let t=S-p.length,g=0;t>0&&g<200;g++){const i=R.int(0,a.length-1);if(a[i]<6){a[i]++;t--}}p.forEach((c,i)=>v[id(...c)]=a[i])}d.S=S;d.nums=cells.map(c=>v[id(...c)])}}
return d}}};
/* ========== 네 방향 거울 방 ========== */
/* 거울 너머 칸 자리(mirror-manor의 반사식): 옆 거울은 좌우를, 위아래 거울은 위아래를 뒤집는다.
   두 거울이 만나는 모서리(corner)는 두 번 비친 자리. 대각선은 가로와 세로를 바꾼다 */
const image=(side,x,y,W,H)=>side==='diag'?[y,x]:side==='corner'?[W-1-x,H-1-y]:side==='right'||side==='left'?[W-1-x,y]:[x,H-1-y];
const blob=(R,n,ok,start)=>{const c=[start],S=new Set([id(...start)]);for(let g=0;c.length<n&&g<200;g++){const[x,y]=R.pick(c),[a,b]=R.pick(NB),q=[x+a,y+b];if(ok(...q)&&!S.has(id(...q))){S.add(id(...q));c.push(q)}}return c.length===n?c:null};
MINI['q-mirror']={n:'네 방향 거울 방',t:'거울에 비친 모양을 거울 너머에 똑같이 칠해요.',z:'shape',deal(s,l){const R=MR(s*19+l);for(;;){let mode,W,H,sides,colors,num;
if(l===0){mode='one';sides=[R.pick(['right','left','top','bottom'])];/* 옆 거울은 판 두 개가 가로로 놓여 폭을 3칸으로 */const side=sides[0]==='right'||sides[0]==='left';W=side?3:4;H=4;colors=1;num=side?R.int(4,6):R.int(5,7)}else if(l===1&&R.f()<.4){mode='four';W=H=2;sides=['right','left','top','bottom'];colors=3;/* 빈 칸 하나는 남긴다 */num=3}else if(l===1){mode='two';W=H=3;sides=['right','bottom','corner'];colors=2;num=R.int(4,5)}else if(R.f()<.5){/* 두 번 비친 모서리까지 세 색으로 */mode='two';W=H=4;sides=['right','bottom','corner'];colors=3;num=R.int(6,8)}else{mode='diag';W=H=6;sides=['diag'];colors=3;num=R.int(8,10)}
const ok=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&(mode!=='diag'||x<y),start=[R.int(0,W-1),R.int(0,H-1)];if(!ok(...start))continue;const c=blob(R,num,ok,start);if(!c)continue;
const cells=c.map(([x,y])=>[x,y,R.int(0,colors-1)]);if(new Set(cells.map(q=>q[2])).size<Math.min(colors,2))continue;
/* 그대로 옮긴 모양과 비친 모양이 달라야 거울을 생각해야 한다 */
const key=a=>a.map(q=>q.join()).sort().join(';');if(mode!=='diag'&&sides.some(sd=>key(cells.map(([x,y,v])=>[...image(sd,x,y,W,H),v]))===key(cells)))continue;
return{mode,W,H,sides,colors,cells}}}};
window.PATH={rot,flow,least,trace,splits,canon,norm,image,DIR};
})();

;/* 놀이판 하나를 카드에 띄우고 끝까지 해 본다. 이야기 모드(tale-b.js)와 미니게임존(mini-ui.js)이 함께 쓴다.
   boardRun(card,id,{lv 0~2,seed,head 윗줄,done 끝낸 단추,row 끝낸 뒤 덧붙일 글}) → 틀린 횟수, 그만하면 -1. 풀이를 보았으면 o.seen=1
   단계(step): q 물음, sub 작은 글, kind(num·pick·board), a 답, u 단위, picks, tips, hint(B,i) 그림으로 하는 힌트, win, after(B,{seen}) 그림 위 풀이, say 처음 말 */
const nameOf=id=>window.MINI&&MINI[id]?MINI[id].n:(Object.values(TALE.BOARD).flat().find(x=>x[0]===id)||[0,ROOMS[id[0]-1]?.m[id.split('-')[1]-1].n||''])[1];
const boardRun=async(card,id,o={})=>{const nm=nameOf(id),lv=o.lv??1;await new Promise(res=>{card(`<div class="tbd" role="dialog" aria-label="${nm}"><section class="game" data-m="${id}"><div class="boardw"><div class="board" id="board"></div></div><div class="panel"><div id="step"></div></div></section></div>`);requestAnimationFrame(res)});
const G=GAME[id],step=G.play(o.seed||1+Math.floor(Math.random()*400),1+lv)[0];if(id==='3-4'){step.q='모든 문을 한 번씩만 지나 밖으로 나가 보세요.';step.win='모든 문을 한 번씩 지나 밖으로 나왔어요!'}step.q=step.q.replace(/ [^.]*별을 받아요\./,'');
let miss=0,lock=false,done,tries=0,tip=0;const box=$('#step'),end=new Promise(r=>done=r),q=s=>$(s,box);
/* 새 놀이의 도움말은 녹음이 있으면 열쇠 로봇이 읽어 준다 */const heard=t=>{if(id[0]==='q'&&t)talk([t],'key')};const note=t=>{const n=q('#note');if(n){n.innerHTML=t;tell(n.textContent);heard(n.textContent)}},wrong=t=>{if(lock)return;miss++;snd('tick');note(t||step.tips&&step.tips[Math.min(miss,step.tips.length)-1]||'다시 한번 살펴볼까요?');/* 두 번 틀리면 풀이를 볼 수 있다 */if(miss>1&&step.after&&step.num1!==0&&!q('#bds')){const b=document.createElement('button');b.type='button';b.className='btn line sm ctl';b.id='bds';b.textContent='풀이 보기';b.onclick=show;q('.end').prepend(b)}};
const finish=()=>{$$('.ctl',box).forEach(e=>e.remove());const b=document.createElement('button');b.type='button';b.className='btn';b.id='bdok';b.textContent=o.done||'다시 길로';b.onclick=()=>{snd('tap');done(miss)};if(o.stop){const c=document.createElement('button');c.type='button';c.className='btn line sm';c.id='bdq';c.textContent=o.stop;c.onclick=()=>{snd('tap');o.quit=1;done(miss)};q('.end').append(c)}q('.end').append(b);b.focus({preventScroll:true})};
const run=async seen=>{if(step.after)try{await step.after(B2,{seen})}catch(e){console.warn(e)}};
const good=async(v,k)=>{if(lock)return;lock=true;snd('ok');burst($('#board'));$$('.ctl',box).forEach(e=>e.remove());note(typeof step.win==='function'?step.win(v,k):step.win||'맞았어요!');if(o.won)o.won(miss);await run(0);finish()};
const show=async()=>{if(lock)return;lock=true;o.seen=1;snd('tap');$$('.ctl',box).forEach(e=>e.remove());note(step.seen||'그림에 쓰면서 풀어 볼게요.');if(o.won)o.won(miss);await run(1);finish()};
const ctx={g:{good,wrong:t=>wrong(t),note:t=>lock||note(t),poke:s=>ctx.poke(s)},good,wrong,note:t=>lock||note(t),get lock(){return lock},poke(s){if(!lock&&step.poke&&step.poke(s))good()},dead(k){note(`${k} 버튼은 고장 났어요. 다른 숫자로 만들어 봐요.`)},count(){},solved(n){good(n)},equal(k,v,n){if(lock||!step.eq)return;tries++;const t=step.eq(k,v,n,tries);t?wrong(t):good(v,k)},trace:{no(){snd('dead');note('바로 이어진 곳으로만 갈 수 있어요.')},move(left,stuck){if(stuck&&left)note(`더 갈 선이 없어요. 선 ${left}개가 남았어요.`);else if(!left)good()},count(){}},door:{say:t=>note(t),state(left,stuck,at){if(!at)return note('출발할 방을 골라요.');note(stuck&&left?`더 갈 문이 없어요. 문이 ${left}개 남았어요. 한 칸 뒤로 가 볼까요?`:`남은 문 ${left}개`)},out(){setTimeout(()=>good(),calm()?50:1200)}}};
const numpad=step.kind==='num'?`<div class="ctl num"><div class="av"><output id="ans" aria-label="쓴 답"></output>${step.u?`<span>${step.u}</span>`:''}</div><div class="nk">${[1,2,3,4,5,6,7,8,9,0].map(n=>`<button type="button" data-n="${n}">${n}</button>`).join('')}<button type="button" data-n="x" class="w">지우기</button><button type="button" data-n="ok" class="w go">확인</button></div></div>`:'';
box.innerHTML=`<div class="ask0"><p class="src">${o.head||'새로 만든 문제'}</p><p class="q">${step.q}${step.sub?`<small>${step.sub}</small>`:''}</p>${step.big?`<p class="big1">${step.big}</p>`:''}</div>${numpad}${step.picks?`<div class="ctl picks ${step.picks.length>5?'wd':''}">${step.picks.map((p,i)=>`<button type="button" data-p0="${i}">${p}</button>`).join('')}</div>`:''}<div class="guide">${pic('key','hi')}<p id="note">${step.say||{'2-1':'누른 차례대로 계산해요. 마지막에 =를 눌러요.','3-4':'출발할 방을 골라요.'}[id]||(step.kind==='num'?'천천히 생각해 보고 답을 눌러요.':'')}</p></div><div class="end acts mbx">${step.steps?'<button type="button" class="btn line sm ctl" id="undo">한 칸 뒤로</button><button type="button" class="btn line sm ctl" id="again">처음부터</button>':''}${step.check?`<button type="button" class="btn sm ctl" id="bdc">${step.check===1?'다 했어요':step.check}</button>`:''}${step.tips?'<button type="button" class="btn line sm ctl" id="bdh">힌트</button>':''}<button type="button" class="btn line sm ctl" id="bdx">그만하기</button></div>`;
if(id[0]==='q'&&window.VOICE&&location.protocol!=='file:')pack('mini');heard(step.say);const B2=G.board($('#board'),ctx);TALE.bd={id,step,B:B2,good,get lock(){return lock}};try{step.go&&step.go(B2)}catch(e){console.warn(e)}snug($('.panel',$('.tbd')));
$$('[data-p0]',box).forEach(b=>b.onclick=()=>{if(+b.dataset.p0===step.a)good();else{b.disabled=true;wrong()}});
if(numpad){let v='';const A=q('#ans'),key=n=>{if(lock)return;if(n==='x'){v=v.slice(0,-1);snd('tick')}else if(n==='ok'){if(!v)return note('답을 눌러 써 보세요.');if(+v===step.a)return good(+v);v='';A.textContent='';return wrong(step.near&&step.near(+v))}else{if(v.length>3)return;v=v==='0'?''+n:v+n;snd('tap')}A.textContent=v};$$('.nk button',box).forEach(b=>b.onclick=()=>key(b.dataset.n));const kd=e=>{if(!box.isConnected)return removeEventListener('keydown',kd);if(/^\d$/.test(e.key))key(e.key);else if(e.key==='Backspace')key('x');else if(e.key==='Enter'&&v&&!e.target.closest('button')){key('ok')}};addEventListener('keydown',kd)}
const on=(s,f)=>{const e=q(s);if(e)e.onclick=f};on('#undo',()=>{B2.undo();snd('tick')});on('#again',()=>{B2.reset();snd('tick')});on('#bdc',()=>{if(!lock)B2.check()});on('#bdh',()=>{if(lock)return;snd('tap');const i=tip++%step.tips.length;note(step.tips[i]);if(step.hint)step.hint(B2,i)});on('#bdx',()=>{snd('tap');done(-1)});
const r=await end;TALE.bd=null;try{B2.close()}catch(e){}card('');return r};
