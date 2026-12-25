import { discussions, exampleLikes, detailKey } from './src/talkData.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { screen, refs } from './src/render.js';
const get = (s) => fs.readFileSync('src/assets/' + s);
const images = Array.from(
  { length: 21 },
  (_, i) => 'data:image/webp;base64,' + get(i + '.webp').toString('base64'),
);
const roots = Array.from({ length: 8 }, (_, i) => get('root' + i + '.svg').toString());
const todo = new Set([...refs.map((r) => r[2]), ...roots.map((_, i) => i + '-home')]);
const files = [],
  svgDir = process.env.SVG_DIR;
for (const id of todo) {
  const pic = screen(images, roots, { id, bound: 0, saves: [], convos: {}, likes: [...exampleLikes] });
  assert.doesNotMatch(pic.replace(/data:image[^"]+/g, ''), /NaN|undefined|\[object Object\]|ASSET-\d+#/, id);
  for (const [, action] of pic.matchAll(/data-go="([^"]*)"/g)) {
    assert.match(
      action,
      /^(~?\d-([a-z]+)(-\d+)*|back|save|menu|share|(heart|expand|sort|options|reply|follow|rate|like|annual|year|bound|compose):.+)$/,
      id + ' → ' + action,
    );
  }
  for (const x of pic.matchAll(/data-go="~?([0-9][^"]*)"/g)) todo.add(x[1]);
  const idx = refs.findIndex((x) => x[2] === id);
  if (svgDir && (idx >= 0 || id.endsWith('home'))) {
    const name = idx < 0 ? id : String(idx + 1).padStart(3, '0') + '-' + refs[idx][0] + '-' + refs[idx][1];
    fs.writeFileSync(svgDir + '/' + name + '.svg', pic);
    files.push({ name, id });
  }
}
console.log('Rendered linked views', todo.size);
if (svgDir) fs.writeFileSync(svgDir + '/../refs.json', JSON.stringify(files));

const state = {
  id: '0-thread-0-4',
  bound: 1,
  saves: ['0-star', '1-god-5', '2-light-1', '5-article-1'],
  convos: {},
  messages: { '0-feed': ['<svg> & test'] },
  likes: [],
};
assert.ok(screen(images, roots, state).includes('&lt;svg&gt; &amp; test'));
assert.ok(screen(images, roots, { ...state, id: '5-home' }).includes('春节'));
assert.ok(screen(images, roots, { ...state, id: '0-saved' }).includes('太阳在摩羯座'));
assert.ok(screen(images, roots, { ...state, id: '1-luck-2', year: 8 }).includes('2031 · 辛亥'));

assert.equal(new Set(refs.map((x) => x[2])).size, refs.length);
assert.equal(discussions.length, 20);
for (const d of discussions) {
  assert.equal(d.rows.length, 5);
  const state = { id: d.key, likes: [], saves: [], convos: {}, following: [], order: {}, ratings: {} };
  const feed = screen(images, roots, state);
  for (const k of [d.title, '解读详情', '没帮助', '全部评论', '热门', '最新', '说说你的感受', '发送'])
    assert.ok(feed.includes(k));
  assert.ok(!feed.includes('收起回复'));
  const id = detailKey(d.i, d.n);
  const reply = screen(images, roots, { ...state, id });
  assert.ok(reply.includes('收起回复') && reply.includes(d.rows[0].replies[1].body));
  const live = screen(images, roots, {
    ...state,
    live: true,
    order: { [d.key]: 'new' },
    messages: { [d.key]: ['本机的第一条评论'] },
  });
  assert.ok(live.indexOf('本机的第一条评论') < live.indexOf('data-item="0"'));
}

import { areas, order } from './src/areas.js';
import { idFor } from './src/render.js';
const canonical = (id) => {
  const [i, p, n, v] = id.split('-');
  return idFor(i, p, Number(n) || 0, Number(v) || 0);
};
const sheets = new Set([...refs.map((r) => canonical(r[2])), ...roots.map((_, i) => i + '-home')]);
assert.equal(sheets.size, 161);
assert.equal(order.flatMap((i) => areas[i]).length, 30);
for (const i of order) {
  const svg = screen(images, roots, { id: i + '-home', likes: [], saves: [], bound: 0, convos: {} });
  const hotspots = Array.from(
    svg.matchAll(/<rect data-go="([^"]+)"[^>]+? x="([^"]+)" y="([^"]+)" width="([^"]+)" height="([^"]+)"/g),
  );
  for (const [y, h, caption, to, x = 16, w = 358] of areas[i]) {
    assert(
      hotspots.some(([, action, left, top, width, height]) => {
        const cx = +left + width / 2,
          cy = +top + height / 2;
        return /^~?\d/.test(action) && cx >= x && cx <= x + w && cy >= y && cy <= y + h;
      }),
      caption,
    );
    for (const key of to.split(' ')) assert(sheets.has(canonical(key)), key);
  }
}
console.log('30 marked groups and 161 sheets verified.');
