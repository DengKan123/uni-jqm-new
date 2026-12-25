<script setup>
import { computed } from 'vue';
import { sg, mod, diff, mid } from './astro';
import { shorts, icons, signs, zodiac, ec, colors, names, aspColor } from './model';
const p = defineProps(['ch', 'cfg', 'skin', 'symbol', 'focus', 'highlight']);
defineEmits(['pick', 'aspect', 'expand', 'house', 'sign']);
const themes = [
  ['#fff', '#f1f2f6', '#7d8194', '#303447', '#fff'],
  ['#020203', '#191a20', '#a5a6b1', '#f0eff6', '#030305'],
  ['#0e0a1c', '#2a1c31', '#d391b3', '#f9ccdf', '#231529'],
  ['#edfaff', '#d9eeff', '#71a1c6', '#204d77', '#f7fcff'],
  ['#ffefec', '#ffe1dc', '#e08d91', '#883441', '#fff7f1'],
  ['#080e30', '#152052', '#6384cf', '#bde1ff', '#162552'],
];
const col = computed(() => themes[p.skin]),
  dark = computed(() => [1, 2, 5].includes(p.skin));
const asc = computed(() => (p.ch.inner || p.ch.main).l[10]);
const xy = (l, r) => {
  let a = ((l - asc.value) * Math.PI) / 180;
  return [180 - r * Math.cos(a), 180 + r * Math.sin(a)];
};
const path = (a, r, b, s) => 'M' + xy(a, r) + 'L' + xy(b, s);
const at = (a, r) => 'translate(' + xy(a, r) + ')';
const rad = computed(() => (p.ch.inner ? 83 : 111));
const points = computed(() =>
  [p.ch.main, p.ch.inner].flatMap((m, w) => {
    if (!m) return [];
    const pts = m.l
      .map((l, i) => ({ l, i, w, a: l }))
      .filter((x) => p.cfg.on[x.i])
      .sort((a, b) => a.l - b.l);
    const gap = (p.skin === 0 ? 11 : 9) * (w ? 1.22 : 1);
    for (let n = 0; n < 120 && pts.length > 1; n++) {
      for (let i = 0; i < pts.length; i++) {
        let x = pts[i],
          y = pts[(i + 1) % pts.length],
          d = y.a - x.a + (i === pts.length - 1 ? 360 : 0);
        if (d < gap) {
          x.a -= (gap - d) * 0.5;
          y.a += (gap - d) * 0.5;
        }
      }
    }
    return pts.map((x) => ({ ...x, r: p.ch.inner ? (w ? 97 : 128) : 126 }));
  }),
);
const ink = (i) =>
  dark.value
    ? [
        '#ff866e',
        '#76b2ff',
        '#27dccf',
        '#ff77c6',
        '#ff665a',
        '#ffc267',
        '#ddab79',
        '#44d6ff',
        '#8b88ff',
        '#e45bba',
      ][i] || '#f0b7da'
    : colors[i];
const star = Array.from({ length: 285 }, (_, i) => [
  i * 137.508,
  Math.sqrt(i / 285) * 174,
  0.22 + ((i * 17) % 13) / 25,
]);
</script>
<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    class="wheel"
    viewBox="0 0 360 360"
    role="group"
    aria-label="互动星盘，点击星体查看位置，点击空白放大"
    @click="$emit('expand')"
    style="font-family: Arial, 'PingFang SC', 'Microsoft Yahei', sans-serif"
  >
    <defs>
      <radialGradient :id="'bg' + (focus || 'sm')">
        <stop :stop-color="col[4]" />
        <stop offset="1" :stop-color="col[0]" />
      </radialGradient>
    </defs>
    <circle
      cx="180"
      cy="180"
      r="178"
      :fill="'url(#bg' + (focus || 'sm') + ')'"
      :stroke="col[2]"
      stroke-width=".5"
    />
    <g v-if="skin === 2 || skin === 5" :fill="col[3]">
      <circle
        v-for="([a, r, size], i) in star"
        :transform="at(a, r)"
        :r="size"
        :opacity="0.18 + (i % 6) * 0.088"
      />
    </g>
    <circle cx="180" cy="180" r="146" :stroke="col[1]" stroke-width="16" fill="none" />
    <g fill="none" :stroke="col[2]" stroke-width=".58">
      <circle
        v-for="r in [155, 138, rad, ...(ch.inner ? [112] : [])]"
        cx="180"
        cy="180"
        :r="r"
        :opacity="r === rad ? 0.32 : 0.7"
      />
      <path v-for="s in 12" :d="path(s * 30, 155, s * 30, 178)" opacity=".88" />
      <path
        v-for="s in skin === 0 ? 360 : 72"
        :d="
          path(
            s * (skin === 0 ? 1 : 5),
            s % (skin === 0 ? 5 : 2) ? 175.6 : 173,
            s * (skin === 0 ? 1 : 5),
            177.8,
          )
        "
        opacity=".75"
      />
      <path
        v-for="(l, i) in ch.h"
        :d="path(l, 0, l, 155)"
        :opacity="i % 3 === 0 ? 0.78 : 0.52"
        :stroke-width="i % 3 === 0 ? 1 : 0.85"
      />
      <path
        v-for="i in [10, 11, 12, 13]"
        :d="path((ch.inner || ch.main).l[i], 0, (ch.inner || ch.main).l[i], 178)"
        :stroke="col[3]"
        stroke-width="1.05"
        opacity=".82"
      />
    </g>
    <g text-anchor="middle" style="user-select: none" dominant-baseline="central">
      <circle
        v-for="(_, i) in signs"
        :transform="at(30 * i + 15, 165)"
        r="11.4"
        fill="transparent"
        style="cursor: pointer"
        @click.stop="$emit('sign', i)"
      />
      <circle
        v-for="(l, i) in ch.h"
        :transform="at(mid(l, ch.h[(i + 1) % 12]), 146)"
        r="8.6"
        fill="transparent"
        style="cursor: pointer"
        @click.stop="$emit('house', i)"
      />
      <text
        v-for="(s, i) in signs"
        :transform="at(30 * i + 15, 165)"
        class="zone"
        @click.stop="$emit('sign', i)"
        :aria-label="s + '座'"
        :fill="
          dark
            ? ['#f4836a', '#ebbb85', '#49dcaf', '#5cbdff'][i % 4]
            : ['#d04338', '#ad7322', '#1e9886', '#347cd9'][i % 4]
        "
        :font-size="symbol ? 15 : 11.5"
        :style="symbol ? 'font-family:Astro' : ''"
      >
        {{ symbol ? zodiac[i] : '羊牛双蟹狮处秤蝎射摩瓶鱼'[i] }}
      </text>
      <text
        v-for="(l, i) in ch.h"
        :transform="at(mid(l, ch.h[(i + 1) % 12]), 146)"
        class="zone"
        @click.stop="$emit('house', i)"
        :aria-label="'第' + (i + 1) + '宫'"
        :fill="highlight === i + 1 ? '#f76794' : col[3]"
        :font-size="highlight === i + 1 ? 13 : 9.5"
      >
        {{ i + 1 }}
      </text>
      <g v-for="x in ch.asp" @click.stop="$emit('aspect', x)">
        <path
          :d="path(ch.main.l[x.i], rad, (ch.inner || ch.main).l[x.j], rad)"
          :stroke="
            dark ? ['#ffc85e', '#5dc6ff', '#ff5c6d', '#46ecc3', '#bc8aff'][x.k] || '#efe8ae' : aspColor[x.k]
          "
          fill="none"
          :stroke-width="x.k ? 0.76 : 1.8"
          :opacity="ch.asp.length > 48 ? 0.45 : 0.87"
        />
        <path
          :d="path(ch.main.l[x.i], rad, (ch.inner || ch.main).l[x.j], rad)"
          stroke="transparent"
          stroke-width="4"
        />
      </g>
      <g
        v-for="x in points"
        :fill="ink(x.i)"
        @click.stop="$emit('pick', x)"
        :aria-label="(x.w ? ch.label2 : ch.label) + names[x.i]"
        role="button"
        tabindex="0"
        @keydown.enter="$emit('pick', x)"
      >
        <path :d="path(x.l, rad, x.a, x.r - 7)" :stroke="ink(x.i)" stroke-width=".78" opacity=".84" />
        <circle :transform="at(x.l, rad)" r="1.6" />
        <g :transform="at(x.a, x.r)">
          <circle r="10" fill="transparent" />
          <text
            :font-size="symbol ? (icons[x.i].length > 1 ? 9 : 15) : 12"
            :y="skin === 0 ? -3.5 : 0"
            :style="symbol ? 'font-family:Astro,Arial' : ''"
            :stroke="col[0]"
            stroke-width="3"
            paint-order="stroke"
          >
            {{ symbol ? icons[x.i] : shorts[x.i] }}
          </text>
          <text v-if="skin === 0" font-size="7" y="7">{{ Math.floor(x.l % 30) }}°</text>
        </g>
      </g>
    </g>
  </svg>
</template>
