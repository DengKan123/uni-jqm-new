<script setup>
import { areas } from './areas.js';
import { lookup, getRows, isTalk, exampleLikes } from './talkData.js';
import DiscussionBar from './DiscussionBar.vue';
import { computed, reactive, watch, ref, nextTick, onMounted, onUnmounted } from 'vue';
import { refs, screen, idFor } from './render';
import { modules } from './data';
const images = import.meta.glob('./assets/*.webp', { query: '?inline', eager: true, import: 'default' });
const vectors = import.meta.glob('./assets/root*.svg', { query: '?raw', eager: true, import: 'default' });
const assets = Array.from({ length: 21 }, (_, n) => images['./assets/' + n + '.webp']);
const roots = Array.from({ length: 8 }, (_, n) => vectors['./assets/root' + n + '.svg']);
const key = 'rikalm-marked-v1';
const embedded = window.parent !== window;
const S = reactive({
  bound: 0,
  saves: [],
  likes: [...exampleLikes],
  convos: {},
  year: null,
  id: '2-home',
  live: true,
  messages: {},
  ratings: {},
  order: {},
  following: [],
  expanded: {},
  keepFocus: true,
});
const kept = ['bound', 'saves', 'likes', 'convos', 'messages', 'ratings', 'order', 'following'];
try {
  const data = JSON.parse(localStorage.getItem(key) || '{}');
  for (const k of kept) if (data[k] != null) S[k] = data[k];
} catch {}
watch(
  () => Object.fromEntries(kept.map((k) => [k, S[k]])),
  (data) => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch {}
  },
  { deep: true },
);
// Only our own SVG layouts are mounted. draw.js XML-escapes all user-supplied text.
const page = computed(() => screen(assets, roots, S));
const guides = ref(false);
function locate(j = 0) {
  const i = nav.value;
  if (!areas[i]) return;
  if (!S.id.startsWith(i + '-home')) jump(i + '-home');
  guides.value = true;
  overlay.value = '';
  nextTick(() => {
    const el = viewport.value;
    el.scrollTop = ((areas[i][j][0] - 32) * el.clientWidth) / 390;
  });
}
const nav = ref(2),
  viewport = ref(null),
  overlay = ref(''),
  note = ref(''),
  input = ref(''),
  field = ref(null),
  stack = [];

// 只开放本次迁移的紫微与紫微历，其他模块内容不改动也不从此入口露出。
const heads = [2, 7];
const section = (idx) => (idx === 4 ? 3 : idx);
const shortcuts = computed(() => [
  [
    modules[nav.value],
    nav.value === 3 ? '生来星宿 · 首页' : modules[nav.value] + '首页',
    nav.value + '-home',
  ],
  ...(nav.value === 3 ? [['星宿', '当日星宿 · 首页', '4-home']] : []),
  ...refs.filter((item) => item[0] === modules[nav.value]),
]);
const folio = (id) => String(refs.findIndex((r) => r[2] === id) + 1).padStart(3, '0');
const draft = computed(() => ['AI', '顾问'].includes(overlay.value));
const canon = (id) => {
  const [i, p, n, v] = id.split('-');
  return idFor(i, p, +n || 0, +v || 0);
};
const match = (id) =>
  shortcuts.value.some((r) => canon(r[2]) === S.id)
    ? canon(id) === S.id
    : isTalk(id)
      ? canon(id) === S.id ||
        (!shortcuts.value.some((r) => canon(r[2]) === S.id) && lookup(S.id)?.key === id && isTalk(S.id))
      : S.id.split('-').slice(0, 2).join('-') === id.split('-').slice(0, 2).join('-');
const label = computed(
  () => ({ AI: '继续提问', 顾问: '写下咨询问题', 话题: '发话题', 评论: '写评论' })[overlay.value],
);
let timer;
function toast(str) {
  clearTimeout(timer);
  note.value = str;
  timer = setTimeout(() => (note.value = ''), 1700);
}
function show(id, top = 0, year = null) {
  S.year = year;
  S.id = canon(id);
  reply.value = null;
  selected.value = null;
  S.expanded = {};
  S.keepFocus = true;
  scrollY.value = top;
  overlay.value = '';
  note.value = '';
  if (!id.includes('-saved')) nav.value = section(+id[0]);
  nextTick(() => {
    viewport.value.scrollTop = top;
  });
}
// In-page filters replace the current state. Page transitions preserve the exact scroll offset.
const ziweiOnly = (id) => /^2-/.test(String(id || '')) || /^7-/.test(String(id || ''));
function open(id, replace = false, year = null) {
  if (!ziweiOnly(id)) return;
  const top = viewport.value.scrollTop;
  if (!replace) stack.push({ id: S.id, top, year: S.year, folds: S.expanded, focus: S.keepFocus });
  const from = S.id;
  show(id, replace && from[0] === id[0] && !id.includes('-article') ? top : 0, year);
  if (!replace && from !== id && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    nextTick(() =>
      viewport.value.querySelector('svg')?.animate?.(
        [
          { opacity: 0.64, transform: 'translateY(6px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 175, easing: 'ease-out' },
      ),
    );
  }
}
function jump(id) {
  if (!ziweiOnly(id)) return;
  // Left navigation opens a fresh path. A detail still returns to its source module.
  stack.length = 0;
  if (!id.includes('-home')) stack.push({ id: id[0] + '-home', top: 0 });
  show(id === '5-boundary' && S.bound ? '5-boundary-1' : id);
  if (id.includes('-home-'))
    nextTick(() => {
      viewport.value.scrollTop = viewport.value.scrollHeight;
    });
}
function back() {
  if (overlay.value) {
    overlay.value = '';
    return;
  }
  const prev = stack.pop();
  if (prev) {
    show(prev.id, prev.top, prev.year);
    S.expanded = prev.folds || {};
    S.keepFocus = prev.focus ?? true;
  } else if (!S.id.includes('-home')) show(S.id[0] + '-home');
  else overlay.value = 'menu';
}
function postHost(message) {
  const data = { source: 'ziwei-insights', ...message };
  if (embedded) {
    try {
      window.parent.postMessage(data, '*');
    } catch {}
    return;
  }
  try {
    if (window.uni && typeof window.uni.postMessage === 'function') {
      window.uni.postMessage({ data });
    }
  } catch {}
}
function exitHost() {
  postHost({ type: 'back' });
}
function toggle(list, id) {
  const n = list.indexOf(id);
  if (n < 0) list.unshift(id);
  else list.splice(n, 1);
  return n < 0;
}
function act(action) {
  if (!action) return;
  if (/^~?\d-/.test(action)) {
    const target = action.replace(/^~/, '');
    const nativeTab = {
      '0-home': 'xingzuo',
      '1-home': 'shengchen',
      '3-home': 'xingxiu',
      '5-home': 'shengxiao',
    }[target];
    if (nativeTab) {
      postHost({ type: 'navigate', target: nativeTab });
      return;
    }
    // 其他模块暂未迁入，保留原设计里的顶部示意，但不允许跳到外模块内容。
    if (!ziweiOnly(target)) return;
    return open(target, action.startsWith('~'));
  }
  const [cmd, arg] = action.split(':');
  if (
    talkMode.value &&
    ['heart', 'follow', 'rate', 'sort', 'expand', 'options', 'share', 'reply'].includes(cmd)
  )
    return social(cmd, arg);
  switch (cmd) {
    case 'back':
      return back();
    case 'share':
      return downloadArt();
    case 'menu':
      overlay.value = 'menu';
      return;
    case 'annual':
      return open('1-luck-2', false, +arg);
    case 'year':
      S.year = +arg;
      return;
    case 'bound':
      S.bound = +arg;
      back();
      toast('已按' + (S.bound ? '春节' : '立春') + '划分');
      return;
    case 'save':
      toast(toggle(S.saves, S.id) ? '已加入我的收藏' : '已取消收藏');
      return;
    case 'like':
      toggle(S.likes, canon(arg));
      return;
    case 'compose':
      overlay.value = arg;
      input.value = '';
      nextTick(() => field.value?.focus());
  }
}
function submit() {
  const body = input.value.trim();
  if (!body) return;
  const [i] = S.id.split('-');
  if (draft.value) {
    const k = 'draft:' + overlay.value;
    const [, , n, v] = S.id.split('-');
    const prefix =
      overlay.value === '顾问'
        ? ['云禾', '安然'][+v || 0] + ' · ' + ['工作', '关系', '成长', '家庭'][+n || 0]
        : modules[+i] + '提问';
    (S.convos[k] ??= []).unshift(prefix + '｜' + body);
    toast('已保存至「我的收藏」的本机草稿');
  } else if (overlay.value === '话题') {
    reply.value = null;
    publish(body);
  }
  overlay.value = '';
}
const talkMode = computed(() => isTalk(S.id));
const topic = computed(() => (talkMode.value ? lookup(S.id) : null));
const items = computed(() => (topic.value ? getRows(topic.value, S) : []));
const bottom = ref(null),
  reply = ref(null),
  selected = ref(null),
  scrollY = ref(0);
const replyName = computed(() => reply.value?.name || '');
const current = computed(() => (selected.value == null ? null : items.value[selected.value]));
function scrollToRow(idx) {
  nextTick(() => {
    const el = viewport.value?.querySelector('[data-item="' + idx + '"]');
    if (!el) return;
    const box = viewport.value.getBoundingClientRect();
    viewport.value.scrollTop += el.getBoundingClientRect().top - box.top - 62;
  });
}
function social(cmd, arg) {
  const d = topic.value;
  const row = items.value[parseInt(arg)];
  switch (cmd) {
    case 'heart':
      toggle(S.likes, arg);
      return;
    case 'follow':
      toast(toggle(S.following, row.name) ? '已关注 ' + row.name : '已取消关注');
      return;
    case 'rate':
      if (S.ratings[d.key] === +arg) {
        delete S.ratings[d.key];
        toast('已撤销反馈');
      } else {
        S.ratings[d.key] = +arg;
        toast('谢谢你的反馈');
      }
      return;
    case 'sort':
      S.order[d.key] = arg;
      S.keepFocus = false;
      return;
    case 'expand': {
      const [, , , v] = S.id.split('-');
      const isOpen = S.expanded[row.key] ?? (S.keepFocus && S.id.includes('-thread') && (+v || 0) === row.v);
      S.expanded[row.key] = !isOpen;
      if (isOpen) {
        const el = viewport.value.querySelector('[data-item="' + row.v + '"]');
        if (el?.getBoundingClientRect().top < viewport.value.getBoundingClientRect().top) scrollToRow(row.v);
      }
      return;
    }
    case 'options':
      selected.value = row.v;
      overlay.value = 'options';
      return;
    case 'share':
      overlay.value = 'share';
      return;
    case 'reply': {
      const j = arg.split('.')[1];
      reply.value = { v: row.v, name: j != null ? row.replies[j].name : row.name, nested: j != null };
      bottom.value.focus();
      return;
    }
  }
}
function publish(text) {
  const dest = reply.value,
    d = topic.value;
  if (dest) {
    const row = items.value[dest.v];
    (S.messages[row.key] ??= []).push((dest.nested ? '回复 ' + dest.name + ' · ' : '') + text);
    S.expanded[row.key] = true;
    reply.value = null;
    nextTick(() => {
      const a = viewport.value.querySelector('[data-item="' + row.v + '"]');
      if (a)
        viewport.value.scrollTop +=
          a.getBoundingClientRect().bottom - viewport.value.getBoundingClientRect().bottom + 4;
    });
    toast('回复已保存在本机');
  } else {
    const idx = items.value.length;
    (S.messages[d.key] ??= []).push(text);
    S.order[d.key] = 'new';
    S.keepFocus = false;
    scrollToRow(idx);
    toast('评论已保存在本机');
  }
}
async function copyNote(value) {
  let copied = false;
  try {
    await navigator.clipboard.writeText(value);
    copied = true;
  } catch {
    const field = document.createElement('textarea');
    field.value = value;
    field.style.cssText = 'position:fixed;left:0;top:0;opacity:0';
    document.body.appendChild(field);
    field.select();
    try {
      copied = document.execCommand('copy');
    } catch {}
    field.remove();
  }
  if (copied) {
    overlay.value = '';
    toast('已复制');
  } else {
    input.value = value;
    overlay.value = 'manual';
  }
}
function downloadArt() {
  const out = screen(assets, roots, { ...S, live: false }).replace(/<rect data-go=[^>]+\/>/g, '');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([out], { type: 'image/svg+xml;charset=utf-8' }));
  a.download = 'Rikalm-' + (topic.value?.title || modules[nav.value]) + '.svg';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  overlay.value = '';
}
function onKey(e) {
  if (e.key === 'Escape') back();
}
onMounted(() => {
  const link = location.hash.slice(1);
  const found = [...refs.map((r) => r[2]), ...roots.map((_, i) => i + '-home')].find(
    (t) => (t === '2-home' || t === '7-home' || t.startsWith('2-') || t.startsWith('7-')) && (t === link || canon(t) === link),
  );
  jump(found || '2-home');
  window.addEventListener('keydown', onKey);
});
onUnmounted(() => {
  window.removeEventListener('keydown', onKey);
  clearTimeout(timer);
});
</script>

<template>
  <main>
    <aside :class="{ drawer: overlay === 'menu' }">
      <header>
        <svg width="29" height="29" viewBox="0 0 32 32">
          <path
            fill="#7455c6"
            d="M14 1C16 11 17 13 28 16C17 18 16 21 14 31C12 21 10 18 0 16C10 13 12 11 14 1Z"
          />
          <path fill="#f4a07a" d="M26 0Q27 5 32 6Q27 7 26 12Q25 7 20 6Q25 5 26 0" /></svg
        ><b>Rikalm</b><small>探索图鉴</small
        ><button v-if="overlay === 'menu'" class="x" aria-label="收起" @click="overlay = ''">×</button>
      </header>
      <button v-if="embedded" class="host-back" @click="exitHost">← 返回社区</button>
      <nav>
        <button
          v-for="i in heads"
          :key="i"
          :class="{ selected: nav === i }"
          @click="
            nav = i;
            if (overlay !== 'menu') jump(i + '-home');
          "
        >
          {{ modules[i] }}
        </button>
      </nav>
      <div class="mark-tools" v-if="areas[nav]">
        <button class="loc" @click="locate(0)">定位标注入口 · {{ areas[nav].length }}</button>
        <button @click="guides = !guides">{{ guides ? '隐藏标注' : '显示标注' }}</button>
      </div>
      <div class="links" :key="nav">
        <template v-if="guides && areas[nav]"
          ><button
            v-for="([, , label], m) in areas[nav]"
            class="loclink"
            :key="'area' + m"
            @click="locate(m)"
          >
            <span>{{ m + 1 }}</span>{{ label.split(' · ')[0] }}<i>⌖</i>
          </button></template
        >
        <button v-for="([, name, id], i) in shortcuts" :key="id" :class="{ on: match(id) }" @click="jump(id)">
          <span v-if="id.endsWith('-home')" class="house">⌂</span><span v-else>{{ folio(id) }}</span
          >{{ name }}<i>›</i>
        </button>
      </div>
      <button
        class="saved"
        :class="{ on: match('0-saved') }"
        @click="
          overlay = '';
          if (!match('0-saved')) open('0-saved');
        "
      >
        <svg width="17" height="18" viewBox="0 0 20 21">
          <path
            d="M4 3Q4 2 5 2H15Q16 2 16 3V18L10 14L4 18Z"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linejoin="round"
          /></svg
        >我的收藏 <small>{{ S.saves.length }}</small>
      </button>
    </aside>
    <section class="stage">
      <div class="phone" :class="{ talk: talkMode }">
        <div
          class="canvas"
          :class="{ marking: guides }"
          ref="viewport"
          :data-page="S.id"
          @scroll.passive="scrollY = $event.target.scrollTop"
          @click="act($event.target.closest('[data-go]')?.dataset.go)"
          @keydown.enter.prevent="act($event.target.closest('[data-go]')?.dataset.go)"
          v-html="page"
        ></div>
        <DiscussionBar
          v-if="talkMode"
          ref="bottom"
          :key="S.id"
          :reply-name="replyName"
          :scroll-top="scrollY"
          @cancel="reply = null"
          @submit="publish"
          @back="back"
          @share="act('share')"
        />
        <div v-if="note" class="toast" role="status">{{ note }}</div>
        <div v-if="overlay" class="veil" :class="{ global: overlay === 'menu' }" @click.self="overlay = ''">
          <div
            v-if="['options', 'share', 'manual'].includes(overlay)"
            class="sheet"
            role="dialog"
            aria-modal="true"
            aria-label="讨论操作"
          >
            <button class="x" @click="overlay = ''" aria-label="关闭">×</button>
            <template v-if="overlay === 'share'">
              <h2>{{ topic.title }}</h2>
              <p>{{ topic.tag }}</p>
              <button class="choice" @click="copyNote([topic.title, topic.tag, topic.reading].join('\n'))">
                复制解读
              </button>
              <button
                class="choice"
                @click="
                  act('save');
                  overlay = '';
                "
              >
                {{ S.saves.includes(S.id) ? '取消收藏' : '收藏当前页面' }}
              </button>
              <button class="choice" @click="act('compose:话题')">发起讨论</button>
              <button class="choice" @click="downloadArt">保存讨论长图（SVG）</button>
            </template>
            <template v-else-if="overlay === 'manual'">
              <h2>长按选择并复制</h2>
              <textarea readonly :value="input" @click="$event.target.select()"></textarea>
            </template>
            <template v-else-if="current">
              <h2>{{ current.name }}</h2>
              <p>{{ current.body }}</p>
              <button class="choice" @click="copyNote(current.body)">复制评论</button>
              <button
                class="choice"
                @click="
                  overlay = '';
                  social('reply', String(current.v));
                "
              >
                回复评论
              </button>
              <button
                v-if="current.uid !== -1"
                class="choice"
                @click="
                  social('follow', current.v);
                  overlay = '';
                "
              >
                {{ S.following.includes(current.name) ? '取消关注' : '关注作者' }}
              </button>
            </template>
          </div>
          <form v-else-if="overlay !== 'menu'" @submit.prevent="submit">
            <button type="button" class="x" aria-label="关闭" @click="overlay = ''">×</button>
            <h2>{{ label }}</h2>
            <p v-if="draft">
              问题会保存在「我的收藏」内。当前为本机演示，暂不发送给{{ overlay === 'AI' ? ' AI' : '顾问' }}。
            </p>
            <p v-else>这条{{ overlay }}仅在你的设备上可见。</p>
            <textarea
              ref="field"
              maxlength="120"
              v-model="input"
              :placeholder="draft ? '你想了解什么？' : '写下你的想法…'"
            ></textarea>
            <div class="count">{{ input.length }} / 120</div>
            <button class="confirm" :disabled="!input.trim()">{{ draft ? '保存草稿' : '发布到本机' }}</button>
          </form>
        </div>
      </div>
    </section>
  </main>
</template>
<style>
* {
  box-sizing: border-box;
}
:root {
  color: #30283b;
  font:
    14px 'PingFang SC',
    'Microsoft YaHei',
    'Noto Sans CJK SC',
    sans-serif;
  --accent: #7655c6;
}
body {
  overscroll-behavior: none;
}
button,
textarea {
  color: inherit;
  font: inherit;
}
button {
  border: none;
  background: none;
  padding: 0;
  cursor: pointer;
  transition: background 0.16s;
}
button:focus-visible,
.canvas [data-go]:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: -3px;
}
main {
  display: flex;
  height: 100vh;
  height: 100dvh;
  background:
    radial-gradient(ellipse at 100% 97%, #ffefe7, transparent 52%),
    radial-gradient(ellipse at 17% 10%, #eae5f9, transparent 62%), #f7f7fc;
  overflow: hidden;
}
aside {
  display: flex;
  flex-flow: column;
  width: 282px;
  padding: 30px 17px 18px;
  background: #fff;
  z-index: 5;
  border-right: 1px solid #f2eff5;
}
header {
  display: flex;
  align-items: center;
  padding: 0 6px;
  gap: 7px;
  margin: 0 0 25px;
}
b {
  font-family: Arial, sans-serif;
  font-size: 25px;
  letter-spacing: -1.2px;
}
small {
  font-size: 12px;
  color: #8b8497;
  margin-left: 6px;
  letter-spacing: 0.5px;
}
.guides {
  display: none;
}
.marking .guides {
  display: inline;
}
.mark-tools {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 5px 12px;
  font-size: 12px;
}
.mark-tools button {
  color: #7a678e;
  font-size: 12px;
  padding: 7px 4px;
}
.mark-tools .loc {
  font-weight: 600;
  background: #f1ebff;
  border-radius: 12px;
  padding: 9px 11px;
  color: #6746aa;
}
.links button.loclink {
  color: #7148b8;
  background: #faf8ff;
}
nav {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1px;
  padding: 4px;
  background: #f6f4f9;
  border-radius: 16px;
  margin-bottom: 16px;
}
nav button {
  flex: 1;
  padding: 9px 0;
  border-radius: 12px;
  color: #70657d;
  font-size: 13px;
  white-space: nowrap;
}
nav .selected {
  background: white;
  box-shadow: 0 2px 6px #41276412;
  color: #342845;
  font-weight: bold;
}
.links {
  overflow: auto;
  min-height: 0;
  flex: 1;
  scrollbar-width: thin;
  scrollbar-color: #ddd7ea transparent;
}
.links button,
.saved {
  display: flex;
  width: 100%;
  height: 44px;
  align-items: center;
  gap: 15px;
  border-radius: 13px;
  margin-bottom: 3px;
  padding: 0 15px;
  color: #493e55;
  text-align: left;
}
.links span {
  color: #a39bb1;
  font-size: 12px;
  font-family: Arial, sans-serif;
  width: 23px;
}
.links .house {
  font-size: 20px;
  margin-top: -4px;
}
i {
  margin-left: auto;
  font-style: normal;
  font-size: 20px;
  font-family: Arial;
  color: #bfb8cb;
}
.links button:hover,
.saved:hover {
  background: #f8f6fb;
}
aside button.on {
  background: #f1ebff;
  font-weight: 600;
  color: var(--accent);
}
.on span,
.on i {
  color: var(--accent);
}
.saved {
  margin: 14px 0 0;
  border-top: 1px solid #f6f5f7;
  flex-shrink: 0;
}
.saved small,
.x {
  margin-left: auto;
}
.stage {
  display: grid;
  position: relative;
  flex: 1;
  place-items: center;
}
.phone {
  position: relative;
  width: clamp(286px, calc((100dvh - 44px) * 0.462085), 390px);
  height: min(calc(100dvh - 44px), 844px);
  overflow: hidden;
  background: white;
  border-radius: 37px;
  box-shadow:
    0 28px 80px #35253c1c,
    0 4px 12px #35253c0d,
    0 0 0 1px #ded8e5;
}
.phone.talk {
  display: flex;
  flex-direction: column;
}
.phone.talk .canvas {
  min-height: 0;
  flex: 1;
}
.phone.talk .toast {
  z-index: 3;
  bottom: 22%;
}
.phone.talk .veil {
  z-index: 4;
}
.sheet {
  width: 100%;
  border-radius: 24px 24px 0 0;
  padding: 22px 20px max(32px, env(safe-area-inset-bottom));
  background: #fffbf4;
  color: #18181b;
  max-height: 95%;
  overflow: auto;
}
.sheet p {
  color: #776757;
  margin: 12px 0 18px;
  overflow-wrap: anywhere;
}
.sheet .choice {
  background: white;
  width: 100%;
  height: 48px;
  margin: 3px auto;
  border-radius: 17px;
  font-size: 15px;
  font-weight: 550;
}
.sheet .choice:hover,
.sheet .choice:focus {
  background: #fff36a;
}
.sheet textarea {
  margin-top: 18px;
}
.phone.talk .canvas [data-go]:active {
  fill: #f4ca2c;
  fill-opacity: 0.18;
}
.canvas {
  overflow: auto;
  height: 100%;
  overscroll-behavior: contain;
  scrollbar-width: none;
  -webkit-tap-highlight-color: transparent;
  overflow-anchor: none;
}
.canvas::-webkit-scrollbar {
  display: none;
}
.canvas > svg {
  display: block;
  width: 100%;
  height: auto;
}
.canvas [data-go] {
  cursor: pointer;
}
.canvas [data-go]:active {
  fill: #7655c6;
  fill-opacity: 0.09;
}
.toast {
  position: absolute;
  bottom: 14%;
  left: 50%;
  transform: translateX(-50%);
  border-radius: 24px;
  background: #322641ed;
  color: white;
  max-width: 94%;
  padding: 11px 18px;
  font-size: 13px;
  white-space: nowrap;
  pointer-events: none;
}
.veil {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: flex-end;
  background: #261d3844;
}
form {
  width: 100%;
  background: white;
  border-radius: 28px 28px 0 0;
  padding: 26px 22px max(32px, env(safe-area-inset-bottom));
  max-height: 100%;
  overflow: auto;
}
h2 {
  margin: 0;
  font-size: 19px;
}
.x {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  font-size: 22px;
  line-height: 1;
  background: #f6f5f8;
  float: right;
}
p,
.count {
  color: #81758f;
  line-height: 1.7;
  font-size: 13px;
}
textarea {
  width: 100%;
  font-size: 16px;
  resize: none;
  height: 112px;
  background: #f8f7fa;
  border-radius: 16px;
  padding: 14px;
  border: none;
  outline-color: #b8a0e7;
}
.count {
  text-align: right;
  font-size: 12px;
  margin: 4px 6px 16px;
}
.confirm {
  font-size: 16px;
  font-weight: 600;
  background: #362742;
  color: white;
  width: 100%;
  border-radius: 26px;
  height: 48px;
}
.confirm:disabled {
  opacity: 0.38;
}
@media (max-width: 739px) {
  main,
  .stage {
    background: #fff;
  }
  .phone {
    width: 100vw;
    height: 100dvh;
    box-shadow: none;
    border-radius: 0;
  }
  aside {
    display: none;
  }
  aside.drawer {
    display: flex;
    position: fixed;
    inset: auto 0 0;
    max-height: 88dvh;
    width: 100%;
    border-radius: 26px 26px 0 0;
    padding: 23px 19px max(24px, env(safe-area-inset-bottom));
  }
}
.mark-tools {
  display: none !important;
}
.saved {
  display: none !important;
}
.top-tab-bar {
  display: flex;
  align-items: center;
  width: 100%;
  height: 100%;
  padding: 2px;
  border: 1px solid rgba(255, 255, 255, 0.95);
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.86);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  box-sizing: border-box;
  font-family: 'PingFang SC', 'Microsoft YaHei', 'Noto Sans CJK SC', sans-serif;
}
.top-tab-btn {
  flex: 1;
  height: 100%;
  min-width: 0;
  padding: 0;
  border-radius: 20px;
  background: transparent;
  color: #3d3649;
  font-size: 15px;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  -webkit-tap-highlight-color: transparent;
}
.top-tab-btn.active {
  background: #fff;
  color: #1f1a2a;
  font-weight: 700;
  box-shadow: 0 2px 8px rgba(53, 37, 60, 0.1);
}
.top-tab-btn:active {
  background: rgba(255, 255, 255, 0.9);
}
.host-back {
  margin: -10px 5px 14px;
  padding: 9px 12px;
  border-radius: 12px;
  background: #f5f0ff;
  color: #6746aa;
  font-size: 13px;
  text-align: left;
}
</style>
