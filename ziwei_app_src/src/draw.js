import ico from './icons.js';
export const ink = '#35273E',
  muted = '#807887',
  text = '#50485C',
  violet = '#7656C7';
export const pal = [
  ['#7B59C8', '#F1ECFF'],
  ['#DA6942', '#FFF0E6'],
  ['#228C80', '#E5F6F1'],
  ['#4473C8', '#EBF1FF'],
  ['#C7447C', '#FFEDF4'],
  ['#B97616', '#FFF4DE'],
];
export const colors = [
  '#E08B18',
  '#8765DF',
  '#2B9998',
  '#D85684',
  '#E26941',
  '#BD7E3A',
  '#666DAB',
  '#258BA2',
  '#527CDB',
  '#9C5ABE',
  '#8667B4',
  '#C75D76',
];
export function esc(v) {
  return String(v)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}
function sizeOf(c) {
  return /[A-Z0-9]/.test(c) ? 0.63 : /[a-z]/.test(c) ? 0.53 : /[ .·:°]/.test(c) ? 0.32 : 1;
}
export const wide = (str) => Array.from(String(str)).reduce((s, v) => s + sizeOf(v), 0);
export function lines(str, n) {
  let out = [],
    s = '';
  for (let ch of Array.from(str)) {
    if (ch === '\n') {
      out.push(s);
      s = '';
      continue;
    }
    if (wide(s + ch) > n && s.length && !'，。？、」』：！…）'.includes(ch)) {
      if ('「『（'.includes(s.slice(-1))) {
        out.push(s.slice(0, -1));
        s = s.slice(-1);
      } else {
        out.push(s);
        s = '';
      }
    }
    s += ch;
  }
  if (s) out.push(s);
  return out;
}
const pathSymbols = [
  '<circle cx="12" cy="12" r="6.3"/><path d="M8 3Q12 10 16 3M12 18.3V23M9 21H15"/>',
  '<circle cx="12" cy="9.5" r="6"/><path d="M12 15.5V22M8 19H16"/>',
  '<circle cx="9" cy="14.5" r="6.4"/><path d="M14 10l7-7m-6 0h6v6"/>',
  '<circle cx="12" cy="12" r="7"/><path d="M2 14C-2 20 24 9 22 8L20 8M2 14l1-1"/>',
];
export function draw(assets, S) {
  let els = [],
    defs = [],
    cnt = 0;
  const uid = () => 'v' + ++cnt;
  function add(str) {
    els.push(str);
  }
  function g(name) {
    add('<g id="' + esc(name) + '">');
  }
  function end() {
    add('</g>');
  }
  function grad(stops, direction = '1,1') {
    const id = uid(),
      [x, y] = direction.split(',');
    defs.push(
      '<linearGradient id="' +
        id +
        '" x1="0" y1="0" x2="' +
        x +
        '" y2="' +
        y +
        '">' +
        stops
          .map((v, j) => '<stop offset="' + j / (stops.length - 1) + '" stop-color="' + v + '"/>')
          .join('') +
        '</linearGradient>',
    );
    return 'url(#' + id + ')';
  }
  function rect(x, y, w, h, col, r = 0, stroke = 'none', sw = 1) {
    add(
      '<rect x="' +
        x +
        '" y="' +
        y +
        '" width="' +
        w +
        '" height="' +
        h +
        '" rx="' +
        r +
        '" fill="' +
        col +
        '" stroke="' +
        stroke +
        '" stroke-width="' +
        sw +
        '"/>',
    );
  }
  function dot(x, y, r, col, stroke = 'none', sw = 1) {
    add(
      '<circle cx="' +
        x +
        '" cy="' +
        y +
        '" r="' +
        r +
        '" fill="' +
        col +
        '" stroke="' +
        stroke +
        '" stroke-width="' +
        sw +
        '"/>',
    );
  }
  function path(d, fill, stroke = 'none', sw = 1, extra = '') {
    add(
      '<path d="' +
        d +
        '" fill="' +
        fill +
        '" stroke="' +
        stroke +
        '" stroke-width="' +
        sw +
        '" stroke-linecap="round" stroke-linejoin="round" ' +
        extra +
        '/>',
    );
  }
  function line(x, y, u, v, c = '#EEEAF1', w = 1) {
    path('M' + x + ' ' + y + 'L' + u + ' ' + v, 'none', c, w);
  }
  function t(x, y, str, z = 14, weight = 400, c = ink, align = 'start', width = 0) {
    const a = String(str),
      sz = width ? Math.max(10, Math.min(z, width / (wide(a) || 1))) : z;
    add(
      '<text x="' +
        x +
        '" y="' +
        (y + sz * 0.86) +
        '" font-size="' +
        sz +
        '" font-weight="' +
        weight +
        '" fill="' +
        c +
        '" text-anchor="' +
        align +
        '">' +
        esc(a) +
        '</text>',
    );
  }
  const center = (x, y, v, z, w, c, m) => t(x, y, v, z, w, c, 'middle', m);
  const right = (x, y, v, z, w, c, m) => t(x, y, v, z, w, c, 'end', m);
  function para(x, y, str, width = 315, z = 14, lh = 23, col = text, weight = 400) {
    let arr = lines(str, width / z - 0.5);
    arr.forEach((s, i) => t(x, y + lh * i, s, z, weight, col, 'start', width + 3));
    return y + arr.length * lh;
  }
  function icon(n, x, y, s = 20, col = ink, sw = 1.7, fill = 'none') {
    const symbol =
      typeof n === 'number'
        ? [
            ico.sun,
            ico.moon,
            ...pathSymbols,
            ico.orbit,
            ico.eclipse,
            ico.waves,
            ico.sparkles,
            ico.sunrise,
            ico.flag,
          ][n]
        : ico[n];
    add(
      '<g transform="translate(' +
        (x - s / 2) +
        ' ' +
        (y - s / 2) +
        ') scale(' +
        s / 24 +
        ')" fill="' +
        fill +
        '" stroke="' +
        col +
        '" stroke-width="' +
        sw +
        '" stroke-linecap="round" stroke-linejoin="round">' +
        (symbol || ico.sparkles) +
        '</g>',
    );
  }
  function sparkle(x, y, r, c) {
    add(
      '<path transform="translate(' +
        x +
        ' ' +
        y +
        ') scale(' +
        r / 12 +
        ')" d="M0-12 Q1-1 12 0 Q1 1 0 12 Q-1 1 -12 0 Q-1 -1 0 -12" fill="' +
        c +
        '"/>',
    );
  }
  function chip(x, y, v, k = 0, size = 12, w = 0) {
    let [c, b] = Array.isArray(k) ? k : pal[k % 6];
    w = w || Math.ceil(wide(v) * size) + 20;
    rect(x, y, w, 23, b, 11.5);
    center(x + w / 2, y + 5, v, size, 500, c, w - 6);
    return x + w + 6;
  }
  function hit(x, y, w, h, action, label) {
    add(
      '<rect data-go="' +
        esc(action) +
        '" role="button" aria-label="' +
        esc(label || action) +
        '" tabindex="0" x="' +
        x +
        '" y="' +
        y +
        '" width="' +
        w +
        '" height="' +
        h +
        '" fill="#FFFFFF" fill-opacity="0" rx="12"/>',
    );
  }
  function clip(x, y, w, h, r) {
    let id = uid();
    defs.push(
      '<clipPath id="' +
        id +
        '"><rect x="' +
        x +
        '" y="' +
        y +
        '" width="' +
        w +
        '" height="' +
        h +
        '" rx="' +
        r +
        '"/></clipPath>',
    );
    add('<g clip-path="url(#' + id + ')">');
  }
  function img(i, x, y, w, h = w) {
    add(
      '<image x="' +
        x +
        '" y="' +
        y +
        '" width="' +
        w +
        '" height="' +
        h +
        '" preserveAspectRatio="xMidYMid slice" xlink:href="' +
        assets[i] +
        '"/>',
    );
  }
  function card(y, h, b = '#FAF8FC', x = 16, w = 358) {
    rect(x, y, w, h, b, 21);
  }
  function title(y, name, more = '', action = '') {
    t(22, y, name, 17, 700);
    if (more) {
      right(action ? 350 : 366, y + 3, more, 12, 400, muted);
      if (action) {
        icon('chevron-right', 361, y + 10, 15, muted);
        hit(240, y - 9, 138, 38, action, more);
      }
    }
  }
  function arrow(x, y) {
    icon('chevron-right', x, y, 16, '#A59DAE');
  }
  function btn(y, label, to, accent = true, x = 22, w = 346) {
    rect(x, y, w, 48, accent ? ink : '#F3EFFB', 24);
    center(x + w / 2, y + 15, label, 16, 600, accent ? 'white' : violet);
    hit(x, y, w, 48, to, label);
  }
  function top(s, opts = {}) {
    let col = opts.dark ? '#fff' : ink;
    g('顶部导航');
    t(32, 22, '9:41', 16, 700, opts.dark ? 'white' : '#100F15');
    const c = opts.dark ? '#FFF' : '#130F1B';
    for (let i = 0; i < 4; i++) rect(278 + i * 5, 34 - i * 2.5, 3, 4 + i * 2.5, c, 1);
    [10, 6.5, 3].forEach((r) =>
      path(
        'M' +
          (312 - 0.73 * r) +
          ' ' +
          (37 - 0.8 * r) +
          'q' +
          0.73 * r +
          ' ' +
          -0.7 * r +
          ' ' +
          1.46 * r +
          ' 0',
        'none',
        c,
        2,
      ),
    );
    rect(330, 26, 25, 12, 'none', 3, c, 1);
    rect(332, 28, 20.5, 8, c, 1.6);
    rect(356, 30, 1.8, 4, c, 1);
    icon('arrow-left', 29, 72, 22, col, 1.95);
    hit(5, 48, 52, 46, 'back', '返回');
    center(195, 62, s, 17, 650, col, 224);
    if (opts.action) {
      right(368, 65, opts.label, 13, 550, col);
      hit(297, 48, 90, 46, opts.action, opts.label);
    } else if (!opts.hide) {
      const on = S.saves.includes(S.id);
      icon('bookmark', 357, 72, 20, col, 1.8, on ? col : 'none');
      hit(331, 48, 52, 46, 'save', on ? '取消收藏' : '收藏');
    }
    end();
  }
  function seg(y, labels, selected, acts, x = 16, w = 358, mode = 0) {
    rect(x, y, w, 41, '#F5F3F8', 16);
    const ww = (w - 8) / labels.length;
    labels.forEach((v, i) => {
      const xx = x + 4 + ww * i;
      if (selected === i) rect(xx, y + 4, ww, 33, mode ? ink : 'white', 12);
      center(
        xx + ww / 2,
        y + 13,
        v,
        13,
        selected === i ? 650 : 400,
        selected === i ? (mode ? 'white' : ink) : muted,
        ww - 1,
      );
      hit(xx, y, ww, 41, acts[i], v);
    });
  }
  function hero(i, tag, name, line2, y = 104) {
    const a = [0, 1, 2, 3, 3, 6][i],
      left = ['#E8DAFA', '#D3EBFF', '#FFE4DB', '#2554AA', '#2554AA', '#FAE5FA'][i];
    let cc = i === 3 || i === 4 ? '#fff' : ink;
    g('主题插画');
    clip(16, y, 358, 144, 21);
    rect(16, y, 358, 144, left);
    if (a === 3) {
      img(a, 16, y - 167, 358, 596);
      const pts =
        i === 3
          ? [
              [279, 35],
              [319, 53],
              [316, 100],
              [271, 111],
            ]
          : [
              [265, 60],
              [282, 41],
              [321, 48],
              [336, 79],
              [318, 106],
              [294, 94],
            ];
      pts.forEach(([x, b], ix) => {
        if (ix) line(x, y + b, pts[ix - 1][0], y + pts[ix - 1][1], '#E9DBFC');
        dot(x, y + b, 7, '#FFFFFF33');
        sparkle(x, y + b, 6, '#FFFFFF');
      });
    } else {
      const id = uid();
      defs.push(
        '<linearGradient id="' +
          id +
          '"><stop offset="0" stop-color="' +
          left +
          '"/><stop offset=".45" stop-color="' +
          left +
          '" stop-opacity="1"/><stop offset=".75" stop-color="' +
          left +
          '" stop-opacity="0"/></linearGradient>',
      );
      const w = [225, 341, 230, 0, 0, 220][i];
      img(a, 374 - w, y - [24, 138, 56, 0, 0, 39][i], w);
      rect(16, y, 358, 144, 'url(#' + id + ')');
    }
    const kc = ['#714E92', '#34678F', '#9D553D', '#fff', '#fff', '#8B558C'][i];
    sparkle(38, y + 31, 6, kc);
    t(50, y + 24, tag, 12, 550, kc);
    t(32, y + 55, name, 23, 700, cc, 'start', 214);
    t(32, y + 98, line2, 13, 400, cc, 'start', 216);
    end();
    end();
  }
  function cells(y, items) {
    const w = 354 / items.length;
    items.forEach(([a, b, action], j) => {
      const x = 18 + w * j;
      center(x + w / 2, y, a, 12, 400, muted);
      center(x + w / 2, y + 23, b, 16, 650, ink, w - 9);
      if (j) line(x, y + 3, x, y + 38);
      if (action) hit(x, y - 7, w, 59, action, a);
    });
  }
  function row(y, ic, name, desc, k, to, tag = '', x = 20, w = 350, H = 74) {
    const [co, bg] = pal[k % 6];
    dot(x + 21, y + H / 2, 19, bg);
    if (Array.isArray(ic)) center(x + 21, y + H / 2 - 8, ic[0], 16, 650, co, 33);
    else icon(ic, x + 21, y + H / 2, 20, typeof ic === 'number' ? colors[ic] : co);
    t(x + 52, y + H / 2 - 21, name, 15, 650, ink, 'start', tag ? w - 166 : w - 79);
    t(x + 52, y + H / 2 + 5, desc, 12.5, 400, muted, 'start', w - 76);
    if (tag) right(x + w - 25, y + H / 2 - 19, tag, 12, 500, co);
    if (to) {
      arrow(x + w - 7, y + H / 2);
      hit(x, y, w, H, to, name);
    }
    line(x + 52, y + H - 1, x + w, y + H - 1);
  }
  function section(y, head, body, k = 0) {
    sparkle(29, y + 10, 7, pal[k][0]);
    t(44, y, head, 17, 650);
    return para(22, y + 35, body, 345, 14.5, 25) + 21;
  }
  function callout(y, head, body, k = 0) {
    let h = lines(body, 312 / 14 - 0.5).length * 23 + 65;
    card(y, h, pal[k][1]);
    icon('lightbulb', 43, y + 28, 18, pal[k][0]);
    t(59, y + 19, head, 15, 650, pal[k][0]);
    para(34, y + 50, body, 312, 14, 23);
    return y + h + 20;
  }
  function foot(y, txt = '内容仅供娱乐与自我探索') {
    center(195, y, txt, 11, 400, '#908996', 352);
  }
  function finish(h = 844, indicator = true) {
    h = Math.max(844, Math.ceil(h));
    if (indicator) rect(130, h - 14, 130, 4, '#24212C', 2);
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="390" height="' +
      h +
      '" viewBox="0 0 390 ' +
      h +
      '" font-family="PingFang SC, Microsoft YaHei, Noto Sans CJK SC, sans-serif"><defs>' +
      defs.join('') +
      '</defs><rect width="390" height="' +
      h +
      '" fill="white"/>' +
      els.join('') +
      '</svg>'
    );
  }
  return {
    add,
    g,
    end,
    grad,
    rect,
    dot,
    path,
    line,
    t,
    center,
    right,
    para,
    icon,
    sparkle,
    chip,
    hit,
    clip,
    img,
    card,
    title,
    arrow,
    btn,
    top,
    seg,
    hero,
    cells,
    row,
    section,
    callout,
    foot,
    finish,
  };
}
