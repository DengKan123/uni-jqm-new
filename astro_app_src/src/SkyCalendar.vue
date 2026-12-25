<script setup>
import { ref, computed, watch, shallowReactive } from 'vue';
import { ChevronLeft, ChevronRight } from 'lucide-vue-next';
import { daily, D, pretty } from './astro.js';
const p = defineProps(['time', 'tz', 'cfg']);
const emit = defineEmits(['go']);
const offset = (p.tz * D) / 24,
  local = ref(new Date(p.time + offset)),
  filter = ref('全部');
const y = computed(() => local.value.getUTCFullYear()),
  m = computed(() => local.value.getUTCMonth()),
  selected = computed(() => local.value.getUTCDate());
const first = computed(() => Date.UTC(y.value, m.value, 1));
const times = computed(() =>
  Array.from(
    { length: new Date(Date.UTC(y.value, m.value + 1, 0)).getUTCDate() },
    (_, k) => first.value + D * k - offset,
  ),
);
const data = shallowReactive(new Map());
const loaded = computed(() => times.value.every((t) => data.has(t)));
const options = ['全部', '相位', '换座', '月相', '顺逆'];
const get = (t) => (data.get(t) || []).filter((v) => filter.value === '全部' || filter.value === v.kind);
const list = computed(() => get(times.value[selected.value - 1]));
function jump(n) {
  const d = new Date(Date.UTC(y.value, m.value + n, 1));
  d.setUTCDate(Math.min(selected.value, new Date(Date.UTC(y.value, m.value + n + 1, 0)).getUTCDate()));
  local.value = d;
}
watch(
  times,
  (ts, _, cleanup) => {
    const queue = ts.filter((t) => !data.has(t));
    let timer;
    function batch() {
      let t = queue.shift();
      if (t != null) {
        data.set(t, daily(t, p.tz, p.cfg));
        timer = setTimeout(batch, 5);
      }
    }
    cleanup(() => clearTimeout(timer));
    batch();
  },
  { immediate: true },
);
watch(
  local,
  () => {
    const t = times.value[selected.value - 1];
    if (!data.has(t)) data.set(t, daily(t, p.tz, p.cfg));
  },
  { immediate: true },
);
</script>
<template>
  <div class="month">
    <div class="row spaced">
      <button class="ico" aria-label="上月" @click="jump(-1)" :disabled="y === 1900 && m === 0">
        <ChevronLeft />
      </button>
      <b>{{ y }} 年 {{ m + 1 }} 月</b>
      <button class="ico" aria-label="下月" @click="jump(1)" :disabled="y === 2100 && m === 11">
        <ChevronRight />
      </button>
    </div>
    <div class="segment">
      <button v-for="s in options" @click="filter = s" :class="{ chosen: s === filter }">{{ s }}</button>
    </div>
    <div class="monthdays" :aria-busy="!loaded">
      <small v-for="s in '一二三四五六日'">{{ s }}</small>
      <button
        v-for="(t, k) in times"
        :class="{ sel: k + 1 === selected }"
        :style="{ gridColumnStart: k === 0 ? ((new Date(first).getUTCDay() + 6) % 7) + 1 : 'auto' }"
        @click="local = new Date(t + offset)"
      >
        {{ k + 1 }} <span v-if="get(t).length"></span>
      </button>
    </div>
    <div class="row spaced">
      <b>{{ m + 1 }} 月 {{ selected }} 日</b>
      <button class="pink" @click="local = new Date(Date.now() + offset)">回到今天</button>
    </div>
    <button v-for="e in list" class="line" @click="emit('go', e.at)">
      <b class="pink">{{ pretty(e.at, tz).slice(-5) }}</b
      >{{ e.title }}<small class="ml">{{ e.kind }}</small
      ><ChevronRight />
    </button>
    <p class="hint" v-if="!list.length">
      {{ loaded ? '这一天没有所选星象，可点带圆点的日期查看。' : '正在计算当月星象…' }}
    </p>
    <button class="main" @click="emit('go', times[selected - 1] + ((((time + (tz * D) / 24) % D) + D) % D))">
      查看当天星盘
    </button>
    <small class="center">UTC{{ tz >= 0 ? '+' : '' }}{{ tz }} · 点星象可查看对应时刻的盘面</small>
  </div>
</template>
<style scoped>
.monthdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  text-align: center;
  row-gap: 4px;
  margin: 18px 0;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--line);
}
.monthdays button {
  position: relative;
  width: 35px;
  height: 35px;
  border-radius: 50%;
  margin: auto;
}
.monthdays span {
  background: var(--pink);
  width: 4px;
  height: 4px;
  border-radius: 50%;
  position: absolute;
  bottom: 3px;
}
.monthdays .sel {
  color: white;
  background: var(--pink);
}
.sel span {
  background: white;
}
.month small.center {
  margin-top: 10px;
}
</style>
