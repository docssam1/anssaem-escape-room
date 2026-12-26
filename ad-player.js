(()=>{'use strict';
const v=document.querySelector('#reel'),s=document.querySelector('#sound');
const sync=()=>{s.textContent=v.muted||v.volume===0?'🔇 소리 켜기':'🔊 소리 끄기';s.setAttribute('aria-pressed',String(!v.muted&&v.volume>0))};
s.addEventListener('click',()=>{v.muted=!(v.muted||v.volume===0);if(!v.muted&&v.volume===0)v.volume=1;if(!v.muted&&v.paused)v.play().catch(()=>{});sync()});
v.addEventListener('volumechange',sync);sync();
/* 소리는 켜짐이 기본. 브라우저가 막으면 소리 없이 돌다가 처음 누를 때 처음부터 소리와 함께 다시 돈다 */
let ask=false;
const first=e=>{if(!ask||e.target.closest?.('a,button')||e.type==='keydown'&&/^(Tab|Shift|Control|Alt|Meta|Escape)$/.test(e.key))return;ask=false;if(e.target===v)e.preventDefault();v.muted=false;v.currentTime=0;v.play().catch(()=>{})};
addEventListener('click',first,true);addEventListener('keydown',first);
v.addEventListener('volumechange',()=>{if(!v.muted)ask=false});
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)v.play().catch(e=>{if(e.name!=='NotAllowedError')return;ask=true;v.muted=true;v.play().catch(()=>{})});
})();
