(()=>{'use strict';
const v=document.querySelector('#reel'),s=document.querySelector('#sound');
const sync=()=>{s.textContent=v.muted||v.volume===0?'🔇 소리 켜기':'🔊 소리 끄기';s.setAttribute('aria-pressed',String(!v.muted&&v.volume>0))};
s.addEventListener('click',()=>{v.muted=!(v.muted||v.volume===0);if(!v.muted&&v.volume===0)v.volume=1;if(!v.muted&&v.paused)v.play().catch(()=>{});sync()});
v.addEventListener('volumechange',sync);sync();
if(matchMedia('(prefers-reduced-motion: reduce)').matches){v.autoplay=false;v.pause()}
})();
