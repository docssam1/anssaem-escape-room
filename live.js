/* 마을과 방에서 스스로 걷고 뛰고 손을 흔드는 캐릭터. 배경 그림(room/*.webp)에는 캐릭터가 없고, 여기서 같은 카메라로 그 위에 그린다.
   팔다리 조각은 첫 화면과 같다(hero/*.webp, hero.js의 PART). 앞에 놓인 물건은 room/room-N-f.webp로 다시 덮는다. */
(()=>{
const IM={},img=n=>IM[n]||(IM[n]=(()=>{const i=new Image();i.decoding='async';i.src='hero/'+n+'.webp';return i})()),got=i=>i.complete&&i.naturalWidth;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a);
/* 카메라: 자리, 바라보는 곳, 화각 (characters/scenes.html의 cam2, camT와 같다) */
const CAM={room:[2.95,9.1,2.02,-2,36],town:[6.4,16.2,1.55,-1.6,33]};
/* 설 수 있는 자리: 방은 문 앞, 마을은 광장 */
const ZONE={room:{ok:(x,z)=>[clamp(x,-1.25,1.8),clamp(z,-2.75,-2.15)],r:1.12},town:{ok:(x,z)=>{z=clamp(z,.1,3.9);const w=4.9*Math.sqrt(Math.max(.05,1-((z-1.9)/3)**2));return[clamp(x,-w,w),z]},r:1.5}};
const TOWN=[['key',0,2.7,.3,0,5.2],['times',-2.6,.1,.23,-4.22,-1.4],['plus',1.35,0,.23,0,-1.9],['eq',2.75,.5,.23,4.22,-1.4],['minus',-4.3,.9,.22,-8.26,.2],['div',4.3,.9,.22,8.26,.2]];
const sh=document.createElement('canvas');sh.width=256;sh.height=64;{const c=sh.getContext('2d'),g=c.createRadialGradient(0,0,4,0,0,124);g.addColorStop(0,'rgba(24,18,20,.55)');g.addColorStop(.5,'rgba(24,18,20,.25)');g.addColorStop(1,'rgba(24,18,20,0)');c.translate(128,32);c.scale(1,.25);c.fillStyle=g;c.fillRect(-128,-128,256,256)}
/* 고개 돌려 볼 물건, 말하는 친구 */
let L=null;
/* 움직이는 물건(movers.js): 배경에서 오려 낸 조각을 제자리에 얹고, 때때로 또는 가리킬 때 움직인다 */
const mv=(n,f)=>{const Q=window.MOVERS&&MOVERS[n];return Q?Q.l.filter(q=>q[3]===f).map(q=>`<i class="mv mv-${q[2]}${q[5]?' mv-s':''}" data-m="${q[1]}" data-g="${q[4]}" style="left:${q[6]}%;top:${q[7]}%;width:${q[8]}%;height:${q[9]}%"><u style="background-image:url(room/${n}-m.webp);background-size:${q[10]}% ${q[13]}%;background-position:${q[11]}% ${q[12]}%"></u></i>`).join(''):''};
window.liveLayers=n=>{const Q=window.MOVERS&&MOVERS[n],f=Q&&Q.f;return `<div class="mvs" aria-hidden="true">${mv(n,0)}</div><canvas class="livecv" aria-hidden="true"></canvas>${f?`<img class="livef" src="room/${n}-f.webp" alt="" style="left:${f[0]}%;top:${f[1]}%;width:${f[2]}%;height:${f[3]}%">`:''}<div class="mvs" aria-hidden="true">${mv(n,1)}</div><div class="lwho"></div>`};
/* 문 여는 장면의 배경: 물건을 다 올린 방 그림 한 장(2000×1700, 위로 480 더 보인다) */
window.roomPic=(id,done)=>{const n='room-'+id,c=document.createElement('canvas');c.width=2000;c.height=1700;const x=c.getContext('2d'),g=u=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src='room/'+n+u+'.webp'});x.fillStyle='#cfc6b8';x.fillRect(0,0,2000,1700);Promise.all([g('-t'),g('-m')]).then(([b,m])=>{if(b)x.drawImage(b,0,0,2000,1700);const Q=window.MOVERS&&MOVERS[n];if(m&&Q)Q.l.forEach(q=>{const w=Math.round(q[8]*20),h=Math.round(q[9]*10);x.drawImage(m,Math.round(q[11]/100*(m.width-w)),Math.round(q[12]/100*(m.height-h)),w,h,q[6]*20,q[7]*10+480,w,h)});done()});return c};
const play=(e,d=0)=>{if(e.dataset.on)return;e.dataset.on=1;e.style.setProperty('--d',d+'ms');e.classList.add('on');const u=e.firstElementChild,f=()=>{u.removeEventListener('animationend',f);e.classList.remove('on');delete e.dataset.on};u.addEventListener('animationend',f)};
const playSet=L=>L.forEach((e,i)=>play(e,i*85));
window.liveOff=()=>{if(L){L.on=false;L=null}};
window.live=(kind,id)=>{liveOff();const photo=$('.photo'),cv=$('.livecv'),btns=$('.lwho');if(!photo||!cv||!window.HERO)return;const PART=HERO.PART,x=cv.getContext('2d'),still=calm(),Z=ZONE[kind],me=L={on:true};
const C=CAM[kind],TH=Math.atan((C[0]-C[2])/(C[1]-C[3])),CT=Math.cos(TH),ST=Math.sin(TH),F=1/Math.tan(C[4]*Math.PI/360);let W=0,H=0,dpr=1,ptr=null,ptrT=-9e9,look=null,talkK=null,talkT=0;
const pj=(X,Y,z)=>{const dy=Y-C[0],dz=z-C[1],d=-dy*ST-dz*CT,v=dy*CT-dz*ST,k=F/d*H/2;return[W/2+X*k,H/2-v*k,k]};
const size=()=>{const w=photo.offsetWidth,h=photo.offsetHeight;if(w===W&&h===H)return;W=w;H=h;dpr=Math.min(2,devicePixelRatio||1);cv.width=Math.round(W*dpr);cv.height=Math.round(H*1.3*dpr)};size();
const who=kind==='town'?TOWN:[[ROOMS_WHO(id),1.35,-2.2,.31,1.35,-2.2],['key',-.55,-2.3,.27,-.55,-2.3]];
const A=who.map(([k,X,z,sc,fx,fz],i)=>({k,i,hx:X,hz:z,x:still?X:fx,z:still?z:fz,tx:X,tz:z,sc,y:0,vy:0,ph:rnd(0,6),al:0,ar:0,hr:0,lean:0,sq:0,lx:0,ly:0,bl:rnd(1,4),smile:0,mv:0,go:.2,dir:1,mode:'wait',at:still?0:kind==='town'?.15+i*.17:.12+i*.42,until:0,fall:kind==='room'}));
const im=(n,b,ox=0,oy=0)=>{const i=img(n);if(got(i))x.drawImage(i,b[0]+ox,b[1]+oy,b[2],b[3])},turnAt=(p,a,f)=>{x.save();x.translate(p[0],p[1]);x.rotate(a);x.translate(-p[0],-p[1]);f();x.restore()};
const bot=(o,t)=>{const P=PART[o.k],w=5.7*o.sc,[sx,sy,k]=pj(o.x,kind==='town'?.04:0,o.z),u=k*w,air=clamp(o.y/2.4,0,1),pop=o.pop===undefined?1:o.pop;x.globalAlpha=1-air*.75;x.drawImage(sh,sx-u*.34*(1-air*.4),sy-u*.07,u*.68*(1-air*.4),u*.14);x.globalAlpha=1;
const s=Math.sin(o.ph),c=Math.cos(o.ph),m=o.mv,bob=Math.abs(c)*.022*m,br=Math.sin(t*1.9+o.i)*.004;
x.save();x.translate(sx,sy-o.y*k);x.rotate(o.lean+s*.05*m);x.scale(u*(1+o.sq*.5)*pop,u*(1-o.sq)*pop);x.translate(-.4914,-1.3069);
for(const[side,fx]of[[-1,0],[1,.2018]]){const q=side*s;im('footL',PART.footL,fx+m*c*side*.018*o.dir,-m*Math.max(0,q)*.05+(o.y>.05?.03:0)+(fx?.0045:0))}
x.translate(0,-bob-br);const back=[],front=[];(o.al>.55?front:back).push(()=>turnAt(P.sh[0],o.al,()=>im(o.k+'-armL',P.armL)));(o.ar>.55?front:back).push(()=>turnAt(P.sh[1],-o.ar,()=>im(o.k+'-armR',P.armR)));
back.forEach(f=>f());im(o.k+'-body',P.body);
turnAt(P.neck,o.hr,()=>{x.translate(o.lx*.006,-bob*.5+o.ly*.004);im(o.k+'-head',P.head);const cl=o.bl<.13?Math.abs(o.bl-.065)/.065:1;for(const e of P.eye){const ex=e[0]+o.lx*.008,ey=e[1]+o.ly*.004;if(o.smile){im('smile',PART.smile,ex,ey);continue}x.save();x.translate(ex,ey);x.scale(1,Math.max(.08,cl));im('eye',PART.eye);im('pupil',PART.pupil,o.lx*.024,o.ly*.03);x.restore()}});
front.forEach(f=>f());x.restore();o.box=[sx-u*.4,sy-o.y*k-u*1.24,u*.8,u*1.25];o.head=[sx,sy-u*.8]};
const draw=t=>{x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H*1.3);x.imageSmoothingQuality='high';A.filter(o=>o.mode!=='wait').sort((a,b)=>a.z-b.z).forEach(o=>bot(o,t))};
const say=(o)=>{const f=o.k==='key'&&kind==='room'?null:FRIENDS[o.k];if(o.k==='key'&&kind==='room'){$('.exit')&&$('.exit').click();return}const m={times:ROOMS[0],plus:ROOMS[1],eq:ROOMS[2],minus:EXTRA[4],div:EXTRA[5]}[o.k],s=m?m.say:$('#say').dataset.t||'어느 집 문을 열어 볼까? 책의 방은 가운데 세 집이야.';const p=$('#say');if(p){p.dataset.t=p.dataset.t||(o.k==='key'?s:'');p.innerHTML=`<b>${f.n}</b> ${s}`}speak(s,o.k);talkK=o.k;talkT=performance.now()/1e3+3.4};
const free=o=>{let best=-1,q=[o.x,o.z];for(let i=0;i<7;i++){const p=Z.ok(kind==='town'?rnd(-4.9,4.9):rnd(-1.25,1.8),kind==='town'?rnd(.1,3.9):rnd(-2.75,-2.15)),d=Math.min(...A.filter(a=>a!==o).map(a=>Math.hypot(a.tx-p[0],(a.tz-p[1])*1.3)));if(d>best){best=d;q=p}}return q};
const think=(o,t)=>{const r=Math.random(),p=A.filter(a=>a!==o&&a.mode==='idle').sort((a,b)=>Math.hypot(a.x-o.x,a.z-o.z)-Math.hypot(b.x-o.x,b.z-o.z))[0];
if(r<.42){[o.tx,o.tz]=free(o);o.mode='walk';o.until=t+6}else if(r<.55){o.mode='wave';o.until=t+rnd(1.5,2.4)}else if(r<.69){o.mode='dance';o.until=t+rnd(2.2,3.4);if(p&&Math.random()<.6){p.mode='dance';p.until=o.until}}else if(r<.79){o.mode='jump';o.until=t+rnd(1,1.7)}else if(r<.9&&p){o.mode=p.mode='chat';o.pal=p;p.pal=o;o.until=p.until=t+rnd(2.2,3.6)}else{o.mode='idle';o.until=t+rnd(.8,2)}};
/* 방에서 둘이 자리를 바꿀 때 겹치지 않게 앞뒤로 비킨다 */
const apart=dt=>{for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j];if(a.mode==='wait'||b.mode==='wait'||a.fall||b.fall||a.out||b.out)continue;const dx=b.x-a.x,dz=(b.z-a.z)*1.3,d=Math.hypot(dx,dz);if(d>=Z.r)continue;const m=(Z.r-d)*Math.min(1,dt*4)*.5,ux=d>.01?dx/d:1,uz=d>.01?dz/d:0;[a.x,a.z]=Z.ok(a.x-ux*m,a.z-uz*m);[b.x,b.z]=Z.ok(b.x+ux*m,b.z+uz*m)}};
const step=(o,dt,t)=>{if(o.mode==='wait'){if(t<o.at)return;if(o.fall){o.y=4.6;o.vy=-1;o.mode='fall'}else{o.mode='out';o.out=1;o.vy=3.4;o.pop=.2;snd('hop')}o.until=t+9}
if(o.pop!==undefined){o.pop=Math.min(1,o.pop+dt*4);if(o.pop===1)delete o.pop}
o.bl-=dt;if(o.bl<0)o.bl=rnd(2,5.5);const sp_=o.k===talkK&&t<talkT;
if(o.y>0||o.vy>0){o.y+=o.vy*dt;o.vy-=12*dt;if(o.y<=0){const v=-o.vy;o.y=0;o.vy=v>5?v*.36:0;o.sq=Math.min(.24,v*.03);if(o.fall){if(v>5)snd('hop');if(!o.vy){o.fall=false;o.mode='wave';o.until=t+1.7}}}}
if(!o.fall&&!o.out&&t>o.until&&!sp_)think(o,t);o.sq+=(0-o.sq)*Math.min(1,dt*9);
let mv=0,dx=0;if(o.mode==='walk'||o.out){dx=o.tx-o.x;const dz=o.tz-o.z,d=Math.hypot(dx,dz);if(d>.05){const s=Math.min(d,(o.out?3.6:kind==='town'?1.35:.95)*o.go*dt);o.x+=dx/d*s;o.z+=dz/d*s;mv=1;o.dir=dx<0?-1:1}else if(o.out){o.out=0;o.mode='wave';o.until=t+rnd(1.2,2.2)}else if(o.mode==='walk'){o.mode='idle';o.until=t+rnd(.5,1.6)}o.go=Math.min(1,o.go+dt*3)}else o.go=.2;
o.mv+=(mv-o.mv)*Math.min(1,dt*10);o.ph+=dt*(o.out?15:10)*mv;
let al=.05+Math.sin(t*1.9+o.i)*.05,ar=al,hr=Math.sin(t*.9+o.i*2)*.02,ln=0,sm=0,lk=null;
if(o.mv>.3){al=.25+Math.sin(o.ph)*.3;ar=.25-Math.sin(o.ph)*.3;hr=-Math.sin(o.ph)*.03;ln=clamp(dx,-1,1)*.05;lk=[o.dir*.9,.1]}
if(o.fall){al=1.2+Math.sin(t*22)*.15;ar=1.2-Math.sin(t*22)*.15;sm=1}
else if(sp_){ar=o.k==='key'?.5+Math.sin(t*4)*.14:.95+Math.sin(t*7)*.24;al=.2+Math.sin(t*3.2)*.18;hr=Math.sin(t*3.4)*.045;if(o.y<=0&&Math.sin(t*2.6+o.i)>.99)o.vy=1.8}
else if(o.mode==='wave'){ar=o.k==='key'?.55+Math.sin(t*9)*.2:1+Math.sin(t*9)*.27;hr=.05;sm=1}else if(o.mode==='dance'){const b=Math.sin(t*6.6);al=.65+b*.5;ar=.65-b*.5;ln=b*.09;hr=-b*.07;sm=1;if(o.y<=0&&Math.abs(b)>.97)o.vy=1.35}
else if(o.mode==='jump'){al=ar=o.y>.05?1.1:.2;sm=1;if(o.y<=0)o.vy=rnd(2.4,3.3)}else if(o.mode==='chat'&&o.pal){lk=[Math.sign(o.pal.x-o.x)*.95,0];hr=lk[0]*.05;const b=Math.sin(t*4+(o.i>o.pal.i?Math.PI:0));ar=b>0?.75+b*.2:.1;al=.15}
/* 고르려는 물건이나 집을 쳐다보고 그쪽 팔로 가리킨다 */
const eye=look||(ptr&&t*1e3-ptrT<4e3?ptr:null);if(eye&&o.head&&!o.fall&&!(o.mv>.3)){const ex=eye[0]-o.head[0],ey=eye[1]-o.head[1],d=Math.hypot(ex,ey)||1,g=Math.min(1,d/90);lk=[ex/d*g,ey/d*g];if(look){if(ex<0)al=.95+Math.sin(t*6)*.08;else ar=.95+Math.sin(t*6)*.08}}
if(!lk)lk=[Math.sin(t*.7+o.i*1.7)*.55,Math.sin(t*.5+o.i)*.25];
const e=Math.min(1,dt*11);o.al+=(al-o.al)*e;o.ar+=(ar-o.ar)*e;o.hr+=(hr+lk[0]*.03-o.hr)*e;o.lean+=(ln-o.lean)*e;o.lx+=(lk[0]-o.lx)*e;o.ly+=(lk[1]-o.ly)*e;o.smile=sm};
/* 캐릭터를 누르면 뛰면서 말한다 */
btns.replaceChildren(...A.map(o=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',FRIENDS[o.k].n+', 말 듣기');b.onclick=()=>{if(!o.fall&&!o.out&&o.y<=0){o.vy=3.2;snd('hop')}say(o)};o.btn=b;return b}));
const spots=()=>A.forEach(o=>{if(!o.box)return;const[l,t,w,h]=o.box;o.btn.style.cssText=`left:${(l/W*100).toFixed(2)}%;top:${(t/H*100).toFixed(2)}%;width:${(w/W*100).toFixed(2)}%;height:${(h/H*100).toFixed(2)}%;z-index:${Math.round((o.z+9)*10)}`});
const toMe=e=>{const r=photo.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]};
photo.addEventListener('pointermove',e=>{ptr=toMe(e);ptrT=performance.now()});$$('.thing,.spot',photo).forEach(a=>{const f=()=>{look=[a.offsetLeft+a.offsetWidth/2,a.offsetTop+a.offsetHeight/2]},g=()=>{look=null};a.addEventListener('pointerenter',f);a.addEventListener('focus',f);a.addEventListener('pointerleave',g);a.addEventListener('blur',g)});
const mvs=$$('.mv',photo),sets=[...new Map(mvs.filter(e=>!e.classList.contains('mv-drift')).map((e,i)=>[e.dataset.g!=='0'?e.dataset.g:'i'+i,0])).keys()].map(g=>mvs.filter((e,i)=>e.dataset.g===g||g==='i'+mvs.filter(e=>!e.classList.contains('mv-drift')).indexOf(e)));
const ofLink=a=>{const h=a.getAttribute('href')||'',m=(h.match(/^#mission-\d+-(\d+)$/)||[])[1];return mvs.filter(e=>e.dataset.m!=='0'&&(e.dataset.m===(a.dataset.i||m)||'#'+e.dataset.m===h))};
if(!still)$$('.thing,.spot',photo).forEach(a=>a.addEventListener('pointerenter',()=>playSet(ofLink(a))));
if(still){A.forEach(o=>o.mode='idle');const f=()=>{if(!me.on||!photo.isConnected)return;size();draw(0);spots()};const n=new Set;A.forEach(o=>['head','body','armL','armR'].forEach(p=>n.add(o.k+'-'+p)));['footL','eye','pupil','smile'].forEach(p=>n.add(p));Promise.all([...n].map(k=>img(k).decode().catch(()=>{}))).then(f);new ResizeObserver(f).observe(photo);return}
let T=0,last=performance.now(),slow=0,next=.5,bag=[];const loop=now=>{if(!me.on||!photo.isConnected)return;requestAnimationFrame(loop);if(document.hidden){last=now;return}const dt=Math.min(.05,(now-last)/1e3);last=now;T+=dt;size();A.forEach(o=>step(o,dt,T));apart(dt);draw(T);if(T>next&&sets.length){if(!bag.length)bag=sets.slice().sort(()=>Math.random()-.5);playSet(bag.pop());next=T+rnd(.35,.95)}if(++slow%4===0)spots()};requestAnimationFrame(loop)};
const ROOMS_WHO=id=>(id>3?EXTRA[id]:ROOMS[id-1]).who;
})();
