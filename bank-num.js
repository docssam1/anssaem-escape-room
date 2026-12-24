/* 수와 연산, 규칙성과 문제해결의 남은 미션 아홉 개. 틀은 bank.js와 같고 숫자와 상황은 모두 새로 만든다. */
(()=>{const{RX,cm,sum,span,say1,blank,add,fx,tx,ln,row3,ce,mm,lcm}=BK,ABC=[...'ABCDE'],GN=[...'㉠㉡㉢㉣㉤'],O4=[...'①②③④'];
const PEOPLE=['하린','도윤','서아','지호','민재','수빈','채원','건우'];

/* 2-9 속력과 강물 */
function speedGen(l,s){const{int,one}=RX(s);if(!l){const m=one([0,1]),t=int(0,2),v=m?int(3,12):int(8,22)*5,h=m?int(3,16)*5:int(2,6);return{m,t,v,h,d:v*h}}
const p=int(10,30),q=p-2*int(1,6);if(q<4)return null;const u=(p+q)/2,w=(p-q)/2;if(l===1){const D=lcm(p,q)*int(1,3),a=D/p,b=D/q;return D<=120&&a+b<=12?{u,w,D,a,b,v:a+b}:null}
const D=int(2,20)*3,a=D*60/p,b=D*60/q,t=one([0,0,1]);if(a%1||b%1)return null;if(t){const v=2*D*60/(a+b);return v%1===0&&a+b<=600?{t,u,w,D,a,b,v}:null}
const c=one([u,int(6,24)]),k=2*D*60/c;return k%1||k===a+b||a+b>600||c>24?null:{t,u,w,D,a,b,c,k,v:Math.abs(a+b-k)}}
const hm2=t=>{const h=Math.floor(t/60),m=t%60;return[h?h+'시간':'',m?m+'분':''].filter(Boolean).join(' ')};
const U=p=>p.m?['m','초','m/s','드론이','날았습니다']:['km','시간','km/h','기차가','달렸습니다'];
const speedText=(p,l)=>{if(!l){const[a,b,c,w,g]=U(p);return[`${w} ${mm(cm(p.d),a)}를 ${p.h}${b} 동안 ${g}. 속력은 몇 ${c}일까요?`,`${w} ${mm(p.v,c)}의 속력으로 ${p.h}${b} 동안 ${g}. 이동한 거리는 몇 ${a}일까요?`,`${w} ${mm(cm(p.d),a)}를 ${mm(p.v,c)}의 속력으로 ${g}. 걸린 시간은 몇 ${b}일까요?`][p.t]}
const base=`강물이 ${mm(p.w,'km/h')}로 흐릅니다. 흐르지 않는 물에서 ${mm(p.u,'km/h')}로 가는 유람선이 ${mm(p.D,'km')} 떨어진 선착장까지 강물을 따라갔다가 거슬러 돌아왔습니다. `;return base+(l===1?'걸린 시간은 모두 몇 시간일까요?':p.t?'왕복하는 동안의 평균 속력은 몇 km/h일까요?':`자전거는 강가의 같은 거리를 ${mm(p.c,'km/h')}로 왕복했습니다. 동시에 출발하면 누가 몇 분 먼저 돌아올까요?`)};

/* 2-10 다트 */
const board=p=>SK.dart(p.b+p.d,p.b,p.b-p.d);
function dartGen(l,s){const{int,mix,one}=RX(s),d=int(2,5),b=int(1,4)+d,ok=(n,x)=>x>=n*(b-d)&&x<=n*(b+d)&&(x-n*b)%d===0,pt=n=>n*b+d*int(1-n,n-1);if(!l){const n=int(2,6),t=one([0,1]),k=int(2,n+1),up=one([0,1]);return t?{b,d,n,t,k,up,v:up?n*(b+d)-(k-1)*d:n*(b-d)+(k-1)*d}:{b,d,n,t,v:2*n+1}}
if(l===1){const n=int(5,12),x=pt(n)+int(1,d-1),o=[x];while(o.length<4){const y=pt(n);if(!o.includes(y))o.push(y)}if(ok(n,x)||x>n*(b+d))return null;o.sort((a,b)=>a-b);return{b,d,n,o,x,v:o.indexOf(x)}}
const N=mix(PEOPLE).slice(0,3),T=mix(span(8,18)).slice(0,3),z=int(0,2),S=T.map((n,i)=>pt(n)+(i===z?int(1,d-1):0));return S.every((x,i)=>ok(T[i],x)===(i!==z))?{b,d,N,T,S,v:z}:null}
const off=(p,n,x)=>{const g=Math.abs(x-n*p.b);return`${p.b}×${n}＝${n*p.b}, 차이 ${g}`};

/* 3-1 공 뽑기 */
function ballGen(l,s){const{int,one}=RX(s),R=int(6,22),B=int(6,22);if(R===B||(R+B)%2)return null;const P=(R+B)/2,w=int(2,10)*100,lo=Math.abs(R-B)/2,hi=P-R%2,M=Math.min(R,B);if(!l)return{R,B,P,w,lo,hi};const m=M-2*int(0,M/2|0);if(m<2||m>M)return null;const e=P-m,r=(R-m)/2,b=(B-m)/2;if(!r||!b)return null;if(l===1)return e?{R,B,P,w,m,e,r,b,g:e*w,v:r}:null;
const f=one([1,2,3,4,5])*50;return f<w&&e*w>m*f?{R,B,P,w,f,m,e,r,b,g:e*w-m*f}:null}

/* 3-2 옮기기: 느린 둘을 옮기는 두 방법 가운데 빠른 쪽을 되풀이한다 */
function crossing(t){const S=[],go=n=>{if(n===2)return S.push([[0,1],t[1]]);if(n===3)return S.push([[0,2],t[2]],[0,t[0]],[[0,1],t[1]]);const x=t[0]+2*t[1]+t[n-1],y=2*t[0]+t[n-2]+t[n-1];x<=y?S.push([[0,1],t[1]],[0,t[0]],[[n-2,n-1],t[n-1]],[1,t[1]]):S.push([[0,n-1],t[n-1]],[0,t[0]],[[0,n-2],t[n-2]],[0,t[0]]);go(n-2)};go(t.length);return S}
function moveGen(l,s){const{mix,int}=RX(s),t=mix(span(1,[9,12,15][l])).slice(0,3+l).sort((a,b)=>a-b);if(t[0]>4)return null;const S=crossing(t);return{t,S,v:sum(S.map(x=>x[1]))}}
const tCards=(t,u)=>SK.movers(t,u);

/* 3-5 배달: 점의 자리는 정해 두고 선과 시간을 바꾼다 */
const SPOT4=[[130,16],[16,164],[244,164],[130,104]],SPOT5=[[150,16],[16,190],[284,190],[150,84],[150,146]],K4=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]],K5=[...K4.map(e=>e),[1,4],[2,4],[3,4]];
const tours=(n,E,back)=>{const has=(a,b)=>E.some(e=>e[0]===Math.min(a,b)&&e[1]===Math.max(a,b)),o=[],go=q=>{if(q.length===n){if(!back)o.push(q);else if(has(q[n-1],0)&&q[1]<q[n-1])o.push([...q,0]);return}for(let k=1;k<n;k++)if(!q.includes(k)&&has(q[q.length-1],k))go([...q,k])};go([0]);return o};
const cost=(p,q)=>q.slice(1).map((b,i)=>{const a=q[i];return p.w[p.E.findIndex(e=>e[0]===Math.min(a,b)&&e[1]===Math.max(a,b))]});
function tourGen(l,s){const{int,mix,one}=RX(s);if(!l){const n=one([4,5,5]),E=mix(n===4?K4:K5).slice(0,n===4?int(4,6):int(6,8)).sort((a,b)=>a[0]-b[0]||a[1]-b[1]),T=tours(n,E);return T.length>1&&T.length<9&&span(0,n-1).every(k=>E.filter(e=>e.includes(k)).length>1)?{n,E,T,v:T.length}:null}
const n=l+3,E=l===1?K4:K5,p={n,E,w:mix(span(2,14)).slice(0,E.length).map(x=>x*5)},T=tours(n,E,1).map(q=>[q,sum(cost(p,q))]).sort((a,b)=>a[1]-b[1]);return T[0][1]<T[1][1]?{...p,T,v:T[0][1]}:null}
const mapSVG=(p,on)=>{const S=p.n===4?SPOT4:SPOT5,W=p.n===4?260:300,H=p.n===4?182:208;return SK.map(S.slice(0,p.n),p.E,p.w,[...GN].slice(0,p.n),(a,b)=>on&&on.some((x,i)=>i&&[on[i-1],x].sort().join()===[a,b].join()),W,H,`점 ${p.n}개와 선 ${p.E.length}개`)};
const way=q=>q.map(k=>GN[k]).join('-');

/* 3-6 페르미 추정 */
const WORK=[['공기청정기','점검 기사','점검'],['에어컨','청소 기사','청소'],['보일러','점검 기사','점검'],['비데','관리 기사','관리']];
function fermiGen(l,s){const{int,one}=RX(s),c=one(WORK),h=one([6,8]),t=one(h===6?[1,2,3]:[1,2,4]),d=int(4,6),y=one([40,50]),cap=h/t*d*y,N=int(4,40)*100,r=int(2,9)*10,m=one([2,3,4,6,12]),need=N*r/100,all=need*12/m;if(!l)return{c,h,t,d,y,v:cap};if(l===1)return{c,N,r,m,need,v:all};const v=Math.ceil(all/cap);return v>1&&v<21&&all%cap?{c,h,t,d,y,cap,N,r,m,need,all,v}:null}

/* 3-7 비둘기집 */
const NEST=[['태어난 달','학생','명',12,'달'],['태어난 요일','학생','명',7,'요일'],['띠','사람','명',12,'띠']],COL=['빨간색','파란색','노란색','초록색'];
function nestGen(l,s){const{int,one}=RX(s);if(!l){const c=one(NEST),t=one([0,1]),m=c[3];if(t){const k=int(2,6);return{c,t,m,k,v:m*(k-1)+1}}const n=int(m+2,m*6);return{c,t,m,n,v:Math.ceil(n/m)}}
if(l===1){const c=int(3,9),k=int(2,7);return{c,k,v:c+1+2*(k-1)}}
const n=span(0,int(2,3)).map(()=>int(3,15)),t=one([0,0,1]),T=sum(n);if(t)return new Set(n).size===n.length?{n,t,T,v:T-Math.min(...n)+1}:null;const k=int(4,9),z=n.map(x=>Math.min(x,k-1));return n.some(x=>x<k-1)&&n.filter(x=>x>=k).length>1?{n,t,k,z,v:sum(z)+1}:null}

/* 3-8 잠금 해제 패턴: 가로나 세로로 이웃한 점만 잇는다 */
const near=a=>[a%3?a-1:-1,a%3<2?a+1:-1,a-3,a+3].filter(b=>b>=0&&b<9);
const turns=q=>q.slice(2).filter((c,i)=>c-q[i+1]!==q[i+1]-q[i]).length;
const walks=(a,n)=>{const o=[],go=q=>{if(q.length===n)return o.push(q);for(const b of near(q[q.length-1]))if(!q.includes(b))go([...q,b])};go([a]);return o};
function lockGen(l,s){const{int}=RX(s),k=int(3,l?6:5),r=l?int(0,k-2):null,a=int(0,8),f=x=>walks(x,k).filter(q=>r===null||turns(q)===r);if(l<2){const L=f(a);return L.length>1&&L.length<10?{k,r,a,L,v:L.length}:null}
const n=[f(0).length,f(1).length,f(4).length];return Math.max(...n)<13&&sum(n)?{k,r,n,v:4*n[0]+4*n[1]+n[2]}:null}
const pad9=(a,L=[],num=1)=>SK.phone(a,L,num);
const kt=(p,l)=>`점 ${p.k}개를 이은 패턴${p.r===null?'':` 중에서 직각이 ${p.r?`${p.r}개인`:'없는'} 것`}`;

/* 3-10 양팔저울. L: 한쪽 접시의 무게는 이보다 작아야 한다, D: 견디는 차이 */
const scale=(A,B)=>SK.scale(A,B);
const gCards=a=>SK.wts(a);
/* 하나씩 올려 갈 수 있는 모든 상태를 찾는다 */
function loads(w,L,D){const n=w.length,seen=new Map([['0,0',null]]),q=[[0,0]];let best=[0,0],bc=0;const wt=m=>sum(w.filter((_,i)=>m>>i&1)),bit=m=>{let c=0;for(;m;m&=m-1)c++;return c};while(q.length){const[a,b]=q.shift(),A=wt(a),B=wt(b);if(bit(a|b)>bc){bc=bit(a|b);best=[a,b]}for(let i=0;i<n;i++)if(!((a|b)>>i&1))for(const[x,y,X,Y]of[[a|1<<i,b,A+w[i],B],[a,b|1<<i,A,B+w[i]]]){const k=x+','+y;if(X<L&&Y<L&&Math.abs(X-Y)<=D&&!seen.has(k)){seen.set(k,[a,b,i,x!==a?0:1]);q.push([x,y])}}}
const step=[];let c=best;while(seen.get(c.join())){const[a,b,i,z]=seen.get(c.join());step.unshift([z,w[i]]);c=[a,b]}return{max:bc,step}}
function scaleGen(l,s){const{int,mix,one}=RX(s),g=(n,a,b)=>mix(span(a,b)).slice(0,n).map(x=>x*5);if(!l){const A=g(int(1,2),4,18),B=g(int(1,2),4,18),a=sum(A),b=sum(B),c=g(4,2,26).sort((x,y)=>x-y),ok=c.filter(x=>b+x<200&&Math.abs(a-b-x)<=50);return a<200&&b<200&&Math.abs(a-b)<=50&&new Set([...A,...B,...c]).size===A.length+B.length+4&&ok.length&&ok.length<4&&c.some(x=>x>a-b&&!ok.includes(x))?{A,B,a,b,c,ok}:null}
if(l===1){const w=g(int(5,6),2,26).sort((x,y)=>x-y),T=sum(w),n=w.length;if(T%2)return null;const hit=[];for(let m=1<<n-1;m<1<<n;m++)if(sum(w.filter((_,i)=>m>>i&1))*2===T)hit.push(w.filter((_,i)=>m>>i&1));return hit.length===1&&hit[0].length>1?{w,T,set:hit[0],v:hit[0].slice(0,-1)}:null}
const L=one([150,200,250]),D=one([30,40,50]),w=g(int(6,7),2,L/5|0).sort((x,y)=>x-y),r=loads(w,L,D),low=sum(w.slice(0,r.max+1));return r.max<w.length&&r.max>3&&low>=2*L?{w,L,D,step:r.step,low,v:r.max}:null}

const tot=a=>a.length>1?`${a.join('＋')}＝${sum(a)}`:a.join('')||'없음',A3=t=>`<div class="cq">${t}</div>`,side=(g,t)=>`<div class="cf">${g}${say1(t)}</div>`;
add({
'2-9':{k:l=>l===2?4:6,lv:['속력, 거리, 시간','강물 따라 왕복하기','누가 먼저 올까'],q:'물음에 답하세요.',gen:speedGen,fig:(p,l)=>SK.tale(speedText(p,l),l===0?(p.m?SK.DC.drone():SK.DC.train()):SK.DC.boat(l===2&&!p.t),{big:l===2,up:l===2}),ans:l=>l===2?'답 (&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;)':blank(l?'시간':''),
a:(p,l)=>l===0?[mm(p.v,U(p)[2]),mm(cm(p.d),U(p)[0]),p.h+U(p)[1]][p.t]:l===1?p.v+'시간':p.t?mm(p.v,'km/h'):`${p.a+p.b<p.k?'유람선':'자전거'}가 ${p.v}분 먼저`,
why:(p,l)=>{if(!l)return[`거리÷시간, ${cm(p.d)}÷${p.h}＝${p.v}`,`속력×시간, ${p.v}×${p.h}＝${cm(p.d)}`,`거리÷속력, ${cm(p.d)}÷${p.v}＝${p.h}`][p.t];const a=`따라갈 때 ${p.u}＋${p.w}＝${p.u+p.w}(km/h), 거슬러 갈 때 ${p.u}－${p.w}＝${p.u-p.w}(km/h)<br>`;if(l===1)return a+`${p.D}÷${p.u+p.w}＝${p.a}, ${p.D}÷${p.u-p.w}＝${p.b}<br>${p.a}＋${p.b}＝${p.v}(시간)`;const b=a+`유람선은 ${hm2(p.a)}과 ${hm2(p.b)}, 모두 ${hm2(p.a+p.b)} 걸려요.<br>`;return p.t?b+`왕복 거리 ${mm(2*p.D,'km')}를 걸린 시간으로 나누면 ${mm(p.v,'km/h')}예요. 두 속력의 가운데 값인 ${mm(p.u,'km/h')}가 아니에요.`:b+`자전거는 ${mm(2*p.D,'km')}를 가는 데 ${hm2(p.k)} 걸려요.`},
con:()=>row3([['속력','거리÷시간','180÷3＝60(km/h)'],['거리','속력×시간','60×3＝180(km)'],['시간','거리÷속력','450÷90＝5(시간)']])+ce('강물을 따라가면 배의 속력에 강물의 속력을 더하고, 거슬러 가면 빼요.'),tq:'단위를 먼저 살펴보고 식을 세워 보세요.'},
'2-10':{lv:['나올 수 있는 점수','나올 수 없는 점수','거짓말 찾기'],q:l=>['던진 다트는 모두 다트판에 맞았습니다. 물음에 답하세요.','던진 다트는 모두 다트판에 맞았습니다. 나올 수 없는 점수를 고르세요.','세 사람이 던진 다트는 모두 다트판에 맞았습니다. 점수를 잘못 말한 사람은 누구일까요?'][l],gen:dartGen,
fig:(p,l)=>side(board(p),l===0?`다트를 ${p.n}번 던졌습니다. 나올 수 있는 점수${p.t?` 중에서 ${['','','둘','셋','넷','다섯','여섯','일곱'][p.k]}째로 ${p.up?'높은':'낮은'} 점수는 몇 점일까요?`:'는 모두 몇 가지일까요?'}`:l===1?`다트를 ${p.n}번 던졌습니다.<br>${p.o.map((x,i)=>`<span class="nw">${O4[i]} ${x}점</span>`).join('&emsp;')}`:p.N.map((n,i)=>`${n}: ${p.T[i]}번 던져서 ${p.S[i]}점`).join('<br>')),
ans:l=>'답 (&emsp;&emsp;&emsp;&emsp;)',a:(p,l)=>l===0?p.v+(p.t?'점':'가지'):l===1?`${O4[p.v]} ${p.x}점`:p.N[p.v],
why:(p,l)=>{const c=`${p.b-p.d}, ${p.b}, ${josa(p.b+p.d,'은','는')} ${p.b}에서 ${p.d}씩 차이 나요. 점수와 ${p.b}×(던진 횟수)의 차이는 ${p.d}의 배수여야 해요.<br>`,c2=`점수와 ${p.b}×(던진 횟수)의 차이는 ${p.d}의 배수여야 해요.<br>`;if(!l){const L=span(0,2*p.n).map(i=>p.n*(p.b-p.d)+i*p.d);return`가장 낮은 점수 ${L[0]}점부터 가장 높은 점수 ${L[L.length-1]}점까지 ${p.d}점씩 커져요.<br>${L.join(', ')}`}return(l===1?c:c2)+(l===1?off(p,p.n,p.x)+`<br>${p.x}점만 차이가 ${p.d}의 배수가 아니에요.`:p.N.map((n,i)=>`${n}: ${off(p,p.T[i],p.S[i])}`).join('<br>'))},
con:()=>row3([['한 번','1점, 4점, 7점','4－3, 4＋0, 4＋3'],['두 번','2, 5, 8, 11, 14점','4×2에서 3씩 차이'],['세 번','3, 6, 9, 12, 15, 18, 21점','4×3에서 3씩 차이']])+ce('던진 횟수에 가운데 점수를 곱한 값에서 3의 배수만큼 떨어진 점수만 나와요. (책 88쪽)'),tq:'가장 낮은 점수부터 차례로 써 보세요.'},
'3-1':{k:l=>l===2?4:6,lv:['상금의 최소와 최대','상금으로 거꾸로 찾기','돌려주는 돈이 있을 때'],q:'보이지 않는 주머니에서 공을 2개씩 꺼냅니다. 두 공의 색이 같으면 상금을 받습니다. 꺼낸 공은 다시 넣지 않고, 주머니가 빌 때까지 꺼냅니다.',gen:ballGen,
fig:(p,l)=>SK.tale(`빨간색 공 ${p.R}개와 파란색 공 ${p.B}개가 있습니다. 색이 같으면 ${cm(p.w)}원을 받${l===2?`고, 색이 다르면 ${p.f}원을 돌려줍`:'습'}니다. ${l===0?'받을 수 있는 상금의 최소 금액과 최대 금액은 얼마일까요?':l===1?`상금을 모두 ${cm(p.g)}원 받았다면 빨간색 공 2개를 몇 번 꺼냈을까요?`:`마지막에 ${cm(p.g)}원이 남았다면 빨간색 공 2개와 파란색 공 2개를 각각 몇 번 꺼냈을까요?`}`,SK.DC.bag(),{up:l!==1,big:l===2}),
ans:l=>l===0?'최소 (&emsp;&emsp;&emsp;)원, 최대 (&emsp;&emsp;&emsp;)원':l===1?blank('번'):'빨간색 (&emsp;&emsp;)번, 파란색 (&emsp;&emsp;)번',a:(p,l)=>l===0?`최소 ${cm(p.lo*p.w)}원, 최대 ${cm(p.hi*p.w)}원`:l===1?`${p.r}번`:`빨간색 ${p.r}번, 파란색 ${p.b}번`,
why:(p,l)=>{if(!l)return`서로 다른 색을 ${Math.min(p.R,p.B)}번 꺼내면 같은 색은 ${p.lo}번이에요.<br>같은 색끼리 꺼내면 ${p.R%2?`마지막에 한 개씩 남아 ${p.P}번 중 ${p.hi}번이에요.`:`${p.P}번 모두 상금을 받아요.`}`;const t=`<br>다른 색 ${p.m}번을 빼면 빨간색 공은 ${p.R}－${p.m}＝${p.R-p.m}(개)${l===2?`, 파란색 공은 ${p.B}－${p.m}＝${p.B-p.m}(개)`:''} 남아요.`;return l===1?`모두 ${p.P}번 꺼내요. ${cm(p.g)}÷${cm(p.w)}＝${p.e}이므로 같은 색 ${p.e}번, 다른 색 ${p.m}번이에요.${t}`:`모두 ${p.P}번 꺼내요. 모두 같은 색이면 ${cm(p.P*p.w)}원이고, 다른 색이 나올 때마다 ${cm(p.w+p.f)}원씩 줄어요.<br>(${cm(p.P*p.w)}－${cm(p.g)})÷${cm(p.w+p.f)}＝${p.m}(번)${t}`},
con:()=>row3([['꺼내는 횟수','(16＋14)÷2','15번'],['상금이 가장 적을 때','다른 색 14번, 같은 색 1번','1,000원'],['상금이 가장 많을 때','빨간색 8번, 파란색 7번','15,000원']])+ce('빨간색 공 16개와 파란색 공 14개, 한 번에 1,000원일 때예요. (책 96쪽)'),tq:'다른 색을 몇 번까지 꺼낼 수 있는지 먼저 생각해 보세요.'},
'3-2':{lv:['말 세 마리','말 네 마리','다섯 명과 손전등'],q:l=>(l===2?'다섯 명이 손전등 하나로 어두운 다리를 건넙니다. 한 번에 두 명까지 건널 수 있고, 손전등이 있어야 건널 수 있어 한 명은 돌아와야 합니다. 두 명이 함께 건너면 느린 사람의 시간만큼 걸립니다.':`마부가 말 ${l?'네':'세'} 마리를 옆 마을로 옮깁니다. 한 번에 두 마리씩 옮기고, 돌아올 때는 옮긴 말 중 한 마리를 타고 옵니다. 두 마리가 함께 가면 느린 말의 시간만큼 걸립니다.`)+` 모두 ${l===2?'건너는':'옮기는'} 데 걸리는 최소 시간을 구하세요.`,gen:moveGen,fig:(p,l)=>tCards(p.t,l===2?'분':'시간'),ans:l=>blank(l===2?'분':'시간'),a:(p,l)=>p.v+(l===2?'분':'시간'),
why:p=>p.S.map(([w,t])=>Array.isArray(w)?`${w.map(i=>ABC[i]).join(', ')} 가기 ${t}`:`${ABC[w]} 오기 ${t}`).map(x=>`<span class="nw">${x}</span>`).join(' → ')+`<br>${p.S.map(x=>x[1]).join('＋')}＝${p.v}`,
con:()=>row3([['함께 가기','느린 말의 시간만큼','A 1시간, D 5시간이면 5시간'],['돌아오기','옮긴 말 중 빠른 말로','A 또는 B'],['느린 말','빠르기가 비슷한 말끼리','C와 D를 함께']])+ce('느린 말을 따로 옮기는 방법과 함께 옮기는 방법을 모두 계산해 견주어 보세요.'),tq:'두 마리가 가는 시간과 한 마리가 돌아오는 시간을 차례로 써 보세요.'},
'3-5':{k:l=>l===2?4:6,lv:['해밀턴 경로 세기','네 곳 배달','다섯 곳 배달'],q:l=>l?`㉠에서 출발하여 모든 곳에 한 번씩만 들른 뒤 다시 ㉠으로 돌아옵니다. 걸리는 최소 시간은 몇 분일까요?`:'㉠에서 출발하여 모든 점을 한 번씩만 지나는 길은 모두 몇 가지일까요? 지나지 않는 선이 있어도 되고, ㉠으로 돌아오지 않아도 됩니다.',gen:tourGen,fig:(p,l,a)=>mapSVG(p,a?(l?p.T[0][0]:p.T[0]):null),ans:l=>blank(l?'분':'가지'),a:(p,l)=>p.v+(l?'분':'가지'),
why:(p,l)=>l?p.T.slice(0,3).map(([q,c])=>`${way(q)}: ${cost(p,q).join('＋')}＝${c}`).join('<br>')+(p.T.length>3?`<br>나머지 ${p.T.length-3}가지는 ${p.T.slice(3).map(x=>x[1]+'분').join(', ')}이에요.`:''):p.T.map(q=>`<span class="nw">${way(q)}</span>`).join(', '),
con:()=>{const S=[[20,20],[120,20],[120,110],[20,110],[70,66]],g=(L,t)=>`<figure>${fx(140,130,[[0,1],[1,2],[2,3],[3,0],[3,4],[4,2]].map(e=>L.some(x=>x.join()===e.join())?SK.tube(SK.L([S[e[0]],S[e[1]]]),1):ln([S[e[0]],S[e[1]]],'g')).join('')+S.map(q=>SK.knob(q[0],q[1],'k',9)).join(''),t)}<figcaption>${t}</figcaption></figure>`;return`<div class="cg three3">${g([[0,1],[1,2],[2,3],[3,0],[3,4],[4,2]],'오일러 경로')}${g([[0,1],[1,2],[3,0],[4,2]],'해밀턴 경로')}${g([[0,1],[1,2],[3,0],[3,4],[4,2]],'해밀턴 회로')}</div>`+ce('오일러 경로는 모든 선을, 해밀턴 경로는 모든 점을 한 번씩 지나요. 해밀턴 회로는 출발점으로 돌아와요.')},tq:'다음에 갈 점을 하나씩 정하며 빠짐없이 찾아보세요.'},
'3-6':{k:l=>l===2?4:6,lv:['한 사람이 하는 일','한 해에 필요한 일','필요한 사람 수'],q:'주어진 자료로 추정해 보세요.',gen:fermiGen,fig:(p,l)=>{const w=`${p.c[1]} 한 명은 하루 ${p.h}시간, 일주일에 ${p.d}일, 1년에 ${p.y}주 일합니다. ${p.c[0]} 한 대를 ${p.c[2]}하는 데 이동 시간까지 ${p.t}시간이 걸립니다. `,n=()=>`${cm(p.N)}세대가 사는 아파트에서 ${p.r}%가 ${josa(p.c[0],'을','를')} 한 대씩 가지고 있습니다. ${josa(p.c[2],'은','는')} ${p.m}개월에 한 번 합니다. `;return SK.tale(l===0?w+`한 명이 1년에 ${p.c[2]}하는 ${josa(p.c[0],'은','는')} 몇 대일까요?`:l===1?n()+`1년에 해야 하는 ${josa(p.c[2],'은','는')} 모두 몇 번일까요?`:n()+w+`이 아파트에 필요한 ${josa(p.c[1],'은','는')} 적어도 몇 명일까요?`,SK.DC.apt(),{big:l===2})},ans:l=>blank(['대','번','명'][l]),a:(p,l)=>cm(p.v)+['대','번','명'][l],
why:(p,l)=>{const w=()=>`한 명이 하루 ${p.h}÷${p.t}＝${p.h/p.t}(대), 1년에 ${p.h/p.t}×${p.d}×${p.y}＝${cm(p.h/p.t*p.d*p.y)}(대)`,n=()=>`${p.c[0]} ${cm(p.N)}×${p.r}÷100＝${cm(p.need)}(대), 한 대에 1년 ${12/p.m}번<br>${cm(p.need)}×${12/p.m}＝${cm(p.need*12/p.m)}(번)`;return l===0?w():l===1?n():`${n()}<br>${w()}<br>${cm(p.all)}÷${cm(p.cap)}의 몫은 ${Math.floor(p.all/p.cap)}이고 나머지가 있으므로 올림하여 ${p.v}명이에요.`},
con:()=>row3([['필요한 일','300만 명, 가구당 3명, 보유율 10%','피아노 10만 대'],['한 사람의 일','하루 4대, 일주일 5일, 1년 50주','1년에 1,000대'],['필요한 사람','100,000÷1,000','조율사 100명']])+ce('시카고의 피아노 조율사 수를 추정한 과정이에요. (책 116쪽)'),tq:'하루에 하는 양부터 구하고, 일주일과 1년으로 늘려 보세요.'},
'3-7':{lv:['비둘기집 원리','짝 맞춘 양말','색마다 개수가 다를 때'],q:l=>['물음에 답하세요.','양말을 보지 않고 한 짝씩 꺼냅니다. 같은 색 두 짝을 한 켤레로 짝지을 때 물음에 답하세요.','구슬을 보지 않고 한 개씩 꺼냅니다. 물음에 답하세요.'][l],gen:nestGen,
fig:(p,l)=>SK.tale(l===0?p.t?`${josa(p.c[0],'이','가')} 같은 ${p.c[1]}이 반드시 ${p.k}명 있으려면 ${p.c[1]}이 적어도 몇 명 있어야 할까요?`:`${p.c[1]} ${p.n}명이 있습니다. ${josa(p.c[0],'이','가')} 같은 ${p.c[1]}은 적어도 몇 명 있다고 할 수 있을까요?`:l===1?`서로 다른 ${p.c}가지 색의 양말이 색마다 20켤레씩 섞여 있습니다. 반드시 ${p.k}켤레를 짝지으려면 최소한 몇 짝을 꺼내야 할까요?`:`상자에 ${p.n.map((x,i)=>`${COL[i]} ${x}개`).join(', ')}가 들어 있습니다. ${p.t?'모든 색이 반드시 한 개 이상 나오려면':`같은 색 구슬이 반드시 ${p.k}개 나오려면`} 최소한 몇 개를 꺼내야 할까요?`,l===0?SK.DC.kids():l===1?SK.DC.sock(p.c):SK.DC.box()),
ans:l=>blank(['명','짝','개'][l]),a:(p,l)=>p.v+['명','짝','개'][l],
why:(p,l)=>l===0?p.t?`${p.c[4]}마다 ${p.k-1}명씩 있으면 ${p.m}×${p.k-1}＝${p.m*(p.k-1)}(명)이고, 한 명이 더 있으면 돼요.<br>${p.m*(p.k-1)}＋1＝${p.v}`:p.n%p.m?`${p.n}÷${p.m}＝${Math.floor(p.n/p.m)}…${p.n%p.m}<br>${p.m}가지에 ${Math.floor(p.n/p.m)}명씩 나누어도 ${p.n%p.m}명이 남으므로 적어도 ${p.v}명이에요.`:`${p.n}÷${p.m}＝${p.v}<br>${p.m}가지에 똑같이 나누어도 ${p.v}명씩이에요.`:l===1?`색이 ${p.c}가지이므로 ${p.c+1}짝을 꺼내면 한 켤레가 생겨요. 한 켤레를 빼면 ${p.c-1}짝이 남고, 2짝을 더 꺼낼 때마다 한 켤레가 또 생겨요.<br>${p.c+1}＋2×${p.k-1}＝${p.v}`:p.t?`가장 적은 ${COL[p.n.indexOf(Math.min(...p.n))]}이 마지막까지 안 나오는 경우를 생각해요.<br>${p.T}－${Math.min(...p.n)}＝${p.v-1}, ${p.v-1}＋1＝${p.v}`:`색마다 ${p.k-1}개까지만 나온 경우를 생각해요. ${p.k-1}개보다 적은 색은 모두 나와요.<br>${p.z.join('＋')}＝${p.v-1}, ${p.v-1}＋1＝${p.v}`,
con:()=>{const b=span(0,2).map(i=>SK.I('d-house1',i*70+2,-2,62,76)+(i?[33]:[19,47]).map(x=>SK.I('d-ball2',i*70+x-12,60,24,24)).join('')).join('');return`<div class="cg two"><figure>${fx(206,86,b,'상자 3개에 공 4개')}<figcaption>공 4개를 상자 3개에 넣은 모습</figcaption></figure><p class="cx">가장 운이 나쁜 경우를 생각하고 하나를 더해요.<br>양말 색이 2가지이면 2짝까지는 색이 다를 수 있지만, 3짝째는 반드시 짝이 맞아요. (책 120쪽)</p></div>`},tq:'골고루 나눈 다음 하나가 남는지 살펴보세요.'},
'3-8':{lv:['차례로 세기','직각의 개수','모든 출발점'],q:'가로나 세로로 바로 이웃한 점끼리만 잇고, 지난 점은 다시 지나지 않습니다. 잇는 순서가 다르면 다른 패턴입니다.',gen:lockGen,fig:(p,l)=>side(pad9(l<2?p.a:-1),l<2?`${p.a+1}번에서 출발합니다. ${kt(p)}은 모두 몇 가지일까요?`:`어느 점에서 출발해도 됩니다. ${kt(p)}은 모두 몇 가지일까요?`),ans:()=>blank('가지'),a:p=>p.v+'가지',
why:(p,l)=>l<2?p.L.map(q=>`<span class="nw">${q.map(d=>d+1).join('-')}</span>`).join(', '):`1, 3, 7, 9번에서 ${p.n[0]}가지씩, 2, 4, 6, 8번에서 ${p.n[1]}가지씩, 5번에서 ${p.n[2]}가지예요.<br><span class="nw">(4×${p.n[0]})＋(4×${p.n[1]})＋${p.n[2]}＝${p.v}</span>`,
con:()=>{const g=(a,L,t)=>`<figure>${pad9(a,L.map(b=>[a,b]))}<figcaption>${t}</figcaption></figure>`;return`<div class="cg three3">${g(0,[1,3,4,5,7],'1번에서 5가지')}${g(1,[0,2,3,4,5,6,8],'2번에서 7가지')}${g(4,[0,1,2,3,5,6,7,8],'5번에서 8가지')}</div>`+ce('점 2개를 잇는 패턴은 (4×5)＋(4×7)＋8＝56(가지)예요. (책 124쪽)')},tq:'가로나 세로로 바로 이웃한 점끼리만 이어요. 갈 수 있는 점을 하나씩 차례로 써 보세요.'},
'3-10':{lv:['올릴 수 있는 추','똑같이 나누기','가장 많이 올리기'],q:l=>['한쪽 접시에는 200 g 미만까지 올릴 수 있고, 양쪽의 차이가 50 g을 넘으면 저울이 쓰러집니다. 오른쪽 접시에 하나를 더 올릴 때 저울이 쓰러지지 않는 추를 모두 고르세요.','추를 모두 써서 양쪽 접시의 무게를 똑같게 만들려고 합니다. 가장 무거운 추와 같은 접시에 올리는 추를 모두 쓰세요.','추를 한 개씩 어느 쪽 접시에든 올립니다. 저울이 쓰러지지 않게 올릴 수 있는 추는 최대 몇 개일까요?'][l],gen:scaleGen,
fig:(p,l)=>l===0?A3(scale(p.A,p.B)+gCards(p.c)):l===1?gCards(p.w):A3(gCards(p.w)+say1(`한쪽 접시에는 ${mm(p.L,'g')} 미만까지 올릴 수 있고, 양쪽의 차이는 ${mm(p.D,'g')}까지 견딥니다.`)),ans:l=>l===2?blank('개'):'(&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;)',a:(p,l)=>l===2?p.v+'개':(l?p.v:p.ok).map(x=>mm(x,'g')).join(', '),
why:(p,l)=>{if(!l)return`왼쪽은 ${mm(p.a,'g')}, 오른쪽은 ${mm(p.b,'g')}이에요. 추를 올린 오른쪽은 ${mm(Math.max(p.a-50,p.b),'g')}부터 ${p.a+50<200?`${mm(p.a+50,'g')}까지여야 해요.`:`${mm(200,'g')} 미만이어야 해요.`}`;if(l===1)return`전체 ${mm(p.T,'g')}의 반은 ${mm(p.T/2,'g')}이에요.<br>${p.set.join('＋')}＝${p.T/2}<br>${p.w.filter(x=>!p.set.includes(x)).join('＋')}＝${p.T/2}`;const g=z=>p.step.filter(x=>x[0]===z).map(x=>x[1]);return`가벼운 추 ${p.v+1}개만 더해도 ${mm(p.low,'g')}이라 양쪽을 합해 ${mm(2*p.L,'g')} 미만이 될 수 없어요.<br>올리는 차례의 예: ${p.step.map(([z,x])=>`<span class="nw">${z?'오른쪽':'왼쪽'} ${x}</span>`).join(' → ')}<br>왼쪽 ${tot(g(0))}, 오른쪽 ${tot(g(1))}`},
con:()=>`<div class="cg two"><figure>${scale([30,55],[60])}<figcaption>차이 25 g, 쓰러지지 않아요</figcaption></figure><figure>${scale([100],[40])}<figcaption>차이 60 g, 쓰러져요</figcaption></figure></div>`+ce('한쪽이 200 g 미만이면 양쪽을 합해 400 g이 될 수 없어요. 그래서 너무 무거운 추는 먼저 빼고 생각해요.'),tq:'추를 올린 뒤 오른쪽 접시의 무게가 될 수 있는 범위를 먼저 구해 보세요.'}})})();
