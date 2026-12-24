/* 효과음. 넘버스 매직처럼 그때그때 만들어 내되, 휴대폰 스피커에서도 힘 있게 들리도록 두께(배음), 부딪히는 소리, 울림을 겹친다.
   틀렸을 때 큰 소리는 쓰지 않는다(dead, tick은 작고 둥글게). 크기는 test/sound.mjs로 잰다. */
let streak=0;/* 잇달아 맞히면 정답 소리가 한 음씩 올라간다 */
let ac,bus,rev;try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}/* 아이폰 무음 스위치에서도 들리게 재생용으로 알린다 */
/* 모든 소리를 한 통로로 모은다: 고르게 누르고(압축) → 키우고 → 넘치는 곳을 부드럽게 깎는다 */
const soundBus=c=>{const b=c.createGain(),k=c.createDynamicsCompressor(),m=c.createGain(),w=c.createWaveShaper(),r=c.createConvolver(),rg=c.createGain(),n=c.sampleRate*1.1|0,ir=c.createBuffer(2,n,c.sampleRate),q=new Float32Array(1025);
for(let h=0;h<2;h++){const d=ir.getChannelData(h);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.4)*(i<c.sampleRate*.012?0:1)}for(let i=0;i<1025;i++){const x=i/512-1;q[i]=Math.tanh(x*1.5)/Math.tanh(1.5)*.94}
r.buffer=ir;w.curve=q;b.gain.value=1;k.threshold.value=-20;k.ratio.value=5;k.attack.value=.002;k.release.value=.16;m.gain.value=1.15;rg.gain.value=.5;b.connect(k);r.connect(rg).connect(k);k.connect(m).connect(w).connect(c.destination);return[b,r]};
const wake0=()=>{try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();[bus,rev]=soundBus(ac)}if(ac.state!=='running'){const p=ac.resume();p&&p.catch&&p.catch(()=>{})}}catch(e){}return ac&&bus};
const SFX=(()=>{let c,out,wet,T=0,A=1;/* 소리마다 맞춘 크기. 말소리(약 -14dB)를 덮지 않게 */const GAIN={tap:1.5,tick:1.3,clack:1.6,hop:1.7,creak:1.3,roll:1.6,cage:1.4,ok:.55,stamp:.75,win:.55,hole:.6,go:.6,boss:.62,crash:.8,open:.8};
/* 음 하나: 높이 f→to, t초 뒤, d초, 크기 g. lp는 어둡게 거르는 자리, w는 울림 */
const tone=(f,t,d,g,{to=f,type='sine',lp=0,lt=0,w=0,at=.004,hold=0}={})=>{const o=c.createOscillator(),a=c.createGain(),b=T+t;o.type=type;o.frequency.setValueAtTime(f,b);o.frequency.exponentialRampToValueAtTime(to,b+d);a.gain.setValueAtTime(.0001,b);g*=A;a.gain.exponentialRampToValueAtTime(g,b+at);if(hold)a.gain.setValueAtTime(g,b+hold);a.gain.exponentialRampToValueAtTime(.0005,b+d);let h=o;if(lp){const q=c.createBiquadFilter();q.type='lowpass';q.frequency.setValueAtTime(lp,b);q.frequency.exponentialRampToValueAtTime(lt||lp,b+d);o.connect(q);h=q}h.connect(a);a.connect(out);if(w){const s=c.createGain();s.gain.value=w;a.connect(s).connect(wet)}o.start(b);o.stop(b+d+.03)};
let nb;const noise=(t,d,g,f0,f1=f0,{type='bandpass',q=1,mid=0,w=0,at=.002}={})=>{if(!nb||nb.sampleRate!==c.sampleRate){nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const x=nb.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1}const o=c.createBufferSource(),z=c.createBiquadFilter(),a=c.createGain(),b=T+t;g*=A;o.buffer=nb;o.loop=true;z.type=type;z.Q.value=q;z.frequency.setValueAtTime(f0,b);if(mid)z.frequency.exponentialRampToValueAtTime(mid,b+d*.55);z.frequency.exponentialRampToValueAtTime(f1,b+d);a.gain.setValueAtTime(.0001,b);a.gain.exponentialRampToValueAtTime(g,b+at);a.gain.exponentialRampToValueAtTime(.0005,b+d);o.connect(z).connect(a);a.connect(out);if(w){const s=c.createGain();s.gain.value=w;a.connect(s).connect(wet)}o.start(b,Math.random());o.stop(b+d+.03)};
const bell=(f,t=0,d=.5,g=.2,w=.35)=>{tone(f,t,d,g,{w});tone(f*2,t,d*.6,g*.4);tone(f*2.76,t,d*.35,g*.25);tone(f*5.4,t,d*.14,g*.14)};
/* 나팔: 톱니파를 겹쳐 조금씩 어긋나게 */
const brass=(f,t,d,g,lp=1800)=>{for(const k of[.996,1.004])tone(f*k,t,d,g,{type:'sawtooth',lp:lp*.6,lt:lp,at:.02,hold:d*.55,w:.3});tone(f/2,t,d,g*.5,{type:'triangle',at:.01,hold:d*.5})};
/* 쿵: 작은 스피커에서도 들리도록 낮은 소리에 거친 배음을 얹는다 */
const thud=(t,g,f=190,d=.32)=>{tone(f,t,d,g,{to:f*.28,type:'triangle'});tone(f*2,t,d*.55,g*.5,{to:f*.6,type:'sawtooth',lp:900,lt:200});noise(t,d*.45,g*.7,1400,180,{type:'lowpass',q:.7})};
const clack=(t,g=.4,k=1)=>{noise(t,.03,g,2100*k,1500*k,{q:2});tone(780*k,t,.05,g*.7,{to:520*k,type:'triangle'});tone(1500*k,t,.025,g*.35)};
const UP=[1,1.122,1.26,1.335,1.498],R=(a,b)=>a+Math.random()*(b-a);
const S={
tap(){noise(0,.018,.4,3600,2600,{q:1.4});tone(700,0,.07,.42,{to:430,type:'triangle'});tone(1400,0,.03,.14)},
tick(){tone(640,0,.075,.36,{to:560,type:'triangle'});noise(0,.014,.16,2600)},
dead(){tone(250,0,.13,.42,{to:170,type:'triangle'});noise(0,.05,.2,700,350,{type:'lowpass'})},
clack(){clack(0,.5,R(.9,1.15))},
hop(){const k=R(.95,1.08);tone(330*k,0,.13,.4,{to:700*k,type:'triangle'});tone(660*k,0,.1,.12,{to:1400*k});clack(.3,.34,.8*k)},
boing(){for(let i=0;i<4;i++)tone(240+i*60,i*.09,.16,.4-.07*i,{to:620+i*90,type:'triangle',w:.2});noise(0,.7,.26,400,2600,{q:1.5})},
door(){clack(0,.6,.6);thud(.04,.5,210,.2);tone(170,.1,.4,.16,{to:260,type:'sawtooth',lp:900,at:.05});noise(.08,.34,.2,500,1500,{q:3})},
creak(){for(let i=0;i<9;i++)tone(R(180,230)+i*14,i*.055,.07,.22,{to:R(230,300)+i*14,type:'sawtooth',lp:1500})},
lock(){for(let i=0;i<4;i++){const t=[0,.08,.17,.3][i];noise(t,.03,.4,4200,3000,{q:3});tone([2300,1850,2300,980][i],t,.07,.24,{type:'triangle',w:.2});tone([3710,2990,3710,1580][i],t,.05,.12)}clack(.3,.6,.7)},
open(){clack(0,.5,.8);noise(.02,.35,.3,600,3800,{q:1.2});[659,988,1319].forEach((f,i)=>bell(f,.07+i*.07,.5,.24))},
whoosh(){noise(0,.55,.75,320,420,{mid:2600,q:1.1,at:.2,w:.2});tone(150,0,.42,.16,{to:420,type:'sawtooth',lp:700,at:.15})},
ok(){const k=UP[Math.min(streak++,4)];tone(300,0,.09,.4,{to:1000,type:'triangle'});[784,988,1175,1568].forEach((f,i)=>{bell(f*k,.04+i*.08,i===3?.9:.34,i===3?.36:.28);tone(f*k/2,.04+i*.08,.16,.16,{type:'triangle'})});for(let i=0;i<6;i++)tone(R(2600,4400),.36+i*.05,.12,.08,{w:.5})},
gem(){const f=R(1450,2000);bell(f,0,.24,.3);bell(f*1.5,.06,.34,.26);noise(0,.02,.18,6000)},
stamp(){thud(0,1,210,.34);noise(0,.05,.7,2400,700,{q:.6});[523,784,1047,1568].forEach((f,i)=>bell(f,.16+i*.1,.5,.24));brass(523,.16,.55,.1,2400)},
win(){[523,659,784].forEach((f,i)=>{brass(f,i*.13,.16,.16,2600);bell(f*2,i*.13,.3,.16)});[523,659,784,1047].forEach(f=>brass(f,.42,1.1,.12,3000));[1047,1319,1568,2093].forEach((f,i)=>bell(f,.42+i*.05,1.3,.18));noise(.42,.9,.2,6000,3000,{q:.5,w:.4});thud(.42,.7)},
/* 구멍이 커지며 다음 화면이 열리는 소리 */
hole(){tone(110,0,.62,.4,{to:880,type:'sawtooth',lp:500,lt:3200,at:.05,w:.35});tone(220,0,.62,.3,{to:1760,at:.05,w:.35});noise(0,.7,.6,300,5200,{q:.9,at:.35,w:.3});thud(.58,.7,230,.3);[784,1175,1568].forEach((f,i)=>bell(f,.6+i*.05,.7,.22))},
/* 하늘을 가로질러 나에게 날아오는 소리 */
fly(){noise(0,2.6,.55,260,300,{mid:1700,q:.8,at:.9,w:.3});[392,494,587,784,988,1175].forEach((f,i)=>bell(f,.25+i*.34,.7,.15,.6));tone(196,0,2.5,.12,{to:392,type:'sawtooth',lp:500,at:.6})},
go(){thud(0,.9);[392,494,587].forEach(f=>brass(f,0,.2,.14,2400));thud(.24,.9);[523,659,784].forEach(f=>brass(f,.24,.75,.13,3000));bell(1568,.26,.9,.2)},
/* 물음표 대왕이 나타난다: 쿵 하는 울림, 낮은 나팔 두 번, 천둥 */
boss(){thud(0,1,200,.6);noise(0,1.3,.6,700,120,{type:'lowpass',w:.6});for(const[f,t,d]of[[110,.06,.3],[116.5,.06,.3],[164.8,.06,.3],[104,.42,1.05],[110,.42,1.05],[155.6,.42,1.05],[207.7,.42,1.05]])tone(f,t,d,.3,{type:'sawtooth',lp:500,lt:1700,at:.03,hold:d*.6,w:.5});thud(.42,1,170,.7)},
steal(){for(let i=0;i<5;i++)tone(1100-i*150,i*.07,.1,.3,{to:800-i*140,type:'square',lp:2200});noise(0,.45,.4,3000,400)},
wind(){noise(0,1.7,.85,260,260,{mid:1500,q:2.2,at:.5,w:.4});noise(.25,1.4,.5,700,500,{mid:3200,q:3,at:.5});tone(180,0,1.5,.14,{to:520,type:'sawtooth',lp:900,at:.5})},
roll(){for(let i=0;i<9;i++)clack(i*.055+i*i*.004,.5-i*.02,R(.75,1.3));clack(.92,.7,.7);thud(.92,.4,240,.14)},
crash(){thud(0,1,190,.55);for(let i=0;i<12;i++){noise(.02+i*.045,.08,.62-.04*i,R(500,2600),R(250,900),{q:.8});if(i%2)clack(.05+i*.05,.35,R(.45,.8))}noise(0,.9,.5,900,150,{type:'lowpass',w:.4})},
cage(){for(let i=0;i<5;i++)tone(R(1300,2600),i*.06,.12,.2,{type:'triangle',w:.4});clack(.1,.6,.6)}};
return{S,play(k,x,o,r,at=x.currentTime){if(!S[k])return false;c=x;out=o;wet=r;T=at;A=GAIN[k]||1;S[k]();return true}}})();
function snd(k){if(store.mute||!wake0())return;try{SFX.play(k,ac,bus,rev)}catch(e){}}
