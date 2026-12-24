/* 미션 방의 새 문제: 2-2, 2-3, 2-4, 2-5. Object.assign(GAME[id],{twin})
   물음, 조건, 푸는 길은 책 그대로이고 숫자만 다르다. n=0,1,2는 정해 둔 문제, n>=3은 조건에 맞는 다른 문제.
   풀이(how)는 how-num.js의 미션 풀이 순서를 따른다(그 안의 도우미는 밖에서 쓸 수 없어 여기 다시 둔다). */
(()=>{
const sum=tot2,join=a=>a.join('＋'),J=josa,ye=v=>J(v,'이에요','예요');
const T=B=>B.t(),Sb=B=>B.s();
const say=(t,f,go,ask)=>({t,f,go,...(ask?{ask}:{})});
const num=(q,a,u='',tip='')=>({q,a,...(u?{u}:{}),...(tip?{tip}:{})});
const DG=[0,1,2,3,4,5,6,7,8,9];
/* 칸의 둘레에 동그라미 */
const ringK=(h,B,keys,c='red')=>Promise.all(T(B).S.cells.filter(q=>keys.includes(q.k)).map(q=>h.ring(q.x+q.s/2,q.y+q.s/2,q.s/2-1,{c,w:3.4,ms:260})));
/* 고정 목록을 n으로 고른다: 앞의 셋은 정해 둔 것, 나머지는 섞어 차례로 */
const order=(all,fixed,seed)=>{const r=R0(seed),rest=all.filter(x=>!fixed.includes(x)).map(x=>[r(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),L=[...fixed,...rest];return n=>L[n%L.length]};

/* ===== 2-2 숫자 카드 ===== */
const divs=c=>c.flatMap(a=>c.flatMap(b=>c.filter(d=>a&&d&&a!==b&&a!==d&&b!==d&&(a*10+b)%d===0).map(d=>`${a*10+b}÷${d}`)));
/* 1이 들어 있고, 십의 자리마다 식이 있고, 답이 책(26)과 비슷한 카드 */
const SETS=(()=>{const out=[];for(let a=0;a<10;a++)for(let b=a+1;b<10;b++)for(let c=b+1;c<10;c++)for(let d=c+1;d<10;d++)for(let e=d+1;e<10;e++){const s=[a,b,c,d,e],L=divs(s),k=s.join('');if(s.includes(1)&&k!=='12345'&&L.length>=20&&L.length<=30&&s.every(t=>!t||L.some(q=>q[0]===String(t))))out.push(k)}return out})();
const set22=order(SETS,['12346','12689','01246'],2202);
const twin22=n=>{const c=[...set22(n)].map(Number),has0=c.includes(0),tens=c.filter(x=>x),DIV=divs(c),upto=t=>DIV.filter(q=>+q[0]<=t),of=t=>DIV.filter(q=>q[0]===String(t)),cnt=t=>of(t).length,nums=t=>c.filter(x=>x!==t).map(x=>t*10+x);
  const judge=v=>v.a==='0'?{ok:0,t:'맨 앞자리 0',msg:'맨 앞자리에는 0을 놓을 수 없어요.'}:v.c==='0'?{ok:0,t:'÷0',msg:'0으로는 나눌 수 없어요.'}:divJ(v);
  const spec=j=>cards2(c,{div:1,judge:j,list:{cols:6,f:15,y:78}});
  const put=(B,list)=>{const x=list[list.length-1];if(!x)return T(B).fill({},[]);const[p,q]=x.split('÷');T(B).fill({a:p[0],b:p[1],c:q},list)};
  /* list의 from번째부터 하나씩 늘어난다 */
  const show=(list,from)=>async(B,h)=>{h.clear();T(B).set(spec(()=>({ok:0})));if(h.fast||from>=list.length)return put(B,list);for(let k=from+1;k<=list.length;k++){put(B,list.slice(0,k));if(k<list.length)await h.wait(280)}};
  const groups=tens.length>4?[[tens[0]],[tens[1]],[tens[2],tens[3]],[tens[4]]]:tens.map(t=>[t]);
  const how=groups.map((g,i)=>{const t=g[0],last=g[g.length-1],before=upto(tens[tens.indexOf(t)-1]??0),go=show(upto(last),before.length),
    text=i===0?`두 자리 수의 십의 자리를 ${t}부터 차례로 정해요. 십의 자리가 ${t}이면 ${nums(t).join(', ')}${J(nums(t)[3],'이에요','예요').slice(String(nums(t)[3]).length)}.${has0?' 0으로는 나눌 수 없어요.':''}`
      :g.length>1?`십의 자리가 ${J(t,'과','와')} ${last}인 경우도 같은 방법으로 찾아요.`
      :i===1?`십의 자리가 ${t}인 경우예요. 1로 나누는 식도 빠뜨리지 않아요.`
      :i===groups.length-1?`마지막으로 십의 자리가 ${t}인 경우예요.`:`십의 자리가 ${t}인 경우도 같은 방법으로 찾아요.`;
    return say(text,g.map(x=>`십의 자리 ${x}: ${cnt(x)}개`),go,num(`십의 자리가 ${t}인 나눗셈식은 몇 개일까요?`,cnt(t),'개',`${J(nums(t).join(', '),'을','를')} 남은 카드로 나누어 봐요.`))});
  how.push(say(`이제 모두 더해요. 나머지가 없는 나눗셈식은 ${DIV.length}개예요.`,[`모두: ${join(tens.map(cnt))}＝${DIV.length}(개)`],show(DIV,DIV.length),num('나눗셈식은 모두 몇 개일까요?',DIV.length,'개','줄마다 찾은 개수를 더해요.')));
  const first=tens[0],names=c.join(', ');
  return[{d:{c},q:`5장의 숫자 카드 ${names} 중에서 2장을 골라 두 자리 수를 만들고, 남은 숫자 카드 중 하나의 수로 그 수를 나누려고 합니다. 이때 나머지가 없는 나눗셈식은 모두 몇 개일까요?${has0?' (0으로는 못 나눠요.)':''}`,src:NEW,bub:'5장의 숫자 카드 중 2장을 골라 두 자리 수를 만드는 경우를 순서대로 생각해 보세요.',kind:'num',a:DIV.length,
    tips:[`십의 자리 숫자가 ${first}인 경우부터 차례로 찾아보세요. ${J(of(first).slice(0,2).join(', '),'이','가')} 있어요.`,has0?'일의 자리에는 0이 올 수 있어요. 하지만 0으로는 나눌 수 없어요.':'1로 나누는 식도 빠뜨리지 않았나요?','십의 자리 숫자마다 몇 개인지 세어 모두 더해 보세요.'],
    go:b=>b.t().set(spec(judge)),win:`십의 자리 숫자가 ${tens.map(t=>`${t}일 때 ${cnt(t)}개`).join(', ')}예요. ${join(tens.map(cnt))}＝${DIV.length}(개)예요.`,how}]};

/* ===== 2-3 벌레 먹은 셈 ===== */
/* 책과 같은 자리를 비운 (A0B)×(De). 빈칸이 책의 순서대로 한 가지씩 정해지고, 빈칸에 0이 있는 셈만 */
const WORMS=(()=>{const out=[];for(let A=1;A<10;A++)for(const B of[3,7,9])for(let D=1;D<10;D++)for(let e=2;e<10;e++){const a=100*A+B,p1=a*e,p2=a*D,P=a*(10*D+e),g=Math.floor(e*B/10);
  if(p1<1000||p2<1000||P<10000||!g||DG.filter(x=>Math.floor(e*x/10)===g).length!==1||DG.filter(x=>x&&x*e>=10&&x*e%10===A*e%10).length!==1||DG.filter(x=>x&&B*x%10===B*D%10).length!==1)continue;
  if([A,B,D,+String(p1)[0],p1%10,+String(p2)[0],+String(p2)[1],...[0,1,2,4].map(i=>+String(P)[i])].includes(0))out.push(`${a}x${10*D+e}`)}return out})();
const worm=order(WORMS.filter(k=>k!=='603x68'),['507x48','409x57','809x47'],2303);
const twin23=n=>{const[a,m]=worm(n).split('x').map(Number),A=Math.floor(a/100),B=a%10,D=Math.floor(m/10),e=m%10,p1=a*e,p2=a*D,P=a*m,[s1,s2,sp]=[p1,p2,P].map(String),g=Math.floor(e*B/10),
  rows=()=>[{d:dg(String(a),'_ _')},{d:dg(String(m),'_ ')},{d:dg(s1,'_  _')},{d:dg(s2,'__  '),s:1},{d:dg(sp,'___ _')}],
  V=[['op','×'],['0-2',B],['2-3',s1[3]],['0-0',A],['2-0',s1[0]],['1-0',D],['3-0',s2[0]],['3-1',s2[1]],['4-0',sp[0]],['4-1',sp[1]],['4-2',sp[2]],['4-4',sp[4]]].map(([k,v])=>[k,String(v)]),
  opt={op:'×',opHole:1,lines:[1,3]},board=()=>bugSpec(rows(),{...opt,more:{check:()=>true}});
  const fill=(from,to)=>async(Bd,h)=>{T(Bd).set(board());const w=Object.fromEntries(V.slice(0,from)),add=V.slice(from,to);if(h.fast||!add.length){add.forEach(([k,x])=>w[k]=x);T(Bd).fill(w);h.clear()}else for(const[k,x]of add){w[k]=x;T(Bd).fill(w);h.clear();await h.wait(380)}await ringK(h,Bd,add.map(q=>q[0]))};
  /* 빈칸의 숫자를 책 해설의 차례로 늘어놓고 0 하나를 떼어 곱한다 */
  const ds=[A,B,D,s1[0],s1[3],s2[0],s2[1],sp[0],sp[1],sp[2],sp[4]].map(String);ds.splice(ds.lastIndexOf('0'),1);if(ds[0]==='0'){const i=ds.findIndex(x=>x!=='0');[ds[0],ds[i]]=[ds[i],ds[0]]}
  const zero=`${ds.join('')}×0＝0`,low=10*g,
  how=[say('먼저 연산 기호예요. 세 자리 수와 두 자리 수로 다섯 자리 수가 나오려면 곱해야 해요.',['연산 기호: ×'],fill(0,1),{q:'세 자리 수와 두 자리 수로 다섯 자리 수를 만드는 계산은?',picks:['＋','－','×','÷'],a:2,tip:'더하면 네 자리까지밖에 안 돼요.'}),
    say(`첫째 줄의 십의 자리 ${g}${J(g,'을','를').slice(1)} 보아요. 0×${J(e,'은','는')} 0이니 일의 자리에서 올라온 수가 ${ye(g)}.`,[`${e}×${B}＝${e*B} → 올림 ${g}`,`곱해지는 수의 일의 자리: ${B}`,`첫째 줄의 일의 자리: ${e*B%10}`],fill(1,3),num(`${J(e,'과','와')} 곱해 ${J(g,'이','가')} 올라오는 곱해지는 수의 일의 자리는?`,B,'',`${e}의 단에서 ${low}부터 ${low+9} 사이를 찾아요.`)),
    say(`다음은 곱해지는 수의 백의 자리와 ${e}의 곱이에요. 끝자리가 ${J(A*e%10,'이고','고')} 두 자리 수가 돼야 해요.`,[`${A}×${e}＝${A*e}`,`곱해지는 수의 백의 자리: ${A}`,`첫째 줄의 맨 앞: ${s1[0]}`],fill(3,5),num(`${e}${J(e,'을','를').slice(1)} 곱해 끝이 ${A*e%10}인 두 자리 수가 되는 숫자는?`,A,'',`${e}의 단을 외워 끝자리를 살펴봐요.`)),
    say(`둘째 줄은 ${a}에 곱하는 수의 십의 자리를 곱한 값이에요. 끝자리가 ${J(B*D%10,'이','가')} 돼야 해요.`,[`${B}×${D}＝${B*D}`,`곱하는 수의 십의 자리: ${D}`],fill(5,6),num(`${J(B,'과','와')} 곱해 끝자리가 ${J(B*D%10,'이','가')} 되는 숫자는 무엇일까요?`,D,'',`${B}의 단에서 끝자리를 살펴봐요.`)),
    say(`십의 자리를 알았으니 ${a}에 곱하면 둘째 줄이 나와요.`,[`둘째 줄: ${a}×${D}＝${p2}`],fill(6,8),num(`${a}×${J(D,'은','는')} 얼마일까요?`,p2)),
    say(`두 줄을 자리에 맞추어 더해요. 둘째 줄은 한 칸 왼쪽이라 ${p2*10}이에요.`,[`${p1}＋${p2*10}＝${P}`],fill(8,12),num(`${J(p1,'과','와')} ${J(p2*10,'을','를')} 더하면 얼마일까요?`,P)),
    say('빈칸의 숫자와 ×를 모두 써서 가장 작은 수를 만들어요. 0이 있으니 나머지를 모두 곱하면 0이 돼요.',[zero,'가장 작은 수: 0'],async(Bd,h)=>{await fill(12,12)(Bd,h);await ringK(h,Bd,[V.find(([k,v])=>k!=='op'&&v==='0')[0]],'orange')},num('빈칸의 숫자와 ×로 만들 수 있는 가장 작은 수는?',0,'','어떤 수에 0을 곱하면 얼마일까요?'))];
  return[{d:{a,m},q:'다음과 같은 벌레 먹은 셈에서 각 빈칸에 알맞은 숫자와 연산기호를 구해보세요. 이때 빈칸에 알맞은 숫자와 연산기호를 모두 사용해서 만들 수 있는 가장 작은 수는 무엇일까요? (만든 식의 값이에요.)',src:NEW,bub:'가장 먼저 구해야 하는 빈칸은 어느 것인지 생각해 보세요.',kind:'num',a:0,len:11,need:'빈칸을 먼저 모두 채워 보세요.',
    go:b=>b.t().set(bugSpec(rows(),{...opt,more:{okText:'빈칸을 모두 맞게 채웠어요. 이제 빈칸의 숫자와 연산기호를 모두 써서 가장 작은 수를 만들어 보세요.'}})),
    tips:['연산 기호부터 정해요. 세 자리 수와 두 자리 수로 다섯 자리 수가 나왔어요.',`첫째 줄의 십의 자리 ${J(g,'은','는')} 일의 자리에서 올라온 수예요.`,'빈칸에 들어간 숫자와 ×로 곱셈식을 만들어요. 어떤 수에 무엇을 곱하면 가장 작아질까요?','빈칸에 들어간 숫자 중에 0이 있어요.'],
    win:`${a}×${m}＝${ye(P)}. 빈칸의 숫자와 ×를 모두 사용하면 ${zero}이므로 가장 작은 수는 0이에요.`,how}]};

/* ===== 2-4 복면산 ===== */
/* AB□＋□C＝DED□. 일의 자리에서 받아올리면 B가 이미 보이는 숫자가 되고, 답이 하나인 것. 차례로 p,q,r */
const MASKS=['648','537','286','237','467','378','287'];
const twin24=n=>{const[p,q,r]=[...MASKS[n%MASKS.length]].map(Number),Bv=11-q,C=r-p,alt=10-q,m={A:9,B:Bv,C,D:1,E:0},v=sum(Object.values(m)),
  words=['AB'+p,q+'C','DED'+r],X=900+10*Bv+p,Y=10*q+C,Z=1010+r,
  spec=()=>({...maskSpec(words,m,{col:{u:58,h:200,y:14}}),check:()=>true}),
  ORD=[['D','1'],['A','9'],['E','0'],['B',String(Bv)],['C',String(C)]];
  const go=(from,to)=>async(Bd,h)=>{T(Bd).set(spec());const w=Object.fromEntries(ORD.slice(0,from)),add=ORD.slice(from,to);if(h.fast||!add.length){add.forEach(([k,x])=>w[k]=x);T(Bd).fill(w);h.clear()}else for(const[k,x]of add){w[k]=x;T(Bd).fill(w);h.clear();await h.wait(450)}await ringK(h,Bd,add.map(x=>x[0]),'yellow')};
  const how=[say('세 자리 수와 두 자리 수를 더해 네 자리 수가 되면 천의 자리는 1이에요.',['천의 자리: D＝1'],go(0,1),num('D에 들어갈 숫자는 무엇일까요?',1,'','999＋99는 1098이에요.')),
    say('천의 자리가 생기려면 백의 자리에서 받아올려야 해요. 그래서 A는 9, E는 0이에요.',['백의 자리: A＝9','E＝0'],go(1,3),num('A에 들어갈 숫자는 무엇일까요?',9,'','A에 올라온 1을 더해 10이 되어야 해요.')),
    say(`일의 자리에서 받아올리면 B가 ${J(alt,'이','가')} 되는데, ${J(alt,'은','는')} 이미 보이는 숫자예요. 그래서 B는 ${Bv}, C는 ${ye(C)}.`,[`${Bv}＋${q}＝11 → B＝${Bv}`,`${p}＋${C}＝${r} → C＝${C}`],go(3,5),num('B에 들어갈 숫자는 무엇일까요?',Bv,'','십의 자리 합의 일의 자리가 1이 되어야 해요.')),
    say('다섯 알파벳의 숫자를 모두 더해요.',[`9＋${Bv}＋${C}＋1＋0＝${v}`],go(5,5),num('A, B, C, D, E의 숫자를 모두 더하면?',v))];
  return[{d:{p,q,r,w:words,m},q:'다음 식에서 같은 알파벳에는 같은 숫자가 들어가고, 다른 알파벳에는 다른 숫자가 들어가며, 이미 표시되어 있는 숫자는 들어가지 않습니다. 각 알파벳에 해당하는 숫자를 모두 더한 값은 얼마일까요?',src:NEW,bub:'D에 들어갈 수 있는 숫자를 먼저 생각해 보세요.',kind:'num',a:v,
    go:b=>b.t().set(maskSpec(words,m,{col:{u:58,h:200,y:14},more:{okText:'복면을 모두 벗겼어요. 다섯 숫자를 더해 보세요.'}})),
    tips:['세 자리 수와 두 자리 수를 더해 네 자리 수가 되면 천의 자리 숫자는 1이에요.','D가 1이면 A는 9, E는 0이에요. B와 C는 서로 다른 숫자여야 해요.',`일의 자리에서 받아올림이 있는지 따져 보세요. 보이는 숫자 ${p}, ${q}, ${J(r,'은','는')} 글자에 들어가지 않아요.`],
    win:`${X}＋${Y}＝${ye(Z)}. A＋B＋C＋D＋E＝9＋${Bv}＋${C}＋1＋0＝${ye(v)}.`,how}]};

/* ===== 2-5 연속수 ===== */
/* [가운데 짝수, 첫 수]. 첫 수는 가운데 짝수보다 5(홀수) 또는 4(짝수) 작다. 둘 중 하나만 3의 배수라 3의 배수가 3개와 4개로 갈린다 */
const RUNS=(()=>{const out=[];for(let m=24;m<=96;m+=2)if(m%3&&m!==50)for(const d of[5,4])out.push(`${m},${m-d}`);return out})();
const run=order(RUNS,['62,58','38,33','76,71'],2505);
const twin25=n=>{const[m,a]=run(n).split(',').map(Number),o=m-5,e=m-4,E=5*m,mul=x=>span2(x,x+9).filter(v=>v%3===0),K=sum(mul(a)),big=a+9;
  const strip=(x,pick,lab,from=x)=>async(B,h)=>{h.clear();Sb(B).set({n:10,a:from});const st=Math.sign(x-from),gap=Math.abs(x-from);if(st&&!h.fast)for(let i=1;i<=6;i++){Sb(B).view(from+st*Math.round(gap*i/6),[],'');await h.wait(110)}Sb(B).view(x,pick,lab)};
  const count=async(B,h)=>{h.clear();Sb(B).set({n:10,a:1});const L=[2,4,6,8,10];for(let k=h.fast?5:1;k<=5;k++){Sb(B).view(1,L.slice(0,k),`짝수 <b>${k}</b>개`);if(k<5)await h.wait(260)}};
  const oL=mul(o),oS=sum(oL),eL=mul(e),eS=sum(eL);
  const how=[say('10개의 연속수에는 짝수와 홀수가 번갈아 나와요.',['10개 중 짝수: 10÷2＝5(개)'],count,num('10개의 연속수에는 짝수가 몇 개 있을까요?',5,'개')),
    say(`다섯 짝수의 합이 ${E}이니 가운데 짝수는 ${ye(m)}.`,[`${E}÷5＝${m}`],strip(o,[m-4,m-2,m,m+2,m+4],'짝수 다섯 개',1),num(`합이 ${E}인 다섯 짝수의 가운데 수는 무엇일까요?`,m,'',`${J(E,'을','를')} 5로 나누어요.`)),
    say(`먼저 첫 번째 수가 홀수 ${J(o,'이라고','라고')} 해 봐요. 3의 배수를 더하면 ${oS===K?`${ye(K)}. 조건에 맞아요`:`${J(K,'이','가')} 아니에요`}.`,[`${join(oL)}＝${oS}`],strip(o,oL,'3의 배수'),num(`${o}부터 ${o+9}까지에서 3의 배수의 합은 얼마일까요?`,oS)),
    say(`이번에는 첫 번째 수가 짝수 ${J(e,'이라고','라고')} 해요. 이때 3의 배수의 합은 ${eS===K?`${J(K,'이','가')} 돼요`:`${J(eS,'이라','라')} 조건에 맞지 않아요`}.`,[`${join(eL)}＝${eS}`],strip(e,eL,'3의 배수',o),num(`${e}부터 ${e+9}까지에서 3의 배수는 몇 개일까요?`,eL.length,'개')),
    say(`그래서 ${a}부터 ${big}까지이고, 가장 큰 수는 ${ye(big)}.`,[`${a}＋9＝${big}`],strip(a,[big],'가장 큰 수'),num(`${a}부터 10개의 연속수 가운데 가장 큰 수는?`,big))];
  return[{d:{m,a,E,K},q:`10개의 연속된 수가 있습니다. 이 중에서 짝수인 수를 모두 더하면 ${J(E,'이고','고')}, 3의 배수인 수를 모두 더하면 ${K}입니다. 10개의 연속된 수 중에서 가장 큰 수는 무엇일까요?`,src:NEW,bub:'10개의 연속된 수를 어떻게 나타내면 좋을지 생각해 보세요.',kind:'num',a:big,
    go:b=>b.s().set({n:10,a:1}),after:b=>b.s().show(a),
    tips:[`짝수는 5개예요. 다섯 짝수의 합이 ${E}이면 가운데 짝수는 얼마일까요?`,`가운데 짝수는 ${ye(m)}. ${J(o,'이나','나')} ${e}부터 시작하는 두 경우의 3의 배수를 더해 보세요.`,'3의 배수는 시작하는 수에 따라 3개이기도 하고 4개이기도 해요.'],
    win:`${a}부터 ${big}까지예요. 짝수의 합은 ${join([m-4,m-2,m,m+2,m+4])}＝${J(E,'이고','고')}, 3의 배수의 합은 ${join(mul(a))}＝${ye(K)}.`,how}]};

[['2-2',twin22],['2-3',twin23],['2-4',twin24],['2-5',twin25]].forEach(([id,twin])=>Object.assign(GAME[id],{twin}));
})();
