import { areas } from './areas.js';
import { panel } from './focus.js';
import { horse, modules } from './data.js';
import { pal, ink, muted, text, violet } from './draw.js';
// Map the original 390 px artboards to navigation targets in their own viewBox coordinates.
export function home(ui, assets, roots, S, i, n, v) {
  const {
    add,
    rect,
    g,
    end,
    path,
    line,
    dot,
    icon,
    chip,
    card,
    arrow,
    clip,
    img,
    t,
    right,
    center,
    para,
    foot,
    hit,
    finish,
  } = ui;
  const H = [2648, 3486, 3486, 1769, 1769, 1667, 1831, 1443][i];
  const id = (name, j, k) => i + '-' + name + (j != null ? '-' + j : '') + (k != null ? '-' + k : '');
  const link = (y, h, name, j, x = 16, w = 358, k) => hit(x, y, w, h, id(name, j, k), name);
  const same = (y, h, action, x = 16, w = 358) => hit(x, y, w, h, action, action);
  const source = roots[i]
    .replace(/ASSET-(\d+)#/g, (_, j) => assets[+j])
    .replace(/^<svg[^>]*>/, '')
    .replace(/<\/svg>\s*$/, '');
  clip(0, 0, 390, i === 5 ? 590 : H, 0);
  add('<g fill="none">' + source + '</g>');
  end();
  if (i === 0) {
    link(1580, 54, 'stars');
    [0, 1, 2].forEach((j, k) => link(1634 + k * 77, 76, 'star', j));
    link(1882, 54, 'houses');
    [9, 7, 5].forEach((j, k) => link(1936 + k * 77, 76, 'house', j));
    link(2185, 162, 'ai');
    link(2362, 79, 'feed');
    [0, 1].forEach((j) => {
      link(2441 + 77 * j, 74, 'thread', 0, 17, 355, j);
      const key = j ? id('thread', 0, j) : id('thread');
      if (S.likes.includes(key)) {
        rect(295, 2440 + j * 77, 64, 34, '#FBF8F7', 12);
        icon('heart', 311, 2460 + j * 77, 15, '#D94D80', 1.6, '#D94D80');
        t(326, 2453 + j * 77, j ? 87 : 129, 11, 500, muted);
      }
      same(2442 + 77 * j, 38, 'like:' + key, 293, 76);
    });
  } else if (i === 1) {
    link(677, 52, 'life');
    link(730, 105, 'elements', 0, 16, 118);
    link(730, 105, 'life', 0, 136, 118);
    link(730, 105, 'life', 2, 256, 118);
    link(852, 52, 'gift');
    for (let j = 0; j < 3; j++) link(907 + j * 62, 62, 'gift', j);
    link(1528, 63, 'luck', 2);
    for (let j = 0; j < 5; j++) link(1594, 114, 'luck', j, 24 + j * 68, 68);
    for (let j = 0; j < 3; j++)
      same(1724, 100, j === 1 ? '1-luck-2' : '1-luck-2-' + (j + 2), 24 + j * 114, 111);
    link(1855, 52, 'god', 5);
    for (let j = 0; j < 10; j++) link(1912, 154, 'god', j, 26 + j * 34, 34);
    [1, 2, 5, 7, 8].forEach((j, k) => link(2075 + 37 * k, 37, 'god', j));
    link(2277, 57, 'seals');
    for (let j = 0; j < 3; j++) link(2336 + 61 * j, 60, 'seals', j + 1);
    link(2544, 157, 'ai');
    link(2720, 53, 'chart');
    for (let j = 0; j < 4; j++) link(2775 + j * 95, 93, 'pillar', j);
    link(3155, 80, 'feed');
    for (let j = 0; j < 2; j++) link(3236 + j * 80, 80, 'thread', 0, 17, 355, j);
  } else if (i === 2) {
    link(457, 186, 'pattern');
    for (let j = 0; j < 4; j++) link(503 + j * 32, 32, 'pattern', j, 176, 196);
    link(672, 40, 'triad');
    for (let j = 0; j < 3; j++) link(713, 115, 'triad', j, 16 + j * 120, 118);
    link(854, 54, 'palace');
    [8, 2, 4, 7, 0, 6, 9, 10, 1, 11, 3, 5].forEach((j, k) =>
      link(910 + Math.floor(k / 2) * 75, 72, 'palace', j, 18 + (k % 2) * 180, 176),
    );
    link(1381, 47, 'shift');
    for (let j = 0; j < 4; j++)
      link(1429 + Math.floor(j / 2) * 130, 126, 'shift', j, 16 + (j % 2) * 183, 176);
    link(1700, 291, 'ability');
    for (let j = 0; j < 6; j++) link(1751 + j * 27, 27, 'ability', j, 196, 177);
    link(2012, 49, 'lum');
    for (let j = 0; j < 4; j++) link(2062 + j * 76, 75, 'light', j);
    link(2374, 112, 'advisor');
    link(2503, 154, 'ai');
    link(2672, 81, 'feed');
    for (let j = 0; j < 2; j++) link(2754 + j * 79, 77, 'thread', 0, 16, 358, j);
  } else if (i === 3 || i === 4) {
    same(164, 45, '~3-home', 95, 99);
    same(164, 45, '~4-home', 195, 98);
    link(212, 425, 'article');
    link(649, 54, 'pick');
    const labels = ['全部', '荣亲', '友衰', '安坏', '危成', '命之星', '业胎'],
      names = ['莉莉', '阿屿', '小满', '青禾'];
    const filters = [[0, 1], [0, 3], [1, 2], [0], [1], [2], [3]],
      relations = [
        ['荣亲', '安坏'],
        ['友衰', '危成'],
        ['命之星', '友衰'],
        ['业胎', '荣亲'],
      ];
    rect(0, 701, 390, 190, 'white');
    let xx = 14;
    labels.forEach((s, j) => {
      const w = j === 5 ? 63 : 49;
      if (n === j) rect(xx, 706, w - 5, 27, '#EEE9FF', 14);
      center(xx + (w - 5) / 2, 713, s, 12, 550, n === j ? violet : '#615E79');
      same(699, 41, '~' + id('home', j), xx, w);
      xx += w;
    });
    filters[n].forEach((a, j) => {
      let y = 748 + j * 77;
      if (a < 2) {
        clip(26, y + 9, 34, 34, 17);
        img(a + 4, 26, y + 9, 34);
        end();
      } else {
        dot(43, y + 26, 17, pal[a][1]);
        center(43, y + 19, names[a][0], 14, 650, pal[a][0]);
      }
      t(74, y + 18, names[a], 14, 650);
      chip(152, y + 13, '本命 ' + relations[a][0], 0, 11, 87);
      chip(249, y + 13, '值日 ' + relations[a][1], 1, 11, 87);
      arrow(360, y + 25);
      hit(20, y - 7, 350, 67, id('relation', a, i === 4 ? 1 : 0), '查看' + names[a] + '的关系');
      hit(150, y, 94, 54, id('relation', a, 0), '本命');
      hit(245, y, 94, 54, id('relation', a, 1), '值日');
      if (!j) line(76, y + 58, 370, y + 58);
    });
    if (filters[n].length === 1) {
      t(28, 842, '已显示当前关系的档案', 12, 400, muted);
      right(356, 842, '查看全部', 12, 500, violet);
      same(820, 57, '~' + id('home', 0));
    }
    for (let j = 0; j < 4; j++) {
      link(938 + j * 189, 132, 'article', j);
      link(1072 + j * 189, 43, 'feed', j);
    }
  } else if (i === 5) {
    if (S.bound) {
      rect(261, 511, 109, 30, 'white');
      center(315, 515, '春节', 16, 650);
      icon('chevron-down', 344, 524, 15, violet);
    }

    link(477, 74, 'boundary', S.bound, 245, 140);
    link(552, 42, 'match');
    [0, 3].forEach((j, k) => {
      const x = 18 + 182 * k,
        c = pal[k],
        y = 600;
      rect(x, y, 172, 116, c[1], 19);
      icon(k === 0 ? 'link-2' : 'waves', x + 23, y + 25, 17, c[0]);
      t(x + 40, y + 18, k ? '需要磨合' : '相处投缘', 13, 500, c[0]);
      center(x + 86, y + 50, k ? '鼠 · 牛' : '虎 · 羊 · 狗', 19, 650);
      center(x + 86, y + 90, k ? '各有节奏，先听再说。' : '一拍即合，说走就走。', 12, 400, text);
      link(598, 119, 'match', j, x, 173);
    });
    t(20, 750, '午马解读', 17, 650);
    horse.forEach(([tag, name, desc, extra], j) => {
      let y = 789 + j * 204;
      rect(16, y, 358, 188, '#FFF', 18, '#F0EDF3');
      icon(['sparkles', 'heart', 'briefcase-business', 'sprout'][j], 41, y + 24, 17, pal[j][0]);
      t(58, y + 17, tag, 13, 600, pal[j][0]);
      right(342, y + 17, '全文', 12, 400, muted);
      arrow(357, y + 24);
      t(32, y + 52, name, 16, 650);
      para(32, y + 85, desc + extra, 324, 13, 20);
      line(32, y + 144, 356, y + 144);
      icon('message-circle', 41, y + 165, 16, violet);
      t(58, y + 158, '属马同好圈 · ' + [2663, 1308, 799, 718][j] + ' 人正在讨论', 12, 450, violet);
      arrow(357, y + 165);
      link(y, 144, 'article', j);
      link(y + 144, 44, 'feed', j);
    });
    foot(1618);
  } else {
    panel(ui, i, n, v);
  }
  const dark = i === 3 || i === 4;
  if (dark) {
    rect(294, 55, 77, 34, dark ? '#12275E59' : '#FFFFFFA6', 17);
    icon('layout-grid', 313, 72, 16, dark ? 'white' : ink);
    t(327, 65, '切换', 12, 500, dark ? 'white' : ink);
    hit(280, 48, 102, 48, 'menu', '切换页面');
  } else {
    hit(0, 49, 122, 51, 'menu', '页面目录');
    hit(295, 51, 49, 48, 'menu', '切换页面');
    hit(344, 51, 43, 48, 'share', '保存首页 SVG');
    if (i !== 6) {
      const tabs = i === 5 ? [0, 1, 3, 2, 5, 7] : [0, 1, 2, 3, 5, 7];
      const active = +String(S.id).split('-')[0];
      const buttons = tabs
        .map((dest) => {
          const label = modules[dest];
          const cls = 'top-tab-btn' + (dest === active ? ' active' : '');
          return (
            '<button type="button" class="' +
            cls +
            '" data-go="~' +
            dest +
            '-home" aria-label="' +
            label +
            '">' +
            label +
            '</button>'
          );
        })
        .join('');
      add(
        '<foreignObject x="16" y="105" width="358" height="44">' +
          '<div xmlns="http://www.w3.org/1999/xhtml" class="top-tab-bar">' +
          buttons +
          '</div>' +
          '</foreignObject>',
      );
    }
  }
  if (S.live && areas[i]) {
    add('<g class="guides" pointer-events="none">');
    areas[i].forEach(([y, h, label, to, x = 16, w = 358]) =>
      rect(x - 3, y - 2, w + 6, h + 4, 'none', 17, '#8B55DF', 1.75),
    );
    end();
  }
  return finish(H);
}
