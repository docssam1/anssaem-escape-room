/* 수와 연산 방의 풀이(어드바이저). HOW[미션][방]=[단계마다 말의 목록] 또는 (씨앗,번째,단계)=>말의 목록 */
(() => {
  /* 강물: 배의 속력 화살표(파랑)에 강물의 속력(주황)을 잇거나 뺀다. 한 칸 km/h의 길이는 k */
  const speed = async (h, { u, w, up }) => {
    const k = Math.min(12, 250 / (u + w)), x = up ? 334 : 66, s = up ? -1 : 1, e = x + s * u * k;
    await h.arrow([x, 214], [e, 214], { c: 'blue', w: 6 }); h.text((x + e) / 2, 206, `배 ${u}`, { c: 'blue', bg: 1, size: 19 });
    await h.wait(300);
    if (up) { await h.arrow([e, 230], [e + w * k, 230], { c: 'orange', w: 6 }); await h.text(e + w * k + 8, 236, `강물 ${w}`, { c: 'orange', bg: 1, size: 19, an: 'start' }) }
    else { await h.arrow([e + 3, 214], [e + w * k, 214], { c: 'orange', w: 6 }); await h.text(e + w * k / 2 + 6, 206, `강물 ${w}`, { c: 'orange', bg: 1, size: 19, an: 'start' }) }
    await h.wait(300); await h.text(200, 262, `${u}${up ? '－' : '＋'}${w}＝${up ? u - w : u + w}(km/h)`, { c: 'red', bg: 1, size: 26 })
  };
  const sec = (h, s) => h.fast ? 0 : s, H = hmT;
  /* 유람선의 왕복: 갈 때와 올 때를 따로. t는 분 */
  const trip = ({ u, w, D, a, b, who = '유람선' }) => [
    { t: '강물을 따라갈 때는 강물이 배를 밀어 주니까 두 속력을 더해요.', f: `따라갈 때: ${u}＋${w}＝${u + w}(km/h)`, ask: { q: '강물을 따라갈 때 배의 속력은 몇 km/h일까요?', a: u + w, u: 'km/h', tip: '강물이 밀어 주는 만큼 더해요.' }, go: (B, h) => speed(h, { u, w }) },
    { t: `이 속력으로 ${D} km를 가면 ${josa(H(a), '이', '가')} 걸려요.`, f: `갈 때: ${D}÷${u + w}＝${a % 60 ? `${H(a)}` : `${a / 60}(시간)`}`, go: (B, h) => { h.clear(); return B.r().race([{ t: [a, b] }], sec(h, 3), 0, a) } },
    { t: '돌아올 때는 강물을 거슬러 가니까 강물의 속력만큼 빼요.', f: `거슬러 갈 때: ${u}－${w}＝${u - w}(km/h)`, ask: { q: '강물을 거슬러 갈 때 배의 속력은 몇 km/h일까요?', a: u - w, u: 'km/h', tip: '강물이 밀어 내는 만큼 빼요.' }, go: (B, h) => speed(h, { u, w, up: 1 }) },
    { t: `이 속력으로 ${D} km를 돌아오면 ${josa(H(b), '이', '가')} 걸려요. ${josa(who, '은', '는')} 모두 ${H(a + b)} 걸렸어요.`, f: [`올 때: ${D}÷${u - w}＝${b % 60 ? `${H(b)}` : `${b / 60}(시간)`}`, `${who}: ${H(a)}＋${H(b)}＝${H(a + b)}`], go: (B, h) => { h.clear(); return B.r().race([{ t: [a, b] }], sec(h, 3 * Math.min(2.2, b / a)), a) } }
  ];
  /* 자전거의 왕복, 그리고 함께 출발 */
  const bike = ({ D, c, a, b, n1, n2 }) => {
    const m = 60 * D / c, k = 2 * m, first = a + b < k ? n1 : n2, d = Math.abs(k - a - b);
    return [
      { t: '자전거는 강물과 상관없이 갈 때와 올 때의 속력이 같아요. 걸린 시간을 두 배 하면 돼요.', f: [`자전거 한 번: ${D}÷${c} → ${H(m)}`, `자전거 왕복: ${H(m)}×2＝${H(k)}`], go: (B, h) => { h.clear(); return B.r().race([null, { t: [m, m] }], sec(h, 5)) } },
      { t: `이제 둘을 함께 출발시켜 봐요. ${josa(first, '이', '가')} ${d}분 먼저 도착해요.`, f: `${H(Math.max(k, a + b))}－${H(Math.min(k, a + b))}＝${d}분`, go: (B, h) => { h.clear(); return B.r().race([{ t: [a, b] }, { t: [m, m] }], sec(h, 7)) } }
    ]
  };
  const run = (legs, s, more = {}) => ({ ...more, go: (B, h) => { h.clear(); return B.r().race(legs, sec(h, s)) } });

  HOW['2-9'] = {
    idea: [
      [{ t: '강물을 따라갈 때는 강물이 배를 밀어 줘요. 그래서 빨라요.', f: '따라갈 때 → 빨라요', go: async (B, h) => { h.arrow([90, 214], [190, 214], { c: 'orange', w: 6 }); await B.r().race([{ t: [1, 2] }], sec(h, 2.4), 0, 1) } },
      { t: '돌아올 때는 강물이 배를 뒤로 밀어 내요. 그래서 느려요.', f: '거슬러 갈 때 → 느려요', go: async (B, h) => { h.clear(); h.arrow([210, 214], [310, 214], { c: 'orange', w: 6 }); await B.r().race([{ t: [1, 2] }], sec(h, 4.8), 1, 3) } }],
      [{ t: '배는 1시간에 10 km를 가고, 강물은 1시간에 2 km를 밀어 줘요. 두 속력을 더해요.', f: '10＋2＝12(km/h)', go: (B, h) => speed(h, { u: 10, w: 2 }) }, run([{ t: [1] }], 2.6, { t: '그래서 12 km/h로 강물을 따라 내려가요.' })],
      [{ t: '이번에는 강물이 배를 뒤로 밀어요. 배의 속력에서 강물의 속력을 빼요.', f: '10－2＝8(km/h)', go: (B, h) => speed(h, { u: 10, w: 2, up: 1 }) }, run([{ t: [1], back: 1 }], 3.8, { t: '그래서 8 km/h로 천천히 올라가요.' })],
      [{ t: '속력은 정해진 시간 동안 얼마나 갔는지를 나타내요.', f: '속력＝이동 거리÷걸린 시간' }, { t: '1시간 동안 간 거리는 km/h, 1초 동안 간 거리는 m/s로 나타내요.', f: ['km/h: 1시간 동안 간 거리', 'm/s: 1초 동안 간 거리'] }]
    ],
    hint: [
      [run([null], 0, { t: '속력은 이동 거리를 걸린 시간으로 나누어 구해요.', f: '속력＝이동 거리÷걸린 시간', go: null }), run([{ t: [25] }], 3.4, { t: '유건이는 25초 동안 100 m를 걸었어요. 100을 25로 나누면 1초에 4 m예요.', f: '100÷25＝4(m/s)', ask: { q: '1초 동안 몇 m를 걸은 셈일까요?', a: 4, u: 'm', tip: '100을 25로 나누어요.' } })],
      [{ t: '먼저 자동차가 1시간 동안 달린 모습이에요.', go: (B, h) => B.r().race([{ t: [180] }], sec(h, 2), 0, 60) }, { t: '3시간 동안 180 km를 달렸으니 1시간에는 60 km씩 달린 거예요.', f: '180÷3＝60(km/h)', ask: { q: '1시간에는 몇 km를 달린 셈일까요?', a: 60, u: 'km', tip: '180을 3으로 나누어요.' }, go: (B, h) => B.r().race([{ t: [180] }], sec(h, 4), 60) }],
      [{ t: '거리와 시간의 단위를 먼저 같게 맞춰요.', f: ['1.5 km＝1500 m', '4분 10초＝250초'], ask: { q: '4분 10초는 몇 초일까요?', a: 250, u: '초', tip: '1분은 60초예요. 60×4에 10을 더해요.' } },
      run([{ t: [1] }], 2.2, { t: '장애물달리기는 110 m를 22초에 달렸으니 1초에 5 m예요.', f: '장애물달리기: 110÷22＝5(m/s)', ask: { q: '장애물달리기에서는 1초에 몇 m를 달렸을까요?', a: 5, u: 'm', tip: '110을 22로 나누어요.' } }),
      run([{ t: [1] }], 1.9, { t: '1.5 km 달리기는 1500 m를 250초에 달렸으니 1초에 6 m예요. 이쪽이 더 빨라요.', f: ['1.5 km 달리기: 1500÷250＝6(m/s)', '5<6 → 1.5 km 달리기'], ask: { q: '1.5 km 달리기에서는 1초에 몇 m를 달렸을까요?', a: 6, u: 'm', tip: '1500을 250으로 나누어요.' } })],
      [{ t: '1시간에 90 km씩 가요. 1시간 뒤에는 이만큼 왔어요.', f: '1시간 → 90 km', go: (B, h) => B.r().race([{ t: [300] }], sec(h, 1.6), 0, 60) }, { t: '450 km 안에 90 km가 5번 들어가니까 5시간이 걸려요.', f: '450÷90＝5(시간)', ask: { q: '450 안에는 90이 몇 번 들어갈까요?', a: 5, u: '번' }, go: (B, h) => B.r().race([{ t: [300] }], sec(h, 4.4), 60) }]
    ],
    book: [[...trip({ u: 12, w: 4, D: 16, a: 60, b: 120 }), ...bike({ D: 16, c: 12, a: 60, b: 120, n1: '예은이', n2: '유준이' })]],
    hard: (s, i, q) => { const { p, m, l } = q.d, A = trip({ u: p.u, w: p.w, D: p.D, a: m[0], b: m[1] }); return l === 1 ? A : [...A, ...bike({ D: p.D, c: p.c, a: m[0], b: m[1], n1: '유람선', n2: '자전거' })] },
    play: (s, i, q) => {
      const { w, T, D, v, up, u } = q.d;
      return [{ t: `${D} km를 ${T}시간 만에 가려면 1시간에 ${v} km씩 가야 해요.`, f: `${D}÷${T}＝${v}(km/h)`, ask: { q: '1시간에 몇 km씩 가야 할까요?', a: v, u: 'km' } },
        { t: up ? '강물이 뒤로 밀어 내니까 배는 그만큼 더 빨라야 해요.' : '강물이 밀어 주니까 배는 그만큼 느려도 돼요.', f: `배의 속력: ${v}${up ? '＋' : '－'}${w}＝${u}(km/h)`, ask: { q: '배의 속력은 몇 km/h로 맞추면 될까요?', a: u, u: 'km/h' }, go: async (B, h) => { B.r().dial(u); await speed(h, { u, w, up }) } },
        { t: '이 속력으로 출발하면 시간에 딱 맞게 도착해요.', go: (B, h) => { h.clear(); return B.r().race([{ t: [T * 60], back: up }], sec(h, 4)) } }]
    }
  }
})();

/* 수와 연산 방 2-2 ~ 2-8, 2-10. 책 해설의 순서와 식을 따른다. go는 늘 판을 처음부터 그 모습으로 놓는다. */
(() => {
  const sum = a => a.reduce((x, y) => x + y, 0), join = a => a.join('＋'), J = (v, a, b) => josa(v, a, b);
  const ye = v => J(v, '이에요', '예요');
  const T = B => B.t(), ringK = (h, B, keys, c = 'red') => Promise.all(T(B).S.cells.filter(q => keys.includes(q.k)).map(q => h.ring(q.x + q.s / 2, q.y + q.s / 2, q.s / 2 - 1, { c, w: 3.4, ms: 260 })));
  const note = (h, x, y, t, o = {}) => h.text(x, y, t, { bg: 1, size: 21, ...o });
  /* 말 하나: 판을 놓는 함수를 앞에 두고 쓴다 */
  const say = (t, f, go, ask) => ({ t, ...(f ? { f } : {}), ...(go ? { go } : {}), ...(ask ? { ask } : {}) });
  const num = (q, a, u = '', tip) => ({ q, a, ...(u ? { u } : {}), ...(tip ? { tip } : {}) });
  const pick = (q, picks, a, tip) => ({ q, picks, a, ...(tip ? { tip } : {}) });

  /* ===== 2-2 숫자 카드 ===== */
  const C5 = [1, 2, 3, 4, 5];
  const D2 = C5.flatMap(a => C5.filter(b => b !== a).map(b => a * 10 + b));
  /* 카드 판을 놓고 list를 그 모습으로. step개씩 늘어나는 모습을 보여 준다 */
  const cards = (cfg, last) => async (B, h, list, from = 0, ms = 260) => {
    h.clear(); T(B).set(cards2(cfg.c, cfg.o));
    const show = n => { const x = list[n - 1]; T(B).fill(last(x, n), list.slice(0, n)) };
    if (!list.length) return T(B).fill(last(), []);
    if (from >= list.length) return show(list.length);
    for (let n = from + 1; n <= list.length; n++) { show(n); if (n < list.length) await h.wait(ms) }
  };
  const d = x => String(x).split('');
  const vals = x => { const [a, b, c] = d(x); return { a, b, ...(c ? { c } : {}) } };
  const two = cards({ c: C5, o: { judge: () => ({ ok: 0 }), list: { cols: 4, f: 17, y: 82 } } }, x => x ? vals(x) : {});
  const idea22 = [
    [say('십의 자리에 1을 놓아 두고, 일의 자리 카드만 바꾸어 볼게요.', '십의 자리: 1', async (B, h) => { await two(B, h, []); T(B).fill({ a: '1' }, []) }),
      say('일의 자리에는 1을 뺀 2, 3, 4, 5가 차례로 올 수 있어요.', '일의 자리: 2, 3, 4, 5', (B, h) => two(B, h, [12, 13, 14, 15], 0, 500)),
      say('십의 자리가 1인 두 자리 수를 모두 만들었어요.', '12, 13, 14, 15 → 4개', (B, h) => two(B, h, [12, 13, 14, 15], 4))],
    [say('카드는 어느 것이든 십의 자리에 놓을 수 있어요. 하나씩 놓아 볼게요.', '십의 자리: 1, 2, 3, 4, 5', async (B, h) => { await two(B, h, []); for (const v of C5) { T(B).fill({ a: String(v) }, []); await h.wait(420) } }, num('십의 자리에 올 수 있는 숫자는 몇 가지일까요?', 5, '가지', '카드가 모두 몇 장인지 세어 봐요.')),
      say('그래서 십의 자리에 올 수 있는 숫자는 5가지예요.', '십의 자리: 5가지', async (B, h) => { await two(B, h, []); T(B).fill({ a: '5' }, []) })],
    [say('십의 자리를 1로 정하면 일의 자리에는 남은 카드가 올 수 있어요.', '십의 자리가 1: 4개', (B, h) => two(B, h, D2.slice(0, 4), 0, 420), num('십의 자리가 1일 때 일의 자리에 올 수 있는 숫자는 몇 가지일까요?', 4, '가지', '1은 이미 십의 자리에 썼어요.')),
      say('십의 자리가 2, 3, 4, 5일 때도 똑같이 4개씩이에요.', '4개씩 5줄', (B, h) => two(B, h, D2, 4, 130)),
      say('십의 자리 5가지마다 일의 자리가 4가지라서 5×4＝20개예요.', '두 자리 수: 5×4＝20(개)', (B, h) => two(B, h, D2, D2.length), num('두 자리 수는 모두 몇 개일까요?', 20, '개', '4개씩 몇 줄인지 세어 봐요.'))],
    [say('3의 배수인지 보려면 각 자리 숫자를 더해요.', ['32: 3＋2＝5', '42: 4＋2＝6', '52: 5＋2＝7'], async (B, h) => { h.clear(); T(B).set(cards2(C5, { list: { cols: 3, f: 20, y: 92 }, judge: () => ({ ok: 0 }) })); for (const x of [32, 42, 52]) { T(B).fill(vals(x), []); await h.wait(650) } }, num('42의 각 자리 숫자를 더하면 얼마일까요?', 6, '', '4와 2를 더해요.')),
      say('합이 6이면 3의 배수라서 42가 3으로 나누어떨어져요.', '42÷3＝14', async (B, h) => { h.clear(); T(B).set(cards2(C5, { list: { cols: 1, f: 24, y: 92 }, judge: () => ({ ok: 0 }) })); T(B).fill(vals(42), ['42÷3＝14']) })],
    [say('끝 두 자리 수가 4의 배수인지 4로 나누어 보아요.', ['14÷4＝3…2', '34÷4＝8…2'], async (B, h) => { h.clear(); T(B).set(cards2(C5, { list: { cols: 3, f: 18, y: 92 }, judge: () => ({ ok: 0 }) })); T(B).fill(vals(14), ['14÷4＝3…2']); await h.wait(700); T(B).fill(vals(34), ['14÷4＝3…2', '34÷4＝8…2']) }),
      say('52는 나머지 없이 나누어떨어져요. 그래서 4로 나누어떨어지는 수는 52예요.', '52÷4＝13', async (B, h) => { h.clear(); T(B).set(cards2(C5, { list: { cols: 3, f: 18, y: 92 }, judge: () => ({ ok: 0 }) })); T(B).fill(vals(52), ['14÷4＝3…2', '34÷4＝8…2', '52÷4＝13']) }, num('52를 4로 나누면 몫은 얼마일까요?', 13, '', '4×10＝40이고 12가 남아요.'))]
  ];
  /* 힌트: 2, 3, 4, 5로 나누어떨어지는 수 */
  const E2 = [12, 32, 42, 52], F2 = [14, 24, 34, 54], EV = [12, 14, 24, 32, 34, 42, 52, 54], TH = [12, 21, 15, 51, 24, 42, 45, 54];
  const hint22 = [
    [say('2로 나누어떨어지는 수는 짝수예요. 그러니 일의 자리에는 2나 4가 와야 해요.', '일의 자리: 2 또는 4', async (B, h) => { await two(B, h, []); T(B).fill({ b: '2' }, []); await h.wait(700); T(B).fill({ b: '4' }, []) }),
      say('일의 자리가 2인 수를 십의 자리부터 차례로 만들어요.', '끝이 2: 12, 32, 42, 52', (B, h) => two(B, h, E2, 0, 450)),
      say('일의 자리가 4인 수도 만들면 모두 8개예요.', ['끝이 4: 14, 24, 34, 54', '짝수: 4＋4＝8(개)'], (B, h) => two(B, h, [...E2, ...F2], 4, 450), num('2로 나누어떨어지는 수는 모두 몇 개일까요?', 8, '개', '일의 자리가 4인 수도 세어 더해요.'))],
    [say('3으로 나누어떨어지려면 두 숫자의 합이 3의 배수여야 해요. 그런 짝을 찾아요.', '짝: (1,2) (1,5) (2,4) (4,5)', async (B, h) => { await two(B, h, []); for (const [a, b] of [[1, 2], [1, 5], [2, 4], [4, 5]]) { T(B).fill({ a: String(a), b: String(b) }, []); await h.wait(600) } }),
      say('짝 하나를 앞뒤로 바꾸면 두 수가 만들어져요.', '4짝×2개씩', (B, h) => two(B, h, TH, 0, 300), num('짝 하나로 만들 수 있는 두 자리 수는 몇 개일까요?', 2, '개', '1과 2로 12와 무엇을 만들 수 있나요?')),
      say('그래서 3으로 나누어떨어지는 수는 모두 8개예요.', '3의 배수: 4×2＝8(개)', (B, h) => two(B, h, TH, TH.length), num('짝이 4개이면 수는 모두 몇 개일까요?', 8, '개'))],
    [say('4의 배수는 짝수예요. 그래서 짝수를 하나씩 4로 나누어 보아요.', '짝수 8개를 4로 나누기', async (B, h) => { await two(B, h, []); for (const x of EV) { T(B).fill(vals(x), []); await h.wait(280) } }),
      say('나누어떨어지는 수만 남겨요.', ['12÷4＝3, 24÷4＝6', '32÷4＝8, 52÷4＝13'], (B, h) => two(B, h, [12, 24, 32, 52], 0, 550), num('24를 4로 나누면 몫은 얼마일까요?', 6, '')),
      say('나머지 14, 34, 42, 54는 나누어떨어지지 않아요. 그래서 4개예요.', '4의 배수: 4개', (B, h) => two(B, h, [12, 24, 32, 52], 4), num('4로 나누어떨어지는 수는 모두 몇 개일까요?', 4, '개'))],
    [say('5의 배수는 일의 자리가 0이나 5예요. 카드에는 0이 없어요.', '일의 자리: 5', async (B, h) => { await two(B, h, []); T(B).fill({ b: '5' }, []) }, num('카드 가운데 일의 자리에 올 수 있는 숫자는 무엇일까요?', 5, '', '0 카드는 없어요.')),
      say('십의 자리에는 남은 카드 1, 2, 3, 4를 차례로 놓아요. 모두 4개예요.', ['15, 25, 35, 45', '5의 배수: 4개'], (B, h) => two(B, h, [15, 25, 35, 45], 0, 500), num('5로 나누어떨어지는 수는 모두 몇 개일까요?', 4, '개', '십의 자리에 남은 카드가 몇 장인지 세어 봐요.'))]
  ];
  /* 미션: 나머지가 없는 나눗셈식을 십의 자리별로 */
  const DIV = D2.flatMap(x => C5.filter(y => !String(x).includes(y) && x % y === 0).map(y => `${x}÷${y}`));
  const upto = t => DIV.filter(q => +q[0] <= t);
  const divBoard = cards({ c: C5, o: { div: 1, judge: () => ({ ok: 0 }), list: { cols: 6, f: 15, y: 78 } } }, x => { if (!x) return {}; const [p, c] = x.split('÷'); return { a: p[0], b: p[1], c } });
  const dv = (t, from) => (B, h) => divBoard(B, h, upto(t), from ?? upto(t - 1).length, 280);
  const cnt = t => upto(t).length - upto(t - 1).length;
  const book22 = [[
    say(`두 자리 수의 십의 자리를 1부터 차례로 정해요. 십의 자리가 1이면 ${josa(upto(1).join(', '),'이에요','예요')}.`, `십의 자리 1: ${cnt(1)}개`, dv(1), num('십의 자리가 1인 나눗셈식은 몇 개일까요?', cnt(1), '개', '12, 13, 14, 15를 남은 카드로 나누어 봐요.')),
    say('십의 자리가 2인 경우예요. 1로 나누는 식도 빠뜨리지 않아요.', `십의 자리 2: ${cnt(2)}개`, dv(2), num('십의 자리가 2인 나눗셈식은 몇 개일까요?', cnt(2), '개', '21, 23, 24, 25를 차례로 봐요.')),
    say('십의 자리가 3과 4인 경우도 같은 방법으로 찾아요.', [`십의 자리 3: ${cnt(3)}개`, `십의 자리 4: ${cnt(4)}개`], (B, h) => divBoard(B, h, upto(4), upto(2).length, 220), num('십의 자리가 3인 나눗셈식은 몇 개일까요?', cnt(3), '개', '32, 34, 35를 봐요.')),
    say('십의 자리가 5인 경우가 가장 많아요.', `십의 자리 5: ${cnt(5)}개`, dv(5), num('십의 자리가 5인 나눗셈식은 몇 개일까요?', cnt(5), '개', '51, 52, 53, 54를 하나씩 나누어 봐요.')),
    say(`이제 모두 더해요. 나머지가 없는 나눗셈식은 ${DIV.length}개예요.`, `모두: ${join([1, 2, 3, 4, 5].map(cnt))}＝${DIV.length}(개)`, (B, h) => divBoard(B, h, DIV, DIV.length), num('나눗셈식은 모두 몇 개일까요?', DIV.length, '개', '줄마다 찾은 개수를 더해요.'))
  ]];
  /* 도전: 세 자리 수 */
  const RULE = { 2: '일의 자리가 짝수', 3: '자리 숫자 합이 3의 배수', 4: '끝 두 자리가 4의 배수', 5: '일의 자리가 0이나 5' };
  const hard22 = q => {
    const p = q.d.p, list = p.list, heads = p.c.filter(c => c), nums = x => list.filter(v => String(v)[0] === String(x));
    const board = (B, h, n, from) => { const cfg = cards2(p.c, { n: 3, judge: () => ({ ok: 0 }), list: { cols: 5, f: 17, y: 84 } }); h.clear(); T(B).set(cfg); return (async () => { if (from === undefined) from = n; for (let k = Math.min(from, n); k <= n; k++) { T(B).fill(k ? vals(list[k - 1]) : {}, list.slice(0, k)); if (k < n) await h.wait(380) } })() };
    const k = p.m[0], others = [2, 3, 4, 5].filter(x => !p.m.includes(x)), opts = [k, ...others].slice(0, 3).sort();
    const beats = [say(p.m.length > 1 ? `${J(p.m[0], '과', '와')} ${p.m[1]}의 배수 판정법을 둘 다 살펴요.` : `${k}의 배수 판정법을 떠올려요.`, p.m.flatMap(x => [`${x}의 배수`, RULE[x]]), (B, h) => board(B, h, 0), pick(`${k}의 배수는 무엇을 살펴보면 될까요?`, opts.map(x => RULE[x]), opts.indexOf(k)))];
    let done = 0;
    for (const c of heads) {
      const L = nums(c), n = done + L.length, from = done;
      beats.push(say(L.length ? `백의 자리에 ${J(c, '을', '를')} 놓고 조건에 맞는 수를 차례로 찾아요.` : `백의 자리에 ${J(c, '을', '를')} 놓으면 조건에 맞는 수가 없어요.`, L.length ? [`백의 자리 ${c}: ${L.length}개`] : `백의 자리 ${c}: 0개`, (B, h) => board(B, h, n, from), L.length ? num(`백의 자리가 ${c}인 수는 몇 개일까요?`, L.length, '개') : null));
      done = n;
    }
    const counts = heads.map(c => nums(c).length);
    beats.push(say(`모두 더하면 ${p.v}개예요.`, `모두: ${join(counts)}＝${p.v}(개)`, (B, h) => board(B, h, list.length), num('조건에 맞는 수는 모두 몇 개일까요?', p.v, '개', '백의 자리마다 찾은 개수를 더해요.')));
    return beats;
  };
  const play22 = q => {
    const { a, b, d: z, T: t, c } = q.d, x = a * 10 + b;
    const board = async (B, h, v) => { h.clear(); T(B).set({ bg: 'desk', cells: [{ x: 46, y: 86, s: 60, k: 'a' }, { x: 104, y: 86, s: 60, k: 'b' }, { x: 164, y: 86, s: 60, t: '÷' }, { x: 222, y: 86, s: 60, k: 'c' }, { x: 280, y: 93, s: 46, t: '＝' }, { x: 322, y: 86, s: 60, t }], chips: c.map(String), once: 1, cs: 58, cy: 222, check: () => true }); T(B).fill(v) };
    return [say(`몫이 ${J(t, '이', '가')} 되려면 두 자리 수가 나누는 수의 ${t}배여야 해요.`, c.map(v => `나누는 수 ${v}: ${v}×${t}＝${v * t}`), async (B, h) => { for (const v of c) { await board(B, h, { c: String(v) }); await h.wait(500) } }, num(`나누는 수가 ${z}이면 두 자리 수는 얼마여야 할까요?`, x, '', `${z}의 ${t}배를 구해요.`)),
      say(`그 수를 남은 카드 두 장으로 만들면 돼요. ${x}÷${z}＝${ye(t)}.`, `${x}÷${z}＝${t}`, (B, h) => board(B, h, { a: String(a), b: String(b), c: String(z) }))];
  };

  /* ===== 2-3 벌레 먹은 셈 ===== */
  const AT = ['일', '십', '백', '천', '만', '십만'];
  /* 칸을 채운 모습을 차례로 */
  const fillCells = async (B, h, v, add, ms = 420) => {
    const w = { ...v }; if (h.fast || !add.length) { add.forEach(([k, x]) => w[k] = x); T(B).fill(w); h.clear() } else for (const [k, x] of add) { w[k] = x; T(B).fill(w); h.clear(); await h.wait(ms) }
    await ringK(h, B, add.map(e => e[0]));
  };
  const fitting = row => { const n = row.length, o = []; for (let v = n > 1 ? 10 ** (n - 1) : 0; v < 10 ** n; v++) { const t = String(v); if (row.every(([c, b], i) => b || c === t[i])) o.push(v) } return o };
  const fits = (row, v) => { const t = String(v); return t.length === row.length && row.every(([c, b], i) => b || c === t[i]) };
  /* 조건을 하나씩 더해 가며 모든 경우에 같은 숫자가 되는 빈칸부터 정한다 */
  const bugSteps = p => {
    const R = p.rows.map(r => r.d), mul = p.op === '×', A = fitting(R[0]), Bs = fitting(R[1]), res = (a, b) => mul ? a * b : p.op === '＋' ? a + b : a - b;
    const nums = ([a, b]) => mul ? [a, b, a * (b % 10), a * Math.floor(b / 10), a * b] : [a, b, res(a, b)];
    let cand = A.flatMap(a => Bs.map(b => [a, b])); const stages = [];
    const dg = (v, pl) => Math.floor(v / 10 ** pl) % 10;
    if (mul) {
      const ones = (j, v) => { const [c, bl] = R[j][R[j].length - 1]; return bl || +c === v % 10 };
      stages.push(['일의 자리끼리의 곱부터 따져 보아요.', ([a, b]) => ones(2, a * (b % 10)) && ones(3, a * Math.floor(b / 10))]);
      stages.push(['곱하는 수의 일의 자리를 곱한 첫째 줄을 맞춰요.', ([a, b]) => fits(R[2], a * (b % 10))]);
      stages.push(['곱하는 수의 십의 자리를 곱한 둘째 줄까지 맞춰요.', ([a, b]) => fits(R[3], a * Math.floor(b / 10))]);
      stages.push(['두 줄을 더한 맨 아래 줄까지 맞춰요.', ([a, b]) => fits(R[4], a * b)]);
    } else {
      const L = R[2].length;
      for (let k = 0; k < L; k++) stages.push([`${AT[k]}의 자리까지 받아${p.op === '＋' ? '올림' : '내림'}을 살피며 맞춰요.`, ([a, b]) => { const v = res(a, b), m = 10 ** (k + 1); if (v < 0) return false; const s = String(v % m).padStart(k + 1, '0'); return R[2].every(([c, bl], i) => { const pl = L - 1 - i; return pl > k || bl || c === s[k - pl] }) && (k < L - 1 || fits(R[2], v)) }]);
    }
    const names = mul ? ['곱해지는 수', '곱하는 수', '첫째 줄', '둘째 줄', '곱'] : ['위의 수', '아래 수', '계산한 값'];
    const known = new Set, out = [];
    stages.forEach(([text, ok]) => {
      cand = cand.filter(ok); const add = [];
      const all = cand.map(nums);
      R.forEach((row, j) => { for (let i = row.length - 1; i >= 0; i--) { const [, bl] = row[i], k = j + '-' + i; if (!bl || known.has(k)) continue; const pl = row.length - 1 - i, v = dg(all[0][j], pl); if (all.every(n => dg(n[j], pl) === v)) { known.add(k); add.push({ k, v: String(v), name: `${names[j]}의 ${AT[pl]}의 자리` }) } } });
      for (let i = 0; i < add.length; i += 3) out.push({ text, add: add.slice(i, i + 3) });
    });
    if (out.length === 1) { const a = out[0].add, m = Math.ceil(a.length / 2); out.splice(0, 1, { text: out[0].text, add: a.slice(0, m) }, { text: out[0].text, add: a.slice(m) }) }
    while (out.length > 6) { const i = out.length - 2; out.splice(i, 2, { text: out[i + 1].text, add: [...out[i].add, ...out[i + 1].add] }) }
    return { out, n: nums(cand[0]) };
  };
  const bugBeats = (p, spec) => {
    const { out, n } = bugSteps(p), line = mul => mul ? `${n[0]}${p.op}${n[1]}＝${n[4]}` : `${n[0]}${p.op}${n[1]}＝${n[2]}`;
    const before = k => Object.fromEntries(out.slice(0, k).flatMap(o => o.add.map(e => [e.k, e.v])));
    const go = k => (B, h) => { T(B).set(spec()); return fillCells(B, h, before(k), out[k].add.map(e => [e.k, e.v])) };
    const beats = out.map((o, k) => say(`${o.text} 이 칸은 한 가지 숫자만 맞아요.`, o.add.map(e => `${e.name}: ${e.v}`), go(k), num(`${o.add[0].name} 빈칸에 들어갈 숫자는 무엇일까요?`, +o.add[0].v, '', '보이는 숫자와 맞춰 0부터 9까지 따져 봐요.')));
    beats.push(say('빈칸이 모두 채워졌어요. 식이 맞는지 확인해요.', line(p.op === '×'), (B, h) => { T(B).set(spec()); T(B).fill(before(out.length)); h.clear() }));
    return beats;
  };
  /* 책 58, 59쪽의 셈 603×68 */
  const BUG = () => [{ d: dg('603', '_ _') }, { d: dg('68', '_ ') }, { d: dg('4824', '_  _') }, { d: dg('3618', '__  '), s: 1 }, { d: dg('41004', '___ _') }];
  const bk = () => bugSpec(BUG(), { op: '×', opHole: 1, lines: [1, 3], more: { chips: null } });
  const BK1 = { op: '×' }, BKV = [['op', '×'], ['0-2', '3'], ['2-3', '4'], ['0-0', '6'], ['2-0', '4'], ['1-0', '6'], ['3-0', '3'], ['3-1', '6'], ['4-0', '4'], ['4-1', '1'], ['4-2', '0'], ['4-4', '4']];
  /* 책의 기호: 곱해지는 수 A0B, 곱하는 수의 십의 자리 D, 첫째 줄 E82F, 둘째 줄 GH18, 곱 IJK0L. C는 연산 기호 */
  const bkGo = (from, to) => (B, h) => { T(B).set(T0()); return fillCells(B, h, Object.fromEntries(BKV.slice(0, from)), BKV.slice(from, to), 380) };
  const T0 = () => bugSpec(BUG(), { op: '×', opHole: 1, lines: [1, 3], more: { check: () => true } });
  const idea23 = q => [
    [say('장부에서 벌레가 갉아 먹은 자리는 빈칸이 돼요.', '빈칸: 벌레 먹은 자리', async (B, h) => { h.clear(); T(B).set(bk()); await ringK(h, B, BKV.map(e => e[0])) }),
      say('위아래 수의 관계를 살피면 사라진 숫자를 알 수 있어요. 이런 셈을 벌레 먹은 셈이라고 해요.', '숫자나 기호가 안 보이는 식', async (B, h) => { h.clear(); T(B).set(bk()); await ringK(h, B, ['0-1', '2-1', '2-2', '3-2', '3-3', '4-3']) })],
    (() => { const p = q.d && q.d.p; if (!p) return null; const { out, n } = bugSteps(p), sp = () => bugSpec(p.rows, { op: p.op, lines: p.lines, u: 48 }), before = k => Object.fromEntries(out.slice(0, k).flatMap(o => o.add.map(e => [e.k, e.v])));
      const half = Math.ceil(out.length / 2), part = (a, b, t, ask) => say(t, out.slice(a, b).flatMap(o => o.add.map(e => `${e.name}: ${e.v}`)), (B, h) => { T(B).set(sp()); return fillCells(B, h, before(a), out.slice(a, b).flatMap(o => o.add.map(e => [e.k, e.v]))) }, ask);
      return [part(0, half, '일의 자리부터 받아올림이나 받아내림을 살펴 숫자를 채워요.', num(`${out[0].add[0].name} 빈칸에 들어갈 숫자는 무엇일까요?`, +out[0].add[0].v)), part(half, out.length, '윗자리도 같은 방법으로 채워요.'), say('빈칸을 모두 채웠어요. 식이 맞는지 확인해요.', `${n[0]}${p.op}${n[1]}＝${n[2]}`, (B, h) => { T(B).set(sp()); T(B).fill(before(out.length)); h.clear() })] })(),
    [say('아무 빈칸이나 고르면 여러 숫자가 들어갈 수 있어 막혀요.', '먼저 할 일: 빈칸 살펴보기', async (B, h) => { h.clear(); T(B).set(bk()); await ringK(h, B, ['0-0', '1-0', '4-0'], 'blue') }),
      say('한 가지로 정해지는 빈칸부터 찾는 거예요. 어떤 빈칸의 숫자부터 먼저 구해야 하는지 찾기가 가장 중요해요.', '어떤 빈칸을 먼저? → 순서 찾기', async (B, h) => { h.clear(); T(B).set(bk()); await ringK(h, B, ['op', '0-2', '2-3']) })]
  ];
  const Q1 = () => bugSpec([{ d: dg('74', ' A') }, { d: dg('25') }, { d: dg('370', '  B') }, { d: dg('148', ' C '), s: 1 }, { d: dg('1850', 'DEFG') }], { op: '×', lines: [1, 3] });
  const Q1V = [['0-1', '4'], ['2-2', '0'], ['3-1', '4'], ['4-0', '1'], ['4-1', '8'], ['4-2', '5'], ['4-3', '0']];
  const q1 = (a, b) => (B, h) => { T(B).set({ ...Q1(), check: () => true }); return fillCells(B, h, Object.fromEntries(Q1V.slice(0, a)), Q1V.slice(a, b), 380) };
  const DV = [['F', '6'], ['B', '1'], ['A', '6'], ['C', '6'], ['E', '8'], ['D', '7']];
  const dv2 = (a, b) => (B, h) => { T(B).set({ bg: 'note', look: 'hole', bug: [20, 146], cells: DIVI.cells, svg: DIVI.svg, chips: D10, cs: 38, cy: 232, re: 1, tone: () => 'blue', check: () => true }); return fillCells(B, h, Object.fromEntries(DV.slice(0, a)), DV.slice(a, b), 520) };
  const hint23 = [
    [say('첫째 줄을 보면 7□에 5를 곱해 37□가 돼요. 일의 자리에서 20이 올라와야 해서 빈칸 A는 4나 5예요.', ['7×5＝35, 35＋2＝37', '그래서 A는 4 또는 5'], async (B, h) => { await q1(0, 0)(B, h); await ringK(h, B, ['0-1']) }, num('5를 곱해 20이 올라오는 A 가운데 작은 숫자는 무엇일까요?', 4, '', '5×3＝15는 20이 안 돼요.')),
      say('둘째 줄의 일의 자리가 8이 되려면 A는 4예요. 그러면 C와 B도 정해져요.', ['74×2＝148 → C＝4', '74×5＝370 → B＝0'], q1(0, 3), num('74×2를 계산하면 얼마일까요?', 148)),
      say('두 줄을 자리에 맞추어 더하면 답이 나와요.', '370＋1480＝1850', q1(3, 7), num('370과 1480을 더하면 얼마일까요?', 1850))],
    [say('일의 자리 6은 그대로 내려 쓰니 F는 6이에요. 3×BC가 4□이므로 B는 1이에요.', ['내려 쓴 수: F＝6', '3×1C＝4E → B＝1'], dv2(0, 2), num('BC에 3을 곱해 40대가 되려면 B는 무엇일까요?', 1, '', 'B가 2이면 3×2C는 60이 넘어요.')),
      say('A×1C가 9F, 곧 96이에요. 16×6＝96이라서 A와 C는 6이에요.', ['16×6＝96 → A＝6, C＝6'], dv2(2, 4), num('A×1C＝96을 만족하는 A는 무엇일까요?', 6, '', '1C는 14, 15, 16 가운데 하나예요.')),
      say('3×16＝48이라 E는 8이고, 48에 9를 더하면 57이라 D는 7이에요.', ['3×16＝48 → E＝8', '48＋9＝57 → D＝7', '576÷16＝36'], dv2(4, 6), num('빼서 9가 남으려면 D는 무엇일까요?', 7, '', '5D에서 48을 빼면 9예요.'))]
  ];
  const book23 = [[
    say('먼저 연산 기호예요. 세 자리 수와 두 자리 수로 다섯 자리 수가 나오려면 곱해야 해요.', '연산 기호: ×', bkGo(0, 1), pick('세 자리 수와 두 자리 수로 다섯 자리 수를 만드는 계산은?', ['＋', '－', '×', '÷'], 2, '더하면 네 자리까지밖에 안 돼요.')),
    say('첫째 줄의 십의 자리 2를 보아요. 0×8은 0이니 일의 자리에서 올라온 수가 2예요.', ['8×3＝24 → 올림 2', '곱해지는 수의 일의 자리: 3', '첫째 줄의 일의 자리: 4'], bkGo(1, 3), num('8과 곱해 2가 올라오는 곱해지는 수의 일의 자리는?', 3, '', '8의 단에서 20부터 29 사이를 찾아요.')),
    say('다음은 곱해지는 수의 백의 자리와 8의 곱이에요. 끝자리가 8이고 두 자리 수가 돼야 해요.', ['6×8＝48', '곱해지는 수의 백의 자리: 6', '첫째 줄의 맨 앞: 4'], bkGo(3, 5), num('8을 곱해 끝이 8인 두 자리 수가 되는 숫자는?', 6, '', '1×8＝8은 한 자리예요.')),
    say('둘째 줄은 603에 곱하는 수의 십의 자리를 곱한 값이에요. 끝자리가 8이 돼야 해요.', ['6×3＝18', '곱하는 수의 십의 자리: 6'], bkGo(5, 6), num('3과 곱해 끝자리가 8이 되는 숫자는 무엇일까요?', 6, '', '3×2＝6, 3×4＝12, 3×6＝18이에요.')),
    say('십의 자리를 알았으니 603에 곱하면 둘째 줄이 나와요.', '둘째 줄: 603×6＝3618', bkGo(6, 8), num('603×6은 얼마일까요?', 3618)),
    say('두 줄을 자리에 맞추어 더해요. 둘째 줄은 한 칸 왼쪽이라 36180이에요.', '4824＋36180＝41004', bkGo(8, 12), num('4824와 36180을 더하면 얼마일까요?', 41004)),
    say('빈칸의 숫자와 ×를 모두 써서 가장 작은 수를 만들어요. 0이 있으니 나머지를 모두 곱하면 0이 돼요.', ['6364436414×0＝0', '가장 작은 수: 0'], async (B, h) => { await bkGo(12, 12)(B, h); await ringK(h, B, ['4-2'], 'orange') }, num('빈칸의 숫자와 ×로 만들 수 있는 가장 작은 수는?', 0, '', '어떤 수에 0을 곱하면 얼마일까요?'))
  ]];
  const hard23 = q => bugBeats(q.d.p, () => ({ ...bugSpec(q.d.p.rows, { op: q.d.p.op, lines: q.d.p.lines }), check: () => true }));
  const play23 = q => { const p = q.d.p, l = p.rows.length > 3, sp = () => ({ ...bugSpec(p.rows, { op: p.op, lines: p.lines, u: l ? 40 : 48 }), check: () => true }), b = bugBeats(p, sp); if (b.length <= 4) return b; const out = b.slice(0, -1), m = Math.ceil(out.length / 3); const merged = []; for (let i = 0; i < out.length; i += m) { const g = out.slice(i, i + m); merged.push({ t: g[0].t, f: g.flatMap(x => x.f), ask: g[0].ask, go: async (B, h) => { await g[g.length - 1].go(B, h) } }) } return [...merged, b[b.length - 1]] };

  /* ===== 2-4 복면산 ===== */
  const SEND = { S: 9, E: 5, N: 6, D: 7, M: 1, O: 0, R: 8, Y: 2 };
  const send = () => ({ ...maskSpec(['SEND', 'MORE', 'MONEY'], SEND, { more: { chips: null, ban: null }, col: { u: 58, h: 200, y: 42 } }), check: () => true });
  const letters = async (B, h, spec, v, add, ms = 450) => {
    T(B).set(spec()); const w = { ...v };
    if (h.fast || !add.length) { add.forEach(([k, x]) => w[k] = x); T(B).fill(w); h.clear() } else for (const [k, x] of add) { w[k] = x; T(B).fill(w); h.clear(); await h.wait(ms) }
    await ringK(h, B, add.map(e => e[0]), 'yellow');
  };
  const SE = k => Object.entries(SEND).filter(([c]) => k.includes(c)).map(([c, v]) => [c, String(v)]);
  const sv = (got, add) => (B, h) => letters(B, h, send, Object.fromEntries(SE(got)), SE(add));
  const nine = () => { const c = colSpec([['999'], ['99'], ['1098']].map(([t]) => ({ d: [...t].map(x => [x]) })), { op: '＋', u: 50, h: 200, y: 40 }); return { bg: 'desk', cells: c.cells, svg: c.svg, check: () => true } };
  const nineGo = n => async (B, h) => { h.clear(); const s = nine(); T(B).set({ ...s, cells: s.cells.filter(x => n > 2 || x.y < 40 + 2 * 50 - 5) }); if (n > 2) { const q = s.cells.filter(x => String(x.t) === '1').pop(); if (q) await h.ring(q.x + q.s / 2, q.y + q.s / 2, q.s / 2 - 3, { c: 'red', w: 3.4 }) } };
  const flower = () => ({ ...rowMask([['꽃', '＋', '꽃', '＋', '꽃', '＝', '벚', '꽃']], { 꽃: 5, 벚: 1 }, { s: 48, y: 84 }), check: () => true });
  const water = () => ({ ...rowMask([['물', '×', '물', '＝', '한', '강'], ['물', '×', '물', '×', '물', '＝', '강', '물']], { 물: 4, 한: 1, 강: 6 }, { s: 48, y: 50 }), check: () => true });
  const set2 = (spec, v) => (B, h) => { h.clear(); T(B).set(spec()); T(B).fill(v) };
  const idea24 = [
    [say('더하기의 결과가 다섯 자리예요. 맨 앞의 M은 받아올림으로 생긴 1이에요.', '맨 앞 글자: M＝1', sv('', 'M'), num('두 네 자리 수를 더해 생긴 맨 앞의 M은 얼마일까요?', 1)),
      say('천의 자리에서 만의 자리로 올라가려면 S는 9이고 O는 0이에요.', 'S＝9, O＝0', sv('M', 'SO')),
      say('나머지도 자리마다 맞추어 벗기면 식이 완성돼요.', '9567＋1085＝10652', sv('MSO', 'ENDRY'))],
    [say('같은 글자에는 같은 숫자가 들어가요. E 두 칸은 모두 5예요.', '같은 글자 → 같은 숫자', async (B, h) => { await letters(B, h, send, Object.fromEntries(SE('SENDMORY')), []); await ringK(h, B, ['E']) }),
      say('다른 글자에는 다른 숫자가 들어가요. 그래서 다른 문자에 같은 숫자가 들어가도 된다는 말은 규칙이 아니에요.', ['다른 글자 → 다른 숫자', '맨 앞 글자는 0이 아니에요'], async (B, h) => { await letters(B, h, send, Object.fromEntries(SE('SENDMORY')), []); await ringK(h, B, ['S', 'M'], 'blue') })],
    [say('세 자리 수와 두 자리 수를 가장 크게 잡아 볼게요.', '가장 큰 수: 999, 99', nineGo(1)),
      say('가장 크게 더해도 1098이에요.', '999＋99＝1098', nineGo(3), num('999와 99를 더하면 얼마일까요?', 1098)),
      say('1098보다 클 수 없으니 천의 자리 숫자는 1이에요.', '천의 자리: 1', nineGo(3))]
  ];
  const hint24 = [
    [say('꽃을 세 번 더한 일의 자리가 다시 꽃이어야 해요. 1부터 차례로 넣어 볼게요.', ['1＋1＋1＝3', '2＋2＋2＝6', '3＋3＋3＝9', '4＋4＋4＝12'], async (B, h) => { h.clear(); T(B).set(flower()); for (const v of [1, 2, 3, 4]) { T(B).fill({ 꽃: String(v) }); await h.wait(620) } }, num('4＋4＋4의 일의 자리 숫자는 무엇일까요?', 2)),
      say('5를 넣으면 15라서 일의 자리가 다시 5예요. 그래서 꽃은 5, 벚은 1이에요.', '5＋5＋5＝15', set2(flower, { 꽃: '5', 벚: '1' }), num('세 번 더해도 일의 자리가 그대로인 1~9의 수 꽃은?', 5, '', '5부터 넣어 봐요.'))],
    [say('두 번 곱한 값과 세 번 곱한 값이 모두 두 자리인 수를 찾아요. 1, 2, 3은 너무 작아요.', ['2×2×2＝8', '3×3＝9'], async (B, h) => { h.clear(); T(B).set(water()); for (const v of [2, 3]) { T(B).fill({ 물: String(v) }); await h.wait(700) } }),
      say('5부터는 세 번 곱하면 세 자리가 돼요.', '5×5×5＝125', set2(water, { 물: '5' }), num('5×5×5는 얼마일까요?', 125)),
      say('남는 수는 4뿐이에요. 4를 넣으면 두 식이 모두 맞아요.', ['4×4＝16', '4×4×4＝64'], set2(water, { 물: '4', 한: '1', 강: '6' }), num('두 자리 수가 두 번 나오는 물의 숫자는 무엇일까요?', 4, '', '4×4와 4×4×4를 계산해 봐요.'))]
  ];
  /* 책 63쪽 AB3＋7C＝DED5 */
  const ABV = [['D', '1'], ['A', '9'], ['E', '0'], ['B', '4'], ['C', '2']];
  const ab = () => ({ ...maskSpec(['AB3', '7C', 'DED5'], { A: 9, B: 4, C: 2, D: 1, E: 0 }, { col: { u: 58, h: 200, y: 14 } }), check: () => true });
  const abGo = (a, b) => (B, h) => letters(B, h, ab, Object.fromEntries(ABV.slice(0, a)), ABV.slice(a, b));
  const book24 = [[
    say('세 자리 수와 두 자리 수를 더해 네 자리 수가 되면 천의 자리는 1이에요.', '천의 자리: D＝1', abGo(0, 1), num('D에 들어갈 숫자는 무엇일까요?', 1, '', '999＋99는 1098이에요.')),
    say('천의 자리가 생기려면 백의 자리에서 받아올려야 해요. 그래서 A는 9, E는 0이에요.', ['백의 자리: A＝9', 'E＝0'], abGo(1, 3), num('A에 들어갈 숫자는 무엇일까요?', 9, '', 'A에 올라온 1을 더해 10이 되어야 해요.')),
    say('일의 자리에서 받아올리면 B가 3이 되는데, 3은 이미 보이는 숫자예요. 그래서 B는 4, C는 2예요.', ['4＋7＝11 → B＝4', '3＋2＝5 → C＝2'], abGo(3, 5), num('B에 들어갈 숫자는 무엇일까요?', 4, '', '십의 자리 합의 일의 자리가 1이 되어야 해요.')),
    say('다섯 알파벳의 숫자를 모두 더해요.', '9＋4＋2＋1＋0＝16', abGo(5, 5), num('A, B, C, D, E의 숫자를 모두 더하면?', 16))
  ]];
  /* 새 복면산: 자리를 하나씩 늘려 가며 모든 경우에 같은 글자부터 벗긴다 */
  const maskSteps = p => {
    const [x, y, z] = p.w, L = [...new Set(p.w.join('').replace(/\d/g, ''))], used = new Set(p.w.join('').replace(/\D/g, '')), first = new Set(p.w.map(w => w[0])), free = [...'0123456789'].filter(v => !used.has(v));
    let cand = []; const m = {}, go = i => { if (i === L.length) return cand.push({ ...m }); for (const v of free) if (!Object.values(m).includes(v) && !(v === '0' && first.has(L[i]))) { m[L[i]] = v; go(i + 1); delete m[L[i]] } }; go(0);
    const val = (w, mm) => +[...w].map(c => mm[c] ?? c).join('');
    const stages = [];
    if (z.length > Math.max(x.length, y.length) && /\D/.test(z[0])) stages.push(['자릿수가 늘었으니 맨 앞 글자부터 살펴요. 받아올려 생긴 자리는 1이에요.', mm => mm[z[0]] === '1']);
    for (let k = 0; k < z.length; k++) stages.push([`${AT[k]}의 자리까지 맞는 숫자만 남겨요.`, mm => (val(x, mm) + val(y, mm)) % 10 ** (k + 1) === val(z, mm) % 10 ** (k + 1)]);
    stages.push(['식 전체가 맞는 것만 남겨요.', mm => val(x, mm) + val(y, mm) === val(z, mm)]);
    const known = new Set, out = [];
    for (const [text, ok] of stages) {
      cand = cand.filter(ok);
      const add = L.filter(c => !known.has(c) && cand.every(mm => mm[c] === cand[0][c])).map(c => { known.add(c); return [c, cand[0][c]] });
      for (let i = 0; i < add.length; i += 2) out.push({ text, add: add.slice(i, i + 2) });
    }
    return { out, v: cand[0], N: p.w.map(w => val(w, cand[0])) };
  };
  const merge = (out, n) => { out = out.slice(); if (out.length === 1 && out[0].add.length > 1) out = [{ text: out[0].text, add: out[0].add.slice(0, 1) }, { text: out[0].text, add: out[0].add.slice(1) }]; while (out.length > n) { let i = 0; for (let j = 1; j < out.length - 1; j++) if (out[j].add.length + out[j + 1].add.length < out[i].add.length + out[i + 1].add.length) i = j; out.splice(i, 2, { text: out[i + 1].text, add: [...out[i].add, ...out[i + 1].add] }) } return out };
  const maskBeats = (p, max, o) => {
    const M = maskSteps(p), out = merge(M.out, max), spec = () => ({ ...maskSpec(p.w, p.m, { col: o }), check: () => true });
    const before = k => Object.fromEntries(out.slice(0, k).flatMap(s => s.add));
    return { M, out, before, spec, beats: out.map((s, k) => say(s.text, s.add.map(([c, v]) => `글자 ${c}＝${v}`), (B, h) => letters(B, h, spec, before(k), s.add), num(`글자 ${s.add[0][0]}에 들어갈 숫자는 무엇일까요?`, +s.add[0][1], '', '보이는 숫자는 글자에 들어가지 않아요.'))) };
  };
  const hard24 = q => {
    const p = q.d.p, { M, out, before, spec, beats } = maskBeats(p, 5, { u: 56, h: 200, y: 14 }), ds = Object.entries(p.m).sort().map(e => e[1]);
    return [...beats, say(`글자의 숫자를 모두 더해요. 식은 ${M.N[0]}＋${M.N[1]}＝${ye(M.N[2])}.`, [`${M.N[0]}＋${M.N[1]}＝${M.N[2]}`, `${join(ds)}＝${p.v}`], (B, h) => letters(B, h, spec, before(out.length), []), num('글자에 알맞은 숫자를 모두 더하면 얼마일까요?', p.v))];
  };
  const play24 = q => {
    const p = q.d.p, { M, out, before, spec, beats } = maskBeats(p, 3, { u: 58, h: 200, y: 14 });
    return [...beats, say('복면을 모두 벗겼어요. 식이 맞는지 확인해요.', `${M.N[0]}＋${M.N[1]}＝${M.N[2]}`, (B, h) => letters(B, h, spec, before(out.length), []))];
  };

  /* ===== 2-5 연속수 ===== */
  const ten = (first = 1) => ({ nums: span2(first, first + 9), cols: 10, s: 38, x: 10, y: 62, arc: 1, sum: 2 * first + 9, no: () => '' });
  const P = B => B.p(), pairsOf = (a, n) => Array.from({ length: n }, (_, i) => [a[i], a[a.length - 1 - i]]);
  const pg = (spec, list, from = 0, mark, ms = 420) => async (B, h) => { h.clear(); P(B).set(spec); for (let k = Math.min(from, list.length); k <= list.length; k++) { P(B).pairs(list.slice(0, k), k === list.length ? mark : null); if (k < list.length) await h.wait(ms) } };
  const all10 = a => pairsOf(span2(a, a + 9), 5);
  const S = B => B.s();
  /* 수 띠를 a0에서 a까지 밀고 고른 수를 짚는다 */
  const strip = (n, a, pick = [], lab = '', from = a) => async (B, h) => { h.clear(); S(B).set({ n, a: from }); const st = Math.sign(a - from), gap = Math.abs(a - from); if (st && !h.fast) for (let i = 1; i <= 6; i++) { S(B).view(from + st * Math.round(gap * i / 6), [], ''); await h.wait(110) } S(B).view(a, pick, lab) };
  const count = (n, a, L, lab, ms = 260) => async (B, h) => { h.clear(); S(B).set({ n, a }); for (let k = h.fast ? L.length : 1; k <= L.length; k++) { S(B).view(a, L.slice(0, k), typeof lab === 'function' ? lab(k) : lab); if (k < L.length) await h.wait(ms) } };
  const idea25 = [
    [say('양쪽 끝에서 하나씩 짝지어 볼게요.', '짝: 1과 10, 2와 9, 3과 8, 4와 7', pg(ten(), all10(1).slice(0, 4), 0)),
      say('마지막에 남는 두 수가 가운데 수예요.', ['(10＋1)÷2＝5.5', '중간수: 5와 6'], pg(ten(), all10(1), 4), pick('양쪽에서 네 짝을 지으면 남는 두 수는 무엇일까요?', ['4와 5', '5와 6', '6과 7'], 1))],
    [say('1과 10을 짝지으면 11이에요. 2와 9도 11이에요.', '1＋10＝11, 2＋9＝11', pg(ten(), all10(1).slice(0, 2))),
      say('나머지도 끝에서부터 짝지으면 합이 모두 11이에요.', ['3＋8＝11, 4＋7＝11', '5＋6＝11 → 5쌍'], pg(ten(), all10(1), 2), num('3과 짝지어 합이 11이 되는 수는 무엇일까요?', 8))],
    [say('합이 11인 짝을 모두 만들어요.', '짝: 10÷2＝5(쌍)', pg(ten(), all10(1), 0, null, 300), num('합이 11인 짝은 모두 몇 쌍일까요?', 5, '쌍')),
      say('11이 5번 있는 것과 같아요.', '합: 11×5＝55', pg(ten(), all10(1), 5), num('11이 5개이면 모두 얼마일까요?', 55))],
    [say('11과 20부터 짝지어요. 짝마다 합이 31이에요.', '11＋20＝31', pg(ten(11), all10(11), 0, null, 300), num('11과 20을 더하면 얼마일까요?', 31)),
      say('31이 5쌍이니 곱하면 돼요.', '31×5＝155', pg(ten(11), all10(11), 5), num('31이 5개이면 모두 얼마일까요?', 155))]
  ];
  const nine5 = { nums: span2(11, 19), cols: 9, s: 42, x: 11, y: 50, arc: 1, sum: 30, no: () => '' };
  const p45 = [[22, 23], [14, 15, 16], [7, 8, 9, 10, 11], [5, 6, 7, 8, 9, 10], [1, 2, 3, 4, 5, 6, 7, 8, 9]];
  const sp45 = (rows, last) => (B, h) => { h.clear(); T(B).set({ ...spec45(), check: () => true }); const v = {}; [0, 1, 2, 4].forEach(j => rows.includes(j) && p45[j].forEach((x, i) => v['r' + j + i] = String(x))); T(B).fill(v); return last ? ringK(h, B, last, 'orange') : 0 };
  const hint25 = [
    [say('1부터 10까지를 보면 홀수는 하나 걸러 하나씩 있어요.', '1~10의 홀수: 5개', count(10, 1, [1, 3, 5, 7, 9], k => `홀수 <b>${k}</b>개`), num('1부터 10까지의 수에서 홀수는 몇 개일까요?', 5, '개')),
      say('99는 1에 2를 49번 더한 수예요.', '1＋2×49＝99', async (B, h) => { await strip(10, 91, [91, 93, 95, 97, 99], '1에 2씩 더하면 99', 1)(B, h) }),
      say('맨 처음의 1까지 세면 50개예요.', '홀수: 49＋1＝50(개)', strip(10, 91, [99], '49번 더하고 1까지 <b>50</b>개'), num('1부터 100까지의 홀수는 모두 몇 개일까요?', 50, '개', '49번 더한 수들에 처음의 1을 더해요.'))],
    [say('가운데 수를 중심으로 양쪽의 수를 짝지어요. 그러면 가운데 수가 두 개씩 있는 것과 같아요.', ['11＋19＝30＝15×2', '12＋18＝30＝15×2'], pg(nine5, pairsOf(span2(11, 19), 4), 0, 15), num('11부터 19까지의 가운데 수는 무엇일까요?', 15)),
      say('가운데 수가 모두 9개 있는 것과 같아요.', '합: 15×9＝135', pg(nine5, pairsOf(span2(11, 19), 4), 4, 15), num('15가 9개이면 모두 얼마일까요?', 135))],
    [say('두 수로 나누면 가운데 양쪽의 22와 23이에요.', '22＋23＝45', sp45([0]), num('45를 연속하는 두 수의 합으로 나타낼 때 작은 수는?', 22, '', '45의 반은 22.5예요.')),
      say('세 수, 다섯 수일 때는 45를 개수로 나눈 수가 가운데 수예요.', ['45÷3＝15 → 14＋15＋16', '45÷5＝9 → 7＋8＋9＋10＋11'], sp45([0, 1, 2], ['r11', 'r22']), num('45를 3개의 연속수로 나타낼 때 가운데 수는?', 15)),
      say('아홉 개일 때도 가운데 수는 45÷9＝5예요. 1부터 9까지가 돼요.', ['45÷9＝5', '1부터 9까지 더하면 45'], sp45([0, 1, 2, 4], ['r44']), num('45를 9개의 연속수로 나타낼 때 가운데 수는?', 5))]
  ];
  const book25 = [[
    say('10개의 연속수에는 짝수와 홀수가 번갈아 나와요.', '10개 중 짝수: 10÷2＝5(개)', count(10, 1, [2, 4, 6, 8, 10], k => `짝수 <b>${k}</b>개`), num('10개의 연속수에는 짝수가 몇 개 있을까요?', 5, '개')),
    say('다섯 짝수의 합이 250이니 가운데 짝수는 50이에요.', '250÷5＝50', strip(10, 45, [46, 48, 50, 52, 54], '짝수 다섯 개', 1), num('합이 250인 다섯 짝수의 가운데 수는 무엇일까요?', 50, '', '250을 5로 나누어요.')),
    say('먼저 첫 번째 수가 홀수 45라고 해 봐요. 3의 배수를 더하면 153이 아니에요.', '45＋48＋51＋54＝198', strip(10, 45, [45, 48, 51, 54], '3의 배수'), num('45부터 54까지에서 3의 배수의 합은 얼마일까요?', 198)),
    say('이번에는 첫 번째 수가 짝수 46이라고 해요. 이때 3의 배수의 합은 153이 돼요.', '48＋51＋54＝153', strip(10, 46, [48, 51, 54], '3의 배수', 45), num('46부터 55까지에서 3의 배수는 몇 개일까요?', 3, '개')),
    say('그래서 46부터 55까지이고, 가장 큰 수는 55예요.', '46＋9＝55', strip(10, 46, [55], '가장 큰 수'), num('46부터 10개의 연속수 가운데 가장 큰 수는?', 55))
  ]];
  const hard25 = q => {
    const p = q.d.p, hf = p.n / 2, m = p.P / hf, o = p.odd ? '홀수' : '짝수', x = m - hf + 1, evens = Array.from({ length: hf }, (_, i) => x + 2 * i);
    const mul = a => span2(a, a + p.n - 1).filter(v => v % p.k === 0), cs = [x - 1, x].sort((a, b) => (a === p.a) - (b === p.a));
    const look = a => (B, h) => strip(p.n, a, mul(a), `${p.k}의 배수`)(B, h);
    const tryB = (a, i) => { const L = mul(a), s = sum(L), ok = s === p.K; return say(`첫 번째 수가 ${a}이라고 ${i ? '다시 ' : ''}해 봐요. ${p.k}의 배수의 합은 ${ye(s)}.`, `${join(L)}＝${s}`, look(a), num(`${a}부터 ${p.n}개에서 ${p.k}의 배수는 몇 개일까요?`, L.length, '개')) };
    return [say(`${p.n}개의 연속수에는 짝수와 홀수가 번갈아 나와요.`, `${o}: ${p.n}÷2＝${hf}(개)`, count(p.n, 1, span2(1, p.n).filter(v => v % 2 === p.odd), k => `${o} <b>${k}</b>개`, 200), num(`${p.n}개의 연속수에 ${J(o, '은', '는')} 몇 개일까요?`, hf, '개')),
      say(`${o} ${hf}개의 합이 ${p.P}이니 가운데 ${o}를 구할 수 있어요.`, `${p.P}÷${hf}＝${m}`, strip(p.n, x - 1, evens, o, 1), num(`가운데 ${J(o, '은', '는')} 무엇일까요?`, m, '', `${J(p.P, '을', '를')} ${J(hf, '으로', '로')} 나누어요.`)),
      tryB(cs[0], 0), tryB(cs[1], 1),
      say(`합이 ${p.K}인 쪽은 ${p.a}부터예요. 가장 큰 수는 ${ye(p.v)}.`, `${p.a}＋${p.n - 1}＝${p.v}`, strip(p.n, p.a, [p.v], '가장 큰 수'), num(`${p.a}부터 ${p.n}개의 연속수 가운데 가장 큰 수는?`, p.v))];
  };
  const play25 = q => {
    const { n, a, T: t } = q.d, c = a + (n - 1) / 2;
    return [say('홀수 개의 연속수의 합은 가운데 수에 개수를 곱한 것과 같아요. 가운데 수부터 구해요.', `${t}÷${n}＝${c}`, (B, h) => { h.clear(); S(B).set({ n, a: 1, T: t }) }, num(`합이 ${t}인 ${n}개 수의 가운데 수는 무엇일까요?`, c)),
      say('가운데 수에서 양쪽으로 하나씩 벌어져요.', `${a}부터 ${a + n - 1}까지`, async (B, h) => { h.clear(); S(B).set({ n, a }); for (let k = h.fast ? (n - 1) / 2 : 0; k <= (n - 1) / 2; k++) { S(B).view(a, span2(c - k, c + k), `가운데 <b>${c}</b>에서 양쪽으로`); if (k < (n - 1) / 2) await h.wait(550) } }, num('가장 작은 수는 무엇일까요?', a, '', `${c}에서 ${(n - 1) / 2}만큼 작아요.`)),
      say('확인하면 가운데 수에 개수를 곱한 값이 목표와 같아요.', `${c}×${n}＝${t}`, (B, h) => { h.clear(); S(B).set({ n, a }); S(B).view(a, span2(a, a + n - 1), `고른 수의 합 <b>${t}</b>`) })];
  };

  /* ===== 2-6 달력 ===== */
  const C = B => B.c(), WD = WDAY;
  const at = (y, m, v) => { const k = wdOf(y, m, 1) + v - 1; return [48 + (k % 7 + .5) * 180 / 7, 63 + (Math.floor(k / 7) + 1) * 19.5 + 9.25] };
  /* 달력에서 7일씩 아래 칸으로 건너뛰는 화살표 */
  const hops = async (h, y, m, days) => { for (let i = 1; i < days.length; i++) { const a = at(y, m, days[i - 1]), b = at(y, m, days[i]); if (b[0] === a[0]) await h.arrow([a[0] + 10, a[1] + 2], [b[0] + 10, b[1] - 2], { c: 'blue', w: 2.4, head: 6 }); else await h.arrow([a[0], a[1] + 10], [b[0], b[1] + 10], { c: 'blue', w: 2.4, head: 6 }) } };
  const see = (page, w, k, extra) => async (B, h) => { h.clear(); C(B).set({ page }); C(B).see(page, w, k); if (extra) await extra(h) };
  const flip = (pages, w, k, extra) => async (B, h) => { h.clear(); C(B).set({ page: pages[0] }); for (const p of h.fast ? pages.slice(-1) : pages) { C(B).see(p, w, k); await h.wait(420) } if (extra) await extra(h) };
  const side = (h, t, y = 110, o) => note(h, 318, y, t, o);
  const closed = y => see([y, 2, 0, 1]);
  const feb = (y, L) => see([y, 2, L ? 29 : 28], undefined, 0, h => side(h, L ? '윤년' : '평년', 100, { size: 28 }));
  const yr = y => [y, leapY(y)];
  const idea26 = [
    [say('2019를 4로 나누어 보아요.', '2019÷4＝504…3', closed(2019), num('2019를 4로 나눈 나머지는 얼마일까요?', 3)),
      say('나머지가 있어 4의 배수가 아니에요. 평년이라 2월은 28일까지예요.', '2019년: 평년', feb(2019, 0))],
    [say('2020을 4로 나누면 나머지가 없어요.', '2020÷4＝505', closed(2020), num('2020을 4로 나눈 몫은 얼마일까요?', 505)),
      say('4의 배수라서 윤년이에요. 2월이 29일까지 있어요.', '2020년: 윤년', feb(2020, 1))],
    [say('1900은 4의 배수이지만 100의 배수이기도 해요.', ['1900÷4＝475', '1900÷100＝19'], closed(1900), num('1900을 100으로 나눈 몫은 얼마일까요?', 19)),
      say('400으로는 나누어떨어지지 않으니 평년이에요.', ['1900÷400＝4…300', '1900년: 평년'], feb(1900, 0))],
    [say('2000은 100의 배수인데 400의 배수이기도 해요.', ['2000÷100＝20', '2000÷400＝5'], closed(2000), num('2000을 400으로 나눈 몫은 얼마일까요?', 5)),
      say('400의 배수이면 윤년이에요.', '2000년: 윤년', feb(2000, 1))],
    [say('일주일은 7일이에요. 1월 1일에서 7일씩 건너뛰어 볼게요.', ['1＋7＝8, 8＋7＝15', '15＋7＝22, 22＋7＝29'], see([2019, 1, 1], 2, 0, h => hops(h, 2019, 1, [1, 8, 15, 22, 29]))),
      say('7일 뒤는 언제나 같은 요일이에요. 화요일에서 7일 뒤도 화요일이에요.', '1월 8일: 화요일', see([2019, 1, 8], 2, 7, h => hops(h, 2019, 1, [1, 8])), pick('1월 1일이 화요일이면 1월 8일은 무슨 요일일까요?', WD, 2))],
    [say('365일을 7일씩 묶어 보아요.', '365÷7＝52…1', see([2019, 1, 1], 2, 364), num('365를 7로 나눈 나머지는 얼마일까요?', 1)),
      say('일주일이 52번 되풀이되고 하루가 남아요. 그래서 요일이 뒤로 하나 밀려요.', '화요일 → 수요일', see([2020, 1, 1], 2, 365), pick('요일은 어떻게 될까요?', ['그대로예요', '뒤로 하나 밀려요', '뒤로 둘 밀려요'], 1))]
  ];
  const hint26 = [
    [say('2019는 4의 배수가 아니에요. 그래서 2월은 28일까지예요.', ['2019÷4＝504…3', '2019년 2월: 28일까지'], flip([[2019, 2, 0, 1], [2019, 2, 28]]), num('2019년 2월은 며칠까지 있을까요?', 28, '일')),
      say('달마다 날수를 더하면 평년 1년은 365일이에요.', ['31×7＋30×4＋28＝365', '2019년: 365일'], flip([[2019, 1, 31], [2019, 2, 28], [2019, 3, 31], [2019, 4, 30], [2019, 12, 31]]), num('평년 1년은 며칠일까요?', 365, '일'))],
    [say('4로 나누어지는 해부터 세어요.', '2000÷4＝500(번)', see([2000, 2, 29], undefined, 0, h => side(h, '500번')), num('1년부터 2000년까지 4의 배수는 몇 번일까요?', 500, '번')),
      say('100의 배수인 해는 평년이라 빼요.', '2000÷100＝20(번)', see([1900, 2, 28], undefined, 0, async h => { await side(h, '500번'); await side(h, '－20번', 145, { c: 'blue' }) }), num('그중 100의 배수는 몇 번일까요?', 20, '번')),
      say('400의 배수는 다시 윤년이라 더해요. 윤년은 485번이에요.', ['2000÷400＝5(번)', '500－20＋5＝485(번)'], see([2000, 2, 29], undefined, 0, async h => { await side(h, '500－20', 100); await side(h, '＋5', 135, { c: 'blue' }); await side(h, '＝485번', 172, { size: 25 }) }), num('1년부터 2000년까지 윤년은 몇 번일까요?', 485, '번'))],
    [say('2019년은 평년이라 1년이 365일이에요. 7일씩 묶으면 하루가 남아요.', '365÷7＝52…1', see([2019, 1, 1], 2, 0), num('365일을 7로 나눈 나머지는 얼마일까요?', 1)),
      say('52번 돌고 하루 뒤니까 화요일 다음인 수요일이에요.', '화요일 다음: 수요일', see([2020, 1, 1], 2, 365), pick('2020년 1월 1일은 무슨 요일일까요?', WD, 3))],
    [say('평년이 한 해 지날 때마다 요일이 하나씩 밀려요. 2000년이면 2000번이에요.', ['한 해에 하나: 2000번'], see([1, 1, 1], 1, 0), num('365를 7로 나눈 나머지만큼 밀려요. 나머지는 얼마일까요?', 1)),
      say('윤년에는 하나가 더 밀려요. 윤년은 485번이에요.', '2000＋485＝2485(번)', see([2000, 2, 29], 1, 2485 % 7, h => side(h, '2000＋485', 196)), num('밀리는 수를 모두 더하면 몇 번일까요?', 2485, '번')),
      say('12월 31일은 2001년 1월 1일보다 하루 전이라 1을 빼요.', '2485－1＝2484(번)', see([2000, 12, 31], 1, 2484 % 7), num('하루를 빼면 몇 번일까요?', 2484, '번')),
      say('2484를 7로 나눈 나머지만큼 월요일에서 밀려요.', ['2484÷7＝354…6', '월요일에서 6일 뒤: 일요일'], see([2000, 12, 31], 1, 6), pick('월요일에서 6일이 지나면 무슨 요일일까요?', WD, 0))]
  ];
  const book26 = [[
    say('2019년 11월 1일부터 2022년 11월 1일까지 3년이에요. 그 사이에 2020년 2월 29일이 있어요.', '366＋365＋365＝1096(일)', flip([[2019, 11, 1], [2020, 2, 29], [2021, 11, 1], [2022, 11, 1]]), num('2019년 11월 1일부터 3년은 며칠일까요?', 1096, '일', '윤년이 들어 있는 해는 366일이에요.')),
    say('11월 1일부터 12월 1일까지는 30일이에요.', '1096＋30＝1126(일)', flip([[2022, 11, 1], [2022, 12, 1]]), num('11월 1일부터 12월 1일까지 며칠일까요?', 30, '일')),
    say('12월 1일부터 25일까지는 24일이에요. 7일씩 건너뛰고 3일 더 가요.', ['1126＋24＝1150(일)'], see([2022, 12, 25], undefined, 0, h => hops(h, 2022, 12, [1, 8, 15, 22]).then(async () => { for (const v of [23, 24, 25]) await h.ring(...at(2022, 12, v), 9.5, { c: 'orange', w: 2.2 }) })), num('2019년 11월 1일부터 크리스마스까지 며칠일까요?', 1150, '일')),
    say('1150일을 7일씩 묶고 남는 날을 구해요.', '1150÷7＝164…2', see([2022, 12, 25], 5, 0), num('1150을 7로 나눈 나머지는 얼마일까요?', 2)),
    say('금요일에서 2일 뒤니까 일요일이에요.', '금요일＋2일: 일요일', see([2022, 12, 25], 5, 2), pick('2022년 크리스마스는 무슨 요일일까요?', WD, 0))
  ]];
  const hard26 = q => {
    const p = q.d.p, i = wdOf(p.y, p.m, p.d), [, fm, fd] = p.f, k = dayNo(p.Y, fm, fd) >= dayNo(p.Y, p.m, p.d) ? p.Y - p.y : p.Y - p.y - 1, span = dayNo(p.y + k, p.m, p.d) - dayNo(p.y, p.m, p.d), lp = span - 365 * k, rest = p.n - span, r = p.n % 7, v = WD.indexOf(p.v);
    const months = []; for (let y = p.y + k, m = p.m; y < p.Y || (y === p.Y && m < fm);) { months.push([y, m, p.d]); if (++m > 12) { m = 1; y++ } } months.push([p.Y, fm, fd]);
    return [say(`${p.y}년 ${p.m}월 ${p.d}일부터 ${p.y + k}년 같은 날까지 ${k}년이에요. 그 사이의 2월 29일을 세어요.`, `365×${k}＋${lp}＝${span}(일)`, flip(Array.from({ length: k + 1 }, (_, t) => [p.y + t, p.m, p.d])), num(`그 ${k}년 사이에 2월 29일은 몇 번 있을까요?`, lp, '번', '4의 배수인 해를 찾아요.')),
      say(`남은 날을 달력을 넘기며 더해요. ${p.Y}년 ${fm}월 ${fd}일까지예요.`, `${span}＋${rest}＝${p.n}(일)`, flip(months), num(`${p.y}년 ${p.m}월 ${p.d}일부터 그날까지 모두 며칠일까요?`, p.n, '일')),
      say(`${p.n}일을 7일씩 묶고 남는 날을 구해요.`, r ? `${p.n}÷7＝${Math.floor(p.n / 7)}…${r}` : [`${p.n}÷7＝${p.n / 7}`, '남는 날: 0일'], see([p.Y, fm, fd], i, 0), num(`${J(p.n, '을', '를')} 7로 나눈 나머지는 얼마일까요?`, r)),
      say(`${p.from}에서 ${r}일 뒤는 ${ye(p.v)}.`, `${p.from}＋${r}일: ${p.v}`, see([p.Y, fm, fd], i, r), pick(`${p.Y}년 ${p.f[0]}은 무슨 요일일까요?`, WD, v))];
  };
  const play26 = q => {
    const p = q.d.p, i = wdOf(p.y, p.m, p.d), r = p.n % 7;
    return [say('1년을 지나는 동안 2월 29일이 있는지 살펴요.', p.n === 366 ? `2월 29일이 있어 366일` : `2월 29일이 없어 365일`, flip([[p.y, p.m, p.d], [p.y + 1, p.m, p.d]]), num('1년 뒤까지는 며칠일까요?', p.n, '일')),
      say('7일씩 묶으면 남는 날만큼 요일이 밀려요.', `${p.n}÷7＝52…${r}`, see([p.y, p.m, p.d], i, 0), num(`${J(p.n, '을', '를')} 7로 나눈 나머지는 얼마일까요?`, r)),
      say(`${p.from}에서 ${r}일 뒤는 ${ye(p.v)}.`, `${p.from}＋${r}일: ${p.v}`, see([p.y + 1, p.m, p.d], i, r), pick(`${p.y + 1}년 ${p.m}월 ${p.d}일은 무슨 요일일까요?`, WD, WD.indexOf(p.v)))];
  };

  /* ===== 2-7 팔린드롬수 ===== */
  const clockAt = (t, list, two) => (B, h) => { h.clear(); C7(B).set({ t, two }); C7(B).show(t, list || []) };
  const C7 = B => B.c(), rv = t => [...String(t)].reverse().join('');
  const tick = (times, two, cap) => async (B, h) => { h.clear(); C7(B).set({ t: times[0], two }); const L = h.fast ? [times[times.length - 1]] : times; let k = times.length - L.length; for (const t of L) { C7(B).show(t, times.slice(0, ++k)); await h.wait(420) } if (cap) await note(h, 200, 172, cap, { size: 22 }) };
  const words = (L, t = 600) => async (B, h) => { h.clear(); C7(B).set({ t }); C7(B).show(t); for (let i = 0; i < L.length; i++) await note(h, 200, 168 + i * 34, L[i], { size: 22 }) };
  const sym = () => { const A = ['252', '3443', '79197'], c = []; A.forEach((t, j) => [...t].forEach((v, i) => { const s = 39, x = 200 - t.length * s / 2 + i * s, y = 16 + j * 62; c.push(i >= Math.ceil(t.length / 2) ? { x, y, s, k: 'p' + j + i } : { x, y, s, t: v, cl: 'gd', f: 28 }) })); return { bg: 'note', cells: c, chips: D10, re: 1, tone: () => 'blue', cs: 38, cy: 232, check: () => true } };
  const symGo = v => async (B, h) => { h.clear(); T(B).set(sym()); T(B).fill(v); await ringK(h, B, Object.keys(v), 'orange') };
  const V1 = { p02: '2' }, V2a = { p02: '2', p12: '4', p13: '3', p23: '9', p24: '7' };
  const idea27 = [
    [say('앞에서부터 읽은 말과 뒤에서부터 읽은 말을 견주어요.', '토마토 → 거꾸로: 토마토', words(['토마토 → 토마토', '별똥별 → 별똥별'])),
      say('자물쇠는 거꾸로 읽으면 쇠물자가 돼요. 그래서 팔린드롬이 아니에요.', '자물쇠 → 거꾸로: 쇠물자', words(['자물쇠 → 쇠물자']), pick('거꾸로 읽으면 다른 말이 되는 것은 어느 것일까요?', ['토마토', '별똥별', '자물쇠'], 2))],
    [say('가운데를 기준으로 양쪽에 같은 숫자가 와야 해요. 첫 줄의 빈칸은 앞의 2예요.', '첫째 줄: 252', symGo(V1), num('25□가 대칭수가 되려면 □는 얼마일까요?', 2)),
      say('둘째 줄과 셋째 줄도 같은 방법으로 채워요.', ['둘째 줄: 3443', '셋째 줄: 79197'], symGo(V2a), num('34□□의 마지막 빈칸은 얼마일까요?', 3))],
    [say('13시 31분은 수로 읽으면 1331이에요. 시계를 이 시각으로 맞춰요.', '13 : 31 → 1331', async (B, h) => { h.clear(); C7(B).set({ t: 600 }); C7(B).show(600); if (!h.fast) for (const t of [660, 720, 780, 790, 800, 811]) { C7(B).show(t); await h.wait(260) } else C7(B).show(811) }, num('13 : 31을 수로 읽으면 얼마일까요?', 1331)),
      say('1331은 거꾸로 읽어도 1331이에요. 그래서 팔린드롬수예요.', '1331 ↔ 1331', words(['거꾸로: 1331'], 811))]
  ];
  const d3 = (cols, f, y) => cards2(D10, { n: 3, many: 1, list: { cols, f, y }, judge: () => ({ ok: 0 }) });
  const list3 = (v, list, cols, ms = 160, from = 0) => async (B, h) => { h.clear(); T(B).set(d3(cols, cols < 10 ? 17 : 12.2, 76)); for (let k = h.fast ? list.length : from + 1; k <= list.length; k++) { T(B).fill(v(k), list.slice(0, k)); if (k < list.length) await h.wait(ms) } };
  const P1 = span2(0, 9).map(i => 101 + 10 * i), HUN = span2(1, 9).map(i => `${i}0${i}~${i}9${i}`);
  const hint27 = [
    [say('백의 자리가 1이면 거꾸로 읽을 때를 생각해 일의 자리도 1이어야 해요.', '1□1 모양', async (B, h) => { h.clear(); T(B).set(d3(10, 12.2, 76)); T(B).fill({ a: '1', c: '1' }, []) }, num('백의 자리가 1이면 일의 자리 숫자는 무엇일까요?', 1)),
      say('가운데에는 0부터 9까지 올 수 있어요. 그래서 팔린드롬수는 10개예요.', ['101, 111, …, 191', '1□1: 10개'], list3(k => ({ a: '1', b: String(k - 1), c: '1' }), P1, 10, 280), num('가운데 자리에 올 수 있는 숫자는 몇 가지일까요?', 10, '가지'))],
    [say('백의 자리는 1부터 9까지이고, 일의 자리는 백의 자리와 같아야 해요.', '백의 자리: 1~9', async (B, h) => { h.clear(); T(B).set(d3(3, 17, 76)); for (let k = h.fast ? 9 : 1; k <= 9; k++) { T(B).fill({ a: String(k), c: String(k) }, []); if (k < 9) await h.wait(280) } }, num('백의 자리에 올 수 있는 숫자는 몇 가지일까요?', 9, '가지', '맨 앞에는 0을 쓸 수 없어요.')),
      say('백의 자리마다 가운데 숫자가 10가지씩 있어요.', '가운데: 0~9, 10가지', list3(k => ({ a: String(k), b: '0', c: String(k) }), HUN, 3, 320), num('가운데 자리에 올 수 있는 숫자는 몇 가지일까요?', 10, '가지')),
      say('백의 자리 9가지마다 10가지이니 곱해요.', '팔린드롬수: 9×10＝90(개)', list3(() => ({ a: '9', b: '9', c: '9' }), HUN, 3, 0, 8), num('세 자리 팔린드롬수는 모두 몇 개일까요?', 90, '개'))]
  ];
  const tm = (h, m) => h * 60 + m, H1 = [1, 11, 21, 31, 41, 51].map(m => tm(1, m)), H2 = span2(2, 9).map(h => tm(h, h)), H10 = span2(10, 15).map(h => tm(h, +rv(h))), H20 = [tm(20, 2), tm(21, 12), tm(22, 22), tm(23, 32), 0];
  const book27 = [[
    say('1시에는 거꾸로 읽어도 같으려면 분의 끝자리가 1이어야 해요.', '1시: 1:01~1:51 → 6번', tick(H1, 0), num('1시에 나타나는 팔린드롬수는 몇 번일까요?', 6, '번', '1:01, 1:11, …을 세어 봐요.')),
    say('2시부터 9시까지도 1시와 똑같이 6번씩이에요.', '2시~9시: 6×8＝48(번)', tick(H2, 0), num('2시부터 9시까지는 모두 몇 번일까요?', 48, '번', '6번씩 8시간이에요.')),
    say('10시부터 15시까지는 한 시간에 한 번씩 있어요.', ['10:01, 11:11, 12:21', '13:31, 14:41, 15:51'], tick(H10, 0), num('10시부터 15시까지는 몇 번일까요?', 6, '번')),
    say('16시부터 19시까지는 거꾸로 읽으면 분이 60을 넘어서 하나도 없어요.', ['16:61처럼 61분은 없어요', '16시~19시: 0번'], words(['16시 → 61분은 없어요'], tm(16, 0)), num('16시에 팔린드롬수가 되려면 몇 분이어야 할까요?', 61, '분')),
    say('20시부터 23시까지는 4번이고, 밤 12시 00 : 00이 한 번 더 있어요.', ['20시~23시: 4번', '00 : 00: 1번'], tick(H20, 0), num('20시부터 23시까지와 00 : 00을 합치면 몇 번일까요?', 5, '번')),
    say('모두 더하면 65번이에요. 10시부터는 6＋5＝11번이에요.', '6＋48＋11＝65(번)', tick([...H10, ...H20], 0), num('하루 동안 팔린드롬수는 모두 몇 번일까요?', 65, '번', '1시, 2~9시, 10시 이후를 더해요.'))
  ]];
  const hard27 = q => {
    if (q.d.cards) {
      const p = q.d.p, keys = ['a', 'b', 'c', 'd'].slice(0, p.n), heads = p.c.filter(v => v), of = v => p.list.filter(x => String(x)[0] === String(v));
      const spec = () => ({ ...cards2(p.c, { n: 3, many: 1, list: { cols: 6, f: 17, y: 84 }, judge: () => ({ ok: 0 }) }), cells: keys.map((k, i) => ({ x: 200 - p.n * 27 + i * 54, y: 12, s: 54, k, cap: '' })) });
      const show = (from, n) => async (B, h) => { h.clear(); T(B).set(spec()); for (let k = h.fast ? n : from; k <= n; k++) { T(B).fill(k ? Object.fromEntries(String(p.list[k - 1]).split('').map((c, i) => [keys[i], c])) : {}, p.list.slice(0, k)); if (k < n) await h.wait(450) } };
      let done = 0;
      const beats = [say(p.n === 3 ? '팔린드롬수는 백의 자리와 일의 자리가 같아요. 맨 앞자리부터 정해요.' : '팔린드롬수는 천과 일, 백과 십의 자리가 같아요. 맨 앞자리부터 정해요.', [p.n === 3 ? '모양: ㉠㉡㉠' : '모양: ㉠㉡㉡㉠', `맨 앞: ${heads.length}가지`], show(0, 0), num('맨 앞자리에 놓을 수 있는 카드의 숫자는 몇 가지일까요?', heads.length, '가지', '0은 맨 앞에 올 수 없어요.'))];
      for (const v of heads) { const L = of(v), from = done, n = done + L.length; done = n; beats.push(say(L.length ? `맨 앞에 ${J(v, '을', '를')} 놓으면 가운데에는 다른 카드를 차례로 놓아요.` : `맨 앞에 ${J(v, '을', '를')} 놓으면 ${p.T}보다 작은 수가 없어요.`, `맨 앞 ${v}: ${L.length}개`, show(Math.max(1, from), n), L.length ? num(`맨 앞자리가 ${v}인 수는 몇 개일까요?`, L.length, '개') : null)) }
      beats.push(say(`모두 더하면 ${p.v}개예요.`, `${join(heads.map(v => of(v).length))}＝${p.v}(개)`, show(p.list.length, p.list.length), num('만들 수 있는 팔린드롬수는 모두 몇 개일까요?', p.v, '개')));
      return beats;
    }
    const p = q.d.p, times = p.list.map(x => tm(...x.split(':').map(Number))), hours = span2(p.h, p.H - 1), no = hours.filter(h => +rv(String(h).padStart(2, 0)) > 59), first = hours.find(h => !no.includes(h)), rm = +rv(String(first).padStart(2, 0));
    const half = Math.ceil(times.length / 2), two = v => String(v).padStart(2, 0);
    return [say('두 자리씩 쓰는 시계에서는 시를 거꾸로 읽은 수가 분이 돼야 해요.', `${two(first)} : ${two(rm)} → ${two(first)}${two(rm)}`.replace(' : ', '시 ').replace(' →', '분 →'), clockAt(tm(p.h, 0), [], 1), num(`${first}시에는 몇 분에 팔린드롬수가 될까요?`, rm, '분', '시의 두 숫자를 뒤집어 읽어요.')),
      say(`${p.h}시부터 ${p.H}시 사이를 보아요. 분은 59까지만 있으니 거꾸로 읽어 60이 넘는 시는 빼요.`, [...(no.length ? chunk(no, 4).map(g => `빼는 시: ${g.join(', ')}`) : []), `안 되는 시: ${no.length}개`], tick(times.slice(0, half), 1), num(`${p.h}시부터 ${p.H - 1}시까지 안 되는 시는 몇 개일까요?`, no.length, '개')),
      say('남은 시마다 한 번씩 잡아요. 마지막 시는 정각까지만 보아요.', `모두 ${p.v}번`, tick(times, 1), num('팔린드롬수는 모두 몇 번 나타날까요?', p.v, '번'))];
  };
  const play27 = q => {
    const L = []; let t = q.d.t; while (L.length < 3) { t = (t + 1) % 1440; if (isPal(clk(t).replace(':', ''))) L.push(t) }
    const s = x => clk(x), mm = x => x % 60, hh = x => Math.floor(x / 60);
    return [say('시계를 잠깐 멈추고, 거꾸로 읽어도 같은 다음 시각을 찾아요.', `다음: ${s(L[0])}`, clockAt(L[0], [L[0]]), num(`${hh(L[0])}시에 팔린드롬수가 되는 다음 시각은 몇 분일까요?`, mm(L[0]), '분')),
      say('그다음 시각들도 차례로 찾을 수 있어요.', [`그다음: ${s(L[1])}`, `또 그다음: ${s(L[2])}`], tick(L, 0), num(`${s(L[0])} 다음의 팔린드롬 시각은 ${hh(L[1])}시 몇 분일까요?`, mm(L[1]), '분')),
      say('이 시각이 화면에 나오면 바로 잡기를 눌러요.', `${s(L[0])}, ${s(L[1])}, ${s(L[2])}`, tick(L, 0))];
  };

  /* ===== 2-8 마방진 ===== */
  const G3 = [[6, 1, 8], [7, 5, 3], [2, 9, 4]], LN = LINE(3);
  const lc = i => [146 + (i % 3) * 54, 71 + Math.floor(i / 3) * 54];
  const thru = async (h, lines, o = {}) => { for (const q of lines) { const a = lc(q[0]), b = lc(q[2]); await h.line(a, b, { c: 'orange', w: 4.5, ...o }) } };
  const lineB = (on, extra) => async (B, h) => { h.clear(); B.l().set(G3); if (on != null) B.l().show(on); if (extra) await extra(h) };
  const seq = L => async (B, h) => { h.clear(); B.l().set(G3); for (const i of h.fast ? L.slice(-1) : L) { B.l().show(i); await h.wait(700) } };
  const gc = (n, s, i, y = 8) => [200 - n * s / 2 + (i % n) * s + s / 2, y + Math.floor(i / n) * s + s / 2];
  const mg = (hid, o, filled, ring) => async (B, h) => { h.clear(); T(B).set({ ...magicSpec(G3, hid, o), check: () => true }); T(B).fill(filled); if (ring) await ringK(h, B, ring, 'orange') };
  const M3v = i => String(G3.flat()[i]);
  const F = a => Object.fromEntries(a.map(i => ['c' + i, M3v(i)]));
  /* 블록을 붙여 만드는 마방진: 안쌤이 그림 위에 손글씨로 쓰고 그리며 설명한다.
     art는 판을 놓고, 칸의 자리(P), 수 쓰기(put), 칸 묶기(loop), 한 칸씩 뛰는 화살표(hop)를 돌려준다. now 안의 것은 바로 그려져 있다 */
  const art = (B, h, n, o = {}) => {
    const s = o.s || (n === 3 ? 44 : 29), cx = o.cx || (n === 3 ? 122 : 138), cy = o.cy || 150, D = stair(n), d = B.b(), k = (n - 1) / 2, lab = o.lab || (v => v);
    h.clear(); d.set({ n, still: 1, s, cx, cy, tint: o.tint }); d.pose({ b: o.b, w: o.w || 0, m: o.m || [] });
    const P = ([r, c]) => [cx + (c - k) * s, cy + (r - k) * s], rub = e => e && e.remove && e.remove(), last = [];
    const put = (v, home, c = 'blue') => { const [x, y] = P(home ? D.home(v) : D.at[v]); return h.hand(x, y + s * .22, lab(v), { size: s * .66, c }) };
    /* 문제에 이미 적혀 있는 수 */
    const print = (p, v) => { const [x, y] = P(p); return h.el('text', { x, y: y + s * .19, class: 'wpr', 'font-size': s * .54, 'text-anchor': 'middle' }, v) };
    const strike = v => { const [x, y] = P(D.at[v]), q = s * .26; return h.line([x - q, y + q], [x + q, y - q], { c: 'red', w: 2.6, ms: 170 }) };
    const loop = (a, b, q = {}) => { const [p, z] = [P(a), P(b)], L = Math.hypot(z[0] - p[0], z[1] - p[1]) || 1, r = s * (q.r || .49), u = [(z[0] - p[0]) / L, (z[1] - p[1]) / L], m = [-u[1] * r, u[0] * r], A = `A${r} ${r} 0 0 0 `; return h.path(`M${p[0] + m[0]} ${p[1] + m[1]}L${z[0] + m[0]} ${z[1] + m[1]}${A}${z[0] - m[0]} ${z[1] - m[1]}L${p[0] - m[0]} ${p[1] - m[1]}${A}${p[0] + m[0]} ${p[1] + m[1]}`, { c: 'red', w: 3, ...q }) };
    const hop = async v => {
      const a = P(D.at[v]), b = P(D.home(v)), u = [(b[0] - a[0]) / n, (b[1] - a[1]) / n], side = u[1] > 0 || u[0] > 0 ? 1 : -1, e = u[0] ? [0, side * s * .33] : [side * s * .33, 0], at = i => [a[0] + u[0] * i + e[0], a[1] + u[1] * i + e[1]];
      let p = at(0), w = `M${p}`; for (let i = 1; i <= n; i++) { const q = at(i); w += `Q${(p[0] + q[0]) / 2 + e[0] * 1.7} ${(p[1] + q[1]) / 2 + e[1] * 1.7} ${q}`; p = q }
      rub(last[0]); rub(last[1]); last[0] = await h.path(w, { c: 'red', w: 2.8, ms: n * 260 }); const t = Math.atan2(u[1], u[0]) - side * (u[0] ? 1 : -1) * .75, g = z => `${p[0] - 8 * Math.cos(t + z)} ${p[1] - 8 * Math.sin(t + z)}`; last[1] = await h.path(`M${g(.55)}L${p}L${g(-.55)}`, { c: 'red', w: 2.8, ms: 110 })
    };
    const now = async f => { const w = h.fast; h.fast = true; await f(); h.fast = w }, far = v => D.far.includes(v);
    /* 대각선으로 쓴 모습. moved는 이미 옮긴 수 */
    const wrote = (moved = []) => now(async () => { for (let v = 1; v <= n * n; v++) { await put(v, 0); if (moved.includes(v)) { await strike(v); await put(v, 1, 'red') } } });
    const square = () => now(async () => { for (let v = 1; v <= n * n; v++) await put(v, 1, far(v) ? 'red' : 'blue') });
    return { P, D, d, s, cx, cy, put, print, strike, loop, hop, now, rub, wrote, square, text: (x, y, t, q) => h.hand(x, y, t, q) }
  };
  const on = (t, f, go, ask) => ({ ...say(t, f, go, ask), on: 1 }), row = (r, n) => [[r, 0], [r, n - 1]], col = (c, n) => [[0, c], [n - 1, c]];
  /* 수를 옮긴다: 밖의 수에 줄을 긋고 맞은편 빈칸에 붉은 글씨로 쓴다 */
  const carry = async (a, v, jump) => { if (jump) await a.hop(v); await a.strike(v); await a.put(v, 1, 'red') };
  /* 가운데 수부터 구한다: 수를 한 줄로 쓰고 끝에서부터 짝을 지으면 가운데 수만 남는다. k는 그릴 짝의 수 */
  const HUE4 = ['blue', 'green', 'orange', 'ink'];
  const RX = i => 40 + i * 40, RY = 98;
  const arc = (h, i) => { const a = RX(i), b = RX(8 - i), t = 12 + i * 15, y = RY - 25; return h.path(`M${a} ${y}C${a} ${t - 4} ${a + 8} ${t} ${a + 26} ${t}L${b - 26} ${t}C${b - 8} ${t} ${b} ${t - 4} ${b} ${y}`, { c: HUE4[i], w: 2.8, ms: 420 }) };
  const pairs = async (h, items, k) => {
    for (let i = 0; i < 9; i++) await h.hand(RX(i), RY, items[i], { size: 25, c: i === 4 && k > 2 ? 'red' : 'ink', ms: 110 });
    for (let i = 0; i < k; i++) await arc(h, i);
  };
  const one9 = [1, 2, 3, 4, 5, 6, 7, 8, 9], midArt = (B, h) => art(B, h, 3, { b: 0, s: 46, cx: 112, cy: 210 });
  const left5 = h => h.ring(RX(4), RY - 9, 17, { c: 'red', w: 3 });
  const T10 = (h, i) => h.hand(300, 158 + i * 28, `${i + 1}＋${9 - i}＝10`, { size: 22, c: HUE4[i] });
  const mid3 = [
    on('끝에 있는 수부터 합이 10이 되게 둘씩 짝지어요. 5는 짝이 없어요.', ['1＋9＝10', '2＋8＝10', '3＋7＝10', '4＋6＝10', '남는 수: 5'], async (B, h) => {
      const a = midArt(B, h); await a.now(() => pairs(h, one9, 0));
      for (let i = 0; i < 4; i++) { await arc(h, i); await T10(h, i) }
      await left5(h); await h.hand(RX(4), RY + 32, '남는 수', { size: 18, c: 'red' })
    }, num('합이 10이 되게 짝지으면 짝이 없는 수는 무엇일까요?', 5)),
    on('네 쌍과 5를 더하면 45예요. 가로 세 줄의 합이 45이니 한 줄의 합은 15예요.', ['10×4＋5＝45', '45÷3＝15'], async (B, h) => {
      const a = midArt(B, h); await a.now(async () => { await pairs(h, one9, 4); await left5(h) });
      await h.hand(300, 158, '10×4＋5＝45', { size: 23 });
      for (let r = 0; r < 3; r++) { const y = a.P([r, 0])[1]; await h.arrow([44, y], [194, y], { c: 'orange', w: 3.4, ms: 260 }) }
      await h.hand(300, 200, '세 줄의 합 45', { size: 20, c: 'orange' }); await h.hand(300, 236, '45÷3＝15', { size: 25, c: 'red' })
    }, num('한 줄의 합은 얼마일까요?', 15, '', '45를 3으로 나눠요.')),
    on('마주 보는 두 수의 합이 10이면 가운데에 5를 더해 15가 돼요. 그래서 짝이 없는 5가 가운데 수예요.', ['10＋5＝15', '가운데 수: 5'], async (B, h) => {
      const a = midArt(B, h); await a.now(async () => { await pairs(h, one9, 4); await left5(h) });
      const [x, y] = a.P([1, 1]); const g = await h.path(`M${RX(4) - 8} ${RY + 10}Q${RX(4) - 24} ${y - 62} ${x + 18} ${y - 20}m12 -1l-12 1l3 -12`, { c: 'red', w: 3, ms: 520 }); await h.hand(x, y + 11, 5, { size: 33, c: 'red' }); await h.wait(300); a.rub(g);
      await h.hand(300, 168, '마주 보는 두 수: 10', { size: 19 }); for (const [k, L] of [[[0, 1], [2, 1]], [[1, 0], [1, 2]], [[0, 0], [2, 2]], [[0, 2], [2, 0]]].entries()) for (const z of L) await h.ring(...a.P(z), 8, { c: HUE4[k], w: 3, ms: 130 });
      await h.hand(300, 202, '10＋5＝15', { size: 23 }); await h.hand(300, 240, '가운데 수: 5', { size: 24, c: 'red' })
    }, num('한 줄의 합 15에서 마주 보는 두 수의 합 10을 빼면 얼마일까요?', 5)),
    on('9가 들어가 합이 15인 줄은 두 개뿐이에요. 모서리 칸은 세 줄에 들어가니 9는 모서리에 쓸 수 없어요.', ['9＋5＋1＝15', '9＋4＋2＝15'], async (B, h) => {
      const a = midArt(B, h); await a.now(async () => { await pairs(h, one9, 4); const [x, y] = a.P([1, 1]); await h.hand(x, y + 11, 5, { size: 33, c: 'red' }) });
      await h.hand(300, 156, '9＋5＋1＝15', { size: 21 }); await h.hand(300, 182, '9＋4＋2＝15', { size: 21 });
      const [x, y] = a.P([0, 0]), e = a.P([2, 2]); for (const q of [[e[0], y], [x, e[1]]]) await h.arrow([x + (q[0] > x ? 12 : 0), y + (q[1] > y ? 12 : 0)], q, { c: 'orange', w: 3, ms: 240 });
      await h.line([x + 10, y + 10], [x + 30, y + 30], { c: 'orange', w: 3, ms: 130 }); await h.arrow([x + 62, y + 62], e, { c: 'orange', w: 3, ms: 130 });
      await h.hand(300, 214, '모서리: 세 줄 ×', { size: 20, c: 'orange' });
      const m = a.P([2, 1]); await h.ring(m[0], m[1], 17, { c: 'green', w: 3.2 }); await h.hand(300, 242, '변의 가운데: 두 줄 ○', { size: 20, c: 'green' })
    }),
    on('1과 9를 가운데 줄에 마주 보게 써요. 나머지 짝도 마주 보게 써서 줄마다 15를 만들어요.', ['6＋1＋8＝15', '7＋5＋3＝15', '2＋9＋4＝15'], async (B, h) => {
      const a = midArt(B, h), w = (r, c, k) => { const [x, y] = a.P([r, c]); return h.hand(x, y + 11, G3[r][c], { size: 32, c: k, ms: 200 }) }; await a.now(async () => { await pairs(h, one9, 4); await w(1, 1, 'red') });
      for (const [p, q, k] of [[[0, 1], [2, 1], 'blue'], [[0, 0], [2, 2], 'ink'], [[0, 2], [2, 0], 'green'], [[1, 0], [1, 2], 'orange']]) { await w(...p, k); await w(...q, k) }
      for (let r = 0; r < 3; r++) await h.hand(300, a.P([r, 0])[1] + 8, `${G3[r].join('＋')}＝15`, { size: 23 })
    }, num('맨 윗줄에 6과 1이 있으면 나머지 수는 무엇일까요?', 8, '', '15에서 6과 1을 빼요.'))
  ];
  const mid5 = on('5×5도 가운데 수부터 구해요. 합이 26이 되게 둘씩 짝지으면 13이 남아요.', ['1＋25＝26', '2＋24＝26', '3＋23＝26', '가운데 수: 13'], async (B, h) => {
    const a = art(B, h, 5, { b: 0, s: 26, cx: 112, cy: 212 }); await pairs(h, [1, 2, 3, '…', 13, '…', 23, 24, 25], 3);
    for (let i = 0; i < 3; i++) await h.hand(300, 158 + i * 27, `${i + 1}＋${25 - i}＝26`, { size: 21, c: HUE4[i] });
    await left5(h); const [x, y] = a.P([2, 2]); await h.path(`M${RX(4) - 8} ${RY + 10}Q${RX(4) - 26} ${y - 56} ${x + 14} ${y - 14}m12 -1l-12 1l3 -12`, { c: 'red', w: 3, ms: 520 }); await h.hand(x, y + 7, 13, { size: 20, c: 'red' }); await h.hand(300, 246, '가운데 수: 13', { size: 23, c: 'red' })
  }, num('1부터 25까지를 합이 26이 되게 짝지으면 남는 수는 무엇일까요?', 13));
  const make3 = [
    on('다른 방법도 있어요. 3×3 칸의 네 면 가운데에 블록을 하나씩 붙여요.', '붙인 블록: 4개', async (B, h) => {
      const a = art(B, h, 3, { b: 0 }); if (!h.fast) for (let k = 0; k <= 4; k++) { a.d.pose({ b: k }); await h.wait(300) } else a.d.pose({});
      const [x, y] = a.P([1, 3]); await a.text(318, 92, '블록 4개', { size: 24 }); await h.path(`M300 100Q272 106 ${x + 25} ${y - 8}m3 -10l-3 10l11 0`, { c: 'blue', w: 3 })
    }),
    on('맨 위 블록에서 시작해 대각선으로 1, 2, 3을 써요. 다음 대각선에는 4, 5, 6, 그다음에는 7, 8, 9를 써요.', ['1, 2, 3', '4, 5, 6', '7, 8, 9'], async (B, h) => {
      const a = art(B, h, 3);
      for (let k = 0; k < 3; k++) {
        const v = k * 3 + 1, p = a.P(a.D.at[v]), q = a.P(a.D.at[v + 2]), g = await h.line([p[0] - 14, p[1] - 14], [q[0] + 14, q[1] + 14], { c: 'orange', w: 3 });
        if (!h.fast) await h.wait(160); a.rub(g); for (let i = 0; i < 3; i++) await a.put(v + i);
        const t = [q[0] + 24, q[1] + 20]; await h.line(t, [t[0] + 22, t[1] + 14], { c: 'blue', w: 2.6, ms: 140 }); await a.text(t[0] + 28, t[1] + 24, `${v}, ${v + 1}, ${v + 2}`, { size: 20, an: 'start' })
      }
    }, num('대각선으로 쓰면 가운데 칸에는 어떤 수가 올까요?', 5)),
    on('맨 위로 나온 1은 아래로 세 칸 가서 맞은편 빈칸에 써요.', '1: 아래로 3칸', async (B, h) => {
      const a = art(B, h, 3); await a.wrote(); const [x, y] = a.P(a.D.at[1]); await h.ring(x, y, 19, { c: 'red', w: 3 }); await a.text(x + 78, y - 2, '아래로 3칸', { size: 20, c: 'red' }); await carry(a, 1, 1)
    }),
    on('3, 7, 9도 맞은편으로 세 칸씩 옮겨요. 밖으로 나온 수 4개를 모두 옮겼어요.', ['3: 왼쪽으로 3칸', '7: 오른쪽으로 3칸', '9: 위로 3칸'], async (B, h) => {
      const a = art(B, h, 3); await a.wrote([1]);
      for (const [v, t, dx, dy, an] of [[3, '왼쪽으로 3칸', 30, 7, 'start'], [7, '오른쪽으로', -24, 95, 'start'], [9, '위로 3칸', 30, 8, 'start']]) { const [x, y] = a.P(a.D.at[v]); await a.text(x + dx, y + dy, t, { size: v === 7 ? 17 : 20, c: 'red', an }); if (v === 7) { await a.text(x - 24, y + 114, '3칸', { size: 17, c: 'red', an }); await h.line([x, y + 78], [x, y + 28], { c: 'red', w: 2.4, ms: 140 }) } await carry(a, v, 1) }
    }, num('밖으로 나온 수는 모두 몇 개일까요?', 4, '개')),
    on('어느 줄을 더해도 15예요.', ['4＋9＋2＝15', '3＋5＋7＝15', '8＋1＋6＝15'], async (B, h) => {
      const a = art(B, h, 3, { b: 0 }), G = a.D.g; await a.square();
      for (let r = 0; r < 3; r++) { const g = await a.loop(...row(r, 3)), y = a.P([r, 0])[1]; await a.text(294, y + 8, `${G[r].join('＋')}＝15`, { size: 23 }); if (r < 2) { if (!h.fast) await h.wait(200); a.rub(g) } else a.rub(g) }
      for (let c = 0; c < 3; c++) { const [x, y] = a.P([2, c]); await h.line([x, y + 26], [x, y + 42], { c: 'orange', w: 3, ms: 130 }); await a.text(x, y + 64, '15', { size: 20, c: 'orange' }) }
      for (const [r, c, e] of [[2, 2, 1], [2, 0, -1]]) { const [x, y] = a.P([r, c]); await h.line([x + e * 25, y + 25], [x + e * 38, y + 38], { c: 'green', w: 3, ms: 130 }); await a.text(x + e * 52, y + 57, '15', { size: 20, c: 'green' }) }
    }, num('맨 윗줄 4, 9, 2의 합은 얼마일까요?', 15))
  ];
  const HUE = ['blue', 'green', 'orange'], all4 = [1, 3, 7, 9];
  const why3 = [
    on('첫째 대각선 1, 2, 3은 파랑, 둘째 대각선 4, 5, 6은 초록, 셋째 대각선 7, 8, 9는 주황이에요.', ['파랑: 1, 2, 3', '초록: 4, 5, 6', '주황: 7, 8, 9'], async (B, h) => {
      const a = art(B, h, 3, { tint: 1, w: 9 }); for (let k = 0; k < 3; k++) { const v = k * 3 + 1, q = a.P(a.D.at[v + 2]); await a.loop(a.D.at[v], a.D.at[v + 2], { c: HUE[k], r: .56, w: 4 }); await a.text(q[0] + 36, q[1] + 32, ['첫째 대각선', '둘째 대각선', '셋째 대각선'][k], { size: 20, c: HUE[k], an: 'start' }) }
    }),
    on('밖으로 나온 수를 옮기면 가로줄과 세로줄마다 세 색이 한 번씩 들어가요.', '한 줄에 세 색', async (B, h) => {
      const a = art(B, h, 3, { tint: 1, w: 9, m: h.fast ? all4 : [] }); if (!h.fast) for (let k = 1; k <= 4; k++) { await h.wait(120); a.d.pose({ w: 9, m: all4.slice(0, k), neu: 'm' }); await h.wait(520) }
      const dot = async (L, x, y, dx, dy) => { for (let i = 0; i < 3; i++) await h.ring(x + dx * i, y + dy * i, 6, { c: HUE[Math.ceil(L[i] / 3) - 1], fill: HUE[Math.ceil(L[i] / 3) - 1], op: 1, w: 2.4, ms: 150 }) }, G = a.D.g;
      a.d.pose({ b: 0, w: 9, m: all4 });
      for (let r = 0; r < 3; r++) { const y = a.P([r, 0])[1], g = await a.loop(...row(r, 3), { r: .55 }); await dot(G[r], 226, y, 20, 0); a.rub(g) }
      for (let c = 0; c < 3; c++) { const x = a.P([0, c])[0], g = await a.loop(...col(c, 3), { r: .55 }); await dot(G.map(q => q[c]), x, 240, 0, 18); a.rub(g) }
      await a.text(340, 156, '줄마다 세 색!', { size: 19, c: 'red' })
    }, num('한 줄에 들어 있는 색은 몇 가지일까요?', 3, '가지')),
    on('수를 둘로 나누어 볼게요. 초록은 1, 2, 3보다 3씩 크고, 주황은 6씩 커요.', ['4＝3＋1', '9＝6＋3', '2＝0＋2'], async (B, h) => {
      const a = art(B, h, 3, { tint: 1, w: 9, m: all4, b: 0, cx: 184, cy: 178, s: 60 }); await split(a, h, 1)
    }, num('9는 6에 얼마를 더한 수일까요?', 3)),
    on('어느 가로줄과 세로줄에도 0, 3, 6이 한 번씩 있고 1, 2, 3도 한 번씩 있어서 합이 같아요.', ['0＋3＋6＝9', '1＋2＋3＝6', '9＋6＝15'], async (B, h) => {
      const a = art(B, h, 3, { tint: 1, w: 9, m: all4, b: 0, cx: 184, cy: 178, s: 60 }); await a.now(() => split(a, h));
      await a.text(346, 150, '0＋3＋6＝9', { size: 20, c: 'red' }); await a.text(346, 180, '1＋2＋3＝6', { size: 20 }); await h.line([304, 190], [388, 190], { c: 'ink', w: 2.6, ms: 180 }); await a.text(346, 214, '9＋6＝15', { size: 22, c: 'red' })
    }, num('0, 3, 6의 합 9와 1, 2, 3의 합 6을 더하면 얼마일까요?', 15)),
    on('두 대각선도 15예요. 4, 5, 6은 모두 초록이고, 2, 5, 8은 색마다 둘째로 쓴 수예요.', ['4＋5＋6＝15', '2＋5＋8＝15'], async (B, h) => {
      const a = art(B, h, 3, { tint: 1, w: 9, m: all4, b: 0, s: 54, cx: 200, cy: 118 });
      await a.loop([0, 0], [2, 2], { c: 'green', r: .5, w: 4 }); await a.text(322, 236, '4＋5＋6＝15', { size: 22, c: 'green' }); await a.text(322, 260, '모두 초록', { size: 18, c: 'green' });
      await a.loop([0, 2], [2, 0], { c: 'red', r: .5, w: 4 }); await a.text(80, 236, '2＋5＋8＝15', { size: 22, c: 'red' }); await a.text(80, 260, '모두 둘째 수', { size: 18, c: 'red' })
    })
  ];
  /* 맨 윗줄 4, 9, 2와 첫째 세로줄 4, 3, 8을 (0, 3, 6)과 (1, 2, 3)으로 나누어 칸 옆에 쓴다 */
  const split = async (a, h) => {
    const G = a.D.g, two = async (v, x, y) => { const b = Math.floor((v - 1) / 3) * 3; await a.text(x - 15, y, b, { size: 23, c: 'red' }); await a.text(x, y, '＋', { size: 17, c: 'ink' }); await a.text(x + 15, y, v - b, { size: 23 }) };
    for (let c = 0; c < 3; c++) { const [x, y] = a.P([0, c]); await h.line([x, y - 32], [x, y - 43], { c: 'ink', w: 2.6, ms: 110 }); await two(G[0][c], x, y - 50) }
    for (let r = 1; r < 3; r++) { const [x, y] = a.P([r, 0]); await h.line([x - 32, y], [x - 43, y], { c: 'ink', w: 2.6, ms: 110 }); await two(G[r][0], x - 70, y + 8) }
  };
  const UD = [1, 2, 6, 25, 24, 20], LR = [4, 5, 10, 21, 16, 22];
  /* 5×5를 그리는 차례. L을 주면 1부터 25까지 대신 L(1)부터 L(25)까지의 수를 쓴다 */
  const write5 = L => async (B, h) => {
      const a = art(B, h, 5, { lab: L });
      for (let k = 0; k < 5; k++) { const v = k * 5 + 1, p = a.P(a.D.at[v]), q = a.P(a.D.at[v + 4]), g = await h.line([p[0] - 9, p[1] - 9], [q[0] + 9, q[1] + 9], { c: 'orange', w: 2.6, ms: 260 }); a.rub(g); for (let i = 0; i < 5; i++) await a.put(v + i); await h.line([q[0] + 16, q[1] + 13], [q[0] + 30, q[1] + 20], { c: 'blue', w: 2.4, ms: 90 }); await a.text(q[0] + 34, q[1] + 28, L ? `${L(v)}, …, ${L(v + 4)}` : `${v}∼${v + 4}`, { size: 17, an: 'start' }) }
      const [x, y] = a.P([2, 2]); await h.ring(x, y, 15, { c: 'red', w: 3 })
  };
  const up5 = L => async (B, h) => {
      const a = art(B, h, 5, { lab: L }); await a.wrote(); const [x, y] = a.P(a.D.at[1]); await a.text(x + 78, y + 8, '아래로 5칸', { size: 20, c: 'red' });
      for (const v of UD.slice(0, 3)) await carry(a, v, v === 1); const [p, q] = a.P(a.D.at[25]); await a.text(p + 70, q + 8, '위로 5칸', { size: 20, c: 'red' }); for (const v of UD.slice(3)) await carry(a, v)
  };
  const side5 = L => async (B, h) => {
      const a = art(B, h, 5, { lab: L }); await a.wrote(UD); const [x, y] = a.P(a.D.at[5]); await a.text(x + 20, y + 7, '왼쪽으로 5칸', { size: 18, c: 'red', an: 'start' });
      for (const v of LR.slice(0, 3)) await carry(a, v, v === 5); await a.text(6, 40, '오른쪽으로', { size: 17, c: 'red', an: 'start' }); await a.text(6, 60, '5칸', { size: 17, c: 'red', an: 'start' }); for (const v of LR.slice(3)) await carry(a, v);
      await a.text(330, 262, '3×4＝12(개)', { size: 21 })
  };
  const sum5 = (L, all = 65) => async (B, h) => {
      const a = art(B, h, 5, { b: 0, s: 36, cx: 108, cy: 126, lab: L }), G = a.D.g; await a.square();
      for (let r = 0; r < 5; r++) { const g = r < 3 && await a.loop(...row(r, 5), { ms: 420 }), y = a.P([r, 0])[1]; await a.text(300, y + 7, `${G[r].map(v => L ? L(v) : v).join('＋')}＝${all}`, { size: all > 99 ? 17 : 18.5 }); a.rub(g) }
      for (let c = 0; c < 5; c++) { const [x, y] = a.P([4, c]); await h.line([x, y + 22], [x, y + 33], { c: 'orange', w: 2.8, ms: 80 }); await a.text(x, y + 52, all, { size: 18, c: 'orange' }) }
      const [x, y] = a.P([2, 2]); await h.ring(x, y, 17, { c: 'red', w: 3.4 })
  };
  const make5 = [
    mid5,
    on('이번에는 블록을 붙이는 방법으로 만들어요. 5×5 칸에는 네 면에 블록을 4개씩 계단 모양으로 붙여요.', '4×4＝16(개)', async (B, h) => {
      const a = art(B, h, 5, { b: 0 }); if (!h.fast) for (let k = 0; k <= 16; k++) { a.d.pose({ b: k }); await h.wait(70) } else a.d.pose({});
      for (const [r, c, x, y] of [[-2, 2, 62, 0], [2, 6, 8, -48], [6, 2, 62, 10], [2, -2, 4, -48]]) { const [p, q] = a.P([r, c]); await a.text(p + x, q + y + 6, '4개', { size: 20 }) }
      await a.text(338, 262, '4×4＝16(개)', { size: 23, c: 'red' })
    }, num('붙인 블록은 모두 몇 개일까요?', 16, '개', '한 면에 4개씩, 네 면이에요.')),
    on('맨 위 블록에서 시작해 1부터 25까지 대각선으로 다섯 개씩 써요.', ['1, 2, 3, 4, 5', '6, 7, 8, 9, 10', '11, 12, 13, 14, 15', '…, 25'], write5(), num('대각선으로 쓰면 가운데 칸에는 어떤 수가 올까요?', 13, '', '셋째 대각선은 11, 12, 13, 14, 15예요.')),
    on('위와 아래로 나온 수를 다섯 칸씩 옮겨요.', ['1, 2, 6: 아래로 5칸', '20, 24, 25: 위로 5칸'], up5()),
    on('왼쪽과 오른쪽으로 나온 수도 다섯 칸씩 옮겨요.', ['4, 5, 10: 왼쪽으로 5칸', '16, 21, 22: 오른쪽으로 5칸', '옮긴 수: 3×4＝12(개)'], side5(), num('밖으로 나온 수는 모두 몇 개일까요?', 12, '개', '한 면에 3개씩이에요.')),
    on('어느 줄을 더해도 65이고, 가운데 수는 13이에요.', ['11＋24＋7＋20＋3＝65', '4＋12＋25＋8＋16＝65', '17＋5＋13＋21＋9＝65'], sum5(), num('5×5 마방진 한 줄의 합은 얼마일까요?', 65))
  ];
  const idea28 = [
    [say('가로줄을 하나씩 더해 볼게요.', ['6＋1＋8＝15', '7＋5＋3＝15', '2＋9＋4＝15'], seq([0, 1, 2])),
      say('세로줄과 대각선도 더해 볼게요.', ['세로 첫 줄: 6＋7＋2＝15', '대각선: 6＋5＋4＝15'], seq([3, 4, 5, 6, 7]), num('첫째 세로줄의 합은 얼마일까요?', 15, '', '6, 7, 2를 더해요.')),
      say('가운데 5를 지나는 줄은 네 개이고, 모두 합이 같아요.', '5를 지나는 줄: 4개', lineB(null, h => thru(h, [LN[1], LN[4], LN[6], LN[7]])))],
    [say('1부터 9까지를 한 번씩 놓아 가로, 세로, 대각선의 합을 모두 같게 만들었어요.', '1부터 9까지 한 번씩', lineB(null, h => thru(h, [LN[0], LN[3], LN[6]]))),
      say('이런 수의 배열을 마방진이라고 해요.', '마방진(Magic Square)', lineB(null, h => thru(h, [LN[2], LN[5], LN[7]])))],
    mid3,
    [say('첫째 가로줄은 6과 8이 있으니 15에서 빼면 돼요.', '15－6－8＝1', mg([1, 3, 8], {}, F([1]), ['c1']), num('첫째 가로줄의 빈칸에는 어떤 수가 들어갈까요?', 1)),
      say('둘째 가로줄도 같은 방법이에요.', '15－5－3＝7', mg([1, 3, 8], {}, F([1, 3]), ['c3']), num('둘째 가로줄의 빈칸에는 어떤 수가 들어갈까요?', 7)),
      say('마지막 가로줄도 15에서 두 수를 빼요.', '15－2－9＝4', mg([1, 3, 8], {}, F([1, 3, 8]), ['c8']), num('맨 아래 줄의 빈칸에는 어떤 수가 들어갈까요?', 4))],
    make3, why3, make5
  ];
  /* 힌트 방: 가운데 수 구하기의 차례를 문제마다 나누어 쓰고, 마지막 문제에서 두 방법으로 완성한다 */
  const rowSum = k => async (B, h) => {
    const a = midArt(B, h); await a.now(async () => { await pairs(h, one9, 4); await left5(h); if (k) await h.hand(300, 158, '10×4＋5＝45', { size: 23 }) });
    if (!k) return h.hand(300, 200, '10×4＋5＝45', { size: 25, c: 'red' });
    const rows = async () => { for (let r = 0; r < 3; r++) { const y = a.P([r, 0])[1]; await h.arrow([44, y], [194, y], { c: 'orange', w: 3.4, ms: 260 }) } await h.hand(300, 200, '세 줄의 합 45', { size: 20, c: 'orange' }) };
    if (k === 1) return rows(); await a.now(rows); return h.hand(300, 236, '45÷3＝15', { size: 25, c: 'red' })
  };
  const hint28 = [
    [on('합이 10이 되는 수끼리 짝지으면 4쌍이에요.', ['1＋9＝10', '2＋8＝10', '3＋7＝10', '4＋6＝10'], mid3[0].go, num('합이 10인 짝은 모두 몇 쌍일까요?', 4, '쌍')),
      on('네 쌍과 짝이 없는 5를 더하면 45예요.', '10×4＋5＝45', rowSum(0), num('1부터 9까지의 합은 얼마일까요?', 45))],
    [on('가로 세 줄을 모두 더하면 1부터 9까지의 합인 45예요.', '세 줄의 합: 45', rowSum(1), num('1부터 9까지의 합은 얼마일까요?', 45, '', '(1＋9)처럼 짝지어 보세요.')),
      on('세 줄의 합이 같아야 하니 3으로 나눠요.', '45÷3＝15', rowSum(2), num('한 줄의 합은 얼마일까요?', 15))],
    [on('끝에서부터 합이 10인 짝을 지으면 5가 남아요.', ['1＋9＝10', '2＋8＝10', '3＋7＝10', '4＋6＝10', '남는 수: 5'], mid3[0].go, num('짝이 없는 수는 무엇일까요?', 5)),
      mid3[2]],
    [on('첫째 방법은 가운데 수 구하기예요. 짝이 없는 5를 가운데에 쓰면 마주 보는 두 수의 합은 10이에요.', ['가운데 수: 5', '15－5＝10'], mid3[2].go, num('한 줄의 합 15에서 5를 빼면 얼마일까요?', 10)),
      mid3[3], mid3[4],
      on('둘째 방법은 블록 붙이기예요. 3×3 칸의 네 면 가운데에 블록을 하나씩 붙여요.', '붙인 블록: 4개', make3[0].go), make3[1], make3[2], make3[3],
      on('어느 줄을 더해도 15예요. 반 바퀴 돌리면 첫째 방법으로 만든 마방진과 같아요.', ['4＋9＋2＝15', '3＋5＋7＝15', '8＋1＋6＝15'], make3[4].go, make3[4].ask)]
  ];
  /* 5×5 마방진의 ★을 두 가지 방법으로 푼다: 가운데 수 구하기, 블록 붙이기. at(k)는 k번째(0부터) 수 */
  const both5 = at => {
    const L = v => at(v - 1), lo = L(1), hi = L(25), mid = L(13), S2 = lo + hi, all = mid * 25, line = mid * 5, ye = x => josa(x, '이에요', '예요');
    const items = [lo, L(2), L(3), '…', mid, '…', L(23), L(24), hi], big = hi > 99 ? 18 : 20;
    const base = async (B, h, k, star = 1) => { const a = art(B, h, 5, { b: 0, s: 26, cx: 112, cy: 212 }), [x, y] = a.P([2, 2]); await a.now(async () => { await pairs(h, items, k); if (star) await h.hand(x, y + 7, '★', { size: 20, c: 'red' }) }); return a };
    const eq = (h, i, ms) => h.hand(300, 158 + i * 27, `${L(i + 1)}＋${L(25 - i)}＝${S2}`, { size: 21, c: HUE4[i], ms });
    return [
      on(`첫째 방법은 가운데 수 구하기예요. ${josa(lo, '과', '와')} ${josa(hi, '을', '를')} 짝지으면 ${ye(S2)}. ${josa(L(2), '과', '와')} ${L(24)}도 ${ye(S2)}.`, [`${lo}＋${hi}＝${S2}`, `${L(2)}＋${L(24)}＝${S2}`], async (B, h) => { await base(B, h, 0); for (let i = 0; i < 2; i++) { await arc(h, i); await eq(h, i) } }, num(`${josa(L(2), '과', '와')} 짝지어 합이 ${josa(S2, '이', '가')} 되는 수는 무엇일까요?`, L(24))),
      on(`끝에서부터 계속 짝지으면 12쌍이 되고, ${josa(mid, '이', '가')} 혼자 남아요.`, ['짝: 12쌍', `남는 수: ${mid}`], async (B, h) => { const a = await base(B, h, 2); await a.now(async () => { await eq(h, 0); await eq(h, 1) }); await arc(h, 2); await eq(h, 2); await h.hand(300, 239, '…, 모두 12쌍', { size: 20, c: 'ink' }); await left5(h); await h.hand(RX(4), RY + 30, '남는 수', { size: 17, c: 'red' }) }, num('짝이 없는 수는 무엇일까요?', mid, '', '가운데에 있는 수가 혼자 남아요.')),
      on(`짝이 없는 ${josa(mid, '이', '가')} 가운데 ★에 들어가요. 마주 보는 두 칸에는 합이 ${S2}인 짝을 써요.`, [`★＝${mid}`, `마주 보는 두 수: ${S2}`], async (B, h) => { const a = await base(B, h, 3, 0), [x, y] = a.P([2, 2]); await a.now(() => left5(h)); const p = await h.path(`M${RX(4) - 8} ${RY + 10}Q${RX(4) - 26} ${y - 56} ${x + 14} ${y - 14}m12 -1l-12 1l3 -12`, { c: 'red', w: 3, ms: 520 }); await h.hand(x, y + 7, mid, { size: 19, c: 'red' }); await h.wait(300); a.rub(p); for (const [k, Q] of [[[1, 2], [3, 2]], [[2, 1], [2, 3]], [[1, 1], [3, 3]], [[3, 1], [1, 3]]].entries()) for (const z of Q) await h.ring(...a.P(z), 7, { c: HUE4[k], w: 2.6, ms: 90 }); await h.hand(300, 178, `★＝${mid}`, { size: 26, c: 'red' }); await h.hand(300, 212, '마주 보는 두 수', { size: 18 }); await h.hand(300, 236, `합 ${S2}`, { size: 20 }) }),
      on('25개의 수를 모두 더해 5로 나누면 한 줄의 합이에요.', [`${mid}×25＝${all}`, `${all}÷5＝${line}`], async (B, h) => { const a = await base(B, h, 3, 0); await a.now(async () => { await left5(h); const [x, y] = a.P([2, 2]); await h.hand(x, y + 7, mid, { size: 19, c: 'red' }) }); await h.hand(300, 170, `${mid}×25＝${all}`, { size: 22 }); for (let r = 0; r < 5; r++) { const y = a.P([r, 0])[1]; if (r !== 2) await h.arrow([52, y], [172, y], { c: 'orange', w: 2.6, ms: 150, head: 7 }) } await h.hand(300, 208, `${all}÷5＝${line}`, { size: 24, c: 'red' }) }, num('한 줄의 합은 얼마일까요?', line, '', `${josa(all, '을', '를')} 5로 나눠요.`)),
      on(`둘째 방법은 블록 붙이기예요. 네 면에 블록을 계단 모양으로 붙이고 ${lo}부터 대각선으로 다섯 개씩 써요. 가운데 칸에 ${josa(mid, '이', '가')} 와요.`, [`첫째 대각선: ${lo}, …, ${L(5)}`, `가운데 칸: ${mid}`], write5(L), num('대각선으로 쓰면 가운데 칸에는 어떤 수가 올까요?', mid, '', '셋째 대각선의 가운데 수예요.')),
      on('밖으로 나온 수 12개를 다섯 칸씩 옮겨 맞은편 빈칸에 써요.', '3×4＝12(개)', async (B, h) => { if (!h.fast) { await up5(L)(B, h); await h.wait(350) } await side5(L)(B, h) }, num('밖으로 나온 수는 모두 몇 개일까요?', 12, '개', '한 면에 3개씩이에요.')),
      on(`어느 줄을 더해도 ${ye(line)}. 두 방법 모두 ★은 ${ye(mid)}.`, [`한 줄의 합: ${line}`, `★＝${mid}`], sum5(L, line), num('★에 들어갈 수는 무엇일까요?', mid))
    ]
  };
  window.MAGIC5 = both5;
  const book28 = [both5(k => k + 1)];
  /* 빈칸이 하나만 남은 줄부터 채운다 */
  const solveMagic = (g, hid) => {
    const n = g.length, f = g.flat(), known = f.map((v, i) => hid.includes(i) ? null : v), L = LINE(n), name = q => { const k = L.indexOf(q); const o = ['첫', '둘', '셋', '넷', '다섯']; return k < n ? `위에서 ${o[k]}째 가로줄` : k < 2 * n ? `왼쪽에서 ${o[k - n]}째 세로줄` : k === 2 * n ? '오른쪽 아래로 가는 대각선' : '왼쪽 아래로 가는 대각선' };
    let S = 0; const full = L.find(q => q.every(i => known[i] !== null));
    const why = full ? { S: sum(full.map(i => known[i])), f: `${join(full.map(i => known[i]))}＝${sum(full.map(i => known[i]))}`, t: '빈칸이 없는 줄을 먼저 더하면 한 줄의 합을 알 수 있어요.' } : n === 3 && known[4] !== null ? { S: known[4] * 3, f: `${known[4]}×3＝${known[4] * 3}`, t: '3×3 마방진의 한 줄의 합은 가운데 수의 3배예요.' } : null;
    S = why ? why.S : sum(g[0]);
    const order = [];
    for (let go = 1; go;) { go = 0; for (const q of L) { const e = q.filter(i => known[i] === null); if (e.length === 1) { const rest = q.filter(i => i !== e[0]).map(i => known[i]); known[e[0]] = S - sum(rest); order.push({ i: e[0], v: known[e[0]], rest, q, name: name(q) }); go = 1 } } }
    return { S, why, order };
  };
  const chunk = (a, m) => Array.from({ length: Math.ceil(a.length / m) }, (_, i) => a.slice(i * m, i * m + m));
  /* 빈칸 채우기: 적혀 있는 수는 그대로 두고, 구한 수를 칸에 손글씨로 쓴다. 가운데 수를 알면 먼저 쓴다 */
  const fill28 = (g, hid, per, first) => {
    const n = g.length, k = (n * n - 1) / 2, mid = first.mid && hid.includes(k), M = solveMagic(g, mid ? hid.filter(i => i !== k) : hid), at = i => [Math.floor(i / n), i % n];
    const draw = async (B, h, upto) => {
      const a = art(B, h, n, { b: 0, s: n === 5 ? 36 : 52, cx: 104, cy: 142 }), w = (i, v, c) => { const [x, y] = a.P(at(i)); return h.hand(x, y + a.s * .22, v, { size: a.s * .66, c }) };
      await a.now(async () => { g.flat().forEach((v, i) => { if (!hid.includes(i)) a.print(at(i), v) }); if (mid && upto >= 0) await w(k, g.flat()[k], 'red'); for (const e of M.order.slice(0, Math.max(0, upto))) await w(e.i, e.v, 'blue') }); return { a, w }
    };
    const start = async (B, h) => { const { a, w } = await draw(B, h, -1); if (first.line) { const q = first.line(M); await a.loop(at(q[0]), at(q[n - 1]), { c: 'orange' }) } else { if (mid) await w(k, g.flat()[k], 'red'); const [x, y] = a.P(at(k)); await h.ring(x, y, a.s * .46, { c: 'red', w: 3 }) } for (const [i, t] of [].concat(first.f).entries()) await h.hand(300, 112 + i * 40, t, { size: t.length > 13 ? 18 : 23, c: i ? 'red' : 'blue' }) };
    return [on(first.t, first.f, start, num('한 줄의 합은 얼마일까요?', M.S, '', first.tip)), ...chunk(M.order, per).map((gr, j) => on('빈칸이 하나만 남은 줄을 찾아 한 줄의 합에서 나머지를 빼요.', gr.map(e => `${M.S}－${e.rest.join('－')}＝${e.v}`), async (B, h) => {
      const { a, w } = await draw(B, h, j * per); for (const [i, e] of gr.entries()) { const o = await a.loop(at(e.q[0]), at(e.q[n - 1]), { c: 'orange', ms: 420 }); await h.hand(300, 84 + i * 44, `${M.S}－${e.rest.join('－')}＝${e.v}`, { size: n === 5 ? 18 : 21 }); await w(e.i, e.v, 'blue'); if (!h.fast) await h.wait(260); a.rub(o) }
    }, num(`${gr[0].name}의 빈칸에는 어떤 수가 들어갈까요?`, gr[0].v, '', '한 줄의 합에서 보이는 수를 모두 빼요.')))]
  };
  const hard28 = q => fill28(q.d.p.g, q.d.p.hid, 3, { mid: 1, t: '1부터 25까지 합이 26이 되게 짝지으면 13이 남아요. 가운데 수는 13이고, 한 줄의 합은 13의 5배예요.', f: ['가운데 수: 13', '13×5＝65'], tip: '1부터 25까지의 합 325를 5로 나눠도 돼요.' });
  const play28 = q => {
    const { g, hid } = q.d.p, own = g[1][1] === 5 && sum(g[0]) === 15, per = Math.ceil(hid.length / 2);
    if (own) return fill28(g, hid, per, { mid: 1, t: '합이 10이 되게 짝지으면 5가 남아요. 가운데 수는 5이고, 한 줄의 합은 45를 3으로 나눈 수예요.', f: ['가운데 수: 5', '45÷3＝15'] });
    const { why } = solveMagic(g, hid), line = LINE(3).find(l => l.every(i => !hid.includes(i))); return fill28(g, hid, per, { t: why.t, f: why.f, line: line && (() => line) })
  };

  /* ===== 2-10 다트 ===== */
  const D = B => B.d();
  const darts = (p, v, got, o = {}, ms = 380) => async (B, h) => { h.clear(); D(B).set({ p, ...o }); for (let k = h.fast || !v.length ? v.length : 1; k <= v.length; k++) { D(B).place(v.slice(0, k), got); if (k < v.length) await h.wait(ms) } };
  const cap = (go, t, o = {}) => async (B, h) => { await go(B, h); await note(h, 200, 288, t, { size: 21, ...o }) };
  const P9 = [1, 5, 9], P7 = [1, 4, 7];
  const idea210 = [
    [say('파란 곳에 꽂히면 1점이에요.', '파란 곳: 1점', darts(P9, [1], [], { zones: 1 })),
      say('흰 곳은 5점, 가운데 붉은 원은 9점이에요.', ['흰 곳: 5점', '붉은 원: 9점'], darts(P9, [1, 5, 9], [], { zones: 1 }), num('가운데 붉은 원에 꽂히면 몇 점일까요?', 9, '점'))],
    [say('세 곳에 하나씩 꽂혔으니 점수를 모두 더해요.', '9＋5＋1＝15(점)', darts(P9, [9, 5, 1], []), num('9점, 5점, 1점을 더하면 몇 점일까요?', 15, '점')),
      say('9는 5보다 4 크고 1은 4 작으니, 5점을 세 번 맞힌 것과 같아요.', '5×3＝15(점)', darts(P9, [5, 5, 5], []))],
    [say('1점은 4점보다 3점 작고, 7점은 4점보다 3점 커요.', ['4－3＝1', '4＋0＝4', '4＋3＝7'], darts(P7, [1, 4, 7], []), num('7점은 4점보다 몇 점 클까요?', 3, '점')),
      say('그래서 세 점수는 4－3, 4＋0, 4＋3으로 쓸 수 있어요.', '3점씩 차이 나요', cap(darts(P7, [1, 4, 7], []), '4－3, 4＋0, 4＋3'))]
  ];
  const hg = (n, k) => ({ n, goal: k });
  const hint210 = [
    [say('한 번 던지면 세 칸 가운데 한 곳이에요. 4점에서 3점씩 차이 나요.', ['4－3＝1', '4＋0＝4', '4＋3＝7'], async (B, h) => { await darts(P7, [1], [1], hg(1, 3))(B, h); for (const [v, got] of [[4, [1, 4]], [7, [1, 4, 7]]]) { await h.wait(500); D(B).place([v], got) } }, num('한 번 던져 얻을 수 있는 가장 낮은 점수는?', 1, '점')),
      say('그래서 1점, 4점, 7점 세 가지예요.', '1, 4, 7점', darts(P7, [7], [1, 4, 7], hg(1, 3)))],
    [say('두 개 모두 1점이면 2점이에요. 하나를 4점으로 바꾸면 3점씩 커져요.', ['1＋1＝2', '1＋4＝5', '1＋7＝8'], async (B, h) => { for (const [v, got] of [[[1, 1], [2]], [[1, 4], [2, 5]], [[1, 7], [2, 5, 8]]]) { await darts(P7, v, got, hg(2, 5), 100)(B, h); await h.wait(500) } }, num('1점과 1점을 맞히면 몇 점일까요?', 2, '점')),
      say('4점과 7점, 7점과 7점도 던져 보아요.', ['4＋7＝11', '7＋7＝14'], async (B, h) => { for (const [v, got] of [[[4, 7], [2, 5, 8, 11]], [[7, 7], [2, 5, 8, 11, 14]]]) { await darts(P7, v, got, hg(2, 5), 100)(B, h); await h.wait(500) } }, num('7점을 두 번 맞히면 몇 점일까요?', 14, '점')),
      say('4×2＝8에서 3의 배수만큼 떨어진 점수 5가지예요.', ['4×2＝8', '2, 5, 8, 11, 14점'], darts(P7, [7, 7], [2, 5, 8, 11, 14], hg(2, 5)), num('두 번 던져 얻을 수 있는 점수는 몇 가지일까요?', 5, '가지'))],
    [say('세 개 모두 1점이면 가장 낮은 점수예요.', '1＋1＋1＝3', darts(P7, [1, 1, 1], [3], hg(3, 7)), num('세 번 모두 1점을 맞히면 몇 점일까요?', 3, '점')),
      say('한 다트를 한 칸씩 안쪽으로 옮길 때마다 3점씩 커져요.', ['3, 6, 9, 12', '15, 18, 21점'], async (B, h) => { const L = [[1, 1, 4], [1, 4, 4], [4, 4, 4], [4, 4, 7], [4, 7, 7], [7, 7, 7]], got = [3]; for (const v of h.fast ? L.slice(-1) : L) { const n = L.indexOf(v); await darts(P7, v, [3, 6, 9, 12, 15, 18, 21].slice(0, n + 2), hg(3, 7), 60)(B, h); await h.wait(450) } }, num('세 번 모두 7점을 맞히면 몇 점일까요?', 21, '점')),
      say('4×3＝12에서 3의 배수만큼 떨어진 7가지예요.', ['4×3＝12', '3부터 21까지 7가지'], darts(P7, [7, 7, 7], [3, 6, 9, 12, 15, 18, 21], hg(3, 7)), num('세 번 던져 얻을 수 있는 점수는 몇 가지일까요?', 7, '가지'))]
  ];
  const combo = (n, hi, lo) => [...Array(hi).fill(9), ...Array(n - hi - lo).fill(5), ...Array(lo).fill(1)];
  const book210 = [[
    say('1점, 5점, 9점은 5점에서 4점씩 차이 나요.', ['5－4＝1, 5＋0＝5', '5＋4＝9'], darts(P9, [1, 5, 9], []), num('9점은 5점보다 몇 점 클까요?', 4, '점')),
    say('작은 경우부터 볼게요. 한 번이면 1, 5, 9이고, 두 번이면 2점부터 4점씩 커져요.', ['한 번: 1, 5, 9', '두 번: 2, 6, 10, 14, 18'], async (B, h) => { await darts(P9, [1, 9], [2, 6, 10], {})(B, h); await h.wait(600); D(B).place([9, 9], [2, 6, 10, 14, 18]) }, num('1점과 9점을 맞히면 모두 몇 점일까요?', 10, '점')),
    say('던진 횟수가 □번이면 점수는 5×□에서 4의 배수만큼 떨어져요. 예은이는 10번이에요.', ['5×10＝50', '50－45＝5'], cap(darts(P9, combo(10, 0, 0), []), '예은: 50에서 45까지', {}), num('예은이의 점수 45는 50과 얼마 차이 날까요?', 5, '점')),
    say('유준이는 13번이니 65와 견주어요.', ['5×13＝65', '65－57＝8'], cap(darts(P9, combo(13, 0, 2), [], {}, 120), '유준: 65에서 57까지'), num('65와 57은 얼마 차이 날까요?', 8, '점')),
    say('유건이는 16번이니 80과 견주어요.', ['5×16＝80', '80－64＝16'], cap(darts(P9, combo(16, 0, 4), [], {}, 110), '유건: 80에서 64까지'), num('80과 64는 얼마 차이 날까요?', 16, '점')),
    say('8과 16은 4의 배수이지만 5는 아니에요. 그래서 거짓말을 한 사람은 예은이에요.', ['5÷4＝1…1', '거짓말: 예은'], darts(P9, [], []), pick('거짓말을 한 사람은 누구일까요?', ['예은', '유준', '유건'], 0))
  ]];
  const hard210 = q => {
    const p = q.d.p, P3 = [p.b - p.d, p.b, p.b + p.d], mk = i => { const t = p.T[i], k = (p.S[i] - t * p.b) / p.d; if (!Number.isInteger(k) || Math.abs(k) > t) return Array(t).fill(p.b); return [...Array(Math.abs(k)).fill(p.b + Math.sign(k) * p.d), ...Array(t - Math.abs(k)).fill(p.b)] };
    return [say(`세 점수는 ${p.b}점에서 ${p.d}점씩 차이 나요.`, [`${p.b}－${p.d}＝${p.b - p.d}`, `${p.b}＋${p.d}＝${p.b + p.d}`], darts(P3, P3, []), num(`가장 높은 점수는 ${p.b}점보다 몇 점 클까요?`, p.d, '점')),
      ...p.N.map((n, i) => { const e = p.T[i] * p.b, g = Math.abs(p.S[i] - e); return say(`${J(n, '은', '는')} ${p.T[i]}번 던졌으니 ${p.b}×${p.T[i]}에서 얼마나 떨어졌는지 봐요.`, [`${p.b}×${p.T[i]}＝${e}`, `${Math.max(e, p.S[i])}－${Math.min(e, p.S[i])}＝${g}`], cap(darts(P3, mk(i), [], {}, 70), `${n}: ${e}에서 ${p.S[i]}까지`), num(`${J(n, '은', '는')} ${J(e, '과', '와')} 몇 점 차이 날까요?`, g, '점')) }),
      say(`차이가 ${p.d}의 배수가 아닌 사람이 잘못 말했어요. ${p.N[p.v]}의 점수는 나올 수 없어요.`, `거짓말: ${p.N[p.v]}`, darts(P3, [], []), pick('점수를 잘못 말한 사람은 누구일까요?', p.N, p.v))];
  };
  const play210 = q => {
    const { n, T: t, b, d } = q.d, P3 = [b - d, b, b + d], k = (t - n * b) / d, diff = Math.abs(t - n * b), m = Math.abs(k);
    const o = { n, T: t }, set = v => darts(P3, v, [], o, 250);
    const base = say(`먼저 모두 ${b}점에 맞혔다고 생각해요.`, `${b}×${n}＝${n * b}`, set(Array(n).fill(b)), num(`${n}개를 모두 ${b}점에 맞히면 몇 점일까요?`, n * b, '점'));
    if (!k) return [base, say('목표와 같으니 모두 가운데 점수에 맞히면 돼요.', `${b}×${n}＝${t}`, set(Array(n).fill(b)))];
    const v = [...Array(m).fill(b + Math.sign(k) * d), ...Array(n - m).fill(b)];
    return [base, say('목표와 얼마나 차이 나는지 구해요.', `${Math.max(t, n * b)}－${Math.min(t, n * b)}＝${diff}`, set(Array(n).fill(b)), num(`목표 ${t}점과 ${n * b}점은 몇 점 차이일까요?`, diff, '점')),
      say(`다트 하나를 ${k > 0 ? '안' : '바깥'}쪽으로 옮길 때마다 ${d}점씩 ${k > 0 ? '커져요' : '작아져요'}. 그래서 ${m}개를 옮겨요.`, [`${diff}÷${d}＝${m}(개)`, `${join(v)}＝${t}`], set(v), num(`${d}점씩 몇 개를 옮기면 될까요?`, m, '개'))];
  };

  Object.assign(HOW, {
    '2-2': { idea: idea22, hint: hint22, book: book22, hard: (s, i, q) => hard22(q), play: (s, i, q) => play22(q) },
    '2-3': { idea: (s, i, q) => idea23(q)[i], hint: hint23, book: book23, hard: (s, i, q) => hard23(q), play: (s, i, q) => play23(q) },
    '2-4': { idea: idea24, hint: hint24, book: book24, hard: (s, i, q) => hard24(q), play: (s, i, q) => play24(q) },
    '2-5': { idea: idea25, hint: hint25, book: book25, hard: (s, i, q) => hard25(q), play: (s, i, q) => play25(q) },
    '2-6': { idea: idea26, hint: hint26, book: book26, hard: (s, i, q) => hard26(q), play: (s, i, q) => play26(q) },
    '2-7': { idea: idea27, hint: hint27, book: book27, hard: (s, i, q) => hard27(q), play: (s, i, q) => play27(q) },
    '2-8': { idea: idea28, hint: hint28, book: book28, hard: (s, i, q) => hard28(q), play: (s, i, q) => play28(q) },
    '2-10': { idea: idea210, hint: hint210, book: book210, hard: (s, i, q) => hard210(q), play: (s, i, q) => play210(q) }
  });
})();
