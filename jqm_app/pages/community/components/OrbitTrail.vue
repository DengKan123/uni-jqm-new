<template>
  <main class="orbit" :class="{reading: mode==='result'}" ref="screen">
    <div class="stars" aria-hidden="true"><i v-for="(star,i) in skyStars" :key="i" :style="star"></i></div>
    <header>
      <button type="button" class="back" aria-label="返回" @click="back"><img class="ui-icon" width="24" height="24" alt="" src="/static/orbit/icons/back.svg" /></button>
      {{ mode==='result' ? '星骰解读' : '星骰' }}
      <button type="button" class="logs" aria-label="投掷记录" :disabled="busy" @click="openDialog('history')"><img class="ui-icon" width="24" height="24" alt="" src="/static/orbit/icons/history.svg" /></button>
    </header>
    <div v-if="mode==='result'" class="asked">{{ question }}</div>
    <div class="sky" ref="skyBox">
      <!-- 原生 Canvas2D 在 onMounted 中挂载，避免被 uni-app 内置 canvas 组件接管后重置缩放矩阵。 -->
    </div>
    <template v-if="mode!=='result'">
      <div class="tip" role="status">{{ tip }}</div>
      <div class="box">
        <div class="row"><b>想问点什么？</b><button type="button" :disabled="busy" class="swap" @click="changeQuestion">↻　换个问题</button></div>
        <label><textarea ref="editor" v-model="question" aria-label="你的问题" :readonly="busy" maxlength="100" placeholder="我该如何面对最近的变化？" @input="tip=idleTip"></textarea><small>{{ question.length }}/100</small></label>
      </div>
      <button type="button" class="go" :disabled="busy||!ready" @click="roll">
        <template v-if="!busy"><img class="ui-icon" width="31" height="30" alt="" src="/static/orbit/icons/shake.svg" />　摇出星骰</template>
        <template v-else>星骰转动中…</template>
      </button>
      <footer><button type="button" @click="allowShake" :disabled="busy||!needsPermission">{{ busy?'静待三颗星骰落定':shakeText }}</button></footer>
    </template>
    <template v-else>
      <section class="sheet" aria-label="星骰逐项解读" aria-live="polite">
        <article v-for="(item,i) in items" :key="item.kind">
          <div class="line">
            <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
              <path v-if="i<2" :d="item.mark" :transform="item.transform" fill="currentColor" stroke="currentColor" stroke-width="13"/>
              <template v-else><path d="M2 10 12 2 22 10V22H2Z" stroke="currentColor" fill="none" stroke-linejoin="round" stroke-width="1.35"/><text x="12" y="18.5" text-anchor="middle" font-size="12" font-weight="600" fill="currentColor">{{ item.n+1 }}</text></template>
            </svg>
            <strong>{{ item.kind }} · {{ item.name }}</strong>
            <span>{{ item.keyword }}</span>
          </div>
          <p>{{ item.description }}</p>
        </article>
      </section>
      <button type="button" class="go consult" @click="consult">
        <img class="ui-icon" width="24" height="24" alt="" src="/static/orbit/icons/consult.svg" />
        咨询师解读
      </button>
      <footer class="more"><button type="button" @click="reset">重新提问</button><span></span><button type="button" @click="roll">再摇一次</button></footer>
    </template>
    <dialog ref="dialog" @click.self="dialog.close()" :aria-label="panel==='history'?'投掷记录':'咨询师解读'">
      <div class="row"><b>{{ panel==='history'?'投掷记录':'咨询师解读' }}</b><button type="button" aria-label="关闭" @click="dialog.close()">✕</button></div>
      <template v-if="panel==='history'">
        <p v-if="!records.length">还没有投掷记录</p>
        <p v-for="([q,s],i) in records" :key="i">{{ q }}<br/><span>{{ s }}</span></p>
      </template>
      <template v-else>
        <div class="sub">尚未连接真人咨询师。你可以复制问题和投掷结果，发给咨询师。</div>
        <p ref="copyArea">{{ question }}<br/>{{ summary }}</p>
        <button type="button" class="go copy" @click="copyReading">{{ copyText }}</button>
      </template>
    </dialog>
  </main>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import paths from '@/common/orbit/glyphs.json'
import questions from '@/common/orbit/questions.json'
import copy from '@/common/orbit/readings.json'
import { createRenderer } from '@/common/orbit/orbit.js'

// 传入 onConsult({ question, result }) 对接咨询业务。未传入时显示复制弹窗。
const props = defineProps({
  onConsult: Function,
  onBack: Function,
  storageKey: { type: String, default: 'orbitLog' }
})
const emit = defineEmits(['result'])
const screen=ref(null), skyBox=ref(null), editor=ref(null), dialog=ref(null), copyArea=ref(null)
const question=ref(''), items=ref([]), records=ref([]), ready=ref(false), mode=ref('home')
const idleTip='360° 自由拖动星骰', tip=ref(idleTip)
const busy=computed(()=>mode.value==='rolling')
const summary=computed(()=>items.value.map(d=>d.name).join(' · '))
const panel=ref('history'), copyText=ref('复制问题与星骰')
const needsPermission=ref(false), shakeText=ref('也可以直接摇动手机')
let idx=0,renderer=null,canvasEl=null,stamp=0,previousMotion=null
let accelerometerBound=false,accelerometerRunning=false
let seed=7134
const starRand=()=>((seed=seed*16807%2147483647)/2147483647)
const skyStars=Array.from({length:340},()=>({left:starRand()*100+'%',top:starRand()*100+'%',opacity:starRand()*.79,transform:'scale('+(starRand()**3*1.1+.3)+')'}))

const readings = [copy.planets, copy.signs, copy.houses]

function changeQuestion(){
  question.value=questions[++idx%questions.length]
  tip.value=idleTip
}
function openDialog(type){
  panel.value=type
  copyText.value='复制问题与星骰'
  dialog.value.showModal()
}
function payload(){
  return {question:question.value.trim(),result:items.value.map(({kind,name,keyword,description})=>({kind,name,keyword,description}))}
}
function consult(){
  if(props.onConsult) props.onConsult(payload())
  else openDialog('consult')
}
async function copyReading(){
  const text=question.value+'\n'+summary.value
  if(typeof uni!=='undefined' && typeof uni.setClipboardData==='function'){
    uni.setClipboardData({data:text,success:()=>{copyText.value='已复制'},fail:()=>{copyText.value='请长按上方内容复制'}})
    return
  }
  try{
    await navigator.clipboard.writeText(text)
    copyText.value='已复制'
  }catch{
    if(!copyArea.value)return
    const range=document.createRange()
    range.selectNodeContents(copyArea.value)
    const selection=window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    copyText.value=document.execCommand('copy')?'已复制':'请长按上方内容复制'
  }
}
function reset(){
  renderer?.reset()
  mode.value='home'
  tip.value=idleTip
  items.value=[]
}
function back(){
  if(mode.value!=='home')reset()
  else if(props.onBack)props.onBack()
  else if(window.history.length>1)window.history.back()
  else { question.value='';tip.value=idleTip }
}
function roll(){
  if(!renderer||!ready.value||dialog.value.open||busy.value)return
  if(!question.value.trim()){
    tip.value='先写下一个问题，或点击「换个问题」'
    const input=editor.value
    if(input && typeof input.focus==='function')input.focus()
    else document.querySelector('.orbit textarea')?.focus()
    return
  }
  const input=editor.value
  if(input && typeof input.blur==='function')input.blur()
  else document.querySelector('.orbit textarea')?.blur()
  items.value=[]
  mode.value='rolling'
  tip.value='✦'
  renderer.roll()
}
function completeReading(picks){
  const relationship=/关系|对方|彼此|我们|恋爱|感情|伴侣|喜欢|你们/.test(question.value)
  const general = copy.general
  items.value=picks.map(({k,n,name,symbol})=>{
    let [keyword,description]=readings[k][n]
    const item={n,name,kind:['行星','星座','宫位'][k],keyword,description:!relationship&&general[name]||description}
    if(k<2){
      const [mark,l,b,r,t]=paths[symbol]
      const s=20/Math.max(t-b,r-l)
      item.mark=mark
      item.transform='translate(12,12) scale('+s+','+(-s)+') translate('+(-(l+r)/2)+','+(-(t+b)/2)+')'
    }
    return item
  })
  const old=skyBox.value.getBoundingClientRect()
  mode.value='result'
  records.value=[[question.value,summary.value],...records.value].slice(0,20)
  try{localStorage.setItem(props.storageKey,JSON.stringify(records.value))}catch{}
  emit('result',payload())
  nextTick(()=>{
    if(!skyBox.value||mode.value!=='result')return
    const box=skyBox.value,now=box.getBoundingClientRect()
    renderer.resize()
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      box.animate?.([{transform:'translateY('+(old.top-now.top+(old.height-now.height)/2)+'px)'},{transform:'translateY(0)'}],{duration:490,easing:'cubic-bezier(.23,.75,.16,1)'})
  })
}
function processMotion(x,y,z){
  x=Number(x);y=Number(y);z=Number(z)
  if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(z))return
  // uni.onAccelerometerChange 在部分端返回的是 g，而浏览器 devicemotion 是 m/s²。
  // 先统一到 m/s²，再比较相邻两次采样的加速度变化量。
  const g=Math.hypot(x,y,z)
  if(g>0&&g<3.2){x*=9.80665;y*=9.80665;z*=9.80665}
  const now=Date.now()
  if(previousMotion){
    const delta=Math.hypot(x-previousMotion.x,y-previousMotion.y,z-previousMotion.z)
    if(!needsPermission.value&&delta>18&&now-stamp>1800&&mode.value==='home'&&!document.hidden&&question.value.trim()){
      stamp=now
      previousMotion=null
      try{
        if(typeof uni!=='undefined'&&typeof uni.vibrateShort==='function'){
          const buzz=uni.vibrateShort({type:'light'})
          if(buzz&&typeof buzz.catch==='function')buzz.catch(()=>{})
        }
      }catch{}
      roll()
      return
    }
  }
  previousMotion={x,y,z}
}
function shake(e){
  const a=e.accelerationIncludingGravity||e.acceleration
  if(a)processMotion(a.x,a.y,a.z)
}
function onUniAccelerometer(res){
  if(res)processMotion(res.x,res.y,res.z)
}
function startAccelerometer(){
  // App / 小程序 / H5 统一走 uni 加速度计；H5 仍保留上面的 devicemotion 监听作为兜底。
  if(typeof uni==='undefined'||typeof uni.startAccelerometer!=='function'||typeof uni.onAccelerometerChange!=='function')return
  if(!accelerometerBound){
    const bound=uni.onAccelerometerChange(onUniAccelerometer)
    if(bound&&typeof bound.catch==='function')bound.catch(()=>{})
    accelerometerBound=true
  }
  if(accelerometerRunning)return
  try{
    const started=uni.startAccelerometer({
      interval:'game',
      success:()=>{
        accelerometerRunning=true
        if(!needsPermission.value)shakeText.value='也可以直接摇动手机'
      },
      fail:()=>{accelerometerRunning=false}
    })
    // H5 端在权限未授权时既会回调 fail 也会 reject 同一个任务，避免未处理 Promise。
    if(started&&typeof started.catch==='function')started.catch(()=>{accelerometerRunning=false})
  }catch(e){accelerometerRunning=false}
}
async function allowShake(){
  try{
    if(await window.DeviceMotionEvent.requestPermission()==='granted'){
      needsPermission.value=false
      shakeText.value='也可以直接摇动手机'
      startAccelerometer()
      return
    }
  }catch{}
  shakeText.value='请使用上方按钮投掷'
}
onMounted(()=>{
  try{
    const entries=JSON.parse(localStorage.getItem(props.storageKey)||'[]')
    if(Array.isArray(entries))records.value=entries.filter(e=>Array.isArray(e)&&e.length===2&&e.every(v=>typeof v==='string')).slice(0,20)
  }catch{}
  if(window.DeviceMotionEvent?.requestPermission){
    shakeText.value='点此开启摇一摇'
    needsPermission.value=true
  }else if(!window.DeviceMotionEvent)shakeText.value='点击按钮，摇出三颗星骰'
  window.addEventListener('devicemotion',shake)
  // iOS H5 必须等用户在页脚按钮里授权后才能启动，否则调用本身会失败。
  if(!needsPermission.value)startAccelerometer()
  // 模板里写 <canvas> 会被 uni-app 编译为内置 canvas 组件；它在布局切换时会重置
  // 画布的缩放矩阵，导致结果页星骰跑到左上角被裁切。这里直接挂原生 Canvas2D。
  canvasEl=document.createElement('canvas')
  canvasEl.className='orbit-runtime-canvas'
  canvasEl.setAttribute('aria-label','拖动旋转星骰')
  canvasEl.tabIndex=0
  // 用真实元素的行内样式，避免 uni-app 的 scoped / 内置组件样式改写画布尺寸。
  canvasEl.style.cssText='display:block;width:calc(100% + 30px);height:100%;margin:0 -15px;touch-action:none;cursor:grab;'
  skyBox.value.appendChild(canvasEl)
  renderer=createRenderer(canvasEl,completeReading,seed)
  renderer.loaded.then(()=>{ready.value=true}).catch(()=>{tip.value='资源加载失败，请重新打开页面'})
})
onBeforeUnmount(()=>{
  renderer?.dispose()
  canvasEl?.remove()
  window.removeEventListener('devicemotion',shake)
  try{
    if(accelerometerBound&&typeof uni.offAccelerometerChange==='function')uni.offAccelerometerChange(onUniAccelerometer)
    if(accelerometerRunning&&typeof uni.stopAccelerometer==='function'){
      const stopped=uni.stopAccelerometer()
      if(stopped&&typeof stopped.catch==='function')stopped.catch(()=>{})
    }
  }catch{}
  accelerometerBound=false
  accelerometerRunning=false
  renderer=null
  canvasEl=null
})
defineExpose({roll,reset})

</script>

<style scoped>
* {
  box-sizing: border-box;
  -webkit-tap-highlight-color: transparent;
}
main {
  position: relative;
  overflow: hidden;
  isolation: isolate;
  width: min(100vw, 480px);
  height: 100vh;
  height: 100svh;
  height: 100dvh;
  min-height: 480px;
  max-height: 1000px;
  display: flex;
  flex-direction: column;
  background:
    radial-gradient(
      ellipse 75% 51% at 52% 35%,
      #0b172f76,
      transparent 95%),
    radial-gradient(
      ellipse 80% 29% at 54% 96%,
      #111c3677,
      transparent),
    linear-gradient(
      155deg,
      #03050b,
      #060a15 52%,
      #02050d 85%);
  padding: max(10px, env(safe-area-inset-top)) 15px max(17px, env(safe-area-inset-bottom));
}
header,
.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
header {
  height: 46px;
  font-size: 20px;
  font-weight: 600;
  letter-spacing: 2px;
}
button {
  border: 0;
  color: inherit;
  background: none;
  font: inherit;
  cursor: pointer;
}
header button {
  width: 36px;
  height: 42px;
  padding: 0;
}
button:active {
  transform: scale(.97);
}
.ui-icon, svg {
  vertical-align: middle;
}
.sky {
  position: relative;
  min-height: 0;
  flex: 1;
}
canvas {
  display: block;
  width: calc(100% + 30px);
  margin: 0 -15px;
  height: 100%;
  touch-action: none;
  cursor: grab;
}
canvas:active {
  cursor: grabbing;
}
.tip {
  height: 20px;
  line-height: 20px;
  text-align: center;
  letter-spacing: 1px;
  color: #becce6;
  margin: 4px 0 3vh;
  font-size: 13px;
}
.box,
dialog {
  border-radius: 22px;
  border: 1px solid #afcaff46;
  background:
    linear-gradient(
      130deg,
      #172038bf,
      #0f1527d9 60%,
      #131a30db);
  box-shadow: inset 0 2px 12px #bdd9ff0f;
  padding: 15px;
}
.row {
  margin-bottom: 12px;
  font-size: 18px;
}
.row button {
  color: #c1d4ff;
  font-size: 14px;
  padding: 3px;
}
label {
  position: relative;
  display: block;
}
textarea {
  width: 100%;
  resize: none;
  border-radius: 14px;
  background: #060b1a77;
  display: block;
  color: white;
  font: 15px/1.4 system-ui;
  padding: 10px 12px 20px;
  height: clamp(74px, 10vh, 100px);
  border: 1px solid #9ab0e039;
  outline-color: #b6ebff;
}
textarea::placeholder {
  color: #98a6c1;
}
small {
  position: absolute;
  right: 10px;
  bottom: 7px;
  color: #96a3bc;
}
.go {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin: 20px 5px 12px;
  min-height: 56px;
  border-radius: 40px;
  background:
    linear-gradient(
      108deg,
      #9dbff9,
      #d9eeff 34%,
      #d2defe 60%,
      #a9b5ee);
  color: #101937;
  font: bold 20px system-ui;
  letter-spacing: 2px;
  box-shadow:
    0 3px 23px #567dda44,
    inset 0 1px 3px #fff,
    inset 0 -3px 7px #5565b03d;
}
footer {
  text-align: center;
  color: #a6b4d0;
  font-size: 13px;
  min-height: 20px;
}
dialog {
  position: fixed;
  inset: 0;
  background: #10192b;
  color: white;
  width: min(90%, 390px);
  max-height: 75vh;
  /* uni-app H5 的全局样式会把 dialog 的 UA margin:auto 重置为 0，显式恢复居中。 */
  margin: auto;
  padding: 22px;
}
dialog::backdrop {
  background: #010513bf;
}
dialog p {
  border-top: 1px solid #ffffff30;
  line-height: 1.8;
  padding-top: 12px;
  overflow-wrap: anywhere;
}
.stars {
  position: absolute;
  inset: 0;
  z-index: -1;
}
.stars i {
  position: absolute;
  width: 1.5px;
  height: 1.5px;
  background: #e1ecff;
  box-shadow: 0 0 5px #92baff;
  border-radius: 50%;
}
.orbit {
  margin: 0 auto;
  color: white;
  font: 14px system-ui;
  width: min(100%, 480px);
  text-align: left;
}
.orbit.reading {
  height: auto;
  min-height: 100vh;
  min-height: 100svh;
  min-height: 100dvh;
  max-height: none;
}
.reading .sky {
  height: clamp(176px, 23.2svh, 220px);
  flex: none;
  pointer-events: none;
  z-index: 1;
}
.asked {
  width: 100%;
  text-align: center;
  line-height: 24px;
  font-size: 16px;
  color: #d9e5fb;
  overflow-wrap: anywhere;
  padding: 13px 8px 6px;
}
.sheet {
  border: 1px solid #9dbbfa3d;
  border-radius: 23px;
  background:
    linear-gradient(
      137deg,
      #182441d9,
      #0c1429db 52%,
      #111830ed);
  box-shadow: inset 0 1px 1px #d6e3ff12;
  margin: 7px 2px 0;
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: 0 17px;
}
article {
  flex: 1;
  display: flex;
  justify-content: center;
  flex-direction: column;
  padding: 15px 0 16px;
  --tint:#a6dfff;
}
article + article {
  border-top: 1px solid #bad2ff26;
}
article:nth-child(2) {
  --tint:#d5baff;
}
article:nth-child(3) {
  --tint:#bbc8ff;
}
.line {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--tint);
  height: 25px;
}
.line strong {
  color: #f3f6ff;
  font-size: 17px;
  letter-spacing: .3px;
  font-weight: 600;
}
.line span {
  font-size: 13px;
  margin-left: auto;
  letter-spacing: .5px;
}
article p {
  font: 14.5px/1.62 system-ui;
  color: #c4cee5;
  margin: 7px 0 0;
  overflow-wrap: anywhere;
  text-wrap: pretty;
}
.go.consult {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  font-size: 18px;
  letter-spacing: 1.2px;
}
.more {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
}
.more span {
  height: 12px;
  width: 1px;
  background: #a3bce250;
}
.more button {
  padding: 4px 9px;
  font-size: 14px;
  color: #c6d5f0;
}
footer button:disabled {
  opacity: 1;
  cursor: default;
}
dialog p span,
.sub {
  color: #bdcce6;
}
.sub {
  line-height: 1.65;
}
.go.copy {
  width: 100%;
  margin: 4px 0 0;
  min-height: 48px;
  font-size: 16px;
}
@media (prefers-reduced-motion: no-preference) {
  .asked,
  .sheet,
  .consult,
  .more {
    animation: rise .5s cubic-bezier(.23, .75, .16, 1) both;
  }
  .sheet {
    animation-delay: .12s;
  }
  .consult,
  .more {
    animation-delay: .2s;
  }
}
@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(13px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
@media (max-width: 360px) {
  article p {
    font-size: 14px;
  }
  .line strong {
    font-size: 16px;
  }
  .sheet {
    padding: 0 13px;
  }
}

</style>
