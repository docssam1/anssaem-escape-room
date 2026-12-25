/* 미니게임존(#mini): 네 영역에 놀이가 여덟 개씩. 처음에는 셋이 열려 있다. 잠긴 놀이도 그림과 이름은 다 보이고 자물쇠만 걸린다.
   잠긴 놀이는 학습 모드에서 이어진 미션(FROM)의 도장을 받거나, 공주 구하기에서 그 놀이를 하면 열린다.
   한 판은 세 문제(쉬움, 보통, 어려움). 「계속하기」는 한 놀이를 그만할 때까지 이어서 하며 잘하면 어려워지고 틀리면 쉬워진다. 시간은 재지 않는다.
   저장 store.mz = {z 보던 영역, ok:{놀이:별}, best:{놀이:이어 맞힌 최고}, r:하던 판, e:{놀이:계속하기 자리}, tl:[공주 구하기에서 한 놀이], sn:[열린 것을 보여 준 놀이]} */
const MZ=(()=>{
const Z=[{k:'cube',n:'쌓기나무',w:'plus',g:['q-fill','q-tunnel','1-4','q-memory','q-hidden','q-piece','q-find','q-max']},
{k:'shape',n:'도형과 종이',w:'times',g:['1-1','q-punch','q-mirror','1-3','q-net','q-fold','q-part','1-8']},
{k:'num',n:'수와 계산',w:'minus',g:['2-1','q-kakuro','q-value','2-6','2-10','q-digit','2-2','2-8']},
{k:'way',n:'길과 추리',w:'div',g:['q-pipe','q-light','3-4','q-roll','3-8','q-logic','1-10','3-10']}];
const NM={'1-4':'세 모양에 맞게 쌓기'},RULE={'1-1':'칠교 조각을 돌려 그림자를 가득 채워요.','1-3':'펜토미노 조각으로 상자를 빈틈없이 채워요.','1-4':'위, 앞, 옆에서 본 모양에 맞게 쌓아요.','1-8':'케이크를 모양과 크기가 같게 나누어요.','1-10':'성냥개비를 옮겨 모양을 바꾸어요.','2-1':'눌리는 단추만으로 목표 수를 만들어요.','2-2':'숫자 카드로 나눗셈식을 완성해요.','2-6':'달력을 넘기며 요일의 규칙을 찾아요.','2-8':'빈칸을 채워 줄마다 합을 같게 만들어요.','2-10':'다트를 던져 점수를 맞춰요.','3-4':'모든 문을 한 번씩만 지나 밖으로 나가요.','3-8':'점을 이어 잠금 화면의 패턴을 찾아요.','3-10':'한쪽으로 기울지 않게 추를 올려요.'};
const FROM={'q-fill':'1-4','q-tunnel':'1-4','1-4':'1-4','q-memory':'1-2','q-hidden':'1-4','q-piece':'1-3','q-find':'1-9','q-max':'1-4','q-punch':'1-7','q-mirror':'1-7','q-net':'1-5','q-fold':'1-7','q-part':'1-8','q-kakuro':'2-2','q-value':'2-4','q-digit':'2-7','q-pipe':'1-6','q-light':'1-9','q-roll':'1-5','q-logic':'3-7'},from=g=>FROM[g]||g,mis=g=>{const[r,m]=from(g).split('-');return ROOMS[r-1].m[m-1].n};
const name=id=>NM[id]||nameOf(id),rule=id=>RULE[id]||(MINI[id]||{}).t||'',LVN=['쉬움','보통','어려움'];
const M=()=>store.mz=store.mz||{z:'cube',ok:{},best:{},r:null,e:{}},done=z=>z.g.filter(g=>M().ok[g]).length,isOpen=(z,i)=>i<3||!!M().ok[z.g[i]]||(M().tl||[]).includes(z.g[i])||store.stamps.includes(from(z.g[i])),ready=()=>Z.flatMap(z=>z.g.filter((g,i)=>isOpen(z,i))),newIn=z=>z.g.filter((g,i)=>i>2&&isOpen(z,i)&&!M().ok[g]&&!(M().sn||[]).includes(g));
const star=(n,c='')=>`<span class="mzs ${c}" role="img" aria-label="별 ${n}개">${[0,1,2].map(i=>`<svg viewBox="0 0 24 24" class="${i<n?'on':''}" style="--i:${i}" aria-hidden="true"><path d="M12 1.8l3 6.6 7.200.8-5.400 4.900 1.500 7.100L12 17.600 5.700 21.200l1.500-7.100L1.800 9.200 9 8.400z"/></svg>`).join('')}</span>`;
const lines=(t)=>speak(t,'key');
/* 놀이 그림은 mini.webp 한 장에 네 칸씩 여덟 줄(design/mini-src/build.py) */const ALL=Z.flatMap(z=>z.g),mim=g=>{const k=ALL.indexOf(g);return`<i class="mim" style="--x:${k%4};--y:${k>>2}"></i>`};
const shut=()=>`<span class="mzd" aria-hidden="true">${padlock('','')}</span>`;
const zone=(k)=>{const m=M();if(k)m.z=k;const z=Z.find(x=>x.k===m.z)||Z[0];save();
const N=newIn(z);$('.mz').dataset.z=z.k;$('#mztabs').innerHTML=Z.map(x=>`<button type="button" role="tab" data-z="${x.k}" class="mzt" aria-selected="${x===z}"><b>${x.n}</b><small>${done(x)===8?'모두 통과':newIn(x).length?`새 놀이 ${newIn(x).length}개`:`통과 ${done(x)}개`}</small>${pic(x.w,x===z?'joy':'hi')}</button>`).join('');
$('#mzg').innerHTML=z.g.map((g,i)=>{const o=isOpen(z,i)&&!N.includes(g),s=m.ok[g];return`<li><button type="button" class="mzc ${o?'':'lkd'} ${s?'ok':''}" data-g="${g}" data-i="${i}" style="--i:${i}" aria-label="${name(g)}${o?s?`, 별 ${s}개`:'':', 잠겨 있어요'}"><span class="mzf">${mim(g)}${o?'':shut()}</span><span class="mzn">${name(g)}</span>${s?star(s):''}</button></li>`}).join('');
$$('.mzt').forEach(b=>b.onclick=()=>{if(b.dataset.z===m.z)return;snd('tap');zone(b.dataset.z);$('#mzg').scrollTo(0,0);$(`.mzt[data-z="${m.z}"]`).focus({preventScroll:true})});
$$('.mzc').forEach(b=>b.onclick=()=>{if(b.classList.contains('lkd')){snd('dead');b.classList.remove('no');void b.offsetWidth;b.classList.add('no');locked(b.dataset.g);return}snd('tap');menu(b.dataset.g)});
if(!calm()&&!N.length)$('#mzg').classList.add('in');if(N.length)openAll(N)};
/* 잠긴 놀이를 누르면: 어떻게 여는지 알려 주고 그 자리로 보낸다 */
const locked=g=>{const d=from(g);sheetOver(`<div class="mzm lk"><span class="mzf">${mim(g)}${shut()}</span><div><h2>${name(g)}</h2><p>${rule(g)}</p></div><p class="mzl">「${mis(g)}」 미션의 도장을 받거나, 공주를 구하러 가는 길에서 이 놀이를 하면 열려요.</p><div class="hw"><button type="button" class="hb1" id="mz1"><b>미션 풀기</b><small>${ROOMS[d[0]-1].name} 방 ${d.split('-')[1]}번</small></button><button type="button" class="hb1 new" id="mz2"><b>공주 구하기</b><small>길에서 놀이를 만나요</small></button></div></div>`);
$('#mz1').onclick=()=>{snd('tap');over.innerHTML='';location.hash='mission-'+d};$('#mz2').onclick=()=>{snd('tap');over.innerHTML='';location.hash='tale'};$('#mz1').focus({preventScroll:true})};
/* 새로 열린 놀이의 자물쇠가 차례로 풀린다 */
const openAll=async N=>{const m=M();for(const g of N){if(!$(`.mzc[data-g="${g}"]`))return;(m.sn=m.sn||[]).push(g);save();await open1(g)}};
const open1=async g=>{const b=$(`.mzc[data-g="${g}"]`);b.scrollIntoView({block:'center'});const z=ms=>new Promise(r=>setTimeout(r,calm()?0:ms)),d=$('.mzd',b);await z(650);if(!b.isConnected)return;$('.pad',d).outerHTML=padlock('',1);d.classList.add('un');snd('open');await z(520);d.classList.add('up');snd('whoosh');await z(480);if(!b.isConnected)return;d.remove();b.classList.remove('lkd');b.classList.add('new');$('.mzn',b).textContent=name(g);b.setAttribute('aria-label',name(g));snd('win');NOTE.toast(`새 놀이 「${name(g)}」${josa(name(g),'이','가').slice(name(g).length)} 열렸어요`,'key');lines('새 놀이가 열렸어!');b.focus({preventScroll:true})};
/* 놀이를 고르면: 한 판 하기, 계속하기 */
const menu=g=>{$$('.toast').forEach(e=>e.remove());const m=M(),r=m.r&&m.r.g===g?m.r:null,e=m.e[g],b=m.best[g]||0;
sheetOver(`<div class="mzm"><span class="mzf">${mim(g)}</span><div><h2>${name(g)}</h2><p>${rule(g)}</p>${m.ok[g]?star(m.ok[g]):''}</div><div class="hw"><button type="button" class="hb1" id="mz1"><b>${r?'이어서 하기':'한 판 하기'}</b><small>${r?`세 문제 가운데 ${r.k+1}번째`:m.ok[g]?'세 문제를 다시 풀어요':'세 문제를 풀면 통과해요'}</small></button><button type="button" class="hb1 new" id="mz2"><b>계속하기</b><small>${b?`최고 기록 ${b}문제 연속`:'그만할 때까지 이어서 풀어요'}</small></button></div></div>`);
$('#mz1').onclick=()=>{snd('tap');over.innerHTML='';round(g)};$('#mz2').onclick=()=>{snd('tap');over.innerHTML='';endless(g)};$('#mz1').focus({preventScroll:true})};
/* 놀이판을 띄우는 자리 */
let host=null;const card=t=>{if(host)host.firstElementChild.innerHTML=t},stage=async g=>{leave();const h=document.createElement('div');h.className='mzp';h.dataset.z=(Z.find(z=>z.g.includes(g))||Z[0]).k;h.innerHTML='<div></div>';document.body.append(h);host=h;main.inert=bar.inert=true;for(let i=0;i<60&&!(window.World&&GAME[g]);i++){if(!i)card('<p class="mzw">놀이판을 펴고 있어요</p>');await new Promise(r=>setTimeout(r,200));if(host!==h)return false}if(!(window.World&&GAME[g])){card('<div class="mzr"><h2>놀이판을 펴지 못했어요</h2><p>인터넷 연결을 확인하고 다시 눌러 주세요.</p><button type="button" class="btn" id="mzx">돌아가기</button></div>');$('#mzx').onclick=()=>{leave();zone()};return false}closeGame=()=>{leave();closeGame=()=>{}};return true};
const leave=()=>{if(TALE.bd){try{TALE.bd.B.close()}catch(e){}TALE.bd=null}if(host)host.remove();host=null;main.inert=bar.inert=false;hush()};
const seed=(g,old=[])=>{let s;do s=1+Math.floor(Math.random()*400);while(old.includes(s));return s};
/* 한 판: 쉬움, 보통, 어려움 한 문제씩. 풀이를 본 문제는 비슷한 문제로 한 번 더 푼다 */
const round=async g=>{const m=M(),z=Z.find(x=>x.g.includes(g)),had=m.ok[g];if(!m.r||m.r.g!==g)m.r={g,k:0,s:seed(g),lost:0};if(!await stage(g))return;const h=host;
while(m.r&&m.r.k<3){const r=m.r;save();const o={lv:r.k,seed:r.s,head:`${name(g)}, 세 문제 가운데 ${r.k+1}번째${r.re?', 비슷한 문제로 한 번 더':''}`,done:'다음'};
const x=await boardRun(card,g,o);if(host!==h)return;if(x<0){leave();return zone()}
if(o.seen){r.lost=Math.min(2,r.lost+(r.re?0:1));r.re=1;r.s=seed(g,[r.s])}else{if(x>1&&!r.re)r.lost=Math.min(2,r.lost+1);r.k++;r.re=0;r.s=seed(g,[r.s])}}
const st=3-m.r.lost;m.r=null;m.ok[g]=Math.max(m.ok[g]||0,st);const all=!had&&done(z)===8;save();
card(`<div class="mzr">${pic(all?'ex':'key','joy')}${star(st,'xl')}<h2>${all?`${z.n} 놀이를 모두 통과했어요!`:'세 문제 통과!'}</h2><p>${all?'도장을 받았어요. 계속하기로 더 어려운 문제에도 도전해 보세요.':name(g)+josa(name(g),'을','를').slice(name(g).length)+' 끝까지 풀었어요.'}</p><div class="acts"><button type="button" class="btn line" id="mza">이 놀이 계속하기</button><button type="button" class="btn" id="mzb">놀이 고르기</button></div></div>`);snd('win');lines(all?'이 영역의 놀이를 모두 통과했어!':'세 문제를 모두 풀었어!');
$('#mza').onclick=()=>{snd('tap');endless(g)};$('#mzb').onclick=()=>{snd('tap');leave();zone(z.k)};$('#mzb').focus({preventScroll:true})};
/* 계속하기: 세 문제를 이어 맞히면 한 단계 어렵게, 틀리면 한 단계 쉽게 */
const endless=async g=>{const m=M(),e=m.e[g]=m.e[g]||{lv:0,run:0,n:0,up:0};if(!await stage(g))return;const h=host,z=Z.find(x=>x.g.includes(g)),was=m.best[g]||0;let last=[],got=0;
for(;;){const s=e.s||(e.s=seed(g,last));save();last=[...last,s].slice(-30);const o={lv:e.lv,seed:s,head:`${name(g)}, ${LVN[e.lv]}, ${e.run?`${e.run}문제 연속 정답`:'새로 시작'}`,done:'다음 문제',stop:'그만하기'};
const x=await boardRun(card,g,o);if(host!==h)return;if(x<0)break;e.s=0;const ok=x===0&&!o.seen;if(!o.seen){e.n++;got++}if(ok){e.run++;e.up++;m.best[g]=Math.max(m.best[g]||0,e.run)}else{e.run=0;e.up=0;e.lv=Math.max(0,e.lv-1)}
let up=0;if(e.up>=3&&e.lv<2){e.lv++;e.up=0;up=1}save();if(o.quit)break;if(ok&&(up||e.run%5===0)&&!await cheer(e.run,up,e.lv))return}
if(host!==h)return;if(!got){leave();return zone(z.k)}const b=m.best[g]||0;card(`<div class="mzr">${pic(b>was?'ex':'key','joy')}<p class="mzk"><b>${got}</b>문제를 풀었어요</p><h2>${b>was?'최고 기록이에요!':'잘했어요!'}</h2><p>최고 기록은 ${b}문제 연속 정답이에요. 다음에 오면 여기부터 이어서 할 수 있어요.</p><div class="acts"><button type="button" class="btn line" id="mza">더 풀기</button><button type="button" class="btn" id="mzb">놀이 고르기</button></div></div>`);snd(b>was?'win':'ok');$('#mza').onclick=()=>{snd('tap');endless(g)};$('#mzb').onclick=()=>{snd('tap');leave();zone(z.k)};$('#mzb').focus({preventScroll:true})};
const cheer=async(n,up,lv)=>{const h=host;card(`<div class="mzr mzh">${pic(up?'times':'plus','joy')}<p class="mzk"><b>${n}</b>문제 연속 정답!</p>${up?`<h2>이제 ${LVN[lv]} 문제가 나와요</h2>`:''}</div>`);snd('gem');await new Promise(r=>{const t=setTimeout(r,calm()?900:1700);host.onclick=()=>{clearTimeout(t);r()}});if(host)host.onclick=null;return host===h};
const view=()=>{head({back:['#menu','메뉴'],title:'미니게임'});const k=location.hash.split('-')[1];main.innerHTML=`<section class="mz"><h1 class="sr">미니게임</h1><div id="mztabs" role="tablist" aria-label="영역"></div><ol id="mzg"></ol></section>`;zone(Z.some(z=>z.k===k)?k:0);if(!M().hi){M().hi=1;save();lines('하고 싶은 놀이를 골라 봐! 잠긴 놀이는 미션을 풀면 열려!')}};
/* 다른 모드에서 놀이가 새로 열리면 그 자리에서 알려 준다. f는 저장을 바꾸는 일 */
const gain=f=>{const a=ready();f();save();const N=ready().filter(g=>!a.includes(g));if(N.length)setTimeout(()=>NOTE.toast(N.length>1?`미니게임존에 새 놀이 ${N.length}개가 열렸어요`:`미니게임존에 「${name(N[0])}」${josa(name(N[0]),'이','가').slice(name(N[0]).length)} 열렸어요`,'key'),1400);return N},met=g=>gain(()=>{const m=M(),t=m.tl=m.tl||[];if(!t.includes(g))t.push(g)});
const total=()=>Object.keys(M().ok).length;
return{Z,isOpen,ready,gain,met,from,view,name,total,round,endless,played:()=>!!(store.mz&&(total()||Object.keys(store.mz.e).length||store.mz.r)),leave}})();
V.mini=()=>MZ.view();
