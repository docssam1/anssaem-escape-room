/* 1-4, 2-1, 3-4의 풀이(어드바이저) */
(()=>{
const sum=a=>a.reduce((x,y)=>x+y,0),plus=a=>a.join('＋');
const nap=(br,ms)=>br.fast?0:br.wait(ms);

/* ===== 1-4 쌓기나무 ===== */
const clip=(g,k)=>g.map(r=>r.map(h=>Math.min(h,k)));
const at=(g,f)=>g.flatMap((r,y)=>r.map((h,x)=>f(h,x,y)?[x,y]:null)).filter(Boolean);
const rowName=(D,y)=>D===1?'한 줄':D===2?['앞줄','뒷줄'][y]:D===3?['앞줄','가운데 줄','뒷줄'][y]:`앞에서 ${y+1}째 줄`;
const rowSum=(g,y)=>{const a=g[y].filter(Boolean);return a.length>1?`${rowName(g.length,y)}: ${plus(a)}＝${sum(a)}`:`${rowName(g.length,y)}: ${a[0]||0}`};
/* 지금까지 본 줄(done)은 초록, 지금 보는 줄(now)은 주황과 노랑. 지금 줄의 수는 하나씩 쓴다 */
const rowsGo=(g,done,now)=>async(B,br)=>{const old=done.flatMap(y=>at(g,(h,x,v)=>h&&v===y)),cur=now.flatMap(y=>at(g,(h,x,v)=>h&&v===y));
  for(let n=br.fast?cur.length:0;n<=cur.length;n++){const num={},marks=[];[...old,...cur.slice(0,n)].forEach(([x,y],i)=>{num[x+','+y]=g[y][x];marks.push([x,y,g[y][x],i>=old.length])});await B.scene(g,{br,marks,plan:{num,lit:cur.map(String)}});if(n<cur.length)await nap(br,420)}};
/* 바탕그림의 줄마다 더하기. groups는 한 번에 말할 줄의 묶음 */
const rowBeats=(g,groups)=>{const D=g.length,all=[...Array(D).keys()],tot=total(g),sums=all.map(y=>sum(g[y]));
  return[...groups.map((ys,i)=>({t:i?`이어서 ${ys.map(y=>rowName(D,y)).join(', ')}도 자리마다 수를 써요.`:`${rowName(D,ys[0])}부터 봐요. 자리마다 쌓인 개수를 위에 써요.`,f:ys.map(y=>rowSum(g,y)),go:rowsGo(g,groups.slice(0,i).flat(),ys)})),
    {t:`줄마다 센 수를 모두 더하면 ${tot}개예요.`,f:`모두: ${plus(sums)}＝${tot}(개)`,ask:{q:'줄마다 센 수를 더하면 모두 몇 개일까요?',a:tot,u:'개',tip:`${josa(plus(sums),'을','를')} 차례로 더해요.`},go:rowsGo(g,all,[])}]};
/* 층 보기: k층(0부터)까지만 남기고 그 층의 쌓기나무를 하나씩 센다 */
const layerGo=(g,k)=>async(B,br)=>{const cells=at(g,h=>h>k),h=clip(g,k+1);
  for(let n=br.fast?cells.length:0;n<=cells.length;n++){const num={},marks=cells.slice(0,n).map(([x,y],i)=>{num[x+','+y]=i+1;return[x,y,i+1,true]});await B.scene(g,{br,h,marks,plan:{num,lit:cells.map(String)}});if(n<cells.length)await nap(br,330)}};
const layersOf=g=>Array.from({length:tallest(g)},(_,k)=>layer(g,k));
const layerBeats=(g,intro)=>{const L=layersOf(g),tot=total(g),up=L.slice(1);
  return[{t:`${intro}1층은 ${L[0]}개예요. 하나씩 짚으며 세어요.`,f:`1층: ${L[0]}개`,ask:{q:'1층에 놓인 쌓기나무는 몇 개일까요?',a:L[0],u:'개',tip:'바닥에 닿아 있는 것만 세어요. 위에 얹힌 것은 빼요.'},go:layerGo(g,0)},
    {t:`위층으로 올라가며 세어요. ${up.map((n,i)=>`${i+2}층은 ${n}개`).join(', ')}예요.`,f:up.map((n,i)=>`${i+2}층: ${n}개`),go:async(B,br)=>{for(let k=br.fast?up.length:1;k<=up.length;k++){await layerGo(g,k)(B,br);await nap(br,350)}}},
    {t:`층마다 센 수를 더하면 ${tot}개예요.`,f:`모두: ${plus(L)}＝${tot}(개)`,ask:{q:'층마다 센 수를 더하면 모두 몇 개일까요?',a:tot,u:'개'},go:(B,br)=>{const num={};at(g,h=>h).forEach(([x,y])=>num[x+','+y]=g[y][x]);return B.scene(g,{br,plan:{num}})}}]};
/* 정육면체 채우기 */
const cubeBeats=g=>{const n=side(g),tot=total(g),W=g[0].length,D=g.length,H=tallest(g),N=n**3,more=Array.from({length:n},(_,k)=>n*n-layer(g,k));
  /* 가장 긴 쪽의 칸에 1, 2, 3 … */
  const long=W===n?at(g,(h,x,y)=>h&&y===0):D===n?at(g,(h,x)=>h&&x===0):at(g,h=>h===H).slice(0,1);
  const edge=async(B,br)=>{const num={},marks=long.map(([x,y],i)=>{const t=long.length===1?n:i+1;num[x+','+y]=t;return[x,y,t,true]});await B.scene(g,{br,marks,plan:{num,lit:long.map(String)}})};
  const full=(B,br)=>B.scene(g,{br,cube:n});
  return[{t:`가장 긴 쪽을 찾아요. 가로 ${W}칸, 세로 ${D}칸, 높이 ${H}층이에요. 정육면체는 모두 ${n}개씩이어야 해요.`,f:`한 모서리: ${n}개`,ask:{q:'가장 작은 정육면체의 한 모서리에는 쌓기나무가 몇 개일까요?',a:n,u:'개',tip:'가로, 세로, 높이 가운데 가장 긴 쪽을 봐요.'},go:edge},
    {t:`한 모서리가 ${n}개인 정육면체를 만들어요. 모두 ${N}개가 필요해요.`,f:`정육면체: ${n}×${n}×${n}＝${N}`,ask:{q:'이 정육면체를 만드는 쌓기나무는 모두 몇 개일까요?',a:N,u:'개',tip:`${n}×${n}×${josa(n,'이에요','예요')}.`},go:full},
    {t:`이미 ${tot}개가 있으니까 ${N}개에서 빼요. ${N-tot}개가 더 필요해요.`,f:`더 필요: ${N}－${tot}＝${N-tot}(개)`,ask:{q:'더 필요한 쌓기나무는 몇 개일까요?',a:N-tot,u:'개',tip:'정육면체의 개수에서 지금 있는 개수를 빼요.'},go:full},
    {t:'층마다 더 놓은 주황색을 세어 더해도 같아요.',f:[`층마다 더 놓은 것`,`${plus(more)}＝${N-tot}(개)`],go:full}]};
const bookHow=g=>{const L=layerBeats(g,'지금 있는 쌓기나무부터 세어요. '),C=cubeBeats(g);
  return[L[0],{...L[1],f:[...L[1].f,`지금: ${plus(layersOf(g))}＝${total(g)}(개)`],t:`${L[1].t} 모두 ${total(g)}개예요.`},...C]};
/* 세 방향 모양에 맞게 쌓기. L은 가장 적게 쌓은 모양 */
const LOOK=['top','front','right'];
const stackGo=(g,h,nums)=>(B,br)=>{const num={},marks=[];at(h,v=>v).forEach(([x,y])=>{num[x+','+y]=h[y][x];if(nums)marks.push([x,y,h[y][x],true])});return B.scene(g,{br,h,marks,plan:{num},look:LOOK,same:true})};
const stackBeats=(g,L)=>{const top=clip(L,1),m=tallest(L),mid=top.map((r,y)=>r.map((v,x)=>L[y][x]===m?m:v)),n1=total(top),a1=total(mid)-n1,lo=total(L),a2=lo-total(mid);
  const B1={t:`위에서 본 모양은 1층의 모양이에요. 색칠된 ${n1}칸에 하나씩 놓아요.`,f:`1층: ${n1}개`,ask:{q:'위에서 본 모양대로 놓으면 1층에는 몇 개가 필요할까요?',a:n1,u:'개',tip:'위에서 본 모양의 칸을 세어요.'},go:stackGo(g,top,1)};
  const B2={t:`앞과 옆에서 ${m}층이 보이는 줄이 있어요. 두 줄이 만나는 자리를 ${m}층으로 올려요.`,f:`${m}층 올리기: ${n1}＋${a1}＝${n1+a1}(개)`,ask:{q:'앞에서 본 모양에서 가장 높은 줄은 몇 층일까요?',a:m,u:'층',tip:'앞에서 본 모양의 칸을 아래에서부터 세어요.'},go:stackGo(g,mid,1)};
  const B3={t:a2?`앞과 옆에서 본 높이가 모자란 줄에 ${a2}개를 더 놓아요. 그러면 세 모양이 모두 맞아요.`:'이제 앞과 옆에서 본 모양도 모두 맞아요.',f:`가장 적게: ${a2?plus([n1,a1,a2]):plus([n1,a1])}＝${lo}(개)`,ask:{q:'세 모양이 모두 맞게 가장 적게 쌓으면 몇 개일까요?',a:lo,u:'개',tip:'모자라는 줄에만 더 놓아요.'},go:stackGo(g,L,1)};
  return[B1,B2,B3]};
const viewGo=(g,kinds,view,h)=>(B,br)=>B.scene(g,{br,h,view,look:kinds});

HOW['1-4']={
  idea:(s,i,q)=>{const g=CUBES.idea;
    if(i===0){const B=layerBeats(g,'층마다 나누어 세어 볼게요. ');return B}
    if(i===1)return rowBeats(g,[[0],[1,2]]);
    if(i===2)return layerBeats(g,'층을 하나씩 나누어 봐요. ');
    if(i===3)return[{t:'위에서 내려다보면 1층의 모양이 그대로 보여요.',f:'위: 1층의 모양',go:viewGo(g,['top'],'top')},
      {t:'앞에서 보면 줄마다 가장 높은 층까지만 보여요.',f:'앞: 줄마다 가장 높은 층',ask:{q:'앞에서 볼 때 가장 높은 곳은 몇 층일까요?',a:Math.max(...views(g).front),u:'층'},go:viewGo(g,['top','front'],'front')},
      {t:'옆에서 볼 때도 줄마다 가장 높은 층의 모양이 보여요.',f:'옆: 줄마다 가장 높은 층',go:viewGo(g,['top','front','right'],'right')}];
    return[{t:'쌓기나무를 1층만 남기고 위에서 내려다봐요.',f:'1층만 남긴 모양',ask:{q:'1층의 모양이 그대로 보이는 것은 어느 쪽일까요?',picks:['위','앞','옆'],a:0,tip:'바닥의 칸이 모두 보이는 쪽을 골라요.'},go:viewGo(g,['top'],'top',clip(g,1))},
      {t:'위층을 다시 올려도 위에서 본 모양은 그대로예요. 1층의 모양과 같아요.',f:'위에서 본 모양＝1층의 모양',go:viewGo(g,['top'],'top')}]},
  hint:(s,i)=>{if(i<4){const g=CUBES.hint[i].g;return rowBeats(g,g.length>2?[[0],[1,2]]:g.map((_,y)=>[y]))}
    const g=CUBES.build,b=stackBeats(g,g);if(i===4)return b;
    const H=range(views(g)).H,hi=total(H);
    return[{...b[0],t:`${b[0].t.replace('놓아요.','놓고')} 높은 가운데 칸을 ${tallest(g)}층으로 올려요.`,f:[b[0].f,b[1].f],go:b[1].go},b[2],
      {t:`세 모양을 그대로 두고 더 쌓으면 ${hi}개까지도 돼요. 문제는 가장 적은 개수를 물었어요.`,f:`가장 많이: ${hi}개, 가장 적게: ${total(g)}개`,go:stackGo(g,H,1)}]},
  book:[bookHow(CUBES.book)],
  hard:(s,i,q)=>bookHow(q.d.g),
  play:(s,i,q)=>{const g=q.d.g;return stackBeats(g,range(views(g)).L)}
};

/* ===== 2-1 고장 난 계산기 ===== */
const P=w=>pretty(w);
const typed=(b,k,mark)=>(B,br)=>B.type(b,k,br,mark);
/* 누른 차례를 수와 기호로 나눈다 */
const parts=w=>w.match(/\d+|[-+*/]/g);
const makeHow=(n,ws)=>{const b=[3,5,7],[a,c,d]=ws,[x,op,y]=parts(a),[u,v,z]=parts(c);
  return[{t:`3, 5, 7이 아닌 ${josa(x,'과','와')} ${josa(y,'으로','로')} 만들어요. 버튼 세 번과 ＝예요.`,f:`${n} 만들기: ${P(a)}＝${n}`,ask:{q:`${x}에 얼마를 더하면 ${n}일까요?`,a:+y,tip:`${n}에서 ${josa(x,'을','를')} 빼 보세요.`},go:typed(b,a+'=')},
    {t:`빼기로도 돼요. ${u}에서 ${josa(z,'을','를')} 빼요.`,f:`${n} 만들기: ${P(c)}＝${n}`,ask:{q:`${u}에서 얼마를 빼면 ${n}일까요?`,a:+z},go:typed(b,c+'=')},
    {t:'이렇게도 만들 수 있어요. 방법은 여러 가지예요.',f:`${n} 만들기: ${P(d)}＝${n}`,go:typed(b,d+'=')}]};
/* 힌트 8개: [말, 누른 단추, 손글씨, 물음] */
const HINT=[
  [['77은 80보다 3 작아요. 7을 누르지 않고 80－3으로 바꿔요.','','77＝80－3',['80에서 얼마를 빼면 77일까요?',3]],['먼저 12 더하기 80까지 눌러요.','12+80','누른 것: 12＋80'],['이어서 －3을 누르고 ＝를 눌러요.','12+80-3=','12＋80－3＝89',['12에 80을 더하고 3을 빼면 얼마일까요?',89]]],
  [['74는 80－6, 27은 30－3으로 바꿔요.','','74＝80－6, 27＝30－3',['30에서 얼마를 빼면 27일까요?',3]],['괄호가 없어요. 30－3을 빼는 것은 30을 빼고 3을 더하는 것과 같아요.','80-6-30','80－6－30'],['마지막에 3을 더하고 ＝를 눌러요.','80-6-30+3=','80－6－30＋3＝47',['80－6－30＋3은 얼마일까요?',47]]],
  [['7은 10－3으로 바꿔요. 그러면 (10－3)×9예요.','','7＝10－3',['10에서 얼마를 빼면 7일까요?',3]],['계산기는 누른 차례대로 계산해요. 7을 먼저 만들어요.','10-3','7 만들기: 10－3'],['이어서 ×9를 누르면 방금 만든 7에 9를 곱해요.','10-3*9=','(10－3)×9＝63',['7에 9를 곱하면 얼마일까요?',63]]],
  [['5×(10－3)은 괄호가 없으면 5×10－3으로 계산돼요. 값이 달라져요.','5*10-3=','5×10－3＝47 (틀려요)'],['곱하는 두 수는 순서를 바꿔도 돼요. 7×5로 바꾸고 7을 먼저 만들어요.','10-3','5×7＝7×5＝(10－3)×5',['10에서 얼마를 빼면 7일까요?',3]],['이어서 ×5를 누르고 ＝를 눌러요.','10-3*5=','(10－3)×5＝35',['7에 5를 곱하면 얼마일까요?',35]]],
  [['53에는 5와 3이 있어요. 53을 60－7로 바꿔요.','','53＝60－7',['60에서 얼마를 빼면 53일까요?',7]],['먼저 12 더하기 60까지 눌러요.','12+60','누른 것: 12＋60'],['이어서 －7을 누르고 ＝를 눌러요.','12+60-7=','12＋60－7＝65',['12＋60－7은 얼마일까요?',65]]],
  [['35는 3과 5가 있어요. 41－6으로 바꿔요.','','35＝41－6',['41에서 얼마를 빼면 35일까요?',6]],['괄호가 없으니 먼저 100에서 41을 빼요.','100-41','100－41'],['41은 6만큼 더 뺀 것이라 6을 도로 더해요.','100-41+6=','100－41＋6＝65',['100－41＋6은 얼마일까요?',65]]],
  [['135에는 3과 5가 있어요. 141－6으로 바꿔요.','','135＝141－6',['141에서 얼마를 빼면 135일까요?',6]],['135를 먼저 만들어요. 141－6까지 눌러요.','141-6','135 만들기: 141－6'],['이어서 ×8을 눌러요. 만든 135에 8을 곱해요.','141-6*8=','(141－6)×8＝1080',['135에 8을 곱하면 얼마일까요?',1080]]],
  [['곱셈을 먼저 해야 해요. 6×35는 35×6과 같으니 35부터 만들어요. 35는 29＋6이에요.','29+6','253＋6×35＝35×6＋253',['29에 얼마를 더하면 35일까요?',6]],['만든 35에 6을 곱해요.','29+6*6','(29＋6)×6＝210',['35에 6을 곱하면 얼마일까요?',210]],['253은 260－7이에요. 260을 더하고 7을 빼요.','29+6*6+260-7=','(29＋6)×6＋260－7＝463',['210에 253을 더하면 얼마일까요?',463]]]];
const hintHow=i=>HINT[i].map(([t,k,f,a])=>({t,f,go:typed(CALC.hint[i].b,k),...(a?{ask:{q:a[0],a:a[1]}}:{})}));
const calcBook=()=>{const b=CALC.book.broken,w=CALC.book.way,n=w.length+1;
  const conv=(whole,a,c,extra)=>({t:`${extra}${josa(whole,'은','는')} 3, 5, 7이 있어요. ${a}－${josa(c,'으로','로')} 바꿔요.`,f:`${whole}＝${a}－${c}`,ask:{q:`${a}에서 얼마를 빼면 ${whole}일까요?`,a:c,tip:`${josa(`${a}－${whole}`,'을','를')} 구해요.`},go:typed(b,`${a}-${c}=`)});
  return[conv(753,801,48,'누르지 못하는 수부터 바꿔요. '),conv(537,601,64,''),conv(735,801,66,''),
    {t:'곱셈을 먼저 해야 하는데 괄호가 없어요. 그래서 9×537을 맨 앞으로 옮기고 537×9로 눌러요.',f:['753＋9×537－735','＝537×9＋753－735'],go:typed(b,'',b)},
    {t:'537 자리에 601－64를 먼저 누르고 ×9를 눌러요.',f:'537×9: (601－64)×9',ask:{q:'537에 9를 곱하면 얼마일까요?',a:4833},go:typed(b,w.slice(0,8))},
    {t:'753을 더해요. 801－48을 이어서 눌러요.',f:'753 더하기: ＋801－48',go:typed(b,w.slice(0,15))},
    {t:`735를 빼는 것은 801을 빼고 66을 더하는 거예요. ＝까지 모두 ${n}번이에요.`,f:['735 빼기: －801＋66',`최소 횟수: ${n}번`],ask:{q:'＝까지 세면 버튼을 모두 몇 번 누를까요?',a:n,u:'번',tip:'601－64×9, ＋801－48, －801＋66, ＝을 하나씩 세어요.'},go:typed(b,w+'=')}]};
/* 새 문제: 값 → 첫 수 → 이어 누르기 → ＝ */
const calcMade=p=>{const T=parts(p.way),n0=T[0],steps=[];for(let k=1;k<T.length;k+=2)steps.push([T[k],T[k+1]]);
  const NAME={'+':['더해요','더하면'],'-':['빼요','빼면'],'*':['곱해요','곱하면']};
  const out=[{t:`먼저 무엇을 만들어야 하는지 알아요. ${p.t}의 값은 ${josa(p.v,'이에요','예요')}.`,f:p.t===String(p.v)?`만들 수: ${p.v}`:`${p.t}＝${p.v}`,ask:p.t===String(p.v)?{q:'만들어야 하는 수는 얼마일까요?',a:p.v}:{q:`${josa(p.t,'은','는')} 얼마일까요?`,a:p.v},go:typed(p.b,'',p.b)},
    {t:`고장 난 ${josa(p.b.join(', '),'을','를')} 쓰지 않는 ${n0}부터 눌러요.`,f:`첫 수: ${n0}`,ask:{q:'눌러지지 않는 버튼은 몇 개일까요?',a:p.b.length,u:'개'},go:typed(p.b,n0)}];
  let k=n0,v=+n0;
  steps.forEach(([op,m],i)=>{const u=v;v=OPS[op](v,+m);k+=op+m;const end=i===steps.length-1;
    out.push({t:`${u}에 ${josa(m,'을','를')} ${NAME[op][0]}. ${end?`＝를 누르면 ${josa(v,'이','가')} 나와요.`:`화면이 ${josa(v,'이','가')} 돼요.`}`,f:`${u}${P(op)}${m}＝${v}`,...(end?{}:{ask:{q:`${u}에 ${josa(m,'을','를')} ${NAME[op][1]} 얼마일까요?`,a:v}}),go:typed(p.b,end?k+'=':k)})});
  if(!steps.length)out.push({t:`＝를 누르면 ${josa(p.v,'이','가')} 나와요.`,f:`${n0}＝${p.v}`,go:typed(p.b,n0+'=')});
  /* 말은 일곱 개까지. 넘치면 가운데를 잇는다 */
  while(out.length>6){const b=out.splice(out.length-3,1)[0],nx=out[out.length-2];out[out.length-2]={...nx,t:`${b.t} ${nx.t}`,f:[].concat(b.f,nx.f)}}
  out.push({t:`누른 횟수는 ＝까지 ${p.par}번이에요. 다른 방법으로 만들어도 괜찮아요.`,f:`누른 횟수: ${p.par}번`,ask:{q:'＝까지 세면 버튼을 몇 번 눌렀을까요?',a:p.par,u:'번',tip:'숫자와 기호, ＝을 하나씩 세어요.'},go:typed(p.b,p.way+'=')});
  return out};
const playCalc=p=>{const T=parts(p.way),n0=T[0],rest=p.way.slice(n0.length);
  return[{t:`${josa(p.v,'은','는')} 고장 난 숫자가 있어요. 가까운 ${n0}부터 눌러요.`,f:`첫 수: ${n0}`,ask:{q:'눌러지지 않는 버튼은 몇 개일까요?',a:p.b.length,u:'개'},go:typed(p.b,n0)},
    {t:`이어서 ${josa(P(rest),'을','를')} 누르고 ＝를 눌러요. 모두 ${p.par}번이에요.`,f:[`${P(p.way)}＝${p.v}`,`누른 횟수: ${p.par}번`],ask:{q:'＝까지 세면 버튼을 몇 번 누를까요?',a:p.par,u:'번'},go:typed(p.b,p.way+'=')}]};

HOW['2-1']={
  idea:[
    [{t:'3, 5, 7 버튼은 빠져 있어서 눌러도 아무 수도 나오지 않아요.',f:'고장 난 버튼: 3, 5, 7',go:typed([3,5,7],'',[3,5,7])},
      {t:'대신 남은 숫자로 만들 수 있어요. 1＋2를 누르면 3이 돼요.',f:'3 만들기: 1＋2＝3',go:typed([3,5,7],'1+2=',[3,5,7])}],
    makeHow(3,['1+2','4-1','9-6']),makeHow(5,['1+4','6-1','9-4']),makeHow(7,['1+6','8-1','9-2']),
    [{t:'750＋3에는 7, 5, 3이 있어요. 이 계산기로는 누를 수 없어요.',f:'750＋3 → 누를 수 없어요',go:typed([3,5,7],'',[3,5,7])},
      {t:'735＋18에도 7, 3, 5가 있어요. 역시 누를 수 없어요.',f:'735＋18 → 누를 수 없어요',go:typed([3,5,7],'',[3,5,7])},
      {t:'801－48에는 고장 난 숫자가 없어요. 누르면 753이 나와요.',f:'801－48＝753',ask:{q:'801에서 얼마를 빼면 753일까요?',a:48},go:typed([3,5,7],'801-48=')}]],
  hint:HINT.map((_,i)=>hintHow(i)),
  book:[calcBook()],
  hard:(s,i,q)=>calcMade(q.d.p),
  play:(s,i,q)=>playCalc(q.d.p)
};

/* ===== 3-4 다리, 한붓그리기, 방과 문 ===== */
const degOf=(F,k)=>F.e.filter(e=>e[0]==k||e[1]==k).length;
const other=(F,i,v)=>F.e[i][0]==v?F.e[i][1]:F.e[i][0];
const oddsIn=F=>Object.keys(F.p).filter(k=>degOf(F,k)%2);
/* 가장 긴 길. [[선, 떠난 점]]. 홀수점이 없거나 2개면 모든 선을 지난다 */
const walkOf=(F,starts)=>{let best=[],steps=0;const used=new Set(),path=[];
  const go=v=>{if(path.length>best.length)best=path.slice();if(best.length===F.e.length||++steps>2e5)return;F.e.forEach((e,i)=>{if(best.length===F.e.length||used.has(i)||(e[0]!=v&&e[1]!=v))return;used.add(i);path.push([i,v]);go(other(F,i,v));used.delete(i);path.pop()})};
  const odd=oddsIn(F);(starts||(odd.length?odd:Object.keys(F.p))).forEach(k=>{if(best.length<F.e.length)go(k)});return best};
const fig=F=>B=>{const t=B.t();t.set(F);return t};
/* 점(땅)을 하나씩 눌러 선의 수를 센다 */
const countGo=(F,before,now)=>async(B,br)=>{const t=fig(F)(B);for(let n=br.fast?now.length:1;n<=now.length;n++){const k=now[n-1];t.pose({count:[...before,...now.slice(0,n)],lit:F.e.map((e,i)=>e[0]==k||e[1]==k?i:-1).filter(i=>i>=0)});await nap(br,800)}if(br.fast)t.pose({count:[...before,...now]})};
/* 길을 from번째 선부터 to번째까지 하나씩 그린다 */
const drawGo=(F,path,from,to)=>async(B,br)=>{const t=fig(F)(B);
  if(br.fast)return t.pose({path:path.slice(0,to)});t.pose({path:path.slice(0,from),start:path[from]&&path[from][1]});await br.wait(350);
  for(let n=from+1;n<=to;n++){t.pose({path:path.slice(0,n),anim:true});await br.wait(F.map?1100:650)}};
const startGo=(F,k)=>B=>fig(F)(B).pose({count:Object.keys(F.p),start:k});
const countBeats=F=>{const K=Object.keys(F.p),h=Math.ceil(K.length/2),A=K.slice(0,h),Z=K.slice(h),odd=oddsIn(F).length;
  const line=l=>`선의 수: ${l.map(k=>degOf(F,k)).join(', ')}개`;
  return[{t:'점을 하나씩 짚으며 그 점에 모인 선을 세어요.',f:line(A),go:countGo(F,[],A)},
    {t:'남은 점도 모두 세어요. 홀수인 점은 주황색이 돼요.',f:line(Z),go:countGo(F,A,Z)},
    {t:odd?`홀수가 적힌 점만 세면 ${odd}개예요.`:'홀수가 적힌 점이 하나도 없어요.',f:`홀수점: ${odd}개`,ask:{q:'선이 홀수 개 모인 점은 모두 몇 개일까요?',a:odd,u:'개',tip:'1, 3, 5가 적힌 점만 세어요.'},go:(B)=>fig(F)(B).pose({count:K})}]};
/* 그려 보기: 그릴 수 있으면 둘로 나누어 끝까지, 없으면 막히는 데까지 */
const drawBeats=F=>{const path=walkOf(F),odd=oddsIn(F),n=F.e.length,half=Math.ceil(path.length/2),ok=path.length===n;
  return[{t:odd.length===2?'홀수점 하나에서 출발해 선을 따라가요.':odd.length?'홀수점에서 출발해 보아요. 선을 따라 가 볼게요.':'홀수점이 없으니 어느 점에서 출발해도 돼요.',f:`선은 모두 ${n}개`,go:drawGo(F,path,0,half)},
    ok?{t:odd.length?'남은 선까지 모두 지나 다른 홀수점에서 끝났어요.':'남은 선까지 모두 지나 출발한 점으로 돌아왔어요.',f:`${n}개 모두 한 번씩 → 할 수 있어요`,go:drawGo(F,path,half,path.length)}
      :{t:`더 갈 선이 없어요. 홀수점이 ${odd.length}개라서 선 ${n-path.length}개가 남아요.`,f:[`남은 선: ${n-path.length}개`,'한붓그리기: 할 수 없어요'],go:drawGo(F,path,half,path.length)}]};
const hintFig=i=>{const F=FIG.f[i],c=countBeats(F),d=drawBeats(F),K=Object.keys(F.p);
  return[{t:'점마다 모인 선을 세어 홀수점을 찾아요.',f:`홀수점: ${F.odd}개`,ask:{q:'이 도형에서 선이 홀수 개 모인 점은 몇 개일까요?',a:F.odd,u:'개',tip:'점마다 모인 선을 하나씩 세어요.'},go:countGo(F,[],K)},...d]};
/* 다리 */
const bridge=()=>FIG.bridge;
const bridgeWalk=()=>{const F=bridge(),path=walkOf(F,Object.keys(F.p)),half=4,left=F.e.length-path.length;
  return[{t:'아무 땅에서나 출발해 다리를 건너 봐요.',f:'다리는 모두 7개',go:drawGo(F,path,0,half)},
    {t:`이어서 건너다 보면 더 갈 다리가 없어요. 다리가 ${left}개 남아요.`,f:`남은 다리: ${left}개`,ask:{q:'한 번씩만 건너면 가장 많이 몇 개까지 건널 수 있을까요?',picks:['5개','6개','7개'],a:1,tip:'일곱 개를 모두 건너려고 하면 꼭 막혀요.'},go:drawGo(F,path,half,path.length)},
    {t:'까닭을 알려면 땅마다 다리가 몇 개인지 세어 봐야 해요.',f:'땅마다 다리의 수를 세어요',go:B=>fig(F)(B).pose({})}]};
const bridgeCount=()=>{const F=bridge(),K=Object.keys(F.p);
  return[{t:'섬에 이어진 다리를 하나씩 세어요. 5개예요.',f:`섬: ${degOf(F,'섬')}개 → 홀수`,go:countGo(F,[],['섬'])},
    {t:'북쪽, 남쪽, 동쪽 땅도 세어요. 모두 3개씩이에요.',f:['북: 3개, 남: 3개','동: 3개 → 홀수'],ask:{q:'북쪽 땅에 이어진 다리는 몇 개일까요?',a:degOf(F,'북'),u:'개'},go:countGo(F,['섬'],['북','남','동'])},
    {t:'네 곳 모두 다리가 홀수 개예요.',f:`홀수인 땅: ${oddsIn(F).length}곳`,go:B=>fig(F)(B).pose({count:K})}]};
const bridgeNo=()=>{const F=bridge(),K=Object.keys(F.p),path=walkOf(F,K);
  return[{t:'지나가는 땅은 들어가는 다리와 나오는 다리가 짝을 이뤄요. 그러면 짝수 개예요.',f:'지나가는 땅: 짝수 개',go:countGo(F,[],K)},
    {t:'홀수인 땅은 출발하거나 도착하는 곳이어야 해요. 그런 자리는 2곳뿐이에요.',f:`홀수인 땅 ${oddsIn(F).length}곳 > 2곳`,ask:{q:'출발하는 곳과 도착하는 곳은 모두 몇 곳까지일까요?',a:2,u:'곳'},go:B=>fig(F)(B).pose({count:K})},
    {t:'그래서 7개의 다리를 한 번씩만 모두 건널 수는 없어요.',f:'결론: 건널 수 없어요',go:drawGo(F,path,path.length,path.length)}]};
const startDraw=()=>{const F=FIG.f[0],path=walkOf(F),odd=oddsIn(F),K=Object.keys(F.p),half=4;
  return[{t:'먼저 홀수점을 찾아요. 선이 3개 모인 두 점이에요.',f:`홀수점: ${odd.length}개`,ask:{q:'이 도형의 홀수점은 몇 개일까요?',a:odd.length,u:'개'},go:startGo(F,null)},
    {t:'홀수점 한 곳에서 출발해 선을 따라가요.',f:'출발: 홀수점',go:drawGo(F,path,0,half)},
    {t:'남은 선을 모두 지나면 다른 홀수점에서 끝나요.',f:['도착: 다른 홀수점',`선 ${F.e.length}개를 한 번씩`],go:drawGo(F,path,half,path.length)}]};
const ruleHow=()=>[
  {t:'①은 홀수점이 2개예요. 한 홀수점에서 다른 홀수점까지 그려져요.',f:'①: 홀수점 2개 → 할 수 있어요',go:drawGo(FIG.f[0],walkOf(FIG.f[0]),0,FIG.f[0].e.length)},
  {t:'홀수점이 없는 별도 돼요. 출발한 점으로 돌아와요.',f:'④: 홀수점 0개 → 할 수 있어요',go:drawGo(FIG.f[3],walkOf(FIG.f[3]),0,FIG.f[3].e.length)},
  {t:'홀수점이 4개인 ②는 막혀서 선이 남아요.',f:'②: 홀수점 4개 → 할 수 없어요',ask:{q:'홀수점은 출발점과 도착점, 몇 곳에만 쓸 수 있을까요?',a:2,u:'곳'},go:drawGo(FIG.f[1],walkOf(FIG.f[1]),0,walkOf(FIG.f[1]).length)}];
/* 방과 문 */
const nameOf=k=>k==='O'?'밖':k;
const doorGo=(p,o)=>(B,br)=>{const d=B.d();d.set(p);d.pose(o)};
const doorWalk=(p,path,from,to,tags,N)=>(B,br)=>{const d=B.d();d.set(p);return d.go(path.slice(0,to),from,br,tags,N)};
const doorBeats=(p,level)=>{const D=degree(p),R=Object.keys(p.rooms).sort(),s=startOf(p),path=level==='book'?'C D G F C A B D E B H G E H O'.split(' '):route(p),n=p.doors.length,N={dots:R.length+1,lines:n};
  const lines=[];for(let i=0;i<R.length;i+=4)lines.push(R.slice(i,i+4).map(k=>`${k} ${D[k]}`).join(', ')+'개');lines.push(`밖: ${D.O}개`);
  const tags={},countNow=async(B,br,keys)=>{const d=B.d();d.set(p);const t={};for(let i=0;i<keys.length;i++){t[keys[i]]=D[keys[i]];if(!br.fast){d.pose({tags:t,lit:[keys[i]],...N});await br.wait(420)}}d.pose({tags:t,...N})},
  /* 방과 밖에 점을 찍고, 문마다 그 문을 지나는 선을 하나씩 긋는다 */
  netNow=async(B,br)=>{const d=B.d();d.set(p);if(!br.fast){for(let i=1;i<=N.dots;i++){d.pose({dots:i,fresh:1});await br.wait(170)}for(let i=1;i<=n;i++){d.pose({dots:N.dots,lines:i,fresh:1});await br.wait(240)}}d.pose(N)};
  R.concat('O').forEach(k=>tags[k]=D[k]);const oddTags={[s]:D[s],O:D.O};
  const picks=[s,...R.filter(k=>k!==s&&D[k]%2===0).filter((_,i)=>i%3===1).slice(0,2)].sort();
  const cut=Math.ceil(path.length/2),show=l=>l.map(nameOf).join('－');
  /* 지나간 길을 말마다 지난 만큼만 쓴다 */
  const ways=(a,z)=>{const L=[];for(let i=a;i<z;i+=6)L.push((i?'－':'')+show(path.slice(i,Math.min(i+6,z))));return L};
  const ex=R.find(k=>k!==s&&D[k]>2)||R[0];
  return[{t:'방과 밖에 점을 찍고, 문을 지나는 선으로 점을 이어요.',f:`점: 방 ${R.length}개와 밖, 선: 문 ${n}개`,go:netNow},
    {t:'점마다 모인 선의 수를 세어요. 방에 있는 문의 수와 같아요.',f:lines,ask:{q:`${ex}방에는 문이 몇 개 있을까요?`,a:D[ex],u:'개',tip:`${ex}방의 벽에서 끊긴 곳을 세어요.`},go:(B,br)=>countNow(B,br,R.concat('O'))},
    {t:`문이 홀수 개인 곳은 ${s}방과 밖, 2곳뿐이에요.`,f:`홀수점: ${s}와 밖 (2개)`,ask:{q:'문이 홀수 개인 곳은 밖까지 모두 몇 곳일까요?',a:2,u:'곳',tip:'밖으로 난 문도 세어요.'},go:doorGo(p,{tags,lit:[s,'O'],...N})},
    {t:`홀수점 두 곳이 출발점과 도착점이에요. 밖에 도착해야 하니까 ${s}방에서 출발해요.`,f:`출발: ${s}방, 도착: 밖`,ask:{q:'어느 방에서 출발해야 할까요?',picks:picks.map(k=>k+'방'),a:picks.indexOf(s),tip:'밖에서 끝나니 다른 홀수점이 출발점이에요.'},go:doorGo(p,{path:[s],tags:oddTags,lit:[s],...N})},
    {t:`${s}방에서 출발해 문을 하나씩 지나요. 지나간 문은 닫혀요.`,f:ways(0,cut+1),go:doorWalk(p,path,1,cut+1,oddTags,N)},
    {t:`남은 문을 모두 지나면 밖이에요. 문 ${n}개를 한 번씩 지났어요. 다른 길도 있어요.`,f:[...ways(cut+1,path.length),`문 ${n}개 → 밖 도착`],join:1,go:doorWalk(p,path,cut+1,path.length,oddTags,N)}]};

HOW['3-4']={
  idea:(s,i,q)=>{if(i===0)return bridgeWalk();if(i===1)return bridgeCount();if(i===2)return bridgeNo();if(i===3)return countBeats(FIG.f[0]);if(i===4)return startDraw();if(i<8)return countBeats(q.d.F);return ruleHow()},
  hint:(s,i)=>i<4?hintFig(i):ruleHow(),
  book:[doorBeats(BOOK,'book')],
  hard:(s,i,q)=>doorBeats(q.d.p),
  play:(s,i,q)=>doorBeats(q.d.p)
};
})();
