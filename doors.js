/* 「밖으로 나갈 수 있는 방법」 엔진: 방 배치, 문제 만들기, 길 찾기. O = 밖 */
const BOOK={w:384,h:287,out:{x:384,y:244},rooms:{A:[0,0,145,96],B:[145,0,290,96],H:[290,0,384,287],C:[0,96,98,191],D:[98,96,192,191],E:[192,96,290,191],F:[0,191,145,287],G:[145,191,290,287]},
doors:[['A','B',145,49,'v'],['A','C',50,96,'h'],['B','H',290,49,'v'],['B','D',172,96,'h'],['B','E',241,96,'h'],['C','D',98,143,'v'],['D','E',192,143,'v'],['E','H',290,143,'v'],['C','F',50,191,'h'],['D','G',168,191,'h'],['E','G',241,191,'h'],['F','G',145,244,'v'],['G','H',290,244,'v'],['H','O',384,244,'v']]};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const degree=p=>{const d={O:0};for(const k in p.rooms)d[k]=0;p.doors.forEach(([a,b])=>{d[a]++;d[b]++});return d};
function connected(p){const seen=new Set(['O']),q=['O'];while(q.length){const v=q.pop();p.doors.forEach(([a,b])=>{const w=a===v?b:b===v?a:null;if(w&&!seen.has(w)){seen.add(w);q.push(w)}})}return seen.size===Object.keys(p.rooms).length+1}
const startOf=p=>{const d=degree(p),odd=Object.keys(d).filter(k=>d[k]%2);return odd.length===2&&odd.includes('O')&&connected(p)?odd.find(k=>k!=='O'):null};
/* 모든 문을 한 번씩 지나는 길 (히어홀처) */
function route(p){const left=p.doors.map(d=>d.slice(0,2)),st=[startOf(p)],out=[];while(st.length){const v=st[st.length-1],i=left.findIndex(d=>d&&d.includes(v));if(i<0)out.push(st.pop());else{const[a,b]=left[i];left[i]=null;st.push(a===v?b:a)}}return out.reverse()}
const SIZE={easy:[[2,3],[3,2]],book:[[3,3],[2,4]],hard:[[3,4],[4,3]]};
function make(level,seed){const r=rng(seed),[R,C]=SIZE[level][Math.floor(r()*2)],cw=C===4?96:120,ch=92,L='ABCDEFGHIJKL';
for(let t=0;t<40000;t++){const rooms={},all=[];for(let y=0;y<R;y++)for(let x=0;x<C;x++){const n=L[y*C+x];rooms[n]=[x*cw,y*ch,(x+1)*cw,(y+1)*ch];if(x<C-1)all.push([n,L[y*C+x+1],(x+1)*cw,(y+.5)*ch,'v']);if(y<R-1)all.push([n,L[(y+1)*C+x],(x+.5)*cw,(y+1)*ch,'h'])}
const row=Math.floor(r()*R),out=L[row*C+C-1],keep=.55+r()*.4,doors=all.filter(()=>r()<keep);doors.push([out,'O',C*cw,(row+.5)*ch,'v']);
const p={w:C*cw,h:R*ch,out:{x:C*cw,y:(row+.5)*ch},rooms,doors},s=startOf(p);if(s&&s!==out&&doors.length>=R*C)return p}
return null}
/* 그림: 벽은 굵은 선, 문은 벽이 끊긴 자리 */
function plan(p,o={}){const g=o.gap||24,w=o.wall||6,used=o.used||new Set();
return `<svg viewBox="-8 -8 ${p.w+72} ${p.h+16}" ${o.live?'role="group" aria-label="방과 문"':`role="img" aria-label="방 ${Object.keys(p.rooms).length}개와 문 ${p.doors.length}개가 있는 그림"`}>
${Object.entries(p.rooms).map(([k,[a,b,c,d]])=>`<g ${o.live?`class="cell" data-r="${k}" tabindex="0" role="button" aria-label="방 ${k}"`:''}><rect x="${a}" y="${b}" width="${c-a}" height="${d-b}" fill="${o.live?'var(--white)':'none'}"/></g>`).join('')}
${o.live?`<g class="cell out" data-r="O" tabindex="0" role="button" aria-label="밖"><rect x="${p.w}" y="0" width="60" height="${p.h}" fill="var(--yellow)" fill-opacity="0"/></g>`:''}
<g stroke="var(--wall)" stroke-width="${w}" stroke-linecap="square" fill="none" pointer-events="none">${Object.values(p.rooms).map(([a,b,c,d])=>`<rect x="${a}" y="${b}" width="${c-a}" height="${d-b}"/>`).join('')}</g>
<g pointer-events="none">${p.doors.map(([a,b,x,y,v],i)=>{const l=v==='v'?[x,y-g/2,x,y+g/2]:[x-g/2,y,x+g/2,y];return `<line x1="${l[0]}" y1="${l[1]}" x2="${l[2]}" y2="${l[3]}" stroke="var(--white)" stroke-width="${w+2}"/>${used.has(i)?`<line x1="${l[0]}" y1="${l[1]}" x2="${l[2]}" y2="${l[3]}" stroke="var(--orange)" stroke-width="${w-1}"/>`:''}`}).join('')}
${Object.entries(p.rooms).map(([k,[a,b,c,d]])=>`<text x="${(a+c)/2}" y="${(b+d)/2+(o.live?-14:7)}" text-anchor="middle" class="roomname">${k}</text>`).join('')}<text x="${p.w+34}" y="${p.out.y+7}" text-anchor="middle" class="roomname">밖</text></g>
<g id="${o.live||'t'}Token" pointer-events="none"></g></svg>`}
if(typeof module!=='undefined')module.exports={BOOK,make,startOf,route,degree,connected};
