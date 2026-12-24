/* 미션 1-5, 1-8, 1-9의 놀이판과 단계. 놀이판은 가로 400, 세로 300칸 무대에 SVG 한 장으로 그리고, 조각은 characters/boards-c.js의 그림을 쓴다. */
(()=>{
const img=(k,x,y,w,h,more='')=>`<image href="board/c-${k}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none" ${more}/>`;
const peg=(c,x,y,d)=>img('peg'+c,x-d/2,y-d/2,d,d,'class="c-lift"');
const tx=(x,y,t,c='',z=15,more='')=>`<text class="c-t ${c}" x="${x}" y="${y}" font-size="${z}" ${more}>${t}</text>`;
const pt=a=>a.map(v=>v.map(q=>+q.toFixed(1)).join()).join(' ');
/* 모서리를 둥글린 다각형 */
const round=(P,r)=>{const n=P.length,at=(a,b)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.min(.45,r/d);return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]};return P.map((p,i)=>`${i?'L':'M'}${pt([at(p,P[(i+n-1)%n])])}Q${pt([p])} ${pt([at(p,P[(i+1)%n])])}`).join('')+'Z'};
/* 무대와 SVG 한 장, 아래 단추 자리 */
/* 눈의 패인 속: 왼쪽 위는 그늘지고 오른쪽 아래는 빛을 받는다 */
const PIT='<defs><radialGradient id="c-pit" cx=".66" cy=".7" r=".82"><stop offset="0" stop-color="#33465a"/><stop offset=".55" stop-color="#172230"/><stop offset="1" stop-color="#05080c"/></radialGradient></defs>';
const frame=(el,bg='desk')=>{const st=stage(el,bg);st.stg.innerHTML='<svg class="c-s" viewBox="0 0 400 300"></svg><div class="c-ui"></div>';return{st,svg:$('.c-s',st.stg),ui:$('.c-ui',st.stg)}};
const xy=(svg,e)=>{const r=svg.getBoundingClientRect();return[(e.clientX-r.left)/r.width*400,(e.clientY-r.top)/r.height*300]};
const btn=(k,t,cls='')=>`<button type="button" class="n-b ${cls}" data-c="${k}">${t}</button>`;

/* ================= 1-5 주사위 ================= */
const DOT=(v,alt)=>{const a=.25,b=.75,m=.5;if(v===6){const P=[[.27,.21],[.27,.5],[.27,.79],[.73,.21],[.73,.5],[.73,.79]];return alt?P.map(([x,y])=>[y,x]):P}const two=alt?[[a,b],[b,a]]:[[a,a],[b,b]];return{1:[[m,m]],2:two,3:[...two,[m,m]],4:[[a,a],[b,b],[a,b],[b,a]],5:[[a,a],[b,b],[a,b],[b,a],[m,m]]}[v]||[]};
/* 면 하나의 눈. O 시작점, U 가로 방향, V 세로 방향. v는 수 또는 [수,대각선 바꿈] */
const pips=(O,U,V,v)=>{if(!v)return'';const[n,alt]=[].concat(v);return`<g transform="matrix(${[...U,...V,...O].map(q=>+q.toFixed(2))})">${DOT(n,alt).map(([x,y])=>`<circle class="c-rimlight" cx="${x+.013}" cy="${y+.017}" r=".087"/><circle cx="${x}" cy="${y}" r=".085" fill="url(#c-pit)"/>`).join('')}</g>`};
/* 겨냥도: 앞면 왼쪽 위가 (x,y), 한 변 s. 뒤로 (.5s,-.4s). 보이는 모서리는 실선, 숨은 모서리는 점선 */
const die=(x,y,s,d={},o={})=>{const dx=.5*s,dy=.4*s,A=[x,y],B=[x+s,y],C=[x+s,y+s],D=[x,y+s],up=p=>[p[0]+dx,p[1]-dy],r=s*.09;
return`<g class="c-die">${img('die',x-.04*s,y-.44*s,1.66*s,1.56*s)}${[[A,B,C,D],[A,up(A),up(B),B],[B,up(B),up(C),C]].map(f=>`<path class="c-edge" d="${round(f,r)}"/>`).join('')}<path class="c-hide" d="M${pt([D])}L${pt([up(D)])}L${pt([up(A)])}M${pt([up(D)])}L${pt([up(C)])}"/>${pips(A,[s,0],[0,s],d.f)}${pips(up(A),[s,0],[-dx,dy],d.t)}${pips(B,[dx,-dy],[0,s],d.r)}${o.rl?tx(x+s+dx/2,y+s/2-dy/2+6,o.rl,'mark',18):''}</g>`};
/* 펼친 면 한 장 */
const card=(x,y,s,v,lab='')=>`${img('tileb',x,y,s,s,'class="c-lift"')}<rect class="c-card" x="${x}" y="${y}" width="${s}" height="${s}" rx="${s*.12}"/>${pips([x,y],[s,0],[0,s],v)}${lab?tx(x+s/2,v?y-6:y+s/2+6,lab,'mark',18):''}`;
/* 주사위 굴리기: 위로, 옆으로 돌리기, 오른쪽으로 */
const n1=v=>[].concat(v)[0];
const ROLL={up:d=>({f:7-d.t,t:d.f,r:d.r}),turn:d=>({f:d.r,t:d.t,r:7-d.f}),side:d=>({f:d.f,t:7-d.r,r:d.t})};
const ALL=(()=>{const o=[],seen=new Set(),q=[{f:6,t:5,r:3}];while(q.length){const d=q.pop(),k=''+d.f+d.t+d.r;if(seen.has(k))continue;seen.add(k);o.push(d);q.push(ROLL.up(d),ROLL.turn(d))}return o})();
/* 책 22쪽 전개도: [칸, 줄, 눈] */
const NET=[[1,0,5],[0,1,4],[1,1,6],[2,1,3],[3,1,1],[1,2,2]];
/* 책 24쪽 Q1의 다섯 주사위와 Q2의 세 주사위 */
const FIVE=[{f:6,t:4,r:5},{f:3,t:5,r:1},{f:[2,1],t:3,r:1},{f:4,t:5,r:1},{f:1,t:[3,1],r:5}],Q2=[{f:6,t:3},{f:3,t:1},{f:1,t:3,r:2}];
const CIRC='①②③④⑤';

/* 새 문제의 쌓은 모양: 칸은 [가로 자리, 높이]. 맞닿은 쪽 L R U D, 마주 보는 두 쪽이 함께 가려지면 짝(pair), 나머지는 홀(one) */
const DIR={L:[-1,0],R:[1,0],U:[0,1],D:[0,-1]};
const faceInfo=cells=>cells.map(([c,r])=>{const has=k=>cells.some(q=>q[0]===c+DIR[k][0]&&q[1]===r+DIR[k][1]),hid=[...'LRUD'].filter(has),pair=['LR','UD'].filter(a=>has(a[0])&&has(a[1])),one=hid.filter(k=>!pair.some(a=>a.includes(k)));return{hid,pair:pair.length,one}});
/* 쌓은 모양의 자리. p=0 붙임, 1 떼어 놓고 왼쪽으로(오른쪽에 식 자리) */
const shapeLay=(cells,p)=>{const C=Math.max(...cells.map(q=>q[0])),R=Math.max(...cells.map(q=>q[1])),s0=Math.min(62,250/(R+1.4),330/(C+1.5)),s1=Math.min(s0,240/(R*1.9+1.4),240/(C*1.9+1.5)),z=s0+(s1-s0)*p,k=1+.9*p,w=(C*k+1.5)*z,h=(R*k+1.4)*z,x=200-55*p-w/2,y=150+h/2-z;return{z,at:([c,r])=>[x+c*k*z,y-r*k*z]}};
const chip=(x,y,t)=>`<circle class="c-chip" cx="${x}" cy="${y}" r="9.5"/>`+tx(x,y+4.8,t,'chip',14);
function diceBoard(el,g){let st,svg,ui,S,V,miss,ready;const api={};
/* 이어 붙인 주사위의 자리. p=0 붙임, 1 떼어 놓음 */
const row=()=>{const n=S.n,s=V.p?Math.min(S.s,370/(1.5+(n-1)*2.3)*((n>3)?1.25:1)):S.s,sj=S.s+((n>3||S.n===3)?0:0),a=S.s,b=Math.min(S.s,n>3?350/(n*1.75):60),z=a+(b-a)*V.p,w0=(n-1)*a*1.08+a*1.5,gap=a*1.08+((n>3?b*1.72:b*2.3)-a*1.08)*V.p,w=(n-1)*gap+z*1.5,x=200-w/2,y=S.y??130;return{z,gap,x,y}};
const draw=()=>{if(!svg)return;let h='';
if(S.k==='row'){const{z,gap,x,y}=row();for(let i=0;i<S.n;i++){const X=x+i*gap,d={...(S.D?S.D[i]:{})};if(V.r&&V.r[i]!==undefined)d.r=V.r[i];h+=die(X,y,z,d,{rl:V.p>.9&&V.lab&&V.lab.r[i]&&!d.r?V.lab.r[i]:''});if(V.p>.9&&V.lab&&V.lab.r[i]&&d.r)h+=tx(X+z*1.3,y-z*.45,V.lab.r[i],'mark',18);
 if(V.p>.9&&V.lab&&V.lab.l[i]){const c=z*.56,cx=X-c-z*.12,cy=y+z*.5-c/2;h+=card(cx,cy,c,V.l&&V.l[i],V.lab.l[i])}
 if(V.sum&&V.sum[i])h+=tx(X+z*.6,y+z+24,V.sum[i],'num',17)}
 if(V.seven)h+=V.seven.map(i=>{const X=x+i*gap;return tx(X+z*.5,y+z+24,'합 7','num',16)}).join('');
 if(V.flat){h+=Array.from({length:V.flat},(_,i)=>card(95+i*36,228,30,i+1)).join('')+tx(200,282,Array.from({length:V.flat},(_,i)=>i+1).join('＋')+'＝'+V.flat*(V.flat+1)/2,'num',17)}
 if(V.note)h+=tx(200,262,V.note,'num cap',19)}
else if(S.k==='shape'){const L=shapeLay(S.cells,V.p),F=faceInfo(S.cells),z=L.z;S.cells.map((c,i)=>i).sort((a,b)=>S.cells[a][1]-S.cells[b][1]||S.cells[a][0]-S.cells[b][0]).forEach(i=>h+=die(...L.at(S.cells[i]),z));
 let n=0;S.cells.forEach((c,i)=>{const[X,Y]=L.at(c),f=F[i],spot={L:[X-.2*z,Y+.5*z],R:[X+1.25*z,Y+.3*z],U:[X+.75*z,Y-.2*z],D:[X+.5*z,Y+z+.24*z]};
  if(V.sum>i)h+=tx(X+z*.5,Y+z*.5+6,'21','num',16);
  if(V.p>.9)f.hid.forEach(k=>{const one=f.one.includes(k);if(++n>(V.marks||0)||(V.pair&&!one))return;h+=chip(...spot[k],one&&V.val?V.val:'?')});
  if(V.p>.9&&V.pair&&f.pair)h+=tx(X+z*.5,Y+z*.5+5,Array(f.pair).fill(7).join('＋'),'num',15)});
 (V.lines||[]).forEach((t,i)=>h+=tx(322,96+i*30,t,'num',15))}
else if(S.k==='five'){const s=45;FIVE.forEach((d,i)=>{const x=9+i*79,y=S.y??100,t=V.turn[i]||0,q=t>=.5?{f:4,t:i===3?6:5,r:i===3?5:6}:d,k=Math.max(.04,Math.abs(Math.cos(t*Math.PI)));
 h+=tx(x+8,y-24,CIRC[i],'',19)+`<g transform="translate(${x+s*.75} 0) scale(${k} 1) translate(${-x-s*.75} 0)">${die(x,y,s,q)}</g>`+(V.hi===i?`<rect class="c-hi" x="${x-5}" y="${y-s*.4-6}" width="${s*1.5+10}" height="${s*1.4+12}" rx="9"/>`:'')})}
else if(S.k==='net'){const c=46,x0=170,y0=78;h+=die(30,130,62,{f:6,t:5,r:3});h+=NET.map(([i,j,v])=>{const x=x0+i*c,y=y0+j*c,P=V.pairs.findIndex(p=>p.includes(v));return`<g class="c-tap" data-v="${v}" role="button" tabindex="0" aria-label="눈 ${v}인 면">${img('tile'+(P>=0?'ygp'[P]:'b'),x,y,c,c,'class="c-lift"')}<rect class="c-face ${V.sel===v?'on':''}" x="${x}" y="${y}" width="${c}" height="${c}" rx="5"/>${pips([x,y],[c,0],[0,c],v)}</g>`}).join('');
 if(V.cnt)h+=tx(x0+2*c,y0+3*c+36,Array.from({length:V.cnt},(_,i)=>i+1).join('＋')+'＝'+V.cnt*(V.cnt+1)/2,'num',18)}
else if(S.k==='roll'){h+=die(150,92,86,V.d)}
else if(S.k==='play'){const s=52,X=[34,164,294],y=108;const join=V.join,x=join?[112,112+s*1.08,112+s*2.16]:X;V.D.forEach((d,i)=>{h+=die(x[i],y,s,d)});
 if(!join){h+=card(X[1]-34,y+12,28,0,'?')+card(X[2]-34,y+12,28,7-V.D[2].r,'㉣')+tx(X[0]+s+14,y-26,'㉠','mark',18)+tx(X[1]-20,y+56,'㉡','mark',16)+tx(X[1]+s+14,y-26,'㉢','mark',18)}
 h+=tx(200,36,`맞닿는 네 면의 눈의 합: ${S.T}`,'num',19);if(V.msg)h+=tx(200,206,V.msg,'num cap',17)}
svg.innerHTML=PIT+h;
if(S.k==='net')$$('.c-tap',svg).forEach(e=>{e.onclick=()=>netTap(+e.dataset.v);e.onkeydown=k=>{if(k.key==='Enter'||k.key===' '){k.preventDefault();netTap(+e.dataset.v)}}})};
const netTap=v=>{if(ready||S.count||V.pairs.some(p=>p.includes(v)))return;snd('tap');if(V.sel===v||!V.sel){V.sel=V.sel===v?0:v;return draw()}const a=V.sel;V.sel=0;if(a+v!==7){miss++;draw();return g.note('접었을 때 마주 보는 두 면이 아니에요. 다른 짝을 골라 볼까요?','think')}V.pairs.push([a,v]);snd('gem');draw();if(V.pairs.length===3){ready=api.ready=true;g.good(miss)}};
const bar=()=>{if(S.k==='roll'&&!S.fixed){ui.innerHTML=`<div class="n-btns" style="top:244px">${btn('up','위로 굴리기')}${btn('turn','옆으로 돌리기')}${btn('side','오른쪽으로 굴리기')}</div>`}
else if(S.k==='play'){ui.innerHTML=`<div class="n-btns" style="left:6px;right:auto;top:214px">${btn('0up','위로')}${btn('0turn','옆으로')}</div><div class="n-btns" style="left:auto;right:6px;top:214px">${btn('2up','위로')}${btn('2turn','옆으로')}</div><div class="n-btns" style="top:250px">${btn('glue','붙이기','go')}</div>`}else ui.innerHTML='';
$$('[data-c]',ui).forEach(b=>b.onclick=()=>press(b.dataset.c))};
let tm=0;
const press=k=>{if(ready||tm)return;if(S.k==='roll'){V.d=ROLL[k](V.d);snd('tick');draw();if([V.d.f,V.d.t,V.d.r].sort().join('')==='123'){ready=api.ready=true;g.good(0)}return}
if(k==='glue'){const s=V.D[0].r+7+7-V.D[2].r;V.join=1;V.msg=`${V.D[0].r}＋7＋${7-V.D[2].r}＝${s}`;snd('clack');draw();if(s===S.T){ready=api.ready=true;return g.good(miss)}miss++;g.wrong(`합이 ${josa(s,'이에요','예요')}. ${s<S.T?'더 커지게':'더 작아지게'} 다시 굴려 볼까요?`);tm=setTimeout(()=>{tm=0;if(!el.isConnected)return;V.join=0;V.msg='';draw()},calm()?300:1500);return}
const i=+k[0];V.D[i]=ROLL[k.slice(1)](V.D[i]);snd('tick');draw()};
return give(api,{ready:false,get S(){return S},get V(){return V},draw,
set(s){clearTimeout(tm);tm=0;S=s;miss=0;ready=api.ready=false;st&&st.stop();({st,svg,ui}=frame(el));V={p:0,sum:0,turn:[],pairs:[],sel:0,cnt:0,d:s.d&&{...s.d},D:s.k==='play'?s.D.map(d=>({...d})):null};bar();draw()},
anim(h,ms,f){return h.tween(ms,p=>{f(V,p);draw()})},
solve(){if(S.k==='net')[[6,1],[5,2],[4,3]].forEach(([a,b])=>{netTap(a);netTap(b)});else if(S.k==='roll')for(const d of ALL){if([d.f,d.t,d.r].sort().join('')==='123'){V.d=ROLL.turn(ROLL.turn(ROLL.turn(ROLL.turn(d))));draw();ready=api.ready=true;return g.good(0)}}
 else if(S.k==='play'){for(const a of ALL.filter(d=>chir(d)===chir(S.D[0])))for(const b of ALL.filter(d=>chir(d)===chir(S.D[2])))if(a.r-b.r===S.T-14){V.D[0]=a;V.D[2]=b;return press('glue')}}},
reset(){this.set(S)},close(){clearTimeout(tm);st&&st.stop()}})}
/* 눈이 도는 방향 */
const chir=d=>{const v=[n1(d.f),n1(d.t),n1(d.r)],m=v.map(x=>Math.min(x,7-x)),inv=(m[0]>m[1])+(m[0]>m[2])+(m[1]>m[2])+v.filter(x=>x>3).length;return inv%2?-1:1};

/* ================= 1-8 케이크 ================= */
let CID=0;
const cen=P=>{let a=0,x=0,y=0;P.forEach((p,i)=>{const q=P[(i+1)%P.length],c=p[0]*q[1]-q[0]*p[1];a+=c;x+=(p[0]+q[0])*c;y+=(p[1]+q[1])*c});return a?[x/(3*a),y/(3*a)]:P[0]};
const area=P=>Math.abs(P.reduce((t,p,i)=>{const q=P[(i+1)%P.length];return t+p[0]*q[1]-q[0]*p[1]},0))/2;
const inPoly=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[d,e]=P[j];if(b>y!==e>y&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
const SQ=[[0,0],[6,0],[6,6],[0,6]];
/* 새 문제의 케이크 윗면: 꼭짓점(0~6 칸)과 가운데. characters/boards-c.js의 그림과 같은 자리 */
const CAKE=(()=>{const h=3*Math.sqrt(3),y=(6-h)/2,R=3/Math.sin(2*Math.PI/5),cy=(6-R*(1+Math.cos(Math.PI/5)))/2+R;return{
3:{name:'정삼각형',P:[[3,y],[6,y+h],[0,y+h]],mid:[3,y+2*h/3],img:'cake3',loaf:'loaf3'},
4:{name:'정사각형',P:SQ,mid:[3,3],img:'cake',loaf:'loaf'},
5:{name:'정오각형',P:[0,1,2,3,4].map(k=>[3+R*Math.sin(2*Math.PI*k/5),cy-R*Math.cos(2*Math.PI*k/5)]),mid:[3,cy],img:'cake5',loaf:'loaf5'}}})();
/* 둘레를 한 변에 q칸씩 나눈 i번째 눈금 */
const unit=(P,q,i)=>{const n=P.length,j=((i%(n*q))+n*q)%(n*q),k=Math.floor(j/q),t=(j%q)/q,a=P[k],b=P[(k+1)%n];return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]};
/* 정사각형(0~6)이나 주어진 모양을 칼선으로 나눈 조각들. 끝이 어디에도 닿지 않는 선은 나누지 못한다 */
function faces(cuts,out0=SQ){const E=[...out0.map((p,i)=>[p,out0[(i+1)%out0.length]]),...cuts],key=p=>p.map(v=>Math.round(v*1e4)/1e4).join(),P={},adj={};
E.forEach(([a,b],i)=>{const d=[b[0]-a[0],b[1]-a[1]],L=d[0]*d[0]+d[1]*d[1];if(!L)return;const T=[0,1];E.forEach(([c,e],j)=>{if(i===j)return;const f=[e[0]-c[0],e[1]-c[1]],den=d[0]*f[1]-d[1]*f[0];if(Math.abs(den)>1e-9){const t=((c[0]-a[0])*f[1]-(c[1]-a[1])*f[0])/den,u=((c[0]-a[0])*d[1]-(c[1]-a[1])*d[0])/den;if(t>-1e-9&&t<1+1e-9&&u>-1e-9&&u<1+1e-9)T.push(Math.min(1,Math.max(0,t)))}else for(const q of[c,e])if(Math.abs((q[0]-a[0])*d[1]-(q[1]-a[1])*d[0])<1e-9){const t=((q[0]-a[0])*d[0]+(q[1]-a[1])*d[1])/L;if(t>0&&t<1)T.push(t)}});
T.sort((x,y)=>x-y);let prev=null;T.forEach(t=>{const p=[a[0]+d[0]*t,a[1]+d[1]*t],k=key(p);P[k]=p;adj[k]=adj[k]||new Set();if(prev&&prev!==k){adj[k].add(prev);adj[prev].add(k)}prev=k})});
for(let go=1;go;){go=0;for(const k in adj)if(adj[k].size===1){const[o]=adj[k];adj[o].delete(k);adj[k].clear();go=1}}
const ang=(a,b)=>Math.atan2(P[b][1]-P[a][1],P[b][0]-P[a][0]),used=new Set(),out=[];
for(const u in adj)for(const v of adj[u]){if(used.has(u+'>'+v))continue;let a=u,b=v;const f=[];while(!used.has(a+'>'+b)){used.add(a+'>'+b);f.push(P[a]);const back=ang(b,a),nx=[...adj[b]].sort((x,y)=>{const d=q=>{let t=back-ang(b,q);while(t<=1e-9)t+=2*Math.PI;return t};return d(x)-d(y)})[0];a=b;b=nx}
 if(f.reduce((t,p,i)=>{const q=f[(i+1)%f.length];return t+p[0]*q[1]-q[0]*p[1]},0)>1e-6)out.push(f)}
return out}
const BOOKCUT=[[[3,3],[6,0]],[[3,3],[0,2]],[[3,3],[4,6]]];
const SPLIT=[[[0,2],[0,0],[6,0],[3,3]],[[3,3],[6,0],[6,6],[4,6]],[[3,3],[4,6],[0,6],[0,2]]];
/* 책 36쪽 Q2의 삼각형: 밑변이 시작하는 칸, 꼭대기의 칸 */
const TRI=[[0,2],[5,5],[10,11],[15,21]];
const rimPt=(i,m)=>{const u=6/m,s=Math.floor(i/m),t=(i%m)*u;return[[t,0],[6,t],[6-t,6],[0,6-t]][s]};

function cakeBoard(el,g){let st,svg,ui,S,V,miss,ready,drag=null;const api={};
const Z=()=>S.Z||204,X=()=>S.x??200-Z()/2,Y=()=>S.y??48,u=()=>Z()/6,at=([a,b],o=[0,0])=>[X()+a*u()+o[0],Y()+b*u()+o[1]];
const piece=(P,o,cls='')=>{const id='cc'+(++CID),Q=P.map(p=>at(p));return`<g class="c-lift" transform="translate(${o[0].toFixed(1)} ${o[1].toFixed(1)})"><polygon class="c-side" points="${pt(Q.map(([a,b])=>[a+1,b+8]))}"/><polygon class="c-side up" points="${pt(Q.map(([a,b])=>[a+.5,b+4]))}"/><clipPath id="${id}"><polygon points="${pt(Q)}"/></clipPath>${img(S.img||'cake',X(),Y(),Z(),Z(),`clip-path="url(#${id})"`)}<polygon class="c-cut ${cls}" points="${pt(Q)}"/></g>`};
/* 칸 위에 얹는 색 판. 바깥 초콜릿 테두리는 가리지 않는다 */
const plate=(k,x,y,w)=>{const m=Z()*15/240+1,l=Math.max(x+2,X()+m),t=Math.max(y+2,Y()+m),r=Math.min(x+w-2,X()+Z()-m),b=Math.min(y+w-2,Y()+Z()-m);return img('tile'+'okg'[k-1],l,t,r-l,b-t,'class="c-lift c-plate"')};
const mid=()=>S.mid||[3,3],off=P=>{const c=cen(P);return[(c[0]-mid()[0])*u()*V.gap,(c[1]-mid()[1])*u()*V.gap]};
const draw=()=>{if(!svg)return;let h='';
if(S.k==='tri'){const c=17.4,x0=12,y0=108,P=(i,j)=>[x0+i*c,y0+j*c];h+=img('paper',0,y0-c-9,400,6*c,'class="c-lift"');for(let i=0;i<=22;i++)h+=`<path class="c-grid" d="M${x0+i*c-c*.25} ${y0-c}V${y0+4*c}"/>`;for(let j=0;j<=4;j++)h+=`<path class="c-grid" d="M${x0-c*.6} ${y0+j*c}H${x0+22*c}"/>`;h+=`<rect class="c-none" x="0" y="0" width="1" height="1"/>`;
 TRI.forEach(([b,a],i)=>{const Q=[P(b,3),P(b+4,3),P(a,0)],id='ct'+(++CID),xs=Q.map(q=>q[0]),lx=Math.min(...xs);h+=`<g class="c-lift"><polygon class="c-tside" points="${pt(Q.map(([x,y])=>[x+1.5,y+4]))}"/><clipPath id="${id}"><polygon points="${pt(Q)}"/></clipPath>${img('acryl',lx,y0,Math.max(...xs)-lx,3*c,`clip-path="url(#${id})"`)}<polygon class="c-tri" points="${pt(Q)}"/></g>`+tx(P((b*1+b+4+a)/3,0)[0],y0+2.55*c,'가나다라'[i],'tri',16)});
 if(V.mv!==undefined){const a=2+4*V.mv;h+=`<polygon class="c-tri ghost" points="${pt([P(0,3),P(4,3),P(a,0)])}"/>`}}
else{if(S.loaf)h+=img(S.loaf===1?'loaf':S.loaf,2,100,132,92.4)+'';
 if(S.k==='grid'){h+=piece([[0,0],[6,0],[6,6],[0,6]],[0,0]);for(let i=0;i<9;i++){const a=i%3*2,b=(i/3|0)*2,[x,y]=at([a,b]),w=2*u(),k=V.grp[i];h+=`<g class="c-tap" data-i="${i}" role="button" tabindex="0" aria-label="${i+1}번째 칸">${k?plate(k,x,y,w):''}<rect class="c-cell" x="${x}" y="${y}" width="${w}" height="${w}"/>${S.nums?tx(x+w/2,y+w/2+7,'①②③④⑤⑥⑦⑧⑨'[i],'',21):''}</g>`}
  h+=V.rim.map(i=>segLine(i)).join('');if(V.rim.length)h+=tx(X()+Z()/2,Y()+Z()+30,V.rim.length+'개','num',20);
  if(S.count)h+=Array.from({length:12},(_,i)=>{const[x,y]=mid12(i);return`<circle class="c-hit" data-s="${i}" cx="${x}" cy="${y}" r="17" role="button" tabindex="0" aria-label="둘레의 면 ${i+1}"/>`}).join('')}
 else{const P=V.cuts.length?faces(V.cuts,S.poly):[S.poly||SQ];/* 새 문제의 케이크는 위에 있는 조각부터 그려 옆면이 아래 조각을 덮지 않게 */if(S.poly)P.sort((a,b)=>cen(a)[1]-cen(b)[1]);h+=P.map((q,i)=>piece(q,off(q),V.hi===i?'hi':'')).join('');
  const inCut=([a,b])=>{const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],F=P.filter(q=>q.some((p,i)=>{const r=q[(i+1)%q.length],d=[r[0]-p[0],r[1]-p[1]],L=Math.hypot(...d);return Math.abs((m[0]-p[0])*d[1]-(m[1]-p[1])*d[0])/L<1e-3&&(m[0]-p[0])*d[0]+(m[1]-p[1])*d[1]>=0&&(m[0]-r[0])*d[0]+(m[1]-r[1])*d[1]<=0}));if(F.length)return null;return P.find(q=>inPoly(q,...m))||null};
  V.cuts.forEach(c=>{const f=inCut(c);if(f){const o=off(f);h+=`<path class="c-knife" d="M${pt([at(c[0],o)])}L${pt([at(c[1],o)])}"/>`}});
  if(V.grid9)h+=[2,4].map(v=>`<path class="c-dash" d="M${pt([at([v,0])])}L${pt([at([v,6])])}M${pt([at([0,v])])}L${pt([at([6,v])])}"/>`).join('');
  if(V.diag)h+=`<path class="c-dash blue" d="M${pt([at([0,0])])}L${pt([at([6*V.diag,6*V.diag])])}M${pt([at([6,0])])}L${pt([at([6-6*V.diag,6*V.diag])])}"/>`;
  if(V.ticks)h+=Array.from({length:V.ticks},(_,i)=>{const p=rimPt((i+1)%12,3),q=rimPt(i,3),o=off(P.find(f=>inPoly(f,(p[0]+q[0])/2*.98+.06,(p[1]+q[1])/2*.98+.06))||P[0]),[x,y]=at([(p[0]+q[0])/2,(p[1]+q[1])/2],o),n=[[0,-13],[13,0],[0,17],[-13,0]][i/3|0];return`<circle class="c-dot" cx="${at(q,o)[0]}" cy="${at(q,o)[1]}" r="3.6"/>`+tx(x+n[0],y+n[1]+1,i+1,'num',14)}).join('');
  if(V.tri){const q=SPLIT[V.tri-1],o=off(q),C=[3,3],T=[[[C,q[0],q[1]],[C,q[1],q[2]]],[[C,q[1],q[2]],[C,q[2],q[3]]],[[C,q[1],q[2]],[C,q[2],q[3]]]][V.tri-1];h+=T.map((t,i)=>`<polygon class="c-part p${i}" points="${pt(t.map(p=>at(p,o)))}"/>`).join('')}
  if(S.k==='rim'){const m=S.m;h+=Array.from({length:4*m},(_,i)=>{const p=rimPt(i,m),[x,y]=at(p);return V.gap?'':`<g class="c-tap" data-r="${i}" role="button" tabindex="0" aria-label="둘레의 점 ${i+1}"><circle class="c-hit" cx="${x}" cy="${y}" r="${Math.min(16,Z()/m/2)}"/>${peg(V.sel.includes(i)?'o':'k',x,y,11)}</g>`}).join('')+(V.gap?'':peg('k',...at([3,3]),11))}
  if(V.spoke)h+=S.poly.map(v=>`<path class="c-dash blue" d="M${pt([at(v)])}L${pt([at([v[0]+(S.mid[0]-v[0])*V.spoke,v[1]+(S.mid[1]-v[1])*V.spoke])])}"/>`).join('');
  if(V.split){const N=S.poly.length;for(let j=0;j<S.n;j++){const a=j*N,b=a+N,stop=[a];for(let i=a+1;i<b;i++)if(i%S.q===0)stop.push(i);stop.push(b);const o=off([S.mid,...stop.map(i=>unit(S.poly,S.q,i))]);for(let t=0;t+1<stop.length;t++){const T=[S.mid,unit(S.poly,S.q,stop[t]),unit(S.poly,S.q,stop[t+1])],[x,y]=at(cen(T),o);h+=`<polygon class="c-part p${j%3}" points="${pt(T.map(v=>at(v,o)))}"/>`+tx(x,y+5,stop[t+1]-stop[t],'num',14)}}}
  if(V.units)h+=Array.from({length:V.units},(_,i)=>{const a=unit(S.poly,S.q,i),k=Math.floor(i/S.q),v=S.poly[k],w=S.poly[(k+1)%S.poly.length],b=i%S.q===S.q-1?w:unit(S.poly,S.q,i+1),m=[(a[0]+b[0])/2,(a[1]+b[1])/2],L=Math.hypot(w[0]-v[0],w[1]-v[1]),o=off(P.find(f=>inPoly(f,m[0]+(S.mid[0]-m[0])*.02,m[1]+(S.mid[1]-m[1])*.02))||P[0]),[x,y]=at(m,o),[cx,cy]=at(a,o);return`<circle class="c-dot" cx="${cx}" cy="${cy}" r="2.6"/>`+tx(x+(w[1]-v[1])/L*11,y-(w[0]-v[0])/L*11+4,i+1,'num',11.5)}).join('');
  if(V.center){const[x,y]=at(mid());h+=`<circle class="c-dot blue" cx="${x}" cy="${y}" r="5.5"/>`}
  if(V.labels)h+=P.map((q,i)=>{const c=cen(q),[x,y]=at(c,off(q));return tx(x,y+5,V.labels[i]||'','num',15)}).join('')}}
if(V.bar){h+=V.bar.map((b,i)=>{const y=60+i*(V.bar.length>4?30:38);return tx(314,y+5,`${i+1}번 넓이 ${b[0]}`,'num',13)+tx(314,y+21,`초콜릿 ${b[1]}`,'num',13)}).join('')}
svg.innerHTML=h;
$$('[data-i]',svg).forEach(e=>e.onclick=()=>cell(+e.dataset.i));$$('[data-s]',svg).forEach(e=>e.onclick=()=>seg(+e.dataset.s));$$('[data-r]',svg).forEach(e=>e.onclick=()=>dot(+e.dataset.r))};
/* 3×3의 바깥 면 12개: 위, 오른쪽, 아래, 왼쪽 */
const mid12=i=>{const s=i/3|0,t=(i%3)*2+1;return at([[t,0],[6,t],[6-t,6],[0,6-t]][s])};
const segLine=i=>{const s=i/3|0,t=(i%3)*2,q=[[[t,0],[t+2,0]],[[6,t],[6,t+2]],[[6-t,6],[4-t,6]],[[0,6-t],[0,4-t]]][s];return`<path class="c-rim" d="M${pt([at(q[0])])}L${pt([at(q[1])])}"/>`};
const sides=i=>(i%3!==1)+((i/3|0)!==1);
const seg=i=>{if(V.rim.includes(i))V.rim=V.rim.filter(x=>x!==i);else V.rim.push(i);snd('tick');draw()};
const bar=()=>{if(S.k==='grid'&&S.group){ui.innerHTML=`<div class="n-btns" style="top:262px">${[1,2,3].map(k=>`<button type="button" class="n-b c-pal g${k} ${V.pen===k?'on':''}" data-c="${k}" aria-pressed="${V.pen===k}"><img src="board/c-tile${'okg'[k-1]}.webp" alt="">${['첫째','둘째','셋째'][k-1]} 사람</button>`).join('')}</div>`;$$('[data-c]',ui).forEach(b=>b.onclick=()=>{V.pen=+b.dataset.c;snd('tick');bar()})}
else if(S.k==='draw'){ui.innerHTML=`<div class="n-btns r" style="top:264px">${btn('x','선 지우기')}</div>`;$('[data-c]',ui).onclick=()=>{V.cuts=[];snd('tick');draw()}}
else if(S.k==='rim'){ui.innerHTML=`<div class="n-btns r" style="top:262px">${S.play?btn('w','저울에 올리기','go'):btn('ok','나누었어요','go')}</div>`;$('[data-c]',ui).onclick=()=>check()}else ui.innerHTML=''};
const cell=i=>{if(ready||!S.group)return;V.grp[i]=V.grp[i]===V.pen?0:V.pen;snd('tap');draw();if(V.grp.every(Boolean)){const G=[1,2,3].map(k=>V.grp.map((v,j)=>v===k?j:-1).filter(j=>j>=0));if(G.every(q=>q.length===3&&tot2(q.map(sides))===4)){ready=api.ready=true;return g.good(miss)}miss++;g.wrong(G.some(q=>q.length!==3)?'사람마다 받은 조각의 수가 달라요.':'사람마다 받은 초콜릿의 양이 달라요. 바깥 면을 견주어 보세요.')}};
const dot=i=>{if(ready||S.locked)return;V.bar=null;V.gap=0;V.sel=V.sel.includes(i)?V.sel.filter(x=>x!==i):[...V.sel,i];V.cuts=V.sel.map(k=>[[3,3],rimPt(k,S.m)]);snd('tap');draw()};
const amounts=()=>{const s=V.sel.slice().sort((a,b)=>a-b),m=S.m,n=4*m;return s.map((a,i)=>{const d=(s[(i+1)%s.length]-a+n)%n||n;return d})};
const check=()=>{if(ready)return;const d=amounts();if(d.length<2)return g.note('가운데에서 둘레의 점까지 칼선을 두 개 넘게 그어요.','think');
const P=faces(V.cuts),ch=d;if(S.play){V.gap=.14;draw();V.bar=P.map(q=>[+(area(q)/area([[0,0],[6,0],[6,6],[0,6]])*S.m*S.m).toFixed(2),+(q.reduce((t,p,i)=>{const r=q[(i+1)%q.length];return t+((p[0]===r[0]&&(p[0]===0||p[0]===6))||(p[1]===r[1]&&(p[1]===0||p[1]===6))?Math.hypot(r[0]-p[0],r[1]-p[1]):0)},0)*S.m/6).toFixed(2)+'칸']);draw()}
if(d.length===S.n&&d.every(x=>x===d[0])){ready=api.ready=true;if(!S.play){V.gap=.14;draw()}return g.good(miss)}
miss++;g.wrong(d.length!==S.n?`조각이 ${d.length}개예요. ${S.n}명에게 하나씩 돌아가야 해요.`:'조각마다 양이 달라요. 둘레의 칸을 세어 보세요.')};
/* 칼선 긋기: 가까운 눈금에서 눈금까지 */
/* 새 문제의 케이크는 가운데 점과 둘레의 눈금에 붙는다 */
const near=e=>{const[x,y]=xy(svg,e),c=[(x-X())/u(),(y-Y())/u()],N=S.poly.length*S.q,L=[S.mid,...Array.from({length:N},(_,i)=>unit(S.poly,S.q,i))];const q=L.reduce((a,b)=>Math.hypot(b[0]-c[0],b[1]-c[1])<Math.hypot(a[0]-c[0],a[1]-c[1])?b:a);return Math.hypot(q[0]-c[0],q[1]-c[1])<1?q:null};
/* 두 점이 같은 변 위에 있으면 칼선이 되지 않는다 */
const oneSide=(a,b)=>S.poly.some((v,k)=>{const w=S.poly[(k+1)%S.poly.length],on=p=>Math.abs((p[0]-v[0])*(w[1]-v[1])-(p[1]-v[1])*(w[0]-v[0]))<1e-6;return on(a)&&on(b)});
const snap=e=>{if(S.poly)return near(e);const[x,y]=xy(svg,e),a=Math.round((x-X())/u()),b=Math.round((y-Y())/u());return a<-1||a>7||b<-1||b>7?null:[Math.max(0,Math.min(6,a)),Math.max(0,Math.min(6,b))]};
const down=e=>{if(S.k!=='draw'||ready||V.lock)return;const p=snap(e);if(p){drag={a:p,b:p};e.preventDefault();try{svg.setPointerCapture(e.pointerId)}catch(x){}}};
const move=e=>{if(!drag)return;const p=snap(e);if(!p)return;drag.b=p;draw();svg.insertAdjacentHTML('beforeend',`<path class="c-knife" d="M${pt([at(drag.a)])}L${pt([at(drag.b)])}"/>`)};
const up=e=>{if(!drag)return;const{a,b}=drag;drag=null;if(a.join()!==b.join()&&!(S.poly?oneSide(a,b):(a[0]===b[0]&&(a[0]===0||a[0]===6))||(a[1]===b[1]&&(a[1]===0||a[1]===6)))){V.cuts.push([a,b]);snd('tap')}draw()};
return give(api,{ready:false,get S(){return S},get V(){return V},draw,dot,cell,
set(s){S=s;miss=0;drag=null;ready=api.ready=false;st&&st.stop();({st,svg,ui}=frame(el));V={gap:s.gap||0,cuts:s.cuts?s.cuts.slice():[],sel:[],grp:Array(9).fill(0),rim:[],pen:1,grid9:s.grid9};svg.onpointerdown=down;svg.onpointermove=move;svg.onpointerup=up;svg.onpointercancel=()=>{drag=null;draw()};if(s.k==='draw')svg.style.touchAction='none';bar();draw()},
anim(h,ms,f){return h.tween(ms,p=>{f(V,p);draw()})},
solve(){if(S.group){[[0,1,3],[2,5,7],[4,6,8]].forEach((q,k)=>{V.pen=k+1;q.forEach(cell)})}else if(S.k==='rim'){V.sel=[];V.cuts=[];for(let i=0;i<S.n;i++)dot((S.first||0)+i*4*S.m/S.n);check()}},
reset(){this.set(S)},close(){drag=null;st&&st.stop()}})}

/* ================= 1-9 코딩봇 ================= */
/* 왼쪽 벽 (0,y)에서 오른쪽 위로 45°. y는 ㄱ에서 잰 길이 */
/* 코딩봇 판의 자리와 치수선. 도착점이 가운데가 아니면 ㄹ까지의 치수선을 벽 바로 밖에, 세로 치수선을 그 바깥 줄에 긋는다 */
const laneLay=S=>{const off=S.e!==undefined&&S.e*2!==S.H&&!S.nodim,z=Math.min((off?246:300)/S.W,140/S.H),x0=(off?169:196)-S.W*z/2,y0=(S.cy||142)-S.H*z/2,r=x0+S.W*z,b=y0+S.H*z,boxes=[],box=(k,x,y,t,size=14)=>{const w=t.length*size*.52+6;boxes.push([k,x-w/2,y-size*.62,x+w/2,y+size*.62])};
const o={off,z,x0,y0,letter:off?10:22,side:off?82:26,low:off?12:0,boxes};
if(!S.nodim){box('가로',(x0+r)/2,y0-20,S.W+' cm');box('세로',r+o.side,(y0+b)/2,S.H+' cm')}
if(off){const ey=y0+S.e*z,t=`${S.H-S.e} cm`,w=t.length*7.3+6;o.drop={x:r+o.low,y1:ey,y2:b,tx:r+o.low+4,ty:Math.min((ey+b)/2,b-9),t};boxes.push(['도착 치수',r+o.low+4,o.drop.ty-8,r+o.low+4+w,o.drop.ty+8])}
if(S.e!==undefined&&!S.nodim)box('도착',r-25,y0+S.e*z,'도착');
boxes.push(['ㄷ',r+o.letter-8,y0-23,r+o.letter+8,y0-6],['ㄹ',r+o.letter-8,b+4,r+o.letter+8,b+20]);return o};
const bounce=(y,W,H)=>{const P=[[0,y]];let x=0,d=-1;for(let i=0;i<60&&x<W;i++){const run=Math.min(d<0?y:H-y,W-x);x+=run;y+=d*run;P.push([x,y]);d=-d}return P};

function laneBoard(el,g){let st,svg,ui,S,V,miss,ready,drag=null,raf=0;const api={};
const z=()=>laneLay(S).z,x0=()=>laneLay(S).x0,y0=()=>laneLay(S).y0,at=([a,b])=>[x0()+a*z(),y0()+b*z()];
const L=(a,b,c)=>`<path class="${c}" d="M${pt([at(a)])}L${pt([at(b)])}"/>`;
/* 길이 표시: 끝이 막힌 선과 가운데 글 */
const dim=(a,b,t,v)=>{const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],c=v?[[-4,0],[4,0]]:[[0,-4],[0,4]],cap=p=>`M${p[0]+c[0][0]} ${p[1]+c[0][1]}L${p[0]+c[1][0]} ${p[1]+c[1][1]}`,w=t.length*7+8;return`<path class="c-dim" d="M${pt([a])}L${pt([b])}${cap(a)}${cap(b)}"/><rect class="c-paper" x="${m[0]-w/2}" y="${m[1]-9}" width="${w}" height="18" rx="5"/>`+tx(m[0],m[1]+5,t,'',14)};
const bot=(p,k=34)=>{const[x,y]=at(p);return img('bot',x-k/2,y-k/2,k,k,'class="c-bot c-lift"')};
const mirrorView=()=>{const O=[200,232],a=V.a*Math.PI/180,R=150,i=[O[0]-Math.sin(a)*R,O[1]-Math.cos(a)*R],o=[O[0]+Math.sin(a)*R,O[1]-Math.cos(a)*R],arc=(t0,t1,r,c)=>{const p=t=>[O[0]+Math.sin(t)*r,O[1]-Math.cos(t)*r];return`<path class="${c}" d="M${pt([p(t0)])}A${r} ${r} 0 0 1 ${pt([p(t1)])}"/>`},lab=(t,r,s,c)=>tx(O[0]+Math.sin(t)*r,O[1]-Math.cos(t)*r+5,s,c,16);
 let h=img('mirror',50,232,300,26,'class="c-lift"')+`<path class="c-dash ink" d="M200 232V60"/>`+tx(200,50,'법선','',14)+`<path class="c-beam" d="M${pt([i])}L${pt([O])}"/>`;
 if(!S.hideOut||V.out)h+=`<path class="c-beam" d="M${pt([O])}L${pt([o])}"/><path class="c-head" d="M-9 -6L2 0L-9 6" transform="translate(${O[0]+Math.sin(a)*96} ${O[1]-Math.cos(a)*96}) rotate(${V.a-90})"/>`;
 h+=`<g transform="translate(${pt([i])}) rotate(${90-V.a})">${img('torch',-45,-22,90,44,'class="c-lift"')}</g>`;
 if(S.mir!=='wall'){h+=arc(-a,0,46,'c-ang')+lab(-a/2,66,V.a+'°','num');if(!S.hideOut||V.out)h+=arc(0,a,46,'c-ang o')+lab(a/2,66,V.a+'°','num')}
 else{h+=arc(-Math.PI/2,-a,44,'c-ang')+lab(-(Math.PI/2+a)/2,70,90-V.a+'°','num');if(V.out)h+=arc(-a,0,58,'c-ang o')+lab(-a/2,78,V.a+'°','num')}
 return h};
const draw=()=>{if(!svg)return;let h='';
if(S.k==='mirror'){svg.innerHTML=mirrorView();return}
const W=S.W,H=S.H,k=z(),[ax,ay]=at([0,0]),w=W*k,hh=H*k,T=10,Y=laneLay(S);
h+=img('floor',ax,ay,w,hh,'class="c-lift"')+img('wall',ax-T,ay-T/2,w+2*T,T)+img('wall',ax-T,ay+hh-T/2,w+2*T,T);for(const X of[ax,ax+w])h+=`<g transform="translate(${X} ${ay+hh/2}) rotate(90)">${img('wall',-hh/2-T/2,-T/2,hh+T,T)}</g>`;
h+=tx(ax-(S.play?27:20),ay+2,'ㄱ','',17)+tx(ax-(S.play?27:20),ay+hh+9,'ㄴ','',17)+tx(ax+w+Y.letter,ay-9,'ㄷ','',17)+tx(ax+w+Y.letter,ay+hh+17,'ㄹ','',17);
if(!S.nodim){h+=dim([ax,ay-20],[ax+w,ay-20],W+' cm');h+=dim([ax+w+Y.side,ay],[ax+w+Y.side,ay+hh],H+' cm',1)}
if(Y.drop){const d=Y.drop;h+=`<path class="c-dim" d="M${d.x} ${d.y1}V${d.y2}M${d.x-5} ${d.y1}h10M${d.x-5} ${d.y2}h10"/>`+tx(d.tx,d.ty+5,d.t,'num',13,'style="text-anchor:start"')}
if(V.half)h+=dim(at([W,0]).map((v,i)=>v+(i?0:-18)),at([W,H/2]).map((v,i)=>v+(i?0:-18)),'7 cm',1)+dim(at([W,H/2]).map((v,i)=>v+(i?0:-18)),at([W,H]).map((v,i)=>v+(i?0:-18)),'7 cm',1);
const e=S.e;if(e!==undefined){const E=at([W,e]);if(e*2===H)for(const y of[e/2,e+e/2]){const[X,Y]=at([W,y]);h+=`<path class="c-eq" d="M${X-7} ${Y-3}h14M${X-7} ${Y+3}h14"/>`}
 h+=peg('b',E[0],E[1],15)+(V.plain?'':tx(E[0]-25,E[1]+5,'도착','',14))}
if(S.start!==undefined){const y=V.y,p=at([0,y]),d=Math.min(y,W)*k;
 if(!V.route&&!S.play&&!S.nogray){h+=`<path class="c-gray" d="M${pt([p])}l${d} ${-d}"/><path class="c-ang t" d="M${p[0]} ${p[1]-17}A17 17 0 0 1 ${p[0]+12} ${p[1]-12}"/>`+tx(p[0]+13,p[1]-d+17,'45°','',12)}
 h+=tx(p[0]-25,p[1]-8,S.play?'':'출발','',14);if(!V.bot)h+=bot([0,y]);if(S.play)h+=tx(p[0]-4,ay+hh+28,`ㄱ에서 ${y} cm`,'num',15,'style="text-anchor:start"')}
if(V.path){const P=V.path,n=V.len??1e9;let acc=0,d='M'+pt([at(P[0])]),last=P[0];for(let i=1;i<P.length&&acc<n;i++){const s=Math.abs(P[i][0]-P[i-1][0]),f=Math.min(1,(n-acc)/s);last=[P[i-1][0]+(P[i][0]-P[i-1][0])*f,P[i-1][1]+(P[i][1]-P[i-1][1])*f];d+='L'+pt([at(last)]);acc+=s}h+=`<path class="c-route" d="${d}"/>`;if(V.bot)h+=bot(last,28)}
(V.seg||[]).forEach(([a,b])=>h+=L(a,b,'c-route draw'));
if(drag&&drag.b)h+=L(drag.a,drag.b,'c-route draw');
(V.tris||[]).forEach(t=>h+=`<polygon class="c-part ${t[3]||'p0'}" points="${pt(t.slice(0,3).map(at))}"/>`);
(V.marks||[]).forEach(([p,t,dx,dy])=>{const[x,y]=at(p);h+=`<circle class="c-dot" cx="${x}" cy="${y}" r="3.4"/>`+tx(x+dx,y+dy,t,'num',15)});
(V.dims||[]).forEach(([a,b,t,o])=>{h+=dim(at(a).map((v,i)=>v+(i?o:0)),at(b).map((v,i)=>v+(i?o:0)),t)});
(V.norm||[]).forEach(([x,y])=>{const p=at([x,y]),s=y>0?-1:1;h+=`<path class="c-dash ink" d="M${pt([p])}v${s*38}"/><path class="c-ang" d="M${p[0]-14} ${p[1]+s*14}Q${p[0]} ${p[1]+s*27} ${p[0]} ${p[1]+s*20}M${p[0]+14} ${p[1]+s*14}Q${p[0]} ${p[1]+s*27} ${p[0]} ${p[1]+s*20}"/>`+tx(p[0]-17,p[1]+s*33+4,'45°','num',11)+tx(p[0]+17,p[1]+s*33+4,'45°','num',11)});
if(V.note)h+=tx(200,276,V.note,'num cap',19);
svg.innerHTML=h};
const bar=()=>{if(S.k==='lane'&&S.draw){ui.innerHTML=`<div class="n-btns r" style="top:258px">${btn('x','선 지우기')}</div>`;$('[data-c]',ui).onclick=()=>{V.seg=[];snd('tick');draw()}}
else if(S.play){ui.innerHTML=`<div class="n-btns" style="top:250px">${btn('u','위로')}${btn('d','아래로')}${btn('go','출발','go')}</div>`;$$('[data-c]',ui).forEach(b=>b.onclick=()=>{const k=b.dataset.c;if(k==='go')return run();setY(V.y+(k==='u'?-1:1))})}else ui.innerHTML=''};
const setY=y=>{if(ready||raf)return;y=Math.max(1,Math.min(S.H-1,y));if(y===V.y)return;V.y=y;V.path=null;V.bot=0;snd('tick');draw()};
const run=(sec=2.6)=>{if(ready||raf)return;V.path=bounce(V.y,S.W,S.H);V.route=1;V.bot=1;V.len=0;snd('whoosh');const t0=performance.now(),go=now=>{if(!el.isConnected)return;const p=calm()?1:Math.min(1,(now-t0)/1000/sec/PACE.v);V.len=S.W*p;draw();if(p<1){raf=requestAnimationFrame(go);return}raf=0;const end=V.path[V.path.length-1][1];if(end===S.e){ready=api.ready=true;return g.good(miss)}miss++;g.wrong(`도착점보다 ${end<S.e?'위':'아래'}에 닿았어요. 출발점을 옮겨 볼까요?`)};raf=requestAnimationFrame(go)};
const cm=e=>{const[x,y]=xy(svg,e);return[(x-x0())/z(),(y-y0())/z()]};
/* 45°로 선 긋기: 끌어간 방향의 대각선, 벽에서 멈춘다 */
const down=e=>{if(!S||ready)return;if(S.k==='mirror'){if(!S.drag)return;drag={m:1};aim(e);e.preventDefault();try{svg.setPointerCapture(e.pointerId)}catch(x){}return}
if(S.play){const p=cm(e);if(p[0]<S.W*.2){drag={bot:1};setY(Math.round(p[1]));e.preventDefault();try{svg.setPointerCapture(e.pointerId)}catch(x){}}return}
if(!S.draw)return;let p=cm(e);if(p[0]<-2||p[0]>S.W+2||p[1]<-2||p[1]>S.H+2)return;const ends=[...(V.seg||[]).map(s=>s[1]),[S.W,S.e]].find(q=>Math.hypot(q[0]-p[0],q[1]-p[1])*z()<15);p=ends||[Math.max(0,Math.min(S.W,Math.round(p[0]))),Math.max(0,Math.min(S.H,Math.round(p[1])))];drag={a:p,b:null};e.preventDefault();try{svg.setPointerCapture(e.pointerId)}catch(x){}};
const aim=e=>{const[x,y]=xy(svg,e);let a=Math.round(Math.atan2(200-x,Math.max(5,232-y))*180/Math.PI);V.a=Math.max(10,Math.min(75,a));draw()};
const move=e=>{if(!drag)return;if(drag.m)return aim(e);if(drag.bot)return setY(Math.round(cm(e)[1]));const p=cm(e),a=drag.a,dx=p[0]-a[0],dy=p[1]-a[1],sx=dx<0?-1:1,sy=dy<0?-1:1;let n=Math.max(Math.abs(dx),Math.abs(dy));const mx=sx>0?S.W-a[0]:a[0],my=sy>0?S.H-a[1]:a[1],lim=Math.min(mx,my);if(n>lim-1.2)n=lim;drag.b=n>0?[a[0]+sx*n,a[1]+sy*n]:null;draw()};
const up=()=>{if(!drag)return;const d=drag;drag=null;if(d.m){V.seen.add(Math.round(V.a/8));if(S.goal&&!ready&&V.seen.size>=S.goal){ready=api.ready=true;g.good(0)}else if(S.goal&&!ready)g.note('다른 방향에서도 비추어 보세요.');return}if(d.b){V.seg.push([d.a,d.b]);snd('tap')}draw()};
return give(api,{ready:false,get S(){return S},get V(){return V},draw,run,setY,
set(s){cancelAnimationFrame(raf);raf=0;S=s;miss=0;drag=null;ready=api.ready=false;st&&st.stop();({st,svg,ui}=frame(el));V={a:s.a0||40,y:s.start,seg:[],seen:new Set()};svg.onpointerdown=down;svg.onpointermove=move;svg.onpointerup=up;svg.onpointercancel=()=>{drag=null;draw()};if(s.drag||s.draw||s.play)svg.style.touchAction='none';bar();draw()},
anim(h,ms,f){return h.tween(ms,p=>{f(V,p);draw()})},
solve(){if(S.k==='mirror'){[20,45,65].forEach(a=>{V.a=a;draw();V.seen.add(Math.round(a/8))});ready=api.ready=true;g.good(0)}else if(S.play){V.y=S.y1;draw();run(.6)}},
reset(){this.set(S)},close(){cancelAnimationFrame(raf);raf=0;drag=null;st&&st.stop()}})}

/* ================= 단계 ================= */
const MB=multi({d:diceBoard,c:cakeBoard,l:laneBoard});
const D=(s)=>B=>B.d().set(s),C=s=>B=>B.c().set(s),Lb=s=>B=>B.l().set(s);
/* 풀이의 한 말: 판(k)을 ms 동안 f(V,p)로 움직인다 */
const mv=(k,ms,f)=>(B,h)=>B[k]().anim(h,ms,f),seq=(...a)=>async(B,h)=>{for(const f of a)await f(B,h)};
const Q=(q,a,u,tip)=>({q,a,u,tip}),P=(q,picks,a,tip)=>({q,picks,a,tip});

/* ---- 1-5 ---- */
/* 눈이 도는 방향 화살표: 앞, 위, 오른쪽 면을 지나는 순서 */
const arrow=(h,x,y,s,cw)=>{const cx=x+s,cy=y,f=[cx-s*.34,cy+s*.3],t=[cx-s*.04,cy-s*.26],r=[cx+s*.27,cy+s*.06],p=cw?[f,t,r]:[f,r,t];
 const d=`M${p[0]}Q${[2*p[1][0]-(p[0][0]+p[2][0])/2,2*p[1][1]-(p[0][1]+p[2][1])/2]} ${p[2]}`,c=[2*p[1][0]-(p[0][0]+p[2][0])/2,2*p[1][1]-(p[0][1]+p[2][1])/2],an=Math.atan2(p[2][1]-c[1],p[2][0]-c[0]),q=k=>[p[2][0]-7*Math.cos(an+k),p[2][1]-7*Math.sin(an+k)];
 return h.path(d,{c:'orange',w:4.5}).then(()=>h.path(`M${q(.55)}L${p[2]}L${q(-.55)}`,{c:'orange',w:4.5,ms:150}))};
const five=(h,i,cw)=>arrow(h,9+i*79,100,45,cw);
const turn=i=>mv('d',600,(V,p)=>{V.turn[i]=p});
const q1how=()=>[
{t:'눈 1, 2, 3은 두 눈을 더해도 7이 되지 않아요. 그래서 마주 보지 않고 한 꼭짓점에 모여요. 4, 5, 6도 마찬가지예요.',f:['마주 보는 면: 1과 6, 2와 5','3과 4'],ask:P('1, 2, 3 가운데 두 눈의 합이 7이 되는 짝이 있을까요?',['있어요','없어요'],1,'1＋2, 1＋3, 2＋3을 계산해 보세요.')},
{t:'①, ②, ③, ⑤번을 돌려서 4, 5, 6이 보이게 해요. 4에서 5, 6 차례로 돌면 모두 시계 방향이에요.',f:'①②③⑤: 시계 방향',go:async(B,h)=>{await five(h,0,true);for(const i of[1,2,4])await turn(i)(B,h);for(const i of[1,2,4])await five(h,i,true)}},
{t:'④번도 돌려 볼게요. 4, 5, 6의 눈이 어느 쪽으로 도는지 다른 주사위와 견주어 보세요.',f:['④: 시계 반대 방향','다른 주사위: ④번'],go:async(B,h)=>{await turn(3)(B,h);await five(h,3,false);B.d().V.hi=3;B.d().draw()},ask:P('④번은 앞의 4에서 오른쪽 5, 위의 6 차례로 돌아요. 어느 방향일까요?',['시계 방향','시계 반대 방향'],1,'화살표를 시곗바늘이 도는 방향과 견주어 보세요.')}];
const sp=(ms=900)=>mv('d',ms,(V,p)=>{V.p=p});
const q2how=()=>{const lab={r:['㉠','㉢'],l:['','㉡','㉣']};return[
{t:'주사위를 떼어 놓으면 맞닿은 면 ㉠, ㉡, ㉢, ㉣이 보여요. ㉣은 세 번째 주사위의 오른쪽 면 2와 마주 봐요.',f:['맞닿은 면: ㉠ ㉡ ㉢ ㉣','㉣: 7－2＝5'],ask:Q('세 번째 주사위에서 오른쪽 면과 마주 보는 ㉣의 눈은 몇일까요?',5,'','마주 보는 두 면의 합은 7이에요.'),go:seq(B=>{B.d().V.lab=lab},sp(),mv('d',300,V=>{V.l=[0,0,5]}))},
{t:'세 번째 주사위는 1, 2, 3이 시계 반대 방향으로 돌아요. 똑같은 주사위니까 첫 번째 주사위도 같은 방향이에요.',f:['세 번째: 1→2→3 반시계','첫 번째의 ㉠: 5'],ask:Q('첫 번째 주사위는 앞이 6, 위가 3이에요. 같은 방향으로 도는 오른쪽 면 ㉠은 몇일까요?',5,'','오른쪽 면은 2 아니면 5예요. 눈이 도는 방향을 견주어 보세요.'),go:async(B,h)=>{const s=B.d();await arrow(h,q2x(s,2),120,60,false);await s.anim(h,300,V=>{V.r=[5]});await arrow(h,q2x(s,0),120,60,false)}},
{t:'가운데 주사위의 ㉡과 ㉢은 마주 보는 면이에요. 이제 ㉠, ㉡, ㉢, ㉣의 눈을 모두 더해요.',f:['㉡＋㉢＝7','5＋7＋5＝17'],ask:Q('보이지 않는 면의 눈의 합은 모두 몇일까요?',17,'','㉠, ㉡＋㉢, ㉣을 더해요.'),go:mv('d',300,V=>{V.seven=[1];V.note='㉠＋㉡＋㉢＋㉣＝5＋7＋5'})}]};
/* 떼어 놓은 i번째 주사위 앞면의 왼쪽 x(한 변 60) */
const q2x=(s,i)=>200-(2*138+90)/2+i*138;
const bookHow=()=>{const lab={r:['㉠','㉢'],l:['','㉡','㉣']},put=(a,d,note)=>mv('d',300,V=>{V.r=[a];V.l=[0,0,d];V.note=note});return[
{t:'주사위 한 개의 여섯 면의 눈을 차례로 더해요.',f:'1개의 눈의 합: 21',ask:Q('주사위 한 개의 모든 눈의 합은 몇일까요?',21,'','1부터 6까지 더해요.'),go:mv('d',1600,(V,p)=>{V.flat=Math.max(1,Math.ceil(p*6))})},
{t:'주사위가 3개이니까 모든 눈의 합은 63이에요.',f:'3개의 눈의 합: 21×3＝63',ask:Q('주사위 3개의 모든 눈의 합은 몇일까요?',63,'','한 개의 합을 3번 더해요.'),go:async(B,h)=>{const s=B.d();s.V.flat=0;for(let i=0;i<3;i++){await s.anim(h,350,V=>{V.sum=['21','21','21'].slice(0,i+1)})}}},
{t:'겉에서 안 보이는 곳은 맞닿은 면이에요. 떼어 보면 ㉠, ㉡, ㉢, ㉣ 네 면이에요.',f:'겉면＝63－(㉠＋㉡＋㉢＋㉣)',go:seq(B=>{Object.assign(B.d().V,{sum:null,lab})},sp())},
{t:'가운데 주사위의 ㉡과 ㉢은 마주 보는 면이에요. 어떻게 놓아도 합이 7이에요.',f:'㉡＋㉢＝7',ask:Q('마주 보는 ㉡과 ㉢의 눈의 합은 몇일까요?',7,'','마주 보는 두 면의 합을 생각해요.'),go:async(B,h)=>{const s=B.d();for(const[a,b]of[[1,6],[3,4],[2,5]]){if(h.fast)break;await s.anim(h,100,V=>{V.r=[undefined,b];V.l=[0,a]});await h.wait(500)}await s.anim(h,300,V=>{V.r=[];V.l=[];V.seven=[1]})}},
{t:'겉면의 합이 가장 크려면 안 보이는 면이 가장 작아야 해요. ㉠과 ㉣에 1을 놓아요. 63에서 9를 빼면 54예요.',f:'가장 클 때: 63－(1＋7＋1)＝54',ask:Q('겉면의 합이 가장 클 때의 값은 몇일까요?',54,'','㉠과 ㉣에 가장 작은 눈을 놓고, 63에서 안 보이는 눈을 빼요.'),go:put(1,1,'63－(1＋7＋1)＝54')},
{t:'가장 작으려면 ㉠과 ㉣에 가장 큰 눈 6을 놓아요. 63에서 19를 빼면 44예요.',f:'가장 작을 때: 63－(6＋7＋6)＝44',ask:Q('겉면의 합이 가장 작을 때의 값은 몇일까요?',44,'','이번에는 ㉠과 ㉣에 가장 큰 눈을 놓아요.'),go:put(6,6,'63－(6＋7＋6)＝44')},
{t:'두 값을 더하면 98이에요.',f:'54＋44＝98',ask:Q('가장 클 때와 가장 작을 때의 값의 합은 몇일까요?',98,'','두 값을 더해요.'),go:mv('d',300,V=>{V.note='54＋44＝98'})}]};
const hardHow=p=>{const n=p.n,lab={r:['㉠'],l:Array(n).fill('')};lab.l[n-1]='㉣';const hi=p.hi,lo=p.lo,tot=21*n,mid=7*(n-2),put=(v,note)=>mv('d',300,V=>{V.r=[v];V.l=Array(n).fill(0);V.l[n-1]=v;V.note=note});
const big={t:`가장 크려면 양 끝의 맞닿은 면 ㉠과 ㉣에 1을 놓아요. ${tot}에서 ${josa(mid+2,'을','를')} 빼요.`,f:`가장 클 때: ${tot}－${mid+2}＝${hi}`,ask:Q('겉면의 합이 가장 클 때의 값은 몇일까요?',hi,'','맞닿은 면의 눈이 작을수록 겉면은 커져요.'),go:put(1,`${tot}－${mid+2}＝${hi}`)},
small={t:`가장 작으려면 ㉠과 ㉣에 6을 놓아요. ${tot}에서 ${josa(mid+12,'을','를')} 빼요.`,f:`가장 작을 때: ${tot}－${mid+12}＝${lo}`,ask:Q('겉면의 합이 가장 작을 때의 값은 몇일까요?',lo,'','맞닿은 면의 눈이 클수록 겉면은 작아져요.'),go:put(6,`${tot}－${mid+12}＝${lo}`)};
return[{t:`주사위 ${n}개의 모든 눈의 합부터 구해요.`,f:`모든 눈: 21×${n}＝${tot}`,ask:Q(`주사위 ${n}개의 모든 눈의 합은 몇일까요?`,tot,'',`한 개의 합은 21이에요.`),go:mv('d',600,V=>{V.sum=Array(n).fill('21')})},
{t:`주사위를 떼어 놓으면 가운데 ${n-2}개는 마주 보는 두 면이 모두 가려져요. 한 개에 7씩이에요.`,f:`가운데: 7×${n-2}＝${mid}`,ask:Q(`가운데 주사위 ${n-2}개에서 가려진 눈의 합은 몇일까요?`,mid,'','한 주사위의 두 면이 마주 보고 있어요.'),go:seq(B=>{Object.assign(B.d().V,{sum:null,lab})},sp(),mv('d',300,V=>{V.seven=Array.from({length:n-2},(_,i)=>i+1)}))},
...[[big],[small],[big,small,{t:`두 값을 더하면 ${josa(hi+lo,'이에요','예요')}.`,f:`${hi}＋${lo}＝${hi+lo}`,go:mv('d',300,V=>{V.note=`${hi}＋${lo}＝${hi+lo}`})}]][p.t]]};
const rowS=(n,s,D)=>({k:'row',n,s,D});

/* ---- 1-8 ---- */
const strips={k:'fan',cuts:[[[2,0],[2,6]],[[4,0],[4,6]]],gap:.22};
const bookCuts=mv('c',1100,(V,p)=>{V.cuts=BOOKCUT.map(([a,b],i)=>[a,[a[0]+(b[0]-a[0])*Math.min(1,p*3-i),a[1]+(b[1]-a[1])*Math.min(1,p*3-i)]]).filter((_,i)=>p*3>i)});
const cakeBook=()=>[
{t:'겉면의 초콜릿 양이 같으려면 둘레를 똑같이 나눠야 해요. 먼저 대각선 두 개를 그어 가운데를 찾아요.',f:'대각선 2개로 중심 찾기',go:seq(mv('c',200,V=>{V.cuts=[];V.gap=0}),mv('c',900,(V,p)=>{V.diag=p}),mv('c',200,V=>{V.center=1}))},
{t:'각 변을 3등분해요. 둘레의 칸을 하나씩 세면 모두 12칸이에요.',f:'둘레: 3×4＝12(칸)',ask:Q('정사각형의 각 변을 3칸씩 나누면 둘레는 모두 몇 칸일까요?',12,'칸','변은 4개예요.'),go:seq(mv('c',200,V=>{V.diag=0}),mv('c',1800,(V,p)=>{V.ticks=Math.round(p*12)}))},
{t:'세 명이 똑같이 가지려면 한 명이 둘레를 4칸씩 가져야 해요.',f:'한 명의 둘레: 12÷3＝4(칸)',ask:Q('3명이 똑같이 나누면 한 명이 둘레를 몇 칸씩 가질까요?',4,'칸','12칸을 3명이 나눠요.')},
{t:'가운데에서 둘레가 4칸씩 되는 곳까지 칼선을 그어 잘라요.',f:'4칸마다 한 번씩 자르기',go:seq(bookCuts,mv('c',800,(V,p)=>{V.gap=.16*p}))},
{t:'정말 넓이도 같을까요? 첫 조각을 삼각형 두 개로 나눠요. 둘레 한 칸을 2라고 하면 높이는 3이에요.',f:'첫 조각: 3＋9＝12',go:mv('c',400,V=>{V.tri=1;V.ticks=12})},
{t:'두 번째와 세 번째 조각도 삼각형 두 개로 나누어 더해요. 초콜릿은 모두 4칸씩이에요.',f:['둘째 조각: 9＋3＝12','셋째 조각: 6＋6＝12'],ask:Q('밑변 6, 높이 3인 삼각형과 밑변 2, 높이 3인 삼각형의 넓이의 합은 몇일까요?',12,'','삼각형의 넓이는 밑변×높이÷2예요.'),go:seq(mv('c',700,V=>{V.tri=2}),mv('c',700,V=>{V.tri=3}))},
{t:'그래서 가장 적게는 3조각이에요. 시작하는 점을 옮겨 4칸마다 잘라도 돼요.',f:'조각의 최소: 3조각',ask:Q('3명이 케이크와 초콜릿을 똑같이 나눌 때 조각은 가장 적게 몇 개일까요?',3,'조각','한 명이 한 조각씩 가지면 돼요.'),go:mv('c',400,V=>{V.tri=0;V.ticks=0;V.center=0})}];
const q1cake=()=>[
{t:'9조각으로 나누면 바깥 면에만 초콜릿이 있어요. 한 면씩 세어 볼게요.',f:'초콜릿 면: 12개',ask:Q('9조각의 바깥 면, 곧 초콜릿이 발라진 면은 모두 몇 개일까요?',12,'개','한 변에 3개씩이에요.'),go:mv('c',2000,(V,p)=>{V.rim=Array.from({length:Math.round(p*12)},(_,i)=>i)})},
{t:'3명이 나누면 한 명이 초콜릿 면을 똑같이 가져야 해요.',f:'한 명: 12÷3＝4(개)',ask:Q('한 명이 가져야 하는 초콜릿 면은 몇 개일까요?',4,'개','12개를 3명이 나눠요.')},
{t:'초콜릿 면이 4개씩 되도록 칸 3개씩 묶어요. 다른 묶음으로도 나눌 수 있어요.',f:['①②④: 2＋1＋1＝4','③⑥⑧: 2＋1＋1＝4','⑤⑦⑨: 0＋2＋2＝4'],go:seq(mv('c',600,V=>{V.grp=[1,1,0,1,0,0,0,0,0]}),mv('c',600,V=>{V.grp=[1,1,2,1,0,2,0,2,0]}),mv('c',600,V=>{V.grp=[1,1,2,1,3,2,3,2,3]}))}];
const triLines=(h,i)=>{const c=17.4,x0=12+TRI[i][0]*c,y0=108;return h.path(`M${x0} ${y0+3*c+9}h${4*c}M${x0} ${y0+3*c+4}v10M${x0+4*c} ${y0+3*c+4}v10`,{c:'red',w:3})};
const q2tri=()=>[
{t:'네 삼각형의 밑변을 칸으로 세어요.',f:'밑변: 모두 4칸',ask:Q('삼각형 가의 밑변은 몇 칸일까요?',4,'칸','아래쪽 선의 칸을 세어 보세요.'),go:async(B,h)=>{for(let i=0;i<4;i++)await triLines(h,i)}},
{t:'높이는 밑변에서 꼭대기까지 곧게 잰 길이예요.',f:'높이: 모두 3칸',ask:Q('삼각형 라의 높이는 몇 칸일까요?',3,'칸','비스듬한 변이 아니라 곧게 잰 높이예요.'),go:async(B,h)=>{h.clear();for(let i=0;i<4;i++){const x=12+TRI[i][1]*17.4;await h.line([x,108],[x,108+3*17.4],{c:'red',w:3,dash:'6 5'})}}},
{t:'넓이는 밑변×높이÷2예요. 꼭대기를 옆으로 밀어도 밑변과 높이는 그대로예요.',f:['넓이: 4×3÷2＝6','가＝나＝다＝라'],ask:Q('밑변이 4칸, 높이가 3칸인 삼각형의 넓이는 모눈 몇 칸일까요?',6,'칸','밑변×높이를 2로 나눠요.'),go:seq((B,h)=>{h.clear();B.c().V.mv=0},mv('c',900,(V,p)=>{V.mv=-.5*p}),mv('c',1200,(V,p)=>{V.mv=-.5+1.5*p}))}];
const hardCake=(n,first)=>[
{t:`${n}명이 나눌 때에도 둘레를 똑같이 나누면 돼요. 점 사이의 칸을 세어 봐요.`,f:`둘레: ${n}×4＝${4*n}(칸)`,ask:Q('둘레는 모두 몇 칸일까요?',4*n,'칸','한 변의 칸 수를 4번 더해요.'),go:mv('c',200,V=>{V.sel=[];V.cuts=[];V.gap=0})},
{t:`${4*n}칸을 ${n}명이 나누니 한 명이 4칸씩이에요.`,f:`한 명: ${4*n}÷${n}＝4(칸)`,ask:Q(`${n}명이 똑같이 나누면 한 명이 둘레를 몇 칸씩 가질까요?`,4,'칸','둘레의 칸 수를 사람 수로 나눠요.')},
{t:'점 하나에서 시작해 4칸마다 가운데에서 선을 그어요.',f:'4칸마다 칼선',go:async(B,h)=>{const s=B.c();for(let i=0;i<n;i++){await s.anim(h,300,V=>{V.sel=Array.from({length:i+1},(_,k)=>(first+4*k)%(4*n));V.cuts=V.sel.map(k=>[[3,3],rimPt(k,n)])})}}},
{t:'가운데에서 네 변까지 거리가 같아요. 그래서 둘레가 같으면 윗면의 넓이도 같아요.',f:'넓이: 밑변×높이÷2',go:mv('c',700,(V,p)=>{V.gap=.14*p})}];

/* ---- 1-9 ---- */
const BOOKLANE={k:'lane',W:52,H:14,e:7,start:6.4};
const ROUTE=[[52,7],[45,14],[31,0],[17,14],[3,0],[0,3]];
const revealOn=(R,d)=>(n,more)=>mv('l',900,(V,p)=>{V.path=R;V.route=1;V.len=d[n-1]+(d[n]-d[n-1])*p;if(more)more(V,p)});
const reveal=revealOn(ROUTE,[0,7,21,35,49,52]);
const M0=[[52,7],'ㅁ',-11,-5],M1=[[45,14],'ㅂ',0,21];
/* 네 번 튕기는 길: 가로 W, 세로 H, 출발점은 ㄱ에서 y. 책은 52, 14, 3 */
const laneBook=({W,H,y,low=17}={W:52,H:14,y:3})=>{const h=H/2,x1=W-h,x2=x1-H,x3=x2-H,x4=x3-H,sum=W-y,reveal=revealOn([[W,h],[x1,H],[x2,0],[x3,H],[x4,0],[0,y]],[0,h,h+H,h+2*H,h+3*H,W]),M0=[[W,h],'ㅁ',-11,-5],M1=[[x1,H],'ㅂ',0,21];
return[
{t:`도착한 곳을 점 ㅁ이라 하고 거꾸로 따라가요. ㄷㄹ의 가운데이니까 ㅁㄹ은 ${h} cm예요.`,f:`ㅁㄹ: ${H}÷2＝${h}(cm)`,ask:Q('점 ㅁ은 ㄷㄹ의 중점이에요. ㅁ에서 ㄹ까지는 몇 cm일까요?',h,'cm',`${H} cm를 똑같이 둘로 나눠요.`),go:mv('l',300,V=>{V.marks=[M0];V.plain=1})},
{t:`ㅁ에서 거꾸로 가도 45°예요. 삼각형 ㅁㅂㄹ은 직각이등변삼각형이라 ㄹㅂ도 ${h} cm예요.`,f:`ㄹㅂ＝ㅁㄹ＝${h}(cm)`,ask:Q('45°로 만든 직각삼각형 ㅁㅂㄹ에서 ㄹㅂ은 몇 cm일까요?',h,'cm','두 각이 45°인 직각삼각형은 두 변의 길이가 같아요.'),go:seq(reveal(1),mv('l',200,V=>{V.marks=[M0,M1];V.tris=[[[W,h],[x1,H],[W,H]]]}),mv('l',900,(V,p)=>{const a=p*Math.PI/2;V.dims=p<1?[]:[[[x1,H],[W,H],h+' cm',low]];V.seg=p<1?[[[W,H],[W-h*Math.sin(a),H-h*Math.cos(a)]]]:[]}))},
{t:`ㅂ에서 벽에 닿으면 들어온 각도와 나가는 각도가 같아요. 위 벽까지 가면 ㅅㅂ은 세로 ${H} cm만큼이에요.`,f:`ㅅㅂ＝ㅇㅅ＝${H}(cm)`,ask:Q('아래 벽에서 위 벽까지 45°로 가면, 가로로는 몇 cm 갈까요?',H,'cm','45°로 가면 가로와 세로로 같은 길이만큼 가요.'),go:seq(mv('l',300,V=>{V.norm=[[x1,H]];V.dims=[]}),reveal(2),mv('l',200,V=>{V.norm=[];V.marks=[M0,M1,[[x2,0],'ㅇ',0,-8],[[x2,H],'ㅅ',0,21]];V.tris=[[[x2,0],[x2,H],[x1,H],'p1']];V.dims=[[[x2,H],[x1,H],H+' cm',17]]}))},
{t:`삼각형을 접어 넘기듯 같은 모양이 이어져요. 벽에서 벽까지 갈 때마다 가로로 ${H} cm씩 가요.`,f:`간 거리: ${h}＋${H}＋${H}＋${H}＝${sum}`,ask:Q(`ㅁ에서 가로로 ${h} cm, ${H} cm, ${H} cm, ${H} cm를 갔어요. 모두 몇 cm일까요?`,sum,'cm','네 길이를 더해요.'),go:seq(
 mv('l',800,(V,p)=>{const c=1-2*p;V.tris=[[[x2,0],[x2,H],[x1,H],'p1'],[[x2,0],[x2,H],[x2+H*c,H],'p2']]}),reveal(3),
 mv('l',800,(V,p)=>{const c=1-2*p;V.tris=[[[x3,0],[x3,H],[x3+H*c,0],'p2']]}),reveal(4),mv('l',200,V=>{V.tris=[];V.dims=[[[x1,H],[W,H],''+h,17],[[x2,H],[x1,H],''+H,17],[[x3,H],[x2,H],''+H,17],[[x4,H],[x3,H],''+H,17]];V.marks=[M0,M1,[[x4,0],'ㅊ',5,-8]]}))},
{t:`가로 ${W} cm에서 ${sum} cm를 빼면 ㄱㅊ은 ${y} cm예요.`,f:`ㄱㅊ: ${W}－${sum}＝${y}(cm)`,ask:Q(`가로 ${W} cm 가운데 남은 ㄱㅊ은 몇 cm일까요?`,y,'cm',`${W}에서 지금까지 간 거리를 빼요.`),go:mv('l',300,V=>{V.dims=[...V.dims.slice(0,4),[[0,H],[x4,H],''+y,17]]})},
{t:`삼각형 ㄱㅈㅊ도 직각이등변삼각형이에요. 그래서 ㄱㅈ은 ${y} cm, 가장 가까운 꼭짓점 ㄱ까지 ${y} cm예요.`,f:`ㄱㅈ＝ㄱㅊ＝${y}(cm)`,ask:Q('45° 직각삼각형 ㄱㅈㅊ에서 ㄱㅈ은 몇 cm일까요?',y,'cm','ㄱㅊ의 길이와 견주어 보세요.'),go:seq(reveal(5),mv('l',300,V=>{V.y=y;V.tris=[[[0,0],[x4,0],[0,y],'p1']];V.marks=[M0,[[0,y],'ㅈ',15,11],[[x4,0],'ㅊ',5,-8]]}))}]};
const q1lane=()=>[
{t:'ㄷㄹ의 길이는 세로와 같은 14 cm예요. 도착점은 그 가운데예요.',f:'ㄷㄹ＝14 cm',go:mv('l',300,V=>{V.note='ㄷㄹ＝14 cm'})},
{t:'가운데 점이니까 위아래가 똑같이 나뉘어요. ㅁ에서 ㄹ까지는 7 cm예요.',f:'ㅁㄹ: 14÷2＝7(cm)',ask:Q('14 cm를 똑같이 둘로 나누면 한쪽은 몇 cm일까요?',7,'cm','14를 2로 나눠요.'),go:mv('l',600,(V,p)=>{V.half=p>.5?1:0;V.plain=V.half;V.note='14÷2＝7(cm)'})}];
const q2lane=()=>[
{t:'도착한 곳 ㅁ에서 거꾸로 길을 따라가요. 벽에 닿는 곳에 수직인 선을 그어요.',f:'ㅁ에서 거꾸로 출발',go:seq(mv('l',200,V=>{V.marks=[M0];V.plain=1}),reveal(1),mv('l',200,V=>{V.norm=[[45,14]]}))},
{t:'빛처럼 반사되니까 들어온 각과 나가는 각이 같아요. 다음 벽에서도 마찬가지예요.',f:'입사각 45°＝반사각 45°',ask:Q('입사각이 45°이면 반사각은 몇 도일까요?',45,'°','반사 법칙을 떠올려 보세요.'),go:seq(reveal(2),mv('l',200,V=>{V.norm=[[45,14],[31,0]]}))},
{t:'수직인 선과 벽이 이루는 각은 90°예요. 90°에서 45°를 빼면 벽과 이루는 각도 45°예요.',f:'90°－45°＝45°',ask:Q('수직인 선과 벽 사이 90°에서 45°를 빼면 몇 도일까요?',45,'°','90－45를 계산해요.'),go:seq(reveal(3),mv('l',200,V=>{V.note='90°－45°＝45°'}))}];
const hardLane=p=>{const{W,H,e,y}=p,R=bounce(y,W,H).slice().reverse(),run=[];for(let i=1;i<R.length;i++)run.push(R[i-1][0]-R[i][0]);const mid=run.slice(0,-1),sum=tot2(mid),lead=run[run.length-1],r=mid[0],v=Math.min(y,H-y),up=y<H-y;
const show=(n,more)=>mv('l',800,(V,q)=>{const d=[0];run.forEach(x=>d.push(d[d.length-1]+x));V.path=R;V.route=1;V.len=d[n-1]+(d[n]-d[n-1])*q;if(more)more(V,q)});
return[{t:`도착점에서 거꾸로 45°로 가요. 벽까지 세로 길이만큼 가로로도 ${r} cm 가요.`,f:`첫 벽까지 가로: ${r} cm`,ask:Q('도착점에서 첫 번째로 닿는 벽까지 가로로 몇 cm 갈까요?',r,'cm','45°로 가면 가로와 세로로 같은 길이만큼 가요.'),go:show(1)},
{t:`그다음부터는 벽에서 벽까지 가로로 ${H} cm씩 가요.`,f:`벽 사이 한 번: ${H} cm`,go:async(B,h)=>{for(let i=2;i<=mid.length;i++)await show(i)(B,h)}},
{t:`지금까지 가로로 간 거리를 더해요.`,f:`${mid.length>4?`${r}＋${H}×${mid.length-1}`:mid.join('＋')}＝${sum}`,ask:Q(`가로로 ${josa(mid.join(' cm, ')+' cm','을','를')} 갔어요. 모두 몇 cm일까요?`,sum,'cm','길이를 모두 더해요.')},
{t:`가로 ${W} cm에서 빼면 ${lead} cm가 남아요. 45°이니까 세로로도 ${lead} cm예요.`,f:`남은 길이: ${W}－${sum}＝${lead}`,ask:Q(`가로 ${W} cm 가운데 남은 길이는 몇 cm일까요?`,lead,'cm','전체 가로에서 간 거리를 빼요.'),go:show(run.length)},
{t:`출발점은 ㄱ에서 ${y} cm 떨어져 있어요. 가까운 꼭짓점은 ${up?'ㄱ':'ㄴ'}이고 거리는 ${v} cm예요.`,f:`가까운 꼭짓점까지: ${v} cm`,go:mv('l',300,V=>{V.y=y;V.note=`${up?'ㄱ':'ㄴ'}까지 ${v} cm`})}]};

/* ---- 미션 방의 새 문제: 책과 같은 것을 묻고 모양과 숫자만 다르다 ---- */
/* 1-5: 쌓은 모양. 모두 마주 보는 두 면이 함께 가려지거나 한 면만 가려진다 */
const SHAPES=[[[0,0],[1,0],[2,0],[1,1]],[[1,0],[0,1],[1,1],[2,1],[1,2]],[[1,0],[1,1],[0,2],[1,2],[2,2],[1,3]],[[0,0],[0,1],[0,2],[1,1]],[[0,0],[1,0],[2,0],[1,1],[1,2]],[[0,0],[0,1],[0,2],[1,1],[2,0],[2,1],[2,2]]];
const diceTwin=n=>{const cells=SHAPES[n%SHAPES.length],N=cells.length,F=faceInfo(cells),pairs=tot2(F.map(f=>f.pair)),one=tot2(F.map(f=>f.one.length)),hid=2*pairs+one,all=21*N,most=7*pairs+6*one,least=7*pairs+one,hi=all-least,lo=all-most,v=hi+lo;
const how=[
{t:`주사위 ${N}개의 모든 눈의 합부터 구해요.`,f:`모든 눈: 21×${N}＝${all}`,ask:Q(`주사위 ${N}개의 모든 눈의 합은 몇일까요?`,all,'','한 개의 합은 21이에요.'),go:mv('d',900,(V,p)=>{V.sum=Math.ceil(p*N)})},
{t:'겉에서 안 보이는 곳은 맞닿은 면이에요. 떼어 놓고 하나씩 세어 볼게요.',f:`가려진 면: ${hid}개`,ask:Q('맞닿아서 가려진 면은 모두 몇 개일까요?',hid,'개','붙은 곳 한 군데마다 두 면이 가려져요.'),go:seq(mv('d',900,(V,p)=>{V.sum=0;V.p=p}),mv('d',1200,(V,p)=>{V.marks=Math.ceil(p*hid)}))},
{t:`한 주사위에서 마주 보는 두 면이 함께 가려진 곳이 ${pairs}쌍이에요. 어떻게 놓아도 한 쌍의 합은 7이에요.`,f:`마주 보는 면: 7×${pairs}＝${7*pairs}`,ask:Q('마주 보며 함께 가려진 면들의 눈의 합은 몇일까요?',7*pairs,'','마주 보는 두 면이 함께 가려진 주사위를 찾아요.'),go:mv('d',300,V=>{V.pair=1;V.lines=[`7×${pairs}＝${7*pairs}`]})},
{t:`겉면의 합이 가장 크려면 남은 ${one}개의 면이 가장 작아야 해요. 모두 1을 놓아요.`,f:`가장 클 때: ${all}－${least}＝${hi}`,ask:Q('겉면의 합이 가장 클 때의 값은 몇일까요?',hi,'','남은 면에 가장 작은 눈을 놓고, 모든 눈의 합에서 가려진 눈을 빼요.'),go:mv('d',300,V=>{V.val=1;V.lines=[`가려진 합 ${least}`,`${all}－${least}＝${hi}`]})},
{t:`가장 작으려면 남은 ${one}개의 면에 가장 큰 눈 6을 놓아요.`,f:`가장 작을 때: ${all}－${most}＝${lo}`,ask:Q('겉면의 합이 가장 작을 때의 값은 몇일까요?',lo,'','이번에는 남은 면에 가장 큰 눈을 놓아요.'),go:mv('d',300,V=>{V.val=6;V.lines=[`가려진 합 ${most}`,`${all}－${most}＝${lo}`]})},
{t:`두 값을 더하면 ${josa(v,'이에요','예요')}.`,f:`${hi}＋${lo}＝${v}`,ask:Q('가장 클 때와 가장 작을 때의 값의 합은 몇일까요?',v,'','두 값을 더해요.'),go:mv('d',300,V=>{V.lines=[`가장 클 때 ${hi}`,`가장 작을 때 ${lo}`,`합 ${v}`]})}];
return[{q:`다음과 같이 마주보는 두 면의 눈의 합이 7인 주사위 ${N}개를 이어붙였습니다. 바닥면을 포함한 겉면의 눈의 합이 가장 클 때의 값과 가장 작을 때의 값의 합은 얼마일까요?`,src:NEW,bub:'주사위 각 면의 눈 중에서 가장 큰 수와 가장 작은 수를 생각해 보세요.',kind:'num',a:v,after:1,go:D({k:'shape',cells}),tips:['주사위 각 면의 눈 중에서 가장 큰 수와 가장 작은 수를 생각해 보세요.','모든 눈의 합에서 보이지 않는 면의 눈을 빼요.','한 주사위에서 마주 보는 두 면이 함께 가려지면, 그 두 면의 합은 어떻게 놓아도 같아요.'],win:`가장 클 때 ${all}－${least}＝${hi}, 가장 작을 때 ${all}－${most}＝${josa(lo,'이에요','예요')}. ${hi}＋${lo}＝${josa(v,'이에요','예요')}.`,how}]};
/* 1-8: [변의 수, 사람 수]. 한 변을 사람 수만큼 나누면 한 명이 둘레를 변의 수만큼 가진다 */
const CAKES=[[4,5],[3,4],[5,6],[3,5],[5,4],[4,6]];
const cakeTwin=k=>{const[N,n]=CAKES[k%CAKES.length],K=CAKE[N],all=N*n,cuts=Array.from({length:n},(_,i)=>[K.mid,unit(K.P,n,i*N)]),
grow=p=>cuts.map(([a,b],i)=>[a,[a[0]+(b[0]-a[0])*Math.min(1,p*n-i),a[1]+(b[1]-a[1])*Math.min(1,p*n-i)]]).filter((_,i)=>p*n>i);
const how=[
{t:'겉면의 초콜릿 양이 같으려면 둘레를 똑같이 나눠야 해요. 먼저 꼭짓점에서 선을 그어 가운데를 찾아요.',f:'선을 그어 중심 찾기',go:seq(mv('c',200,V=>{V.cuts=[];V.gap=0;V.split=0}),mv('c',900,(V,p)=>{V.spoke=p}),mv('c',200,V=>{V.center=1}))},
{t:`각 변을 ${n}등분해요. 둘레의 칸을 하나씩 세어 봐요.`,f:`둘레: ${N}×${n}＝${all}(칸)`,ask:Q(`${K.name}의 각 변을 ${n}칸씩 나누면 둘레는 모두 몇 칸일까요?`,all,'칸',`변은 ${N}개예요.`),go:seq(mv('c',200,V=>{V.spoke=0}),mv('c',2000,(V,p)=>{V.units=Math.round(p*all)}))},
{t:`${n}명이 똑같이 가지려면 한 명이 둘레를 ${N}칸씩 가져야 해요.`,f:`한 명의 둘레: ${all}÷${n}＝${N}(칸)`,ask:Q(`${n}명이 똑같이 나누면 한 명이 둘레를 몇 칸씩 가질까요?`,N,'칸',`${all}칸을 ${n}명이 나눠요.`)},
{t:`가운데에서 둘레가 ${N}칸씩 되는 곳까지 칼선을 그어 잘라요.`,f:`${N}칸마다 한 번씩 자르기`,go:seq(mv('c',1400,(V,p)=>{V.cuts=grow(p)}),mv('c',800,(V,p)=>{V.gap=.16*p}))},
{t:'정말 넓이도 같을까요? 조각을 삼각형으로 나누면 높이가 모두 같아요. 그래서 밑변의 합이 같으면 넓이도 같아요.',f:`조각마다 밑변의 합: ${N}칸`,ask:Q('둘째 조각의 둘레를 삼각형의 밑변으로 보면, 밑변의 합은 몇 칸일까요?',N,'칸','둘째 조각이 가진 둘레의 칸을 세어 보세요.'),go:mv('c',300,V=>{V.split=1;V.units=all})},
{t:`그래서 가장 적게는 ${n}조각이에요. 시작하는 점을 옮겨 ${N}칸마다 잘라도 돼요.`,f:`조각의 최소: ${n}조각`,ask:Q(`${n}명이 케이크와 초콜릿을 똑같이 나눌 때 조각은 가장 적게 몇 개일까요?`,n,'조각','한 명이 한 조각씩 가지면 돼요.'),go:mv('c',400,V=>{V.split=0;V.units=0;V.center=0})}];
return[{q:'케이크의 양뿐만 아니라 겉면에 발라져 있는 초콜릿의 양까지 똑같이 나누려고 합니다. 케이크 윗면 그림에 케이크를 나누는 방법을 그려보세요. 케이크 조각이 최소가 될 때는 몇 조각일까요?',sub:`<span class="c-fit">(윗면이 ${K.name}인 케이크를 ${n}명이 똑같이 나누어 먹어요.)</span>`,src:NEW,kind:'num',a:n,u:'조각',after:1,say:'칼선을 긋고 조각의 수를 써요.',go:C({k:'draw',loaf:K.loaf,x:158,y:38,Z:192,poly:K.P,mid:K.mid,img:K.img,q:n,n}),tips:['겉면의 초콜릿의 양을 같게 하려면 케이크 둘레를 몇 등분으로 나누어야 할지 생각해 보세요.','밑변의 길이와 높이가 같은 삼각형은 넓이가 같아요.','가운데에서 변까지의 거리는 어느 변이나 같아요.'],win:`둘레를 ${all}칸으로 나누고 가운데에서 ${N}칸씩 자르면 ${n}조각이에요.`,how}]};
/* 1-9: [가로, 세로]. 책처럼 중점에 닿고 네 번 튕긴다. 출발점은 ㄱ에서 W－세로÷2－세로×3 */
const LANES=[[46,12],[37,10],[62,16]];
const laneSize=n=>{if(n<LANES.length)return LANES[n];const H=[8,10,12,16,18][n*3%5],m=H/2-2;for(let t=n*7;;t++){const W=H*3.5+2+t%m;if(!LANES.some(q=>q[0]===W&&q[1]===H))return[W,H]}};
const laneTwin=n=>{const[W,H]=laneSize(n),h=H/2,y=W-h-3*H;return[{q:`코딩봇이 가로 ${W} cm, 세로 ${H} cm인 직사각형의 선분 ㄱㄴ 위의 한 점에서 오른쪽 위로 45°로 출발하여 ㄷㄹ 위의 중점에 도착했습니다. 코딩봇의 출발점과 가장 가까운 꼭짓점까지의 거리는 얼마일까요?`,src:NEW,bub:'도착 지점에서의 빛의 경로를 그리고 삼각형의 특징을 생각해 보세요.',kind:'num',a:y,u:'cm',after:1,say:'도착점부터 끌어 45° 선을 그어 볼 수 있어요.',go:Lb({k:'lane',W,H,e:h,start:+(H*.46).toFixed(1),draw:1}),tips:['도착 지점에서의 빛의 경로를 그리고 삼각형의 특징을 생각해 보세요.','45°로 가면 가로로 간 거리와 세로로 간 거리가 같아요.','벽에서 벽까지 갈 때 가로로 몇 cm 갈까요?'],win:`${W}－${h}－${H}－${H}－${H}＝${y}, 가장 가까운 꼭짓점까지의 거리는 ${y} cm예요.`,how:laneBook({W,H,y,low:32})}]};

Object.assign(GAME,{
'1-5':{board:MB,twin:diceTwin,
idea:()=>[{q:'전개도에서 접었을 때 마주 보는 두 면을 짝지어 보세요. 짝을 이루는 면의 눈의 합은 7이에요.',src:'책 22쪽',kind:'board',say:'마주 보는 두 면을 차례로 눌러요.',go:D({k:'net'}),tips:['전개도에서 한 칸을 건너뛴 두 면은 접으면 마주 보게 돼요.','6의 눈과 1의 눈은 마주 봐요.'],win:'6과 1, 5와 2, 4와 3이 마주 봐요. 합은 모두 7이에요.',how:[{t:'한 줄에서 한 칸 건너 있는 면은 접으면 마주 봐요. 4와 3이 짝이에요.',f:'4＋3＝7',go:mv('d',300,V=>{V.pairs=[[4,3]]})},{t:'6과 1도 한 칸 건너 있어요.',f:'6＋1＝7',go:mv('d',300,V=>{V.pairs=[[4,3],[6,1]]})},{t:'남은 5와 2가 마주 봐요.',f:'5＋2＝7',go:mv('d',300,V=>{V.pairs=[[4,3],[6,1],[5,2]]})}]},
{q:'주사위 한 개의 여섯 면의 눈의 합은 얼마일까요?',src:NEW,kind:'num',a:21,go:D({k:'net',count:1}),tips:['여섯 면의 눈을 하나씩 더해 보세요.','마주 보는 면끼리 묶으면 7이 세 번이에요.'],win:'1＋2＋3＋4＋5＋6＝21이에요.',how:[{t:'마주 보는 두 면을 한 묶음으로 해요. 묶음마다 합이 7이에요.',f:'1＋6, 2＋5, 3＋4',go:mv('d',600,V=>{V.pairs=[[6,1],[5,2],[4,3]]})},{t:'7이 세 묶음이니까 21이에요.',f:'7×3＝21',ask:Q('7씩 세 묶음이면 모두 몇일까요?',21,'','7을 3번 더해요.'),go:mv('d',1500,(V,p)=>{V.cnt=Math.max(1,Math.ceil(p*6))})}]},
{q:'주사위를 굴려서 1, 2, 3의 눈이 한꺼번에 보이게 해 보세요.',src:NEW,kind:'board',say:'단추를 눌러 주사위를 굴려요.',go:D({k:'roll',d:{f:6,t:5,r:3}}),tips:['4, 5, 6 가운데 하나라도 보이면 반대쪽에 1, 2, 3 중 하나가 숨어 있어요.','6이 보이는 동안에는 1이 보이지 않아요.'],win:'1, 2, 3은 서로 마주 보지 않아서 한 꼭짓점에 모여요.',how:[{t:'6은 1과 마주 봐요. 위로 두 번 굴리면 6이 뒤로 가고 1이 앞으로 와요.',f:'6이 숨으면 1이 보여요',go:async(B,h)=>{const s=B.d();await s.anim(h,200,V=>{V.d={f:2,t:6,r:3}});await h.wait(400);await s.anim(h,200,V=>{V.d={f:1,t:2,r:3}})}},{t:'그러면 1, 2, 3이 한 꼭짓점에 함께 보여요.',f:'1, 2, 3은 한 꼭짓점'}]},
{q:'보이는 면의 눈이 6, 5, 3인 주사위예요. 보이지 않는 세 면의 눈의 합은 얼마일까요?',src:NEW,kind:'num',a:7,go:D({k:'roll',d:{f:6,t:5,r:3},fixed:1}),tips:['여섯 면의 눈의 합을 먼저 떠올려 보세요.','21에서 보이는 눈을 빼요.'],win:'21－(6＋5＋3)＝7이에요.',how:[{t:'보이는 눈을 더해요.',f:'보이는 눈: 6＋5＋3＝14',ask:Q('보이는 세 면의 눈의 합은 몇일까요?',14,'','세 수를 더해요.')},{t:'21에서 14를 빼면 7이에요.',f:'안 보이는 눈: 21－14＝7',ask:Q('21에서 14를 빼면 몇일까요?',7,'','전체에서 보이는 것을 빼요.'),go:async(B,h)=>{await h.wait(300);await h.text(200,250,'21－14＝7',{size:26,bg:1})}}]}],
hint:()=>[{q:'다음 주사위 중에서 나머지와 다른 한 개는 무엇일까요?',src:'책 24쪽 Q1',kind:'pick',picks:['①','②','③','④','⑤'],a:3,go:D({k:'five'}),tips:['1, 2, 3 세 눈은 한 꼭짓점에 모여요. 4, 5, 6도 그래요.','한 꼭짓점을 돌며 눈이 커지는 방향을 견주어 보세요.'],win:'④번 주사위만 4, 5, 6의 눈이 시계 반대 방향으로 배열되어 있어요.',how:q1how()},
{q:'마주보는 두 면의 눈의 합이 7인 똑같은 주사위 3개를 다음과 같이 이어붙였을 때, 주사위끼리 만나 보이지 않는 면의 눈의 합은 얼마일까요?',src:'책 24쪽 Q2',kind:'num',a:17,go:D({...rowS(3,60,Q2),y:120}),tips:['가운데 주사위의 두 면은 마주 보는 면이에요.','세 번째 주사위의 왼쪽 면은 오른쪽 면과 마주 봐요.','똑같은 주사위이니 눈이 도는 방향도 같아요.'],win:'5＋7＋5＝17이에요.',how:q2how()}],
book:()=>[{q:'다음과 같이 마주보는 두 면의 눈의 합이 7인 주사위 3개를 이어붙였습니다. 바닥면을 포함한 겉면의 눈의 합이 가장 클 때의 값과 가장 작을 때의 값의 합은 얼마일까요?',src:'책 23쪽',bub:'주사위 각 면의 눈 중에서 가장 큰 수와 가장 작은 수를 생각해 보세요.',kind:'num',a:98,after:1,go:D({...rowS(3,60),y:120}),tips:['주사위 각 면의 눈 중에서 가장 큰 수와 가장 작은 수를 생각해 보세요.','모든 눈의 합에서 보이지 않는 면의 눈을 빼요.','맨 끝의 맞닿은 면에 어떤 눈을 놓을지 정해요.'],win:'가장 클 때 63－9＝54, 가장 작을 때 63－19＝44예요. 54＋44＝98이에요.',how:bookHow()}],
hard:s=>{const p=deal('1-5',1,s,p=>p.n>=4&&p.n<=6);return[{q:`마주보는 두 면의 눈의 합이 7인 주사위 ${p.n}개를 한 줄로 이어붙였습니다. 바닥면을 포함한 겉면의 눈의 합이 ${['가장 클 때의 값은 얼마일까요?','가장 작을 때의 값은 얼마일까요?','가장 클 때의 값과 가장 작을 때의 값의 합은 얼마일까요?'][p.t]}`,src:NEW,kind:'num',a:p.v,go:D({...rowS(p.n,p.n>4?38:46),y:125}),tips:['가운데 주사위는 마주 보는 두 면이 가려져요.','양 끝의 맞닿은 면에 어떤 눈을 놓을지 생각해 보세요.'],win:[`${21*p.n}－${7*(p.n-2)+2}＝${p.hi}`,`${21*p.n}－${7*(p.n-2)+12}＝${p.lo}`,`${p.hi}＋${p.lo}＝${p.v}`][p.t]+`, 답은 ${josa(p.v,'이에요','예요')}.`,how:hardHow(p)}]},
play:s=>{const r=R0(s*53+11);r();const one=()=>ALL[Math.floor(r()*ALL.length)];let A,B,C2,T;do{A=one();B=one();C2=one();T=9+Math.floor(r()*11)}while(A.r-C2.r===T-14);
return[{q:`양 끝의 주사위를 굴려서, 세 주사위를 붙였을 때 맞닿는 네 면의 눈의 합이 ${josa(T,'이','가')} 되게 해 보세요. 한 번에 맞히면 별을 받아요.`,src:NEW,kind:'board',say:'굴린 다음 「붙이기」를 눌러요.',go:D({k:'play',D:[A,B,C2],T}),tips:['가운데 주사위의 두 면은 합이 늘 7이에요.','왼쪽 주사위의 ㉠과 오른쪽 주사위의 ㉣을 더하면 얼마가 되어야 할까요?'],win:v=>`맞닿는 면의 합이 ${josa(T,'이에요','예요')}. ${v?'맞아요!':'한 번에 맞혔어요!'}`,star:v=>v===0,
how:[{t:'가운데 주사위의 두 면은 마주 보는 면이라 합이 7이에요.',f:'㉡＋㉢＝7',go:mv('d',300,V=>{V.msg='㉡＋㉢＝7'})},{t:`그러면 ㉠과 ㉣의 합이 ${josa(T-7,'이면','면')} 돼요.`,f:`㉠＋㉣＝${T}－7＝${T-7}`,ask:Q(`㉠＋㉣은 얼마가 되어야 할까요?`,T-7,'','전체 합에서 7을 빼요.'),go:mv('d',300,V=>{V.msg=`㉠＋㉣＝${T-7}`})},{t:'㉠과 ㉣은 1부터 6까지의 눈이에요. 두 눈의 합이 맞게 되도록 굴려요. 방법은 여러 가지예요.',f:'두 눈의 합 맞추기'}]}]}},
'1-8':{board:MB,twin:cakeTwin,
idea:()=>[{q:'겉면에 초콜릿을 바른 케이크를 그림처럼 3조각으로 잘랐어요. 초콜릿이 가장 적은 조각은 어느 것일까요?',src:'책 34쪽',kind:'pick',picks:['왼쪽 조각','가운데 조각','오른쪽 조각'],a:1,go:C(strips),tips:['초콜릿은 케이크의 바깥 면에만 발라져 있어요.','자른 면에는 초콜릿이 없어요.'],win:'가운데 조각은 잘린 두 면에 초콜릿이 없어서 가장 적어요.',how:[{t:'바깥쪽 테두리가 초콜릿이에요. 양쪽 조각은 세 방향에 있어요.',f:'양쪽 조각: 3개의 변',go:mv('c',600,V=>{V.hi=0})},{t:'가운데 조각은 위와 아래 두 곳에만 있어요.',f:'가운데 조각: 2개의 변',go:mv('c',600,V=>{V.hi=1})}]},
{q:'윗면을 크기가 같은 정사각형 9개로 나누었어요. 초콜릿이 발라진 옆면은 모두 몇 개일까요?',src:NEW,kind:'num',a:12,say:'바깥 면을 눌러 세어 볼 수 있어요.',go:C({k:'grid',count:1,grid9:1}),tips:['바깥에 닿은 칸만 초콜릿이 있어요.','모퉁이 칸은 초콜릿 면이 2개예요.'],win:'한 변에 3개씩, 4변이니까 12개예요.',how:[{t:'한 변에 초콜릿 면이 3개씩이에요.',f:'한 변: 3개',ask:Q('한 변에는 초콜릿 면이 몇 개일까요?',3,'개','변 하나만 세어 보세요.'),go:mv('c',600,(V,p)=>{V.rim=[0,1,2].slice(0,Math.ceil(p*3))})},{t:'네 변을 모두 세면 12개예요.',f:'3×4＝12(개)',go:mv('c',1500,(V,p)=>{V.rim=Array.from({length:Math.max(3,Math.round(p*12))},(_,i)=>i)})}]},
{q:'3명이 초콜릿까지 똑같이 나누려면 한 명이 초콜릿 면을 몇 개씩 가져야 할까요?',src:NEW,kind:'num',a:4,go:C({k:'grid',grid9:1}),tips:['초콜릿 면은 모두 12개였어요.','12개를 3명이 똑같이 나눠요.'],win:'12÷3＝4(개)예요.',how:[{t:'초콜릿 면은 모두 12개예요.',f:'초콜릿 면: 12개',go:mv('c',1200,(V,p)=>{V.rim=Array.from({length:Math.round(p*12)},(_,i)=>i)})},{t:'12개를 3명이 나누면 4개씩이에요.',f:'12÷3＝4(개)',ask:Q('12개를 3명이 똑같이 나누면 몇 개씩일까요?',4,'개','12를 3으로 나눠요.')}]},
{q:'높이가 같은 케이크 조각의 양이 같으려면 무엇이 같아야 할까요?',src:'책 37쪽',kind:'pick',picks:['윗면의 넓이','윗면의 모양','자른 선의 길이'],a:0,go:C({k:'fan',cuts:BOOKCUT,gap:.18}),tips:['케이크의 양은 밑면의 넓이×높이예요.','높이는 모두 같아요.'],win:'높이가 같으니 윗면의 넓이가 같으면 양이 같아요. 모양은 달라도 돼요.',how:[{t:'케이크의 양은 밑면의 넓이에 높이를 곱해요.',f:'양＝밑면의 넓이×높이'},{t:'높이가 모두 같으니까 윗면의 넓이만 같으면 돼요.',f:'넓이가 같으면 양도 같음',go:mv('c',600,V=>{V.hi=0})}]}],
hint:()=>[{q:'다음과 같이 케이크를 크기가 같은 9개의 정사각형으로 나누었습니다. 겉면에 발라져 있는 초콜릿의 양까지 똑같이 나누려면 어떻게 나누어야 할까요?',src:'책 36쪽 Q1',kind:'board',say:'사람을 고르고 칸을 눌러 나눠요.',go:C({k:'grid',group:1,nums:1,grid9:1}),tips:['초콜릿이 있는 바깥 면이 몇 개인지 먼저 세어 보세요.','한 명은 칸 3개, 초콜릿 면은 모두를 3으로 나눈 만큼이에요.'],win:'(①, ②, ④), (③, ⑥, ⑧), (⑤, ⑦, ⑨)처럼 나누면 돼요. 다른 묶음도 있어요.',how:q1cake()},
{q:'다음 여러 가지 모양의 삼각형 중 넓이가 가장 큰 것은 어느 것일까요?',src:'책 36쪽 Q2',kind:'pick',picks:['가','나','다','라','모두 같아요'],a:4,go:C({k:'tri'}),tips:['밑변의 길이와 높이를 칸으로 세어 보세요.','삼각형의 넓이＝밑변의 길이×높이÷2예요.'],win:'밑변의 길이와 높이가 같으므로 삼각형의 넓이는 모두 같아요.',how:q2tri()}],
book:()=>[{q:'케이크의 양뿐만 아니라 겉면에 발라져 있는 초콜릿의 양까지 똑같이 나누려고 합니다. 케이크 윗면 그림에 케이크를 나누는 방법을 그려보세요. 케이크 조각이 최소가 될 때는 몇 조각일까요?',sub:'<span class="c-fit">(3명이 똑같이 나누어 먹어요.)</span>',src:'책 35쪽',kind:'num',a:3,u:'조각',after:1,say:'칼선을 긋고 조각의 수를 써요.',go:C({k:'draw',loaf:1,x:158,y:38,Z:192}),tips:['겉면의 초콜릿의 양을 같게 하려면 케이크 둘레를 몇 등분으로 나누어야 할지 생각해 보세요.','밑변의 길이와 높이가 같은 삼각형은 넓이가 같아요.','가운데에서 변까지의 거리는 어느 변이나 같아요.'],win:'둘레를 12칸으로 나누고 가운데에서 4칸씩 자르면 3조각이에요.',how:cakeBook()}],
hard:s=>{const n=4+s%2,p=deal('1-8',2,s),first=(p.p||0)%4;return[{q:`이번에는 ${n}명이 나누어 먹어요. 둘레를 같은 길이로 나누는 점을 찍었어요. 케이크와 옆면의 초콜릿을 모두 똑같이 나누도록 가운데 점에서 선을 그어 보세요.`,src:NEW,kind:'board',say:'둘레의 점을 눌러 선을 긋고 「나누었어요」를 눌러요.',go:C({k:'rim',m:n,n,first}),tips:['둘레가 몇 칸인지 세고 사람 수로 나눠 보세요.','한 명은 몇 칸씩 가져야 할까요?'],win:`둘레 ${4*n}칸을 ${n}명이 4칸씩 가지면 넓이와 초콜릿이 모두 같아요.`,how:hardCake(n,first)}]},
play:s=>{const L=[[3,2],[3,3],[3,4],[4,2],[4,4],[5,2],[5,4],[3,6],[2,4],[5,5]],[m,n]=L[s%L.length],side=4*m/n;return[{q:`케이크를 ${n}명이 나누어 먹어요. 가운데에서 칼선을 그어 자르고 저울에 올려 보세요. 넓이와 초콜릿이 모두 같으면 성공이에요.`,src:NEW,kind:'board',say:'둘레의 점을 눌러 선을 긋고 저울에 올려요.',go:C({k:'rim',m,n,play:1,x:40}),tips:['둘레의 칸을 사람 수로 나눠 보세요.','가운데에서 잘라야 초콜릿이 같으면 넓이도 같아요.'],win:v=>`모두 같아요. ${v?'맞아요!':'한 번에 맞혔어요!'}`,star:v=>v===0,
how:[{t:`둘레는 ${4*m}칸이에요. 사람 수 ${josa(n,'으로','로')} 나눠요.`,f:`${4*m}÷${n}＝${side}(칸)`,ask:Q(`${n}명이 똑같이 나누면 한 명이 둘레를 몇 칸씩 가질까요?`,side,'칸','둘레의 칸 수를 사람 수로 나눠요.'),go:mv('c',200,V=>{V.sel=[];V.cuts=[];V.bar=null;V.gap=0})},{t:`가운데에서 ${side}칸마다 칼선을 그어요.`,f:`${side}칸마다 자르기`,go:async(B,h)=>{const q=B.c();for(let i=0;i<n;i++)await q.anim(h,300,V=>{V.sel=Array.from({length:i+1},(_,k)=>k*side);V.cuts=V.sel.map(k=>[[3,3],rimPt(k,m)])});await q.anim(h,500,(V,p)=>{V.gap=.14*p})}}]}]}},
'1-9':{board:MB,twin:laneTwin,layout:laneLay,
idea:()=>[{q:'손전등을 끌어 빛의 방향을 바꿔 보세요. 들어오는 각과 나가는 각을 살펴보세요.',src:'책 38쪽',kind:'board',say:'손전등을 좌우로 끌어요.',go:Lb({k:'mirror',drag:1,goal:3}),tips:['점선은 거울과 수직인 법선이에요.','두 각의 크기를 견주어 보세요.'],win:'들어오는 입사각과 나가는 반사각은 항상 같아요. 이것이 빛의 반사 법칙이에요.',how:[{t:'거울에 수직인 점선을 법선이라고 해요. 빛이 들어오는 각이 입사각이에요.',f:'입사각: 법선과 들어오는 빛',go:mv('l',900,(V,p)=>{V.a=Math.round(20+25*p)})},{t:'빛을 더 눕혀도 나가는 각이 똑같이 따라 커져요.',f:'입사각＝반사각',go:mv('l',900,(V,p)=>{V.a=Math.round(45+20*p)})}]},
{q:'입사각이 35°이면 반사각은 몇 도일까요?',src:NEW,kind:'num',a:35,u:'°',go:Lb({k:'mirror',a0:35,hideOut:1}),tips:['방금 손전등을 움직일 때 두 각이 어땠나요?','빛의 반사 법칙을 떠올려 보세요.'],win:'입사각과 반사각은 같으니 35°예요.',how:[{t:'입사각은 법선과 들어오는 빛 사이의 각이에요.',f:'입사각: 35°'},{t:'반사각은 입사각과 같아서 35°예요.',f:'반사각＝입사각＝35°',ask:Q('반사각은 몇 도일까요?',35,'°','두 각은 서로 같아요.'),go:mv('l',300,V=>{V.out=1})}]},
{q:'빛이 거울과 50°를 이루며 들어와요. 입사각은 몇 도일까요?',src:NEW,kind:'num',a:40,u:'°',go:Lb({k:'mirror',a0:40,hideOut:1,mir:'wall'}),tips:['입사각은 거울이 아니라 법선에서 재요.','법선은 거울과 수직이에요.'],win:'90°－50°＝40°예요.',how:[{t:'법선과 거울이 이루는 각은 90°예요.',f:'법선과 거울: 90°',ask:Q('법선과 거울이 이루는 각은 몇 도일까요?',90,'°','수직이라는 말을 떠올려요.')},{t:'90°에서 50°를 빼면 입사각 40°예요.',f:'입사각: 90－50＝40(°)',ask:Q('90°에서 50°를 빼면 몇 도일까요?',40,'°','90－50을 계산해요.'),go:mv('l',300,V=>{V.out=1})}]},
{q:'코딩봇이 45°로 가요. 가로로 5 cm 가는 동안 세로로 몇 cm 올라갈까요?',src:NEW,kind:'num',a:5,u:'cm',go:Lb({k:'lane',W:12,H:5,nodim:1,nogray:1,start:5}),tips:['45°로 가면 직각이등변삼각형이 생겨요.','가로와 세로의 길이를 견주어 보세요.'],win:'45°로 가면 가로로 간 길이와 세로로 간 길이가 같아요. 5 cm예요.',how:[{t:'45°로 가면 두 각이 45°인 직각삼각형이 생겨요.',f:'직각이등변삼각형',go:mv('l',900,(V,p)=>{V.path=[[0,5],[5,0],[10,5]];V.route=1;V.len=5*p})},{t:'두 변의 길이가 같으니까 세로도 5 cm예요.',f:'가로 5 cm＝세로 5 cm',ask:Q('두 각이 45°인 직각삼각형에서 가로가 5 cm면 세로는 몇 cm일까요?',5,'cm','두 변의 길이가 같아요.'),go:mv('l',300,V=>{V.tris=[[[0,5],[5,0],[5,5]]];V.dims=[[[0,5],[5,5],'5 cm',18]]})}]}],
hint:()=>[{q:'코딩봇이 도착한 지점에서 ㄹ까지의 거리는 얼마일까요?',src:'책 40쪽 Q1',kind:'num',a:7,u:'cm',go:Lb(BOOKLANE),tips:['도착한 곳은 ㄷㄹ의 어디일까요?','ㄷㄹ의 길이는 직사각형의 세로와 같아요.'],win:'도착한 지점이 선분 ㄷㄹ의 중점이므로 7 cm예요.',how:q1lane()},
{q:'코딩봇이 출발점에서 45°로 출발하여 도착점에 도착했을 때 검은색 선과 이루는 각도는 얼마일까요?',src:'책 40쪽 Q2',kind:'num',a:45,u:'°',go:Lb(BOOKLANE),tips:['빛의 반사 법칙에서 들어온 각과 나가는 각은 어떤 사이일까요?','도착점에서 거꾸로 출발해 보면 어떨까요?'],win:'반사될 때마다 각이 같으므로 도착할 때에도 45°예요.',how:q2lane()}],
book:()=>[{q:'코딩봇이 가로 52 cm, 세로 14 cm인 직사각형의 선분 ㄱㄴ 위의 한 점에서 45°로 출발하여 ㄷㄹ 위의 중점에 도착했습니다. 코딩봇의 출발점과 가장 가까운 꼭짓점까지의 거리는 얼마일까요?',src:'책 39쪽',bub:'도착 지점에서의 빛의 경로를 그리고 삼각형의 특징을 생각해 보세요.',kind:'num',a:3,u:'cm',after:1,say:'도착점부터 끌어 45° 선을 그어 볼 수 있어요.',go:Lb({...BOOKLANE,draw:1}),tips:['도착 지점에서의 빛의 경로를 그리고 삼각형의 특징을 생각해 보세요.','45°로 가면 가로로 간 거리와 세로로 간 거리가 같아요.','벽에서 벽까지 갈 때 가로로 몇 cm 갈까요?'],win:'52－7－14－14－14＝3, 가장 가까운 꼭짓점까지의 거리는 3 cm예요.',how:laneBook()}],
hard:s=>{const p=deal('1-9',2,s,p=>p.H>=8&&p.W!==52&&p.n<=6&&p.W<=p.H*4),eq=p.e*2===p.H;return[{q:`코딩봇이 가로 ${p.W} cm, 세로 ${p.H} cm인 직사각형의 선분 ㄱㄴ 위의 한 점에서 오른쪽 위로 45°로 출발하여 ${eq?'ㄷㄹ 위의 중점':`ㄹ에서 ${p.H-p.e} cm 떨어진 ㄷㄹ 위의 점`}에 도착했습니다. 코딩봇의 출발점과 가장 가까운 꼭짓점까지의 거리는 얼마일까요?`,src:NEW,kind:'num',a:p.v,u:'cm',say:'도착점부터 끌어 45° 선을 그어 볼 수 있어요.',go:Lb({k:'lane',W:p.W,H:p.H,e:p.e,start:p.H*.46,draw:1}),tips:['도착점에서 거꾸로 45°로 가 보세요.','벽에서 벽까지 갈 때 가로로 세로의 길이만큼 가요.'],win:`거꾸로 가면 출발점은 ㄱ에서 ${p.y} cm인 곳이에요. 답은 ${p.v} cm예요.`,how:hardLane(p)}]},
play:s=>{const p=deal('1-9',1,s,p=>p.H>=8&&p.H<=20&&p.n<=5&&p.W<=p.H*4),hit=y=>{const q=bounce(y,p.W,p.H);return q[q.length-1][1]===p.e},start=[Math.round(p.H/2),1,p.H-1,2,p.H-2].find(y=>!hit(y));
let y1=p.y;return[{q:'코딩봇의 출발점을 위아래로 옮겨서 도착점에 닿게 해 보세요. 한 번에 닿으면 별을 받아요.',src:NEW,kind:'board',say:'코딩봇을 끌어 옮기고 「출발」을 눌러요.',go:Lb({k:'lane',W:p.W,H:p.H,e:p.e,start,play:1,y1,cy:132}),tips:['도착점에서 거꾸로 45°로 가면 어디에 닿을까요?','벽에서 벽까지 갈 때 가로로 세로의 길이만큼 가요.'],win:v=>`도착했어요! ${v?'맞아요!':'한 번에 닿았어요!'}`,star:v=>v===0,
how:[{t:'도착점에서 거꾸로 45°로 길을 따라가면 출발점이 나와요.',f:'도착점에서 거꾸로',go:mv('l',1600,(V,q)=>{V.path=bounce(y1,p.W,p.H).slice().reverse();V.route=1;V.bot=0;V.len=p.W*q})},{t:`거꾸로 간 길이 왼쪽 벽에 닿은 곳이 출발점이에요. ㄱ에서 ${y1} cm인 곳이에요.`,f:`출발점: ㄱ에서 ${y1} cm`,ask:Q('거꾸로 간 길의 끝은 ㄱ에서 몇 cm일까요?',y1,'cm','벽에서 벽까지 가로로 간 길이를 세어 보세요.'),go:mv('l',300,V=>{V.y=y1})}]}]}}});
})();
