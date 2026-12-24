/* 접속한 다음의 고르는 화면(#menu)과, 누른 자리에서 구멍이 커지며 다음 화면이 드러나는 효과(iris).
   화면 속 움직이는 그림(menu/*.webp)은 실제 게임 화면을 찍은 것: design/test/reel.mjs */
(()=>{
const MODES=[['town','#town','마을로 들어가기','집마다 자물쇠 열 개','times'],['tale','#tale','공주 구하기','게임 모드','qu'],['sheet','#sheet','학습지','인쇄해서 풀기','plus']];
const sub=(k,t)=>{const S=store.tale;if(k==='town'&&NOTE.played('town'))return store.stamps.length?`이어서 하기, 도장 ${store.stamps.length}개`:'이어서 하기';if(k!=='tale'||!S||!S.on)return t;return S.part==='road'?`이어서 하기, 보석 ${S.gem}개`:S.part==='castle'?'이어서 하기, 마지막 방':'공주를 구했어요'};
window.menuView=()=>{head();const st=calm()?'-0':'';
main.innerHTML=`<section class="modes"><div class="mwall" aria-hidden="true"><i class="tape"></i></div><h1>어디로 갈까요?</h1><div class="mrow">${MODES.map(([k,h,n,t,w],i)=>`<a class="mode m-${k}" href="${h}" style="--i:${i}"><span class="mbox"><span class="mscr"><img src="menu/${k}${st}.webp" width="480" height="300" alt=""></span><i class="bolt"></i><i class="bolt"></i><span class="mname"><b>${n}</b><small>${sub(k,t)}</small></span></span><span class="mch" aria-hidden="true">${pic(w,'joy')}</span></a>`).join('')}</div>${NOTE.list().length?`<div class="mre"><a class="chip" href="#note">오답노트${NOTE.open().length?`<i class="nb">${NOTE.open().length}</i>`:''}</a></div>`:''}${KEEP?'':'<p class="nosave">이 창에서는 하던 게임이 저장되지 않아요. 비공개 창이 아닌 보통 창으로 열어 주세요.</p>'}</section>`;
const L=$$('.mode');L.forEach(a=>{const e=a.firstElementChild;a.onpointermove=q=>{if(q.pointerType==='touch'||calm())return;const r=a.getBoundingClientRect();e.style.setProperty('--ry',((q.clientX-r.left)/r.width-.5)*14+'deg');e.style.setProperty('--rx',((q.clientY-r.top)/r.height-.5)*-10+'deg')};a.onpointerleave=()=>{e.style.removeProperty('--ry');e.style.removeProperty('--rx')};a.onpointerenter=q=>{if(q.pointerType!=='touch')snd('tick')}});
if(!calm())L.forEach((a,i)=>setTimeout(()=>a.isConnected&&snd('clack'),(window.IRIS?760:160)+i*130))};
/* 다음 화면이 그려질 때까지 기다린다 */
const once=(n,ms)=>new Promise(r=>{const f=()=>{removeEventListener(n,f);r()};addEventListener(n,f);setTimeout(f,ms)}),two=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
const ready=async h=>{if(h==='#tale'){await once('taleready',14000)}else{await Promise.race([Promise.all($$('img',main).slice(0,8).map(i=>i.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,2500))])}await two()};
window.iris=(el,h)=>{if(window.IRIS)return;if(calm()||!CSS.supports('clip-path','path("M0 0")')){location.hash=h;return}
const r=el.getBoundingClientRect(),W=innerWidth,H=innerHeight,x=Math.round(r.left+r.width/2),y=Math.round(r.top+Math.min(r.height/2,H*.4)),far=Math.hypot(Math.max(x,W-x),Math.max(y,H-y))+30,L=document.createElement('div'),R=document.createElement('div'),b=bar.cloneNode(true),old=document.createElement('div');
closeGame();const v=document.body.dataset.v;b.removeAttribute('id');L.className='iris';L.dataset.v=v;L.inert=true;old.className='iold';old.style.top=-scrollY+bar.offsetHeight+'px';old.append(...main.childNodes);L.append(old,b);R.className='iring';R.innerHTML='<i></i>';R.style.left=x+'px';R.style.top=y+'px';document.body.append(L,R);
const set=(q,w)=>{L.style.clipPath=`path(evenodd,"M0 0H${W}V${H}H0Z M${x-q} ${y}a${q} ${q} 0 1 0 ${2*q} 0a${q} ${q} 0 1 0 ${-2*q} 0Z")`;R.style.transform=`translate(-50%,-50%) scale(${q/100})`;R.style.setProperty('--w',w*100/Math.max(q,1)+'px')};
const run=(ms,f)=>new Promise(ok=>{const s=performance.now(),go=()=>{const k=Math.min(1,(performance.now()-s)/ms);f(k);k<1?requestAnimationFrame(go):ok()};go()}),R0=Math.min(74,H*.2);
set(1,10);let fin;window.IRIS=new Promise(z=>fin=z);const rd=ready(h);location.hash=h;
(async()=>{snd('whoosh');await run(300,k=>{const q=1+2.2*Math.pow(k-1,3)+1.2*Math.pow(k-1,2);set(Math.max(1,R0*q),12)});/* 기다리는 동안 뒤로 가면 바로 연다 */await Promise.race([rd,new Promise(z=>{const f=()=>{if(location.hash!==h){removeEventListener('hashchange',f);z()}};addEventListener('hashchange',f)})]);R.classList.add('go');snd('hole');
await run(760,k=>{const q=k<.16?-Math.sin(k/.16*Math.PI)*.12:Math.pow((k-.16)/.84,2.3);set(q<0?R0*(1+q):R0+(far-R0)*q,12+30*Math.max(0,q))});L.remove();R.remove();window.IRIS=null;fin()})()};
/* 단추에서 누르면 구멍 효과로 넘어간다 */
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a.start,a.mode,a.tale0,a.hero-next[href]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;e.preventDefault();e.stopPropagation();snd('tap');const h=a.getAttribute('href'),k=h.slice(1);if(a.matches('.mode')&&/^(town|tale)$/.test(k)&&NOTE.played(k))return how(a,k,h);iris(a,h)},true);
/* 하던 게임이 있으면 이어서 할지 처음부터 할지 고른다 */
const how=(a,k,h)=>{const S=store.tale,t=k==='town'?`도장 ${store.stamps.length}개, 열쇠 ${store.blue.length+store.gold.length}개`:S.part==='road'?`${TALE.AREA[TALE.MAP[S.at].r]}, 보석 ${S.gem}개`:S.part==='castle'?'마지막 방':'공주를 구했어요';
sheetOver(`<div class="how2">${pic(k==='town'?'key':'ex','joy')}<h2>${k==='town'?'마을로 들어가기':'공주 구하기'}</h2><div class="hw"><button type="button" class="hb1" id="hgo"><b>이어서 하기</b><small>${t}</small></button><button type="button" class="hb1 new" id="hnew"><b>처음부터 하기</b><small>${k==='town'?'자물쇠를 다시 잠그고 새로 시작':'출발 칸에서 새로 시작'}</small></button></div></div>`);
$('#hgo').onclick=()=>{snd('tap');over.innerHTML='';iris(a,h)};$('#hnew').onclick=()=>{snd('tap');NOTE.fresh(k,()=>iris(a,h))};$('#hgo').focus({preventScroll:true})};
})();
