<template>
	<view class="card-wrap" :class="{ 'has-opened': !!openingCardId }">
		<view class="card-container" :class="{ 'is-scrubbing': scrubbing, 'is-opening': opening, 'is-collapsed': bigCardHidden, 'is-empty': emptyBig }">
			<view v-for="item in renderList" :key="item.renderKey" class="card-item" :class="{
					'is-flying': flyingId === item.id,
					'is-opening-card': openingCardId === item.id,
					'is-dim': !!openingCardId && openingCardId !== item.id,
					'is-restoring': restoringCardId === item.id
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
					<image class="card-img" :src="item.src" mode="scaleToFill"></image>
				</view>

				<!-- 可翻动的亚克力盖子：最顶层 -->
				<view class="box-shell">
					<view class="lid-shadow" :class="{ 'is-open': openingCardId === item.id }"></view>
					<view class="lid" :class="{ 'is-open': openingCardId === item.id }">
						<view class="glass"></view>
						<image class="lid-frame" :src="lidImg" mode="aspectFit"></image>
					</view>
				</view>
			</view>
		</view>

		<view class="mini-card-bar-wrap">
			<view v-if="showMiniBar" class="mini-card-bar">
				<view class="fade-mask fade-left"></view>
				<view class="fade-mask fade-right"></view>
				<scroll-view class="mini-scroll" scroll-x :show-scrollbar="false">
					<view class="mini-inner">
						<view v-for="(item, idx) in allList" :key="'mini_' + item.id" class="mini-card"
							:class="{ 'is-active': activeCardId === item.id }" @click="selectCardFromList(item)">
							<image :src="item.src" mode="aspectFill"></image>
							<view class="mini-card-mask" v-if="!item.owned">
								<text class="mini-lock">🔒</text>
							</view>
						</view>
					</view>
				</scroll-view>
			</view>
		</view>

		<view class="stash-bar">
			<view class="stash-left" @click.stop="toggleMiniBar">
				<view class="stash-stack">
					<view v-for="(item, idx) in originFirstThree" :key="'stack_' + item.id" class="stash-stack-card"
						:style="{
							zIndex: originFirstThree.length - idx,
							transform: `translateX(${idx * 10}rpx)`
						}">
						<image :src="item.src" mode="aspectFill"></image>
						<view class="stash-stack-lock" v-if="!item.owned">🔒</view>
					</view>
				</view>
				<view class="stash-info">
					<text class="stash-name">卡堆</text>
					<text class="stash-count">{{ ownedTotalCount }} 张</text>
				</view>
			</view>
			<view class="stash-arrow" @click.stop="onArrowTap">
				<text :class="{ 'arrow-up': bigCardHidden }">{{ bigCardHidden ? '↓' : '↑' }}</text>
			</view>
		</view>

		<!-- 预载盖子/底座图，避免首次开盖时解码 PNG 掉帧 -->
		<image class="img-preload" :src="lidImg"></image>
		<image class="img-preload" :src="boxImg"></image>
	</view>
</template>

<script>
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
				default: 1400
			}
		},
		data() {
			let jumpUrl = "/pages/web-human/web-human"
			// #ifdef APP-PLUS
			jumpUrl = "/pages/my-igital-human/my-igital-human"
			// #endif
			return {
				allList: [],
				bigList: [],
				pos: 0,
				showMiniBar: false,
				bigCardHidden: false,
				emptyBig: false,
				touchStartX: 0,
				touchStartY: 0,
				touchStartTime: 0,
				dragStartPos: 0,
				scrubbing: false,
				isAnimating: false,
				flyingId: null,
				deleteOffset: 0,
				unitPx: 520,
				speedThreshold: 0.75,
				speedYThreshold: 0.22,
				downThreshold: 120,
				jumpUrl,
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
				navigating: false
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
			toggleMiniBar() {
				if (this.opening) return
				this.showMiniBar = !this.showMiniBar
				if (this.showMiniBar) {
					this.selectCardIndex = this.focusCardIdx
				}
			},
			onArrowTap() {
				// 开卡动画残留状态清理，箭头始终可操作
				this.opening = false
				this.openingCardId = null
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
				this.opening = false
				this.openingCardId = null
				this.clearOpenTimer()
				const picked = typeof item === 'object' ? item : this.allList[item]
				if (!picked) return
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
				this.allList = JSON.parse(JSON.stringify(this.imgList || []))
				this.bigList = JSON.parse(JSON.stringify(this.imgList || []))
				this.activeCardId = this.allList[0] ? this.allList[0].id : ''
				this.restoringCardId = ''
				if (this.restoreTimer) { clearTimeout(this.restoreTimer); this.restoreTimer = null }
				this.pos = 0
				this.flyingId = null
				this.deleteOffset = 0
				this.scrubbing = false
				this.isAnimating = false
				this.showMiniBar = false
				this.selectCardIndex = 0
				this.opening = false
				this.openingCardId = null
				this.emptyBig = false
			},
			onCardClick(item) {
				if (item.absIdx !== this.focusCardIdx) return

				// 开盖动效已结束、卡片定格：再次点击进入数字人页面
				if (this.openingCardId === item.id) {
					if (this.opening) return
					this.enterWebHuman()
					return
				}

				if (this.opening || this.isAnimating || this.flyingId) return

				this.opening = true
				this.openingCardId = item.id
				this.clearOpenTimer()
				// 动画结束后只解除交互锁，保留 openingCardId 使画面定格在放大后的状态
				this.openTimer = setTimeout(() => {
					this.opening = false
				}, this.openDuration);
			},
			enterWebHuman() {
				if (this.navigating) return
				this.navigating = true
				uni.navigateTo({
					url: this.jumpUrl,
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
				const offsetY = ar * 22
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
				const point = this.pointOf(e)
				if (!point) return
				this.clearSnapTimer()
				this.isAnimating = false
				const x = point.x
				const y = point.y
				this.touchStartX = x
				this.touchStartY = y
				this.touchStartTime = Date.now()
				this.dragStartPos = this.pos
				this.scrubbing = true
			},
			handleTouchMove(e) {
				if (this.flyingId) return
				const point = this.pointOf(e)
				const x = point.x
				const y = point.y
				const dx = x - this.touchStartX
				if (Math.abs(x - this.touchStartX) >= Math.abs(y - this.touchStartY)) {
					// 拖动卡片时才收起开盖定格，轻点保留给「进入数字人」
					if (this.openingCardId) {
						this.openingCardId = null
						this.opening = false
					}
					let p = this.dragStartPos + -dx / this.unitPx
					p = Math.max(0, Math.min(this.totalLen - 1, p))
					this.pos = p
				}
			},
			handleTouchEnd(e) {
				if (this.flyingId) return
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
		padding-top: 70rpx;
		padding-bottom: 40rpx;
		overflow: visible !important;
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
		margin-bottom: 30rpx;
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

	/* 开盖放大期间，下方迷你卡条与卡堆栏缓慢淡出 */
	.mini-card-bar-wrap,
	.stash-bar {
		transition: opacity 500ms ease;
	}

	.card-wrap.has-opened .mini-card-bar-wrap,
	.card-wrap.has-opened .stash-bar {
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
	}

	/*
	 * 开盖时内容图缓慢放大：盖子完全打开（lidOpen 的 45% ≈ 1260ms）后才开始
	 * 延迟 1260ms，用剩余的 1540ms 完成放大
	 */
	.card-inner.is-open .card-img {
		animation: imgZoom 900ms cubic-bezier(0.3, 0.5, 0.35, 1) 600ms forwards;
	}

	@keyframes imgZoom {
		0% {
			transform: translate(calc(-50% + 20rpx), -50%) scale(1);
		}

		100% {
			/*
			 * 500rpx × 1.34 = 670rpx，屏宽 750rpx，两侧各留 40rpx 间隙。
			 * 源图内容偏右，放大后视觉右边隙偏小，这里在终态向左补偿 40rpx 拉平两侧间隙
			 */
			transform: translate(-50%, -50%) scale(1.2);
		}
	}

	/* 盖子完全打开后底座才开始渐隐 */
	.card-inner.is-open .card-base {
		animation: baseHide 900ms ease-out 600ms forwards;
	}

	@keyframes baseHide {
		0% {
			opacity: 1;
		}

		30% {
			opacity: 1;
		}

		85% {
			opacity: 0;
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
			transform: rotateY(0deg);
			opacity: 1;
			animation-timing-function: cubic-bezier(0.55, 0, 0.85, 0.5);
		}

		10% {
			transform: rotateY(-12deg);
			animation-timing-function: linear;
		}

		30% {
			transform: rotateY(-102deg);
			animation-timing-function: cubic-bezier(0.15, 0.55, 0.35, 1);
		}

		45% {
			transform: rotateY(-160deg);
			opacity: 1;
		}

		57% {
			transform: rotateY(-160deg);
			opacity: 1;
		}

		76% {
			transform: rotateY(-160deg);
			opacity: 0;
		}

		100% {
			transform: rotateY(-160deg);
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
		height: 180rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		margin-bottom: 10rpx;
	}

	.mini-card-bar {
		width: 60%;
		height: 120rpx;
		position: relative;
		overflow: hidden;
	}

	.fade-mask {
		position: absolute;
		top: 0;
		bottom: 0;
		width: 35rpx;
		z-index: 2;
		pointer-events: none;
	}

	.fade-left {
		left: 0;
		background: linear-gradient(to right, #f5f5f5, transparent);
	}

	.fade-right {
		right: 0;
		background: linear-gradient(to left, #f5f5f5, transparent);
	}

	.mini-scroll {
		width: 100%;
		height: 100%;
	}

	.mini-inner {
		display: flex;
		gap: 16rpx;
		align-items: center;
		height: 100%;
		padding: 0 24rpx;
	}

	.mini-card {
		width: 90rpx;
		height: 90rpx;
		border-radius: 14rpx;
		overflow: hidden;
		position: relative;
		flex-shrink: 0;
	}

	.mini-card.is-active {
		border: 3rpx solid #fff;
		width: 110rpx;
		height: 110rpx;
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
		width: 60%;
		height: 110rpx;
		background: #000;
		border-radius: 30rpx;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 24rpx;
		box-sizing: border-box;
		z-index: 10;
	}

	.stash-left {
		display: flex;
		align-items: center;
		gap: 20rpx;
	}

	.stash-stack {
		position: relative;
		width: 72rpx;
		height: 64rpx;
		flex-shrink: 0;
	}

	.stash-stack-card {
		position: absolute;
		left: 0;
		top: 0;
		width: 52rpx;
		height: 64rpx;
		border-radius: 12rpx;
		overflow: hidden;
		background: #222;
		border: 1rpx solid rgba(255, 255, 255, 0.25);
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
	}

	.stash-name {
		color: #fff;
		font-size: 28rpx;
	}

	.stash-count {
		color: #aaa;
		font-size: 24rpx;
	}

	.stash-arrow {
		width: 48rpx;
		height: 48rpx;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.12);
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

</style>
