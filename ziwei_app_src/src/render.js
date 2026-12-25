import { banner, focusPage } from './focus.js';
import { discussion } from './discussion.js';
import { discussions, detailKey, lookup } from './talkData.js';
import { draw, ink, muted, text, violet, pal, colors, esc, lines } from './draw.js';
import {
  stars,
  houses,
  pillars,
  gods,
  seals,
  palaces,
  lum,
  ability,
  topics,
  daily,
  horse,
  prompts,
  kind,
  parse,
} from './data.js';
import { home } from './roots.js';
// [module, screen title, deep link] also determines the order of exported mockups.
export const refs = [
  ['星座', '星体与性格', '0-stars'],
  ['星座', '星体解读', '0-star-0'],
  ['星座', '宫位与生活', '0-houses'],
  ['星座', '宫位解读', '0-house-9'],
  ['星座', '四象能量', '0-elements'],
  ['星座', '今日宇宙来信', '0-letter'],
  ['星座', '与 AI 探索自己', '0-ai'],
  ['星座', '同频星球', '0-feed'],
  ['星座', '小满 · 评论详情', '0-thread'],
  ['生辰', '五行序章', '1-elements'],
  ['生辰', '生活灵感', '1-life'],
  ['生辰', '探索天赋', '1-gift'],
  ['生辰', '大运与流年', '1-luck-2'],
  ['生辰', '十神详解', '1-god-5'],
  ['生辰', '全部神煞', '1-seals'],
  ['生辰', '四柱排盘', '1-chart'],
  ['生辰', '四柱秘语', '1-pillar-0'],
  ['生辰', '当下指引', '1-letter'],
  ['生辰', '与 AI 共探人生', '1-ai'],
  ['生辰', '同频回响', '1-feed'],
  ['紫微', '格局详解', '2-pattern'],
  ['紫微', '生命三相', '2-triad'],
  ['紫微', '十二宫详解', '2-palace'],
  ['紫微', '生年四化', '2-shift'],
  ['紫微', '能力解析', '2-ability'],
  ['紫微', '全部星曜', '2-lum'],
  ['紫微', '星曜档案', '2-light-1'],
  ['紫微', '星图说明', '2-guide'],
  ['紫微', '紫微详盘', '2-chart'],
  ['紫微', '咨询顾问', '2-advisor'],
  ['紫微', '与 AI 共读人生', '2-ai'],
  ['紫微', '星命回响', '2-feed'],
  ['星宿', '选择档案', '3-pick'],
  ['星宿', '星宿关系', '3-relation'],
  ['星宿', '生来星宿 · 全文', '3-article'],
  ['星宿', '当日星宿 · 全文', '4-article'],
  ['星宿', '女宿同好圈', '3-feed'],
  ['星宿', '危宿同好圈', '4-feed'],
  ['生肖', '生肖划分', '5-boundary'],
  ['生肖', '生肖配对', '5-match-0'],
  ['生肖', '配对解读', '5-partner-0'],
  ['生肖', '午马解读', '5-article'],
  ['生肖', '属马同好圈', '5-feed'],
  ['通用', '我的收藏', '0-saved'],
  ['紫微', '三方四正', '2-axes'],
  ['星座', '多面的我', '0-mirror'],
  ['星座', '和我相处的秘诀', '0-close'],
  ['生辰', '缘分磁场', '1-bond'],
  ...discussions
    .slice(0, 15)
    .filter((d) => d.n > 0)
    .map((d) => [d.module, d.subject, d.key]),
  ...discussions
    .slice(0, 15)
    .filter((d) => d.i !== 0)
    .map((d) => [
      d.module,
      d.i < 3 ? d.rows[0].name + ' · 评论详情' : d.subject + ' · 回复',
      detailKey(d.i, d.n),
    ]),
  ...discussions.slice(0, 3).map((d) => [d.module, d.rows[1].name + ' · 评论详情', detailKey(d.i, 0, 1)]),

  ['今日评分', '更多星象', '6-events'],
  ['今日评分', 'AI 解读 · 切换态', '6-home-1'],
  ['今日评分', 'AI 解读 · 追问', '6-ai'],
  ['今日评分', '与占星师聊聊', '6-advisor'],
  ['今日评分', '心理解读 · 按时间', '6-home-0-1'],
  ['紫微历', 'AI 解读 · 切换态', '7-home-1'],
  ['紫微历', 'AI 解读 · 追问', '7-ai'],
  ['紫微历', '一对一解读命盘', '7-advisor'],
  ['紫微历', '命宫天梁 · 更多解读', '7-read'],
  ...discussions.slice(15).flatMap((d) => [
    [d.module, d.subject, d.key],
    [d.module, d.title + ' · 评论详情', detailKey(d.i, d.n)],
  ]),
  ...horse.slice(1).map(([tag], k) => ['生肖', tag + ' · 全文', '5-article-' + (k + 1)]),
  ['生肖', '配对 · 需要磨合', '5-match-3'],
  ['生肖', '划分 · 春节', '5-boundary-1'],
  ['星座', '月亮 · 摩羯座', '0-star-1'],
  ['星座', '水星 · 摩羯座', '0-star-2'],
  ...[7, 5].map((j) => ['星座', '第 ' + (j + 1) + ' 宫 · ' + houses[j][0], '0-house-' + j]),
  ['生辰', '出行方向', '1-life-2'],
  ['生辰', '串联线索', '1-gift-1'],
  ['生辰', '策划与统筹', '1-gift-2'],
  ...[0, 1, 3, 4].map((j) => ['生辰', 2003 + j * 10 + ' · 大运', '1-luck-' + j]),
  ...[2, 4].map((j) => ['生辰', 2023 + j + ' · 流年', '1-luck-2-' + j]),
  ...gods.flatMap(([s], j) => (j === 5 ? [] : [['生辰', s + ' · 十神', '1-god-' + j]])),
  ...seals.slice(0, 3).map(([s], j) => ['生辰', s + ' · 印记', '1-seals-' + (j + 1)]),
  ...pillars.slice(1, 4).map(([s, z], j) => ['生辰', s + ' · ' + z, '1-pillar-' + (j + 1)]),
  ...['日月并明', '坐贵向贵', '明珠出海'].map((s, j) => ['紫微', s + ' · 格局', '2-pattern-' + (j + 1)]),
  ...['行动', '课题'].map((s, j) => ['紫微', s + ' · 三相', '2-triad-' + (j + 1)]),
  ...palaces.slice(1).map(([s], j) => ['紫微', s + ' · 十二境', '2-palace-' + (j + 1)]),
  ...['权', '科', '忌'].map((s, j) => ['紫微', '化' + s + ' · 四化', '2-shift-' + (j + 1)]),
  ...ability.slice(1).map(([s], j) => ['紫微', s + '力 · 潜能', '2-ability-' + (j + 1)]),
  ...[0, 2, 3].map((j) => ['紫微', lum[j][0] + ' · 星曜', '2-light-' + j]),
];
// Routing format: module-view-item-subitem, omitting trailing zeroes.
export const idFor = (i, p, n = 0, v = 0) => [i, p, ...(n || v ? [n] : []), ...(v ? [v] : [])].join('-');
export function screen(assets, roots, S) {
  const [a, p, b, c] = S.id.split('-'),
    i = +a,
    n = +b || 0,
    v = +c || 0,
    base = kind[i],
    ui = draw(assets, S);
  const {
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
  } = ui;
  const go = (page, num, opt) => idFor(i, page, num, opt),
    swap = (page, num, opt) => '~' + go(page, num, opt);
  let y = 0;
  const tab = (Y, labels, select, fn) =>
    seg(
      Y,
      labels,
      select,
      labels.map((_, j) => fn(j)),
    );
  const done = (Y, txt) => {
    let z = Math.max(Y + 10, 787);
    foot(z, txt);
    return finish(z + 52);
  };
  const more = (Y, label, route, extra = 0) => {
    btn(Math.max(728, Y), label, route);
    return done(Math.max(728, Y) + 58);
  };
  const subjects = i === 3 ? topics : i === 4 ? daily : horse;
  const circle = ['同频星球', '同频回响', '星命回响', '女宿同好圈', '危宿同好圈', '属马同好圈'][i];
  if (p === 'home') return home(ui, assets, roots, S, i, n, v);
  if (i >= 6 && ['events', 'read', 'ai'].includes(p)) return focusPage(ui, i, p, n, done, more);
  const jumps = (Y, labels, selected, k = 4, fn = (j) => swap(p, j)) => {
    const w = 358 / k;
    labels.forEach((it, j) => {
      let x = 16 + (j % k) * w,
        y = Y + Math.floor(j / k) * 43;
      rect(x + 3, y, w - 6, 36, j === selected ? '#7555BD' : '#F7F5FA', 13);
      center(x + w / 2, y + 11, it, 13, j === selected ? 650 : 450, j === selected ? 'white' : text, w - 10);
      hit(x, y, w, 40, fn(j), it);
    });
    return Y + Math.ceil(labels.length / k) * 43 + 13;
  };
  function cover(tag, main, sub, tags = []) {
    const a = i === 5 ? 6 : i;
    clip(0, 0, 390, 295, 0);
    img(a, 0, i === 0 ? -18 : i === 1 ? -65 : i === 5 ? -62 : -44, 390);
    end();
    path('M0 270 C94 243 121 302 225 273 S337 245 390 258 V301H0Z', 'white');
    const color = ['#805291', '#2C617F', '#924023', '#FFF', '#FFF', '#854B96'][i];
    sparkle(28, 129, 6, color);
    t(40, 122, tag, 13, 550, color);
    t(22, 151, main, 26, 750, ink, 'start', 198);
    t(22, 194, sub, 14, 400, text, 'start', 205);
    let x = 22;
    for (const tag of tags) x = chip(x, 225, tag, [color, '#FFFFFFCC'], 11);
  }
  if (p === 'mirror') {
    top('多面的我');
    hero(0, '性格侧写', '先出发，再想清楚', '别人看见你的果断，你知道自己的周全。');
    const facets = [
      [
        '第一印象',
        '先迈出一步',
        '定不下去哪家店时，你往往先挑一家，再问大家有没有更喜欢的。你的果断给了别人一个讨论的起点。',
        '上升白羊',
        10,
      ],
      [
        '内心独白',
        '我想先做点准备',
        '答应得很快，回家却会悄悄列出几套方案。把最担心的事写出来，有时候只需要一个备用选项。',
        '月亮摩羯',
        1,
      ],
      [
        '隐藏技能',
        '越忙越能抓住重点',
        '临时多了三件事，你会先找到牵动全局的那一件。说出你的判断，伙伴也能更快跟上来。',
        '水星摩羯',
        2,
      ],
      [
        '被爱的小事',
        '原来你还记得',
        '比起热闹的惊喜，你更喜欢对方顺路带回一份你提过的小吃。被认真听见，就让你觉得亲近。',
        '金星天蝎',
        3,
      ],
    ];
    const a = facets[n];
    tab(
      266,
      facets.map((a) => a[0]),
      n,
      (j) => swap(p, j),
    );
    y = section(344, a[1], a[2]);
    y = callout(
      y,
      '留给自己的一句话',
      [
        '我可以先提议，也可以等一等别人的答案。',
        '不必想好所有细节，先做眼前的一步就够了。',
        '把自己的思路说出来，也是一种帮忙。',
        '我可以把让自己开心的小事告诉对方。',
      ][n],
      n,
    );
    row(y, a[4], a[3], '读读这个星体与你的关系', n, go('star', a[4]));
    return more(y + 94, '看看和我相处的秘诀', go('close'));
  }
  if (p === 'close' || p === 'bond') {
    const astro = p === 'close',
      name = astro ? '和我相处的秘诀' : '缘分磁场';
    top(name);
    hero(
      i,
      astro ? '我的相处说明书' : '我的关系模式',
      astro ? '慢热，也很用心' : '先熟悉，再靠近',
      astro ? '想更懂我，可以从这些小事开始。' : '在意的事，慢慢说给对方听。',
    );
    const moments = astro
      ? [
          [
            '刚认识时',
            '一点玩笑，打破沉默',
            '聊到身边有趣的小事时，你会比被问到一连串自我介绍更放松。',
            '和我聊聊你最近喜欢的一家小店吧。',
            'coffee',
          ],
          [
            '喜欢一个人',
            '把喜欢藏在细节里',
            '你会记下对方随口提过的愿望。偶尔也可以说出自己的期待，给对方一个回应的机会。',
            '我想带你去上次你提到的地方。',
            'heart',
          ],
          [
            '需要陪伴时',
            '先陪我坐一会儿',
            '当你说「没事」时，也许还没想好怎么开口。先说清希望得到怎样的陪伴，给彼此一点时间。',
            '今天先不聊原因，可以陪我散散步吗？',
            'moon',
          ],
        ]
      : [
          [
            '关系模式',
            '熟悉是靠近的起点',
            '你可能记得朋友不爱喝冰水，也会在出发前看一眼天气。细致的照顾，让你一点点和对方熟悉起来。',
            '周六要不要一起去那家新开的书店？',
            'heart',
          ],
          [
            '互补特质',
            '坦率，也有耐心',
            '对方愿意直接说出想法，也愿意等你组织好语言，这样的沟通节奏会让你安心。',
            '我想想，晚饭后再跟你聊这件事，好吗？',
            'leaf',
          ],
          [
            '相处建议',
            '给下一次见面一个日期',
            '「有空再约」容易搁置。试着提一个具体的时间，也让别人有提出其他安排的空间。',
            '这周末或下周二，哪个时间你更方便？',
            'message-circle',
          ],
        ];
    tab(
      270,
      moments.map((a) => a[0]),
      n,
      (j) => swap(p, j),
    );
    const a = moments[n];
    y = section(345, a[1], a[2], 4);
    card(y, 121, grad(['#FFF1ED', '#F6EEFF']));
    icon(a[4], 46, y + 29, 18, '#AE5387');
    t(65, y + 21, '可以这样开口', 14, 600, '#964773');
    para(34, y + 59, '「' + a[3] + '」', 315, 15, 23, ink, 550);
    row(y + 140, 'message-circle', circle, '听听大家是怎么说的', 0, go('feed'));
    return more(y + 232, astro ? '了解我的金星' : '看看我的四柱', astro ? go('star', 3) : go('chart'));
  }
  if (p === 'stars') {
    top('星体与性格', { action: '0-houses', label: '全部宫位' });
    hero(i, '我的星座原型', '慢热行动派', '做事说干就干，交心慢慢来。');
    tab(264, ['全部星体', '个人行星', '社会行星', '外行星'], n, (j) => swap(p, j));
    const ids = [stars.map((_, j) => j), [0, 1, 2, 3, 4], [5, 6], [7, 8, 9]][n];
    ids.forEach((k, j) => {
      let a = stars[k];
      row(
        313 + j * 77,
        k,
        a[0] + ' · ' + a[1] + '座',
        a[4],
        [5, 0, 2, 4, 1, 5, 0, 2, 3, 4, 3, 1][k],
        go('star', k),
        a[2],
        20,
        350,
        77,
      );
    });
    return done(332 + ids.length * 77);
  }
  if (p === 'star') {
    const a = stars[n],
      k = +a[7];
    cover(a[2] + ' · 星体解读', a[0] + '在' + a[1] + '座', a[3], ['第 ' + (k + 1) + ' 宫', houses[k][0]]);
    top('星体解读');
    cells(301, [
      ['星体', a[0], go('stars')],
      ['落座', a[1] + '座', go('elements')],
      ['宫位', '第 ' + (k + 1) + ' 宫', go('house', k)],
    ]);
    line(22, 363, 368, 363);
    y = section(386, a[3], a[4] + a[5]);
    y = callout(y, '今天可以试试', a[6], 0);
    row(y, 'orbit', a[0] + '落第 ' + (k + 1) + ' 宫', houses[k][2], 1, go('house', k));
    return more(y + 92, '与 AI 探索自己', go('ai', 0, n + 1));
  }
  if (p === 'houses') {
    top('宫位与生活', { action: '0-stars', label: '全部星体' });
    hero(0, '十二种生活场景', '从生活看自己', '看见星体落入的日常角落。');
    title(274, '我的十二宫', '点击查看落宫解读');
    houses.forEach(([name, what, desc, ic], j) => {
      const x = 16 + (j % 2) * 183,
        y = 311 + Math.floor(j / 2) * 111,
        [co, bg] = pal[[0, 1, 2, 3, 4, 5][j % 6]];
      rect(x, y, 175, 102, bg, 18);
      icon(ic, x + 24, y + 25, 17, co);
      t(x + 39, y + 17, name, 15, 650);
      right(x + 160, y + 19, '第 ' + (j + 1) + ' 宫', 11, 500, co);
      t(x + 13, y + 47, what, 12.5, 450, text, 'start', 149);
      const arr = stars.filter((v) => +v[7] === j);
      arr
        .slice(0, 4)
        .forEach((k, l) => icon(stars.indexOf(k), x + 22 + 22 * l, y + 79, 15, colors[stars.indexOf(k)]));
      if (!arr.length) t(x + 13, y + 73, '宫位主题', 11, 400, muted);
      arrow(x + 155, y + 79);
      hit(x, y, 175, 102, go('house', j), name);
    });
    return done(987);
  }
  if (p === 'house') {
    const a = houses[n],
      members = stars.map((x, j) => (+x[7] === n ? j : -1)).filter((x) => x !== -1);
    top('宫位解读');
    card(105, 189, grad(['#F7EFFF', '#FDF5F1']));
    const polar = (r, k) => [278 + r * Math.cos((k * Math.PI) / 6), 200 + r * Math.sin((k * Math.PI) / 6)];
    dot(278, 200, 79, '#FFFFFFAA', '#E2D5F8');
    for (let j = 0; j < 12; j++) {
      let m = 5.5 - j,
        l = polar(78, m + 0.5),
        r = polar(78, m - 0.5),
        c = polar(62, m);
      path('M278 200 L' + l + ' A78 78 0 0 0 ' + r + 'Z', n === j ? '#9266D5' : 'none', '#E7DFF5', 0.7);
      center(c[0], c[1] - 6, j + 1, 11, 600, j === n ? 'white' : '#857A90');
    }
    dot(278, 200, 45, '#FFFCFF', '#E8DDF8');
    icon(a[3], 278, 200, 33, violet, 1.4);
    t(35, 140, '我的十二宫', 13, 500, violet);
    t(34, 174, '第 ' + (n + 1) + ' 宫', 25, 700);
    t(35, 216, a[0], 17, 550);
    seg(308, ['上一宫', '全部宫位', '下一宫'], 1, [
      swap(p, (n + 11) % 12),
      go('houses'),
      swap(p, (n + 1) % 12),
    ]);
    y = section(
      380,
      a[1],
      a[2] +
        [
          '先观察自己最自然的反应，看看这份主动会把你带向哪里。',
          '看清哪些日常选择真正让你感到踏实。',
          '一次交谈也可能在帮你整理思路。',
        ][n % 3],
    );
    title(y, '落入这里的星体', members.length + ' 个标记');
    y += 30;
    members.forEach((j) => {
      row(y, j, stars[j][0] + ' · ' + stars[j][1] + '座', stars[j][3], j, go('star', j));
      y += 74;
    });
    if (!members.length)
      y = callout(
        y + 12,
        '空宫也有自己的主题',
        '这里没有示例档案中的星体标记。可以从这一宫对应的日常场景开始观察。',
      );
    return more(y + 20, '探索其他宫位', go('houses'));
  }
  if (p === 'elements') {
    const birth = i === 1,
      labels = birth ? ['木', '火', '土', '金', '水'] : ['土象', '火象', '水象', '风象'],
      vals = birth ? [18, 37, 11, 3, 31] : [50, 20, 20, 10],
      cs = birth
        ? ['#73C7A5', '#FF9079', '#D59D70', '#F5C55F', '#7AABF4']
        : ['#F4BC5E', '#FF8561', '#839CE8', '#B79ADD'];
    top(birth ? '五行序章' : '四象能量');
    hero(
      i,
      birth ? '我的五行' : '我的星座原型',
      birth ? '火 · 37%' : '土象 · 50%',
      birth ? '想法有了方向，就想试一试。' : '比起承诺，更相信一步步积累。',
    );
    card(268, 194, birth ? '#F8FAFF' : '#FBF7F4');
    let theta = -Math.PI / 2;
    vals.forEach((v, j) => {
      let end = theta + (Math.PI * 2 * v) / 100,
        pt = (a) => [109 + 61 * Math.cos(a), 365 + 61 * Math.sin(a)];
      path(
        'M' + pt(theta + 0.023) + 'A61 61 0 0 1 ' + pt(end - 0.023),
        'none',
        cs[j],
        17,
        'style="stroke-linecap:butt"',
      );
      theta = end;
      const yy = (birth ? 293 : 301) + j * (birth ? 31 : 35);
      dot(211, yy + 7, 5, cs[j]);
      t(226, yy, labels[j], 14);
      right(350, yy, vals[j] + '%', 14, 650);
    });
    let j = birth ? 1 : 0;
    center(109, 342, vals[j] + '%', 22, 700);
    center(109, 374, labels[j] + '占比最高', 11, 450, muted);
    y = section(
      488,
      birth ? '热情与灵活并存' : '把想法变成具体的进度',
      birth
        ? '火和水在你的示例分布中最突出。你可能既希望尽快动起来，又习惯先观察周围的变化，再顺势调整。'
        : '你喜欢能摸得着的进展。面对一个模糊的目标时，把它拆成能完成的小事，会让你感觉更踏实。',
    );
    y = callout(
      y,
      '给自己的小练习',
      birth
        ? '把今天最想推进的事写在纸上。先专注做一会儿，再给计划留出调整的空间。'
        : '今天收工前写下一件做完的小事。先看看自己走了多远，再想下一步。',
      birth ? 3 : 0,
    );
    return more(y, birth ? '查看生活灵感' : '查看我的星体', go(birth ? 'life' : 'stars'));
  }
  if (p === 'life') {
    top('生活灵感');
    hero(1, '壬水日主 · 喜用金水', '给日常添一点蓝', '一件配饰，一处喜欢的角落。');
    tab(266, ['穿搭灵感', '空间布置', '出行方向'], n, (j) => swap(p, j));
    const main = [
      [
        '衣橱里的金与水',
        '银白的细节提亮整体，配上雾蓝色会显得轻盈又安静。',
        '雾蓝上衣',
        '银色耳饰',
        '米色长裤',
      ],
      [
        '留一处安静角落',
        '把光线留给桌面，用一只浅蓝玻璃杯和银色小物整理视线。',
        '雾蓝玻璃',
        '银白灯罩',
        '米色桌垫',
      ],
      [
        '从西边走到北边',
        '选一条有水景的步行路线，给自己留半小时不用赶路的时间。',
        '河畔步道',
        '午后日光',
        '沿途小店',
      ],
    ][n];
    title(333, main[0]);
    if (n === 2) {
      card(366, 128, '#F4F8FF');
      dot(95, 430, 48, 'white', '#CBD9EF');
      path('M95 390L105 437L95 430L85 437Z', '#4379BD');
      t(89, 378, '北', 11, 650);
      t(44, 423, '西', 11, 650);
      dot(95, 430, 4, '#304A69');
      t(170, 402, '西 · 北', 22, 700);
      t(170, 445, '让散步有一点新意', 13, 450, muted);
    } else
      ['#A5C2E6', '#E3E6E9', '#F1DEC7'].forEach((c, j) => {
        let x = 16 + 122 * j;
        rect(x, 366, 114, 126, ['#F1F6FF', '#F7F6F7', '#FFF7ED'][j], 18);
        dot(x + 57, 410, 28, grad([c, '#FFFFFF', c]));
        center(x + 57, 450, ['雾蓝', '银白', '米杏'][j], 14, 650);
        center(x + 57, 471, c, 10, 500, muted);
      });
    para(22, 515, main[1], 344);
    title(589, '试试这样搭配');
    main.slice(2).forEach((s, j) => {
      const x = 18 + j * 120;
      rect(x, 625, 112, 76, pal[[3, 2, 5][j]][1], 15);
      icon(['waves', 'sun', 'coffee'][j], x + 56, 648, 20, pal[[3, 2, 5][j]][0]);
      center(x + 56, 669, s, 13, 550);
    });
    return more(725, '换一种灵感', swap('life', (n + 1) % 3));
  }
  if (p === 'gift') {
    top('探索天赋');
    hero(1, '我的天赋地图', '读懂气氛的人', '先观察，再把不同想法串起来。');
    const k = [
      [
        '潜在能力',
        '读懂气氛',
        'eye',
        '讨论冷场时，你常能看出谁有话想说。',
        '在会议里，你可能先注意到一直没发言的人。问一句「你怎么看」，就能给对方一个接话的机会。',
        '下次讨论时，试着把一个问题留给还没发言的人。',
      ],
      [
        '思维方式',
        '串联线索',
        'git-fork',
        '你喜欢把零散的想法串成一条清晰的思路。',
        '别人听见几段零散的意见，你却能找到它们共通的地方。把线索写下来，会让这种能力更容易被看见。',
        '给最近的一次沟通画一张小图，只写目标、分工和下一步。',
      ],
      [
        '发展方向',
        '策划与统筹',
        'flag',
        '试着牵头一次活动，从定主题到安排分工。',
        '你能看见一个计划需要哪些人，也会留意大家的节奏。把关键节点讲清楚，就可以放心让伙伴接手。',
        '安排下一次小聚会。让每个人只负责自己最喜欢的一件事。',
      ],
    ];
    k.forEach(([s, tit, ic], j) => {
      let x = 16 + 122 * j,
        c = pal[[0, 2, 1][j]];
      rect(x, 271, 114, 115, c[1], 18, n === j ? c[0] : 'none');
      icon(ic, x + 57, 300, 23, c[0]);
      center(x + 57, 322, tit, 14, 650);
      center(x + 57, 348, s, 12, 400, muted);
      hit(x, 271, 114, 115, swap(p, j), s);
    });
    y = section(419, k[n][1], k[n][3] + k[n][4]);
    y = callout(y, '把天赋带进生活', k[n][5], 2);
    return more(y, '和 AI 聊聊我的天赋', go('ai'));
  }
  if (p === 'luck') {
    const luck = ['乙亥', '甲戌', '癸酉', '壬申', '辛未', '庚午', '己巳', '戊辰'],
      themes = [
        '认识世界',
        '积累经验',
        '让作品亮相',
        '拓展边界',
        '打磨一件事',
        '分享所得',
        '留出余地',
        '回归热爱',
      ],
      start = 2003 + n * 10;
    const year = start + (S.year ?? (v || (n === 2 ? 3 : 0)));
    const yearText = (t) => '甲乙丙丁戊己庚辛壬癸'[(t - 4) % 10] + '子丑寅卯辰巳午未申酉戌亥'[(t - 4) % 12];
    top('大运与流年');
    hero(1, '生命轨迹 · 第 ' + (n + 1) + ' 阶段', luck[n] + '大运', start + ' 年 — ' + (start + 9) + ' 年');
    title(275, '大运阶段', '共 8 个阶段');
    jumps(313, luck, n);
    title(423, '年度主题', year + ' · ' + yearText(year));
    for (let j = 0; j < 10; j++) {
      let xx = 16 + (j % 5) * 72,
        yy = 461 + Math.floor(j / 5) * 65,
        sel = start + j === year;
      rect(xx, yy, 68, 60, sel ? '#E5EEFF' : '#F8F7FA', 13, sel ? '#8DB3F0' : 'none');
      center(xx + 34, yy + 10, start + j, 12, 500, sel ? '#3165AC' : muted);
      center(xx + 34, yy + 31, yearText(start + j), 14, 600, sel ? '#3165AC' : ink);
      hit(xx, yy, 68, 60, 'year:' + j, '' + (start + j));
    }
    const h = year === 2025 ? 0 : year === 2026 ? 1 : year === 2027 ? 2 : (year + 2) % 5;
    y = section(
      615,
      ['尝试新方向', '让作品亮相', '沉淀经验', '整理优先级', '连接伙伴'][h],
      [
        '把一直想尝试的方向变成一次小实验，看看自己是否真的喜欢。',
        '挑一件已经完成大半的作品，让信任的人先看看。具体的反馈会让你看清下一步该改哪里。',
        '把这一年的心得写成一份小笔记。下次面对相似的问题时，你会有自己的方法。',
        '给最重要的事留出一段完整时间，少做一次没必要的切换。',
        '找到一位想法互补的朋友，一起试试各自不太熟悉的事。',
      ][h],
      3,
    );
    return more(y, '查看四柱排盘', go('chart'));
  }
  if (p === 'god') {
    top('十神详解');
    title(116, '我的十神分布', '按柱中出现次数展示');
    card(156, 208, '#FAF7F6');
    gods.forEach(([s, v], j) => {
      let x = 44 + j * 33.6,
        c = ['#78AECF', '#79BF9B', '#FB8F7B', '#D69F74', '#EFBE58'][Math.floor(j / 2)];
      if (n === j) rect(x - 15, 167, 30, 186, '#FFF', 12, '#DFD6EA');
      center(x, 190, v + '%', 10, 600, j === n ? violet : muted, 29);
      rect(x - 5, 221, 10, 82, '#EEE9E9', 5);
      let h = +v * 4.9;
      if (h) rect(x - 5, 303 - h, 10, h, c, 5);
      center(x, 319, s, 12, 600, j === n ? violet : ink);
      hit(x - 16, 166, 33, 187, swap(p, j), s);
    });
    const k = gods[n];
    y = section(
      396,
      k[0] + ' · ' + k[2],
      k[3] +
        [
          '你可以先说说自己愿意承担的部分，留意和伙伴的节奏是否合拍。',
          '你善于把感受变成具体表达，真实的经历会让别人更容易听懂。',
          '决定接下一件新任务前，先看看时间和人手能不能支持你把它做好。',
          '有清晰的目标时，你更容易找到行动的节奏。',
          '把新知识放到真实场景里试一次，你就能找到适合自己的方法。',
        ][Math.floor(n / 2)],
    );
    y = callout(
      y,
      '如何阅读占比',
      '点选上方任意十神查看对应主题。示例比例经过四舍五入，占比低也不代表缺少某种能力。',
      5,
    );
    return more(y, '回到四柱看分布', go('chart'));
  }
  if (p === 'seals') {
    top('全部神煞');
    hero(1, '命理印记', '留在四柱里的线索', '用传统意象，读懂日常的小习惯。');
    tab(268, ['全部', '年柱', '月柱', '日柱', '时柱'], v, (j) => swap(p, 0, j));
    y = 326;
    seals.forEach(([s, who, what, body, ic], j) => {
      if (v && !who.includes(pillars[v - 1][0])) return;
      const open = n === j + 1;
      row(y, ic, s, who, j, swap(p, open ? 0 : j + 1, v), what);
      y += 74;
      if (open) {
        y = para(32, y + 14, body, 318, 14, 23) + 16;
      }
    });
    if (!n)
      y = callout(
        y + 18,
        '读这些印记时',
        '把它们当作了解自己的提问。点开某一项，看看它在日常生活里可能是什么样子。',
        3,
      );
    return done(y + 12);
  }
  if (p === 'pillar') {
    const a = pillars[n];
    top('四柱秘语');
    hero(1, a[0] + ' · ' + a[2], a[1] + ' · ' + a[3], '从四柱的一个角度看看自己。');
    tab(
      270,
      pillars.map((k) => k[0]),
      n,
      (j) => swap(p, j),
    );
    cells(341, [
      ['天干', a[1][0]],
      ['地支', a[1][1]],
      ['藏干', a[6]],
      ['纳音', a[7]],
    ]);
    line(20, 405, 370, 405);
    y = section(430, a[3], a[4], 3);
    y = callout(y, '留给自己的问题', a[5], 3);
    return more(y, '查看完整排盘', go('chart'));
  }
  if (p === 'chart' && i === 1) {
    top('四柱排盘', { action: go('pillar'), label: '四柱秘语' });
    hero(1, '白小新 · 四柱', '壬水日主', '甲戌年 · 丙子月 · 壬辰日 · 丙午时');
    card(273, 288, '#FBF9FC');
    const table = ['四柱', '主星', '天干', '地支', '藏干', '纳音'];
    table.forEach((s, j) => {
      let Y = [295, 333, 371, 418, 470, 515][j];
      t(29, Y, s, 12, 500, muted);
      pillars.forEach((a, l) => {
        let x = 105 + 71 * l;
        let val = [a[0], a[2], a[1][0], a[1][1], a[6], a[7]][j];
        center(
          x,
          Y - (j === 2 || j === 3 ? 6 : 0),
          val,
          j === 2 || j === 3 ? 24 : 13,
          j === 4 ? 400 : 650,
          j === 2
            ? ['#42896C', '#DE684E', '#3E77C5', '#DE684E'][l]
            : j === 3
              ? ['#B97940', '#3E77C5', '#B97940', '#DE684E'][l]
              : ink,
          64,
        );
      });
      if (j === 0 || j === 3 || j === 4) line(28, Y + 26, 360, Y + 26, '#EDE6F0');
    });
    pillars.forEach((a, l) => hit(71 + 71 * l, 275, 70, 280, go('pillar', l), a[0]));
    row(577, 'waves', '五行分布', '火 37% · 水 31% · 木 18%', 3, go('elements'));
    row(651, 'chart-no-axes-column', '十神详解', '正财、偏财各占 16.7%', 1, go('god', 5));
    return more(742, '查看大运与流年', go('luck', 2));
  }
  if (p === 'pattern') {
    const items = [
      [
        '天梁拱月',
        32,
        '温柔守望者',
        '你会替别人着想，也有自己的主张。',
        '当有人向你倾诉，你会先留意对方的情绪，再整理能帮上忙的线索。有时一句「我听见了」就已经很有分量。',
      ],
      [
        '日月并明',
        30,
        '安静的发光者',
        '你愿意行动，也愿意理解别人。',
        '人多的时候你可以带头，安静下来又能细心复盘。试着说出你是怎样做判断的，伙伴会更容易理解你的选择。',
      ],
      [
        '坐贵向贵',
        21,
        '善意的连接者',
        '你记得别人伸手相助的瞬间。',
        '遇到没做过的事，你可以想到合适的人请教。把经验再分享出去，彼此的信任也就慢慢建立起来。',
      ],
      [
        '明珠出海',
        17,
        '探索新路的人',
        '换个环境，更容易发现自己的长处。',
        '在不熟悉的任务里，你有机会尝试新的角色。一次短暂的合作、一门兴趣课，都可以是起点。',
      ],
    ];
    top('格局详解');
    hero(2, '星命构成 · ' + items[n][0], items[n][2], items[n][3]);
    title(277, '四组格局', '点击格局查看解读');
    card(315, 197, '#FBF8F8');
    let sum = -Math.PI / 2;
    const cs = ['#A083EA', '#FFBC66', '#69CDB4', '#F69092'];
    items.forEach(([s, v], j) => {
      let a = sum + (v * Math.PI) / 50,
        pt = (r) => [105 + 56 * Math.cos(r), 414 + 56 * Math.sin(r)];
      path(
        'M' + pt(sum + 0.026) + 'A56 56 0 0 1 ' + pt(a - 0.026),
        'none',
        cs[j],
        j === n ? 21 : 15,
        'style="stroke-linecap:butt"',
      );
      sum = a;
      if (n === j) rect(190, 332 + j * 41, 168, 38, 'white', 13);
      dot(203, 351 + j * 41, 5, cs[j]);
      t(217, 343 + j * 41, s, 14, n === j ? 650 : 400);
      right(348, 343 + j * 41, v + '%', 14, 600);
      hit(188, 331 + j * 41, 172, 41, swap(p, j), s);
    });
    center(105, 393, items[n][1] + '%', 21, 700);
    center(105, 425, items[n][0], 12, 550, muted);
    y = section(543, items[n][0] + ' · ' + items[n][2], items[n][4]);
    return more(y, '继续看生命三相', go('triad'));
  }
  if (p === 'triad') {
    const data = [
      [
        '命宫',
        '本我',
        '温和有主见',
        'compass',
        '你往往先关注大家的感受。认真听过别人的想法，心里还是会保留自己的判断。',
        '下次做决定，先写下自己的选项，再听听其他人的建议。',
      ],
      [
        '身宫',
        '行动',
        '先听再回应',
        'orbit',
        '你喜欢了解事情的来龙去脉。比起急着给答案，你更愿意先把问题问明白。',
        '讨论开始前，问问对方最希望解决的是哪一件事。',
      ],
      [
        '来因宫',
        '课题',
        '练习说不',
        'leaf',
        '你愿意替身边的人多走一步。照顾彼此时，也可以把自己的需要放进考虑里。',
        '用一句具体的话表达界限，譬如「今天不行，我周六有时间」。',
      ],
    ];
    top('生命三相');
    hero(2, '我的星命原型', '温柔守望者', '你会替别人着想，也有自己的主张。');
    data.forEach(([s, topic, what, ic], j) => {
      let x = 16 + j * 122;
      let [co, bg] = pal[j];
      rect(x, 272, 114, 136, bg, 18, n === j ? co : 'none');
      icon(ic, x + 57, 301, 24, co);
      center(x + 57, 325, topic, 12, 450, muted);
      center(x + 57, 348, what, 14.5, 650);
      center(x + 57, 376, s, 12, 450, muted);
      hit(x, 272, 114, 136, swap(p, j), s);
    });
    y = section(442, data[n][0] + ' · ' + data[n][2], data[n][4]);
    y = callout(y, '在生活里试一试', data[n][5], n);
    return more(y, '查看' + (n === 2 ? '田宅宫' : '命宫'), go('palace', n === 2 ? 9 : 0));
  }
  if (p === 'palace') {
    const a = palaces[n];
    top('十二宫详解', { label: '看详盘', action: go('chart', n) });
    hero(2, a[1] + ' · ' + a[3], a[0] + ' · ' + a[2], a[4]);
    y = jumps(
      272,
      palaces.map((a) => a[0]),
      n,
    );
    y = section(y + 9, a[0] + '与你的' + a[1], a[5] && a[6]);
    title(y, '宫内星曜', '全部星曜', go('lum'));
    y += 33;
    const filter = lum.map((k, j) => (+k[1] === n ? j : -1)).filter((j) => j >= 0);
    if (a[2] === '无主星') {
      para(
        22,
        y + 7,
        '本宫无主星，可以参考对宫「' + palaces[(n + 6) % 12][0] + '」一起阅读。',
        345,
        13,
        22,
        muted,
      );
      y += 42;
    }
    for (let j of filter) {
      row(y, 'sparkles', lum[j][0], lum[j][3], j, go('light', j), lum[j][2]);
      y += 74;
    }
    return more(y + 19, '查看对宫 · ' + palaces[(n + 6) % 12][0], swap('palace', (n + 6) % 12));
  }
  if (p === 'shift') {
    const data = [
      [
        '禄',
        '资源基础',
        '廉贞',
        9,
        '你善用手边的资源，能把小角落变成工作区。',
        '对你来说，舒服的空间本身就能带来灵感。找出家里最常待的角落，想想怎样让它更顺手。',
      ],
      [
        '权',
        '发展特质',
        '破军',
        11,
        '家里旧规矩不合用了，你愿意试试新的分工。',
        '共同生活的习惯需要不时调整。先从最小的一件家务开始，和家人试行一周的新分工。',
      ],
      [
        '科',
        '个人影响',
        '武曲',
        5,
        '答应的事能按时做好，别人也更愿意信任你。',
        '你会习惯让生活有规律。先把休息放进自己的安排，再去答应别人的请求。',
      ],
      [
        '忌',
        '财富观念',
        '太阳',
        4,
        '想为朋友买单时，也给自己留一份预算。',
        '表达关心有许多方法。一次耐心的陪伴、记住朋友的小习惯，同样能让对方感受到你的心意。',
      ],
    ];
    top('生年四化');
    title(120, '我的初始配置', '甲戌年');
    data.forEach(([s, label, star, idx, brief], j) => {
      let x = 16 + 183 * (j % 2),
        y = 163 + 150 * Math.floor(j / 2),
        [co, bg] = pal[[2, 1, 3, 4][j]];
      rect(x, y, 175, 141, bg, 19, n === j ? co : 'none');
      dot(x + 29, y + 30, 15, 'white');
      center(x + 29, y + 22, s, 15, 700, co);
      t(x + 51, y + 22, label, 15, 650);
      t(x + 16, y + 58, star + ' · ' + palaces[idx][0], 13, 500, co);
      para(x + 16, y + 85, brief, 146, 12.5, 20);
      hit(x, y, 175, 141, swap(p, j), s);
    });
    const [s, l, star, idx, brief, desc] = data[n];
    y = section(488, star + '化' + s + ' · ' + palaces[idx][0], desc, [2, 1, 3, 4][n]);
    row(y, 'orbit', palaces[idx][0] + ' · ' + palaces[idx][1], palaces[idx][4], 0, go('palace', idx));
    return more(y + 95, '查看我的紫微详盘', go('chart', idx));
  }
  if (p === 'ability') {
    top('能力解析');
    hero(2, '潜能光谱', '善于倾听的你', '从一次对话，看见六种能力。');
    card(267, 245, '#FAF8FD');
    const pt = (j, r) => [113 + Math.sin((Math.PI * j) / 3) * r, 389 - Math.cos((Math.PI * j) / 3) * r];
    for (let r of [72, 54, 36, 18])
      path('M' + ability.map((_, j) => pt(j, r)).join('L') + 'Z', '#F7F4FF', '#DDD5F3');
    ability.forEach((_, j) => line(113, 389, ...pt(j, 72), '#E6DDF7'));
    path('M' + ability.map((a, j) => pt(j, +a[1] * 0.72)).join('L') + 'Z', '#BDA0ED80', '#9471D5', 1.3);
    ability.forEach(([s, val], j) => {
      let [x, y] = pt(j, 89);
      center(x, y - 6, s, 11, 550, muted);
      dot(...pt(j, +val * 0.72), j === n ? 5 : 3.5, violet, 'white', 1.5);
      if (j === n) rect(211, 284 + 36 * j, 149, 33, '#F0E9FF', 12);
      t(219, 294 + 36 * j, s + '力', 12, 500, j === n ? violet : text);
      rect(267, 299 + j * 36, 55, 5, '#E9E4F3', 2);
      rect(267, 299 + j * 36, 0.55 * val, 5, j === n ? '#9E79DE' : '#C5B1E4', 2);
      right(349, 294 + j * 36, val, 13, 650);
      hit(209, 284 + j * 36, 155, 35, swap(p, j), s);
    });
    y = section(538, ability[n][0] + '力 · ' + ability[n][1], ability[n][2]);
    y = callout(y, '给自己的练习', ability[n][3], 0);
    return done(y, '分值沿用示例档案，仅供自我探索');
  }
  if (p === 'lum') {
    top('全部星曜');
    hero(2, '星曜档案', '星光落在十二宫', '看看哪一颗星，照亮了你的日常。');
    tab(270, ['全部', '主星', '辅星', '四化星'], n, (j) => swap(p, j));
    y = 327;
    lum.forEach(([s, idx, tag, body], j) => {
      if ((n === 1 && !j) || (n === 2 && j !== 0) || (n === 3 && ![2, 7, 12, 14].includes(j))) return;
      row(
        y,
        ['sparkles', 'moon', 'sun', 'shield', 'crown', 'orbit'][j % 6],
        s + ' · ' + palaces[idx][0],
        body,
        j,
        go('light', j),
        tag,
      );
      y += 74;
    });
    return done(y + 16, '仅展示示例星图中已标注的星曜');
  }
  if (p === 'light') {
    const [s, idx, tag, desc] = lum[n],
      h = palaces[idx];
    cover('星曜档案 · ' + tag, s + '在' + h[0], h[4], [h[1], h[3]]);
    top('星曜解读');
    cells(299, [
      ['星曜', s, go('lum')],
      ['所在宫位', h[0], go('palace', +idx)],
      ['关键词', tag],
    ]);
    y = section(396, '生活里的' + tag, desc + h[6]);
    y = callout(
      y,
      '留给你的问题',
      '回想最近一次与「' +
        h[1] +
        '」有关的经历。你最珍惜的是哪个细节？如果再来一次，你还会做出同样的选择吗？',
      n % 6,
    );
    return more(y, '查看' + h[0] + '详解', go('palace', +idx));
  }
  if (p === 'chart' && i === 2) {
    top('紫微详盘', { action: go('guide'), label: '星图说明' });
    const xy = [
      [2, 0],
      [1, 0],
      [0, 0],
      [0, 1],
      [0, 2],
      [0, 3],
      [1, 3],
      [2, 3],
      [3, 3],
      [3, 2],
      [3, 1],
      [3, 0],
    ];
    rect(15, 113, 360, 372, '#FCF9FF', 19);
    rect(105, 206, 180, 186, grad(['#F1ECFB', '#FFF4F1']), 1);
    icon('orbit', 195, 244, 28, violet, 1.4);
    center(195, 275, '白小新', 19, 700);
    center(195, 307, '甲戌年 · 土五局', 12, 450, muted);
    chip(148, 338, '命身同宫', 0, 12, 94);
    xy.forEach(([l, r], j) => {
      let x = 16 + l * 90,
        y = 114 + r * 93,
        a = palaces[j],
        c = j === n ? 'white' : ink,
        co = j === n ? 'white' : violet;
      rect(x, y, 88, 91, j === n ? grad(['#AC8BD9', '#7956B1']) : 'white', 10, '#ECE3F8');
      center(x + 44, y + 12, a[0], 14, 650, c);
      center(x + 44, y + 38, a[2], 12, 450, co, 77);
      center(
        x + 44,
        y + 65,
        a[3] + (j === 0 ? ' · 身宫' : { 11: '  权', 4: '  忌', 9: '  禄', 5: '  科' }[j] || ''),
        11,
        500,
        j === n ? c : muted,
      );
      hit(x, y, 88, 91, swap(p, j), a[0]);
    });
    const a = palaces[n];
    row(504, a[5], a[0] + ' · ' + a[1], a[4], n, go('palace', n), '详解');
    para(24, 594, a[6], 342, 14, 23);
    seg(681, ['三方四正', '生年四化', '全部星曜'], 0, [go('axes', n), go('shift'), go('lum')]);
    return more(747, '查看' + a[0] + '解读', go('palace', n));
  }
  if (p === 'axes') {
    top('三方四正');
    hero(2, '我的紫微星图', palaces[n][0] + '的关联宫位', '把相关的生活主题放在一起看。');
    [0, 4, 8, 6].forEach((offset, j) => {
      let k = (n + offset) % 12,
        a = palaces[k];
      row(
        265 + 78 * j,
        a[5],
        a[0] + ' · ' + a[1],
        a[4],
        j,
        go('palace', k),
        ['本宫', '三合', '三合', '对宫'][j],
      );
    });
    y = callout(
      598,
      '一起读一读',
      '想想「' + palaces[n][1] + '」发生变化时，「' + palaces[(n + 6) % 12][1] + '」会受到什么影响。',
    );
    return more(y, '回到详盘', 'back');
  }
  if (p === 'guide') {
    top('星图说明');
    hero(2, '紫微入门', '读懂你的星图', '从一个你关心的问题开始。');
    const data = [
      [
        '先选一宫',
        '每个方格对应一个生活主题。想看工作可以从官禄宫开始，想了解居住空间可以看田宅宫。',
        'compass',
      ],
      ['再看星曜', '宫名下方列出示例星曜。无主星表示本宫没有主星，可以结合对宫一起阅读。', 'sparkles'],
      ['留意四化标记', '禄、权、科、忌在详盘中标在相应宫位，点「生年四化」可以逐项查看。', 'orbit'],
      ['联系其他宫位', '详盘中的「三方四正」会列出本宫、两个三合宫与对宫，方便交叉查看。', 'waypoints'],
    ];
    data.forEach(([s, b, ic], j) => {
      let y = 280 + j * 110;
      dot(42, y + 20, 20, pal[j][1]);
      icon(ic, 42, y + 20, 20, pal[j][0]);
      t(76, y + 1, s, 16, 650);
      para(76, y + 31, b, 284, 13, 21);
    });
    return more(733, '查看我的详盘', go('chart'));
  }
  if (p === 'letter') {
    const a = i === 0;
    top(a ? '今日宇宙来信' : '当下指引');
    hero(
      i,
      a ? '12 月 21 日 · 写给你' : '12 月 22 日 · 写给你',
      a ? '给自己留半小时' : '给一件小事收尾',
      a ? '今天也可以慢一点。' : '让今天有一个轻松的结尾。',
    );
    y = section(
      283,
      '亲爱的白小新',
      a
        ? '今天有点心神不定？把手机调成静音，听几首喜欢的歌，暂时把待办清单放一边。再着急的想法，也可以先记在纸上。'
        : '翻翻待办清单，挑一件只差最后一步的事。发出那封邮件，或把草稿分享给朋友。那些没有做完的事，可以留到明天继续。',
    );
    card(y, 114, grad(['#FFF3DA', '#FFE2D9']));
    t(34, y + 19, a ? '今天的幸运色' : '今天的灵感色', 13, 500, text);
    dot(45, y + 70, 12, '#A7BEE8', 'white', 2);
    t(66, y + 60, '雾蓝', 17, 650);
    line(182, y + 23, 182, y + 90, 'white');
    t(208, y + 19, '随身小物', 13, 500, text);
    icon(a ? 'headphones' : 'notebook-pen', 220, y + 70, 22);
    t(241, y + 60, a ? '银色耳机' : '手账本', 17, 650);
    y = callout(
      y + 135,
      '今天的小约定',
      a
        ? '给自己留一段不被打扰的时间。结束时，记下此刻最想做的一件事。'
        : '关掉工作页面之前，写一句话给明天的自己。',
      a ? 0 : 3,
    );
    return more(
      y,
      S.saves.includes(S.id) ? '已收藏 · 查看收藏' : '收藏这封信',
      S.saves.includes(S.id) ? go('saved') : 'save',
    );
  }
  if (p === 'pick') {
    top('选择档案', { hide: true });
    title(118, '想和谁测关系？', '生来 · 当日');
    const names = ['莉莉', '阿屿', '小满', '青禾'],
      data = ['本命荣亲 · 值日安坏', '本命友衰 · 值日危成', '本命命之星 · 值日友衰', '本命业胎 · 值日荣亲'];
    card(160, 91, '#F3EFFE');
    icon('orbit', 53, 206, 36, violet);
    t(90, 180, '白小新', 17, 650);
    t(90, 212, '生来女宿 · 当日危宿', 13, 450, muted);
    chip(297, 193, '自己', 0);
    names.forEach((s, j) => {
      let y = 276 + j * 85;
      if (j < 2) {
        clip(22, y + 15, 47, 47, 24);
        img(j + 4, 22, y + 15, 47);
        end();
      } else {
        dot(46, y + 39, 23, pal[j][1]);
        center(46, y + 31, s[0], 15, 650, pal[j][0]);
      }
      t(84, y + 15, s, 16, 650);
      t(84, y + 43, data[j], 13, 400, muted);
      dot(345, y + 36, 10, n === j ? violet : 'white', n === j ? violet : '#DAD6E3', 1.5);
      if (n === j) icon('check', 345, y + 36, 14, 'white', 2.5);
      hit(20, y, 350, 80, swap(p, j), s);
      line(83, y + 80, 365, y + 80);
    });
    t(23, 643, '当前展示示例档案，选择后可比较两种关系。', 12, 400, muted);
    return more(738, '查看我和' + names[n] + '的关系', go('relation', n, i === 4 ? 1 : 0));
  }
  if (p === 'relation') {
    let peer = ['莉莉', '阿屿', '小满', '青禾'][n],
      names = [
        ['荣亲', '安坏'],
        ['友衰', '危成'],
        ['命之星', '友衰'],
        ['业胎', '荣亲'],
      ][n],
      label = names[v];
    const copy = {
      荣亲: [
        '相处自在，彼此照应',
        '你们也许很自然就会替对方分担小事。被照顾的人也有自己的做法，不妨先问问「你想让我帮哪一段？」',
        '一起定一件都想做的小事，轮流负责安排。',
      ],
      安坏: [
        '有吸引力，也需要边界',
        '一方想快点得到回应，另一方正想独处。与其反复猜，不如提前说清什么时候能好好聊。',
        '先说现在的感受，再说你希望对方怎么做。',
      ],
      友衰: [
        '从共同爱好开始',
        '你们容易因为同一件有趣的事靠近。分享快乐的同时，别忘记给不一样的看法留点位置。',
        '一起选一部电影，看完各说一个喜欢的片段。',
      ],
      危成: [
        '差异里有新鲜感',
        '你们常能从不同的方向发现问题。你关心过程，对方关心结果，聊清目标就容易协作。',
        '下次分工时，先列出各自擅长的两件事。',
      ],
      命之星: [
        '彼此像一面镜子',
        '相似的偏好让你们很快熟悉。即使看法相近，也可以留一点时间听对方说完整。',
        '各写下最想去的地方，再一起揭晓。',
      ],
      业胎: [
        '熟悉的默契',
        '你可能会很容易记住对方的习惯。彼此的期待也会变化，时不时重新确认一下。',
        '说说最近各自生活里的一件新鲜事。',
      ],
    }[label];
    clip(0, 0, 390, 357, 0);
    img(3, 0, -174, 390, 650);
    end();
    path('M0 340 Q67 319 193 341 T390 336V360H0Z', 'white');
    top('星宿关系', { dark: true, action: go('pick', n), label: '换档案' });
    center(195, 118, v ? '值日关系' : '本命关系', 12, 500, '#E7EDFF');
    center(195, 144, label, 30, 700, 'white');
    path('M104 223Q196 160 286 223M104 223Q188 287 286 223', 'none', '#F9E7FF', 1, 'stroke-dasharray="3 4"');
    sparkle(195, 222, 13, '#FFF8D5');
    [0, 1].forEach((j) => {
      const x = j ? 286 : 104;
      dot(x, 224, 36, '#FFFFFF33', '#FFFFFFBD');
      dot(x, 224, 30, 'white');
      if (j && n < 2) {
        clip(x - 29, 195, 58, 58, 29);
        img(n + 4, x - 29, 195, 58);
        end();
      } else if (j) center(x, 213, peer[0], 19, 700, violet);
      else icon('moon', x, 224, 31, violet, 1.4);
      center(x, 273, j ? peer : '白小新', 15, 600, 'white');
    });
    tab(371, ['本命 · ' + names[0], '值日 · ' + names[1]], v, (j) => swap(p, n, j));
    y = section(446, copy[0], copy[1]);
    y = callout(y, '今天的相处建议', copy[2]);
    return more(y, '去同好圈聊聊', go('feed'));
  }
  if (p === 'boundary') {
    top('生肖划分', { hide: true });
    hero(5, '我的本命生肖', '午马', '心里有方向，脚下就有路。');
    title(282, '选择划分方式', '当前 · ' + (S.bound ? '春节' : '立春'));
    [
      ['立春', '以立春节气的交接时刻为分界。'],
      ['春节', '以农历正月初一为新一年的开始。'],
    ].forEach(([k, s], j) => {
      let y = 327 + 108 * j;
      rect(16, y, 358, 94, n === j ? '#F5F0FF' : '#FBF9FC', 19, n === j ? '#B8A0ED' : 'none');
      icon(j ? 'moon' : 'sprout', 44, y + 33, 20, violet);
      t(67, y + 22, k, 17, 650);
      t(34, y + 59, s, 13, 400, muted);
      dot(344, y + 32, 10, n === j ? violet : 'white', '#C7B7E4');
      if (n === j) icon('check', 344, y + 32, 14, 'white', 2.8);
      hit(16, y, 358, 94, swap(p, j), k);
    });
    y = callout(
      567,
      '什么时候会有差别？',
      '如果生日在立春与春节之间，两种划分可能对应不同生肖。此处使用午马示例，切换后保留原示例。',
      5,
    );
    return more(y, '确认选择', 'bound:' + n);
  }
  if (p === 'match' || p === 'partner') {
    const animals = '虎羊狗鼠牛兔龙蛇马猴鸡猪';
    const animal = animals[n],
      type = n < 3 ? '相处投缘' : n < 5 ? '需要磨合' : '相互了解';
    const tips = [
      '把冒险的念头变成一次说走就走的短途旅行。',
      '先约好碰面的时间，给沿途的风景留一点自由。',
      '你们都在意承诺，把计划分成几步会更安心。',
      '你在意速度，对方先想细节。先把担心的事聊清楚。',
      '你想试试新路线，对方更喜欢熟悉的节奏。',
      '让对方有时间想好再回答，安静也能很亲近。',
      '把各自的好点子写下来，再挑一个一起实现。',
      '你乐于分享，对方喜欢观察，记得让彼此轮流说。',
      '两个人都想带路，不妨一人负责一天。',
      '临时起意也很有趣，先确认彼此有没有时间。',
      '把最想完成的事说清楚，细节就容易商量了。',
      '忙完一天，一起吃顿喜欢的饭就是很好的陪伴。',
    ];
    top('生肖配对', { action: go('boundary', S.bound), label: '划分方式' });
    hero(5, type, '马  ×  ' + animal, '你们的节奏，适合怎样的相处？');
    if (p === 'match') {
      title(278, '选择对方的生肖', '我的生肖 · 午马');
      y = jumps(
        316,
        Array.from(animals).map((s) => '属' + s),
        n,
      );
      y = section(y + 21, type, tips[n]);
      y = callout(
        y,
        '试着问问对方',
        '如果周末有一整天自由时间，你更想一起出发，还是找个舒服的地方慢慢聊？',
        1,
      );
      return more(y, '查看马与' + animal + '的配对解读', go('partner', n));
    }
    y = section(
      283,
      n < 3 ? '一起出发，很有默契' : n < 5 ? '各有节奏，先听再说' : '靠近彼此，从好奇开始',
      tips[n] + ' 你们不一定事事想法相同，愿意说出真实的感受，本身就是一份难得的默契。',
      0,
    );
    y = section(
      y + 4,
      '不同意见出现时',
      '把「你总是这样」换成一次具体的经历。说说当时你在意什么，也听听对方眼里发生了什么。',
      1,
    );
    y = callout(y, '本周双人小任务', '一起安排一次散步。由一个人选路线，另一个人选目的地附近的小店。', 2);
    return more(y, '换个生肖看看', go('match', n));
  }
  if (p === 'article') {
    const [tag, name, s1, s2, body, q] = subjects[n],
      z = i === 3 ? '女宿' : i === 4 ? '危宿' : '午马';
    if (i !== 5) {
      clip(0, 0, 390, 278, 0);
      img(3, 0, -233, 390, 650);
      end();
      path('M0 255Q67 236 194 258T390 253V280H0Z', 'white');
      top(z + '解读', { dark: true });
      sparkle(31, 134, 6, '#F4DFFF');
      t(46, 127, z + ' · ' + tag, 13, 500, 'white');
      t(24, 161, name, 24, 700, 'white', 'start', 342);
      t(25, 209, (i === 3 ? '生来星宿' : '当日星宿') + '    /    北方玄武', 12, 450, '#F6F5FF');
    } else {
      top('午马解读');
      hero(5, '午马 · ' + tag, name, '心里有方向，脚下就有路。');
    }
    y = para(23, 294, s1 + s2, 343, 16, 28, ink, 550) + 20;
    y = para(23, y, body, 344, 15, 27) + 26;
    y = callout(y, '想听听你的答案', q, n);
    row(
      y,
      'message-circle-more',
      circle,
      '加入「' + tag + '」的讨论',
      0,
      go('feed', n),
      [2663, 1308, 799, 718][n] + ' 人',
    );
    y += 98;
    return more(y, '下一篇 · ' + subjects[(n + 1) % 4][0], swap('article', (n + 1) % 4));
  }
  if (p === 'ai') {
    const question =
      v && i === 0 ? '怎样发挥' + stars[v - 1][0] + '在' + stars[v - 1][1] + '座的特点？' : prompts[i];
    const summary =
      i === 0
        ? '太阳摩羯 · 月亮摩羯 · 上升白羊'
        : i === 1
          ? '壬水日主 · 甲戌 丙子 壬辰 丙午'
          : '天梁拱月 · 太阴在官禄宫';
    top(i === 0 ? '与 AI 探索自己' : i === 1 ? '与 AI 共探人生' : '与 AI 共读人生', { hide: true });
    hero(
      i,
      '白小新 · ' + base + '档案',
      i === 0 ? '慢热行动派' : i === 1 ? '江海漫游者' : '温柔守望者',
      summary,
    );
    rect(16, 272, 358, 63, '#F2EDFC', 18);
    t(33, 293, question, 14.5, 550, ink, 'start', 319);
    sparkle(33, 370, 12, '#9466D3');
    t(55, 361, 'AI 解读', 16, 650);
    right(365, 365, '对话示例', 11, 400, muted);
    const ans =
      v && i === 0
        ? stars[v - 1][5]
        : [
            '你可能习惯先把事情接下来。开口求助时，反而会顾虑自己有没有打扰别人。下次可以从一个边界清楚的小请求开始。',
            '你也许更喜欢先确定方向，再决定每天怎么走。上午留一段安静的时间处理一件难事，下午把零散的沟通放在一起。',
            '你能听出一句话里还没有说完的意思，也很会照顾细节。把这些观察写进会议纪要或项目计划，会让伙伴看得更清楚。',
          ][i];
    y = para(24, 399, ans, 339, 15, 26) + 14;
    y = callout(
      y,
      '一个小尝试',
      v && i === 0
        ? stars[v - 1][6]
        : [
            '可以问「你明天下午有十分钟吗？想请你看看开头这一小段。」',
            '试着只固定开始和结束的时间，中间留一段可以调整的空白。',
            '下次讨论结束时，整理一份每个人都能读懂的下一步清单。',
          ][i],
      0,
    );
    rect(16, Math.max(730, y), 358, 56, '#F7F5FA', 28);
    t(36, Math.max(730, y) + 20, '继续问问…', 14, 450, muted);
    dot(344, Math.max(730, y) + 28, 20, ink);
    icon('arrow-right', 344, Math.max(730, y) + 28, 21, 'white');
    hit(16, Math.max(730, y), 358, 56, 'compose:AI', '继续提问');
    return done(Math.max(730, y) + 55, '当前为离线设计示例，追问可保存为本机草稿');
  }
  if (p === 'advisor') {
    top(i === 6 ? '与占星师聊聊' : i === 7 ? '一对一解读命盘' : '星命探索顾问', { hide: true });
    if (i >= 6)
      banner(
        ui,
        i,
        i === 6 ? '今日评分 · 82 分' : '紫微历 · 本命',
        i === 6 ? '想聊聊今天的事？' : '从哪一宫聊起？',
        i === 6 ? '把最近在意的事告诉占星师。' : '结合命宫天梁，聊聊你的近况。',
      );
    else hero(2, '一对一解读', '你想从哪里聊起？', '带着问题，和顾问读一读你的星图。');
    title(278, '选择关注的方向');
    jumps(317, ['工作', '关系', '成长', '家庭'], n, 4, (j) => swap(p, j, v));
    title(385, '选择顾问', '示例档案');
    [
      ['云禾', '职业探索 · 个人成长', 'moon'],
      ['安然', '亲密关系 · 家庭沟通', 'sunrise'],
    ].forEach(([s, b, ic], j) => {
      let y = 425 + 98 * j;
      rect(16, y, 358, 86, j === v ? pal[0][1] : '#FAF9FB', 18, v === j ? '#B99DE9' : 'none');
      dot(58, y + 43, 25, 'white');
      icon(ic, 58, y + 43, 24, pal[j][0]);
      t(101, y + 20, s, 16, 650);
      t(101, y + 48, b, 13, 400, muted);
      dot(343, y + 42, 10, v === j ? violet : 'white', '#CEC3DE');
      if (v === j) icon('check', 343, y + 42, 14, 'white', 2.4);
      hit(16, y, 358, 86, swap(p, n, j), s);
    });
    y = para(
      24,
      641,
      '咨询问题只保存在本机。当前未连接顾问服务，不会发出预约或产生费用。',
      340,
      13,
      23,
      muted,
    );
    return more(y, '写下咨询问题', 'compose:顾问');
  }
  if (p === 'feed' || p === 'thread') return discussion(ui, S);
  if (p === 'saved') {
    top('我的收藏', { hide: true });
    y = 110;
    if (!S.saves.length && !Object.keys(S.convos).some((x) => x.startsWith('draft'))) {
      hero(0, '我的收藏', '留住喜欢的解读', '点右上角的书签，把喜欢的内容放在这里。');
      y = 280;
    }
    for (let id of S.saves) {
      const [a, b, j] = id.split('-'),
        k = +j || 0;
      const specific = {
        star: () => stars[k][0] + '在' + stars[k][1] + '座',
        house: () => '第 ' + (k + 1) + ' 宫 · ' + houses[k][0],
        palace: () => palaces[k][0] + ' · ' + palaces[k][1],
        pillar: () => pillars[k][0] + ' · ' + pillars[k][1],
        article: () => (+a === 3 ? topics : +a === 4 ? daily : horse)[k][1],
        light: () => lum[k][0] + ' · ' + palaces[lum[k][1]][0],
        god: () => gods[k][0] + ' · 十神详解',
        partner: () => '马 × ' + '虎羊狗鼠牛兔龙蛇马猴鸡猪'[k],
        ability: () => ability[k][0] + '力 · 能力解析',
        luck: () => 2003 + k * 10 + ' 年起 · 大运',
        letter: () => (a === '0' ? '给自己留半小时' : '给一件小事收尾'),
        thread: () => lookup(id).title + ' · 评论详情',
        feed: () => lookup(id).title + ' · 讨论',
      };
      let name =
        specific[b]?.() ||
        refs.find((k) => k[2].split('-').slice(0, 2).join('-') === a + '-' + b)?.[1] ||
        '我的解读';
      row(y, 'bookmark', name, kind[+a] + ' · 查看原文', +a, id);
      y += 74;
    }
    const drafts = Object.entries(S.convos).filter(([s]) => s.startsWith('draft'));
    if (drafts.length) {
      title(y + 22, '本机草稿');
      y += 66;
      drafts.forEach(([tag, list]) =>
        list.forEach((msg) => {
          t(24, y, tag.split(':')[1], 13, 650, violet);
          y = para(24, y + 27, msg, 340) + 28;
        }),
      );
    }
    return more(y + 24, '浏览全部页面', 'menu');
  }
  throw Error('未注册页面 ' + S.id);
}
