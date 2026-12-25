import { init, calculate, utc, mod, yearAge, periods, diff, sg, house, daily } from '../src/astro.js';
import { defaults, single, pair, profile, houseSystems } from '../src/model.js';
import assert from 'node:assert/strict';
await init();
const a = profile(),
  b = profile('李莉', '1996-08-19T16:30', '上海', 0),
  time = Date.UTC(2026, 11, 16, 7, 29);
const run = (k, c = defaults(false), t = time) => calculate(k, a, b, t, c, true, b);
let n = run('本命');
assert.ok(Math.abs(n.main.l[0] - 280.26) < 0.02);
assert.equal(house(n.main.l[0], n.h), 10);
assert.equal(sg(n.main.l[10]), 0);
assert.equal(yearAge(a, time), 31);
assert.equal(
  periods(a, time, true)
    .flatMap((x) => x.rows)
    .filter((row) => row.active).length,
  1,
);
assert.equal(run('比较盘A').inner.l[0], run('比较盘B').main.l[0]);
let count = 0;
for (let k of single.concat(pair))
  for (let sys of Object.keys(houseSystems))
    for (let sid of [false, true]) {
      let c = { ...defaults(false), sid, sys },
        ch = run(k, c);
      assert.equal(ch.main.l.length, 25);
      assert.ok(ch.main.l.every(Number.isFinite));
      assert.ok(ch.h.every(Number.isFinite));
      if (k === '日返' || k === '月返') {
        let i = k === '日返' ? 0 : 1;
        assert.ok(ch.main.t <= time + 10);
        assert.ok(Math.abs(diff(ch.main.l[i], ch.n.l[i])) < 0.00001);
      }
      count++;
    }
console.log('Validated chart / house system / zodiac combinations:', count);
for (let j = 0; j < 24; j++) {
  let t = Date.UTC(2026, j, 16);
  for (let k of ['日返', '月返']) {
    let i = k === '日返' ? 0 : 1,
      ch = run(k, defaults(false), t);
    assert.ok(ch.main.t <= t + 1);
    assert.ok(Math.abs(diff(ch.main.l[i], ch.n.l[i])) < 0.00001);
  }
}
console.log('OK');
import { major, formations, weekFor, phase, measure, nextReturn } from '../src/analysis.js';
const c = defaults(false);
for (const sid of [true, false]) {
  const cfg = { ...c, sid };
  for (const k of ['月返', '日返']) {
    const idx = k === '月返' ? 1 : 0;
    for (let j = 0; j < 15; j++) {
      const original = run(k, cfg, Date.UTC(2026, j, 1));
      const after = run(k, cfg, nextReturn(original, 1, sid));
      const before = run(k, cfg, nextReturn(after, -1, sid));
      assert.ok(Math.abs(before.main.t - original.main.t) < 2000);
      const d = (after.main.t - original.main.t) / 86400000;
      assert.ok(idx ? d > 25 && d < 30 : d > 363 && d < 368);
    }
  }
}
const t = weekFor(a, b, time, c, 0);
assert.equal(t.days.length, 7);
assert.equal(new Date(t.days[0].d + 8 * 3600000).getUTCDay(), 1);
assert.equal(t.days.flatMap((row) => row.list).length, t.groups.flatMap((row) => row.list).length);
assert.ok(t.groups.every((g) => g.best.e === Math.min(...g.list.map((x) => x.e))));
assert.equal(measure([], c), null);
assert.equal(measure(major(run('比较盘A').asp), c), measure(major(run('比较盘B').asp), c));
assert.equal(weekFor(a, b, time, { ...c, angles: c.angles.map(() => false) }, 0).score, null);
const mock = { i: 1, main: { v: [1, 0], l: [89, 0] } };
assert.equal(phase(mock, { i: 0, j: 1, e: 1, ang: 90 }), '入相');
mock.main.l[0] = 91;
assert.equal(phase(mock, { i: 0, j: 1, e: 1, ang: 90 }), '出相');
const triangle = formations({
  ...n,
  asp: [
    { i: 1, j: 0, ang: 90 },
    { i: 2, j: 0, ang: 90 },
    { i: 1, j: 2, ang: 180 },
  ],
});
assert.ok(triangle.find((x) => x.title === 'T 三角'));
const phases = Array.from({ length: 31 }, (_, i) => daily(Date.UTC(2027, 0, i + 1, 4), 8, c))
  .flat()
  .filter((x) => x.kind === '月相');
assert.equal(new Set(phases.map((x) => x.title)).size, 4);
assert.ok(phases.length <= 5);
console.log('Passed return navigation, grouped timelines, aspect states, shapes and moon phases');
