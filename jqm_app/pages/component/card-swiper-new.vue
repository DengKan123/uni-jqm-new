<template>
	<view class="card-wrap" :class="{ 'has-opened': !!openingCardId || !!closingCardId }" @click="onBlankTap">
		<view class="card-container" :class="{ 'is-scrubbing': scrubbing, 'is-opening': opening, 'is-collapsed': bigCardHidden, 'is-empty': emptyBig }">
			<view v-for="item in renderList" :key="item.renderKey" class="card-item" :class="{
					'is-flying': flyingId === item.id,
					'is-opening-card': openingCardId === item.id,
					'is-dim': (!!openingCardId || !!closingCardId) && openingCardId !== item.id && closingCardId !== item.id,
					'is-restoring': restoringCardId === item.id,
					'is-closing': closingCardId === item.id
				}" :style="getCardStyle(item)" @touchstart.stop="handleTouchStart"
				@touchmove.stop.prevent="handleTouchMove" @touchend.stop="handleTouchEnd"
				@touchcancel.stop="handleTouchEnd" @mousedown.stop="handleTouchStart"
				@mousemove.stop="handleTouchMove" @mouseup.stop="handleTouchEnd"
				@mouseleave.stop="handleTouchEnd" @click.stop="onCardClick(item)">

				<!-- 三层结构：底座背景（最下）→ 内容卡片（中间）→ 盖子（最上） -->
				<view class="card-glow" :class="{ 'is-open': openingCardId === item.id }"></view>
				<view class="spark spark-a" :class="{ 'is-open': openingCardId === item.id }"></view>
				<view class="spark spark-b" :class="{ 'is-open': openingCardId === item.id }"></view>
				<view class="spark spark-c" :class="{ 'is-open': openingCardId === item.id }"></view>
				<view class="card-inner" :class="{ 'is-open': openingCardId === item.id }">
					<image class="card-base" :src="boxImg" mode="aspectFit"></image>
					<image class="card-img" :src="item.src" mode="aspectFill"></image>
				</view>

				<!-- 可翻动的亚克力盖子：最顶层 -->
				<view class="box-shell">
					<view class="lid-shadow" :class="{ 'is-open': openingCardId === item.id }"></view>
					<view class="lid" :class="{ 'is-open': openingCardId === item.id }">
						<view class="glass"></view>
						<image class="lid-frame" :src="lidImg" mode="aspectFit"></image>
					</view>
				</view>

				<!-- 未拥有角色：左下角未解锁标识，禁止开盖 -->
				<view class="card-lock" v-if="!item.owned">
					<text class="card-lock-text">未解锁</text>
				</view>
			</view>
		</view>

		<view class="mini-card-bar-wrap">
			<view v-if="showMiniBar" class="mini-card-bar">
				<view class="fade-mask fade-left"></view>
				<view class="fade-mask fade-right"></view>
				<scroll-view class="mini-scroll" scroll-x :show-scrollbar="false" scroll-with-animation
					:scroll-left="miniScrollLeft" @scroll="onMiniScroll" @touchstart="onMiniTouchStart">
					<view class="mini-inner">
						<view class="mini-pad" :style="{ width: miniPadWidth + 'px' }"></view>
						<view v-for="(item, idx) in allList" :key="'mini_' + item.id" class="mini-card" :id="'mini_card_' + idx"
							:class="{ 'is-active': activeCardId === item.id }" @click="selectCardFromList(item)">
							<image :src="item.src" mode="aspectFill"></image>
							<view class="mini-card-mask" v-if="!item.owned">
								<text class="mini-lock">🔒</text>
							</view>
						</view>
						<view class="mini-pad" :style="{ width: miniPadWidth + 'px' }"></view>
					</view>
				</scroll-view>
			</view>
		</view>

		<view class="stash-bar" :class="{ 'is-glass': !!openingCardId }">
			<view class="stash-left" @click.stop="toggleMiniBar">
				<view class="stash-stack">
					<view v-for="(item, idx) in originFirstThree" :key="'stack_' + item.id" class="stash-stack-card"
						:style="{
							zIndex: idx + 1,
							transform: `translate(${idx * 10}rpx, ${idx * -10}rpx)`
						}">
						<image :src="item.src" mode="aspectFill"></image>
						<view class="stash-stack-lock" v-if="!item.owned">🔒</view>
					</view>
				</view>
				<view class="stash-info">
					<text class="stash-name">卡堆</text>
					<text class="stash-count"><text class="stash-count-num">{{ ownedTotalCount }}</text> 张</text>
				</view>
			</view>
			<view class="stash-arrow" @click.stop="onArrowTap">
				<text>{{ bigCardHidden ? '↓' : '↑' }}</text>
			</view>
		</view>

		<!-- 预载盖子/底座图，避免首次开盖时解码 PNG 掉帧 -->
		<image class="img-preload" :src="lidImg"></image>
		<image class="img-preload" :src="boxImg"></image>
	</view>
</template>

<script>
	// 开盖后点击内容元素的跳转页（暂定统一进入 AI 聊天对话页）
	// 原数字人页入口：APP-PLUS 为 /pages/my-igital-human/my-igital-human，其他端为 /pages/web-human/web-human
	const OPEN_CHAT_URL = '/pages/community/ai-chat'

	export default {
		props: {
			imgList: {
				type: Array,
				default: () => []
			},
			boxImg: {
				type: String,
				default: '/static/container/background.png'
			},
			lidImg: {
				type: String,
				default: '/static/container/cover.png'
			},
			openDuration: {
				type: Number,
				// 与开盖动画总时长对齐：盖子消失 1064ms + 内容放大 900ms ≈ 1950ms
				default: 2000
			}
		},
		data() {
			return {
				allList: [],
				bigList: [],
				pos: 0,
				showMiniBar: true,
				bigCardHidden: false,
				emptyBig: false,
				touchStartX: 0,
				touchStartY: 0,
				touchStartTime: 0,
				touchActive: false,
				dragStartPos: 0,
				scrubbing: false,
				isAnimating: false,
				flyingId: null,
				deleteOffset: 0,
				unitPx: 520,
				speedThreshold: 0.75,
				speedYThreshold: 0.22,
				downThreshold: 120,
				isTabPage: false,
				selectCardIndex: 0,
				activeCardId: '',
				restoringCardId: '',
				snapTimer: null,
				baseCardWidth: 624,
				restoreTimer: null,
				opening: false,
				openingCardId: null,
				openTimer: null,
				closingCardId: '',
				closeTimer: null,
				navigating: false,
				openBgSrc: '',
				miniScrollLeft: 0,
				miniCurScrollLeft: 0,
				miniPadWidth: 0,
				miniScrollWidth: 0,
				miniScrollDebounceTimer: null,
				miniCorrectTimer: null,
				miniSnapIgnoreUntil: 0,
				miniUserScrolling: false,
				miniCenterProbeTimer: null
			}
		},
		computed: {
			originFirstThree() {
				return this.allList.slice(0, 3);
			},
			ownedTotalCount() {
				return this.allList.filter(item => item.owned === true).length;
			},
			totalLen() {
				return this.bigList.length
			},
			focusCardIdx() {
				const len = this.totalLen
				if (len === 0) return 0
				let idx = Math.round(this.pos);
				idx = Math.max(0, Math.min(len - 1, idx))
				return idx
			},
			renderList() {
				const list = [];
				const len = this.bigList.length
				if (len === 0) return list
				if (len === 1) {
					const item = { ...this.bigList[0], absIdx: 0, renderKey: this.bigList[0].id + '_0' }
					list.push(item)
					return list
				}
				if (len === 2) {
					for (let i = 0; i < 2; i++) {
						list.push({ ...this.bigList[i], absIdx: i, renderKey: this.bigList[i].id + '_' + i })
					}
					return list
				}
				const center = this.pos
				for (let offset = -2; offset <= 2; offset++) {
					const realIdx = Math.floor(center) + offset
					if (realIdx < 0 || realIdx >= len) continue
					list.push({ ...this.bigList[realIdx], absIdx: realIdx, renderKey: this.bigList[realIdx].id + '_' + realIdx })
				}
				return list
			}
		},
		watch: {
			openingCardId() {
				this.emitOpenBg()
			},
			closingCardId() {
				this.emitOpenBg()
			},
			activeCardId(newId) {
				// 选中卡片变化时，把缩略条滚动到该卡片正中
				if (!this.showMiniBar || !newId) return
				if (this.miniUserScrolling) return
				const idx = this.allList.findIndex(c => c.id === newId)
				if (idx < 0) return
				// 通过就绪探测后再设置 scroll-left，避免 App 端 view 层 scroll-view 未挂载时崩溃
				this.whenMiniReady(() => this.applyMiniScroll(this.miniTargetScrollFor(idx)))
				if (this.miniCorrectTimer) clearTimeout(this.miniCorrectTimer)
				// 选中卡片宽度变化（64→84rpx）动画结束后，按实际 DOM 位置精确校正居中
				this.miniCorrectTimer = setTimeout(() => {
					this.miniCorrectTimer = null
					this.measureAndCenter(idx)
				}, 320)
			},
			focusCardIdx(newVal) {
				this.selectCardIndex = newVal
				const card = this.bigList[newVal]
				if (card) this.activeCardId = card.id
			},
			imgList: {
				handler() {
					this.init();
				},
				immediate: true
			}
		},
		mounted() {
			this.init();
		},
		beforeUnmount() {
			this.clearSnapTimer();
			this.clearOpenTimer();
			this.clearCloseTimer();
			this.clearMiniTimers();
		},
		methods: {
			clearSnapTimer() {
				if (this.snapTimer) {
					clearTimeout(this.snapTimer);
					this.snapTimer = null;
				}
			},
			clearOpenTimer() {
				if (this.openTimer) {
					clearTimeout(this.openTimer);
					this.openTimer = null;
				}
			},
			clearCloseTimer() {
				if (this.closeTimer) {
					clearTimeout(this.closeTimer);
					this.closeTimer = null;
				}
			},
			emitOpenBg() {
				// 开盖或合盖倒放期间保持模糊背景，全部结束后再还原
				this.$emit('open-bg', (this.openingCardId || this.closingCardId) ? this.openBgSrc : '')
			},
			closeOpeningCard() {
				if (!this.openingCardId || this.closingCardId) return
				this.opening = false
				this.clearOpenTimer()
				this.closingCardId = this.openingCardId
				this.openingCardId = null
				this.clearCloseTimer()
				// 倒放总时长与 CSS 合盖动画对齐：元素缩回 850ms → 底座淡入 → 盖子 450ms 后合上，共 1250ms
				this.closeTimer = setTimeout(() => {
					this.closingCardId = ''
					this.closeTimer = null
				}, 1250)
			},
			onBlankTap() {
				// 点击卡片之外的空白区域取消选择，倒放合盖（卡片自身点击已 stop 冒泡不会进入这里）
				this.closeOpeningCard()
			},
			toggleMiniBar() {
				if (this.opening) return
				this.showMiniBar = !this.showMiniBar
				if (this.showMiniBar) {
					this.selectCardIndex = this.focusCardIdx
					// v-if 重建 scroll-view 后等真实渲染就绪再按实际 DOM 位置校正选中卡片居中
					this.whenMiniReady(() => this.measureAndCenter(this.idxOfActive()))
				}
			},
			clearMiniTimers() {
				if (this.miniScrollDebounceTimer) {
					clearTimeout(this.miniScrollDebounceTimer)
					this.miniScrollDebounceTimer = null
				}
				if (this.miniCorrectTimer) {
					clearTimeout(this.miniCorrectTimer)
					this.miniCorrectTimer = null
				}
				if (this.miniCenterProbeTimer) {
					clearTimeout(this.miniCenterProbeTimer)
					this.miniCenterProbeTimer = null
				}
			},
			computeMiniLayout() {
				// .mini-card-bar 宽度为容器的 60%，同步计算避免首帧补位宽度为 0 闪跳
				const info = uni.getSystemInfoSync()
				const w = (info.windowWidth || 0) * 0.6
				this.miniScrollWidth = w
				this.miniPadWidth = Math.max(0, (w - uni.upx2px(64)) / 2)
			},
			idxOfActive() {
				return this.allList.findIndex(c => c.id === this.activeCardId)
			},
			miniTargetScrollFor(idx) {
				// 计算让第 idx 张卡片（选中态 84rpx）居中所需的 scrollLeft
				const n = this.allList.length
				if (idx < 0 || idx >= n || this.miniScrollWidth <= 0) return null
				const upx = v => uni.upx2px(v)
				const p0 = upx(24), g = upx(14), cw = upx(64), a = upx(84)
				const pad = this.miniPadWidth
				const left = p0 + pad + (idx + 1) * g + idx * cw
				const maxScroll = Math.max(0, 2 * p0 + 2 * pad + (n + 1) * g + n * cw + (a - cw) - this.miniScrollWidth)
				return Math.max(0, Math.min(maxScroll, left + a / 2 - this.miniScrollWidth / 2))
			},
			applyMiniScroll(target) {
				if (target == null) return
				if (Math.abs(target - this.miniCurScrollLeft) < 0.5) return
				this.miniSnapIgnoreUntil = Date.now() + 400
				if (Math.abs(target - this.miniScrollLeft) < 0.5) {
					// 绑定值与目标值相同时不会触发属性变化，先制造微小偏移再回设
					this.miniScrollLeft = target + 0.1
					this.$nextTick(() => { this.miniScrollLeft = target })
				} else {
					this.miniScrollLeft = target
				}
			},
			centerMiniBar() {
				this.applyMiniScroll(this.miniTargetScrollFor(this.idxOfActive()))
			},
			measureAndCenter(idx) {
				// 按实际 DOM 位置把第 idx 张卡片精确校正到正中（兜底 CSS 尺寸误差）
				if (!this.showMiniBar || idx < 0 || idx >= this.allList.length) return
				const q = uni.createSelectorQuery().in(this)
				q.select('.mini-scroll').boundingClientRect()
				q.select('#mini_card_' + idx).boundingClientRect()
				q.exec(res => {
					const sRect = res && res[0]
					const cRect = res && res[1]
					if (!sRect || !cRect) return
					const delta = (cRect.left + cRect.width / 2) - (sRect.left + sRect.width / 2)
					if (Math.abs(delta) < 1) return
					// 卡片 rect 已含当前滚动偏移，基于跟踪的 scrollLeft 增量校正即可；
					// 不再调用 scrollOffset()，App 端 view 层该查询读内部子元素无空保护，易崩溃
					this.applyMiniScroll(Math.max(0, (this.miniCurScrollLeft || 0) + delta))
				})
			},
			whenMiniReady(cb) {
				// 探测 .mini-scroll 真实渲染就绪后再执行回调：
				// App 端 view 层对 scroll-view 的 scroll-left 赋值会直接读内部元素 scrollWidth，
				// 元素未挂载时抛 null.scrollWidth 且中断整批渲染（首页卡片不显示），
				// 因此必须在元素存在后才允许设置 scroll-left
				if (this.miniCenterProbeTimer) {
					clearTimeout(this.miniCenterProbeTimer)
					this.miniCenterProbeTimer = null
				}
				const probe = attempt => {
					const q = uni.createSelectorQuery().in(this)
					q.select('.mini-scroll').boundingClientRect()
					q.exec(res => {
						const sRect = res && res[0]
						if (!sRect || !sRect.width) {
							if (attempt < 40) {
								this.miniCenterProbeTimer = setTimeout(() => probe(attempt + 1), 50)
							}
							return
						}
						this.miniCenterProbeTimer = null
						cb()
					})
				}
				probe(0)
			},
			onMiniTouchStart() {
				// 用户重新触摸时立即接管，取消程序吸附的忽略窗口
				this.miniSnapIgnoreUntil = 0
				this.miniUserScrolling = true
				if (this.miniScrollDebounceTimer) {
					clearTimeout(this.miniScrollDebounceTimer)
					this.miniScrollDebounceTimer = null
				}
			},
			onMiniScroll(e) {
				this.miniCurScrollLeft = (e && e.detail && e.detail.scrollLeft) || 0
				if (Date.now() < this.miniSnapIgnoreUntil) return
				// 滚动过程中实时选中：离正中最近的卡片立即选中并切换上方内容
				this.selectNearestMiniCard()
				// 滚动停止（含惯性）后吸附居中
				if (this.miniScrollDebounceTimer) clearTimeout(this.miniScrollDebounceTimer)
				this.miniScrollDebounceTimer = setTimeout(() => {
					this.miniScrollDebounceTimer = null
					this.snapMiniToCenter()
				}, 140)
			},
			miniNearestIndex() {
				const n = this.allList.length
				if (!n || this.miniScrollWidth <= 0) return -1
				const upx = v => uni.upx2px(v)
				const p0 = upx(24), g = upx(14), cw = upx(64)
				const pad = this.miniPadWidth
				const centerDist = this.miniCurScrollLeft + this.miniScrollWidth / 2
				let idx = Math.round((centerDist - p0 - pad - g - cw / 2) / (cw + g))
				return Math.max(0, Math.min(n - 1, idx))
			},
			selectNearestMiniCard() {
				const idx = this.miniNearestIndex()
				if (idx < 0) return
				const item = this.allList[idx]
				if (!item || item.id === this.activeCardId) return
				this.switchBigCardTo(item)
			},
			snapMiniToCenter() {
				this.miniUserScrolling = false
				const idx = this.miniNearestIndex()
				if (idx < 0) return
				const id = this.allList[idx].id
				if (id === this.activeCardId) {
					// 选中未变化也要保证精确回到正中
					this.measureAndCenter(idx)
				} else {
					// 极端情况下实时选中滞后：补选并切换，由 watcher 居中吸附
					this.switchBigCardTo(this.allList[idx])
				}
			},
			onArrowTap() {
				// 开盖/合盖期间箭头点击只做倒放合盖，不收起卡片
				if (this.openingCardId || this.closingCardId) {
					this.closeOpeningCard()
					return
				}
				if (this.bigCardHidden || this.renderList.length === 0 || this.bigList.length === 0) {
					// 从完整 allList 恢复所有大卡片
					this.bigList = JSON.parse(JSON.stringify(this.allList))
					this.pos = 0
					this.activeCardId = this.allList[0] ? this.allList[0].id : ''
					this.selectCardIndex = 0
					this.bigCardHidden = false
					this.emptyBig = false
					return
				}
				this.bigCardHidden = true
			},
			selectCardFromList(item) {
				// 小卡片点击始终允许，并重新播放大卡片开卡动画
				const picked = typeof item === 'object' ? item : this.allList[item]
				if (!picked) return
				this.switchBigCardTo(picked)
			},
			switchBigCardTo(picked) {
				// 将上方大卡堆切换到指定卡片（供点击缩略卡与滚动实时选中共用）
				if (!picked) return
				// 若该卡正处于合盖倒放中，先打断倒放再切换
				if (this.closingCardId === picked.id) {
					this.closingCardId = ''
					this.clearCloseTimer()
				}
				this.closeOpeningCard()
				this.clearOpenTimer()
				let bigIndex = this.bigList.findIndex(card => card.id === picked.id)
				let restored = false
				if (bigIndex < 0) {
					// 按 allList 的原始顺序插回，而不是追加到最后
					const allIndex = this.allList.findIndex(card => card.id === picked.id)
					let insertAt = this.bigList.findIndex(card => {
						const idx = this.allList.findIndex(item => item.id === card.id)
						return idx > allIndex
					})
					if (insertAt < 0) insertAt = this.bigList.length
					this.bigList.splice(insertAt, 0, JSON.parse(JSON.stringify(picked)))
					bigIndex = insertAt
					restored = true
				}
				if (restored) {
					this.restoringCardId = ''
					if (this.restoreTimer) clearTimeout(this.restoreTimer)
					this.$nextTick(() => {
						this.restoringCardId = picked.id
						this.restoreTimer = setTimeout(() => {
							this.restoringCardId = ''
							this.restoreTimer = null
						}, 760)
					})
				}
				this.bigCardHidden = false
				this.emptyBig = false
				this.activeCardId = picked.id
				this.selectCardIndex = bigIndex
				this.animateTo(bigIndex)
			},
			animateTo(targetIndex) {
				const target = Math.max(0, Math.min(this.totalLen - 1, targetIndex))
				if (Math.abs(target - this.pos) < 0.001) {
					this.pos = target
					return
				}
				this.clearSnapTimer()
				this.isAnimating = true
				this.pos = target
				this.snapTimer = setTimeout(() => {
					this.snapTimer = null
					if (!this.flyingId) this.isAnimating = false
				}, 480);
			},
			init() {
				this.clearSnapTimer();
				this.clearOpenTimer();
				this.clearCloseTimer();
				this.clearMiniTimers();
				this.allList = JSON.parse(JSON.stringify(this.imgList || []))
				this.bigList = JSON.parse(JSON.stringify(this.imgList || []))
				this.activeCardId = this.allList[0] ? this.allList[0].id : ''
				this.restoringCardId = ''
				if (this.restoreTimer) { clearTimeout(this.restoreTimer); this.restoreTimer = null }
				this.pos = 0
				this.flyingId = null
				this.deleteOffset = 0
				this.scrubbing = false
				this.touchActive = false
				this.isAnimating = false
				this.showMiniBar = true
				this.selectCardIndex = 0
				this.opening = false
				this.openingCardId = null
				this.closingCardId = ''
				this.emptyBig = false
				this.miniScrollLeft = 0
				this.miniCurScrollLeft = 0
				this.miniSnapIgnoreUntil = 0
				this.miniUserScrolling = false
				this.computeMiniLayout();
				this.whenMiniReady(() => { this.centerMiniBar() })
			},
			onCardClick(item) {
				// 未拥有角色：上锁卡片不接受点击，无法开盖进入聊天
				if (!item.owned) return
				if (item.absIdx !== this.focusCardIdx) return
				// 合盖倒放中不接受点击，避免动画状态冲突
				if (this.closingCardId) return

				// 开盖动效已结束、卡片定格：再次点击进入 AI 聊天对话页
				if (this.openingCardId === item.id) {
					if (this.opening) return
					this.enterAiChat()
					return
				}

				if (this.opening || this.isAnimating || this.flyingId) return

				this.opening = true
				this.openingCardId = item.id
				this.openBgSrc = item.src
				this.clearOpenTimer()
				// 动画结束后只解除交互锁，保留 openingCardId 使画面定格在放大后的状态
				this.openTimer = setTimeout(() => {
					this.opening = false
				}, this.openDuration);
			},
			enterAiChat() {
				if (this.navigating) return
				// 背景使用内容元素（卡片）的图片，角色 ID 暂用卡片 id
				const card = this.bigList.find(c => c.id === this.openingCardId) ||
					this.renderList.find(c => c.id === this.openingCardId) || {}
				const url = OPEN_CHAT_URL +
					'?id=' + encodeURIComponent(card.id || '') +
					'&bg=' + encodeURIComponent(card.src || '')
				this.navigating = true
				uni.navigateTo({
					url,
					success: () => {
						// 进入成功后再复位，避免跳转瞬间盖子闪回
						this.openingCardId = null
						this.opening = false
					},
					complete: () => {
						setTimeout(() => {
							this.navigating = false
						}, 400)
					}
				})
			},
			getCardStyle(item) {
				const len = this.totalLen
				let flyY = 0
				if (this.flyingId === item.id) flyY = this.deleteOffset

				if (len === 1) {
					return {
						transform: `translate(0rpx, ${flyY}rpx) rotate(0deg) scale(1)`,
						zIndex: 10
					}
				}
				if (len === 2) {
					const offset = item.absIdx - this.pos
					if (Math.abs(offset) < 0.01) {
						return {
							transform: `translate(0rpx, ${flyY}rpx) rotate(0deg) scale(1)`,
							zIndex: 10
						}
					}
					return {
						transform: `translate(${offset > 0 ? 54 : -54}rpx, ${flyY}rpx) rotate(0deg) scale(0.95)`,
						zIndex: 1
					}
				}

				const r = item.absIdx - this.pos
				const ar = Math.abs(r)
				const sign = r < 0 ? -1 : 1

				const x = sign * ((this.baseCardWidth - 20) * Math.min(ar, 1) + 119 * Math.max(ar - 1, 0))
				// 两侧卡片与主卡垂直居中对齐，不再逐级下移
				const offsetY = 0
				const scale = Math.max(1 - 0.12 * Math.min(ar, 1) - 0.06 * Math.max(ar - 1, 0), 0.65)
				const z = 1000 - Math.round(ar * 100)

				return {
					transform: `translate(${Math.round(x)}rpx, ${offsetY + flyY}rpx) rotate(0deg) scale(${scale.toFixed(3)})`,
					zIndex: z
				}
			},
			pointOf(e) {
				const t = (e && e.touches && e.touches[0]) || (e && e.changedTouches && e.changedTouches[0]) || e || {}
				return {
					x: (t.pageX !== undefined ? t.pageX : t.clientX) || 0,
					y: (t.pageY !== undefined ? t.pageY : t.clientY) || 0
				}
			},
			handleTouchStart(e) {
				if (this.flyingId) return
				// 合盖倒放中锁定交互，动画结束后才能滚动查看其他元素
				if (this.closingCardId) return
				const point = this.pointOf(e)
				if (!point) return
				this.clearSnapTimer()
				this.isAnimating = false
				const x = point.x
				const y = point.y
				this.touchStartX = x
				this.touchStartY = y
				this.touchStartTime = Date.now()
				this.touchActive = true
				this.dragStartPos = this.pos
				this.scrubbing = true
			},
			handleTouchMove(e) {
				if (this.flyingId) return
				// 鼠标未按下时移动（悬停）不触发拖动
				if (!this.touchActive) return
				// 合盖倒放中不允许滚动查看其他元素
				if (this.closingCardId) return
				const point = this.pointOf(e)
				const x = point.x
				const y = point.y
				const dx = x - this.touchStartX
				if (Math.abs(x - this.touchStartX) >= Math.abs(y - this.touchStartY)) {
					// 开盖状态下拖动：只倒放合盖动画，不滚动，动画结束后重新拖动才能切换
					if (this.openingCardId) {
						this.closeOpeningCard()
						return
					}
					let p = this.dragStartPos + -dx / this.unitPx
					p = Math.max(0, Math.min(this.totalLen - 1, p))
					this.pos = p
				}
			},
			handleTouchEnd(e) {
				if (this.flyingId) return
				// 无按下状态的 mouseleave/悬停结束不触发滑动逻辑
				if (!this.touchActive) {
					this.scrubbing = false
					return
				}
				this.touchActive = false
				if (this.closingCardId) {
					this.scrubbing = false
					return
				}
				this.scrubbing = false
				const point = this.pointOf(e)
				const x = point.x
				const y = point.y
				const dx = x - this.touchStartX
				const dy = y - this.touchStartY
				const dt = Math.max(1, Date.now() - this.touchStartTime)
				const speedX = Math.abs(dx) / dt
				const speedY = Math.abs(dy) / dt
				if (Math.abs(dx) >= Math.abs(dy)) {
					let extra = 0
					if (speedX > this.speedThreshold) {
						extra = dx < 0 ? 1 : -1
					}
					this.animateTo(this.focusCardIdx + extra)
					return
				}
				this.animateTo(this.focusCardIdx);
				if (dy > this.downThreshold || (dy > 60 && speedY > this.speedYThreshold)) {
					// 开盖状态下下滑视为取消选择，倒放合盖而不是把卡片飞走
					if (this.openingCardId) {
						this.closeOpeningCard()
						return
					}
					this.playFlyAwayAnim();
				}
			},
			playFlyAwayAnim() {
				const focus = this.bigList[this.focusCardIdx]
				if (!focus) return
				this.opening = false
				this.openingCardId = null
				this.isAnimating = true
				this.flyingId = focus.id
				this.$nextTick(() => {
					setTimeout(() => {
						this.deleteOffset = 1100
					}, 30)
				})
				setTimeout(() => {
					const removeIndex = this.bigList.findIndex(item => item.id === focus.id)
					if (removeIndex >= 0) this.bigList.splice(removeIndex, 1)
					this.pos = Math.max(0, Math.min(this.pos, this.bigList.length - 1))
					const remain = this.bigList[this.pos]
					this.activeCardId = remain ? remain.id : ''
					this.selectCardIndex = this.pos
					if (!this.bigList.length) {
						// 全部滑走时大卡片区域留出固定高度，小卡片不向上跳
						this.bigCardHidden = false
						this.emptyBig = true
					}
					this.flyingId = null
					this.deleteOffset = 0
					this.isAnimating = false
				}, 420)
			}
		}
	}
</script>

<style scoped>
	.card-wrap {
		width: 100%;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		align-items: center;
		overflow: visible !important;
		margin-bottom: 20rpx;
	}

	.card-container {
		width: 100%;
		min-height: 624rpx;
		position: relative;
		z-index: 2;
		display: flex;
		align-items: center;
		justify-content: center;
		transform: none !important;
		margin-top: 6vh;
	}

	.card-container .card-item {
		transition: transform 480ms cubic-bezier(0.22, 1, 0.36, 1), opacity 0.4s ease-out;
	}

	/* 开盖放大期间，两侧其他卡片缓慢淡出并隐藏 */
	.card-item.is-dim {
		opacity: 0;
		pointer-events: none;
		transition: opacity 500ms ease;
	}

	/* 开盖放大期间，下方迷你卡条淡出；卡堆容器保留展示 */
	.mini-card-bar-wrap,
	.stash-bar {
		transition: opacity 500ms ease;
	}

	.card-wrap.has-opened .mini-card-bar-wrap {
		opacity: 0;
		pointer-events: none;
	}

	.card-container:active .card-item,
	.card-container .card-item.is-flying {
		transition: transform 420ms cubic-bezier(0.5, 0, 0.75, 0.4) !important;
	}

	.card-container.is-scrubbing .card-item {
		transition: none !important;
	}

	.card-item {
		/*
		 * 盖子保持原图 1180×1244 比例：624rpx 卡高 → 宽 624×1180/1244 ≈ 591rpx，
		 * 左右各收 (624-591)/2 = 16.5rpx，上下不收。
		 */
		--lid-top: 0rpx;
		--lid-right: 16.5rpx;
		--lid-bottom: 0rpx;
		--lid-left: 16.5rpx;

		width: 624rpx;
		height: 624rpx;
		position: absolute;
		will-change: transform;
		background: transparent;
	}

	/* 三层容器：底座/内容绝对定位分层，盖子由 box-shell 覆盖在最上 */
	.card-inner {
		position: absolute;
		inset: 0;
	}

	/* 底座背景：最底层 */
	.card-base {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		z-index: 1;
	}

	/* 内容卡片：中间层，固定 990:1145 比例（约 88% 卡高），在卡内居中 */
	.card-img {
		position: absolute;
		top: 50%;
		left: 50%;
		width: 500rpx;
		/* 550rpx 高 × 990/1145 ≈ 475rpx 宽 */
		height: 590rpx;
		transform: translate(calc(-50% + 20rpx), -50%);
		display: block;
		z-index: 2;
		object-position: center top;
	}

	/* H5 的 uni-image 用内部 div 的 background 显示 aspectFill，上面保留比例，这里把裁切起点提到顶部，人物头部不被裁掉。 */
	.card-img :deep(div) {
		background-position: center top !important;
	}

	/*
	 * 开盖时内容图缓慢放大：等壳子（盖子）完全消失（lidOpen 1400ms 的 76% ≈ 1064ms）
	 * 后才开始放大，延迟 1050ms，用 900ms 完成放大
	 */
	.card-inner.is-open .card-img {
		animation: imgZoom 900ms cubic-bezier(0.3, 0.5, 0.35, 1) 1050ms forwards;
		/* 开盖后的元素：圆角 + 投影（光泽由 .card-inner.is-open::after 的渐变描边环提供） */
		border-radius: 40rpx;
		box-shadow: 0 18rpx 44rpx rgba(0, 0, 0, 0.16);
	}

	/*
	 * 开盖后元素的毛玻璃描边环：垫在图片下方、四周比图片大 12rpx，
	 * 图片盖住中间后只露出一条连续的渐变边框，四角自然衔接无断口
	 */
	.card-inner.is-open::after {
		content: '';
		position: absolute;
		left: 50%;
		top: 50%;
		width: 524rpx;
		height: 614rpx;
		transform: translate(calc(-50% + 20rpx), -50%);
		border-radius: 52rpx;
		/* 左上高光 → 中段暗 → 右下次高光，模拟玻璃反光带 */
		background: linear-gradient(135deg,
				rgba(255, 255, 255, 0.75) 0%,
				rgba(255, 255, 255, 0.15) 28%,
				rgba(255, 255, 255, 0.05) 50%,
				rgba(255, 255, 255, 0.3) 78%,
				rgba(255, 255, 255, 0.55) 100%);
		pointer-events: none;
		z-index: 1;
		animation: imgZoom 900ms cubic-bezier(0.3, 0.5, 0.35, 1) 1050ms forwards;
	}

	@keyframes imgZoom {
		0% {
			transform: translate(calc(-50% + 20rpx), -50%) scale(1);
		}

		100% {
			/*
			 * 500rpx × 1.34 = 670rpx，屏宽 750rpx，两侧各留 40rpx 间隙。
			 * 源图内容偏右，放大后视觉右边隙偏小，这里在终态向左补偿 40rpx 拉平两侧间隙，
			 * 终态整体下移 40rpx，让选中的元素略微偏下
			 */
			transform: translate(-50%, calc(-50% + 40rpx)) scale(1.2);
		}
	}

	/* 底座与盖子同步消失：跟随 lidOpen 57%→76% 的淡出区间（798-1064ms） */
	.card-inner.is-open .card-base {
		animation: baseHide 280ms ease-out 790ms forwards;
	}

	@keyframes baseHide {
		0% {
			opacity: 1;
		}

		100% {
			opacity: 0;
		}
	}

	/* 盖子壳：始终叠在 card-inner 之上 */
	.box-shell {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		z-index: 3;
		perspective: 1400rpx;
		perspective-origin: 1% 50%;
		transform-style: preserve-3d;
		pointer-events: none;
	}

	/* 未拥有角色标识：左下角文字标签，不遮盖卡片内容 */
	.card-lock {
		position: absolute;
		left: 90rpx;
		bottom: 26rpx;
		z-index: 4;
		pointer-events: none;
	}

	.card-lock-text {
		font-size: 24rpx;
		color: #fff;
		background: rgba(0, 0, 0, 0.5);
		padding: 6rpx 18rpx;
		border-radius: 999rpx;
	}

	.lid-shadow {
		position: absolute;
		top: var(--lid-top);
		left: var(--lid-left);
		right: var(--lid-right);
		bottom: var(--lid-bottom);
		opacity: 0;
		transform-origin: 0 50%;
		/* 用径向渐变模拟柔和阴影，替代 filter: blur —— blur 每帧都要重新合成，是动画卡顿的主因 */
		background: radial-gradient(ellipse 62% 55% at 38% 50%,
				rgba(65, 65, 59, 0.2),
				rgba(59, 59, 59, 0.06) 55%,
				rgba(59, 59, 59, 0) 78%);
		transform: skewY(12deg) scaleX(0.65);
		will-change: opacity;
	}

	/* 可翻动的亚克力盖子：一块平板，只有正面，没有厚度/侧面 */
	.lid {
		position: absolute;
		top: var(--lid-top);
		left: var(--lid-left);
		right: var(--lid-right);
		bottom: var(--lid-bottom);
		transform-origin: 0 50%;
		transform-style: preserve-3d;
		backface-visibility: visible;
		will-change: transform, opacity;
	}

	.lid-shadow.is-open {
		animation: shadowIn 1400ms linear forwards;
	}

	@keyframes shadowIn {
		0% {
			opacity: 0;
		}

		12% {
			opacity: 0.5;
		}

		26% {
			opacity: 0.8;
		}

		45% {
			opacity: 0.3;
		}

		72% {
			opacity: 0;
		}

		100% {
			opacity: 0;
		}
	}

	.lid.is-open {
		animation: lidOpen 1400ms linear forwards;
	}

	/*
	 * 开盖节奏：每个关键帧自带 timing-function，保证角速度连续
	 * （起手 ease-in 加速 → 中段 linear 匀速 → 落位 ease-out 减速），
	 * 之前每段都用同一条减速曲线，角速度反复归零，视觉上就是「停-走-停」的顿挫。
	 */
	@keyframes lidOpen {
		0% {
			transform: translateX(0rpx) rotateY(0deg);
			opacity: 1;
			animation-timing-function: cubic-bezier(0.55, 0, 0.85, 0.5);
		}

		10% {
			transform: translateX(0rpx) rotateY(-12deg);
			animation-timing-function: linear;
		}

		30% {
			transform: translateX(8rpx) rotateY(-102deg);
			animation-timing-function: cubic-bezier(0.15, 0.55, 0.35, 1);
		}

		45% {
			/* 翻转的同时整体右移，让翻过去的壳子左缘与底座盒子的左缘闭合 */
			transform: translateX(20rpx) rotateY(-160deg);
			opacity: 1;
		}

		57% {
			transform: translateX(20rpx) rotateY(-160deg);
			opacity: 1;
		}

		76% {
			transform: translateX(20rpx) rotateY(-160deg);
			opacity: 0;
		}

		100% {
			transform: translateX(20rpx) rotateY(-160deg);
			opacity: 0;
		}
	}

	/*
 * 唯一的一层亚克力板：只做反光和极淡的边缘过渡。
 * 不描边、不做侧壁、不叠第二层——避免和原图里盒子自带的边线重影。
 */
	.glass {
		position: absolute;
		inset: 0;
		border-radius: 10rpx;
		/*
		 * 只保留渐变高光，去掉 3 层 inset box-shadow：
		 * inset 阴影是绘制成本最高的操作之一，3D 旋转时层会被反复重栅格化，直接掉帧。
		 * 高光合并进一个渐变，translateZ(0) 强制整层一次性光栅化成 GPU 纹理。
		 */
		background:
			/* 主高光：左上 → 右下的斜向反光带 + 底缘微暗 */
			linear-gradient(114deg,
				rgba(255, 255, 255, 0) 10%,
				rgba(255, 255, 255, 0.17) 20%,
				rgba(255, 255, 255, 0.02) 27%,
				rgba(255, 255, 255, 0) 34%,
				rgba(116, 128, 140, 0.05) 88%,
				rgba(255, 255, 255, 0.08) 100%);
		transform: translateZ(0);
		will-change: transform;
	}

	.lid-frame {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		transform: translateZ(0);
		will-change: transform;
	}

	.mini-card-bar-wrap {
		width: 100%;
		height: 140rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		margin-top: 6vh;
	}

	.mini-card-bar {
		width: 60%;
		height: 92rpx;
		position: relative;
		overflow: hidden;
	}

	.fade-mask {
		position: absolute;
		top: 0;
		bottom: 0;
		width: 110rpx;
		z-index: 3;
		pointer-events: none;
	}

	.fade-left {
		left: 0;
		background: linear-gradient(to right,
				#f7f7f7 0%,
				rgba(247, 247, 247, 0.85) 30%,
				rgba(247, 247, 247, 0) 100%);
	}

	.fade-right {
		right: 0;
		background: linear-gradient(to left,
				#f7f7f7 0%,
				rgba(247, 247, 247, 0.85) 30%,
				rgba(247, 247, 247, 0) 100%);
	}

	.mini-scroll {
		width: 100%;
		height: 100%;
	}

	.mini-inner {
		display: flex;
		gap: 14rpx;
		align-items: flex-end;
		height: 100%;
		padding: 0 24rpx;
		box-sizing: border-box;
	}

	.mini-pad {
		flex-shrink: 0;
		height: 100%;
	}

	.mini-card {
		box-sizing: border-box;
		width: 64rpx;
		height: 64rpx;
		border-radius: 12rpx;
		overflow: hidden;
		position: relative;
		flex-shrink: 0;
		transition: width 0.25s ease, height 0.25s ease;
	}

	.mini-card.is-active {
		border: 3rpx solid #fff;
		width: 84rpx;
		height: 84rpx;
	}

	.mini-card image {
		width: 100%;
		height: 100%;
	}

	.mini-card-mask {
		position: absolute;
		inset: 0;
		background: rgba(0, 0, 0, 0.5);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.mini-lock {
		color: #fff;
		font-size: 24rpx;
	}

	.stash-bar {
		position: relative;
		width: 60%;
		height: 112rpx;
		/* 默认纯黑，开盖选中时底色淡出为透明，由 ::before 玻璃层接管 */
		background: #333;
		border-radius: 30rpx;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 20rpx 0 0;
		box-sizing: border-box;
		z-index: 10;
		margin-top: 60rpx;
		transition: background-color 1400ms ease;
	}

	/* 选中时底色必须透明，否则玻璃层透出的仍是黑色底色 */
	.stash-bar.is-glass {
		background-color: rgba(0, 0, 0, 0);
	}

	/* 白色高透玻璃层：开盖选中时淡入，取消选择后淡出 */
	.stash-bar::before {
		content: '';
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		border-radius: 30rpx;
		background: linear-gradient(120deg,
				rgba(255, 255, 255, 0.3) 0%,
				rgba(255, 255, 255, 0.14) 45%,
				rgba(255, 255, 255, 0.24) 100%);
		border: 1rpx solid rgba(255, 255, 255, 0.45);
		box-shadow:
			inset 0 1rpx 0 rgba(255, 255, 255, 0.55),
			inset 0 -1rpx 0 rgba(255, 255, 255, 0.18);
		opacity: 0;
		pointer-events: none;
		transition: opacity 1400ms ease;
	}

	.stash-bar.is-glass::before {
		opacity: 1;
	}

	.stash-left {
		display: flex;
		align-items: center;
		gap: 30rpx;
	}

	.stash-stack {
		position: relative;
		width: 108rpx;
		height: 112rpx;
		flex-shrink: 0;
	}

	.stash-stack-card {
		position: absolute;
		left: 12rpx;
		bottom: 12rpx;
		width: 80rpx;
		height: 88rpx;
		border-radius: 12rpx;
		overflow: hidden;
		background: #222;
		border: 1rpx solid rgba(255, 255, 255, 0.25);
		box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.4);
	}

	.stash-stack-card image {
		width: 100%;
		height: 100%;
	}

	.stash-stack-lock {
		position: absolute;
		inset: 0;
		background: rgba(0, 0, 0, 0.55);
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 24rpx;
		color: #fff;
	}

	.stash-info {
		display: flex;
		flex-direction: column;
		gap: 10rpx;
	}

	.stash-name {
		color: #fff;
		font-size: 20rpx;
		line-height: 26rpx;
	}

	.stash-count {
		color: rgba(255, 255, 255, 0.85);
		font-size: 18rpx;
		line-height: 24rpx;
	}

	.stash-count-num {
		color: #fff;
		font-size: 28rpx;
		font-weight: 400;
		line-height: 24rpx;
		vertical-align: -2rpx;
	}

	.stash-arrow {
		width: 48rpx;
		height: 48rpx;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.stash-arrow text {
		color: #fff;
		font-size: 28rpx;
	}

	.arrow-up {
		transform: rotate(180deg);
	}

	/* 隐藏预载图 */
	.img-preload {
		position: absolute;
		width: 2rpx;
		height: 2rpx;
		opacity: 0;
		pointer-events: none;
	}

	.card-container.is-collapsed {
		opacity: 0;
		transform: translateY(-36rpx) scale(0.84) !important;
		pointer-events: none;
		transition: opacity 260ms ease, transform 260ms ease;
	}
	.card-glow {
		position: absolute;
		left: 50%;
		top: 48%;
		width: 500rpx;
		height: 500rpx;
		margin-left: -250rpx;
		margin-top: -250rpx;
		border-radius: 50%;
		background: radial-gradient(circle, rgba(255, 224, 150, .55), rgba(255, 202, 100, 0) 68%);
		opacity: 0;
		transform: scale(.55);
		pointer-events: none;
		z-index: 0;
	}
	.card-glow.is-open { animation: cardGlow 1200ms ease-out forwards; }
	@keyframes cardGlow {
		0% { opacity: 0; transform: scale(.55); }
		30% { opacity: 1; transform: scale(1.05); }
		100% { opacity: 0; transform: scale(1.45); }
	}
	.spark {
		position: absolute;
		width: 10rpx;
		height: 10rpx;
		border-radius: 50%;
		background: #ffd36e;
		box-shadow: 0 0 16rpx #ffd36e;
		opacity: 0;
		pointer-events: none;
		z-index: 4;
	}
	.spark-a { left: 18%; top: 38%; }
	.spark-b { right: 18%; top: 30%; }
	.spark-c { left: 52%; top: 18%; }
	.spark.is-open { animation: sparkle 900ms ease-out forwards; }
	.spark-b.is-open { animation-delay: 120ms; }
	.spark-c.is-open { animation-delay: 240ms; }
	@keyframes sparkle {
		0% { opacity: 0; transform: translateY(16rpx) scale(.4); }
		35% { opacity: 1; }
		100% { opacity: 0; transform: translateY(-70rpx) scale(1.3); }
	}


	.card-item.is-opening-card .card-inner,
	.card-item.is-opening-card .box-shell {
		transform-origin: 50% 50%;
		will-change: transform;
		animation: jellyOpen 900ms cubic-bezier(0.34, 1.56, 0.64, 1) both !important;
	}
	@keyframes jellyOpen {
		0% { transform: scale(0.92); }
		25% { transform: scale(1.07); }
		48% { transform: scale(0.98); }
		70% { transform: scale(1.035); }
		100% { transform: scale(1); }
	}


	.card-item.is-restoring .card-inner,
	.card-item.is-restoring .box-shell {
		animation: restoreFlip 760ms cubic-bezier(0.22, 1, 0.36, 1) both;
		transform-origin: 50% 50%;
	}
	@keyframes restoreFlip {
		0% { opacity: 0; transform: perspective(900rpx) rotateY(-78deg) scale(0.86); }
		45% { opacity: 1; transform: perspective(900rpx) rotateY(10deg) scale(1.03); }
		72% { transform: perspective(900rpx) rotateY(-4deg) scale(0.995); }
		100% { opacity: 1; transform: perspective(900rpx) rotateY(0deg) scale(1); }
	}

	/*
	 * 取消选择：开盖动画倒放，像把元素放回盒子里
	 * 顺序：元素从放大终态缩回盒内原位（0-850ms），底座与盖子同步淡入（450-594ms），
	 * 盖子随后沿原轨迹合拢（1250ms 全部结束）
	 */
	.card-item.is-closing .card-img {
		animation: imgZoomBack 850ms cubic-bezier(0.4, 0, 0.6, 1) both;
		border-radius: 40rpx;
		box-shadow: 0 18rpx 44rpx rgba(0, 0, 0, 0.16);
	}

	/* 玻璃描边环跟随元素一起缩回 */
	.card-item.is-closing .card-inner::after {
		content: '';
		position: absolute;
		left: 50%;
		top: 50%;
		width: 524rpx;
		height: 614rpx;
		border-radius: 52rpx;
		background: linear-gradient(135deg,
				rgba(255, 255, 255, 0.75) 0%,
				rgba(255, 255, 255, 0.15) 28%,
				rgba(255, 255, 255, 0.05) 50%,
				rgba(255, 255, 255, 0.3) 78%,
				rgba(255, 255, 255, 0.55) 100%);
		pointer-events: none;
		z-index: 1;
		animation: imgZoomBack 850ms cubic-bezier(0.4, 0, 0.6, 1) both;
	}

	/* 底座与盖子同步淡入：跟随 lidClose 0%→18% 的淡入区间（450-594ms），接住缩回的元素 */
	.card-item.is-closing .card-base {
		animation: baseShow 800ms linear 450ms both;
	}

	/* 盖子：先在翻开位置淡入，再沿原轨迹合拢 */
	.card-item.is-closing .lid {
		animation: lidClose 800ms linear 450ms both;
	}

	.card-item.is-closing .lid-shadow {
		animation: shadowIn 800ms linear 450ms both;
	}

	@keyframes imgZoomBack {
		0% {
			transform: translate(-50%, calc(-50% + 40rpx)) scale(1.2);
		}

		100% {
			transform: translate(calc(-50% + 20rpx), -50%) scale(1);
		}
	}

	@keyframes baseShow {
		0% {
			opacity: 0;
		}

		18% {
			opacity: 1;
		}

		100% {
			opacity: 1;
		}
	}

	@keyframes lidClose {
		0% {
			transform: translateX(20rpx) rotateY(-160deg);
			opacity: 0;
			animation-timing-function: linear;
		}

		18% {
			transform: translateX(20rpx) rotateY(-160deg);
			opacity: 1;
			animation-timing-function: cubic-bezier(0.55, 0, 0.85, 0.5);
		}

		45% {
			transform: translateX(8rpx) rotateY(-102deg);
			animation-timing-function: linear;
		}

		85% {
			transform: translateX(0rpx) rotateY(-12deg);
			animation-timing-function: cubic-bezier(0.15, 0.55, 0.35, 1);
		}

		100% {
			transform: translateX(0rpx) rotateY(0deg);
			opacity: 1;
		}
	}

</style>
