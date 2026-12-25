/* design/mini-src/build.py가 만든 파일. 고칠 때는 mini-src/의 원본을 고친다 */
import {character} from './kit.js';
/* 미니게임이 함께 쓰는 3D 놀이판 부품. 카메라 맞추기, 재료, 쌓기나무, 나무판, 누르기, 그림 위 손글씨.
   좌표: x 오른쪽, y 위, z 앞(보는 사람 쪽). 쌓기나무 한 개가 1. */
import * as T from 'three';import {RoundedBoxGeometry as RB} from 'three/addons/geometries/RoundedBoxGeometry.js';import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {stage,woodGrain,woodFace,bounce,ease,calm} from './world.js';
export {T,RB,bounce,ease,calm};
export const snd=k=>window.snd&&window.snd(k);
export const RED='#e8412f',BLUE='#1f8fe0',YEL='#ffc81f',GRN='#2fae66',PUR='#8456d8',ORG='#ff8a2b';
/* ---------- 재료: 한 번 만들어 나누어 쓴다 ---------- */
const memo=f=>{const m={};return(...a)=>{const k=a.join('|');return m[k]||(m[k]=f(...a))}};
const faceTex=memo((k,e)=>woodFace(k,e)),grain=memo((k,r)=>woodGrain(k,r));
/* 놀이판이 닫힐 때 stage.dispose()는 geometry만 버린다. 여기 재료와 그림은 계속 다시 쓴다 */
export const woods=memo(c=>[0,1,2,3].map(k=>{const M=(t,o)=>new T.MeshStandardMaterial({color:c,map:t,bumpMap:t,bumpScale:1.2,metalness:.012,...o}),l=M(faceTex(k),{roughness:.56}),e=M(faceTex(k,1),{roughness:.68});return[e,e,l,l,l,l]}));
export const plastic=memo((c,r=.32)=>new T.MeshPhysicalMaterial({color:c,roughness:r,clearcoat:.8,clearcoatRoughness:.16}));
export const paper=memo(c=>new T.MeshStandardMaterial({color:c,roughness:.93,side:T.DoubleSide}));
export const metal=memo(c=>new T.MeshStandardMaterial({color:c,metalness:.75,roughness:.3}));
export const glass=memo((c,o=.2)=>new T.MeshPhysicalMaterial({color:c,roughness:.08,transparent:true,opacity:o,depthWrite:false,clearcoat:1}));
const board=memo((c,k,r,o)=>new T.MeshStandardMaterial({color:c,map:grain(k,r),bumpMap:grain(k,r),bumpScale:+o,roughness:.6}));
/* ---------- 글자가 있는 얇은 판 ---------- */
export function ink(t,{w=1,h=w,color='#15191d',bg='',font='900',fam='"Pretendard Variable",sans-serif',size=.62,round=.2,line=''}={}){const c=document.createElement('canvas'),R=256/Math.max(w,h);c.width=w*R;c.height=h*R;const q=c.getContext('2d');if(bg||line){q.beginPath();q.roundRect(6,6,c.width-12,c.height-12,round*R);if(bg){q.fillStyle=bg;q.fill()}if(line){q.strokeStyle=line;q.lineWidth=9;q.stroke()}}
q.fillStyle=color;q.textAlign='center';q.textBaseline='middle';let s=size*h*R;q.font=`${font} ${s}px ${fam}`;const m=q.measureText(t).width;if(m>c.width*.86){s*=c.width*.86/m;q.font=`${font} ${s}px ${fam}`}q.fillText(t,c.width/2,c.height/2+s*.06);const x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;x.anisotropy=8;
return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:x,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,toneMapped:false}))}
/* ---------- 놀이판이 놓이는 천: 보풀과 짜임이 보이는 두꺼운 펠트. 멀어지면 벽 빛으로 녹아든다 ---------- */
const FELT={cube:'#c4dcea',shape:'#e3d3e6',num:'#cbe3da',way:'#d9e2c2','q-light':'#4a5270','q-roll':'#cfe2d2'};
const weave=memo(()=>{const c=document.createElement('canvas');c.width=c.height=512;const q=c.getContext('2d');q.fillStyle='#e9e9e9';q.fillRect(0,0,512,512);let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;q.lineCap='round';
for(let i=0;i<9000;i++){const x=r()*512,y=r()*512,a=r()*6.28,l=6+r()*14,v=r()<.5?255:165;q.strokeStyle=`rgba(${v},${v},${v},${.04+r()*.09})`;q.lineWidth=.7+r()*1.3;for(const[dx,dy]of[[0,0],[x<20?512:x>492?-512:0,y<20?512:y>492?-512:0]]){q.beginPath();q.moveTo(x+dx,y+dy);q.quadraticCurveTo(x+dx+Math.cos(a)*l*.5+(r()-.5)*7,y+dy+Math.sin(a)*l*.5+(r()-.5)*7,x+dx+Math.cos(a)*l,y+dy+Math.sin(a)*l);q.stroke()}}
const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(26,26);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t});
const fade=memo(()=>{const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d'),g=q.createRadialGradient(128,128,40,128,128,127);g.addColorStop(0,'#fff');g.addColorStop(.55,'#ccc');g.addColorStop(1,'#000');q.fillStyle=g;q.fillRect(0,0,256,256);return new T.CanvasTexture(c)});
const felt=memo(c=>new T.MeshStandardMaterial({color:c,map:weave(),bumpMap:weave(),bumpScale:.8,alphaMap:fade(),transparent:true,roughness:1,metalness:0}));
/* ---------- 놀이판 ----------  desk(el,{theta,phi,orbit,rim}) */
export function desk(el,o={}){
el.innerHTML='<div class="gl3"></div><div class="mnl" aria-hidden="true"></div><div class="aims"></div><div class="tools"></div>';
const id0=el.closest('[data-m]')?.dataset.m;const box=el.children[0],over=el.children[1],aims=el.children[2],bar=el.children[3],S=stage(box,{fov:o.fov||28}),{s,cam,tween,wake}=S,root=new T.Group();s.add(root);
const ground=new T.Mesh(new T.PlaneGeometry(80,80),felt(o.felt||FELT[id0]||FELT[(window.MINI&&MINI[id0]||{}).z]||FELT.cube));ground.rotation.x=-Math.PI/2;ground.position.y=o.ground??-.28;ground.receiveShadow=true;s.add(ground);
const ctl=new OrbitControls(cam,S.r.domElement);ctl.enablePan=ctl.enableZoom=false;ctl.enableDamping=true;ctl.minPolarAngle=.05;ctl.maxPolarAngle=1.5;ctl.enabled=o.orbit!==false;ctl.addEventListener('change',()=>wake(400));S.extra.push(()=>ctl.enabled&&ctl.update());
const api={T,S,s,cam,root,ctl,tween,wake,aims,bar,el,over,box:new T.Box3(new T.Vector3(-2,0,-2),new T.Vector3(2,2,2)),view:[o.theta??.785,o.phi??.955],pad:o.pad??[.06,.06,.06,.06],onTap:null,closed:false};
const wait=ms=>new Promise(r=>setTimeout(r,calm()?Math.min(ms,30):ms));api.wait=wait;
/* 상자의 여덟 꼭짓점이 모두 화면 안에 들어오는 가장 가까운 거리. pad=[위,오른쪽,아래,왼쪽] 비워 둘 비율 */
const pts=()=>{const{min:a,max:b}=api.box;return[0,1,2,3,4,5,6,7].map(i=>new T.Vector3(i&1?b.x:a.x,i&2?b.y:a.y,i&4?b.z:a.z))};
const aim=(th,ph)=>{const c=api.box.getCenter(new T.Vector3()),P=pts(),p=api.pad,dir=new T.Vector3().setFromSphericalCoords(1,ph,th),keep=cam.position.clone(),q=cam.quaternion.clone(),L=-1+2*p[3],R=1-2*p[1],B=-1+2*p[2],U=1-2*p[0];let lo=1,hi=140,t=c.clone(),v=new T.Vector3();
const put=d=>{cam.position.copy(t).addScaledVector(dir,d);cam.lookAt(t);cam.updateMatrixWorld()};const span=()=>{let a=9,b=-9,e=9,f=-9;P.forEach(k=>{v.copy(k).project(cam);a=Math.min(a,v.x);b=Math.max(b,v.x);e=Math.min(e,v.y);f=Math.max(f,v.y)});return[a,b,e,f]};
for(let k=0;k<4;k++){lo=1;hi=140;for(let i=0;i<22;i++){const m=(lo+hi)/2;put(m);const[a,b,e,f]=span();(b-a>R-L||f-e>U-B||P.some(k=>v.copy(k).applyMatrix4(cam.matrixWorldInverse).z>-.2))?lo=m:hi=m}put(hi);const[a,b,e,f]=span(),h=Math.tan(T.MathUtils.degToRad(cam.fov/2))*hi,x=new T.Vector3(1,0,0).applyQuaternion(cam.quaternion),y=new T.Vector3(0,1,0).applyQuaternion(cam.quaternion);t.addScaledVector(x,((a+b)/2-(L+R)/2)*h*cam.aspect).addScaledVector(y,((e+f)/2-(B+U)/2)*h)}
const r={t:t.clone(),d:hi};cam.position.copy(keep);cam.quaternion.copy(q);cam.updateMatrixWorld();return r};
const set=(t,th,ph,d)=>{ctl.target.copy(t);cam.position.setFromSphericalCoords(d,ph,th).add(t);cam.lookAt(t)};let now=null;
api.look=(th=api.view[0],ph=api.view[1],ms=600)=>{api.view=[th,ph];const g=aim(th,ph),f=now||{...g,th,ph};let da=((th-f.th+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;if(now){const sp=new T.Spherical().setFromVector3(cam.position.clone().sub(ctl.target));f.t=ctl.target.clone();f.th=sp.theta;f.ph=sp.phi;f.d=sp.radius;da=((th-f.th+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI}const on=ctl.enabled;ctl.enabled=false;now={...g,th,ph};
return tween(now&&ms?ms:1,k=>set(f.t.clone().lerp(g.t,k),f.th+da*k,f.ph+(ph-f.ph)*k,f.d+(g.d-f.d)*k)).then(()=>{ctl.enabled=on||(o.orbit!==false&&api.free!==false)})};
api.fit=(min,max,ms=0)=>{api.box.set(new T.Vector3(...min),new T.Vector3(...max));return api.look(api.view[0],api.view[1],ms)};
S.onsize=()=>{const g=aim(...api.view);now={...g,th:api.view[0],ph:api.view[1]};set(g.t,api.view[0],api.view[1],g.d);place()};
/* 누르기: 끌기는 돌리기, 짧게 누르기는 고르기. userData.tap이 있는 것(또는 그 부모)만 */
const ray=new T.Raycaster(),hit=e=>{const b=S.r.domElement.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);for(const h of ray.intersectObjects(root.children,true)){let q=h.object;if(!h.object.isMesh||h.object.userData.skip)continue;for(;q&&q!==root;q=q.parent)if(q.userData.tap!==undefined)return{tap:q.userData.tap,obj:q,point:h.point,face:h.face};if(!h.object.userData.through)return null}return null};api.hit=hit;
let down=null;const cv=S.r.domElement;cv.style.touchAction='none';cv.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});cv.addEventListener('pointerup',e=>{if(!down||!api.onTap||Math.hypot(e.clientX-down[0],e.clientY-down[1])>9)return;const h=hit(e);if(h)api.onTap(h.tap,h)});cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')cv.style.cursor=hit(e)&&api.onTap?'pointer':ctl.enabled?'grab':'default'});
/* 세상의 한 점이 화면의 어디인지. 시험과 손글씨가 쓴다 */
api.xy=p=>{const v=(p.isVector3?p.clone():new T.Vector3(...p)).project(cam);return[(v.x+1)/2*box.clientWidth,(1-v.y)/2*box.clientHeight]};
/* 그림 위 손글씨: hand('3개',[x,y,z],{c 색,dx,dy,big 노란 형광펜,side 1이면 점의 오른쪽·-1이면 왼쪽에 붙여 쓴다}). 카메라가 돌면 따라간다. 글자는 놀이판 밖으로 나가지 않는다 */
const notes=new Set(),place=()=>notes.forEach(n=>{const[x,y]=api.xy(n.p),w=n.e.offsetWidth/2,h=n.e.offsetHeight/2;n.e.style.transform=`translate(${Math.max(w+4,Math.min(box.clientWidth-w-4,x+n.dx+(n.side?w*n.side:0)))-w}px,${Math.max(h+2,Math.min(box.clientHeight-h-2,y+n.dy))-h}px)`});S.extra.push(place);
api.hand=(t,p,{c='',dx=0,dy=0,big=0,side=0}={})=>{const e=document.createElement('b');e.className='mnh'+(big?' big':'');e.textContent=t;if(c)e.style.color=c;over.append(e);const n={e,p,dx,dy,side,off(){notes.delete(n);e.remove()}};notes.add(n);place();wake(60);const f='700 24px Gaegu';if(document.fonts&&!document.fonts.check(f,t)){e.style.visibility='hidden';Promise.race([document.fonts.load(f,t),new Promise(r=>setTimeout(r,1500))]).catch(()=>{}).then(()=>{e.style.visibility='';place();wake(60)})}return n};
api.wipe=()=>{notes.forEach(n=>n.e.remove());notes.clear()};
api.tool=(t,f,p)=>{const b=document.createElement('button');b.type='button';b.textContent=t;if(p!==undefined)b.setAttribute('aria-pressed',p);b.onclick=()=>{snd('tick');f(b)};bar.append(b);return b};
api.turns=(L=[['위',0,.05],['앞',0,1.5],['옆',1.5707,1.5],['처음',api.view[0],api.view[1]]])=>L.forEach(([n,a,b])=>api.tool(n,()=>api.look(a,b)));
api.add=(m,x=0,y=0,z=0,p=root)=>{m.position.set(x,y,z);p.add(m);return m};
api.drop=(m,ms=460,h=5,delay=0)=>{const y=m.position.y;m.visible=calm();m.position.y=y+h;return tween(ms,k=>{m.visible=true;m.position.y=y+h*(1-k)},{e:bounce,delay})};
/* 놓을 수 없는 곳: 살짝 흔들린다 */
api.shake=m=>{const x=m.position.x;return tween(320,k=>{m.position.x=x+Math.sin(k*Math.PI*5)*.09*(1-k)},{e:k=>k}).then(()=>{m.position.x=x})};
/* 쌓기나무 하나. c가 '#...'이면 물감을 칠한 나무, 없으면 나무 그대로 */
const cg=new RB(.96,.96,.96,5,.075),eg=new T.EdgesGeometry(cg,28),em=new T.LineBasicMaterial({color:'#8b6840',transparent:true,opacity:.18});
api.cube=(c='',i=0,p=root)=>{const m=new T.Mesh(cg,woods(c||'#fffaf0')[Math.abs(i)%4]);m.castShadow=m.receiveShadow=true;m.rotation.y=(Math.abs(i)%4)*Math.PI/2;const l=new T.LineSegments(eg,em);l.raycast=()=>{};m.add(l);p.add(m);return m};
api.tint=(m,c,i=0)=>{m.material=woods(c||'#fffaf0')[Math.abs(i)%4];wake(60)};
/* 옴폭한 나무판. 가운데가 원점, 바닥이 y=0 */
api.tray=(w,d,{grid=true,tags=false,p=root}={})=>{const G=new T.Group(),add=(m,x,y,z)=>{m.position.set(x,y,z);m.receiveShadow=true;m.userData.through=1;G.add(m);return m},rail=board('#d0a36b',4,2.5,.6);
add(new T.Mesh(new RB(w+1.1,.24,d+1.1,8,.11),board('#e7c28e',4,2.5,.6)),0,-.15,0).castShadow=true;
for(const[x,z,a,b]of[[0,d/2+.2,w+.58,.18],[0,-d/2-.2,w+.58,.18],[w/2+.2,0,.18,d+.58],[-w/2-.2,0,.18,d+.58]])add(new T.Mesh(new RB(a,.12,b,5,.05),rail),x,.005,z).castShadow=true;
add(new T.Mesh(new T.PlaneGeometry(w+.24,d+.24),board('#dbe2d7',5,2,.15)),0,.012,0).rotation.x=-Math.PI/2;
if(grid){const L=[];for(let x=0;x<=w;x++)L.push(x-w/2,0,-d/2,x-w/2,0,d/2);for(let y=0;y<=d;y++)L.push(-w/2,0,y-d/2,w/2,0,y-d/2);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(L,3));const l=new T.LineSegments(g,new T.LineBasicMaterial({color:'#8e6841',transparent:true,opacity:.8}));l.position.y=.02;l.raycast=()=>{};G.add(l)}
if(tags){const t=(s,x,z,r)=>{const m=ink(s,{w:.72,color:'#4a2a10'});m.rotation.x=-Math.PI/2;m.rotation.z=r;m.position.set(x,.03,z);m.userData.through=1;G.add(m)};t('앞',0,d/2+.75,0);t('옆',w/2+.75,0,Math.PI/2)}
p.add(G);return G};
api.clear=()=>{api.wipe();root.clear();aims.innerHTML='';bar.innerHTML='';wake(60)};
api.close=()=>{api.closed=true;S.dispose();el.innerHTML=''};
S.size();return api}
/* 수 쓰기: 지오메트리 월드 「쌓기나무 개수 세기」의 두 자리(쌓기나무 위, 바탕그림)에 같은 수가 함께 적힌다. 아이가 켜야 나타나는 빈 메모이고 답은 알려 주지 않는다.
   writer(B,{W,D,max 가장 큰 수,top:(x,z)=>[x,y,z] 그 자리 맨 위(윗면 높이),has:(x,z)=>쌓기나무가 있는지,zero 빈 자리에도 쓰기,edge 앞·옆 줄 끝에도 쓰기,note:c.note})
   쌓기나무에는 userData.tap=['w',x,z]를 단다. 누를 때마다 1, 2, … max, 0, 빈칸. */
export const writer=(B,o)=>{const V=new Map(),M=new Map(),k=(x,z)=>x+','+z,{W,D}=o;let on=false,fig=null,floor=[],btn,pad0;const prev=B.onTap;
const draw=()=>{M.forEach(m=>{B.root.remove(m);m.geometry.dispose();m.material.map.dispose();m.material.dispose()});M.clear();if(on)V.forEach((v,q)=>{const[x,z]=q.split(',').map(Number);if(x>=W||z>=D)return;const m=ink(String(v),{w:.9,size:.86,color:'#b3340a',fam:'"Gaegu","Pretendard Variable",sans-serif'}),p=o.top(x,z);m.rotation.x=-Math.PI/2;m.position.set(p[0],p[1]+.012,p[2]);m.userData.skip=1;B.root.add(m);M.set(q,m)});if(fig)fig.querySelectorAll('[data-k]').forEach(b=>{b.textContent=V.get(b.dataset.k)??''});B.wake(80)};
const bump=(x,z)=>{const q=k(x,z),v=V.get(q);if(v===0)V.delete(q);else V.set(q,v===undefined?1:v>=o.max?0:v+1);snd('tap');draw()};
const plan=()=>{const n=W+(o.edge?1:0),r=D+(o.edge?1:0);let h='';for(let z=0;z<r;z++)for(let x=0;x<n;x++){const e=x===W||z===D;h+=e&&x===W&&z===D?'<i></i>':!e&&!o.zero&&!o.has(x,z)?'<i class="no"></i>':`<button type="button" data-k="${k(x,z)}" class="${e?'eg':''}" aria-label="${e?(z===D?`앞에서 ${x+1}번째 줄`:`옆에서 ${z+1}번째 줄`):`뒤에서 ${z+1}번째, 왼쪽에서 ${x+1}번째 자리`}"></button>`}
const f=document.createElement('figure');f.className='mnp';f.style.setProperty('--n',n);f.style.setProperty('--r',r);f.innerHTML=`<b>바탕그림</b><div>${h}</div><small>앞</small><em>옆</em><button type="button" class="mx">모두 지우기</button>`;f.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>bump(...b.dataset.k.split(',').map(Number)));f.querySelector('.mx').onclick=()=>{V.clear();snd('tick');draw()};return f};
const set=v=>{if(v===on)return;on=v;btn&&btn.setAttribute('aria-pressed',on);if(on){pad0=B.pad;B.el.append(fig=plan());if(B.el.clientWidth>B.el.clientHeight*.9){B.pad=[...B.pad];B.pad[3]=Math.min(.5,(fig.offsetWidth+16)/B.el.clientWidth)}if(o.zero)for(let z=0;z<D;z++)for(let x=0;x<W;x++)if(!o.has(x,z)){const m=new T.Mesh(new T.PlaneGeometry(.96,.96),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(...o.top(x,z));m.position.y+=.02;m.userData.tap=['w',x,z];B.root.add(m);floor.push(m)}}else{fig&&fig.remove();fig=null;floor.forEach(m=>B.root.remove(m));floor=[];B.pad=pad0}draw();B.look(B.view[0],on?Math.min(B.view[1],.8):B.view[1],400);if(on&&o.note)o.note('쌓기나무의 맨 위나 바탕그림의 칸을 누르면 수가 바뀌어요.')};
B.onTap=(t,h)=>{if(on&&Array.isArray(t)&&t[0]==='w')return bump(t[1],t[2]);prev&&prev(t,h)};btn=B.tool('수 쓰기',()=>set(!on),false);
return{set,V,bump,get on(){return on},/* 쌓기나무가 움직이는 동안 수를 감추었다가 새 자리에 다시 쓴다 */ride(p){M.forEach(m=>{m.visible=false});B.wake(60);return p.then(draw)},/* 풀이가 시작되면 메모를 치운다 */off(){V.clear();if(on){fig&&fig.remove();fig=null;on=false;B.pad=pad0;draw()}}}};
/* 놀이 등록: mini('q-tunnel',판을 만드는 함수(el,ctx),단계를 만드는 함수(d,lv)) */
export const mini=(id,board,step)=>{const M=window.MINI[id];GAME[id]={board,play:(s,lv=2)=>{const d=M.deal(s,Math.max(0,Math.min(2,lv-1)));return[{src:'새로 만든 문제',d,go:b=>b.set(d),...step(d,lv-1)}]}}};
{
/* 쌓기나무를 세는 세 놀이: 큐브 터널, 숨은 쌓기나무, 상자 가득 채우기. 다른 놀이판의 본보기 */
const J=(n,a,b)=>josa(n,a,b);
/* 층으로 나누어 볼 수 있는 쌓기나무 더미. cells=[[x,y,z,색]] */
const pile=(B,W,D,H,cells,o={})=>{const G=new Map(),gap={v:0},at=(x,y,z)=>[x-(W-1)/2,y+.5+y*gap.v,z-(D-1)/2];cells.forEach(([x,y,z,c])=>{const m=B.cube(c,x*7+z*5+y*3);m.position.set(...at(x,y,z));m.userData={x,y,z,tap:['w',x,z]};if(o.drop!==false)B.drop(m,420,5,y*90+(x+z)*16);G.set([x,y,z].join(),m)});
const box=(ms=500)=>B.fit([-W/2-.35,0,-D/2-.35],[W/2+.35,H+(H-1)*gap.v,D/2+.35],ms);
return{G,at,gap,box,open(v,ms=600){const a=gap.v;box.pre=1;const end=v;gap.v=end;box(ms);gap.v=a;return B.tween(ms,k=>{gap.v=a+(end-a)*k;G.forEach(m=>{m.position.y=at(m.userData.x,m.userData.y,m.userData.z)[1]})}).then(()=>{gap.v=end})}}};
const layerTool=(B,P)=>{let on=false;B.tool('층 나누기',b=>{on=!on;b.setAttribute('aria-pressed',on);P().open(on?.95:0)},false)};
/* ---------- 큐브 터널 ---------- */
const tunnel=(el,c)=>{const B=desk(el,{pad:[.05,.05,.17,.05]});let P,d,wr;
return{desk:B,set(q){d=q;B.clear();const gone=new Set(d.gone),L=[];for(let y=0;y<d.H;y++)for(let z=0;z<d.D;z++)for(let x=0;x<d.W;x++)if(!gone.has([x,y,z].join()))L.push([x,y,z]);B.tray(d.W,d.D);P=pile(B,d.W,d.D,d.H,L);P.box(0);const hi=(x,z)=>{for(let y=d.H-1;y>=0;y--)if(P.G.has([x,y,z].join()))return y;return-1};layerTool(B,()=>({open:v=>wr.ride(P.open(v))}));wr=writer(B,{note:c.note,W:d.W,D:d.D,max:d.H,has:(x,z)=>hi(x,z)>=0,top:(x,z)=>{const p=P.at(x,hi(x,z),z);return[p[0],p[1]+.49,p[2]]}});B.turns()},
/* 층마다 빠진 자리를 유리로 보여 주고 수를 쓴다 */
async explain(){B.ctl.enabled=false;wr.off();B.bar.innerHTML='';B.pad=[.13,.3,.04,.04];await P.open(1.05);await B.look(.6,1.12,400);const per=d.W*d.D,got=[];for(let y=0;y<d.H;y++){const g=d.gone.map(k=>k.split(',').map(Number)).filter(k=>k[1]===y);for(const[x,,z]of g){const m=new T.Mesh(new RB(.94,.94,.94,3,.07),glass(ORG,.42));m.position.set(...P.at(x,y,z));B.root.add(m)}snd('tap');got.push(per-g.length);B.hand(g.length?`${per}－${g.length}＝${per-g.length}`:`${per}`,[d.W/2+.2,P.at(0,y,0)[1],-d.D/2],{dx:12,side:1,c:'#a8381a'});await B.wait(900)}
B.hand(`${got.join('＋')}＝${d.a}(개)`,[0,P.at(0,d.H-1,0)[1]+.9,-d.D/2],{big:1,c:'#0b5ea8'});await B.wait(500)},hint(i){if(i===0)P.open(.95);else if(i===1)B.look(0,1.5)},solve(){},close:B.close}};
mini('q-tunnel',tunnel,d=>({q:`가로 ${d.W}개, 세로 ${d.D}개, 높이 ${d.H}개로 쌓은 덩어리에 반대편까지 곧게 구멍을 뚫었어요. 남은 쌓기나무는 몇 개일까요?`,kind:'num',a:d.a,u:'개',say:'덩어리를 끌면 돌려 볼 수 있어요.',tips:['층을 나누어 한 층씩 세어 볼까요?','구멍은 반대편까지 이어져요. 한 줄이 통째로 빠졌어요.','구멍끼리 만나는 자리는 한 번만 빼요.'],hint:(b,i)=>b.hint(i),near:v=>{const k=d.T.reduce((n,t)=>n+{x:d.W,y:d.H,z:d.D}[t[0]],0);return v===d.W*d.D*d.H-k&&v!==d.a?'구멍끼리 만나는 자리를 두 번 뺐어요. 그 자리는 한 번만 빼요.':v===d.W*d.D*d.H?'구멍으로 빠진 만큼 빼 볼까요?':''},win:`맞았어요! 남은 쌓기나무는 ${d.a}개예요.`,seen:'한 층씩 나누어, 빠진 자리를 세어 볼게요.',after:b=>b.explain()}));
/* ---------- 숨은 쌓기나무 ---------- */
const hidden=(el,c)=>{const B=desk(el,{theta:.72,phi:.98,pad:[.05,.05,.17,.05]});let P,d,wr;B.ctl.minAzimuthAngle=.12;B.ctl.maxAzimuthAngle=1.45;B.ctl.maxPolarAngle=1.42;
return{desk:B,set(q){d=q;B.clear();const D=d.g.length,W=d.g[0].length,H=d.g[0][0],L=[];d.g.forEach((r,z)=>r.forEach((h,x)=>{for(let y=0;y<h;y++)L.push([x,y,z])}));B.tray(W,D,{tags:1});
/* 뒤와 왼쪽 벽 */const wall=(w,h,t,x,z)=>{const m=new T.Mesh(new RB(w,h,t,4,.05),plastic('#9cc7e4',.7));m.position.set(x,h/2-.02,z);m.castShadow=m.receiveShadow=true;m.userData.skip=1;B.root.add(m)};wall(W+.32,H+.45,.16,-.08,-D/2-.1);wall(.16,H+.45,D+.2,-W/2-.1,0);
P=pile(B,W,D,H,L);wr=writer(B,{note:c.note,W,D,max:H,has:(x,z)=>d.g[z][x]>0,top:(x,z)=>{const p=P.at(x,d.g[z][x]-1,z);return[p[0],p[1]+.49,p[2]]}});B.fit([-W/2-.25,0,-D/2-.25],[W/2+.9,H+.45,D/2+.9]);B.turns([['위',.72,.06],['앞',.13,1.4],['옆',1.44,1.4],['처음',.72,.98]])},
/* 보이는 것은 유리로 바꾸고 숨은 것만 남긴다 */
async explain(){B.ctl.enabled=false;wr.off();B.bar.innerHTML='';B.pad=[.14,.26,.04,.04];B.look(.72,.98,300);const hid=new Set(d.hid.map(k=>k.join())),g=glass('#f2d9a8',.17);P.G.forEach((m,k)=>{if(!hid.has(k)){m.material=g;m.castShadow=false;m.children.forEach(l=>l.material=new T.LineBasicMaterial({color:'#8b6840',transparent:true,opacity:.4}))}else B.tint(m,ORG,m.userData.x+m.userData.z)});snd('hole');await B.wait(700);const D=d.g.length,W=d.g[0].length,by=[];for(let y=0;y<d.g[0][0];y++){const n=d.hid.filter(k=>k[1]===y).length;if(!n)continue;by.push(n);B.hand(`${y+1}층 ${n}개`,[W/2+.1,y+.5,-D/2],{dx:14,side:1,c:'#a8381a'});snd('tap');await B.wait(800)}
B.hand(`숨은 것: ${by.length>1?by.join('＋')+'＝':''}${d.a}개`,[0,d.g[0][0]+.5,-D/2],{big:1,c:'#0b5ea8'});await B.wait(400)},hint(i){if(i===1)B.look(.13,1.4);if(i===2){B.view=[.72,.98];wr.set(true)}},close:B.close}};
mini('q-hidden',hidden,d=>({q:'쌓기나무를 구석에 쌓았어요. 위, 앞, 옆 어디에서 보아도 보이지 않는 쌓기나무는 몇 개일까요?',kind:'num',a:d.a,u:'개',say:'덩어리를 끌면 돌려 볼 수 있어요.',tips:['맨 위에 있는 것은 모두 보여요. 그 아래에 있는 것을 살펴봐요.','앞이나 옆이 가려지지 않은 것은 보여요.','「수 쓰기」를 눌러 자리마다 숨은 것이 몇 개인지 써 볼까요?'],hint:(b,i)=>b.hint(i),near:v=>v===d.t?'쌓기나무를 모두 세었어요. 보이지 않는 것만 세어 볼까요?':v===d.t-d.a?'보이는 쌓기나무의 수예요. 보이지 않는 것을 세어 볼까요?':'',win:`맞았어요! 숨은 쌓기나무는 ${d.a}개예요.`,seen:'보이는 것을 유리로 바꾸어 볼게요.',after:b=>b.explain()}));
/* ---------- 상자 가득 채우기 ---------- */
const fill=(el,c)=>{const B=desk(el,{pad:[.05,.05,.17,.05]});let P,d,wr;
return{desk:B,set(q){d=q;B.clear();const{W,D,H}=d,L=[];d.g.forEach((r,z)=>r.forEach((h,x)=>{for(let y=0;y<h;y++)L.push([x,y,z])}));B.tray(W,D);P=pile(B,W,D,H,L);wr=writer(B,{note:c.note,W,D,max:H,zero:1,has:(x,z)=>d.g[z][x]>0,top:(x,z)=>{const p=P.at(x,d.g[z][x]-1,z);return[p[0],p[1]+.49,p[2]]}});
/* 유리 상자: 얇은 벽 넷과 또렷한 모서리 */const g=new T.BoxGeometry(W+.1,H+.06,D+.1),b=new T.Mesh(g,glass('#bfe6ff',.13)),e=new T.LineSegments(new T.EdgesGeometry(g),new T.LineBasicMaterial({color:'#3f7ea6'}));b.position.y=e.position.y=H/2+.03;b.userData.skip=e.userData.skip=1;b.renderOrder=3;B.root.add(b,e);
for(const x of[-1,1])for(const z of[-1,1]){const p=new T.Mesh(new T.CylinderGeometry(.045,.045,H+.1,12),plastic('#5aa2cc',.2));p.position.set(x*(W/2+.05),H/2+.03,z*(D/2+.05));p.castShadow=true;p.userData.skip=1;B.root.add(p)}
B.fit([-W/2-.35,0,-D/2-.35],[W/2+.35,H+.1,D/2+.35]);B.turns()},
async explain(){B.ctl.enabled=false;wr.off();B.bar.innerHTML='';B.pad=[.14,.28,.04,.04];B.look(.785,.955,300);const{W,D,H}=d,c0=W*D*H,by=[];for(let y=0;y<H;y++){let n=0,last;d.g.forEach((r,z)=>r.forEach((h,x)=>{if(h>y)return;const m=B.cube(ORG,x*7+z*5+y*3);m.position.set(...P.at(x,y,z));last=B.drop(m,380,4,n*45);n++}));if(!n)continue;by.push(n);await last;snd('clack');B.hand(`${y+1}층 ${n}개`,[W/2+.1,y+.5,-D/2],{dx:14,side:1,c:'#a8381a'});await B.wait(500)}
B.hand(`${W}×${D}×${H}＝${c0}, ${c0}－${d.t}＝${d.a}(개)`,[0,H+.4,-D/2],{big:1,c:'#0b5ea8'});await B.wait(400)},hint(i){if(i===1)wr.set(true)},close:B.close}};
mini('q-fill',fill,d=>({q:`가로 ${d.W}개, 세로 ${d.D}개, 높이 ${d.H}개가 들어가는 유리 상자예요. 상자를 가득 채우려면 쌓기나무가 몇 개 더 필요할까요?`,kind:'num',a:d.a,u:'개',say:'상자를 끌면 돌려 볼 수 있어요.',tips:['상자를 가득 채우면 모두 몇 개인지 먼저 구해 봐요.','「수 쓰기」를 눌러 자리마다 몇 개씩 있는지 써 볼까요?','가득 찬 수에서 들어 있는 수를 빼요.'],hint:(b,i)=>b.hint(i),near:v=>v===d.t?'지금 들어 있는 쌓기나무의 수예요. 더 필요한 수를 구해 볼까요?':v===d.W*d.D*d.H?'가득 찼을 때의 수예요. 들어 있는 수를 빼 볼까요?':'',win:`맞았어요! ${d.a}개를 더 넣으면 가득 차요.`,seen:'빈 자리를 한 층씩 채워 볼게요.',after:b=>b.explain()}));
}
{
/* 쌓기나무 놀이 넷: 색깔 기억하기, 빠진 조각 찾기, 가장 많이 쌓기, 단서로 찾기. 문제는 mini-deal2.js */
const inv=()=>new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false});
/* 누르는 자리: 눈에 안 보이는 칸 */
const pad=(B,tap,x,z)=>{const m=new T.Mesh(new T.PlaneGeometry(.98,.98),inv());m.rotation.x=-Math.PI/2;m.position.set(x,.03,z);m.userData.tap=tap;B.root.add(m);return m};
/* 바람에 조금씩 흔들리는 깃발. 가만히 있어도 놀이판이 살아 있게 */
const flag=(B,x,z,c=RED,y=0,p=B.root)=>{const g=new T.Group(),skip=m=>{m.userData.skip=1;m.castShadow=true;g.add(m);return m},pole=skip(new T.Mesh(new T.CylinderGeometry(.035,.045,1.1,10),metal('#c9a45a'))),knob=skip(new T.Mesh(new T.SphereGeometry(.07,16,12),metal('#e8c36a')));pole.position.y=.55;knob.position.y=1.13;
const geo=new T.PlaneGeometry(.56,.34,10,1);geo.translate(.28,0,0);const P=geo.attributes.position;for(let i=0;i<P.count;i++)P.setY(i,P.getY(i)*(1-P.getX(i)*1.3));const cloth=skip(new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:.8,side:T.DoubleSide})));cloth.position.set(.03,.9,0);
g.position.set(x,y,z);p.add(g);B.S.extra.push(now=>{if(B.closed||calm()||!g.parent)return;for(let i=0;i<P.count;i++){const u=P.getX(i);P.setZ(i,Math.sin(now/260-u*9)*u*.16)}P.needsUpdate=true;geo.computeVertexNormals();B.wake(80)});return g};
const hop=(B,L,ms=620,h=.5)=>Promise.all(L.map(m=>{const y=m.userData.y0??(m.userData.y0=m.position.y);return B.tween(ms,k=>{m.position.y=y+Math.sin(k*Math.PI)*h},{e:k=>k})}));
const card=(B,html,cap)=>{const f=document.createElement('figure');f.innerHTML=html+`<figcaption>${cap}</figcaption>`;B.aims.append(f);return f};
/* 색칠한 쌓기나무: 색마다 재료 하나를 여섯 면과 모든 나무가 함께 쓴다. 나뭇결은 아주 옅게만 */
const PAINT={};let faint;
const painted=(B,col,p)=>{if(!faint){const k=document.createElement('canvas');k.width=k.height=128;const q=k.getContext('2d');q.fillStyle='#fff';q.fillRect(0,0,128,128);q.strokeStyle='rgba(90,60,30,.09)';q.lineWidth=3;for(let y=10;y<128;y+=19){q.beginPath();q.moveTo(0,y);q.bezierCurveTo(40,y+6,88,y-6,128,y);q.stroke()}faint=new T.CanvasTexture(k);faint.colorSpace=T.SRGBColorSpace}
const m=B.cube('',0,p);m.material=PAINT[col]||(PAINT[col]=new T.MeshStandardMaterial({color:col,map:faint,roughness:.62,metalness:0,envMapIntensity:.45,toneMapped:false}));m.receiveShadow=false;return m};
/* ================= 색깔 기억하기 ================= */
const COL=['#e8321f','#0a72ff','#ffd100','#17a33c'],CN=['빨강','파랑','노랑','초록'];
const rowName=(z,D)=>z===0?'뒷줄':z===D-1?'앞줄':D===3?'가운데 줄':`뒤에서 ${['둘째','셋째'][z-1]} 줄`;
const memory=(el,c)=>{el.classList.add('q2','qmem');const B=desk(el,{theta:.28,phi:.6,pad:[.04,.04,.19,.04]});let d,phase='look',orig,mine,pick=0,del=false,lid,busy=Promise.resolve();
const at=(x,y,z)=>[x-(d.W-1)/2,y+.5,z-(d.D-1)/2],two=()=>d.c.some(a=>a[1]);
const show=()=>{orig.forEach(m=>m.visible=phase==='look');mine.forEach(L=>L.forEach(o=>o.m.visible=phase==='build'));B.wake(120)};
const tools=()=>{B.bar.innerHTML='';const fin=document.querySelector('#bdc');if(fin){fin.disabled=phase!=='build';fin.style.opacity=fin.disabled?.35:1}if(phase==='look'){B.tool('다 봤어요',()=>to('build')).className='go';return}
const sw=[];let er;const mark=()=>{sw.forEach((b,i)=>b.setAttribute('aria-pressed',!del&&pick===i));er&&er.setAttribute('aria-pressed',del)};
COL.slice(0,d.colors).forEach((col,i)=>{const b=B.tool(CN[i],()=>{pick=i;del=false;mark()},!del&&pick===i);b.className='sw';b.style.setProperty('--c',col);sw.push(b)});if(two())er=B.tool('빼기',()=>{del=!del;mark()},del);B.tool('다시 보기',()=>to('look'))};
/* 나무 뚜껑이 덮였다가 치워지는 사이에 바꾼다 */
const to=ph=>busy=busy.then(async()=>{if(ph===phase||B.closed)return;B.bar.querySelectorAll('button').forEach(b=>b.disabled=true);lid.visible=true;await B.tween(430,k=>{lid.position.y=7*(1-k);lid.position.x=0});snd('clack');await B.wait(220);phase=ph;show();await B.tween(420,k=>{lid.position.y=7*k;lid.position.x=-2.5*k*k});lid.visible=false;tools();B.wake(120)});
const tap=t=>{if(c.lock||phase!=='build'||lid.visible)return;const k=t.x+','+t.z,L=mine.get(k)||[];mine.set(k,L);
if(L.length&&(del||L.length>=(two()?2:1))){const o=L.pop();B.root.remove(o.m);snd('tick')}else if(!del){const m=painted(B,COL[pick]);m.position.set(...at(t.x,L.length,t.z));m.userData.tap=t;m.userData.skip=true;L.push({v:pick,m});snd('clack');B.drop(m,260,1.6).then(()=>{m.userData.skip=false})}B.wake(200)};
/* 묶어 외우는 덩이 */
const groups=()=>{const G=new Map();d.c.forEach(([x,y,z,v],i)=>{const k=d.rule==='rows'?z:d.rule==='mirror'?[Math.min(x,d.W-1-x),y,z].join():d.rule==='turn'?[Math.min(x+z*d.W,d.W-1-x+(d.D-1-z)*d.W),y].join():v;(G.get(k)||G.set(k,[]).get(k)).push(i)});return[...G.values()]};
return{desk:B,set(q){d=q;B.clear();phase='look';pick=0;del=false;mine=new Map();B.free=two();B.ctl.enabled=two();B.ctl.minAzimuthAngle=-.85;B.ctl.maxAzimuthAngle=.85;B.ctl.minPolarAngle=.2;B.ctl.maxPolarAngle=1.05;
B.tray(d.W,d.D,{});for(let x=0;x<d.W;x++)for(let z=0;z<d.D;z++){const[a,,b]=at(x,0,z);pad(B,{x,z},a,b)}
orig=d.c.map(([x,y,z,v],i)=>{const m=painted(B,COL[v]);m.position.set(...at(x,y,z));m.userData.skip=true;B.drop(m,420,4,y*140+i*45);return m});
const h=two()?2.3:1.35,w=d.W+.34,dp=d.D+.34;lid=new T.Group();const body=new T.Mesh(new RB(w,h,dp,5,.12),woods('#d9a066')[1]),top=new T.Mesh(new RB(w-.5,.14,dp-.5,4,.06),woods('#c08348')[2]),knob=new T.Mesh(new T.SphereGeometry(.24,28,20),metal('#e8c36a'));body.position.y=h/2;top.position.y=h+.05;knob.position.y=h+.3;[body,top,knob].forEach(m=>{m.castShadow=m.receiveShadow=true;m.userData.skip=true;lid.add(m)});lid.visible=false;B.root.add(lid);
flag(B,-d.W/2-.42,d.D/2+.36,BLUE).rotation.y=Math.PI;B.fit([-d.W/2-.95,0,-d.D/2-.6],[d.W/2+.6,two()?2.1:1.2,d.D/2+.6]);B.onTap=tap;tools()},
check(){if(phase!=='build')return c.note('다 외웠으면 「다 봤어요」를 먼저 눌러요.');let color=0,miss=0,extra=0;const want=new Map(d.c.map(([x,y,z,v])=>[[x,y,z].join(),v]));want.forEach((v,k)=>{const[x,y,z]=k.split(',').map(Number),o=(mine.get(x+','+z)||[])[y];if(!o)miss++;else if(o.v!==v)color++});mine.forEach((L,k)=>L.forEach((o,y)=>{const[x,z]=k.split(',').map(Number);if(!want.has([x,y,z].join()))extra++}));
if(!color&&!miss&&!extra){B.onTap=null;B.bar.innerHTML='';return c.good()}c.wrong([color?`자리는 맞는데 색이 다른 것이 ${color}개 있어요.`:'',miss?`아직 비어 있는 자리가 ${miss}개 있어요.`:'',extra?`원래 비어 있던 곳에 놓은 것이 ${extra}개 있어요.`:''].filter(Boolean).join(' '))},
async hint(){await to('look');for(const g of groups()){if(B.closed||phase!=='look')return;await hop(B,g.map(i=>orig[i]));await B.wait(120)}},
async explain(){B.onTap=null;B.free=false;B.ctl.enabled=false;await to('look');B.bar.innerHTML='';const wide=el.clientWidth>el.clientHeight*.9,rows=d.rule==='rows';B.pad=[.16,wide?.34:.4,.14,.02];await B.look(0,.62,400);
/* 글씨는 나무 틀 바깥, 줄 끝에 나란히 */const R=d.W/2+.62,side=(t,z,col)=>B.hand(t,[R,.12,z],{dx:8,side:1,c:col}),lift=g=>hop(B,g.map(i=>orig[i]));
if(rows){for(let z=0;z<d.D;z++){const g=d.c.map((a,i)=>a[2]===z?i:-1).filter(i=>i>=0);if(!g.length)continue;await lift(g);side(`${CN[d.c[g[0]][3]]} ${g.length}개`,z-(d.D-1)/2,'#a8381a');snd('tap');await B.wait(800)}}
else{if(d.rule){B.hand(d.rule==='mirror'?'왼쪽과 오른쪽이 똑같아요':'반 바퀴 돌려도 똑같아요',[0,two()?2.3:1.2,-d.D/2],{c:'#a8381a',dy:-16});for(const g of groups()){await lift(g);await B.wait(200)}}
const used=[...new Set(d.c.map(a=>a[3]))].sort();let k=0;for(const v of used){const g=d.c.map((a,i)=>a[3]===v?i:-1).filter(i=>i>=0);await lift(g);side(`${CN[v]} ${g.length}개`,(k++-(used.length-1)/2)*.85,'#7a3d00');snd('tap');await B.wait(700)}}
B.hand(`모두 ${d.c.length}개`,[0,0,d.D/2+.6],{big:1,c:'#0b5ea8',dy:20});await B.wait(400)},
async solve(){await busy;if(phase==='look'){B.bar.querySelector('.go').click();await busy}const sw=[...B.bar.querySelectorAll('.sw')];mine.forEach(L=>L.forEach(o=>B.root.remove(o.m)));mine.clear();if(two())await B.look(.28,.6,1);
/* 뒷줄부터, 한 자리는 아래부터 */for(const[x,y,z,v]of d.c){sw[v].click();await TAP([B.xy([x-(d.W-1)/2,y?1:.04,z-(d.D-1)/2])]);await B.wait(350)}document.querySelector('#bdc').click()},close:B.close}};
mini('q-memory',memory,d=>({q:`색깔 쌓기나무의 자리와 색을 잘 보세요. 다 보았으면 「다&nbsp;봤어요」를 누르고 똑같이 다시 놓아요.${d.c.some(a=>a[1])?' 2층도 있어요.':''}`,kind:'board',check:1,say:d.c.some(a=>a[1])?'끌면 돌려 볼 수 있어요. 놓은 것을 한 번 더 누르면 2층이 돼요.':'시간은 마음껏 써도 돼요.',
tips:[d.rule==='rows'?'한 줄씩 묶어 봐요. 같은 줄은 같은 색이에요.':d.rule==='mirror'?'왼쪽 절반만 외워요. 오른쪽은 거울처럼 똑같아요.':d.rule==='turn'?'반만 외워요. 반 바퀴 돌리면 나머지 반이 돼요.':'색이 같은 것끼리 묶어 모양을 떠올려 봐요.','색마다 몇 개인지 먼저 세어 두면 빠뜨리지 않아요.','자리를 말로 외워 봐요. 앞줄 왼쪽, 가운데, 오른쪽처럼요.'],hint:b=>b.hint(),win:`맞았어요! ${d.c.length}개의 자리와 색이 모두 똑같아요.`,seen:'처음 모양을 다시 보여 주고, 묶어서 외워 볼게요.',after:b=>b.explain()}));
/* ================= 빠진 조각 찾기 ================= */
const PC=[COL[0],COL[1],COL[3],'#8a46d6'],YAW=-.6,NTH=['첫째','둘째','셋째','넷째'];
const mean=C=>[0,1,2].map(i=>C.reduce((a,v)=>a+v[i],0)/C.length);
const piece=(el,c)=>{el.classList.add('q2');const B=desk(el,{theta:0,phi:.74,orbit:false,pad:[.03,.02,.16,.02]});let d,G,L=[],busy=false,turns=0,done=false,topView=false,ghost;
const gap=2.1,sz=()=>Math.max(d.D,d.W)/2+2.25,axis=new T.Vector3(0,1,0),yaw=a=>new T.Quaternion().setFromAxisAngle(axis,a);
const spinTo=a=>{const from=G.rotation.y;return B.tween(380,k=>{G.rotation.y=from+(a-from)*k})},turn=s=>{if(busy)return;turns+=s;spinTo(base()+turns*Math.PI/2)},base=()=>topView?0:YAW;
/* 위에서 볼 때는 덩어리를 똑바로 세운다 */
const see=()=>{turns=0;spinTo(base());B.look(0,topView?.22:.74)};
const target=()=>{const m=mean(d.hole.map(v=>v.map((a,i)=>a+d.at[i])));G.updateMatrixWorld(true);return G.localToWorld(new T.Vector3(m[0]-(d.W-1)/2,m[1]+.5,m[2]-(d.D-1)/2))};
const fly=(g,pos,q,s,ms,lift=0)=>{const p0=g.position.clone(),q0=g.quaternion.clone(),s0=g.scale.x;return B.tween(ms,k=>{g.position.lerpVectors(p0,pos,k);g.position.y+=Math.sin(k*Math.PI)*lift;g.quaternion.slerpQuaternions(q0,q,k);g.scale.setScalar(s0+(s-s0)*k)})};
/* 덩어리 위로 옮기고, 그 자리에서 돌려 방향을 맞춘 다음, 곧게 내려 끼운다 */
const insert=async(p,slow=1)=>{const t=target(),up=t.clone();up.y=d.H+1.15;snd('whoosh');await fly(p.g,up,p.g.quaternion.clone(),1,650*slow,.4);await B.wait(180*slow);await fly(p.g,up,G.quaternion.clone(),1,620*slow);await B.wait(200*slow);await fly(p.g,t,G.quaternion.clone(),1,600*slow);snd('clack');G.attach(p.g);done=true};
/* 빈 자리를 주황 유리로 보여 준다 */
const showHole=()=>{if(ghost)G.remove(ghost);ghost=new T.Group();d.hole.forEach(v=>{const m=new T.Mesh(new RB(.9,.9,.9,3,.07),glass(ORG,.5));m.position.set(v[0]+d.at[0]-(d.W-1)/2,v[1]+d.at[1]+.5,v[2]+d.at[2]-(d.D-1)/2);m.userData.skip=true;ghost.add(m)});G.add(ghost);B.wake(120);return ghost};
const why=o=>o.why==='count'?`개수가 달라요. 빈 자리는 ${d.n}칸인데 이 조각은 ${o.c.length}개예요.`:o.why==='mirror'?'거울에 비친 모양이에요. 거울 모양은 돌려도 겹치지 않아요.':'개수는 같지만 모양이 달라요. 어떻게 돌려도 꼭 맞지 않아요.';
const tap=async i=>{if(c.lock||busy)return;busy=true;const p=L[i];snd('tap');if(i===d.a){B.onTap=null;B.bar.innerHTML='';await insert(p);await B.wait(250);busy=false;return c.good()}
const up=target();up.y=d.H+1.15;await fly(p.g,up,p.g.quaternion.clone(),.85,620,.4);await B.wait(420);await fly(p.g,p.home,p.g.quaternion.clone(),p.s,520,.4);B.shake(p.g);busy=false;c.wrong(why(d.opts[i]))};
/* 덩어리를 옆으로 끌어도 돈다 */
let sx=null,a0=0;const cv=B.S.r.domElement;cv.addEventListener('pointerdown',e=>{sx=busy?null:e.clientX;a0=G.rotation.y});cv.addEventListener('pointermove',e=>{if(sx!==null&&e.buttons&&Math.abs(e.clientX-sx)>9){G.rotation.y=a0+(e.clientX-sx)*.012;B.wake(80)}});cv.addEventListener('pointerup',e=>{if(sx!==null&&Math.abs(e.clientX-sx)>9){turns=Math.round((G.rotation.y-base())/(Math.PI/2));spinTo(base()+turns*Math.PI/2)}sx=null});
return{desk:B,set(q){d=q;B.clear();busy=done=topView=false;turns=0;G=new T.Group();G.rotation.y=YAW;B.root.add(G);B.tray(d.W,d.D,{grid:false,p:G});
const gone=new Set(d.hole.map(v=>v.map((a,i)=>a+d.at[i]).join()));for(let y=0;y<d.H;y++)for(let z=0;z<d.D;z++)for(let x=0;x<d.W;x++)if(!gone.has([x,y,z].join())){const m=B.cube('',x*7+z*5+y*3,G);m.position.set(x-(d.W-1)/2,y+.5,z-(d.D-1)/2);B.drop(m,400,3,y*120+(x+z)*30)}
const Z=sz(),plank=new T.Mesh(new RB(gap*4+.35,.24,2.15,6,.1),woods('#c99560')[0]);plank.position.set(0,-.15,Z);plank.castShadow=plank.receiveShadow=true;plank.userData.through=1;B.root.add(plank);
L=d.opts.map((o,i)=>{const x=(i-1.5)*gap,mat=new T.Mesh(new RB(1.92,.08,1.95,4,.035),woods('#f3dcb4')[2]);mat.position.set(x,.01,Z);mat.receiveShadow=true;mat.userData.tap=i;B.root.add(mat);
const g=new T.Group(),mid=mean(o.c);o.c.forEach((v,k)=>{const q=painted(B,PC[i],g);q.position.set(v[0]-mid[0],v[1]-mid[1],v[2]-mid[2])});const M=o.m,R=new T.Matrix4().set(M[0][0],M[0][1],M[0][2],0,M[1][0],M[1][1],M[1][2],0,M[2][0],M[2][1],M[2][2],0,0,0,0,1),Q=new T.Quaternion().setFromRotationMatrix(R),V=o.c.map(v=>new T.Vector3(v[0]-mid[0],v[1]-mid[1],v[2]-mid[2]).applyQuaternion(Q)),ext=k=>Math.max(...V.map(v=>v[k]))-Math.min(...V.map(v=>v[k]))+1,s=Math.min(.7,1.8/Math.max(ext('x'),ext('z')),2/ext('y'));
g.quaternion.copy(yaw(-.5).multiply(Q));g.scale.setScalar(s);const home=new T.Vector3(x,.07-(Math.min(...V.map(v=>v.y))-.5)*s,Z);g.position.copy(home);g.userData.tap=i;B.root.add(g);const hit=new T.Mesh(new T.BoxGeometry(1.9,1.5,1.9),inv());hit.position.set(x,.75,Z);hit.userData.tap=i;B.root.add(hit);B.drop(g,420,3,500+i*110);return{g,home,s,x,Z}});
flag(B,-gap*2+.02,Z-.95,ORG);
B.fit([-gap*2-.2,0,-d.D/2-.7],[gap*2+.2,d.H+.35,Z+1.1]);B.onTap=tap;
const thin=el.clientWidth<400;B.tool(thin?'왼쪽 돌리기':'왼쪽으로 돌리기',()=>turn(-1));B.tool(thin?'오른쪽 돌리기':'오른쪽으로 돌리기',()=>turn(1));B.tool(thin?'위에서':'위에서 보기',b=>{topView=!topView;b.setAttribute('aria-pressed',topView);see()},false)},
async hint(i){if(done||busy)return;if(i===0){const was=topView;topView=true;see();await B.wait(2200);if(!B.closed&&!done){topView=was;see()}}
else if(i===1){const g=showHole();snd('gem');await B.wait(2600);G.remove(g);B.wake(80)}
else for(const p of L){if(busy||done)return;const q0=p.g.quaternion.clone();await B.tween(850,k=>{p.g.quaternion.copy(yaw(k*Math.PI*2).multiply(q0))},{e:k=>k})}},
async explain(){B.onTap=null;B.bar.innerHTML='';if(ghost)G.remove(ghost);while(busy)await B.wait(100);turns=0;topView=false;await spinTo(YAW);B.pad=[.2,.03,.13,.03];await B.look(0,.74,400);
B.hand(`빈 자리는 ${d.n}칸`,[-d.W/2-.8,d.H*.7,0],{side:-1,c:'#a8381a'});if(!done){showHole();await B.wait(900);await insert(L[d.a],1.7);G.remove(ghost)}await B.wait(600);
/* 까닭은 칸마다 같은 높이, 선반 아래 */const slot=B.xy([L[1].x,0,L[1].Z])[0]-B.xy([L[0].x,0,L[0].Z])[0],y=Math.max(...[0,3].map(i=>B.xy([L[i].x,-.27,L[i].Z+1.09])[1]));
for(let i=0;i<4;i++){if(i===d.a)continue;const o=d.opts[i],at=[L[i].x,-.27,L[i].Z+1.09],n=B.hand(o.why==='count'?`${o.c.length}개`:o.why==='mirror'?'거울 모양':'다른 모양',at,{c:'#5b4636',dy:y-B.xy(at)[1]+13});n.e.style.fontSize=Math.min(18,slot/4.5)+'px';snd('tap');await B.wait(800)}
B.hand(`왼쪽에서 ${NTH[d.a]} 조각이 꼭 맞아요`,[0,d.H+1.5,-d.D/2],{big:1,c:'#0b5ea8',dy:-10});await B.wait(400)},
async solve(){while(busy)await B.wait(100);await TAP([B.xy([L[d.a].x,.35,L[d.a].Z])])},close:B.close}};
mini('q-piece',piece,d=>({q:'쌓기나무 덩어리에서 한 조각이 빠졌어요. 빈 자리에 꼭 맞는 조각을 앞에서 골라 보세요.',kind:'board',say:'조각은 돌려서 끼워도 돼요. 덩어리는 끌면 돌아요.',tips:['빈 자리가 몇 칸인지 먼저 세어 봐요. 위에서도 살펴봐요.','빈 자리의 모양을 떠올려 봐요. 몇 층으로 되어 있나요?','조각을 머릿속으로 눕히고 세워 보아요.'],hint:(b,i)=>b.hint(i),win:'맞았어요! 조각이 빈 자리에 꼭 맞아요.',seen:'꼭 맞는 조각을 끼워 볼게요.',after:b=>b.explain()}));
/* ================= 가장 많이 쌓기 ================= */
const NM={top:'위',front:'앞',right:'옆'},TINT={top:'#ffd98a',front:'#bfe0f7',right:'#bfe9c8'};
const most=(el,c)=>{el.classList.add('q2','qmax');const B=desk(el,{theta:.55,phi:.82,orbit:false,pad:[.05,.04,.18,.25]});/* 좁은 화면은 모양 카드를 위에 한 줄로 */const thin=el.clientWidth<el.clientHeight*1.05;if(thin){el.classList.add('row');B.pad=[.27,.03,.19,.03]}let d,h,cubes,fig,tray,names,banner,del=false,past=[],wr,memoBtn;
const at=(x,y)=>[x-(d.W-1)/2,(d.D-1)/2-y];
const put=(x,y,n,anim)=>{const L=cubes[y][x];while(L.length>n)B.root.remove(L.pop());while(L.length<n){const z=L.length,m=B.cube('',x*7+y*5+z*3),[a,b]=at(x,y);m.position.set(a,z+.5,b);m.userData.tap={x,y};L.push(m);if(anim){m.userData.skip=true;B.drop(m,260,1.5).then(()=>{m.userData.skip=false})}}h[y][x]=n;B.wake(120)};
const unmark=()=>Object.values(fig).forEach(f=>f.classList.remove('same'));
/* 메모가 켜져 있으면 누르기는 수 쓰기 */
const tap=t=>{if(c.lock)return;const{x,y}=t;if(wr.on)return wr.bump(x,d.D-1-y);const n=h[y][x];if(del){if(!n)return c.note('빈 칸이에요. 뺄 쌓기나무가 없어요.')}else if(n>=4)return c.note('한 칸에는 4개까지만 쌓아요. 「빼기」를 눌러 뺄 수 있어요.');past.push([x,y,n]);put(x,y,n+(del?-1:1),true);unmark();snd(del?'tick':'clack')};
/* 메모를 켜면 바탕그림이 왼쪽에 서고 모양 카드는 위로 옮긴다 */
const memoPlace=()=>{if(thin){B.root.visible=!wr.on;B.wake(120);return}const f=el.querySelector('.mnp');if(!wr.on||!f)return;B.pad=[.21,.01,.19,Math.min(.55,(f.offsetWidth+12)/el.clientWidth)];B.look(0,.7,300)};
const redraw=()=>{if(wr.on){wr.set(false);wr.set(true);memoPlace()}};
const sum=g=>g.flat().reduce((a,b)=>a+b,0);
return{desk:B,set(q){d=q;B.clear();del=false;past=[];h=d.top.map(r=>r.map(()=>0));cubes=d.top.map(r=>r.map(()=>[]));tray=B.tray(d.W,d.D,{});names=[['앞',0,d.D/2+1.08],['옆',d.W/2+1.08,0]].map(([t,x,z])=>{const m=ink(t,{w:.72,color:'#4a2a10',size:.9});m.rotation.x=-Math.PI/2;m.position.set(x,-.25,z);m.userData.through=1;B.root.add(m);return m});B.cam.fov=28;B.cam.updateProjectionMatrix();d.top.forEach((r,y)=>r.forEach((_,x)=>{const[a,b]=at(x,y);pad(B,{x,y},a,b)}));
const v={top:d.top,front:d.front,right:d.right};fig={};for(const k of['top','front','right'])fig[k]=card(B,viewSVG(k,v,{h:d.H,c:TINT[k]}),NM[k]);
banner=flag(B,-d.W/2-.42,d.D/2+.36,GRN);banner.rotation.y=Math.PI;B.fit([-d.W/2-.95,0,-d.D/2-.6],[d.W/2+1.5,d.H+.1,d.D/2+1.5]);B.onTap=tap;
B.tool('빼기',b=>{del=!del;b.setAttribute('aria-pressed',del)},false);
wr=writer(B,{note:c.note,W:d.W,D:d.D,max:4,zero:1,edge:1,has:(x,z)=>h[d.D-1-z][x]>0,top:(x,z)=>[x-(d.W-1)/2,h[d.D-1-z][x],z-(d.D-1)/2]});memoBtn=B.bar.lastElementChild;memoBtn.addEventListener('click',()=>wr.on?memoPlace():(B.root.visible=true,B.look(.55,.82,300)));B.turns()},
undo(){if(c.lock||!past.length)return;const[x,y,n]=past.pop();put(x,y,n);unmark();redraw()},reset(){if(c.lock)return;past=[];h.forEach((r,y)=>r.forEach((_,x)=>put(x,y,0)));unmark();redraw()},
check(){if(!sum(h))return c.note('칸을 눌러 쌓기나무를 먼저 쌓아요.');const got=views(h),off=['top','front','right'].filter(k=>JSON.stringify(got[k])!==JSON.stringify(d[k]));unmark();
if(off.length){off.forEach(k=>fig[k].classList.add('same'));return c.wrong(`${off.length===3?'위, 앞, 옆':off.map(k=>NM[k]).join(off[0]==='top'?'와 ':'과 ')}에서 본 모양이 카드와 달라요.`)}
if(sum(h)!==d.a)return c.wrong(d.few?`세 모양은 맞아요. 지금 ${sum(h)}개예요. 더 적게 쌓을 수는 없을까요?`:`세 모양은 맞아요. 지금 ${sum(h)}개예요. 더 쌓을 수 있는 자리가 있을까요?`);B.onTap=null;wr.off();B.bar.innerHTML='';c.good()},
async hint(i){if(i===0){await B.look(0,.05);await B.wait(2200);if(!B.closed&&!c.lock)B.look(wr.on?0:.55,wr.on?.7:.82)}else if(i===1){if(!wr.on)memoBtn.click();c.note('「수 쓰기」를 켰어요. 바탕그림 줄 끝에 앞과 옆의 가장 높은 층을 적어 봐요.')}else for(const k of['front','right']){fig[k].classList.add('same');await B.wait(900);fig[k].classList.remove('same')}},
async explain(){B.onTap=null;wr.off();B.root.visible=true;B.bar.innerHTML='';unmark();const good=sum(h)===d.a&&['top','front','right'].every(k=>JSON.stringify(views(h)[k])===JSON.stringify(d[k]));if(!good){const t=d.few?d.lo:d.hi;h.forEach((r,y)=>r.forEach((_,x)=>put(x,y,0)));for(let y=0;y<d.D;y++)for(let x=0;x<d.W;x++)if(t[y][x]){put(x,y,t[y][x],true);await B.wait(70)}}
/* 거의 바로 위에서, 화각을 좁혀 윗면이 서로 갈라져 보이게 */
names.forEach(m=>{m.visible=false});
B.cam.fov=9;B.cam.updateProjectionMatrix();B.pad=thin?[.3,.14,.28,.1]:[.15,.14,.2,.27];B.box.set(new T.Vector3(-d.W/2-.6,0,-d.D/2-.6),new T.Vector3(d.W/2+.6,d.H,d.D/2+.6));await B.look(0,.1,600);B.cam.updateMatrixWorld();banner.visible=false;cubes.flat(2).forEach(m=>{m.castShadow=false});
/* 줄 끝의 수는 쌓기나무 바깥에 */const all=[];for(let y=0;y<d.D;y++)for(let x=0;x<d.W;x++){const[a,z]=at(x,y);for(const u of[-.5,.5])for(const v of[-.5,.5])all.push(B.xy([a+u,h[y][x],z+v]))}
for(const u of[-d.W/2-.62,d.W/2+.62])for(const v of[-d.D/2-.62,d.D/2+.62])all.push(B.xy([u,0,v]));const low=Math.max(...all.map(p=>p[1])),right=Math.max(...all.map(p=>p[0]));
const under=(t,x,col,more=0,big=0)=>{const p=[x,0,d.D/2];return B.hand(t,p,{c:col,big,dy:low-B.xy(p)[1]+14+more})},beside=(t,z,col)=>{const p=[d.W/2,0,z];return B.hand(t,p,{c:col,dx:right-B.xy(p)[0]+16})};
under('앞',-d.W/2-.45,'#0b5ea8');d.front.forEach((v,x)=>under(`${v}`,at(x,0)[0],'#0b5ea8'));await B.wait(800);beside('옆',-d.D/2-.45,'#1d6b3a');d.right.forEach((v,y)=>beside(`${v}`,at(0,y)[1],'#1d6b3a'));await B.wait(900);
const why=d.few?'높은 기둥은 함께 써요':'두 수 중 작은 수';if(thin)under(why,0,'#a8381a',80);else B.hand(why,[0,d.H,-d.D/2],{c:'#a8381a',dy:-30});await B.wait(900);
for(let y=0;y<d.D;y++){d.top[y].forEach((b,x)=>{if(!b)return;const[a,z]=at(x,y);B.hand(`${h[y][x]}`,[a,h[y][x],z],{c:'#a8381a'})});snd('tap');await B.wait(800)}
under(`${h.map(r=>r.reduce((a,b)=>a+b,0)).join('＋')}＝${d.a}(개)`,0,'#0b5ea8',34,1);await B.wait(500)},
async solve(){const t=d.few?d.lo:d.hi;if(wr.on)memoBtn.click();await B.look(.55,.82,1);await B.wait(500);this.reset();if(del)B.bar.querySelector('button').click();/* 뒷줄부터 */for(let y=d.D-1;y>=0;y--)for(let x=0;x<d.W;x++)for(let z=0;z<t[y][x];z++){const[a,b]=at(x,y);await TAP([B.xy([a,z?z:.04,b])]);await B.wait(300)}document.querySelector('#bdc').click()},close:B.close}};
mini('q-max',most,d=>({q:`위, 앞, 옆에서 본 모양이 카드와 같게 쌓기나무를 <b>${d.few?'가장 적게':'가장 많이'}</b> 쌓아 보세요.`,kind:'board',check:1,steps:1,say:'칸을 누르면 한 개씩 올라가요.',
tips:['위에서 본 모양의 칸에는 적어도 1개씩 있어요.','「수 쓰기」를 켰어요. 바탕그림 줄 끝에 앞과 옆의 가장 높은 층을 적어 봐요.',d.few?'높은 기둥 하나가 앞과 옆을 함께 맡을 수 있을까요?':'칸마다 앞과 옆의 수를 넘지 않게, 가장 높이 쌓아요.'],hint:(b,i)=>b.hint(i),win:`맞았어요! ${d.few?'가장 적게':'가장 많이'} 쌓으면 ${d.a}개예요.`,seen:'앞과 옆의 수를 쓰고, 칸마다 몇 개인지 정해 볼게요.',after:b=>b.explain()}));
/* ================= 단서로 찾기 ================= */
const CL={l:'층마다 개수',f:'앞에서 본 모양',r:'옆에서 본 모양'},FY=-.4,FP=.7,RAD=2.15;
const find=(el,c)=>{el.classList.add('q2','qfind');const B=desk(el,{theta:0,phi:FP,orbit:false,ground:-.62,pad:[.28,.02,.16,.02]});let d,L=[],fig,yawNow=FY,riser,top,busy=false,lift=0,two;
const DX=2.75,DZ=2.3,ONE=4.4;
/* 뒷단 높이: 처음에는 낮게, 앞이나 옆에서 볼 때는 앞줄 위로 */const low=()=>two?d.H-.5:0,high=()=>two?d.H+.8:0;
const place=()=>{L.forEach(b=>{b.g.rotation.y=yawNow;b.g.position.set(b.x,b.back?lift:0,b.z);/* 통통 뛰는 자리도 새 높이로 */delete b.g.userData.y0});if(two){const h=lift-.24+.6;riser.scale.y=h;riser.position.y=-.6+h/2;top.position.y=lift}B.wake(120)};
const pose=(yaw,up)=>{const y0=yawNow,l0=lift;return B.tween(520,k=>{yawNow=y0+(yaw-y0)*k;lift=l0+(up-l0)*k;place()})};
const fit=up=>{const w=two?DX+2.4:ONE+2.35,z=two?DZ+2.35:2.35;B.box.set(new T.Vector3(-w,-.6,-z),new T.Vector3(w,up+d.H,z))};
const view=(yaw,ph,up)=>{fit(up);const a=pose(yaw,up);return Promise.all([a,B.look(0,ph,520)])},flat=yaw=>view(yaw,1.5,high()),home=()=>view(FY,FP,low());
const clueOf=g=>{const v=views(g);return{l:Array.from({length:d.H},(_,k)=>g.flat().filter(h=>h>k).length),f:v.front,r:v.right}},want=()=>({l:d.layers,f:d.front,r:d.right}),off=i=>{const a=clueOf(d.list[i]),w=want();return d.use.filter(u=>a[u].join()!==w[u].join())};
const unmark=()=>Object.values(fig).forEach(f=>f.classList.remove('same'));
const tap=async i=>{if(c.lock||busy)return;busy=true;const o=off(i),g=L[i].g;unmark();snd('tap');if(!o.length){B.onTap=null;B.bar.innerHTML='';await hop(B,[g],600,.4);busy=false;return c.good()}
await B.shake(g);o.forEach(u=>fig[u].classList.add('same'));busy=false;c.wrong(o.map(u=>({l:'층마다 쌓기나무 수가',f:'앞에서 본 모양이',r:'옆에서 본 모양이'}[u])).join(', ')+' 단서와 달라요.')};
/* 쌓기나무를 올린 둥근 받침. 앞과 옆을 테두리에 적어 둔다 */
const stand=()=>{const G=new T.Group(),put=(m,x,y,z)=>{m.position.set(x,y,z);m.receiveShadow=true;G.add(m);return m},disc=put(new T.Mesh(new T.CylinderGeometry(RAD,RAD,.24,72),[woods('#e2bd85')[2][2],woods('#fbeac6')[2][2],woods('#e2bd85')[2][2]]),0,-.13,0);disc.castShadow=true;
for(let x=0;x<3;x++)for(let z=0;z<3;z++)put(new T.Mesh(new RB(.94,.03,.94,2,.012),woods((x+z)%2?'#a9764a':'#bb8a5a')[2]),x-1,-.008,z-1);
for(const[t,x,z,r]of[['앞',0,1.86,0],['옆',1.86,0,0]]){const m=ink(t,{w:.62,color:'#4a2a10',size:.9});m.rotation.x=-Math.PI/2;m.rotation.z=r;put(m,x,.02,z)}return G};
let sx=null,a0=0;const cv=B.S.r.domElement;cv.addEventListener('pointerdown',e=>{sx=e.clientX;a0=yawNow});cv.addEventListener('pointermove',e=>{if(sx!==null&&e.buttons&&Math.abs(e.clientX-sx)>9){yawNow=a0+(e.clientX-sx)*.01;place()}});cv.addEventListener('pointerup',()=>{sx=null});
return{desk:B,set(q){d=q;B.clear();busy=false;yawNow=FY;two=d.list.length===4;lift=low();
/* 넷이면 두 단 진열대, 셋이면 한 줄. 넓은 화면의 두 단은 단서 카드를 왼쪽에 세운다 */const col=two&&el.clientWidth>=400&&el.clientWidth>el.clientHeight*1.05;el.classList.toggle('row',!col);/* 좁고 긴 화면은 카드 아래로 더 내린다 */const tall=el.clientHeight>el.clientWidth;B.pad=col?[.03,.02,.15,.23]:tall?[.35,.02,.14,.02]:[.29,.02,.15,.02];
const slots=two?[[-DX,-DZ,1],[DX,-DZ,1],[-DX,DZ,0],[DX,DZ,0]]:[[-ONE,0,0],[0,0,0],[ONE,0,0]],W=two?DX*2+4.8:ONE*2+4.8;
const slab=(w,h,dp,mat,x,y,z,p=B.root)=>{const m=new T.Mesh(new RB(w,h,dp,4,Math.min(.08,h/3)),mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;m.userData.skip=true;p.add(m);return m};
slab(W,.36,two?DZ+2.45:4.8,woods('#86552f')[2],0,-.42,two?(DZ+2.45)/2-.02:0);
if(two){riser=new T.Group();B.root.add(riser);slab(W,1,DZ+2.25,woods('#86552f')[2],0,0,-(DZ+2.25)/2-.04,riser);slab(W-.5,.9,.06,paper('#3f6a5e'),0,0,-.02,riser);top=new T.Group();B.root.add(top);slab(W+.14,.1,.16,woods('#d7a86b')[2],0,-.29,-.08,top);flag(B,W/2-.25,-DZ-1.9,PUR,-.24,top)}else flag(B,W/2-.25,-1.9,PUR,-.24);
L=d.list.map((g,i)=>{const[x,z,back]=slots[i],G=stand();G.userData.tap=i;B.root.add(G);const cubes=[];g.forEach((r,y)=>r.forEach((h,a)=>{for(let k=0;k<h;k++){const m=B.cube('',a*7+y*5+k*3+i,G);m.position.set(a-1,k+.5,1-y);B.drop(m,400,3,i*90+k*110);cubes.push(m)}}));return{g:G,x,z,back,cubes}});
place();fit(low());B.look(0,FP,0);
fig={};const v={front:d.front,right:d.right};for(const u of['l','f','r'])if(d.use.includes(u))fig[u]=u==='l'?card(B,`<ul>${d.layers.map((n,k)=>`<li>${k+1}층 <b>${n}개</b></li>`).reverse().join('')}</ul>`,CL.l):card(B,viewSVG(u==='f'?'front':'right',v,{h:d.H,c:u==='f'?TINT.front:TINT.right}),CL[u]);
B.onTap=tap;B.tool('위',()=>view(0,.05,low()));B.tool('앞',()=>flat(0));B.tool('옆',()=>flat(-Math.PI/2));B.tool('처음',home)},
async hint(i){const u=d.use[i%d.use.length];if(u==='l'){const all=L.flatMap(b=>b.cubes);for(let k=0;k<d.H;k++){await hop(B,all.filter(m=>Math.abs((m.userData.y0??m.position.y)-k-.5)<.1),480,.22)}}else flat(u==='f'?0:-Math.PI/2)},
async explain(){B.onTap=null;B.bar.innerHTML='';while(busy)await B.wait(100);unmark();B.pad=[B.pad[0],B.pad[1],.11,B.pad[3]];await view(FY,FP,two?d.H+1:0);await B.wait(300);
/* 글씨는 받침 앞 빈 곳에 */const at=i=>[L[i].x,(L[i].back?lift:0)-.25,L[i].z+RAD],gap=Math.abs(B.xy(at(1))[0]-B.xy(at(0))[0]),note=(i,t,o)=>{const n=B.hand(t,at(i),{dy:13,...o});n.e.style.fontSize=Math.min(17,gap/8.2)+'px';n.e.style.padding='0 2px';return n};
for(const i of d.list.keys()){if(i===d.a)continue;const o=off(i)[0],a=clueOf(d.list[i])[o],k=a.findIndex((n,j)=>n!==want()[o][j]);fig[o].classList.add('same');note(i,o==='l'?`${k+1}층이 ${a[k]}개`:o==='f'?'앞 모양이 달라요':'옆 모양이 달라요',{c:'#a8381a'});snd('tap');await B.wait(900);fig[o].classList.remove('same')}
note(d.a,'모두 맞아요',{big:1,c:'#0b5ea8'});await hop(B,[L[d.a].g],600,.3);await B.wait(400)},
async solve(){while(busy)await B.wait(100);await home();await B.wait(200);const b=L[d.a],R=B.S.r.domElement.getBoundingClientRect();b.g.updateMatrixWorld(true);for(const m of[...b.cubes].reverse()){const w=m.getWorldPosition(new T.Vector3());w.y+=.48;const[x,y]=B.xy(w),hit=B.hit({clientX:R.left+x,clientY:R.top+y});if(hit&&hit.tap===d.a){await TAP([[x,y]]);return}}return'누를 자리를 못 찾았어요'},close:B.close}};
mini('q-find',find,d=>({q:'단서를 <b>모두</b> 만족하는 쌓기나무를 하나 골라 눌러 보세요.',kind:'board',say:'「앞」, 「옆」 단추로 돌려 볼 수 있어요.',
tips:d.use.map(u=>u==='l'?'층마다 개수를 견주어 봐요. 1층은 바닥에 놓인 칸의 수예요.':u==='f'?'「앞」을 눌러 앞에서 본 모양을 카드와 견주어 봐요.':'「옆」을 눌러 옆에서 본 모양을 카드와 견주어 봐요.').concat(d.use.length<3?['단서 하나씩 살피며 맞지 않는 것을 빼 봐요.']:[]),hint:(b,i)=>b.hint(i),win:'맞았어요! 단서에 모두 맞는 쌓기나무예요.',seen:'맞지 않는 까닭을 하나씩 살펴볼게요.',after:b=>b.explain()}));
}
{
/* 상자 모양 놀이 넷: 주사위 굴리기, 전개도 접기, 접어서 구멍 뚫기, 맨 위에 오는 번호.
   문제는 mini-deal3.js. 여기서는 놀이판(3D)과 단계만 만든다 */
const V3=(x,y,z)=>new T.Vector3(x,y,z),Y=V3(0,1,0),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const press=()=>document.querySelector('#bdc').click();
/* 화면의 한 점을 진짜로 누른다 */
const tap=(B,p)=>window.TAP([B.xy(p)]);
/* 가만히 있어도 조금 움직인다: 놀이판마다 하나만 */
const idle=(B,f)=>{B.S.extra.push(t=>{if(B.closed||calm())return;if(f(t/1000)!==false)B.wake(120)});B.wake(120)};
const canvasTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const memo=f=>{const m=new Map();return(...a)=>{const k=a.join('|');if(!m.has(k))m.set(k,f(...a));return m.get(k)}};
/* 종이결이 있는 두꺼운 종이 */
const fiber=(q,w,h,c)=>{q.fillStyle=c;q.fillRect(0,0,w,h);let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<900;i++){q.fillStyle=R()<.5?'rgba(255,255,255,.22)':'rgba(110,80,40,.09)';const x=R()*w,y=R()*h,a=R()*3.14;q.save();q.translate(x,y);q.rotate(a);q.fillRect(0,0,3+R()*9,1.2);q.restore()}};
const sheetMat=memo(c=>{const t=canvasTex(256,256,(q,w,h)=>fiber(q,w,h,c));t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(.5,.5);return new T.MeshStandardMaterial({map:t,roughness:.88})});
/* 눈: 옴폭하게 그린 점. 1은 크고 빨갛다 */
const PIPS={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};
const drawPips=(q,w,n)=>{const r=w*(n===1?.15:.093),g=w*.245;for(const[x,y]of PIPS[n]){const X=w/2+x*g,Z=w/2+y*g,G=q.createRadialGradient(X+r*.25,Z+r*.3,r*.1,X,Z,r);G.addColorStop(0,n===1?'#f0604a':'#4a5566');G.addColorStop(.7,n===1?'#c32b1c':'#1c2330');G.addColorStop(1,n===1?'#8d170c':'#0b0f17');q.fillStyle=G;q.beginPath();q.arc(X,Z,r,0,7);q.fill();q.lineWidth=w*.012;q.strokeStyle='rgba(255,255,255,.9)';q.beginPath();q.arc(X,Z,r+w*.006,.15,2.4);q.stroke();q.strokeStyle='rgba(60,40,10,.35)';q.beginPath();q.arc(X,Z,r+w*.006,3.3,5.5);q.stroke()}};
const pipMat=memo(n=>new T.MeshStandardMaterial({map:canvasTex(256,256,(q,w)=>drawPips(q,w,n)),transparent:true,roughness:.35,polygonOffset:true,polygonOffsetFactor:-2,depthWrite:false}));
/* 바닥에 붙는 얇은 그림 */
const flat=(tex,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:tex,transparent:true,depthWrite:false,roughness:.8,polygonOffset:true,polygonOffsetFactor:-2}));m.rotation.x=-Math.PI/2;m.userData.through=1;m.receiveShadow=true;return m};
/* 눈금선이 있는 재단 매트: 종이놀이의 작업판 */
const matTex=memo((w,d,plain)=>canvasTex(Math.round(w*96),Math.round(d*96),(q,W,H)=>{q.fillStyle='#3f7866';q.fillRect(0,0,W,H);const line=(x1,y1,x2,y2,a,t)=>{q.strokeStyle=`rgba(226,247,236,${a})`;q.lineWidth=t;q.beginPath();q.moveTo(x1,y1);q.lineTo(x2,y2);q.stroke()};const m=20,u=24;
for(let i=0,x=m;x<=W-m;x+=u,i++)line(x,m,x,H-m,i%4?.11:.3,i%4?1:2);for(let i=0,y=m;y<=H-m;y+=u,i++)line(m,y,W-m,y,i%4?.11:.3,i%4?1:2);
if(!plain){for(let i=0,x=m;x<=W-m;x+=12,i++)line(x,5,x,i%4?11:17,.55,1.5);for(let i=0,y=m;y<=H-m;y+=12,i++)line(5,y,i%4?11:17,y,.55,1.5)}q.strokeStyle='rgba(226,247,236,.5)';q.lineWidth=2;q.strokeRect(m,m,W-2*m,H-2*m)}));
const cutMat=(B,w,d,x,z,tag,plain)=>{const g=new T.Group(),base=new T.Mesh(new RB(w,.16,d,5,.07),paper('#2f5d4e')),top=new T.Mesh(new T.PlaneGeometry(w-.12,d-.12),new T.MeshStandardMaterial({map:matTex(+(w-.12).toFixed(2),+(d-.12).toFixed(2),plain?1:0),roughness:.82}));base.position.y=-.14;top.rotation.x=-Math.PI/2;top.position.y=-.058;for(const m of[base,top]){m.receiveShadow=true;if(tag===undefined)m.userData.through=1;g.add(m)}if(tag!==undefined)g.userData.tap=tag;g.position.set(x,0,z);B.root.add(g);return g};
/* ================= 주사위 굴리기 ================= */
const DIR={E:[1,0],W:[-1,0],S:[0,1],N:[0,-1]},TURN={E:[V3(0,0,1),-1],W:[V3(0,0,1),1],S:[V3(1,0,0),1],N:[V3(1,0,0),-1]},BACK={E:'W',W:'E',N:'S',S:'N'};
const faces6=die=>[[1,0,0,die.E],[-1,0,0,7-die.E],[0,1,0,die.U],[0,-1,0,7-die.U],[0,0,1,die.S],[0,0,-1,7-die.S]];
const makeDie=(B,die)=>{const g=new T.Group(),body=new T.Mesh(new RB(.96,.96,.96,6,.14),plastic('#fbf3df',.26));body.castShadow=body.receiveShadow=true;g.add(body);
for(const[x,y,z,v]of faces6(die)){const n=V3(x,y,z),m=new T.Mesh(new T.PlaneGeometry(.8,.8),pipMat(v));m.position.copy(n).multiplyScalar(.482);m.quaternion.setFromUnitVectors(V3(0,0,1),n);m.receiveShadow=true;g.add(m)}B.root.add(g);return g};
const groove=memo(()=>canvasTex(256,256,(q)=>{q.beginPath();q.roundRect(8,8,240,240,34);q.fillStyle='rgba(150,98,48,.46)';q.fill();q.save();q.clip();q.shadowColor='rgba(50,25,5,.75)';q.shadowBlur=22;q.shadowOffsetX=9;q.shadowOffsetY=11;q.lineWidth=28;q.strokeStyle='#5a3413';q.beginPath();q.roundRect(-8,-8,272,272,44);q.stroke();q.restore();q.lineWidth=5;q.strokeStyle='rgba(255,244,214,.9)';q.beginPath();q.moveTo(36,250);q.lineTo(218,250);q.quadraticCurveTo(250,250,250,218);q.lineTo(250,36);q.stroke()}));
/* 새긴 발자국: 발바닥과 발가락 다섯. 왼발과 오른발은 서로 거울 모양(그림은 왼발, 엄지가 오른쪽) */
const sole=memo(foot=>canvasTex(128,200,q=>{if(foot==='R'){q.translate(128,0);q.scale(-1,1)}const shape=()=>{q.beginPath();q.moveTo(62,56);q.bezierCurveTo(104,52,120,78,110,104);q.bezierCurveTo(100,126,92,130,94,156);q.bezierCurveTo(96,184,80,196,62,194);q.bezierCurveTo(44,192,36,174,40,154);q.bezierCurveTo(42,136,14,112,14,90);q.bezierCurveTo(16,66,38,58,62,56);q.closePath();for(const[x,y,rx,ry]of[[96,30,18,21],[68,22,12,14],[45,27,11,12],[27,39,10,11],[14,56,9,10]]){q.moveTo(x+rx,y);q.ellipse(x,y,rx,ry,0,0,7)}};
shape();q.fillStyle='#6d431b';q.fill();q.save();shape();q.clip();q.shadowColor='rgba(30,12,0,.9)';q.shadowBlur=10;q.shadowOffsetX=5;q.shadowOffsetY=7;q.lineWidth=12;q.strokeStyle='#3a1f06';shape();q.stroke();q.restore();q.translate(2,3);q.lineWidth=2.5;q.strokeStyle='rgba(255,242,208,.6)';shape();q.stroke()}));
const roll=(el,c)=>{const B=desk(el,{theta:.56,phi:.82,orbit:false,pad:[.05,.05,.05,.05]});let d,die,flag,flagParts=[],feet=[],run=0,rolling=false;
const at=i=>V3(d.path[i][0]-(d.W-1)/2,0,d.path[i][1]-(d.D-1)/2);
const home=()=>{die.position.copy(at(0)).setY(.5);die.quaternion.identity()};
/* 바닥에 닿은 모서리를 축으로 정확히 90도 */
const step=(k,ms=520)=>{const[ax,s]=TURN[k],[dx,dz]=DIR[k],p0=die.position.clone(),q0=die.quaternion.clone(),pv=V3(p0.x+dx*.5,0,p0.z+dz*.5),q=new T.Quaternion();return B.tween(ms,t=>{q.setFromAxisAngle(ax,s*Math.PI/2*t);die.position.copy(p0).sub(pv).applyQuaternion(q).add(pv);die.quaternion.copy(q).multiply(q0)}).then(()=>{if(B.closed)return;die.position.set(pv.x+dx*.5,.5,pv.z+dz*.5);snd('clack')})};
idle(B,t=>{if(!flag)return false;flag.rotation.y=Math.sin(t*2.1)*.22;flag.scale.x=1+Math.sin(t*4.3)*.05});
return{desk:B,set(q){d=q;run++;rolling=false;B.clear();feet=[];B.tray(d.W,d.D,{grid:false});
/* 큰 격자 없이 길에 놓인 이어진 발판만(지오메트리 굴리기 장면 계약) */
d.path.forEach((p,i)=>{const a=at(i);B.add(flat(groove(),.96,.96),a.x,.024,a.z);if(i<d.path.length-1){/* 칸 가운데에 가는 쪽을 보는 발자국 한 쌍 */const[dx,dz]=DIR[d.dirs[i]];for(const[foot,f,r]of[['L',.085,-.135],['R',-.085,.135]]){const m=flat(sole(foot),.2,.31);m.rotation.z=Math.atan2(-dx,-dz);m.position.set(a.x+dx*f-dz*r,.03,a.z+dz*f+dx*r);B.root.add(m);feet.push(m)}}});
die=makeDie(B,d.die);home();
/* 깃발: 마지막 칸의 뒤쪽 왼 모서리 */
const e=at(d.path.length-1);let x=e.x-.47,z=e.z-.47;const pole=new T.Mesh(new T.CylinderGeometry(.026,.026,1.2,14),metal('#e8e4da'));const knob=new T.Mesh(new T.SphereGeometry(.07,20,14),metal('#f2bd33'));
const s=new T.Shape([new T.Vector2(0,0),new T.Vector2(.56,-.17),new T.Vector2(0,-.36)]),cloth=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.025,bevelEnabled:false}),plastic('#e8412f',.6));flag=new T.Group();flag.add(cloth);for(const m of[pole,knob,cloth]){m.castShadow=true;m.userData.skip=1}B.root.add(pole,knob,flag);flagParts=[pole,knob,flag];
B.pad=[.15,.05,.05,.05];B.fit([-d.W/2-.5,0,-d.D/2-.5],[d.W/2+.5,1.3,d.D/2+.55]);
/* 화면에서 처음 주사위와 겹치지 않는 모서리를 고른다 */
const box=L=>{const P=L.map(p=>B.xy(p)),X=P.map(p=>p[0]),Y=P.map(p=>p[1]);return[Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)]},s0=at(0),dieBox=box([0,1,2,3,4,5,6,7].map(i=>[s0.x+(i&1?.5:-.5),i&2?.98:0,s0.z+(i&4?.5:-.5)]));
let best=1e9;for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const px=e.x+a*.47,pz=e.z+b*.47,f=box([[px,0,pz],[px,1.25,pz],[px+.58,1.2,pz],[px+.58,.85,pz]]),over=Math.max(0,Math.min(f[2],dieBox[2]+6)-Math.max(f[0],dieBox[0]-6))*Math.max(0,Math.min(f[3],dieBox[3]+6)-Math.max(f[1],dieBox[1]-6));if(over<best){best=over;x=px;z=pz}}
pole.position.set(x,.6,z);knob.position.set(x,1.22,z);flag.position.set(x,1.15,z)},
async hint(i){if(rolling)return;const r=++run;home();if(i===0){/* 놀이판 위쪽 빈 바닥에 쓴다 */const p=V3(0,0,-d.D/2),h=B.hand('마주 보는 두 면의 합은 7',p,{dy:26-B.xy(p)[1],c:'#a8381a'});await sleep(2600);h.off()}
else if(i===1){rolling=true;await step(d.dirs[0],700);await sleep(900);if(r===run&&!B.closed){await step(BACK[d.dirs[0]],500);home()}rolling=false}
else{for(const m of feet){if(r!==run||B.closed)return;m.scale.setScalar(1.45);B.wake(200);await sleep(calm()?20:150);m.scale.setScalar(1)}B.wake(60)}},
async explain(){run++;while(rolling)await sleep(60);if(B.closed)return;B.bar.innerHTML='';B.wipe();home();B.pad=[.24,.03,.03,.03];await B.look(.12,.34,500);const top=d.ask==='top',v=i=>String(top?d.tops[i]:d.bots[i]),head=V3(0,1.6,-d.D/2-.2),n=d.dirs.length,corner=i=>at(i).add(V3(-.33,.03,-.32));
const title=B.hand(top?'칸의 수는 윗면의 눈':'칸의 수는 바닥의 눈',head,{c:'#5a3413'});
for(let i=0;i<n;i++){if(i===n-1)flagParts.forEach(m=>m.visible=false);await step(d.dirs[i],460);if(B.closed)return;
/* 주사위가 떠난 칸에 눈을 남긴다. 처음 칸은 처음 놓인 눈(합에서는 빼므로 「처음」) */
B.hand(i===0&&d.ask==='sum'?'처음':v(i),corner(i),{c:i?'#a8381a':'#6b4a2a'});await B.wait(330)}
const last=at(n);
/* 3D 주사위의 윗면이 계산과 같은지 */
const up=faces6(d.die).find(f=>V3(f[0],f[1],f[2]).applyQuaternion(die.quaternion).y>.9);if(!up||up[3]!==d.tops[n])console.error('Error: 주사위 윗면이 어긋남',up&&up[3],d.tops[n]);
/* 도착한 주사위의 수는 길이 없는 옆자리에 */
const free=['E','W','S','N'].find(k=>!d.path.some(p=>p[0]===d.path[n][0]+DIR[k][0]&&p[1]===d.path[n][1]+DIR[k][1]))||'E';B.hand(v(n),last.clone().add(V3(DIR[free][0]*.82,.5,DIR[free][1]*.82)),{big:1,c:'#a8381a'});await B.wait(800);if(B.closed)return;title.off();
if(d.ask==='sum'){const b=d.bots.slice(1),h=Math.ceil(b.length/2);B.hand(b.slice(0,h).join('＋'),head,{dy:-18,big:1,c:'#0b5ea8'});await B.wait(600);B.hand(`＋${b.slice(h).join('＋')}＝${d.a}`,head,{dy:20,big:1,c:'#0b5ea8'})}
else B.hand(top?`도착한 윗면 ＝ ${d.a}`:`바닥 ＝ 7－${d.tops[n]}＝${d.a}`,head,{big:1,c:'#0b5ea8'});await B.wait(500)},
solve(){},close:B.close}};
const yo=n=>josa(String(n),'이에요','예요').slice(String(n).length);
mini('q-roll',roll,d=>{const start=d.ask==='sum'?'주사위를 발자국 길을 따라 깃발 칸까지 굴려요. 새로 닿는 칸마다 바닥의 눈이 찍혀요. 찍힌 눈을 모두 더하면 얼마일까요? 처음 놓인 칸은 빼요.':d.ask==='bottom'?'주사위를 발자국 길을 따라 깃발 칸까지 굴려요. 도착했을 때 바닥에 닿은 눈의 수는 얼마일까요?':'주사위를 발자국 길을 따라 깃발 칸까지 굴려요. 도착했을 때 윗면의 눈의 수는 얼마일까요?';
const sumT=d.tops.slice(1).reduce((a,b)=>a+b,0);
return{q:`${start} 마주 보는 면의 눈의 합은 7이에요.`,kind:'num',a:d.a,u:'',say:'한 번 굴리면 옆 칸으로 한 칸 가요.',tips:['마주 보는 두 면의 눈을 더하면 7이에요. 안 보이는 면의 수도 알 수 있어요.','첫 칸만 굴려 볼게요. 어느 면이 위로 오는지 보세요.','발자국을 따라 한 칸씩, 윗면과 옆면이 어디로 가는지 따라가 봐요.'],hint:(b,i)=>b.hint(i),
near:v=>d.ask==='sum'?(v===d.a+d.bots[0]?'처음 놓인 칸은 빼고 더해요.':v===sumT?'윗면의 눈을 더했어요. 바닥의 눈은 7에서 윗면의 눈을 빼요.':''):v===7-d.a?'마주 보는 면의 눈이에요. 윗면과 바닥을 다시 살펴봐요.':v===(d.ask==='top'?d.die.U:7-d.die.U)?'처음 놓였을 때의 눈이에요. 길을 따라 굴린 뒤를 구해 볼까요?':'',
win:d.ask==='sum'?`맞았어요! 찍힌 눈의 합은 ${d.a}${yo(d.a)}.`:`맞았어요! ${d.ask==='top'?'윗면':'바닥'}의 눈은 ${d.a}${yo(d.a)}.`,seen:'한 칸씩 굴리면서 눈을 적어 볼게요.',after:b=>b.explain()}});
/* ================= 전개도 접기 ================= */
const PAINT=[['빨간색','#e8503c'],['파란색','#2a8fdb'],['초록색','#2fae66'],['노란색','#f5bd1f']],PAIR=['#7b47d6','#e0447c','#123c52','#c25e00'],HANDC=['#5b2fa8','#b8245c','#123c52','#a34d00'],CREAM='#fdf6e6',FT=.07;
/* 도화지 한 면. mask: 접는 선이 있는 변(1 오른쪽, 2 왼쪽, 4 앞, 8 뒤), 나머지 변은 자른 선. flip은 아랫면 */
const faceMat=memo((k,mask=0,flip=0)=>{const t=canvasTex(256,256,(q,w,h)=>{const[kind,v]=k.split(':');fiber(q,w,h,kind==='c'?v:CREAM);if(kind==='p')drawPips(q,w,+v);if(kind==='c'){q.strokeStyle='rgba(255,255,255,.55)';q.lineWidth=6;q.beginPath();q.roundRect(24,24,208,208,22);q.stroke()}
[[1,Math.PI/2],[2,-Math.PI/2],[flip?8:4,Math.PI],[flip?4:8,0]].forEach(([bit,a])=>{q.save();q.translate(128,128);q.rotate(a);if(mask&bit){const g=q.createLinearGradient(0,-128,0,-108);g.addColorStop(0,'rgba(110,78,34,.42)');g.addColorStop(1,'rgba(110,78,34,0)');q.fillStyle=g;q.fillRect(-128,-128,256,20);q.fillStyle='rgba(255,255,255,.75)';q.fillRect(-128,-108,256,3);q.strokeStyle='rgba(126,94,48,.55)';q.lineWidth=4;q.beginPath();q.moveTo(-128,-126);q.lineTo(128,-126);q.stroke()}else{q.fillStyle='rgba(120,88,44,.6)';q.fillRect(-128,-128,256,5)}q.restore()})});return new T.MeshStandardMaterial({map:t,roughness:.9})});
/* 전개도 한 장: 가운데 면에서 가지를 뻗어 경첩으로 잇는다. 종이 양쪽에 같은 그림 */
const netPaper=(cells,parent)=>{const g=new T.Group();parent.add(g);const at=new Map(cells.map((p,i)=>[p.join(),i])),faces=[],hinges=[],seen=new Set();
const mx=Math.max(...cells.map(p=>p[0])),mz=Math.max(...cells.map(p=>p[1]));
let root=0,best=1e9;cells.forEach(([x,z],i)=>{const v=Math.hypot(x-mx/2,z-mz/2);if(v<best){best=v;root=i}});
const edge=paper('#e6d2a6'),mask=cells.map(([x,z])=>[[1,0],[-1,0],[0,1],[0,-1]].reduce((t,[a,b],n)=>at.has((x+a)+','+(z+b))?t|1<<n:t,0)),face=i=>{const m=new T.Mesh(new T.BoxGeometry(.996,FT,.996),[edge,edge,faceMat('b:',mask[i]),faceMat('b:',mask[i],1),edge,edge]);m.castShadow=m.receiveShadow=true;faces[i]=m;return m};
const home=new T.Group();home.position.set(cells[root][0]-mx/2,0,cells[root][1]-mz/2);g.add(home);home.add(face(root));seen.add(root);const Q=[[root,home,0]];
while(Q.length){const[i,node,dep]=Q.shift(),[x,z]=cells[i],own=faces[i].position;for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const j=at.get((x+dx)+','+(z+dz));if(j===undefined||seen.has(j))continue;seen.add(j);const h=new T.Group();h.position.set(own.x+dx*.5,0,own.z+dz*.5);node.add(h);const m=face(j);m.position.set(dx*.5,0,dz*.5);h.add(m);hinges.push({h,dx,dz,dep:dep+1,v:0});Q.push([j,h,dep+1])}}
const bend=(o,v)=>{o.v=v;const a=v*Math.PI/2;o.h.rotation.set(o.dz?-o.dz*a:0,0,o.dx?o.dx*a:0)};
return{g,faces,hinges,root,w:mx+1,d:mz+1,skin(i,k){const m=faces[i].material.slice();m[2]=faceMat(k,mask[i]);m[3]=faceMat(k,mask[i],1);faces[i].material=m},
/* to 0 펼침, 1 상자. 접을 때는 끝 가지부터 차례로 */
async fold(B,to,ms=420){const ds=[...new Set(hinges.map(o=>o.dep))].sort((a,b)=>to?b-a:a-b);for(const k of ds){if(B.closed)return;const L=hinges.filter(o=>o.dep===k),from=L.map(o=>o.v);await B.tween(ms,t=>L.forEach((o,i)=>bend(o,from[i]+(to-from[i])*t)));snd('tick')}},
set(v){hinges.forEach(o=>bend(o,v))},
async half(B,v,ms=700){const from=hinges.map(o=>o.v);await B.tween(ms,t=>hinges.forEach((o,i)=>bend(o,from[i]+(v-from[i])*t)))},
pos(i,up=0){g.updateWorldMatrix(true,true);return faces[i].localToWorld(V3(0,up,0))}}};
/* 두꺼운 매트 */
const mat=(B,w,d,x,z,c,tag)=>{const m=new T.Mesh(new RB(w,.16,d,5,.07),paper(c));m.position.set(x,-.14,z);m.receiveShadow=true;if(tag===undefined)m.userData.through=1;else m.userData.tap=tag;B.root.add(m);return m};
const net=(el,c)=>{const B=desk(el,{theta:0,phi:.5,orbit:false,pad:[.05,.04,.05,.04]});let d,P,N=[],cards=[],put={},sel=null,busy=false,slot=[],cords=[],gen=0,tray=null,high=.4;
/* 접히는 면이 화면 위로 잘리지 않게, 접는 중의 가장 높은 곳을 잰다 */
const rise=(L,vs)=>{let h=.4;for(const n of L){for(const v of vs){n.set(v);n.g.updateWorldMatrix(true,true);h=Math.max(h,new T.Box3().setFromObject(n.g).max.y)}n.set(0)}return h};
/* 마주 보는 짝: 두 면의 가장자리에 같은 색 테두리를 두르고, 접는 선을 따라 끈으로 잇는다. 눈은 가리지 않는다 */
const link=(i,j,k)=>{const col=plastic(PAIR[k],.35),g=new T.Group(),at=n=>[d.cells[n][0]-(P.w-1)/2,d.cells[n][1]-(P.d-1)/2];
for(const n of[i,j]){const[x,z]=at(n);for(const[a,b,w,h]of[[0,-.425,.92,.07],[0,.425,.92,.07],[-.425,0,.07,.78],[.425,0,.07,.78]]){const m=new T.Mesh(new RB(w,.035,h,2,.015),col);m.position.set(x+a,.062,z+b);g.add(m)}}
const A=at(i),Z=at(j),C=p=>[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>({c:[p[0]+a*.5,p[1]+b*.5],s:[a,b],p}));let best=null;for(const a of C(A))for(const b of C(Z)){const v=Math.abs(a.c[0]-b.c[0])+Math.abs(a.c[1]-b.c[1]);if(!best||v<best[0])best=[v,a,b]}
const[,a,b]=best,o=(k-1)*.045,y=.07+k*.004,pt=(x,z)=>V3(x,y,z),path=new T.CurvePath(),P0=[pt(a.p[0]+a.s[0]*.42,a.p[1]+a.s[1]*.42),pt(a.c[0]+o,a.c[1]+o),pt(b.c[0]+o,a.c[1]+o),pt(b.c[0]+o,b.c[1]+o),pt(b.p[0]+b.s[0]*.42,b.p[1]+b.s[1]*.42)];
for(let n=1;n<P0.length;n++)if(P0[n].distanceTo(P0[n-1])>.01)path.add(new T.LineCurve3(P0[n-1],P0[n]));g.add(new T.Mesh(new T.TubeGeometry(path,160,.022,8),col));for(const p of[P0[0],P0[P0.length-1]]){const m=new T.Mesh(new T.SphereGeometry(.055,16,12),col);m.position.copy(p);g.add(m)}
g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.userData.skip=1}});B.root.add(g);cords.push(g);B.wake(60);return g};
const card=(v,x,z)=>{const g=new T.Group(),m=new T.Mesh(new RB(.82,.14,.82,4,.05),plastic('#fffdf6',.4)),f=flat(pipMat(v).map,.74,.74);f.position.y=.075;m.castShadow=m.receiveShadow=true;g.add(m,f);g.position.set(x,.09,z);g.userData.tap='c'+v;B.root.add(g);return{g,v,home:[x,z],on:null}};
const move=(g,x,y,z,ms=260)=>{const p=g.position.clone(),q=V3(x,y,z);return B.tween(ms,t=>{g.position.lerpVectors(p,q,t);g.position.y+=Math.sin(t*Math.PI)*.5})};
const pick=k=>{if(sel){sel.g.scale.setScalar(1);if(sel.on===null)sel.g.position.y=.09}sel=k;if(k){k.g.scale.setScalar(1.16);k.g.position.y=.26}B.wake(80)};
const back=k=>{delete put[k.on];k.on=null;return move(k.g,k.home[0],.09,k.home[1])};
const adj=(i,j)=>Math.abs(d.cells[i][0]-d.cells[j][0])+Math.abs(d.cells[i][1]-d.cells[j][1])===1;
const ring=(i,col,ms)=>{const s=slot[i],r=new T.Group(),m=plastic(col,.35);for(const[x,z,a,b]of[[0,-s.d/2,s.w,.13],[0,s.d/2,s.w,.13],[-s.w/2,0,.13,s.d],[s.w/2,0,.13,s.d]]){const k=new T.Mesh(new RB(a,.12,b,3,.04),m);k.position.set(s.x+x,-.04,s.z+z);k.userData.skip=1;r.add(k)}B.root.add(r);B.wake(60);if(ms)setTimeout(()=>{B.root.remove(r);B.wake(60)},ms)};
const onTap=t=>{if(c.lock)return;
if(d.l===0){const i=+t;if(i===d.paint)return c.note('칠한 면이에요. 이 면과 마주 보는 면을 눌러요.');if(i===d.a){snd('ok');P.skin(i,'c:'+PAINT[d.color][1]);B.wake(80);return c.good()}snd('tick');B.shake(P.faces[i]);return c.wrong(adj(i,d.paint)?'칠한 면과 변이 맞닿은 면은 마주 볼 수 없어요. 접으면 바로 옆에 와요.':'접었을 때 어느 쪽으로 가는지 다시 따라가 봐요. 한 줄로 놓인 세 면의 양 끝은 마주 봐요.')}
if(d.l===2){const i=+t;if(i===d.a){snd('ok');ring(i,GRN);return c.good()}snd('tick');ring(i,'#8d8d8d',900);return c.wrong(d.ask==='no'?'이 전개도는 접으면 정육면체가 돼요. 두 면이 겹치는 것을 찾아요.':'이 전개도는 접으면 두 면이 겹쳐요. 여섯 면이 빈 곳 없이 덮이는 것을 찾아요.')}
if(String(t)[0]==='c'){const k=cards.find(k=>k.v===+String(t).slice(1));snd('tap');if(k.on!==null){back(k);return pick(null)}return pick(sel===k?null:k)}
const i=+t;if(put[i]){const k=put[i];snd('tap');back(k);if(!sel)return}
if(!d.empty.includes(i))return c.note('눈이 이미 있는 면이에요. 비어 있는 면에 놓아요.');if(!sel)return c.note('먼저 아래에 있는 눈 카드를 눌러요.');const k=sel;pick(null);k.on=i;put[i]=k;/* 펼친 종이의 자리 */const x=d.cells[i][0]-(P.w-1)/2,z=d.cells[i][1]-(P.d-1)/2;move(k.g,x,.12,z).then(()=>snd('clack'))};
idle(B,t=>{if(sel){sel.g.position.y=.26+Math.sin(t*4)*.05;return}if(busy||!P||c.lock)return false;(d.l===2?N.map(n=>n.g):[P.g]).forEach((g,i)=>{g.position.y=.012+Math.sin(t*1.7+i)*.012})});
return{desk:B,set(q){d=q;gen++;B.clear();N=[];cards=[];put={};sel=null;slot=[];cords=[];tray=null;busy=false;B.onTap=onTap;
if(d.l===2){const W=5.5,D=d.nets.some(n=>Math.max(...n.map(p=>p[1]))>2)?4.4:3.5;d.nets.forEach((cells,i)=>{const x=(i%2?.5:-.5)*(W+.14),z=(i>1?.5:-.5)*(D+.14);cutMat(B,W,D,x,z,i);slot[i]={x,z,w:W,d:D};const h=new T.Group();h.position.set(x,0,z);B.root.add(h);const n=netPaper(cells,h);n.g.traverse(o=>{if(o.isMesh)o.userData.skip=1});N.push(n)});P=N[d.a];high=rise(N,[.5]);B.pad=[.03,.02,.02,.02];B.fit([-W-.07,0,-D-.07],[W+.07,high,D+.07])}
else{P=netPaper(d.cells,B.root);P.faces.forEach((m,i)=>m.userData.tap=i);
if(d.l===0){P.skin(d.paint,'c:'+PAINT[d.color][1]);cutMat(B,P.w+1,P.d+1,0,0);B.pad=[.05,.04,.05,.04];high=rise([P],[.5,.72]);B.fit([-P.w/2-.5,0,-P.d/2-.5],[P.w/2+.5,high,P.d/2+.5])}
else{d.given.forEach(i=>P.skin(i,'p:'+d.face[i]));const z=P.d/2+1.25,w=Math.max(P.w,4.4);cutMat(B,P.w+.6,P.d+.6,0,0);/* 다른 놀이와 같은 나무 받침과 테두리 */tray=B.tray(3.3,.72,{grid:false});tray.position.z=z;cards=d.cards.map((v,i)=>card(v,(i-1)*1.2,z));B.pad=[.04,.03,.04,.03];high=rise([P],[.5,.72]);B.fit([-w/2-.3,0,-P.d/2-.35],[w/2+.3,high,z+.92])}}},
check(){if(d.l!==1||c.lock)return;if(d.empty.some(i=>!put[i]))return c.wrong('아직 빈 면이 있어요. 카드를 모두 놓아요.');if(d.empty.every((i,k)=>put[i].v===d.a[k])){snd('ok');return c.good()}c.wrong('마주 보는 두 면의 눈을 더해서 7이 안 되는 짝이 있어요. 접었을 때 마주 보는 면을 다시 찾아봐요.')},
async hint(i){if(busy)return;busy=true;const g=gen,L=d.l===2?N:[P];if(i===0||d.l===2&&i===1){await Promise.all(L.map(n=>n.half(B,.5)));await sleep(1100);if(g!==gen)return;await Promise.all(L.map(n=>n.half(B,0,500)))}
else{const n=L[0];let line=null;for(let a=0;a<6&&!line&&d.l<2&&i===1;a++)for(let b=a+1;b<6;b++){const p=d.cells[a],q=d.cells[b],mid=[(p[0]+q[0])/2,(p[1]+q[1])/2];if((p[0]===q[0]&&Math.abs(p[1]-q[1])===2||p[1]===q[1]&&Math.abs(p[0]-q[0])===2)&&d.cells.some(k=>k[0]===mid[0]&&k[1]===mid[1])){line=[a,b];break}}
if(line){const[a,b]=line,t=link(a,b,0),h=B.hand('한 칸 건너는 마주 봐요',V3(0,.8,-P.d/2-.3),{c:'#5b2fa8'});await sleep(2000);h.off();B.root.remove(t)}
else{await n.half(B,.72);await sleep(1300);if(g!==gen)return;await n.half(B,0,500)}}if(g===gen)busy=false;B.wake(60)},
async explain(){busy=true;gen++;B.onTap=null;B.bar.innerHTML='';B.wipe();pick(null);cords.forEach(x=>B.root.remove(x));await Promise.all(d.l===2?N.map(n=>n.half(B,0,1)):[P.half(B,0,1)]);
if(d.l===2){B.pad=[.14,.02,.02,.02];await B.look(0,.62,450);await Promise.all(N.map(n=>n.fold(B,1)));if(B.closed)return;await B.wait(500);
for(let i=0;i<4;i++){const n=N[i],s=slot[i],ok=window.NET.isNet(d.nets[i]);if(!ok){const nn=window.NET.normals(d.nets[i]).map(String);nn.forEach((v,j)=>{if(nn.indexOf(v)!==nn.lastIndexOf(v))n.skin(j,'c:#ff9a3d')})}ring(i,ok?GRN:ORG);B.hand(ok?'상자가 돼요':'두 면이 겹쳐요',V3(s.x,0,s.z+s.d/2-.4),{c:ok?'#1c7a45':'#a8381a'});snd('tap');await B.wait(800)}
B.hand(d.ask==='no'?'겹치는 전개도는 상자가 안 돼요':'겹치지 않아야 상자가 돼요',V3(0,.6,-slot[0].d-.6),{big:1,c:'#0b5ea8'});await B.wait(400);return}
/* 카드는 면의 그림이 된다 */
if(d.l===1){cards.forEach(k=>B.root.remove(k.g));B.root.remove(tray);d.empty.forEach((i,k)=>P.skin(i,'p:'+d.a[k]))}
const w=Math.max(P.w,3)/2,top=V3(0,1.6,-P.d/2-.2);B.pad=[.17,.04,.04,.04];B.fit([-w-.4,0,-P.d/2-.3],[w+.4,Math.max(1.3,high),P.d/2+1.1],450);
let t=B.hand('접어 볼게요',top,{c:'#5a3413'});await B.look(.5,.85,500);await P.fold(B,1,560);if(B.closed)return;await B.wait(800);t.off();t=B.hand('다시 펼치고 마주 보는 면을 이어요',top,{c:'#5a3413'});await P.fold(B,0,330);await B.look(0,.42,450);t.off();
const pairs=[],used=new Set();for(let i=0;i<6;i++)if(!used.has(i)){const j=window.NET.opp(d.cells,i);used.add(i).add(j);pairs.push([i,j])}
const L=d.l===0?[...pairs.filter(p=>p.includes(d.paint)),...pairs.filter(p=>!p.includes(d.paint))]:pairs;
/* 식은 전개도 밖 아래쪽에 짝마다 하나씩, 테두리와 같은 색 */
for(let k=0;k<3;k++){const[i,j]=L[k];link(i,j,k);snd('tap');
if(d.l===1){const[g,e]=d.given.includes(i)?[i,j]:[j,i];B.hand(`7－${d.face[g]}＝${d.face[e]}`,V3((k-1)*1.45,0,P.d/2+.75),{c:HANDC[k]})}
else if(k===0)B.hand('같은 색 테두리끼리 마주 봐요',V3(0,0,P.d/2+.75),{c:'#5a3413'});await B.wait(850)}
B.hand(d.l===0?`${PAINT[d.color][0]} 면의 짝을 찾았어요`:'마주 보는 눈의 합은 7',top,{big:1,c:'#0b5ea8'});await B.wait(400)},
async solve(){if(d.l===0)return tap(B,P.pos(d.a,.05));if(d.l===2){const s=slot[d.a];return tap(B,[s.x,0,s.z])}
for(let k=0;k<3;k++){const card=cards.find(x=>x.v===d.a[k]);await tap(B,card.g.position.clone());await sleep(120);await tap(B,P.pos(d.empty[k],.05));await sleep(420)}press()},
close:B.close}};
mini('q-net',net,d=>{const base={kind:'board',hint:(b,i)=>b.hint(i),after:b=>b.explain()};
if(d.l===0){const n=PAINT[d.color][0];return{...base,q:`이 전개도를 접어 정육면체를 만들어요. ${n} 면과 마주 보는 면은 어느 것일까요? 그 면을 눌러요.`,say:'머릿속으로 종이를 접어 보세요.',tips:['종이를 반쯤 접어 볼게요.','한 줄로 이어진 세 면에서 양 끝의 두 면은 마주 봐요.','변이 맞닿은 면은 접으면 옆에 와요. 마주 볼 수 없어요.'],win:`맞았어요! 그 면이 ${n} 면과 마주 봐요.`,seen:'접었다가 펼치면서 마주 보는 면을 이어 볼게요.'}}
if(d.l===1)return{...base,q:'접으면 주사위가 되는 전개도예요. 마주 보는 면의 눈의 합이 7이 되도록 빈 면 세 곳에 눈 카드를 놓아요.',check:1,say:'카드를 누른 다음 비어 있는 면을 눌러요. 놓은 카드를 누르면 돌아와요.',tips:['종이를 반쯤 접어 볼게요.','한 줄로 이어진 세 면에서 양 끝의 두 면은 마주 봐요.','눈이 있는 면의 짝부터 하나씩 찾아봐요.'],win:'맞았어요! 마주 보는 눈의 합이 모두 7인 주사위예요.',seen:'마주 보는 면을 이어서 보여 드릴게요.'};
return{...base,q:d.ask==='no'?'전개도 넷 가운데 접었을 때 정육면체가 되지 않는 것이 하나 있어요. 그것을 눌러요.':'전개도 넷 가운데 접었을 때 정육면체가 되는 것은 하나뿐이에요. 그것을 눌러요.',say:'전개도 하나를 눌러 골라요.',tips:['모두 반쯤 접어 볼게요.','다시 접어 볼게요. 어느 면이 같은 자리로 가는지 살펴봐요.','네 면이 한 줄일 때, 남은 두 면은 줄의 서로 다른 쪽에 있어야 해요.'],win:d.ask==='no'?'맞았어요! 이 전개도는 접으면 두 면이 겹쳐요.':'맞았어요! 이 전개도만 정육면체가 돼요.',seen:'넷을 모두 접어 볼게요.'}});
/* ================= 종이 접기 부품 ================= */
const DZ=.056,PT=.046;
const creaseMat=new T.LineBasicMaterial({color:'#6b4a22',transparent:true,opacity:.45});
const side=(p,f)=>(p[0]-f.c[0])*f.u[0]+(p[1]-f.c[1])*f.u[1];
/* k번째 접기(앞에서 2의 k제곱 겹)를 phi만큼: 겹친 종이 위를 넘어간다 */
const foldM=(f,k,phi)=>{const H=(2*2**k-1)/2*DZ,u=V3(f.u[0],0,f.u[1]),ax=u.cross(Y).normalize(),P=V3(f.c[0],H,f.c[1]);return new T.Matrix4().makeTranslation(P.x,P.y,P.z).multiply(new T.Matrix4().makeRotationAxis(ax,phi)).multiply(new T.Matrix4().makeTranslation(-P.x,-P.y,-P.z))};
const pose=(pc,folds,a)=>{const M=new T.Matrix4();folds.forEach((f,k)=>{if(pc.moved[k]&&a[k]>0)M.premultiply(foldM(f,k,Math.PI*a[k]))});pc.g.matrix.copy(M);pc.g.matrixWorldNeedsUpdate=true};
/* 뚫린 구멍의 가장자리: 종이 속살이 보인다 */
const rimMat=plastic('#fff8ea',.7),rim=(x,y,z,r)=>{const m=new T.Mesh(new T.TorusGeometry(r,r*.075,10,44),rimMat);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.castShadow=true;m.userData.skip=m.userData.slab=1;m.raycast=()=>{};return m};
const slab=(poly,holes,y0,y1,m)=>{const s=new T.Shape(poly.map(p=>new T.Vector2(p[0],-p[1])));for(const h of holes){const c=new T.Path();c.absarc(h[0],-h[1],.27,0,Math.PI*2,true);s.holes.push(c)}const g=new T.ExtrudeGeometry(s,{depth:y1-y0,bevelEnabled:false,curveSegments:20});g.rotateX(-Math.PI/2);g.translate(0,y0,0);const me=new T.Mesh(g,m);me.castShadow=me.receiveShadow=true;return me};
/* 종이 한 조각: 위는 앞면 색, 아래는 뒷면 색 */
const piece=(parent,poly,moved,front,back,folds)=>{const g=new T.Group();g.matrixAutoUpdate=false;parent.add(g);const pc={g,poly,moved};pc.draw=hs=>{g.children.filter(o=>o.userData.slab).forEach(o=>{g.remove(o);o.geometry.dispose()});for(const[a,b,m]of[[0,PT/2,front],[-PT/2,0,back]]){const s=slab(poly,hs,a,b,m);s.userData.slab=1;g.add(s)}for(const h of hs)for(const y of[PT/2,-PT/2])g.add(rim(h[0],y,h[1],.27))};pc.draw([]);
/* 접는 선. folds를 주면 둘레 가운데 그 접기의 선 위에 있는 변만 그리고 몇 번째 접기인지 적어 둔다 */
const at=(p,k)=>{for(let j=0;j<k;j++)if(moved[j])p=window.PAPER2.reflect(p,folds[j]);return p};
const sets={};poly.forEach((p,i)=>{const q=poly[(i+1)%poly.length];let n=1;if(folds){if([0,1].some(j=>p[j]===q[j]&&(Math.abs(p[j])<1e-6||Math.abs(p[j]-4)<1e-6)))return;n=folds.findIndex((f,k)=>Math.abs(side(at(p,k),f))<1e-3&&Math.abs(side(at(q,k),f))<1e-3)+1;if(!n)return}(sets[n]=sets[n]||[]).push(p,q)});
for(const n in sets)for(const y of[PT/2+.002,-PT/2-.002]){const l=new T.LineSegments(new T.BufferGeometry().setFromPoints(sets[n].map(p=>V3(p[0],y,p[1]))),creaseMat);l.raycast=()=>{};l.userData.crease=+n;g.add(l)}return pc};
/* 다각형을 접는 선으로 자른다(처음 좌표 o와 지금 좌표 c를 함께) */
const cut=(pts,f,sign)=>{const o=[];pts.forEach((a,i)=>{const b=pts[(i+1)%pts.length],da=side(a.c,f)*sign,db=side(b.c,f)*sign;if(da>=-1e-6)o.push(a);if(da>1e-6&&db<-1e-6||da<-1e-6&&db>1e-6){const t=da/(da-db),mix=k=>a[k].map((v,j)=>v+(b[k][j]-v)*t);o.push({o:mix('o'),c:mix('c')})}});return o};
const area=p=>Math.abs(p.reduce((t,a,i)=>{const b=p[(i+1)%p.length];return t+a.c[0]*b.c[1]-b.c[0]*a.c[1]},0))/2;
const split=folds=>{let L=[{pts:[[0,0],[4,0],[4,4],[0,4]].map(p=>({o:p,c:p})),moved:[]}];folds.forEach(f=>{const next=[];for(const s of L){const stay=cut(s.pts,f,-1),go=cut(s.pts,f,1);if(stay.length>2&&area(stay)>1e-3)next.push({pts:stay,moved:[...s.moved,false]});if(go.length>2&&area(go)>1e-3)next.push({pts:go.map(a=>({o:a.o,c:window.PAPER2.reflect(a.c,f)})),moved:[...s.moved,true]})}L=next});return L.map(s=>({poly:s.pts.map(a=>a.o),moved:s.moved}))};
const run1=(B,a,k,to,ms,all)=>{const from=a[k];return B.tween(ms,t=>{a[k]=from+(to-from)*t;all()})};
/* ================= 접어서 구멍 뚫기 ================= */
const TINT=['#f07f8e','#57b7e6','#6cc583','#f6b73c'],WHITE='#fffaf2';
const punchB=(el,c)=>{const B=desk(el,{theta:0,phi:.25,orbit:false,pad:[.04,.03,.12,.03]});let d,src,pcs=[],a=[],ans,sheet,on=new Set(),tok=0,tool,S=.7,srcAt,ansAt,picts=[];const AS=1.18;
/* 접는 선은 그 접기를 해 본 뒤에만 보이고, 펼쳐도 남는다 */
let done=[];const all=()=>{a.forEach((v,k)=>{if(v>.02)done[k]=true});pcs.forEach(p=>{pose(p,d.folds,a);p.g.children.forEach(o=>{if(o.userData.crease)o.visible=!!done[o.userData.crease-1]})})};
const inPoly=(h,P)=>{let n=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>h[1])!==(P[j][1]>h[1])&&h[0]<(P[j][0]-P[i][0])*(h[1]-P[i][1])/(P[j][1]-P[i][1])+P[i][0])n=!n;return n};
const reholes=()=>{const hs=d.grow[d.grow.length-1];pcs.forEach(p=>p.draw(hs.filter(h=>inPoly(h,p.poly))))};
const build=()=>{src.clear();done=[];pcs=split(d.folds).map(s=>piece(src,s.poly,s.moved,sheetMat(TINT[d.color]),sheetMat(WHITE),d.folds));a=d.folds.map(()=>0);all()};
const folded=()=>{build();a=a.map(()=>1);all();reholes();spines();B.wake(60)};
const topY=()=>(2**d.folds.length-1)*DZ;
/* 접힌 모서리: 겹이 이어진 쪽을 막아 준다 */
const spines=()=>{let poly=pcs[0].poly;d.folds.forEach((f,k)=>{if(pcs[0].moved[k])poly=poly.map(p=>window.PAPER2.reflect(p,f))});const m=sheetMat(TINT[d.color]),h=topY()+PT;poly.forEach((p,i)=>{const q=poly[(i+1)%poly.length];if(!d.folds.some(f=>Math.abs(side(p,f))<1e-3&&Math.abs(side(q,f))<1e-3))return;const len=Math.hypot(q[0]-p[0],q[1]-p[1]),w=new T.Mesh(new RB(len,h,.05,3,.022),m);w.position.set((p[0]+q[0])/2,topY()/2,(p[1]+q[1])/2);w.rotation.y=Math.atan2(-(q[1]-p[1]),q[0]-p[0]);w.castShadow=true;w.userData.skip=1;w.userData.spine=1;src.add(w)})};
/* 뚫려 나온 동그란 종잇조각: 톡 튀어 나갔다가 치워진다 */
const bit=(p,n)=>{const s=new T.Mesh(new T.CylinderGeometry(.2,.2,.035,28),sheetMat(TINT[d.color]));s.castShadow=s.receiveShadow=true;s.userData.skip=1;src.add(s);const from=V3(p[0],topY()+.1,p[1]),to=V3(p[0]+1.1,.1,p[1]+.5+n*.2);B.tween(600,t=>{s.position.lerpVectors(from,to,t);s.position.y+=Math.sin(t*Math.PI)*1.1;s.rotation.set(t*7,0,t*5);s.scale.setScalar(t<.7?1:(1-t)/.3+.01)}).then(()=>{src.remove(s);s.geometry.dispose();B.wake(60)})};
/* 접은 차례를 알려 주는 작은 그림: 접기 전 모양, 접는 선, 넘기는 쪽 화살표. 구멍은 그리지 않는다 */
const picture=k=>canvasTex(384,384,(q,w,h)=>{fiber(q,w,h,'#fff8e4');const R=window.PAPER2.reflect,f=d.folds[k],U=72,X=x=>48+x*U,Z=z=>72+z*U,L=split(d.folds).map(p=>({mv:p.moved[k],pts:p.poly.map(v=>{for(let j=0;j<k;j++)if(p.moved[j])v=R(v,d.folds[j]);return v})}));
const path=pts=>{q.beginPath();pts.forEach((v,i)=>i?q.lineTo(X(v[0]),Z(v[1])):q.moveTo(X(v[0]),Z(v[1])));q.closePath()};
q.setLineDash([8,8]);q.strokeStyle='#b7a98c';q.lineWidth=4;q.strokeRect(X(0),Z(0),4*U,4*U);q.setLineDash([]);
q.strokeStyle='#33465c';q.lineWidth=12;q.lineJoin='round';for(const p of L){path(p.pts);q.stroke()}for(const p of L){path(p.pts);q.fillStyle=TINT[d.color];q.fill();q.lineWidth=2;q.strokeStyle=TINT[d.color];q.stroke()}
const inside=(v)=>L.some(p=>inPoly(v,p.pts)),t=[-f.u[1],f.u[0]],on=[];for(let s=-6;s<=6;s+=.02){const v=[f.c[0]+t[0]*s,f.c[1]+t[1]*s];if(inside([v[0]+f.u[0]*.03,v[1]+f.u[1]*.03])||inside([v[0]-f.u[0]*.03,v[1]-f.u[1]*.03]))on.push(v)}
if(on.length>1){const A=on[0],B1=on[on.length-1];q.lineCap='butt';for(const[c,lw]of[['#fff',13],['#24303f',7]]){q.setLineDash([17,12]);q.strokeStyle=c;q.lineWidth=lw;q.beginPath();q.moveTo(X(A[0]),Z(A[1]));q.lineTo(X(B1[0]),Z(B1[1]));q.stroke()}q.setLineDash([])}
let cx=0,cz=0,sum=0;for(const p of L){if(!p.mv)continue;const ar=area(p.pts.map(v=>({c:v}))),m=p.pts.reduce((t,v)=>[t[0]+v[0]/p.pts.length,t[1]+v[1]/p.pts.length],[0,0]);cx+=m[0]*ar;cz+=m[1]*ar;sum+=ar}
const from=[cx/sum,cz/sum],to=R(from,f),mid=[(from[0]+to[0])/2,(from[1]+to[1])/2];let n=[-(to[1]-from[1]),to[0]-from[0]];const len=Math.hypot(...n)||1;n=n.map(v=>v/len);if(n[1]>0||n[1]===0&&n[0]<0)n=n.map(v=>-v);const c=[mid[0]+n[0]*1.1,mid[1]+n[1]*1.1];
const ang=Math.atan2(Z(to[1])-Z(c[1]),X(to[0])-X(c[0])),head=(s)=>{q.beginPath();q.moveTo(X(to[0])+Math.cos(ang)*s*.5,Z(to[1])+Math.sin(ang)*s*.5);q.lineTo(X(to[0])+Math.cos(ang+2.5)*s,Z(to[1])+Math.sin(ang+2.5)*s);q.lineTo(X(to[0])+Math.cos(ang-2.5)*s,Z(to[1])+Math.sin(ang-2.5)*s);q.closePath()};q.lineCap='round';
for(const[col,lw,s]of[['#fff',22,44],['#c4241a',11,36]]){q.strokeStyle=col;q.lineWidth=lw;q.beginPath();q.moveTo(X(from[0]),Z(from[1]));q.quadraticCurveTo(X(c[0]),Z(c[1]),X(to[0]),Z(to[1]));q.stroke();head(s);q.fillStyle=col;q.fill();if(col==='#fff'){q.lineWidth=10;q.stroke()}}
q.fillStyle=PAIR[k];q.beginPath();q.arc(52,48,38,0,7);q.fill();q.fillStyle='#fff';q.font='900 52px "Pretendard Variable",sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText(k+1,52,51)});
const pictCard=(k,x,z,w)=>{const m=new T.Mesh(new RB(w+.06,.07,w+.06,3,.03),paper('#e8d7ae')),f=new T.Mesh(new T.PlaneGeometry(w,w),new T.MeshBasicMaterial({map:picture(k),toneMapped:false}));m.position.set(x,-.02,z);f.rotation.x=-Math.PI/2;f.position.set(x,.018,z);m.castShadow=m.receiveShadow=true;m.userData.through=f.userData.through=1;B.root.add(m,f);return{lift(v){m.position.y=v-.02;f.position.y=v+.018;B.wake(80)}}};
/* 펀치: 내려와서 구멍을 뚫고 올라간다 */
const punchAt=async(p,r)=>{tool.visible=true;tool.position.set(p[0],2.2,p[1]);const low=topY()+.05;await B.tween(260,t=>tool.position.y=2.2+(low-2.2)*t);if(r!==tok)return;snd('clack');await B.tween(220,t=>tool.position.y=low+(2.2-low)*t)};
/* 접는 모습을 차례로. 움직임을 줄인 화면에서는 한 장면씩 멈추어 보여 준다 */
const show=async replay=>{const r=++tok;B.wipe();tool.visible=false;
/* 움직임을 줄인 화면은 처음부터 다 접고 뚫은 모습. 다시 보기는 차례 그림을 하나씩 들어 준다 */
if(calm()){folded();if(replay)for(const k of picts){if(r!==tok||B.closed)return;k.lift(.3);await sleep(600);k.lift(0)}return}
build();const gap=()=>sleep(260);B.wake(60);await gap();
for(let k=0;k<d.folds.length;k++){if(r!==tok||B.closed)return;
/* 접는 차례를 넘어가는 종이 위에 잠깐 쓴다 */
let cx=0,cz=0,n=0;pcs.forEach(p=>{if(!p.moved[k])return;const c=V3(p.poly.reduce((t,q)=>t+q[0],0)/p.poly.length,0,p.poly.reduce((t,q)=>t+q[1],0)/p.poly.length).applyMatrix4(p.g.matrix);cx+=c.x;cz+=c.z;n++});
const h=B.hand('①②③'[k],V3(srcAt[0]+(cx/n-2)*S,.6,srcAt[1]+(cz/n-2)*S),{big:1,c:'#0b5ea8'});picts[k].lift(.3);await sleep(350);await run1(B,a,k,1,800,all);snd('whoosh');await gap();h.off();picts[k].lift(0)}
if(r===tok&&!B.closed)spines();
for(const p of d.punch){if(r!==tok||B.closed)return;await punchAt(p,r)}
if(r!==tok||B.closed)return;reholes();tool.visible=false;snd('hole');d.punch.forEach((p,n)=>bit(p,n));B.wake(100)};
const cellPos=i=>[ansAt[0]+((i%4)-1.5)*AS,.09,ansAt[1]+(Math.floor(i/4)-1.5)*AS];
/* 펼친 색종이: 왼쪽과 같은 색, 옅은 칸 선. 고른 칸은 정말로 뚫려 아래 매트가 보인다 */
const openMat=memo(col=>{const t=canvasTex(768,768,(q,w,h)=>{fiber(q,w,h,col);q.strokeStyle='rgba(255,255,255,.62)';q.lineWidth=4;for(let i=1;i<4;i++){q.beginPath();q.moveTo(i*w/4,0);q.lineTo(i*w/4,h);q.moveTo(0,i*h/4);q.lineTo(w,i*h/4);q.stroke()}});t.repeat.set(1/(4*AS),1/(4*AS));t.offset.set(.5,.5);return new T.MeshStandardMaterial({map:t,roughness:.88})});
const drawSheet=()=>{if(sheet){ans.children.forEach(o=>o.geometry.dispose());ans.clear()}const h=2*AS,s=new T.Shape([[-h,-h],[h,-h],[h,h],[-h,h]].map(p=>new T.Vector2(...p)));for(const i of on){const p=new T.Path();p.absarc(((i%4)-1.5)*AS,-(Math.floor(i/4)-1.5)*AS,.31*AS,0,Math.PI*2,true);s.holes.push(p)}const g=new T.ExtrudeGeometry(s,{depth:.09,bevelEnabled:false,curveSegments:28});g.rotateX(-Math.PI/2);sheet=new T.Mesh(g,[openMat(TINT[d.color]),paper(WHITE)]);sheet.position.set(ansAt[0],.01,ansAt[1]);sheet.castShadow=sheet.receiveShadow=true;ans.add(sheet);for(const i of on)ans.add(rim(cellPos(i)[0],.1,cellPos(i)[2],.31*AS));B.wake(60)};
const toggle=i=>{if(c.lock)return;if(on.has(i)){on.delete(i);snd('tick')}else{on.add(i);snd('hole')}drawSheet()};
idle(B,t=>{if(!ans||c.lock)return false;ans.position.y=Math.sin(t*1.5)*.008});
return{desk:B,set(q){d=q;tok++;B.clear();on=new Set();sheet=null;B.onTap=t=>toggle(+t);
const k=document.querySelector('#board'),tall=k.clientWidth/k.clientHeight<.82;
srcAt=tall?[0,-4.6]:[-1.85,-.85];ansAt=tall?[0,1.85]:[2.65,0];
const holder=new T.Group();holder.position.set(srcAt[0]-2*S,0,srcAt[1]-2*S);holder.scale.setScalar(S);B.root.add(holder);src=new T.Group();holder.add(src);
cutMat(B,4*S+.5,4*S+.5,srcAt[0],srcAt[1],undefined,1);cutMat(B,4*AS+.34,4*AS+.34,ansAt[0],ansAt[1],undefined,1);
{const n=d.folds.length,w=n>2?1.12:n>1?1.65:2;picts=d.folds.map((f,k)=>pictCard(k,srcAt[0]+(k-(n-1)/2)*(w+.08),tall?-1.9:1.9,w))}
ans=new T.Group();B.root.add(ans);drawSheet();
/* 누르는 자리(보이지 않음) */
const none=new T.MeshBasicMaterial({visible:false});for(let i=0;i<16;i++){const p=cellPos(i),m=new T.Mesh(new T.PlaneGeometry(AS-.02,AS-.02),none);m.rotation.x=-Math.PI/2;m.position.set(p[0],.12,p[2]);m.userData.tap=i;B.root.add(m)}
tool=new T.Group();const rod=new T.Mesh(new T.CylinderGeometry(.27,.27,.9,28),metal('#c9d2da')),cap=new T.Mesh(new T.CylinderGeometry(.42,.36,.34,28),plastic('#e8412f',.3));rod.position.y=.45;cap.position.y=1.05;for(const m of[rod,cap]){m.castShadow=true;m.userData.skip=1;tool.add(m)}tool.visible=false;holder.add(tool);
B.pad=[.02,.01,.14,.01];if(tall)B.fit([-2.55,0,-6.9],[2.55,.4,4.4]);else B.fit([-3.6,0,-2.55],[5.2,.3,2.55]);
B.tool('접는 모습 다시 보기',()=>{if(!c.lock)show(true)});
/* 단추는 왼쪽 그림 아래 가운데(세로 화면은 놀이판 아래 가운데) */
{const bar=B.bar,put=()=>{const b=bar.firstElementChild;if(!b)return;const x=tall?document.querySelector('#board').clientWidth/2:B.xy([srcAt[0],0,1.9])[0];bar.style.right='auto';bar.style.left=Math.max(6,x-b.offsetWidth/2)+'px'};put();if(!B.placed){B.placed=1;B.S.extra.push(()=>B.put&&B.put())}B.put=put}show()},
check(){if(c.lock)return;const want=new Set(d.a),n=d.a.length,layers=2**d.folds.length;if(on.size===n&&[...on].every(i=>want.has(i))){tok++;tool.visible=false;folded();snd('ok');return c.good()}
if(on.size!==n)return c.wrong(`구멍은 모두 ${n}개예요. 지금은 ${on.size}개를 눌렀어요. 겹친 종이가 ${layers}장이라 한 번 뚫으면 ${layers}개가 생겨요.`);c.wrong('개수는 맞아요. 구멍은 접은 선을 사이에 두고 똑같은 거리에 마주 보며 생겨요.')},
async hint(i){if(i===0)return show(true);if(i===2){const r=++tok;tool.visible=false;folded();src.children.filter(o=>o.userData.spine).forEach(o=>src.remove(o));const k=d.folds.length-1;await run1(B,a,k,.55,600,all);await sleep(1300);if(r!==tok)return;await run1(B,a,k,1,500,all);if(r===tok)spines()}},
async explain(){const r=++tok;B.onTap=null;B.bar.innerHTML='';B.wipe();tool.visible=false;on.clear();drawSheet();folded();B.pad=[.15,.02,.03,.02];await B.look(0,.22,450);
const tall=srcAt[0]===0,head=V3(tall?0:1.3,1,tall?-6.85:-2.8),shown=new Set(),add=hs=>hs.forEach(p=>{const i=Math.floor(p[0])+4*Math.floor(p[1]);if(!shown.has(i)){shown.add(i);on.add(i);drawSheet();/* 새 구멍 둘레가 반짝 */const m=new T.Mesh(new T.TorusGeometry(.36*AS,.035,10,40),plastic('#ffd23f',.3));m.rotation.x=-Math.PI/2;m.position.set(...cellPos(i));m.position.y=.14;m.userData.skip=1;B.root.add(m);B.tween(700,t=>m.scale.setScalar(1.35-.35*t)).then(()=>{B.root.remove(m);B.wake(60)});snd('hole')}});
add(d.grow[0]);let h=B.hand(`뚫은 구멍 ${d.grow[0].length}개`,head,{c:'#5a3413'});await B.wait(900);
const L=x=>V3(ansAt[0]+(x[0]-2)*AS,.14,ansAt[1]+(x[1]-2)*AS);
for(let n=1;n<=d.folds.length;n++){const k=d.folds.length-n,f=d.folds[k];if(r!==tok||B.closed)return;h.off();src.children.filter(o=>o.userData.spine).forEach(o=>src.remove(o));
/* 접은 선을 답 종이에 점선으로 */
const t=[-f.u[1],f.u[0]],ends=[];for(let s=-6;s<=6;s+=.02){const p=[f.c[0]+t[0]*s,f.c[1]+t[1]*s];if(p[0]>=-.01&&p[0]<=4.01&&p[1]>=-.01&&p[1]<=4.01)ends.push(p)}if(ends.length>1){const A=L(ends[0]),Z=L(ends[ends.length-1]),len=A.distanceTo(Z),dir=Z.clone().sub(A).normalize();for(let s=.08;s<len-.1;s+=.36){const m=new T.Mesh(new RB(.2,.05,.07,2,.02),plastic(PAIR[n-1],.4));m.position.copy(A).addScaledVector(dir,s+.1);m.rotation.y=Math.atan2(-dir.z,dir.x);m.userData.skip=1;B.root.add(m)}}
await run1(B,a,k,0,800,all);snd('whoosh');await B.wait(200);add(d.grow[n]);h=B.hand(`펼치면 ${d.grow[n-1].length}×2＝${d.grow[n].length}(개)`,head,{c:HANDC[n-1]});await B.wait(1000)}
h.off();B.hand(`구멍은 모두 ${d.a.length}개`,head,{big:1,c:'#0b5ea8'});await B.wait(400)},
async solve(){for(const i of d.a){await tap(B,cellPos(i));await sleep(50)}press()},
close(){tok++;B.close()}}};
mini('q-punch',punchB,d=>({q:`색종이를 ${d.folds.map((f,i)=>`${'①②③'[i]} ${window.PAPER2.foldName(f)}`).join(', ')} 접은 다음 구멍을 ${d.punch.length}번 뚫었어요. 펼치면 구멍은 어디에 생길까요? 펼친 종이에서 모두 눌러요.`,kind:'board',check:1,say:'칸을 누르면 구멍이 표시돼요. 다시 누르면 지워져요.',tips:['접는 모습을 다시 보여 드릴게요.','구멍 하나를 뚫으면 겹친 장수만큼 구멍이 생겨요.','마지막에 접은 것부터 거꾸로 펼쳐요. 접은 선의 반대쪽에 똑같이 생겨요.'],hint:(b,i)=>b.hint(i),win:`맞았어요! 구멍 ${d.a.length}개의 자리를 모두 찾았어요.`,seen:'거꾸로 펼치면서 구멍을 하나씩 찾아볼게요.',after:b=>b.explain()}));
/* ================= 맨 위에 오는 번호 ================= */
const NUMC=['#fdf0cf','#d9eefb'];
const tagWord={L:'오른쪽 절반을 왼쪽으로',R:'왼쪽 절반을 오른쪽으로',U:'아래 절반을 위로',B:'위 절반을 아래로'};
const numMat=memo(n=>new T.MeshBasicMaterial({map:canvasTex(256,256,q=>{q.fillStyle='#1d2b3a';q.font='900 150px "Pretendard Variable",sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText(n,128,134);if(n==6||n==9)q.fillRect(86,212,84,13)}),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,toneMapped:false}));
const fold=(el,c)=>{const B=desk(el,{theta:0,phi:.42,orbit:false,pad:[.05,.04,.05,.04]});let d,root,holder,pcs=[],a=[],home,busy=0,tok=0,cards=[],wide=true,sc=1;
/* 번호는 어느 쪽이 위로 와도 바로 서게: 위로 올 면(아직 아래를 보고 있을 때)의 방향을 맞춘다 */
const all=()=>pcs.forEach(p=>{pose(p,d.folds,a);let A=[[1,0],[0,1]];d.folds.forEach((f,k)=>{if(p.moved[k]&&a[k]>0)A=A.map(v=>{const s=2*(v[0]*f.u[0]+v[1]*f.u[1]);return[v[0]-s*f.u[0],v[1]-s*f.u[1]]})});
const odd=A[0][0]*A[1][1]-A[0][1]*A[1][0]<0,inv=v=>[A[0][0]*v[0]+A[0][1]*v[1],A[1][0]*v[0]+A[1][1]*v[1]],R=inv([1,0]),U=inv([0,-1]),X=V3(R[0],0,R[1]),Yv=V3(U[0],0,U[1]),m=p.face[odd?1:0];m.matrix.makeBasis(X,Yv,X.clone().cross(Yv)).setPosition(p.x,odd?-PT/2-.003:PT/2+.003,p.z);m.matrixWorldNeedsUpdate=true});
const build=()=>{root.clear();pcs=d.num.map((n,i)=>{const x=i%d.W,z=Math.floor(i/d.W),p=piece(root,[[x,z],[x+1,z],[x+1,z+1],[x,z+1]],[],sheetMat(NUMC[0]),sheetMat(NUMC[1]));
/* 접을 때 움직이는지 */
let q=[x+.5,z+.5];p.moved=d.folds.map(f=>{const m=side(q,f)>0;if(m)q=window.PAPER2.reflect(q,f);return m});
p.x=x+.5;p.z=z+.5;p.face=[0,1].map(i=>{const m=new T.Mesh(new T.PlaneGeometry(.78,.78),numMat(n));m.matrixAutoUpdate=false;m.matrix.makeRotationX(i?Math.PI/2:-Math.PI/2).setPosition(p.x,i?-PT/2-.003:PT/2+.003,p.z);p.g.add(m);return m});p.n=n;return p});a=d.folds.map(()=>0);all()};
/* 작은 꼬리표: 색 동그라미 번호와 또렷한 글씨(큰 그림에 구워 2배 화면에서도 선명하다) */
const tagTex=memo((n,t)=>{const x=canvasTex(1100,224,(q,w,h)=>{fiber(q,w,h,'#fff8e4');q.fillStyle=PAIR[n-1];q.beginPath();q.arc(112,h/2,74,0,7);q.fill();q.textBaseline='middle';q.textAlign='center';q.fillStyle='#fff';q.font='900 98px "Pretendard Variable",sans-serif';q.fillText(n,112,h/2+6);q.fillStyle='#241708';q.textAlign='left';let f=104;q.font=`800 ${f}px "Pretendard Variable",sans-serif`;/* 네 가지 말 가운데 가장 긴 것에 맞춰 모두 같은 크기 */const m=Math.max(...Object.values(tagWord).map(v=>q.measureText(v).width)),room=w-250;if(m>room){f*=room/m;q.font=`800 ${f}px "Pretendard Variable",sans-serif`}q.fillText(t,218,h/2+6)});x.anisotropy=16;return x});
const tagCard=(n,t,x,z,w)=>{const h=w*224/1100,m=new T.Mesh(new RB(w+.06,.07,h+.06,3,.03),paper('#e8d7ae')),f=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tagTex(n,t),toneMapped:false}));m.position.set(x,-.02,z);f.rotation.x=-Math.PI/2;f.position.set(x,.018,z);m.castShadow=m.receiveShadow=true;m.userData.through=f.userData.through=1;B.root.add(m,f);return{lift(v){m.position.y=v-.02;f.position.y=v+.018}}};
idle(B,t=>{if(busy||!d||c.lock)return false;root.position.y=Math.sin(t*1.6)*.012+.015});
return{desk:B,set(q){d=q;tok++;busy=0;B.clear();cards=[];const{W,D}=d;
/* 꼬리표: 정사각형 종이는 옆에, 긴 종이는 아래에 */
{const k=document.querySelector('#board');wide=D===4&&k.clientWidth/k.clientHeight>1.25}sc=W===2?1.9:D===2?1.15:1;const cw=3.5,n=d.folds.length,w=W*sc,h=D*sc,px=wide?-(cw+.35)/2:0,pz=wide?0:-(n*.82+.3)/2;home=[px-w/2,pz-h/2];holder=new T.Group();holder.position.set(home[0],0,home[1]);holder.scale.setScalar(sc);root=new T.Group();holder.add(root);B.root.add(holder);
cutMat(B,w+.5,h+.5,px,pz);
d.folds.forEach((f,i)=>cards.push(tagCard(i+1,tagWord[f.d],wide?px+w/2+.45+cw/2:0,wide?(i-(n-1)/2)*.95:pz+h/2+.75+i*.82,cw)));
build();B.pad=[.04,.03,.04,.03];if(wide)B.fit([px-w/2-.3,0,-h/2-.3],[px+w/2+.45+cw,.4,h/2+.3]);else B.fit([-Math.max(w+.5,cw)/2,0,pz-h/2-.3],[Math.max(w+.5,cw)/2,.4,pz+h/2+.75+(n-1)*.82+.45])},
async hint(i){if(busy||c.lock)return;const r=++tok;busy=1;if(i===0){await run1(B,a,0,1,800,all);await sleep(900);if(r===tok)await run1(B,a,0,0,600,all)}else if(i===1){await run1(B,a,0,.5,500,all);await sleep(1100);if(r===tok)await run1(B,a,0,0,400,all)}else{for(const k of cards){if(r!==tok)break;k.lift(.25);B.wake(100);await sleep(calm()?30:500);k.lift(0)}B.wake(60)}if(r===tok)busy=0},
async explain(){const r=++tok;busy=1;B.bar.innerHTML='';B.wipe();build();root.position.y=0;const{W,D}=d,n=d.order.length;B.pad=[.14,.03,.04,.03];await B.look(0,.55,400);
for(let k=0;k<d.folds.length;k++){if(B.closed||r!==tok)return;cards[k].lift(.2);const h=B.hand(`${k+1}번째 접기, ${2**(k+1)}겹`,V3(home[0]+W*sc/2,1.3,home[1]),{dy:-6,c:'#5a3413'});await run1(B,a,k,1,850,all);snd('whoosh');await B.wait(600);h.off();cards[k].lift(0)}
/* 겹친 장을 맨 위부터 한 줄로 펼친다. 번호는 바로 세운다 */
const from=V3((pcs[0].poly[0][0]+pcs[0].poly[2][0])/2,0,(pcs[0].poly[0][1]+pcs[0].poly[2][1])/2).applyMatrix4(pcs[0].g.matrix).multiplyScalar(sc).add(holder.position);
B.root.children.forEach(o=>{if(o!==holder)o.visible=false});
const cols=n<=4?n:n<=8?4:8,rows=Math.ceil(n/cols),gx=1.22,gz=1.8,spot=i=>[(i%cols-(cols-1)/2)*gx,(Math.floor(i/cols)-(rows-1)/2)*gz],by=new Map(pcs.map(p=>[p.n,p]));
cutMat(B,cols*gx+.3,rows*gz+.3,0,-.1);B.pad=[.14,.03,.04,.03];B.fit([-cols*gx/2-.2,0,-rows*gz/2-.45],[cols*gx/2+.2,.6,rows*gz/2+.35],600);
for(let i=0;i<n;i++){const num=d.order[i],g=new T.Group(),m=new T.Mesh(new RB(1,.06,1,2,.022),sheetMat(i===d.at?'#ffd45c':NUMC[0])),f=new T.Mesh(new T.PlaneGeometry(.78,.78),numMat(num));m.castShadow=m.receiveShadow=true;f.rotation.x=-Math.PI/2;f.position.y=.033;g.add(m,f);B.root.add(g);const[x,z]=spot(i),top=from.clone().setY((n-i)*DZ+.1);g.position.copy(top);by.get(num).g.visible=false;snd('tick');B.tween(360,t=>g.position.set(top.x+(x-top.x)*t,top.y+(.08-top.y)*t+Math.sin(t*Math.PI)*.8,top.z+(z-top.z)*t));await B.wait(n>8?110:230);if(B.closed||r!==tok)return}
await B.wait(450);if(B.closed||r!==tok)return;const mark=(i,t,col)=>B.hand(t,V3(spot(i)[0],.1,spot(i)[1]-.64),{c:col,dy:-4});mark(0,'맨 위','#1c7a45');await B.wait(500);mark(n-1,'맨 아래','#5a3413');if(d.at&&d.at!==n-1){await B.wait(500);mark(d.at,'셋째','#a8381a')}await B.wait(700);
B.hand(`${d.at===0?'맨 위':d.at===n-1?'맨 아래':'위에서 셋째 장'}의 번호는 ${d.a}`,V3(0,.8,-rows*gz/2-.6),{big:1,c:'#0b5ea8'});await B.wait(400)},
solve(){},close(){tok++;B.close()}}};
mini('q-fold',fold,d=>{const n=d.order.length,ask=d.at===0?'맨 위에 보이는 번호':d.at===n-1?'맨 아래에 있는 번호':'위에서 셋째 장의 번호';
return{q:`번호가 앞뒤에 똑같이 비쳐 보이는 종이예요. 꼬리표의 차례대로 접으면 ${ask}는 몇일까요?`,kind:'num',a:d.a,u:'번',say:'머릿속으로 차례대로 접어 보세요.',tips:['첫 번째 접기만 해 볼게요.','접을 때 움직이는 쪽은 뒤집혀서 올라가요. 겹친 순서가 거꾸로 돼요.','꼬리표를 하나씩 따라가며 겹친 번호를 아래부터 적어 봐요.'],hint:(b,i)=>b.hint(i),
near:v=>v!==d.a&&v===d.order[0]?'맨 위에 오는 번호예요. 무엇을 묻는지 다시 읽어 봐요.':v!==d.a&&v===d.order[n-1]?'맨 아래에 있는 번호예요. 무엇을 묻는지 다시 읽어 봐요.':'',win:`맞았어요! ${ask}는 ${d.a}번이에요.`,seen:'차례대로 접은 뒤 겹친 장을 펼쳐 볼게요.',after:b=>b.explain()}});
}
{
/* 수와 추리 놀이판 넷: 디지털 숫자 돌리기, 카드 합 격자, 같은 모양 같은 수, 누가 무엇을 골랐을까. 문제는 mini-deal4.js */
const BR='#a8381a',BL='#0b5ea8';
/* 한 번에 한두 줄만 쓰므로 조금 크게. 좁은 판에서는 너비에 맞춘다 */
const big=n=>{n.e.style.fontSize='clamp(17px,min(5.4vh,4.4vw),32px)';return n};
const J=(n,a,b)=>josa(n,a,b);
const narrow=el=>el.clientWidth<el.clientHeight*.95;
/* 가만히 있어도 조금 움직인다. 판을 새로 차릴 때마다 비우고, 닫히거나 줄인 움직임이면 멈춘다 */
const life=B=>{let L=[];B.S.extra.push(t=>{if(B.closed||calm()||!L.length)return;L.forEach(f=>f(t/1000));B.wake(90)});return{add(f){L.push(f);B.wake(90)},clear(){L=[]}}};
const box=(w,h,d,m,r=.08)=>{const o=new T.Mesh(new RB(w,h,d,5,Math.min(r,h/2-.005)),m);o.castShadow=o.receiveShadow=true;return o};
const block=(w,h,d,c,i=0)=>box(w,h,d,woods(c)[i%4],.1);
/* 윗면에 눕혀 쓰는 글자 */
const flat=(t,o)=>{const m=ink(t,o);m.rotation.x=-Math.PI/2;m.userData.through=1;return m};
/* 누르는 자리를 넉넉하게 하는 보이지 않는 판 */
const pad=(w,d,h=.02)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));return o};
const hop=(B,m,to,ms=380,h=.8)=>{const a=m.position.clone(),b=new T.Vector3(...to);return B.tween(ms,k=>{m.position.lerpVectors(a,b,k);m.position.y+=Math.sin(k*Math.PI)*h})};
/* 줄의 합을 적는 이름표: 수 카드와 헷갈리지 않게 짙은 남색 화살표 꼬리표. up이면 뒤쪽 줄을, 아니면 왼쪽 줄을 가리킨다 */
const tagGeo=()=>{const s=new T.Shape();s.moveTo(-.55,0);s.lineTo(-.27,.37);s.lineTo(.45,.37);s.quadraticCurveTo(.52,.37,.52,.3);s.lineTo(.52,-.3);s.quadraticCurveTo(.52,-.37,.45,-.37);s.lineTo(-.27,-.37);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.14,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:3});g.rotateX(-Math.PI/2);return g};
const arrowTag=(text,up)=>{const g=new T.Group(),b=new T.Mesh(tagGeo(),plastic('#22386b',.42));b.castShadow=b.receiveShadow=true;b.position.y=.03;if(up)b.rotation.y=-Math.PI/2;const n=flat(text,{w:.7,size:.8,color:text==='?'?'#ffd94a':'#fff'});n.position.set(up?0:.09,.206,up?.09:0);g.add(b,n);g.userData.b=b;return g};
/* ============ 디지털 숫자 돌리기 ============ */
const SEG=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
const AT={a:[0,-.66,0],g:[0,0,0],d:[0,.66,0],f:[-.34,-.33,1],b:[.34,-.33,1],e:[-.34,.33,1],c:[.34,.33,1]};
const segGeo=(L,t,h,bv)=>{const s=new T.Shape(),a=L/2,b=t/2;s.moveTo(-a,0);s.lineTo(-a+b,b);s.lineTo(a-b,b);s.lineTo(a,0);s.lineTo(a-b,-b);s.lineTo(-a+b,-b);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:bv>0,bevelSize:bv,bevelThickness:bv,bevelSegments:3});g.rotateX(-Math.PI/2);return g};
const rot=n=>+[...String(n)].reverse().map(c=>({6:9,9:6}[c]??c)).join('');
/* 두꺼운 빛나는 숫자판. 막대 일곱 개의 자리는 꺼져 있어도 옴폭하게 보인다 */
const panel=(B,len,o={})=>{const G=new T.Group(),W=len*1.12+.36,H=2.06;
const shell=box(W+.22,.3,H+.22,metal('#c9d0d9'),.12);shell.position.y=.15;const face=box(W,.12,H,plastic('#14221d',.28),.05);face.position.y=.33;G.add(shell,face);
for(const x of[-1,1])for(const z of[-1,1]){const s=new T.Mesh(new T.CylinderGeometry(.055,.055,.05,16),metal('#eef2f6'));s.position.set(x*(W/2-.1),.4,z*(H/2-.1));G.add(s)}
const lit=new T.MeshStandardMaterial({color:'#7dffb0',emissive:'#2fe57a',emissiveIntensity:1.05,roughness:.35}),hole=new T.MeshStandardMaterial({color:'#050a08',roughness:.8}),rim=new T.MeshStandardMaterial({color:'#4a6258',roughness:.6});
const gOn=segGeo(.6,.15,.045,.012),gH=segGeo(.66,.19,.004,0),D=[];
for(let i=0;i<len;i++){const x=(i-(len-1)/2)*1.12,d={g:new T.Group(),on:{},v:null};d.g.position.set(x,.39,0);G.add(d.g);
for(const[k,[sx,sz,v]]of Object.entries(AT)){const put=(geo,m,dy,dz)=>{const q=new T.Mesh(geo,m);q.position.set(sx,dy,sz+dz);if(v)q.rotation.y=Math.PI/2;q.userData.through=1;d.g.add(q);return q};put(gH,rim,-.004,.022);put(gH,hole,.002,0);const on=put(gOn,lit,.018,0);on.castShadow=false;d.on[k]=on;on.visible=false}
D.push(d)}
const show=(v)=>{const s=v===null||v===undefined?'':String(v);D.forEach((d,i)=>{const c=s[i];d.v=c===undefined?null:+c;for(const k in d.on)d.on[k].visible=c!==undefined&&SEG[+c].includes(k)});B.wake(60)};
show(o.v);(o.p||B.root).add(G);return{G,D,show,lit,W,H,at:i=>(i-(len-1)/2)*1.12}};
const digitBoard=(el,c)=>{const B=desk(el,{theta:0,phi:.42,orbit:false,pad:[.02,.01,.02,.01]}),L=life(B);let d,P=[],slots=[],hist=[],blocks=[],tall;
const fit=(w,h,z0=0,ms=0)=>B.fit([-w/2,0,z0-h/2],[w/2,.5,z0+h/2],ms);
const fill=()=>{P[0].show(slots.slice(0,slots.findIndex(x=>x===null)<0?3:undefined).join(''));P[0].D.forEach((q,i)=>{const v=slots[i];for(const k in q.on)q.on[k].visible=v!==null&&SEG[v].includes(k);q.v=v});B.wake(60)};
const putD=v=>{if(c.lock)return;const i=slots.indexOf(null);if(i<0){c.note('세 자리가 다 찼어요. 판의 숫자를 누르면 지워져요.');return}hist.push(slots.slice());slots[i]=v;snd('clack');fill()};
const clearAt=i=>{if(c.lock||slots[i]===null)return;hist.push(slots.slice());slots[i]=null;snd('tick');fill()};
B.onTap=t=>{if(!d)return;if(d.v==='make'){if(t.k==='d'){const b=blocks[t.v];B.tween(220,k=>{b.position.y=.2-Math.sin(k*Math.PI)*.14});putD(t.v)}else if(t.k==='s')clearAt(t.i)}else if(d.v==='same'&&t.k==='p'&&!c.lock){const q=P[t.i];B.tween(280,k=>{q.G.position.y=Math.sin(k*Math.PI)*.35});if(t.i===d.a){snd('clack');c.good()}else c.wrong('그 수는 돌리면 다른 수가 돼요. 막대의 자리를 다시 살펴봐요.')}};
const spin=async(Q,ms=1600)=>{snd('whoosh');const a=Q.map(q=>q.G.rotation.y);await B.tween(ms,k=>Q.forEach((q,i)=>{q.G.rotation.y=a[i]+Math.PI*k;q.G.position.y=Math.sin(k*Math.PI)*.5}));snd('clack')};
return{desk:B,set(q){d=q;B.clear();L.clear();P=[];blocks=[];slots=[null,null,null];hist=[];tall=narrow(el);
if(d.v==='same'){d.opts.forEach((v,i)=>{const p=panel(B,2,{v}),x=(i%2?1:-1)*1.55,z=(i<2?-1:1)*1.3;p.G.position.set(x,0,z);p.G.userData.tap={k:'p',i};P.push(p)});B.fit([-3,0,-2.45],[3,.5,2.45])}
else if(d.v==='make'){const p=panel(B,3);P.push(p);p.G.position.z=-.75;p.G.scale.setScalar(tall?1.15:1.35);for(let i=0;i<3;i++){const h=pad(1.05,1.9);h.position.set(p.at(i),.5,0);h.userData.tap={k:'s',i};p.G.add(h)}
const col=tall?3:6;[0,2,5,6,8,9].forEach((v,i)=>{const g=new T.Group(),b=block(.82,.4,.82,'#fff3df',i),t=flat(String(v),{w:.7,size:.82});t.position.y=.206;g.add(b,t);g.position.set((i%col-(col-1)/2)*.98,.2,1.3+Math.floor(i/col)*.98);g.userData.tap={k:'d',v};B.root.add(g);blocks[v]=g});
tall?B.fit([-2.35,0,-2.05],[2.35,.6,2.75]):B.fit([-2.95,0,-2.2],[2.95,.6,1.8])}
else{const n=String(d.show).length,p=panel(B,n,{v:d.show});P.push(p);fit(p.W+.24,p.H+.24)}
P.forEach((p,i)=>L.add(t=>{p.lit.emissiveIntensity=1+Math.sin(t*2.6+i)*.22}))},
undo(){if(c.lock||!hist.length)return;slots=hist.pop();fill()},reset(){if(c.lock)return;hist.push(slots.slice());slots=[null,null,null];fill()},
check(){if(c.lock)return;if(slots.includes(null))return c.wrong('세 자리를 모두 채워 주세요.');const n=+slots.join(''),r=rot(n),sum=slots.reduce((a,b)=>a+b,0),m=slots[1];
if(slots[0]===0)return c.wrong('맨 앞이 0이면 세 자리 수가 아니에요.');if(r-n===-d.D)return c.wrong('돌린 수가 더 작아졌어요. 돌렸을 때 커져야 해요.');if(r-n!==d.D)return c.wrong(`돌린 수는 ${r}이에요. 처음 수와의 차이를 다시 살펴봐요.`);if(d.k==='sum'?sum!==d.c:m!==d.c)return c.wrong(d.k==='sum'?`세 숫자의 합이 ${sum}이에요. 합도 맞춰야 해요.`:'십의 자리 숫자도 맞춰야 해요.');c.good()},
hint(i){if(d.v==='make'){if(i===2){const p=P[0];B.tween(700,k=>{p.G.rotation.y=Math.sin(k*Math.PI)*.5})}return}const Q=P;B.tween(900,k=>Q.forEach(q=>{q.G.rotation.y=Math.sin(k*Math.PI)*(i?1.1:.6);q.G.position.y=Math.sin(k*Math.PI)*.3}))},
async explain(){L.clear();B.bar.innerHTML='';
if(d.v==='same'){B.pad=[.03,.03,.03,.03];await B.look(0,.42,300);await spin(P,1200);await B.wait(500);P.forEach((p,i)=>{const{x,z}=p.G.position,r=rot(d.opts[i]);B.hand(`${J(d.opts[i],'을','를')} 돌리면 ${r}`,[x,.6,z+.98],{c:i===d.a?BL:BR,big:i===d.a?1:0})});await B.wait(800);return}
const p=P[0];B.pad=[.02,.01,.02,.01];/* 판 크기는 그대로, 위아래에 글 한 줄 자리만 */const k=p.G.scale.x,hw=p.W*k/2,hh=p.H*k/2,near=(z0,ms)=>B.fit([-hw-.14,0,z0-hh-.7],[hw+.14,.6,z0+hh+1.15],ms);
if(d.v==='make'){blocks.forEach(b=>b&&(b.visible=false));const s=String(d.a);slots=[null,null,null];fill();await near(p.G.position.z,500);for(let i=0;i<3;i++){slots[i]=+s[i];fill();snd('clack');await B.wait(350)}}
else await near(0,500);
const z=p.G.position.z,n=d.v==='make'?d.a:d.show,r=rot(n),first=d.v==='back'?d.a:n;
if(d.v==='back'){B.hand(`돌린 뒤의 수 ${d.show}`,[0,.5,z-hh-.42],{c:BR});await B.wait(800);await spin([p]);await B.wait(500);B.hand(`돌리기 전의 수는 ${d.a}`,[0,.5,z+hh+.5],{big:1,c:BL});await B.wait(600);return}
B.hand(`처음 수 ${n}`,[0,.5,z-hh-.42],{c:BR});await B.wait(800);await spin([p]);await B.wait(500);
/* 돌아간 자리마다 어느 숫자에서 왔는지 */const s=String(n),m=String(r).length;for(let i=0;i<m;i++){const from=s[m-1-i],to=String(r)[i];B.hand(from===to?`${J(from,'은','는')} 그대로`:`${J(from,'이','가')} ${to}로`,[p.at(i)*k,.5,z+hh+.32],{c:BR});snd('tap');await B.wait(800)}
const zz=z+hh+.86,read=B.hand(`돌리면 ${r}`,[0,.5,zz],{big:1,c:BL});if(d.v!=='turn'){await B.wait(900);read.off();B.hand(d.v==='sum'?`${n}＋${r}＝${d.a}`:d.v==='diff'?`${Math.max(n,r)}－${Math.min(n,r)}＝${d.a}`:`${r}－${n}＝${d.D}`,[0,.5,zz],{big:1,c:BL})}await B.wait(600)},
async solve(){if(d.v==='same'){const p=P[d.a].G.position;await TAP([B.xy([p.x,.45,p.z])])}else if(d.v==='make'){const s=String(d.a);for(const ch of s){const g=blocks[+ch].position;await TAP([B.xy([g.x,.4,g.z])])}document.querySelector('#bdc').click()}},close:B.close}};
mini('q-digit',digitBoard,d=>{const same={tips:['반 바퀴 돌리면 왼쪽 숫자가 오른쪽 자리로 가요.','6은 돌리면 9처럼 보여요. 0, 2, 5, 8도 하나씩 돌려 봐요.','두 숫자를 돌린 다음 자리를 바꾸어 처음 수와 견주어요.'],hint:(b,i)=>b.hint(i),seen:'판을 모두 반 바퀴 돌려 볼게요.',after:b=>b.explain()};
if(d.v==='same')return{...same,q:'반 바퀴 돌려도 처음과 똑같은 수를 골라요.',kind:'board',say:'숫자판을 눌러 골라요.',win:'맞았어요! 돌려도 똑같은 수예요.'};
if(d.v==='make')return{q:`0, 2, 5, 6, 8, 9로 세 자리 수를 만들어요. 반 바퀴 돌리면 ${d.D}만큼 커지고, ${d.k==='sum'?`세 숫자의 합은 ${d.c}`:`십의 자리 숫자는 ${d.c}`}인 수예요.`,sub:'같은 숫자를 여러 번 써도 돼요.',kind:'board',check:1,steps:1,say:'숫자 토막을 누르면 판에 켜져요.',tips:['돌리면 백의 자리와 일의 자리가 서로 자리를 바꿔요.','백의 자리끼리 먼저 견주어 봐요. 커지는 수가 백 가까이인지 살펴봐요.','판을 돌렸을 때 0, 2, 5, 8은 그대로이고 6과 9는 서로 바뀌어요.'],hint:(b,i)=>b.hint(i),win:`맞았어요! ${d.a}을 돌리면 ${rot(d.a)}이 돼요.`,seen:'답을 켜고 판을 반 바퀴 돌려 볼게요.',after:b=>b.explain()};
const sh=d.show,r=rot(sh);
if(d.v==='turn')return{...same,q:'판에 켜진 수를 반 바퀴 돌리면 어떤 수가 될까요?',kind:'num',a:d.a,say:'판을 거꾸로 보면 어떻게 보일까요?',near:v=>v===sh?'처음 수 그대로예요. 판을 돌린 모양을 떠올려요.':v===+String(sh).split('').map(c=>({6:9,9:6}[c]??c)).join('')?'숫자는 잘 바꿨어요. 자리 순서도 바뀌는지 살펴봐요.':v===+[...String(sh)].reverse().join('')?'자리는 잘 바꿨어요. 숫자 모양도 바뀌는지 살펴봐요.':'',win:`맞았어요! ${d.a}이 돼요.`};
if(d.v==='back')return{...same,q:'판의 수는 어떤 두 자리 수를 반 바퀴 돌린 것이에요. 처음 수는 무엇일까요?',kind:'num',a:d.a,say:'판을 다시 돌려 놓는다고 생각해 봐요.',near:v=>v===sh?'판에 보이는 것은 돌린 뒤의 수예요.':'',win:`맞았어요! 처음 수는 ${d.a}이에요.`};
return{...same,q:d.v==='sum'?'판의 수와, 그 수를 반 바퀴 돌린 수를 더하면 얼마일까요?':'판의 수와, 그 수를 반 바퀴 돌린 수의 차는 얼마일까요?',kind:'num',a:d.a,say:'판을 거꾸로 보면 어떻게 보일까요?',tips:['먼저 돌린 수를 써 봐요.','돌리면 맨 왼쪽과 맨 오른쪽 숫자가 자리를 바꿔요.',d.v==='sum'?'돌린 수와 처음 수를 세로로 더해 봐요.':'두 수 가운데 큰 수에서 작은 수를 빼요.'],near:v=>v===r?'돌린 수예요. 처음 수와 함께 계산해요.':'',win:`맞았어요! 답은 ${d.a}이에요.`}});
/* ============ 카드 합 격자 ============ */
const kakuroBoard=(el,c)=>{const B=desk(el,{theta:0,phi:.5,orbit:false,pad:[.04,.03,.04,.03]}),L=life(B);let d,cell=[],card=[],tags=[],sel=null,hist=[],ring,put={};
const cx=i=>i%d.W-(d.W-1)/2,cz=i=>Math.floor(i/d.W)-(d.H-1)/2;
const numTile=(v,color,i,h=.34)=>{const g=new T.Group(),b=block(.82,h,.82,color,i),t=flat(String(v),{w:.74,size:.76});t.position.y=h/2+.006;g.add(b,t);g.userData.h=h;return g};
const spotOf=k=>put[k]===undefined?card[k].userData.home:[cx(put[k]),.2,cz(put[k])];
const at=i=>Object.keys(put).find(k=>put[k]===i);
const cellsOf=j=>j<d.H?[...Array(d.W)].map((_,c)=>j*d.W+c):[...Array(d.H)].map((_,r)=>r*d.W+j-d.H);
const TAGC={on:'#1f9d57',no:'#e07a1f',off:'#22386b',dim:'#9aa4b8'};
const sums=()=>{const G=d.g.slice();d.blank.forEach(i=>{const k=at(i);G[i]=k===undefined?0:card[k].userData.v});return tags.map((t,j)=>{const cells=cellsOf(j);return cells.every(i=>G[i])?cells.reduce((s,i)=>s+G[i],0):null})};
const lamps=()=>{const full=Object.keys(put).length===d.blank.length,S=sums();tags.forEach((t,j)=>{t.userData.b.material=plastic(TAGC[!full?'off':S[j]===d.sum[j]?'on':'no'],.42)});B.wake(60);return full&&S.every((s,j)=>s===d.sum[j])};
const move=(ms=300)=>card.forEach((m,k)=>{const to=spotOf(k);if(m.position.distanceTo(new T.Vector3(...to))>.02)hop(B,m,to,ms,.7)});
const mark=()=>{ring.visible=sel!==null;if(sel!==null){const p=spotOf(sel);ring.position.set(p[0],.05,p[2])}card.forEach((m,k)=>{m.position.y=spotOf(k)[1]+(k===sel?.22:0)});B.wake(60)};
const commit=()=>{sel=null;ring.visible=false;move();if(Object.keys(put).length===d.blank.length){if(lamps()){snd('clack');c.good()}else c.wrong('주황 이름표의 줄을 다시 살펴봐요.')}else lamps()};
B.onTap=t=>{if(c.lock||!d)return;if(t.k==='card'){if(sel!==null&&sel!==t.i&&put[t.i]!==undefined){const to=put[t.i];hist.push({...put});delete put[t.i];put[sel]=to;snd('clack');commit();return}if(sel===t.i){if(put[t.i]!==undefined){hist.push({...put});delete put[t.i];snd('tick');commit()}else{sel=null;mark()}}else{const q=sel;sel=t.i;snd('tap');if(q!==null)card[q].position.y=spotOf(q)[1];mark()}}
else if(t.k==='cell'){if(sel===null){const k=at(t.i);if(k===undefined)return c.note('카드를 먼저 누르고 칸을 눌러요.');sel=+k;snd('tap');mark();return}hist.push({...put});const k=at(t.i);if(k!==undefined&&+k!==sel)delete put[k];put[sel]=t.i;snd('clack');commit()}};
return{desk:B,set(q){d=q;B.clear();L.clear();cell=[];card=[];tags=[];sel=null;hist=[];put={};const{W,H}=d,tall=narrow(el);
B.tray(W,H,{grid:true});
for(const i of d.blank){const p=pad(.96,.96,.06);p.position.set(cx(i),.06,cz(i));p.userData.tap={k:'cell',i};B.root.add(p);cell[i]=p}
d.g.forEach((v,i)=>{if(d.blank.includes(i))return;const g=numTile(v,'#c58d55',i,.3);g.position.set(cx(i),.17,cz(i));B.root.add(g)});
d.sum.forEach((v,j)=>{const row=j<H,g=arrowTag(String(v),!row);g.position.set(row?W/2+1.08:j-H-(W-1)/2,0,row?j-(H-1)/2:H/2+1.08);B.root.add(g);tags.push(g)});
const n=d.blank.length,vals=d.blank.map(i=>d.g[i]).sort((a,b)=>a-b);let bx0,bx1,bz0=-H/2-.4,bz1=H/2+1.65;
const cols=tall?Math.min(n,Math.max(4,W+1)):2,rows=Math.ceil(n/cols);
vals.forEach((v,k)=>{const m=numTile(v,'#fff3df',k),x=tall?(k%cols-(cols-1)/2)*.95+.45:W/2+2.4+(k%cols)*.95,z=tall?H/2+2.3+Math.floor(k/cols)*.95:(Math.floor(k/cols)-(rows-1)/2)*.95+.3;m.userData={v,home:[x,.2,z],tap:{k:'card',i:k}};m.position.set(x,.2,z);B.root.add(m);card.push(m);B.drop(m,420,3,k*60)});
if(tall){bz1=H/2+2.8+(rows-1)*.95;bx0=-Math.max(W/2+.4,cols*.48);bx1=Math.max(W/2+1.65,cols*.48+.45)}else{bx0=-W/2-.45;bx1=W/2+2.4+.95+.5;bz0=Math.min(bz0,-(rows*.95)/2+.2);bz1=Math.max(bz1,rows*.95/2+.4)}
B.fit([bx0,0,bz0],[bx1,.45,bz1]);
ring=new T.Mesh(new T.TorusGeometry(.56,.07,10,36),new T.MeshStandardMaterial({color:'#ffd21f',emissive:'#ffb300',emissiveIntensity:.7}));ring.rotation.x=-Math.PI/2;ring.visible=false;B.root.add(ring);
L.add(t=>{card.forEach((m,k)=>{if(put[k]===undefined)m.rotation.y=Math.sin(t*1.7+k)*.05;else m.rotation.y=0});ring.scale.setScalar(1+Math.sin(t*4)*.04)})},
undo(){if(c.lock||!hist.length)return;put=hist.pop();sel=null;ring.visible=false;move();lamps()},
reset(){if(c.lock||!Object.keys(put).length)return;hist.push({...put});put={};sel=null;ring.visible=false;move();lamps()},
hint(i){const bounceT=g=>B.tween(800,k=>{g.position.y=Math.abs(Math.sin(k*Math.PI*3))*.35});if(i===0){const j=tags.findIndex((t,j)=>{const cells=cellsOf(j);return cells.filter(x=>d.blank.includes(x)&&at(x)===undefined).length===1});bounceT(tags[Math.max(0,j)])}else if(i===1){const p=d.steps[0];bounceT(tags[p.k??p.ks?.[0]??d.H])}else card.forEach(m=>hop(B,m,[m.position.x,m.position.y,m.position.z],500,.4))},
async explain(){L.clear();B.bar.innerHTML='';sel=null;ring.visible=false;card.forEach(m=>m.rotation.y=0);const{W,H}=d;
/* 내가 놓은 것은 내려놓고 차례대로 다시 놓는다 */
if(!Object.keys(put).every(k=>card[k].userData.v===d.g[put[k]])||Object.keys(put).length<d.blank.length){put={};lamps();move()}else{put={};lamps();move(400)}
B.pad=[.13,.03,.03,.03];await B.look(0,.45,400);await B.wait(500);
let shown=null,glow=[];const off=()=>{glow.forEach(m=>B.root.remove(m));glow=[]},say=(t,o={})=>{if(shown)shown.off();shown=big(B.hand(t,[0,.5,-H/2-.62],{c:BR,...o}))};
const light=(cells,color,o=.55,h=.05)=>cells.forEach(i=>{const m=new T.Mesh(new T.BoxGeometry(.96,h,.96),new T.MeshBasicMaterial({color,transparent:true,opacity:o,depthWrite:false,toneMapped:false}));m.position.set(cx(i),.05,cz(i));m.userData.skip=1;B.root.add(m);glow.push(m)});
const ord=['첫째','둘째','셋째','넷째'],line=k=>k<H?`${ord[k]} 가로줄`:`${ord[k-H]} 세로줄`,filled=i=>!d.blank.includes(i)||at(i)!==undefined;
const free=()=>card.map((m,j)=>put[j]===undefined?m.userData.v:null).filter(v=>v!==null).sort((a,b)=>a-b);
/* 그 줄만 보았을 때 이 칸에 올 수 있는 카드 */
const fits=(k,i)=>{const cs=cellsOf(k),e=cs.filter(j=>j!==i&&!filled(j)).length,need=d.sum[k]-cs.filter(j=>j!==i&&filled(j)).reduce((p,j)=>p+d.g[j],0),F=free();return F.filter(v=>{const P=F.filter(x=>x!==v),sub=(n,t,f)=>n?P.some((x,q)=>q>=f&&sub(n-1,t-x,q+1)):t===0;return sub(e,need-v,0)})};
const show=ks=>{off();tags.forEach((t,j)=>t.userData.b.material=plastic(TAGC[ks.includes(j)?'off':'dim'],.42));ks.forEach(k=>{light(cellsOf(k),'#ffd21f',.45);B.tween(600,q=>{tags[k].position.y=Math.sin(q*Math.PI)*.4})})};
for(const p of d.steps){const k=card.findIndex((m,j)=>m.userData.v===p.v&&put[j]===undefined),ks=p.k!==undefined?[p.k]:p.ks;show(ks);light([p.i],'#ff8a2b',.75,.07);snd('tap');
if(p.k!==undefined){const o=cellsOf(p.k).filter(i=>i!==p.i);say(`${line(p.k)}: ${d.sum[p.k]}－${o.map(i=>d.g[i]).join('－')}＝${p.v}`);await B.wait(1100)}
else{for(const j of ks){show([j]);light([p.i],'#ff8a2b',.75,.07);say(`${line(j)}만 보면 ${fits(j,p.i).join(', ')}`);await B.wait(1400)}show(ks);light([p.i],'#ff8a2b',.75,.07);say(`둘 다 되는 카드는 ${p.v}`);await B.wait(1100)}
put[k]=p.i;snd('clack');await hop(B,card[k],spotOf(k),420,.9);off();await B.wait(350)}
off();lamps();say('모든 줄의 합이 맞아요!',{big:1,c:BL});
/* 카드 자리가 비었으니 판을 가운데로 */await B.fit([-W/2-.5,0,-H/2-.5],[W/2+1.65,.45,H/2+1.65],700);await B.wait(400)},
async solve(){for(const i of d.blank){const k=card.findIndex((m,j)=>m.userData.v===d.g[i]&&put[j]===undefined);const m=spotOf(k);await TAP([B.xy([m[0],m[1]+.17,m[2]])]);await TAP([B.xy([cx(i),.09,cz(i)])]);await B.wait(480);if(c.lock)break}},close:B.close}};
mini('q-kakuro',kakuroBoard,d=>({q:'카드를 모두 한 번씩 놓아, 가로줄과 세로줄의 합을 이름표의 수와 같게 해요.',kind:'board',steps:1,say:'카드를 누르고 빈칸을 눌러요.',tips:['빈칸이 하나만 남은 줄부터 찾아봐요.','빈칸이 둘인 줄은 두 카드의 합을 먼저 구해요.','남은 카드 가운데 가로에도 세로에도 맞는 것을 골라요.'],hint:(b,i)=>b.hint(i),win:'맞았어요! 모든 줄의 합이 맞아요.',seen:'정할 수 있는 칸부터 하나씩 놓아 볼게요.',after:b=>b.explain()}));
/* ============ 같은 모양 같은 수 ============ */
const SHAPE=[['원기둥','#e8392c'],['세모기둥','#1fa45c'],['네모기둥','#1f86d8'],['별','#ffc31a']];
const prism=(pts,h)=>{const s=new T.Shape();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelSize:.035,bevelThickness:.04,bevelSegments:3});g.rotateX(-Math.PI/2);return g};
const shade=c=>'#'+new T.Color(c).multiplyScalar(.3).getHexString();
const piece=k=>{const M=plastic(SHAPE[k][1],.3);let m;if(k===0){m=new T.Mesh(new T.CylinderGeometry(.33,.33,.4,48),M);m.position.y=.2}else if(k===1){m=new T.Mesh(prism([[0,.4],[-.39,-.27],[.39,-.27]],.34),M);m.position.y=.04}else if(k===2){m=box(.6,.4,.6,M,.06);m.position.y=.2}else{m=new T.Mesh(prism([...Array(10)].map((_,i)=>{const a=Math.PI/2+i*Math.PI/5,r=i%2?.21:.43;return[Math.cos(a)*r,Math.sin(a)*r]}),.32),M);m.position.y=.04}m.castShadow=m.receiveShadow=true;const G=new T.Group();G.add(m);G.userData.m=m;return G};
const valueBoard=(el,c)=>{const B=desk(el,{theta:0,phi:.56,orbit:false,pad:[.04,.03,.04,.03]}),L=life(B);let d,P=[],tags=[],S=1.05;
const px=i=>(i%3-1)*S,pz=i=>(Math.floor(i/3)-1)*S,cellsOf=j=>j<3?[0,1,2].map(c=>j*3+c):[0,1,2].map(r=>r*3+j-3),nm=k=>SHAPE[d.shapes[k]][0];
const tagAt=j=>j<3?[1.5*S+.82,0,(j-1)*S]:[(j-4)*S,0,1.5*S+.82];
const makeTag=(j,t)=>{const g=arrowTag(t,j>2);g.position.set(...tagAt(j));B.root.add(g);tags[j]=g;return g};
const make=(i,k)=>{const g=piece(d.shapes[k]);g.position.set(px(i),.02,pz(i));B.root.add(g);return g};
return{desk:B,set(q){d=q;B.clear();L.clear();P=[];tags=[];
B.tray(3*S,3*S,{grid:false});
d.grid.forEach((k,i)=>{const g=make(i,k);P.push(g);B.drop(g,420,3,i*50)});
for(let j=0;j<6;j++)if(j!==d.off)makeTag(j,j===d.q?'?':String(d.sum[j]));
B.fit([-1.5*S-.45,0,-1.5*S-.45],[1.5*S+1.4,.5,1.5*S+1.4]);
L.add(t=>{P.forEach((g,i)=>{g.scale.y=1+Math.sin(t*2.2+i*.7)*.03})})},
hint(i){const jump=L2=>L2.forEach((n,j)=>B.tween(800,k=>{P[n].position.y=.02+Math.sin(k*Math.PI)*.45},{delay:j*90}));const s=d.steps[0],one=s.t===1?s.j:s.a;if(i===0)jump(cellsOf(one));else if(i===1)jump(cellsOf(s.t===1?d.steps.find(p=>p!==s&&p.j!==undefined)?.j??one:s.b));else jump(cellsOf(d.q>=0?d.q:d.steps.find(p=>p.x===d.ask&&p.j!==undefined)?.j??one))},
/* 한 번에 한 가지만: 보는 줄을 밝히고, 판 위 한 자리에 식 한 줄 */
async explain(){L.clear();B.bar.innerHTML='';P.forEach(g=>{g.scale.y=1;g.position.y=.02});B.pad=[.14,.03,.03,.03];await B.look(0,.45,400);
let note=null,glow=[];const at=[0,.5,-1.5*S-.6],say=(t,o={})=>{if(note)note.off();note=big(B.hand(t,at,{c:BR,...o}));snd('tap')},val=Array(d.k).fill(null);
const tint=(g,i,on)=>g.userData.m.material=plastic(on?SHAPE[d.shapes[i]][1]:shade(SHAPE[d.shapes[i]][1]),on?.3:.6);
const light=lines=>{glow.forEach(m=>B.root.remove(m));glow=[];const cells=new Set(lines.flatMap(cellsOf));P.forEach((g,i)=>tint(g,d.grid[i],!lines.length||cells.has(i)));tags.forEach((t,j)=>t&&(t.userData.b.material=plastic(!lines.length||lines.includes(j)?'#22386b':'#9aa4b8',.42)));
lines.forEach((j,n)=>{const along=j<3,c=cellsOf(j)[1],w=S*(along?3:1)-.06-n*.08,h=S*(along?1:3)-.06-n*.08,mat=new T.MeshBasicMaterial({color:n?'#1479e8':'#ff7a00',toneMapped:false}),y=.07+n*.012;
const fill=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:n?'#8fd0ff':'#ffe14a',transparent:true,opacity:.42,depthWrite:false,toneMapped:false}));fill.rotation.x=-Math.PI/2;fill.position.set(px(c),.035+n*.006,pz(c));
const bars=[[0,-h/2,w+.07,.07],[0,h/2,w+.07,.07],[-w/2,0,.07,h],[w/2,0,.07,h]].map(([dx,dz,a,b])=>{const m=new T.Mesh(new T.BoxGeometry(a,.05,b),mat);m.position.set(px(c)+dx,y,pz(c)+dz);return m});[fill,...bars].forEach(m=>{m.userData.skip=1;B.root.add(m);glow.push(m)})});B.wake(60)};
const know=k=>{val[k]=d.val[k];d.grid.forEach((x,i)=>{if(x!==k)return;const t=flat(String(d.val[k]),{w:.44,size:.8,color:'#10202e',bg:'#fff',round:.5});t.position.set(px(i),.47,pz(i));B.root.add(t)});B.wake(60)};
const flip=async(i,k)=>{const old=P[i];await B.tween(220,q=>{old.scale.setScalar(1-q*.99)});B.root.remove(old);P[i]=make(i,k);snd('clack');await B.tween(260,q=>{P[i].scale.setScalar(Math.max(.01,q));P[i].position.y=.02+Math.sin(q*Math.PI)*.35})};
/* 줄의 합에서 아는 수를 빼는 식 */
const minus=j=>{const L2=cellsOf(j).map(i=>d.grid[i]).filter(k=>val[k]!==null);return{text:`${d.sum[j]}${L2.map(k=>'－'+val[k]).join('')}`,s:d.sum[j]-L2.reduce((p,k)=>p+val[k],0),known:L2.length}};
const count=(j,k)=>cellsOf(j).filter(i=>d.grid[i]===k).length,many=(k,n)=>n>1?`${nm(k)} ${n}개`:nm(k);
for(const st of d.steps){const x=st.x;
if(st.t===1){light([st.j]);await B.wait(500);const n=count(st.j,x),m=minus(st.j);
if(n>1){say(`${many(x,n)}＝${m.known?`${m.text}＝`:''}${m.s}`);await B.wait(1300);say(`${nm(x)}＝${m.s}÷${n}＝${st.v}`)}else say(`${nm(x)}＝${m.known?`${m.text}＝`:''}${st.v}`);know(x);await B.wait(1300)}
else if(st.t===2){light([st.a,st.b]);say('두 줄을 견주어 봐요');await B.wait(1300);
/* 서로 다른 하나씩을 들어 올린다 */const only=(a,b,k)=>cellsOf(a).filter(i=>d.grid[i]===k).slice(count(b,k));const up=[...only(st.a,st.b,st.x),...only(st.b,st.a,st.y)];up.forEach(i=>B.tween(900,q=>{P[i].position.y=.02+Math.sin(q*Math.PI)*.6}));await B.wait(900);say(`${J(nm(st.x),'은','는')} ${nm(st.y)}보다 ${st.d} 커요`);await B.wait(1600)}
else if(st.t===3){light([st.j]);await B.wait(500);const ny=count(st.j,st.y),n=ny+count(st.j,st.x),m=minus(st.j),cells=cellsOf(st.j).filter(i=>d.grid[i]===st.y);say(`${J(nm(st.y),'을','를')} ${J(nm(st.x),'으로','로')} 바꾸면`);await B.wait(700);for(const i of cells){await flip(i,x)}await B.wait(500);
const tot=m.s+ny*st.d;say(`${many(x,n)}＝${m.text}${`＋${st.d}`.repeat(ny)}＝${tot}`);await B.wait(1700);say(`${nm(x)}＝${tot}÷${n}＝${st.v}`);await B.wait(900);for(const i of cells){await flip(i,st.y)}know(x);await B.wait(700)}
else{light([]);say(`${nm(x)}＝${val[st.from]}－${st.d}＝${st.v}`);know(x);await B.wait(1400)}}
if(d.q>=0){light([d.q]);await B.wait(600);B.root.remove(tags[d.q]);makeTag(d.q,String(d.a));B.tween(500,q=>{tags[d.q].position.y=Math.sin(q*Math.PI)*.5});say(`${cellsOf(d.q).map(i=>d.val[d.grid[i]]).join('＋')}＝${d.a}`,{big:1,c:BL})}
else{light([]);say(`${nm(d.ask)}＝${d.a}`,{big:1,c:BL})}await B.wait(500)},
solve(){},close:B.close}};
mini('q-value',valueBoard,d=>{const name=SHAPE[d.shapes[d.ask]][0];return{q:d.q<0?`같은 모양은 같은 수예요. 이름표는 그 줄의 수를 더한 값이에요. ${name} 하나가 나타내는 수를 구하세요.`:'같은 모양은 같은 수예요. 이름표는 그 줄의 수를 더한 값이에요. 빈 이름표에 들어갈 수를 구하세요.',kind:'num',a:d.a,tips:['같은 모양이 가장 많이 있는 줄부터 살펴봐요.','두 줄을 견주어 다른 모양만큼 합이 얼마나 다른지 봐요.',d.q<0?`알게 된 수를 ${J(name,'이','가')} 있는 줄에 넣어 봐요.`:'모양의 수를 모두 알아낸 다음 빈 줄을 더해요.'],hint:(b,i)=>b.hint(i),near:v=>d.sum.includes(v)&&v!==d.a?'그 수는 한 줄을 모두 더한 값이에요.':'',win:`맞았어요! 답은 ${d.a}이에요.`,seen:'알 수 있는 모양부터 하나씩 구해 볼게요.',after:b=>b.explain()}});
/* ============ 누가 무엇을 골랐을까 ============ */
const BOTS=['key','times','plus','eq','minus','div'],BN=['키봇','곱하기봇','더하기봇','똑같봇','빼기봇','나누기봇'],ITEM=['사과','배','귤','공','모자','컵'];
const clueText=(d,[t,P,X,Y])=>{const p=BN[d.bots[P]],x=ITEM[d.items[X]],y=Y===undefined?'':ITEM[d.items[Y]];return t===0?`${J(p,'은','는')} ${J(x,'을','를')} 안 골랐어요.`:t===1?`${J(p,'은','는')} ${J(x,'이나','나')} ${J(y,'을','를')} 골랐어요.`:`${J(x,'을','를')} 고른 친구는 ${p} 바로 ${t===2?'오른쪽':'왼쪽'}이에요.`};
const thing=k=>{const G=new T.Group(),add=(geo,m,x=0,y=0,z=0)=>{const q=new T.Mesh(geo,m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;G.add(q);return q};
const lathe=(pts,m)=>add(new T.LatheGeometry(pts.map(a=>new T.Vector2(...a)),40),m);
const leaf=plastic('#2e9a45',.45),stem=plastic('#6b4220',.6),st=(y,r=.035)=>{const s=add(new T.CylinderGeometry(r*.8,r,.2,10),stem,.01,y,0);s.rotation.z=-.2};
if(k===0){lathe([[0,.05],[.14,0],[.3,.08],[.4,.3],[.39,.52],[.28,.65],[.12,.66],[0,.58]],plastic('#e32b2b',.22));st(.7);const l=add(new T.SphereGeometry(.13,16,10),leaf,.15,.72,0);l.scale.set(1.2,.25,.6);l.rotation.z=.4}
if(k===1){lathe([[0,.02],[.2,0],[.36,.12],[.39,.3],[.3,.48],[.19,.62],[.17,.74],[.09,.82],[0,.83]],plastic('#cddc3f',.35));st(.9)}
if(k===2){const o=add(new T.SphereGeometry(.38,40,28),new T.MeshPhysicalMaterial({color:'#ff941f',roughness:.55,clearcoat:.4}),0,.32,0);o.scale.y=.84;add(new T.CylinderGeometry(.06,.09,.06,8),leaf,0,.66,0);const l=add(new T.SphereGeometry(.13,16,10),leaf,.13,.68,0);l.scale.set(1.2,.22,.6)}
if(k===3){const C=['#1f8fe0','#ffffff','#e8412f','#ffffff','#ffc81f','#ffffff'];C.forEach((col,i)=>add(new T.SphereGeometry(.4,16,28,i*Math.PI/3,Math.PI/3),plastic(col,.2),0,.4,0));add(new T.SphereGeometry(.1,16,10),plastic('#ffffff',.2),0,.79,0).scale.y=.3;G.children.forEach(m=>m.rotation.z=.18)}
if(k===4){const felt=new T.MeshPhysicalMaterial({color:'#7b4fd0',roughness:.85,sheen:.6,sheenColor:new T.Color('#d9c4ff')});add(new T.CylinderGeometry(.52,.54,.07,40),felt,0,.04,0);add(new T.CylinderGeometry(.27,.32,.46,40),felt,0,.3,0);add(new T.CylinderGeometry(.325,.335,.12,40),plastic('#ffc81f',.3),0,.15,0);add(new T.SphereGeometry(.09,16,12),plastic('#ffc81f',.3),0,.57,0)}
if(k===5){const m=plastic('#16a3b8',.18);lathe([[0,0],[.28,0],[.31,.05],[.34,.62],[.3,.62],[.27,.1],[0,.09]],m);const h=add(new T.TorusGeometry(.17,.055,12,28,Math.PI*1.2),m,.34,.33,0);h.rotation.z=-Math.PI*.6;const w=add(new T.CircleGeometry(.29,32),plastic('#8a5a2b',.15),0,.5,0);w.rotation.x=-Math.PI/2}
G.scale.setScalar(.92);return G};
/* 바느질한 테두리가 있는 천 깔개: 어떤 물건을 올려도 자연스럽다 */
const mat=()=>{const g=new T.Group(),felt=(c,r)=>new T.MeshPhysicalMaterial({color:c,roughness:r,sheen:.7,sheenColor:new T.Color('#ffffff'),sheenRoughness:.6}),add=(w,h,d,m,y,x=0,z=0)=>{const q=new T.Mesh(new RB(w,h,d,4,Math.min(h/2-.002,.03)),m);q.position.set(x,y,z);q.receiveShadow=q.castShadow=true;g.add(q);return q};
add(1.2,.05,1.04,felt('#2f6fb5',.9),.025);add(.98,.03,.82,felt('#dcebfa',.95),.05);const st=felt('#fff4cf',.8);for(let i=0;i<8;i++){const u=-.49+i*.14;add(.08,.016,.024,st,.052,u,-.465);add(.08,.016,.024,st,.052,u,.465)}for(let i=0;i<6;i++){const u=-.35+i*.14;add(.024,.016,.08,st,.052,-.545,u);add(.024,.016,.08,st,.052,.545,u)}return g};
const logicBoard=(el,c)=>{const B=desk(el,{theta:0,phi:.86,orbit:false,pad:[.02,.02,.02,.02]}),L=life(B);let d,I=[],R=[],put={},sel=null,ring,low,GAP=1.62,tall,trayAt=[];
const sx=i=>(i-(d.n-1)/2)*GAP,SPOT=.62,ZS=.1,DZ=ZS+.12,TZ=2.25,BIG=.95,SMALL=.68;
const spotOf=k=>put[k]===undefined?trayAt[k]:[sx(put[k]),SPOT+.06,DZ];
const at=P=>Object.keys(put).find(k=>put[k]===P);
const mark=()=>{ring.visible=sel!==null;if(sel!==null){const p=spotOf(sel);ring.position.set(p[0],p[1]+(put[sel]===undefined?.03:.12),p[2])}I.forEach((m,k)=>{m.position.y=spotOf(k)[1]+(k===sel?.2:0)});B.wake(60)};
const move=(ms=340)=>I.forEach((m,k)=>{const to=spotOf(k),s0=m.userData.m.scale.x,s1=put[k]===undefined?BIG:SMALL;if(m.position.distanceTo(new T.Vector3(...to))<.02)return;hop(B,m,to,ms,.7);B.tween(ms,q=>m.userData.m.scale.setScalar(s0+(s1-s0)*q))});
const happy=(P,on)=>{const r=R[P];r.hi.visible=!on;r.joy.visible=on;B.wake(60)};
B.onTap=t=>{if(c.lock||!d)return;if(t.k==='item'){if(sel===t.i){sel=null;ring.visible=false;if(put[t.i]!==undefined){delete put[t.i];snd('tick')}move();mark();return}if(sel!==null&&put[t.i]!==undefined){give(put[t.i]);return}snd('tap');sel=t.i;mark()}else if(t.k==='bot'){if(sel===null){const k=at(t.i);if(k===undefined)return c.note('물건을 먼저 누르고 친구를 눌러요.');sel=+k;snd('tap');mark();return}give(t.i)}};
const give=P=>{const k=at(P),was=put[sel];if(k!==undefined&&+k!==sel){if(was!==undefined)put[k]=was;else delete put[k]}put[sel]=P;sel=null;ring.visible=false;snd('clack');move();B.tween(360,q=>{R[P].g.position.y=Math.sin(q*Math.PI)*.18})};
const lit=list=>document.querySelectorAll('#step .clue').forEach((e,i)=>{const on=list.includes(i);e.style.background=on?'#ffe566':'';e.style.borderRadius=on?'6px':''});
return{desk:B,set(q){d=q;B.clear();L.clear();I=[];R=[];put={};sel=null;tall=narrow(el);GAP=tall?1.36:1.62;const n=d.n,W=n*GAP;
/* 선반: 친구들은 뒤에 서고 앞에 깔개가 있다. 물건 쟁반은 앞으로 멀리, 낮게 */
const top=box(W+.3,.14,1.3,woods('#e2b476')[1],.06);top.position.set(0,SPOT-.07,ZS);top.userData.through=1;B.root.add(top);const face=box(W+.1,SPOT-.1,.18,woods('#c99055')[2],.06);face.position.set(0,(SPOT-.14)/2,ZS+.56);face.userData.through=1;B.root.add(face);
for(let i=0;i<n;i++){const x=sx(i),g=new T.Group(),sc=tall?.25:.29,hi=character(BOTS[d.bots[i]],'hi'),joy=character(BOTS[d.bots[i]],'joy');hi.scale.setScalar(sc);joy.scale.setScalar(sc);joy.visible=false;g.add(hi,joy);g.position.set(x,0,-1.1);g.userData.tap={k:'bot',i};B.root.add(g);R.push({g,hi,joy});
const dish=mat();dish.position.set(x,SPOT,ZS);if(tall)dish.scale.set(.98,1,1);dish.userData.tap={k:'bot',i};B.root.add(dish);
const name=ink(BN[d.bots[i]],{w:GAP*.94,h:.48,size:.66,bg:'#fff8e6',color:'#2b1606',line:'#8b6840'});name.position.set(x,.25,ZS+.74);name.userData.through=1;B.root.add(name);L.add(t=>{g.scale.y=1+Math.sin(t*2.4+i*1.3)*.016})}
const order=d.items.map((_,k)=>k).sort((a,b)=>d.items[a]-d.items[b]),IG=tall?1.3:1.45;order.forEach((k,j)=>{trayAt[k]=[(j-(n-1)/2)*IG,.05,TZ]});
low=box(n*IG+.3,.12,1.3,woods('#e9c690')[0],.05);low.position.set(0,-.02,TZ);low.userData.through=1;B.root.add(low);
d.items.forEach((v,k)=>{const g=new T.Group(),m=thing(v),h=pad(1.15,1.1,.9);h.position.y=.4;m.scale.setScalar(BIG);g.add(m,h);g.userData.m=m;g.position.set(...trayAt[k]);g.userData.tap={k:'item',i:k};B.root.add(g);I.push(g);B.drop(g,420,3,k*70);L.add(t=>{m.rotation.y=Math.sin(t*1.1+k)*.25})});
ring=new T.Mesh(new T.TorusGeometry(.6,.05,10,44),new T.MeshStandardMaterial({color:'#ffd21f',emissive:'#ffb300',emissiveIntensity:.8}));ring.rotation.x=-Math.PI/2;ring.visible=false;ring.userData.skip=1;B.root.add(ring);
B.fit([-W/2-.15,0,-1.15],[W/2+.15,2.1,TZ+.65])},
check(){if(c.lock)return;if(Object.keys(put).length<d.n)return c.wrong('물건을 친구에게 모두 하나씩 주세요.');const a=Array(d.n);for(const k in put)a[put[k]]=+k;
const bad=d.clues.findIndex(([t,P,X,Y])=>!(t===0?a[P]!==X:t===1?a[P]===X||a[P]===Y:a.indexOf(X)===P+(t===2?1:-1)));if(bad<0){for(let i=0;i<d.n;i++)happy(i,true);c.good()}else c.wrong(`${bad+1}번 단서와 맞지 않아요. 다시 읽어 봐요.`)},
hint(i){const n=i%d.clues.length,[t,P,X,Y]=d.clues[n],jump=m=>{const y=m.position.y;B.tween(800,k=>{m.position.y=y+Math.abs(Math.sin(k*Math.PI*2))*.35}).then(()=>{m.position.y=y})};lit([n]);jump(R[P].g);jump(I[X]);if(t===1)jump(I[Y])},
/* 단서를 하나씩 짚으며, 정해지는 친구 앞에 물건을 가져다 놓는다 */
async explain(){L.clear();B.bar.innerHTML='';sel=null;ring.visible=false;put={};move(400);for(let i=0;i<d.n;i++)happy(i,false);B.pad=[.24,.02,.02,.02];await B.look(0,.86,400);await B.wait(500);
const n=d.n,name=P=>BN[d.bots[P]],item=X=>ITEM[d.items[X]],all=[...Array(n).keys()],why=all.map(()=>({})),done=new Set();let notes=[];
const say=(a,b,o={})=>{notes.forEach(x=>x.off());notes=[a,b].map((t,i)=>t&&big(B.hand(t,[0,2.15,-1.1],{c:BR,dy:i?-13:-39,...o}))).filter(Boolean);snd('tap')};
/* why[친구][물건]: 그 친구 것이 아닌 까닭(단서 번호, 또는 주인이 따로 있으면 -1) */
const no=(P,X,i)=>{if(why[P][X]===undefined)why[P][X]=i},can=P=>all.filter(X=>why[P][X]===undefined);
d.clues.forEach(([t,P,X,Y],i)=>{if(t===0)no(P,X,i);else if(t===1)all.forEach(v=>v!==X&&v!==Y&&no(P,v,i));else{const Q=P+(t===2?1:-1);all.forEach(v=>v!==X&&no(Q,v,i));all.forEach(R2=>R2!==Q&&no(R2,X,i))}});
const give=async(P,X)=>{put[X]=P;snd('clack');const m=I[X].userData.m,s0=m.scale.x;B.tween(520,q=>m.scale.setScalar(s0+(SMALL-s0)*q));await hop(B,I[X],spotOf(X),520,1);happy(P,true);done.add(P);all.forEach(Q=>Q!==P&&no(Q,X,-1));all.forEach(v=>v!==X&&no(P,v,-1))};
const dim=L2=>L2.forEach(X=>I[X].userData.m.scale.setScalar(BIG*.66)),grow=L2=>L2.forEach(X=>{if(put[X]===undefined)I[X].userData.m.scale.setScalar(BIG)});
for(let guard=0;guard<12&&done.size<n;guard++){
/* 자리를 알려 주는 단서부터 */const s=d.clues.findIndex(([t,P])=>t>1&&!done.has(P+(t===2?1:-1)));
if(s>=0){const[t,P,X]=d.clues[s],Q=P+(t===2?1:-1);lit([s]);say(`${name(P)} 바로 ${t===2?'오른쪽':'왼쪽'}은 ${name(Q)}`,`${name(Q)}의 것은 ${item(X)}`);B.tween(700,q=>{R[P].g.position.y=Math.sin(q*Math.PI)*.3});await B.wait(1700);await give(Q,X);await B.wait(700);continue}
const P=all.find(P=>!done.has(P)&&can(P).length===1);
if(P!==undefined){const X=can(P)[0],gone=all.filter(v=>why[P][v]>=0),used=[...new Set(gone.map(v=>why[P][v]))],out=all.filter(v=>v!==X&&put[v]===undefined);lit(used);
if(gone.length){const last=item(gone[gone.length-1]);say(`${name(P)}: ${gone.slice(0,-1).map(item).concat(J(last,'은','는')).join(', ')} 아니에요`);dim(out);await B.wait(1500)}
say(`${name(P)}에게 남은 것은`,`${item(X)}뿐이에요`);dim(out);await B.wait(1100);grow(out);await give(P,X);await B.wait(700);continue}
let got=null;for(const X of all){const w=all.filter(P=>why[P][X]===undefined);if(w.length===1&&!done.has(w[0])){got=[w[0],X];break}}
if(!got)break;const[Q,X]=got,used=[...new Set(all.filter(R2=>R2!==Q).map(R2=>why[R2][X]).filter(i=>i>=0))];lit(used);say(`${J(item(X),'을','를')} 고를 수 있는 친구는`,`${name(Q)}뿐이에요`);B.tween(900,q=>{I[X].position.y=trayAt[X][1]+Math.sin(q*Math.PI)*.6});await B.wait(1700);await give(Q,X);await B.wait(700)}
lit([]);say('모든 단서에 맞아요!',null,{big:1,c:BL});
/* 빈 쟁반을 치우고 친구들을 크게 */low.visible=false;await B.fit([-n*GAP/2-.15,0,-1.15],[n*GAP/2+.15,2.1,ZS+.8],600);await B.wait(400)},
async solve(){for(let P=0;P<d.n;P++){const X=d.a[P],m=spotOf(X);await TAP([B.xy([m[0],m[1]+.3,m[2]])]);await TAP([B.xy([sx(P),SPOT+.1,ZS+.3])]);await B.wait(480)}document.querySelector('#bdc').click()},close:B.close}};
mini('q-logic',logicBoard,d=>{const side=d.clues.some(c=>c[0]>1);return{q:'친구들이 서로 다른 것을 하나씩 골랐어요. 누가 무엇을 골랐을까요?',sub:`<span class="clues">${d.clues.map((c,i)=>`<span class="clue">${i+1}. ${clueText(d,c)}</span>`).join('<br>')}</span>${side?'<span class="side">왼쪽, 오른쪽은 우리가 보는 쪽이에요.</span>':''}`,kind:'board',check:1,say:'물건을 누르고 친구를 눌러요.',tips:['첫째 단서에 나오는 친구부터 살펴봐요.','될 수 없는 것을 지우면 하나만 남는 친구가 있어요.','한 친구가 고른 것은 다른 친구가 고를 수 없어요.'],hint:(b,i)=>b.hint(i),win:'맞았어요! 모두 단서에 맞게 골랐어요.',seen:'단서를 따라 하나씩 가져다 놓을게요.',after:b=>b.explain()}});
}
{
/* 길과 모양 놀이 넷의 3D 놀이판: 물길 돌려 잇기, 거울로 빛 보내기, 똑같이 나누기, 네 방향 거울 방.
   문제는 mini-deal5.js. 규칙은 지오메트리 월드 path-walk, mirror-manor, equal-partition의 설계를 따른다 */
const P=()=>window.PATH,V=(x,y,z)=>new T.Vector3(x,y,z),J=(n,a,b)=>josa(n,a,b);
const DIR=[[0,-1],[1,0],[0,1],[-1,0]],CIRC='①②③④⑤⑥⑦⑧⑨';
const mesh=(g,m,p,x=0,y=0,z=0,cast=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;p.add(o);return o};
const deco=m=>{m.userData.skip=1;m.castShadow=false;return m};
const gold=metal('#e8bb4e');
const ghost=new T.MeshBasicMaterial({visible:false});
const tapBox=(p,w,h,d,id,x,y,z)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),ghost);m.position.set(x,y,z);m.userData.tap=id;p.add(m);return m};
const group=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
/* ---------- 질감: 캔버스에 한 번 그려 두고 다시 쓴다 ---------- */
const once={},cvs=(key,w,h,draw)=>{if(once[key])return once[key];const c=document.createElement('canvas');c.width=w;c.height=h;let r=key.length*977+7;const R=()=>(r=(r*16807)%2147483647)/2147483647;draw(c.getContext('2d'),w,h,R);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return once[key]=t};
/* 나뭇결: base 바탕, line 짙은 결, hi 밝은 결 */
const grainTex=(key,base,line,hi)=>cvs(key,256,256,(q,w,h,R)=>{q.fillStyle=base;q.fillRect(0,0,w,h);for(let i=0;i<70;i++){const y=R()*h,a=R()*6+2,f=R()*6;q.strokeStyle=R()<.65?line:hi;q.globalAlpha=.18+R()*.4;q.lineWidth=.6+R()*2.2;q.beginPath();for(let x=0;x<=w;x+=8){const v=y+Math.sin(x*.025+f)*a+Math.sin(x*.07+i)*1.3;x?q.lineTo(x,v):q.moveTo(x,v)}q.stroke()}q.globalAlpha=1});
/* 알갱이(돌, 종이, 초콜릿) */
const speckTex=(key,base,dots,n,soft=0)=>cvs(key,256,256,(q,w,h,R)=>{q.fillStyle=base;q.fillRect(0,0,w,h);for(let i=0;i<soft;i++){const x=R()*w,y=R()*h,r=18+R()*46,g=q.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,R()<.5?'rgba(255,255,255,.10)':'rgba(0,0,0,.09)');g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(x-r,y-r,r*2,r*2)}for(let i=0;i<n;i++){q.fillStyle=dots[i%dots.length];q.globalAlpha=.1+R()*.35;const r=.5+R()*1.6;q.fillRect(R()*w,R()*h,r,r)}q.globalAlpha=1});
const std=(map,o={})=>new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.6,roughness:.6,...o});
/* 가만히 있어도 조금 움직인다. 판이 닫히면 그리기가 멈춘다 */
const alive=(B,f)=>{B.S.extra.push(now=>{if(calm()||B.closed)return;f(now/1000);B.wake(120)});B.wake(120)};
/* 눈길을 끄는 고리: 힌트 */
const ringMat=new T.MeshBasicMaterial({color:'#ffb300',transparent:true,opacity:.95,depthWrite:false,toneMapped:false});
const ring=(B,x,y,z,r=.55,ms=1600)=>{const m=deco(mesh(new T.TorusGeometry(r,.055,10,40),ringMat,B.root,x,y,z));m.rotation.x=Math.PI/2;return B.tween(ms,k=>{const s=1+.18*Math.abs(Math.sin(k*Math.PI*4));m.scale.set(s,s,s)},{e:k=>k}).then(()=>{B.root.remove(m);B.wake(60)})};
const click=s=>{const b=document.querySelector(s);if(b)b.click()};
/* ================= 물길 돌려 잇기 ================= */
/* 물: 가장자리는 깊고 짙게, 가운데는 밝게, 물결이 흐른다 */
const waterTex=()=>cvs('water',128,128,(q,w,h,R)=>{const g=q.createLinearGradient(0,0,w,0);g.addColorStop(0,'#064a94');g.addColorStop(.2,'#127fd4');g.addColorStop(.5,'#45b8fb');g.addColorStop(.8,'#127fd4');g.addColorStop(1,'#064a94');q.fillStyle=g;q.fillRect(0,0,w,h);q.lineCap='round';for(let i=0;i<9;i++){const y=(i*h/9+R()*8)%h,x=22+R()*60,len=18+R()*30;q.strokeStyle='#e8f8ff';q.globalAlpha=.3+R()*.45;q.lineWidth=1.6+R()*2.4;for(const off of[-h,0,h]){q.beginPath();q.moveTo(x,y+off);q.quadraticCurveTo(x+len/2,y+off-9,x+len,y+off);q.stroke()}}q.globalAlpha=1});
const waterMat=()=>{const map=waterTex();return new T.MeshPhysicalMaterial({map,roughness:.05,metalness:.15,clearcoat:1,clearcoatRoughness:.04,emissive:'#ffffff',emissiveMap:map,emissiveIntensity:.22,side:T.DoubleSide})};
const pipe=(el,c)=>{el.classList.add('pt','pt-pipe');const B=desk(el,{theta:0,phi:el.clientWidth&&el.clientWidth<380?.38:.52,orbit:false,pad:[.04,.02,.02,.02],ground:-.3});let d,turns=[],hist=[],tiles=[],leaks,wheel,flowers=[],done=false,WM;
const pos=i=>[i%d.W-(d.W-1)/2,0,Math.floor(i/d.W)-(d.H-1)/2];
const H0=.1,bank=.17,HW=.458,CW=.16;
const wTop=grainTex('pipeTop','#e9bd7c','#9a6428','#ffe4b4'),wSide=grainTex('pipeSide','#8f5a2c','#4a2a10','#b98250'),wFloor=grainTex('pipeFloor','#5a3418','#2a1606','#8a5a32');
wTop.offset.set(.5,.5);
const topM=[std(wTop,{roughness:.45}),std(wSide,{roughness:.55})];
/* 홈 바닥: 양쪽 벽 아래가 그늘진다 */
const floorTex=cvs('pipeGroove',128,128,(q,w,h,R)=>{q.fillStyle='#6b4020';q.fillRect(0,0,w,h);for(let i=0;i<40;i++){const x=R()*w;q.strokeStyle=R()<.6?'#2e1807':'#96643a';q.globalAlpha=.3+R()*.4;q.lineWidth=.6+R()*1.6;q.beginPath();q.moveTo(x,0);q.bezierCurveTo(x+R()*8-4,h*.33,x+R()*8-4,h*.66,x,h);q.stroke()}q.globalAlpha=1;const g=q.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(15,6,0,.75)');g.addColorStop(.28,'rgba(15,6,0,0)');g.addColorStop(.72,'rgba(15,6,0,0)');g.addColorStop(1,'rgba(15,6,0,.55)');q.fillStyle=g;q.fillRect(0,0,w,h)});
const floorM=std(floorTex,{roughness:.7}),flat=(w,h)=>{const g=new T.PlaneGeometry(w,h);g.rotateX(-Math.PI/2);return g};
/* 홈을 뺀 윗부분: 열린 팔과 다음 열린 팔 사이가 한 조각 */
const lands=m=>{const rot=(k,[x,z])=>{for(k=((k%4)+4)%4;k--;)[x,z]=[-z,x];return[x,z]},open=[0,1,2,3].filter(e=>m>>e&1),out=[];open.forEach((a,n)=>{const b=open[(n+1)%open.length],steps=((b-a+4)%4)||4,L=[rot(a,[CW,-HW])];for(let i=0;i<steps;i++)L.push(rot(a+i,[HW,-HW]));L.push(rot(b,[-CW,-HW]));for(let i=steps-1;i>=0;i--)L.push(rot(a+i,[CW,-CW]));const sh=new T.Shape();L.forEach(([x,z],i)=>sh[i?'lineTo':'moveTo'](x,-z));const g=new T.ExtrudeGeometry(sh,{depth:bank-.028,bevelEnabled:true,bevelThickness:.014,bevelSize:.014,bevelOffset:-.014,bevelSegments:2});g.rotateX(-Math.PI/2);g.translate(0,.014,0);out.push(g)});return out};
const makeTile=i=>{const[x,,z]=pos(i),g=group(B.root,x,0,z),b=group(g),m=P().rot(d.tiles[i],0);g.userData.tap=i;
mesh(new RB(.93,.22,.93,4,.035),std(wSide,{color:(i%d.W+Math.floor(i/d.W))%2?'#e2c6a4':'#fff0dc'}),b,0,-.01,0);
lands(m).forEach(geo=>mesh(geo,topM,b,0,H0,0));
const arms=[],plane=flat(CW*2+.004,HW-CW+.004);
for(let e=0;e<4;e++){if(!(m>>e&1))continue;const[dx,dz]=DIR[e],r=(HW+CW)/2;const fl=mesh(flat(CW*2,HW-CW),floorM,b,dx*r,H0+.004,dz*r,false);fl.rotation.y=-e*Math.PI/2;const a=group(b),w=mesh(plane,WM,a,dx*r,H0+.078,dz*r,false);a.userData.w=w;a.visible=false;arms[e]=a}
const fc=mesh(flat(CW*2,CW*2),floorM,b,0,H0+.004,0,false);fc.rotation.y=m&5?0:Math.PI/2;
const mid=group(b,0,H0,0),mw=mesh(flat(CW*2+.004,CW*2+.004),WM,mid,0,.078,0,false);mid.userData.w=mw;mid.visible=false;
tapBox(g,.99,.6,.99,undefined,0,.05,0).userData={};return{g,b,arms,mid,m,wet:false,from:-1}};
/* 팔 하나가 한쪽 끝에서 차오른다. inward면 바깥에서 가운데로 */
const grow=(a,e,inward,delay,ms)=>{a.userData.w.rotation.y=-(inward?(e+2)%4:e)*Math.PI/2;const[dx,dz]=DIR[e],far=inward?.475:.16,set=k=>{const s=Math.max(.02,k);a.visible=k>0;a.scale.set(dx?s:1,1,dz?s:1);a.position.set(dx*far*(1-s),0,dz*far*(1-s))};if(calm()){set(1);return}a.visible=false;return B.tween(ms,set,{delay,e:k=>k})};
const water=()=>{const f=P().flow(d,turns);let order=[...f.wet].filter(([i])=>!tiles[i].wet||tiles[i].from!==f.wet.get(i).from),base=order.length?Math.min(...order.map(([,v])=>v.depth)):0;
tiles.forEach((t,i)=>{const w=f.wet.get(i),local=e=>(e-turns[i]%4+4)%4;if(!w){t.wet=false;t.from=-1;t.arms.forEach(a=>a&&(a.visible=false));t.mid.visible=false;return}
if(t.wet&&t.from===w.from)return;const inl=local(w.from),dl=(w.depth-base)*170+90;t.wet=true;t.from=w.from;t.mid.userData.w.rotation.y=-((w.from+2)%4-turns[i]%4+4)%4*Math.PI/2;t.arms.forEach(a=>a&&(a.visible=false));t.mid.visible=false;grow(t.arms[inl],inl,true,dl,90);if(calm())t.mid.visible=true;else B.tween(60,k=>{t.mid.visible=k>0},{delay:dl+90});t.arms.forEach((a,e)=>a&&e!==inl&&grow(a,e,false,dl+140,90))});
/* 새는 곳: 작은 물웅덩이 */
leaks.clear();if(!(f.m[d.src*d.W]&8))f.leak.push([-1,3]);f.leak.forEach(([i,e])=>{const[x,,z]=i<0?[-(d.W-1)/2-1,0,d.src-(d.H-1)/2]:pos(i),[dx,dz]=i<0?[.53,0]:DIR[e].map(v=>v*.5);for(const[a,b,r]of[[0,0,.11],[.09,.07,.055],[-.07,.09,.045]]){const s=deco(mesh(new T.SphereGeometry(r,14,8),WM,leaks,x+dx+a*(e%2?.4:1),H0+bank+.03,z+dz+b,false));s.scale.y=.35}});
/* 도착한 곳은 살아난다 */
d.ends.forEach((r,n)=>{const on=f.got[n];if(spouts[n])spouts[n].visible=on;if(flowers[n])flowers[n].forEach((fl,i)=>{const to=on?1:.45;const from=fl.scale.x;B.tween(500,k=>fl.scale.setScalar(from+(to-from)*k),{delay:on?600+i*80:0})})});done=f.solved;f0=f;B.wake(900);return f};
let f0;
const rotate=(i,by=1,rec=true)=>{const t=tiles[i],from=t.b.rotation.y;turns[i]+=by;const to=-turns[i]*Math.PI/2;if(rec)hist.push([i,by]);snd('tap');t.wet=false;t.from=-1;t.arms.forEach(a=>a&&(a.visible=false));t.mid.visible=false;water();return B.tween(230,k=>{t.b.rotation.y=from+(to-from)*k;t.b.position.y=Math.sin(Math.PI*k)*.3;t.b.position.y<1e-3&&(t.b.position.y=0)}).then(()=>{t.b.position.y=0})};
const rock=std(speckTex('rock','#9aa0a8',['#ffffff','#4a4f57','#c9bda8'],2600,14),{roughness:.82});
const drops=[],spouts=[];
const spring=()=>{const x=-(d.W-1)/2-1.02,z=d.src-(d.H-1)/2,g=group(B.root,x,0,z);mesh(new T.CylinderGeometry(.42,.48,.34,36),rock,g,0,-.08,0);const rim=mesh(new T.TorusGeometry(.36,.085,14,40),rock,g,0,.13,0);rim.rotation.x=Math.PI/2;mesh(new T.CircleGeometry(.33,36).rotateX(-Math.PI/2),WM,g,0,.14,0,false);const jet=deco(mesh(new T.SphereGeometry(.09,20,14),glass('#bfe8ff',.75),g,0,.2,0,false));
for(const s of[-1,1])mesh(new RB(.36,.16,.07,2,.02),rock,g,.45,.14,s*.19);mesh(new T.PlaneGeometry(.36,.32).rotateX(-Math.PI/2),WM,g,.45,.17,0,false).rotation.y=-Math.PI/2;return jet};
/* 물레방아: 둥근 테 두 개 사이에 날개판, 살과 굴대, 앞뒤 받침 기둥, 아래 돌 물받이 */
const TILT=-.55,WY=.6,WR=.47;
const wheelAt=g=>{const dark=std(grainTex('whDark','#7a4a22','#3a1f0a','#a9743f'),{roughness:.5}),pale=std(grainTex('whPale','#c99352','#7a4a1c','#eec488'),{roughness:.5});
mesh(new RB(1.02,.16,.86,3,.05),rock,g,0,-.12,0);mesh(new T.PlaneGeometry(.86,.68).rotateX(-Math.PI/2),WM,g,0,-.035,0,false);for(const[w,dp,a,b]of[[1.02,.1,0,.4],[1.02,.1,0,-.4],[.1,.72,.46,0],[.1,.72,-.46,0]])mesh(new RB(w,.12,dp,2,.025),rock,g,a,0,b);
const axis=V(0,0,1).applyEuler(new T.Euler(TILT,0,0)),c0=V(0,WY,0);
const post=(a,b,r=.05)=>{const v=b.clone().sub(a),o=mesh(new T.CylinderGeometry(r*.82,r,v.length(),12),dark,g,0,0,0);o.position.copy(a).addScaledVector(v,.5);o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize())};
for(const s of[-1,1]){const end=c0.clone().addScaledVector(axis,s*.3);for(const x of[-.34,.34])post(V(x,-.04,end.z+s*.02),end.clone(),.055);mesh(new T.SphereGeometry(.085,16,12),metal('#c9a24a'),g,end.x,end.y,end.z)}
const tilt=group(g,0,WY,0);tilt.rotation.x=TILT;const w=group(tilt);
const ring=new T.Shape();ring.absarc(0,0,WR,0,Math.PI*2);const hole=new T.Path();hole.absarc(0,0,WR-.085,0,Math.PI*2,true);ring.holes.push(hole);const rg=new T.ExtrudeGeometry(ring,{depth:.04,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:2,curveSegments:48});
for(const s of[-.17,.13]){mesh(rg,dark,w,0,0,s);for(let i=0;i<8;i++){const sp=mesh(new T.BoxGeometry(.045,WR*2-.12,.028),pale,w,0,0,s+.02);sp.rotation.z=i*Math.PI/8}}
for(let i=0;i<12;i++){const a=i*Math.PI/6,pd=mesh(new RB(.15,.032,.31,2,.012),pale,w,Math.cos(a)*(WR-.02),Math.sin(a)*(WR-.02),0);pd.rotation.z=a+.35}
const hub=mesh(new T.CylinderGeometry(.1,.1,.42,24),dark,w,0,0,0);hub.rotation.x=Math.PI/2;const ax=mesh(new T.CylinderGeometry(.04,.04,.64,16),metal('#9aa3ad'),w,0,0,0);ax.rotation.x=Math.PI/2;
for(let i=0;i<10;i++){const dr=deco(mesh(new T.SphereGeometry(.028,10,8),glass('#8fd4ff',.9),g,0,-9,0,false));drops.push(dr)}return w};
const goal=(r,n)=>{const x=(d.W-1)/2+1.05,z=r-(d.H-1)/2,g=group(B.root,x,0,z);
/* 타일에서 도착지까지 이어지는 돌 홈통 */
for(const s of[-1,1])mesh(new RB(.2,.16,.07,2,.02),rock,g,-.55,.14,s*.19);mesh(new T.PlaneGeometry(.2,.32).rotateX(-Math.PI/2),floorM,g,-.55,.11,0,false);const sp=mesh(new T.PlaneGeometry(.32,.2).rotateX(-Math.PI/2),WM,g,-.55,.17,0,false);sp.rotation.y=-Math.PI/2;sp.visible=false;spouts[n]=sp;
if(n===0)return{wheel:wheelAt(g)};
const pot=std(grainTex('bed','#a9713c','#5a3414','#d49a5c'));mesh(new RB(.82,.3,.82,3,.06),pot,g,0,-.04,0);mesh(new T.BoxGeometry(.68,.02,.68),std(speckTex('soil','#4a2c18',['#8a5a34','#1c0f06','#a9825a'],2400)),g,0,.115,0,false);const L=[];['#e8412f','#ffc81f','#8456d8','#ff7aa8','#ff8a2b'].forEach((col,i)=>{const[a,b]=[[-.2,-.2],[.2,-.18],[0,.02],[-.19,.22],[.2,.21]][i],fl=group(g,a,.12,b);mesh(new T.CylinderGeometry(.018,.018,.24,8),paper('#2f8f4a'),fl,0,.12,0);for(const s of[-1,1]){const lf=mesh(new T.SphereGeometry(.06,10,8),paper('#3fa35a'),fl,s*.06,.08,0);lf.scale.set(1,.2,.55);lf.rotation.z=s*.5}for(let k=0;k<6;k++){const an=k*Math.PI/3;const pt=mesh(new T.SphereGeometry(.065,14,10),plastic(col,.45),fl,Math.cos(an)*.075,.25,Math.sin(an)*.075);pt.scale.set(1,.4,.65);pt.rotation.y=-an}mesh(new T.SphereGeometry(.04,12,10),plastic('#fff2a8',.4),fl,0,.27,0);fl.scale.setScalar(.45);L.push(fl)});return{flowers:L}};
let jet,started=false;
return{desk:B,set(q){d=q;B.clear();done=false;turns=new Array(d.W*d.H).fill(0);hist=[];WM=waterMat();
mesh(new RB(d.W+.34,.2,d.H+.34,6,.08),woods('#5c3a22')[0],B.root,0,-.2,0).userData.through=1;
drops.length=0;tiles=[...Array(d.W*d.H)].map((_,i)=>makeTile(i));leaks=group(B.root);jet=spring();wheel=null;flowers=[];d.ends.forEach((r,n)=>{const o=goal(r,n);if(o.wheel)wheel=o.wheel;else flowers[n]=o.flowers});
B.fit([-d.W/2-1.08,-.2,-d.H/2-.05],[d.W/2+1.2,.6,d.H/2+.08],0);B.onTap=i=>{if(c.lock||done)return;rotate(i);if(done)c.good()};water();
if(!started){started=true;alive(B,t=>{jet.scale.set(1,1+.35*Math.sin(t*5),1);waterTex().offset.y=-(t*.55)%1;const on=f0&&f0.got[0];if(wheel&&on)wheel.rotation.z=-t*1.3;drops.forEach((s,k)=>{if(!on){s.position.y=-9;return}const u=(t*1.6+k/drops.length*3)%1,a=k%2?-.35:-.8,x0=(d.W-1)/2+1.05+Math.cos(a)*.5,y0=WY+Math.sin(a)*.4;s.position.set(x0+u*.08*(k%3),Math.max(0,y0-u*u*.7),d.ends[0]-(d.H-1)/2+((k%5)-2)*.05)})})}},
undo(){const h=hist.pop();if(h&&!c.lock)rotate(h[0],-h[1],false)},
reset(){if(c.lock)return;tiles.forEach((t,i)=>{if(turns[i])rotate(i,-turns[i],false)});hist=[]},
hint(i){const f=P().flow(d,turns),r=P().least({...d,tiles:d.tiles.map((t,k)=>P().rot(t,turns[k]))});const front=()=>{if(!f.wet.size)return d.src*d.W;if(f.leak.length){const[j,e]=f.leak[0],X=j%d.W+DIR[e][0],Y=Math.floor(j/d.W)+DIR[e][1];return X>=0&&Y>=0&&X<d.W&&Y<d.H?Y*d.W+X:j}return d.ends[0]*d.W+d.W-1};
if(i===0){const j=front(),[x,,z]=pos(j);ring(B,x,.35,z)}else if(i===1){d.ends.forEach(e=>{const[x,,z]=pos(e*d.W+d.W-1);ring(B,x,.35,z)})}else if(r){const k=r.turns.findIndex(Boolean);if(k>=0){const[x,,z]=pos(k);ring(B,x,.35,z);rotate(k,1,false)}}},
async solve(){const r=P().least({...d,tiles:d.tiles.map((t,i)=>P().rot(t,turns[i]))});if(!r)return'풀 수 없어요';const L=[];r.turns.forEach((n,i)=>{const[x,,z]=pos(i);for(let k=0;k<n;k++)L.push(B.xy([x,.2,z]))});if(L.length)await TAP(L)},
async explain(){B.pad=[.09,.02,.19,.02];B.look(undefined,undefined,300);await B.wait(400);
if(!done){const r=P().least({...d,tiles:d.tiles.map((t,i)=>P().rot(t,turns[i]))});const goalT=d.tiles.map((t,i)=>P().rot(t,turns[i]+r.turns[i]));const f=P().flow({...d,tiles:goalT},new Array(d.W*d.H).fill(0));const order=[...f.wet].sort((a,b)=>a[1].depth-b[1].depth);B.hand('샘에서부터 한 칸씩',[0,.4,-d.H/2],{dy:-16});await B.wait(700);for(const[i]of order){if(!r.turns[i])continue;const[x,,z]=pos(i);ring(B,x,.35,z,.55,600);await B.wait(350);for(let k=0;k<r.turns[i];k++){rotate(i,1,false);await B.wait(280)}await B.wait(500)}B.wipe()}
B.hand('샘',[-(d.W-1)/2-1.02,.3,d.src-(d.H-1)/2],{dy:30,c:'#0a5a9c'});await B.wait(700);const n=P().flow(d,turns).wet.size;d.ends.forEach((r,k)=>{const low=d.ends.length>1&&r===d.ends[1-k]+1;B.hand(k?'꽃밭':'물레방아',[(d.W-1)/2+1.05,k?.3:1.05,r-(d.H-1)/2+(low?.45:-.25)],{dy:low?22:-18,c:'#8a3a10'})});await B.wait(800);B.hand(`물이 지난 타일 ${n}개, 새는 곳 0곳`,[0,-.3,d.H/2+.2],{dy:34,big:1,c:'#0b5ea8'});await B.wait(500)},
close:B.close}};
mini('q-pipe',pipe,d=>({q:d.ends.length>1?'타일을 눌러 돌려서, 샘물이 물레방아와 꽃밭에 모두 닿게 해 보세요. 물이 새는 곳이 없어야 해요.':'타일을 눌러 돌려서, 샘물이 물레방아까지 새지 않고 흐르게 해 보세요.',kind:'board',steps:1,say:'타일을 누르면 시계 방향으로 돌아가요.',tips:['물이 지금 어디까지 왔는지 보세요. 물이 멈춘 곳의 타일을 살펴봐요.','도착하는 곳에서 거꾸로 생각해 봐요. 마지막 타일은 어느 쪽이 열려야 할까요?','바깥이나 막힌 쪽으로 열리면 물이 새어 나가요. 타일 하나를 돌려 줄게요.'],hint:(b,i)=>b.hint(i),win:d.ends.length>1?'물레방아가 돌고 꽃이 피었어요!':'물레방아가 돌아요!',seen:'샘에서부터 타일을 하나씩 맞추어 볼게요.',after:b=>b.explain()}));
/* ================= 거울로 빛 보내기 ================= */
const light=(el,c)=>{el.classList.add('pt','pt-light');const B=desk(el,{theta:0,phi:el.clientWidth&&el.clientWidth<380?.4:.58,orbit:false,pad:[.02,.01,.01,.01],ground:-.34});let d,mir=new Map(),objs=new Map(),beams,crystals=[],sparks=[],tr,done=false,started=false,shelf=[];
const W=()=>d.W,pos=(x,y)=>[x-(d.W-1)/2,0,y-(d.H-1)/2],BY=.36;
const core=new T.MeshBasicMaterial({color:'#fffbe0',toneMapped:false}),halo=new T.MeshBasicMaterial({color:'#ffd23c',transparent:true,opacity:.36,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
const stone=(c,r=.85)=>new T.MeshStandardMaterial({color:c,roughness:r});
const slate=cvs('slate',256,256,(q,w,h,R)=>{q.fillStyle='#c9cedd';q.fillRect(0,0,w,h);for(let i=0;i<22;i++){const x=R()*w,y=R()*h,r=20+R()*60,g=q.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,R()<.5?'rgba(255,255,255,.14)':'rgba(30,36,60,.09)');g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(x-r,y-r,r*2,r*2)}for(let i=0;i<7;i++){let x=R()*w,y=R()*h;q.strokeStyle='rgba(255,255,255,.35)';q.lineWidth=.8;q.beginPath();q.moveTo(x,y);for(let k=0;k<6;k++){x+=R()*26-8;y+=R()*20-10;q.lineTo(x,y)}q.stroke()}for(let i=0;i<1800;i++){q.fillStyle=R()<.5?'#ffffff':'#2a3048';q.globalAlpha=.1+R()*.3;q.fillRect(R()*w,R()*h,1.4,1.4)}q.globalAlpha=1;q.strokeStyle='rgba(255,255,255,.6)';q.lineWidth=7;q.strokeRect(5,5,w-10,h-10);q.strokeStyle='rgba(10,14,30,.35)';q.lineWidth=3;q.strokeRect(1,1,w-2,h-2)});
const pale=speckTex('column','#c9c2b4',['#ffffff','#5c564c','#a89a82'],3000,18);
const colM=std(pale,{roughness:.62,bumpScale:1.4}),baseM=std(pale,{color:'#a9a498',roughness:.7});
/* 둥근 돌기둥: 받침, 볼록한 몸통, 머리 */
const lathe=a=>new T.LatheGeometry(a.map(([r,y])=>new T.Vector2(r,y)),40);
const colGeo=()=>lathe([[0,.12],[.29,.12],[.29,.16],[.245,.2],[.215,.24],[.228,.42],[.21,.62],[.19,.72],[.225,.75],[.272,.775],[.285,.8],[.285,.845],[.262,.87],[0,.87]]);
/* 거울 유리: 하늘이 비친 빛깔 */
const skyTex=cvs('sky',128,128,(q,w,h)=>{const g=q.createLinearGradient(0,0,0,h);g.addColorStop(0,'#f4fcff');g.addColorStop(.4,'#a8dcff');g.addColorStop(.75,'#5f9fd8');g.addColorStop(1,'#3a6c9c');q.fillStyle=g;q.fillRect(0,0,w,h);q.fillStyle='rgba(255,255,255,.55)';for(const[x,t]of[[18,16],[46,6]]){q.beginPath();q.moveTo(x+40,0);q.lineTo(x+40+t,0);q.lineTo(x+t,h);q.lineTo(x,h);q.fill()}});

const mirrorBody=(p)=>{const g=group(p);mesh(new T.CylinderGeometry(.21,.25,.07,32),gold,g,0,.035,0);mesh(new T.CylinderGeometry(.09,.13,.08,24),metal('#b9892c'),g,0,.1,0);const t=group(g,0,.12,0);
const face=new T.MeshPhysicalMaterial({map:skyTex,emissive:'#ffffff',emissiveMap:skyTex,emissiveIntensity:.3,metalness:.35,roughness:.04,clearcoat:1,transparent:true,opacity:.93});
mesh(new T.BoxGeometry(.8,.5,.05),face,t,0,.34,0);
mesh(new RB(.93,.075,.11,3,.03),gold,t,0,.62,0);mesh(new RB(.93,.085,.12,3,.03),gold,t,0,.065,0);for(const x of[-.43,.43]){mesh(new T.CylinderGeometry(.042,.042,.62,20),gold,t,x,.34,0);mesh(new T.SphereGeometry(.062,18,14),gold,t,x,.68,0)}g.userData.t=t;return g};
const angle=o=>o===1?Math.PI/4:-Math.PI/4;
const setMirror=(k,o,anim=true)=>{const ob=objs.get(k),old=mir.get(k)||0;if(o)mir.set(k,o);else mir.delete(k);if(!ob.body){ob.body=mirrorBody(ob.g);if(d.stands)ob.body.visible=false}
const b=ob.body,t=b.userData.t;if(!o){b.visible=false}else{const from=b.visible?t.rotation.y:angle(o),to=angle(o);b.visible=true;if(anim&&!calm())B.tween(220,q=>{t.rotation.y=from+(to-from)*q;b.position.y=Math.sin(Math.PI*q)*(old?.25:.6)}).then(()=>b.position.y=0);else t.rotation.y=to}
if(d.stands)shelf.forEach((s,i)=>s.visible=i<d.stock-mir.size)};
const list=()=>[...mir].map(([k,o])=>[k%d.W,Math.floor(k/d.W),o]);
const cyl=(a,b,r,m)=>{const v=b.clone().sub(a),L=v.length(),o=new T.Mesh(new T.CylinderGeometry(r,r,L,10,1,true),m);o.position.copy(a).addScaledVector(v,.5);o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());o.userData.skip=1;beams.add(o);return o};
const star=(x,y,z,r=.1)=>{const g=group(beams,x,y,z);const m=new T.MeshBasicMaterial({color:'#fffef0',toneMapped:false});for(const[a,b]of[[r*3,r*.35],[r*.35,r*3]]){const s=new T.Mesh(new T.OctahedronGeometry(1),m);s.scale.set(a/2,r*.18,b/2);s.userData.skip=1;g.add(s)}sparks.push(g)};
const draw=(upto=99)=>{beams.children.slice().forEach(o=>{beams.remove(o);o.traverse(m=>m.geometry&&m.geometry.dispose())});sparks=[];tr=P().trace(d,list());const pt=(p,i,last)=>{let[x,,z]=pos(p[0],p[1]);if(i===0)x=-(d.W-1)/2-.9;if(last){const[dx,dz]=DIR[tr.dir];if(tr.end==='wall'){x+=dx*.62;z+=dz*.62}else{x-=dx*.3;z-=dz*.3}}return V(x,BY,z)};
const L=tr.pts.map((p,i)=>pt(p,i,i===tr.pts.length-1&&i>0)),n=Math.min(L.length-1,upto);for(let i=0;i<n;i++){cyl(L[i],L[i+1],.042,core);cyl(L[i],L[i+1],.12,halo);if(i>0)star(L[i].x,BY,L[i].z,.12)}if(upto>=99)star(L[n].x,BY,L[n].z,.09);
crystals.forEach((cr,i)=>{let on=tr.got[i];if(upto<99){const[x,y]=d.crystals[i];on=false;const[cx,,cz]=pos(x,y);for(let s=0;s<n;s++){const a=L[s],b=L[s+1];if(Math.abs((b.x-a.x)*(cz-a.z)-(b.z-a.z)*(cx-a.x))<.01&&cx>=Math.min(a.x,b.x)-.01&&cx<=Math.max(a.x,b.x)+.01&&cz>=Math.min(a.z,b.z)-.01&&cz<=Math.max(a.z,b.z)+.01)on=true}}cr.on=on;cr.m.material.emissiveIntensity=on?1.5:.08;cr.m.material.color.set(on?'#bffcff':'#4fb7d9');cr.m.material.opacity=on?.82:.95;cr.glow.visible=on});B.wake(100)};
const cell=(k)=>{const x=k%d.W,y=Math.floor(k/d.W);return pos(x,y)};
const tap=k=>{if(c.lock||done)return;const cur=mir.get(k)||0;if(d.mirrors){setMirror(k,cur===1?2:1)}else{if(!cur&&mir.size>=d.stock){c.note('거울을 모두 놓았어요. 놓은 거울을 치우면 다시 놓을 수 있어요.');B.shake(objs.get(k).g);return}setMirror(k,cur===0?1:cur===1?2:0)}snd('clack');draw();if(tr.all){done=true;snd('gem');c.good()}};
/* 지금에서 답까지 눌러야 하는 자리 */
const plan=()=>{const want=new Map(d.sol.map(([x,y,o])=>[y*d.W+x,o])),L=[];for(const k of objs.keys()){const a=mir.get(k)||0,b=want.get(k)||0;if(a===b)continue;const n=d.mirrors?1:(b-a+3)%3;L.push([k,n,b])}/* 먼저 치우고 놓는다 */return L.sort((p,q)=>p[2]-q[2])};
return{desk:B,set(q){d=q;B.clear();mir=new Map();objs=new Map();crystals=[];shelf=[];done=false;
mesh(new RB(d.W+.5,.24,d.H+.5,4,.06),std(slate,{color:'#3a4054'}),B.root,0,-.22,0).userData.through=1;
for(let y=0;y<d.H;y++)for(let x=0;x<d.W;x++){const[a,,b]=pos(x,y);mesh(new RB(.965,.16,.965,3,.04),std(slate,{color:['#6a748f','#727c96','#636d87','#79829b'][(x*3+y*5)%4],roughness:.72}),B.root,a,-.08,b).userData.through=1}
for(const[x,y]of d.pillars){const[a,,b]=pos(x,y);mesh(new RB(.66,.13,.66,3,.035),baseM,B.root,a,.055,b);mesh(colGeo(),colM,B.root,a,0,b);mesh(new T.TorusGeometry(.17,.022,10,40),baseM,B.root,a,.875,b).rotation.x=Math.PI/2}
d.crystals.forEach(([x,y])=>{const[a,,b]=pos(x,y);mesh(new T.CylinderGeometry(.24,.3,.08,6),metal('#8c93a8'),B.root,a,.04,b);const m=deco(mesh(new T.OctahedronGeometry(.23),new T.MeshPhysicalMaterial({color:'#4fb7d9',emissive:'#38e0ff',emissiveIntensity:.08,roughness:.05,clearcoat:1,transparent:true,opacity:.95,flatShading:true}),B.root,a,BY,b,false));m.scale.y=1.5;const glow=deco(mesh(new T.SphereGeometry(.4,20,14),new T.MeshBasicMaterial({color:'#5fe8ff',transparent:true,opacity:.22,depthWrite:false,blending:T.AdditiveBlending}),B.root,a,BY,b,false));glow.visible=false;crystals.push({m,glow})});
/* 등불 */
{const x=-(d.W-1)/2-.9,z=d.lamp-(d.H-1)/2,g=group(B.root,x,0,z);mesh(new T.CylinderGeometry(.3,.38,.2,8),metal('#b98a35'),g,0,-.02,0);mesh(new T.CylinderGeometry(.22,.22,.44,16),glass('#fff0b0',.3),g,0,BY-.01,0,false);deco(mesh(new T.SphereGeometry(.15,18,12),new T.MeshBasicMaterial({color:'#fff3a0',toneMapped:false}),g,0,BY,0,false));deco(mesh(new T.SphereGeometry(.36,18,12),new T.MeshBasicMaterial({color:'#ffcf40',transparent:true,opacity:.24,depthWrite:false,blending:T.AdditiveBlending}),g,0,BY,0,false));const top=mesh(new T.TorusGeometry(.23,.035,8,24),metal('#b98a35'),g,0,.6,0);top.rotation.x=Math.PI/2;for(const[a,b]of[[-.2,-.2],[.2,-.2],[-.2,.2],[.2,.2]])mesh(new T.CylinderGeometry(.02,.02,.5,6),metal('#8a6422'),g,a,BY,b)}
beams=group(B.root);
const spots=d.mirrors||d.stands;for(const[x,y,o]of spots){const k=y*d.W+x,[a,,b]=pos(x,y),g=group(B.root,a,0,b);objs.set(k,{g,body:null});g.userData.tap=k;if(d.stands){mesh(new T.CylinderGeometry(.38,.42,.06,32),metal('#c9a24a'),g,0,.03,0);const r=mesh(new T.TorusGeometry(.27,.025,8,32),metal('#fff0b8'),g,0,.065,0,false);r.rotation.x=Math.PI/2}tapBox(g,.99,.8,.99,undefined,0,.3,0).userData={};if(o)setMirror(k,o,false)}
if(d.stands){const z=d.H/2+.75;mesh(new RB(3.1,.14,.86,3,.05),woods('#8a5a34')[2],B.root,0,-.16,z);for(let i=0;i<d.stock;i++){const m=mirrorBody(B.root);m.position.set((i-1)*.98,-.09,z);m.scale.setScalar(.7);m.userData.t.rotation.y=Math.PI/4;shelf.push(m)}}
B.fit([-d.W/2-.8,-.2,-d.H/2-.1],[d.W/2+.3,.6,d.H/2+(d.stands?1.2:.15)],0);B.onTap=tap;draw();
if(!started){started=true;alive(B,t=>{halo.opacity=.32+.08*Math.sin(t*4);sparks.forEach((s,i)=>{s.rotation.y=t*.9+i;const k=.85+.25*Math.sin(t*5+i*2);s.scale.set(k,k,k)});crystals.forEach((cr,i)=>{cr.m.rotation.y=t*(cr.on?1.6:.25)+i;cr.m.position.y=BY+(cr.on?.04*Math.sin(t*3+i):0)})})}},
hint(i){if(i===0){const p=tr.pts[tr.pts.length-1],[x,,z]=pos(p[0],p[1]);ring(B,x,BY,z,.42)}else if(i===1){d.crystals.forEach(([x,y])=>{const[a,,b]=pos(x,y);ring(B,a,BY,b,.45)})}else{const want=new Map(d.sol.map(([x,y,o])=>[y*d.W+x,o]));const right=P().trace(d,d.sol).hits.map(h=>h[1]*d.W+h[0]);const k=right.find(k=>(mir.get(k)||0)!==want.get(k));if(k===undefined)return;if(d.stands&&!mir.get(k)&&mir.size>=d.stock){const w=[...mir.keys()].find(j=>mir.get(j)!==want.get(j));if(w!==undefined)setMirror(w,0)}setMirror(k,want.get(k));const[a,,b]=cell(k);ring(B,a,.1,b,.5);draw();if(tr.all&&!c.lock){done=true;c.good()}}},
async solve(){const L=[];for(const[k,n]of plan()){const[a,,b]=cell(k);for(let i=0;i<n;i++)L.push(B.xy([a,.3,b]))}if(L.length)await TAP(L)},
async explain(){B.pad=[.06,.02,.17,.02];B.look(undefined,undefined,300);await B.wait(400);
if(!done){const want=new Map(d.sol.map(([x,y,o])=>[y*d.W+x,o]));for(const k of [...mir.keys()])if(d.stands&&mir.get(k)!==want.get(k))setMirror(k,0);P().trace(d,d.sol).hits.forEach(([x,y])=>{const k=y*d.W+x;if((mir.get(k)||0)!==want.get(k))setMirror(k,want.get(k),false)});for(const[k,o]of want)if((mir.get(k)||0)!==o)setMirror(k,o,false);done=true}
const hits=P().trace(d,list()).hits;draw(1);snd('tick');B.hand('등불에서 출발',[-(d.W-1)/2-.9,.95,d.lamp-(d.H-1)/2],{dy:-12,c:'#a8381a'});await B.wait(900);B.wipe();
const names=['위로','오른쪽으로','아래로','왼쪽으로'],notes=[];
for(let n=0;n<hits.length;n++){const[x,y,k,nk]=hits[n],[a,,b]=pos(x,y);draw(n+2);snd('tap');
if(n===0){/* 들어온 각과 나간 각 */const mark=m=>{m.userData.angle=1;return deco(m)},u=V(-DIR[k][0],0,-DIR[k][1]),v=V(DIR[nk][0],0,DIR[nk][1]),nm=u.clone().add(v).normalize(),O=V(a,.86,b),arc=(p,q,col)=>{const pts=[...Array(12)].map((_,i)=>p.clone().lerp(q,i/11).normalize().multiplyScalar(.85).add(O));return mark(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),24,.05,8),new T.MeshBasicMaterial({color:col,toneMapped:false}),B.root,0,0,0,false))},line=(p,col,len=1.2)=>{for(let s=0;s<6;s++){const m=mark(mesh(new T.SphereGeometry(.035,8,6),new T.MeshBasicMaterial({color:col,toneMapped:false}),B.root,0,0,0,false));m.position.copy(O).addScaledVector(p,len*s/5)}};
line(nm,'#ffffff');line(u,'#ffd23c');line(v,'#ffd23c');arc(u,nm,'#ff6b4a');arc(nm,v,'#4ad18a');const l1=B.hand('45°',u.clone().add(nm).normalize().multiplyScalar(1.35).add(O),{c:'#a8381a'}),l2=B.hand('45°',v.clone().add(nm).normalize().multiplyScalar(1.35).add(O),{c:'#0d6a3c'}),l3=B.hand('들어온 각＝나간 각',[0,.4,-d.H/2],{dy:-18,c:'#15191d'});await B.wait(1900);l3.off();l1.off();l2.off();B.root.children.filter(o=>o.userData.angle).forEach(o=>B.root.remove(o))}
const ox=-(-DIR[k][0]+DIR[nk][0]),oz=-(-DIR[k][1]+DIR[nk][1]);const h=B.hand(`${n+1} ${names[nk]}`,[a+ox*.52,.12,b+oz*.52],{c:'#a8381a'});await B.wait(1100);h.e.textContent=n+1;h.e.classList.add('tiny');B.wake(80)}
draw();await B.wait(400);B.hand(`거울 ${hits.length}번, 수정 ${d.crystals.length}개 모두 빛나요`,[0,-.34,d.H/2+(d.stands?1.3:.3)],{dy:d.stands?20:30,big:1,c:'#0b5ea8'});await B.wait(500)},
close:B.close}};
mini('q-light',light,d=>({q:d.stands?`금빛 받침을 골라 거울 ${d.stock}개를 놓고, 등불의 빛이 수정 ${d.crystals.length}개를 모두 지나게 해 보세요.`:`거울을 눌러 방향을 바꾸어, 등불의 빛이 수정 ${d.crystals.length>1?d.crystals.length+'개를 모두':'을'} 지나게 해 보세요.`.replace('수정 을','수정을'),kind:'board',say:d.stands?'받침을 누르면 거울이 놓여요. 또 누르면 기울고, 한 번 더 누르면 치워져요.':'거울을 누르면 다른 쪽으로 기울어져요. 빛은 돌기둥을 지나지 못해요.',tips:['빛이 지금 어디까지 가는지 눈으로 따라가 보세요.','수정에서 거꾸로 생각해 봐요. 빛은 어느 쪽에서 와야 할까요?','거울 하나를 맞춰 줄게요. 빛이 어떻게 꺾이는지 보세요.'],hint:(b,i)=>b.hint(i),win:'수정이 모두 빛나요!',seen:'등불에서부터 빛이 꺾이는 곳을 하나씩 볼게요.',after:b=>b.explain()}));
/* ================= 똑같이 나누기 ================= */
/* 맛: 밀크, 화이트, 딸기, 녹차, 다크 */
const chocoMat=(base,r=.26)=>new T.MeshPhysicalMaterial({color:base,roughness:r,clearcoat:.85,clearcoatRoughness:.12});
const flavors={};const flavor=n=>flavors[n]||(flavors[n]=chocoMat(...{milk:['#86492a'],white:['#f4e4bc',.3],berry:['#ee8c9e'],tea:['#92b455',.3],dark:['#46200f',.24]}[n]));
const FL=['milk','white','berry','tea','dark'];
/* 가운데가 도톰한 초콜릿 한 칸 */
const squareGeo=()=>{const h=.27,sh=new T.Shape(),r=.05;sh.moveTo(-h+r,-h);sh.lineTo(h-r,-h);sh.quadraticCurveTo(h,-h,h,-h+r);sh.lineTo(h,h-r);sh.quadraticCurveTo(h,h,h-r,h);sh.lineTo(-h+r,h);sh.quadraticCurveTo(-h,h,-h,h-r);sh.lineTo(-h,-h+r);sh.quadraticCurveTo(-h,-h,-h+r,-h);const g=new T.ExtrudeGeometry(sh,{depth:.02,bevelEnabled:true,bevelThickness:.075,bevelSize:.12,bevelSegments:2});g.rotateX(-Math.PI/2);/* 무늬가 칸 전체에 퍼지게 */const u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)+.5,.5-p.getZ(i)+p.getY(i));return g};
const starShape=(()=>{const s=new T.Shape();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?.12:.27;s[i?'lineTo':'moveTo'](Math.cos(a)*r,-Math.sin(a)*r)}return s})();
const part=(el,c)=>{el.classList.add('pt','pt-part');const B=desk(el,{theta:0,phi:.42,orbit:false,pad:[.03,.02,.02,.02],ground:-.34});let d,cells=[],edges=[],cuts=new Set(),hist=[],apart=false;
const at=(x,y)=>[x-(d.W-1)/2,0,y-(d.H-1)/2];
const idx=(x,y)=>d.cells.findIndex(q=>q[0]===x&&q[1]===y);
const regions=set=>{const seen=new Set(),out=[];d.cells.forEach((_,i)=>{if(seen.has(i))return;const r=[i];seen.add(i);for(let h=0;h<r.length;h++)edges.forEach((e,n)=>{if(set.has(n))return;const j=e.a===r[h]?e.b:e.b===r[h]?e.a:-1;if(j>=0&&!seen.has(j)){seen.add(j);r.push(j)}});out.push(r)});return out};
const want=()=>new Set(edges.map((e,n)=>d.sol[e.a]!==d.sol[e.b]?n:-1).filter(n=>n>=0));
const show=(n,on)=>{const e=edges[n];if(on){e.m.visible=true;const s=e.m.scale;B.tween(160,k=>{if(e.v)s.z=Math.max(.05,k);else s.x=Math.max(.05,k)})}else e.m.visible=false;B.wake(60)};
const cut=(n,rec=true)=>{const on=!cuts.has(n);on?cuts.add(n):cuts.delete(n);show(n,on);if(rec)hist.push(n);snd(on?'clack':'tick')};
const paint=(i,col)=>{const k=cells[i];k.base.material=k.top.material=flavor(col);k.ink&&k.ink.forEach(m=>m.material.color.set(col==='white'?'#4a2410':'#fff6dc'))};
/* 조각을 살짝 떼어 놓고 색을 입힌다 */
const split=async(R,anim=true)=>{apart=true;edges.forEach(e=>e.m.visible=false);const cx=d.cells.reduce((a,q)=>a+at(...q)[0],0)/d.cells.length,cz=d.cells.reduce((a,q)=>a+at(...q)[2],0)/d.cells.length;const mv=R.map(r=>{const x=r.reduce((a,i)=>a+at(...d.cells[i])[0],0)/r.length-cx,z=r.reduce((a,i)=>a+at(...d.cells[i])[2],0)/r.length-cz;return[x*.09,z*.09]});R.forEach((r,n)=>r.forEach(i=>paint(i,FL[n%FL.length])));snd('whoosh');
await B.tween(anim?600:1,k=>R.forEach((r,n)=>r.forEach(i=>{const[x,,z]=at(...d.cells[i]);cells[i].g.position.set(x+mv[n][0]*k,.06*Math.sin(Math.PI*k),z+mv[n][1]*k)})));return mv};
const check=()=>{const R=regions(cuts),n=R.length,size=r=>r.length,key=r=>P().canon(r.map(i=>d.cells[i]));
if(n!==d.k)return n===1&&cuts.size?'아직 조각이 1개예요. 선이 끝까지 이어져야 잘려요.':`조각이 ${n}개예요. ${d.k}개로 나누어요.`;
if(new Set(R.map(size)).size>1)return`조각의 크기가 달라요. ${R.map(size).join('칸, ')}칸이에요.`;
if(new Set(R.map(key)).size>1)return'크기는 같은데 모양이 달라요. 돌리거나 뒤집어도 겹치지 않아요.';
if(d.mark==='star'){const s=R.map(r=>r.filter(i=>d.stars.some(([x,y])=>idx(x,y)===i)).length);if(s.some(v=>v!==1))return'모양은 똑같아요. 그런데 별이 조각마다 하나씩 있지 않아요.'}
if(d.mark==='sum'){const s=R.map(r=>r.reduce((a,i)=>a+d.nums[i],0));if(new Set(s).size>1)return`모양은 똑같아요. 그런데 수의 합이 ${s.join(', ')}로 달라요.`}return''};
return{desk:B,set(q){d=q;B.clear();cells=[];edges=[];cuts=new Set();hist=[];apart=false;
B.tray(d.W+.4,d.H+.4,{grid:false});mesh(new RB(d.W+.5,.03,d.H+.5,2,.012),std(speckTex('wrap','#5f8f99',['#d6f0f2','#2f545c','#8fc0c8'],2200,16),{roughness:.45,metalness:.3}),B.root,0,.012,0).userData.through=1;
d.cells.forEach(([x,y],i)=>{const[a,,b]=at(x,y),g=group(B.root,a,0,b),base=mesh(new RB(.996,.22,.996,3,.03),flavor('milk'),g,0,.13,0),top=mesh(squareGeo(),flavor('milk'),g,0,.245,0),k={g,base,top,ink:[]};
if(d.stars&&d.stars.some(s=>s[0]===x&&s[1]===y)){const m=mesh(new T.ExtrudeGeometry(starShape,{depth:.07,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:2}),new T.MeshStandardMaterial({color:'#ffcf2e',metalness:.55,roughness:.25,emissive:'#6b4a00'}),g,0,.342,0);m.rotation.x=-Math.PI/2}
if(d.nums){const m=ink(String(d.nums[i]),{w:.6,color:'#ffffff',size:.95});m.material.color.set('#fff6dc');m.rotation.x=-Math.PI/2;m.position.y=.352;g.add(m);k.ink.push(m)}cells.push(k)});
d.cells.forEach(([x,y],i)=>{for(const[dx,dy]of[[1,0],[0,1]]){const j=idx(x+dx,y+dy);if(j<0)continue;const[a,,b]=at(x+dx/2,y+dy/2),v=!!dx,m=group(B.root,a,0,b);
/* 칼자국: 벌어진 틈과 갈라진 밝은 가장자리 */deco(mesh(new T.BoxGeometry(v?.12:1.01,.28,v?1.01:.12),paper('#f7e3b4'),m,0,.215,0,false));for(const o of[-.062,.062])deco(mesh(new T.BoxGeometry(v?.022:1.01,.014,v?1.01:.022),paper('#b9825a'),m,v?o:0,.356,v?0:o,false));m.visible=false;edges.push({a:i,b:j,m,v,p:[a,b]})}});
d.cells.forEach(([x,y])=>{const[a,,b]=at(x,y);tapBox(B.root,1,.1,1,'p',a,.38,b)});
B.fit([-d.W/2-.45,-.15,-d.H/2-.4],[d.W/2+.45,.42,d.H/2+.4],0);
B.onTap=(t,h)=>{if(c.lock||apart)return;let best=-1,m=.56;edges.forEach((e,n)=>{const k=Math.hypot(h.point.x-e.p[0],h.point.z-e.p[1]);if(k<m){m=k;best=n}});if(best>=0)cut(best)}},
undo(){const n=hist.pop();if(n!==undefined&&!c.lock)cut(n,false)},
reset(){if(c.lock)return;[...cuts].forEach(n=>cut(n,false));hist=[]},
check(){const t=check();if(t){c.wrong(t);return}/* 조각을 먼저 떼어 놓아야 풀이가 자른 선을 지우지 않는다 */split(regions(cuts));c.good()},
hint(i){if(i===0){B.wipe();const h=B.hand(`${d.cells.length}칸÷${d.k}＝${d.n}칸씩`,[0,.5,-d.H/2],{dy:-6,big:1,c:'#0b5ea8'});setTimeout(()=>h.off(),4000)}else{const L=d.cells.map((_,j)=>j).filter(j=>d.sol[j]===0);if(i===1){L.forEach(j=>{const[a,,b]=at(...d.cells[j]);ring(B,a,.42,b,.3)})}else{edges.forEach((e,n)=>{if((d.sol[e.a]===0)!==(d.sol[e.b]===0)&&!cuts.has(n))cut(n)})}}},
async solve(){const W=want(),L=[];edges.forEach((e,n)=>{if(W.has(n)!==cuts.has(n))L.push(B.xy([e.p[0],.36,e.p[1]]))});if(L.length)await TAP(L);click('#bdc')},
async explain(){B.wipe();B.pad=[.06,.02,.17,.02];B.look(undefined,undefined,300);const R=[...Array(d.k)].map((_,n)=>d.cells.map((_,i)=>i).filter(i=>d.sol[i]===n));
let shown=apart?regions(cuts):R;if(!apart){[...cuts].forEach(n=>cut(n,false));await B.wait(300)}
const low=[0,-.2,d.H/2+.8];let said;const say=t=>{B.wipe();said=B.hand(t,low,{dy:24,c:'#a8381a'})};
say(`칸은 모두 ${d.cells.length}개`);await B.wait(900);say(`${d.cells.length}÷${d.k}＝${d.n}, 한 조각은 ${d.n}칸`);await B.wait(1100);
if(!apart)for(let n=0;n<R.length;n++){R[n].forEach(i=>paint(i,FL[n%FL.length]));edges.forEach((e,m)=>{if((d.sol[e.a]===n)!==(d.sol[e.b]===n)&&!cuts.has(m))cut(m,false)});await B.wait(800)}
const mv=apart?null:await split(R);await B.wait(apart&&!mv?300:600);
/* 번호는 조각 바깥쪽 모서리에 아주 작게 */
const corner=r=>{let best,far=-1;r.forEach(i=>{const q=cells[i].g.position;for(const[a,b]of[[-.4,-.4],[.4,-.4],[-.4,.4],[.4,.4]]){const v=(q.x+a)**2+((q.z+b)*1.4)**2;if(v>far){far=v;best=[q.x+a,.4,q.z+b]}}});return best};
for(let n=0;n<shown.length;n++){const r=shown[n],h=B.hand(`${n+1}`,corner(r),{c:'#15191d'});h.e.classList.add('tiny');
if(d.mark!=='sum')continue;/* 조각 하나를 살짝 들고, 아래 한 자리에 그 조각의 덧셈 */const y=r.map(i=>cells[i].g.position.y),lift=v=>B.tween(260,k=>r.forEach((i,j)=>cells[i].g.position.y=y[j]+v(k)*.45));snd('tap');await lift(k=>k);say(`${r.map(i=>d.nums[i]).join('＋')}＝${r.reduce((a,i)=>a+d.nums[i],0)}`);await B.wait(1100);await lift(k=>1-k)}
await B.wait(700);
said.off();B.hand(`${d.cells.length}÷${d.k}＝${d.n}(칸)`,low,{dy:24,big:1,c:'#0b5ea8'});await B.wait(500)},
close:B.close}};
mini('q-part',part,d=>({q:`초콜릿을 모양과 크기가 똑같은 ${d.k}조각으로 나누어 보세요.${d.mark==='star'?' 조각마다 별이 하나씩 있어야 해요.':d.mark==='sum'?' 조각마다 적힌 수의 합도 같아야 해요.':''}`,sub:'돌리거나 뒤집어 겹쳐지면 같은 모양이에요.',kind:'board',check:1,steps:1,say:'칸과 칸 사이를 누르면 잘려요. 다시 누르면 붙어요.',tips:['칸을 모두 세어 보세요. 한 조각은 몇 칸일까요?',d.mark==='star'?'별 둘은 한 조각이 될 수 없어요. 별 사이에는 자른 선이 있어요.':'모서리처럼 튀어나온 칸부터 어느 조각에 들어갈지 정해 봐요. 빛나는 칸이 한 조각이에요.','한 조각의 둘레를 잘라 줄게요. 나머지도 같은 모양으로 나누어 봐요.'],hint:(b,i)=>b.hint(i),win:`똑같은 ${d.k}조각이 되었어요!`,seen:'한 조각이 몇 칸인지부터 알아볼게요.',after:b=>b.explain()}));
/* ================= 네 방향 거울 방 ================= */
const COL=[['빨강','#e8412f'],['파랑','#1f8fe0'],['노랑','#ffc81f']],G=.4,SIDE={right:'오른쪽',left:'왼쪽',top:'위쪽',bottom:'아래쪽',corner:'모서리',diag:'대각선'};
/* 종이 타일, 나무 받침, 유리 */
const paperTile=(key,base,dk)=>std(speckTex(key,base,['#ffffff',dk,'#8d8270'],2600,10),{roughness:.92,bumpScale:.35});
const paneTex=cvs('pane',128,128,(q,w,h)=>{const g=q.createLinearGradient(0,0,0,h);g.addColorStop(0,'#f2fbff');g.addColorStop(.45,'#b5e0ff');g.addColorStop(1,'#62aee6');q.fillStyle=g;q.fillRect(0,0,w,h);q.fillStyle='rgba(255,255,255,.75)';for(const[x,t]of[[14,12],[34,4],[84,8]]){q.beginPath();q.moveTo(x+30,0);q.lineTo(x+30+t,0);q.lineTo(x+t,h);q.lineTo(x,h);q.fill()}});
const PH=.72;
const mirror=(el,c)=>{el.classList.add('pt','pt-mirror');const B=desk(el,{theta:0,phi:.4,orbit:false,pad:[.02,.02,.02,.02],ground:-.3});let d,color=0,paintMap=new Map(),slots=new Map(),tools=[],done=false,given=[];
const off=s=>({src:[0,0],right:[d.W+G,0],left:[-d.W-G,0],bottom:[0,d.H+G],top:[0,-d.H-G],corner:[d.W+G,d.H+G],diag:[0,0]})[s];
const at=(s,x,y)=>{const o=off(s);return[x+o[0]-(d.W-1)/2,0,y+o[1]-(d.H-1)/2]};
const img=(s,x,y)=>P().image(s,x,y,d.W,d.H);
const answer=()=>{const m=new Map();for(const s of d.sides)for(const[x,y,v]of d.cells){const[a,b]=img(s,x,y);m.set(`${s},${a},${b}`,v)}return m};
const block=(v,p=B.root)=>mesh(new RB(.84,.2,.84,4,.07),plastic(COL[v][1],.22),p,0,.13,0);
const set1=(k,v,anim=true)=>{const sl=slots.get(k),old=paintMap.get(k);if(sl.m){B.root.remove(sl.m);sl.m=null}if(v===undefined){paintMap.delete(k)}else{paintMap.set(k,v);const g=group(B.root,...sl.p);block(v,g);sl.m=g;if(anim)B.drop(g,300,1.2)}B.wake(100)};
/* 거울에서 떨어진 칸 수: 거울에 붙은 칸이 1 */
const dist=(s,x,y)=>{const[w,h]=[d.W,d.H];return s==='right'?x+1:s==='left'?w-x:s==='bottom'?y+1:h-y};
/* 처음 모양의 칸 g가 거울에서 떨어진 칸 수는 비친 자리에서 센 것과 같다 */
const from=(s,g)=>dist(s,...img(s,g.x,g.y));
const check=()=>{const A=answer();const name=s=>d.sides.length>1||s==='diag'?SIDE[s]+' 거울':'거울';
for(const s of d.sides){const who=s==='corner'?'두 거울이 만나는 모서리':name(s);for(const[k,v]of paintMap){const[sd,x,y]=k.split(',');if(sd!==s)continue;const a=A.get(k);if(a===v)continue;B.shake(slots.get(k).m);
if(a!==undefined)return`${who}: 자리는 맞았는데 색이 달라요. 거울에 비쳐도 색은 그대로예요.`;
if(s==='diag')return`${who}: 거울선에서 떨어진 칸 수를 다시 세어 봐요. 가로로 센 수와 세로로 센 수가 서로 바뀌어요.`;
if(s==='corner')return`${who}: 두 번 비친 자리예요. 좌우로 한 번, 위아래로 한 번 뒤집어 봐요.`;
const side=s==='right'||s==='left',X=+x,Y=+y,ax=[...A].filter(([q])=>q.startsWith(s+','));
if(ax.some(([q,w])=>{const[,a,b]=q.split(',');return(side?+b===Y:+a===X)&&w===v&&!paintMap.has(q)}))return`${who}: ${side?'높이는':'좌우 자리는'} 맞았어요. 그런데 거울에서 떨어진 칸 수가 달라요.`;
const t=dist(s,X,Y);if(ax.some(([q])=>{const[,a,b]=q.split(',');return dist(s,+a,+b)===t}))return`${who}: 거울에서 ${t}칸, 거리는 맞았어요. 그런데 ${side?'높이':'좌우 자리'}가 달라요.`;
return`${who}: 처음 모양에는 거울에서 ${t}칸 떨어진 색 칸이 없어요.`}}
for(const s of d.sides){const n=[...A.keys()].filter(k=>k.startsWith(s+',')&&!paintMap.has(k)).length;if(n)return`${s==='corner'?'두 거울이 만나는 모서리':name(s)}에 아직 칠하지 않은 칸이 있어요.`}return''};
const pick=v=>{color=v;tools.forEach((b,i)=>b.setAttribute('aria-pressed',i===v))};
/* 거울: 금빛 틀에 세운 유리판. lean은 비친 쪽으로 살짝 누운 만큼 */
const pane=(a,b,len,along,lean=0,PH=.72)=>{const g=group(B.root,a,0,b);g.rotation.y=along;mesh(new RB(len+.1,.09,.2,3,.03),gold,g,0,.035,0).userData.skip=1;const t=group(g,0,.06,0);t.rotation.x=lean;
const gl=deco(mesh(new T.BoxGeometry(len,PH,.035),new T.MeshPhysicalMaterial({map:paneTex,emissive:'#ffffff',emissiveMap:paneTex,emissiveIntensity:.22,roughness:.03,metalness:.2,clearcoat:1,transparent:true,opacity:.46,depthWrite:false}),t,0,PH/2,0,false));gl.renderOrder=3;
deco(mesh(new RB(len+.1,.075,.09,3,.03),gold,t,0,PH+.01,0,false));for(const s of[-len/2,len/2]){deco(mesh(new T.CylinderGeometry(.052,.052,PH+.04,20),gold,t,s,PH/2,0,false));deco(mesh(new T.SphereGeometry(.078,18,14),gold,t,s,PH+.05,0,false))}
const sh=deco(mesh(new T.PlaneGeometry(.1,PH*.9),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.5,depthWrite:false,side:T.DoubleSide}),t,0,PH/2,.03,false));sh.rotation.z=-.5;sh.renderOrder=4;return{sh,len}};
let shines=[],started=false;
return{desk:B,set(q){d=q;B.clear();paintMap=new Map();slots=new Map();tools=[];shines=[];done=false;given=[];color=0;
const sides=['src',...d.sides.filter(s=>s!=='diag')];
const plate=(s)=>{const[x,,z]=at(s,(d.W-1)/2,(d.H-1)/2);mesh(new RB(d.W+.22,.2,d.H+.22,4,.07),woods(s==='src'?'#d9a564':'#a98a6a')[1],B.root,x,-.14,z).userData.through=1};
sides.forEach(plate);
for(const s of sides)for(let y=0;y<d.H;y++)for(let x=0;x<d.W;x++){const p=at(s,x,y);if(d.mode==='diag'&&x===y){mesh(new RB(.93,.07,.93,3,.03),paperTile('pDiag','#c9d0d6','#7d8890'),B.root,p[0],-.02,p[2]);continue}
const src=s==='src'&&(d.mode!=='diag'||x<y),ans=d.mode==='diag'?x>y:s!=='src';mesh(new RB(.92,.08,.92,3,.035),ans?paperTile('pAns','#dfe8ee','#93a7b8'):paperTile('pSrc','#f4e6c6','#b59a68'),B.root,p[0],-.01,p[2]);
if(ans){const k=`${d.mode==='diag'?'diag':s},${x},${y}`;slots.set(k,{p,m:null});tapBox(B.root,.99,.4,.99,k,p[0],.1,p[2])}}
d.cells.forEach(([x,y,v])=>{const m=group(B.root,...at('src',x,y));block(v,m);given.push({x,y,v,m})});
const cx=0,cz=0,hw=d.W/2+G/2,hh=d.H/2+G/2;
if(d.mode==='diag'){const L=d.W*Math.SQRT2;shines.push(pane(0,0,L,-Math.PI/4,-.2))}
else{const two=d.mode==='two';for(const s of d.sides){if(s==='corner')continue;const v=s==='right'||s==='left',len=two?(v?d.H*2+G:d.W*2+G):(v?d.H:d.W),sh=two?(v?(d.H+G)/2:(d.W+G)/2):0;shines.push(pane(v?(s==='right'?hw:-hw):sh,v?sh:(s==='bottom'?hh:-hh),len,v?Math.PI/2:0,v?(s==='right'?.34:-.34):-.08,v?.72:.4))}}
const has=s=>d.sides.includes(s),x0=-d.W/2-(has('left')?d.W+G:0),x1=d.W/2+(has('right')?d.W+G:0),z0=-d.H/2-(has('top')?d.H+G:0),z1=d.H/2+(has('bottom')?d.H+G:0);
el.classList.toggle('four',d.mode==='four'||d.mode==='two');
if(d.colors>1)COL.slice(0,d.colors).forEach(([n,h],i)=>{const b=B.tool(n,()=>pick(i),i===0);b.innerHTML=`<i style="background:${h}"></i>${n}`;tools.push(b)});
/* 색 단추가 있으면 왼쪽을 조금 비운다 */B.pad=d.colors<2?[.01,.01,.01,.01]:d.mode!=='diag'?/* 위로 솟은 거울 끝까지 보이게 */[d.mode==='two'?.075:.03,.01,.17,.01]:[.01,.01,.01,.18];
B.fit([x0-.11,-.1,z0-.11],[x1+.11,.25,z1+.11],0);
B.onTap=k=>{if(c.lock||done)return;const v=paintMap.get(k);set1(k,v===color?undefined:color);snd(v===color?'tick':'tap')};
if(!started){started=true;alive(B,t=>shines.forEach((s,i)=>{s.sh.position.x=Math.sin(t*.7+i*1.7)*s.len*.42}))}},
check(){const t=check();if(t){c.wrong(t);return}done=true;c.good()},
hint(i){const s=d.sides[0],lr=s==='right'||s==='left';
if(i===0){const L=given.map(g=>({g,n:s==='diag'?g.y-g.x:from(s,g)})),n=Math.min(...L.map(q=>q.n));L.filter(q=>q.n===n).forEach(q=>ring(B,q.g.m.position.x,.3,q.g.m.position.z,.46,2000))}
else if(i===1){B.wipe();const H=[];if(s==='diag'){const g=given[0];for(let k=1;k<=g.y-g.x;k++)H.push(B.hand(String(k),at('src',g.x+k,g.y).map((v,j)=>j===1?.3:v),{c:'#a8381a'}))}else{const g=given[0];for(let k=0;k<(lr?d.W:d.H);k++){const x=lr?(s==='right'?d.W-1-k:k):g.x,y=lr?g.y:(s==='bottom'?d.H-1-k:k),p=at('src',x,y);H.push(B.hand(String(k+1),[p[0],.3,p[2]],{c:'#a8381a'}))}}setTimeout(()=>H.forEach(h=>h.off()),4000)}
else{const g=given[0];ring(B,g.m.position.x,.3,g.m.position.z,.46,2600);for(const side of d.sides){if(side==='diag'||side==='corner')continue;const v=side==='right'||side==='left',L=v?d.W*2+G:d.H*2+G;const y=v?at('src',0,g.y)[2]:0,x=v?0:at('src',g.x,0)[0];const mid=at('src',(d.W-1)/2,(d.H-1)/2),sh=side==='right'?(d.W+G)/2:side==='left'?-(d.W+G)/2:side==='bottom'?(d.H+G)/2:-(d.H+G)/2;const bar=deco(mesh(new T.BoxGeometry(v?L:.12,.02,v?.12:L),ringMat,B.root,v?mid[0]+sh:x,.06,v?y:mid[2]+sh,false));B.tween(2600,()=>{},{e:k=>k}).then(()=>{B.root.remove(bar);B.wake(60)})}if(s==='diag'){const a=at('src',g.x,g.y),m=at('src',g.y,g.y),t=at('src',g.y,0),bars=[[m[0]-a[0],.12,(a[0]+m[0])/2,m[2]],[.12,m[2]-t[2],m[0],(t[2]+m[2])/2]].map(([w,h,x,z])=>deco(mesh(new T.BoxGeometry(w,.02,h),ringMat,B.root,x,.22,z,false)));B.tween(2600,()=>{},{e:k=>k}).then(()=>{bars.forEach(o=>B.root.remove(o));B.wake(60)})}}},
async solve(){const A=answer(),W=d.colors;for(let v=0;v<W;v++){const L=[];for(const[k,s]of slots){const a=A.get(k),now=paintMap.get(k);if(a===v&&now!==v)L.push(B.xy([s.p[0],.1,s.p[2]]));else if(a===undefined&&now===v)L.push(B.xy([s.p[0],.25,s.p[2]]))}if(!L.length)continue;if(tools.length)tools[v].click();else pick(v);if(L.length)await TAP(L)}click('#bdc')},
async explain(){B.wipe();B.bar.innerHTML='';tools=[];
const ink0=new T.MeshBasicMaterial({color:'#8a2410',toneMapped:false}),marks=[];
const arrow=(a,b)=>{const g=group(B.root),v=b.clone().sub(a),L=v.length(),u=v.clone().normalize(),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),u),put=(geo,p,dir)=>{const m=deco(mesh(geo,ink0,g,0,0,0,false));m.position.copy(p);m.quaternion.setFromUnitVectors(V(0,1,0),dir)};put(new T.CylinderGeometry(.028,.028,Math.max(.05,L-.2),10),a.clone().addScaledVector(v,.5),u);put(new T.ConeGeometry(.095,.2,14),b.clone().addScaledVector(u,-.1),u);put(new T.ConeGeometry(.095,.2,14),a.clone().addScaledVector(u,.1),u.clone().negate());marks.push(g);B.wake(80)};
const clear=()=>{marks.splice(0).forEach(g=>B.root.remove(g));B.wake(60)};
/* 글을 둘 곳: 화살표 가운데에서 가장 가까운 빈 칸(같은 줄을 먼저) */
const spot=(s,g)=>{const side=s==='right'||s==='left',diag=s==='diag',edge=s==='right'?d.W-1:s==='left'?0:s==='bottom'?d.H-1:0,mid=diag?[(g.x+g.y)/2,g.y]:side?[(g.x+edge)/2,g.y]:[g.x,(g.y+edge)/2];let best=[g.x,g.y],m=1e9;
for(let y=0;y<d.H;y++)for(let x=0;x<d.W;x++){if(d.cells.some(c=>c[0]===x&&c[1]===y)||diag&&x>=y)continue;const a=x-mid[0],b=y-mid[1],k=diag?a*a+b*b:side?a*a+3*b*b:3*a*a+b*b;if(k<m){m=k;best=[x,y]}}return best};
/* 화살표 끝에서 글까지 떨어진 거리 */
const gap=(s,g)=>{const q=spot(s,g);return Math.abs(q[0]-g.x)+Math.abs(q[1]-g.y)};
const measure=(s,g)=>{const n=s==='diag'?g.y-g.x:from(s,g),[a,b]=img(s,g.x,g.y),f=at('src',g.x,g.y),t=at(s,a,b),Y=.34,side=s==='right'||s==='left';let p0,p1,q0,q1;
if(s==='diag'){const c=at('src',g.y,g.y);p0=V(c[0],Y,f[2]);p1=V(f[0]-.42,Y,f[2]);q0=V(t[0],Y,c[2]);q1=V(t[0],Y,t[2]-.42)}
else if(side){const dir=s==='right'?1:-1,edge=at('src',s==='right'?d.W-1:0,0)[0]+dir*(.5+G/2);p0=V(edge,Y,f[2]);p1=V(f[0]-dir*.42,Y,f[2]);q0=V(edge,Y,t[2]);q1=V(t[0]+dir*.42,Y,t[2])}
else{const dir=s==='bottom'?1:-1,edge=at('src',0,s==='bottom'?d.H-1:0)[2]+dir*(.5+G/2);p0=V(f[0],Y,edge);p1=V(f[0],Y,f[2]-dir*.42);q0=V(t[0],Y,edge);q1=V(t[0],Y,t[2]+dir*.42)}
arrow(p0,p1);arrow(q0,q1);const[ex,ey]=spot(s,g),[ea,eb]=img(s,ex,ey);return[B.hand(`${n}칸`,at('src',ex,ey).map((v,j)=>j===1?.3:v),{c:'#8a2410'}),B.hand(`${n}칸`,at(s,ea,eb).map((v,j)=>j===1?.3:v),{c:'#8a2410'})]};
B.pad=[.17,.03,.03,.03];B.look(undefined,undefined,300);const A=answer();if(!done){[...paintMap.keys()].forEach(k=>set1(k,undefined))}done=true;await B.wait(400);
const top=[0,.5,d.mode==='diag'?-d.H/2:(d.sides.includes('top')?-d.H*1.5-G:-d.H/2)],head=t=>B.hand(t,top,{dy:-16,c:'#15191d'});
for(const s of d.sides){const who=s==='corner'?'모서리는 두 번 비쳐요':s==='diag'?'대각선 거울':d.sides.length>1?SIDE[s]+' 거울':'거울에서 같은 칸 수만큼';B.wipe();head(who);
const dd=g=>s==='diag'?g.y-g.x:s==='corner'?g.x+g.y:from(s,g),L=[...given].sort((a,b)=>s==='corner'?dd(b)-dd(a):dd(a)-dd(b)||gap(a.s||d.sides[0],a)-gap(b.s||d.sides[0],b));
for(let n=0;n<L.length;n++){const g=L[n],[a,b]=img(s,g.x,g.y),k=`${s},${a},${b}`,from=g.m.position.clone(),to=V(...slots.get(k).p);
let hs;if((n===L.length-1||n===0)&&s!=='corner'){clear();hs=measure(s,g)}
const fly=group(B.root,from.x,0,from.z);block(g.v,fly);snd('tick');await B.tween(n<2?620:340,q=>{fly.position.set(from.x+(to.x-from.x)*q,Math.sin(Math.PI*q)*(n<2?1.1:.7),from.z+(to.z-from.z)*q)});B.root.remove(fly);if(paintMap.get(k)!==g.v)set1(k,g.v,false);if(n<1)await B.wait(700);if(hs){await B.wait(400);hs.forEach(h=>h.off());clear()}}await B.wait(500)}
B.wipe();clear();const s=d.sides[0],first=given.reduce((m,g)=>!m||(s==='diag'?g.y-g.x<m.y-m.x:from(s,g)<from(s,m)||from(s,g)===from(s,m)&&gap(s,g)<gap(s,m))?g:m,null);measure(s,first);B.hand('양쪽의 칸 수가 같아요',top,{dy:-34,big:1,c:'#0b5ea8'});await B.wait(500)},
close:B.close}};
mini('q-mirror',mirror,d=>({q:d.mode==='diag'?'비스듬히 선 거울에 비친 모양을 거울 너머에 칠해 보세요.':d.mode==='two'?'거울 두 개에 비친 모양을 빈 판 세 곳에 똑같이 칠해 보세요. 모서리 판에는 두 번 비친 모양이 보여요.':d.mode==='four'?'네 방향의 거울에 비친 모양을 거울 너머의 빈 판에 똑같이 칠해 보세요.':`${SIDE[d.sides[0]]} 거울에 비친 모양을 거울 너머에 똑같이 칠해 보세요.`,kind:'board',check:1,say:d.colors>1?'색을 고르고 칸을 누르세요. 같은 색으로 한 번 더 누르면 지워져요.':'칸을 누르면 칠해져요. 한 번 더 누르면 지워져요.',tips:['거울에 가장 가까운 줄부터 칠해 봐요.','거울에서 몇 칸 떨어졌는지 세어 봐요. 거울 너머에서도 같은 칸 수예요.',d.mode==='diag'?'거울선에 닿으면 꺾이는 줄을 보여 줄게요.':'거울을 지나 곧게 건너가는 줄을 보여 줄게요.'],hint:(b,i)=>b.hint(i),win:'거울에 비친 모양이 똑같아요!',seen:'한 칸씩 거울을 건너가 볼게요.',after:b=>b.explain()}));
}
