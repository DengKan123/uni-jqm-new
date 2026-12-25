<script setup>
import { ref, computed } from 'vue';
import Outlook from './Outlook.vue';
import Natal from './Natal.vue';
import atlas from 'world-atlas/land-110m.json';
import { feature } from 'topojson-client';
import {
  calculate,
  meridians,
  utc,
  sg,
  iso,
  pretty,
  house,
  deg,
  diff,
  position,
  story,
  D,
  aspectText,
} from './astro';
import { names, icons, colors, cities, topics, signs, zodiac } from './model';
const p = defineProps(['mode', 'a', 'b', 'cfg', 'time', 'classic', 'place', 'start']);
const emit = defineEmits(['loc', 'correct', 'copy', 'transit', 'store', 'consult', 'records']);
const id = ref(0),
  zoom = ref(1),
  city = ref(p.a.city),
  step = ref(10),
  dt = ref(p.a.dt),
  when = ref(0),
  modeTab = ref(p.start || 0);
const loc = computed(() => cities[city.value] || [p.a.lat, p.a.lon, p.a.tz]);
const lines = ['天顶 MC', '天底 IC', '上升 AC', '下降 DC'],
  pal = ['#cc4468', '#7962cd', '#259981', '#d8792d'];
const path = computed(() =>
  feature(atlas, atlas.objects.land)
    .features[0].geometry.coordinates.map((poly) =>
      poly
        .map(
          (ring) =>
            'M' + ring.map(([x, y]) => (180 + x).toFixed(2) + ',' + (90 - y).toFixed(2)).join('L') + 'Z',
        )
        .join(''),
    )
    .join(''),
);
const lineData = computed(() => {
  let prev = [],
    paths = ['', '', '', ''];
  for (let j = -89.75; j < 90; j += 0.25) {
    let ls = meridians(utc(p.a), id.value, j);
    ls.forEach((x, k) => {
      if (isFinite(x))
        paths[k] += (Math.abs(prev[k] - x) < 170 ? 'L' : 'M') + (180 + x).toFixed(2) + ',' + (90 - j);
    });
    prev = ls;
  }
  return paths;
});
const closest = computed(
  () =>
    meridians(utc(p.a), id.value, loc.value[0])
      .map((x, i) => [i, Math.abs(diff(loc.value[1], x))])
      .filter((x) => isFinite(x[1]))
      .sort((a, b) => a[1] - b[1])[0],
);
const alternatives = computed(() => {
  const t = utc({ ...p.a, dt: dt.value });
  if (!isFinite(t) || !dt.value || +dt.value.slice(0, 4) < 1900 || +dt.value.slice(0, 4) > 2100) return [];
  return Array.from({ length: 9 }, (_, i) => t + (((i - 4) * D) / 1440) * step.value).map((t) => {
    let d = iso(t, p.a.tz),
      a = { ...p.a, dt: d },
      m = calculate('本命', a, p.b, t, p.cfg, false, a).main;
    return { dt: d, m };
  });
});
const natal = computed(() => calculate('本命', p.a, p.b, p.time, p.cfg, false, p.a));
const headline = computed(() => natal.value.asp.filter((x) => x.i < 10 && x.j < 10).slice(0, 3));
</script>
<template>
  <div class="pad">
    <template v-if="mode === '占星地图'">
      <article>
        <h3>
          {{ a.name }} · {{ names[id] }}<small>{{ a.dt.replace('T', ' ') }}</small>
        </h3>
        <div class="maplist">
          <button v-for="(s, i) in names.slice(0, 10)" :class="{ active: id === i }" @click="id = i">
            <i :style="{ color: colors[i] }">{{ icons[i] }}</i>{{ s }}
          </button>
        </div>
        <div class="map">
          <svg :style="{ width: zoom * 100 + '%' }" viewBox="0 0 360 180">
            <path :d="path" fill="#d4dbe9" fill-rule="evenodd" />
            <path v-for="j in 5" :d="'M0 ' + j * 30 + 'H360'" stroke="#fff" stroke-width=".55" />
            <path v-for="(s, k) in lineData" :stroke="pal[k]" :d="s" stroke-width=".92" fill="none" />
            <circle :cx="180 + loc[1]" :cy="90 - loc[0]" r="2.6" stroke="white" fill="#111" />
          </svg>
        </div>
        <div class="legend">
          <span v-for="(s, i) in lines" :style="{ color: pal[i] }">● {{ s }}</span>
        </div>
        <input type="range" min="1" max="5" step=".25" v-model.number="zoom" />
        <div class="hint">放大后可拖动地图。黑点为所选城市。</div>
      </article>
      <article>
        <h3>{{ city }} · {{ names[id] }}<small>最近的轴线</small></h3>
        <div class="citylist">
          <button
            v-for="s in new Set([a.city, ...Object.keys(cities)])"
            @click="city = s"
            :class="{ on: s === city }"
          >
            {{ s }}
          </button>
        </div>
        <p>
          在{{ city }}的纬度上，{{ names[id] }}的{{ lines[closest[0]] }}线与该城市相差
          {{ closest[1].toFixed(2) }}° 经度。可在重置盘中对比{{ topics[id] }}对应的宫位。
        </p>
        <button class="main" @click="emit('loc', { ...a, city, lat: loc[0], lon: loc[1], tz: loc[2] })">
          查看{{ city }}重置盘
        </button>
      </article>
      <p class="hint">
        以出生瞬间的地心赤经、赤纬计算，不含折射。底图来自 Natural Earth，仅作示意。
      </p></template
    >
    <template v-else-if="mode === '生时校对'">
      <article>
        <h3>{{ a.name }} · 出生时间比对</h3>
        <p class="hint">
          保留原档案，比较候选时刻的上升、天顶和太阳落宫。请根据出生证明等记录确认，盘面变化不能反推出真实出生时间。
        </p>
        <input type="datetime-local" min="1900-01-01T00:00" max="2100-12-31T23:59" v-model="dt" />
        <div class="segment">
          <button
            v-for="k in [1, 5, 10, 30, 60]"
            @click="
              step = k;
              when = 0;
            "
            :class="{ chosen: k === step }"
          >
            {{ k }} 分
          </button>
        </div>
      </article>
      <article v-if="alternatives.length">
        <h3>
          候选时刻 <small>{{ a.city }} · {{ alternatives[when + 4].dt.slice(0, 10) }}</small>
        </h3>
        <table>
          <tr>
            <th>时间</th>
            <th>上升</th>
            <th>天顶</th>
            <th>太阳</th>
          </tr>
          <tr
            v-for="({ m, dt }, j) in alternatives"
            :class="{ highlight: j === when + 4 }"
            @click="when = j - 4"
          >
            <td>{{ dt.slice(-5) }}</td>
            <td>{{ signs[sg(m.l[10])] }} {{ deg(m.l[10]) }}</td>
            <td>{{ signs[sg(m.l[13])] }} {{ deg(m.l[13]) }}</td>
            <td>{{ house(m.l[0], m.h) }} 宫</td>
          </tr>
        </table>
        <button class="main" @click="emit('correct', alternatives[when + 4].dt)">
          以 {{ alternatives[when + 4].dt.slice(-5) }} 新建档案
        </button>
      </article>
      <p v-else>请选择 1900 至 2100 年的时刻。</p></template
    >
    <template v-else>
      <nav class="sub reports">
        <button
          v-for="(s, j) in ['本命分析', '每日行运', '一周行运']"
          :class="{ sel: modeTab === j }"
          @click="modeTab = j"
        >
          {{ s }}
        </button>
      </nav>
      <div class="row spaced">
        <b style="max-width: 36%; overflow: hidden; white-space: nowrap; text-overflow: ellipsis">{{
          a.name
        }}</b
        ><button class="hint ml" @click="emit('records')">历史报告</button
        ><button v-if="!modeTab" class="pink" @click="emit('store', natal)">保存本命报告</button>
      </div>
      <Outlook
        v-if="modeTab"
        :mode="modeTab"
        :a="a"
        :b="b"
        :time="time"
        :cfg="cfg"
        :place="place"
        @transit="(d) => emit('transit', d)"
      />
      <template v-else>
        <Natal :ch="natal" :classic="classic" />
        <article>
          <h3>
            {{ a.name }} · 本命摘要<small>{{ a.city }}</small>
          </h3>
          <p v-for="k in [0, 1, 10]">
            <b>{{ position(natal.main, k) }}</b><br />{{ story(natal.main, k) }}
          </p>
          <button
            class="soft"
            @click="
              emit(
                'copy',
                [0, 1, 10].map((i) => position(natal.main, i) + '\n' + story(natal.main, i)).join('\n\n'),
              )
            "
          >
            复制个人摘要
          </button>
        </article>
        <article>
          <h3>本命重点相位</h3>
          <template v-for="x in headline"
            ><b class="pink">{{ x.txt }}</b>
            <p>{{ aspectText(x) }}</p></template
          ><small v-if="!headline.length">当前没有可展示的行星相位。</small>
        </article>
        <button class="main" @click="emit('consult')">咨询师解读本命盘</button>
      </template>
    </template>
  </div>
</template>
<style scoped>
.reports {
  justify-content: space-around;
  padding: 0;
  margin: 0 0 12px;
}
.reports button {
  padding: 0 7px;
}
.map {
  overflow: auto;
  margin: 16px 0;
  background: #f6f7fb;
  height: auto;
  max-height: 345px;
  border-radius: 12px;
}
.map svg {
  display: block;
}
.maplist {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 5px;
}
.maplist button {
  flex-direction: column;
  font-size: 12px;
  padding: 6px;
  border-radius: 8px;
}
.active {
  background: var(--soft);
  color: var(--pink);
}
</style>
