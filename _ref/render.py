#!/usr/bin/env python
"""Render a uni-app SFC page to a browser preview with Vue 3.

Reuses the real <template>, <script> (Options API) and <style> blocks; rpx is
converted to px for a 390px screen. uni-app tags map to HTML: <image> -> <img>,
<view>/<text>/<scroll-view> stay custom elements styled by preview CSS.

Usage:
  python render.py <sfc> <out.html> [screen_height] [init_js] [theme]

`init_js` runs after mount (e.g. "__vm.tabIndex = 1"), `theme` is light|dark and
only affects the mock status bar. Pages are served over http from _ref/ so that
`/static/...` assets resolve (see _ref/serve.py).
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(r"D:\jqm-uni-app")
SCREEN_W = 390
SCALE = SCREEN_W / 750
VUE_SRC = "/vue.global.prod.js"


def to_px(text: str) -> str:
    return re.sub(r"(-?\d+(?:\.\d+)?)rpx",
                  lambda m: f"{float(m.group(1)) * SCALE:.3f}px", text)


def extract(src: str, tag: str):
    return re.findall(rf"<{tag}[^>]*>(.*?)</{tag}>", src, re.S)


def placeholder_css(tpl: str, css: str) -> str:
    out = []
    for cls in set(re.findall(r'placeholder-class="([^"]+)"', tpl)):
        m = re.search(rf"\.{re.escape(cls)}\s*\{{([^}}]*)\}}", css, re.S)
        if not m:
            continue
        decls = m.group(1)
        out.append(f'[placeholder-class="{cls}"]::placeholder {{{decls}}}')
        out.append(f'[placeholder-class="{cls}"] {{ color: inherit; }}')
    return "\n".join(out)


def build(sfc_path: Path, out_path: Path, height=844, init_js="", theme="light"):
    src = sfc_path.read_text(encoding="utf-8")
    tpl = extract(src, "template")[0]
    scripts = extract(src, "script")
    styles = extract(src, "style")

    css = "\n".join(to_px(s) for s in styles)

    preview_tpl = tpl
    preview_tpl = re.sub(r"<image\b", "<img", preview_tpl)
    preview_tpl = preview_tpl.replace("</image>", "</img>")
    preview_tpl = to_px(preview_tpl)

    code = "\n".join(scripts)
    code = code.replace("export default", "const __sfc =")
    code = re.sub(r'(?ms)^\s*import\s+.*?from\s+[\'"][^\'"]+[\'"];?\s*$', "", code)

    stub = """
const __noop = () => ({});
const __nav = (window.__nav = []);
const __record = (name) => (opts) => {
  __nav.push(name + ':' + ((opts && opts.url) || '') + (opts && opts.delta ? (' delta=' + opts.delta) : ''));
  if (opts && opts.complete) setTimeout(opts.complete, 0);
  if (opts && opts.success) setTimeout(opts.success, 0);
};
const uni = new Proxy({}, { get: (t, k) => (['navigateTo', 'reLaunch', 'redirectTo', 'navigateBack', 'switchTab'].includes(k) ? __record(k) : __noop) });
const getApp = () => ({ globalData: { activeTab: 0 } });
const getCurrentPages = () => [];
"""

    sb_dark = theme == "dark"
    sb_color = "#fff" if sb_dark else "#111"
    sb_bar = "#fff" if sb_dark else "#111"

    html = f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<title>{sfc_path.stem} preview</title>
<style>
  * {{ box-sizing: border-box; }}
  html, body {{ margin: 0; padding: 0; background: #e9ecf1; }}
  body {{
    width: {SCREEN_W}px;
    font-family: -apple-system, "PingFang SC", "Microsoft YaHei", "Helvetica Neue", sans-serif;
    -webkit-font-smoothing: antialiased;
  }}
  view, scroll-view, swiper, swiper-item, textarea, input {{ display: block; }}
  text {{ display: inline; }}
  image, img {{ display: block; }}
  #app {{
    width: {SCREEN_W}px;
    height: {height}px;
    overflow: hidden;
    position: relative;
    transform: translateZ(0);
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
  .mock-sb .sig i {{ display: block; width: 3px; margin-left: 2px; background: {sb_bar}; border-radius: 1px; }}
  .mock-sb .sig i:nth-child(1) {{ height: 4px; }}
  .mock-sb .sig i:nth-child(2) {{ height: 6px; }}
  .mock-sb .sig i:nth-child(3) {{ height: 8px; }}
  .mock-sb .sig i:nth-child(4) {{ height: 10px; }}
  .mock-sb .wifi {{ width: 14px; height: 10px; margin-right: 7px;
    background: radial-gradient(circle at 50% 100%, transparent 52%, {sb_bar} 53%, {sb_bar} 68%, transparent 69%); }}
  .mock-sb .batt {{ position: relative; width: 22px; height: 11px; border: 1px solid {sb_bar}; border-radius: 3px; }}
  .mock-sb .batt::before {{ content: ''; position: absolute; inset: 1px; width: 68%; background: {sb_bar}; border-radius: 1px; }}
  .mock-sb .batt::after {{ content: ''; position: absolute; right: -3px; top: 3px; width: 2px; height: 4px;
    background: {sb_bar}; border-radius: 0 1px 1px 0; }}
  {css}
  {placeholder_css(tpl, css)}
</style>
</head>
<body>
<div id="app"></div>
<script src="{VUE_SRC}"></script>
<script>
{stub}
{code}
__sfc.template = {json.dumps(preview_tpl, ensure_ascii=False)};
const __vm = Vue.createApp(__sfc).mount('#app');
window.__vm = __vm;
{init_js}
const sb = document.createElement('div');
sb.className = 'mock-sb';
sb.innerHTML = '<span class="t">9:41</span><span class="r"><span class="sig"><i></i><i></i><i></i><i></i></span><span class="wifi"></span><span class="batt"></span></span>';
document.body.appendChild(sb);
</script>
</body>
</html>
"""
    out_path.write_text(html, encoding="utf-8")
    print("wrote", out_path, len(html))


if __name__ == "__main__":
    sfc = Path(sys.argv[1])
    out = Path(sys.argv[2])
    h = int(sys.argv[3]) if len(sys.argv) > 3 else 844
    init = sys.argv[4] if len(sys.argv) > 4 else ""
    theme = sys.argv[5] if len(sys.argv) > 5 else "light"
    build(sfc, out, h, init, theme)
