import { createApp } from 'vue'
import App from './App.vue'
import './style.css'
import { init } from './astro.js'
init()
  .then(() => createApp(App).mount('#app'))
  .catch((err) => {
    console.error(err)
    document.querySelector('#app').innerText = '无法加载星历，请用新版 Safari 或 Chrome 打开。'
  })
