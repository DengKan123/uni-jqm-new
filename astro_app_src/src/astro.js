import Swiss from 'swisseph-wasm';
const sw = new Swiss();
export async function init() {
  await sw.initSwissEph();
  sw.set_sid_mode(1, 0, 0);
}
import {
  single,
  pair,
  full,
  signs,
  names,
  angles,
  aspNames,
  topics,
  houses,
  temperament,
  actions,
  aspWords,
} from './model.js';
export const D = 86400000,
  Y = 365.2422,
  mod = (x, n = 360) => ((x % n) + n) % n,
  diff = (a, b) => mod(a - b + 180) - 180,
  mid = (a, b) => mod(a + diff(b, a) / 2);
export const utc = (p) => Date.parse(p.dt + 'Z') - (p.tz * D) / 24,
  iso = (t, z = 8) => new Date(t + (z * D) / 24).toISOString().slice(0, 16),
  pretty = (t, z) => iso(t, z).replace('T', ' ').replaceAll('-', '.');
export const deg = (l) => {
  const v = Math.min(1799, Math.round(mod(l, 30) * 60));
  return Math.floor(v / 60) + '°' + String(v % 60).padStart(2, '0') + '′';
};
export const sg = (l) => Math.floor(mod(l) / 30),
  ztext = (l) => signs[sg(l)] + '座 ' + deg(l);
export const ruler = (s, classic = false) =>
  (classic ? [4, 3, 2, 1, 0, 2, 3, 4, 5, 6, 6, 5] : [4, 3, 2, 1, 0, 2, 3, 9, 5, 6, 7, 8])[s];
export const house = (l, c) =>
  1 +
  Math.max(
    0,
    c.findIndex((v, i) => mod(l - v) < mod(c[(i + 1) % 12] - v)),
  );
const jd = (t) => 2440587.5 + t / D;
const pt = (t, i, sid) => sw.calc_ut(jd(t), i, 258 + (sid ? 65536 : 0));
function base(p, t, cfg) {
  const { ascmc: a, cusps: c } = sw.houses_ex(jd(t), cfg.sid ? 65536 : 0, +p.lat, +p.lon, cfg.sys);
  const h = Array.from(c).slice(1),
    l = [],
    v = [];
  for (let k of [
    0,
    1,
    2,
    3,
    4,
    5,
    6,
    7,
    8,
    9,
    null,
    null,
    null,
    null,
    11,
    null,
    null,
    null,
    null,
    12,
    15,
    19,
    17,
    20,
    18,
  ]) {
    const val = k === null ? [0, 0, 0, 0] : pt(t, k, cfg.sid);
    l.push(val[0]);
    v.push(val[3]);
  }
  l.splice(10, 4, a[0], mod(a[0] + 180), mod(a[1] + 180), a[1]);
  const day = mod(l[0] - a[0]) >= 180;
  l[15] = mod(l[14] + 180);
  v[15] = v[14];
  l[16] = mod(a[0] + (day ? 1 : -1) * (l[1] - l[0]));
  l[17] = a[3];
  l[18] = a[4];
  return { l, v, h, day, t };
}
const between = (a, b) => ({
  lat: (a.lat + b.lat) / 2,
  lon: diff(mid(a.lon, b.lon), 0),
  t: (a.t + b.t) / 2,
});
function combine(a, b) {
  const h = a.h.map((x, i) => mid(x, b.h[i]));
  // Choose a consistent hemisphere for cusp midpoints.
  for (let i = 1; i < 12; i++) {
    if (mod(h[i] - h[i - 1]) > 180) h[i] = mod(h[i] + 180);
  }
  return {
    l: a.l.map((x, i) => mid(x, b.l[i])),
    h,
    v: a.v.map((x, i) => (x + b.v[i]) / 2),
    day: a.day,
    t: (a.t + b.t) / 2,
  };
}
export function returnTime(t, i, lon, sid) {
  const period = i ? 27.32166 : Y;
  let k = t - (mod(pt(t, i, sid)[0] - lon) / 360) * period * D;
  for (let n = 0; n < 8; n++) {
    const p = pt(k, i, sid);
    k -= (diff(p[0], lon) * D) / p[3];
    if (n === 3 && k > t + 1) k -= period * D;
  }
  return k;
}
export function aspects(a, b, c) {
  const list = [];
  a.l.forEach((x, i) => {
    if (!c.on[i]) return;
    b.l.forEach((y, j) => {
      if (!c.on[j] || (a === b && j >= i)) return;
      const d = Math.abs(diff(x, y));
      let best;
      angles.forEach((ang, k) => {
        const e = Math.abs(ang - d);
        if (c.angles[k] && e <= Math.min(15, c.tol[k] + (c.orb[i] + c.orb[j]) / 2) && (!best || e < best.e))
          best = { i, j, k, e, ang, txt: names[i] + aspNames[k] + names[j] };
      });
      if (best) list.push(best);
    });
  });
  return list.sort((x, y) => x.e - y.e);
}
export function calculate(key, A, B, t, c, dual, loc) {
  let i = single.indexOf(key),
    r = pair.indexOf(key),
    name = full[i] || key;
  const a = { ...A, t: utc(A) },
    b = { ...B, t: utc(B) },
    n = base(a, a.t, c),
    age = (t - a.t) / D / Y;
  let main = n,
    inner = null,
    note = '',
    label = A.name,
    label2 = '',
    target = a;
  const progress = (p, mode) => p.t + (t - p.t) / (mode === '三限' ? 27.321661 : Y);
  if (i === 0) {
    main = base(loc, t, c);
    label = loc.city;
  }
  if (i === 2) {
    main = base(loc, t, c);
    inner = n;
    label = '行运';
    label2 = A.name;
  }
  if (i === 3 || i === 4) {
    main = base(a, progress(a, key), c);
    label = key;
    label2 = A.name;
    if (dual) inner = n;
    note = '推运时刻 ' + pretty(main.t, A.tz);
  }
  if (i === 5 || i === 6) {
    let k = i === 5 ? 1 : 0;
    main = base(loc, returnTime(t, k, n.l[k], c.sid), c);
    if (dual) inner = n;
    label = key;
    label2 = A.name;
    note = '返照 ' + pretty(main.t, loc.tz) + ' · ' + loc.city;
  }
  if (i === 7) {
    let arc = mod(pt(a.t + age * D, 0, c.sid)[0] - n.l[0]);
    main = { ...n, l: n.l.map((l) => mod(l + arc)), h: n.h.map((l) => mod(l + arc)), v: n.v.map(() => 0) };
    inner = n;
    label = '太阳弧';
    label2 = A.name;
    note = '太阳弧 ' + arc.toFixed(2) + '°';
  }
  if (i === 10) {
    main = base(loc, a.t, c);
    note = loc.city;
  }
  if (r >= 0) {
    const m = between(a, b),
      person = key.includes('B') ? b : a,
      other = person === a ? b : a;
    label = person.name;
    if (r <= 1) {
      main = base(other, other.t, c);
      inner = base(person, person.t, c);
      name = '比较盘 ' + other.name + ' in ' + person.name;
      label = other.name;
      label2 = person.name;
    } else if (r >= 14) {
      main = base(person, person.t, c);
      name = person.name + '的本命盘';
    } else {
      const mode = key.slice(-2),
        prog = r >= 6;
      const time = (p) => (prog ? progress(p, mode) : p.t);
      if (key.startsWith('组合')) main = combine(base(a, time(a), c), base(b, time(b), c));
      else {
        target = key.startsWith('马') ? between(m, person) : m;
        main = base(target, time(target), c);
      }
      if (prog && dual)
        inner = key.startsWith('组合') ? combine(n, base(b, b.t, c)) : base(target, target.t, c);
      label = key;
      label2 = '原盘';
      if (key.startsWith('马')) name = key + ' · ' + person.name;
    }
  }
  const h = (inner || main).h;
  const asp = aspects(main, inner || main, c);
  return { main, inner, asp, h, name, label, label2, n, note, key, r, i };
}
export function position(m, id, h = m.h) {
  return names[id] + ' · ' + ztext(m.l[id]) + ' · ' + house(m.l[id], h) + ' 宫';
}
export function story(m, id, h = m.h) {
  let s = sg(m.l[id]),
    k = house(m.l[id], h);
  return (
    '谈到' +
    topics[id] +
    '，你或许更习惯' +
    temperament[s] +
    '。第 ' +
    k +
    ' 宫把这份关注带到「' +
    houses[k - 1] +
    '」。' +
    actions[id % 10]
  );
}
export function aspectText(x) {
  if (x.i === x.j)
    return (
      '两颗' +
      names[x.i] +
      '都指向「' +
      topics[x.i] +
      '」。' +
      (aspWords[x.k] || '看看你们各自的节奏有什么差异。') +
      ' ' +
      actions[x.i % 10]
    );

  return (
    '「' +
    topics[x.i] +
    '」与「' +
    topics[x.j] +
    '」相遇。' +
    (aspWords[x.k] || '留意那些不太显眼的小差异，它们会怎样影响你的选择？') +
    ' ' +
    actions[x.i % 10]
  );
}
export function yearAge(a, t) {
  const d = iso(t, a.tz);
  return +d.slice(0, 4) - Number(a.dt.slice(0, 4)) - (d.slice(5) < a.dt.slice(5) ? 1 : 0);
}
export function periods(a, t, day) {
  const cycle = [0, 3, 2, 1, 6, 5, 4],
    years = [10, 9, 13, 8, 7, 12, 11, 0, 0, 0, 0, 0, 0, 0, 3, 2];
  let y = Math.max(0, Math.floor(yearAge(a, t) / 75)) * 75;
  const date = (x) => {
    let d = new Date(utc(a) + (a.tz * D) / 24);
    d.setUTCFullYear(d.getUTCFullYear() + x);
    return +d - (a.tz * D) / 24;
  };
  return (day ? [...cycle, 14, 15] : [1, 6, 5, 4, 0, 3, 2, 14, 15]).map((id) => {
    let start = date(y),
      end = date((y += years[id])),
      len = id >= 14 ? 1 : 7;
    return {
      id,
      start,
      end,
      rows: Array.from({ length: len }, (_, i) => ({
        id: len === 1 ? id : cycle[(cycle.indexOf(id) + i) % 7],
        start: start + ((end - start) * i) / len,
        active: t >= start + ((end - start) * i) / len && t < start + ((end - start) * (i + 1)) / len,
      })),
    };
  });
}
export function daily(t, z, c) {
  const start = Math.floor(t / D + z / 24) * D - (z * D) / 24,
    ev = [];
  let speeds = [];
  const pos = (t) =>
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
      const value = pt(t, i, c.sid);
      speeds[i] = value[3];
      return value[0];
    });
  let a = pos(start);
  for (let step = 1; step <= 24; step++) {
    const prev = speeds.slice();
    const b = pos(start + (step * D) / 24);
    const add = (f, title, kind = '相位') => {
      if (f >= 0 && f < 1) ev.push({ at: start + ((step - 1 + f) * D) / 24, title, kind });
    };
    for (let i = 0; i < 10; i++) {
      if (i >= 2 && prev[i] < 0 !== speeds[i] < 0)
        add(prev[i] / (prev[i] - speeds[i]), names[i] + (speeds[i] < 0 ? '开始逆行' : '恢复顺行'), '顺逆');
      if (sg(a[i]) !== sg(b[i]))
        add(
          (diff(a[i], b[i]) > 0 ? mod(a[i], 30) : 30 - mod(a[i], 30)) / Math.abs(diff(a[i], b[i])),
          names[i] + '进入' + signs[sg(b[i])] + '座',
          '换座',
        );
      for (let j = 0; j < i; j++) {
        const d = diff(a[i], a[j]),
          v = diff(b[i], a[i]) - diff(b[j], a[j]);
        if (i === 1 && j === 0 && v !== 0) {
          ['新月', '上弦月', '满月', '下弦月'].forEach((title, k) => add(diff(k * 90, d) / v, title, '月相'));
        }
        angles.forEach((ang, k) => {
          if (!c.angles[k]) return;
          if (!v) return;
          for (let goal of new Set([ang, mod(-ang)]))
            add(diff(goal, d) / v, names[i] + aspNames[k] + names[j]);
        });
      }
    }
    a = b;
  }
  return ev.sort((a, b) => a.at - b.at);
}
export function meridians(t, i, lat) {
  const [ra, dec] = sw.calc_ut(jd(t), i, 2050),
    mc = diff(ra, sw.sidtime(jd(t)) * 15),
    rad = Math.PI / 180;
  const ang = Math.acos(-Math.tan(lat * rad) * Math.tan(dec * rad)) / rad;
  return [mc, diff(mc + 180, 0), diff(mc - ang, 0), diff(mc + ang, 0)];
}
// First exit from the current orb, sampled in both time directions.
export function transitWindow(t, x, c, natal, z) {
  const tol = Math.min(15, c.tol[x.k] + (c.orb[x.i] + c.orb[x.j]) / 2);
  const inside = (v) => Math.abs(Math.abs(diff(pt(v, x.i, c.sid)[0], natal.l[x.j])) - x.ang) <= tol;
  function edge(direction) {
    let last = t;
    const step = [0.5, 0.0625, 0.25, 0.25, 0.5, 2, 3, 3, 3, 3][x.i];
    for (let k = 1; k <= 100; k++) {
      const u = t + direction * step * k * D;
      if (!inside(u)) {
        let a = last,
          b = u;
        for (let i = 0; i < 12; i++) {
          let h = (a + b) / 2;
          if (inside(h)) a = h;
          else b = h;
        }
        return (a + b) / 2;
      }
      last = u;
    }
    return null;
  }
  const a = edge(-1),
    b = edge(1),
    s = (v) => pretty(v, z).slice(5, 10);
  return {
    range: (a ? s(a) : '更早') + ' — ' + (b ? s(b) : '更晚'),
    pct: a && b && b > a ? ((t - a) * 100) / (b - a) : null,
    remaining: b
      ? b - t < D
        ? '约 ' + Math.max(1, Math.ceil(((b - t) / D) * 24)) + ' 小时'
        : '约 ' + Math.ceil((b - t) / D) + ' 天'
      : '持续中',
  };
}
