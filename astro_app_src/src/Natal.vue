<script setup>
import { computed, ref } from 'vue';
import { ChevronDown, ChevronRight } from 'lucide-vue-next';
import { sg, house, ruler, position, story, aspectText, deg } from './astro.js';
import { formations } from './analysis.js';
import { names, signs, icons, colors, houses, temperament } from './model.js';
const p = defineProps(['ch', 'classic']);
const tab = ref(0),
  opened = ref(-1);
const main = computed(() => p.ch.main),
  num = computed(() => (p.classic ? 7 : 10));
const focus = computed(() => ruler(sg(main.value.l[10]), !!p.classic));
const topics = computed(() => [
  [
    '性格特质',
    0,
    10,
    focus.value,
    '回想一次你主动做出的决定。别人最先注意到的，和你真正想做到的，是否相同？',
  ],
  ['情感模式', 1, 3, 6, '想想最近一次感到被关心的时刻。下次想要这种陪伴时，可以怎样告诉对方？'],
  ['事业发展', 13, 6, 9, '如果这周只能完成一个小目标，哪一件事会让你离理想的角色更近？'],
  ['沟通习惯', 2, 1, 2, '试着把一件最近没说清的事写成两句话。第一句说观察到的事实，第二句说自己的需要。'],
]);
const selected = computed(() => topics.value[tab.value]);
const bodies = computed(() => [...new Set(selected.value.slice(1, 3))]);
const side = computed(() =>
  tab.value === 0 ? focus.value : ruler(sg(p.ch.h[selected.value[3]]), !!p.classic),
);
const shapes = computed(() => formations(p.ch, num.value));
const stats = computed(() =>
  [
    ['阳性', '阴性'],
    ['基本', '固定', '变动'],
    ['东半球', '西半球'],
    ['地平线上', '地平线下'],
  ].map((group, row) =>
    group.map((name, k) => {
      const objects = main.value.l
        .slice(0, num.value)
        .map((l, i) => ({ l, i }))
        .filter(({ l }) => {
          const h = house(l, p.ch.h);
          return [sg(l) % 2, sg(l) % 3, Number(h >= 4 && h <= 9), Number(h <= 6)][row] === k;
        });
      return { name, amount: objects.length, list: objects.map((v) => names[v.i]).join('、') };
    }),
  ),
);
const stat = ref(-1);
</script>
<template>
  <article>
    <h3>本命主题<small>结合星体与宫主星</small></h3>
    <div class="segment">
      <button v-for="(v, j) in topics" :class="{ chosen: tab === j }" @click="tab = j">{{ v[0] }}</button>
    </div>
    <div v-for="id in bodies" class="subject">
      <b
        ><i :style="{ color: colors[id] }">{{ icons[id] }}</i> {{ position(main, id) }}</b
      >
      <p>{{ story(main, id) }}</p>
    </div>
    <div class="focus">
      <b>{{ tab === 0 ? '命主星' : '第 ' + (selected[3] + 1) + ' 宫主星' }} · {{ names[side] }}</b>
      <p>
        落入{{ signs[sg(main.l[side])] }}座第 {{ house(main.l[side], ch.h) }} 宫，可以从「{{
          houses[house(main.l[side], ch.h) - 1]
        }}」这个角度再想想。
      </p>
      <span>{{ selected[4] }}</span>
    </div>
  </article>
  <article>
    <h3>
      能量分布<small>{{ num }} 颗行星 · 点开看明细</small>
    </h3>
    <div v-for="(group, j) in stats" class="stat">
      <button @click="stat = stat === j ? -1 : j" class="row spaced" style="width: 100%">
        <span v-for="v in group"
          >{{ v.name }} <b>{{ v.amount }}</b></span
        ><ChevronDown :size="14" />
      </button>
      <div class="bar"><span v-for="v in group" :style="{ flex: v.amount }"></span></div>
      <div v-if="stat === j">
        <small v-for="v in group" style="display: block">{{ v.name }}　{{ v.list || '无' }}</small>
      </div>
    </div>
    <small>半球以第 1、4、7、10 宫起点划分。</small>
  </article>
  <article>
    <h3>
      星盘格局<small>识别到 {{ shapes.length }} 组</small>
    </h3>
    <div v-for="(v, k) in shapes">
      <button class="line" @click="opened = opened === k ? -1 : k">
        <b>{{ v.title }}</b
        ><small class="ml">{{ v.points.length }} 颗行星</small><ChevronDown :size="15" />
      </button>
      <div v-if="opened === k" class="comment">
        <b class="pink">{{ v.names }}</b>
        <p>{{ v.meaning }}</p>
        <small v-for="id in v.points" style="display: block">{{ position(main, id) }}</small>
      </div>
    </div>
    <p class="hint" v-if="!shapes.length">没有识别到下列格局。可检查模式设置中的星体开关和相位容许度。</p>
    <small>同星座或同宫至少三颗行星计为群星。另按已开启的相位识别大三角、小三角、T 三角和上帝之指。</small>
  </article>
</template>
<style scoped>
.subject {
  margin-top: 18px;
}
.subject p,
.focus p {
  margin: 5px 0;
}
.focus {
  padding: 14px;
  border-radius: 14px;
  background: linear-gradient(135deg, #fff0f6, #f8f6fc);
  font-size: 13px;
}
.focus b {
  color: var(--pink);
}
.focus span {
  display: block;
  border-top: 1px solid #ecdfe6;
  padding-top: 9px;
  margin-top: 8px;
}
.subject i {
  font-family: Astro;
  font-size: 16px;
  font-style: normal;
}
.stat {
  margin: 14px 0 19px;
}
.bar {
  display: flex;
  height: 6px;
  overflow: hidden;
  border-radius: 6px;
  margin: 8px 0;
}
.bar span {
  background: #f58cad;
}
.bar span:nth-child(2) {
  background: #9d90ec;
}
.bar span:nth-child(3) {
  background: #67c2d7;
}
.segment button {
  font-size: 12px;
}
</style>
