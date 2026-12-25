import { ink, violet, muted, text, pal } from './draw.js';

// The default state is the supplied artboard. Only the active pane is repainted.
export function panel(ui, i, n, v) {
  const { rect, t, center, right, arrow, hit, chip, para, line, icon, sparkle, grad } = ui;
  const day = i === 6,
    y = day ? 1396 : 1168,
    x = day ? 20 : 24;
  const to = (mode, sort = 0) =>
    '~' + i + '-home' + (mode || sort ? '-' + mode : '') + (sort ? '-' + sort : '');
  if (day) {
    hit(16, 1246, 263, 50, '6-feed-1', '太阳进入摩羯座');
    hit(275, 1246, 99, 50, '6-events', '更多星象');
    hit(16, 1296, 358, 88, '6-feed-1', '太阳进入摩羯座');
  }
  if (n || v) {
    rect(0, y, 390, day ? 241 : 246, day ? '#F7F6FA' : '#F7F6FB');
    t(x, y + 18, day ? '心理解读' : '基础解读', 15, n ? 400 : 650, n ? muted : ink);
    t(x + 88, y + 18, 'AI 解读', 15, n ? 650 : 400, n ? ink : muted);
    rect(x + (n ? 95 : 13), y + 42, 34, 3, '#8158C8', 1.5);
    if (day) {
      right(350, y + 20, v ? '按时间' : '按影响力', 12, 400, muted);
      for (let q = 0; q < 3; q++) line(355, y + 22 + q * 4, 369 - q * 4, y + 22 + q * 4, muted, 1.5);
    }
    const a = y + (day ? 60 : 51);
    rect(16, a, 358, day ? 170 : 178, 'white', 20);
    if (n) {
      sparkle(39, a + 27, 9, '#9D72DE');
      t(57, a + 19, day ? '今天，试着说出第一句话' : '照顾别人时，也给自己留点空间', 15, 650);
      para(
        32,
        a + 58,
        day
          ? '把想法变成一个容易回答的小问题。比如「我想把讨论提前半小时，你觉得方便吗？」'
          : '当朋友把难题交给你时，先听完，再问一句「你想一起想办法，还是只想聊聊？」',
        322,
        14,
        23,
        text,
      );
      const b = a + (day ? 116 : 124);
      rect(30, b, 330, 39, grad(['#F4EDFF', '#FFF1E6']), 16);
      t(45, b + 13, day ? '如果大家不同意，我可以怎么说？' : '怎样说清楚自己能帮到哪一步？', 13, 500);
      arrow(342, b + 20);
    } else {
      t(33, a + 21, '给自己一点安静', 15, 650);
      chip(296, a + 17, '情绪', 3, 11, 60);
      para(
        33,
        a + 58,
        '如果消息一条接一条，不妨先放下手机。留几分钟看看窗外，再决定从哪条开始回复。',
        321,
        13,
        23,
        text,
      );
      line(33, a + 117, 356, a + 117);
      t(33, a + 137, '月亮与日常', 12, 400, muted);
      right(340, a + 137, '查看详情', 12, 400, muted);
      arrow(352, a + 143);
    }
  }
  hit(12, y + 2, 83, 51, to(0, v), day ? '心理解读' : '基础解读');
  hit(95, y + 2, 94, 51, to(1, v), 'AI 解读');
  if (day && !n) hit(261, y + 1, 116, 52, to(0, 1 - v), '调整排序');
  if (day && n) rect(264, y + 10, 114, 34, '#F7F6FA');
  hit(
    16,
    day ? 1455 : 1219,
    358,
    day ? 172 : 175,
    n ? i + '-ai' : day ? (v ? '6-feed-2' : '6-feed') : '7-read',
    n ? '查看 AI 解读' : day ? '查看详情' : '更多解读',
  );
  hit(16, day ? 1640 : 1094, 361, 66, i + '-advisor', '专业连线');
}
export function banner(ui, i, kicker, name, note) {
  const { g, end, clip, img, rect, grad, sparkle, dot, t, path, line, add } = ui;
  g('主题插画');
  clip(16, 104, 358, 144, 21);
  rect(
    16,
    104,
    358,
    144,
    i === 6 ? grad(['#E4DCFF', '#F7E7F4', '#FFEFD0']) : grad(['#F9EDF5', '#EDE4FF', '#D8D3FF']),
  );
  if (i === 6) {
    img(7, 221, 107, 151, 142);
  } else {
    dot(304, 177, 57, '#FFFFFF43', '#FFFFFF', 0.85);
    dot(304, 177, 47, '#F3EAFF', '#C1ABE3', 0.8);
    for (let j = 0; j < 32; j++) {
      const a = (j * Math.PI) / 16,
        r = j % 4 ? 43 : 39;
      line(
        304 + r * Math.cos(a),
        177 + r * Math.sin(a),
        304 + 45 * Math.cos(a),
        177 + 45 * Math.sin(a),
        '#A68BD5',
        0.8,
      );
    }
    dot(304, 177, 34, grad(['#CBBFFA', '#8660CE', '#58318D']));
    path('M311 151 A26 26 0 1 0 329 187 A25 25 0 0 1 311 151', grad(['#FFFFFB', '#FFE8AA']));
    sparkle(317, 166, 9, '#FFF6CF');
    sparkle(289, 187, 3, '#FFFAE3');
    add(
      '<ellipse cx="304" cy="177" rx="77" ry="12" transform="rotate(-27 304 177)" fill="none" stroke="#FFFFFF" stroke-width="1.4"/>',
    );
    dot(353, 146, 6, grad(['#FFF9E1', '#F2B77B']));
    sparkle(244, 145, 7, 'white');
    sparkle(338, 218, 6, 'white');
  }
  sparkle(38, 134, 6, '#9164BD');
  t(50, 127, kicker, 12, 550, '#785198');
  t(32, 160, name, 22, 700, ink, 'start', 191);
  t(32, 203, note, 13, 450, text, 'start', 194);
  end();
  end();
}
export function focusPage(ui, i, p, n, done, more) {
  const {
    top,
    t,
    right,
    center,
    chip,
    rect,
    hit,
    icon,
    section,
    callout,
    btn,
    dot,
    line,
    row,
    title,
    grad,
    sparkle,
    para,
    arrow,
  } = ui;
  if (p === 'events') {
    top('更多星象');
    banner(ui, 6, '今日星象  ·  12 月 22 日', '太阳进入摩羯座', '先定个日期，再迈出第一步。');
    hit(16, 104, 358, 144, '6-feed-1', '太阳进入摩羯座');
    title(277, '今日的三个提醒', '按时段查看');
    const entries = [
      ['早晨', '月亮与日常', '给自己一点安静', '情绪', 1, 3, 2],
      ['午后', '太阳拱火星', '有想法，也敢开口', '人际', 0, 0, 0],
      ['傍晚', '太阳进入摩羯座', '把愿望写进日历', '事业', 0, 5, 1],
    ];
    line(51, 363, 51, 573, '#EAE5F2', 1.4);
    entries.forEach(([when, label, body, tag, ic, k, j], q) => {
      let y = 318 + q * 103;
      dot(51, y + 44, 23, pal[k][1]);
      icon(ic, 51, y + 44, 24, pal[k][0]);
      rect(92, y, 282, 90, '#FAF8FB', 18);
      t(108, y + 17, when, 12, 450, muted);
      t(147, y + 16, label, 13, 500, ink);
      chip(299, y + 12, tag, k, 11, 56);
      t(108, y + 48, body, 16, 650);
      arrow(350, y + 56);
      hit(16, y, 358, 90, '6-feed' + (j ? '-' + j : ''), body);
    });
    row(647, 'message-circle-more', '听听大家怎么说', '分享一次主动开口的经历', 0, '6-feed');
    return more(738, '与占星师聊聊', '6-advisor');
  }
  if (p === 'read') {
    top('命盘解读');
    banner(ui, 7, '紫微历  ·  本命', '命宫 · 天梁', '从习惯里，看见你的边界。');
    title(278, '天梁在命宫');
    let y =
      para(
        22,
        318,
        '你常是朋友遇到难题时第一个想到的人。你在意公平，习惯先听清每个人的立场，再给一个让大家都容易接受的办法。',
        342,
        15,
        26,
      ) + 22;
    y = section(
      y,
      '什么时候容易累？',
      '替朋友理顺了烦恼，你可能还在琢磨后续怎么做。试着把「我来解决」换成「你希望我帮哪一部分？」',
      0,
    );
    y = callout(y, '给自己留一句话', '我今晚能陪你聊半小时。剩下的，我们明天再慢慢想。', 2);
    title(y + 7, '继续了解');
    row(y + 40, 'message-circle', '命宫 · 天梁', '大家怎样在关心和分寸之间找到平衡？', 0, '7-feed', '讨论');
    row(y + 114, 1, '官禄宫 · 太阴', '怎样让工作中不易被看见的付出留下痕迹？', 3, '7-feed-1', '讨论');
    return more(y + 213, '结合命盘问 AI', '7-ai');
  }
  const day = i === 6;
  top('AI 解读', { hide: true });
  banner(
    ui,
    i,
    day ? '白小新 · 今日人际 91 分' : '白小新 · 命宫天梁',
    day ? '主动表达的一天' : '温柔，也要有分寸',
    day ? '太阳拱火星 · 沟通' : '紫微历 · 相处方式',
  );
  rect(58, 277, 316, 58, '#F0E9FC', 19);
  t(77, 298, day ? '如果大家不同意，我可以怎么说？' : '怎样说清楚自己能帮到哪一步？', 15, 550);
  sparkle(31, 380, 12, '#9B72DA');
  t(51, 371, 'AI 解读', 16, 650);
  right(365, 373, '对话示例', 11, 400, muted);
  let y =
    para(
      24,
      410,
      day
        ? '把意见说得具体一些，别人也更容易告诉你不同意的地方。比如，同事担心时间太紧，你可以先问他最难调整的是哪一步，再一起商量。'
        : '先把自己能给出的时间和精力说清楚，对方就知道可以怎样和你配合。答应帮忙前，留几分钟看看自己今天的安排。',
      341,
      15,
      26,
    ) + 15;
  y = callout(
    y,
    '试试这样说',
    day
      ? '我想这周先试一次。如果你觉得来不及，你想先调整时间，还是缩小范围？'
      : '我可以陪你一起理清思路，最后的决定留给你。今晚八点到八点半我有空。',
    day ? 0 : 3,
  );
  row(
    y,
    'message-circle-more',
    '看看相似的经历',
    day ? '主动表达 · 人际' : '守护有度 · 命宫天梁',
    0,
    i + '-feed',
  );
  const at = Math.max(y + 95, 731);
  rect(16, at, 358, 56, '#F7F5FA', 28);
  t(36, at + 20, '继续问问…', 14, 450, muted);
  dot(344, at + 28, 20, ink);
  icon('arrow-right', 344, at + 28, 21, 'white');
  hit(16, at, 358, 56, 'compose:AI', '继续提问');
  return done(at + 55, '追问会保存到本机草稿');
}
