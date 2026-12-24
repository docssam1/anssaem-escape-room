/* 어드바이저: 안쌤이 풀이를 한 문장씩 말하고, 그 말에 맞춰 놀이판이 움직이고 식이 쓰인다.
단계의 how=[{t:'말', f:'쓰는 식'(없어도 됨), on:1(go가 식을 손수 그린다. 없으면 notebook이 f를 빈자리에 쓴다), at:[x,y](쓸 자리), join:1(앞 글씨에 이어 쓴다), to:[x,y](가리킬 곳), go:async(B,h)=>{놀이판 움직임}, ask:{q,a,u,len,tip}|{q,picks,a,tip}}]
「풀이 보기」는 처음부터 이어서, 「단계로 풀기」는 ask가 있는 곳에서 멈추고 아이가 먼저 답한다 */
window.HOW = window.HOW || {};
const PACE = { v: 1 }; /* 시험할 때만 줄인다 */

/* h: 놀이판 위에 그리는 붓. 좌표는 무대 400×300. fast면 바로 끝 모습 */
function brush(alive, fast) {
  const NS = 'http://www.w3.org/2000/svg', cv = document.createElementNS(NS, 'svg');
  cv.setAttribute('viewBox', '0 0 400 300'); cv.setAttribute('class', 'wcv'); cv.setAttribute('aria-hidden', 'true');
  const C = { red: 'var(--bad)', blue: 'var(--deep)', green: 'var(--good)', ink: 'var(--ink)', white: 'var(--white)', yellow: 'var(--yellow)', orange: 'var(--orange)' };
  const at = () => { const s = $('#board .stg'); if (s && cv.parentNode !== s) s.append(cv) };
  const quick = () => h.fast || calm();
  /* 그림 위에 쓰는 동안 따라다니는 펜. h.pen이 참일 때만 보인다 */
  let P = null;
  const pen = (x, y, host = cv) => {
    if (!h.pen || quick()) return;
    if (!P || !P.parentNode) { P = h.el('g', { class: 'wpen' }); P.innerHTML = '<path class="p1" d="M0 0l3.5-9.5 6 4.6z"/><path class="p2" d="M3.5-9.5l22-29 6 4.6-22 29z"/><path class="p3" d="M25.5-38.5l4-5.3q3.6-2.4 6 1.9l-4 5.7z"/>' }
    if (P !== host.lastChild) host.append(P); P.setAttribute('transform', `translate(${x} ${y})`)
  };
  const h = {
    fast, cv, C,
    wait: ms => h.fast ? Promise.resolve() : new Promise(r => setTimeout(() => alive() && r(), ms * PACE.v)),
    /* p가 0에서 1까지 부드럽게 */
    tween: (ms, f) => {
      if (quick()) { f(1); return Promise.resolve() }
      return new Promise(r => {
        const t0 = performance.now(), d = Math.max(1, ms * PACE.v);
        const go = now => { if (!alive()) return; const p = Math.min(1, Math.max(0, (now - t0) / d)); f(p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2); p < 1 ? requestAnimationFrame(go) : r() };
        requestAnimationFrame(go)
      })
    },
    el: (tag, a, txt) => { at(); const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; cv.append(e); return e },
    path: (d, o = {}) => {
      const e = h.el('path', { d, fill: 'none', 'stroke-width': o.w || 3.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', class: o.cls || '' });
      e.style.stroke = C[o.c] || o.c || C.red; if (o.fill) { e.style.fill = C[o.fill] || o.fill; e.style.fillOpacity = o.op || .35 }
      let L = 0; try { L = e.getTotalLength() } catch (x) { /* 화면에 없는 때 */ }
      const end = () => { o.dash ? e.setAttribute('stroke-dasharray', o.dash) : e.removeAttribute('stroke-dasharray'); e.style.strokeDashoffset = '' };
      if (quick() || !L) { end(); return Promise.resolve(e) }
      e.setAttribute('stroke-dasharray', L + ' ' + L);
      return h.tween(o.ms || Math.min(1400, 350 + L * 2.4), p => { e.style.strokeDashoffset = L * (1 - p); if (h.pen) { const q = e.getPointAtLength(L * p); pen(q.x, q.y) } }).then(() => { end(); return e })
    },
    line: (a, b, o) => h.path(`M${a}L${b}`, o),
    poly: (ps, o = {}) => h.path('M' + ps.map(p => p.join()).join('L') + (o.open ? '' : 'Z'), o),
    ring: (x, y, r, o) => h.path(`M${x} ${y - r}a${r} ${r} 0 1 1 -.1 0`, o),
    /* 화살표: a에서 b로 */
    arrow: async (a, b, o = {}) => {
      const t = Math.atan2(b[1] - a[1], b[0] - a[0]), k = o.head || 9, q = s => [b[0] - k * Math.cos(t + s), b[1] - k * Math.sin(t + s)];
      await h.line(a, b, o); return h.path(`M${q(.5)}L${b}L${q(-.5)}`, { ...o, dash: 0, ms: 160 })
    },
    /* 손글씨. o.bg면 흰 종이 위에 쓴다 */
    text: (x, y, t, o = {}) => {
      const g = h.el('g', {}), e = document.createElementNS(NS, 'text'), z = o.size || 22;
      for (const [k, v] of Object.entries({ x, y, 'text-anchor': o.an || 'middle', class: 'wtx', 'font-size': z })) e.setAttribute(k, v);
      e.style.fill = C[o.c] || o.c || C.red; e.textContent = t; g.append(e);
      if (o.bg) { try { const b = e.getBBox(), r = document.createElementNS(NS, 'rect'); for (const [k, v] of Object.entries({ x: b.x - 6, y: b.y - 1, width: b.width + 12, height: b.height + 2, rx: 7 })) r.setAttribute(k, v); r.style.fill = 'var(--white)'; g.prepend(r) } catch (x) { /* 화면에 없는 때 */ } }
      return h.tween(o.ms || 300, p => { g.style.opacity = p }).then(() => g)
    },
    /* 그림 위에 한 글자씩 써 나가는 손글씨. 흰 테두리가 있어 어디에 써도 읽힌다 */
    hand: (x, y, t, o = {}) => {
      t = String(t); const z = o.size || 20, e = h.el('text', { x, y, class: 'wtx wha', 'font-size': z, 'text-anchor': o.an || 'middle' }, t); e.style.fill = C[o.c] || o.c || C.blue;
      if (quick()) return Promise.resolve(e);
      let w = 0; try { w = e.getComputedTextLength() } catch (q) { /* 화면에 없는 때 */ }
      const x0 = o.an === 'start' ? x : x - w / 2; e.setAttribute('text-anchor', 'start'); e.setAttribute('x', x0); e.textContent = '';
      return h.tween(o.ms || Math.max(170, t.length * 75), p => { e.textContent = t.slice(0, Math.ceil(p * t.length)); pen(x0 + w * p, y - z * .25) }).then(() => e)
    },
    nib: (host, x, y) => pen(x, y, host),
    penUp: () => { if (P) P.remove(); P = null },
    /* 놀이판에 있는 것을 잠깐 돋보이게 */
    glow: (q, ms = 900) => {
      const L = typeof q === 'string' ? $$('#board ' + q) : [].concat(q); if (h.fast) return Promise.resolve();
      L.forEach(e => e && e.classList.add('wglow'));
      return new Promise(r => setTimeout(() => { L.forEach(e => e && e.classList.remove('wglow')); if (alive()) r() }, ms * PACE.v))
    },
    /* 놀이판에 있는 것을 무대 칸으로 (dx,dy)만큼 옮긴다 */
    move: (e, dx, dy, ms = 600) => { e = typeof e === 'string' ? $('#board ' + e) : e; return e ? h.tween(ms, p => { e.style.translate = `${dx * p}px ${dy * p}px` }) : Promise.resolve() },
    clear: () => cv.replaceChildren()
  };
  return h
}

/* 그림 위 손글씨: 식을 오른쪽에 늘어놓지 않고, 방금 그린 곳 가까이의 빈자리를 찾아 펜으로 쓴다 */
function notebook(h) {
  const NS = 'http://www.w3.org/2000/svg', G = 5, sv = document.createElementNS(NS, 'svg'), old = [];
  sv.setAttribute('class', 'wcn'); sv.setAttribute('aria-hidden', 'true');
  /* 판 전체를 무대와 같은 눈금으로 잰다 */
  const frame = () => {
    const B = $('#board'), b = B.getBoundingClientRect(), st = $('.stg', B), r = st && st.getBoundingClientRect(), k = r && r.width ? r.width / 400 : Math.min(b.width / 550, b.height / 312);
    const x0 = r && r.width ? (b.left - r.left) / k : 0, y0 = r && r.width ? (b.top - r.top) / k : 0; if (sv.parentNode !== B) B.append(sv);
    sv.setAttribute('viewBox', `${x0} ${y0} ${b.width / k} ${b.height / k}`); return { B, b, st, k, x0, y0, w: b.width / k, h: b.height / k }
  };
  /* 그림이 있는 칸을 센다 */
  const scan = F => {
    const C = Math.ceil(F.w / G), R = Math.ceil(F.h / G), m = new Uint8Array(C * R), X = x => (x - F.b.left) / F.k, Y = y => (y - F.b.top) / F.k;
    const box = (l, t, r, b, v = 1) => { for (let y = Math.max(0, Math.floor(t / G)); y < Math.min(R, Math.ceil(b / G)); y++) for (let x = Math.max(0, Math.floor(l / G)); x < Math.min(C, Math.ceil(r / G)); x++) m[y * C + x] = v };
    const rect = (r, p = 0) => box(X(r.left) - p, Y(r.top) - p, X(r.right) + p, Y(r.bottom) + p), big = r => r.width * r.height > F.k * F.k * 72000;
    for (const e of F.B.querySelectorAll('.stg *,.aims figure,.gl3 .tags button,.gl3 .net *,.tb svg.trace *,.tb .lcd,.tb .keys *')) {
      if (e.closest('.wcn')) continue; if (e.matches('.tags button,.aims figure')) { rect(e.getBoundingClientRect(), 8); continue }
      const s = getComputedStyle(e); if (s.visibility === 'hidden' || s.display === 'none' || +s.opacity < .05) continue;
      if (e instanceof SVGElement) {
        if (!e.getBBox || /^(svg|g|defs|clipPath|mask|pattern|linearGradient|radialGradient|stop|title|image)$/.test(e.tagName) || e.closest('defs,mask,.wpen') || e.matches('.hit,.pl,[fill=transparent]')) continue; const r = e.getBoundingClientRect(); if (!r.width && !r.height) continue;
        const line = (s.fill === 'none' || +s.fillOpacity < .1 || e.tagName === 'line' || e.tagName === 'polyline') && e.getTotalLength;
        if (line && s.stroke !== 'none') { let L = 0; const M = e.getScreenCTM(); try { L = e.getTotalLength() } catch (q) { /* 없음 */ } for (let d = 0; d <= L; d += 5) { const p = e.getPointAtLength(d), x = M.a * p.x + M.c * p.y + M.e, y = M.b * p.x + M.d * p.y + M.f; box(X(x) - 3, Y(y) - 3, X(x) + 3, Y(y) + 3) } }
        else if (!big(r) && s.fill !== 'none') rect(r, 1); continue
      }
      const own = [...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim()), seen = own || /^(IMG|CANVAS)$/.test(e.tagName) || s.backgroundImage !== 'none' || !/rgba\(0, 0, 0, 0\)|transparent/.test(s.backgroundColor) || parseFloat(s.borderTopWidth) > 0 || s.boxShadow !== 'none';
      if (!seen) continue; if (own) { const q = document.createRange(); q.selectNodeContents(e); for (const r of q.getClientRects()) rect(r, 2) } const r = e.getBoundingClientRect(); if (r.width && !big(r) && !(own && s.backgroundImage === 'none' && s.boxShadow === 'none' && /rgba\(0, 0, 0, 0\)|transparent/.test(s.backgroundColor))) rect(r, 3)
    }
    /* 지붕 없는 집은 방 전체를 한 덩어리로 본다 */
    const H = [...F.B.querySelectorAll('.tags button:not([data-r=O])')].map(e => e.getBoundingClientRect()); if (H.length) box(X(Math.min(...H.map(r => r.left))) - 14, Y(Math.min(...H.map(r => r.top))) - 34, X(Math.max(...H.map(r => r.right))) + 12, Y(Math.max(...H.map(r => r.bottom))) + 26);
    /* 3차원 방처럼 잎이 없는 그림은 판이 스스로 알려 준다: [왼쪽, 위, 오른쪽, 아래] (0~1) */
    const Z = F.B.querySelector('.aims') ? [.04, .14, F.w / F.h < 1.25 ? .86 : .67, F.w / F.h < 1.25 ? .84 : .97] : null; if (Z && !F.st) box(Z[0] * F.w, Z[1] * F.h, Z[2] * F.w, Z[3] * F.h);
    /* 계산기는 화면과 글쇠를 감싸는 몸통까지 */
    const K = [...F.B.querySelectorAll('.tb .lcd,.tb .keys button')].map(e => e.getBoundingClientRect()).filter(r => r.width); if (K.length) box(X(Math.min(...K.map(r => r.left))) - 16, Y(Math.min(...K.map(r => r.top))) - 16, X(Math.max(...K.map(r => r.right))) + 24, Y(Math.max(...K.map(r => r.bottom))) + 20);
    const I = new Int32Array((C + 1) * (R + 1)); const sum = () => { for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) I[(y + 1) * (C + 1) + x + 1] = m[y * C + x] + I[y * (C + 1) + x + 1] + I[(y + 1) * (C + 1) + x] - I[y * (C + 1) + x] };
    const hit = (l, t, w, q) => { const a = Math.max(0, Math.floor(l / G)), b = Math.max(0, Math.floor(t / G)), c = Math.min(C, Math.ceil((l + w) / G)), d = Math.min(R, Math.ceil((t + q) / G)); return I[d * (C + 1) + c] - I[b * (C + 1) + c] - I[d * (C + 1) + a] + I[b * (C + 1) + a] };
    return { box, sum, hit, at: (x, y) => m[Math.floor(y / G) * C + Math.floor(x / G)] }
  };
  /* 바탕 그림에서 나무, 집, 액자 테두리가 있는 곳 */
  /* 글씨를 쓴 때의 판 크기 */
  let size = '';
  const busy = {}; const rough = F => {
    const i = F.B.querySelector('img.pic'), n = i && i.getAttribute('src').replace(/^.*\/|\.webp.*$/g, ''), s = n && window.BUSY && BUSY[n]; if (!s) return () => 0;
    const M = busy[n] || (busy[n] = s.split(',').flatMap(r => { const [x, k = 1] = r.split('*'), b = x.padStart(18, '0'), v = [...b].flatMap(c => [8, 4, 2, 1].map(q => parseInt(c, 16) & q ? 1 : 0)); return Array(+k).fill(v) }));
    const p = i.getBoundingClientRect(), a = p.width / 72 / F.k, d = p.height / 56 / F.k, X = (p.left - F.b.left) / F.k, Y = (p.top - F.b.top) / F.k;
    return (x, y, w, q) => { let c = 0; for (let r = Math.floor((y - Y) / d); r < (y + q - Y) / d; r++) for (let k = Math.floor((x - X) / a); k < (x + w - X) / a; k++) c += (M[r < 0 ? -r - 1 : r > 55 ? 111 - r : r] || [])[k < 0 ? -k - 1 : k > 71 ? 143 - k : k] || 0; return c }
  };
  const wide = (t, z) => { const e = document.createElementNS(NS, 'text'); e.setAttribute('class', 'wtx'); e.setAttribute('font-size', z); e.textContent = t; sv.append(e); let w = 0; try { w = e.getComputedTextLength() } catch (q) { /* 화면에 없는 때 */ } e.remove(); return w };
  /* 긴 줄은 뜻이 끊기는 곳에서 나눈다 */
  const fold = (t, n) => {
    if (t.length <= n) return [t]; const eq = t.split(', '); if (eq.length === 2 && eq.every(s => /[＝:]/.test(s))) return [eq[0] + ',', ...fold(eq[1], n)];
    const cut = [': ', ' → ', ', '].map(q => [t.lastIndexOf(q, n) < 0 ? t.indexOf(q) : t.lastIndexOf(q, n), q]).find(q => q[0] > 1), e = t.lastIndexOf('＝');
    let a, b; if (cut && cut[1] === ': ') { a = t.slice(0, cut[0] + 1); b = t.slice(cut[0] + 2) } else if (e > 3) { a = t.slice(0, e); b = t.slice(e) } else if (cut) { a = t.slice(0, cut[0] + 1).trimEnd(); b = t.slice(cut[0] + 1).trimStart() } else { const s = t.lastIndexOf(' ', n); if (s < 3) return [t]; a = t.slice(0, s); b = t.slice(s + 1) }
    return [a, ...(b.length < t.length ? fold(b, n) : [b])]
  };
  const drop = o => { o.g.remove(); old.splice(old.indexOf(o), 1) };
  /* 한 장면의 식을 쓴다. b.at=[x,y]면 그 자리에, b.to=[x,y]면 거기를 가리킨다(무대 눈금) */
  const write = async (b, alive, end, now) => {
    try { await document.fonts.load('20px ' + getComputedStyle(document.documentElement).getPropertyValue('--hand'), '가1') } catch (q) { /* 없으면 기본 글꼴 */ } if (!alive()) return;
    /* 움직이던 것이 다 멈춘 뒤에 빈자리를 찾는다 */
    const mv = $('#board').getAnimations({ subtree: true }).filter(a => a.playState === 'running' && a.effect && a.effect.getComputedTiming().endTime < 3000); if (mv.length && !now) { await Promise.race([Promise.allSettled(mv.map(a => a.finished)), new Promise(r => setTimeout(r, 1200))]); if (!alive()) return }
    let L = [].concat(b.f || []); if (!now && old.length && dim() !== size) await relay(); if (!alive()) return; const was = old[old.length - 1], F = frame(), R = rough(F), nm = s => String(s).normalize('NFKC').replace(/[−–]/g, '-').replace(/\s|\([^)]*\)$/g, '');
    /* 그림에 같은 식이 이미 적혀 있으면 손글씨 하나만 남긴다 */
    F.B.querySelectorAll('.cap').forEach(e => { e.style.visibility = L.concat(...old.map(o => o.L)).some(l => nm(l).includes(nm(e.textContent))) ? 'hidden' : '' });
    size = dim(); let S = scan(F); S.sum();
    for (const o of [...old]) { o.g.classList.add('past'); if (S.hit(o.x, o.y, o.w, o.h) > 2) { if (!L.length && o === was) L = o.L; drop(o) } }
    /* join: 앞 글씨에 이어 한 덩어리로 다시 놓는다 */
    let pre = 0; const was2 = old[old.length - 1]; if (b.join && was2 && L.length) { pre = was2.L.length; L = [...was2.L, ...L]; drop(was2) }
    /* 지난 글씨는 두 묶음, 다섯 줄까지만 둔다 */
    while (old.length > 2 || old.length && old.reduce((n, o) => n + o.T.length, 0) > 5) drop(old[0]); if (!L.length) return;
    /* 방금 그린 곳 */
    const mk = [...(h.cv.parentNode ? h.cv.children : [])].filter(e => e.tagName === 'path' && !e.classList.contains('was')); let foc = b.to || b.foc || null; if (!foc && mk.length) { const r = mk[mk.length - 1].getBoundingClientRect(); foc = [(r.left + r.width / 2 - F.b.left) / F.k + F.x0, (r.top + r.height / 2 - F.b.top) / F.k + F.y0] } mk.forEach(e => e.classList.add('was'));
    const last = old[old.length - 1], f0 = foc ? [foc[0] - F.x0, foc[1] - F.y0] : last ? [last.x + last.w / 2, last.y + last.h] : [F.w * .8, F.h * .3]; let best = null;
    const tryAll = () => {
      for (const o of old) S.box(o.x - 3, o.y - 3, o.x + o.w + 3, o.y + o.h + 3); S.sum();
      for (const [z, n] of [[21, 26], [20, 17], [18, 26], [18, 14], [16.5, 26], [16, 14], [15, 11]]) {
        const T = L.flatMap(t => fold(String(t), n)), w = Math.max(...T.map(t => wide(t, z))) + 8, q = T.length * z * 1.16 + 4; if (w > F.w - 8 || q > F.h - 8) continue;
        for (let y = 4; y <= F.h - q - 4; y += G) for (let x = 5; x <= F.w - w - 5; x += G) {
          const c = S.hit(x - 3, y - 2, w + 6, q + 4); if (best && c * 60 > best.v) continue; const dx = Math.max(x - f0[0], 0, f0[0] - x - w), dy = Math.max(y - f0[1], 0, f0[1] - y - q); let v = c * 60 + Math.hypot(dx, dy) * .55 + (21 - z) * (z < 18 ? 22 : 12) + (last ? Math.hypot(x - last.x, y - last.y - last.h) * .12 : 0) + (T.length - L.length) * 3 + (last ? Math.min(foc ? 48 : 120, Math.max(0, last.y + last.h * .6 - y) * (foc ? .55 : 1.4)) : y * .3); if (best && v >= best.v) continue; v += R(x, y, w, q) * 7;
          if (!best || v < best.v) best = { v, c, x, y, z, n, T, w, h: q }
        }
      } return best && best.c === 0
    };
    if (b.at) { const z = b.size || 19, T = L.flatMap(t => fold(String(t), b.cols || 26)); best = { c: 0, n: b.cols || 26, x: b.at[0] - F.x0, y: b.at[1] - F.y0, z, T, w: Math.max(...T.map(t => wide(t, z))) + 8, h: T.length * z * 1.16 + 4 }; for (const o of [...old]) if (o.x < best.x + best.w && best.x < o.x + o.w && o.y < best.y + best.h && best.y < o.y + o.h) drop(o) }
    else while (!tryAll() && old.length) { drop(old[0]); best = null; S = scan(F) }
    if (!best) return; const g = document.createElementNS(NS, 'g'); sv.append(g); const o = { ...best, g, L, b: { f: L, at: b.at, size: b.size, cols: b.cols, foc }, end }; const slow = !h.fast && !now;
    /* 그림이 복잡한 바탕 위라면 흰 종이를 깔고 쓴다 */
    if (R(best.x, best.y, best.w, best.h) > 1) { const p = document.createElementNS(NS, 'rect'); for (const [k, v] of Object.entries({ x: best.x + F.x0 - 2, y: best.y + F.y0 - 1, width: best.w + 4, height: best.h + 3, rx: 7, class: 'wsl' })) p.setAttribute(k, v); g.append(p) } old.push(o); const X = best.x + F.x0 + 4, Y = best.y + F.y0;
    let quick = false; const hand = async (x, y, t, c) => { const e = document.createElementNS(NS, 'text'); for (const [k, v] of Object.entries({ x, y, class: 'wtx wha', 'font-size': best.z })) e.setAttribute(k, v); e.style.fill = h.C[c]; e.textContent = t; g.append(e); const w = e.getComputedTextLength(); if (slow && !quick && !calm()) { e.textContent = ''; await h.tween(Math.max(160, t.length * 70), p => { e.textContent = t.slice(0, Math.ceil(p * t.length)); h.nib(sv, x + w * p, y - best.z * .25) }) } return w };
    for (const [i, t] of best.T.entries()) { if (!alive()) return; quick = i < best.T.length - L.slice(pre).flatMap(t => fold(String(t), best.n)).length;
      const y = Y + 2 + best.z * (.9 + i * 1.16), e = t.lastIndexOf('＝'); if (e >= 0 && e < t.length - 1) { const w = await hand(X, y, t.slice(0, e + 1), 'blue'); if (!alive()) return; await hand(X + w, y, t.slice(e + 1), 'red') } else await hand(X, y, t, 'blue') }
    /* 그린 곳과 글씨가 떨어져 있으면 짧은 선으로 잇는다 */
    if (foc) { const px = Math.min(Math.max(f0[0], best.x), best.x + best.w), py = Math.min(Math.max(f0[1], best.y), best.y + best.h), d = Math.hypot(px - f0[0], py - f0[1]), u = [(f0[0] - px) / d, (f0[1] - py) / d]; let c = 0, n = 0; for (let i = 6; i < d - 26; i += 5) { n++; c += S.at(px + u[0] * i, py + u[1] * i) || 0 } if (n > 2 && d < 170 && c <= n * .2) { const e = document.createElementNS(NS, 'path'), a = [px + u[0] * 4 + F.x0, py + u[1] * 4 + F.y0], z = [f0[0] - u[0] * 20 + F.x0, f0[1] - u[1] * 20 + F.y0], t = Math.atan2(u[1], u[0]), q = s => `${z[0] - 7 * Math.cos(t + s)} ${z[1] - 7 * Math.sin(t + s)}`; e.setAttribute('d', `M${a}L${z}M${q(.5)}L${z}L${q(-.5)}`); e.setAttribute('class', 'wto'); g.append(e); if (slow) await h.tween(220, p => { e.style.opacity = p }) } }
    /* 마지막 답에는 밑줄을 긋는다 */
    if (end && alive()) { const e = document.createElementNS(NS, 'path'), y = Y + 2 + best.z * (.9 + (best.T.length - 1) * 1.16) + 5, w = wide(best.T[best.T.length - 1], best.z); e.setAttribute('d', `M${X} ${y}q${w / 4} -3 ${w / 2} 0t${w / 2} 0`); e.setAttribute('class', 'wto fin'); g.append(e); const n = e.getTotalLength(); if (slow && !calm()) { e.style.strokeDasharray = n + ' ' + n; await h.tween(420, p => { e.style.strokeDashoffset = n * (1 - p) }) } }
    o.c = best.c
  };
  /* 화면을 돌리거나 창 크기를 바꾸면 쓴 글씨를 새 크기에 맞춰 다시 놓는다 */
  let later = 0; const dim = () => { const b = $('#board'); return b ? b.clientWidth + 'x' + b.clientHeight : '' }, relay = async () => {
    if (!sv.isConnected || !old.length || dim() === size) return; size = dim();
    const keep = old.map(o => ({ ...o.b, end: o.end })); old.splice(0).forEach(o => o.g.remove()); for (const o of keep) await write(o, () => sv.isConnected, o.end, true)
  };
  const eye = new ResizeObserver(() => { clearTimeout(later); later = setTimeout(relay, 120) }); if ($('#board')) eye.observe($('#board'));
  return { write, clear() { old.splice(0).forEach(o => o.g.remove()) }, off() { eye.disconnect(); clearTimeout(later); sv.remove() }, get list() { return old.map(o => ({ c: o.c, z: o.z, t: o.T.join(' / ') })) } }
}

/* o={box,B,s,how,mode:'show'|'step',solved,voice(글)→Promise,back(),next:{label,go}} */
function advise(o) {
  const { box, B, s, how } = o, N = how.length, game = box.closest('.game');
  let nb = null; const jot = async (b, h, my) => { if (!nb || nb.h !== h) { if (nb) nb.off(); nb = notebook(h); nb.h = h } if (b.on) nb.clear(); else await nb.write(b, () => my === tok, b === how[N - 1]) };
  let led = !o.lead, i = 0, tok = 0, play = true, done = false, tries = 0, tell = null; const asked = new Set;
  box.innerHTML = `<div class="wtop0"><p class="wq">${s.q}${s.sub ? `<small>${s.sub}</small>` : ''}${s.big ? `<b>${s.big}</b>` : ''}</p></div><div id="wask"></div><div class="guide">${pic('an', 'hi')}<p id="wn" aria-live="polite"></p></div><div class="end acts wbar">${o.solved ? '' : '<button type="button" class="btn line sm" id="wx">문제로</button>'}<button type="button" class="btn line sm" id="wp">이전</button><button type="button" class="btn line sm" id="ws">멈춤</button><button type="button" class="btn line sm" id="wf">넘기기</button>${o.next ? `<button type="button" class="btn sm" id="wd">${o.next.label}</button>` : '<button type="button" class="btn sm" id="wd" hidden>직접 풀기</button>'}</div>`;
  const A = $('#wask'), bub = t => { $('#wn').innerHTML = t };
  const btn = () => { const p = $('#ws'); if (!p) return; p.textContent = done ? '다시 보기' : play ? '멈춤' : '이어 보기'; $('#wp').disabled = i === 0; $('#wf').disabled = done; $('#wf').textContent = tell ? '알려 주세요' : '넘기기'; if (!o.next) $('#wd').hidden = !done };
  /* k번째 바로 앞의 모습으로 되돌린다 */
  const base = async (k, my) => {
    tell = null; A.replaceChildren(); $$('#board .wcv').forEach(e => e.remove()); if (s.go) s.go(B);
    const h = brush(() => my === tok, true); if (nb) { nb.off(); nb = null } for (let j = 0; j < k; j++) { if (how[j].go) await how[j].go(B, h); await jot(how[j], h, my) }
    return h
  };
  /* 말, 움직임, 식이 함께 간다. 셋이 모두 끝나야 다음으로 */
  const beat = async (k, my, h) => {
    const b = how[k]; h.fast = false; h.pen = true; bub(b.t);
    /* 먼저 그림이 움직이고, 이어서 펜이 그 옆에 쓴다 */
    const draw = async () => { if (b.go) await b.go(B, h); if (my !== tok) return; await jot(b, h, my); h.penUp() };
    await Promise.all([o.voice(b.t), draw(), h.wait(900)]); if (my !== tok) return false;
    await h.wait(450); return my === tok
  };
  const ask = (k, my) => new Promise(ok => {
    const a = how[k].ask; tries = 0; bub(a.q); o.voice(a.q);
    const end = () => { asked.add(k); tell = null; A.replaceChildren(); btn(); if (my === tok) ok() }, win = () => { snd('ok'); end() };
    const no = () => { tries++; snd('tick'); const t = a.tip && tries > 1 ? a.tip : '다시 생각해 볼까요?'; bub(t); o.voice(t) };
    tell = end; btn();
    A.innerHTML = a.picks ? `<div class="picks">${a.picks.map((p, n) => `<button type="button" data-w0="${n}">${p}</button>`).join('')}</div>` : `<div class="num"><div class="av"><output id="wans" aria-label="쓴 답"></output>${a.u ? `<span>${a.u}</span>` : ''}</div><div class="nk">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button type="button" data-wn="${n}">${n}</button>`).join('')}<button type="button" data-wn="x" class="w">지우기</button><button type="button" data-wn="ok" class="w go">확인</button></div></div>`;
    $$('[data-w0]', A).forEach(b => b.onclick = () => { if (+b.dataset.w0 === a.a) win(); else { b.disabled = true; no() } });
    let v = ''; $$('[data-wn]', A).forEach(b => b.onclick = () => {
      const n = b.dataset.wn, out = $('#wans'); if (n === 'ok') { if (!v) return; const x = +v; v = ''; out.textContent = ''; return x === a.a ? win() : no() }
      snd('tap'); v = n === 'x' ? '' : (v + n).replace(/^0+(?=\d)/, '').slice(0, a.len || Math.max(4, String(a.a).length)); out.textContent = v; out.classList.toggle('long', v.length > 4)
    })
  });
  const run = async (k, one) => {
    const my = ++tok; if (o.hold) o.hold(); hush(); i = k; done = false; play = !one; btn();
    const h = await base(k, my); if (my !== tok) return;
    /* 개념 영상은 물음부터 읽어 준다 */
    if (!led && !k) { led = true; bub('무엇을 알아볼까요?'); await o.voice(o.lead); if (my !== tok) return; await h.wait(300); if (my !== tok) return }
    for (; i < N;) {
      btn(); if (o.mode === 'step' && how[i].ask && !asked.has(i)) { play = true; btn(); await ask(i, my); if (my !== tok) return }
      if (!await beat(i, my, h)) return; i++; if (one) break
    }
    play = false; if (i >= N) { done = true; if (o.end) o.end() } btn()
  };
  const api = { how, run, close() { tok++; hush(); if (nb) nb.off(); if (game) game.classList.remove('sv') }, get notes() { return nb ? nb.list : [] }, get done() { return done }, get i() { return i }, get n() { return N }, get asking() { return A.firstChild ? how[i].ask : null } };
  $('#ws').onclick = () => { snd('tap'); if (o.hold) o.hold(); if (done) { asked.clear(); return run(0) } if (play) { tok++; hush(); tell = null; A.replaceChildren(); play = false; return btn() } run(Math.min(i, N - 1)) };
  $('#wp').onclick = () => { snd('tap'); run(Math.max(0, i - 1), 1) };
  $('#wf').onclick = async () => {
    snd('tap'); if (tell) return tell(); if (o.mode === 'step') asked.add(i);
    if (play && i >= N - 1) { const my = ++tok; hush(); await base(N, my); if (my !== tok) return; i = N; done = true; play = false; bub(how[N - 1].t); return btn() }
    run(play ? i + 1 : Math.min(i, N - 1), 1)
  };
  $('#wd').onclick = () => { api.close(); o.next ? o.next.go() : o.back() };
  $('.wtop0', box).onclick = e => e.currentTarget.classList.toggle('all');
  const x = $('#wx'); if (x) x.onclick = () => { snd('tap'); api.close(); o.back() };
  /* 놀이판을 넓히고, 판이 새 크기에 맞춰진 다음에 시작한다 */
  if (game) { game.classList.add('sv'); game.dataset.m = o.id || location.hash.replace(/^#mission-(\d-\d+).*/, '$1') }
  requestAnimationFrame(() => requestAnimationFrame(() => { if (!tok) run(0) })); return api
}
