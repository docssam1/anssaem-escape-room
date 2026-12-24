/* 이야기 모드 「느낌표 공주를 구하라」의 길, 문제, 미니게임 자료. 화면은 tale-ui.js, 입체 판은 tale3d.js.
   길 한 칸: [이름, x, 높이, z, 종류, 다음 칸들]. 종류: start gem q box mini friend fork gate rock bridge stones spring slide castle */
const TALE=(()=>{
const RAW=[
['s0',0,0,0,'start',['a1']],['a1',2.5,.35,1.5,'gem',['a2']],['a2',4.9,1,2.3,'q',['a3']],['a3',7.3,1.7,1.6,'friend',['F1'],'minus'],['F1',9.6,2,.4,'fork',['b1','c1']],
['b1',11.6,3.1,-1.7,'gem',['b2']],['b2',14,4.4,-2.9,'rock',['b3']],['b3',16.6,3.9,-2.5,'gem',['d1']],
['c1',11,1.2,2.9,'gem',['c2']],['c2',13,.5,4.6,'mini',['c3'],'balloon'],['c3',15.5,.3,5,'q',['c4']],['c4',17.9,.8,3.7,'spring',['d1']],
['d1',19.5,2.5,.2,'friend',['d2'],'times'],['d2',21.9,3.2,-1.3,'box',['d3']],['d3',24.3,3.8,-1.9,'mini',['d4'],'cubes'],['d4',26.6,3.4,-.7,'q',['G1']],['G1',29,2.8,.5,'gate',['e1']],
['e1',31.3,2,1.9,'gem',['e2']],['e2',33.5,1.1,3.1,'q',['e3']],['e3',35.8,.6,3,'friend',['F2'],'plus'],['F2',38,.6,1.7,'fork',['f1','g1']],
['f1',39,1.7,-.7,'gem',['f2']],['f2',40.6,2.6,-2.5,'bridge',['f3']],['f3',47.5,2.6,-2.5,'gem',['f4']],['f4',49.3,2.2,-.9,'q',['h1']],
['g1',39.2,.3,4.2,'box',['g2']],['g2',40.7,.1,6.1,'stones',['g3']],['g3',47.4,.1,6.1,'gem',['g4']],['g4',49.6,.9,4.6,'q',['h1']],
['h1',51.2,1.9,1.9,'mini',['h2'],'dice'],['h2',53.2,2.8,-.1,'friend',['h3'],'div'],['h3',55.4,3.7,-1.9,'box',['h4']],['h4',57.8,4.4,-2.3,'q',['G2']],['G2',60.2,4.9,-1.1,'gate',['i1']],
['i1',62.4,5.5,.4,'gem',['i2']],['i2',64.6,6.1,1.6,'friend',['F3'],'eq'],['F3',66.8,6.7,1.9,'fork',['j1','k1']],
['j1',68.6,8.2,-.4,'q',['j2']],['j2',70.6,9.6,-2.1,'rock',['j3']],['j3',73.1,10,-2.6,'gem',['l1']],
['k1',69,6.5,4.1,'gem',['k2']],['k2',71.4,6.7,5.5,'mini',['k3'],'order'],['k3',73.9,7.4,5,'box',['k4']],['k4',75.6,8.6,3.1,'q',['l1']],
['l1',76,10.2,.1,'gem',['l2']],['l2',78.2,10.9,-1.4,'q',['l3']],['l3',80.6,11.6,-1.5,'box',['C']],['C',83.2,12.2,-.8,'castle',[]]];
const MAP={};RAW.forEach(([id,x,y,z,t,n,k])=>MAP[id]={id,x,y,z,t,n,k,r:x<30?1:x<61?2:3});
const AREA={1:'초록 언덕',2:'숫자 협곡',3:'물음표 산'};
/* 갈림길 안내 */
const WAY={b1:['언덕길','짧아요. 바위가 길을 막고 있어요.'],c1:['골짜기 길','조금 길어요. 놀이와 보석이 있어요.'],f1:['다리 길','높은 다리가 끊어져 있어요.'],g1:['징검다리 길','강에 놓인 돌을 밟고 건너요.'],j1:['벼랑길','가팔라요. 바위가 길을 막고 있어요.'],k1:['둘레길','조금 길어요. 놀이와 보석이 있어요.']};
/* 이야기의 말. [누가, 말, 표정] */
const SAY={
start:[['qu','크하하! 나는 물음표 대왕이다! 세상의 답을 모두 자물쇠로 잠가 버렸지!','joy'],['ex','도와주세요! 느낌표 공주예요. 성 꼭대기 방에 갇혔어요!','think'],['key','걱정 마세요! 우리가 방을 탈출하던 솜씨로 구하러 갈게요!','joy'],['key','주사위를 굴려서 성까지 가자. 잡혀간 친구들도 함께 구하자!','hi']],
cage:['살려 줘! 문제를 풀면 이 우리가 열려!','think'],
minus:[['minus','고마워! 어려운 문제는 하나씩 덜어 내면 쉬워져. 나도 같이 갈게!','joy']],
times:[['times','드디어 나왔다! 내가 있으면 힘이 두 배, 세 배야!','joy']],
plus:[['plus','고마워! 친구가 하나 더해졌으니 더 든든하지?','joy']],
div:[['div','휴, 살았다! 보석도 어려움도 똑같이 나누자!','joy']],
eq:[['eq','다 모였네! 이제 대왕의 성까지 모두 똑같이 힘내자!','joy']],
G1:[['qu','여기까지 오다니! 자물쇠 세 개를 모두 열어야 지나갈 수 있다!','hi']],
G1o:[['qu','으악, 열리다니! 다음은 숫자 협곡이다. 강을 건널 수 있을까?','think']],
G2:[['qu','또 왔구나! 이번 자물쇠는 더 단단하다!','hi']],
G2o:[['key','성이 보여! 산길이 가파르니까 조심해서 올라가자.','joy']],
rock:[['key','바위가 길을 막았어. 문제를 풀어서 깨뜨리자!','think']],
rocko:[['key','바위가 부서졌어! 이제 지나갈 수 있어.','joy']],
castle:[['qu','여기가 마지막 방이다! 지금까지 배운 것을 모두 물어보겠다!','hi'],['ex','자물쇠를 모두 열면 문이 열려요. 힘내세요!','hi']],
rest:'아직 열지 못한 자물쇠가 남았어. 비슷한 문제로 다시 열어 보자!',
half:[['qu','벌써 절반이나 열었다고? 이럴 수가!','think']],
end:[['ex','문이 열렸어요! 구해 줘서 정말 고마워요!','joy'],['qu','사실은 나도 답이 궁금했어. 아무도 같이 풀어 주지 않아서 심술이 났던 거야.','think'],['ex','물음표가 있어야 느낌표도 있는 거예요. 이제 같이 풀어요!','joy'],['qu','정말? 그럼 나도 친구가 되는 거야? 자물쇠는 모두 치울게!','joy'],['key','탈출 성공! 공주님도 구하고 새 친구도 생겼어!','joy']]};
/* 물음표 상자에서 나오는 일 */
const BOX=[['gem5','보석이 다섯 개나 들어 있어!','key'],['go2','바람 신발이다! 앞으로 두 칸 가자!','key'],['gold','황금 주사위다! 나오는 수를 고를 수 있어!','key'],['back2','크하하! 회오리바람을 받아라! 뒤로 두 칸 가라!','qu'],['steal','크하하! 보석 두 개는 내가 가져간다!','qu'],['mini','놀이 상자다! 한 판 놀고 보석을 받자!','key']];
const GAMES={stones:['징검다리 건너기','규칙에 맞는 돌만 밟고 강을 건너요.'],balloon:['풍선 짝 맞추기','더해서 목표 수가 되는 풍선 두 개를 터뜨려요.'],cubes:['쌓기나무 세기','빙글 도는 쌓기나무를 보고 개수를 맞혀요.'],dice:['주사위 바닥 맞히기','마주 보는 두 면의 눈의 합은 7이에요. 바닥에 닿은 눈을 맞혀요.'],order:['구름 계단 오르기','계산한 값이 작은 구름부터 차례로 밟아요.'],planks:['끊어진 다리 잇기','길이의 합이 딱 맞는 널빤지를 골라요.']};
/* ---------- 문제: 학습지 문제은행(BANK)에서 답을 한 번에 확인할 수 있는 것만 고른다 ---------- */
const plain=t=>String(t).replace(/<svg[\s\S]*?<\/svg>/g,'').replace(/<[^>]+>/g,' ').replace(/&nbsp;|&emsp;/g,' ').replace(/\s+/g,' ').trim();
const LV={'1-7':[0],'1-8':[0],'1-9':[0],'1-10':[0],'2-10':[0,1],'3-1':[1],'3-10':[1]};/* 적지 않은 미션은 0, 1단계 */
const RN=s=>{const r=R0(s*7919+13);r();return{r,int:(a,b)=>a+Math.floor(r()*(b-a+1)),mix:a=>a.map(x=>[r(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1])}};
const OWN={
/* 쌓기나무: 위에 적힌 수로 가려진 것까지 알 수 있다 */
'1-4':(l,s)=>{const g=heap(s+l*211,...[[2,3,3],[3,2,3],[3,3,3]][s%3]),t=total(g),n=side(g),w=g.slice().reverse().flat().filter(Boolean).join('＋');return l?{q:'쌓기나무를 더 쌓아 가장 작은 정육면체를 만들려고 합니다. 몇 개가 더 필요할까요? 위에 적은 수는 그 자리에 쌓인 개수입니다.',fig:SK.iso(g,{ink:1,nums:1}),kind:'num',a:need(g),u:'개',why:`지금 ${w}＝${t}(개)<br>${n}×${n}×${n}＝${n**3}, ${n**3}－${t}＝${need(g)}`}:{q:'쌓기나무는 모두 몇 개일까요? 위에 적은 수는 그 자리에 쌓인 개수입니다.',fig:SK.iso(g,{ink:1,nums:1}),kind:'num',a:t,u:'개',why:`자리마다 쌓인 수를 더해요.<br>${w}＝${t}`}},
'2-1':(l,s)=>{const{int,mix}=RN(s),bad=n=>/[357]/.test(n),ok=(a,b)=>!bad(a)&&!bad(b);let T,a,b,i=0;do{T=int(210,890);b=int(12,99);a=T+b}while((!/[357]/.test(T)||!ok(a,b)||a>999)&&++i<4000);const W=[`${a}－${b}`];for(let k=0;k<4000&&W.length<2;k++){const d=int(12,99),c=T+d;if(bad(c)||bad(d))W.push(`${c}－${d}`)}for(const e of mix([1,-1,10,-10,2,-2,20,-20])){if(W.length>3)break;const c=a+e;if(!bad(c)&&c<1000&&c>99)W.push(`${c}－${b}`)}if(W.length<4)return null;const o=mix(W);return{q:`3, 5, 7 버튼이 고장 난 계산기입니다. ${josa(T,'을','를')} 만들 수 있는 것을 고르세요.`,fig:`<p class="calc0"><span>${T}</span></p>`,kind:'pick',o,a:o.indexOf(W[0]),why:`${W[0]}＝${T}이고, 3, 5, 7이 들어 있지 않아요.`}},
'3-4':(l,s)=>{const p=oddFig(s);return{q:'홀수점은 모두 몇 개일까요?',fig:SK.line(p),kind:'num',a:p.odd,u:'개',why:`점마다 모인 선의 수를 세어요. 홀수점이 ${p.odd}개이므로 한붓그리기를 할 수 ${p.ok?'있어요':'없어요'}.`}}};
const CN='①②③④⑤⑥',WEEK=[...'월화수목금토일'].map(d=>d+'요일');
function one(id,l,s){if(OWN[id]){const q=OWN[id](l,s);return q&&{...q,id,l}}
const P=BANK[id],p=P.gen(l,s);if(!p)return null;let q=typeof P.q==='function'?P.q(l,p):P.q,fig=P.fig(p,l,false),why=P.eq(P.why(p,l));const A=plain(P.a(p,l));if(/^(물음에 답하세요\.)$/.test(plain(q)))q='';q=String(q).replace(/ ?물음에 답하세요\.$/,'');
if(id==='2-3'){const b=p.rows.flatMap(r=>r.d).filter(c=>c[1]).map(c=>+c[0]),v=b.reduce((x,y)=>x+y,0);return{id,l,q:'빈칸에 알맞은 숫자를 모두 찾아 더하면 얼마일까요?',fig,kind:'num',a:v,u:'',why:`${A}<br>빈칸의 숫자 ${b.join('＋')}＝${v}<br>${why}`}}
if(id==='2-8'){const n=p.g.length,i=p.hid[s%p.hid.length],v=p.g[Math.floor(i/n)][i%n];return{id,l,q:q.replace('만드세요.','만들려고 합니다.').replace('빈칸을 채우세요.','빈칸을 채우려고 합니다.')+` 위에서 ${Math.floor(i/n)+1}번째 줄, 왼쪽에서 ${i%n+1}번째 칸에 들어갈 수는 무엇일까요?`,fig,kind:'num',a:v,u:'',why:`${why}<br>한 줄의 합이 ${p.v}이 되게 채우면 이 칸은 ${josa(v,'이에요','예요')}.`.replace(`${p.v}이 되게`,`${josa(p.v,'이','가')} 되게`)}}
if(id==='3-10')[q,fig]=[q,fig].map(x=>x.replace('올리는 추를 모두 쓰세요.','올리는 추는 몇 g일까요?'));let m=A.match(/^([\d,]+) ?([^\d,①-⑥]*)$/);if(m&&m[2].length<7)return{id,l,q,fig,kind:'num',a:+m[1].replace(/,/g,''),u:m[2].trim(),why};
if(id==='2-10'&&l){const re=/([①-⑥]) ?([\d,]+점)/g,o=[...(q+fig).matchAll(re)].map(x=>x[2]),k=A.match(/^([①-⑥])/);return k&&o.length>2?{id,l,q:q.replace(re,'').replace(/ ?나올 수 없는 점수를 고르세요\./,'').replace(/(&emsp;|<br>|\s)+$/,''),fig:fig.replace(re,'').replace('던졌습니다.','던졌습니다. 나올 수 없는 점수를 고르세요.'),kind:'pick',o,a:CN.indexOf(k[1]),why}:null}

m=A.match(/^([①-⑥])/);if(m){const t=fig.replace(/<[^>]+>/g,' '),o=[...CN].filter(c=>t.includes(c));return o.length>2&&o.includes(m[1])?{id,l,q,fig,kind:'pick',o,a:o.indexOf(m[1]),why}:null}
if(/^[가나다라]$/.test(A))return{id,l,q,fig,kind:'pick',o:[...'가나다라'],a:'가나다라'.indexOf(A),why};
if(WEEK.includes(A))return{id,l,q,fig,kind:'pick',o:WEEK,a:WEEK.indexOf(A),why};return null}
/* 미션 id의 문제 하나. 답을 확인할 수 있는 것이 나올 때까지 번호를 넘긴다 */
const make=(id,l=0,s=1)=>{const L=LV[id]||[0,1],lv=L.includes(l)?l:L[L.length-1];for(let k=0;k<400;k++){const q=one(id,lv,s*41+k);if(q&&q.a>=0&&String(q.a).length<9&&!(id==='1-9'&&q.u==='°'&&(q.a<35||q.a>70)))return{...q,mk:[l,s]}}return null};
/* 다음에 물을 미션: 아직 안 물은 것, 틀렸던 것, 적게 물은 것 차례. log[id]=[물은 횟수, 처음에 맞힌 횟수, 마지막에 맞혔는지] */
const next=(ids,log,last,R=Math.random)=>{const sc=id=>{const g=log[id];return(g?g[0]*2-(g[2]?0:1.5):-1)+R()*.9+(id===last?5:0)};return ids.map(id=>[sc(id),id]).sort((a,b)=>a[0]-b[0])[0][1]};
const ids=r=>Array.from({length:10},(_,i)=>r+'-'+(i+1)),ALL=[1,2,3].flatMap(ids);
/* 총괄 테스트: 방마다 같은 수로, 안 푼 미션과 틀린 미션을 먼저 */
const exam=(n,log,R=Math.random)=>{const L=[1,2,3].map(r=>ids(r).map(id=>{const g=log[id];return[(g?(g[2]?2:1):0)+R()*.9,id]}).sort((a,b)=>a[0]-b[0]).slice(0,n/3).map(x=>x[1]));return L[0].flatMap((_,i)=>L.map(a=>a[i]))};
/* ---------- 미니게임 자료 ---------- */
const DEAL={
stones(s){const{int,mix}=RN(s),k=[3,4,6,7,8,9][int(0,5)],rows=[],seen=new Set();for(let i=0;i<5;i++){let g;do g=k*int(3,12);while(seen.has(g));seen.add(g);const w=[];while(w.length<2){const x=g+int(-7,7);if(x>k&&x%k&&!w.includes(x))w.push(x)}rows.push(mix([g,...w]))}return{k,rows}},
balloon(s){const{int,mix}=RN(s),T=[30,50,100][int(0,2)],a=new Set();while(a.size<4){const x=int(3,T/2-1);a.add(x)}return{T,v:mix([...a].flatMap(x=>[x,T-x]))}},
cubes(s){const{int,mix}=RN(s);return[[2,2,3],[2,3,3],[3,3,3]].map((d,i)=>{const g=heap(s*5+i*37+3,...d),t=total(g),o=new Set([t]);while(o.size<3){const x=t+int(-3,3);if(x>1)o.add(x)}return{g,t,o:[...o].sort((a,b)=>a-b)}})},
dice(s){const{int}=RN(s);return[1,2,3].map(n=>{const top=Array.from({length:n},()=>int(1,6)),t=top.reduce((a,x)=>a+7-x,0),o=new Set([t]);while(o.size<3){const x=t+int(-3,3);if(x>0&&x<=6*n)o.add(x)}return{top,t,o:[...o].sort((a,b)=>a-b)}})},
order(s){const{int,mix}=RN(s),o=[],seen=new Set();while(o.length<6){const k=o.length%4,a=int(3,9),b=int(3,9);const[e,v]=k===0?[`${a}×${b}`,a*b]:k===1?[`${a*b}÷${a}`,b]:k===2?[`${a*4}＋${b*3}`,a*4+b*3]:[`${a*9}－${b}`,a*9-b];if(v>0&&!seen.has(v)){seen.add(v);o.push({e,v})}}return mix(o)},
planks(s){const{int,mix}=RN(s);for(let i=0;;i++){const a=mix([2,3,4,5,6,7,8,9]).slice(0,3),G=a[0]+a[1]+a[2];if(G<13||G>19)continue;const w=mix([2,3,4,5,6,7,8,9].filter(x=>!a.includes(x))).slice(0,2);return{G,L:mix([...a,...w])}}}};
/* 걸어서 지나온 칸을 뒤로 따라간다 */
const back=(path,n)=>{const p=path.slice();for(let i=0;i<n&&p.length>1;i++)p.pop();return p};
return{MAP,RAW,AREA,WAY,SAY,BOX,GAMES,make,next,exam,ids,ALL,DEAL,LV,plain,back,OWN}})();
