/* 미션 방의 새 문제: 2-6, 2-7, 2-8, 2-9, 2-10. Object.assign(GAME[id],{twin})
   책과 같은 것을 같은 길로 묻고 수만 바꾼다. n=0,1,2는 정해 둔 문제, n>=3은 n에서 씨앗을 정해 만든다. */
(() => {
  const ye = v => josa(v, '이에요', '예요');
  const sum = tot2, join = a => a.join('＋');
  const say = (t, f, go, ask) => ({ t, ...(f ? { f } : {}), ...(go ? { go } : {}), ...(ask ? { ask } : {}) });
  const num = (q, a, u = '', tip) => ({ q, a, ...(u ? { u } : {}), ...(tip ? { tip } : {}) });
  const pick = (q, picks, a, tip) => ({ q, picks, a, ...(tip ? { tip } : {}) });
  const note = (h, x, y, t, o = {}) => h.text(x, y, t, { bg: 1, size: 21, ...o });
  const rnd = (n, k) => { const r = R0(n * 7919 + k); r(); return (a, b) => a + Math.floor(r() * (b - a + 1)) };
  /* 정해 둔 셋 다음부터는 만든다. 정해 둔 문제와 같은 것은 건너뛴다 */
  const pickN = (n, fixed, make) => {
    if (n < fixed.length) return fixed[n];
    const used = fixed.map(p => JSON.stringify(p));
    for (let i = 0; i < 500; i++) { const p = make(n + i * 1009); if (p && !used.includes(JSON.stringify(p))) return p }
    throw Error('새 문제를 만들지 못함 ' + n);
  };

  /* ===== 2-6 달력 ===== */
  const HOL = { 3: [4, 5, '식목일'], 4: [5, 5, '어린이날'], 5: [6, 6, '현충일'], 6: [7, 17, '제헌절'], 7: [8, 15, '광복절'], 9: [10, 9, '한글날'], 11: [12, 25, '크리스마스'] };
  const FIX6 = [{ y: 2027, m: 5 }, { y: 2023, m: 4 }, { y: 2029, m: 6 }];
  const make6 = n => {
    const I = rnd(n, 26), y = I(2021, 2060), m = +Object.keys(HOL)[I(0, 6)];
    const L = [1, 2, 3].filter(i => leapY(y + i));
    if (L.length !== 1 || (dayNo(y + 3, HOL[m][0], HOL[m][1]) - dayNo(y, m, 1)) % 7 === 0) return null;
    return { y, m };
  };
  const at = (y, m, v) => { const k = wdOf(y, m, 1) + v - 1; return [48 + (k % 7 + .5) * 180 / 7, 63 + (Math.floor(k / 7) + 1) * 19.5 + 9.25] };
  const hops = async (h, y, m, days) => { for (let i = 1; i < days.length; i++) { const a = at(y, m, days[i - 1]), b = at(y, m, days[i]); await h.arrow([a[0] + 10, a[1] + 2], [b[0] + 10, b[1] - 2], { c: 'blue', w: 2.4, head: 6 }) } };
  const see = (page, w, k, extra) => async (B, h) => { h.clear(); B.c().set({ page }); B.c().see(page, w, k); if (extra) await extra(h) };
  const flip = (pages, w, k) => async (B, h) => { h.clear(); B.c().set({ page: pages[0] }); for (const p of h.fast ? pages.slice(-1) : pages) { B.c().see(p, w, k); await h.wait(420) } };
  const twin26 = n => {
    const { y, m } = pickN(n, FIX6, make6), [M, D, name] = HOL[m], Y = y + 3;
    const sw = WDAY[wdOf(y, m, 1)], i = wdOf(y, m, 1), v = wdOf(Y, M, D);
    const yrs = [1, 2, 3].map(k => leapY(y + k) ? 366 : 365), L = y + [1, 2, 3].find(k => leapY(y + k));
    const s3 = sum(yrs), mo = dayNo(Y, M, 1) - dayNo(Y, m, 1), rest = D - 1, total = s3 + mo + rest, q = Math.floor(total / 7), r = total % 7;
    const weeks = span2(0, Math.floor(rest / 7)).map(k => 1 + 7 * k), tail = span2(weeks[weeks.length - 1] + 1, D);
    const day = (h, v, c) => h.ring(...at(Y, M, v), 9.5, { c, w: 2.2 });
    const lastSay = `${M}월 1일부터 ${D}일까지는 ${rest}일이에요.` + (weeks.length > 1 ? ` 7일씩 건너뛰${tail.length ? `고 ${tail.length}일 더 가요.` : '면 돼요.'}` : '');
    return [{
      q: `${y}년 ${m}월 1일은 ${sw}입니다. ${Y}년 ${name}${name === '크리스마스' ? '' : `(${M}월 ${D}일)`}${josa(name, '은', '는').slice(name.length)} 무슨 요일일까요?`,
      sub: '(보통 1년은 365일이지만 윤년인 해는 2월 29일까지 있어 366일입니다.)', src: NEW, bub: `${y}년부터 ${Y}년 사이에 윤년인 해를 찾아보세요.`,
      kind: 'pick', picks: WDAY, a: v,
      go: b => b.c().set({ page: [y, m, 1], wheel: i }), after: b => b.c().page(Y, M, D),
      tips: [`${y}년 ${m}월 1일부터 ${Y}년 ${m}월 1일까지 며칠이 지나는지 먼저 구해 보세요.`,
        `${L}년은 윤년이라 366일이에요. 그 3년의 날수에 ${m}월 1일부터 ${M}월 ${D}일까지의 날수를 더해요.`,
        `지난 날수를 7로 나눈 나머지만큼 ${sw}에서 요일이 밀려요.`],
      win: `${join(yrs)}＝${s3}, ${s3}＋${mo}＋${rest}＝${total}${ye(total).slice(String(total).length)}. ${total}÷7＝${q}…${r}이므로 ${sw}에서 ${r}일이 지난 ${ye(WDAY[v])}.`,
      how: [
        say(`${y}년 ${m}월 1일부터 ${Y}년 ${m}월 1일까지 3년이에요. 그 사이에 ${L}년 2월 29일이 있어요.`, `${join(yrs)}＝${s3}(일)`, flip([[y, m, 1], [L, 2, 29], [Y - 1, m, 1], [Y, m, 1]]), num(`${y}년 ${m}월 1일부터 3년은 며칠일까요?`, s3, '일', '윤년이 들어 있는 해는 366일이에요.')),
        say(`${m}월 1일부터 ${M}월 1일까지는 ${mo}일이에요.`, `${s3}＋${mo}＝${s3 + mo}(일)`, flip([[Y, m, 1], [Y, M, 1]]), num(`${m}월 1일부터 ${M}월 1일까지 며칠일까요?`, mo, '일', `${m}월이 며칠까지 있는지 생각해요.`)),
        say(lastSay, `${s3 + mo}＋${rest}＝${total}(일)`, see([Y, M, D], undefined, 0, async h => { await hops(h, Y, M, weeks); for (const v of tail) await day(h, v, 'orange'); if (!tail.length) await day(h, D, 'orange') }), num(`${y}년 ${m}월 1일부터 ${name}까지 며칠일까요?`, total, '일')),
        say(`${total}일을 7일씩 묶고 남는 날을 구해요.`, `${total}÷7＝${q}…${r}`, see([Y, M, D], i, 0), num(`${josa(total, '을', '를')} 7로 나눈 나머지는 얼마일까요?`, r)),
        say(`${sw}에서 ${r}일 뒤니까 ${ye(WDAY[v])}.`, `${sw}＋${r}일: ${WDAY[v]}`, see([Y, M, D], i, r), pick(`${Y}년 ${josa(name, '은', '는')} 무슨 요일일까요?`, WDAY, v))
      ]
    }];
  };

  /* ===== 2-7 팔린드롬수. 책의 시계: 한 자리 시는 한 자리로, 밤 12시는 00 : 00 ===== */
  const FIX7 = [{ h: 6, H: 22 }, { h: 0, H: 11 }, { h: 4, H: 17 }];
  const make7 = n => { const I = rnd(n, 27); return { h: I(2, 8), H: I(12, 23) } };
  const rv = t => +[...String(t)].reverse().join('');
  const hm = (h, m) => `${h || '00'} : ${String(m).padStart(2, '0')}`;
  const tick = times => async (B, h) => { h.clear(); B.c().set({ t: times[0] }); const L = h.fast ? times.slice(-1) : times; let k = times.length - L.length; for (const t of L) { B.c().show(t, times.slice(0, ++k)); await h.wait(420) } };
  const words = (L, t) => async (B, h) => { h.clear(); B.c().set({ t }); B.c().show(t); for (let i = 0; i < L.length; i++) await note(h, 200, 168 + i * 34, L[i], { size: 22 }) };
  const chunk = (a, m) => Array.from({ length: Math.ceil(a.length / m) }, (_, i) => a.slice(i * m, i * m + m));
  const twin27 = n => {
    const { h: h1, H: h2 } = pickN(n, FIX7, make7);
    const pals = span2(h1 * 60, h2 * 60 + 59).filter(t => isPal(clk(t).replace(':', ''))), of = (a, b) => pals.filter(t => Math.floor(t / 60) >= a && Math.floor(t / 60) <= b);
    const first = h1 || 1, one = of(first, first), ones = of(first, 9), mid = of(10, Math.min(15, h2)), late = of(20, h2), zero = h1 ? [] : of(0, 0), total = pals.length;
    const midEnd = Math.min(15, h2), noEnd = Math.min(19, h2);
    const range = (a, b) => a === b ? `${a}시` : `${a}시~${b}시`;
    const span = `${hm(h1, 0)}부터 ${hm(h2, 59)}까지`;
    const how = [];
    if (!h1) how.push(say('밤 12시는 00 : 00으로 보여요. 0000은 팔린드롬수이고, 00시의 다른 시각은 아니에요.', '00 : 00 → 1번', tick(zero), num('00시에 나타나는 팔린드롬수는 몇 번일까요?', 1, '번', '거꾸로 읽어도 같아야 해요.')));
    how.push(say(`${first}시에는 거꾸로 읽어도 같으려면 분의 끝자리가 ${first}이어야 해요.`.replace(/([2459])이어야/, '$1여야'), `${first}시: ${first}:0${first}~${first}:5${first} → ${one.length}번`, tick(one), num(`${first}시에 나타나는 팔린드롬수는 몇 번일까요?`, one.length, '번', `${first}:0${first}, ${first}:1${first}, …을 세어 봐요.`)));
    how.push(say(`${first + 1}시부터 9시까지도 ${first}시와 똑같이 6번씩이에요.`, `${range(first, 9)}: 6×${10 - first}＝${ones.length}(번)`, tick(ones), num(`${first}시부터 9시까지는 모두 몇 번일까요?`, ones.length, '번', `6번씩 ${10 - first}시간이에요.`)));
    how.push(say(`10시부터 ${midEnd}시까지는 한 시간에 한 번씩 있어요.`, [...chunk(mid.map(t => clk(t)), 3).map(g => g.join(', ')), `${range(10, midEnd)}: ${mid.length}번`], tick(mid), num(`10시부터 ${midEnd}시까지는 몇 번일까요?`, mid.length, '번', '시를 거꾸로 읽은 수가 분이에요.')));
    if (h2 >= 16) how.push(say(`${16 === noEnd ? '16시는' : `16시부터 ${noEnd}시까지는`} 거꾸로 읽으면 분이 60을 넘어서 하나도 없어요.`, ['16:61처럼 61분은 없어요', `${range(16, noEnd)}: 0번`], words(['16시 → 61분은 없어요'], 960), num('16시에 팔린드롬수가 되려면 몇 분이어야 할까요?', 61, '분', '16을 거꾸로 읽어요.')));
    if (h2 >= 20) how.push(say(`${h2 === 20 ? '20시에는' : `20시부터 ${h2}시까지는`} ${late.length}번이에요.`, [...chunk(late.map(t => clk(t)), 2).map(g => g.join(', ')), `${range(20, h2)}: ${late.length}번`], tick(late), num(`${h2 === 20 ? '20시에는' : `20시부터 ${h2}시까지는`} 몇 번일까요?`, late.length, '번')));
    const parts = [...(h1 ? [] : [zero.length]), ones.length, mid.length, ...(h2 >= 20 ? [late.length] : [])];
    how.push(say(`모두 더하면 ${total}번이에요.`, `${join(parts)}＝${total}(번)`, tick([...zero, ...ones.slice(-1), ...mid, ...late]), num(`${span} 팔린드롬수는 모두 몇 번일까요?`, total, '번', '앞에서 구한 횟수를 모두 더해요.')));
    const list = [...(h1 ? [] : ['00 : 00은 1번']), `${first}시부터 9시까지는 6번씩 ${ones.length}번`, `10시부터 ${midEnd}시까지 ${mid.length}번`, ...(h2 >= 20 ? [`${range(20, h2)} ${late.length}번`] : [])];
    return [{
      q: `24시 디지털시계에서 13 : 31은 1331로 팔린드롬수입니다. 1분 단위로 연속해서 읽을 때 ${span} 팔린드롬수는 몇 번 나타날까요?`,
      sub: '(1 : 01은 101, 밤 12시는 00 : 00이에요.)', src: NEW, bub: '한 시간에 몇 번인지부터 세어 보세요.',
      kind: 'num', a: total,
      go: b => b.c().set({ t: 811, grab: 1 }),
      tips: [`${first}시에는 ${first}:0${first}, ${first}:1${first}, ${first}:2${first}처럼 6번 나타나요. 9시까지는 모두 몇 번일까요?`,
        h2 >= 16 ? '10시부터는 한 시간에 한 번씩 있는지 살펴보세요. 16시부터 19시까지는 어떤가요?' : '10시부터는 시를 거꾸로 읽은 수가 분이에요. 한 시간에 몇 번씩 있나요?',
        h1 ? `${hm(h2, 59)}까지만 세어요. 시간대마다 나누어 세고 더해 보세요.` : '00 : 00도 빠뜨리지 말고, 시간대마다 나누어 세고 더해 보세요.'],
      win: `${list.join(', ')}이에요. 모두 더하면 ${total}번이에요.`,
      how
    }];
  };

  /* ===== 2-8 마방진. 쓰는 수는 a, a+d, …, a+24d ===== */
  const FIX8 = [{ a: 3, d: 1 }, { a: 2, d: 2 }, { a: 1, d: 2 }];
  const make8 = n => { const I = rnd(n, 28), d = I(1, 3), a = I(2, 99 - 24 * d); return a === 1 && d === 1 ? null : { a, d } };
  const pg = (spec, list, from = 0, mark, ms = 420) => async (B, h) => { h.clear(); B.p().set(spec); for (let k = Math.min(from, list.length); k <= list.length; k++) { B.p().pairs(list.slice(0, k), k === list.length ? mark : null); if (k < list.length) await h.wait(ms) } };
  const gc = i => [200 - 5 * 41 / 2 + (i % 5) * 41 + 20.5, 8 + Math.floor(i / 5) * 41 + 20.5];
  const twin28 = n => {
    const { a, d } = pickN(n, FIX8, make8), at = k => a + k * d, nums = span2(0, 24).map(at), lo = at(0), hi = at(24), mid = at(12), S2 = lo + hi, all = sum(nums), line = all / 5;
    const G = M5.map(r => r.map(v => at(v - 1))), pairs = span2(0, 11).map(k => [at(k), at(24 - k)]);
    const what = d === 1 ? `${lo}부터 ${hi}까지의 수` : d === 2 ? `${lo}부터 ${hi}까지의 ${lo % 2 ? '홀수' : '짝수'}` : `${lo}부터 ${hi}까지 ${d}씩 커지는 수 25개`;
    const spec = () => ({ nums, cols: 5, s: 37, x: 207, y: 16, sum: S2, svg: starGrid(), ey: 216, ex: 4, ew: 392, okText: '짝을 모두 지었어요. 남은 수는 무엇인가요?', no: (x, y) => `${x}＋${y}＝${x + y}. 첫 수 ${josa(lo, '과', '와')} 끝 수 ${hi}부터 짝지어 보세요.` });
    const full = () => ({ bg: 'desk', cells: gridCells(G, new Set()), svg: '<rect class="hot" x="180" y="92" width="41" height="41" rx="6"/>' });
    const five = async (B, h) => { h.clear(); B.t().set({ ...full(), svg: '', check: () => true }); /* 수가 가리지 않게 마주 보는 두 칸을 같은 색 동그라미로 */ for (const [q, col] of [[[11, 13], 'orange'], [[7, 17], 'blue'], [[6, 18], 'green'], [[8, 16], 'ink']]) await Promise.all(q.map(i => h.ring(...gc(i), 19, { c: col, w: 3 }))); await h.ring(...gc(12), 19, { c: 'red', w: 4.5 }) };
    const row = G[2];
    return [{
      q: `${what}를 한 번씩 사용하여 5×5 마방진을 만들려고 합니다. ★에 들어갈 숫자는 무엇일까요?`,
      sub: '(★은 가운데 칸이고, ★을 가운데에 두고 서로 마주 보는 두 칸의 수의 합은 모두 같게 만듭니다.)', src: NEW,
      bub: `${what} 중 두 수의 합이 같도록 짝지었을 때 남는 수를 찾아보세요.`,
      kind: 'num', a: mid,
      go: b => b.p().set(spec()), after: b => b.t().set(full()),
      tips: [`첫 수 ${josa(lo, '과', '와')} 끝 수 ${josa(hi, '을', '를')} 짝지어 보세요. 그다음 ${josa(at(1), '과', '와')} ${at(23)}도 합이 같아요.`,
        '짝을 모두 지으면 혼자 남는 수가 하나 있어요.',
        '마주 보는 두 칸끼리 짝이 되면, 짝이 없는 수는 어느 칸에 가야 할까요?'],
      win: `두 수의 합이 ${josa(S2, '이', '가')} 되게 짝지으면 ${josa(mid, '은', '는')} 짝이 없어요. 그래서 가운데에 들어가는 숫자는 ${ye(mid)}. 한 줄의 합은 ${all}÷5＝${ye(line)}.`,
      how: MAGIC5(at) /* 가운데 수 구하기와 블록 붙이기, 두 방법. how-num.js에 있다 */
    }];
  };

  /* ===== 2-9 강물과 유람선. c는 자전거의 속력 ===== */
  const FIX9 = [
    { w: 3, u: 9, D: 24, c: 9, A: '지호', Z: '수빈이' },
    { w: 2, u: 14, D: 48, c: 12, A: '하린이', Z: '민재' },
    { w: 3, u: 15, D: 36, c: 15, A: '서아', Z: '건우' }];
  const NM9 = ['지호', '수빈이', '하린이', '민재', '서아', '건우', '도윤이', '나연이', '태오', '채원이'];
  const make9 = n => {
    const I = rnd(n, 29), w = I(2, 6), u = w + I(4, 14), slow = I(0, 2) === 0, c = slow ? u - I(2, 4) : u, x = I(0, 9), z = (x + I(1, 9)) % 10;
    const gcd = (a, b) => b ? gcd(b, a % b) : a, l = (u + w) * (u - w) / gcd(u + w, u - w), D = l * I(1, 3);
    if (D < 12 || D > 90 || u > 20 || (w === 4 && u === 12) || (120 * D) % c) return null;
    const boat = D / (u + w) + D / (u - w), bk = 2 * D / c;
    if (boat > 10 || Math.abs(boat - bk) < .3 || (slow && bk < boat)) return null;
    return { w, u, D, c, A: NM9[x], Z: NM9[z] };
  };
  const speed = async (h, { u, w, up }) => {
    const k = Math.min(12, 250 / (u + w)), x = up ? 334 : 66, s = up ? -1 : 1, e = x + s * u * k;
    await h.arrow([x, 214], [e, 214], { c: 'blue', w: 6 }); h.text((x + e) / 2, 206, `배 ${u}`, { c: 'blue', bg: 1, size: 19 });
    await h.wait(300);
    if (up) { await h.arrow([e, 230], [e + w * k, 230], { c: 'orange', w: 6 }); await h.text(e + w * k + 8, 236, `강물 ${w}`, { c: 'orange', bg: 1, size: 19, an: 'start' }) }
    else { await h.arrow([e + 3, 214], [e + w * k, 214], { c: 'orange', w: 6 }); await h.text(e + w * k / 2 + 6, 206, `강물 ${w}`, { c: 'orange', bg: 1, size: 19, an: 'start' }) }
    await h.wait(300); await h.text(200, 262, `${u}${up ? '－' : '＋'}${w}＝${up ? u - w : u + w}(km/h)`, { c: 'red', bg: 1, size: 26 })
  };
  const sec = (h, s) => h.fast ? 0 : s;
  const twin29 = n => {
    const { w, u, D, c, A, Z } = pickN(n, FIX9, make9), a = 60 * D / (u + w), b = 60 * D / (u - w), one = 60 * D / c, two = 2 * one, boat = a + b;
    const first = boat < two ? 0 : 1, who = first ? Z : A, gap = Math.abs(two - boat), picks = [A, Z, '동시에 도착해요'], H = hmT;
    const race = [{ t: [a, b] }, { t: [one, one] }], hr = m => m % 60 ? H(m) : `${m / 60}(시간)`;
    return [{
      q: `어느 뱃길의 강물은 평균 ${w} km/h로 흐르고 유람선이 다니는 구간은 ${D} km입니다. ${josa(A, '은', '는')} ${D} km를 평균 ${u} km/h의 속력으로 움직이는 유람선을 타고 왕복했고, ${josa(Z, '은', '는')} 평균 ${c} km/h의 속력으로 자전거를 타고 왕복했습니다. ${josa(A, '과', '와')} ${josa(Z, '이', '가')} 동시에 출발했을 때 먼저 도착하는 사람은 누구일까요?`,
      src: NEW, bub: '유람선이 흐르는 강물을 따라갈 때와 강물을 거슬러 갈 때의 속력을 생각해 보세요.',
      kind: 'pick', picks, a: first,
      go: B => B.r().set({ who: [{ k: 'boat', n: A }, { k: 'bike', n: Z }], clock: 'h', sign: [flowSign(w)] }), after: B => B.r().race(race, 8),
      tips: [`유람선은 강물을 따라갈 때 ${u}＋${w}, 거슬러 갈 때 ${u}－${w}의 속력으로 가요.`,
        `유람선이 ${D} km를 갈 때와 올 때 걸리는 시간을 따로 구해 더해요.`,
        `자전거는 ${D} km를 ${c} km/h로 두 번 가요. 두 시간을 견주어 보세요.`],
      win: `유람선은 갈 때 ${D}÷${u + w}＝${hr(a)}, 올 때 ${D}÷${u - w}＝${hr(b)}으로 ${H(boat)}, 자전거는 ${josa(H(two), '이', '가')} 걸려요. ${josa(who, '이', '가')} 먼저 도착해요.`,
      how: [
        say('강물을 따라갈 때는 강물이 배를 밀어 주니까 두 속력을 더해요.', `따라갈 때: ${u}＋${w}＝${u + w}(km/h)`, (B, h) => speed(h, { u, w }), num('강물을 따라갈 때 배의 속력은 몇 km/h일까요?', u + w, 'km/h', '강물이 밀어 주는 만큼 더해요.')),
        say(`이 속력으로 ${D} km를 가면 ${josa(H(a), '이', '가')} 걸려요.`, `갈 때: ${D}÷${u + w}＝${hr(a)}`, (B, h) => { h.clear(); return B.r().race(race.slice(0, 1), sec(h, 3), 0, a) }),
        say('돌아올 때는 강물을 거슬러 가니까 강물의 속력만큼 빼요.', `거슬러 갈 때: ${u}－${w}＝${u - w}(km/h)`, (B, h) => speed(h, { u, w, up: 1 }), num('강물을 거슬러 갈 때 배의 속력은 몇 km/h일까요?', u - w, 'km/h', '강물이 밀어 내는 만큼 빼요.')),
        say(`${D} km를 돌아오면 ${josa(H(b), '이', '가')} 걸려요. 유람선은 모두 ${josa(H(boat), '이', '가')} 걸렸어요.`, [`올 때: ${D}÷${u - w}＝${hr(b)}`, `${A}: ${H(a)}＋${H(b)}＝${H(boat)}`], (B, h) => { h.clear(); return B.r().race(race.slice(0, 1), sec(h, 3 * Math.min(2.2, b / a)), a) },
          num(`${josa(A, '이', '가')} 탄 유람선은 왕복하는 데 모두 몇 분 걸릴까요?`, boat, '분', `갈 때와 올 때의 시간을 더해 분으로 바꿔요.`)),
        say('자전거는 강물과 상관없이 갈 때와 올 때의 속력이 같아요. 걸린 시간을 두 배 해요.', [`자전거 한 번: ${D}÷${c} → ${H(one)}`, `${Z}: ${H(one)}×2＝${H(two)}`], (B, h) => { h.clear(); return B.r().race([null, race[1]], sec(h, 5)) },
          num(`${josa(Z, '은', '는')} 왕복하는 데 모두 몇 분 걸릴까요?`, two, '분', `${D} km를 ${c} km/h로 가는 시간을 구해 두 배 해요.`)),
        say(`이제 둘을 함께 출발시켜 봐요. ${josa(who, '이', '가')} ${H(gap)} 먼저 도착해요.`, `${H(Math.max(two, boat))}－${H(Math.min(two, boat))}＝${H(gap)}`, (B, h) => { h.clear(); return B.r().race(race, sec(h, 7)) },
          pick('먼저 도착하는 사람은 누구일까요?', picks, first, '걸린 시간이 더 짧은 사람이에요.'))
      ]
    }];
  };

  /* ===== 2-10 다트. 점수는 b－d, b, b＋d ===== */
  const FIX10 = [
    { b: 7, d: 5, N: ['지호', '수빈', '하린'], T: [9, 12, 15], S: [53, 71, 90], v: 1 },
    { b: 5, d: 3, N: ['서아', '건우', '민재'], T: [11, 14, 17], S: [49, 79, 92], v: 2 },
    { b: 6, d: 5, N: ['도윤', '나연', '태오'], T: [8, 12, 15], S: [42, 87, 70], v: 0 }];
  const NM10 = ['지호', '수빈', '하린', '서아', '건우', '민재', '도윤', '나연', '태오', '채원'];
  const make10 = n => {
    const I = rnd(n, 30), d = I(3, 6), b = d + I(1, 3), v = n % 3, s = I(0, 9), N = [0, 1, 2].map(i => NM10[(s + i * 3) % 10]), t0 = I(8, 11), T = [t0, t0 + I(2, 3), t0 + I(5, 6)];
    if (b === 5 && d === 4) return null;
    const S = T.map((t, i) => { let k = I(1, Math.min(t - 2, 5)) * (I(0, 1) ? 1 : -1); return t * b + d * k + (i === v ? I(1, d - 1) * (k > 0 ? -1 : 1) : 0) });
    if (S.some((x, i) => x > 99 || x <= T[i] * (b - d) || x >= T[i] * (b + d))) return null;
    return { b, d, N, T, S, v };
  };
  const darts = (p, v, got, ms = 380) => async (B, h) => { h.clear(); B.d().set({ p }); for (let k = h.fast || !v.length ? v.length : 1; k <= v.length; k++) { B.d().place(v.slice(0, k), got); if (k < v.length) await h.wait(ms) } };
  const cap = (go, t) => async (B, h) => { await go(B, h); await note(h, 200, 288, t) };
  const call = x => { const c = x.charCodeAt(x.length - 1) - 0xac00; return c % 28 ? x + '이' : x };
  const twin210 = n => {
    const { b, d, N, T, S, v } = pickN(n, FIX10, make10), lo = b - d, hi = b + d, P = [lo, b, hi];
    const E = T.map(t => t * b), G = S.map((x, i) => Math.abs(x - E[i])), who = call(N[v]);
    const mk = i => { const k = (S[i] - E[i]) / d; if (!Number.isInteger(k)) return Array(T[i]).fill(b); return [...Array(Math.abs(k)).fill(b + Math.sign(k) * d), ...Array(T[i] - Math.abs(k)).fill(b)] };
    const two = [2 * lo, 2 * lo + d, 2 * b, 2 * b + d, 2 * hi], ok = G.filter((g, i) => i !== v);
    return [{
      q: `${N[0]}, ${N[1]}, ${josa(call(N[2]), '이', '가')} 다트 게임을 한 후 다음과 같이 이야기했습니다. 세 사람 중에서 거짓말을 한 사람은 누구일까요? (단, 모든 다트가 점수를 얻었습니다.)`,
      sub: N.map((x, i) => `${x} : 나는 다트를 ${T[i]}번 던져서 ${S[i]}점을 얻었어.`).join('<br>'),
      src: NEW, bub: '다트를 던져 얻을 수 있는 점수의 규칙성을 찾아보세요.',
      kind: 'pick', picks: N, a: v,
      go: B => B.d().set({ p: P }),
      tips: [`${lo}점, ${b}점, ${hi}점은 ${b}－${d}, ${b}＋0, ${b}＋${d}${ye(d).slice(String(d).length)}. 점수는 ${b}×(던진 횟수)에서 ${d}의 배수만큼 차이가 나요.`,
        N.map((x, i) => `${josa(call(x), '은', '는')} ${b}×${T[i]}＝${E[i]}`).join(', ') + '에서 생각해 보세요.',
        `말한 점수와 견주어 차이가 ${d}의 배수인지 살펴보세요.`],
      win: `점수는 (${b}×던진 횟수)±${d}의 배수예요. ${who}의 ${josa(S[v] + '점', '은', '는')} ${E[v]}점과 ${G[v]}점 차이라 나올 수 없어요. 다른 두 사람의 차이 ${josa(ok[0] + '점', '과', '와')} ${josa(ok[1] + '점', '은', '는')} ${d}의 배수예요.`,
      how: [
        say(`${lo}점, ${b}점, ${hi}점은 ${b}점에서 ${d}점씩 차이 나요.`, [`${b}－${d}＝${lo}, ${b}＋0＝${b}`, `${b}＋${d}＝${hi}`], darts(P, P, []), num(`가장 높은 점수는 ${b}점보다 몇 점 클까요?`, d, '점')),
        say(`작은 경우부터 볼게요. 한 번이면 ${lo}, ${b}, ${hi}이고, 두 번이면 ${2 * lo}점부터 ${d}점씩 커져요.`, [`한 번: ${P.join(', ')}`, `두 번: ${two.join(', ')}`],
          async (B, h) => { await darts(P, [lo, hi], two.slice(0, 3))(B, h); await h.wait(600); B.d().place([hi, hi], two) },
          num(`${lo}점과 ${hi}점을 맞히면 모두 몇 점일까요?`, 2 * b, '점')),
        ...N.map((x, i) => say(`${josa(call(x), '은', '는')} ${T[i]}번이니 ${b}×${T[i]}과 견주어요.`.replace(/(\d)과 견/, (_, c) => c + ('2459'.includes(c) ? '와' : '과') + ' 견'),
          [`${b}×${T[i]}＝${E[i]}`, `${Math.max(E[i], S[i])}－${Math.min(E[i], S[i])}＝${G[i]}`],
          cap(darts(P, mk(i), [], 100), `${x}: ${E[i]}에서 ${S[i]}까지`),
          num(`${josa(E[i], '과', '와')} ${josa(S[i], '은', '는')} 몇 점 차이 날까요?`, G[i], '점'))),
        say(`${josa(ok[0], '과', '와')} ${josa(ok[1], '은', '는')} ${d}의 배수이지만 ${josa(G[v], '은', '는')} 아니에요. 그래서 거짓말을 한 사람은 ${ye(who)}.`,
          [`${G[v]}÷${d}＝${Math.floor(G[v] / d)}…${G[v] % d}`, `거짓말: ${N[v]}`], darts(P, [], []), pick('거짓말을 한 사람은 누구일까요?', N, v, `차이가 ${d}의 배수가 아닌 사람이에요.`))
      ]
    }];
  };

  Object.assign(GAME['2-6'], { twin: twin26 });
  Object.assign(GAME['2-7'], { twin: twin27 });
  Object.assign(GAME['2-8'], { twin: twin28 });
  Object.assign(GAME['2-9'], { twin: twin29 });
  Object.assign(GAME['2-10'], { twin: twin210 });
})();
