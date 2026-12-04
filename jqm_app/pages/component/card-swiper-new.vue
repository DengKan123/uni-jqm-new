<template>
	<view class="card-wrap">
		<view class="card-container" :class="{ 'is-scrubbing': scrubbing }" @touchstart.stop="handleTouchStart"
			@touchmove.stop.prevent="handleTouchMove" @touchend.stop="handleTouchEnd"
			@touchcancel.stop="handleTouchEnd">
			<view v-for="item in renderList" :key="item.renderKey" class="card-item" :class="{
					'is-flying': flyingId === item.id
				}" :style="getCardStyle(item)" @click.stop="onCardClick(item)">
				<view class="card-inner">
					<image class="card-img" :src="item.src" mode="aspectFill"></image>
				</view>
			</view>
		</view>
		<view class="mini-card-bar-wrap">
			<view v-if="showMiniBar" class="mini-card-bar">
				<view class="mini-inner">
					<view v-for="(item, idx) in imgList" :key="'mini_' + item.id" class="mini-card"
						:class="{ 'is-active': selectCardIndex === idx }" @click="selectCardFromList(idx)">
						<image :src="item.src" mode="aspectFill"></image>
						<view class="mini-card-mask" v-if="!item.owned">
							<text class="mini-lock">🔒</text>
						</view>
					</view>
				</view>
			</view>
		</view>
		<view class="stash-bar" @click.stop="toggleMiniBar">
			<view class="stash-left">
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
			<view class="stash-arrow">
				<text :class="{ 'arrow-up': showMiniBar }">↑</text>
			</view>
		</view>
	</view>
</template>
<script>
	export default {
		props: {
			imgList: {
				type: Array,
				default: () => []
			}
		},
		data() {
			return {
				allList: [],
				pos: 0,
				showMiniBar: false,
				touchStartX: 0,
				touchStartY: 0,
				touchStartTime: 0,
				dragStartPos: 0,
				scrubbing: false,
				poppedId: null,
				isAnimating: false,
				flyingId: null,
				deleteOffset: 0,
				unitPx: 220,
				speedThreshold: 0.35,
				downThreshold: 120,
				jumpUrl: "/pages/web-human/web-human",
				isTabPage: false,
				selectCardIndex: 0,
				tiltMax: 6,
				tiltStart: 0.55,
				tiltEnd: 1.15,
				snapTimer: null
			}
		},
		computed: {
			originFirstThree() {
				return this.imgList.slice(0, 3)
			},
			ownedTotalCount() {
				return this.imgList.filter(item => item.owned === true).length
			},
			totalLen() {
				return this.allList.length
			},
			focusCardIdx() {
				const len = this.totalLen
				if (len === 0) return 0
				let idx = Math.round(this.pos)
				idx = Math.max(0, Math.min(len - 1, idx))
				return idx
			},
			renderList() {
				const list = []
				const len = this.totalLen
				if (len === 0) return list
				if (len === 1) {
					const item = {
						...this.allList[0]
					}
					item.absIdx = 0
					item.renderKey = item.id + '_0'
					list.push(item)
					return list
				}
				if (len === 2) {
					for (let i = 0; i < 2; i++) {
						const item = {
							...this.allList[i]
						}
						item.absIdx = i
						item.renderKey = item.id + '_' + i
						list.push(item)
					}
					return list
				}
				const center = this.pos
				for (let offset = -2; offset <= 2; offset++) {
					let realIdx = Math.floor(center) + offset
					if (realIdx < 0 || realIdx >= len) continue
					const item = {
						...this.allList[realIdx]
					}
					item.absIdx = realIdx
					item.renderKey = item.id + '_' + realIdx
					list.push(item)
				}
				return list
			}
		},
		watch: {
			// 主卡片聚焦下标变化，同步小卡片选中
			focusCardIdx(newVal) {
				this.selectCardIndex = newVal
			},
			imgList: {
				handler() {
					this.init()
				},
				immediate: true
			}
		},
		mounted() {
			this.init()
		},
		beforeUnmount() {
			this.clearSnapTimer()
		},
		methods: {
			clearSnapTimer() {
				if (this.snapTimer) {
					clearTimeout(this.snapTimer)
					this.snapTimer = null
				}
			},
			toggleMiniBar() {
				this.showMiniBar = !this.showMiniBar
				if (this.showMiniBar) {
					this.selectCardIndex = this.focusCardIdx
				}
			},
			selectCardFromList(idx) {
				this.selectCardIndex = idx
				// 这里前提：allList 和 imgList 顺序完全一致
				this.animateTo(idx)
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
				}, 320)
			},
			init() {
				this.clearSnapTimer()
				this.allList = JSON.parse(JSON.stringify(this.imgList || []))
				this.pos = 0
				this.poppedId = null
				this.flyingId = null
				this.deleteOffset = 0
				this.scrubbing = false
				this.isAnimating = false
				this.showMiniBar = false
				this.selectCardIndex = 0
			},
			onCardClick(item) {
				const realFocus = this.focusCardIdx
				const realItemIdx = item.absIdx
				if (realItemIdx !== realFocus) return
				const len = this.totalLen
				if (len <= 3) {
					this.goToDetail()
				} else {
					if (this.poppedId === item.id) {
						this.goToDetail()
					} else {
						this.poppedId = item.id
					}
				}
			},
			goToDetail() {
				if (this.isTabPage) {
					uni.switchTab({
						url: this.jumpUrl
					})
				} else {
					uni.navigateTo({
						url: this.jumpUrl
					})
				}
			},
			getCardStyle(item) {
				const len = this.totalLen
				let flyY = 0
				if (this.flyingId === item.id) flyY = this.deleteOffset
				if (len === 1) {
					return {
						transform: `translate(0rpx, ${flyY}rpx) rotate(0deg) scale(1)`,
						zIndex: 10,
						opacity: 1
					}
				}
				if (len === 2) {
					if (item.absIdx === 0) {
						return {
							transform: `translate(-50rpx, ${flyY}rpx) rotate(0deg) scale(0.95)`,
							zIndex: 2,
							opacity: 1
						}
					} else {
						return {
							transform: `translate(50rpx, ${flyY}rpx) rotate(0deg) scale(0.95)`,
							zIndex: 1,
							opacity: 1
						}
					}
				}
				const r = item.absIdx - this.pos
				const ar = Math.abs(r)
				const sign = r < 0 ? -1 : 1
				const realFocus = this.focusCardIdx
				const isPopped = this.poppedId === item.id && item.absIdx === realFocus
				const popOffset = isPopped ? 160 : 0
				const x = sign * (585 * Math.min(ar, 1) + 130 * Math.max(ar - 1, 0))
				const scale = Math.max(1 - 0.12 * Math.min(ar, 1) - 0.02 * Math.max(ar - 1, 0), 0.82)
				// 角度固定 0，不再倾斜
				const angle = 0
				return {
					transform: `translate(${Math.round(x + popOffset)}rpx, ${flyY}rpx) rotate(${angle}deg) scale(${scale.toFixed(3)})`,
					zIndex: 1000 - Math.round(ar * 100),
					opacity: 1
				}
			},
			handleTouchStart(e) {
				if (this.isAnimating || this.flyingId) return
				const t = e.touches[0]
				if (!t) return
				this.touchStartX = t.pageX
				this.touchStartY = t.pageY
				this.touchStartTime = Date.now()
				this.dragStartPos = this.pos
				this.scrubbing = true
			},
			handleTouchMove(e) {
				if (this.isAnimating || this.flyingId) return
				const t = e.touches[0]
				if (!t) return
				const dx = t.pageX - this.touchStartX
				if (Math.abs(dx) >= Math.abs(t.pageY - this.touchStartY)) {
					let p = this.dragStartPos + -dx / this.unitPx
					p = Math.max(0, Math.min(this.totalLen - 1, p))
					this.pos = p
				}
			},
			handleTouchEnd(e) {
				if (this.isAnimating || this.flyingId) return
				this.scrubbing = false
				const t = (e.changedTouches && e.changedTouches[0]) || e.touches[0]
				if (!t) {
					this.animateTo(this.focusCardIdx)
					return
				}
				const dx = t.pageX - this.touchStartX
				const dy = t.pageY - this.touchStartY
				const dt = Math.max(1, Date.now() - this.touchStartTime)
				const speedX = Math.abs(dx) / dt
				if (Math.abs(dx) >= Math.abs(dy)) {
					let extra = 0
					if (speedX > this.speedThreshold) {
						extra = dx < 0 ? 1 : -1
					}
					this.animateTo(this.focusCardIdx + extra)
					return
				}
				this.animateTo(this.focusCardIdx)
				if (dy > this.downThreshold) {
					this.playFlyAwayAnim()
				}
			},
			playFlyAwayAnim() {
				const focus = this.allList[this.focusCardIdx]
				if (!focus) return
				this.isAnimating = true
				this.flyingId = focus.id
				this.$nextTick(() => {
					setTimeout(() => {
						this.deleteOffset = 1100
					}, 30)
				})
				setTimeout(() => {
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
		padding-top: 160rpx;
		padding-bottom: env(safe-area-inset-bottom);
		overflow: visible !important;
	}

	.card-container {
		width: 100%;
		height: 640rpx;
		position: relative;
		z-index: 2;
		display: flex;
		align-items: center;
		justify-content: center;
		perspective: none !important;
		perspective-origin: center center !important;
		transform: none !important;
	}

	.card-container .card-item {
		transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 0.35s ease-out;
	}

	.card-container:active .card-item,
	.card-container .card-item.is-flying {
		transition: transform 420ms cubic-bezier(0.5, 0, 0.75, 0.4) !important;
	}

	/* ★ 拖拽过程中关掉过渡：卡片 1:1 跟手，中心那张不会被"补间"成斜的 */
	.card-container.is-scrubbing .card-item {
		transition: none !important;
	}

	.card-item {
		width: 560rpx;
		height: 670rpx;
		border-radius: 32rpx;
		padding: 16rpx;
		box-sizing: border-box;
		backdrop-filter: blur(18rpx);
		-webkit-backdrop-filter: blur(18rpx);
		overflow: hidden;
		position: absolute;
		transform-style: flat !important;
		will-change: transform;
	}

	.card-inner {
		width: 100%;
		height: 100%;
		position: relative;
		border-radius: 20rpx;
		overflow: hidden;
		transform: none !important;
		perspective: none !important;
	}

	.card-img {
		width: 100%;
		height: 100%;
		border-radius: 20rpx;
		display: block;
		transform: none !important;
		rotate: 0deg !important;
		object-fit: cover;
	}

	.card-lock-tag,
	.card-own-tag {
		position: absolute;
		bottom: 24rpx;
		left: 24rpx;
		font-size: 26rpx;
		color: #fff;
		padding: 6rpx 16rpx;
		border-radius: 99rpx;
		background: rgba(0, 0, 0, 0.55);
	}

	.card-own-tag {
		background: rgba(76, 175, 80, 0.7);
	}

	.mini-card-bar-wrap {
		width: 100%;
		height: 260rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
		overflow: visible !important;
		margin-top: 30rpx;
		z-index: 30;
	}

	.mini-card-bar {
		width: 100%;
		padding: 110rpx 20rpx;
		box-sizing: border-box;
		overflow: visible !important;
	}

	.mini-inner {
		display: flex;
		flex-direction: row;
		gap: 20rpx;
		justify-content: center;
		align-items: center;
		overflow: visible !important;
	}

	.mini-card {
		width: 100rpx;
		height: 100rpx;
		border-radius: 14rpx;
		overflow: hidden;
		position: relative;
		border: 3rpx solid transparent;
		flex-shrink: 0;
		transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
	}

	.mini-card.is-active {
		transform: scale(1.25);
		border-color: #ff7b26;
		box-shadow: 0 4rpx 12rpx rgba(255, 123, 38, 0.45);
		z-index: 999;
	}

	.mini-card image {
		width: 100%;
		height: 100%;
	}

	.mini-card-mask {
		position: absolute;
		left: 0;
		top: 0;
		width: 100%;
		height: 100%;
		background: rgba(0, 0, 0, 0.55);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.mini-lock {
		font-size: 32rpx;
		color: #fff;
	}

	.stash-bar {
		width: 640rpx;
		height: 110rpx;
		background: #000;
		border-radius: 999rpx;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 24rpx;
		z-index: 20;
	}

	.stash-left {
		display: flex;
		align-items: center;
		gap: 16rpx;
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
		left: 0;
		top: 0;
		width: 100%;
		height: 100%;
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
		font-size: 30rpx;
		font-weight: 500;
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

	.stash-arrow .arrow-up {
		transform: rotate(180deg);
	}
</style>
