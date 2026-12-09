#!/usr/bin/env python
"""Build static previews for the community pages.

The real SFC template/script/style blocks are reused. Local components are
inlined recursively, and the API module is replaced with the mock data source so
the pages can render without uni-app / a backend.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(r"D:\jqm-uni-app")
APP = ROOT / "jqm_app"
REF = ROOT / "_ref"
OUT = REF / "previews"
SCREEN_W = 390
SCALE = SCREEN_W / 750
CHROME = Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")
BASE_URL = "http://127.0.0.1:8899"


def to_px(text: str) -> str:
    return re.sub(r"(-?\d+(?:\.\d+)?)rpx",
                  lambda m: f"{float(m.group(1)) * SCALE:.3f}px", text)


def extract_block(src: str, tag: str):
    open_re = re.compile(rf"<{tag}(\s[^>]*)?>", re.I)
    close = f"</{tag}>"
    m = open_re.search(src)
    if not m:
        return None
    start = m.end()
    depth = 1
    pos = start
    while depth:
        nxt_open = open_re.search(src, pos)
        nxt_close = src.find(close, pos)
        if nxt_close == -1:
            return None
        if nxt_open and nxt_open.start() < nxt_close:
            depth += 1
            pos = nxt_open.end()
        else:
            depth -= 1
            if depth == 0:
                return src[start:nxt_close]
            pos = nxt_close + len(close)
    return None


def extract_styles(src: str):
    styles = []
    pos = 0
    while True:
        m = re.search(r"<style(\s[^>]*)?>", src[pos:], re.I)
        if not m:
            return styles
        start = pos + m.end()
        end = src.find("</style>", start)
        if end == -1:
            return styles
        styles.append(src[start:end])
        pos = end + len("</style>")


def strip_imports(code: str) -> str:
    out = []
    skipping = False
    for line in code.splitlines():
        if not skipping and re.match(r"\s*import\b", line):
            if re.search(r"from\s+['\"]", line) or re.match(r"\s*import\s+['\"]", line):
                continue
            skipping = True
            continue
        if skipping:
            if re.search(r"from\s+['\"]", line):
                skipping = False
            continue
        out.append(line)
    return "\n".join(out)


def vue_imports(code: str):
    return re.findall(r"import\s+(\w+)\s+from\s+['\"]([^'\"]+\.vue)['\"]", code)


def fix_template(tpl: str) -> str:
    tpl = re.sub(r"<image\b", "<img", tpl)
    tpl = tpl.replace("</image>", "</img>")
    return to_px(tpl)


def resolve_vue_import(path: Path, rel: str) -> Path:
    if rel.startswith("@/"):
        return (APP / rel[2:]).resolve()
    return (path.parent / rel).resolve()


def build_component(path: Path, var: str, css_parts, tpl_parts, depth=0):
    src = path.read_text(encoding="utf-8")
    tpl = extract_block(src, "template") or ""
    code = extract_block(src, "script") or ""
    for style in extract_styles(src):
        css_parts.append(to_px(style))
    tpl_parts.append(tpl)

    prelude = []
    for name, rel in vue_imports(code):
        child = resolve_vue_import(path, rel)
        child_var = f"{var}_{name}"
        prelude.append(build_component(child, child_var, css_parts, tpl_parts, depth + 1))
        prelude.append(f"const {name} = {child_var};")

    code = strip_imports(code)
    code = code.replace("export default", f"const {var} =")
    fixed = fix_template(tpl)
    body = "\n".join(prelude) + "\n" + code
    body += f"\n{var}.template = {json.dumps(fixed, ensure_ascii=False)};\n"
    return body


def mock_runtime() -> str:
    mock_src = (APP / "api" / "mock" / "community.mock.js").read_text(encoding="utf-8")
    mock_src = re.sub(r"(?m)^export\s+", "", mock_src)
    adapters = """
const getFeed = fetchFeed;
const getPostDetail = fetchPostDetail;
const likePost = setPostLike;
const collectPost = setPostCollect;
const followUser = setFollow;
const likeAiCharacter = setAiLike;
const getComments = fetchComments;
const addComment = createComment;
const likeComment = setCommentLike;
const getDanmaku = fetchDanmaku;
const sendDanmaku = createDanmaku;
const apiSendDanmaku = createDanmaku;
const getAiCharacter = fetchAiCharacter;
const getAiMessages = fetchAiMessages;
const sendAiMessage = createAiMessage;
const formatCount = function (value) {
  const num = Number(value) || 0;
  if (num >= 10000) return (num / 10000).toFixed(1).replace(/\\.0$/, '') + 'w';
  if (num >= 1000) return (num / 1000).toFixed(1).replace(/\\.0$/, '') + 'k';
  return String(num);
};
const formatDuration = function (seconds) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
};
const startRecord = () => false;
const stopRecord = () => {};
const cancelRecord = () => {};
"""
    return mock_src + "\n" + adapters


def placeholder_css(tpl: str, css: str) -> str:
    out = []
    for cls in set(re.findall(r'placeholder-class="([^"]+)"', tpl)):
        m = re.search(rf"\.{re.escape(cls)}\s*\{{([^}}]*)\}}", css, re.S)
        if not m:
            continue
        out.append(f'[placeholder-class="{cls}"]::placeholder {{{m.group(1)}}}')
    return "\n".join(out)


def build_page(name: str, vue_rel: str, height: int, load_opts: dict, init_js: str, theme: str):
    vue_path = APP / vue_rel
    src = vue_path.read_text(encoding="utf-8")
    tpl = extract_block(src, "template") or ""
    code = extract_block(src, "script") or ""

    css_parts, tpl_parts = [], [tpl]
    prelude_parts = []
    for comp, rel in vue_imports(code):
        child = resolve_vue_import(vue_path, rel)
        var = "__cmp_" + comp
        prelude_parts.append(build_component(child, var, css_parts, tpl_parts))
        prelude_parts.append(f"const {comp} = {var};")

    for style in extract_styles(src):
        css_parts.append(to_px(style))

    code = strip_imports(code)
    code = code.replace("export default", "const __page =")
    fixed = fix_template(tpl)
    page_js = "\n".join(prelude_parts) + "\n" + code
    page_js += f"\n__page.template = {json.dumps(fixed, ensure_ascii=False)};\n"

    css = "\n".join(css_parts)
    ph = "\n".join(placeholder_css(t, css) for t in tpl_parts)

    dark = theme == "dark"
    sb_color = "#fff" if dark else "#111"

    html = f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<title>{name}</title>
<style>
  * {{ box-sizing: border-box; }}
  html, body {{ margin: 0; padding: 0; background: #e9ecf1; }}
  body {{
    width: {SCREEN_W}px;
    font-family: -apple-system, "PingFang SC", "Microsoft YaHei", "Helvetica Neue", sans-serif;
    -webkit-font-smoothing: antialiased;
  }}
  view, scroll-view, swiper, swiper-item {{ display: block; }}
  text {{ display: inline; }}
  image, img {{ display: block; }}
  input {{
    display: block; border: none; outline: none; background: transparent;
    font: inherit; color: inherit; padding: 0; margin: 0; min-width: 0;
  }}
  scroll-view {{ overflow-y: auto; }}
  #app {{
    width: {SCREEN_W}px;
    height: {height}px;
    overflow: hidden;
    position: relative;
    background: #fff;
    --status-bar-height: 44px;
  }}
  #app > * {{ min-height: {height}px; }}
  .mock-sb {{
    position: fixed; top: 0; left: 0; width: {SCREEN_W}px; height: 44px;
    display: flex; align-items: center; justify-content: space-between;
    padding: 0 26px; z-index: 9999; pointer-events: none;
    color: {sb_color}; font-family: -apple-system, "Helvetica Neue", Arial, sans-serif;
  }}
  .mock-sb .t {{ font-size: 15px; font-weight: 600; letter-spacing: .2px; }}
  .mock-sb .r {{ display: flex; align-items: center; }}
  .mock-sb .sig {{ display: flex; align-items: flex-end; margin-right: 6px; }}
  .mock-sb .sig i {{ display: block; width: 3px; margin-left: 2px; background: {sb_color}; border-radius: 1px; }}
  .mock-sb .sig i:nth-child(1) {{ height: 4px; }}
  .mock-sb .sig i:nth-child(2) {{ height: 6px; }}
  .mock-sb .sig i:nth-child(3) {{ height: 8px; }}
  .mock-sb .sig i:nth-child(4) {{ height: 10px; }}
  .mock-sb .wifi {{ width: 14px; height: 10px; margin-right: 7px;
    background: radial-gradient(circle at 50% 100%, transparent 52%, {sb_color} 53%, {sb_color} 68%, transparent 69%); }}
  .mock-sb .batt {{ position: relative; width: 22px; height: 11px; border: 1px solid {sb_color}; border-radius: 3px; }}
  .mock-sb .batt::before {{ content: ''; position: absolute; inset: 1px; width: 68%; background: {sb_color}; border-radius: 1px; }}
  .mock-sb .batt::after {{ content: ''; position: absolute; right: -3px; top: 3px; width: 2px; height: 4px;
    background: {sb_color}; border-radius: 0 1px 1px 0; }}
  {css}
  {ph}
</style>
</head>
<body>
<div id="app"></div>
<script src="/vue.global.prod.js"></script>
<script>
const __noop = () => ({{}});
const __nav = (window.__nav = []);
const __record = (name) => (opts) => {{
  __nav.push(name + ':' + ((opts && opts.url) || '') + (opts && opts.delta ? (' delta=' + opts.delta) : ''));
  if (opts && opts.complete) setTimeout(opts.complete, 0);
  if (opts && opts.success) setTimeout(opts.success, 0);
}};
const uni = new Proxy({{}}, {{ get: (t, k) => (['navigateTo', 'reLaunch', 'redirectTo', 'navigateBack', 'switchTab'].includes(k) ? __record(k) : __noop) }});
const getApp = () => ({{ globalData: {{ activeTab: 0 }} }});
const getCurrentPages = () => [];
{mock_runtime()}
{page_js}
const __vm = Vue.createApp(__page).mount('#app');
window.__vm = __vm;
const __opts = {json.dumps(load_opts, ensure_ascii=False)};
const __load = (__vm.$options && __vm.$options.onLoad) || __vm.onLoad;
if (typeof __load === 'function') __load.call(__vm, __opts);
{init_js}
const sb = document.createElement('div');
sb.className = 'mock-sb';
sb.innerHTML = '<span class="t">9:41</span><span class="r"><span class="sig"><i></i><i></i><i></i><i></i></span><span class="wifi"></span><span class="batt"></span></span>';
document.body.appendChild(sb);
</script>
</body>
</html>
"""
    path = OUT / f"{name}.html"
    path.write_text(html, encoding="utf-8")
    return path


SCENES = [
    ("community", "pages/community/community.vue", 844, {}, "getApp().globalData.activeTab = 1; __vm.globalTab = 1;", "light"),
    ("video", "pages/community/video-detail.vue", 844, {"id": "p_video_001"}, "", "dark"),
    ("video-comments", "pages/community/video-detail.vue", 844, {"id": "p_video_001"},
     "", "dark"),
    ("article", "pages/community/article-detail.vue", 900, {"id": "p_article_001"}, "", "light"),
    ("ai-chat", "pages/community/ai-chat.vue", 844, {"id": "ai_qiye"}, "", "dark"),
    ("ai-call", "pages/community/ai-call.vue", 844, {"id": "ai_qiye"}, "", "dark"),
    ("ai-profile", "pages/community/ai-profile.vue", 900, {"id": "ai_qiye"}, "", "dark"),
]

SHOTS = [
    {"name": "community", "height": 844, "wait": 2200},
    {"name": "video", "height": 844, "wait": 3200},
    {"name": "video-comments", "height": 844, "wait": 1800,
     "evalExpr": "__vm.commentVisible = true", "evalWait": 1400},
    {"name": "article", "height": 900, "wait": 2600},
    {"name": "article-full", "page": "article", "height": 900, "wait": 2600, "full": True,
     "evalExpr": "(() => { const a = document.getElementById('app'); a.style.height = 'auto'; a.style.overflow = 'visible'; document.querySelector('.input-bar').style.display = 'none'; })()"},
    {"name": "article-text", "page": "article", "height": 900, "wait": 2400,
     "evalExpr": "__vm.inputMode = 'text'; __vm.inputText = '耳机一戴，谁都不爱'; __vm.inputFocused = false;"},
    {"name": "ai-chat", "height": 844, "wait": 2600},
    {"name": "ai-chat-sent", "page": "ai-chat", "height": 844, "wait": 2600,
     "evalExpr": "__vm.inputMode = 'text'; __vm.sendText('今天有点累');", "evalWait": 2400},
    {"name": "ai-call", "height": 844, "wait": 2400},
    {"name": "ai-profile", "height": 900, "wait": 2600},
    {"name": "ai-profile-full", "page": "ai-profile", "height": 900, "wait": 2600, "full": True,
     "evalExpr": "(() => { const a = document.getElementById('app'); a.style.height = 'auto'; a.style.overflow = 'visible'; document.querySelector('.nav').style.position = 'absolute'; })()"},
]


def shoot(name: str, height: int):
    url = f"{BASE_URL}/previews/{name}.html"
    shot = OUT / f"{name}.png"
    profile = OUT.parent / "chrome-profile"
    profile.mkdir(exist_ok=True)
    subprocess.run([
        str(CHROME), "--headless=new", "--disable-gpu", "--no-sandbox",
        "--disable-crash-reporter", "--disable-dev-shm-usage", "--no-first-run",
        f"--user-data-dir={profile}", "--hide-scrollbars",
        "--force-device-scale-factor=2", f"--window-size={SCREEN_W},{height}",
        f"--screenshot={shot}", "--virtual-time-budget=6000", url
    ], check=False, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return shot


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    only = set(sys.argv[1:])
    for name, vue, height, opts, init, theme in SCENES:
        if only and name not in only:
            continue
        p = build_page(name, vue, height, opts, init, theme)
        print("built", p.name)

    scenes = []
    for item in SHOTS:
        if only and item["name"] not in only:
            continue
        scenes.append({
            "url": f"{BASE_URL}/previews/{item.get('page', item['name'])}.html",
            "out": str(OUT / f"{item['name']}.png").replace("\\", "/"),
            "width": SCREEN_W,
            "height": item["height"],
            "wait": item["wait"],
            "evalExpr": item.get("evalExpr", ""),
            "evalWait": item.get("evalWait", 900),
            "full": item.get("full", False)
        })
    scenes_path = OUT / "scenes.json"
    scenes_path.write_text(json.dumps(scenes, ensure_ascii=False, indent=2), encoding="utf-8")
    print("scenes", scenes_path)
