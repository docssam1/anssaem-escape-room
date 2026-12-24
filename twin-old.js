/* 1-4, 2-1, 3-4의 「책과 다른 새 문제」 twin(n). n=0,1,2는 정해 둔 세 문제, 3부터는 n으로 정해지는 새 문제 */
(()=>{
const pickAt=(L,n)=>L[Math.floor(R0(n*7919+11)()*L.length)];

/* ===== 1-4 쌓기나무: 가장 작은 정육면체(한 모서리 4개) =====
   g[앞에서 몇째 줄][왼쪽에서 몇째 칸]. 뒤로 갈수록, 왼쪽으로 갈수록 같거나 높게 두어 가려진 기둥이 없다 */
const CUBE3=[
  [[1,1,1,1],[3,2,1,1]],        /* 가로가 가장 길다 */
  [[1,0],[2,1],[3,1],[3,2]],    /* 세로가 가장 길다 */
  [[2,2,1],[4,3,2]]];           /* 높이가 가장 높다 */
let cubePool;
/* 그 밖의 새 모양: 가로, 세로, 높이 가운데 하나만 4이고 쌓기나무는 10~15개(12개는 책과 같은 수라 뺀다) */
const pool=()=>{if(cubePool)return cubePool;cubePool=[[],[],[]];const fixed=CUBE3.map(g=>JSON.stringify(g));
  [[0,4,2,3],[1,2,4,3],[2,3,2,4],[2,2,3,4],[2,3,3,4]].forEach(([kind,W,D,H])=>{const g=Array.from({length:D},()=>Array(W).fill(0));
    (function go(k){if(k===W*D){const t=total(g);
        if(t<10||t>15||t===12||tallest(g)!==H||!g.every(r=>r[0])||!g.some(r=>r[W-1])||!g[D-1][0])return;
        if(kind===0&&!g[0].every(Boolean))return;
        if(!fixed.includes(JSON.stringify(g)))cubePool[kind].push(g.map(r=>r.slice()));return}
      const y=Math.floor(k/W),x=k%W,lo=y?g[y-1][x]:0,hi=x?g[y][x-1]:H;
      for(let h=lo;h<=hi;h++){g[y][x]=h;go(k+1)}g[y][x]=0})(0)});
  return cubePool};
const cubeAt=n=>n<3?CUBE3[n]:pickAt(pool()[n%3],n);
const cubeTwin=n=>{const g=cubeAt(n),m=side(g),t=total(g),N=m**3;
  return[{q:'다음 쌓기나무 모양에 쌓기나무를 더 쌓아 가장 작은 정육면체 모양을 만들려고 합니다. 더 필요한 쌓기나무의 개수는 몇 개일까요?',sub:'(단, 쌓기나무를 공중에 띄울 수 없고, 쌓기나무 사이에 빈틈은 없습니다.)',src:NEW,
    bub:'만들 수 있는 정육면체의 가로줄, 세로줄, 높이에 놓인 쌓기나무 개수를 생각해 보세요.',kind:'num',a:N-t,d:{g},go:b=>b.shape(g,'memo'),
    tips:['가로, 세로, 높이 가운데 가장 긴 쪽에는 쌓기나무가 몇 개 있나요?','정육면체는 가로, 세로, 높이가 모두 같아요. 지금 있는 쌓기나무는 층마다 세어 보세요.','만들어야 하는 정육면체의 개수에서 지금 있는 쌓기나무의 개수를 빼요.'],
    after:b=>b.fill(m),win:`쌓기나무 ${t}개로 이루어진 모양이고, 가장 작은 정육면체는 ${m}×${m}×${m}＝${N}(개)예요. ${N}－${t}＝${N-t}(개)가 더 필요해요.`,
    how:HOW['1-4'].hard(0,0,{d:{g}})}]};

/* ===== 2-1 고장 난 계산기: A＋m×B－C ===== */
/* 고장 난 숫자가 든 수는 [a, 기호, b]로 바꾼다. 누르는 숫자가 가장 적은 것 */
const CALC3=[
  {b:[2,4,6],m:8,A:[625,700,'-',75],B:[462,500,'-',38],C:[584,583,'+',1]},
  {b:[4,6,8],m:7,A:[296,295,'+',1],B:[468,500,'-',32],C:[518,517,'+',1]},
  {b:[2,5,8],m:13,A:[823,900,'-',77],B:[254,300,'-',46],C:[562,601,'-',39]}];
const calcMake=n=>{const r=R0(n*977+31),int=(a,z)=>a+Math.floor(r()*(z-a+1));
  for(;;){const b=[];while(b.length<3){const d=int(2,8);if(!b.includes(d))b.push(d)}b.sort();
    const ok=v=>![...String(v)].some(c=>b.includes(+c));
    /* 백의 자리가 고장이면 몇백(또는 몇백1)－두 자리, 일의 자리만 고장이면 세 자리±한 자리 */
    const part=short=>{for(let t=0;t<400;t++){const v=int(201,899);if(ok(v))continue;const h=Math.floor(v/100);
        if(short){if(!b.includes(h)&&!b.includes(Math.floor(v/10)%10))for(const[a,op]of[[v-1,'+'],[v+1,'-']])if(ok(a))return[v,a,op,1]}
        else if(b.includes(h))for(const a of[(h+1)*100,(h+1)*100+1]){const d=a-v;if(d>9&&d<100&&ok(a)&&ok(d))return[v,a,'-',d]}}return null};
    /* 더 적은 숫자로 바꾸는 방법이 없는지 모두 견준다 */
    const least=q=>{const[v,a,,d]=q,len=String(a).length+String(d).length;for(let x=1;x<1000;x++)if(ok(x))for(const y of[v-x,x-v])if(y>0&&ok(y)&&String(x).length+String(y).length<len)return false;return true};
    const ms=[6,7,8,9].filter(ok),s=int(0,2),p={b,m:ms[int(0,ms.length-1)],A:part(s===0),B:part(false),C:part(s===2)};
    if(''+b!=='3,5,7'&&p.m&&p.A&&p.B&&p.C&&new Set([p.A[0],p.B[0],p.C[0]]).size===3&&[p.A,p.B,p.C].every(least))return p}};
const calcAt=n=>{const p=n<3?CALC3[n]:calcMake(n),[B,a,op,d]=p.B,[A,a1,o1,d1]=p.A,[C,a2,o2,d2]=p.C,flip=o2==='-'?'+':'-';
  const k1=`${a}${op}${d}`,k2=`${k1}*${p.m}`,k3=`${k2}+${a1}${o1}${d1}`,way=`${k3}-${a2}${flip}${d2}`;
  return{...p,A,B,C,pa:p.A,pb:p.B,pc:p.C,k1,k2,k3,way,par:way.length+1,v:A+p.m*B-C,text:`${A}＋${p.m}×${B}－${C}`}};
const typed=(b,k)=>(B,br)=>B.type(b,k,br,[]);
const calcHow=p=>{const{b,m,A,B,C,k1,k2,k3,way,par}=p;
  const conv=(part,head)=>{const[v,a,op,d]=part,add=op==='+';
    return{t:`${head}${josa(v,'은','는')} 고장 난 숫자가 있어요. ${add?`${a}＋${josa(d,'으로','로')}`:`${a}－${josa(d,'으로','로')}`} 바꿔요.`,f:`${v}＝${a}${add?'＋':'－'}${d}`,
      ask:{q:`${a}에서 얼마를 ${add?'더하면':'빼면'} ${v}일까요?`.replace('에서 얼마를 더하면','에 얼마를 더하면'),a:d,tip:add?`${v}－${josa(a,'을','를')} 구해요.`:`${a}－${josa(v,'을','를')} 구해요.`},go:typed(b,`${a}${op}${d}=`)}};
  const[,a2,o2,d2]=p.pc,[,a1,o1,d1]=p.pa,[,a0,o0,d0]=p.pb,S=o=>o==='+'?'＋':'－',F=o2==='-'?'+':'-';
  return[conv(p.pa,'누르지 못하는 수부터 바꿔요. '),conv(p.pb,''),conv(p.pc,''),
    {t:`곱셈을 먼저 해야 하는데 괄호가 없어요. 그래서 ${josa(`${m}×${B}`,'을','를')} 맨 앞으로 옮기고 ${josa(`${B}×${m}`,'으로','로')} 눌러요.`,f:[p.text,`＝${B}×${m}＋${A}－${C}`],go:typed(b,'')},
    {t:`${B} 자리에 ${a0}${S(o0)}${josa(d0,'을','를')} 먼저 누르고 ×${josa(m,'을','를')} 눌러요.`,f:`${B}×${m}: (${a0}${S(o0)}${d0})×${m}`,ask:{q:`${B}에 ${josa(m,'을','를')} 곱하면 얼마일까요?`,a:B*m},go:typed(b,k2)},
    {t:`${josa(A,'을','를')} 더해요. ${a1}${S(o1)}${josa(d1,'을','를')} 이어서 눌러요.`,f:`${A} 더하기: ＋${a1}${S(o1)}${d1}`,go:typed(b,k3)},
    {t:`${josa(C,'을','를')} 빼는 것은 ${josa(a2,'을','를')} 빼고 ${josa(d2,'을','를')} ${F==='+'?'더하는':'더 빼는'} 거예요. ＝까지 모두 ${par}번이에요.`,f:[`${C} 빼기: －${a2}${S(F)}${d2}`,`최소 횟수: ${par}번`],
      ask:{q:'＝까지 세면 버튼을 모두 몇 번 누를까요?',a:par,u:'번',tip:`${a0}${S(o0)}${d0}×${m}, ＋${a1}${S(o1)}${d1}, －${a2}${S(F)}${d2}, ＝을 하나씩 세어요.`},go:typed(b,way+'=')}]};
const calcTwin=n=>{const p=calcAt(n),{b,m,A,B,C,v:target,par}=p;
  return[{q:`숫자 버튼 ${josa(b.join(', '),'이','가')} 눌러지지 않는 계산기예요. 다음 계산을 이 계산기로 한다면 버튼을 누르는 최소 횟수는 몇 번일까요?`,
    sub:'(단, 괄호 기능이 없어요. 고장 난 숫자가 든 수는 두 수의 합이나 차로 하나씩 바꾸고, 식을 먼저 계산해 줄이지 않아요. ＝도 한 번으로 세요.)',big:p.text,src:NEW,
    bub:`${b.join(', ')}을 사용하지 않고 ${A}, ${B}, ${C}를 어떻게 입력할 수 있을지 생각해 보세요.`.replace(/^(.*)을 사용/,josa(b.join(', '),'을','를')+' 사용').replace(`${C}를 어떻게`,`${josa(C,'을','를')} 어떻게`),
    kind:'board',d:{p},go:x=>x.set(b),
    eq:(k,v,c,t)=>v!==target?(t>1?`${B}×${josa(m,'을','를')} 먼저 만들고 ${josa(A,'을','를')} 더하고 ${josa(C,'을','를')} 빼 보세요.`:`${josa(v,'이','가')} 나왔어요. 이 계산기는 누른 차례대로 계산해요. 곱셈을 먼저 할 수 있을까요?`):c>par?`값은 맞아요! ${c}번 눌렀는데 더 줄일 수 있어요.`:'',
    tips:['고장 난 숫자가 든 수를 누를 수 있는 두 수의 합이나 차로 바꿔요.','괄호가 없으니 누른 차례대로 계산돼요. 무엇을 가장 먼저 눌러야 할까요?',`곱셈을 가장 먼저 누르고, ${josa(C,'을','를')} 빼는 것은 맨 뒤에 눌러요.`],
    win:(v,k)=>k.length+1===par?`${par}번, 가장 적게 눌렀어요! ${pretty(k)}＝${target}`:`${k.length+1}번 만에 ${josa(target,'이','가')} 나왔어요. 식을 먼저 줄였군요. 세 수를 하나씩 바꾸면 ${par}번이에요.`,
    how:calcHow(p)}]};

/* ===== 3-4 방과 문: 책과 같이 방 8개, 문 14개 ===== */
const HOUSE=[
  /* 왼쪽에 긴 방 */
  {A:[0,0,96,287],B:[96,0,240,96],C:[240,0,384,96],D:[96,96,192,191],E:[192,96,288,191],F:[288,96,384,191],G:[96,191,240,287],H:[240,191,384,287]},
  /* 오른쪽에 긴 방 */
  {A:[0,0,144,96],B:[144,0,288,96],C:[0,96,96,191],D:[96,96,192,191],E:[192,96,288,191],F:[0,191,144,287],G:[144,191,288,287],H:[288,0,384,287]},
  /* 긴 방이 없는 집 */
  {A:[0,0,192,96],B:[192,0,384,96],C:[0,96,128,191],D:[128,96,256,191],E:[256,96,384,191],F:[0,191,80,287],G:[80,191,304,287],H:[304,191,384,287]}];
const OUT=['F','H','B']; /* 밖으로 난 문이 있는 방 */
const houseOf=(k,list)=>{const rooms=HOUSE[k],doors=list.split(' ').map(s=>{const[a,b]=[s[0],s[1]],p=rooms[a],q=b==='O'?null:rooms[b];
  if(!q)return[a,'O',384,(p[1]+p[3])/2,'v'];
  if(p[2]===q[0]||q[2]===p[0])return[a,b,p[2]===q[0]?p[2]:p[0],(Math.max(p[1],q[1])+Math.min(p[3],q[3]))/2,'v'];
  return[a,b,(Math.max(p[0],q[0])+Math.min(p[2],q[2]))/2,p[3]===q[1]?p[3]:p[1],'h']});
  const o=doors.find(d=>d[1]==='O');return{w:384,h:287,out:{x:384,y:o[3]},rooms,doors}};
/* 벽을 45 넘게 함께 쓰는 방끼리 */
const walls=rooms=>{const K=Object.keys(rooms),L=[];K.forEach((a,i)=>K.slice(i+1).forEach(b=>{const p=rooms[a],q=rooms[b];
  const v=(p[2]===q[0]||q[2]===p[0])&&Math.min(p[3],q[3])-Math.max(p[1],q[1])>=45,h=(p[3]===q[1]||q[3]===p[1])&&Math.min(p[2],q[2])-Math.max(p[0],q[0])>=45;if(v||h)L.push(a+b)}));return L};
/* 정해 둔 세 집의 문. 출발하는 방은 A, D, G (책은 C) */
const HOUSE3=['AB AD AG BC BD BE CF DE DG EF EG FH GH FO',
  'AB AD BD BE BH CD CF DE DG EG EH FG GH HO',
  'AB AC BD BE CD CF CG DE DG EG EH FG GH BO'];
const many=[];
/* 문 13개 또는 14개를 골라, 문이 홀수 개인 곳이 밖과 한 방뿐인 집을 모두 모은다 */
const houses=k=>{if(many[k])return many[k];const W=walls(HOUSE[k]),n=W.length,L=[];
  for(let mask=0;mask<1<<n;mask++){let c=0;for(let i=0;i<n;i++)c+=mask>>i&1;if(c!==13&&c!==12)continue;
    const list=W.filter((_,i)=>mask>>i&1).concat(OUT[k]+'O').join(' '),p=houseOf(k,list),s=startOf(p),d=degree(p);
    if(s&&s!==OUT[k]&&Object.keys(p.rooms).every(r=>d[r]>1))L.push(list)}
  return many[k]=L};
const doorAt=n=>n<3?houseOf(n,HOUSE3[n]):houseOf(n%3,pickAt(houses(n%3),n));
const doorTwin=n=>{const p=doorAt(n),s=startOf(p);
  return[{q:`방 ${Object.keys(p.rooms).join(', ')} 중 어느 방에서 출발해야 모든 문을 한 번씩만 지난 후 밖으로 나갈 수 있을까요?`,sub:'(단, 지나온 방을 다시 지나갈 수 있습니다.)',src:NEW,
    bub:'한붓그리기를 할 수 있는 방법을 생각해 보세요.',kind:'board',steps:1,d:{p},
    /* 풀이를 보고 돌아오면 방 이름표의 주황 바탕이 남아 답이 보이므로 지운다 */
    go:b=>{b.d().set(p);$$('#board .tags button').forEach(x=>x.style.background='')},
    tips:['방마다 문의 개수를 세어 홀수인 방을 찾아보세요.','밖도 문이 1개라 홀수예요. 밖에서 끝나려면 어디서 시작할까요?','문이 홀수 개인 방은 한 곳뿐이에요. 그 방에서 출발하고, 막히면 한 칸 뒤로 가요.'],
    win:`방과 밖을 점으로, 문을 선으로 보면 홀수점은 ${s}방과 밖이에요. 그래서 ${s}방에서 출발해요.`,
    how:HOW['3-4'].hard(0,0,{d:{p}})}]};

Object.assign(GAME['1-4'],{twin:cubeTwin});
Object.assign(GAME['2-1'],{twin:calcTwin});
Object.assign(GAME['3-4'],{twin:doorTwin});
})();
