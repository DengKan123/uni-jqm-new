<script setup>
import { ref, computed, nextTick, watch } from 'vue';
import art from './assets/discussionArt.js';
const props = defineProps({ replyName: String, scrollTop: Number });
const emit = defineEmits(['submit', 'cancel', 'back', 'share']);
const draft = ref(''),
  expanded = ref(false),
  field = ref(null),
  on = ref(false);
const items = [
  '😊',
  '😆',
  '🥹',
  '😂',
  '🤔',
  '🥰',
  '🌙',
  '⭐',
  '✨',
  '🌈',
  '🌱',
  '🍊',
  '❤️',
  '👍',
  '🙌',
  '🫶',
];
function focus() {
  expanded.value = false;
  nextTick(() => field.value?.focus({ preventScroll: true }));
}
defineExpose({ focus });
const placeholder = computed(() => (props.replyName ? '回复 ' + props.replyName + '…' : '说说你的感受…'));
watch(draft, async () => {
  await nextTick();
  const el = field.value;
  if (el) {
    el.style.height = '41px';
    el.style.height = Math.min(103, el.scrollHeight) + 'px';
  }
});
function insert(char) {
  const el = field.value;
  if (!el || draft.value.length + char.length > 160) return;
  const s = el.selectionStart,
    e = el.selectionEnd;
  draft.value = draft.value.slice(0, s) + char + draft.value.slice(e);
  nextTick(() => el.setSelectionRange(s + char.length, s + char.length));
}
function send() {
  const msg = draft.value.trim();
  if (!msg) return focus();
  emit('submit', msg);
  draft.value = '';
  expanded.value = false;
  field.value?.blur();
}
function keyboard(e) {
  if (e.isComposing || e.key !== 'Enter' || e.shiftKey) return;
  e.preventDefault();
  send();
}
</script>
<template>
  <div class="talk-ui">
    <div v-if="scrollTop > 100" class="sticky">
      <button aria-label="返回" @click="emit('back')">
        <svg width="24" height="24" v-html="art.back"></svg>
      </button>
      <strong>解读详情</strong>
      <button aria-label="分享与收藏" @click="emit('share')">
        <svg width="24" height="24" v-html="art.share"></svg>
      </button>
    </div>
    <div v-if="replyName || on || expanded || draft" class="hint">
      <span>{{ replyName ? '回复 ' + replyName : '写评论' }} · 仅本机可见</span>
      <span>{{ draft.length }} / 160</span>
      <button v-if="replyName" @click="emit('cancel')" aria-label="取消回复">×</button>
    </div>
    <div class="entry">
      <div class="pill">
        <textarea
          rows="1"
          ref="field"
          v-model="draft"
          :placeholder="placeholder"
          :aria-label="placeholder"
          maxlength="160"
          @keydown="keyboard"
          @focus="on = true"
          @blur="on = false"
        ></textarea>
        <button
          type="button"
          class="face"
          aria-label="表情"
          :aria-expanded="expanded"
          @click="expanded = !expanded"
        >
          <svg width="24" height="24" v-html="art.smile"></svg>
        </button>
      </div>
      <button class="send" @mousedown.prevent @click="send">发送</button>
    </div>
    <div class="emojis" v-if="expanded">
      <button v-for="e of items" :key="e" @click="insert(e)">{{ e }}</button>
    </div>
    <div class="indicator"></div>
  </div>
</template>
<style scoped>
.talk-ui {
  flex: none;
  background: #fff;
  color: #18181b;
  border-top: 1px solid #efeeec;
  padding: 10px 17px max(8px, env(safe-area-inset-bottom));
  font-size: 14px;
}
.sticky {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  padding: 4px 6px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fffbf4;
  border-bottom: 1px solid #f5f2ef;
  z-index: 1;
  font-size: 16px;
}
.sticky button,
.face {
  width: 44px;
  height: 42px;
  display: grid;
  place-items: center;
}
.hint {
  display: flex;
  align-items: center;
  gap: 7px;
  color: #79777d;
  font-size: 12px;
  padding: 0 7px 7px;
}
.hint span:first-child {
  margin-right: auto;
}
.hint button {
  font-size: 21px;
  width: 26px;
  line-height: 21px;
}
.entry {
  display: flex;
  align-items: flex-end;
  gap: 8px;
}
.pill {
  background: #f5f5f5;
  flex: 1;
  display: flex;
  align-items: flex-end;
  border-radius: 22px;
  min-width: 0;
}
.pill textarea {
  font: inherit;
  background: transparent;
  flex: 1;
  padding: 10px 0 10px 17px;
  line-height: 21px;
  height: 41px;
  max-height: 103px;
  resize: none;
  min-width: 0;
  border: none;
  outline: 0;
  color: #1a1a1d;
}
.pill textarea::placeholder {
  color: #8c8b90;
}
.pill:focus-within {
  box-shadow: inset 0 0 0 1px #eee8b5;
}
.face {
  flex: none;
  margin-right: 3px;
}
.send {
  width: 66px;
  height: 41px;
  color: #fff36a;
  background: #18181b;
  font-weight: 600;
  border-radius: 23px;
}
.send:active {
  transform: scale(0.96);
}
.emojis {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  padding: 10px 0;
}
.emojis button {
  font-size: 20px;
  line-height: 36px;
}
.indicator {
  margin: 21px auto 0;
  width: 144px;
  height: 5px;
  border-radius: 8px;
  background: #111;
}
@media (max-height: 630px) {
  .indicator {
    display: none;
  }
  .talk-ui {
    padding-bottom: 9px;
  }
}
</style>
