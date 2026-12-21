# 星盘（本命盘）

社区「星盘」入口对应的离线占星工具，页面为 `pages/community/astrology-chart.vue`。

## 计算与数据

- 行星、宫位（Placidus，极区回退整宫制）、星座与轴点的天文计算来自 `circular-natal-horoscope-js@1.1.0`（Unlicense，许可见 `vendor/circular-natal-horoscope.LICENSE`）。当前版本已用 esbuild 打包成 ESM，便于 uni-app / H5 直接引用。
- `data.js` 中的星座、星体、宫位、相位与中文文案是为本页面编写的数据；主要城市坐标取市中心附近，找不到城市时可在表单里手动填写经纬度。
- 现代盘：十大行星 + 北交点 + 莉莉丝 + 上升/天顶；古典盘：日月水金火木土 + 上升/天顶。相位只计算主要相位（合、六合、刑、拱、冲），容许度见 `data.js`。
- `interpretations.js` 的「本命解读」是根据落点生成的本地参考文案，不调用网络模型。
- 档案保存在设备本地存储 `rikalm_astro_profiles_v1`，不涉及后端接口。

## 字体

`static/fonts/astro-symbols.woff2` 是 Noto Sans Symbols 2 的子集（仅星座、行星符号），SIL Open Font License 1.1，许可见同目录 `astro-symbols.LICENSE.txt`。页面 CSS 直接加载它；盘面 SVG 以内嵌 base64 的方式带上字体，避免 Android 系统字体缺少占星符号。
