# MBTI 首页动效
适用 Vue 3.2+ 的 Web 项目（Vite）。将整个 MbtiMotion 文件夹放到 src/components 下，在页面中使用以下代码。

```vue
<script setup>
import MbtiMotion from './components/MbtiMotion/MbtiMotion.vue'
function onAnswer(choice) {
  console.log('第 1 题', choice)
}
</script>
<template>
  <MbtiMotion @answer="onAnswer" />
</template>
```
此示例以 src/App.vue 为入口。组件实际依赖 assets/planet.png，需保留相对目录。猫、星环、眼睛、按钮等 SVG 图层已内嵌在组件中。assets/idle.gif 是独立待机备选素材，source 为设计源文件，preview/index.html 是离线效果演示，均可不随项目部署。
点击开始后约 1.7 秒进入第 1 题。start 和 ready 分别表示开始和转场完成。answer 返回 A 或 B。back、profile、manual、exit 供父页面绑定返回、我的 MBTI、手动设置及退出。可通过组件 ref 调用 start() 和 reset()。本组件未实现剩余 23 题或计分。
