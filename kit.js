// 캐릭터 모형. scenes.html(정지 그림)과 사이트의 실시간 게임이 함께 쓴다.
import * as T from 'three';import {RoundedBoxGeometry as RB} from 'three/addons/geometries/RoundedBoxGeometry.js';
export const pl=(c,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:.38,clearcoat:1,clearcoatRoughness:.09,...o});
export const HEX={key:'#0f86e4',plus:'#ee2a1c',minus:'#6a37ea',times:'#0c9a52',div:'#f77f18',eq:'#e42487',ex:'#ff86bd',qu:'#3b4668'};
export function character(k,pose='hi',lo){const g=new T.Group(),n=lo?a=>Math.max(10,Math.round(a*.34)):a=>a;const M=pl(HEX[k]),K=pl('#070b12',{roughness:.3}),WH=pl('#ffffff',{roughness:.45}),GO=pl('#e0a800',{metalness:.55,roughness:.28});
const add=(geo,m,x=0,y=0,z=0,p=g)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const rod=(a,b,ra,rb,m,p=g)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),o=add(new T.CylinderGeometry(rb,ra,A.distanceTo(B),n(32)),m,0,0,0,p);o.position.copy(A).lerp(B,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.clone().sub(A).normalize());return o};
const ball=(R,x,y,z,m=M,p=g)=>add(new T.SphereGeometry(R,n(64),n(48)),m,x,y,z,p),box=(w,h,d,x,y,z,a=0,R=.2,p=head)=>{const o=add(new RB(w,h,d,lo?3:10,R),M,x,y,z,p);o.rotation.z=a;return o};
// 머리카락: 검은 원판
const pts=[[0,-.16],[2.2,-.16],[2.31,-.12],[2.35,0],[2.31,.12],[2.24,.16],[2.16,.1],[0,.1]].map(p=>new T.Vector2(...p));const hd=add(new T.LatheGeometry(pts,n(160)),K,0,4.93,-.75);hd.rotation.x=Math.PI/2;
const head=new T.Group();g.add(head);const ey={key:3.87,plus:3.87,minus:3.87,times:3.8,div:3.87,eq:3.5,ex:4.36,qu:3.95}[k],ex={key:1.16,plus:.7,minus:.87,times:.68,div:.81,eq:.87,ex:.74,qu:.72}[k];let front=.5;
const ant=(x,y0,y,R=.29)=>{rod([x,y0,0],[x*1.02,y,0],.085,.07,M,head);ball(R,x*1.02,y,0,M,head)};
if(k==='key'){const h=new T.Shape();h.moveTo(-1.35,4.7);h.lineTo(1.35,4.7);h.quadraticCurveTo(1.86,4.7,1.86,4.2);h.lineTo(1.86,3.75);h.bezierCurveTo(1.82,3.25,1.25,2.86,.75,2.72);h.lineTo(-.75,2.72);h.bezierCurveTo(-1.25,2.86,-1.82,3.25,-1.86,3.75);h.lineTo(-1.86,4.2);h.quadraticCurveTo(-1.86,4.7,-1.35,4.7);
const ge=new T.ExtrudeGeometry(h,{depth:.6,bevelEnabled:true,bevelThickness:.24,bevelSize:.24,bevelSegments:lo?4:14,curveSegments:lo?10:32});add(ge,M,0,0,-.36,head);ant(-.74,4.8,5.64);ant(.74,4.8,5.64);front=.48}
if(k==='plus'){box(4.35,1.45,1,0,3.87,0);box(1.36,2.95,1.06,0,3.98,0);ant(-1.5,4.4,5.36);ant(1.5,4.4,5.36)}
if(k==='minus'){box(4.4,1.55,1,0,3.87,0);box(1.3,1.4,1.06,0,3.15,.02);ant(-.92,4.4,5.4);ant(.92,4.4,5.4)}
if(k==='times'){box(4.6,1.06,1,0,3.87,0,.57);box(4.6,1.06,1.02,0,3.87,0,-.57);box(1.3,1.35,1.0,0,3.1,0);ant(0,4,5.34)}
if(k==='div'){box(4.35,1.45,1,0,3.87,0);rod([0,4.4,0],[0,5.2,0],.14,.14,M,head);ball(.5,0,5.33,0,M,head);ball(.5,0,2.62,.1)}
if(k==='eq'){box(4.05,1.12,1,0,4.78,0);box(4.15,1.12,1,0,3.4,0);box(.62,.8,.6,0,4.1,0,0,.08);ant(-1,5.1,6.05);ant(1,5.1,6.05)}
// 이야기 모드: 느낌표 공주(ex)와 물음표 대왕(qu). 느낌표의 점과 물음표의 점은 나누기봇처럼 목 자리에 둔다
const lathe=(p,m,y=0,q=head)=>add(new T.LatheGeometry(p.map(a=>new T.Vector2(...a)),n(64)),m,0,y,0,q);
if(k==='ex'){const c=new T.CatmullRomCurve3([[.0,2.9],[.62,2.92],[.98,3.12],[1.42,3.85],[1.8,4.55],[1.84,5.05],[1.52,5.5],[.8,5.72],[0,5.74]].map(([a,b])=>new T.Vector3(a,b,0))).getPoints(60).map(p=>[Math.max(0,p.x),p.y]);lathe(c,M).scale.z=.46;ball(.52,0,2.46,.08);front=.64;
const cr=new T.Group();cr.position.set(0,5.56,0);cr.scale.set(1.15,1.05,.8);head.add(cr);lathe([[.62,0],[.74,0],[.78,.34],[.66,.34],[.62,0]],GO,0,cr);const RU=pl('#ff4f8b',{roughness:.12});for(let i=0;i<5;i++){const a=i/5*Math.PI*2+Math.PI/2,o=add(new T.ConeGeometry(.2,.52,24),GO,Math.cos(a)*.68,.52,Math.sin(a)*.68,cr);add(new T.SphereGeometry(.12,24,18),RU,Math.cos(a)*.68,.82,Math.sin(a)*.68,cr)}add(new T.SphereGeometry(.13,24,18),RU,0,.17,.78,cr)}
if(k==='qu'){const c=new T.CatmullRomCurve3([[-1.42,4.35,0],[-1.3,5.05,0],[-.62,5.62,0],[.3,5.66,0],[1.18,5.18,0],[1.42,4.4,0],[1.08,3.72,0],[.42,3.42,0],[.06,3.12,0],[0,2.86,0]].map(a=>new T.Vector3(...a)));add(new T.TubeGeometry(c,lo?40:120,.44,lo?12:28),M,0,0,0,head);ball(.44,-1.42,4.35,0,M,head);ball(.44,0,2.86,0,M,head);ball(.44,0,2.32,.1);const fc=add(new T.SphereGeometry(1,n(64),n(48)),M,0,4.1,-.12,head);fc.scale.set(1.32,1.05,.42);front=.42;
const cr=new T.Group();cr.position.set(0,5.92,0);cr.rotation.z=-.12;cr.scale.z=.7;head.add(cr);lathe([[.78,0],[.92,0],[1.0,.36],[.86,.36],[.78,0]],GO,0,cr);const RU=pl('#e2362a',{roughness:.12});for(let i=0;i<6;i++){const a=i/6*Math.PI*2+Math.PI/6;add(new T.ConeGeometry(.24,i%2?.62:.92,24),GO,Math.cos(a)*.86,i%2?.6:.74,Math.sin(a)*.86,cr)}add(new T.SphereGeometry(.15,24,18),RU,0,.18,1.0,cr);
/* 눈썹과 망토 */const up=pose==='joy',sad=pose==='think';for(const x of[-1,1]){const o=add(new RB(.86,.19,.2,6,.08),K,x*.74,sad?4.72:4.66,front+.16,head);o.rotation.z=x*(sad?-.3:up?.2:.34)}
const sh=new T.Shape();sh.moveTo(-.75,2.5);sh.quadraticCurveTo(0,2.72,.75,2.5);sh.bezierCurveTo(1.5,1.8,2.0,1.1,2.15,.22);sh.quadraticCurveTo(1.6,.5,1.1,.2);sh.quadraticCurveTo(.55,.5,0,.18);sh.quadraticCurveTo(-.55,.5,-1.1,.2);sh.quadraticCurveTo(-1.6,.5,-2.15,.22);sh.bezierCurveTo(-2.0,1.1,-1.5,1.8,-.75,2.5);add(new T.ExtrudeGeometry(sh,{depth:.1,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:6,curveSegments:24}),pl('#c4122f',{roughness:.55,clearcoat:.4}),0,0,-1.05)}
// 몸
const top=k==='div'||k==='qu'?2.22:k==='ex'?2.4:k==='eq'?3.0:2.8,rt=k==='div'||k==='qu'?.78:k==='ex'?.52:.7,prof=[[0,.3],...(k==='ex'?[[1.3,.3],[1.52,.36],[1.6,.5],[1.5,.74]]:[[1.05,.3],[1.2,.36],[1.28,.5],[1.27,.68]]),[rt+.03,top-.06],[rt-.04,top],[0,top]];
const cv=new T.CatmullRomCurve3(prof.slice(1,5).map(([a,b])=>new T.Vector3(a,b,0))).getPoints(24).map(p=>new T.Vector2(p.x,p.y));const bd=add(new T.LatheGeometry([new T.Vector2(0,.3),...cv,...prof.slice(5).map(p=>new T.Vector2(...p))],n(100)),M);bd.scale.z=.72;
for(const x of[-.58,.58]){const f=ball(1,x,.17,.28,K);f.scale.set(.45,.23,.5)}
// 팔
if(k==='ex'){const w=add(new T.TorusGeometry(1.47,.1,lo?8:20,lo?40:80),pl('#ffffff',{roughness:.4}),0,.62,0);w.rotation.x=Math.PI/2;w.scale.y=.72}
const up=pose==='joy',low=k==='div'||k==='qu'?-.3:0,hand=[];for(const x of[-1,1]){const a=[x*.86,1.62+low*.6,.05],b=(up||(pose==='think'&&x>0))?[x*1.72,2.18+low,.3]:[x*1.66,1.2+low,.3];rod(a,b,.12,.085,M);ball(.23,...b);hand.push(b)}
if(k==='key'){const q=new T.Group(),[hx,hy,hz]=hand[1];q.position.set(hx+.02,hy-.1,hz+.28);q.rotation.z=up?-.25:-.32;g.add(q);rod([0,-.3,0],[0,.75,0],.07,.07,GO,q);add(new T.TorusGeometry(.3,.085,24,64),GO,0,1.08,0,q);add(new RB(.3,.12,.12,4,.03),GO,.16,-.22,0,q);add(new RB(.22,.12,.12,4,.03),GO,.12,.0,0,q)}
// 눈
for(const x of[-1,1]){if(pose==='joy'){const a=add(new T.TorusGeometry(.33,.062,lo?8:20,lo?18:64,Math.PI*.8),K,x*ex,ey-.12,front+(k==='ex'?.2:.05),head);a.rotation.z=Math.PI*.1;continue}
const w=add(new T.SphereGeometry(1,n(64),n(48)),WH,x*ex,ey,front,head);w.scale.set(.5,.61,.2);const lk=pose==='think'?[.14,.2]:[0,-.02];const p=add(new T.SphereGeometry(1,n(64),n(48)),K,x*ex+lk[0],ey+lk[1],front+.13,head);p.scale.set(.35,.38,.12);
const b=new T.MeshStandardMaterial({color:'#fff',emissive:'#fff',emissiveIntensity:.9});for(const[dx,dy,R]of[[.1,.13,.11],[-.13,-.17,.05]]){const c=add(new T.CircleGeometry(R,40),b,x*ex+lk[0]+dx,ey+lk[1]+dy,front+.262,head);c.castShadow=false}}
if(pose==='think'){head.rotation.z=-.07;head.position.set(-.18,.06,0)}
return g}
