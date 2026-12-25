<script setup>
import {
  computed,
  defineComponent,
  h,
  ref,
  watch,
  nextTick,
  onMounted,
  onBeforeUnmount,
} from "vue";

// 保持原生标签，避免被 uni-app 模板编译器替换为内置组件而破坏 DOM 尺寸与弹窗 API。
const nativeElement = (tag) =>
  defineComponent({
    inheritAttrs: false,
    setup(_, { attrs, slots }) {
      return () => h(tag, attrs, slots.default?.());
    },
  });
const NativeButton = nativeElement("button");
const NativeLabel = nativeElement("label");
const NativeTextarea = nativeElement("textarea");
import blue from "./assets/blue.jpg";
import rose from "./assets/rose.jpg";
import six from "./assets/six.jpg";
import eight from "./assets/eight.jpg";
import temperance from "./assets/temperance.jpg";
const props = defineProps({
  ai: Function,
  consult: Function,
  create: Function,
  history: Function,
  detail: Function,
  clearHistory: Function,
});
const emit = defineEmits(["back", "draw", "error"]);
const backs = [blue, rose],
  faces = [six, eight, temperance],
  names = ["宝剑六", "宝剑八", "节制"],
  roles = ["现状", "阻碍", "建议"],
  nums = ["一", "二", "三"];
const readings = [
  [
    "你正从一段动荡中慢慢走出来。给自己一点时间，适应新的节奏。",
    "旧习惯可能让你对改变有些迟疑。想想自己最舍不得放下的是什么。",
    "先为过渡留出空间。列出需要收尾的事情，从最轻松的一件开始。",
  ],
  [
    "你可能感觉选择有限。把已经确认的事实和自己的猜测分开写下来。",
    "你可能把担心当成了事实。试着写下哪些变化已经确定，哪些还只是猜测。",
    "找出一个能亲自核实的疑问。先问清楚，再决定下一步怎么走。",
  ],
  [
    "你正在协调不同的需求。留意哪些安排让你感到从容，哪些让你疲惫。",
    "你可能太想兼顾所有人的期待，反而忽略了自己的节奏。",
    "先做一个小调整，试行一周，记录自己的感受，再决定要不要继续。",
  ],
];
const pool = [
  [
    "这段关系里，我忽略了什么？",
    "我该如何表达自己的需要？",
    "最近的分歧让我看到了什么？",
    "我该如何与对方重建信任？",
    "我需要守住哪些关系边界？",
  ],
  [
    "我该如何面对最近的工作变化？",
    "现阶段我最值得投入的事是什么？",
    "有哪些机会值得我主动争取？",
    "我该如何看待眼前的选择？",
    "我可以怎样突破学习瓶颈？",
  ],
  [
    "我现在最需要照顾的感受是什么？",
    "什么能帮我找回生活的节奏？",
    "我该放下哪些不必要的担心？",
    "今天我可以为自己做点什么？",
    "什么让我迟迟不敢迈出第一步？",
  ],
];
function offlineSummary(item) {
  const labels = item.cards?.length
    ? item.cards.map((c) => c.name)
    : (item.order || []).map((n) => names[n]);
  const q = item.q || "";
  const steps = /工作|事业|职场|同事|项目|职业/.test(q)
    ? "把手头的任务分成需要交接和继续负责两类，今天先确认一项交接。"
    : /关系|爱|感情|对方|朋友|伴侣|复合/.test(q)
      ? "把对对方意图的猜测换成一句提问，找个合适的时机听听对方怎么说。"
      : "把纸分成两栏，左边写已经确认的事实，右边写还需要核实的猜想，再挑一件可调整的小事行动。";
  return (
    labels.join("、") +
    "共同提示：先分清已经发生的事实和自己的担忧，再从自己可控的一小步开始调整。\n\n今天可以试试\n" +
    steps
  );
}
function rewriteLocal(source) {
  let output;
  let topic = source.replace(/[。？?！!]+$/, "");
  output =
    topic.length < 70
      ? "面对「" + topic + "」这个问题，我能先做些什么，让自己更有把握？"
      : "我可以从哪些可控的细节开始，逐步理清这件事？";
  if (/他会|她会|复合|喜欢我|爱我/.test(topic))
    output = "在这段关系里，我可以从哪些互动看清彼此的需要，并表达自己的期待？";
  if (/辞职|跳槽|换工作/.test(topic))
    output = "在决定是否换工作之前，我需要先厘清哪些职业目标和现实条件？";
  if (/工作变化/.test(topic))
    output = "面对最近的工作变化，我可以先调整哪些安排，帮助自己适应新的节奏？";
  if (/担心|焦虑/.test(topic))
    output = "我现在的担心来自哪些具体的不确定性？我能先做什么来缓解它？";
  return output;
}
// Home and persistent history
const screen = ref("home"),
  theme = ref(0),
  count = ref(3),
  question = ref(""),
  ideas = ref([]),
  input = ref(null),
  records = ref([]),
  current = ref(null),
  step = ref(0),
  review = ref(false);
const creating = ref(false),
  historyLoading = ref(false),
  clearing = ref(false);
const root = ref(),
  modal = ref(),
  sheet = ref(""),
  summary = ref(),
  copied = ref(""),
  panel = ref();
const back = computed(() => backs[theme.value]),
  dark = computed(() => screen.value === "reveal");
const amountText = computed(() => (count.value === 1 ? "一" : "三"));
function read(key) {
  try {
    const a = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(a)) return a;
  } catch {}
  return [];
}
function save(key, x) {
  try {
    localStorage.setItem(key, JSON.stringify(x));
  } catch {}
}
function refresh() {
  const last = read("lastIdeas");
  ideas.value = pool.map((options) => {
    const choices = options.filter(
      (s) =>
        !last.includes(s) && !ideas.value.includes(s) && s !== question.value,
    );
    const list = choices.length ? choices : options;
    return list[Math.floor(Math.random() * list.length)];
  });
  save("lastIdeas", ideas.value);
}
async function loadHistory() {
  if (!props.history || historyLoading.value) return;
  historyLoading.value = true;
  try {
    const list = await props.history();
    if (Array.isArray(list)) records.value = list;
  } catch (err) {
    if (err?.message) emit("error", err.message);
  } finally {
    historyLoading.value = false;
  }
}
function onWindowResize() {
  if (screen.value === "reveal") updateCornerFacets();
}
onMounted(() => {
  refresh();
  loadHistory();
  window.addEventListener("resize", onWindowResize);
});
function inputElement() {
  const target = input.value;
  return target?.$el || target || null;
}
function valid() {
  if (question.value.trim()) return true;
  inputElement()?.focus();
  inputElement()?.setCustomValidity("请先输入问题，或选择一个推荐问题");
  inputElement()?.reportValidity();
  return false;
}
watch(question, () => inputElement()?.setCustomValidity(""));
function open(type) {
  sheet.value = type;
  if (!modal.value.open) modal.value.showModal();
  modal.value.scrollTop = 0;
  if (type === "history") loadHistory();
}
function close() {
  cancelAI();
  modal.value?.close();
  sheet.value = "";
}
function home(clear = false) {
  stopWheel();
  close();
  if (clear) question.value = "";
  screen.value = "home";
  refresh();
}
function applyReading(item) {
  current.value = item;
  theme.value = item.color === 1 ? 1 : 0;
  count.value = item.order.length;
  question.value = item.q;
  screen.value = "result";
  nextTick(() => {
    if (panel.value) panel.value.scrollTop = 0;
  });
}
async function openRecord(r) {
  close();
  applyReading(r);
  if (props.detail && r.id != null) {
    try {
      const full = await props.detail(r.id);
      if (!full || screen.value !== "result" || current.value?.id !== r.id) return;
      if (current.value?.interpretation && !full.interpretation)
        full.interpretation = current.value.interpretation;
      applyReading(full);
    } catch (err) {
      if (err?.message) emit("error", err.message);
    }
  }
}
async function clearRecords() {
  if (clearing.value) return;
  if (!props.clearHistory) {
    records.value = [];
    open("history");
    return;
  }
  clearing.value = true;
  try {
    await props.clearHistory();
  } catch (err) {
    if (err?.message) emit("error", err.message);
  } finally {
    clearing.value = false;
  }
  open("history");
}
function cardAt(i) {
  const item = current.value;
  const card = item?.cards?.[i];
  if (card) return card;
  const n = item?.order?.[i] ?? 0;
  return {
    name: names[n] || "",
    image: faces[n] || faces[0],
    reversed: false,
    meaning: readings[n]?.[i] || "",
  };
}
function role(i) {
  return (
    current.value?.positions?.[i] ||
    (current.value?.order.length === 1 ? "单牌指引" : roles[i])
  );
}
function meaning(i) {
  const item = current.value;
  const aiText = item?.interpretation?.cards?.[i]?.text;
  if (aiText) return aiText;
  const card = cardAt(i);
  if (card?.meaning) return card.meaning;
  const basicText = item?.basicInterpretation?.cards?.[i]?.text;
  if (basicText) return basicText;
  return card.meaning || "";
}
const spread = computed(
  () =>
    current.value?.order.map((_, i) => {
      const c = cardAt(i);
      return (
        role(i) +
        " · " +
        c.name +
        "（" +
        (c.reversed ? "逆位" : "正位") +
        "）"
      );
    }) || [],
);
// Wheel geometry and gesture handling
const wheel = ref(),
  slots = ref(),
  chosen = ref([]),
  angle = ref(0),
  size = ref([0, 0]),
  flying = ref(-1),
  locked = ref(false);
let observer,
  drag,
  raf,
  flight,
  clone,
  delay,
  flipTimer,
  session = 0;
function stopWheel() {
  session++;
  cancelAnimationFrame(raf);
  clearTimeout(delay);
  clearTimeout(flipTimer);
  observer?.disconnect();
  drag = null;
  flight?.cancel();
  clone?.remove();
  locked.value = false;
  flying.value = -1;
}
async function start() {
  if (!valid() || creating.value) return;
  stopWheel();
  let item = null;
  if (props.create) {
    creating.value = true;
    try {
      item = await props.create({
        question: question.value.trim(),
        spreadId: count.value === 1 ? "single" : "three-cards",
        color: theme.value,
      });
    } catch (err) {
      emit("error", err?.message || "抽牌失败，请稍后再试");
    } finally {
      creating.value = false;
    }
    if (!item) return;
  } else {
    item = {
      q: question.value.trim(),
      time: new Date().toLocaleString(),
      order: [0, 1, 2].slice(0, count.value),
      color: theme.value,
    };
  }
  current.value = item;
  chosen.value = [];
  angle.value = 0;
  screen.value = "wheel";
  await nextTick();
  const el = wheel.value;
  if (!el) return;
  const resize = () => (size.value = [el.clientWidth, el.clientHeight]);
  resize();
  observer = new ResizeObserver(resize);
  observer.observe(el);
}
const layout = computed(() => {
  const [w, h] = size.value,
    R = Math.min(w * 0.88, h * 0.49),
    L = R * 0.38;
  return Array.from({ length: 36 }, (_, i) => {
    let a = (i * 10 + angle.value) % 360,
      r = (a * Math.PI) / 180;
    return {
      width: L / 1.71 + "px",
      height: L + "px",
      left: w * 0.99 - (R - L / 2) * Math.cos(r) - L / 3.42 + "px",
      top: h * 0.5 - (R - L / 2) * Math.sin(r) - L / 2 + "px",
      transform: "rotate(" + (a - 90) + "deg)",
      visibility:
        chosen.value.includes(i) || flying.value === i || Math.cos(r) < -0.18
          ? "hidden"
          : "visible",
    };
  });
});
function phase(e) {
  const box = wheel.value.getBoundingClientRect();
  return (
    (Math.atan2(
      box.top + box.height / 2 - e.clientY,
      box.left + box.width * 0.99 - e.clientX,
    ) *
      180) /
    Math.PI
  );
}
function cancelDrag() {
  drag = null;
}
function down(e) {
  if (locked.value || !e.isPrimary || e.button !== 0) return;
  cancelAnimationFrame(raf);
  wheel.value.setPointerCapture(e.pointerId);
  drag = {
    id: e.pointerId,
    i: Number(e.target.closest("button")?.dataset.index ?? -1),
    x: e.clientX,
    y: e.clientY,
    a: phase(e),
    dist: 0,
    v: 0,
    time: e.timeStamp,
  };
}
function move(e) {
  if (!drag || drag.id !== e.pointerId) return;
  const a = phase(e),
    delta = ((a - drag.a + 540) % 360) - 180;
  angle.value += delta;
  drag.dist += Math.abs(delta);
  drag.a = a;
  drag.v = Math.min(
    0.5,
    Math.max(-0.5, delta / Math.max(8, e.timeStamp - drag.time)),
  );
  drag.time = e.timeStamp;
}
function up(e) {
  if (!drag || drag.id !== e.pointerId) return;
  const d = drag;
  drag = null;
  if (d.dist < 2 && Math.hypot(d.x - e.clientX, d.y - e.clientY) < 10) {
    pick(d.i);
    return;
  }
  if (e.timeStamp - d.time > 90) return;
  let prev = performance.now();
  function spin(now) {
    let dt = Math.max(0, Math.min(40, now - prev));
    prev = now;
    angle.value += d.v * dt;
    d.v *= Math.exp(-dt / 175);
    if (Math.abs(d.v) > 0.002) raf = requestAnimationFrame(spin);
  }
  raf = requestAnimationFrame(spin);
}
function scroll(e) {
  if (!locked.value) {
    cancelAnimationFrame(raf);
    angle.value += (e.deltaY || e.deltaX) * 0.08;
  }
}
function undo(i) {
  if (!locked.value) chosen.value.splice(i, 1);
}
async function pick(i) {
  if (!wheel.value || locked.value || i < 0 || chosen.value.includes(i)) return;
  cancelAnimationFrame(raf);
  locked.value = true;
  const token = session,
    b = wheel.value.children[i],
    target = slots.value.children[chosen.value.length];
  const d = target.getBoundingClientRect(),
    r = b.getBoundingClientRect(),
    rect = root.value.getBoundingClientRect();
  const x = r.left + r.width / 2 - rect.left,
    y = r.top + r.height / 2 - rect.top,
    dx = d.left + d.width / 2 - rect.left - x,
    dy = d.top + d.height / 2 - rect.top - y;
  const tilt = ((((angle.value + i * 10 + 450) % 360) + 360) % 360) - 180;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce && b.animate) {
    clone = b.firstElementChild.cloneNode();
    clone.className = "flying";
    clone.style.cssText =
      "position:absolute;z-index:15;pointer-events:none;border:1px solid #f8e8c9;width:" +
      b.offsetWidth +
      "px;height:" +
      b.offsetHeight +
      "px;left:" +
      (x - b.offsetWidth / 2) +
      "px;top:" +
      (y - b.offsetHeight / 2) +
      "px";
    root.value.append(clone);
    flying.value = i;
    const path = Array.from({ length: 61 }, (_, j) => {
      const t = j / 60,
        f = t * t * (3 - 2 * t),
        arc = 4 * f * (1 - f),
        lift = Math.sin(Math.min(1, t * 2.6) * Math.PI);
      const xx =
          dx * f + arc * (dx > 0 ? -1 : 1) * Math.min(58, Math.abs(dy) * 0.21),
        yy = dy * f - arc * 24;
      const z = 1 + 0.13 * lift - (1 - d.width / b.offsetWidth) * f * f;
      return {
        transform:
          "translate(" +
          xx +
          "px," +
          yy +
          "px) rotate(" +
          tilt * (1 - f) +
          "deg) scale(" +
          z +
          ")",
        boxShadow:
          "0 " +
          (3 + arc * 12) +
          "px " +
          (7 + arc * 18) +
          "px #17274355,0 0 " +
          arc * 18 +
          "px #ffe1a3",
      };
    });
    flight = clone.animate(path, { duration: 780, fill: "both" });
    try {
      await flight.finished;
    } catch {
      return;
    }
    if (token !== session) return;
    clone.remove();
    flying.value = -1;
  }
  chosen.value.push(i);
  await nextTick();
  if (token !== session) return;
  if (!reduce)
    target.animate?.(
      [
        { transform: "scale(.95)" },
        { transform: "scale(1.1)", boxShadow: "0 0 12px #e8ad52" },
        { transform: "scale(1)" },
      ],
      { duration: 280 },
    );
  if (chosen.value.length < count.value) {
    locked.value = false;
    return;
  }
  const item = {
    ...current.value,
    color: theme.value,
  };
  current.value = item;
  records.value = [
    item,
    ...records.value.filter((r) => item.id == null || r.id !== item.id),
  ].slice(0, 20);
  delay = setTimeout(
    () => {
      stopWheel();
      reveal(0);
    },
    reduce ? 0 : 500,
  );
  emit("draw", JSON.parse(JSON.stringify(item)));
}
// Reveal effects
const stars = Array.from({ length: 144 }, (_, j) => {
  const a = Math.random() * 6.28,
    x = Math.cos(a) * 46;
  return {
    left: 50 + x + "%",
    top: 50 + Math.sin(a) * 9 - x * 0.32 + Math.random() * 3 + "%",
    fontSize: (j % 39 ? 2 + Math.random() * 5 : 16) + "px",
    animationDelay: -Math.random() * 3 + "s",
    zIndex: -1,
  };
});
let pointer,
  pointerMoved = false;
const innerAngle = ref(0);
const revealCard = ref(null);
const edgeFacets = ref([]);
const cornerFacets = ref([]);
function updateCornerFacets() {
  const el = revealCard.value;
  if (!el || !el.clientWidth) return;
  const w = el.clientWidth,
    h = el.clientHeight,
    rx = w * 0.06,
    ry = h * 0.03,
    segs = 16,
    halfStep = Math.PI / (2 * segs);
  const corners = [
    { cx: rx, cy: ry, a0: Math.PI },
    { cx: w - rx, cy: ry, a0: 1.5 * Math.PI },
    { cx: w - rx, cy: h - ry, a0: 0 },
    { cx: rx, cy: h - ry, a0: 0.5 * Math.PI },
  ];
  const list = [];
  for (const c of corners) {
    for (let k = 0; k < segs; k++) {
      const a1 = c.a0 + k * 2 * halfStep,
        a2 = a1 + 2 * halfStep;
      const x1 = c.cx + rx * Math.cos(a1),
        y1 = c.cy + ry * Math.sin(a1),
        x2 = c.cx + rx * Math.cos(a2),
        y2 = c.cy + ry * Math.sin(a2);
      const width = Math.hypot(x2 - x1, y2 - y1) + 0.5,
        deg = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
      list.push({
        left: ((x1 + x2) / 2).toFixed(3) + "px",
        top: ((y1 + y2) / 2).toFixed(3) + "px",
        width: width.toFixed(3) + "px",
        marginLeft: (-width / 2).toFixed(3) + "px",
        transform: "rotateZ(" + deg.toFixed(2) + "deg) rotateX(90deg)",
      });
    }
  }
  // 仅保留 4px 真实侧边，避免多层整面白片在大角度透视下错位露出
  edgeFacets.value = [
    {
      left: "0px",
      top: ry + "px",
      width: "4px",
      height: h - 2 * ry + "px",
      marginLeft: "-2px",
      transform: "rotateY(90deg)",
    },
    {
      left: w + "px",
      top: ry + "px",
      width: "4px",
      height: h - 2 * ry + "px",
      marginLeft: "-2px",
      transform: "rotateY(90deg)",
    },
    {
      left: rx + "px",
      top: "0px",
      width: w - 2 * rx + "px",
      height: "4px",
      marginTop: "-2px",
      transform: "rotateX(90deg)",
    },
    {
      left: rx + "px",
      top: h + "px",
      width: w - 2 * rx + "px",
      height: "4px",
      marginTop: "-2px",
      transform: "rotateX(90deg)",
    },
  ];
  cornerFacets.value = list;
}
const currentBack = computed(
  () => backs[current.value?.color === 1 ? 1 : 0] || back.value,
);
function tiltStart(e) {
  if (!e.isPrimary) return;
  clearTimeout(flipTimer);
  pointer = e;
  pointerMoved = false;
  e.currentTarget.setPointerCapture(e.pointerId);
  e.currentTarget.classList.add("move");
}
function tiltMove(e) {
  if (!pointer || pointer.pointerId !== e.pointerId) return;
  const dx = e.clientX - pointer.clientX,
    dy = e.clientY - pointer.clientY;
  if (!pointerMoved && Math.hypot(dx, dy) > 8) {
    pointerMoved = true;
    innerAngle.value = 0;
  }
  const x = Math.max(-1, Math.min(1, dx / 110)),
    y = Math.max(-1, Math.min(1, dy / 110));
  const rotateY = Math.max(-118, Math.min(118, x * 118));
  const c = e.currentTarget;
  c.style.transform =
    "translate(" +
    x * 28 +
    "px," +
    y * 20 +
    "px) rotateX(" +
    -y * 20 +
    "deg) rotateY(" +
    rotateY +
    "deg) rotateZ(-2deg)";
  c.style.setProperty("--shine", 50 + x * 50 + "%");
}
function release(e) {
  if (!pointer) return;
  const isTap = !pointerMoved;
  pointer = null;
  e.currentTarget.style.transform = "";
  e.currentTarget.classList.remove("move");
  if (
    isTap &&
    e.type !== "pointercancel" &&
    screen.value === "reveal"
  )
    innerAngle.value = innerAngle.value > 30 ? 0 : 124;
}
function reveal(i, single = false) {
  clearTimeout(flipTimer);
  step.value = i;
  review.value = single;
  innerAngle.value = 0;
  screen.value = "reveal";
  nextTick(updateCornerFacets);
}
function result() {
  clearTimeout(flipTimer);
  innerAngle.value = 0;
  screen.value = "result";
}
function backPage() {
  if (screen.value === "home") emit("back");
  else if (dark.value && review.value) result();
  else if (dark.value && step.value > 0) reveal(step.value - 1);
  else home();
}
function pageBack() {
  if (modal.value?.open) close();
  else backPage();
}
defineExpose({ pageBack });
const last = computed(() => step.value === current.value?.order.length - 1);
// Optional application callbacks. No credentials or remote requests in the demo.
const busy = ref(false),
  answer = ref(""),
  origin = ref(""),
  consultNote = ref("");
let request;
function cancelAI() {
  request?.abort();
  request = null;
  busy.value = false;
}
async function ask(kind) {
  if (kind === "rewrite" && !valid()) return;
  cancelAI();
  const ctrl = new AbortController();
  request = ctrl;
  const rewrite = kind === "rewrite",
    q = rewrite ? question.value.trim() : current.value.q,
    cards = rewrite ? [] : spread.value;
  busy.value = true;
  answer.value = "";
  origin.value = "";
  open(kind);
  let model, timer;
  async function run() {
    if (props.ai)
      return props.ai({
        kind,
        question: q,
        cards,
        readingId: current.value?.id,
        signal: ctrl.signal,
      });
    const api = window.LanguageModel;
    if (!api) return;
    const config = {
      expectedInputs: [{ type: "text", languages: ["zh"] }],
      expectedOutputs: [{ type: "text", languages: ["zh"] }],
    };
    if ((await api.availability(config)) !== "available" || ctrl.signal.aborted)
      return;
    model = await api.create({ ...config, signal: ctrl.signal });
    const prompt = rewrite
      ? "将以下问题改写为保留原意、聚焦自身行动的中文开放式问题。只输出问题，60字内。"
      : "结合问题和牌位给出150字以内的中文综合解读和一个具体行动。不预测确定结果。";
    return model.prompt(prompt + JSON.stringify({ q, cards }), {
      signal: ctrl.signal,
    });
  }
  let response;
  try {
    response = await Promise.race([
      run(),
      new Promise((resolve) => (timer = setTimeout(resolve, 65000))),
    ]);
  } catch {
  } finally {
    clearTimeout(timer);
    model?.destroy?.();
  }
  if (request !== ctrl) return;
  cancelAI();
  if (response && typeof response === "object") {
    if (!rewrite && response.interpretation && current.value) {
      current.value.interpretation = response.interpretation;
      current.value.status = response.status ?? 1;
      const idx = records.value.findIndex(
        (r) => r.id != null && r.id === current.value.id,
      );
      if (idx !== -1)
        records.value[idx] = {
          ...records.value[idx],
          interpretation: response.interpretation,
          status: current.value.status,
        };
    }
    response = response.text || "";
  }
  const out = typeof response === "string" ? response.trim() : "";
  if (out && (!rewrite || (out.length <= 100 && out !== q))) {
    answer.value = out;
    origin.value = props.ai
      ? "AI 生成 · 仅供参考"
      : "设备端 AI 生成 · 仅供参考";
  } else {
    answer.value = rewrite ? rewriteLocal(q) : offlineSummary(current.value);
    origin.value = rewrite
      ? "AI 改写暂不可用，当前使用本地改写。"
      : "AI 解读暂不可用，当前使用基础牌义总结。";
  }
}
function consultant() {
  copied.value = "复制问题与牌面";
  consultNote.value = props.consult
    ? ""
    : "离线演示，尚未连接真人咨询师。可复制以下内容自行咨询。";
  open("consult");
}
async function connect() {
  try {
    await props.consult({ question: current.value.q, cards: spread.value });
    close();
  } catch {
    consultNote.value = "暂时无法连接，请稍后再试。";
  }
}
async function copy() {
  try {
    await navigator.clipboard.writeText(summary.value.innerText);
    copied.value = "已复制";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(summary.value);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    copied.value = "已选中，请手动复制";
  }
}
onBeforeUnmount(() => {
  window.removeEventListener("resize", onWindowResize);
  stopWheel();
  cancelAI();
});
</script>
<template>
  <main ref="root" :class="{ red: theme === 1, dark }">
    <section
      ref="panel"
      :class="screen === 'wheel' ? 'selection' : screen"
      :key="screen + step"
    >
      <nav>
        <NativeButton aria-label="返回" @click="backPage">
          <svg width="22" height="24">
            <path
              d="M15 3L6 12l9 9"
              stroke="currentColor"
              fill="none"
              stroke-width="1.6"
            />
          </svg>
        </NativeButton>
        <NativeButton v-if="dark" @click="result">
          {{ review ? "返回解读" : "跳过 〉" }}
        </NativeButton>
        <NativeButton v-else aria-label="抽卡记录" @click="open('history')">
          <svg width="24" height="24">
            <path
              d="M3 11a9 9 0 1 1 2 7M3 5v6h6m3-5v7l4 2"
              stroke="currentColor"
              fill="none"
              stroke-width="1.6"
            />
          </svg>
        </NativeButton>
      </nav>
      <header v-if="!dark">
        <small>TAROT</small>
        <h1>
          {{
            screen === "home"
              ? "智慧卡"
              : screen === "wheel"
                ? "选" + amountText + "张牌"
                : "牌面解读"
          }}
        </h1>
        <p>
          {{
            screen === "home"
              ? "静下心，想一想你的问题"
              : screen === "wheel"
                ? "滑动牌轮，轻点选牌"
                : current.q
          }}
        </p>
      </header>
      <template v-if="screen === 'home'">
        <div class="fan" :key="theme">
          <img v-for="i in 3" :key="i" :src="back" alt="" />
        </div>
        <div class="choice">
          <NativeButton
            v-for="(src, i) in backs"
            :key="i"
            :aria-label="i ? '玫瑰红牌背' : '深蓝牌背'"
            :aria-pressed="theme === i"
            @click="theme = i"
          >
            <img :src="src" alt="" />
          </NativeButton>
        </div>
        <div class="line">
          <NativeLabel for="tarot-question">你想问什么？</NativeLabel
          ><NativeButton class="rewrite" @click="ask('rewrite')">
            ✦ AI 帮我改写
          </NativeButton>
        </div>
        <div class="glass">
          <NativeTextarea
            ref="input"
            id="tarot-question"
            :value="question"
            @input="question = $event.target.value"
            maxlength="100"
            placeholder="例如，我该如何面对最近的工作变化？"
          ></NativeTextarea
          ><span class="count">{{ question.length }}/100</span>
        </div>
        <div class="line">
          <strong>AI 推荐问题</strong><NativeButton @click="refresh">↻ 换一组</NativeButton>
        </div>
        <div class="ideas">
          <NativeButton v-for="s in ideas" :key="s" @click="question = s">
            <span>✧</span>{{ s }}<em>↗</em>
          </NativeButton>
        </div>
        <div class="modes">
          <NativeButton
            v-for="n in [1, 3]"
            :key="n"
            :aria-pressed="count === n"
            @click="count = n"
          >
            <svg width="30" height="18" viewBox="0 0 30 18">
              <rect
                v-for="j in n"
                :key="j"
                :x="11 + (j - (n + 1) / 2) * 7"
                y="2"
                width="8"
                height="14"
                rx="1.5"
                stroke="currentColor"
                fill="white"
              />
            </svg>
            {{ n === 1 ? "单张" : "三张" }}
          </NativeButton>
        </div>
        <NativeButton class="cta" :disabled="creating" @click="start">
          {{ creating ? "正在洗牌…" : "抽" + amountText + "张牌" }}
        </NativeButton>
      </template>
      <template v-else-if="screen === 'wheel'">
        <div class="slots" ref="slots">
          <NativeButton
            v-for="i in count"
            :key="i"
            :aria-label="'撤回第' + i + '张'"
            :disabled="locked || i > chosen.length"
            @click="undo(i - 1)"
          >
            <img v-if="i <= chosen.length" :src="back" alt="" /><template
              v-else
              >{{ i }}</template
            >
          </NativeButton>
        </div>
        <div
          ref="wheel"
          class="wheel"
          @pointerdown="down"
          @pointermove="move"
          @pointerup="up"
          @pointercancel="cancelDrag"
          @wheel.prevent="scroll"
        >
          <NativeButton
            v-for="(style, i) in layout"
            :key="i"
            :data-index="i"
            :aria-label="'选择第' + (i + 1) + '张牌'"
            :style="style"
            @click="!$event.detail && pick(i)"
          >
            <img :src="back" draggable="false" alt="" />
          </NativeButton>
          <div class="hint" aria-live="polite">
            {{ chosen.length }} / {{ count }}<br />{{
              chosen.length === count
                ? "即将揭晓"
                : "请选择第" + nums[chosen.length] + "张"
            }}
          </div>
        </div>
      </template>
      <template v-else-if="dark">
        <div class="progress">
          — ✦　0{{ step + 1 }} / 0{{ current.order.length }}　✦ —
        </div>
        <div class="stage">
          <span
            v-for="(style, i) in stars"
            :key="i"
            class="spark"
            :style="style"
            >{{ i % 39 ? "•" : "✦" }}</span
          >
          <div
            ref="revealCard"
            class="card"
            @pointerdown="tiltStart"
            @pointermove="tiltMove"
            @lostpointercapture="release"
            @pointercancel="release"
          >
            <div
              class="card-inner"
              :style="{ transform: 'rotateY(' + innerAngle + 'deg)' }"
            >
              <div
                v-for="(style, i) in edgeFacets"
                :key="'edge-' + i"
                class="card-edge"
                :style="style"
              ></div>
              <div
                v-for="(style, i) in cornerFacets"
                :key="'corner-' + i"
                class="corner-facet"
                :style="style"
              ></div>
              <div class="face front" :class="{ rev: cardAt(step).reversed }">
                <img
                  :src="cardAt(step).image"
                  :alt="cardAt(step).name"
                  draggable="false"
                />
              </div>
              <div class="face back">
                <img :src="currentBack" alt="卡背" draggable="false" />
              </div>
            </div>
          </div>
        </div>
        <div class="sub">↔　拖动或轻点查看卡背</div>
        <h1>
          {{ cardAt(step).name
          }}<span class="tag">{{ cardAt(step).reversed ? "逆位" : "正位" }}</span>
        </h1>
        <div class="gold">—　{{ role(step) }}　—</div>
        <p class="desc">{{ meaning(step) }}</p>
        <NativeButton
          class="cta"
          @click="review || last ? result() : reveal(step + 1)"
        >
          {{ review ? "返回解读" : last ? "查看完整解读" : "下一张　→" }}
        </NativeButton>
      </template>
      <template v-else>
        <div class="trio" :class="{ solo: current.order.length === 1 }">
          <NativeButton
            v-for="(n, i) in current.order"
            :key="i"
            @click="reveal(i, true)"
          >
            <img
              :src="cardAt(i).image"
              :class="{ rev: cardAt(i).reversed }"
              :alt="cardAt(i).name"
            />{{ role(i) }}
          </NativeButton>
        </div>
        <div class="glass reading">
          <div class="row" v-for="(n, i) in current.order" :key="i">
            <b>0{{ i + 1 }}</b
            >{{ cardAt(i).name
            }}<span class="tag">{{ cardAt(i).reversed ? "逆位" : "正位" }}</span>
            <p>{{ meaning(i) }}</p>
          </div>
        </div>
        <div class="actions">
          <NativeButton class="cta" @click="ask('interpret')">✦ AI 解读</NativeButton
          ><NativeButton class="cta" @click="consultant">咨询师解读</NativeButton>
        </div>
        <NativeButton class="minor" @click="home(true)">重新提问</NativeButton>
      </template>
    </section>
    <dialog ref="modal" @cancel.prevent="close" aria-labelledby="tarot-title">
      <NativeButton class="close" aria-label="关闭" @click="close">×</NativeButton>
      <h3 id="tarot-title">
        {{
          {
            history: "抽卡记录",
            clear: "清空记录",
            consult: "咨询师解读",
            interpret: "✦ AI 解读",
            rewrite: "改写建议",
          }[sheet]
        }}
      </h3>
      <template v-if="sheet === 'history'"
        ><p class="note">{{
          historyLoading
            ? "正在加载云端抽卡记录…"
            : "与账号同步的最近 20 条记录，点击可回看完整解读。"
        }}</p>
        <NativeButton
          class="entry"
          v-for="(r, i) in records"
          :key="r.id ?? i"
          @click="openRecord(r)"
        >
          {{ r.q }}<br /><span class="note">{{ r.time }}</span>
        </NativeButton>
        <NativeButton v-if="records.length" class="minor" @click="open('clear')">
          清空记录
        </NativeButton>
        <div v-else-if="!historyLoading" class="empty">
          <svg
            width="44"
            height="46"
            viewBox="0 0 44 46"
            stroke="#526e88"
            fill="#e7eef6"
          >
            <rect
              x="6"
              y="9"
              width="20"
              height="31"
              rx="3"
              transform="rotate(-15 16 24)"
            />
            <rect
              x="16"
              y="6"
              width="21"
              height="32"
              rx="3"
              transform="rotate(9 26 21)"
            />
            <path
              fill="#486785"
              d="M26 14Q27 21 33 22Q27 23 26 30Q25 23 19 22Q25 21 26 14"
            />
          </svg>
          <p>还没有抽卡记录</p>
          <p class="note">完成抽卡后，可以在这里回看解读</p>
        </div>
      </template>
      <template v-if="sheet === 'clear'"
        ><p>清空账号下的全部云端抽卡记录？此操作无法撤销。</p>
        <NativeButton class="cta" :disabled="clearing" @click="clearRecords">{{
          clearing ? "清空中…" : "确认清空"
        }}</NativeButton
        ><NativeButton
          class="minor"
          :disabled="clearing"
          @click="open('history')"
          >取消</NativeButton
        ></template
      >
      <template v-if="sheet === 'consult'"
        ><p class="note">{{ consultNote }}</p>
        <p ref="summary" class="answer">
          {{ current.q }}<br />{{ spread.join("\n") }}
        </p>
        <NativeButton v-if="props.consult" class="cta" @click="connect">
          联系咨询师</NativeButton
        ><NativeButton :class="props.consult ? 'minor' : 'cta'" @click="copy">
          {{ copied }}
        </NativeButton></template
      >
      <template v-if="sheet === 'interpret' || sheet === 'rewrite'">
        <template v-if="sheet === 'interpret'"
          ><p>{{ current.q }}</p>
          <p class="note">{{ spread.join(" / ") }}</p></template
        >
        <p class="answer" aria-live="polite">
          {{ busy ? "正在整理…" : answer }}
        </p>
        <p class="note">{{ origin }}</p>
        <template v-if="sheet === 'rewrite'"
          ><NativeButton
            v-if="!busy"
            class="cta"
            @click="
              question = answer;
              close();
            "
          >
            采用改写</NativeButton
          ><NativeButton class="minor" @click="close">保留原问题</NativeButton></template
        >
        <NativeButton v-else class="cta" @click="close">返回牌面</NativeButton></template
      >
    </dialog>
  </main>
</template>
<style scoped>
/* 原生标签选择器使用大写，避免被 uni-app PostCSS 改写为 uni-button/uni-label/uni-textarea。 */
* {
  box-sizing: border-box;
  -webkit-tap-highlight-color: transparent;
}
main {
  margin: 0;
  color: #26252b;
  font:
    15px "Songti SC",
    "Noto Serif CJK SC",
    serif;
}
BUTTON,
TEXTAREA {
  font: inherit;
  color: inherit;
  border: 0;
  background: none;
}
BUTTON {
  cursor: pointer;
  transition: transform 0.2s;
}
BUTTON:active {
  scale: 0.97;
}
img {
  display: block;
  user-select: none;
  -webkit-user-drag: none;
  border-radius: 5%;
  box-shadow: 0 3px 8px #15172440;
}
main {
  --ink: #1f405f;
  position: relative;
  width: min(100%, 460px);
  height: 100vh;
  height: 100dvh;
  max-height: 980px;
  margin: auto;
  background: url(./assets/sky.jpg) center/cover;
  overflow: hidden;
  container-type: size;
}
main.red {
  --ink: #a03651;
}
section {
  height: 100%;
  overflow: auto;
  padding: calc(14px + env(safe-area-inset-top)) 5%
    max(20px, env(safe-area-inset-bottom));
  animation: in 0.45s both;
  scrollbar-width: none;
}
@keyframes in {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
}
nav {
  display: flex;
  justify-content: space-between;
  position: relative;
  z-index: 5;
  margin: 0 -10px;
}
nav BUTTON {
  height: 42px;
  min-width: 44px;
  font-size: 16px;
}
svg {
  vertical-align: middle;
}
header {
  text-align: center;
  margin-top: 2cqh;
}
small {
  font: 11px Georgia;
  letter-spacing: 6px;
  padding-left: 6px;
}
h1 {
  font-size: clamp(24px, 3.4cqh, 32px);
  letter-spacing: 3px;
  font-weight: 500;
  margin: 1.6cqh 0 1cqh;
}
p {
  margin: 0;
  line-height: 1.65;
}
header p,
.sub {
  font: 14px/1.6 system-ui;
  color: #54545b;
  letter-spacing: 1px;
  overflow-wrap: anywhere;
}
.fan {
  position: relative;
  height: 27cqh;
  margin: 4cqh 0 2cqh;
}
.fan img {
  height: 90%;
  position: absolute;
  left: 50%;
  border: 1px solid #fff;
  transform: translateX(-50%);
  animation: inCard 0.5s;
}
.fan img:first-child {
  transform: translate(-108%, 6%) rotate(-14deg);
}
.fan img:nth-child(2) {
  transform: translate(8%, 6%) rotate(14deg);
}
@keyframes inCard {
  from {
    opacity: 0.3;
    scale: 0.88;
  }
}
.choice {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-bottom: 10px;
}
.choice BUTTON {
  position: relative;
  padding: 3px;
  border-radius: 5px;
}
.choice img {
  height: clamp(46px, 7cqh, 68px);
}
.choice [aria-pressed="true"] {
  outline: 1.5px solid var(--ink);
}
.choice [aria-pressed="true"]:after {
  content: "✓";
  position: absolute;
  bottom: -6px;
  left: 50%;
  transform: translateX(-50%);
  background: var(--ink);
  color: white;
  border-radius: 50%;
  width: 18px;
  line-height: 18px;
  font: 13px/18px Arial;
}
center {
  font-size: 13px;
}
LABEL {
  display: block;
  font-size: 20px;
  margin: 4cqh 0 12px;
}
.glass {
  background: #ffffff68;
  border: 1px solid #fff;
  border-radius: 16px;
  position: relative;
  backdrop-filter: blur(9px);
}
TEXTAREA {
  width: 100%;
  height: clamp(94px, 15cqh, 155px);
  padding: 14px 14px 28px;
  resize: none;
  outline-color: var(--ink);
  font: 14px/1.7 system-ui;
}
.count {
  position: absolute;
  right: 14px;
  bottom: 10px;
  color: #676771;
  font: 12px Arial;
}
.cta {
  background: var(--ink);
  color: white;
  width: 100%;
  height: 52px;
  border-radius: 32px;
  font-size: 20px;
  letter-spacing: 2px;
  margin: 3cqh 0 10px;
}
.wheel {
  position: absolute;
  inset: 31% 0 0;
  touch-action: none;
  overflow: hidden;
  cursor: grab;
}
.wheel BUTTON {
  position: absolute;
  padding: 0;
}
.wheel img {
  width: 100%;
  height: 100%;
  border: 1px solid #ebddc3;
  pointer-events: none;
}
.slots {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-top: 12px;
}
.slots BUTTON {
  width: 32px;
  height: 51px;
  padding: 0;
  border-radius: 4px;
  border: 1px dashed #727680;
  color: #676572;
}
.slots img {
  width: 100%;
  height: 100%;
  animation: inCard 0.4s;
}
.hint {
  position: absolute;
  top: 47%;
  right: 6%;
  text-align: center;
  font: 13px/2 system-ui;
  color: #53545d;
  pointer-events: none;
}
.dark {
  background: radial-gradient(
    ellipse at 50% 42%,
    #17314b,
    #090e1a 48%,
    #050811 85%
  );
  color: #fff1d9;
}
.dark:before {
  content: "";
  position: absolute;
  inset: 5% 10% 10%;
  border: 20px solid #a99f9f26;
  border-bottom: 0;
  border-radius: 50% 50% 0 0/26% 26% 0 0;
  filter: blur(13px);
}
.dark section {
  text-align: center;
  position: relative;
}
.progress {
  color: #f5d295;
  letter-spacing: 4px;
}
.stage {
  height: 48cqh;
  display: grid;
  place-items: center;
  position: relative;
  perspective: 950px;
  margin: 2cqh 0;
}
.stage:before {
  content: "";
  position: absolute;
  bottom: 0;
  width: 60%;
  height: 9px;
  background: radial-gradient(ellipse, #ffe7bd, transparent 70%);
  filter: blur(3px);
}
.card {
  height: min(41cqh, 92cqw);
  aspect-ratio: 296/500;
  position: relative;
  touch-action: none;
  cursor: grab;
  animation: pop 0.8s cubic-bezier(0.2, 0.8, 0.3, 1.12);
  border-radius: 6%/3%;
  transform: rotateY(-10deg) rotateZ(-2deg);
  transition: transform 0.5s;
  transform-style: preserve-3d;
}
.card-inner {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  transform-style: preserve-3d;
  transition: transform 1s cubic-bezier(0.2, 0.75, 0.25, 1);
  will-change: transform;
}
.card-edge {
  position: absolute;
  background: #ffffff;
  pointer-events: none;
}
.corner-facet {
  position: absolute;
  height: 4px;
  margin-top: -2px;
  background: #ffffff;
  pointer-events: none;
}

.face {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  border: 2px solid #ffd98f;
  background: #1a1b22;
  box-shadow:
    0 0 14px #ffc36355,
    0 0 55px #70bdff21;
  overflow: hidden;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}
.face.front {
  transform: translateZ(2px);
}
.face.back {
  transform: rotateY(180deg) translateZ(2px);
}
.card img,
.face img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: inherit;
}
.face.front.rev img {
  transform: rotate(180deg);
}
@keyframes pop {
  from {
    transform: translateY(45%) scale(0.65);
  }
}
.face:after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: linear-gradient(
      112deg,
      transparent 35%,
      #fff9da88 48%,
      transparent 60%
    )
    var(--shine, 100%) 0/300% 100%;
  animation: shine 4s infinite;
  pointer-events: none;
}
.card.move .face:after {
  animation: none;
}
@keyframes shine {
  0%,
  35% {
    background-position: 100% 0;
  }
  80%,
  100% {
    background-position: 0 0;
  }
}
.spark {
  position: absolute;
  color: #fff4c5;
  text-shadow: 0 0 9px orange;
  animation: glow 2s infinite alternate;
  pointer-events: none;
}
@keyframes glow {
  from {
    opacity: 0.22;
    scale: 0.6;
  }
  to {
    opacity: 1;
    scale: 1.2;
  }
}
.dark .cta {
  background: linear-gradient(#fff1d7, #f4cf97);
  color: #201507;
  box-shadow: 0 0 24px #eaba5826;
}
.dark h1 {
  font-size: 29px;
}
.dark .sub {
  color: #ccc4ba;
  font-size: 12px;
}
.tag {
  display: inline-block;
  font: 13px system-ui;
  color: var(--ink);
  background: #fff9;
  border-radius: 5px;
  padding: 2px 7px;
  vertical-align: middle;
  letter-spacing: 1px;
  margin-left: 9px;
}
.dark .tag {
  border: 1px solid #e4c28c;
  color: #ffdfa9;
  background: none;
}
.gold {
  color: #f4ce94;
  margin: 1.3cqh;
}
.desc {
  max-width: 320px;
  margin: auto;
  min-height: 3.3em;
  font-size: 16px;
}
.trio {
  display: flex;
  gap: 2.5%;
  margin: 3cqh 0 2cqh;
}
.trio BUTTON {
  width: 31.66%;
  padding: 0;
}
.trio img {
  width: 100%;
  margin-bottom: 9px;
}
.trio img.rev {
  transform: rotate(180deg);
}
.reading {
  padding: 0 16px;
}
.row {
  padding: 1.8cqh 0;
  font-size: 17px;
}
.row + .row {
  border-top: 1px solid #83849750;
}
.row p {
  font: 14px/1.65 system-ui;
  margin-top: 7px;
}
.row b {
  color: var(--ink);
  font: 16px Georgia;
  margin-right: 10px;
}
.minor {
  display: block;
  margin: 6px auto 16px;
  text-decoration: underline;
  text-underline-offset: 4px;
}
dialog {
  margin: auto;
  width: min(90%, 390px);
  border: none;
  border-radius: 22px;
  padding: 22px;
  background: #f8f7f4;
  color: #252931;
  max-height: 76dvh;
}
dialog::backdrop {
  background: #070d1db0;
}
dialog BUTTON {
  padding: 12px;
}
dialog .entry {
  display: block;
  text-align: left;
  border-top: 1px solid #ddd;
  width: 100%;
  overflow-wrap: anywhere;
}
h3 {
  margin: 10px 0 1em;
}
.close {
  float: right;
  font: 22px Arial;
  padding: 5px;
}
.note {
  font: 13px/1.6 system-ui;
  color: #656773;
}
@media (prefers-reduced-motion: reduce) {
  * {
    animation: none !important;
    transition: none !important;
  }
}
section:has(.trio) header {
  margin-top: 0;
}
.trio {
  margin: 2cqh 0;
}
.row {
  padding: 1.3cqh 0;
}
.row p {
  line-height: 1.5;
  font-size: 13px;
}
.reading + .cta {
  margin-top: 2cqh;
}
.wheel {
  top: max(31%, 220px);
}
section:has(.wheel) header {
  margin-top: 0;
}
TEXTAREA {
  outline: none;
}
.glass:focus-within {
  border-color: var(--ink);
}
.wheel BUTTON {
  transition: none;
}
.home header {
  margin-top: 0;
}
.home h1 {
  margin: 5px 0;
  font-size: 24px;
}
.home header p {
  font-size: 12px;
}
.home .fan {
  height: clamp(105px, 17cqh, 160px);
  margin: 1.8cqh 0 0;
}
.home .choice img {
  height: 39px;
}
.home .choice {
  gap: 9px;
  margin: 3px 0 12px;
}
.home LABEL {
  margin: 0;
  font-size: 18px;
}
.line,
.ideas BUTTON {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.line {
  margin: 8px 0 5px;
  min-height: 36px;
}
.line BUTTON {
  font: 13px system-ui;
  color: var(--ink);
  padding: 8px;
}
.rewrite {
  background: #ffffffa8;
  border: 1px solid #fff;
  border-radius: 22px;
}
.home TEXTAREA {
  font-size: 14px;
  padding: 10px 12px 21px;
  height: clamp(80px, 10cqh, 110px);
}
.home .count {
  bottom: 6px;
}
.ideas,
.modes {
  background: #ffffff70;
  border-radius: 14px;
  border: 1px solid #fff;
  padding: 0 12px;
}
.ideas BUTTON {
  width: 100%;
  font: 14px system-ui;
  text-align: left;
  min-height: clamp(36px, 4.7cqh, 45px);
  padding: 0;
}
.ideas BUTTON + BUTTON {
  border-top: 1px solid #0001;
}
.ideas span,
.ideas em {
  color: var(--ink);
  font-style: normal;
  margin-right: 9px;
}
.ideas em {
  margin: 0 0 0 auto;
}
.modes {
  display: flex;
  padding: 3px;
  margin-top: 2cqh;
  border-radius: 28px;
}
.modes BUTTON {
  flex: 1;
  min-height: 38px;
  font-size: 15px;
  border-radius: 24px;
}
.modes [aria-pressed="true"] {
  background: white;
  color: var(--ink);
  box-shadow: 0 2px 7px #1515251a;
  font-weight: 700;
}
.home .cta {
  margin-top: 1.8cqh;
  height: 48px;
  font-size: 18px;
}
.solo {
  justify-content: center;
}
.solo BUTTON {
  width: min(48%, 20cqh);
}
.solo + .reading .row p {
  font-size: 15px;
}
.solo + .reading .row {
  padding: 20px 0;
}
.home nav {
  height: 36px;
}
.home .choice BUTTON {
  padding: 2px;
}
.home .choice [aria-pressed="true"]:after {
  width: 15px;
  line-height: 15px;
}
.actions {
  display: flex;
  gap: 12px;
}
.actions .cta {
  margin: 2cqh 0 10px;
  font-size: 17px;
  letter-spacing: 1px;
  height: 49px;
}
.actions BUTTON + BUTTON {
  color: var(--ink);
  border: 1px solid var(--ink);
  background: #ffffff90;
}
.stage {
  isolation: isolate;
}
.card.move {
  transition: none;
}
.spark {
  user-select: none;
}
.answer {
  white-space: pre-line;
  margin: 18px 0 8px;
}
.empty {
  text-align: center;
  padding: 22px 0 8px;
  border-top: 1px solid #ddd;
  margin-top: 8px;
}
.empty p {
  margin-top: 7px;
}
dialog {
  overflow-wrap: anywhere;
}
dialog .cta {
  font-size: 17px;
}
dialog .note {
  margin: 7px 0;
}
.wheel BUTTON:active {
  scale: 1;
}
.modes svg {
  margin-right: 5px;
}
.wheel {
  top: max(31%, calc(220px + env(safe-area-inset-top)));
}
.wheel:active {
  cursor: grabbing;
}
.card img {
  pointer-events: none;
}
BUTTON {
  touch-action: manipulation;
}
.wheel BUTTON {
  touch-action: none;
}
main {
  color: #26252b;
}
main.dark {
  color: #fff1d9;
}
section.selection {
  overflow: hidden;
}
</style>
