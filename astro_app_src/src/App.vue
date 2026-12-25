<script setup>
import { ref, reactive, computed, watch, nextTick, onMounted } from 'vue';
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  UserRoundCog,
  CircleHelp,
  SlidersHorizontal,
  Shirt,
  Table2,
  CalendarDays,
  CalendarHeart,
  MessageCircleMore,
  Heart,
  Check,
  RotateCcw,
  X,
  Plus,
  Minus,
  List,
  Maximize2,
  MapPin,
  Clock3,
  ArrowLeftRight,
  Share,
  Download,
  Pencil,
  BookOpen,
  Orbit,
  Star,
  Sun,
  Copy,
} from 'lucide-vue-next';
import Profiles from './Profiles.vue';
import Natal from './Natal.vue';
import Relation from './Relation.vue';
import SkyCalendar from './SkyCalendar.vue';
import { phase, nextReturn } from './analysis';
import Extras from './Extras.vue';
import Wheel from './Wheel.vue';
import Params from './Params.vue';
import Birth from './Birth.vue';
import {
  names,
  icons,
  colors,
  signs,
  zodiac,
  ec,
  elements,
  aspNames,
  aspColor,
  angles,
  houseSystems,
  profile,
  single,
  pair,
  full,
  skins,
  defaults,
  topics,
  houses,
  themes,
  cities,
  intro,
  actions,
  temperament,
} from './model';
import {
  transitWindow,
  calculate,
  D,
  utc,
  iso,
  pretty,
  deg,
  sg,
  house,
  ruler,
  story,
  aspectText,
  position,
  periods,
  yearAge,
  mod,
  daily,
  returnTime,
} from './astro';
import {
  buildAstrologySummary,
  buildAstrologyCacheKey,
  buildAstrologyCacheDate,
  requestAstrologyInterpret,
  readingTextOf,
} from './readingAi.js';
const cache = 'rikalm-charts-v1';
const legacyKeys = {
  profiles: 'rikalm_astro_profiles_v1',
  active: 'rikalm_astro_active_profile_v1',
  partner: 'rikalm_synastry_partner_v1',
};
function readUniLocal(key) {
  let raw = null;
  try {
    raw = localStorage.getItem(key);
  } catch {
    return null;
  }
  if (raw == null) return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed) && 'data' in parsed) return parsed.data;
    return parsed;
  } catch {
    return raw;
  }
}
function readLegacyArchivePayload() {
  const rows = readUniLocal(legacyKeys.profiles);
  if (!Array.isArray(rows) || !rows.length) return null;
  return {
    profiles: rows,
    activeId: readUniLocal(legacyKeys.active) || '',
    partnerId: readUniLocal(legacyKeys.partner) || '',
  };
}
function normalizeLegacyPayload(source) {
  let data = source;
  if (typeof data === 'string') {
    try {
      data = JSON.parse(data);
    } catch {
      return null;
    }
  }
  if (!data) return null;
  let rows = null;
  if (Array.isArray(data)) rows = data;
  else if (Array.isArray(data.profiles)) rows = data.profiles;
  else if (Array.isArray(data.people)) rows = data.people;
  else if (Array.isArray(data.archives)) rows = data.archives;
  if (!Array.isArray(rows) || !rows.length) return null;
  return {
    profiles: rows,
    activeId: data.activeId || data.legacyActiveId || '',
    partnerId: data.partnerId || data.legacyPartnerId || '',
  };
}
function legacyPerson(p, index) {
  if (!p || typeof p !== 'object') return null;
  const name = String(p.name ?? '').trim();
  const date = String(p.birthDate ?? '').trim();
  const time = /^(\d{1,2}):(\d{2})/.exec(String(p.birthTime ?? '').trim());
  if (!name || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !time) return null;
  const year = +date.slice(0, 4);
  if (year < 1900 || year > 2100) return null;
  const dt = date + 'T' + time[1].padStart(2, '0') + ':' + time[2];
  const city = String(p.city ?? '').trim();
  const lat = Number(p.lat);
  const lon = Number(p.lng ?? p.lon);
  if (!city || !isFinite(lat) || !isFinite(lon)) return null;
  const fallback = cities[city] || [];
  const tz = p.tz !== undefined && p.tz !== null && isFinite(+p.tz) ? +p.tz : (fallback[2] ?? 8);
  const sex = p.gender === '男' ? 1 : p.gender === '女' ? 0 : p.sex === 0 ? 0 : 1;
  const relation = index === 0 ? '自己' : index === 1 ? '朋友' : labels.includes(p.relation) ? p.relation : '其他';
  const person = { name, dt, city, lat, lon, tz, sex, relation };
  if (p.id) person.legacyId = String(p.id);
  if (p.avatar) person.avatar = p.avatar;
  return person;
}
function legacyProfileKey(p) {
  return p.legacyId ? 'legacy:' + p.legacyId : [p.name, p.dt, p.city].join('|');
}
function isSamplePerson(p) {
  if (!p) return false;
  return (
    (p.name === '白小新' && p.dt === '1995-01-01T12:00' && p.city === '北京') ||
    (p.name === '李莉' && p.dt === '1996-08-19T16:30' && p.city === '上海')
  );
}
let stored;
try {
  stored = JSON.parse(localStorage.getItem(cache));
} catch {}
const u = reactive(
  stored || {
    people: [profile(), profile('李莉', '1996-08-19T16:30', '上海', 0)],
    a: 0,
    b: 1,
    classic: 0,
    settings: [defaults(false), defaults(true)],
    skin: 1,
    symbol: false,
    comments: {},
    liked: {},
    bookmarks: [],
    drafts: [],
    loc: profile('地点', '2000-01-01T12:00', '上海'),
  },
);
const labels = ['情侣', '家人', '朋友', '合作', '其他'];
u.people.forEach((v, k) => {
  v.relation ||= k === 0 ? '自己' : k === 1 ? '朋友' : '其他';
});
const draft = reactive({ a: u.a, b: u.b, side: 'a' });
const msg = ref('');
let timer;
function toast(t) {
  msg.value = t;
  clearTimeout(timer);
  timer = setTimeout(() => (msg.value = ''), 2300);
}
const remoteSync = { base: '', token: '', ready: false, loading: false, hydrating: false, timer: 0, saving: false, queued: false };
function applyLegacyArchivePayload(source) {
  if (!source || u.legacyProfilesMigrated) return false;
  const packed = normalizeLegacyPayload(source);
  if (!packed) return false;
  const mapped = packed.profiles.map(legacyPerson).filter(Boolean);
  if (!mapped.length) return false;
  const current = Array.isArray(u.people) ? u.people : [];
  const onlySamples = current.length > 0 && current.every(isSamplePerson);
  if (onlySamples) {
    // 新星盘首次打开时只有自带的示例档案：用旧版「星盘档案」完整替换，而不是混进示例里
    const oldA = Math.min(Math.max(0, Number(u.a) || 0), mapped.length - 1);
    const oldB = Math.min(Math.max(0, Number(u.b) || 0), mapped.length - 1);
    const active = mapped.findIndex((p) => p.legacyId && p.legacyId === packed.activeId);
    const partner = mapped.findIndex((p) => p.legacyId && p.legacyId === packed.partnerId);
    u.people = mapped;
    u.a = active >= 0 ? active : oldA;
    u.b = partner >= 0 && partner !== u.a ? partner : oldB !== u.a ? oldB : u.a === 0 ? Math.min(1, mapped.length - 1) : 0;
  } else {
    const known = new Set(current.map(legacyProfileKey));
    mapped.forEach((p) => {
      const k = legacyProfileKey(p);
      if (!known.has(k)) {
        current.push(p);
        known.add(k);
      }
    });
    u.people = current;
    if (!(u.a >= 0 && u.a < current.length)) u.a = 0;
    if (!(u.b >= 0 && u.b < current.length)) u.b = current.length > 1 && u.a === 0 ? 1 : 0;
  }
  u.people.forEach((v, k) => {
    v.relation ||= k === 0 ? '自己' : k === 1 ? '朋友' : '其他';
  });
  u.legacyProfilesMigrated = true;
  return true;
}
function applyPendingLegacy() {
  if (remoteSync.legacy && applyLegacyArchivePayload(remoteSync.legacy)) return true;
  return applyLegacyArchivePayload(readLegacyArchivePayload());
}
function scheduleRemoteSave(delay = 700) {
  if (!remoteSync.token || !remoteSync.ready || remoteSync.hydrating) return;
  clearTimeout(remoteSync.timer);
  remoteSync.timer = setTimeout(pushRemoteState, delay);
}
async function pushRemoteState() {
  if (!remoteSync.token || !remoteSync.ready) return;
  if (remoteSync.saving) {
    remoteSync.queued = true;
    return;
  }
  remoteSync.saving = true;
  try {
    const res = await fetch(remoteSync.base.replace(/\/$/, '') + '/community/astro-state/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + remoteSync.token },
      body: JSON.stringify({ state: u }),
    });
    const json = await res.json();
    if (!res.ok || !json || json.code !== 200) throw new Error('state save failed');
  } catch (e) {
    console.warn('Rikalm 星盘云端同步失败，已保留本机数据', e);
  } finally {
    remoteSync.saving = false;
    if (remoteSync.queued) {
      remoteSync.queued = false;
      scheduleRemoteSave(800);
    }
  }
}
async function pullRemoteState() {
  if (!remoteSync.token || !remoteSync.base) {
    applyPendingLegacy();
    return;
  }
  if (remoteSync.loading) return;
  remoteSync.loading = true;
  try {
    const res = await fetch(remoteSync.base.replace(/\/$/, '') + '/community/astro-state/get', {
      method: 'GET',
      headers: { Authorization: 'Bearer ' + remoteSync.token },
    });
    const json = await res.json();
    if (!res.ok || !json || json.code !== 200) throw new Error('state load failed');
    const state = json.data && json.data.state;
    if (state && typeof state === 'object' && !Array.isArray(state)) {
      remoteSync.hydrating = true;
      Object.assign(u, state);
      await nextTick();
      remoteSync.hydrating = false;
    }
    remoteSync.ready = true;
    if (!state) scheduleRemoteSave(0);
  } catch (e) {
    console.warn('Rikalm 星盘云端同步不可用，继续使用本机数据', e);
  } finally {
    remoteSync.loading = false;
    applyPendingLegacy();
    if (window.parent !== window) window.parent.postMessage({ source: 'rikalm-astro', type: 'initialized' }, '*');
  }
}
watch(u, () => {
  try {
    localStorage.setItem(cache, JSON.stringify(u));
  } catch {
    toast('浏览器未允许本地存储，仅本次有效');
  }
  scheduleRemoteSave();
});
window.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || data.source !== 'rikalm-host') return;
  if (data.type === 'init') {
    const nextBase = data.apiBase || '';
    const nextToken = String(data.token || '').replace(/^\s*Bearer\s+/i, '');
    if (data.legacy) remoteSync.legacy = data.legacy;
    if (nextBase === remoteSync.base && nextToken === remoteSync.token && (remoteSync.ready || remoteSync.loading)) {
      applyPendingLegacy();
      return;
    }
    remoteSync.base = nextBase;
    remoteSync.token = nextToken;
    remoteSync.ready = false;
    pullRemoteState();
  }
});
const bootQuery = new URLSearchParams(window.location.search);
if (bootQuery.get('legacy')) remoteSync.legacy = bootQuery.get('legacy');
if (bootQuery.get('token')) {
  remoteSync.base = bootQuery.get('apiBase') || '';
  remoteSync.token = String(bootQuery.get('token') || '').replace(/^\s*Bearer\s+/i, '');
  pullRemoteState();
}
applyPendingLegacy();
onMounted(() => {
  if (window.parent !== window) window.parent.postMessage({ source: 'rikalm-astro', type: 'ready' }, '*');
});
const A = computed(() => u.people[u.a]),
  B = computed(() => u.people[u.b]),
  c = computed(() => u.settings[u.classic]);
const rel = ref(labels.slice(0, 4).includes(B.value.relation) ? B.value.relation : '朋友');
const startTab = ref(0);
function relation(t) {
  startTab.value = t;
  route('关系周报');
}
function swapPair() {
  [u.a, u.b] = [u.b, u.a];
  resetAiReading();
}
watch(
  () => [u.a, u.b, A.value.relation, B.value.relation],
  () => {
    const v = u.b === 0 ? A.value.relation : B.value.relation;
    if (labels.slice(0, 4).includes(v)) rel.value = v;
  },
);
const key = ref('本命'),
  pairing = computed(() => pair.includes(key.value)),
  birth = ref(false),
  dual = ref(false);
const page = ref('home'),
  modal = ref(''),
  time = ref(Math.floor(Date.now() / 60000) * 60000),
  step = ref('日'),
  at = ref(''),
  section = ref(0),
  openAll = ref([true, true, true, true]),
  sel = ref({}),
  edit = ref({}),
  pending = ref({}),
  who = ref('a'),
  idx = ref(0),
  read = ref(0);
const pairPick = ref(false),
  pairPickTarget = ref('比较盘A'),
  pairPickBirth = ref(false);
const modalTitle = computed(() => (modal.value === '选择档案' && pairPick.value ? '选择合盘档案' : modal.value));
const residence = computed(() => {
  const v = A.value;
  if (!Object.hasOwn(cities, v.live)) return v;
  const [lat, lon, tz] = cities[v.live];
  return { ...v, city: v.live, lat, lon, tz };
});
const loc = computed(() =>
  key.value === '重置' || (['天象', '行运', '月返', '日返'].includes(key.value) && u.custom)
    ? u.loc
    : ['天象', '行运', '月返', '日返'].includes(key.value)
      ? residence.value
      : A.value,
);
const tz = computed(() => loc.value.tz);
const ch = computed(() => calculate(key.value, A.value, B.value, time.value, c.value, dual.value, loc.value));
const i = computed(() => ch.value.i),
  r = computed(() => ch.value.r),
  m = computed(() => ch.value.main);
const prog = computed(() => (i.value >= 3 && i.value <= 6) || (r.value >= 6 && r.value < 14));
const timed = computed(
  () => i.value === 0 || (i.value >= 2 && i.value <= 9) || (r.value >= 6 && r.value < 14),
);
const period = computed(() => periods(A.value, time.value, ch.value.n.day));
const age = computed(() => yearAge(A.value, time.value)),
  prof = computed(() => (age.value < 0 ? 0 : (age.value % 12) + 1));
const fird = computed(() => period.value.find((p) => p.rows.some((x) => x.active)));
const asps = computed(() => ch.value.asp);
const feed = computed(() =>
  i.value === 2
    ? asps.value
        .filter((x) => x.i < 10)
        .slice(0, 5)
        .map((x) => ({ ...x, timing: transitWindow(time.value, x, c.value, ch.value.n, tz.value) }))
    : asps.value.slice(0, 3),
);
const counts = computed(() => {
  let l = m.value.l.slice(0, u.classic ? 7 : 10);
  return [0, 2, 3, 1].map((k) => ({
    k,
    num: l.filter((x) => sg(x) % 4 === k).length,
    pct: Math.round((l.filter((x) => sg(x) % 4 === k).length * 100) / l.length),
  }));
});
const lead = computed(() => counts.value.slice().sort((a, b) => b.num - a.num));
const summary = computed(() => [0, 1, 10].map((id) => position(m.value, id, ch.value.h)).join('\n'));
const daylist = computed(() => {
  let dt = new Date(time.value + (tz.value * D) / 24);
  return Array.from({ length: 7 }, (_, i) => {
    let t = time.value + (i - dt.getUTCDay()) * D;
    return { t, day: +iso(t, tz.value).slice(8, 10) };
  });
});
const today = computed(() => daily(time.value, tz.value, c.value));
const tabs = computed(() => (pairing.value ? pair : single)),
  scroll = ref(),
  bar = ref(),
  guide = ref(),
  scrollAt = ref(0),
  topic = ref('四象分布'),
  text = ref(''),
  ask = ref(''),
  inc = ref(true),
  privacy = ref(false),
  answers = ref(''),
  aiLoading = ref(false),
  aiError = ref(''),
  aiMeta = ref(null),
  busy = ref(false),
  api = window.RikalmServices || {};
let aiRequestSeq = 0;
if (window.parent !== window && !api.back) api.back = () => window.parent.postMessage({ source: 'rikalm-astro', type: 'back' }, '*');
const activeTopic = computed(() => key.value + ' · ' + topic.value);
const comments = computed(() => u.comments[activeTopic.value] || []);
const groups = [
  ['行星', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]],
  ['虚点', [10, 13, 14, 11, 12, 15, 16, 17, 18, 19]],
  ['小行星', [20, 21, 22, 23, 24]],
  ['相位容许度', angles.map((_, i) => i)],
];
const format = (t, z = tz.value) => pretty(t, z);
function topPage() {
  window.scrollTo(0, 0);
}
function align() {
  nextTick(() => {
    let b = bar.value;
    if (!b) return;
    let el = b.querySelector('.sel');
    if (el) b.scrollLeft = el.offsetLeft - (b.clientWidth - el.offsetWidth) / 2;
  });
}
onMounted(align);
function route(s = 'home') {
  if (s !== '关系周报') startTab.value = 0;
  if (s !== '个人报告') reportTab.value = 0;
  if (page.value === 'home') scrollAt.value = window.scrollY;
  page.value = s;
  modal.value = '';
  nextTick(() => {
    window.scrollTo(0, s === 'home' ? scrollAt.value : 0);
    align();
  });
}
function close() {
  if (pairPick.value) {
    pairPick.value = false;
    pairPickBirth.value = false;
  }
  modal.value = '';
}
function goChart(k) {
  key.value = k;
  birth.value = false;
  dual.value = false;
  read.value = 0;
  resetAiReading();
  step.value =
    ['次限', '日返', '日弧', '小限'].includes(k) || k.endsWith('次限')
      ? '年'
      : k === '月返' || k === '法达'
        ? '月'
        : '日';
  reportTab.value = 0;
  startTab.value = 0;
  page.value = 'home';
  close();
  align();
  window.scrollTo(0, 0);
}
function go(k) {
  // 从单人盘进入双人合盘时先选两位档案；已经在合盘里切换盘式则直接切换
  if (pair.includes(k) && !pairing.value) {
    openPairSelection(k);
    return;
  }
  goChart(k);
}
function back() {
  if (modal.value) close();
  else if (page.value !== 'home') route();
  else if (pairing.value) go('本命');
  else if (api.back) api.back();
  else show('星盘导航');
}
function show(s, v) {
  if (s === 'AI 解读') {
    inc.value = true;
    ask.value = '';
  }
  if (v !== undefined) sel.value = v;
  modal.value = s;
}
function help() {
  show('星图介绍');
}
function point(x) {
  show('星体详情', x);
}
function aspect(x) {
  show('相位详情', x);
}
const legacyObjectKeys = ['sun','moon','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto','ascendant','descendant','imumcoeli','midheaven','northnode','southnode','fortune','vertex','eastpoint','lilith','chiron','juno','ceres','vesta','pallas'];
const legacyAspectKeys = ['conjunction','sextile','square','trine','opposition','semisextile','semisquare','', 'sesquiquadrate','', 'quincunx'];
const legacySignKeys = ['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces'];
function legacyNatalItems() {
  const items = [];
  const seen = {};
  function add(category, itemKey, title) {
    if (seen[category + ':' + itemKey]) return;
    seen[category + ':' + itemKey] = true;
    items.push({ category, itemKey, title });
  }
  for (let idx = 0; idx < legacyObjectKeys.length; idx++) {
    const key = legacyObjectKeys[idx], lon = m.value.l[idx];
    if (!Number.isFinite(lon)) continue;
    const signIndex = sg(lon);
    add('sign', key + ':' + legacySignKeys[signIndex], names[idx] + '·' + signs[signIndex]);
    if (!['ascendant', 'midheaven', 'descendant', 'imumcoeli'].includes(key)) {
      const h = house(lon, ch.value.h);
      add('house', key + ':' + h, names[idx] + '·' + h + '宫');
    }
  }
  for (const x of ch.value.asp || []) {
    const aspectKey = legacyAspectKeys[x.k];
    const first = legacyObjectKeys[x.i], second = legacyObjectKeys[x.j];
    if (!aspectKey || !first || !second) continue;
    const ordered = first < second ? [first, second] : [second, first];
    add('aspect', ordered[0] + ':' + ordered[1] + ':' + aspectKey, names[x.i] + ' ' + aspNames[x.k] + ' ' + names[x.j]);
  }
  return items;
}
function legacyCommentContext(topic, extra) {
  const context = extra || (topic === '四象分布' ? { kind: 'elements' } : topic === '月亮' ? { kind: 'moon' } : null);
  if (!context) return null;
  // 旧评论房间中的性格/星座/落宫/相位类型来自旧版本命盘逻辑；其他盘式回退到旧星盘页。
  if (key.value !== '本命') return null;
  if (context.kind === 'elements') {
    // 沿用旧页的主导元素判定：从火、土、风、水顺序比较，同数时取更靠前者。
    const nums = {};
    counts.value.forEach((x) => { nums[x.k] = x.num; });
    let dominant = 0;
    for (const k of [0, 1, 2, 3]) if ((nums[k] || 0) > (nums[dominant] || 0)) dominant = k;
    const typeKey = ['fire', 'earth', 'air', 'water'][dominant];
    const activeCount = (nums[0] || 0) + (nums[2] || 0), passiveCount = (nums[1] || 0) + (nums[3] || 0);
    return {
      dimension: 'element',
      typeKey,
      typeLabel: ['动力型', '物质型', '社交型', '情感型'][dominant],
      signLabel: '',
      summary: '',
      identity: { polarityType: activeCount >= passiveCount ? 'active' : 'passive', elementType: typeKey },
    };
  }
  if (context.kind === 'moon') {
    const h = house(m.l[1], ch.h);
    return {
      dimension: 'house',
      typeKey: 'moon:' + h,
      typeLabel: '月亮·' + h + '宫',
      signLabel: '',
      summary: story(m, 1, ch.h),
      natalItems: legacyNatalItems(),
    };
  }
  if (context.kind === 'point') {
    const key = legacyObjectKeys[context.index];
    if (!key) return null;
    const source = context.w ? ch.inner : m;
    const h = house(source.l[context.index], ch.h);
    return {
      dimension: 'house',
      typeKey: key + ':' + h,
      typeLabel: names[context.index] + '·' + h + '宫',
      signLabel: '',
      summary: story(source, context.index, ch.h),
      natalItems: legacyNatalItems(),
    };
  }
  if (context.kind === 'aspect' && context.aspect) {
    const x = context.aspect;
    const first = legacyObjectKeys[x.i];
    const second = legacyObjectKeys[x.j];
    const aspectKey = legacyAspectKeys[x.k];
    if (!first || !second || !aspectKey) return null;
    const ordered = first < second ? [first, second] : [second, first];
    return {
      dimension: 'aspect',
      typeKey: ordered[0] + ':' + ordered[1] + ':' + aspectKey,
      typeLabel: names[x.i] + ' ' + aspNames[x.k] + ' ' + names[x.j],
      signLabel: '',
      summary: aspectText(x),
      natalItems: legacyNatalItems(),
    };
  }
  return null;
}
function discuss(s, extra = null) {
  if (window.parent !== window) {
    window.parent.postMessage({
      source: 'rikalm-astro',
      type: 'discuss',
      topic: s,
      context: legacyCommentContext(s, extra),
      chartKey: key.value,
      pairing: pairing.value,
    }, '*');
    return;
  }
  topic.value = s;
  text.value = '';
  show('参与讨论');
}
function fullReading(section, value) {
  if (window.parent !== window) {
    window.parent.postMessage({
      source: 'rikalm-astro',
      type: 'full-reading',
      section,
      chartKey: key.value,
      pairing: pairing.value,
    }, '*');
    return;
  }
  if (section === 'elements') route('params');
  else if (section === 'moon') point({ i: 1, w: 0 });
  else if (section === 'aspect' && value) aspect(value);
}
function post() {
  if (!text.value.trim()) return;
  (u.comments[activeTopic.value] ??= []).unshift({ body: text.value.trim(), date: format(Date.now()) });
  text.value = '';
}
function skin() {
  pending.value = { skin: u.skin, symbol: u.symbol };
  show('切换皮肤');
}
function pick(k) {
  pending.value = c.value[k];
  show(k === 'sys' ? '选择宫位制' : '选择黄道制', k);
}
function tune(g, j) {
  pending.value = g === 3 ? c.value.tol[j] : c.value.orb[j];
  show(g === 3 ? '相位容许度' : groups[g][0] + '容许度', { g, j, max: g === 3 ? 12 : 15 });
}
function done() {
  if (typeof sel.value === 'string') c.value[sel.value] = pending.value;
  else {
    let { g, j } = sel.value;
    (g === 3 ? c.value.tol : c.value.orb)[j] = pending.value;
    (g === 3 ? c.value.angles : c.value.on)[j] = true;
  }
  close();
}
function profiles(side = 'a') {
  who.value = side;
  Object.assign(draft, { a: u.a, b: u.b, side });
  show('选择档案');
}
function openPairSelection(target = '比较盘A', withBirth = false) {
  if (!Array.isArray(u.people) || u.people.length < 2) {
    toast('请先添加至少两位档案');
    return;
  }
  pairPick.value = true;
  pairPickTarget.value = target;
  pairPickBirth.value = !!withBirth;
  who.value = 'a';
  Object.assign(draft, { a: u.a, b: u.b, side: 'a' });
  show('选择档案');
}
function confirmProfiles() {
  u.a = draft.a;
  u.b = draft.b;
  resetAiReading();
  if (pairPick.value) {
    const target = pairPickTarget.value || '比较盘A';
    const withBirth = pairPickBirth.value;
    pairPick.value = false;
    pairPickBirth.value = false;
    goChart(target);
    if (withBirth) birth.value = true;
    return;
  }
  close();
}
function choose(j) {
  let other = draft.side === 'a' ? 'b' : 'a';
  if (draft[other] === j) draft[other] = draft[draft.side];
  draft[draft.side] = j;
  if (pairing.value || pairPick.value || page.value === '关系周报') {
    draft.side = other;
    show('选择档案');
  } else confirmProfiles();
}
function editPerson(j) {
  idx.value = j;
  edit.value = { ...(j === -2 ? loc.value : j === -1 ? profile('', '2000-01-01T12:00') : u.people[j]) };
  if (j === -1) edit.value.relation = '朋友';
  show(j === -2 ? '设置地点' : j < 0 ? '添加档案' : '编辑档案');
}
function city(name) {
  let [lat, lon, tz] = cities[name];
  Object.assign(edit.value, { city: name, lat, lon, tz });
}
function save() {
  const x = edit.value;
  if (!x.name.trim() || !x.city.trim() || !x.dt || +x.dt.slice(0, 4) < 1900 || +x.dt.slice(0, 4) > 2100)
    return toast('请填写名称、地点及 1900 至 2100 年的日期');
  if (
    [x.lat, x.lon, x.tz].some((v) => v === '' || !isFinite(+v)) ||
    Math.abs(x.lat) > 66 ||
    Math.abs(x.lon) > 180 ||
    x.tz < -12 ||
    x.tz > 14
  )
    return toast('请核对坐标与时区，纬度需在 ±66° 以内');
  if (idx.value === -2) {
    u.loc = { ...x };
    if (i.value !== 10) u.custom = true;
    close();
    return;
  }
  let j = idx.value === -1 ? u.people.length : idx.value;
  u.people[j] = { ...x, relation: j === 0 ? '自己' : labels.includes(x.relation) ? x.relation : '其他' };
  resetAiReading();
  if (idx.value === -1) choose(j);
  else show('选择档案');
}
function remove() {
  let j = idx.value;
  if (j === 0 || u.people.length < 3) return toast('请保留本人及一份合盘档案');
  u.people.splice(j, 1);
  u.a = u.a > j ? u.a - 1 : u.a === j ? 0 : u.a;
  u.b = u.b > j ? u.b - 1 : u.b === j ? 0 : u.b;
  if (u.a === u.b) u.b = u.a ? 0 : 1;
  profiles(who.value);
}
function setTime(t) {
  if (!Number.isFinite(t) || t < Date.UTC(1899, 11, 31) || t >= Date.UTC(2101, 0, 1))
    return toast('请选择 1900 至 2100 年的时间');
  time.value = t;
  close();
  resetAiReading();
}
function move(d) {
  if ((i.value === 5 && step.value === '月') || (i.value === 6 && step.value === '年'))
    return setTime(nextReturn(ch.value, d, c.value.sid));
  const s = step.value,
    dt = new Date(time.value + (D * tz.value) / 24);
  if (s === '月' || s === '年') {
    let n = dt.getUTCDate();
    dt.setUTCDate(1);
    dt.setUTCMonth(dt.getUTCMonth() + d * (s === '月' ? 1 : 12));
    dt.setUTCDate(Math.min(n, new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth() + 1, 0)).getUTCDate()));
    setTime(+dt - (D * tz.value) / 24);
  } else setTime(time.value + d * D * { 日: 1, 周: 7, 时: 1 / 24, 分: 1 / 1440 }[s]);
}
function dateSheet() {
  at.value = iso(time.value, tz.value);
  show('选择时间');
}
function documentText() {
  return document.querySelector('main .pad').innerText;
}
function share() {
  if (birth.value) {
    show('生辰摘要');
    return;
  }
  privacy.value = false;
  show('分享星盘');
}
const shareText = computed(() =>
  [
    pairing.value ? key.value : ch.value.name,
    privacy.value ? [A.value.name, pairing.value ? B.value.name : ''].join(' ') : '',
    timed.value ? format(time.value) : '',
    summary.value,
    ...asps.value.slice(0, 3).map((x) => x.txt),
  ]
    .filter(Boolean)
    .join('\n'),
);
async function copy(s) {
  try {
    await navigator.clipboard.writeText(s);
    toast('已复制');
  } catch {
    let ta = document.createElement('textarea');
    ta.value = s;
    document.body.append(ta);
    ta.select();
    let ok = document.execCommand('copy');
    ta.remove();
    toast(ok ? '已复制' : '请长按文本复制');
  }
}
async function exportPNG() {
  const el = document.querySelector('.wheel').cloneNode(true);
  el.setAttribute('width', '1080');
  el.setAttribute('height', '1080');
  let style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  style.textContent = Array.from(document.styleSheets)
    .flatMap((s) =>
      Array.from(s.cssRules)
        .filter((r) => r.type === 5)
        .map((r) => r.cssText),
    )
    .join('\n');
  el.prepend(style);
  const img = new Image(),
    url = URL.createObjectURL(
      new Blob([new XMLSerializer().serializeToString(el)], { type: 'image/svg+xml' }),
    );
  try {
    img.src = url;
    await img.decode();
    let elc = document.createElement('canvas');
    elc.width = 1080;
    elc.height = 1080;
    elc.getContext('2d').drawImage(img, 0, 0);
    let a = document.createElement('a');
    a.href = elc.toDataURL();
    a.download = 'Rikalm-' + key.value + '.png';
    a.click();
    close();
  } catch {
    toast('请在系统浏览器中导出');
  } finally {
    URL.revokeObjectURL(url);
  }
}
const reportTab = ref(0);
function storeRelation(record) {
  const archive = { date: format(Date.now()), owners: [A.value.name, B.value.name], pair: true, ...record };
  u.bookmarks.unshift({ key: record.label, time: time.value, body: record.body, archive });
  u.bookmarks.splice(30);
  show('本机记录');
}
function storeReport(chart) {
  const body = [0, 1, 10].map((id) => position(chart.main, id)).join('\n');
  const detail = chart.asp
    .filter((x) => x.i < 10 && x.j < 10)
    .slice(0, 3)
    .map((x) => x.txt + ' · ' + aspectText(x))
    .join('\n\n');
  const archive = {
    ch: chart,
    cfg: c.value,
    skin: u.skin,
    symbol: u.symbol,
    date: format(Date.now()),
    classic: u.classic,
    owners: [A.value.name],
    detail,
    report: true,
  };
  u.bookmarks.unshift({
    key: '本命报告',
    time: time.value,
    body,
    archive: JSON.parse(JSON.stringify(archive)),
  });
  u.bookmarks.splice(30);
  toast('本命报告已保存在本机');
}
function viewTransit(d) {
  if (!Number.isFinite(d) || d < Date.UTC(1899, 11, 31) || d >= Date.UTC(2101, 0, 1))
    return toast('请选择 1900 至 2100 年的时间');
  setTime(d);
  go('行运');
}
function storeChart() {
  u.bookmarks.unshift({
    key: key.value,
    time: time.value,
    archive: JSON.parse(
      JSON.stringify({
        ch: ch.value,
        cfg: c.value,
        skin: u.skin,
        symbol: u.symbol,
        highlight: i.value === 9 ? prof.value : 0,
        date: format(Date.now()),
        classic: u.classic,
        owners: pairing.value ? [A.value.name, B.value.name] : [A.value.name],
        note: ch.value.note,
        detail: aiText.value,
      }),
    ),
    body: shareText.value,
  });
  u.bookmarks.splice(30);
  toast('已保存本机星盘快照');
  close();
}
function contact() {
  inc.value = true;
  ask.value = '';
  show('咨询师解读');
}
const aiText = computed(() =>
  [
    story(m.value, 0, ch.value.h),
    story(m.value, 1, ch.value.h),
    asps.value.length ? asps.value[0].txt + '。' + aspectText(asps.value[0]) : story(m.value, 10, ch.value.h),
  ].join('\n\n'),
);
const aiSignature = computed(() =>
  JSON.stringify({
    key: key.value,
    time: time.value,
    classic: u.classic,
    cfg: c.value,
    a: A.value,
    b: B.value,
    dual: dual.value,
    loc: loc.value,
    pairing: pairing.value,
  }),
);
function resetAiReading() {
  aiRequestSeq++;
  answers.value = '';
  aiLoading.value = false;
  aiError.value = '';
  aiMeta.value = null;
}
function aiContext() {
  return {
    chart: ch.value,
    key: key.value,
    a: A.value,
    b: B.value,
    time: time.value,
    tz: tz.value,
    classic: u.classic,
    cfg: c.value,
    pairing: pairing.value,
    dual: dual.value,
    loc: loc.value,
  };
}
async function generateAiReading({ question = '', regenerate = false } = {}) {
  const asked = String(question || '').trim();
  const ctx = aiContext();
  const summary =
    buildAstrologySummary(ctx) +
    (asked ? '\n\n用户的具体问题：' + asked + '\n请结合上面的星盘数据，用中文直接回应这个问题。' : '');
  // AI 解读沿用旧版：无提问时走 deep 五主题；用户提问时走 basic 纯文本回答。
  const scene = asked ? 'basic' : 'deep';
  const seq = ++aiRequestSeq;
  const signature = aiSignature.value;
  aiLoading.value = true;
  aiError.value = '';
  aiMeta.value = null;
  try {
    const data = await requestAstrologyInterpret({
      base: remoteSync.base,
      token: remoteSync.token,
      kind: ctx.key,
      title: ctx.chart.name + (ctx.pairing ? '' : ' · ' + ctx.a.name),
      summary,
      scene,
      cacheDate: buildAstrologyCacheDate(ctx),
      cacheKey: buildAstrologyCacheKey(ctx) + (asked ? '\nQ:' + asked : ''),
      regenerate: !!regenerate && scene === 'deep',
    });
    if (seq !== aiRequestSeq || signature !== aiSignature.value) return '';
    const text = readingTextOf(data);
    if (!text) throw new Error('AI 没有返回解读内容，请稍后再试');
    answers.value = text;
    aiMeta.value = data && typeof data === 'object' ? data : null;
    return text;
  } catch (e) {
    if (seq === aiRequestSeq) {
      aiError.value = String((e && (e.message || e.msg)) || 'AI 解读暂时不可用，请稍后再试').slice(0, 160);
    }
    throw e;
  } finally {
    if (seq === aiRequestSeq) aiLoading.value = false;
  }
}
if (typeof api.ai !== 'function') {
  api.ai = async (payload = {}) => {
    const text = await generateAiReading({ question: payload.question || '' });
    if (!text) throw new Error(aiError.value || 'AI 没有返回解读内容，请稍后再试');
    return text;
  };
}
const aiStatusLabel = computed(() =>
  aiLoading.value
    ? 'AI 生成中…'
    : aiError.value
      ? '生成失败'
      : answers.value
        ? aiMeta.value && aiMeta.value.cached
          ? 'AI 生成 · 今日缓存'
          : 'AI 生成'
        : 'AI 解读',
);
function ai() {
  if (page.value === 'home') {
    read.value = 1;
    nextTick(() => scroll.value?.scrollIntoView({ behavior: 'smooth' }));
    if (!answers.value && !aiLoading.value) generateAiReading().catch(() => {});
  } else show('AI 解读');
}
async function submit(k) {
  const payload = {
    question: ask.value.trim(),
    result: inc.value
      ? ch.value.name +
        '\n' +
        summary.value +
        '\n' +
        asps.value
          .slice(0, 4)
          .map((x) => x.txt)
          .join('、')
      : '',
  };
  if (k === 'consult' && !payload.question) return toast('请先写下想问的问题');
  if (!api[k]) {
    u.drafts.unshift({ ...payload, date: format(Date.now()) });
    close();
    return toast('已存至本机咨询草稿，未发送');
  }
  busy.value = true;
  try {
    let res = await api[k](payload);
    if (k === 'ai') answers.value = String(res);
    else {
      close();
      toast('已交给咨询服务');
    }
  } catch (e) {
    toast(String((e && (e.message || e.msg)) || '服务连接失败，请稍后重试').slice(0, 80));
  } finally {
    busy.value = false;
  }
}
const guideNames = [
  '天象盘记录了什么？',
  '同一场天象，为什么感受不同？',
  '换个时间，盘上有什么变化？',
  '先看星体，找到主题',
  '再看宫位，找到生活场景',
  '顺着连线，看星体的关系',
  '看星座，理解表达方式',
  '把四条线索连起来',
];
function scrollGuide(j) {
  section.value = j;
  close();
  nextTick(() =>
    window.scrollTo({
      top:
        guide.value.querySelector('img').offsetTop +
        guide.value.offsetTop +
        ([290, 541, 835, 1090, 1790, 2658, 3160, 3900][j] * guide.value.clientWidth) / 390 -
        65,
      behavior: 'smooth',
    }),
  );
}
const region = computed(() => {
  const hMode = modal.value === '宫位详情',
    idx = sel.value;
  if (!Number.isInteger(idx)) return null;
  const k = hMode ? sg(ch.value.h[idx]) : idx;
  const leader = ruler(k, !!u.classic);
  const list = [ch.value.main, ch.value.inner].flatMap((m, w) =>
    !m
      ? []
      : m.l.flatMap((l, j) =>
          c.value.on[j] && (hMode ? house(l, ch.value.h) === idx + 1 : sg(l) === idx)
            ? [{ w, i: j, title: position(m, j, ch.value.h) }]
            : [],
        ),
  );
  return { hMode, k, leader, list };
});
const explanation = computed(
  () =>
    intro[i.value] ||
    (r.value < 2
      ? '用内圈的宫位观察外圈星体。切换 A / B 可以互换观察视角。'
      : key.value.startsWith('马')
        ? '取时空中点与指定个人出生信息的中点，观察这段关系里一个人的体验。'
        : key.value.startsWith('组合')
          ? '取两人对应星体的黄经中点，观察两个人共同的表达方式。'
          : r.value >= 14
            ? intro[1]
            : '用两人出生时间和地理位置的中点排盘，观察共同经历。'),
);
function changeMode(k) {
  u.classic = k;
  read.value = 0;
}
const selectedMap = computed(() => (sel.value?.w ? ch.value.inner : m.value));
const zoom = ref(1);
function expand() {
  zoom.value = 1;
  show('放大星盘');
}
watch(
  [
    c,
    key,
    () => JSON.stringify(u.settings),
    time,
    () => JSON.stringify(u.people),
    () => u.a,
    () => u.b,
    dual,
    loc,
  ],
  () => resetAiReading(),
);
</script>
<template>
  <header>
    <div class="top">
      <button class="ico" aria-label="返回" @click="back"><ArrowLeft :size="22" /></button>
      <template v-if="page === 'home'">
        <button class="user" :class="{ middle: pairing }" @click="profiles()">
          <span>{{ A.name }}</span><template v-if="pairing"
            >＋<span>{{ B.name }}</span></template
          ><ChevronDown :size="16" />
        </button>
        <button class="ico ml" aria-label="档案管理" @click="profiles(pairing ? 'b' : 'a')">
          <UserRoundCog />
        </button>
        <button class="ico" aria-label="分享" @click="share"><Share /></button>
      </template>
      <template v-else>
        <b class="middle">{{
          page === 'params'
            ? ch.name + '参数'
            : page === 'settings'
              ? ch.name + ' · ' + (u.classic ? '古典' : '现代') + '模式设置'
              : page === 'guide'
                ? '星图介绍'
                : page
        }}</b>
        <button v-if="page === 'settings'" class="ml" @click="show('重置设置')">
          <RotateCcw :size="16" /> 重置
        </button>
        <template v-if="page === 'guide'"
          ><button class="ico ml" aria-label="目录" @click="show('阅读目录')"><List /></button
        ></template>
      </template>
    </div>
    <div v-if="page === 'home' && !birth" class="navrow">
      <button v-if="!pairing" class="pairbtn" @click="go('比较盘A')">合盘</button>
      <nav ref="bar" class="tabs">
        <button v-for="k in tabs" :key="k" :class="{ sel: key === k }" @click="go(k)">{{ k }}</button>
      </nav>
      <button class="ico" aria-label="全部盘型" @click="show('全部盘型')">
        <ChevronDown :size="19" />
      </button>
    </div>
  </header>
  <main v-if="page === 'home'">
    <Birth v-if="birth" :a="A" :b="B" @profile="profiles()" />
    <template v-else>
      <div class="charthead">
        <div class="col">
          <button @click="help">
            <span class="headline-clamp">{{ ch.name }}</span><span v-if="prog" class="tiny"
              >[{{ dual ? '双' : '单' }}盘]</span
            ><CircleHelp color="#afa6b5" :size="15" />
          </button>
          <button v-if="i === 10" class="hint" @click="editPerson(-2)">
            {{ loc.city }} <ChevronRight :size="12" />
          </button>
        </div>
        <div class="modes ml">
          <button
            v-for="(s, j) in ['现代', '古典']"
            @click="changeMode(j)"
            :class="{ chosen: u.classic === j }"
          >
            {{ s }}
          </button>
        </div>
        <button class="ico" aria-label="模式设置" @click="route('settings')">
          <SlidersHorizontal :size="18" />
        </button>
      </div>
      <div class="stage">
        <Wheel
          :ch="ch"
          :cfg="c"
          :skin="u.skin"
          :symbol="u.symbol"
          :highlight="i === 9 ? prof : 0"
          @sign="(v) => show('星座详情', v)"
          @house="(v) => show('宫位详情', v)"
          @pick="point"
          @aspect="aspect"
          @expand="expand"
        />
        <div class="tools">
          <button @click="skin"><Shirt />换肤</button
          ><button class="bare" v-if="prog" @click="dual = !dual">
            <ArrowLeftRight />切换{{ dual ? '单' : '双' }}盘</button
          ><button class="bare" v-else @click="expand" aria-label="放大星盘"><Maximize2 /></button
          ><button @click="route('params')"><Table2 />参数</button>
        </div>
      </div>
      <div class="pad details">
        <div v-if="ch.inner" class="hint center">内圈 · {{ ch.label2 }}　　 外圈 · {{ ch.label }}</div>
        <div class="hint center" v-if="ch.note && i !== 10">{{ ch.note }}</div>
        <div v-if="pairing" class="pair-entry">
          <button @click="relation(0)"><Heart :size="15" /> 缘分总结 <ChevronRight /></button>
          <button @click="relation(1)"><CalendarHeart :size="15" /> 近期关系 <ChevronRight /></button>
        </div>
        <article v-if="timed" class="calendar">
          <div class="row spaced">
            <button class="ico" aria-label="上一期" @click="move(-1)"><ChevronLeft /></button
            ><button class="date" @click="dateSheet"><CalendarDays />{{ format(time) }}</button
            ><button class="step" @click="dateSheet">{{ step }}</button
            ><button aria-label="下一期" class="ico" @click="move(1)"><ChevronRight /></button>
          </div>
          <div class="week">
            <button v-for="(d, k) in daylist" @click="setTime(d.t)" :class="{ now: time === d.t }">
              <span>{{ '日一二三四五六'[k] }}</span>{{ d.day }}
            </button>
          </div>
        </article>
        <article v-if="i === 8 || i === 9" @click="route('params')">
          <h3>{{ i === 8 ? '当前法达' : '年度小限' }}<small>查看时间表 ›</small></h3>
          <span v-if="age < 0">所选日期早于出生日期</span
          ><span v-else-if="i === 8 && fird"
            >{{ names[fird.id] }}主运 · {{ names[fird.rows.find((x) => x.active).id] }}次运</span
          ><span v-else>第 {{ prof }} 宫 · {{ names[ruler((sg(m.l[10]) + prof - 1) % 12, true)] }}主年</span>
        </article>
        <div v-if="i === 2" class="pair-entry">
          <button
            @click="
              reportTab = 1;
              route('个人报告');
            "
          >
            <CalendarDays />每日行运</button
          ><button
            @click="
              reportTab = 2;
              route('个人报告');
            "
          >
            <CalendarHeart />一周行运
          </button>
        </div>
        <button class="consult" @click="contact">
          <span class="shine">✦</span>{{ api.consult ? '专业在线解读星盘' : '咨询师解读星盘' }}
          <ArrowUpRight class="ml" />
        </button>
        <article v-if="i === 0">
          <h3>
            <span class="row"><CalendarHeart class="pink" /> 今日星象</span
            ><button @click="show('星象日历')" class="hint">星象日历 <ChevronRight :size="14" /></button>
          </h3>
          <div class="daily">
            <button v-for="e in today" @click="setTime(e.at)">
              <b class="pink">{{ format(e.at).slice(-5) }}</b>　{{ e.title }}</button
            ><small v-if="!today.length">当天没有符合设置的星象。</small>
          </div>
          <div class="hint">
            {{ loc.city }} · UTC{{ tz >= 0 ? '+' : '' }}{{ tz }}　点选星象可查看对应时刻的星盘。
          </div>
        </article>
        <template v-else>
          <div class="fine">当前内容仅供娱乐与自我探索，不代表价值评判，也不作为现实决策依据。</div>
          <article class="reading" ref="scroll">
            <button :class="{ chosen: read === 0 }" @click="read = 0">{{ i === 1 ? '基础' : key }}解读</button
            ><span></span
            ><button
              @click="
                ai();
                read = 1;
              "
              :class="{ chosen: read === 1 }"
            >
              <span class="pink">✦</span> AI 解读 <span class="arrow">›</span></button
            ><button class="cat" aria-label="星图介绍" @click="help"></button>
          </article>
          <article v-if="read">
            <h3>
              <span>✦ {{ ch.name }} · 综合解读</span><small>{{ aiStatusLabel }}</small>
            </h3>
            <p v-if="aiLoading" class="pre">正在生成 AI 解读，请稍候…</p>
            <template v-else-if="aiError">
              <p class="pre">{{ aiError }}</p>
              <button class="soft" @click="generateAiReading({ regenerate: true }).catch(() => {})">
                重新生成 ↻
              </button>
            </template>
            <template v-else-if="answers">
              <p class="pre">{{ answers }}</p>
              <div class="row ai-actions">
                <button class="soft" @click="show('AI 解读')">向 AI 提问</button>
                <button class="soft" @click="generateAiReading({ regenerate: true }).catch(() => {})">
                  重新生成 ↻
                </button>
              </div>
            </template>
            <template v-else>
              <p class="pre">{{ aiText }}</p>
              <button class="soft" @click="generateAiReading().catch(() => {})">生成 AI 解读</button>
            </template>
          </article>
          <template v-else>
            <article class="trio" v-if="i === 1">
              <button v-for="id in [0, 1, 10]" @click="point({ i: id, w: 0 })">
                <small
                  ><i :style="{ color: colors[id] }">{{ icons[id] }}</i>
                  {{ id === 10 ? '上升' : names[id] }}</small
                ><b>{{ signs[sg(m.l[id])] }}座</b>
              </button>
              <button class="hint" @click="route('个人报告')">个人报告<ChevronRight /></button>
            </article>
            <article v-if="i === 1 || r >= 14 || i === 10">
              <h3>
                <span><span class="pink">✦</span>　四象分布</span
                ><button class="hint" @click="show('四象分布')">查看详情 <ChevronRight :size="14" /></button>
              </h3>
              <div class="dist">
                <span
                  v-for="x in counts"
                  :style="{ width: (x.num / (u.classic ? 7 : 10)) * 100 + '%', backgroundColor: ec[x.k] }"
                ></span>
              </div>
              <div class="legend">
                <span v-for="x in counts"
                  ><strong :style="{ color: ec[x.k] }">●</strong> {{ elements[x.k] }}象
                  <span :style="{ color: ec[x.k] }">{{ x.pct }}%</span></span
                >
              </div>
              <div class="kicker">{{ elements[lead[0].k] }}象 × {{ elements[lead[1].k] }}象</div>
              <h3>{{ themes[lead[0].k] }}</h3>
              <p>
                {{
                  [
                    '有了新点子，你常常会先试一试，再把伙伴拉进来一起做。',
                    '你习惯先把时间、预算和能做的事列出来，让计划有个落脚点。',
                    '遇到新鲜事，你会想找人聊一聊。不同的声音常常帮你把想法理得更清楚。',
                    '你容易先感受到周围的气氛，也愿意为熟悉的人多留一点时间。',
                  ][lead[0].k]
                }}{{
                  [
                    '选一个能马上开始的动作，先试一小步。',
                    '可以把灵感写进明天的日程，让计划慢慢成形。',
                    '和朋友交换一下看法，也许会发现另一条路。',
                    '做决定前，问问自己真正想要的感受。',
                  ][lead[1].k]
                }}
              </p>
              <div class="row tags">
                <em
                  v-for="x in [
                    '# ' + ['行动力', '稳定感', '好奇心', '共情力'][lead[0].k],
                    '# ' + ['勇气', '务实', '交流', '感受'][lead[1].k],
                    '# ' + signs[sg(m.l[0])] + '座',
                  ]"
                  >{{ x }}</em
                >
              </div>
              <div class="foot">
                <b><span class="pink">✦</span>　精选评论</b
                ><button @click="discuss('四象分布', { kind: 'elements' })">
                  全部 {{ 1 + (u.comments[key + ' · 四象分布']?.length || 0) }} <ChevronRight />
                </button>
              </div>
              <div class="example">
                <span class="avatar"></span>
                <div>
                  <b>晚风过境</b><small>　示例</small>
                  <p>我报名学陶艺只花了五分钟，结果选釉色的时候纠结了半小时。你们也会这样吗？</p>
                </div>
              </div>
              <div class="foot no">
                <button @click="discuss('四象分布', { kind: 'elements' })"><MessageCircleMore />参与讨论</button
                ><button @click="fullReading('elements')">完整解读 <ChevronRight /></button>
              </div>
            </article>
            <article v-else-if="!ch.inner || !feed.length">
              <h3>{{ names[1] }}落入第 {{ house(m.l[1], ch.h) }} 宫 <span class="pink">☽</span></h3>
              <b>{{ houses[house(m.l[1], ch.h) - 1] }}</b>
              <p>{{ story(m, 1, ch.h) }}</p>
              <div class="foot">
                <button @click="discuss('月亮', { kind: 'moon' })">参与讨论</button
                ><button @click="fullReading('moon')">完整解读 ›</button>
              </div>
            </article>
            <button v-if="pairing || i === 1" class="soft" @click="pairing ? relation(1) : route('个人报告')">
              {{ pairing ? '查看关系周报' : '个人报告与一周行运' }} <ChevronRight />
            </button>
            <article v-for="(x, j) in feed" class="readingcard">
              <div class="row spaced">
                <span class="hint"
                  >{{ ch.inner ? ch.label + ' ' : '' }}{{ names[x.i] }} {{ aspNames[x.k] }}
                  {{ ch.inner ? ch.label2 + ' ' : '' }}{{ names[x.j] }}</span
                ><span class="planetpair" :style="{ color: j % 2 ? '#8956cc' : '#d3497d' }"
                  >{{ icons[x.i] }}{{ icons[x.j] }}</span
                >
              </div>
              <h3>
                {{
                  [
                    '找到共同的关注点',
                    '给彼此一个回应',
                    '为不同的节奏留点空间',
                    '把默契带到日常',
                    '换个角度听对方说',
                  ][x.k] || '留意细微的变化'
                }}
              </h3>
              <div class="row spaced">
                <em>{{ topics[x.i] }}</em><small v-if="x.timing"
                  >{{ x.timing.range }} ·
                  {{ x.timing.remaining === '持续中' ? '持续中' : '还剩' + x.timing.remaining }}</small
                ><small v-else>偏差 {{ x.e.toFixed(2) }}°</small>
              </div>
              <div class="meter flow" v-if="x.timing && x.timing.pct !== null">
                <span
                  :style="{ width: x.timing.pct + '%', background: j % 2 ? '#b99af4' : '#f891b3' }"
                ></span>
              </div>
              <p>{{ aspectText(x) }}</p>
              <div class="foot">
                <button @click="discuss(x.txt, { kind: 'aspect', aspect: x })"><MessageCircleMore />参与讨论</button
                ><button @click="fullReading('aspect', x)">完整解读 <ChevronRight /></button>
              </div>
            </article> </template
        ></template></div
    ></template>
    <div v-if="pairing" class="bottom">
      <button
        :class="{ chosen: !birth }"
        @click="
          birth = false;
          topPage();
          align();
        "
      >
        <Orbit />星盘合盘</button
      ><button
        :class="{ chosen: birth }"
        @click="
          birth = true;
          topPage();
        "
      >
        <span style="font-size: 22px">☯</span>生辰合盘
      </button>
    </div>
    <div v-if="pairing" style="height: 64px"></div>
  </main>
  <Params
    v-if="page === 'params'"
    :c="c"
    :ch="ch"
    :a="A"
    :period="period"
    :age="age"
    :prof="prof"
    :classic="u.classic"
    @point="point"
    @aspect="aspect"
    @comments="discuss"
    @time="
      (t) => {
        setTime(t);
        route();
      }
    "
    @ai="show('AI 解读')"
    @guide="help"
  />
  <Relation
    v-if="page === '关系周报'"
    :a="A"
    :b="B"
    :cfg="c"
    :time="time"
    :rel="rel"
    :start="startTab"
    @profile="profiles"
    @relation="(v) => (rel = v)"
    @chart="go"
    @swap="swapPair"
    @copy="copy"
    @record="storeRelation"
  />
  <Extras
    v-if="['占星地图', '生时校对', '个人报告'].includes(page)"
    :classic="u.classic"
    :mode="page"
    :start="reportTab"
    :place="u.custom ? u.loc : residence"
    @transit="viewTransit"
    @store="storeReport"
    @records="show('本机记录')"
    @consult="
      go('本命');
      contact();
    "
    :a="A"
    :b="B"
    :cfg="c"
    :time="time"
    @loc="
      (p) => {
        u.loc = p;
        go('重置');
      }
    "
    @correct="
      (v) => {
        route();
        profiles('a');
        editPerson(-1);
        edit = { ...A, name: A.name.slice(0, 7) + '·校对', dt: v };
      }
    "
    @copy="copy"
  />
  <div v-if="page === 'settings'" class="pad settings">
    <article>
      <button class="line" @click="pick('sid')">
        <Orbit /> 黄道制
        <span class="ml">{{ c.sid ? '恒星黄道（印占）' : '回归黄道（西占）' }}</span><ChevronRight />
      </button>
      <button class="line" @click="pick('sys')">
        <Sun /> 宫位制 <span class="ml">{{ houseSystems[c.sys] }}</span><ChevronRight />
      </button>
    </article>
    <article v-for="([title, list], k) in groups">
      <h3>
        {{ title }}<small>已开启 {{ list.filter((j) => (k === 3 ? c.angles : c.on)[j]).length }} 项</small>
      </h3>
      <div class="line" v-for="j in openAll[k] ? list : list.filter((j) => (k === 3 ? c.angles : c.on)[j])">
        <i :style="{ color: k === 3 ? '#767f9f' : colors[j] }">{{ k === 3 ? '⊙' : icons[j] }}</i>
        <button @click="tune(k, j)">{{ k === 3 ? angles[j] + '°' : names[j] }}</button>
        <button
          class="toggle ml"
          role="switch"
          :aria-label="k === 3 ? aspNames[j] : names[j]"
          :aria-checked="(k === 3 ? c.angles : c.on)[j]"
          @click="k === 3 ? (c.angles[j] = !c.angles[j]) : (c.on[j] = !c.on[j])"
        ></button>
        <button class="tune" @click="tune(k, j)">
          {{ (k === 3 ? c.angles : c.on)[j] ? (k === 3 ? c.tol : c.orb)[j].toFixed(1) + '°' : '未启用' }}
          <ChevronRight />
        </button>
      </div>
      <button class="center hint" @click="openAll[k] = !openAll[k]">
        {{ openAll[k] ? '仅看开启' : '显示全部' }}<ChevronUp v-if="openAll[k]" /><ChevronDown v-else />
      </button>
    </article>
  </div>
  <div v-if="page === 'guide'" ref="guide" class="guide">
    <img src="./assets/guide.png" alt="天象盘阅读指南，星体、宫位、相位及星座" /><button
      aria-label="回到天象盘"
      @click="go('天象')"
    ></button>
  </div>
  <div v-if="modal" class="shade" @click.self="close">
    <section role="dialog" aria-modal="true" class="sheet" :key="modal">
      <div class="handle"></div>
      <h2>
        {{ modalTitle }}<button class="ico ml" aria-label="关闭" @click="close"><X :size="18" /></button>
      </h2>
      <template v-if="['全部盘型', '星盘导航'].includes(modal)">
        <h4>个人星盘</h4>
        <div class="grid">
          <button v-for="k in single" :class="{ on: k === key && !birth }" @click="go(k)">{{ k }}</button>
        </div>
        <h4>双人合盘</h4>
        <div class="grid">
          <button v-for="k in pair" :class="{ on: k === key && !birth }" @click="go(k)">{{ k }}</button>
        </div>
        <h4>探索工具</h4>
        <div class="grid">
          <button v-for="k in ['个人报告', '关系周报', '生时校对', '占星地图']" @click="route(k)">
            {{ k }}
          </button>
        </div>
        <button
          class="line"
          @click="openPairSelection('比较盘A', true)"
        >
          <Orbit />生辰合盘<ChevronRight class="ml" />
        </button>
        <button class="line" @click="show('本机记录')">
          <Clock3 />历史报告、收藏与咨询草稿<ChevronRight class="ml" />
        </button>
      </template>
      <template v-else-if="modal === '切换皮肤'">
        <div class="skins">
          <button v-for="(s, j) in skins" @click="pending.skin = j" :class="{ on: pending.skin === j }">
            <div>
              <Wheel :ch="ch" :cfg="c" :skin="j" :symbol="pending.symbol" :focus="j + 1" /><Check
                v-if="pending.skin === j"
              />
            </div>
            {{ s }}
          </button>
        </div>
        <div class="line">
          星体标注
          <div class="segment ml">
            <button
              v-for="(s, j) in ['文字', '符号']"
              @click="pending.symbol = !!j"
              :class="{ chosen: pending.symbol === !!j }"
            >
              {{ s }}
            </button>
          </div>
        </div>
        <button
          class="main"
          @click="
            u.skin = pending.skin;
            u.symbol = pending.symbol;
            close();
          "
        >
          应用皮肤
        </button>
      </template>
      <Profiles
        v-else-if="modal === '选择档案'"
        :draft="draft"
        :u="u"
        :dual="pairing || page === '关系周报' || pairPick"
        @edit="editPerson"
        @confirm="confirmProfiles"
        @copy="copy"
      />
      <template v-else-if="['添加档案', '编辑档案', '设置地点'].includes(modal)">
        <form @submit.prevent="save">
          <template v-if="idx !== -2"
            ><label
              >称呼<input v-model.trim="edit.name" maxlength="10" required placeholder="输入昵称"
            /></label>
            <div v-if="idx !== 0">
              <h4>关系</h4>
              <div class="segment">
                <button
                  type="button"
                  v-for="k in labels"
                  @click="edit.relation = k"
                  :class="{ chosen: edit.relation === k }"
                >
                  {{ k }}
                </button>
              </div>
            </div>
            <label
              >档案标签<input v-model.trim="edit.tags" maxlength="32" placeholder="例如 大学同学、摄影"
            /></label>
            <label
              >出生日期与当地时间<input
                v-model="edit.dt"
                type="datetime-local"
                min="1900-01-01T00:00"
                max="2100-12-31T23:59"
                required
            /></label>
            <div class="line">
              生辰大运排法
              <div class="segment ml">
                <button
                  type="button"
                  v-for="(s, j) in ['女', '男']"
                  :class="{ chosen: edit.sex === j }"
                  @click="edit.sex = j"
                >
                  {{ s }}
                </button>
              </div>
            </div></template
          >
          <label
            >{{ idx === -2 ? '地点' : '出生地'
            }}<input v-model.trim="edit.city" maxlength="14" placeholder="自定义城市请同时填写坐标" required
          /></label>
          <div class="citylist">
            <button type="button" @click="city(k)" v-for="(_, k) in cities" :class="{ on: edit.city === k }">
              {{ k }}
            </button>
          </div>
          <div class="row fields">
            <label v-for="(s, k) in { lat: '纬度', lon: '经度', tz: 'UTC 时差' }"
              >{{ s }}<input type="number" step="any" v-model.number="edit[k]" required
            /></label>
          </div>
          <p class="hint">
            北纬、东经为正数。海外及夏令时请核对当时的 UTC 时差。只使用上面填写的坐标和时差计算。
          </p>
          <label v-if="idx !== -2"
            >现居地<select v-model="edit.live">
              <option :value="undefined">跟随出生地</option>
              <option v-for="(_, name) in cities" :value="name">{{ name }}</option>
            </select>
            <small>天象、行运与返照默认用现居地，本命仍用出生地。手动设定的观测地点优先。</small></label
          >
          <button type="submit" class="main">保存</button
          ><button
            class="center pink"
            type="button"
            v-if="idx > 0 && u.people.length > 2"
            @click="show('删除档案')"
          >
            删除档案</button
          ><button
            class="center"
            type="button"
            v-if="idx === -2 && i !== 10"
            @click="
              u.custom = false;
              close();
            "
          >
            跟随当前档案地点
          </button>
        </form></template
      >
      <template v-else-if="modal === '删除档案'"
        ><p>要从本机删除「{{ edit.name }}」吗？</p>
        <button class="main" @click="remove">确认删除</button></template
      >
      <template v-else-if="modal === '选择时间'">
        <label
          >当地日期与时间 · UTC{{ tz >= 0 ? '+' : '' }}{{ tz
          }}<input type="datetime-local" v-model="at" min="1900-01-01T00:00" max="2100-12-31T23:59"
        /></label>
        <button v-if="[0, 2, 5, 6].includes(i)" class="line" @click="editPerson(-2)">
          <MapPin /> {{ loc.city }}<ChevronRight class="ml" />
        </button>
        <h4>切换步长</h4>
        <div class="segment">
          <button
            v-for="s in ['分', '时', '日', '周', '月', '年']"
            @click="step = s"
            :class="{ chosen: step === s }"
          >
            {{ s }}
          </button>
        </div>
        <button class="main" @click="setTime(Date.parse(at + 'Z') - (tz * D) / 24)">确定</button
        ><button class="center pink" @click="setTime(Math.floor(Date.now() / 60000) * 60000)">
          回到现在
        </button></template
      >
      <SkyCalendar v-else-if="modal === '星象日历'" :time="time" :tz="tz" :cfg="c" @go="setTime" />
      <template v-else-if="modal === '选择宫位制' || modal === '选择黄道制'">
        <template
          v-for="(s, j) in sel === 'sys'
            ? houseSystems
            : { 0: '回归黄道（西占）', 1: '恒星黄道（印占）· Lahiri' }"
          ><button
            v-for="v in [sel === 'sys' ? j : !!Number(j)]"
            class="option"
            :class="{ on: pending === v }"
            @click="pending = v"
          >
            {{ s }} <span class="radio ml"><Check v-if="pending === v" /></span></button
        ></template>
        <button class="main" @click="done">完成</button></template
      >
      <template v-else-if="modal.endsWith('容许度')">
        <div class="center">
          {{ sel.g === 3 ? aspNames[sel.j] + '相 ' + angles[sel.j] + '°' : names[sel.j] }}
        </div>
        <div class="row spaced range">
          <button :disabled="pending === 0" @click="pending -= 0.5"><Minus /></button
          >{{ pending.toFixed(1) }}°<button :disabled="pending === sel.max" @click="pending += 0.5">
            <Plus />
          </button>
        </div>
        <div class="grid five">
          <button
            v-for="v in Array.from(
              { length: 5 },
              (_, k) => Math.min(Math.max(0, pending - 1), sel.max - 2) + k * 0.5,
            )"
            @click="pending = v"
            :class="{ on: v === pending }"
          >
            {{ v.toFixed(1) }}°
          </button>
        </div>
        <input type="range" min="0" :max="sel.max" step=".5" v-model.number="pending" />
        <div class="row spaced hint">
          <span>0.0°</span>每次调整 0.5°<span>{{ sel.max }}.0°</span>
        </div>
        <button class="main" @click="done">完成</button></template
      >
      <template v-else-if="modal === '重置设置'"
        ><p>将恢复当前模式的黄道、宫位、星体和相位设置。已保存的出生档案会保留。</p>
        <button
          class="main"
          @click="
            u.settings[u.classic] = defaults(u.classic);
            close();
          "
        >
          确认重置
        </button></template
      >
      <template v-else-if="modal === '星图介绍'"
        ><h3>{{ ch.name }}</h3>
        <p>{{ explanation }}</p>
        <p v-if="prog">单盘展示推运或返照的位置，双盘以内圈原盘对照。点击盘面下方的切换按钮即可更改。</p>
        <p class="hint">
          点击星体、宫位数字、星座或相位线看详情，点空白可放大。{{
            c.sid ? '恒星黄道 · Lahiri' : '回归黄道'
          }}
          · {{ houseSystems[c.sys] }}
        </p>
        <button class="main" @click="route('guide')"><BookOpen /> 打开星图阅读指南</button></template
      >
      <template v-else-if="modal === '阅读目录'"
        ><button
          class="option"
          v-for="(s, j) in guideNames"
          :class="{ on: j === section }"
          @click="scrollGuide(j)"
        >
          {{ s }}<ChevronRight class="ml" /></button
      ></template>
      <template v-else-if="['宫位详情', '星座详情'].includes(modal) && region">
        <h3>
          {{ region.hMode ? '第 ' + (sel + 1) + ' 宫 · ' + houses[sel] : signs[sel] + '座'
          }}<small>{{ elements[region.k % 4] }}象 · {{ ['基本', '固定', '变动'][region.k % 3] }}</small>
        </h3>
        <button v-if="region.hMode" class="line" @click="show('星座详情', region.k)">
          宫头　{{ signs[region.k] }}座 {{ deg(ch.h[sel]) }}<ChevronRight class="ml" />
        </button>
        <p>在{{ signs[region.k] }}座的表达中，可以试着{{ temperament[region.k] }}。</p>
        <button class="line" @click="point({ i: region.leader, w: ch.inner ? 1 : 0 })">
          {{ region.hMode ? '宫主星' : '守护星' }} · {{ names[region.leader]
          }}<small class="ml"
            >{{ ch.inner ? '内圈 · ' : '' }}落第 {{ house((ch.inner || m).l[region.leader], ch.h) }} 宫</small
          ><ChevronRight />
        </button>
        <h4>落入此{{ region.hMode ? '宫位' : '星座' }}的星体与虚点</h4>
        <button class="line" v-for="v in region.list" @click="point(v)">
          <small v-if="ch.inner">{{ v.w ? '内' : '外' }}圈</small>{{ v.title }}<ChevronRight class="ml" />
        </button>
        <p v-if="!region.list.length" class="hint">当前开启的星体与虚点没有落入这里。</p>
        <div class="row spaced">
          <button class="soft" @click="sel = (sel + 11) % 12">上一个</button
          ><button class="soft" @click="sel = (sel + 1) % 12">下一个</button>
        </div>
      </template>
      <template v-else-if="modal === '星体详情'">
        <h3>
          <span
            ><i :style="{ color: colors[sel.i] }">{{ icons[sel.i] }}</i>
            {{ position(selectedMap, sel.i, ch.h) }}</span
          ><em v-if="selectedMap.v[sel.i] < 0">逆行</em>
        </h3>
        <small>{{ sel.w ? ch.label2 : ch.label }}　{{ topics[sel.i] }}</small>
        <p>{{ story(selectedMap, sel.i, ch.h) }}</p>
        <div class="row spaced">
          <button class="soft" @click="show('星座详情', sg(selectedMap.l[sel.i]))">
            查看{{ signs[sg(selectedMap.l[sel.i])] }}座
          </button>
          <button class="soft" @click="show('宫位详情', house(selectedMap.l[sel.i], ch.h) - 1)">
            查看第 {{ house(selectedMap.l[sel.i], ch.h) }} 宫
          </button>
        </div>
        <button
          class="line"
          v-for="x in asps.filter((x) =>
            ch.inner ? (sel.w ? x.j : x.i) === sel.i : x.i === sel.i || x.j === sel.i,
          )"
          @click="aspect(x)"
        >
          {{ x.txt }} <small class="ml">偏差 {{ x.e.toFixed(2) }}°</small><ChevronRight /></button
        ><button class="main" @click="discuss(names[sel.i], { kind: 'point', index: sel.i, w: sel.w || 0 })">参与讨论</button></template
      >
      <template v-else-if="modal === '相位详情'"
        ><h3>
          {{ sel.txt }}<small>{{ phase(ch, sel) }} {{ sel.ang }}° · 偏差 {{ sel.e.toFixed(2) }}°</small>
        </h3>
        <p>{{ aspectText(sel) }}</p>
        <button class="line" v-for="(v, j) in [sel.i, sel.j]" @click="point({ i: v, w: ch.inner ? j : 0 })">
          {{ position(j && ch.inner ? ch.inner : m, v, ch.h) }}<ChevronRight class="ml" /></button
        ><button class="main" @click="discuss(sel.txt, { kind: 'aspect', aspect: sel })">参与讨论</button></template
      >
      <template v-else-if="modal === '放大星盘'"
        ><div class="zoom">
          <Wheel
            :style="{ width: zoom * 100 + '%' }"
            :ch="ch"
            :cfg="c"
            :skin="u.skin"
            :symbol="u.symbol"
            focus="zoom"
            @sign="(v) => show('星座详情', v)"
            @house="(v) => show('宫位详情', v)"
            @pick="point"
            @aspect="aspect"
          />
        </div>
        <div class="row spaced">
          <small>缩放</small><strong>{{ Math.round(zoom * 100) }}%</strong>
        </div>
        <input type="range" min="1" step=".1" max="3" v-model.number="zoom"
      /></template>
      <template v-else-if="modal === '四象分布'"
        ><div v-for="x in lead">
          <h4 :style="{ color: ec[x.k] }">{{ elements[x.k] }}象 · {{ x.pct }}%</h4>
          <p>
            {{
              m.l
                .slice(0, u.classic ? 7 : 10)
                .flatMap((l, j) => (sg(l) % 4 === x.k ? [names[j] + ' · ' + signs[sg(l)]] : []))
                .join('　') || '没有行星落在这一元素'
            }}
          </p>
        </div>
        <small>按{{ u.classic ? '传统七曜' : '十颗行星' }}等权计数，显示开关不影响统计。</small></template
      >
      <template v-else-if="modal === '参与讨论'"
        ><h4>{{ activeTopic }}</h4>
        <small>本机讨论演示，仅自己可见。</small>
        <div v-if="topic === '四象分布'" class="example">
          <span class="avatar"></span>
          <div>
            <b>晚风过境 · 示例</b>
            <p>我报名学陶艺只花了五分钟，结果选釉色的时候纠结了半小时。你们也会这样吗？</p>
            <button @click="u.liked[activeTopic] = !u.liked[activeTopic]">
              <Heart :size="16" :fill="u.liked[activeTopic] ? '#f783a6' : 'none'" />
              {{ +!!u.liked[activeTopic] }}
            </button>
          </div>
        </div>
        <div v-for="(x, j) in comments" class="comment">
          <small>我　{{ x.date }}</small>
          <p>{{ x.body }}</p>
          <button @click="comments.splice(j, 1)">删除</button>
        </div>
        <textarea rows="3" v-model="text" maxlength="300" placeholder="说说你对这个位置的感受"></textarea
        ><button class="main" :disabled="!text.trim()" @click="post">保存评论</button></template
      >
      <template v-else-if="modal === '生辰摘要'"
        ><p>仅复制当前生辰页面可见的文字，包含档案称呼和出生时间，请确认分享范围。</p>
        <button class="main" @click="copy(documentText())">复制页面文字</button></template
      >
      <template v-else-if="modal === '分享星盘'"
        ><p class="pre">{{ shareText }}</p>
        <label class="row"><input type="checkbox" v-model="privacy" /> 文本包含档案称呼</label>
        <button class="line" @click="copy(shareText)"><Copy />复制解读摘要</button
        ><button v-if="!birth" class="line" @click="exportPNG"><Download />保存高清盘面 PNG</button
        ><button class="line" @click="storeChart"><Star />收藏本次星盘与解读</button
        ><small>收藏会将盘面、档案称呼和解读保存在本机。</small
        ><button class="line" @click="show('本机记录')"><Clock3 />本机记录</button></template
      >
      <template v-else-if="modal === '收藏快照'">
        <div v-if="sel.archive.pair">
          <h3>
            {{ sel.archive.label }}<small>{{ sel.archive.date }}</small>
          </h3>
          <b class="pink">{{ sel.archive.owners.join(' × ') }} · 互动指数 {{ sel.archive.score ?? '—' }}</b>
          <p class="pre">{{ sel.body }}</p>
          <p class="hint" v-if="sel.archive.day">{{ sel.archive.day }} 所在周</p>
          <details v-for="row in sel.archive.rows" class="comment">
            <summary>{{ row.header }}</summary>
            <p>{{ row.detail }}</p>
            <small v-for="line in row.list" style="display: block">{{ line }}</small>
          </details>
          <button class="main" @click="show('本机记录')">返回收藏</button>
        </div>
        <template v-else
          ><div v-for="v in [sel.archive]">
            <h3>
              {{ v.ch.name }} <small>{{ v.classic ? '古典' : '现代' }} · {{ houseSystems[v.cfg.sys] }}</small>
            </h3>
            <small
              >{{ v.owners.join(' × ') }}　{{ v.cfg.sid ? '恒星' : '回归' }}黄道 · 收藏于 {{ v.date }}</small
            >
            <Wheel
              :ch="v.ch"
              :cfg="v.cfg"
              :skin="v.skin"
              :symbol="v.symbol"
              :highlight="v.highlight"
              class="frozen"
              focus="saved"
            />
            <p class="pre">{{ sel.body }}</p>
            <small v-if="v.note">{{ v.note }}</small>
            <Natal v-if="v.report" :ch="v.ch" :classic="v.classic" />
            <p class="pre">{{ v.detail }}</p>
            <details>
              <summary>全部星体位置</summary>
              <div v-for="body in [v.ch.main, v.ch.inner].filter(Boolean)">
                <h4>{{ body === v.ch.main ? v.ch.label : v.ch.label2 }}</h4>
                <div class="line" v-for="(_, j) in names">{{ position(body, j, v.ch.h) }}</div>
              </div>
            </details>
            <button class="main" @click="show('本机记录')">返回收藏</button>
          </div></template
        ></template
      >
      <template v-else-if="modal === '本机记录'"
        ><h4>收藏</h4>
        <small>仅在本机保存最近 30 条。修改或删除档案不会改动快照。</small>
        <small v-if="!u.bookmarks.length">还没有收藏的报告或星盘</small>
        <div class="comment" v-for="(v, j) in u.bookmarks">
          <small v-if="v.archive"
            >{{ v.key }} · {{ v.archive.owners.join(' × ') }} · {{ v.archive.date }}</small
          >
          <p class="pre">{{ v.archive?.pair ? v.body.split('\n').slice(0, 2).join('\n') : v.body }}</p>
          <div class="row spaced">
            <button class="pink" v-if="v.archive" @click="show('收藏快照', v)">查看快照</button>
            <button @click="copy(v.body)">复制</button><button @click="u.bookmarks.splice(j, 1)">删除</button>
          </div>
        </div>
        <h4>咨询草稿</h4>
        <small v-if="!u.drafts.length">还没有本地草稿</small>
        <div class="comment" v-for="(v, j) in u.drafts">
          <small>{{ v.date }}</small>
          <p class="pre">{{ v.question }}<br />{{ v.result }}</p>
          <div class="row spaced">
            <button @click="copy(v.question + '\n' + v.result)">复制</button
            ><button @click="u.drafts.splice(j, 1)">删除</button>
          </div>
        </div></template
      >
      <template v-else-if="modal === 'AI 解读' || modal === '咨询师解读'">
        <template v-if="modal === 'AI 解读'"
          ><small>{{ aiStatusLabel }}</small>
          <p v-if="aiLoading" class="pre">正在生成 AI 解读，请稍候…</p>
          <p v-else class="pre">{{ answers || aiError || aiText }}</p></template
        >
        <p v-else-if="!api.consult" class="hint">
          当前未连接真人咨询师。可以先编辑问题，复制或保存到本机，稍后再使用。
        </p>
        <template v-if="modal === '咨询师解读' || api.ai">
          <textarea v-model="ask" rows="3" maxlength="500" placeholder="写下你想了解的问题"></textarea
          ><label class="row"
            ><input type="checkbox" v-model="inc" /> 附上盘型、星体位置和相位</label
          ></template
        >
        <p v-if="inc || (!api.ai && modal === 'AI 解读')" class="pre excerpt">
          {{ ch.name }}<br />{{ summary }}<br />{{
            asps
              .slice(0, 4)
              .map((x) => x.txt)
              .join('、')
          }}
        </p>
        <template v-if="modal === '咨询师解读'"
          ><button
            v-if="!api.consult"
            class="soft"
            @click="
              copy(
                ask +
                  (inc
                    ? '\n' +
                      ch.name +
                      '\n' +
                      summary +
                      '\n' +
                      asps
                        .slice(0, 4)
                        .map((x) => x.txt)
                        .join('、')
                    : ''),
              )
            "
          >
            复制咨询内容</button
          ><button class="main" :disabled="busy" @click="submit('consult')">
            {{ api.consult ? '提交咨询' : '保存咨询草稿' }}
          </button></template
        >
        <button v-else-if="api.ai" class="main" :disabled="busy || aiLoading" @click="submit('ai')">
          {{ busy || aiLoading ? '正在解读…' : '生成 AI 解读' }}</button><button v-else class="main" @click="close">
          返回星盘
        </button>
      </template>
    </section>
  </div>
  <div v-if="msg" class="toast">{{ msg }}</div>
</template>
