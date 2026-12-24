import paths from './glyphs.json'

// 纹理放在 uni-app 的 static 目录，H5 与 App 的 WebView 都能直接加载。
const crystal = '/static/orbit/textures/crystal-die.png'
const outer = '/static/orbit/textures/vortex-outer.png'
const middle = '/static/orbit/textures/vortex-middle.png'
const inner = '/static/orbit/textures/vortex-inner.png'

// Canvas 球阵、动态光轨、引力吸入与爆发
export function createRenderer(cv, resolveDice, seed = 7134) {
  const starRand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const ctx = cv.getContext("2d"), { cos, sin, PI, sqrt, random } = Math, T = PI * 2, clamp = (x) => Math.min(1, Math.max(0, x));
  const ice = new Image();
  ice.src = crystal;
  let W, H, R, disposed = false, raf;
  function resize() {
    if (disposed) return;
    frame.settled = false;
    W = cv.clientWidth - 30;
    H = cv.clientHeight;
    R = Math.min(W, H) * 0.422;
    let d = Math.min(devicePixelRatio, 2);
    cv.width = (W + 30) * d;
    cv.height = H * d;
    ctx.setTransform(d, 0, 0, d, (W + 30) * d / 2, H * d / 2);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(cv);
  const glyphs = [Array.from("☉☽☿♀♂♃♄♅♆♇☊☋"), Array.from("♈♉♊♋♌♍♎♏♐♑♒♓"), Array.from({ length: 12 }, (_, i) => String(i + 1))], labels = ["太阳 月亮 水星 金星 火星 木星 土星 天王星 海王星 冥王星 北交点 南交点".split(" "), "白羊 金牛 双子 巨蟹 狮子 处女 天秤 天蝎 射手 摩羯 水瓶 双鱼".split(" ").map((n) => n + "座"), glyphs[2].map((n) => "第" + n + "宫")];
  const dice = Array.from({ length: 27 }, (_, i) => ({ i, y: (i + 0.5) / 13.5 - 1, a: i * 2.39996, k: i % 3, n: (Math.floor(i / 3) + i % 3 * 5) % 12, h: [262, 223, 187, 321, 242, 271, 215, 186][i % 8] }));
  function crystalFace(k, n) {
    let c = document.createElement("canvas");
    c.width = c.height = 320;
    let g = c.getContext("2d");
    g.translate(160, 160);
    g.imageSmoothingQuality = "high";
    g.drawImage(ice, -157, -157, 314, 314);
    function mark(sym, x, y, w, h, a, side) {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.shadowBlur = side ? 3 : 5;
      g.shadowColor = "#cacaff";
      let col = g.createLinearGradient(0, -h * 0.5, 0, h * 0.5);
      col.addColorStop(0, "#fffaff");
      col.addColorStop(0.32, "#d4dcff");
      col.addColorStop(0.68, "#fff");
      col.addColorStop(1, "#ccc7ff");
      g.fillStyle = col;
      g.strokeStyle = "#fffaff";
      if (k === 2) {
        g.font = (side ? "49" : "119") + 'px "Times New Roman",serif';
        g.textAlign = "center";
        g.textBaseline = "alphabetic";
        let m = g.measureText(sym), s = Math.min(w / m.width, h / m.actualBoundingBoxAscent);
        g.scale(s, s * (side ? 0.79 : 1));
        g.lineWidth = side ? 1.6 : 1;
        g.strokeText(sym, 0, m.actualBoundingBoxAscent / 2);
        g.fillText(sym, 0, m.actualBoundingBoxAscent / 2);
      } else {
        let [svg, l, b, r, t] = paths[sym], s = Math.min(w / (r - l), h / (t - b));
        g.scale(s, -s * (side ? 0.77 : 1));
        g.translate(-(r + l) / 2, -(t + b) / 2);
        let p = new Path2D(svg);
        g.lineWidth = (side ? 1.1 : 0.85) / s;
        g.stroke(p);
        g.fill(p);
      }
      g.restore();
    }
    for (let i = 0; i < 5; i++) {
      let a = i * T / 5;
      g.globalAlpha = 0.62;
      mark(glyphs[k][(n + i + 1) % 12], sin(a) * (i === 1 || i === 4 ? 115 : 108), -cos(a) * (i === 1 || i === 4 ? 115 : 108) - (i === 1 || i === 4 ? 10 : 0), 39, 36, a, true);
    }
    g.globalAlpha = 1;
    mark(glyphs[k][n], -1, -3, 105, 106, 0, false);
    return c;
  }
  const textures = [[], [], []];
  function gem(d) {
    return textures[d.k][d.n] || (textures[d.k][d.n] = crystalFace(d.k, d.n));
  }
  let ang = 0.6, drag = null, last = 0, rolled = 0, picks = [], slow = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const field = [outer, middle, inner].map((src) => {
    let im = new Image();
    im.src = src;
    return im;
  }), dust = [];
  function prepareHole() {
    seed = 724003;
    for (let i = 0; i < 260; i++) dust.push({ phase: starRand(), theta: T * starRand(), size: 0.15 + 0.63 * starRand() ** 3, mag: 0.17 + 0.6 * starRand(), speed: i % 3 + 1 });
  }
  function sphere(f, phase) {
    if (f >= 1) return;
    const turn = phase - 0.6, edge = 1.18 * R;
    ctx.save();
    ctx.globalAlpha = 1 - f;
    let abyss = ctx.createRadialGradient(0, 0, 0, 0, 0, edge);
    for (let [k, color] of [[0, "#01010a"], [0.24, "#030615"], [0.36, "#080e2c"], [0.42, "#0d1634"], [0.51, "#07112ad9"], [0.7, "#050b1f9f"], [0.98, "#03081800"]]) abyss.addColorStop(k, color);
    ctx.fillStyle = abyss;
    ctx.fillRect(-edge, -edge, 2 * edge, 2 * edge);
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.rotate(turn * [1, 2, 3][i]);
      const r = edge * (1 + 9e-3 * sin(turn * 3 + i * T / 3));
      ctx.drawImage(field[i], -r, -r, 2 * r, 2 * r);
      ctx.restore();
    }
    ctx.fillStyle = "#c6e5ff";
    for (let d of dust) {
      const u = (d.phase + turn * d.speed / T) % 1, age = u < 0 ? 1 + u : u;
      const r = (1.11 - age * 0.638) * R, a = d.theta + turn * d.speed + age * age * 3.3;
      ctx.globalAlpha = (1 - f) * d.mag * sin(PI * age);
      ctx.beginPath();
      ctx.arc(cos(a) * r, sin(a) * r, d.size * R / 152, 0, T);
      ctx.fill();
    }
    ctx.restore();
  }
  const ordered = dice.slice(), rate = T / 16e3;
  const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x)), mix = (a, b, t) => a + (b - a) * t;
  const burstTime = 2.32, finish = 3.68;
  let vx = 0, vy = 0, drift = 1, done = false, previous = null;
  function initBall() {
    for (let d of dice) {
      const r = sqrt(1 - d.y * d.y), a = d.a + 0.6, x = r * sin(a), y = d.y * 0.967 + r * cos(a) * 0.254, z = r * cos(a) * 0.967 - d.y * 0.254;
      let X = x * 0.985 + y * 0.17, Y = y * 0.985 - x * 0.17, m = Math.hypot(X, Y, z);
      d.X = X / m;
      d.Y = Y / m;
      d.Z = z / m;
    }
  }
  initBall();
  function turnBall(x, y, z) {
    const a = Math.hypot(x, y, z);
    if (a < 1e-8) return;
    x /= a;
    y /= a;
    z /= a;
    const c = cos(a), s = sin(a);
    for (let d of dice) {
      const { X, Y, Z } = d, h = (X * x + Y * y + Z * z) * (1 - c);
      d.X = X * c + (y * Z - z * Y) * s + x * h;
      d.Y = Y * c + (z * X - x * Z) * s + y * h;
      d.Z = Z * c + (x * Y - y * X) * s + z * h;
    }
  }
  // 星骰靠近镜头时按透视放大。轨道用较长的焦距，保留黑洞周围的留白。
  const baseSize = 0.062, depthStrength = 0.60, orbitDepth = 0.16;
  const orbitScale = sqrt(1 - orbitDepth * orbitDepth);
  function project() {
    for (let d of dice) {
      d.z = d.Z;
      const rho = 0.974 + 0.114 * sin(d.i * 13.98 + 0.55 + ang * 1.4);
      const radius = rho * orbitScale / (1 - orbitDepth * d.z);
      d.x = d.X * radius;
      d.yp = d.Y * radius;
      d.size = baseSize / (1 - depthStrength * d.z);
      d.bright = 0.155 + 0.845 * smooth((d.z + 0.435) / 0.9);
    }
    ordered.sort((a, b) => a.z - b.z);
    for (let i = 0; i < ordered.length; i++) {
      let d = ordered[i];
      d.vis = 1;
      for (let j = i + 1; j < ordered.length; j++) {
        const h = ordered[j], dist = (d.x - h.x) ** 2 + (d.yp - h.yp) ** 2;
        // 根据两颗骰子的投影半径淡出被遮挡的后排星骰。
        const span = d.size + h.size;
        if (dist < (1.4 * span) ** 2) d.vis *= smooth((sqrt(dist) / span - 0.65) / 0.75);
      }
    }
  }
  function makeGlow(cols, ring2 = false) {
    let c = document.createElement("canvas");
    c.width = c.height = ring2 ? 600 : 196;
    let a = c.getContext("2d"), r = c.width / 2, g = a.createRadialGradient(r, r, 0, r, r, r);
    for (let [k, col] of cols) g.addColorStop(k, col);
    a.fillStyle = g;
    a.fillRect(0, 0, 2 * r, 2 * r);
    return c;
  }
  const glow = makeGlow([[0, "#eaffff"], [0.08, "#8eefffda"], [0.24, "#388dff88"], [0.5, "#374dff37"], [1, "#111fee00"]]);
  const fog = makeGlow([[0, "#4867ffba"], [0.4, "#284ad578"], [1, "#3422aa00"]]);
  const ring = makeGlow([[0, "#261eff00"], [0.45, "#261eff00"], [0.574, "#153eff33"], [0.63, "#0878ff9a"], [0.664, "#83faffed"], [0.67, "#eaffff"], [0.68, "#7cd5ffca"], [0.714, "#347bff7a"], [0.84, "#421eff1f"], [1, "#221eee00"]], true);
  function light(im, x, y, r, o, h = r) {
    if (r <= 0 || h <= 0 || o <= 0) return;
    ctx.globalAlpha = clamp(o);
    ctx.drawImage(im, x - r, y - h, r * 2, h * 2);
  }
  const rays = Array.from({ length: 340 }, (_, i) => ({ a: i * 2.4, r: 0.28 + starRand() * 1.9, b: 0.3 + starRand() * 0.7, l: 0.6 + starRand() * 1.16, w: starRand() ** 3 * 1.14 + 0.28, phase: T * starRand() }));
  const shineAtlas = [];
  function bakeFacets() {
    const polygon = (g, v) => {
      g.beginPath();
      v.forEach(([x, y], j) => j ? g.lineTo(x, y) : g.moveTo(x, y));
      g.closePath();
    };
    const V = (i, r = 1) => [r * sin(i * T / 12), -r * cos(i * T / 12)];
    for (let j = 0; j < 48; j++) {
      const c = document.createElement("canvas");
      c.width = c.height = 168;
      const g = c.getContext("2d"), a = T * j / 48;
      g.translate(84, 84);
      g.scale(76, 76);
      for (let i = 0; i < 12; i++) {
        const edge = i * T / 12, hl = (0.5 + 0.5 * cos(edge - a)) ** 6, side = (0.5 + 0.5 * cos(edge - a + PI + 0.5)) ** 11;
        let from = V(i, 0.614), to = V(i, 1);
        let grad = g.createLinearGradient(...from, ...to), cold = i % 3 === 1;
        grad.addColorStop(0, "#c8dcff");
        grad.addColorStop(0.22, cold ? "#63dfff" : "#8783ff");
        grad.addColorStop(0.68, cold ? "#416eff" : "#d88cff");
        grad.addColorStop(1, "#f3fdff");
        g.globalAlpha = 0.1 + 0.29 * hl + 0.2 * side;
        let inside = V(i - i % 2, 0.642), next = V(i + 1 + (i % 2 === 0 ? 1 : 0), 0.642);
        polygon(g, [to, V(i + 1), next, inside]);
        g.fillStyle = grad;
        g.fill();
        g.globalAlpha = 0.09 + 0.42 * hl + 0.3 * side;
        polygon(g, [to, V(i + 0.55, 0.97), inside]);
        g.fillStyle = cold ? "#72ffff" : "#a8b9ff";
        g.fill();
        g.globalAlpha = 0.12 + 0.65 * hl + 0.31 * side;
        g.lineWidth = 0.018;
        g.strokeStyle = "#c7ebff";
        g.beginPath();
        g.moveTo(...to);
        g.lineTo(...V(i + 1));
        g.stroke();
      }
      g.globalAlpha = 0.55;
      polygon(g, Array.from({ length: 12 }, (_, i) => V(i)));
      g.clip();
      let stripe = g.createLinearGradient(-1.2, -0.55, 1.2, 0.55), t = 0.5 + 0.56 * cos(a);
      for (let [dx, color] of [[-0.18, "#5869ff00"], [-0.074, "#7ab9ff32"], [-0.03, "#d9f9ff75"], [-0.022, "#b2eaff38"], [0, "#93beff10"], [0.03, "#ffcaff24"], [0.036, "#e9faff47"], [0.075, "#dcffff00"]]) {
        stripe.addColorStop(clamp(t + dx), color);
      }
      g.fillStyle = stripe;
      g.fillRect(-1, -1, 2, 2);
      shineAtlas.push(c);
    }
  }
  const lilac = makeGlow([[0, "#ffdeff"], [0.18, "#ff98eeaa"], [0.55, "#a442ff50"], [1, "#5418ff00"]]);
  const prism = makeGlow([[0, "#f9ffff"], [0.065, "#e5ffffea"], [0.14, "#accfffaa"], [0.32, "#9e9bff66"], [0.63, "#657aff21"], [1, "#4f50ff00"]]);
  const twinkle = document.createElement("canvas");
  twinkle.width = twinkle.height = 256;
  {
    const g = twinkle.getContext("2d");
    g.translate(128, 128);
    g.drawImage(prism, -118, -118, 236, 236);
    for (let i = 0; i < 4; i++) {
      g.rotate(PI / 2);
      let grad = g.createLinearGradient(0, 0, 0, 126);
      grad.addColorStop(0, "white");
      grad.addColorStop(0.18, "#deffff");
      grad.addColorStop(0.63, "#c5eaff92");
      grad.addColorStop(1, "#a1bdff00");
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(-14, 0);
      g.bezierCurveTo(-2, 10, -2, 24, 0, 126);
      g.bezierCurveTo(2, 24, 2, 10, 14, 0);
      g.fill();
    }
  }
  function gemAt(d, x, y, r, rot, op) {
    if (op < 2e-3 || r < 0.07) return;
    const id = d.i ?? d.k * 7 + 2, key = id * 2.4;
    const sec = (ang - 0.6) / rate / 1e3;
    const angle = key + sec * (0.85 + 0.17 * sin(key)) + rot * 0.69;
    const offset = 48 * (angle / T % 1 + 1), m = offset | 0, f = offset - m;
    const phase = sec * (0.218 + 0.036 * sin(3.1 + key)) + id * 0.381966 + 0.065;
    const cycle = Math.floor(phase + 0.5), amp = Math.exp(-(((phase - cycle) / 0.089) ** 2));
    const node = (id * 5 + cycle * 7 + 11) % 12, edge = node * T / 12;
    const strength = clamp((op - 0.32) / 0.58) * clamp(r / 11);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalCompositeOperation = "lighter";
    light(fog, 0, 0, r * 1.82, op * (0.27 + 0.15 * amp));
    ctx.globalAlpha = clamp(op);
    ctx.globalCompositeOperation = "source-over";
    ctx.drawImage(d.pic, -r * 1.13, -r * 1.13, 2.26 * r, 2.26 * r);
    ctx.globalCompositeOperation = "lighter";
    light(shineAtlas[m % 48], 0, 0, r * 1.105, op * (1 - f) * 0.81);
    light(shineAtlas[(m + 1) % 48], 0, 0, r * 1.105, op * f * 0.81);
    const secondary = angle;
    light(prism, r * sin(secondary) * 0.93, -r * cos(secondary) * 0.93, r * 0.64, op * 0.49);
    if (d.k === 1) light(lilac, -0.64 * r, 0.49 * r, 0.96 * r, op * 0.68);
    if (d.k === 0) light(glow, 0.49 * r, 0.62 * r, r * 0.98, op * 0.62);
    if (strength > 0.015 && amp > 8e-3) {
      ctx.translate(r * sin(edge) * 0.965, -r * cos(edge) * 0.965);
      ctx.rotate(0.21 * sin(key) + 0.19 - rot + 0.14 * (phase - cycle));
      const l = r * (0.28 + 1.05 * amp) * (d.i == null ? 0.64 : 1);
      light(twinkle, 0, 0, l * 0.85, amp * strength, l * 1.18);
      light(prism, 0, 0, l * 0.42, amp * strength);
    }
    ctx.restore();
  }
  const wakes = dice.map(() => []), trailPoints = Array.from({ length: 24 }, () => ({})), trailTint = ["#68c6ff", "#b290ff", "#8daaff"];
  function clearWakes() {
    for (const a of wakes) a.length = 0;
  }
  function rememberDie(d, now) {
    const a = wakes[d.i];
    if (a.length && (now - a[0].t > 125 || now < a[0].t)) a.length = 0;
    const x = d.px / R, y = d.py / R;
    if (a.length > 1 && now - a[1].t < 15) {
      a[0].x = x;
      a[0].y = y;
      a[0].t = now;
    } else a.unshift({ x, y, t: now });
    while (a.length > 2 && now - a[a.length - 1].t > 1e3) a.pop();
  }
  function comet(d, now, pull) {
    const a = wakes[d.i], r = d.scale, op = d.opacity * d.front;
    if (slow || a.length < 2 || op < 0.07 || r < 1.4) return;
    const maxLen = R * (0.62 + 0.12 * pull), life = 980 - 705 * pull;
    let count = 0, total = 0, lastX = d.px, lastY = d.py;
    for (let i = 0; i < a.length && count < trailPoints.length; i++) {
      const q = a[i], x = R * q.x, y = R * q.y, age = (now - q.t) / life;
      let ds = Math.hypot(x - lastX, y - lastY);
      if (i && ds < 2.05 && i < a.length - 1 && age < 1) continue;
      if (count > 1) {
        let prev = trailPoints[count - 2];
        if ((lastX - prev.x) * (x - lastX) + (lastY - prev.y) * (y - lastY) < -0.12 * ds * Math.hypot(lastX - prev.x, lastY - prev.y)) break;
      }
      const f = ds > 1e-3 ? clamp((maxLen - total) / ds) : 1;
      total += ds * f;
      let p = trailPoints[count++];
      p.x = lastX = mix(lastX, x, f);
      p.y = lastY = mix(lastY, y, f);
      p.age = age;
      p.s = total;
      if (age >= 1 || total >= maxLen - 0.1) break;
    }
    if (count < 2 || total < r * 0.89) return;
    const begin = trailPoints[0], end = trailPoints[count - 1];
    const gain = op * smooth((total / r - 0.89) / 1.05) * (0.76 + 0.065 * pull) * clamp(r / 8);
    if (gain < 0.01) return;
    const rot = d.i % 2 === 0 ? -1 : 1;
    for (let i = 0; i < count; i++) {
      const p = trailPoints[i], u = trailPoints[Math.max(0, i - 1)], v = trailPoints[Math.min(count - 1, i + 1)];
      const nx = v.y - u.y, ny = u.x - v.x, len = Math.max(0.01, Math.hypot(nx, ny));
      p.nx = nx / len;
      p.ny = ny / len;
      p.fade = clamp(1 - Math.max(p.s / total, p.age));
    }
    const tint = trailTint[d.k], gradient = ctx.createLinearGradient(begin.x, begin.y, end.x, end.y);
    gradient.addColorStop(0, "#ddf8ff");
    gradient.addColorStop(0.36, tint);
    gradient.addColorStop(0.76, tint + "7d");
    gradient.addColorStop(1, tint + "00");
    function ribbon(width, offset, alpha, style) {
      ctx.globalAlpha = alpha * gain;
      ctx.fillStyle = style;
      ctx.beginPath();
      for (let j = 0; j < 2 * count; j++) {
        const first = j < count, p = trailPoints[first ? j : 2 * count - 1 - j], band = r * (offset * rot + (first ? width : -width)) * p.fade;
        ctx.lineTo(p.x + p.nx * band, p.y + p.ny * band);
      }
      ctx.closePath();
      ctx.fill();
    }
    ribbon(0.95, 0, 0.105, gradient);
    ribbon(0.57, 0, 0.22, gradient);
    ribbon(0.29, 0.028, 0.42, gradient);
    ribbon(0.066, 0.055, 0.78, gradient);
    ribbon(0.031, -0.43, 0.56, gradient);
    ribbon(0.022, 0.6, 0.41, gradient);
    for (let i = 1; i < count; i++) {
      const p = trailPoints[i], prev = trailPoints[i - 1];
      if (p.s < 0.67 * r) continue;
      const amt = gain * p.fade * Math.min(0.54, (p.s - prev.s) / r);
      light(d.k === 1 ? lilac : glow, p.x, p.y, r * (0.44 + 0.9 * p.fade), amt * 0.67);
    }
  }
  function orbit(t) {
    const pull = smooth(t / 0.56), collapse = smooth((t - 1.67) / 0.32), g = (1 + 0.09 * pull) * (1 - collapse);
    const turn = ang + (slow ? 0 : t * t * 1.42);
    for (let d of ordered) {
      let u = clamp((t - d.wait) / d.span), p = u * u, base = Math.hypot(d.x, d.yp);
      let a = Math.atan2(d.yp, d.x) + t * t * 1.23 + p * 3.12;
      let radius = (base + 0.054 * sin(PI * u)) * (1 - u ** 2.65);
      d.u = u;
      d.phi = a;
      d.dist = radius;
      d.px = R * radius * cos(a);
      d.py = R * radius * sin(a);
      d.scale = R * d.size * (1 - u ** 2.15);
      d.rot = 0.14 * sin(d.i + ang * 2) + 4.5 * p;
      d.opacity = mix(d.vis * d.bright, 0.96, smooth(u * 2.1));
      d.front = mix(smooth((d.z + 0.42) / 0.42), 1, smooth(u * 2.6));
      if (!slow) rememberDie(d, last);
      gemAt(d, d.px, d.py, d.scale, d.rot, d.opacity * (1 - d.front));
    }
    if (g > 1e-3) {
      ctx.save();
      ctx.scale(g, g);
      sphere(0, turn);
      ctx.restore();
      if (t > 0) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        light(ring, 0, 0, 0.694 * R * g, pull * 0.89);
        light(ring, 0, 0, R * (1.29 + 0.12 * sin(t * 3)) * (1 - collapse * 0.71), 0.27 * pull * (1 - collapse));
        const arm = pull * (1 - smooth((t - 1.31) / 0.51));
        if (arm > 2e-3) {
          for (let j = 0; j < 5; j++) {
            let a = turn * 1.21 + j * T / 5 + 0.18 * sin(j * 19), len = 1 + 0.18 * sin(j * 3 + t * 4);
            for (let i = 0; i < 64; i++) {
              let k = i / 64, f = a - 1.66 * k, r = R * (0.47 + k * k * 0.77 * len), w = R * (0.064 + 0.055 * k);
              light(glow, r * cos(f), r * sin(f), w, arm * (1 - k * k) * (0.24 + 0.36 * cos(k * 9 - t * 6 + j) ** 4));
            }
          }
        }
        ctx.restore();
      }
    }
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let d of ordered) comet(d, last, pull);
    ctx.restore();
    for (let d of ordered) gemAt(d, d.px, d.py, d.scale, d.rot, d.opacity * d.front);
  }
  for (let d of dice) {
    d.wait = d.i * 7 % dice.length / dice.length * 0.79;
    d.span = 0.79 + 0.14 * starRand();
  }
  function flare(t) {
    if (t < 1.76 || t > 2.86) return;
    let f = smooth((t - 1.76) / 0.26), hit = Math.exp(-(((t - 2.06) / 0.078) ** 2)), b = Math.exp(-(((t - burstTime) / 0.085) ** 2)), fade = 1 - smooth((t - 2.28) / 0.38);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    light(fog, 0, 0, R * 1.4, (0.49 * f + 0.48 * hit) * fade);
    light(glow, 0, 0, R * (0.32 + 0.83 * hit + 0.9 * b), f * fade);
    light(glow, 0, 0, R * (0.24 + hit * 1.09 + b), f * fade);
    let a = smooth((t - 1.93) / 0.13) * fade;
    if (a > 1e-3) {
      let w = R * (1.55 + 0.4 * b) * a, h = R * (0.33 + 0.25 * hit + 0.3 * b) * a;
      light(glow, 0, 0, w, 0.99, h * 0.37);
      light(glow, 0, 0, w * 0.083, 0.86, h * 1.85);
      for (let i = 5; i > 0; i--) {
        let k = i / 5;
        ctx.save();
        ctx.scale(w * k, h * k);
        ctx.fillStyle = i > 2 ? "#4aaaff" : "#eeffff";
        ctx.globalAlpha = 0.5 * a;
        ctx.beginPath();
        ctx.moveTo(-1, 0);
        ctx.bezierCurveTo(-0.09, -0.03, -0.045, -0.13, 0, -1);
        ctx.bezierCurveTo(0.045, -0.13, 0.09, -0.03, 1, 0);
        ctx.bezierCurveTo(0.09, 0.03, 0.045, 0.13, 0, 1);
        ctx.bezierCurveTo(-0.045, 0.13, -0.09, 0.03, -1, 0);
        ctx.fill();
        ctx.restore();
      }
      const aperture = smooth((t - 2.11) / 0.1) * (1 - smooth((t - 2.24) / 0.08));
      if (aperture > 0) {
        ctx.save();
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 0.88 * aperture;
        ctx.scale(w * 0.36 * aperture, h * 0.54 * aperture);
        ctx.fillStyle = "#071948";
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
  }
  function explode(t) {
    if (t < 0 || t > 1.85) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    let p = 1 - Math.exp(-5.4 * t), o = 1 - smooth(t / 0.73);
    light(ring, 0, 0, R * 2.27 * p, o * 0.91);
    light(ring, 0, 0, R * 1.94 * p, 0.36 * o);
    light(fog, 0, 0, R * 1.53, o * 0.83);
    for (let d of rays) {
      let u = clamp(t / d.l), v = 1 - (1 - u) ** 4;
      if (u >= 1) continue;
      let a = d.a, r = R * d.r * v, dx = cos(a), dy = sin(a), x = r * dx, y = r * dy;
      let len = R * d.r * (v - 1 + (1 - Math.max(0, u - 0.047)) ** 4), op = (1 - u ** 1.2) * d.b;
      ctx.strokeStyle = d.phase < 2 ? "#a296ff" : d.phase < 4 ? "#69c6ff" : "#ebfbff";
      ctx.globalAlpha = op;
      ctx.lineWidth = d.w;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - dx * len, y - dy * len);
      ctx.stroke();
      if (d.w > 0.6) light(glow, x, y, d.w * 9, op * (0.58 + 0.4 * cos(17 * t + d.phase)));
    }
    ctx.restore();
  }
  function result(t) {
    if (t < 0) return;
    let size = Math.min(W * 0.15, H * 0.28), gap = W * 0.317;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    light(fog, 0, -8, W * 0.72, 0.39 * smooth(t / 0.5), size * (done ? 1.51 : 2.7));
    ctx.restore();
    for (let i = 0; i < 3; i++) {
      let u = clamp((t - [0.015, 0.068, 0.032][i]) / 0.99), j = i - 1;
      if (u <= 0) continue;
      let pos = 1 - (1 - u) ** 5 + sin(PI * u) * 0.22 * (1 - u), lift = sin(PI * (1 - (1 - u) ** 3));
      let x = j * gap * pos, y = -9 * pos + lift * size * (i === 1 ? -1.59 : i === 0 ? 0.58 : 0.81);
      let pop = 1 - (1 - u) ** 4 + 0.23 * lift - 0.046 * sin(2 * PI * u) ** 2;
      let r = size * pop, rot = (i === 1 ? 1 : -1) * ((1 - u) ** 3 * 5.5 - 0.14 * sin(T * u)), alpha = smooth(u / 0.13);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      light(glow, x, y, r * (done ? 1.53 : 1.9), 0.44 * alpha);
      ctx.restore();
      gemAt(picks[i], x, y, r, rot, alpha);
      let f = smooth((t - 0.75 - i * 0.065) / 0.35);
      if (f > 0) {
        ctx.save();
        ctx.globalAlpha = f;
        ctx.textAlign = "center";
        ctx.fillStyle = "#f4f6ff";
        ctx.font = "600 17px system-ui";
        ctx.fillText(labels[i][picks[i].n], gap * j, size + 26 + 7 * (1 - f));
        ctx.restore();
      }
    }
  }
  function frame(now) {
    if (disposed) return;
    raf = requestAnimationFrame(frame);
    if (!R) return;
    let dt = Math.max(0, Math.min(64, now - last));
    last = now;
    if (!rolled && !drag) {
      const decay = Math.exp(-dt / 340);
      turnBall(-vy * 340 * (1 - decay), vx * 340 * (1 - decay), 0);
      vx *= decay;
      vy *= decay;
      drift += (1 - drift) * (1 - Math.exp(-dt / 640));
      if (!slow) {
        let a = dt * rate * drift;
        turnBall(0.1644 * a, 0.9525 * a, -0.254 * a);
      }
    }
    if (!slow) ang += dt * rate;
    if (done && frame.settled && slow) return;
    frame.settled = !!rolled && now - rolled > 4200;
    ctx.clearRect(-W / 2 - 16, -H / 2 - 1, W + 32, H + 2);
    if (!rolled) {
      project();
      orbit(0);
      return;
    }
    const t = slow ? finish : Math.max(0, (now - rolled) / 1e3);
    if (t < 2) orbit(t);
    if (previous) {
      const f = smooth(t / 0.42);
      if (f < 1) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = 1 - f;
        ctx.drawImage(previous, 0, 0, cv.width, cv.height);
        ctx.restore();
      } else previous = null;
    }
    flare(t);
    explode(t - burstTime);
    result(t - burstTime);
    if (t >= finish && !done) {
      done = true;
      resolveDice(picks.map((d) => ({ k: d.k, n: d.n, name: labels[d.k][d.n], symbol: glyphs[d.k][d.n] })));
    }
  }
  function moveBall(dx, dy, ms) {
    let x = dx / R, y = dy / R;
    turnBall(-y, x, 0);
    const scale = Math.max(8, ms, Math.hypot(x, y) / 7e-3);
    const weight = 1 - Math.exp(-Math.max(8, ms) / 34);
    vx = mix(vx, x / scale, weight);
    vy = mix(vy, y / scale, weight);
  }
  cv.onpointerdown = (e) => {
    if (!R || rolled || drag || e.button !== 0) return;
    drag = e;
    vx = vy = drift = 0;
    cv.setPointerCapture(e.pointerId);
  };
  cv.onpointermove = (e) => {
    if (!drag || e.pointerId !== drag.pointerId) return;
    moveBall(e.clientX - drag.clientX, e.clientY - drag.clientY, e.timeStamp - drag.timeStamp);
    drag = e;
  };
  cv.onlostpointercapture = cv.onpointerup = cv.onpointercancel = (e) => {
    if (!drag || e.pointerId !== drag.pointerId) return;
    if (slow || e.type === "pointercancel" || e.timeStamp - drag.timeStamp > 85) vx = vy = 0;
    drag = null;
  };
  cv.onkeydown = (e) => {
    if (rolled) return;
    const delta = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (delta) {
      e.preventDefault();
      turnBall(-delta[1] * 0.2, delta[0] * 0.2, 0);
    }
  };
  const loaded = Promise.all([ice.decode(), ...field.map((im) => im.decode())]).then(() => {
    if (disposed) return;
    prepareHole();
    bakeFacets();
    dice.forEach((d) => d.pic = gem(d));
    resize();
    raf = requestAnimationFrame(frame);
  });
  function reset() {
    clearWakes();
    previous = null;
    frame.settled = false;
    rolled = 0;
    done = false;
    picks = [];
    cv.style.cursor = "";
  }
  function roll() {
    if (rolled) reset();
    drag = null;
    vx = vy = 0;
    project();
    cv.style.cursor = "default";
    picks = [0, 1, 2].map((k) => {
      let d = { k, n: Math.floor(random() * 12) };
      d.pic = gem(d);
      return d;
    });
    rolled = performance.now() || 0.01;
  }
  function dispose() {
    disposed = true;
    observer.disconnect();
    cancelAnimationFrame(raf);
    cv.onpointerdown = cv.onpointermove = cv.onpointerup = cv.onpointercancel = cv.onlostpointercapture = cv.onkeydown = null;
  }
  return { loaded, resize, roll, reset, dispose };
}
