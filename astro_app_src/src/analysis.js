import { D, aspects, calculate, diff, house, sg, returnTime } from './astro.js';
import { names, signs } from './model.js';
export const major = (list) => list.filter((x) => x.i < 10 && x.j < 10 && x.k < 5);
export function measure(xs, cfg) {
  let total = 0,
    weight = 0;
  for (const x of xs) {
    const tol = Math.min(15, cfg.tol[x.k] + (cfg.orb[x.i] + cfg.orb[x.j]) / 2);
    const w = 1 - (0.75 * x.e) / (tol || 1);
    total += [0.35, 0.8, -0.8, 1, -0.65][x.k] * w;
    weight += w;
  }
  return weight ? Math.round(65 + (35 * total) / weight) : null;
}
export function weekFor(a, b, t, c, shift) {
  const composite = calculate('组合盘', a, b, t, c, false, a).main;
  const start = t + (7 * shift - ((new Date(t + (a.tz * D) / 24).getUTCDay() + 6) % 7)) * D;
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = start + i * D,
      transit = calculate('行运', a, b, d, c, false, a).main;
    const list = major(aspects(transit, composite, c)).filter((x) => x.i < 5);
    return { d, list, best: list[0], score: measure(list, c) };
  });
  const grouped = new Map();
  for (const { list, d } of days)
    for (const x of list) {
      const row = grouped.get(x.txt) || { days: [], list: [], best: x, d };
      row.days.push(d);
      row.list.push(x);
      if (row.best.e > x.e) {
        row.d = d;
        row.best = x;
      }
      grouped.set(x.txt, row);
    }
  return {
    days,
    groups: [...grouped.values()].sort((a, b) => a.best.e - b.best.e),
    score: measure(
      days.flatMap((d) => d.list),
      c,
    ),
  };
}
export function formations(ch, count = 10) {
  const ids = Array.from({ length: count }, (_, j) => j);
  const result = [];
  const collect = (title, points, meaning) =>
    result.push({ title, points, meaning, names: points.map((k) => names[k]).join(' · ') });
  const h = ch.h;
  for (let j = 0; j < 12; j++) {
    const sameSign = ids.filter((k) => sg(ch.main.l[k]) === j);
    const sameHouse = ids.filter((k) => house(ch.main.l[k], h) === j + 1);
    if (sameSign.length >= 3)
      collect(
        signs[j] + '座群星',
        sameSign,
        '几颗行星有相近的表达风格。回顾一次决定，看看这种风格在不同环节怎样出现。',
      );
    if (sameHouse.length >= 3)
      collect(
        '第 ' + (j + 1) + ' 宫群星',
        sameHouse,
        '这些行星聚在同一生活领域。可以分开看看各自的诉求，挑一件最在意的事先处理。',
      );
  }
  const ab = (i, j) => ch.asp.find((x) => (x.i === j && x.j === i) || (x.i === i && x.j === j))?.ang;
  for (const i of ids)
    for (const j of ids)
      if (i < j)
        for (const k of ids)
          if (j < k) {
            const shape = [ab(i, j), ab(i, k), ab(j, k)].sort((a, b) => a - b).join();
            if (shape === '120,120,120')
              collect('大三角', [i, j, k], '三组拱相让这些需求容易配合。试着把一项熟悉的能力带到新的场合。');
            if (shape === '90,90,180')
              collect(
                'T 三角',
                [i, j, k],
                '同时与其他两星成刑的行星是焦点。两种需要发生拉扯时，先留意自己怎样回应。',
              );
            if (shape === '60,60,120')
              collect('小三角', [i, j, k], '两个六合与一个拱相形成配合。找一个小任务，把已有的优势用起来。');
            if (shape === '60,150,150')
              collect(
                '上帝之指',
                [i, j, k],
                '两组梅花相位指向同一颗行星。记录一次调整，看看哪种做法更合适。',
              );
          }
  return result;
}
export function phase(ch, x) {
  if (x.i > 9 || x.j > 9 || !([0, 1, 2, 3, 4, 5, 6, 10].includes(ch.i) || ch.r >= 14)) return '';
  if (x.e < 1 / 60) return '精准';
  const v = ch.main.v[x.i] - (ch.inner ? 0 : ch.main.v[x.j]),
    d = diff(ch.main.l[x.i], (ch.inner || ch.main).l[x.j]);
  if (Math.abs(v) < 0.00001) return '近停滞';
  return (Math.abs(d) - x.ang) * Math.sign(d) * v < 0 ? '入相' : '出相';
}
export function nextReturn(ch, step, sid) {
  const k = ch.i === 5 ? 1 : 0;
  const next = returnTime(ch.main.t + D * (step < 0 ? -1 : k ? 34 : 373), k, ch.n.l[k], sid);
  return Math.ceil(next / 60000) * 60000;
}
