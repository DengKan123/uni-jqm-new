<script setup>
import { computed, ref } from 'vue';
import { Pencil, Search, Star, Plus, Check, ArrowLeftRight, Send, SlidersHorizontal } from 'lucide-vue-next';
const p = defineProps(['u', 'dual', 'draft']);
const emit = defineEmits(['confirm', 'edit', 'copy']);
const q = ref(''),
  by = ref('按关系'),
  filter = ref('全部'),
  options = ref(false),
  invite = ref(false);
const groups = ['自己', '情侣', '家人', '朋友', '合作', '其他'];
const rows = computed(() =>
  p.u.people
    .map((person, j) => ({ ...person, j }))
    .filter(
      (v) =>
        (filter.value === '全部' || (filter.value === '特别关注' ? v.fav : v.relation === filter.value)) &&
        [v.name, v.city, v.tags, v.live].join(' ').toLowerCase().includes(q.value.toLowerCase().trim()),
    )
    .sort((a, b) =>
      by.value === '按昵称'
        ? a.name.localeCompare(b.name, 'zh')
        : Number(!!b.fav) - Number(!!a.fav) || groups.indexOf(a.relation) - groups.indexOf(b.relation),
    ),
);
function pick(j) {
  const d = p.draft,
    other = d.side === 'a' ? 'b' : 'a';
  if (d[other] === j) d[other] = d[d.side];
  d[d.side] = j;
  if (!p.dual) emit('confirm');
  else d.side = other;
}
function assign(slot, j) {
  const d = p.draft,
    other = slot === 'a' ? 'b' : 'a';
  // 每行直接点 A / B 按钮指定位置，不再自动切换当前角色。
  if (d[other] === j) d[other] = d[slot];
  d[slot] = j;
}
function swapSlots() {
  [p.draft.a, p.draft.b] = [p.draft.b, p.draft.a];
}
const invitation =
  '想和你一起看双人星盘。你方便分享一下称呼、公历出生日期、当地出生时间和出生城市吗？只用于这次合盘，不方便也没关系。';
</script>
<template>
  <div class="directory">
    <div class="segment" v-if="dual">
      <div class="slot"><b class="pink">A</b><span>{{ u.people[draft.a]?.name }}</span></div>
      <div class="slot"><b class="pink">B</b><span>{{ u.people[draft.b]?.name }}</span></div>
      <button class="swap" aria-label="交换两人" @click="swapSlots">
        <ArrowLeftRight :size="16" />
      </button>
    </div>
    <p class="slot-tip" v-if="dual">点击每行的 A（主盘）或 B（合盘对象）按钮选择</p>
    <div class="search row">
      <Search :size="17" /><input
        type="search"
        v-model="q"
        placeholder="搜索称呼、城市或标签"
        aria-label="搜索档案"
      />
      <button
        class="ico"
        :class="{ pink: options || filter !== '全部' }"
        aria-label="筛选档案"
        @click="options = !options"
      >
        <SlidersHorizontal :size="17" />
      </button>
    </div>
    <div class="citylist" v-if="options">
      <button v-for="f in ['全部', '特别关注', ...groups]" :class="{ on: filter === f }" @click="filter = f">
        {{ f }}
      </button>
    </div>
    <div class="row spaced d-head">
      <small>{{ filter }} · {{ rows.length }} 人</small>
      <button v-for="s in ['按关系', '按昵称']" @click="by = s" :class="{ pink: by === s }">{{ s }}</button>
    </div>
    <div class="results">
      <div v-for="v in rows" :key="v.j" class="line profile">
        <button v-if="!dual" @click="pick(v.j)" class="choose">
          <div class="badge">{{ v.name[0] }}</div>
          <div class="meta">
            <b>{{ v.name }}</b> <em>{{ v.relation }}</em>
            <small>{{ v.dt.replace('T', ' ') }} · {{ v.city }}</small
            ><small v-if="v.tags">{{ v.tags }}</small>
          </div>
          <Check v-if="draft.a === v.j" class="pink ml" :size="16" />
        </button>
        <div v-else class="choose">
          <div class="badge">{{ v.name[0] }}</div>
          <div class="meta">
            <b>{{ v.name }}</b> <em>{{ v.relation }}</em>
            <small>{{ v.dt.replace('T', ' ') }} · {{ v.city }}</small
            ><small v-if="v.tags">{{ v.tags }}</small>
          </div>
        </div>
        <div v-if="dual" class="slot-btns">
          <button
            class="slotbtn"
            :class="{ on: draft.a === v.j }"
            :aria-label="'选为 A（主盘）：' + v.name"
            :aria-pressed="draft.a === v.j"
            @click="assign('a', v.j)"
          >
            A
          </button>
          <button
            class="slotbtn"
            :class="{ on: draft.b === v.j }"
            :aria-label="'选为 B（合盘对象）：' + v.name"
            :aria-pressed="draft.b === v.j"
            @click="assign('b', v.j)"
          >
            B
          </button>
        </div>
        <button class="ico" aria-label="特别关注" :aria-pressed="!!v.fav" @click="u.people[v.j].fav = !v.fav">
          <Star :size="17" :color="v.fav ? '#eea62f' : '#a19ea9'" :fill="v.fav ? '#ffcb52' : 'none'" />
        </button>
        <button class="ico" aria-label="编辑档案" @click="emit('edit', v.j)"><Pencil :size="16" /></button>
      </div>
      <p class="center hint" v-if="!rows.length">暂无匹配档案</p>
    </div>
    <div class="row spaced">
      <button class="soft" @click="emit('edit', -1)"><Plus :size="16" />添加档案</button
      ><button class="soft" @click="invite = !invite"><Send :size="15" />邀请朋友</button>
    </div>
    <div v-if="invite" class="comment">
      <p>{{ invitation }}</p>
      <button class="pink" @click="emit('copy', invitation)">复制邀请语，去微信粘贴</button>
    </div>
    <button class="main" v-if="dual" @click="emit('confirm')">确认选择两人</button>
    <small class="center">档案仅保存在此浏览器中</small>
  </div>
</template>
<style scoped>
.directory .search {
  margin: 14px 0 8px;
  background: #f6f6f9;
  border-radius: 13px;
  color: var(--gray);
  padding: 0 4px 0 14px;
}
.search input {
  flex: 1;
  min-width: 0;
  font-size: 14px;
  border: 0;
  margin: 0;
  padding: 0;
  background: none;
  height: 43px;
}
.segment button {
  min-width: 0;
}
.segment span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.segment .swap {
  flex: 0 0 40px;
}
.segment .slot {
  flex: 1;
  min-width: 0;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  color: #737381;
}
.slot-tip {
  margin: 8px 2px 0;
  font-size: 12px;
  color: var(--gray);
}
.d-head {
  font-size: 13px;
  color: var(--gray);
  padding: 6px 3px;
}
.d-head small {
  margin-right: auto;
}
.results {
  max-height: 38dvh;
  overflow: auto;
  overscroll-behavior: contain;
}
.profile {
  gap: 0;
}
.directory .ico {
  width: 34px;
  flex: none;
}
.directory .choose {
  min-width: 0;
  flex: 1;
  gap: 8px;
  display: flex;
  align-items: center;
  text-align: left;
}
.choose .badge {
  flex: none;
  width: 34px;
  height: 34px;
}
.meta {
  min-width: 0;
  overflow-wrap: anywhere;
}
.meta em {
  font-size: 11px;
  font-style: normal;
  color: var(--pink);
  margin-left: 3px;
}
.meta small {
  font-size: 11px;
  margin-top: 3px;
}
.directory .soft {
  font-size: 14px;
}
.slot-btns {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-left: 6px;
  flex: none;
}
.slotbtn {
  width: 27px;
  height: 27px;
  padding: 0;
  border-radius: 50%;
  background: #f4f3f8;
  color: #8f8a9e;
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
}
.slotbtn.on {
  background: var(--pink);
  color: #fff;
  box-shadow: 0 3px 8px #e97fa63d;
}
</style>
