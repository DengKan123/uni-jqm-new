<template>
  <view class="gacha-root">
    <view class="picture">
      <image class="page-art" :src="background" mode="widthFix" />
      <image class="chamber" :src="emptyMachine" mode="scaleToFill" />
      <view class="carousel">
        <image v-for="(src,i) in carouselCards" :key="i" class="carousel-card" :src="src" mode="scaleToFill" :style="carouselStyle(i)" @tap="$emit('carousel-click', i)" />
      </view>
      <view v-if="turning" class="dial" :style="dialStyle" />
      <view class="slot" id="gacha-slot" />
      <view class="hotspot one" role="button" aria-label="抽1次" @tap="draw(1)" />
      <view class="hotspot ten" role="button" aria-label="抽10次" @tap="draw(10)" />
      <button class="picture-hit back-hit" aria-label="返回" @tap="$emit('back')"></button>
      <button class="picture-hit chamber-hit" aria-label="查看卡池" @tap="$emit('pool')"></button>
      <view class="top-actions">
        <button class="top-btn" @tap="$emit('records')">
          <image class="top-icon" src="/static/sc-mh-sb/gacha-history.png" mode="aspectFit" />
          <text>抽卡记录</text>
        </button>
        <button class="top-btn" @tap="$emit('bag')">
          <image class="top-icon" src="/static/sc-mh-sb/gacha-pack.png" mode="aspectFit" />
          <text>我的背包</text>
        </button>
        <button class="top-btn" @tap="$emit('rules')">
          <image class="top-icon" src="/static/sc-mh-sb/gacha-shield.png" mode="aspectFit" />
          <text>规则</text>
        </button>
      </view>
      <view class="pool-preview">
        <view class="pool-preview-head">
          <text class="pool-preview-title">本期卡池 ✦</text>
          <button class="pool-preview-more" @tap="$emit('pool')">查看更多 ›</button>
        </view>
        <scroll-view class="pool-preview-scroll" scroll-x :show-scrollbar="false">
          <view class="pool-preview-track">
            <view v-for="(src, i) in cards" :key="i" class="pool-preview-card" @tap="$emit('carousel-click', i)">
              <image class="pool-preview-image" :src="src" mode="aspectFit" />
            </view>
          </view>
        </scroll-view>
      </view>
    </view>
    <view v-if="overlay" class="overlay" :class="{'is-result':stage==='results'}">
      <view class="ambient" />
      <view v-if="stage!=='results'" class="skip" @tap="skip">跳过动画 ›</view>
      <view v-for="card in flying" :key="card.id">
        <view v-if="card.phase==='emerge'" class="emerge-window" :style="{top: opening+'px'}">
          <view class="emerge-card" :style="emergeStyle(card)"><image class="face" :src="back" mode="scaleToFill" /></view>
        </view>
        <view v-else class="fly-card" :style="flightStyle(card)">
          <image class="face" :src="back" mode="scaleToFill" />
          <image class="face reverse" :src="back" mode="scaleToFill" />
        </view>
      </view>
      <template v-if="stage==='results'">
        <view class="result-title"><text class="eyebrow">✦  A LITTLE SURPRISE  ✦</text><text class="title">命运的相遇</text><text class="subtitle">每一次相遇，都有它的意义</text></view>
        <view class="results" :class="{'single':selected.length===1}">
          <view v-for="(index,i) in selected" :key="i" class="result-card" @tap="$emit('card-click', i)">
            <view class="flipper" :class="{'flipped':flipped[i]}">
              <image class="result-face" :src="back" mode="scaleToFill" />
              <image class="result-face reverse" :src="cards[index]" mode="scaleToFill" />
            </view>
            <view v-if="flipDone && isDuplicate(i)" class="decomposed-mask">
              <text>已分解</text>
              <text>+{{ fragmentValue(i) }} 碎片</text>
            </view>
          </view>
        </view>
        <view v-if="flipDone && decomposedCount > 0" class="decompose-tip">
          {{ decomposedCount }} 张重复卡牌已分解，共获得 {{ fragmentTotal }} 碎片
        </view>
        <view v-if="showActions" class="result-actions"><view class="result-button" @tap="draw(count)">{{ count===1?'再抽一次':'再抽十次' }}</view><view class="result-button primary" @tap="close">收下卡片</view></view>
      </template>
    </view>
  </view>
</template>
<script>
const BACKGROUND = '/static/gacha/background-clean.png'
const EMPTY_MACHINE = '/static/gacha/empty-machine.png'
const BACK = '/static/gacha/card-back.png'
const CARDS = ['/static/gacha/xingyu/cards/f01.webp', '/static/gacha/xingyu/cards/f02.webp', '/static/gacha/xingyu/cards/f03.webp', '/static/gacha/xingyu/cards/f04.webp', '/static/gacha/xingyu/cards/f05.webp', '/static/gacha/xingyu/cards/f06.webp', '/static/gacha/xingyu/cards/f07.webp', '/static/gacha/xingyu/cards/f08.webp', '/static/gacha/xingyu/cards/f09.webp', '/static/gacha/xingyu/cards/f10.webp', '/static/gacha/xingyu/cards/m01.webp', '/static/gacha/xingyu/cards/m02.webp', '/static/gacha/xingyu/cards/m03.webp', '/static/gacha/xingyu/cards/m04.webp', '/static/gacha/xingyu/cards/m05.webp', '/static/gacha/xingyu/cards/m06.webp', '/static/gacha/xingyu/cards/m07.webp', '/static/gacha/xingyu/cards/m08.webp', '/static/gacha/xingyu/cards/m09.webp', '/static/gacha/xingyu/cards/m10.webp']
export default {
  name: 'GachaMachine',
  emits: ['draw', 'flip-complete', 'card-click', 'carousel-click', 'records', 'bag', 'rules', 'pool', 'back'],
  props: { requestDraw: { type: Function, default: null }, drawResult: { type: Object, default: null }, poolCards: { type: Array, default: () => [] } },
  data() { return { background: BACKGROUND, emptyMachine: EMPTY_MACHINE, back: BACK, featured: 1, turning: false, overlay: false, stage: '', count: 1, selected: [], flipped: [], flying: [], showActions: false, flipDone: false, opening: 0, slotLeft: 0, slotWidth: 0, winWidth: 375, winHeight: 812, timers: [], carouselTimer: null } },
  computed: {
    cards() {
      const images = (this.poolCards || []).map(card => card && card.image).filter(Boolean)
      return images.length ? images : CARDS
    },
    carouselCards() { return this.cards.slice(0,5) },
    dialStyle() { return { backgroundImage: 'url("' + this.background + '")' } },
    resultCards() { return (this.drawResult && Array.isArray(this.drawResult.cards)) ? this.drawResult.cards : [] },
    decomposedCount() { return this.resultCards.filter(c => c && c.duplicate).length },
    fragmentTotal() { return this.resultCards.reduce((sum, c) => sum + (c && c.duplicate ? Number(c.fragments || 0) : 0), 0) }
  },
  mounted() { this.carouselTimer=setInterval(()=>{if(!this.overlay&&!this.turning)this.featured=(this.featured+1)%5},2600) },
  beforeDestroy() { this.dispose() }, beforeUnmount() { this.dispose() },
  methods: {
    dispose() { clearInterval(this.carouselTimer); this.clearTimers() },
    clearTimers() { this.timers.forEach(clearTimeout); this.timers=[] },
    later(fn,ms) { const id=setTimeout(fn,ms);this.timers.push(id) },
    carouselStyle(i) {
      let offset=(i-this.featured+5)%5;if(offset>2)offset-=5;
      const n=Math.abs(offset), spread=[0,80,136][n]*Math.sign(offset), scale=[1,.89,.76][n];
      return {zIndex:5-n,transform:'translate(-50%,-50%) translateX('+spread+'%) translateY('+(n*4)+'%) rotate('+(offset*10)+'deg) scale('+scale+')'}
    },
    isDuplicate(i) { const card = this.resultCards[i]; return !!(card && card.duplicate) },
    fragmentValue(i) { const card = this.resultCards[i]; return card ? Number(card.fragments || 0) : 0 },
    async draw(n) {
      if(this.turning || (this.overlay && this.stage!=='results'))return;
      this.clearTimers();this.overlay=false;this.stage='';this.flying=[];this.showActions=false;this.flipDone=false;this.count=n;
      this.turning=true;
      let indexes = null;
      if (typeof this.requestDraw === 'function') {
        try {
          const result = await this.requestDraw(n);
          indexes = result && result.indexes;
          if (!Array.isArray(indexes) || !indexes.length) throw new Error('抽卡结果为空');
        } catch (e) {
          this.turning = false;
          return;
        }
      } else {
        indexes = Array.from({length:n},()=>Math.floor(Math.random()*this.cards.length));
      }
      this.selected=indexes.map(i=>Math.max(0,Math.min(this.cards.length-1,Number(i)||0)));
      this.flipped=this.selected.map(()=>false);
      this.$emit('draw', { count:n, indexes:this.selected.slice() });
      this.$nextTick(()=>{uni.createSelectorQuery().in(this).select('#gacha-slot').boundingClientRect(rect=>{
        if(!rect){this.turning=false;return}
        const info=uni.getSystemInfoSync();this.winWidth=info.windowWidth;this.winHeight=info.windowHeight;
        this.opening=rect.top+rect.height*.23;this.slotLeft=rect.left;this.slotWidth=rect.width;
        this.later(()=>this.startFlight(),1100)
      }).exec()})
    },
    startFlight() {
      this.turning=false;this.overlay=true;this.stage='flight';
      const gap=this.count===1?0:350, emerge=500, flight=this.count===1?1750:1450;
      this.selected.forEach((_,i)=>this.later(()=>{
        const card={id:i, phase:'emerge', w:Math.min(76,this.winWidth*.195)};this.flying.push(card);
        this.later(()=>{this.flying=this.flying.map(item=>item.id===i?{...item,phase:'flight'}:item)},emerge);
      },i*gap));
      this.later(()=>{this.stage='leaving';this.later(()=>this.showResults(false),350)},(this.count-1)*gap+emerge+flight+450)
    },
    emergeStyle(card) {const w=card.w,h=w*1.6;return {left:(this.slotLeft+this.slotWidth/2-w/2)+'px',top:-h+'px',width:w+'px',height:h+'px','--h-start':(h*.31)+'px','--h-end':(h*1.18)+'px'}},
    flightStyle(card) {
      const w=card.w,h=w*1.6,left=this.slotLeft+this.slotWidth/2-w/2,top=this.opening-h;
      const spacing=Math.min((this.winWidth-125)/4,85), x=this.winWidth/2-w/2-left+(this.count===1?0:(card.id%5-2)*spacing);
      const y=this.winHeight*.33-h/2-top+(this.count===1?0:Math.floor(card.id/5)*Math.min(this.winHeight*.16,130));
      return {left:left+'px',top:top+'px',width:w+'px',height:h+'px','--h-end':(h*1.18)+'px','--x':x+'px','--y':y+'px','--x15':(x*.15)+'px','--x40':(x*.4)+'px','--x70':(x*.7)+'px','--y35':(y*.35)+'px','--y75':(y*.75)+'px','--yup':(y-35)+'px','--angle':(this.count===1?0:(card.id%5-2)*4)+'deg','--angle35':(this.count===1?0:(card.id%5-2)*4*.35)+'deg','--angle80':(this.count===1?0:(card.id%5-2)*4*.8)+'deg','--angle125':(this.count===1?0:(card.id%5-2)*4*1.25)+'deg','--scale':this.count===1?2.65:1.05,'--scale90':this.count===1?2.385:.945,'--scale112':this.count===1?2.968:1.176,'--duration':(this.count===1?1750:1450)+'ms',opacity:this.stage==='leaving'?0:1}
    },
    skip() {this.clearTimers();this.showResults(true)},
    showResults(skip) {
      this.stage='results';this.flying=[];this.flipped=this.selected.map(()=>!!skip);this.flipDone=false;
      if(skip){
        this.showActions=true;this.flipDone=true;
        this.$emit('flip-complete', { decomposedCount:this.decomposedCount, fragmentsGained:this.fragmentTotal });
        return
      }
      this.selected.forEach((_,i)=>this.later(()=>{this.$set ? this.$set(this.flipped,i,true) : this.flipped.splice(i,1,true)},450+i*230));
      this.later(()=>{
        this.showActions=true;this.flipDone=true;
        this.$emit('flip-complete', { decomposedCount:this.decomposedCount, fragmentsGained:this.fragmentTotal });
      },450+(this.count-1)*230+420)
    },
    close() {this.clearTimers();this.overlay=false;this.turning=false;this.stage='';this.flying=[];this.flipDone=false}
  }
}
</script>
<style scoped>
.gacha-root{min-height:100vh;background:#efedf0;color:#171719;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif}.picture{position:relative;width:100%;max-width:480px;margin:0 auto;overflow:hidden}.page-art{display:block;width:100%}.chamber{position:absolute;left:0;top:0;width:100%;height:100%;mask-image:linear-gradient(to right,transparent 18%,#000 21.5%,#000 78.5%,transparent 82%),linear-gradient(to bottom,transparent 26.5%,#000 28%,#000 42.5%,transparent 44%);mask-composite:intersect;-webkit-mask-image:linear-gradient(to right,transparent 18%,#000 21.5%,#000 78.5%,transparent 82%),linear-gradient(to bottom,transparent 26.5%,#000 28%,#000 42.5%,transparent 44%);-webkit-mask-composite:source-in}.carousel{position:absolute;left:0;top:27.5%;width:100%;height:15.5%;mask-image:linear-gradient(to right,transparent 17%,#000 32%,#000 68%,transparent 83%);-webkit-mask-image:linear-gradient(to right,transparent 17%,#000 32%,#000 68%,transparent 83%)}.carousel-card{position:absolute;left:50%;top:50%;width:19%;height:90%;transition:transform .85s cubic-bezier(.22,.7,.24,1);filter:drop-shadow(0 3px 3px #2d211c88)}.dial{position:absolute;left:49.5%;top:47.75%;width:19%;aspect-ratio:1;border-radius:50%;background-size:526.3158% auto;background-position:50% 52.5%;animation:turn 1.1s cubic-bezier(.4,0,.2,1) forwards}.slot{position:absolute;left:32%;top:57.5%;width:36%;height:7%;pointer-events:none}.hotspot{position:absolute;top:67.8%;height:7%;width:41%;border-radius:999px}.one{left:7%}.ten{left:52%}@keyframes turn{0%{transform:translateX(-50%) rotate(0deg)}15%{transform:translateX(-50%) rotate(-15deg)}85%{transform:translateX(-50%) rotate(365deg)}100%{transform:translateX(-50%) rotate(360deg)}}
.picture-hit{position:absolute;z-index:4;margin:0;padding:0;border:0;background:transparent;border-radius:0;line-height:1}.picture-hit::after,.top-btn::after{display:none}.back-hit{left:3.5%;top:7.7%;width:8%;height:4.2%}.chamber-hit{left:9%;top:19%;width:82%;height:26%}.pool-more-hit{right:2.4%;top:79%;width:22%;height:3.8%}.top-actions{position:absolute;z-index:6;right:2.4%;top:6.2%;display:flex;flex-direction:column;align-items:flex-end;gap:8rpx}.top-btn{display:flex;align-items:center;justify-content:center;gap:8rpx;width:190rpx;height:58rpx;margin:0;padding:0 14rpx;border:0;border-radius:999rpx;background:rgba(255,255,255,.9);color:#171719;font-size:23rpx;line-height:58rpx;box-shadow:0 2rpx 8rpx rgba(0,0,0,.04)}.top-icon{width:28rpx;height:28rpx;flex:0 0 28rpx}.overlay{position:fixed;z-index:100;inset:0;background:radial-gradient(ellipse at 50% 65%,#9a6d3620,#1b181955 80%);overflow:hidden;perspective:900px;perspective-origin:50% 50%}.overlay.is-result{background:radial-gradient(ellipse at 50% 67%,#9a6d3699,#1b1819ef 64%)}.ambient{position:absolute;inset:0;background:radial-gradient(circle at 50% 65%,#e7b86835,transparent 38%);pointer-events:none}.skip{position:absolute;right:22px;top:24px;padding:8px 15px;border-radius:30px;border:1px solid #ffffff35;background:#ffffff16;color:#fff;z-index:3;font-size:13px}.emerge-window{position:fixed;left:0;right:0;bottom:0;overflow:hidden;pointer-events:none}.emerge-card,.fly-card{position:fixed;transform-style:preserve-3d}.emerge-card{position:absolute;animation:emerge .5s cubic-bezier(.3,0,.4,1) forwards}.fly-card{animation:fly var(--duration) linear forwards;transition:opacity .35s}.face{position:absolute;width:100%;height:100%;backface-visibility:hidden;-webkit-backface-visibility:hidden}.reverse{transform:rotateY(180deg)}@keyframes emerge{from{transform:translateY(var(--h-start)) rotateX(68deg)}to{transform:translateY(var(--h-end)) rotateX(68deg)}}@keyframes fly{0%{transform:translate3d(0,var(--h-end),0) scale(1) rotateZ(0deg) rotateX(68deg) rotateY(0deg)}22%{transform:translate3d(var(--x15),var(--y35),0) scale(1.45) rotateZ(var(--angle35)) rotateX(0deg) rotateY(0deg)}43%{transform:translate3d(var(--x40),var(--y75),0) scale(var(--scale90)) rotateZ(var(--angle80)) rotateX(0deg) rotateY(120deg)}65%{transform:translate3d(var(--x70),var(--yup),0) scale(var(--scale112)) rotateZ(var(--angle125)) rotateX(0deg) rotateY(240deg)}100%{transform:translate3d(var(--x),var(--y),0) scale(var(--scale)) rotateZ(var(--angle)) rotateX(0deg) rotateY(360deg)}}
.result-title{position:absolute;top:8%;width:100%;text-align:center;color:white}.result-title text{display:block}.eyebrow{font-size:9px;letter-spacing:3px;color:#e8c88c}.title{font-size:27px;letter-spacing:5px;margin:13px 0 6px;font-weight:bold}.subtitle{font-size:12px;color:#ffffff99;letter-spacing:2px}.results{position:absolute;left:5%;top:50%;width:90%;max-width:470px;transform:translateY(-42%);display:grid;grid-template-columns:repeat(5,1fr);gap:9px}.results.single{width:52%;max-width:220px;left:50%;transform:translate(-50%,-42%);display:block}.result-card{width:100%;aspect-ratio:240/384;perspective:900px;position:relative}.flipper{position:relative;width:100%;height:100%;transform-style:preserve-3d;transition:transform .38s cubic-bezier(.2,.65,.25,1)}.flipper.flipped{transform:rotateY(180deg)}.result-face{position:absolute;width:100%;height:100%;backface-visibility:hidden;-webkit-backface-visibility:hidden}.decomposed-mask{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;border-radius:8px;background:rgba(0,0,0,.58);color:#fff;font-size:12px;pointer-events:none}.decomposed-mask text:last-child{font-size:11px;color:#f5d79b}.decompose-tip{position:absolute;left:0;bottom:15%;width:100%;text-align:center;color:#f5d79b;font-size:12px;letter-spacing:1px;z-index:2}.result-actions{position:absolute;bottom:8%;width:100%;display:flex;justify-content:center;gap:12px}.result-button{border:1px solid #e5ca98;color:#f7e1bb;padding:12px 25px;border-radius:30px;font-size:14px}.result-button.primary{background:#f1d5a0;color:#30261b}
</style>

<style scoped>
.pool-preview {
  position: absolute;
  left: 4.6%;
  top: 76.5%;
  width: 90.8%;
  height: 19.4%;
  z-index: 3;
  box-sizing: border-box;
  padding: 14rpx 22rpx 0;
  border-radius: 36rpx;
  background: #f7f5f8;
  overflow: hidden;
}
.pool-preview-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 38rpx;
  margin-bottom: 10rpx;
}
.pool-preview-title {
  font-size: 30rpx;
  font-weight: 700;
  line-height: 1.2;
  color: #151515;
  letter-spacing: 1rpx;
}
.pool-preview-more {
  height: 38rpx;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  font-size: 26rpx;
  line-height: 38rpx;
  color: #222;
}
.pool-preview-more::after { display: none; }
.pool-preview-scroll {
  width: 100%;
  white-space: nowrap;
}
.pool-preview-track {
  display: flex;
  align-items: flex-start;
  gap: 14rpx;
}
.pool-preview-card {
  flex: 0 0 auto;
  width: 108rpx;
  height: 186rpx;
  border-radius: 8rpx;
  background: #e8e8ed;
  overflow: hidden;
}
.pool-preview-image {
  display: block;
  width: 100%;
  height: 100%;
}
</style>
