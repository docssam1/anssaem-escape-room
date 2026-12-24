/* 숫자·글자 뒤에 붙는 조사: josa(2,'이','가') → 2가 */
const josa=(v,a,b)=>{const c=String(v).slice(-1),n='0136780LMNR'.includes(c),k=c.charCodeAt(0),h=k>=0xac00&&k<0xd7a4&&(k-0xac00)%28>0;const on=n||h;return v+(a==='으로'&&(/[178L]/.test(c)||(h&&(k-0xac00)%28===8))?b:on?a:b)};
/* 쌓기나무와 계산기의 문제 엔진. 화면과 학습지가 함께 쓰고, engine.test.cjs로 검산한다.
   쌓기나무 g[앞에서 몇째 줄][왼쪽에서 몇째 칸]=층수. 앞은 왼쪽 아래, 옆은 오른쪽 아래(책 18쪽과 같다). */
const R0=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const CUBES={idea:[[2,0,0],[3,1,1],[1,0,0]],book:[[1,2,1,1],[2,3,2,0]],
hint:[{g:[[1,1],[2,3]],a:7},{g:[[1,0],[1,1],[1,3]],a:7},{g:[[2,1,0],[3,2,1],[3,3,1]],a:16},{g:[[2,0,0,0],[3,1,2,2]],a:10}],
build:[[2,1,0],[0,3,2],[1,2,0]]}; // 책 20쪽 Q2: 위 [1,1,0],[0,1,1],[1,1,0], 앞 2,3,2, 옆 2,3,2 를 만족하는 한 가지
const total=g=>g.flat().reduce((a,b)=>a+b,0),layer=(g,k)=>g.flat().filter(h=>h>k).length,tallest=g=>Math.max(...g.flat());
const side=g=>Math.max(g.length,g[0].length,tallest(g)),need=g=>side(g)**3-total(g);
const views=g=>({top:g.map(r=>r.map(h=>h?1:0)),front:g[0].map((_,x)=>Math.max(...g.map(r=>r[x]))),right:g.map(r=>Math.max(...r))});
const sameViews=(a,b)=>JSON.stringify(views(a))===JSON.stringify(views(b));
/* 뒤에 숨은 기둥이 없게: 뒤로 갈수록, 왼쪽으로 갈수록 같거나 높다 */
function heap(seed,w,d,max){const r=R0(seed);for(let t=0;t<9999;t++){const g=[];for(let y=0;y<d;y++){g[y]=[];for(let x=0;x<w;x++)g[y][x]=Math.floor(r()*(max+1))}
for(let y=0;y<d;y++)g[y].sort((a,b)=>b-a);for(let x=0;x<w;x++){const c=g.map(q=>q[x]).sort((a,b)=>a-b);c.forEach((h,y)=>g[y][x]=h)}
if(g[d-1][w-1]&&g[0][0]&&tallest(g)===max&&total(g)>w*d&&g.flat().some(h=>h!==g[0][0]))return g}return null}
/* 세 방향 모양이 같은 것 가운데 가장 적은 개수와 가장 많은 개수 */
function range(v){const c=[];v.top.forEach((r,y)=>r.forEach((b,x)=>b&&c.push([y,x])));let lo=1e9;const g=v.top.map(r=>r.map(()=>0));const cap=([y,x])=>Math.min(v.front[x],v.right[y]);const H=g.map(r=>r.slice());c.forEach(p=>H[p[0]][p[1]]=cap(p));const hi=total(H);let L;
(function go(i,s){if(s+c.length-i>=lo)return;if(i===c.length){const w=views(g);if(''+w.front===''+v.front&&''+w.right===''+v.right){lo=s;L=g.map(r=>r.slice())}return}const[y,x]=c[i];for(let h=1;h<=cap(c[i]);h++){g[y][x]=h;go(i+1,s+h)}g[y][x]=0})(0,0);return{lo,hi,L,H}}
function buildPuzzle(seed,n=3){const r=R0(seed*7+3);for(let t=0;t<999;t++){const g=[];for(let y=0;y<n;y++){g[y]=[];for(let x=0;x<n;x++)g[y][x]=r()<.32?0:1+Math.floor(r()*3)}const v=views(g);if(v.front.every(Boolean)&&v.right.every(Boolean)&&tallest(g)>1&&linked(g))return g}}
function linked(g){const s=[];g.forEach((r,y)=>r.forEach((h,x)=>h&&s.push(y+','+x)));const q=[s[0]],seen=new Set(q);while(q.length){const[y,x]=q.pop().split(',').map(Number);[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>{const k=(y+a)+','+(x+b);if(s.includes(k)&&!seen.has(k)){seen.add(k);q.push(k)}})}return seen.size===s.length}
/* 책과 같은 눈높이의 겨냥도. 뒤에서부터 불투명한 면을 덮어 그린다. */
function isoSVG(g,o={}){const u=20,H=22,q=[],P=(x,y,z)=>[(x+y)*u,(x-y)*u/2-z*H],f=(pts,c)=>q.push([pts,c]);const D=g.length,W=g[0].length;
for(let y=D-1;y>=0;y--)for(let x=0;x<W;x++)for(let z=0;z<g[y][x];z++){f([P(x,y,z+1),P(x+1,y,z+1),P(x+1,y+1,z+1),P(x,y+1,z+1)],'t');f([P(x,y,z),P(x+1,y,z),P(x+1,y,z+1),P(x,y,z+1)],'f');f([P(x+1,y,z),P(x+1,y+1,z),P(x+1,y+1,z+1),P(x+1,y,z+1)],'s')}
const all=q.flatMap(a=>a[0]),X=all.map(a=>a[0]),Y=all.map(a=>a[1]),x0=Math.min(...X)-3,y0=Math.min(...Y)-3,w=Math.max(...X)-x0+3,h=Math.max(...Y)-y0+3;const C=o.ink?{t:'#fff',f:'#fff',s:'#fff'}:{t:'#b9daf4',f:'#d4e8f8',s:'#8ac3e6'};
return `<svg viewBox="${x0} ${y0} ${w} ${h}" role="img" aria-label="쌓기나무 모양">${q.map(([p,c])=>`<polygon points="${p.map(a=>a.join()).join(' ')}" fill="${C[c]}" stroke="${o.ink?'#111':'#0090d8'}" stroke-width="1.5" stroke-linejoin="round"/>`).join('')}${o.nums?g.flatMap((r,y)=>r.map((h,x)=>{if(!h)return'';const[a,b]=P(x+.5,y+.5,h);return`<text class="hn" x="${a}" y="${b+4.6}">${h}</text>`})).join(''):''}</svg>`}
/* 바탕그림: 위에서 본 모양의 각 칸에 그 자리에 쌓은 수를 쓴다(책 20, 21쪽). 뒷줄이 위, 앞이 아래 */
const planSVG=(g,nums)=>{const H=g.length,W=g[0].length;return`<svg class="plan0" viewBox="-1 -1 ${W*20+2} ${H*20+14}" role="img" aria-label="바탕그림">${g.flatMap((r,y)=>r.map((h,x)=>h?`<rect x="${x*20}" y="${(H-1-y)*20}" width="20" height="20"/>${nums?`<text class="hn" x="${x*20+10}" y="${(H-1-y)*20+14.6}">${h}</text>`:''}`:'')).join('')}<text class="fr" x="${W*10}" y="${H*20+10}">앞</text></svg>`};
/* 위에서 본 모양은 뒷줄이 위로 가게 그린다 */
function viewSVG(kind,v,o={}){const c=o.c||{top:'#b9daf4',front:'#d4e8f8',right:'#8ac3e6'}[kind],cells=[];let W,H;if(kind==='top'){H=v.top.length;W=v.top[0].length;v.top.forEach((r,y)=>r.forEach((b,x)=>b&&cells.push([x,H-1-y])))}else{const a=v[kind];W=a.length;H=o.h||Math.max(...v.front);a.forEach((h,x)=>{for(let k=0;k<h;k++)cells.push([x,H-1-k])})}
return `<svg viewBox="-1 -1 ${W*20+2} ${H*20+2}" role="img" aria-label="${{top:'위',front:'앞',right:'옆'}[kind]}에서 본 모양">${cells.map(([x,y])=>`<rect x="${x*20}" y="${y*20}" width="20" height="20" fill="${o.ink?'#fff':c}" stroke="${o.ink?'#111':'#0090d8'}" stroke-width="1.4"/>`).join('')}</svg>`}

/* 계산기: 누른 차례대로 계산한다. 마지막 = 까지 한 번으로 센다(책 53쪽의 23회와 같은 셈). */
const OPS={'+':(a,b)=>a+b,'-':(a,b)=>a-b,'*':(a,b)=>a*b,'/':(a,b)=>b?a/b:NaN};
function runKeys(keys){let v=null,op=null,cur='';for(const k of keys){if(/\d/.test(k))cur+=k;else{if(cur!==''){v=op?OPS[op](v,+cur):+cur;cur=''}op=k==='='?null:k}}return cur!==''?(op?OPS[op](v,+cur):+cur):v}
/* 고장 난 숫자를 쓰지 않고 목표 수를 만드는 가장 짧은 누름. 0~9999의 수를 거치는 덧셈, 뺄셈, 곱셈 안에서 찾는다. */
function shortest(target,broken,max=9){const ok=n=>![...String(n)].some(c=>broken.includes(+c)),num=[[],[],[],[],[]];for(let n=0;n<10000;n++)if(ok(n))num[String(n).length].push(n);
const from=new Map(),layers=[[]];for(let c=1;c<=max;c++){const L=layers[c]=[];const add=(v,p)=>{if(v>=0&&v<10000&&!from.has(v)){from.set(v,p);L.push(v)}};if(c<=4)num[c].forEach(n=>add(n,[null,'',n]));
for(let d=1;d<=3;d++){const prev=layers[c-1-d];if(!prev)continue;for(const v of prev)for(const n of num[d]){add(v+n,[v,'+',n]);add(v-n,[v,'-',n]);if(n>1)add(v*n,[v,'*',n])}}
if(from.has(target)){const seq=[];let t=target;while(t!==null){const[p,o,n]=from.get(t);seq.unshift(o,String(n));t=p}const s=seq.join('').split('');return{keys:s,n:s.length+1}}}return null}
const CALC={book:{broken:[3,5,7],text:'753＋9×537－735',target:4851,par:23,way:'601-64*9+801-48-801+66'},
hint:[{b:[7],t:'12＋77',v:89,way:'12+80-3'},{b:[7],t:'74－27',v:47,way:'80-6-30+3'},{b:[7],t:'7×9',v:63,way:'10-3*9'},{b:[7],t:'5×7',v:35,way:'10-3*5'},{b:[3,5],t:'12＋53',v:65,way:'12+60-7'},{b:[3,5],t:'100－35',v:65,way:'100-41+6'},{b:[3,5],t:'135×8',v:1080,way:'141-6*8'},{b:[3,5],t:'253＋6×35',v:463,way:'29+6*6+260-7'}]};
function calcPuzzle(seed,hard){const r=R0(seed*13+5),pick=(a,b)=>a+Math.floor(r()*(b-a+1));for(let t=0;t<200;t++){const n=hard?pick(3,4):pick(2,4),b=hard===2?[3,5,7]:[];while(b.length<n&&hard!==2){const x=pick(1,9);if(!b.includes(x))b.push(x)}if(0)while(b.length<n){const x=pick(1,9);if(!b.includes(x))b.push(x)}b.sort();
if(!hard){const v=pick(11,99);if([...String(v)].some(c=>b.includes(+c))){const s=shortest(v,b);if(s)return{b,v,t:String(v),par:s.n,way:s.keys.join('')}}continue}
const A=pick(110,999),B=pick(12,99),k=pick(0,2),m=pick(2,9),[t,v]=k===0?[`${A}＋${B}`,A+B]:k===1?[`${A}－${B}`,A-B]:[`${A}×${m}`,A*m];if(v>9999||![...t].some(c=>b.includes(+c))||![...String(v)].some(c=>b.includes(+c)))continue;const s=shortest(v,b);if(s)return{b,v,t,par:s.n,way:s.keys.join('')}}return null}
const pretty=w=>w.replace(/\+/g,'＋').replace(/-/g,'－').replace(/\*/g,'×').replace(/\//g,'÷');
if(typeof module!=='undefined')module.exports={CUBES,total,layer,tallest,side,need,views,sameViews,heap,range,buildPuzzle,CALC,runKeys,shortest,calcPuzzle};

/* 한붓그리기 도형: 점 6~8개를 이웃한 점끼리 잇는다. 홀수점은 s에 따라 0, 2, 4개가 돌아가며 나온다. */
const lines=(F,k)=>F.e.filter(e=>e[0]==k||e[1]==k).length,oddsOf=F=>Object.keys(F.p).filter(k=>lines(F,k)%2);
function oddFig(s,want=[0,2,4][s%3]){for(let t=0;t<4000;t++){const r=R0(s*7919+t*131+17),pick=a=>a.map(x=>[r(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),cells=pick([0,1,2,3,4,5,6,7,8]).slice(0,6+Math.floor(r()*3)).sort((a,b)=>a-b),P={};cells.forEach((c,i)=>P[i+1]=[[30,120,210][c%3],[16,106,196][Math.floor(c/3)]]);
const all=[];cells.forEach((a,i)=>cells.forEach((b,j)=>{if(j>i&&Math.abs(a%3-b%3)<2&&Math.abs(Math.floor(a/3)-Math.floor(b/3))<2)all.push([i+1,j+1,a,b])}));const E=[],n=cells.length+1+Math.floor(r()*3),X=(p,q)=>{const d=o=>Math.abs(o[2]%3-o[3]%3)===1&&Math.abs(Math.floor(o[2]/3)-Math.floor(o[3]/3))===1,k=o=>[Math.min(o[2]%3,o[3]%3),Math.min(Math.floor(o[2]/3),Math.floor(o[3]/3))]+'';return d(p)&&d(q)&&k(p)===k(q)};
for(const c of pick(all)){if(E.length>=n)break;if(!E.some(q=>X(c,q)))E.push(c)}const F={w:240,h:210,gen:1,p:P,e:E.map(q=>q.slice(0,2))};if(Object.keys(P).some(k=>lines(F,k)<2))continue;const see=new Set([1]),q=[1];while(q.length){const v=q.pop();F.e.forEach(([a,b])=>{const w=a==v?b:b==v?a:0;if(w&&!see.has(w)){see.add(w);q.push(w)}})}if(see.size===cells.length&&oddsOf(F).length===want)return{...F,odd:want,ok:want<3?1:0}}return null}
/* 종이와 개념 그림에 쓰는 도형. num: 점마다 모인 선의 수를 적는다 */
const lineSVG=(F,num)=>`<svg class="lf" viewBox="-26 -22 ${F.w+52} ${F.h+44}" role="img" aria-label="점과 선으로 된 도형">${F.e.map(e=>{const a=F.p[e[0]],b=F.p[e[1]];return`<path d="${e[2]==='arc'?`M${a}A92 92 0 0 1 ${b}`:`M${a}L${b}`}"/>`}).join('')}${Object.entries(F.p).map(([k,[x,y]])=>{const n=lines(F,k);if(!num)return`<circle cx="${x}" cy="${y}" r="7"/>`;
/* 숫자는 그 점에 모인 선에서 가장 먼 쪽에 적는다 */
const at=F.e.filter(q=>q[0]==k||q[1]==k).map(q=>{const[u,v]=F.p[q[0]==k?q[1]:q[0]];return Math.atan2(v-y,u-x)}),gap=t=>Math.min(...at.map(o=>Math.abs(Math.atan2(Math.sin(t-o),Math.cos(t-o)))));let best=0;for(let i=1;i<24;i++)if(gap(i*Math.PI/12)>gap(best)+1e-6)best=i*Math.PI/12;const r=gap(best)<.6?30:21;
return`<circle class="${n%2?'o':''}" cx="${x}" cy="${y}" r="7"/><text x="${(x+Math.cos(best)*r).toFixed(1)}" y="${(y+Math.sin(best)*r+6.5).toFixed(1)}" text-anchor="middle">${n}</text>`}).join('')}</svg>`;
