// 390-wide detail layout. Web and static exports share the exact drawing and data.
// The live Vue footer takes the place of the static footer on mobile.
import art from './assets/discussionArt.js';
import { wide, lines } from './draw.js';
import { getRows, lookup } from './talkData.js';
const ink = '#18181B',
  muted = '#78777F',
  light = '#EFEEEC',
  yellow = '#FFF36A',
  purple = '#615B82';
const count = (n) => n.toLocaleString('en-US');
export function discussion(ui, S) {
  const { add, rect, path, line, t, center, hit, finish, end, g } = ui;
  const theme = lookup(S.id);
  const { title, tag, reading, colors, key } = theme;
  const [, mode, , target] = S.id.split('-'),
    focus = mode === 'thread' ? +target || 0 : null;
  let rows = getRows(theme, S);
  const votes = S.ratings?.[key],
    recent = S.order?.[key] === 'new';
  const featured = S.keepFocus !== false && focus !== null;
  const put = (name, x = 0, y = 0, scale = 1, source = art[name]) =>
    add('<g transform="translate(' + x + ' ' + y + ') scale(' + scale + ')">' + source + '</g>');
  function heart(x, y, votes, key, small = false) {
    const on = S.likes.includes(key);
    put(
      'like',
      x - 12,
      y - 12,
      1,
      on ? art.like.replace('fill="none"', 'fill="#FC686B"').replace('#78777F', '#FC686B') : art.like,
    );
    t(
      x + 15,
      y - 5.5,
      count(votes + Number(on)),
      small ? 11 : 11.5,
      400,
      on ? '#E35B5D' : muted,
      'start',
      34,
    );
    hit(x - 15, y - 15, 62, 31, 'heart:' + key, on ? '取消喜欢' : '喜欢');
  }
  function body(x, y, str, w, z, lh, weight = 400) {
    const parts = lines(str, w / z - 0.24);
    for (const q of parts) {
      t(x, y, q, z, weight, ink, 'start', w + 2);
      y += lh;
    }
    return y;
  }
  const R =
    theme.count +
    rows.length -
    5 +
    rows.reduce((a, b) => a + b.replies.filter((r) => r.name === '我').length, 0);
  if (recent) rows.reverse();
  if (featured) rows.sort((a, b) => Number(b.v === focus) - Number(a.v === focus));
  g('解读页头');
  rect(0, 0, 390, 520, '#FFFBF4');
  put('system');
  put('back', 20, 62);
  put('share', 351, 62);
  center(195, 65, '解读详情', 16, 600, '#101010');
  hit(5, 49, 54, 45, 'back', '返回');
  hit(335, 48, 55, 49, 'share', '分享和收藏');
  const marker = Math.min(221, 18 + wide(title) * 32);
  path('M21 154.2H' + marker + 'a4 4 0 1 1 0 8H21a4 4 0 1 1 0-8Z', yellow);
  t(17, 132, title, 32, 700, ink, 'start', 220);
  t(18, 176, tag, 14, 550, '#776757', 'start', 228);
  put(
    'planet',
    247,
    104,
    1,
    art.planet.replace('#FFEF82', colors[0]).replace('#FFAC66', colors[1]).replace('#FF848B', colors[2]),
  );
  const paraEnd = body(18, 214, reading, 354, 15, 24);
  const bar = Math.max(318, paraEnd + 8),
    begin = bar + 51;
  if (begin > 450) rect(0, 450, 390, begin - 410, '#FFFBF4');
  t(18, bar + 10, '这段解读对你有帮助吗？', 11.5, 400, muted);
  ['有帮助', '没帮助'].forEach((s, j) => {
    const x = 207 + j * 81,
      on = votes === j;
    rect(x, bar, 76, 31, on ? yellow : 'white', 16);
    put(j ? 'no' : 'yes', x + 4, bar + 3.4);
    t(x + 31, bar + 10, s, 11.5, on ? 600 : 400, ink);
    hit(x, bar - 5, 76, 41, 'rate:' + j, s);
  });
  end();
  g('全部评论');
  path('M0 ' + (begin + 27) + 'q0 -27 27 -27h336q27 0 27 27v215H0Z', 'white');
  t(20, begin + 26, '全部评论', 20, 650, ink);
  t(111, begin + 31, count(R), 14, 500, muted);
  rect(255, begin + 19, 116, 32, '#F5F5F5', 16);
  rect(recent ? 313 : 257, begin + 21, 56, 28, yellow, 14);
  ['热门', '最新'].forEach((txt, j) => {
    const sel = recent === Boolean(j);
    center(285 + j * 56, begin + 29, txt, 12.5, sel ? 600 : 400, sel ? ink : muted);
    hit(256 + j * 57, begin + 12, 57, 45, j ? 'sort:new' : 'sort:hot', txt);
  });
  let y = begin + 66;
  line(20, y, 370, y, light);
  end();
  for (const r of rows) {
    const name = r.name,
      top = y,
      head = top + 30;
    const on = S.following?.includes(name);
    const isOwn = r.uid === -1;
    const fold = S.expanded?.[r.key] ?? (featured && focus === r.v);
    add('<g id="comment-' + r.v + '" data-item="' + r.v + '">');
    put('face' + r.face, 19, top + 14);
    t(67, top + 23, name, 14, 600, ink);
    const badgeX = 67 + wide(name) * 14 + 7,
      badgeW = wide(r.badge) * 10.5 + 13;
    rect(badgeX, top + 20, badgeW, 20, '#F3F1EF', 10);
    center(badgeX + badgeW / 2, top + 24.5, r.badge, 10.5, 400, muted);
    if (!isOwn && (r.v < 2 || on)) {
      const x = badgeX + badgeW + 6;
      rect(x, top + 20, 48, 20, on ? '#F2F2F3' : '#FFF6AB', 10);
      center(x + 24, top + 24.2, on ? '已关注' : '+ 关注', 11, 500, on ? muted : ink);
      hit(x - 4, top + 11, 56, 36, 'follow:' + r.v, (on ? '取消关注' : '关注') + name);
    }
    heart(324, head - 3, r.votes, r.key);
    y = body(67, top + 53, r.body, 302, 15, 23);
    hit(
      66,
      top + 48,
      303,
      y - top - 46,
      focus === r.v ? 'reply:' + r.v : r.key,
      focus === r.v ? '回复' + name : '查看' + name + '的评论',
    );
    t(67, y + 5, r.stamp, 11.5, 400, muted);
    t(175, y + 5, '回复', 11.5, 550, ink);
    put('more', 337, y + 1);
    hit(157, y - 4, 63, 31, 'reply:' + r.v, '回复' + name);
    hit(322, y - 5, 48, 31, 'options:' + r.v, '更多操作');
    y += 29;
    if (r.replies.length) {
      const start = y,
        rs = fold ? r.replies : r.replies.slice(0, 1);
      const heights = rs.map((q) => lines(q.body, 278 / 13 - 0.24).length * 21 + 43);
      const canFold = r.replies.length > 1;
      const rh = heights.reduce((a, b) => a + b, 0) + (canFold ? 35 : 3);
      rect(66, start, 305, rh, '#F7F7F8', 14);
      rs.forEach((rep, j) => {
        const k = y;
        if (j > 0) line(79, k, 357, k, '#E6E5EB');
        put('face' + rep.face, 76, k + 11, 20 / 36);
        t(101, k + 15, rep.name, 12.5, 600, ink);
        heart(322, k + 21, rep.votes, r.key + '~' + j, true);
        body(79, k + 41, rep.body, 278, 13, 21);
        hit(75, k + 32, 283, heights[j] - 31, 'reply:' + r.v + '.' + j, '回复' + rep.name);
        y += heights[j];
      });
      if (canFold) {
        const label = fold ? '收起回复' : '展开 ' + r.replies.length + ' 条回复';
        t(79, y + 6, label, 12, 500, purple);
        const xx = 85 + wide(label) * 12,
          yy = y + 13;
        path(
          'M' + xx + ' ' + (fold ? yy + 2 : yy - 2) + 'l4 ' + (fold ? -4 : 4) + 'l4 ' + (fold ? 4 : -4),
          'none',
          purple,
          1.55,
        );
        hit(69, y - 3, 289, 38, 'expand:' + r.v, label);
      }
      y = start + rh + 22;
    } else y += 12;
    end();
    if (r !== rows.at(-1)) line(66, y, 369, y, light);
  }
  if (S.live) return finish(y + 9, false);
  g('底部评论输入');
  line(0, y, 390, y, light);
  rect(17, y + 11, 282, 41, '#F5F5F5', 21);
  t(34, y + 25, '说说你的感受…', 13.5, 400, '#85858A');
  put('smile', 262, y + 20);
  rect(307, y + 11, 66, 41, ink, 21);
  center(340, y + 25, '发送', 14, 600, yellow);
  rect(123, y + 73, 144, 5, '#000000', 2.5);
  end();
  return finish(y + 86, false);
}
