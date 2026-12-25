<script setup>
import { computed, ref } from 'vue';
import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-vue-next';
import { D, calculate, pretty, aspectText, house, sg, transitWindow } from './astro.js';
import { names, signs, houses, actions, topics } from './model.js';
import { major, phase } from './analysis.js';
const p = defineProps(['a', 'b', 'time', 'cfg', 'place', 'mode']);
const emit = defineEmits(['transit']);
const offset = ref(0),
  week = ref(0),
  topic = ref(0);
const groups = [['综合'], ['情感', 1, 3], ['事业', 0, 6], ['沟通', 2], ['行动', 4, 5]];
const tz = computed(() => p.place.tz);
const d = computed(() => p.time + offset.value * D);
const focus = (t) => calculate('行运', p.a, p.b, t, p.cfg, false, p.place);
const ch = computed(() => focus(d.value));
const candidates = (chart) =>
  major(chart.asp).filter((x) => !topic.value || groups[topic.value].includes(x.j));
const visible = computed(() =>
  candidates(ch.value)
    .slice(0, 4)
    .map((x) => ({ ...x, window: transitWindow(d.value, x, p.cfg, ch.value.n, tz.value) })),
);
const days = computed(() => {
  const start =
    p.time + (7 * week.value - ((new Date(p.time + (tz.value * D) / 24).getUTCDay() + 6) % 7)) * D;
  return Array.from({ length: 7 }, (_, j) => {
    const t = start + j * D,
      chart = focus(t),
      xs = candidates(chart).filter((x) => x.i < 5);
    return { t, asp: xs[0], count: xs.length };
  });
});
const selectedTip = computed(() => {
  const x = visible.value[0];
  if (!topic.value || !x) return null;
  return {
    title: groups[topic.value][0] + ' · ' + topics[x.j],
    subtitle: x.txt + ' · 偏差 ' + x.e.toFixed(2) + '°',
    body: actions[x.j],
  };
});
const intro = computed(() => {
  const k = sg(ch.value.main.l[1]),
    h = house(ch.value.main.l[1], ch.value.h);
  return {
    k,
    h,
    title: signs[k] + '座 · 第 ' + h + ' 宫',
    tip: [
      '今天可以给自己留一段不受打扰的时间，试着按自己的节奏开始一件事。',
      '回看最近一次花钱或投入时间的选择。它满足了你什么需要？',
      '把一条难回的消息写成草稿，读一遍再发送。',
      '给家里一个常用的小角落换个布置，看看感受有没有变化。',
      '为最近想尝试的创作留出十分钟，只做自己喜欢的那一部分。',
      '给一项经常拖延的日常任务换个开始时间。',
      '挑一个小决定，先问对方希望怎样参与。',
      '把最近需要和别人共同承担的事写下来，看看哪些还没谈清楚。',
      '去读一篇和自己观点不同的文章，记下一个好问题。',
      '回顾刚完成的一件事，想想其中哪部分最值得继续投入。',
      '联系一位许久没见的朋友，问问对方最近的新鲜事。',
      '留一点时间安静地收尾，给今天的自己写一句话。',
    ][h - 1],
  };
});
</script>
<template>
  <article>
    <div class="row spaced" v-if="mode === 1">
      <button
        class="ico"
        aria-label="前一天"
        @click="offset--"
        :disabled="pretty(d, tz).startsWith('1900.01.01')"
      >
        <ChevronLeft />
      </button>
      <button @click="offset = 0">
        <CalendarDays :size="15" />{{ pretty(d, tz).slice(0, 10) }}<small v-if="offset">复位</small>
      </button>
      <button
        class="ico"
        aria-label="后一天"
        @click="offset++"
        :disabled="pretty(d, tz).startsWith('2100.12.31')"
      >
        <ChevronRight />
      </button>
    </div>
    <template v-else>
      <h3>
        一周行运<small
          >{{ pretty(days[0].t, tz).slice(0, 10) }} 至 {{ pretty(days[6].t, tz).slice(5, 10) }}</small
        >
      </h3>
      <div class="segment">
        <button
          v-for="(s, j) in ['上周', '本周', '下周']"
          :class="{ chosen: week === j - 1 }"
          @click="week = j - 1"
        >
          {{ s }}
        </button>
      </div>
    </template>
    <div class="row spaced myfilters">
      <button v-for="(g, j) in groups" :class="{ pink: j === topic }" @click="topic = j">{{ g[0] }}</button>
    </div>
    <p class="hint">
      {{ place.city }} · {{ pretty(time, tz).slice(-5) }} 采样。{{
        mode === 1 ? '按偏差展示最多四组行运相位。' : '每天取一组最接近精确的快星相位。'
      }}{{
        topic
          ? '本命筛选为' +
            groups[topic]
              .slice(1)
              .map((i) => names[i])
              .join('、') +
            '。'
          : ''
      }}
    </p>
    <div v-if="mode === 1" class="moon">
      <small>{{ selectedTip?.subtitle || '行运月亮 · ' + intro.title }}</small>
      <h3>{{ selectedTip?.title || houses[intro.h - 1] }}</h3>
      <p>{{ selectedTip?.body || intro.tip }}</p>
      <button @click="emit('transit', d)" class="pink">查看当天行运盘 <ChevronRight /></button>
    </div>
    <template v-else
      ><div v-for="(item, k) in days" class="day">
        <button class="row spaced" @click="emit('transit', item.t)">
          <strong>{{ pretty(item.t, tz).slice(5, 10) }} · 周{{ '一二三四五六日'[k] }}</strong
          ><b class="pink">{{ item.asp?.txt || '暂无相位' }}</b
          ><ChevronRight />
        </button>
        <p v-if="item.asp">{{ aspectText(item.asp) }}</p>
      </div></template
    >
  </article>
  <template v-if="mode === 1">
    <article v-if="!visible.length">当前主题下暂无主要相位，试试其他主题或日期。</article>
    <article v-for="x in visible">
      <h3>
        {{ x.txt }}<small>{{ phase(ch, x) }} · {{ x.e.toFixed(2) }}°</small>
      </h3>
      <small>行运{{ names[x.i] }} · 本命{{ names[x.j] }}　{{ x.window.range }}</small>
      <div class="meter flow" v-if="x.window.pct != null">
        <span :style="{ width: x.window.pct + '%', background: '#ea86ae' }"></span>
      </div>
      <p>{{ aspectText(x) }}</p>
    </article></template
  >
</template>
<style scoped>
.myfilters {
  margin-top: 14px;
}
.myfilters button {
  padding: 6px 2px;
  font-size: 13px;
}
.myfilters .pink {
  border-radius: 15px;
  background: var(--soft);
  padding: 6px 12px;
  font-weight: 600;
}
.moon {
  padding: 17px;
  border-radius: 15px;
  background: linear-gradient(145deg, #fff3f7, #f2f1ff);
}
.moon h3 {
  margin: 6px 0;
}
.moon button {
  font-size: 13px;
}
.day {
  border-bottom: 1px solid var(--line);
  padding: 12px 0 6px;
}
.day button {
  width: 100%;
  margin-bottom: 6px;
}
.day b {
  font-weight: 500;
  font-size: 13px;
}
.day p {
  margin: 6px 0;
  font-size: 13px;
}
.day:last-child {
  border: 0;
}
</style>
