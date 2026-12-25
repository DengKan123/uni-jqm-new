<script setup>
import { computed, ref, watch } from 'vue';
import {
  ChevronRight,
  Info,
  ArrowLeftRight,
  HeartHandshake,
  Orbit,
  CalendarRange,
  ChevronDown,
  Check,
  Minus,
} from 'lucide-vue-next';
import { calculate, pretty, aspectText, sg } from './astro.js';
import { major, measure, weekFor } from './analysis.js';
import { names, signs, temperament, topics } from './model.js';
const p = defineProps(['a', 'b', 'cfg', 'time', 'rel', 'start']);
const emit = defineEmits(['profile', 'relation', 'chart', 'copy', 'swap', 'record']);
const tab = ref(p.start || 0),
  shift = ref(0),
  view = ref(0),
  active = ref(-1),
  topic = ref(0),
  info = ref(false),
  reverse = ref(false);
const prompts = {
  情侣: ['亲密感', '约一次只属于两个人的散步，说说最近最希望对方理解的事。', '把回复速度当成在乎程度。'],
  朋友: ['陪伴', '各列一件想一起试的小事，挑一件约好时间。', '把没有赴约理解为疏远。'],
  家人: ['照顾', '问问对方最近最想有人分担哪件家务。', '在对方说完之前替对方做决定。'],
  合作: ['协作', '用一句话写下共同目标，分别认领下一步。', '把未说出口的期望当成共识。'],
};
const rows = computed(() => major(calculate('比较盘A', p.a, p.b, p.time, p.cfg, false, p.a).asp));
const week = computed(() => weekFor(p.a, p.b, p.time, p.cfg, shift.value));
const byTheme = computed(() => [
  ['全部', rows.value],
  ['沟通', rows.value.filter((x) => [x.i, x.j].includes(2))],
  ['情感', rows.value.filter((x) => [x.i, x.j].some((i) => [1, 3].includes(i)))],
  ['行动', rows.value.filter((x) => [x.i, x.j].some((i) => [4, 6].includes(i)))],
]);
const items = computed(() =>
  tab.value
    ? view.value
      ? week.value.groups
      : week.value.days
    : byTheme.value[topic.value][1].map((best) => ({ best })),
);
const score = computed(() => (tab.value ? week.value.score : measure(byTheme.value[topic.value][1], p.cfg)));
const title = computed(() =>
  score.value == null
    ? '暂无匹配相位'
    : score.value >= 74
      ? '相处起来更顺手'
      : score.value >= 60
        ? '在差异里找到默契'
        : '给彼此多一点耐心',
);
const look = computed(
  () => calculate(reverse.value ? '马盘A' : '马盘B', p.a, p.b, p.time, p.cfg, false, p.a).main,
);
const label = computed(() => (tab.value ? '近期关系' : '缘分总结'));
const date = (d) => pretty(d, p.a.tz).slice(5, 10);
const tip = computed(() => prompts[p.rel]);
const best = computed(() => (tab.value ? week.value.groups[0]?.best : items.value[0]?.best));
const facts = computed(() => {
  const x = best.value;
  if (!x) return '当前筛选下没有主要相位，可换个主题或调整设置。';
  return x.i === x.j
    ? '两颗' + names[x.i] + '都指向「' + topics[x.i] + '」，可以聊聊彼此的需要。'
    : '可以从「' + topics[x.i] + '」和「' + topics[x.j] + '」聊起。';
});
const suggestion = computed(() => {
  const x = best.value;
  if (!x) return tip.value.slice(1);
  const i = tab.value ? x.i : [2, 1, 3, 4, 6, 0].find((j) => [x.i, x.j].includes(j));
  const base = {
    2: ['说说你是怎样理解对方那句话的。', '用一句话替对方下结论。'],
    1: ['先听听对方的感受，问问是否需要建议。', '急着给出解决方案。'],
    3: ['分享最近感到被重视的一个瞬间。', '默认双方有同样的喜好。'],
    4: ['把想一起做的事拆成一个小步骤。', '没商量就加快进度。'],
    6: ['约好各自能投入的时间，给计划留余地。', '许下超出能力的承诺。'],
  }[i];
  return base ? [tip.value[1] + ' ' + base[0], base[1]] : tip.value.slice(1);
});
watch([tab, view, shift, topic, () => p.a, () => p.b], () => {
  active.value = -1;
  info.value = false;
});
function copy(save = false) {
  const span = tab.value
    ? date(week.value.days[0].d) + ' 至 ' + date(week.value.days[6].d)
    : byTheme.value[topic.value][0];
  const note = [
    p.rel + ' · ' + (tab.value ? '近期关系' : '缘分总结') + ' · ' + span,
    title.value,
    facts.value,
    '可以试试 ' + suggestion.value[0],
    '留心避免 ' + suggestion.value[1],
    ...items.value
      .filter((x) => x.best)
      .slice(0, 7)
      .map((x) => (x.d ? date(x.d) + ' ' : '') + x.best.txt),
  ].join('\n');
  if (save)
    emit('record', {
      label: label.value,
      score: score.value,
      body: note,
      day: tab.value ? pretty(week.value.days[0].d, p.a.tz).slice(0, 10) : '',
      rows: items.value
        .filter((v) => v.best)
        .map((v) => ({
          header: (v.d ? date(v.d) + ' · ' : '') + v.best.txt,
          detail: aspectText(v.best),
          list: v.list?.map(
            (item, k) => (v.days ? date(v.days[k]) : item.txt) + ' · ' + item.e.toFixed(2) + '°',
          ) || ['偏差 ' + v.best.e.toFixed(2) + '°'],
        })),
    });
  else emit('copy', note);
}
</script>
<template>
  <div class="pad relationship">
    <div class="peers row spaced">
      <button v-for="(v, k) in [a, b]" :class="{ right: k }" @click="emit('profile', k ? 'b' : 'a')">
        <span class="badge">{{ v.name[0] }}</span><strong>{{ v.name }}</strong
        ><ChevronDown :size="14" />
      </button>
      <button class="flip" @click="emit('swap')" aria-label="交换档案"><ArrowLeftRight :size="17" /></button>
    </div>
    <div class="segment">
      <button v-for="(_, key) in prompts" :class="{ chosen: rel === key }" @click="emit('relation', key)">
        {{ key }}
      </button>
    </div>
    <div class="links">
      <button v-for="(s, k) in ['缘分总结', '近期关系']" :class="{ pick: tab === k }" @click="tab = k">
        {{ s }}
      </button>
    </div>
    <div class="segment" v-if="tab">
      <button
        v-for="(s, j) in ['上周', '本周', '下周']"
        :class="{ chosen: shift === j - 1 }"
        @click="shift = j - 1"
      >
        {{ s }}
      </button>
    </div>
    <small v-if="tab" class="center" style="margin-top: 8px"
      >以 {{ pretty(time, a.tz).slice(0, 10) }} 所在周为本周</small
    >
    <article class="lead">
      <div class="row spaced">
        <span class="pink row"><HeartHandshake :size="17" />{{ rel }} · {{ tip[0] }}</span>
        <button class="hint" @click="info = !info">分数依据 <Info :size="14" /></button>
      </div>
      <div class="row result">
        <div class="donut" :style="{ '--amount': (score ?? 0) + '%' }">
          <b>{{ score ?? '—' }}</b>
        </div>
        <div>
          <h3>{{ title }}</h3>
          <small v-if="tab">{{ date(week.days[0].d) }} 至 {{ date(week.days[6].d) }} · 组合盘行运</small>
          <small v-else>比较盘 · {{ items.length }} 组{{ topic ? byTheme[topic][0] : '' }}相位</small>
          <p>{{ facts }}</p>
        </div>
      </div>
      <p class="comment" v-if="info">
        本地互动指数供娱乐参考。{{
          tab
            ? '按 A 的时区，从周一开始，每天同一时刻取太阳至火星与组合盘十大行星的相位，七天一起计分。'
            : '取 B 落入 A 的比较盘，按所选主题筛选双方十大行星相位。'
        }}拱、六合、合、冲、刑分别记 1、0.8、0.35、−0.65、−0.8。越接近精确，权重越高，从容许度边缘的 0.25
        到精确时的 1 线性变化。65 加上加权均值乘 35，四舍五入。无匹配时不打分。
      </p>
      <div class="segment" v-if="!tab">
        <button v-for="([s], k) in byTheme" :class="{ chosen: topic === k }" @click="topic = k">
          {{ s }}
        </button>
      </div>
    </article>
    <article v-if="!tab">
      <h3>
        换个角度看彼此<button class="hint" @click="reverse = !reverse">
          换视角 <ArrowLeftRight :size="14" />
        </button>
      </h3>
      <b class="pink">{{ reverse ? a.name : b.name }} · 马盘月亮在{{ signs[sg(look.l[1])] }}座</b>
      <p>聊到安全感时，可以先问问对方，是否更希望{{ temperament[sg(look.l[1])] }}？</p>
      <button class="hint" @click="emit('chart', reverse ? '马盘A' : '马盘B')">
        查看马盘 <ChevronRight :size="14" />
      </button>
    </article>
    <article>
      <h3>
        {{ tab ? '这一周如何相处' : '相处小练习' }}<button class="hint" @click="copy()">复制摘要</button>
      </h3>
      <div class="tip">
        <span><Check :size="15" />建议</span>
        <div>{{ suggestion[0] }}</div>
      </div>
      <div class="tip">
        <span><Minus :size="15" />避免</span>
        <div>{{ suggestion[1] }}</div>
      </div>
    </article>
    <button class="soft" @click="copy(true)">保存{{ label }}</button>
    <article>
      <h3>
        {{ tab ? '一周星象' : '相位详情' }}<small v-if="!tab">外圈 B · 内圈 A</small
        ><small v-else>{{ pretty(time, a.tz).slice(-5) }} 每日采样</small>
      </h3>
      <div class="segment" v-if="tab">
        <button v-for="(s, k) in ['按时间', '按星象']" :class="{ chosen: view === k }" @click="view = k">
          {{ s }}
        </button>
      </div>
      <small v-if="!items.length">没有符合当前条件的相位</small>
      <div v-for="(row, j) in items">
        <button class="line" :disabled="!row.best" @click="active = active === j ? -1 : j">
          <b v-if="tab && !view" class="pink">{{ date(row.d) }}</b>
          {{ row.best?.txt || '暂无主要相位' }}
          <small class="ml" v-if="row.best">{{
            tab
              ? view
                ? row.days.length + ' 天'
                : row.list.length + ' 组'
              : '偏差 ' + row.best.e.toFixed(2) + '°'
          }}</small>
          <ChevronDown
            v-if="row.best"
            :size="15"
            :style="{ transform: active === j ? 'rotate(180deg)' : '' }"
          />
        </button>
        <div v-if="active === j && row.best" class="comment">
          <b>{{
            tab
              ? '行运 ' + names[row.best.i] + ' · 组合盘 ' + names[row.best.j]
              : b.name + '的' + names[row.best.i] + ' · ' + a.name + '的' + names[row.best.j]
          }}</b>
          <p>{{ aspectText(row.best) }}</p>
          <small v-if="tab && view">最接近 {{ date(row.d) }} · 偏差 {{ row.best.e.toFixed(2) }}°</small>
          <div class="row spaced" v-for="(x, k) in row.list">
            <span>{{ view ? date(row.days[k]) : x.txt }}</span
            ><small>{{ x.e.toFixed(2) }}°</small>
          </div>
        </div>
      </div>
    </article>
    <button class="main" @click="emit('chart', tab ? '组合盘' : '比较盘A')">
      <Orbit :size="17" />查看{{ tab ? '组合盘' : '比较盘 A' }}
    </button>
    <small class="center hint">仅作自我探索，不代表对方的真实想法</small>
  </div>
</template>
<style scoped>
.relationship {
  max-width: 100%;
  overflow-wrap: anywhere;
}
.peers {
  position: relative;
  margin: 12px 0 16px;
}
.peers button:not(.flip) {
  max-width: 43%;
  gap: 6px;
}
.peers strong {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.peers .right {
  flex-direction: row-reverse;
}
.peers .badge {
  width: 36px;
  height: 36px;
  flex: none;
  background: #fcebf3;
  color: var(--pink);
}
.right .badge {
  background: #efedff;
  color: #7361bf;
}
.flip {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  background: #f6f5f8;
  width: 32px;
  height: 32px;
  border-radius: 50%;
}
.links {
  display: flex;
  justify-content: center;
  gap: 45px;
  margin: 21px auto 15px;
  font-size: 16px;
  color: var(--gray);
}
.links button {
  position: relative;
  padding-bottom: 7px;
}
.pick {
  font-weight: 700;
  color: var(--text);
}
.pick:after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 30%;
  width: 40%;
  height: 3px;
  background: var(--pink);
  border-radius: 3px;
}
.lead {
  background: linear-gradient(133deg, #fff1f6, #fff 54%, #f6f4ff);
  border: 1px solid #fff;
}
.result {
  margin: 14px 0;
  gap: 15px;
}
.result h3 {
  margin: 1px 0 0;
}
.result p {
  margin: 4px 0;
  font-size: 13px;
}
.donut {
  border-radius: 50%;
  width: 83px;
  height: 83px;
  flex: none;
  background: conic-gradient(var(--pink), #ef81ab var(--amount), #f4e5ed var(--amount));
  display: grid;
  place-items: center;
}
.donut b {
  width: 72px;
  height: 72px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: linear-gradient(145deg, #fff, #fff6fa);
  font-size: 32px;
  letter-spacing: -1px;
}
.tip {
  display: flex;
  gap: 14px;
  margin-top: 12px;
  line-height: 1.8;
}
.tip span {
  display: flex;
  gap: 3px;
  align-items: center;
  align-self: flex-start;
  color: var(--pink);
  flex: none;
}
.tip:last-child span {
  color: var(--gray);
}
</style>
