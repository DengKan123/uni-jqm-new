<script setup>
import { ref, computed } from 'vue';
import {
  names,
  icons,
  shorts,
  colors,
  zodiac,
  signs,
  angles,
  aspNames,
  aspColor,
  topics,
  houses,
  actions,
  temperament,
} from './model';
import { phase } from './analysis';
import { pretty, deg, sg, ruler, house, story, aspectText, diff, mod } from './astro';
import { dignities, receptions, parts } from './classic';
import { ChevronRight, MessageCircleMore } from 'lucide-vue-next';
const props = defineProps(['c', 'ch', 'classic', 'a', 'period', 'prof', 'age']);
const emit = defineEmits(['point', 'aspect', 'guide', 'ai', 'comments', 'time']);
const tab = ref(props.classic ? 1 : 0),
  read = ref(0),
  which = ref(0);
const m = computed(() => (which.value ? props.ch.inner : props.ch.main));
const ids = computed(() => names.flatMap((_, i) => (props.c.on[i] ? [i] : [])));
const axes = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 13, 14];
const filter = ref('全部'),
  kind = ref(-1);
const phases = computed(() => props.ch.asp.some((x) => phase(props.ch, x)));
const filtered = computed(() =>
  props.ch.asp.filter(
    (x) =>
      (kind.value < 0 || x.k === kind.value) &&
      (filter.value === '全部' ||
        (filter.value === '精准' ? x.e < 1 / 60 : phase(props.ch, x) === filter.value)),
  ),
);
const matches = computed(() => Object.fromEntries(props.ch.asp.map((x) => [x.i + '-' + x.j, x])));
const get = (i, j) => matches.value[i + '-' + j];
function status(i) {
  if (i === 0) return '—';
  let d = diff(m.value.l[i], m.value.l[0]);
  return (
    (d < 0 ? '东出' : '西入') +
    (Math.abs(d) < 0.283 ? ' · 日心' : Math.abs(d) < 8.5 ? ' · 灼伤' : Math.abs(d) < 17 ? ' · 日光下' : '')
  );
}
const pos = (i) => emit('point', { i, w: which.value });
</script>
<template>
  <div class="pad">
    <div v-if="ch.i === 8">
      <article class="row spaced" v-if="period.some((p) => p.rows.some((x) => x.active))">
        <b>当前法达</b
        ><b class="pink"
          >{{ names[period.find((p) => p.rows.some((x) => x.active)).id] }}主运 ·
          {{ names[period.flatMap((p) => p.rows).find((x) => x.active).id] }}次运</b
        >
      </article>
      <article v-for="p in period">
        <h3>
          <span
            ><i :style="{ color: colors[p.id] }">{{ icons[p.id] }}</i> {{ names[p.id] }}主运</span
          ><small>{{ pretty(p.start, a.tz).slice(0, 4) }} — {{ pretty(p.end, a.tz).slice(0, 4) }}</small>
        </h3>
        <table>
          <tr>
            <th>次运星体</th>
            <th>开始日期</th>
            <th>时间</th>
          </tr>
          <tr
            v-for="x in p.rows"
            :class="{ highlight: x.active }"
            @click="emit('time', Math.ceil(x.start / 60000) * 60000)"
          >
            <td>{{ names[x.id] }}</td>
            <td>{{ pretty(x.start, a.tz).slice(0, 10) }}</td>
            <td>{{ pretty(x.start, a.tz).slice(-5) }}</td>
          </tr>
        </table>
      </article>
    </div>
    <div v-if="ch.i === 9">
      <article>
        <h3>
          {{ age < 0 ? '尚未出生' : age + ' 岁小限'
          }}<strong v-if="age >= 0" class="pink"
            >第 {{ prof }} 宫 · {{ names[ruler((sg(m.l[10]) + prof - 1) % 12, true)] }}</strong
          >
        </h3>
        <small>按生日换年，以整宫和古典守护星计算。</small>
      </article>
      <article v-for="k in Math.max(5, Math.ceil((age + 1) / 20))">
        <h3>
          {{ +a.dt.slice(0, 4) + 20 * (k - 1) }} — {{ +a.dt.slice(0, 4) + 20 * k - 1 }}<small>年度小限</small>
        </h3>
        <div class="row">
          <table v-for="off in [0, 10]">
            <tr>
              <th>年份</th>
              <th>宫位</th>
              <th>主星</th>
            </tr>
            <template v-for="n in 10"
              ><tr v-for="j in [(k - 1) * 20 + off + n - 1]" :class="{ highlight: j === age }">
                <td>{{ +a.dt.slice(0, 4) + j }}</td>
                <td>{{ (j % 12) + 1 }}</td>
                <td>{{ names[ruler((sg(m.l[10]) + j) % 12, true)] }}</td>
              </tr></template
            >
          </table>
        </div>
      </article>
    </div>
    <nav class="sub">
      <button
        v-for="(s, i) in ['现代参数', '古典参数', '解读列表']"
        :class="{ sel: i === tab }"
        @click="tab = i"
      >
        {{ s }}
      </button>
    </nav>
    <div v-if="ch.inner" class="segment">
      <button v-for="(s, i) in [ch.label, ch.label2]" :class="{ chosen: which === i }" @click="which = i">
        {{ s }}
      </button>
    </div>
    <template v-if="tab === 0">
      <article class="row spaced guidebar" @click="emit('guide')">
        <span class="orb">♄</span> 如何读懂星盘参数？<small class="pink"
          >查看指南 <ChevronRight :size="14"
        /></small>
      </article>
      <article
        v-for="(group, k) in [
          names.slice(0, 14).map((_, i) => i),
          [20, 22, 24, 21, 23, 14, 15, 19, 16, 17, 18],
        ]"
      >
        <h3>
          {{ k ? '小行星与虚点' : '行星与四轴' }}<small v-if="k">11 项</small
          ><button v-else class="tag" @click="emit('ai')">✦ AI 解读</button>
        </h3>
        <table>
          <tr>
            <th>星体</th>
            <th>星座与度数</th>
            <th>宫位</th>
            <th>逆行</th>
          </tr>
          <tr v-for="i in group" @click="pos(i)">
            <td>
              <i :style="{ color: colors[i] }">{{ icons[i] }}</i> {{ names[i] }}
            </td>
            <td>
              <i>{{ zodiac[sg(m.l[i])] }}</i> {{ signs[sg(m.l[i])] }} {{ deg(m.l[i]) }}
            </td>
            <td>{{ house(m.l[i], ch.h) }} 宫</td>
            <td><em v-if="m.v[i] < 0">逆行</em><small v-else>—</small></td>
          </tr>
        </table>
      </article>
      <article>
        <h3>
          相位表 <small>{{ ch.asp.length }} 组相位</small>
        </h3>
        <p v-if="ch.inner" class="hint">纵轴为{{ ch.label }}，横轴为{{ ch.label2 }}。落宫按内圈计算。</p>
        <div class="overflow">
          <table class="matrix" :style="{ minWidth: 24 * (ids.length + 1) + 'px' }">
            <tr>
              <th></th>
              <th v-for="j in ids">{{ shorts[j] }}</th>
            </tr>
            <tr v-for="i in ids">
              <th>{{ shorts[i] }}</th>
              <td
                v-for="j in ids"
                :class="{ void: !ch.inner && i <= j }"
                :style="
                  get(i, j) ? { color: aspColor[get(i, j).k], background: aspColor[get(i, j).k] + '1c' } : {}
                "
                @click="get(i, j) && emit('aspect', get(i, j))"
              >
                {{ get(i, j) ? aspNames[get(i, j).k] : '' }}
              </td>
            </tr>
          </table>
        </div>
        <div class="legend">
          <span
            v-for="k in angles.map((_, k) => k).filter((k) => c.angles[k])"
            :style="{ color: aspColor[k] }"
            >● {{ aspNames[k] }} {{ angles[k] }}°</span
          >
        </div>
        <p v-if="!ch.asp.length" class="hint">当前设置下没有相位，可返回模式设置调整星体或容许度。</p>
      </article>
      <article v-if="ch.asp.length">
        <h3>
          相位明细<small>按偏差排序 · {{ filtered.length }} 组</small>
        </h3>
        <div class="segment" v-if="phases">
          <button
            v-for="s in ['全部', '入相', '出相', '精准']"
            @click="filter = s"
            :class="{ chosen: s === filter }"
          >
            {{ s }}
          </button>
        </div>
        <select v-model="kind" aria-label="筛选相位">
          <option :value="-1">全部角度</option>
          <option v-for="k in [...new Set(ch.asp.map((x) => x.k))].sort((a, b) => a - b)" :value="k">
            {{ aspNames[k] }} · {{ angles[k] }}°
          </option>
        </select>
        <small v-if="phases"
          >入相表示正在接近精确角度，出相表示正在远离。偏差小于 1′ 记为精准。只对有可比速度的行星标注。</small
        >
        <p class="hint" v-if="!filtered.length">没有符合筛选的相位。</p>
        <table>
          <tr>
            <th>星体</th>
            <th>相位</th>
            <th>星体</th>
            <th>偏差</th>
            <th v-if="phases">状态</th>
          </tr>
          <tr v-for="x in filtered" @click="emit('aspect', x)">
            <td>{{ names[x.i] }}</td>
            <td :style="{ color: aspColor[x.k] }">{{ aspNames[x.k] }} {{ x.ang }}°</td>
            <td>{{ names[x.j] }}</td>
            <td>{{ x.e.toFixed(2) }}°</td>
            <td v-if="phases">{{ phase(ch, x) || '—' }}</td>
          </tr>
        </table>
      </article>
      <article>
        <h3>宫主星<small>现代守护</small></h3>
        <table>
          <tr>
            <th>宫位</th>
            <th>宫头位置</th>
            <th>宫主星</th>
            <th>飞入</th>
          </tr>
          <template v-for="(l, i) in m.h"
            ><tr v-for="id in [ruler(sg(l))]" @click="pos(id)">
              <td>{{ i + 1 }} 宫</td>
              <td>{{ signs[sg(l)] }} {{ deg(l) }}</td>
              <td>{{ names[id] }}</td>
              <td>{{ signs[sg(m.l[id])] }} {{ house(m.l[id], m.h) }} 宫</td>
            </tr></template
          >
        </table>
      </article>
    </template>
    <template v-else-if="tab === 1">
      <article>
        <h3>先天黄道<small>星体尊贵与得分</small></h3>
        <table class="dense">
          <tr>
            <th v-for="s in '星体 黄经 庙 旺 三分 界 面 陷 弱 得分'.split(' ')">{{ s }}</th>
          </tr>
          <tr v-for="i in axes" @click="pos(i)">
            <td>{{ shorts[i] }}</td>
            <td>{{ signs[sg(m.l[i])] }} {{ deg(m.l[i]) }}</td>
            <td v-for="id in dignities(m, i).row">
              <i>{{ icons[id] || '–' }}</i>
            </td>
            <td>{{ i < 7 ? dignities(m, i).score : '–' }}</td>
          </tr>
        </table>
      </article>
      <article>
        <h3>后天黄道<small>宫位与状态</small></h3>
        <table class="dense">
          <tr>
            <th v-for="s in ['星体', '宫位', '守护宫', '曜升宫', '附属状态']">{{ s }}</th>
          </tr>
          <tr v-for="i in axes" @click="pos(i)">
            <td>{{ names[i] }}</td>
            <td>{{ house(m.l[i], m.h) }}</td>
            <td>
              {{ m.h.flatMap((l, j) => (ruler(sg(l), true) === i ? [j + 1] : [])).join('、') || '–' }}
            </td>
            <td>
              {{
                m.h
                  .flatMap((l, j) =>
                    [0, 1, null, 5, null, 2, 6, null, null, 4, null, 3][sg(l)] === i ? [j + 1] : [],
                  )
                  .join('、') || '–'
              }}
            </td>
            <td>{{ i < 7 ? status(i) : '–' }}</td>
          </tr>
        </table>
      </article>
      <article>
        <h3>接纳与互容<small>按入庙与擢升</small></h3>
        <table>
          <tr v-for="[a, b, k] in receptions(m)">
            <td>{{ names[a] }}</td>
            <td class="pink">{{ b }}</td>
            <td>{{ names[k] }}</td>
          </tr>
        </table>
        <small v-if="!receptions(m).length">暂无符合组合</small>
      </article>
      <article>
        <h3>阿拉伯点<small>特征参数</small></h3>
        <table>
          <tr v-for="[s, l] in parts(m)">
            <td>{{ s }}</td>
            <td>{{ signs[sg(l)] }} {{ deg(l) }}</td>
          </tr>
        </table>
      </article>
    </template>
    <template v-else>
      <div class="segment">
        <button v-for="(s, i) in ['星座', '落宫', '相位']" :class="{ chosen: read === i }" @click="read = i">
          {{ s }}
        </button>
      </div>
      <template v-if="read < 2"
        ><article v-for="i in [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]">
          <h3>
            <span
              ><i :style="{ color: colors[i] }">{{ icons[i] }}</i> {{ names[i] }} ·
              {{ read === 0 ? signs[sg(m.l[i])] + '座' : '第 ' + house(m.l[i], ch.h) + ' 宫' }}</span
            ><small>{{ deg(m.l[i]) }}</small>
          </h3>
          <span class="pink">✦　{{ read ? houses[house(m.l[i], ch.h) - 1] : topics[i] }}</span>
          <p>
            {{
              read
                ? story(m, i, ch.h)
                : '面对' + topics[i] + '这个课题，你可以' + temperament[sg(m.l[i])] + '。' + actions[i]
            }}
          </p>
          <div class="foot">
            <button @click="emit('comments', names[i])"><MessageCircleMore /> 参与讨论</button
            ><button @click="pos(i)">查看全文 <ChevronRight /></button>
          </div></article
      ></template>
      <template v-else
        ><article v-for="x in ch.asp">
          <h3>
            {{ x.txt }}<small>{{ x.ang }}° · 偏差 {{ x.e.toFixed(2) }}°</small>
          </h3>
          <p>{{ aspectText(x) }}</p>
          <div class="foot">
            <button @click="emit('comments', x.txt)">参与讨论</button
            ><button @click="emit('aspect', x)">查看详情 <ChevronRight /></button>
          </div>
        </article>
        <p v-if="!ch.asp.length">当前设置下没有相位。</p></template
      >
    </template>
  </div>
</template>
