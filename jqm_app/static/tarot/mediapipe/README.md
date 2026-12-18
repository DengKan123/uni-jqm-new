# 智慧卡手势识别静态资源

本目录资源随 H5/App 静态包一起发布，手势模式不再依赖运行时下载海外 CDN。

- `vision_bundle.mjs`、`wasm/*`：`@mediapipe/tasks-vision@0.10.14`
  - 来源：https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/
  - 许可：Apache-2.0，见同目录 `LICENSE`
- `hand_landmarker.task`：MediaPipe Hand Landmarker（float16，1）
  - 来源：https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task
  - 校验 MD5：`15318430ea3851670fe9914116a9cfad`
  - 许可：Apache-2.0，见同目录 `LICENSE`

`tarotHand.js` 默认读取本地资源；App 的 renderjs 运行在 WebView 视图层，模型用 XHR 读成 ArrayBuffer 后传给 MediaPipe（规避 Android WebView 禁止 `fetch(file://)` 的问题）。本地模块加载失败时会回退到同版本的 jsDelivr 与 Google Storage 地址。
