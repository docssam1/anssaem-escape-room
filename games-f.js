/* 미션 3-6, 3-8, 3-9의 놀이판과 단계. 놀이판은 가로 400, 세로 300칸 */
(()=>{
const cm=n=>Number(n).toLocaleString('en-US'),R=(a,b)=>span2(a,b),pic=k=>`background-image:url(board/f-${k}.webp)`;
const ask=(q,a,u,tip,len)=>({q,a,u,tip,len}),pk=(q,picks,a,tip)=>({q,picks,a,tip});
/* 바탕 그림이 바뀌면 무대를 새로 만든다 */
const holder=el=>{let st=null,bg='';return{use(b){if(bg!==b||!st||!st.stg.isConnected){st&&st.stop();st=stage(el,b);bg=b}return st.stg},stop(){st&&st.stop();st=null}}};
/* 손가락으로 끌어 놓거나, 조각을 누르고 자리를 누른다 */
const dragger=(el,pick,drop)=>{let d=null,gh=null;const mv=e=>{if(!d)return;if(!gh){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<8)return;const q=d.b.getBoundingClientRect();gh=d.b.cloneNode(true);gh.className+=' f-gh';gh.style.cssText+=`;position:fixed;left:0;top:0;margin:0;width:${q.width}px;height:${q.height}px;font-size:${q.height*.45}px`;d.w=q.width/2;d.h=q.height/2;document.body.append(gh)}gh.style.transform=`translate(${e.clientX-d.w}px,${e.clientY-d.h}px)`},
up=e=>{if(!d)return;const o=d,moved=!!gh;d=null;gh&&gh.remove();gh=null;if(!moved||e.type==='pointercancel')return;const t=document.elementFromPoint(e.clientX,e.clientY),s=t&&t.closest('[data-slot]');pick.skip=1;setTimeout(()=>pick.skip=0,60);if(s&&el.contains(s))drop(s.dataset.slot,o.v)};
addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up);
return{down(e,v){d={x:e.clientX,y:e.clientY,b:e.currentTarget,v}},off(){gh&&gh.remove();gh=d=null;removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up)}}};

/* ------------------------------------------------ 3-6: 아파트와 정수기, 관리 기사 */
function workBoard(el,g){const H=holder(el),api={};let S,miss=0,at=0;
const sp=(k,x,y,w,h,cls='',extra='')=>`<span class="f-sp ${cls}" style="${at2(x,y,w,h)};${pic(k)}" ${extra}></span>`;
const bot=(k,x,y,w=40)=>`<img class="f-bot" src="cast/${k}-hi.webp" alt="" style="${at2(x,y,w,w*1.37)}">`;
const lab=(x,y,w,t,cls='')=>`<p class="f-lab ${cls}" style="left:${x}px;top:${y}px;width:${w}px">${t}</p>`;
const V={
card:()=>{const rows=S.rows||[];return(rows.length?`<div class="f-card" style="${at2(12,8,376,rows.length*21+14)}">${rows.map(t=>`<p>${t}</p>`).join('')}</div>`:'')+[0,1,2].map(i=>sp('apt',20+i*52,rows.length?162:80,56,72)).join('')+R(0,3).map(i=>`<button type="button" class="f-sp f-pu ${S.seen&&S.seen.includes(i)?'on':''}" data-p="${i}" style="${at2(190+i*50,rows.length?188:120,36,48)};${pic('pure')}" aria-label="${i+1}번째 ${S.thing||'정수기'}"></button>`).join('')+bot('plus',190+at*50-2,rows.length?236:172,40)},
homes:()=>lab(20,6,360,S.title||'')+R(0,9).map(i=>{const x=16+(i%5)*76,y=30+Math.floor(i/5)*118,on=S.on?S.on.includes(i):i<S.k;return`<${S.tap?'button type="button"':'span'} class="f-home ${on?'on':''}" data-h="${i}" style="${at2(x,y,64,108)}" ${S.tap?`aria-label="${i+1}번째 동${on?', 정수기 있음':''}" aria-pressed="${on}"`:''}><i style="${pic(on||!S.tap&&S.all?'apt':'aptoff')}"></i>${on?`<b style="${pic('pure')}"></b>`:''}<small>${cm(S.per)}세대</small></${S.tap?'button':'span'}>`}).join('')+(S.tap?`<div class="n-btns" style="top:262px"><button type="button" class="n-b go" data-ok="1">확인</button></div>`:''),
year:()=>lab(20,8,360,S.title||`${S.m}개월마다 한 번`)+R(1,12).map(i=>{const x=30+((i-1)%6)*58,y=48+Math.floor((i-1)/6)*96,on=S.marks.includes(i);return`<${S.tap?'button type="button"':'span'} class="f-mon ${on?'on':''}" data-mo="${i}" style="${at2(x,y,52,86)}" ${S.tap?`aria-label="${i}월" aria-pressed="${on}"`:''}><small>${i}월</small>${on?`<b style="${pic('pure')}"></b>`:''}</${S.tap?'button':'span'}>`}).join('')+(S.tap?`<div class="n-btns" style="top:250px"><button type="button" class="n-b go" data-ok="1">확인</button></div>`:bot('plus',180,244,34)),
day:()=>{const n=S.h/S.t,w=360/n,done=Math.min(n,S.k);return lab(20,8,360,`하루 ${S.h}시간, 한 대에 ${S.t}시간`)+R(0,S.h-1).map(i=>`<span class="f-hr ${i<done*S.t?'on':''}" style="${at2(20+i*360/S.h,46,360/S.h-2,30)}">${i+1}</span>`).join('')+R(0,n-1).map(i=>sp('pure',20+i*w+w/2-18,100,36,48,i<done?'':'dim')).join('')+bot('plus',20+Math.max(0,done-1)*w+w/2-25,166,50)+lab(20,250,360,done?`<b>${done}</b>대 관리`:'')},
week:()=>{const D=['월','화','수','목','금','토'],w=360/S.d,done=Math.min(S.d,S.k);return lab(20,8,360,`일주일에 ${S.d}일, 하루에 ${S.q}대`)+R(0,S.d-1).map(i=>`<div class="f-day ${i<done?'on':''}" style="${at2(22+i*w,44,w-4,196)}"><small>${D[i]}</small></div>`+(i<done?R(0,S.q-1).map(j=>{const c=S.q>4?2:1,hh=Math.ceil(S.q/c),sz=Math.min(40,164/hh);return sp('pure',22+i*w+(w-4)/2-(c*sz*.75)/2+(j%c)*sz*.75,70+Math.floor(j/c)*sz,sz*.75,sz)}).join(''):'')).join('')+bot('plus',22+Math.max(0,done-1)*w+w/2-20,244,30)+lab(8,262,80,done?`<b>${done*S.q}</b>대`:'')},
weeks:()=>{const done=Math.min(S.y,S.k);return lab(20,8,360,`1년 ${S.y}주, 1주에 ${S.w}대`)+R(0,S.y-1).map(i=>`<span class="f-wk ${i<done?'on':''}" style="${at2(31+(i%10)*34,44+Math.floor(i/10)*40,31,36)}">${i+1}주</span>`).join('')+lab(20,252,360,done?`<b>${cm(done*S.w)}</b>대`:'')},
team:()=>{const n=S.n,m=Math.max(1,S.max||n),two=m>7,per=two?Math.ceil(m/2):m,row=Math.min(52,190/per);let left=S.all;const rows=R(0,n-1).map(i=>{const v=Math.max(0,Math.min(S.cap,left)),x=two?Math.floor(i/per)*192:0,y=(i%per)*row,h=two?row-7:row-14;left-=v;return`<img class="f-bot" src="cast/plus-hi.webp" alt="" style="${at2((two?10:24)+x,46+y,row*.7,row-4)}"><span class="f-bar" style="${at2((two?36:72)+x,(two?48:52)+y,two?88:236,h)}"><i style="width:${v/S.cap*100}%"></i></span>`+lab((two?128:312)+x,(two?48:52)+y+h/2-9,two?64:80,cm(v)+'대')}).join('');return lab(20,8,360,`해야 할 일 ${cm(S.all)}대, 한 명이 ${cm(S.cap)}대`)+rows+lab(20,250,360,n?left?`<b>${cm(left)}</b>대가 남아요`:'<b>모두</b> 할 수 있어요':'')}};
const draw=()=>{const stg=H.use('desk');stg.innerHTML=V[S.v]();
$$('[data-p]',stg).forEach(b=>b.onclick=()=>{at=+b.dataset.p;snd('tap');S.seen=[...(S.seen||[]),at];draw()});
$$('button[data-h]',stg).forEach(b=>b.onclick=()=>{if(api.ready)return;const i=+b.dataset.h;S.on=S.on.includes(i)?S.on.filter(x=>x!==i):[...S.on,i];snd('tap');draw()});
$$('button[data-mo]',stg).forEach(b=>b.onclick=()=>{if(api.ready)return;const i=+b.dataset.mo;S.marks=S.marks.includes(i)?S.marks.filter(x=>x!==i):[...S.marks,i];snd('tap');draw()});
const ok=$('[data-ok]',stg);if(ok)ok.onclick=check};
const check=()=>{if(api.ready)return;if(S.v==='homes'){if(S.on.length===S.want){api.ready=true;draw();return g.good(miss)}miss++;draw();return g.wrong(S.on.length<S.want?'정수기가 있는 집이 더 많아야 해요.':'정수기가 있는 집이 너무 많아요.')}
const m=[...S.marks].sort((a,b)=>a-b),good=m.length===12/S.m&&m.every((v,i)=>!i||v-m[i-1]===S.m);if(good){api.ready=true;return g.good(miss)}miss++;g.wrong('관리하는 달 사이가 4개월씩 떨어져 있는지 살펴보세요.')};
give(api,{ready:false,set(s){S={k:0,marks:[],...s};miss=0;at=0;api.ready=false;draw()},
/* 값을 하나씩 늘린다. h.fast면 끝 모습 */
async count(key,to,h,ms=1200){const from=0;if(h.fast){S[key]=to;return draw()}let last=-1;await h.tween(ms,p=>{const v=Math.round(from+(to-from)*p);if(v!==last){last=v;S[key]=v;draw()}})},
async months(list,h){S.marks=[];draw();for(const v of list){if(!h.fast){await h.wait(420);snd('tick')}S.marks=[...S.marks,v];draw()}},
solve(){if(!S.tap)return;if(S.v==='homes'){S.on=R(0,S.want-1)}else S.marks=R(1,12/S.m).map(i=>i*S.m);draw();check()},
undo(){},reset(){api.set(S)},close(){H.stop()},get S(){return S}});return api}

/* ------------------------------------------------ 3-6: 생각 그물 */
const NX=[6,150,294],NW=100,NH=50,CH=[['A',0,0,'o','시카고 인구','300만 명'],['B',1,0,'o','시카고','100만 가구'],['C',2,0,'o','피아노','10만 대 보유'],['R',0,1,'o','조율 건수','연간 10만 대'],['P',1,1,'b','조율사 연간','1,000대 조율'],['Q',2,1,'g','필요한 조율사','100명'],['D',0,2,'b','조율사 2시간','1대 조율'],['E',1,2,'b','조율사 하루','4대 조율'],['F',2,2,'b','조율사 1주','20대 조율']];
const CHA=[['A','B','가구당|평균 3명'],['B','C','보유율|10%'],['C','R','1년에 1번 조율'],['D','E','하루 8시간|근무'],['E','F','주 5일|근무'],['F','P','1년 50주 근무']];
const netApt=p=>{const pc=p.c||['정수기','관리 기사','관리'],w=pc[0],who=pc[1].split(' ').pop(),job=pc[2],day=p.h/p.t;return{icon:'pure',nodes:[['A',0,0,'o',p.home||'아파트',cm(p.N)+'세대'],['C',2,0,'o',w,cm(p.need)+'대 보유'],['R',0,1,'o',`${w} ${job}`,'연간 '+cm(p.all)+'대'],['P',1,1,'b',`${who} 연간`,cm(p.cap)+'대 '+job],['Q',2,1,'g',p.qt||'필요한 사람',p.qv||''],['D',0,2,'b',`${who} ${p.t}시간`,'1대 '+job],['E',1,2,'b',`${who} 하루`,day+'대 '+job],['F',2,2,'b',`${who} 1주`,day*p.d+'대 '+job]],arrows:[['A','C',`${w} 보유율 ${p.r}%`],['C','R',`1년에 ${12/p.m}번 ${job}`],['D','E',`하루 ${p.h}시간|근무`],['E','F',`주 ${p.d}일|근무`],['F','P',`1년 ${p.y}주 근무`]]}};
function netBoard(el,g){const H=holder(el),api={};let S,vals,sel,miss,dr=null,tok=null;const pickState={};
const Y=()=>S.play?[4,86,168]:[14,120,230];
const box=id=>{const n=S.nodes.find(n=>n[0]===id);return[NX[n[1]],Y()[n[2]],n]};
const route=([a,b])=>{const[ax,ay,m]=box(a),[bx,by,n]=box(b),y=Y();if(m[2]===n[2])return[[ax+NW,ay+NH/2],[bx,by+NH/2]];const down=n[2]>m[2],from=[ax+NW/2,down?ay+NH:ay],to=[bx+NW/2,down?by:by+NH],mid=(from[1]+to[1])/2;return[from,[from[0],mid],[to[0],mid],to]};
const alab=([a,b,t])=>{const r=route([a,b]),L=t.split('|');if(r.length===2){const x=(r[0][0]+r[1][0])/2,y=r[0][1];return L.map((s,i)=>`<text x="${x}" y="${y-6-(L.length-1-i)*11}">${s}</text>`).join('')}const x=(r[1][0]+r[2][0])/2;return`<text x="${x}" y="${r[1][1]-4}">${t}</text>`};
const draw=()=>{const stg=H.use('desk'),on=S.on,used=S.play?Object.values(vals):[];
const arrows=S.arrows.filter(a=>S.play||on.includes(a[1])).map(a=>{const r=route(a),[x2,y2]=r[r.length-1],[x1,y1]=r[r.length-2],t=Math.atan2(y2-y1,x2-x1),q=s=>`${x2-7*Math.cos(t+s)} ${y2-7*Math.sin(t+s)}`;return`<path d="M${r.join('L')}M${q(.55)}L${x2} ${y2}L${q(-.55)}"/>`+alab(a)}).join('');
const sym=(S.play||on.includes('Q'))?`<text class="op" x="128" y="${Y()[1]+33}">÷</text><text class="op" x="272" y="${Y()[1]+33}">＝</text>`:'';
stg.innerHTML=`<svg class="f-net" viewBox="0 0 400 300" aria-hidden="true">${arrows}${sym}</svg>`+S.nodes.map(([id,c,r,col,t,v])=>{const x=NX[c],y=Y()[r];if(S.play&&S.slots.includes(id)){const k=vals[id];return`<button type="button" class="f-node slot ${sel===id?'sel':''}" data-slot="${id}" style="${at2(x,y,NW,NH)};${pic('node_'+col)}" aria-label="${t} 칸${k===undefined?', 비었음':', '+k}"><small>${t}</small><b>${k===undefined?'':cm(k)+S.unit[id]}</b></button>`}return on.includes(id)?`<span class="f-node" data-n="${id}" style="${at2(x,y,NW,NH)};${pic('node_'+col)}"><small>${t}</small><b>${v}</b></span>`:''}).join('')+(S.play?S.chips.map((v,i)=>used.includes(v)&&used.filter(u=>u===v).length>=S.chips.slice(0,i+1).filter(u=>u===v).length?'':`<button type="button" class="f-chip" data-v="${v}" style="${at2(200-S.chips.length*31+i*62+3,240,56,40)};${pic('drum')}">${cm(v)}</button>`).join(''):'')+(tok?`<span class="f-sp f-tok" style="${at2(tok[0]-14,tok[1]-18,28,36)};${pic(S.icon)}"></span>`:'');
if(!S.play)return;$$('.f-chip',stg).forEach(b=>{b.onpointerdown=e=>dr.down(e,+b.dataset.v);b.onclick=()=>{if(pickState.skip||api.ready)return;const k=sel&&vals[sel]===undefined?sel:S.slots.find(s=>vals[s]===undefined);k&&put(k,+b.dataset.v)}});$$('[data-slot]',stg).forEach(b=>b.onclick=()=>{if(api.ready)return;const id=b.dataset.slot;if(vals[id]!==undefined)delete vals[id];sel=id;snd('tick');draw()})};
const put=(k,v)=>{vals[k]=v;snd('tap');sel=S.slots.find(s=>vals[s]===undefined)||'';draw();if(!sel){const bad=S.slots.filter(s=>vals[s]!==S.ans[s]);if(!bad.length){api.ready=true;return g.good(miss)}miss++;for(const b of bad)delete vals[b];sel=bad[0];draw();g.wrong('맞지 않는 칸을 비웠어요. 화살표를 따라 다시 계산해 보세요.')}};
const along=(r,p)=>{const L=r.slice(1).map((q,i)=>Math.hypot(q[0]-r[i][0],q[1]-r[i][1]));let d=p*tot2(L),i=0;while(i<L.length-1&&d>L[i])d-=L[i++];const f=Math.min(1,d/L[i]);return[r[i][0]+(r[i+1][0]-r[i][0])*f,r[i][1]+(r[i+1][1]-r[i][1])*f]};
give(api,{ready:false,set(s){S={on:[],arrows:[],...s};vals={};sel=S.play?S.slots[0]:'';miss=0;tok=null;api.ready=false;dr&&dr.off();dr=S.play?dragger(el,pickState,put):null;draw()},
/* ids를 하나씩 화살표를 따라 나타낸다 */
async reveal(all,fresh,h){tok=null;S.on=all.filter(i=>!fresh.includes(i));draw();for(const id of fresh){const a=S.arrows.find(a=>a[1]===id&&S.on.includes(a[0]));if(a&&!h.fast){const r=route(a);await h.tween(700,p=>{tok=along(r,p);draw()});tok=null}S.on=[...S.on,id];if(!h.fast)snd('gem');draw();await h.wait(250)}S.on=[...all];draw()},
solve(){if(!S.play)return;for(const s of S.slots)put(s,S.ans[s])},undo(){},reset(){api.set(S)},close(){dr&&dr.off();H.stop()},get S(){return S}});return api}

/* ------------------------------------------------ 3-8: 잠금 해제 패턴 */
const XY=i=>[140+i%3*60,90+Math.floor(i/3)*60];
const mid=(a,b)=>{const x=a%3+b%3,y=Math.floor(a/3)+Math.floor(b/3);return x%2||y%2?null:y/2*3+x/2};
const nb=(a,b)=>Math.abs(a%3-b%3)+Math.abs(Math.floor(a/3)-Math.floor(b/3))===1;
const turns=q=>q.slice(2).reduce((n,c,i)=>{const a=q[i],b=q[i+1];return n+((b%3-a%3)*(c%3-b%3)+(Math.floor(b/3)-Math.floor(a/3))*(Math.floor(c/3)-Math.floor(b/3))===0)},0);
/* 책의 셈: 선은 다른 점 위를 지나가지 않는다 */
const paths=(a,n,ok=()=>true,adj=false)=>{const o=[],go=q=>{if(q.length===n){if(ok(q))o.push(q);return}for(let b=0;b<9;b++){const l=q[q.length-1];if(!q.includes(b)&&mid(l,b)===null&&(!adj||nb(l,b)))go([...q,b])}};go([a]);return o};
const rot=(q,k=1)=>q.map(i=>{let x=i%3,y=Math.floor(i/3);for(let j=0;j<k;j++)[x,y]=[2-y,x];return y*3+x});
const nm=q=>q.map(i=>i+1).join('-');
const d9=q=>'M'+q.map(i=>XY(i).join(' ')).join('L');
const mini=q=>`<svg viewBox="110 60 180 180" aria-hidden="true"><path d="${d9(q)}"/>${R(0,8).map(i=>`<circle cx="${XY(i)[0]}" cy="${XY(i)[1]}" r="7"/>`).join('')}<circle class="s" cx="${XY(q[0])[0]}" cy="${XY(q[0])[1]}" r="16"/></svg>`;
function lockBoard(el,g){const H=holder(el),api={};let S,path,found,miss,down=null,moved,done,tm,off=[],deg=0,said='';
const stg=()=>H.use('desk');
const note=(t,f)=>{if(said!==t){said=t;g.note(t,f||'think')}};
const draw=()=>{const s=stg();s.innerHTML=(S.tight?'<i class="f-tight" hidden></i>':'')+`<span class="f-phone" style="${at2(104,0,192,300)};${pic('phone')}"></span><p class="f-scr" style="${at2(124,44,152,24)}"></p><svg class="f-ln" viewBox="0 0 400 300" aria-hidden="true"></svg>`+R(0,8).map(i=>`<button type="button" class="f-dot" data-d="${i}" style="${at2(XY(i)[0]-20,XY(i)[1]-20,40)}" aria-label="${i+1}번 점"></button>`+(S.num?`<span class="f-no" style="${at2(XY(i)[0]-24,XY(i)[1]-26,16)}">${i+1}</span>`:'')).join('')+`<div class="f-thumbs" style="${at2(300,30,96,240)}"></div><p class="f-cnt" style="${at2(4,70,98,70)}"></p>`+(S.ro?'':`<button type="button" class="n-b f-clr" style="${at2(14,232,78,38)}">지우기</button>`);
const clr=$('.f-clr',s);if(clr)clr.onclick=()=>{if(api.ready)return;path=[];done=false;snd('tick');paint()};
$$('.f-dot',s).forEach(b=>b.onclick=e=>{if(e.detail===0)tap(+b.dataset.d,true)});
s.onpointerdown=e=>{if(S.ro||api.ready)return;const d=hit(e,24);if(d===null)return;e.preventDefault();clearTimeout(tm);down={x:e.clientX,y:e.clientY};moved=false;if(done){path=[];done=false}said='';const last=path[path.length-1];down.same=d===last;if(!down.same&&!path.includes(d))add(d);paint()};
paint()};
const hit=(e,r)=>{const q=$('.stg',el).getBoundingClientRect(),k=q.width/400,x=(e.clientX-q.left)/k,y=(e.clientY-q.top)/k;for(let i=0;i<9;i++)if(Math.hypot(x-XY(i)[0],y-XY(i)[1])<=r)return i;return null};
const paint=()=>{const s=$('.stg',el);if(!s)return;const ln=$('.f-ln',s),lines=S.lines||[];ln.innerHTML=lines.map((q,i)=>`<path class="${i<lines.length-1||S.faint?'old':''}" d="${d9(q)}"/>`).join('')+(S.fan?S.fan.ends.map(b=>`<path d="${d9([...S.fan.head,b])}"/>`).join(''):'')+(path.length>1?`<path d="${d9(path)}"/>`:'');
const on=new Set([...path,...lines.flat(),...(S.fan?[...S.fan.head,...S.fan.ends]:[])]),first=path.length?path[0]:lines.length?lines[lines.length-1][0]:S.fan?S.fan.head[0]:S.start;
$$('.f-dot',s).forEach(b=>{const i=+b.dataset.d;b.style.backgroundImage=`url(board/f-${on.has(i)?'doton':'dot'}.webp)`;b.classList.toggle('first',i===first)});
$('.f-scr',s).textContent=S.title||'';const c=$('.f-cnt',s);c.innerHTML=S.cnt!==undefined?S.cnt:S.collect?`찾은 패턴<b>${found.length}${S.need?'/'+S.need:''}</b>`:'';
const th=S.thumbs||(S.collect&&found.length?found.filter(q=>q[0]===found[found.length-1][0]).slice(-8):[]);$('.f-thumbs',s).innerHTML=th.map(mini).join('')};
const add=d=>{const last=path[path.length-1];if(path.length){if(S.adj&&!nb(last,d))return note('가로나 세로로 바로 이웃한 점끼리만 이어요.');const m=mid(last,d);if(m!==null){if(path.includes(m))return note('선이 점 위를 건너뛸 수 없어요.');path.push(m)}}if(S.max&&path.length>=S.max)return;path.push(d);snd('tick');if(S.collect&&path.length===S.len)evalPath()};
const tap=(d,key)=>{if(S.ro||api.ready)return;if(done){path=[];done=false}said='';if(d===path[path.length-1]){if(key)path.pop()}else if(!path.includes(d))add(d);paint();if(S.unlock&&path.length>=4&&key)unlock()};
const move=e=>{if(!down)return;if(Math.hypot(e.clientX-down.x,e.clientY-down.y)>8)moved=true;const d=hit(e,20);if(d!==null&&!done&&!path.includes(d)){add(d);paint()}else if(moved&&path.length){const q=$('.stg',el).getBoundingClientRect(),k=q.width/400,p=XY(path[path.length-1]),ln=$('.f-ln',el);let t=$('.tail',ln);if(!t){t=document.createElementNS('http://www.w3.org/2000/svg','path');t.setAttribute('class','tail');ln.append(t)}if(!done)t.setAttribute('d',`M${p}L${(e.clientX-q.left)/k} ${(e.clientY-q.top)/k}`)}};
const up=e=>{if(!down)return;const d=down;down=null;const t=$('.tail',el);t&&t.remove();if(e.type==='pointercancel'){paint();return}if(!moved){if(d.same&&!done)path.pop();paint();if(S.unlock&&path.length>=4)unlock();return}
if(done)return;if(S.unlock){if(path.length>=4)unlock();else{note('점을 4개 이상 거쳐야 잠금이 켜져요.');path=[]}}else if(S.collect&&path.length<S.len){note(`점 ${S.len}개를 이어야 해요.`);path=[]}paint()};
const unlock=()=>{if(api.ready)return;api.ready=true;S.title='잠금 해제';paint();snd('open');g.good(miss)};
const evalPath=()=>{done=true;const q=[...path],no=S.start!=null&&q[0]!==S.start?`${S.start+1}번에서 출발해야 해요.`:turns(q)!==S.turns?'직각의 수가 달라요.':found.some(f=>''+f===''+q)?'이미 찾은 패턴이에요.':'';
if(no){miss++;snd('dead');said='';note(no)}else{found.push(q);snd('gem');said='';if(!(S.need&&found.length===S.need))note('찾았어요. 또 있을까요?','joy')}
paint();if(S.need&&found.length===S.need){api.ready=true;return g.good(miss)}tm=setTimeout(()=>{if(done){path=[];done=false;paint()}},850)};
addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up);off=[move,up];
/* 마지막 선을 처음부터 긋는다 */
const trace=async(h,ms)=>{paint();const L=$$('.f-ln path',el),p=L[L.length-1];if(!p||h.fast)return;const n=p.getTotalLength();p.style.strokeDasharray=n+' '+n;await h.tween(ms||Math.min(900,n*3),t=>{p.style.strokeDashoffset=n*(1-t)});p.style.strokeDasharray=''};
give(api,{ready:false,set(s){clearTimeout(tm);S={...s};path=S.path?[...S.path]:[];found=[];miss=0;done=false;down=null;said='';api.ready=false;draw()},
view(o){path=[];done=false;Object.assign(S,{lines:undefined,fan:undefined,faint:0,thumbs:undefined,cnt:undefined,title:''},o);paint()},
/* 선을 하나씩 긋고 작은 그림으로 모은다 */
async each(list,h,title){api.view({lines:[],thumbs:[],title});for(let i=0;i<list.length;i++){S.lines=[list[i]];S.cnt=`<b>${i+1}</b>`;await trace(h,520);S.thumbs=list.slice(Math.max(0,i-7),i+1);paint();await h.wait(260)}},
/* head 다음에 갈 수 있는 점으로 선을 뻗는다 */
async fan(head,ends,h,title){api.view({fan:{head,ends:[]},title});for(let i=0;i<ends.length;i++){S.fan={head,ends:ends.slice(0,i+1)};S.cnt=`<b>${i+1}</b>`;paint();if(!h.fast)snd('tick');await h.wait(230)}},
async one(q,h,title,cnt){api.view({lines:[q],title,cnt});await trace(h)},
/* 판을 돌리면 다른 모서리에서도 같다 */
async spin(list,h,title){api.view({lines:[list[0]],thumbs:list.slice(0,8),title});const got=[list[0]];for(let k=1;k<4;k++){S.lines=[...got.slice(0,-1),got[got.length-1]];paint();const L=$$('.f-ln path',el),p=L[L.length-1],base=(k-1)*90;if(!h.fast){const c=p.cloneNode();c.classList.remove('old');p.parentNode.append(c);c.setAttribute('d',d9(rot(list[0],k-1)));await h.tween(650,t=>c.setAttribute('transform',`rotate(${90*t} 200 150)`));c.remove()}got.push(rot(list[0],k));S.lines=[...got];S.cnt=got.map(q=>q[0]+1+'번').join('<br>');paint();await h.wait(280)}},
solve(){if(S.unlock){path=[0,1,2,5];paint();unlock()}else if(S.collect&&S.need){for(const q of paths(S.start??0,S.len,q=>turns(q)===S.turns,S.adj)){if(api.ready)break;path=q;evalPath()}}},
undo(){path.pop();paint()},reset(){api.set(S)},close(){clearTimeout(tm);removeEventListener('pointermove',off[0]);removeEventListener('pointerup',off[1]);removeEventListener('pointercancel',off[1]);H.stop()},get S(){return S},get found(){return found},get path(){return path}});return api}

/* ------------------------------------------------ 3-9: 번호판 */
const KO=[...'가나다라마거너더러머버서어저고노도로모보소오조구누두루무부수우주'],ABC=[...'가나다라마바사아자거너더러머버서어저고노도로모보소오조구누두루무부수우주'];
const carKind=n=>n<70?0:n<80?1:n<98?2:3,CARS=['승용차','승합차','화물차','특수차'];
function plateBoard(el,g){const H=holder(el),api={};let S,v,miss,dy=null;
const cols=()=>[...R(0,S.nf-1).map(i=>['f',i]),['L',0],...R(0,S.nb-1).map(i=>['b',i])];
const xs=()=>{const w=S.nf*32+40+S.nb*32+16;let x=200-w/2;return cols().map(([k],i)=>{const cw=k==='L'?40:32,at=x;x+=cw+(i===S.nf-1||k==='L'?8:0);return[at,cw]})};
const list=(k,i)=>k==='L'?S.letters||KO:S.digits&&S.digits[k]&&S.digits[k][i]||R(0,9).map(String);
const cur=(k,i)=>k==='L'?v.L:v[k][i];
const num=k=>+v[k].join('');
const inRange=k=>!S.range||!S.range[k]||num(k)>=S.range[k][0]&&num(k)<=S.range[k][1];
const plate=()=>{const X=xs(),stg=H.use('f-car');stg.innerHTML=(S.tight?'<i class="f-tight" hidden></i>':'')+cols().map(([k,i],j)=>{const[x,w]=X[j],live=S.spin&&S.spin.includes(k),lit=S.lit===k;return(live?`<button type="button" class="f-arr" data-c="${j}" data-d="1" style="${at2(x+1,50,w-2,38)};${pic('drum')}" aria-label="${k==='f'?'앞자리':k==='L'?'가운데 글자':'뒷자리'} ${k==='L'?'':i+1+'번째 '}올리기">▲</button><button type="button" class="f-arr" data-c="${j}" data-d="-1" style="${at2(x+1,166,w-2,38)};${pic('drum')}" aria-label="${k==='f'?'앞자리':k==='L'?'가운데 글자':'뒷자리'} ${k==='L'?'':i+1+'번째 '}내리기">▼</button>`:'')+`<span class="f-ch ${lit?'lit':''} ${inRange(k==='L'?'x':k)?'':'out'}" data-c="${j}" style="${at2(x,100,w,52)}">${cur(k,i)}</span>`}).join('')+(S.cap?`<p class="f-lab big" style="left:30px;width:340px;top:${S.check?262:232}px">${S.cap}</p>`:'')+(S.check?`<div class="n-btns" style="top:214px"><button type="button" class="n-b go" data-ok="1">확인</button></div>`:'');
$$('.f-arr',stg).forEach(b=>b.onclick=()=>turn(+b.dataset.c,+b.dataset.d));
$$('.f-ch',stg).forEach(c=>{const j=+c.dataset.c;if(!(S.spin&&S.spin.includes(cols()[j][0])))return;c.classList.add('drag');c.onpointerdown=e=>{dy=e.clientY;c.setPointerCapture&&c.setPointerCapture(e.pointerId)};c.onpointerup=e=>{if(dy==null)return;const d=dy-e.clientY;dy=null;if(Math.abs(d)>10)turn(j,Math.sign(d))}});
const ok=$('[data-ok]',stg);if(ok)ok.onclick=check};
/* 앞자리 하나에서 글자 32가지가 갈라진다 */
const tree=()=>{const stg=H.use('desk'),L=S.L||KO,n=L.length,c=S.row?S.row:n>24?8:n>12?6:n>6?4:n,r=Math.ceil(n/c),w=Math.min(27,210/c),hh=Math.min(40,190/r),x0=S.front?96:200-c*w/2,y0=136-r*hh/2,k=Math.min(n,S.k);const P=i=>[x0+(i%c)*w,y0+Math.floor(i/c)*hh];
stg.innerHTML=(S.head?`<p class="f-lab big" style="left:20px;width:360px;top:10px">${S.head}</p>`:'')+(S.front?`<svg class="f-net fan" viewBox="0 0 400 300" aria-hidden="true">${R(0,k-1).map(i=>{const[x,y]=P(i);return`<path d="M70 136C86 136 80 ${y+hh/2} ${x+1} ${y+hh/2}"/>`}).join('')}</svg><span class="f-front" style="${at2(10,116,60,40)};${pic('drum')}">${S.front}</span>`:'')+R(0,k-1).map(i=>{const[x,y]=P(i);return`<span class="f-let" style="${at2(x+1,y+3,w-2,hh-6)};${pic('drum')};font-size:${Math.min(17,w*.66)}px">${L[i]}</span>`}).join('')+(S.tail?`<p class="f-tail" style="${at2(x0+c*w+8,96,394-(x0+c*w+8),80)}">${S.tail}</p>`:'')+(S.foot?`<p class="f-lab big" style="left:20px;width:360px;top:252px">${S.foot}</p>`:'')};
const draw=()=>S.v==='tree'?tree():plate();
const turn=(j,d)=>{if(api.ready)return;const[k,i]=cols()[j],L=list(k,i),n=L.length,at=Math.max(0,L.indexOf(cur(k,i))),nx=L[(at+d+n)%n];if(k==='L')v.L=nx;else v[k][i]=nx;snd('tick');draw()};
const check=()=>{if(api.ready)return;const r=S.check({f:num('f'),L:v.L,b:num('b'),bs:v.b.join('')});if(r===true){api.ready=true;snd('ok');return g.good(miss)}miss++;g.wrong(r)};
const load=(f,L,b)=>{v={f:[...String(f).padStart(S.nf,'0')],L,b:[...String(b).padStart(S.nb,'0')]}};
give(api,{ready:false,set(s){S={nf:3,nb:4,f:123,L:'가',b:4567,k:0,...s};miss=0;api.ready=false;load(S.f,S.L0||(typeof S.L==='string'?S.L:'가'),S.b);draw()},
show(o){Object.assign(S,{lit:null,cap:'',v:'plate'},o);load(o.f??num('f'),o.L??v.L,o.b??num('b'));draw()},
/* 번호를 a에서 b까지 돌린다 */
async run(k,a,b,h,o={}){Object.assign(S,{v:'plate',lit:k,cap:'',...o});const set=n=>{v[k]=[...String(n).padStart(k==='f'?S.nf:S.nb,'0')];draw()};set(a);if(!h.fast){let last=a;await h.tween(1500,p=>{const n=Math.round(a+(b-a)*p);if(n!==last){last=n;set(n)}})}set(b)},
async letters(o,h,ms=1400){S={...S,v:'tree',L:o.L||KO,head:'',front:'',tail:'',foot:'',row:0,...o,k:h.fast?o.k:o.from||0};draw();if(h.fast)return;const a=o.from||0;let last=a;await h.tween(ms,p=>{const n=Math.round(a+(o.k-a)*p);if(n!==last){last=n;S.k=n;draw()}});S.k=o.k;draw()},
solve(){if(!S.check)return;const a=S.answer();load(a.f,a.L,a.b);draw();check()},undo(){},reset(){api.set(S)},close(){H.stop()},get S(){return S},get val(){return v}});return api}

/* ================================================ 3-6 단계 */
const W=b=>b.w(),N=b=>b.n();
const rowsOf=p=>[`• ${p.home}의 세대 수 : ${cm(p.N)}세대`,`• ${p.home} 세대의 ${p.c[0]} 보유율 : ${p.r} %`,`• ${p.c[0]} 관리 주기 : ${p.m}개월`,`• ${p.c[0]} 1대당 관리 시간 : 1명, ${p.t}시간(이동 시간 포함)`,`• ${p.c[1]}의 근무 시간 : 주 ${p.d}일, ${p.h}시간 근무`];
const ANS={home:'안쌤 아파트',c:['정수기','정수기 관리자','관리'],N:1000,r:90,m:4,t:2,d:5,h:8,y:50,need:900,all:2700,cap:1000,v:3};
const BOOKROWS=['• 안쌤 아파트 단지의 세대 수 : 1,000세대','• 안쌤 아파트 단지 세대의 정수기 보유율 : 90 %','• 정수기 관리 주기 : 4개월','• 정수기 1대당 관리 시간 : 1명, 2시간(이동 시간 포함)','• 정수기 관리자의 근무 시간 : 주 5일, 8시간 근무'];
/* 책 해설의 차례: 보유 대수, 1년 관리 건수, 한 사람이 1년에 하는 건수, 나누고 올림 */
function solve36(p){const w=p.c[0],who=p.c[1].split(' ').pop(),job=p.c[2],times=12/p.m,day=p.h/p.t,wk=day*p.d,q=p.all/p.cap,qt=p.cap?String(Math.round(q*100)/100):'',net=()=>netApt({...p,qt:p.c[1],qv:(Number.isInteger(q*100)?'':'약 ')+qt+'명'}),full=['A','C','R','D','E','F','P','Q'],left=p.all-(p.v-1)*p.cap;
return[
{t:`${josa(w,'이','가')} 있는 집부터 세어요. 열 동 가운데 ${p.r}%인 ${p.r/10}동에 ${josa(w,'이','가')} 있어요.`,f:`보유: ${p.N}×${p.r}÷100＝${p.need}(대)`,ask:ask(`${cm(p.N)}세대의 ${p.r}%는 몇 세대일까요?`,p.need,'대',`${cm(p.N)}의 100분의 1이 ${p.r}개예요.`),go:async(B,h)=>{h.clear();W(B).set({v:'homes',per:p.N/10,title:`${p.home} ${cm(p.N)}세대`,all:1});await W(B).count('k',p.r/10,h,1400)}},
{t:`${josa(job,'은','는')} ${p.m}개월에 한 번이에요. 12달 동안 몇 번 하는지 달력에 놓아요.`,f:`1년에: 12÷${p.m}＝${times}(번)`,ask:ask(`12달 동안 ${p.m}개월에 한 번씩이면 몇 번일까요?`,times,'번',`12를 ${p.m}씩 나누어요.`),go:async(B,h)=>{h.clear();W(B).set({v:'year',m:p.m,title:`${p.m}개월에 한 번`});await W(B).months(R(1,times).map(i=>i*p.m),h)}},
{t:`${cm(p.need)}대를 1년에 ${times}번씩 ${job}해요. 그물의 윗줄이 이어져요.`,f:[`1년 ${job}: ${p.need}×${times}＝${p.all}(대)`],ask:ask(`${cm(p.need)}대를 ${times}번씩이면 모두 몇 대일까요?`,p.all,'대',`${cm(p.need)}에 ${josa(times,'을','를')} 곱해요.`),go:async(B,h)=>{h.clear();N(B).set(net());await N(B).reveal(['A','C','R'],['A','C','R'],h)}},
{t:`이제 ${who} 한 명을 따라가요. ${p.t}시간에 1대씩, 하루 ${p.h}시간 일해요.`,f:`하루: ${p.h}÷${p.t}＝${day}(대)`,ask:ask('하루에는 몇 대를 할 수 있을까요?',day,'대',`${p.h}시간을 ${p.t}시간씩 나누어요.`),go:async(B,h)=>{h.clear();W(B).set({v:'day',h:p.h,t:p.t});await W(B).count('k',day,h,day*380)}},
{t:`일주일에 ${p.d}일 일해요. 하루치를 ${p.d}번 모아요.`,f:`1주: ${day}×${p.d}＝${wk}(대)`,ask:ask('일주일에는 몇 대일까요?',wk,'대',`하루 ${day}대씩 ${p.d}일이에요.`),go:async(B,h)=>{h.clear();W(B).set({v:'week',d:p.d,q:day});await W(B).count('k',p.d,h,p.d*380)}},
{t:`1년은 ${p.y}주예요. 일주일 치가 ${p.y}번 쌓여요.`,f:`1년: ${wk}×${p.y}＝${p.cap}(대)`,ask:ask('한 명이 1년에 몇 대를 할까요?',p.cap,'대',`${wk}에 ${josa(p.y,'을','를')} 곱해요.`),go:async(B,h)=>{h.clear();W(B).set({v:'weeks',y:p.y,w:wk});await W(B).count('k',p.y,h,1600)}},
{t:`할 일을 한 사람의 일로 나누어요. 사람은 소수로 셀 수 없어요. ${p.v-1}명이면 ${cm(left)}대가 남으니 올림해요.`,f:[`${p.all}÷${p.cap}＝${Number.isInteger(q*100)?'':'약 '}${qt}(명)`,`올림 → ${p.v}명`],ask:pk(`${p.v-1}명이면 1년 치를 모두 할 수 있을까요?`,['모두 할 수 있어요','일이 남아요'],1,`한 명이 ${cm(p.cap)}대씩이에요.`),go:async(B,h)=>{h.clear();N(B).set(net());await N(B).reveal(full,['D','E','F','P','Q'],h);await h.wait(700);W(B).set({v:'team',all:p.all,cap:p.cap,max:p.v,n:p.v-1});await h.wait(900);W(B).set({v:'team',all:p.all,cap:p.cap,max:p.v,n:p.v});if(!h.fast)snd('gem')}}]}
const netShow=(all,fresh)=>async(B,h)=>{h.clear();await N(B).reveal(all,fresh,h)};
const chicago=on=>b=>N(b).set({nodes:CH,arrows:CHA,on,icon:'piano'});
const g36={board:multi({w:workBoard,n:netBoard}),
idea:()=>[
{q:'다음 중에서 페르미 추정으로 답을 어림하는 질문은 어느 것일까요?',src:'책 114쪽',kind:'pick',picks:['전국에 자동차는 몇 대 있을까?','12×8은 얼마일까?','오늘은 몇 월 며칠일까?'],a:0,go:b=>W(b).set({v:'card'}),tips:['한 번에 세거나 찾아볼 수 없는 질문을 골라 보세요.','기초 지식과 논리적인 추정으로 대략적인 답을 생각해 내는 문제예요.'],win:'단번에 대답하기 어려운 문제를 짧은 시간에 어림하는 방법을 페르미 추정이라고 해요.',
how:[{t:'자동차를 전국에서 하나씩 세기는 어려워요.',go:(B,h)=>W(B).set({v:'card'})},{t:'그래서 알고 있는 것에서 차근차근 미루어 생각해 대략적인 답을 구해요. 이것이 페르미 추정이에요.',f:'페르미 추정: 대략적인 답 어림하기'}]},
{q:'페르미 추정이 정확한 값보다 중요하게 생각하는 것은 무엇일까요?',src:'책 116쪽',kind:'pick',picks:['가설을 세우고 풀어 가는 과정','틀림없는 정확한 수','빨리 아무 수나 말하기'],a:0,go:b=>W(b).set({v:'card'}),tips:['책은 스스로 무엇을 세우고 풀어 나가라고 했을까요?','답보다 답에 이르는 길을 생각해 보세요.'],win:'정확한 값보다 스스로 가설을 세우고 문제를 해결해 나가는 과정이 중요해요.',
how:[{t:'시카고의 피아노 조율사 수는 누구도 바로 알기 어려워요.',go:(B,h)=>{h.clear();chicago(['A'])(B)}},{t:'그래서 인구, 가구, 피아노를 차례로 어림해요. 이 과정이 중요해요.',f:'가설 → 차근차근 계산',go:netShow(['A','B','C'],['B','C'])}]},
{q:'아파트 한 동에 100세대씩, 모두 10동이에요. 정수기 보유율이 90%가 되도록 동을 눌러 정수기를 놓아 보세요.',src:NEW,kind:'board',say:'다 놓았으면 「확인」을 눌러요.',go:b=>W(b).set({v:'homes',per:100,on:[],tap:1,want:9,title:'모두 1,000세대'}),tips:['90%는 100 가운데 90이에요.','10동을 100%로 보면 한 동은 10%예요.'],win:'한 동이 10%이므로 9동, 900세대에 정수기가 있어요.',
how:[{t:'10동이 모두 1,000세대예요. 한 동은 전체의 10%예요.',f:'1동: 100세대＝10%',go:(B,h)=>W(B).set({v:'homes',per:100,k:0,title:'모두 1,000세대'})},{t:'90%가 되려면 9동에 정수기가 있어야 해요.',f:'1000×90÷100＝900(대)',go:(B,h)=>W(B).count('k',9,h)}]},
{q:'정수기는 4개월마다 한 번 관리해요. 1년 12달 가운데 관리하는 달을 모두 눌러 보세요.',src:NEW,kind:'board',say:'다 눌렀으면 「확인」을 눌러요.',go:b=>W(b).set({v:'year',m:4,tap:1,title:'4개월마다 한 번'}),tips:['한 달을 고른 다음 네 달 뒤를 골라 보세요.','12달이 끝날 때까지 네 달씩 건너가요.'],win:'4개월마다 한 번이면 1년에 12÷4＝3(번) 관리해요.',
how:[{t:'네 달을 지날 때마다 한 번 관리해요.',f:'4월, 8월, 12월',go:(B,h)=>{W(B).set({v:'year',m:4,title:'4개월마다 한 번'});return W(B).months([4,8,12],h)}},{t:'그러니까 정수기 한 대를 1년에 세 번 관리해요.',f:'12÷4＝3(번)'}]}],
hint:()=>[
{q:'‘시카고에 피아노 조율사는 몇 명 있을까?’ 시카고 인구는 300만 명이고 가구당 평균 3명이에요. 모두 몇 가구일까요?',src:'책 116쪽',kind:'pick',picks:['10만 가구','100만 가구','900만 가구'],a:1,go:chicago(['A']),tips:['한 가구에 3명씩이에요.','300만 명을 3명씩 묶어 보세요.'],win:'300만÷3＝100만(가구)예요.',
how:[{t:'첫 칸은 시카고 인구 300만 명이에요.',go:(B,h)=>{h.clear();chicago(['A'])(B)}},{t:'가구당 3명씩 묶으면 100만 가구가 돼요.',f:'300만÷3＝100만(가구)',go:netShow(['A','B'],['B'])}]},
{q:'시카고의 100만 가구 가운데 피아노 보유율이 10 %라면 피아노는 몇 대일까요?',src:'책 116쪽',kind:'pick',picks:['1만 대','10만 대','30만 대'],a:1,go:chicago(['A','B']),tips:['10%는 10 가운데 1이에요.','100만의 10분의 1을 구해요.'],win:'100만의 10%는 10만이에요. 피아노는 10만 대예요.',
how:[{t:'10 %는 열 가구 가운데 한 가구예요.',go:(B,h)=>{h.clear();chicago(['A','B'])(B)}},{t:'그래서 피아노는 10만 대예요. 1년에 1번씩 조율하면 10만 번이에요.',f:['100만×10÷100＝10만(대)','조율 건수: 연간 10만 대'],go:netShow(['A','B','C','R'],['C','R'])}]},
{q:'조율사가 2시간에 피아노 1대를 조율해요(이동 시간 포함). 하루 8시간, 주 5일, 1년 50주 근무하면 1년에 몇 대를 조율할까요?',src:'책 116쪽',kind:'num',a:1000,u:'대',len:5,go:chicago(['A','B','C','R','D']),tips:['하루에 몇 대인지부터 구해요.','하루 대수에 5를 곱하고 다시 50을 곱해요.'],win:'하루 4대, 일주일 20대, 1년에 20×50＝1000(대)예요.',
how:[{t:'하루 8시간이면 2시간짜리 일이 네 번 들어가요.',f:'하루: 8÷2＝4(대)',ask:ask('하루에 몇 대일까요?',4,'대','8을 2로 나누어요.'),go:netShow(['A','B','C','R','D','E'],['E'])},{t:'일주일에 5일이면 20대예요.',f:'1주: 4×5＝20(대)',ask:ask('일주일에 몇 대일까요?',20,'대','4에 5를 곱해요.'),go:netShow(['A','B','C','R','D','E','F'],['F'])},{t:'1년 50주를 곱하면 한 사람이 1,000대를 맡아요.',f:'1년: 20×50＝1000(대)',go:netShow(['A','B','C','R','D','E','F','P'],['P'])}]},
{q:'그렇다면 시카고에 필요한 피아노 조율사는 몇 명일까요?',src:'책 116쪽',kind:'num',a:100,u:'명',go:chicago(['A','B','C','R','D','E','F','P']),tips:['1년에 조율해야 하는 수와 한 사람이 하는 수를 견주어요.','10만 안에 1,000이 몇 번 들어갈까요?'],win:'100,000÷1,000＝100(명)이에요.',
how:[{t:'할 일은 10만 대, 한 사람은 1,000대예요. 나눗셈을 해요.',f:'100000÷1000＝100(명)',go:netShow(['A','B','C','R','D','E','F','P','Q'],['Q'])},{t:'정확한 수는 아니어도 가설을 세워 대략의 답을 얻었어요.',f:'조율사: 약 100명'}]}],
book:()=>[{q:'안쌤 아파트 단지에 필요한 정수기 관리자 수는 몇 명일까요? (단, 1년은 50주로 계산합니다.)',src:'책 115쪽',bub:'안쌤 아파트에 있는 정수기를 연간 관리해야 하는 건수와 정수기 관리자 1명이 연간 정수기 관리하는 건수를 각각 구해 보세요.',kind:'num',a:3,u:'명',go:b=>W(b).set({v:'card',rows:BOOKROWS}),tips:['1년에 관리해야 하는 건수를 먼저 구해요. 정수기가 몇 대이고, 한 대를 1년에 몇 번 관리하나요?','관리자 1명이 하루, 일주일, 1년에 몇 대를 관리하는지 차례로 구해요.','두 수를 나눈 값이 소수라면 사람 수는 어떻게 해야 할까요?'],win:'관리해야 하는 건수는 2700대, 한 사람은 1년에 1000대예요. 2700÷1000＝2.7이므로 올림하여 3명이에요.',how:solve36(ANS)}],
hard:s=>{const p=deal('3-6',2,s,q=>12%q.m===0&&q.m<12),P={...p,home:'햇살 아파트',c:p.c};return[{q:`햇살 아파트 단지에 필요한 ${josa(p.c[1],'은','는')} 적어도 몇 명일까요? (단, 1년은 ${p.y}주로 계산합니다.)`,src:NEW,kind:'num',a:p.v,u:'명',d:P,go:b=>W(b).set({v:'card',rows:rowsOf(P),thing:p.c[0]}),tips:[`1년에 ${p.c[2]}해야 하는 수를 먼저 구해요.`,`한 명이 하루에 몇 대를 ${p.c[2]}하는지부터 구해 1년 치를 만들어요.`],win:`할 일은 ${p.all}대, 한 명은 1년에 ${p.cap}대예요. 나누어 올림하면 ${p.v}명이에요.`,how:solve36(P)}]},
play:s=>{const p=deal('3-6',2,s*5+3,q=>12%q.m===0&&q.m<12),day=p.h/p.t,P={...p,home:'햇살 아파트'},ans={C:p.need,R:p.all,E:day,F:day*p.d,P:p.cap,Q:p.v},ids=['C','R','E','F','P','Q'],unit={C:'대',R:'대',E:'대',F:'대',P:'대',Q:'명'},r=R0(s*31+7);r();const chips=ids.map(i=>ans[i]).map(v=>[r(),v]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),n=netApt({...P,qt:p.c[1],qv:''});
return[{q:'생각 그물의 빈칸에 알맞은 수를 끌어 넣어 필요한 사람 수를 어림해 보세요.',src:NEW,kind:'board',say:'수를 누르고 빈칸을 눌러도 돼요.',d:{p,ans},go:b=>N(b).set({...n,play:1,slots:ids,ans,unit,chips,on:['A','D']}),tips:['윗줄은 아파트에서 1년에 할 일을 구하는 줄이에요.','아랫줄은 한 사람이 하는 일을 하루, 일주일, 1년으로 늘려 가요. 마지막 칸은 올림해요.'],win:m=>`${p.all}÷${josa(p.cap,'을','를')} 올림하면 ${p.v}명이에요. ${m?'그물을 끝까지 이었어요.':'한 번에 이었어요!'}`,star:m=>m===0,
how:[{t:'윗줄부터 채워요. 보유율로 대수를 구하고, 1년 횟수를 곱해요.',f:[`${p.N}×${p.r}÷100＝${p.need}`,`${p.need}×${12/p.m}＝${p.all}`],ask:ask(`1년에 ${p.c[2]}하는 수는 모두 몇 대일까요?`,p.all,'대',`먼저 ${cm(p.N)}의 ${p.r}%를 구해요.`),go:async(B,h)=>{h.clear();N(B).set(n);await N(B).reveal(['A','C','R'],['C','R'],h)}},{t:'아랫줄은 한 사람의 일이에요. 하루, 일주일, 1년으로 늘려요.',f:[`${p.h}÷${p.t}＝${day}, ${day}×${p.d}＝${day*p.d}`,`${day*p.d}×${p.y}＝${p.cap}`],ask:ask('한 사람이 1년에 몇 대를 할까요?',p.cap,'대','하루 대수에 일하는 날과 주를 곱해요.'),go:async(B,h)=>{h.clear();N(B).set(n);await N(B).reveal(['A','C','R','D','E','F','P'],['D','E','F','P'],h)}},{t:'두 수를 나누고 남는 일이 있으면 한 명을 더해요.',f:`${p.all}÷${p.cap} → 올림 ${p.v}명`,go:async(B,h)=>{h.clear();N(B).set({...n,nodes:n.nodes.map(x=>x[0]==='Q'?[...x.slice(0,5),p.v+'명']:x)});await N(B).reveal(['A','C','R','D','E','F','P','Q'],['Q'],h)}}]}]}};

/* 미션 방의 새 문제: 책과 같은 표 짜임에 이름과 숫자만 바꾼다. 0~2는 정해 둔 것, 3부터는 만든다 */
const APT=['별빛','푸른솔','달빛','은하','무지개','한마음'],
FIX36=[{N:800,r:80,m:6,t:2,h:8,d:4,y:50},{N:1500,r:70,m:3,t:2,h:8,d:6,y:50},{N:1200,r:80,m:4,t:2,h:6,d:5,y:40}];
const full36=p=>{const need=p.N*p.r/100,all=need*12/p.m,cap=p.h/p.t*p.d*p.y;return{...p,need,all,cap,v:Math.ceil(all/cap)}};
function num36(n){if(n<3)return full36(FIX36[n]);const r=R0(n*977+5);r();const one=a=>a[Math.floor(r()*a.length)],used=[ANS,...FIX36.map(full36)];
for(;;){const h=one([6,8]),p=full36({N:one([600,700,800,900,1200,1400,1500,1600,1800,2000]),r:one([40,50,60,70,80,90]),m:one([2,3,4,6]),t:one(h===6?[1,2,3]:[1,2,4]),h,d:one([4,5,6]),y:one([40,50])}),q=p.all/p.cap;
if(p.v>1&&p.v<7&&p.all%p.cap&&Number.isInteger(q*100)&&Number.isInteger(p.need)&&p.cap>=400&&!used.some(u=>u.all===p.all&&u.cap===p.cap))return p}}
g36.twin=n=>{const P={...num36(n),home:`${APT[n%APT.length]} 아파트`,c:ANS.c},times=12/P.m;
return[{q:`${P.home} 단지에 필요한 정수기 관리자 수는 적어도 몇 명일까요? (단, 1년은 ${P.y}주로 계산합니다.)`,src:NEW,bub:`${P.home}에 있는 정수기를 연간 관리해야 하는 건수와 정수기 관리자 1명이 연간 정수기 관리하는 건수를 각각 구해 보세요.`,kind:'num',a:P.v,u:'명',d:P,go:b=>W(b).set({v:'card',rows:rowsOf({...P,home:`${P.home} 단지`})}),
tips:[`1년에 관리해야 하는 건수를 먼저 구해요. ${cm(P.N)}세대의 ${P.r}%는 몇 대이고, ${P.m}개월에 한 번이면 1년에 몇 번일까요?`,`관리자 1명이 하루 ${P.h}시간, 일주일 ${P.d}일, 1년 ${P.y}주 동안 몇 대를 관리하는지 차례로 구해요.`,'두 수를 나눈 값이 소수라면 사람 수는 어떻게 해야 할까요?'],
win:`관리해야 하는 건수는 ${P.all}대, 한 사람은 1년에 ${P.cap}대예요. ${P.all}÷${P.cap}＝${P.all/P.cap}이므로 올림하여 ${P.v}명이에요.`,how:solve36(P).map((b,i)=>i===6?{...b,ask:ask(`${cm(P.all)}대를 한 명이 ${cm(P.cap)}대씩 맡아요. 필요한 사람은 몇 명일까요?`,P.v,'명','남는 일이 있으면 한 명이 더 있어야 해요.')}:b)}]};

/* ================================================ 3-8 단계 */
const L=b=>b.l();
const ENDS=head=>R(0,8).filter(b=>!head.includes(b)&&mid(head[head.length-1],b)===null);
const BOOK=(q)=>turns(q)===3,P1=paths(0,5,BOOK),P2=paths(1,5,BOOK);
const stageL=o=>b=>L(b).set({num:1,ro:1,...o});
const fanBeat=(head,t,f,a,extra={})=>({t,f,...extra,go:async(B,h)=>{h.clear();await L(B).fan(head,ENDS(head),h,head.length>1?`${nm(head)} 다음`:`${head[0]+1}번에서`);}});
const open2=(n,len)=>b=>L(b).set({num:1,max:len,title:`점 ${len}개`});
const g38={board:multi({l:lockBoard}),
idea:()=>[
{q:'패턴식 잠금 해제는 최소 4개의 점을 거쳐야만 활성화됩니다. 손가락으로 점을 이어 잠금을 풀어 보세요.',src:'책 122쪽',kind:'board',say:'점을 누른 채로 밀거나, 하나씩 눌러요.',go:b=>L(b).set({num:1,unlock:1,title:'패턴을 그려요'}),tips:['점 4개 이상을 이어 보세요.','첫 점을 누른 채 손가락을 떼지 않고 다음 점으로 밀어요.'],win:'9개의 점 중 일부를 이어 패턴을 만들었어요.',
how:[{t:'패턴은 점 9개 가운데 몇 개를 이어서 만들어요. 2개부터 만들 수 있어요.',f:'패턴: 점 2개 이상',go:(B,h)=>{h.clear();return L(B).one([0,1],h,'점 2개')}},{t:'잠금 해제에 쓰려면 점을 4개 이상 거쳐야 해요.',f:'잠금 해제: 점 4개 이상',go:(B,h)=>L(B).one([0,1,4,7],h,'점 4개')}]},
{q:'1번 점에서 3번 점까지 곧게 밀면 어떻게 될까요?',src:NEW,kind:'pick',picks:['가운데 2번 점도 함께 이어져요','2번 점은 건너뛰고 이어져요'],a:0,go:b=>L(b).set({num:1,title:'밀어 보세요'}),tips:['직접 1번에서 3번까지 밀어 보세요.','손가락이 지나가는 길에 어떤 점이 있나요?'],win:'휴대폰에서는 지나가는 길의 점이 저절로 이어져요. 선이 점을 건너뛰지 않아요.',
how:[{t:'1번에서 3번으로 가는 길 가운데에 2번이 있어요.',go:(B,h)=>{h.clear();L(B).view({lines:[],title:'1번에서 3번'})}},{t:'그래서 1번, 2번, 3번이 차례로 이어져요.',f:'1-3이 아니라 1-2-3',go:(B,h)=>L(B).one([0,1,2],h,'1-2-3')}]},
{q:'이 패턴에는 직각이 몇 개 있을까요?',src:NEW,kind:'num',a:2,u:'개',go:stageL({lines:[[0,1,4,7,8]]}),tips:['선이 꺾이는 곳을 하나씩 짚어 보세요.','곧게 지나가는 점은 직각이 아니에요.'],win:'2번과 8번에서 직각으로 꺾여요. 5번은 곧게 지나가요. 직각은 2개예요.',
how:[{t:'선을 따라가며 꺾이는 곳을 찾아요.',go:(B,h)=>{h.clear();return L(B).one([0,1,4,7,8],h,'1-2-5-8-9')}},{t:'2번에서 한 번, 8번에서 한 번 꺾여요.',f:'직각: 2번, 8번 → 2개',go:async(B,h)=>{h.clear();await h.ring(200,90,22,{c:'yellow'});await h.ring(200,210,22,{c:'yellow'})}}]},
{q:'1번에서 2번으로 이은 패턴과 2번에서 1번으로 이은 패턴은 같은 패턴일까요?',src:NEW,kind:'pick',picks:['서로 다른 패턴이에요','같은 패턴이에요'],a:0,go:stageL({}),tips:['잠금을 풀 때 어느 점을 먼저 누르는지 생각해 보세요.','책은 시작하는 점마다 나누어 세었어요.'],win:'잇는 순서가 다르면 다른 패턴이에요. 그래서 출발하는 점마다 나누어 세요.',
how:[{t:'1번에서 출발해 2번으로 가요.',f:'패턴: 1-2',go:(B,h)=>{h.clear();return L(B).one([0,1],h,'1번에서')}},{t:'2번에서 출발해 1번으로 가면 여는 순서가 달라요. 다른 패턴이에요.',f:'패턴: 2-1',go:(B,h)=>L(B).one([1,0],h,'2번에서')}]}],
hint:()=>[
{q:'점 2개를 연결하는 잠금 해제 패턴은 모두 몇 가지일까요?',src:'책 124쪽 Q1',kind:'num',a:56,u:'가지',go:open2(9,2),tips:['출발하는 점을 모서리, 변의 가운데, 한가운데로 나누어 세어 보세요.','1번에서 시작하면 선이 다른 점 위를 지나가지 않고 갈 수 있는 점은 몇 개일까요?'],win:'(4×5)＋(4×7)＋8＝56(가지)예요.',
how:[fanBeat([0],'1번에서 출발해요. 3번, 7번, 9번은 가는 길에 점이 있어서 바로 갈 수 없어요.','모서리 1번: 5가지',0,{ask:ask('1번에서 바로 갈 수 있는 점은 몇 개일까요?',5,'개','가는 길에 다른 점이 있으면 안 돼요.')}),
fanBeat([1],'변의 가운데 2번에서는 8번만 바로 갈 수 없어요.','가운데 2번: 7가지',0,{ask:ask('2번에서 바로 갈 수 있는 점은 몇 개일까요?',7,'개','8번으로 가는 길에는 5번이 있어요.')}),
{t:'한가운데 5번에서는 어느 점이든 바로 갈 수 있어요. 자리가 같은 점끼리 모아 모두 더해요.',f:['한가운데 5번: 8가지','(4×5)＋(4×7)＋8＝56(가지)'],ask:ask('1번 자리는 5가지, 2번 자리는 7가지, 5번은 8가지예요. 모두 몇 가지일까요?',56,'가지','4×5와 4×7과 8을 더해요.'),go:async(B,h)=>{h.clear();await L(B).fan([4],ENDS([4]),h,'5번에서')}}]},
{q:'점 3개를 연결하는 잠금 해제 패턴은 모두 몇 가지일까요?',sub:'덧붙인 조건: 두 점을 잇는 선은 다른 점 위를 지날 수 없습니다. 이미 지난 점이어도 마찬가지입니다.',src:'책 124쪽 Q2',kind:'num',a:304,u:'가지',go:open2(9,3),tips:['Q1의 경우에서 점 1개를 더 연결해요. 선은 다른 점 위를 건너뛰지 않게 세어요.','1번, 2번, 5번에서 시작하는 경우를 각각 구한 다음 곱해서 모아요.'],win:'(4×31)＋(4×35)＋40＝304(가지)예요. 선이 다른 점 위를 건너뛰지 않게 센 수예요.',
how:[fanBeat([0,1],'1번에서 2번으로 간 다음 점 하나를 더 이어요. 선은 점 위를 건너뛰지 않아요.','1-2 다음: 6가지',0,{ask:ask('1번, 2번 다음에 갈 수 있는 점은 몇 개일까요?',6,'개','2번에서 8번으로 가는 길에는 5번이 있어요.')}),
{t:'1-4는 6가지, 1-5는 7가지, 1-6은 6가지, 1-8은 6가지예요.',f:'1번: 6＋6＋7＋6＋6＝31',ask:ask('1번에서 시작하면 모두 몇 가지일까요? (1-2: 6, 1-4: 6, 1-5: 7, 1-6: 6, 1-8: 6)',31,'가지','다섯 수를 더해요.'),go:async(B,h)=>{h.clear();for(const m of[3,4,5,7]){await L(B).fan([0,m],ENDS([0,m]),h,`1-${m+1} 다음`);await h.wait(200)}}},
{t:'같은 방법으로 2번에서는 35가지, 5번에서는 40가지예요. 자리가 같은 점끼리 모아 더해요.',f:['2번: 4＋4＋6＋7＋6＋4＋4＝35','5번: 4＋6＋4＋6＋6＋4＋6＋4＝40','(4×31)＋(4×35)＋40＝304'],ask:ask('1번은 31, 2번은 35, 5번은 40가지예요. 모두 몇 가지일까요?',304,'가지','4×31과 4×35와 40을 더해요.',3),go:async(B,h)=>{h.clear();await L(B).fan([1,4],ENDS([1,4]),h,'2-5 다음');await h.wait(300);await L(B).fan([4,1],ENDS([4,1]),h,'5-2 다음')}}]}],
book:()=>[{q:'점 5개를 연결하여 잠금 해제 패턴을 만들려고 합니다. 선분이 4개, 직각이 3개 있는 잠금 해제 패턴을 모두 몇 가지 만들 수 있을까요?',sub:'덧붙인 조건: 두 점을 잇는 선은 다른 점 위를 지날 수 없습니다. 이미 지난 점이어도 마찬가지입니다.',src:'책 123쪽',bub:'각 점에서 가능한 경우의 수를 모두 찾아보세요.',kind:'num',a:40,u:'가지',go:b=>L(b).set({collect:1,len:5,turns:3}),
tips:['출발하는 점을 모서리, 변의 가운데, 한가운데로 나누어 그려 보세요.','1번에서 시작해 직각이 3번 생기게 꺾어 보세요. 판을 돌리면 다른 모서리에서도 같은 모양이 나와요.','한가운데 5번에서 시작해도 직각 3개가 만들어지는지 살펴보세요.'],win:'1, 3, 7, 9번에서 6가지씩, 2, 4, 6, 8번에서 4가지씩, 5번은 없어요. (4×6)＋(4×4)＝40(가지)예요.',
how:[{t:'모서리 1번에서 출발해요. 꺾을 때마다 직각이 되게 하나씩 그려요.',f:'선분 4개, 직각 3개',go:async(B,h)=>{h.clear();L(B).set({num:1,ro:1});await L(B).each(P1,h,'1번에서')}},
{t:'1번에서는 여섯 가지예요. 판을 돌리면 3번, 7번, 9번에서도 똑같이 그릴 수 있어요.',f:['1번: 6가지','모서리: 4×6＝24(가지)'],ask:ask('1번에서 6가지예요. 모서리 네 곳에서는 모두 몇 가지일까요?',24,'가지','네 곳에 6가지씩이에요.'),go:(B,h)=>L(B).spin(P1,h,'돌려 보기')},
{t:'이번에는 변의 가운데 2번에서 출발해요.',f:'2번에서 그리기',go:async(B,h)=>{h.clear();await L(B).each(P2,h,'2번에서')}},
{t:'2번에서 시작하는 것은 네 가지예요.',f:'2번: 4가지',ask:ask('2번에서 그린 패턴은 몇 가지였나요?',4,'가지','작은 그림을 세어 보세요.'),go:(B,h)=>L(B).view({lines:[P2[3]],thumbs:P2,title:'2번에서',cnt:'<b>4</b>'})},
{t:'4번, 6번, 8번도 돌리면 같으니 네 곳에 4가지씩이에요.',f:'변의 가운데: 4×4＝16(가지)',ask:ask('2, 4, 6, 8번에서는 모두 몇 가지일까요?',16,'가지','한 곳에 4가지씩이에요.'),go:(B,h)=>L(B).spin(P2,h,'돌려 보기')},
{t:'한가운데 5번에서는 꺾다 보면 곧게 가거나 막혀요. 직각 3개가 안 돼요.',f:'5번: 0가지',go:(B,h)=>{h.clear();return L(B).one([4,1,0,3,6],h,'직각 2개','<b>0</b>')}},
{t:'모서리에서 나온 수와 변의 가운데에서 나온 수를 더해요.',f:'24＋16＝40(가지)',ask:ask('모두 몇 가지일까요?',40,'가지','24와 16을 더해요.'),go:(B,h)=>L(B).view({title:'모두 더하기'})}]}],
hard:s=>{const l=s%2?2:1,p=deal('3-8',l,s),rule='가로나 세로로 바로 이웃한 점끼리만 잇고, 지난 점은 다시 지나지 않아요.',T=q=>turns(q)===p.r,list=a=>paths(a,p.k,T,true),base=[{t:`점 ${p.k}개를 차례로 이으면 선분이 몇 개 생기는지 먼저 살펴요.`,f:`선분: ${p.k}－1＝${p.k-1}(개)`,ask:ask(`점 ${p.k}개를 이으면 선분은 몇 개일까요?`,p.k-1,'개','점 사이를 세어요.'),go:(B,h)=>{h.clear();L(B).set({num:1,ro:1});return L(B).one(paths(l===1?p.a:0,p.k,()=>true,true)[0],h,`점 ${p.k}개`)}},{t:'직각은 선분과 선분이 만나는 곳에서만 생겨요. 양 끝점에는 생기지 않아요.',f:`꺾을 수 있는 곳: ${p.k-2}곳`,ask:ask('꺾을 수 있는 곳은 몇 곳일까요?',p.k-2,'곳','처음 점과 끝 점을 빼요.'),go:(B,h)=>L(B).view({title:`직각 ${p.r}개`})}],
how=l===1?[...base,{t:`${p.a+1}번에서 직각이 ${p.r}개가 되게 하나씩 그려요.`,f:`${p.a+1}번에서 그리기`,go:(B,h)=>{h.clear();return L(B).each(list(p.a),h,`${p.a+1}번에서`)}},{t:'그린 것을 세어요.',f:`모두 ${p.v}가지`,ask:ask('조건에 맞는 패턴은 몇 가지였나요?',p.v,'가지','작은 그림을 세어 보세요.'),go:(B,h)=>L(B).view({thumbs:list(p.a).slice(-8),title:'모두 세기',cnt:`<b>${p.v}</b>`})}]
:[base[0],...[[0,'모서리 1번',p.n[0]],[1,'변의 가운데 2번',p.n[1]],[4,'한가운데 5번',p.n[2]]].map(([a,name,n])=>({t:n?`${name}에서는 직각 ${p.r}개를 만들며 차례로 그려 보아요.`:`${name}에서는 조건에 맞게 그릴 수 없어요.`,f:`${a+1}번: ${n}가지`,ask:ask(`${a+1}번에서 시작하는 패턴은 몇 가지일까요? 판에 그려 세어 보아도 돼요.`,n,'가지','한 길씩 차례로 따라가 보세요.'),go:(B,h)=>{h.clear();if(!n)return L(B).view({lines:[],thumbs:[],title:`${a+1}번`,cnt:'<b>0</b>'});return L(B).each(list(a),h,`${a+1}번에서`)}})),{t:'같은 자리의 점은 수가 같아요. 모아서 곱하고 더해요.',f:`(4×${p.n[0]})＋(4×${p.n[1]})＋${p.n[2]}＝${p.v}`,ask:ask('어느 점에서 출발해도 되면 모두 몇 가지일까요?',p.v,'가지','모서리와 변의 가운데는 4곳씩이에요.'),go:(B,h)=>L(B).view({title:'모두 더하기'})}];
return[{q:`${l===1?`${p.a+1}번에서 출발합니다.`:'어느 점에서 출발해도 됩니다.'} 점 ${p.k}개를 이은 패턴 중에서 직각이 ${p.r?`${p.r}개인`:'없는'} 것은 모두 몇 가지일까요?`,sub:rule,src:NEW,kind:'num',a:p.v,u:'가지',d:{p,l},go:b=>L(b).set({num:1,adj:1,collect:1,len:p.k,turns:p.r,start:l===1?p.a:null}),tips:[l===1?`${p.a+1}번에서 갈 수 있는 점을 차례로 따라가 보세요.`:'모서리, 변의 가운데, 한가운데에서 각각 세어 보세요.','한 길을 끝까지 그린 다음 마지막 선만 바꾸어 보면 빠짐없이 찾을 수 있어요.'],win:l===1?`모두 ${p.v}가지예요. 판에 그려 하나씩 확인했어요.`:`(4×${p.n[0]})＋(4×${p.n[1]})＋${p.n[2]}＝${p.v}(가지)예요.`,how}]},
play:s=>{const r=R0(s*19+11);r();const I=(a,b)=>a+Math.floor(r()*(b-a+1));let a,k,t,list;for(;;){a=I(0,8);k=s%3?I(4,5):5;t=s%3?I(1,k-2):3;list=paths(a,k,q=>turns(q)===t,true);if(list.length>=3&&list.length<=8)break}
return[{q:`${a+1}번에서 출발해 점 ${k}개를 잇고 직각이 ${t}개인 패턴을 모두 찾아 그려 보세요.`,sub:'가로나 세로로 바로 이웃한 점끼리만 이어요.',src:NEW,kind:'board',say:'손가락으로 점을 밀어 이어요.',d:{a,k,t,n:list.length},go:b=>L(b).set({num:1,adj:1,collect:1,len:k,turns:t,start:a,need:list.length}),tips:[`먼저 ${a+1}번에서 갈 수 있는 점을 하나 정해 끝까지 가 보세요.`,'마지막 선을 바꾸어 보고, 그다음 앞의 선을 바꾸어 보세요.'],win:m=>`${list.length}가지를 모두 찾았어요. ${m?'끝까지 해냈어요.':'한 번도 틀리지 않았어요!'}`,star:m=>m===0,
how:[{t:'직각은 꺾이는 곳마다 하나씩 생겨요. 조건부터 살펴요.',f:`점 ${k}개, 직각 ${t}개`,ask:ask(`점 ${k}개를 이으면 선분은 몇 개일까요?`,k-1,'개','점 사이를 세어요.'),go:(B,h)=>{h.clear();return L(B).view({lines:[],thumbs:[],title:`직각 ${t}개`})}},{t:'갈 수 있는 길을 차례로 바꾸며 하나씩 그려요.',f:`${a+1}번에서 그리기`,go:(B,h)=>{h.clear();return L(B).each(list,h,`${a+1}번에서`)}},{t:`이렇게 ${list.length}가지예요. 이제 판에 직접 그려 보세요.`,f:`모두 ${list.length}가지`,go:(B,h)=>L(B).view({thumbs:list,title:'모두 찾기',cnt:`<b>${list.length}</b>`})}]}]}};

/* 미션 방의 새 문제: 점의 수와 직각의 수를 바꾼다. 이웃한 점끼리만 잇는 패턴을 모두 찾아 센다 */
const FIX38=[[4,2],[6,3],[6,4],[4,1],[6,2],[8,5],[8,4]];
function lockHow(k,r,[P1,P2,P5]){const a=P1.length,b=P2.length,c=P5.length,v=4*a+4*b+c,cond=`선분 ${k-1}개, 직각 ${r}개`,miss=c?null:paths(4,k,()=>true,true)[0];
return[{t:`모서리 1번에서 출발해요. 선분이 ${k-1}개, 직각이 ${r}개가 되게 하나씩 그려요.`,f:cond,go:async(B,h)=>{h.clear();L(B).set({num:1,ro:1});await L(B).each(P1,h,'1번에서')}},
{t:`1번에서는 ${a}가지예요. 판을 돌리면 3번, 7번, 9번에서도 똑같이 그릴 수 있어요.`,f:[`1번: ${a}가지`,`모서리: 4×${a}＝${4*a}(가지)`],ask:ask(`1번에서 ${a}가지예요. 모서리 네 곳에서는 모두 몇 가지일까요?`,4*a,'가지',`네 곳에 ${a}가지씩이에요.`),go:(B,h)=>L(B).spin(P1,h,'돌려 보기')},
{t:'이번에는 변의 가운데 2번에서 출발해요.',f:'2번에서 그리기',go:async(B,h)=>{h.clear();await L(B).each(P2,h,'2번에서')}},
{t:`2번에서 시작하는 것은 ${b}가지예요.`,f:`2번: ${b}가지`,ask:ask('2번에서 그린 패턴은 몇 가지였나요?',b,'가지','작은 그림을 세어 보세요.'),go:(B,h)=>L(B).view({lines:[P2[b-1]],thumbs:P2.slice(-8),title:'2번에서',cnt:`<b>${b}</b>`})},
{t:`4번, 6번, 8번도 돌리면 같으니 네 곳에 ${b}가지씩이에요.`,f:`변의 가운데: 4×${b}＝${4*b}(가지)`,ask:ask('2, 4, 6, 8번에서는 모두 몇 가지일까요?',4*b,'가지',`한 곳에 ${b}가지씩이에요.`),go:(B,h)=>L(B).spin(P2,h,'돌려 보기')},
c?{t:`한가운데 5번에서도 하나씩 그려요. ${c}가지가 나와요.`,f:`5번: ${c}가지`,go:async(B,h)=>{h.clear();await L(B).each(P5,h,'5번에서')}}
:{t:`한가운데 5번에서는 직각 ${r}개가 되는 길이 없어요. 이 길은 직각이 ${turns(miss)}개예요.`,f:'5번: 0가지',go:(B,h)=>{h.clear();return L(B).one(miss,h,`직각 ${turns(miss)}개`,'<b>0</b>')}},
{t:'모서리, 변의 가운데, 한가운데에서 나온 수를 모두 더해요.',f:c?`${4*a}＋${4*b}＋${c}＝${v}(가지)`:`${4*a}＋${4*b}＝${v}(가지)`,ask:ask(`모서리 ${4*a}가지, 변의 가운데 ${4*b}가지, 5번 ${c}가지예요. 모두 몇 가지일까요?`,v,'가지','세 수를 더해요.'),go:(B,h)=>L(B).view({title:'모두 더하기'})}]}
g38.twin=n=>{const[k,r]=FIX38[n%FIX38.length],ok=q=>turns(q)===r,P=[0,1,4].map(a=>paths(a,k,ok,true)),[a,b,c]=P.map(x=>x.length),v=4*a+4*b+c;
return[{q:`점 ${k}개를 연결하여 잠금 해제 패턴을 만들려고 합니다. 선분이 ${k-1}개, 직각이 ${r}개 있는 잠금 해제 패턴을 모두 몇 가지 만들 수 있을까요?`,sub:'가로나 세로로 바로 이웃한 점끼리만 잇고, 지난 점은 다시 지나지 않아요. 출발점이나 잇는 차례가 다르면 다른 패턴이에요.',src:NEW,bub:'각 점에서 가능한 경우의 수를 모두 찾아보세요.',kind:'num',a:v,u:'가지',d:{k,r},go:x=>L(x).set({num:1,adj:1,collect:1,len:k,turns:r,tight:1}),
tips:['출발하는 점을 모서리, 변의 가운데, 한가운데로 나누어 그려 보세요.',`1번에서 시작해 직각이 ${r}번 생기게 꺾어 보세요. 판을 돌리면 다른 모서리에서도 같은 모양이 나와요.`,`한가운데 5번에서 시작해도 직각 ${r}개가 만들어지는지 살펴보세요.`],
win:`1, 3, 7, 9번에서 ${a}가지씩, 2, 4, 6, 8번에서 ${b}가지씩, 5번은 ${c?c+'가지예요':'없어요'}. (4×${a})＋(4×${b})${c?'＋'+c:''}＝${v}(가지)예요.`,how:lockHow(k,r,P)}]};

/* ================================================ 3-9 단계 */
const P=b=>b.p();
const F3={f:[['1','2','3','4','5','6']]},BOOKCAR={nf:3,nb:4,f:123,L:'가',b:4567,digits:F3,range:{f:[100,699],b:[100,9999]}};
const car7={nf:2,nb:4,f:12,L:'가',b:3456,range:{f:[1,69],b:[1000,9999]}};
const CARTXT='일반 승용차는 01∼69, 승합차는 70∼79, 화물차는 80∼97, 특수차는 98∼99를 사용합니다.';
const carBeats=(n,letter,back)=>{const k=carKind(n),two=String(n).padStart(2,'0'),rg=['01∼69','70∼79','80∼97','98∼99'][k];return[{t:'차의 종류는 앞자리 숫자 두 개로 알 수 있어요.',f:CARS.map((c,i)=>`${c}: ${['01∼69','70∼79','80∼97','98∼99'][i]}`),go:(B,h)=>{h.clear();P(B).show({nf:2,nb:4,f:n,L:letter,b:back,lit:'f'})}},{t:`${josa(two,'은','는')} ${rg} 안에 있으니 ${CARS[k]}예요.`,f:`${two} → ${CARS[k]}`,ask:pk(`앞자리 ${two}의 차는 무엇일까요?`,CARS,k,'수가 어느 범위에 드는지 살펴요.'),go:(B,h)=>P(B).show({lit:'f',cap:CARS[k]})}]};
/* 앞자리 하나에 글자가 갈라지고, 글자마다 뒷자리가 이어진다 */
const product=(nf,nL,nb,o)=>{const one=nL*nb,all=nf*one,L=o.L;return[
{t:`앞자리 번호 하나를 정해 볼게요. 그 뒤에 올 수 있는 글자가 ${nL}가지로 갈라져요.`,f:`앞자리 하나에 글자 ${nL}개`,go:async(B,h)=>{h.clear();P(B).set({...o.car});await P(B).letters({L,front:o.front,k:nL},h)}},
{t:`글자 하나마다 뒷자리 ${cm(nb)}개가 또 이어져요.`,f:`${o.front} 하나: ${nL}×${nb}＝${one}`,ask:ask(`글자 ${nL}개에 뒷자리 ${cm(nb)}개씩이면 모두 몇 개일까요?`,one,'개',`${cm(nb)}개씩 ${nL}묶음이에요.`),go:(B,h)=>P(B).letters({L,front:o.front,k:nL,from:nL,tail:`글자마다<br><b>${cm(nb)}</b>개`},h)},
{t:`앞자리 번호는 ${cm(nf)}개이고, 번호마다 똑같이 갈라져요.`,f:`${nf}×${one}＝${cm(all)}`,ask:ask(`${cm(one)}개씩 ${cm(nf)}묶음이면 모두 몇 개일까요?`,all,'개','앞자리의 개수를 곱해요.',String(all).length),go:(B,h)=>P(B).letters({L,front:o.front,k:nL,from:nL,tail:`글자마다<br><b>${cm(nb)}</b>개`,foot:`<b>${cm(nf)}</b>×<b>${cm(one)}</b>`},h)}]};
/* 책의 차례: 앞자리, 글자, 뒷자리의 개수, 곱하기, 자릿수 세기 */
function plateHow({a,b,c,d,nL,L,car,front,letters}){const nf=b-a+1,nb=d-c+1,v=nf*nL*nb,len=String(v).length,four=x=>String(x).padStart(4,'0');return[
{t:`앞자리는 ${a}부터 ${b}까지 써요.`,f:`앞: ${b}－${a}＋1＝${nf}(개)`,ask:ask(`${a}부터 ${b}까지는 몇 개일까요?`,nf,'개','끝 수에서 첫 수를 빼고 1을 더해요.'),go:(B,h)=>{h.clear();P(B).set({...car});return P(B).run('f',a,b,h)}},
letters,
{t:`뒷자리는 ${four(c)}부터 ${four(d)}까지 써요.`,f:`뒤: ${d}－${c}＋1＝${nb}(개)`,ask:ask(`${four(c)}부터 ${four(d)}까지는 몇 개일까요?`,nb,'개',c<1000?`${josa(four(c),'은','는')} ${josa(c,'이에요','예요')}. 끝 수에서 빼고 1을 더해요.`:'끝 수에서 첫 수를 빼고 1을 더해요.'),go:(B,h)=>{h.clear();P(B).set({...car});return P(B).run('b',c,d,h)}},
...product(nf,nL,nb,{front,car,L}),
{t:'곱한 값의 숫자를 왼쪽부터 하나씩 세어요.',f:`${v} → ${len}자리 수`,ask:ask(`${josa(v,'은','는')} 몇 자리 수일까요?`,len,'자리','숫자를 하나씩 짚어 세어요.'),go:async(B,h)=>{const D=[...String(v)];for(let i=h.fast?len:1;i<=len;i++){await P(B).letters({L:D.slice(0,i),k:i,from:i,row:len,head:`${nf}×${nL}×${nb}`,foot:`<b>${i}</b>자리`},h);await h.wait(230)}}}]}
const g39={board:multi({p:plateBoard}),
idea:()=>[
{q:'우리나라 자동차 번호판의 앞자리 숫자 2개는 차량의 종류를 구분합니다. ‘85가 3456’ 번호판을 단 차는 어떤 차일까요?',sub:CARTXT,src:'책 126쪽',kind:'pick',picks:CARS,a:2,go:b=>P(b).set({...car7,f:85,range:null}),tips:['앞자리 두 숫자만 보면 돼요.','85가 어느 범위에 드는지 찾아보세요.'],win:'85는 80∼97 안에 있으니 화물차예요.',how:carBeats(85,'가',3456)},
{q:'일반 승용차의 가운데 한글 문자가 될 수 없는 글자는 어느 것일까요?',sub:'일반 승용차는 ‘가∼마, 거∼저, 고∼조, 구∼주’를 사용하고, 영업용 일반은 ‘바, 사, 아, 자’를 사용합니다.',src:'책 126쪽',kind:'pick',picks:['나','러','바','우'],a:2,go:b=>P(b).set({...car7,letters:ABC,spin:'L',range:null}),tips:['가운데 글자를 위아래로 돌려 보세요.','영업용에 쓰는 글자를 찾아보세요.'],win:'바는 영업용 일반 차에 쓰는 글자예요. 일반 승용차에는 쓰지 않아요.',
how:[{t:'일반 승용차의 글자는 네 묶음이에요. 가부터 마, 거부터 저, 고부터 조, 구부터 주예요.',f:'가∼마, 거∼저, 고∼조, 구∼주',go:(B,h)=>{h.clear();return P(B).letters({L:KO,k:32,head:'일반 승용차의 글자'},h,1600)}},{t:'바, 사, 아, 자는 영업용이라서 일반 승용차에는 없어요.',f:'바 → 영업용',go:(B,h)=>P(B).letters({L:['바','사','아','자'],k:4,head:'영업용의 글자'},h,600)}]},
{q:'앞자리는 1, 2, 3 가운데 하나, 가운데 글자는 가, 나 가운데 하나, 뒷자리는 1, 2 가운데 하나를 써요. 번호판은 모두 몇 개 만들 수 있을까요?',src:NEW,kind:'num',a:12,u:'개',go:b=>P(b).set({nf:1,nb:1,f:1,L:'가',b:1,letters:['가','나'],digits:{f:[['1','2','3']],b:[['1','2']]},spin:['f','L','b']}),tips:['앞자리를 1로 두고 만들 수 있는 것을 먼저 세어 보세요.','앞자리가 2일 때와 3일 때도 같은 수가 나와요.'],win:'3×2×2＝12(개)예요. 자리마다 고를 수 있는 가짓수를 곱해요.',
how:[{t:'앞자리를 1로 정하면 글자는 가와 나, 두 갈래예요.',f:'1 → 가, 나',go:(B,h)=>{h.clear();return P(B).letters({L:['가','나'],front:'1',k:2},h,500)}},{t:'갈래마다 뒷자리가 1과 2, 두 가지예요.',f:'2×2＝4(개)',ask:ask('앞자리가 1인 번호판은 몇 개일까요?',4,'개','글자 2갈래에 뒷자리 2가지씩이에요.'),go:(B,h)=>P(B).letters({L:['가','나'],front:'1',k:2,from:2,tail:'글자마다<br><b>2</b>개'},h)},{t:'앞자리 1, 2, 3이 모두 똑같으니 세 번 더해요.',f:'3×2×2＝12(개)',ask:ask('모두 몇 개일까요?',12,'개','4개씩 세 묶음이에요.'),go:(B,h)=>P(B).letters({L:['가','나'],front:'1',k:2,from:2,tail:'글자마다<br><b>2</b>개',foot:'<b>3</b>×<b>4</b>'},h)}]}],
hint:()=>[
{q:'7자리 자동차 번호판에서 일반 승용차의 앞자리 숫자 2개는 01∼69까지 사용합니다. 일반 승용차의 앞자리 수는 모두 몇 개일까요?',src:'책 128쪽 Q1',kind:'num',a:69,u:'개',go:b=>P(b).set({...car7,spin:['f']}),tips:['01, 02, 03으로 세기 시작해 끝 번호를 살펴보세요.','끝 수에서 첫 수를 빼고 1을 더해요.'],win:'69－1＋1＝69(개)예요.',
how:[{t:'앞자리를 01부터 69까지 차례로 돌려 볼게요.',f:'01, 02, …, 68, 69',go:(B,h)=>{h.clear();return P(B).run('f',1,69,h)}},{t:'끝 수에서 첫 수를 빼고, 첫 번호 하나를 다시 더해요.',f:'69－1＋1＝69(개)',ask:ask('69－1＋1은 얼마일까요?',69,'개','첫 번호도 세어야 해요.'),go:(B,h)=>P(B).show({lit:'f',cap:'01∼69'})}]},
{q:'7자리 자동차 번호판에서 일반 승용차의 가운데 한글 문자는 가∼마, 거∼저, 고∼조, 구∼주를 사용합니다. 일반 승용차의 가운데 한글 문자는 모두 몇 개일까요?',src:'책 128쪽 Q2',kind:'num',a:32,u:'개',go:b=>P(b).set({...car7,spin:['L']}),tips:['네 묶음을 하나씩 써 보세요.','가∼마는 5개예요. 거∼저, 고∼조, 구∼주는 몇 개씩일까요?'],win:'5＋9＋9＋9＝32(개)예요.',
how:[{t:'첫 묶음은 가, 나, 다, 라, 마예요.',f:'가∼마: 5개',go:(B,h)=>{h.clear();return P(B).letters({L:KO,k:5,head:'승용차의 글자'},h,600)}},{t:'거부터 저까지, 고부터 조까지, 구부터 주까지는 아홉 개씩이에요.',f:['거∼저: 9개','고∼조: 9개','구∼주: 9개'],ask:ask('거부터 저까지는 몇 글자일까요?',9,'개','거, 너, 더 순서로 세어요.'),go:(B,h)=>P(B).letters({L:KO,k:32,from:5,head:'승용차의 글자'},h,1600)},{t:'네 묶음을 모두 더해요.',f:'5＋9＋9＋9＝32(개)',ask:ask('모두 몇 글자일까요?',32,'개','5에 9를 세 번 더해요.'),go:(B,h)=>P(B).letters({L:KO,k:32,from:32,head:'승용차의 글자'},h)}]},
{q:'7자리 자동차 번호판에서 일반 승용차의 뒷자리 숫자 4개는 1000∼9999까지 사용합니다. 일반 승용차의 뒷자리 수는 모두 몇 개일까요?',src:'책 128쪽 Q3',kind:'num',a:9000,u:'개',go:b=>P(b).set({...car7,b:1000,spin:['b']}),tips:['1000, 1001, 1002로 세기 시작해요.','끝 수에서 첫 수를 빼고 1을 더해요.'],win:'9999－1000＋1＝9000(개)예요.',
how:[{t:'뒷자리를 1000부터 9999까지 돌려요.',f:'1000, 1001, …, 9999',go:(B,h)=>{h.clear();return P(B).run('b',1000,9999,h)}},{t:'1부터 세는 것과 달리 1000부터 시작해요. 1부터 999까지는 빠져요.',f:'빠지는 수: 1∼999',go:(B,h)=>P(B).show({lit:'b',cap:'1000∼9999'})},{t:'끝 수에서 첫 수를 빼고 1을 더해요.',f:'9999－1000＋1＝9000(개)',ask:ask('모두 몇 개일까요?',9000,'개','9999에서 1000을 빼고 1을 더해요.'),go:(B,h)=>P(B).show({lit:'b',cap:'1000∼9999'})}]},
{q:'7자리 자동차 번호판 중 일반 승용차에 사용할 수 있는 번호판은 모두 몇 개일까요?',src:'책 128쪽 Q4',kind:'num',a:19872000,u:'개',len:8,go:b=>P(b).set({...car7,spin:['f','L','b']}),tips:['앞자리, 가운데 글자, 뒷자리의 개수를 각각 떠올려 보세요.','앞자리 하나에 글자마다 뒷자리가 모두 붙어요. 세 개수를 곱해요.'],win:'69×32×9000＝19872000(개)예요.',how:product(69,32,9000,{front:'12',car:car7})}],
book:()=>[{q:'2019년 국토교통부는 일반 승용차 번호판의 앞자리 숫자를 두 자리에서 100∼699의 세 자리로 변경하고, 뒷자리 숫자를 0100∼9999로 변경하였습니다. 8자리 번호판 중 일반 승용차에 사용할 수 있는 번호판의 개수를 모두 구하면 몇 자리 수일까요?',src:'책 127쪽',kind:'num',a:9,u:'자리 수',go:b=>P(b).set({...BOOKCAR,spin:['f','L','b'],tight:1}),
tips:['앞자리 숫자 3개와 뒷자리 숫자 4개로 만들 수 있는 번호판 숫자를 조합을 모두 찾아보세요.','앞자리 100∼699는 몇 개인지, 뒷자리 0100∼9999는 몇 개인지 먼저 구해요.','가운데 글자는 가∼마, 거∼저, 고∼조, 구∼주를 써요.','세 개수를 곱한 값을 써 보고 숫자가 몇 개인지 세어요.'],win:'600×32×9900＝190080000이에요. 9자리 수예요.',
how:plateHow({a:100,b:699,c:100,d:9999,nL:32,car:BOOKCAR,front:'123',letters:{t:'가운데 글자는 전처럼 승용차의 글자를 써요.',f:'글자: 5＋9＋9＋9＝32(개)',ask:ask('승용차의 가운데 글자는 몇 개일까요?',32,'개','가∼마 5개, 나머지 세 묶음은 9개씩이에요.'),go:(B,h)=>{h.clear();return P(B).letters({L:KO,k:32,head:'가운데 글자'},h)}}})}],
hard:s=>{const p=deal('3-9',1,s),nf=p.b-p.a+1,nb=p.d-p.c+1,L=KO.slice(0,p.k),len=String(p.v).length,dig=s%2,car={nf:2,nb:3,f:p.a,L:'가',b:p.c,letters:L,range:{f:[p.a,p.b],b:[p.c,p.d]}};
return[{q:`새 번호판은 ‘${p.a}${p.k?'가':''} ${p.c}’처럼 만들어요. 앞자리는 ${p.a}∼${p.b}, 가운데 글자는 ${L.join(', ')}, 뒷자리는 ${p.c}∼${p.d}를 써요. ${dig?'만들 수 있는 번호판의 개수는 몇 자리 수일까요?':'번호판은 모두 몇 개 만들 수 있을까요?'}`,src:NEW,kind:'num',a:dig?len:p.v,u:dig?'자리 수':'개',len:dig?1:len,d:{p,dig},go:b=>P(b).set({...car,spin:['f','L','b']}),tips:['앞자리, 글자, 뒷자리의 개수를 각각 구해요.','끝 수에서 첫 수를 빼고 1을 더한 다음, 세 개수를 곱해요.'],win:`${nf}×${p.k}×${nb}＝${p.v}${dig?`이므로 ${len}자리 수예요.`:'(개)예요.'}`,
how:[{t:'앞자리가 몇 개인지부터 세어요.',f:`앞: ${p.b}－${p.a}＋1＝${nf}`,ask:ask(`${p.a}부터 ${p.b}까지는 몇 개일까요?`,nf,'개','끝 수에서 첫 수를 빼고 1을 더해요.'),go:(B,h)=>{h.clear();P(B).set(car);return P(B).run('f',p.a,p.b,h)}},{t:'뒷자리도 같은 방법으로 세어요.',f:`뒤: ${p.d}－${p.c}＋1＝${nb}`,ask:ask(`${p.c}부터 ${p.d}까지는 몇 개일까요?`,nb,'개','끝 수에서 첫 수를 빼고 1을 더해요.'),go:(B,h)=>{h.clear();P(B).set(car);return P(B).run('b',p.c,p.d,h)}},...product(nf,p.k,nb,{front:String(p.a),car,L}),...(dig?[{t:'곱한 값의 숫자가 몇 개인지 세어요.',f:`${p.v} → ${len}자리 수`,ask:ask(`${josa(p.v,'은','는')} 몇 자리 수일까요?`,len,'자리','숫자를 하나씩 짚어 세어요.'),go:(B,h)=>P(B).letters({L:[...String(p.v)],k:len,row:len,head:`${nf}×${p.k}×${nb}`},h)}]:[])]}]},
play:s=>{const r=R0(s*29+13);r();const I=(a,b)=>a+Math.floor(r()*(b-a+1)),RG=[[1,69],[70,79],[80,97],[98,99]];const k1=I(0,3),k2=(k1+I(1,3))%4;
const sortStep=(k,i)=>{const n=I(...RG[k]),letter=KO[I(0,31)],back=I(1000,9999);return{q:'이 번호판을 단 차는 어떤 차일까요?',sub:CARTXT,src:NEW,kind:'pick',picks:CARS,a:k,d:{n},go:b=>P(b).set({...car7,f:n,L:letter,b:back,range:null}),tips:['앞자리 두 숫자를 살펴보세요.','범위를 하나씩 견주어 보세요.'],win:`${josa(String(n).padStart(2,'0'),'은','는')} ${['01∼69','70∼79','80∼97','98∼99'][k]} 안에 있어요. ${CARS[k]}예요.`,how:carBeats(n,letter,back)}};
const k=I(0,2),sum=I(9,27),gi=I(0,3),grp=[KO.slice(0,5),KO.slice(5,14),KO.slice(14,23),KO.slice(23)][gi],gname=['가∼마','거∼저','고∼조','구∼주'][gi];
const want=v=>{if(carKind(v.f)!==k||v.f<1)return`앞자리 번호가 ${CARS[k]}의 번호가 아니에요.`;if(!grp.includes(v.L))return'가운데 글자가 조건의 묶음에 없어요.';if(v.b<1000)return'뒷자리는 1000부터 써요.';return[...v.bs].reduce((a,c)=>a+ +c,0)===sum?true:'뒷자리 네 숫자의 합이 달라요.'};
const answer=()=>{for(let b=1000;b<10000;b++)if([...String(b)].reduce((a,c)=>a+ +c,0)===sum)return{f:RG[k][0],L:grp[0],b}};
return[sortStep(k1,0),sortStep(k2,1),{q:`조건에 맞는 7자리 번호판을 만들어 보세요. ${CARS[k]}이고, 가운데 글자는 ${gname} 가운데 하나이고, 뒷자리 네 숫자의 합은 ${josa(sum,'이에요','예요')}.`,sub:CARTXT,src:NEW,kind:'board',say:'▲▼를 누르거나 숫자를 위아래로 밀어요.',d:{k,sum,gi},go:b=>P(b).set({nf:2,nb:4,f:0,L:'가',b:0,spin:['f','L','b'],check:want,answer}),tips:['앞자리 번호부터 조건에 맞게 맞춰요.','뒷자리는 큰 수 하나에서 시작해 1씩 올리고 내리며 합을 맞춰요.'],win:m=>`조건에 맞는 번호판이에요. 맞는 번호판은 이 밖에도 많아요. ${m?'':'한 번에 맞혔어요!'}`,star:m=>m===0,
how:[{t:'앞자리부터 맞춰요. 차의 종류에 맞는 범위에서 골라요.',f:`${CARS[k]}: ${['01∼69','70∼79','80∼97','98∼99'][k]}`,ask:ask(`${CARS[k]}에서 가장 작은 앞자리 번호는?`,RG[k][0],'',CARTXT),go:(B,h)=>{h.clear();P(B).set({nf:2,nb:4,f:0,L:'가',b:0});P(B).show({f:RG[k][0],lit:'f'})}},{t:'글자는 조건의 묶음에서 골라요.',f:`${gname} → ${grp[0]}`,go:(B,h)=>P(B).show({L:grp[0],lit:'L'})},{t:'뒷자리는 네 숫자를 더해 합이 맞게 골라요. 이 밖에도 여러 가지가 있어요.',f:`${[...String(answer().b)].join('＋')}＝${sum}`,go:(B,h)=>P(B).show({b:answer().b,lit:'b'})}]}]}};

/* 미션 방의 새 문제: 앞자리와 뒷자리의 범위, 글자 묶음을 바꾼다. 쓰는 묶음은 물음에 적는다 */
const GRP=[['가∼마',KO.slice(0,5)],['거∼저',KO.slice(5,14)],['고∼조',KO.slice(14,23)],['구∼주',KO.slice(23)]],CITY=['하늘시','바다시','숲속시','햇빛시','구름시','솔빛시'],
FIX39=[{a:100,b:499,g:[0,1,2],c:100,d:4999},{a:100,b:299,g:[0,1],c:100,d:1999},{a:200,b:999,g:[1,2,3],c:500,d:9999}];
function num39(n){if(n<3)return FIX39[n];const r=R0(n*613+7);r();const one=a=>a[Math.floor(r()*a.length)],key=p=>[p.a,p.b,p.g,p.c,p.d].join();
for(;;){const i=one([1,2,3,4,5]),p={a:i*100,b:i*100+one([2,3,4,5])*100-1,g:one([[0,1],[0,2],[0,1,2],[1,2,3],[0,1,3],[0,2,3]]),c:one([100,500,1000]),d:one([2999,3999,5999,6999,7999,8999,9999])};
if(p.b<=999&&!FIX39.some(x=>key(x)===key(p)))return p}}
g39.twin=n=>{const p=num39(n),{a,b,c,d}=p,L=p.g.flatMap(i=>GRP[i][1]),names=p.g.map(i=>GRP[i][0]).join(', '),sizes=p.g.map(i=>GRP[i][1].length),nf=b-a+1,nL=L.length,nb=d-c+1,v=nf*nL*nb,len=String(v).length,f=a+23,city=CITY[n%CITY.length],four=x=>String(x).padStart(4,'0');
const car={nf:3,nb:4,f,L:L[0],b:1234,letters:L,digits:{f:[span2(Math.floor(a/100),Math.floor(b/100)).map(String)]},range:{f:[a,b],b:[c,d]}};
return[{q:`${city}는 승용차 번호판의 앞자리 숫자를 ${a}∼${b}의 세 자리로, 뒷자리 숫자를 ${four(c)}∼${four(d)}로 정하였습니다. 가운데 글자는 ${names}를 씁니다. 8자리 번호판 중 승용차에 사용할 수 있는 번호판의 개수를 모두 구하면 몇 자리 수일까요?`,src:NEW,kind:'num',a:len,u:'자리 수',d:p,go:x=>P(x).set({...car,spin:['f','L','b'],tight:1}),
tips:[`앞자리 ${a}∼${b}는 몇 개인지, 뒷자리 ${four(c)}∼${four(d)}는 몇 개인지 먼저 구해요.`,`가운데 글자는 ${names}를 하나씩 써 보고 세어요.`,'세 개수를 곱한 값을 써 보고 숫자가 몇 개인지 세어요.'],
win:`${nf}×${nL}×${nb}＝${v}이에요. ${len}자리 수예요.`,
how:plateHow({a,b,c,d,nL,L,car,front:String(f),letters:{t:'가운데 글자는 문제에 적힌 묶음만 써요. 묶음마다 세어 더해요.',f:`글자: ${sizes.join('＋')}＝${nL}(개)`,ask:ask(`${names}의 글자는 모두 몇 개일까요?`,nL,'개','가∼마는 5개, 거∼저, 고∼조, 구∼주는 9개씩이에요.'),go:(B,h)=>{h.clear();return P(B).letters({L,k:nL,head:'가운데 글자'},h)}}})}]};

Object.assign(GAME,{'3-6':g36,'3-8':g38,'3-9':g39});
})();
