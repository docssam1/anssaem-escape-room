/* 광고의 3D 장면: 책 쪽이 쌓이고, 표지가 덮이고, 책이 휘리릭 넘어가고, 펼친 책에서 마을이 일어난다. 마지막에는 자물쇠가 열린다.
   시각 t(초)만 주면 그 순간이 그려진다(at). 마을과 자물쇠는 방 그림을 그린 모형(props.js)을 그대로 쓴다. */
import * as T from 'three';import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';import {character,town,lock} from './props.js';
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),seg=(t,a,b)=>cl((t-a)/(b-a)),io=k=>k*k*(3-2*k),out=k=>1-Math.pow(1-k,3),lerp=(a,b,k)=>a+(b-a)*k,back=(k,s=1.9)=>{k-=1;return k*k*((s+1)*k+s)+1};
const rnd=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
export async function make(el,CUE){
const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:!!CUE.shot});r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.NeutralToneMapping;r.toneMappingExposure=1.02;el.append(r.domElement);
const pm=new T.PMREMGenerator(r),env=pm.fromScene(new RoomEnvironment(),.04).texture,cam=new T.PerspectiveCamera(30,1,.1,80);
const stage=()=>{const s=new T.Scene();s.environment=env;s.environmentIntensity=.55;const sun=new T.DirectionalLight('#fff3e0',2.1);sun.position.set(-3.5,9,5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:1,far:24});sun.shadow.radius=4;sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;s.add(sun,sun.target);const f=new T.Mesh(new T.PlaneGeometry(60,60),new T.ShadowMaterial({opacity:.26}));f.rotation.x=-Math.PI/2;f.receiveShadow=true;s.add(f);return{s,sun,f}};
/* 같은 재질끼리 하나로 합쳐 휴대폰에서도 가볍게 */
const flat=g=>{g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),B=new Map();g.traverse(o=>{if(!o.isMesh)return;let q=o.geometry.clone();if(q.index)q=q.toNonIndexed();for(const k in q.attributes)if(!/^(position|normal|uv)$/.test(k))q.deleteAttribute(k);q.clearGroups();q.applyMatrix4(inv.clone().multiply(o.matrixWorld));const m=Array.isArray(o.material)?o.material[0]:o.material;if(!B.has(m))B.set(m,[]);B.get(m).push(q)});const G=new T.Group();for(const[m,L]of B){const o=new T.Mesh(mergeGeometries(L),m);o.castShadow=o.receiveShadow=true;G.add(o)}return G};
const tl=new T.TextureLoader(),tx=async n=>{const t=await tl.loadAsync(n);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const NP=CUE.pages.map(p=>p[0]).concat(CUE.flips),names=[...new Set(['p1',...NP])],TX={};await Promise.all(names.map(async n=>TX[n]=await tx(`ad/${n}.webp`)));const anT=await tx('cast/an-joy.webp'),anH=await tx('cast/an-hi.webp');
const W=2.4,H=3.1,paper=(map,side)=>new T.MeshStandardMaterial({map,color:'#fff',roughness:.82,side});
/* 휘는 종이: 묶인 쪽에서 끝까지 각도가 조금씩 처진다 */
const N=14,leaf=(a,b)=>{const p=new Float32Array((N+1)*6),n=new Float32Array((N+1)*6),u=new Float32Array((N+1)*4),v=new Float32Array((N+1)*4),ix=[];for(let i=0;i<=N;i++){const s=i/N;u.set([s,0,s,1],i*4);v.set([1-s,0,1-s,1],i*4);if(i<N){const q=i*2;ix.push(q,q+2,q+1,q+1,q+2,q+3)}}const P=new T.BufferAttribute(p,3),M=new T.BufferAttribute(n,3),g=new T.Group(),mk=(uv,m)=>{const q=new T.BufferGeometry();q.setAttribute('position',P);q.setAttribute('normal',M);q.setAttribute('uv',new T.BufferAttribute(uv,2));q.setIndex(ix);const o=new T.Mesh(q,m);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;g.add(o);return o};
mk(u,paper(a,T.FrontSide));mk(v,paper(b,T.BackSide));
g.bend=(phi,lag=0,y0=0)=>{let x=0,y=y0;for(let i=0;i<=N;i++){const s=i/N,th=phi-lag*Math.sin(phi)*s;if(i){x+=Math.cos(th)*W/N;y+=Math.sin(th)*W/N}const o=i*6;p[o]=p[o+3]=x;p[o+1]=p[o+4]=y;p[o+2]=H/2;p[o+5]=-H/2;const nx=-Math.sin(th),ny=Math.cos(th);n[o]=n[o+3]=nx;n[o+1]=n[o+4]=ny}P.needsUpdate=M.needsUpdate=true};g.bend(0);return g};
/* ---- 1. 쌓이는 쪽과 책 ---- */
const A=stage(),bk=new T.Group();A.s.add(bk);
const drops=CUE.pages.map(([n,at],i)=>{const g=leaf(TX[n],TX[n]);A.s.add(g);const o={g,at,x:(rnd(i)-.5)*.5,z:(rnd(i+9)-.5)*.34,r:(rnd(i+20)-.5)*.5+(i%2?.07:-.07),y:.012+i*.014,sx:(rnd(i+33)-.5)*5,sr:(rnd(i+40)-.5)*2.4};g.traverse(m=>{if(m.isMesh)m.renderOrder=i});return o});
const edge=new T.MeshStandardMaterial({color:'#f6f2e8',roughness:.9}),cvM=new T.MeshPhysicalMaterial({color:'#f2d200',roughness:.5,clearcoat:.25,clearcoatRoughness:.3}),cvF=new T.MeshPhysicalMaterial({map:TX.p1,color:'#e4e0d2',roughness:.5,clearcoat:.25,clearcoatRoughness:.3});
const bx=(w,h,d,m)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.castShadow=o.receiveShadow=true;return o};
/* 책: 묶인 곳이 x=0 */
const TH=.34,CT=.035,cw=W+.05,ch=H+.09,backC=bx(cw,CT,ch,cvM),hinge=new T.Group(),front=bx(cw,CT,ch,cvM),fp=new T.Mesh(new T.PlaneGeometry(cw,ch),cvF),spine=bx(CT,TH+CT*2,ch,cvM),RB=bx(W,1,H,edge),LB=bx(W,1,H,edge);
backC.position.set(cw/2,CT/2,0);front.position.set(cw/2,0,0);fp.rotation.x=-Math.PI/2;fp.position.set(cw/2,CT/2+.002,0);hinge.add(front,fp);bk.add(backC,hinge,spine,RB,LB);
const sheet=(n,p)=>{const o=new T.Mesh(new T.PlaneGeometry(W,H),paper(TX[n],T.FrontSide));o.rotation.x=-Math.PI/2;o.receiveShadow=true;bk.add(o);return o},FL=CUE.flips,topR=sheet(FL.at(-1)),topL=sheet(FL.at(-2));
const LV=Array.from({length:CUE.leaves},(_,i)=>{const g=leaf(TX[FL[(i*2)%FL.length]],TX[FL[(i*2+1)%FL.length]]);bk.add(g);return g});topL.position.x=-W/2;topR.position.x=W/2;
/* 낱장 다발: 표지가 덮이기 전에 드르륵 쌓인다 */
const many=Array.from({length:16},(_,i)=>{const o=new T.Mesh(new T.PlaneGeometry(W,H),new T.MeshStandardMaterial({color:'#fffdf6',roughness:.9,side:T.DoubleSide}));o.castShadow=o.receiveShadow=true;A.s.add(o);return o});
/* ---- 2. 책 위의 마을 ---- */
const tw=new T.Group();bk.add(tw);const TS=.215,src=town(true);src.scene.updateMatrixWorld(true);
const land=new T.Mesh(new T.CylinderGeometry(1,1,.05,72),new T.MeshPhysicalMaterial({color:'#74b957',roughness:.75}));land.receiveShadow=true;tw.add(land);const plz=new T.Mesh(new T.CylinderGeometry(1,1,.03,72),new T.MeshPhysicalMaterial({color:'#efe6d2',roughness:.6}));plz.receiveShadow=true;tw.add(plz);
const pop=[],put=(g,px,pz,d,s=1,own=0)=>{const f=flat(g),p=new T.Group(),q=new T.Group();if(!own)f.position.set(-px,0,-pz);q.add(f);q.scale.setScalar(TS*s);p.add(q);p.position.set(px*TS,.05,(pz+.6)*TS);tw.add(p);pop.push({p,d});return p};
const PX={'room-1':[-4.5,-4.1],'room-2':[0,-4.7],'room-3':[4.5,-4.1],'room-4':[-8.7,-2.3],'room-5':[8.7,-2.3],sheet:[-5.5,4.7],book:[5.5,4.7]},HO={};
['room-2','room-1','room-3','room-4','room-5','sheet','book'].forEach((k,i)=>HO[k]=put(src.spots[k],...PX[k],.08+i*.1,1.12));
src.trees.forEach(([t],i)=>put(t,t.position.x,t.position.z,.3+i*.05,1.35,1));
const bots=['key','plus','times','eq','minus','div'],CH=k=>{const g=flat(character(k,'joy',true));const p=new T.Group();p.add(g);return p};
const BT=bots.map((k,i)=>{const p=CH(k);p.scale.setScalar(.086);tw.add(p);return{p,to:[[0,.5],[.56,.2],[-.56,.2],[.98,-.08],[-.98,-.08],[.3,-.2]][i],d:.75+i*.11}});
const board=(t,h)=>{const m=new T.Mesh(new T.PlaneGeometry(h*640/880,h),new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.35,toneMapped:false}));m.geometry.translate(0,h/2,0);return m},anA=board(anT,1.5);tw.add(anA);
/* ---- 3. 자물쇠와 친구들 ---- */
const Z=stage();Z.f.material.opacity=.22;const lk=lock(Z.s,0,0,0,1.9,0),sh=lk.children[1],BZ=bots.map(k=>{const p=CH(k);p.scale.setScalar(.2);Z.s.add(p);return p}),anZ=board(anH,1.95),anZ2=board(anT,1.95);Z.s.add(anZ,anZ2);
const CF=['#0b84d8','#ffffff','#f0651f','#12161b','#e2362a','#18a058'],cf=new T.InstancedMesh(new T.PlaneGeometry(.12,.2),new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.6}),130),D=new T.Object3D();for(let i=0;i<130;i++)cf.setColorAt(i,new T.Color(CF[i%6]));cf.frustumCulled=false;Z.s.add(cf);
let w=1,h=1;const size=()=>{w=el.clientWidth||1;h=el.clientHeight||1;r.setPixelRatio(CUE.shot?1:Math.min(devicePixelRatio||1,w<700?2:1.75));r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};size();addEventListener('resize',size);
/* 화면이 좁으면 카메라를 물려 가로로 필요한 폭(need)이 다 들어오게 한다 */
const look=(x,y,z,tx,ty,tz,need)=>{const d0=Math.hypot(x-tx,y-ty,z-tz),dn=need/(2*Math.tan(cam.fov*Math.PI/360)*cam.aspect),k=Math.max(1,dn/d0);cam.position.set(tx+(x-tx)*k,ty+(y-ty)*k,tz+(z-tz)*k);cam.lookAt(tx,ty,tz)};
const C=CUE;
const at=t=>{if(t<C.dive+.6){
const st=seg(t,C.stack,C.cover-.28),shut=t>=C.cover;let shake=0;
for(const o of drops){const k=seg(t,o.at-.3,o.at),a=t-o.at;if(a>=0)shake=Math.max(shake,Math.exp(-a*11)*(o.at<C.stack-.5?1:.55));const e=k*k,al=io(st);o.g.visible=t>o.at-.3&&!shut;
o.g.position.set(lerp(o.x+o.sx,o.x*(1-al),e)-W/2*Math.cos(lerp(o.sr,o.r*(1-al),e)),lerp(6.5,o.y,e),lerp(o.z+2.6,o.z*(1-al),e)+W/2*Math.sin(lerp(o.sr,o.r*(1-al),e)));o.g.rotation.y=lerp(o.sr,o.r*(1-al),e);const wob=a>0?Math.exp(-a*13)*Math.abs(Math.cos(a*34))*.22:.55*(1-e)+.2;o.g.bend(wob*.5,wob*2.2)}
many.forEach((o,i)=>{const T0=lerp(C.stack-.05,C.cover-.42,i/15),k=seg(t,T0-.18,T0);o.visible=t>T0-.18&&!shut;o.rotation.set(-Math.PI/2+(1-k)*.5*(i%2?1:-1),(1-k)*.3,(rnd(i+60)-.5)*.16*(1-io(seg(t,C.cover-.42,C.cover-.2))));o.position.set((1-k)*(i%2?1.6:-1.6),lerp(4.5,.14+i*.0165,k*k),(1-k)*.6)});
if(shut)shake=Math.max(shake,Math.exp(-(t-C.cover)*8)*1.6);
/* 책 */
const cvk=seg(t,C.cover-.26,C.cover);bk.visible=t>C.cover-.26;const op=io(seg(t,C.open,C.open+.5)),fl=C.flip,n=LV.length,stp=(C.town-.55-fl)/(n-1),pr=seg(t,fl,C.town-.1),lift=io(seg(t,C.open-.35,C.open+.35))*(1-io(seg(t,C.town-.45,C.town+.1)));
bk.position.set(lerp(-W/2,0,op),lift*.75,lerp(0,.1,lift));bk.rotation.set(lift*.62,0,0);
if(t<C.cover){bk.position.y=lerp(6,0,cvk*cvk);bk.rotation.x=(1-cvk)*.5;backC.visible=spine.visible=RB.visible=false}else backC.visible=spine.visible=RB.visible=true;
const rh=Math.max(.02,TH*(1-pr*.5)),lh=Math.max(.001,TH*pr*.5);RB.scale.y=rh;RB.position.set(W/2,CT+rh/2,0);LB.visible=pr>.02;LB.scale.y=lh;LB.position.set(-W/2,CT+lh/2,0);spine.position.set(-CT/2,TH/2+CT,0);spine.scale.y=lerp(1,.1,op);spine.position.y=lerp(TH/2+CT,.03,op);
hinge.position.y=lerp(TH+CT*1.5,CT/2,op);hinge.rotation.z=op*Math.PI;topR.visible=op>.02;topL.visible=pr>.06;topR.position.y=CT+rh+.004;topL.position.y=CT+lh+.004;
LV.forEach((g,i)=>{const q=seg(t,fl+i*stp,fl+i*stp+.5);g.visible=op>.05&&q<1&&t<C.town+.1&&(q>0||i<4);g.position.y=CT+lerp(rh,lh,q)+.006+(q===0?(n-i)*.0015:0);g.bend(io(q)*Math.PI,1.25)});
/* 마을 */
const v=t-C.town;tw.visible=v>0;if(v>0){tw.position.y=CT+TH*.5+.01;const g=back(seg(v,0,.45),1.2);land.scale.set(W*1.02*g,1,H*.53*g);land.position.y=.02;plz.scale.set(1.12*g,1,.62*g);plz.position.set(0,.05,.48);
for(const{p,d}of pop){const k=seg(v,d,d+.5),b=back(k,2.4);p.visible=k>0;p.rotation.x=(1-b)*1.45;p.scale.set(cl(k*3),Math.max(.01,b),cl(k*3))}
BT.forEach(({p,to,d},i)=>{const k=seg(v,d,d+.5),j=Math.max(0,v-d-.5),hop=Math.abs(Math.sin(j*6.2+i))*.13;p.visible=k>0;p.position.set(lerp(0,to[0],k),.06+Math.sin(k*Math.PI)*1.25+(k>=1?hop:0),lerp(-.1,to[1]+.35,k));p.rotation.y=(1-k)*7+Math.sin(j*3+i)*.25});
const a=back(seg(v,.95,1.4),1.6);anA.visible=v>.95&&t<C.dive+.12;anA.position.set(1.72,.05-1.5*(1-a)*.4,.62);anA.scale.set(a,a,1);anA.quaternion.copy(cam.quaternion)}
/* 카메라 */
const s1=seg(t,0,C.stack),q2=io(seg(t,C.open-.4,C.open+.4)),q3=io(seg(t,C.town-.35,C.town+.5)),q4=Math.pow(seg(t,C.dive,C.dive+.6),2.2),sk=shake*.055;
let p=[lerp(1.3,.4,s1),6.5-s1*.4,4.7],g=[0,0,.12],need=3.7;const mix=(P,G,n2,k)=>{p=p.map((x,i)=>lerp(x,P[i],k));g=g.map((x,i)=>lerp(x,G[i],k));need=lerp(need,n2,k)};mix([0,5.6,7.2],[0,.75,.1],5.8,q2);mix([lerp(-1.6,.5,io(seg(t,C.town,C.dive))),3.6,7.9],[0,.62,.05],5.9,q3);
look(p[0]+Math.sin(t*91)*sk,p[1]+Math.sin(t*77)*sk,p[2]+Math.cos(t*83)*sk,...g,need);
if(q4>0){const d=HO['room-2'];const X=d.position.x,Y=CT+TH*.5+.22,Zz=d.position.z+.3;cam.position.lerp(new T.Vector3(X,Y,Zz+.12),q4);const l=new T.Vector3(...g).lerp(new T.Vector3(X,Y,Zz-1),Math.min(1,q4*1.6));cam.lookAt(l)}
r.render(A.s,cam)}
else if(t>=C.fin){const v=t-C.fin,o=C.lock-C.fin,dr=seg(v,0,.34),op=back(seg(v,o,o+.32),2.6),up=io(seg(v,o+.45,o+.95)),tall=cam.aspect<.9;
const sq=v>.34?Math.exp(-(v-.34)*9)*Math.cos((v-.34)*26)*.14:0,rat=v>.34&&v<o?Math.sin(v*46)*.05*seg(v,o-.5,o):0,ly=lerp(1.05,tall?6.75:4.98,up),ls=lerp(tall?2.2:2.9,tall?1.15:.7,up);
lk.position.set(0,lerp(8,ly,dr*dr),lerp(0,-1.2,up));lk.scale.set(ls*(1+sq),ls*(1-sq),ls);lk.rotation.set(0,(v<o?0:Math.sin((v-o)*1.7)*.35),rat);sh.position.set(0,op*.2,0);sh.rotation.y=0;sh.rotation.z=0;if(v>o){sh.position.x=op*.2;sh.position.y=op*.16;sh.rotation.y=op*.0;sh.rotation.z=-op*.42}
BZ.forEach((p,i)=>{const d=o+.35+i*.07,k=seg(v,d,d+.5),j=Math.max(0,v-d-.5),x=tall?[-.95,.95,-1.85,1.85,-1.38,1.38][i]:[-1.25,1.25,-2.45,2.45,-3.6,3.6][i],z=tall?[.9,.9,.5,.5,-.7,-.7][i]:[.5,.5,.2,.2,-.1,-.1][i];p.visible=k>0;p.position.set(x,Math.sin(k*Math.PI)*1.9+(k>=1?Math.abs(Math.sin(j*5+i*1.1))*.24*Math.exp(-j*.12):0),lerp(-3,z,k));p.scale.setScalar(tall?.155:.2);p.rotation.y=(1-out(k))*8-x*.08});
const ak=back(seg(v,o+.4,o+.85),1.7),wv=v>o+1.2;for(const m of[anZ,anZ2]){m.position.set(0,0,tall?1.2:.9);m.scale.set(ak*(tall?.92:1),ak*(tall?.92:1)*(1+Math.sin(v*5)*.008),1);m.visible=v>o+.4&&(m===anZ2)!==wv}
cf.visible=v>o;if(v>o)for(let i=0;i<130;i++){const e=v-o,a=rnd(i)*6.283,s=2.4+rnd(i+200)*3.6,u=5+rnd(i+400)*4.5,dg=1-Math.exp(-e*1.5);D.position.set(Math.cos(a)*s*dg*1.5,1.6+u*dg*1.1-e*e*.62-e*.9,Math.sin(a)*s*dg*.5-1.4);D.rotation.set(e*(3+rnd(i+1)*5),e*4*rnd(i+2),i);D.scale.setScalar(D.position.y>-.3?1:0);D.updateMatrix();cf.setMatrixAt(i,D.matrix)}cf.instanceMatrix.needsUpdate=true;
const z=io(seg(v,o+.3,o+1));if(tall)look(0,3,12,0,lerp(1.9,3.1,z),0,lerp(4,5.2,z));else look(0,lerp(2.4,2.5,z),lerp(9.5,11.9,z),0,lerp(1.75,2.25,z),0,lerp(4,8,z));r.render(Z.s,cam)}};
at(0);r.compile(A.s,cam);r.compile(Z.s,cam);return{at,size,el:r.domElement,info:r.info}}
