/* 놀이판의 바탕 그림(board/*.webp)과 흐르는 강물. 그림은 characters/boards.js로 만든다.
   Board.fit(상자, 보는 창, 꼭 보일 부분): 그림이 상자를 꽉 채우고 위의 선과 단추가 그림과 어긋나지 않게 맞춘다. */
window.Board=(()=>{
const place=(el,V,N)=>{const W=el.clientWidth,H=el.clientHeight;if(!W||!H)return null;
/* 풀이 중에는 안쌤이 쓸 자리를 오른쪽이나 아래에 더 둔다. 그림이 더 크게 남는 쪽으로 */
if(document.querySelector('.game.sv')){const A=[N[0],N[1],N[2]*(el.classList.contains('calc')?1.56:1.37),N[3]],C=[N[0],N[1],N[2],N[3]*1.28],k=q=>Math.min(W/q[2],H/q[3]),n=k(A)>=k(C)?A:C,s=k(n);return{s,x:W/2-(n[0]+n[2]/2)*s,y:H/2-(n[1]+n[3]/2)*s,W,H}}
/* 꼭 보일 부분은 어떤 화면에서도 자르지 않는다. 그림이 모자라는 곳은 아래에서 이어 붙인다 */
const cx=N[0]+N[2]/2,cy=N[1]+N[3]/2,s=Math.min(W/N[2],H/N[3]);return{s,x:W/2-cx*s,y:H/2-cy*s,W,H}};
/* pics: 그림과 같은 크기로 깔 것들, svg: 같은 좌표를 쓰는 선과 단추 */
const fit=(el,V,N,on)=>{const go=()=>{const p=place(el,V,N);if(!p)return;el.querySelectorAll('.pic:not(.picm)').forEach(i=>{i.style.cssText+=`;left:${p.x+V[0]*p.s}px;top:${p.y+V[1]*p.s}px;width:${V[2]*p.s}px;height:${V[3]*p.s}px`});/* 바탕 그림이 닿지 않는 곳은 뒤집은 그림으로 잇는다 */
el.querySelectorAll('.picm').forEach(i=>i.remove());const b=el.querySelector('img.pic');if(b){const L=p.x+V[0]*p.s,T=p.y+V[1]*p.s,w=V[2]*p.s,h=V[3]*p.s;const calc=el.classList.contains('calc'),tile=(x,y,t)=>{const m=document.createElement('img');m.src=calc?'board/desk.webp':b.src;m.alt='';m.className='pic picm';m.style.cssText=`left:${x}px;top:${y}px;width:${w+.6}px;height:${h+.6}px;transform:${t}`;b.after(m);return m};
/* 계산기는 책상 그림이 따로 있다. 맞닿는 곳은 흐리게 잇는다 */
if(calc){const f=(d,m)=>{m.style.webkitMaskImage=m.style.maskImage=`linear-gradient(${d},transparent,#000 60px)`};if(T+h<p.H-.5)f('180deg',tile(L,T+h-60,''));if(T>.5)f('0deg',tile(L,T-h+60,''));if(L+w<p.W-.5){f('90deg',tile(L+w-60,T,''));}if(L>.5)f('270deg',tile(L-w+60,T,''))}
else{const x0=-Math.ceil(Math.max(0,L-.5)/w),x1=Math.ceil(Math.max(0,p.W-.5-L-w)/w),y0=-Math.ceil(Math.max(0,T-.5)/h),y1=Math.ceil(Math.max(0,p.H-.5-T-h)/h);for(let i=x0;i<=x1;i++)for(let j=y0;j<=y1;j++)if((i||j)&&Math.abs(i)<5&&Math.abs(j)<5)tile(L+i*w,T+j*h,`scale(${i%2?-1:1},${j%2?-1:1})`)}}
const g=el.querySelector('svg.trace');g&&g.setAttribute('viewBox',`${-p.x/p.s} ${-p.y/p.s} ${p.W/p.s} ${p.H/p.s}`);on&&on(p)};const r=new ResizeObserver(go);r.observe(el);go();return{go,stop:()=>r.disconnect()}};
const VS='attribute vec2 a;varying vec2 p;void main(){p=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
const FS=`precision highp float;varying vec2 p;uniform sampler2D map,wet,flow;uniform float t;
float h(vec2 q){q=fract(q*vec2(127.34,311.71));q+=dot(q,q+34.23);return fract(q.x*q.y);}
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
/* 고운 무늬를 흐르는 방향으로 이어 보아 물결의 결을 만든다 */
vec2 wave(vec2 q,vec2 d){float a=0.,b=0.;for(int i=0;i<13;i++){vec2 o=q+d*(float(i)-6.)*.0075;a+=n(o*150.);b+=n(o*62.+9.);}a/=13.;b/=13.;return vec2(smoothstep(.55,.66,a*.5+b*.5),b*.6+a*.4);}
void main(){float m=texture2D(wet,p).r;if(m<.02){gl_FragColor=vec4(0.);return;}
vec2 v=(texture2D(flow,p).rg-.502)*2.;float k=length(v);vec2 d=k>.01?v/k:vec2(-1.,0.);v=d*(.35+.65*k);
float a=fract(t*.22),b=fract(t*.22+.5),w=abs(1.-2.*a);vec2 q=p+vec2(3.1,1.7);
vec2 r=mix(wave(q-v*a*.16,d),wave(q-v*b*.16+vec2(.37,.61),d),w);
vec2 e=vec2(.0045,0.);float s=smoothstep(.98,.35,min(min(texture2D(wet,p+e.xy).r,texture2D(wet,p-e.xy).r),min(texture2D(wet,p+e.yx).r,texture2D(wet,p-e.yx).r)));
vec3 c=texture2D(map,p+(r.y-.5)*.007*vec2(d.y,-d.x)*m).rgb;c*=.80+.40*r.y;c=mix(c,vec3(.74,.93,1.),r.x*.75);
c=mix(c,vec3(.93,.99,1.),s*(.18+.55*smoothstep(.44,.62,r.y)));gl_FragColor=vec4(c*m,m);}`;
const pic=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});
/* 물 위에만 덧그린다. 못 그리는 기기에서는 멈춘 그림이 그대로 보인다. */
async function river(cv,src=['bridge.webp','water.webp','flow.png']){let g;try{const im=await Promise.all(src.map(f=>'board/'+f).map(pic));if(!cv.isConnected)return;g=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});if(!g)return;
const sh=(k,s)=>{const o=g.createShader(k);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));return o},P=g.createProgram();g.attachShader(P,sh(g.VERTEX_SHADER,VS));g.attachShader(P,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(P);g.useProgram(P);
g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const A=g.getAttribLocation(P,'a');g.enableVertexAttribArray(A);g.vertexAttribPointer(A,2,g.FLOAT,false,0,0);
g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE);['map','wet','flow'].forEach((k,i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,g.createTexture());for(const[a,b]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,b);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,im[i]);g.uniform1i(g.getUniformLocation(P,k),i)});
const T=g.getUniformLocation(P,'t'),still=matchMedia('(prefers-reduced-motion: reduce)');let last=0;
const step=ms=>{if(!cv.isConnected){const x=g.getExtension('WEBGL_lose_context');x&&x.loseContext();return}requestAnimationFrame(step);if(ms-last<30||(still.matches&&last))return;last=ms;const w=Math.min(1500,Math.round(cv.clientWidth*Math.min(devicePixelRatio||1,2)));if(w&&cv.width!==w){cv.width=w;cv.height=Math.round(w*cv.clientHeight/cv.clientWidth)}g.viewport(0,0,cv.width,cv.height);g.uniform1f(T,ms/1000);g.drawArrays(g.TRIANGLES,0,3);cv.dataset.on='1'};requestAnimationFrame(step)}catch(e){cv.style.display='none';console.warn('강물은 멈춘 그림으로 보여요:',e.message||e)}}
return{fit,river}})();
