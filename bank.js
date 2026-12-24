/* 학습지 문제 만들기. gmap과 책의 유형만 가져오고 숫자와 상황은 모두 새로 만든다. bank.test.cjs가 다른 방법으로 검산한다.
   gen(난이도, 번호)=문제, fig=문제 그림이나 글, a=짧은 답, why=풀이 */
const{BANK,BK}=(()=>{
const RX=s=>{const r=R0(s*2654435+97);r();const int=(a,b)=>a+Math.floor(r()*(b-a+1)),mix=a=>a.map(x=>[r(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);return{r,int,mix,one:a=>a[int(0,a.length-1)]}};
const cm=n=>n.toLocaleString('en-US'),sum=a=>a.reduce((x,y)=>x+y,0),span=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
/* 식이 줄 끝에서 갈라지지 않게 묶는다 */
const eq=t=>t.replace(/[^\s<>]*[＝×÷＋－][^\s<>]*/g,m=>m.length>24?m:`<span class="nw">${m}</span>`);
const say1=t=>`<p class="tq">${t}</p>`,blank=u=>`(&emsp;&emsp;&emsp;)${u}`;
const cardSVG=a=>SK.cards(a);
/* 세로셈. 줄 {d:[[글자,빈칸인가]],s:왼쪽으로 민 칸}. ans면 빈칸에 답을 적는다 */
const vert=(rows,o)=>SK.vert(rows,o);
const gridSVG=(g,hid,ans)=>SK.magic(g,hid,ans);

/* 숫자 카드 */
const picks=(c,n)=>n?c.flatMap((d,i)=>picks(c.filter((_,j)=>j!==i),n-1).map(t=>[d,...t])):[[]],nums=(c,n)=>picks(c,n).filter(t=>t[0]).map(t=>+t.join('')).sort((a,b)=>a-b);
function cardGen(l,s){const{mix,int,one}=RX(s),c=mix(span(l===1?1:0,9)).slice(0,l?4:one([4,5])).sort((a,b)=>a-b);
if(l===1){const list=picks(c,3).filter(([a,b,d])=>(a*10+b)%d===0).map(([a,b,d])=>[a*10+b,d]);return list.length>2&&list.length<13?{c,list:list.map(([x,d])=>`${x}÷${d}＝${x/d}`),v:list.length}:null}
const m=l?one([[2,3],[3,5],[4],[3],[2,5]]):[one([2,3,4,5])],list=nums(c,l?3:2).filter(x=>m.every(k=>x%k===0));return list.length>1&&list.length<13?{c,m,list,v:list.length}:null}
const RULE={2:'일의 자리가 짝수인 수',3:'각 자리 숫자의 합이 3의 배수인 수',4:'끝 두 자리 수가 00이거나 4의 배수인 수',5:'일의 자리가 0 또는 5인 수'};

/* 벌레 먹은 셈: 숫자를 하나씩 가리며 답이 하나뿐인지 확인한다 */
const fits=(row,v)=>{const t=String(v);return t.length===row.length&&row.every(([c,b],i)=>b?i>0||t[0]!=='0':c===t[i])};
const fitting=row=>{const n=row.length,o=[];for(let v=10**(n-1);v<10**n;v++)if(fits(row,v))o.push(v);return o};
function bugCount(p,max=2){const R=p.rows.map(r=>r.d),A=fitting(R[0]),B=fitting(R[1]);let n=0;for(const a of A)for(const b of B){if(p.op==='×'){if(b%10===0||!fits(R[2],a*(b%10))||!fits(R[3],a*Math.floor(b/10))||!fits(R[4],a*b))continue}else if(!fits(R[2],p.op==='＋'?a+b:a-b))continue;if(++n>=max)return n}return n}
function bugGen(l,s){const{int,mix,one}=RX(s),D=v=>[...String(v)].map(c=>[c,false]);let p;if(!l){let a=int(210,989),b=int(110,899),op=one(['＋','－']);if(op==='－'&&a-b<100)return null;p={op,rows:[{d:D(a)},{d:D(b)},{d:D(op==='＋'?a+b:a-b)}],lines:[1]}}
else{const a=l===1?int(23,98):int(203,987),b=int(2,9)*10+int(2,9);p={op:'×',rows:[{d:D(a)},{d:D(b)},{d:D(a*(b%10))},{d:D(a*Math.floor(b/10)),s:1},{d:D(a*b)}],lines:[1,3]}}
let left=[4,7,9][l];for(const c of mix(p.rows.flatMap(r=>r.d))){if(!left)break;c[1]=true;if(bugCount(p)===1)left--;else c[1]=false}return left>1||p.rows.slice(0,2).every(r=>r.d.every(c=>!c[1]))?null:p}

/* 복면산: 글자 하나에 숫자 하나, 보이는 숫자는 글자에 들어가지 않는다 */
function maskCount(w,max=2){const L=[...new Set(w.join('').replace(/\d/g,''))],used=new Set(w.join('').replace(/\D/g,'')),first=new Set(w.map(x=>x[0])),free=[...'0123456789'].filter(d=>!used.has(d)),m={};let n=0;const val=t=>+[...t].map(c=>m[c]??c).join(''),go=i=>{if(n>=max)return;if(i===L.length){if(val(w[0])+val(w[1])===val(w[2]))n++;return}for(const d of free)if(!Object.values(m).includes(d)&&!(d==='0'&&first.has(L[i]))){m[L[i]]=d;go(i+1);delete m[L[i]]}};go(0);return n}
function maskGen(l,s){const{int,mix,one}=RX(s);let x,y;if(!l){x=int(12,98);y=int(12,98)}else if(l===1&&one([0,1,1])===0){x=int(912,989);y=int(1012-x,99);if(y<12)return null}else{x=int(123,987);y=int(123,987)}
const N=[x,y,x+y].map(String),vals=[...new Set(N.join(''))],hid=new Set(),word=()=>{const m={};let k=0;return[N.map(t=>[...t].map(c=>hid.has(c)?(m[c]??(m[c]='ABCDEFGH'[k++])):c).join('')),m]};let left=[3,4,6][l];
for(const d of mix(vals)){if(!left)break;hid.add(d);if(maskCount(word()[0])===1)left--;else hid.delete(d)}const[w,m]=word(),t=w.join('');if(hid.size<[2,4,5][l]||!Object.values(m).some(c=>t.split(c).length>2))return null;return{w,N,m:Object.fromEntries(Object.entries(m).map(([d,c])=>[c,+d])),v:sum(Object.keys(m).map(Number))}}

/* 연속수 */
function runGen(l,s){const{int,one}=RX(s);if(!l){const n=one([5,7,9,11]),a=int(8,70);return{a,n,mid:a+(n-1)/2,v:sum(span(a,a+n-1))}}
if(l===1){const n=one([3,5,7,9]),a=int(5,80),big=one([0,1]);return{a,n,big,S:sum(span(a,a+n-1)),mid:a+(n-1)/2,v:big?a+n-1:a}}
const n=one([6,10,14]),a=int(4,90),odd=one([0,1]),k=one([3,5]),f=b=>{const L=span(b,b+n-1);return[sum(L.filter(x=>x%2===odd)),sum(L.filter(x=>x%k===0))]},[P,K]=f(a),hit=span(1,200).filter(b=>f(b).join()===`${P},${K}`);return hit.length===1&&f(a).join()!==''?{a,n,odd,k,P,K,v:a+n-1}:null}

/* 달력 */
const WD='일월화수목금토',leap=y=>y%4===0&&(y%100!==0||y%400===0),day=(y,m,d)=>Date.UTC(y,m-1,d)/864e5,wd=n=>WD[(n+4)%7]+'요일';
const FEST=[['삼일절',3,1],['어린이날',5,5],['광복절',8,15],['개천절',10,3],['한글날',10,9],['크리스마스',12,25]];
function calGen(l,s){const{int,one}=RX(s);if(!l){const y=one([2027,2028,2031,2032,2035,2036,2039,2040,2043,2044,2047,2048])-one([0,1]),m=int(1,12),d=int(1,28),a=day(y,m,d),b=day(y+1,m,d);return{y,m,d,n:b-a,from:wd(a),v:wd(b)}}
if(l===1){const A=one([1801,1851,1901,1921,1951,2001]),B=A-1+one([50,80,100,120,150,200,250,300]),c=k=>Math.floor(B/k)-Math.floor((A-1)/k);return{A,B,n:[c(4),c(100),c(400)],v:c(4)-c(100)+c(400)}}
const y=int(2024,2040),m=int(1,12),d=int(1,28),Y=y+int(2,4),f=one(FEST),a=day(y,m,d),b=day(Y,f[1],f[2]);return{y,m,d,Y,f,n:b-a,from:wd(a),v:wd(b),lp:span(y,Y).filter(leap)}}

/* 팔린드롬수 */
const pal=t=>t===[...t].reverse().join(''),hm=(h,m)=>String(h).padStart(2,0)+':'+String(m).padStart(2,0);
function palGen(l,s){const{int,mix,one}=RX(s);if(!l){const a=int(1,7)*100+int(0,9)*10,b=a+int(8,30)*10;if(b>999)return null;const list=span(a,b).filter(x=>pal(''+x));return{a,b,list,v:list.length}}
if(l===1){const c=mix(span(0,9)).slice(0,one([3,4])).sort((a,b)=>a-b),n=one([3,4]),T=n===3?one([0,300,500,700]):0,list=c.flatMap(a=>c.filter(b=>a&&b!==a).map(b=>n===3?+`${a}${b}${a}`:+`${a}${b}${b}${a}`)).filter(x=>!T||x<T).sort((a,b)=>a-b);return list.length>1?{c,n,T,list,v:list.length}:null}
const h=int(0,17),H=h+int(5,14);if(H>23)return null;const list=[];for(let t=h*60;t<=H*60;t++){const x=hm(Math.floor(t/60),t%60);if(pal(x.replace(':','')))list.push(x)}return list.length>1?{h,H,list,v:list.length}:null}

/* 마방진: 한 줄씩 차례로 채워 끝까지 풀리는 것만 쓴다 */
const LINES=n=>{const L=[];for(let i=0;i<n;i++){L.push(span(0,n-1).map(j=>i*n+j),span(0,n-1).map(j=>j*n+i))}L.push(span(0,n-1).map(i=>i*n+i),span(0,n-1).map(i=>i*n+n-1-i));return L};
function magicSolve(f,hid,S,mid){const n=Math.sqrt(f.length),k=f.map((v,i)=>hid.has(i)?null:v),L=LINES(n);for(let go=1;go;){go=0;if(!S){const c=L.find(q=>q.every(i=>k[i]!==null));if(c)S=sum(c.map(i=>k[i]));else if(mid&&k[4]!==null)S=k[4]*3;if(S)go=1;else break}for(const q of L){const e=q.filter(i=>k[i]===null);if(e.length===1){k[e[0]]=S-sum(q.map(i=>k[i]||0));go=1}}}return k.every(v=>v!==null)}
function magicGen(l,s){const{int,mix,one}=RX(s);let g=l<2?[[2,7,6],[9,5,1],[4,3,8]]:one([[[16,3,2,13],[5,10,11,8],[9,6,7,12],[4,15,14,1]],[[1,15,14,4],[12,6,7,9],[8,10,11,5],[13,3,2,16]],[[7,12,1,14],[2,13,8,11],[16,3,10,5],[9,6,15,4]]]);for(let i=int(0,3);i--;)g=g[0].map((_,x)=>g.map(r=>r[x]).reverse());if(int(0,1))g=g.map(r=>[...r].reverse());if(l===1){const a=int(2,12),d=int(2,4);g=g.map(r=>r.map(v=>a+(v-1)*d))}
const f=g.flat(),S=[15,0,34][l],hid=new Set();let left=[5,5,8][l];for(const i of mix(span(0,f.length-1))){if(!left)break;hid.add(i);if(magicSolve(f,hid,S,l===1))left--;else hid.delete(i)}return left>1?null:{g,hid:[...hid].sort((a,b)=>a-b),v:sum(g[0])}}

/* 경기 수 */
const SPORT=['탁구','배드민턴','테니스','바둑','오목','장기','씨름','체스'],lg=n=>n*(n-1)/2;
function gameGen(l,s){const{int,one}=RX(s),sp=one(SPORT);if(!l){const t=one([0,1]),n=t?one([8,12,16,20,24,30,32,48,64]):int(5,12);return{sp,t,n,v:t?n-1:lg(n)}}
if(l===1){const n=int(4,18)*5,m=int(3,8);return n>m+6?{sp,n,m,v:n-m+lg(m)}:null}
const g=int(3,6),G=one([2,4,8]),t=one([1,2]);return G*t<4||t>=g?null:{sp,g,G,t,v:G*lg(g)+G*t-1}}

/* 번호판 */
const KO=['가','나','다','라','마','바','사','아','자'],THING=['사물함','도서관 책','놀이공원 표','보물 상자','로봇'];
function plateGen(l,s){const{int,mix,one}=RX(s),th=one(THING);if(!l){const a=int(4,160),b=a+int(28,280);return{th,a,b,v:b-a+1}}
if(l===1){const a=int(1,4)*10+int(0,1),b=int(5,9)*10-int(0,1),k=int(3,8),c=int(1,4)*100,d=int(5,9)*100+99;return{th,a,b,k,c,d,v:(b-a+1)*k*(d-c+1)}}
const c=mix(span(0,9)).slice(0,int(4,5)).sort((a,b)=>a-b),re=one([0,1]),ev=one([0,1]);const list=[];for(const a of c)for(const b of c)for(const d of c)if(a&&(re||(a!==b&&b!==d&&a!==d))&&(!ev||d%2===0))list.push(a*100+b*10+d);return list.length>3?{c,re,ev,v:list.length}:null}
const plateWhy=p=>{const n=p.c.length,z=p.c.includes(0);if(!p.ev){const a=n-(z?1:0);return`백의 자리 ${a}가지, 십의 자리 ${p.re?n:n-1}가지, 일의 자리 ${p.re?n:n-2}가지<br>${a}×${p.re?n:n-1}×${p.re?n:n-2}＝${p.v}`}
const e=p.c.filter(x=>x%2===0);if(p.re)return`백의 자리 ${n-(z?1:0)}가지, 십의 자리 ${n}가지, 일의 자리 ${e.length}가지<br>${n-(z?1:0)}×${n}×${e.length}＝${p.v}`;return`일의 자리가 ${e.map(d=>`${d}이면 ${d===0||!z?(n-1)*(n-2):(n-2)*(n-2)}개`).join(', ')}`.replace(/(\d)이면/g,(_,d)=>josa(d,'이면','면'))};

const BANK={
'2-2':{lv:['배수 찾기','나눗셈식','세 자리 수'],q:'숫자 카드를 한 번씩만 써서 물음에 답하세요.',gen:cardGen,
fig:(p,l)=>`<div class="cq">${cardSVG(p.c)}${say1(l===1?'2장을 골라 두 자리 수를 만들고 남은 카드 중 한 장의 수로 나눕니다. 나머지가 없는 나눗셈식은 모두 몇 개일까요?':`${l?'3장을 골라 만든 세 자리 수':'2장을 골라 만든 두 자리 수'} 중에서 ${p.m.length>1?`${josa(p.m[0],'으로','로')}도 ${josa(p.m[1],'으로','로')}도`:josa(p.m[0],'으로','로')} 나누어떨어지는 수는 모두 몇 개일까요?`)}</div>`,
ans:()=>blank('개'),a:p=>`${p.v}개`,why:p=>p.list.join(', '),
con:()=>`<div class="ct">${[[2,'일의 자리가 짝수','12, 24, 54'],[3,'각 자리 숫자의 합이 3의 배수','15, 42, 51'],[4,'끝 두 자리 수가 00이거나 4의 배수','12, 32, 52'],[5,'일의 자리가 0 또는 5','15, 25, 45']].map(x=>`<p class="r3"><b>${x[0]}의 배수</b><span>${x[1]}</span><span>${x[2]}</span></p>`).join('')}</div>`,tq:'카드로 만들 수 있는 두 자리 수를 빠짐없이 써 보세요.'},
'2-3':{k:l=>l?4:6,lv:['덧셈과 뺄셈','두 자리 곱셈','세 자리 곱셈'],q:'빈칸에 알맞은 숫자를 써넣으세요.',gen:bugGen,fig:(p,l,a)=>vert(p.rows,{op:p.op,lines:p.lines,ans:a}),ans:()=>'',a:p=>{const n=p.rows.map(r=>r.d.map(c=>c[0]).join(''));return`${n[0]}${p.op}${n[1]}＝${n[n.length-1]}`},why:(p,l)=>l?`곱하는 수의 일의 자리와 십의 자리를 나누어 곱한 줄을 더해요.`:p.op==='＋'?'일의 자리부터 받아올림을 살펴요.':'일의 자리부터 받아내림을 살펴요.',
con:()=>{const D=(t,h)=>[...t].map((c,i)=>[c,h.includes(i)]),r=[{d:D('74',[1])},{d:D('25',[])},{d:D('370',[2])},{d:D('148',[1]),s:1},{d:D('1850',[0,1,2,3])}];return`<div class="cg two"><figure>${vert(r,{op:'×',lines:[1,3]})}<figcaption>빈칸이 있는 셈 (책 60쪽)</figcaption></figure><figure>${vert(r,{op:'×',lines:[1,3],ans:1})}<figcaption>답을 채운 셈</figcaption></figure></div><p class="ce">7□×2＝1□8이므로 □에는 4 또는 9가 들어가요. 7□×5＝37□도 맞아야 하므로 첫 빈칸은 4예요.</p>`},tq:'일의 자리부터 살펴 빈칸을 채워 보세요.'},
'2-4':{lv:['두 자리 덧셈','숫자 힌트가 있는 셈','글자가 많은 셈'],q:'같은 글자는 같은 숫자, 다른 글자는 다른 숫자입니다. 이미 보이는 숫자는 글자에 들어가지 않습니다. 글자에 알맞은 숫자를 모두 더하면 얼마일까요?',gen:maskGen,fig:(p,l,a)=>vert((a?p.N:p.w).map((t,j)=>({d:[...t].map((c,i)=>[c,false])})),{op:'＋'}),ans:()=>blank(''),a:p=>`${p.v}`,why:p=>Object.entries(p.m).sort().map(([c,d])=>`${c}＝${d}`).join(', '),
con:()=>`<div class="cg two"><figure>${vert([{d:[['꽃'],['']]},{d:[['꽃'],['']]}].map(()=>({d:[['꽃',0]]})).concat([{d:[['꽃',0]]},{d:[['벚',0],['꽃',0]]}]),{op:'＋',lines:[2]})}</figure><p class="cx">꽃을 세 번 더한 수의 일의 자리가 다시 꽃이에요.<br>1부터 9까지 넣어 보면 5＋5＋5＝15이므로 꽃＝5, 벚＝1이에요. (책 64쪽)</p></div>`,tq:'글자마다 알맞은 숫자를 찾아보세요.'},
'2-5':{lv:['합 구하기','거꾸로 찾기','두 가지 합'],q:'물음에 답하세요.',gen:runGen,fig:(p,l)=>SK.tale(l===0?`${p.a}부터 ${p.a+p.n-1}까지 연속된 모든 수의 합은 얼마일까요?`:l===1?`연속된 수 ${p.n}개의 합이 ${josa(p.S,'입니다','입니다')}. 이 중에서 가장 ${p.big?'큰':'작은'} 수는 무엇일까요?`:`${p.n}개의 연속된 수가 있습니다. 이 중에서 ${p.odd?'홀수':'짝수'}인 수를 모두 더하면 ${p.P}이고, ${p.k}의 배수인 수를 모두 더하면 ${p.K}입니다. 가장 큰 수는 무엇일까요?`,l===0?SK.DC.num([p.a,p.a+1,p.a+2]):SK.DC.sums()),ans:()=>blank(''),a:p=>`${p.v}`,
why:(p,l)=>{if(!l)return`가운데 수 ${josa(p.mid,'이','가')} ${p.n}개 있는 것과 같아요.<br>${p.mid}×${p.n}＝${p.v}`;if(l===1)return`가운데 수는 ${p.S}÷${p.n}＝${p.mid}<br>${p.a}부터 ${p.a+p.n-1}까지예요.`;const h=p.n/2,m=p.P/h,x=m-h+1;return`${p.odd?'홀수':'짝수'}는 ${h}개이고 가운데 ${p.odd?'홀수':'짝수'}는 ${p.P}÷${h}＝${m}<br>${josa(x-1,'이나','나')} ${x}부터 시작해요. ${p.k}의 배수의 합이 ${p.K}인 것은 ${p.a}부터 ${p.a+p.n-1}까지예요.`},
con:()=>`<div class="ct">${[['개수','(끝 수－첫 수)＋1','11부터 19까지는 (19－11)＋1＝9(개)'],['가운데 수','(첫 수＋끝 수)÷2','(11＋19)÷2＝15'],['합','가운데 수×개수','15×9＝135']].map(x=>`<p class="r3"><b>${x[0]}</b><span>${x[1]}</span><span>${x[2]}</span></p>`).join('')}</div><p class="ce">45＝22＋23＝14＋15＋16＝7＋8＋9＋10＋11</p>`,tq:'가운데 수를 먼저 찾고 합을 구해 보세요.'},
'2-6':{lv:['다음 해의 요일','윤년 세기','몇 년 뒤의 요일'],q:'물음에 답하세요.',gen:calGen,fig:(p,l)=>SK.tale(l===0?`${p.y}년 ${p.m}월 ${p.d}일은 ${p.from}입니다. ${p.y+1}년 ${p.m}월 ${p.d}일은 무슨 요일일까요?`:l===1?`${p.A}년부터 ${p.B}년까지 윤년은 모두 몇 번일까요?`:`${p.y}년 ${p.m}월 ${p.d}일은 ${p.from}입니다. ${p.Y}년 ${p.f[0]}(${p.f[1]}월 ${p.f[2]}일)은 무슨 요일일까요?`,l===1?SK.DC.cal(p.A+'년','~',p.B+'년'):SK.DC.cal(p.y+'년',`${p.m}월 ${p.d}일`,p.from)),ans:l=>blank(l===1?'번':''),a:(p,l)=>l===1?`${p.v}번`:p.v,
why:(p,l)=>l===1?`4의 배수 ${p.n[0]}번, 100의 배수 ${p.n[1]}번, 400의 배수 ${p.n[2]}번<br>${p.n[0]}－${p.n[1]}＋${p.n[2]}＝${p.v}`:`${l&&p.lp.length?`${p.lp.join('년, ')}년은 윤년이에요.<br>`:!l&&p.n===366?'2월 29일을 지나요.<br>':''}${cm(p.n)}일 뒤${p.n%7?`이고 ${cm(p.n)}÷7＝${Math.floor(p.n/7)}…${p.n%7}이므로 ${p.from}에서 ${p.n%7}일 뒤 요일이에요.`:`이고 ${cm(p.n)}÷7＝${Math.floor(p.n/7)}로 나누어떨어지므로 요일이 같아요.`}`,
con:()=>`<div class="ct">${[['4의 배수가 아닌 해','평년','2019년'],['4의 배수인 해','윤년','2020년'],['그중 100의 배수인 해','평년','1900년'],['그중 400의 배수인 해','윤년','2000년']].map(x=>`<p class="r3"><b>${x[0]}</b><span>${x[1]}</span><span>${x[2]}</span></p>`).join('')}</div><p class="ce">365÷7＝52…1이므로 365일 뒤에는 요일이 하나 밀리고, 366일 뒤에는 둘 밀려요.</p>`,tq:'두 날 사이에 2월 29일이 있는지 먼저 살펴보세요.'},
'2-7':{lv:['차례로 세기','숫자 카드','디지털시계'],q:l=>'앞으로 읽으나 뒤로 읽으나 같은 수를 팔린드롬수라고 합니다. '+(l===2?'시와 분을 늘 두 자리씩 나타내는 24시 시계에서 13:31은 1331로 읽습니다. 팔린드롬수는 모두 몇 번 나타날까요?':'물음에 답하세요.'),gen:palGen,fig:(p,l)=>l===1?`<div class="cq">${cardSVG(p.c)}${say1(`이 숫자 카드가 각각 2장씩 있습니다. 카드 ${p.n}장으로 만들 수 있는 ${p.n===3?'세':'네'} 자리 팔린드롬수${p.T?` 중에서 ${p.T}보다 작은 수`:''}는 모두 몇 개일까요?`)}</div>`:SK.tale(l===0?`${p.a}부터 ${p.b}까지의 수 중에서 팔린드롬수는 모두 몇 개일까요?`:`${hm(p.h,0)}부터 ${hm(p.H,0)}까지`,SK.DC.clock(l?hm(p.h,0):`${p.a}~${p.b}`)),ans:l=>blank(l===2?'번':'개'),a:(p,l)=>`${p.v}${l===2?'번':'개'}`,why:p=>p.list.length>14?`${p.list.slice(0,3).join(', ')}, …, ${p.list.slice(-2).join(', ')}<br>백의 자리마다 가운데 숫자가 0부터 9까지 바뀌어요.`:p.list.join(', '),
con:()=>`<div class="ct">${[['세 자리 수','백의 자리＝일의 자리','101, 111, 121, …, 191'],['네 자리 수','천의 자리＝일의 자리, 백의 자리＝십의 자리','3443']].map(x=>`<p class="r3"><b>${x[0]}</b><span>${x[1]}</span><span>${x[2]}</span></p>`).join('')}</div><p class="ce">세 자리 팔린드롬수는 백의 자리 9가지, 십의 자리 10가지이므로 9×10＝90(개)예요.</p>`,tq:'백의 자리 숫자를 정하고 가운데 숫자를 차례로 바꾸어 보세요.'},
'2-8':{k:6,lv:['1부터 9까지','다른 수로 만든 마방진','4×4 마방진'],q:l=>['1부터 9까지의 수를 한 번씩 써서 가로, 세로, 대각선의 합이 모두 같게 만드세요.','가로, 세로, 대각선의 합이 모두 같게 빈칸을 채우세요.','1부터 16까지의 수를 한 번씩 써서 가로, 세로, 대각선의 합이 모두 같게 만드세요.'][l],gen:magicGen,fig:(p,l,a)=>gridSVG(p.g,new Set(p.hid),a),ans:()=>'한 줄의 합 (&emsp;&emsp;&emsp;)',a:p=>`한 줄의 합 ${p.v}`,why:(p,l)=>[`1부터 9까지의 합 45를 3으로 나누면 15예요.`,`가운데 수의 3배가 한 줄의 합이에요. ${p.g[1][1]}×3＝${p.v}`,'1부터 16까지의 합 136을 4로 나누면 34예요.'][l],
con:()=>`<p class="cx">1부터 9까지 합이 10인 짝 (1, 9), (2, 8), (3, 7), (4, 6)을 지으면 5가 남아요. 짝이 없는 5를 가운데에 써요.</p><div class="cg three3 st3s"><figure>${gridSVG([[6,1,8],[7,5,3],[2,9,4]],new Set())}<figcaption>가운데에 5를 쓰고<br>짝을 마주 보게 써요.</figcaption></figure><figure>${SK.stair3(0)}<figcaption>다른 방법: 블록을 붙여<br>대각선으로 써요.</figcaption></figure><figure>${SK.stair3(1)}<figcaption>밖으로 나온 수를<br>맞은편으로 옮겨요.</figcaption></figure></div><p class="cx">블록을 붙인 방법에서는 가로줄과 세로줄마다 세 대각선의 수가 하나씩 들어가서 합이 같아져요.</p>`,tq:'한 줄에 빈칸이 하나만 남은 곳부터 채워 보세요.'},
'3-3':{lv:['리그와 토너먼트','토너먼트 뒤 리그','조별 리그와 본선'],q:'물음에 답하세요.',gen:gameGen,fig:(p,l)=>SK.tale(l===0?`${p.sp} 대회에 ${p.n}명이 나왔습니다. ${p.t?'토너먼트전으로 1위를 가리려면':'모두가 서로 한 번씩 겨루는 리그전을 하려면'} 몇 경기를 해야 할까요?`:l===1?`${p.sp} 대회에 ${p.n}명이 나왔습니다. ${p.m}명이 남을 때까지 토너먼트전을 하고, 남은 ${p.m}명은 리그전으로 1위를 가립니다. 모두 몇 경기를 해야 할까요?`:`${p.sp} 대회에 ${p.g*p.G}명이 나왔습니다. ${p.g}명씩 ${p.G}개 조로 나누어 조마다 리그전을 하고, 각 조의 ${p.t>1?'1위와 2위':'1위'}가 토너먼트전으로 우승자를 가립니다. 3위를 정하는 경기는 하지 않을 때 모두 몇 경기를 해야 할까요?`,SK.DC.pal()),ans:()=>blank('경기'),a:p=>`${p.v}경기`,
why:(p,l)=>{const L=n=>`(${n}×${n-1})÷2＝${lg(n)}`;return l===0?p.t?`한 경기에 한 명씩 떨어져요. ${p.n}－1＝${p.v}`:L(p.n):l===1?`토너먼트전 ${p.n}－${p.m}＝${p.n-p.m}<br>리그전 ${L(p.m)}<br>${p.n-p.m}＋${lg(p.m)}＝${p.v}`:`한 조 ${L(p.g)}, ${p.G}개 조 ${lg(p.g)*p.G}<br>본선 ${p.G*p.t}명 ${p.G*p.t}－1＝${p.G*p.t-1}<br>${lg(p.g)*p.G}＋${p.G*p.t-1}＝${p.v}`},
con:()=>`<div class="ct">${[['리그전','모두 서로 한 번씩','4명이면 (4×3)÷2＝6(번)'],['토너먼트전','지면 떨어짐','8명이면 8－1＝7(번)']].map(x=>`<p class="r3"><b>${x[0]}</b><span>${x[1]}</span><span>${x[2]}</span></p>`).join('')}</div><p class="ce">토너먼트전은 한 경기에 한 명씩 떨어져요. 100명에서 10명이 남으려면 90경기를 해요.</p>`,tq:'리그전인지 토너먼트전인지 먼저 살펴보세요.'},
'3-9':{lv:['번호의 개수','번호표의 개수','세 자리 수'],q:'물음에 답하세요.',gen:plateGen,fig:(p,l)=>l===2?`<div class="cq">${cardSVG(p.c)}${say1(`이 숫자들로 세 자리 ${p.ev?'짝수':'수'}를 만듭니다. ${p.re?'같은 숫자를 여러 번 써도 될 때':'숫자를 한 번씩만 쓸 때'} 모두 몇 개 만들 수 있을까요?`)}</div>`:SK.tale(l===0?`${p.th}에 ${p.a}번부터 ${p.b}번까지 빠짐없이 번호를 붙였습니다. 번호는 모두 몇 개일까요?`:`${p.th} 번호표를 ‘${p.a}가 ${p.c}’처럼 만듭니다. 앞자리 수는 ${p.a}부터 ${p.b}까지, 가운데 글자는 ${KO.slice(0,p.k).join(', ')}, 뒷자리 수는 ${p.c}부터 ${p.d}까지 씁니다. 번호표는 모두 몇 개 만들 수 있을까요?`,l?SK.DC.plate(`${p.a}가 ${p.c}`):p.th==='로봇'?SK.DC.robot():p.th==='사물함'?SK.DC.locker():SK.DC.books()),ans:()=>blank('개'),a:p=>`${cm(p.v)}개`,why:(p,l)=>l===0?`${p.b}－${p.a}＋1＝${p.v}`:l===1?`앞자리 ${p.b}－${p.a}＋1＝${p.b-p.a+1}, 글자 ${p.k}, 뒷자리 ${p.d}－${p.c}＋1＝${p.d-p.c+1}<br>${p.b-p.a+1}×${p.k}×${p.d-p.c+1}＝${cm(p.v)}`:plateWhy(p),
con:()=>`<div class="ct">${[['앞자리 수','01부터 69까지','69－1＋1＝69(개)'],['가운데 글자','가~마, 거~저, 고~조, 구~주','32개'],['뒷자리 수','1000부터 9999까지','9,999－1,000＋1＝9,000(개)']].map(x=>`<p class="r3"><b>${x[0]}</b><span>${x[1]}</span><span>${x[2]}</span></p>`).join('')}</div><p class="ce">자리마다 고를 수 있는 가짓수를 곱해요. 69×32×9,000＝19,872,000(개)</p>`,tq:'끝 수에서 첫 수를 빼고 1을 더해 보세요.'}};
/* 다른 파일(bank-num.js, bank-fig.js)의 미션도 같은 방법으로 넣는다 */
const add=B=>{for(const[k,P]of Object.entries(B)){const[a,b]=k.split('-');P.n=ROOMS[a-1].m[b-1].n;P.k=P.k||6;P.sig=p=>JSON.stringify(p);P.key=(p,l)=>`<b>${P.a(p,l)}</b><br>${eq(P.why(p,l))}`;P.eq=eq;
P.two=n=>{const o=[],g=new Set();for(let s=n*97+500000;o.length<2;s++){const p=P.gen(0,s),k=p&&P.sig(p);if(p&&!g.has(k)){g.add(k);o.push(p)}}return o};BANK[k]=P}};add(BANK);
/* 새 파일은 난이도마다 다른 씨앗을 써서 세 장이 서로 닮지 않게 한다 */
const more=B=>{for(const P of Object.values(B)){const g=P.gen;P.gen=(l,s)=>g(l,s+l*700001)}add(B)};
/* 선으로 그린 그림: l 선, o 답, d 점선, g 옅은 선, s 옅은 칸 */
const fx=(w,h,b,t)=>`<svg class="fx" viewBox="0 0 ${+w.toFixed(1)} ${+h.toFixed(1)}" role="img" aria-label="${t}">${b}</svg>`,
tx=(x,y,t,c='',z=18)=>`<text class="${c}" x="${+x.toFixed(1)}" y="${+(y+z*.36).toFixed(1)}" font-size="${z}" text-anchor="middle">${t}</text>`,
ln=(p,c='l')=>`<path class="${c}" d="M${p.map(q=>q.map(v=>+v.toFixed(1)).join(' ')).join('L')}"/>`,
row3=a=>`<div class="ct">${a.map(x=>`<p class="r3"><b>${x[0]}</b><span>${x[1]}</span><span>${x[2]}</span></p>`).join('')}</div>`,ce=t=>`<p class="ce">${t}</p>`,mm=(v,u)=>`${v}&nbsp;${u}`,lcm=(a,b)=>{let x=a,y=b;while(y)[x,y]=[y,x%y];return a*b/x};
return{BANK,BK:{RX,cm,sum,span,eq,say1,blank,add:more,fx,tx,ln,row3,ce,mm,lcm}}})();
