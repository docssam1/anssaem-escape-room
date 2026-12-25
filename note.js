/* 못 푼 문제: 개념 영상으로 다시 공부하기(movie), 넘어가기, 오답노트(#note)와 유사문제.
   store.note의 한 줄: {k:이름표, id:미션, q:물음, d:날, ok:풀었는지, n:푼 유사문제 수, 어디서 왔는지는 둘 중 하나}
     m:{mode,seed,floor,tw,own,i,of}  미션의 그 물음   t:[난이도, 번호]  공주 구하기와 유사문제의 그 문제 */
const NOTE = (() => {
  const list = () => store.note || (store.note = []), open = () => list().filter(e => !e.ok);
  const nameOf = id => { const [r, m] = id.split('-'); return ROOMS[r - 1].m[m - 1].n };
  const keyM = (id, m) => [id, m.mode, m.mode === 'book' ? (m.own ? 'own' : m.tw) : m.mode === 'hint' ? 0 : m.seed, m.mode === 'play' ? m.floor : 0, m.i].join('|');
  const keyT = (id, t) => [id, 't', ...t].join('|');
  const toast = (t, k) => { $$('.toast').forEach(e => e.remove()); const e = document.createElement('div'); e.className = 'toast' + (k ? ' ' + k : ''); e.setAttribute('role', 'status'); e.innerHTML = `${k ? padlock('', 1) : '<i aria-hidden="true"></i>'}${t}`; document.body.append(e); setTimeout(() => e.classList.add('bye'), 2600); setTimeout(() => e.remove(), 3000) };
  const badge = () => { const n = open().length; $$('.nb').forEach(b => { b.hidden = !n; b.textContent = n }) };
  /* 오답노트에 넣기. 같은 문제는 맨 앞으로 옮긴다. 80개가 넘으면 푼 것부터, 그다음 오래된 것부터 뺀다 */
  const add = e => {
    const L = list(), k = e.m ? keyM(e.id, e.m) : keyT(e.id, e.t), old = L.findIndex(x => x.k === k), was = old < 0 ? {} : L.splice(old, 1)[0];
    L.unshift({ ...was, ...e, k, d: day, ok: 0, n: was.n || 0 });
    while (L.length > 80) { let i = L.length - 1; while (i > 0 && !L[i].ok) i--; L.splice(i > 0 ? i : L.length - 1, 1) }
    save(); badge(); snd('gem'); toast('오답노트에 저장되었어요'); return k
  };
  const solved = k => { const e = list().find(x => x.k === k); if (e && !e.ok) { e.ok = 1; save(); badge() } return e };

  /* ---------- 개념 영상: 그 미션의 개념을 안쌤이 처음부터 끝까지 이어서 설명한다 ---------- */
  const none = () => { const f = new Proxy(function () { }, { get: (_, k) => k === Symbol.toPrimitive ? () => '' : k === 'then' ? undefined : f, apply: () => undefined }); return f };
  const movie = (id, back = '문제로 돌아가기') => new Promise(res => {
    hush(); snd('go');
    /* 뒤에 있는 놀이판의 이름을 잠깐 떼어, 풀이 붓이 영상의 놀이판을 찾게 한다 */
    const off = $$('#board,#step').map(e => [e, e.id]); off.forEach(([e]) => e.removeAttribute('id'));
    const from = document.activeElement, rest = [...document.body.children].filter(e => !/SCRIPT|STYLE/.test(e.tagName) && !e.inert && !e.matches('.toast,#live')); rest.forEach(e => e.inert = true);
    const L = document.createElement('div'); L.className = 'movie'; L.setAttribute('role', 'dialog'); L.setAttribute('aria-modal', 'true'); L.setAttribute('aria-label', '개념 영상');
    const steps = GAME[id].idea(0, 1), H = HOW[id] && HOW[id].idea, how = steps.map((s, i) => s.how || (typeof H === 'function' ? H(0, i, s) : H && H[i]));
    L.innerHTML = `<header class="mvh"><p><b>개념 영상</b><span>${nameOf(id)}</span></p><div class="mvb" role="group" aria-label="장면 고르기">${steps.map((_, i) => `<button type="button" data-c="${i}" aria-label="${i + 1}번째 장면"><i></i></button>`).join('')}</div><button type="button" class="mvx" aria-label="개념 영상 닫기">닫기</button></header><section class="game" data-m="${id}"><div class="boardw"><div class="board" id="board"></div></div><div class="panel"><div id="step"></div></div></section>`;
    document.body.append(L); const box = $('#step', L), B = GAME[id].board($('#board', L), none()); snug($('.panel', L));
    let adv = null, at = 0, gone = false, wait = 0;
    const close = () => { if (gone) return; gone = true; clearTimeout(wait); removeEventListener('hashchange', close); L.removeEventListener('keydown', esc); if (adv) adv.close(); hush(); try { B.close() } catch (e) { } L.remove(); rest.forEach(e => e.inert = false); off.forEach(([e, n]) => e.id = n); if (from && from.isConnected) from.focus({ preventScroll: true }); res() };
    const esc = e => { if (e.key === 'Escape') { e.stopPropagation(); close() } };
    const bar = () => $$('.mvb button', L).forEach((b, i) => { b.className = i < at ? 'past' : i === at ? 'now' : ''; b.setAttribute('aria-current', i === at ? 'true' : 'false') });
    const scene = i => {
      if (gone) return; clearTimeout(wait); if (adv) { adv.close(); adv = null } at = i; bar();
      if (i >= steps.length) return end();
      L.classList.remove('fin'); $$('#board .wcv', L).forEach(e => e.remove());
      steps.slice(0, i + 1).forEach(q => { try { q.go && q.go(B) } catch (e) { console.warn(e) } });
      const s = steps[i], last = i === steps.length - 1;
      if (!how[i]) return scene(i + 1);
      adv = advise({ box, B, s, how: how[i], mode: 'show', solved: true, id, lead: s.q, voice: t => sayP(t, 'an'), next: { label: last ? '정리하기' : '다음 장면', go: () => scene(i + 1) }, end: () => { clearTimeout(wait); wait = setTimeout(() => scene(i + 1), 1500 * PACE.v) }, hold: () => clearTimeout(wait), back: close })
    };
    const end = () => { L.classList.add('fin'); $('.game', L).classList.remove('sv'); box.innerHTML = `<div class="mvend">${concept(id, an('joy'))}<div class="acts"><button type="button" class="btn" id="mvok">${back}</button><button type="button" class="btn line" id="mvre">다시 보기</button></div></div>`; snd('ok'); $('#mvok').onclick = () => { snd('tap'); close() }; $('#mvre').onclick = () => { snd('tap'); scene(0) }; $('#mvok').focus({ preventScroll: true }) };
    $$('.mvb button', L).forEach(b => b.onclick = () => { snd('tap'); scene(+b.dataset.c) }); $('.mvx', L).onclick = () => { snd('tap'); close() };
    addEventListener('hashchange', close); L.addEventListener('keydown', esc); L.tabIndex = -1; L.focus({ preventScroll: true }); movie.now = { close, scene, get at() { return at }, get adv() { return adv }, n: steps.length }; scene(0)
  });

  /* ---------- 유사문제: 같은 유형을 새 수로 낸다(학습지와 공주 구하기의 문제은행) ---------- */
  const lvOf = e => e.t ? e.t[0] : e.m.mode === 'hint' ? 0 : 1, rnd = () => 1 + Math.floor(Math.random() * 900);
  const host = () => { let h = $('#nq'); if (!h) { h = document.createElement('div'); h.id = 'nq'; h.className = 'tcard nq'; main.append(h) } return h };
  /* q를 풀 때까지 비슷한 문제를 이어 낸다. 그만하기, 넘어가기를 누르면 null */
  const quiz = async (e, first, left) => {
    let q = first, same = !!first;
    for (;;) {
      q = q || TALE.make(e.id, lvOf(e), rnd()); if (!q) return null;
      const r = await taleAsk(host(), q, { head: `<b>${same ? '틀린 문제' : '유사문제'}</b> ${nameOf(e.id)}`, video: 1, quit: 1, quiet: 1, next: left ? '다음 유사문제' : '오답노트로' });
      if (!$('.note')) return null; if (r.quit) return null; if (r.ok) return r; q = null; same = false
    }
  };
  const similar = async (keys, exact) => {
    hush(); const h0 = location.hash; for (let j = 0; j < keys.length; j++) {
      const e = list().find(x => x.k === keys[j]); if (!e) continue;
      const r = await quiz(e, exact && e.t ? TALE.make(e.id, ...e.t) : null, keys.length - 1 - j); if (location.hash !== h0) return; if (!r) break;
      e.n = (e.n || 0) + 1; e.ok = 1; save(); badge()
    } if (location.hash === h0) V.note()
  };
  /* 미션 방과 도전 방에서 온 것은 같은 물음에 수와 그림만 바뀐 문제를 그 미션에서 푼다. 나머지는 여기서 바로 푼다 */
  const go1 = (e, p) => { store.pos[e.id] = { floor: 1, playN: 0, stars: 0, i: 0, seed: 0, tw: 0, own: false, note: e.k, ...p }; store.last = e.id; save(); location.hash = 'mission-' + e.id };
  const sim1 = e => { const m = e.m; if (!m || !/book|hard/.test(m.mode)) return similar([e.k]); e.n = (e.n || 0) + 1; go1(e, { sim: 1, mode: m.mode, tw: Math.max(m.own ? 0 : m.tw, store.tw[e.id] || 0) + e.n, seed: m.seed + 97 * e.n }) };
  const again = e => { if (e.t) return similar([e.k], true); const { mode, seed, floor, tw, own, i } = e.m; go1(e, { mode, seed, floor, tw, own, i }) };
  const MODE = { hint: '힌트 방', book: '미션 방', hard: '도전 방', play: '더 놀기' };
  const where = e => e.t ? '공주 구하기' : MODE[e.m.mode] + (e.m.of > 1 ? ` ${e.m.i + 1}번째 물음` : '');
  const row = e => `<li class="${e.ok ? 'ok' : ''}" data-k="${e.k}"><span class="nlk">${padlock(e.id.split('-')[1], e.ok)}</span><div class="nt"><h3>${nameOf(e.id)}<small>${where(e)}</small></h3><p>${e.q || '그림을 보고 푸는 문제'}</p></div><div class="na"><button type="button" class="btn sm" data-a="sim">${e.ok ? '유사문제 더 풀기' : '유사문제 풀기'}</button><button type="button" class="btn sm line" data-a="mv">개념 영상</button><button type="button" class="btn sm line" data-a="re">다시 풀기</button></div>${e.ok ? `<span class="nst" aria-label="다시 풀었어요">${stamp()}</span>` : ''}</li>`;
  V.note = () => {
    head(); const A = list(), O = open(), D = A.filter(e => e.ok);
    main.innerHTML = `<section class="note"><div class="nbk"><div class="nring" aria-hidden="true"></div><header>${pic('minus', O.length ? 'think' : 'joy')}<div><h1>오답노트</h1><p>${A.length ? O.length ? `다시 풀 문제가 ${O.length}개 있어요.` : '모두 다시 풀었어요. 정말 잘했어요!' : '아직 비어 있어요. 문제가 어려우면 「모르겠어요」를 눌러요. 개념 영상을 보거나 넘어가면 그 문제가 여기에 모여요.'}</p></div>${O.length > 1 ? '<button type="button" class="btn" id="nall">유사문제 이어 풀기</button>' : ''}</header>${O.length ? `<ol class="nls">${O.map(row).join('')}</ol>` : ''}${D.length ? `<h2>다시 푼 문제 ${D.length}개</h2><ol class="nls">${D.map(row).join('')}</ol>` : ''}${A.length ? '' : '<div class="acts"><a class="btn" href="#town">마을로 가기</a></div>'}</div></section>`;
    if ($('#nall')) $('#nall').onclick = () => { snd('tap'); similar(O.map(e => e.k)) };
    $$('.nls li').forEach(li => { const e = A.find(x => x.k === li.dataset.k); $$('[data-a]', li).forEach(b => b.onclick = () => { snd('tap'); b.dataset.a === 'sim' ? sim1(e) : b.dataset.a === 'mv' ? movie(e.id, '오답노트로 돌아가기') : again(e) }) });
    const s = NOTE.start; NOTE.start = null; if (s && A.some(e => e.k === s)) similar([s])
  };

  /* ---------- 처음부터 하기 ---------- */
  const played = k => k === 'tale' ? !!(store.tale && store.tale.on) : store.stamps.length + store.blue.length + store.gold.length + store.idea.length + Object.keys(store.pos).length > 0;
  const fresh = (k, then) => {
    sheetOver(`<h2>처음부터 다시 할까요?</h2><p>${k === 'tale' ? '지금 자리와 보석, 구한 친구가 처음으로 돌아가요. 미션마다 맞힌 기록과 오답노트는 남아 있어요.' : `모은 도장 ${store.stamps.length}개와 열쇠 ${store.blue.length + store.gold.length}개, 하던 문제가 모두 지워지고 자물쇠가 다시 잠겨요. 지운 것은 되돌릴 수 없어요. 오답노트와 공주 구하기는 남아 있어요.`}</p><p><button type="button" class="btn" id="fyes">처음부터 하기</button></p>`);
    $('#fyes').onclick = () => { snd('open'); if (k === 'tale') store.tale = null; else Object.assign(store, { stamps: [], blue: [], gold: [], idea: [], pos: {}, last: '', tw: {}, sd: {} }); save(); over.innerHTML = ''; then ? then() : go() }
  };
  return { sim1, add, solved, open, list, movie, similar, keyM, keyT, toast, badge, fresh, played, start: null }
})();
