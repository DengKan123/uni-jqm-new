<script setup>
import { computed, ref } from 'vue'
import lunar from 'lunar-javascript'
const props = defineProps(['a', 'b'])
defineEmits(['profile', 'edit'])
const tab = ref(0),
  detail = ref(false),
  els = Array.from('木火土金水'),
  cl = ['#39a886', '#ed635d', '#ab7349', '#e2a227', '#398bd7']
function parse(p) {
  let [y, m, d, h, min] = p.dt.split(/\D/).map(Number),
    bz = lunar.Solar.fromYmdHms(y, m, d, h, min, 0).getLunar().getEightChar()
  let cols = ['Year', 'Month', 'Day', 'Time'].map((k) =>
    ['Gan', 'Zhi', 'WuXing', 'ShiShenGan', 'ShiShenZhi', 'NaYin', 'HideGan', 'DiShi'].map((s) =>
      bz['get' + k + s](),
    ),
  )
  let terms = cols.map((x) => x[2]).join(''),
    gods = cols.flatMap((x) => [x[3], ...x[4]]).filter((n) => n !== '日主')
  let yun = bz.getYun(+p.sex)
  return {
    name: p.name,
    cols,
    terms,
    gods,
    yun: yun
      .getDaYun(9)
      .slice(1)
      .map((d) => [d.getStartAge(), d.getGanZhi(), d.getStartYear()]),
    date: p.dt.replace('T', ' '),
    year: bz.getYearNaYin(),
  }
}
const both = computed(() => [parse(props.a), parse(props.b)])
const active = computed(() => (tab.value ? [both.value[tab.value - 1]] : both.value))
const pct = (s, k) => Math.round(([...s].filter((x) => x === k).length / s.length) * 100)
</script>
<template>
  <nav class="sub">
    <button
      v-for="(s, i) in ['合盘', a.name + '单盘', b.name + '单盘']"
      :class="{ sel: tab === i }"
      @click="tab = i"
    >
      {{ s }}
    </button>
  </nav>
  <div class="pad">
    <article>
      <h3>四柱对照 <button class="pink" @click="$emit('profile')">切换档案</button></h3>
      <div class="row">
        <div v-for="x in active" style="flex: 1; min-width: 0; text-align: center">
          <b>{{ x.name }}</b>
          <div class="hint">{{ x.date }}</div>
          <table>
            <tr>
              <th v-for="s in '年月日时'">{{ s }}</th>
            </tr>
            <tr v-for="k in [0, 1]">
              <td v-for="c in x.cols">
                <b style="font-size: 18px" :style="{ color: cl[els.indexOf(c[2][k])] }">{{ c[k] }}</b>
              </td>
            </tr>
            <tr v-if="detail">
              <td v-for="c in x.cols">{{ c[3] }}</td>
            </tr>
          </table>
        </div>
      </div>
      <button class="center hint" @click="detail = !detail">
        {{ detail ? '收起 ∧' : '展开十神 ﹀' }}
      </button>
    </article>
    <article v-for="x in active">
      <h3>
        {{ x.name }} · 大运 <small>{{ x.year }}</small>
      </h3>
      <table class="dense">
        <tr v-for="(n, i) in ['年龄', '大运', '年份']">
          <th>{{ n }}</th>
          <td v-for="d in x.yun">{{ d[i] }}</td>
        </tr>
      </table>
      <table v-if="detail">
        <tr>
          <th>四柱</th>
          <th>藏干</th>
          <th>纳音</th>
          <th>地势</th>
        </tr>
        <tr v-for="(c, i) in x.cols">
          <td>{{ '年月日时'[i] }}</td>
          <td>{{ c[6].join('') }}</td>
          <td>{{ c[5] }}</td>
          <td>{{ c[7] }}</td>
        </tr>
      </table>
    </article>
    <article v-if="!tab">
      <h3>生辰合盘解读</h3>
      <b>两个人，怎样找到共同的节奏？</b>
      <p>
        {{ a.name }}的日主为{{ both[0].cols[2][0] }}，{{ b.name }}的日主为{{ both[1].cols[2][0] }}。{{
          both[0].cols[2][2][0] === both[1].cols[2][2][0]
            ? '你们的日主五行相同，可以想想在哪些选择上容易默契地达成一致。'
            : '你们的日主五行不同。下次一起做决定，可以先分别说出自己最在意的条件。'
        }}
      </p>
      <table>
        <tr v-for="(s, i) in ['日主', '日支', '年柱纳音']">
          <th>{{ s }}</th>
          <td v-for="x in active">{{ i === 2 ? x.year : x.cols[2][i] }}</td>
        </tr>
      </table>
    </article>
    <article v-for="(group, k) in [els, '比肩 劫财 食神 伤官 偏财 正财 七杀 正官 偏印 正印'.split(' ')]">
      <h3>
        {{ k ? '十神' : '五行' }}分布<small>{{ active.map((x) => x.name).join(' · ') }}</small>
      </h3>
      <table>
        <tr v-for="(g, j) in group">
          <th>{{ g }}</th>
          <td v-for="(x, i) in active">
            <div class="row">
              <span class="meter"
                ><span
                  :style="{
                    width: pct(k ? x.gods : x.terms, g) + '%',
                    background: k ? ['#969dec', '#eb94ad'][i] : cl[j],
                  }"
                ></span></span
              >{{ pct(k ? x.gods : x.terms, g) }}%
            </div>
          </td>
        </tr>
      </table>
      <small>{{ k ? '按天干及藏干计数，不含日主' : '按四柱八字计数，不计旺衰权重' }}</small>
    </article>
  </div>
</template>
