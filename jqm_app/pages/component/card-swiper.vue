<template>
	<view class="card-wrap" @click="handleWrapClick">
		<!-- 卡片容器 -->
		<view class="card-container" @touchstart.stop="handleTouchStart" @touchmove.stop="handleTouchMove"
			@touchend.stop="handleTouchEnd">
			<view v-for="(item, idx) in showList" :key="item.id" class="card-item" :class="{
					'is-dragging': draggingId === item.id
				}" :style="getCardStyle(idx, item.id)" @click.stop="handleCardClick(item)">
				<view class="card-inner">
					<image class="card-img" :src="item.src" mode="aspectFill"></image>
					<view class="card-star">
						<text v-for="s in item.starCount" :key="s">★</text>
					</view>
					<view v-if="!item.owned" class="card-lock-tag">未解锁</view>
					<view v-if="item.owned" class="card-own-tag">已解锁</view>
				</view>
			</view>
		</view>
		<!-- 收纳盒：卡片下方 -->
		<view v-if="showList.length > 0" class="stash-box">
			<view class="stash-track">
				<view v-for="(item, idx) in showList" :key="'stash_' + item.id" class="stash-card"
					:style="{ zIndex: showList.length - idx }">
					<image class="stash-img" :src="item.src" mode="aspectFill"></image>
					<view v-if="!item.owned" class="stash-lock">🔒</view>
				</view>
			</view>
			<view class="stash-info">
				<text class="stash-title">卡堆</text>
				<text class="stash-num">{{ showList.length }} 张</text>
			</view>
			<view class="stash-action" @click.stop="onStashAction">
				<text class="stash-arrow">↓</text>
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
				showList: [],
				stashList: [],
				draggingId: null,
				touchStartX: 0,
				touchStartY: 0,
				offsetX: 0,
				offsetY: 0,
				timer: null,
				currentIndex: 0
			}
		},
		watch: {
			imgList: {
				handler(val) {
					this.showList = JSON.parse(JSON.stringify(val))
					this.stashList = []
					this.currentIndex = 0
					this.clearTimer()
					this.startAutoPlay()
				},
				immediate: true
			}
		},
		onUnload() {
			this.clearTimer()
		},
		methods: {
			// 开启自动轮播
			startAutoPlay() {
				if (this.showList.length <= 1) return
				this.clearTimer()
				this.timer = setInterval(() => {
					this.stashList = []
					this.currentIndex++
					if (this.currentIndex >= this.showList.length) {
						this.currentIndex = 0
					}
				}, 2500)
			},
			clearTimer() {
				if (this.timer) {
					clearInterval(this.timer)
					this.timer = null
				}
			},
			// 卡片点击：3及以下直接跳转数字人，大于3弹出卡堆
			handleCardClick(item) {
				this.clearTimer()
				if (this.showList.length <= 3) {
					let url = '/pages/web-human/web-human'
					// #ifdef APP-PLUS
					url = '/pages/my-igital-human/my-igital-human'
					// #endif
					uni.navigateTo({
						url
					})
				} else {
					this.onStashAction()
				}
				setTimeout(() => {
					this.startAutoPlay()
				}, 3000)
			},
			onStashAction() {
				this.stashList = this.stashList.length ? [] : [...this.showList]
			},
			handleWrapClick() {
				this.stashList = []
			},
			handleTouchStart(e) {
				this.touchStartX = e.touches[0].clientX
				this.touchStartY = e.touches[0].clientY
				this.draggingId = null
				this.clearTimer()
			},
			handleTouchMove(e) {
				const dx = e.touches[0].clientX - this.touchStartX
				const dy = e.touches[0].clientY - this.touchStartY
				if (Math.abs(dx) > 10 || Math.abs(dy) > 10) {
					this.draggingId = true
				}
			},
			handleTouchEnd() {
				this.draggingId = null
				setTimeout(() => {
					this.startAutoPlay()
				}, 2000)
			},
			getCardStyle(idx) {
				const scale = 1
				// 卡片宽度 540rpx，20% = 108rpx
				const outOffset = 230
				const realIdx = (idx - this.currentIndex + this.showList.length) % this.showList.length
				if (realIdx === 0) {
					// 当前主卡片，居中
					return {
						transform: `translateX(0rpx) translateY(0rpx) scale(${scale}) rotate(0deg)`,
						zIndex: 10,
						opacity: 1
					}
				}
				if (realIdx === 1) {
					// 第二张：向左偏，向左跑出20%
					return {
						transform: `translateX(-${outOffset}rpx) translateY(-10rpx) scale(${scale * 0.96}) rotate(-10deg)`,
						zIndex: 9,
						opacity: 1
					}
				}
				if (realIdx === 2) {
					// 第三张：向右偏，上移卡片高度20%（620*0.2=124rpx）
					return {
						transform: `translateX(${outOffset}rpx) translateY(-60rpx) scale(${scale * 0.96}) rotate(10deg)`,
						zIndex: 8,
						opacity: 1
					}
				}
				// 超过3张隐藏
				return {
					opacity: 0,
					zIndex: 0
				}
			}
		}
	}
</script>
<style scoped>
	.card-wrap {
		width: 100%;
		padding: 40rpx 20rpx;
		margin-top: 2vh;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 44rpx;
	}

	.card-container {
		position: relative;
		width: 640rpx;
		height: 640rpx;
	}

	.card-item {
		position: absolute;
		left: 50%;
		top: 50%;
		transform-origin: center center;
		width: 540rpx;
		height: 620rpx;
		margin-left: -270rpx;
		margin-top: -310rpx;
		border-radius: 32rpx;
		overflow: hidden;
		box-shadow: 0 6rpx 20rpx rgba(0, 0, 0, 0.14);
		transition: all 0.35s ease;
		background: #fff;
		border: 4rpx solid #222;
	}

	.card-inner {
		width: 100%;
		height: 100%;
		position: relative;
	}

	.card-img {
		width: 100%;
		height: 100%;
	}

	.card-star {
		position: absolute;
		top: 20rpx;
		right: 24rpx;
		font-size: 36rpx;
		color: #ffc107;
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

	/* 黑色胶囊收纳盒 */
	.stash-box {
		width: 460rpx;
		height: 96rpx;
		background: #000;
		border-radius: 999rpx;
		z-index: 1;
		display: flex;
		align-items: center;
		padding: 0 14rpx;
		box-sizing: border-box;
	}

	.stash-track {
		position: relative;
		width: 110rpx;
		height: 72rpx;
		flex-shrink: 0;
	}

	.stash-card {
		position: absolute;
		top: 50%;
		left: 0;
		width: 60rpx;
		height: 74rpx;
		border-radius: 10rpx;
		overflow: hidden;
		transform: translateY(-50%);
		border: 2rpx solid #333;
	}

	.stash-card:nth-child(1) {
		left: 0rpx;
		z-index: 3;
	}

	.stash-card:nth-child(2) {
		left: 14rpx;
		z-index: 2;
	}

	.stash-card:nth-child(3) {
		left: 28rpx;
		z-index: 1;
	}

	.stash-img {
		width: 100%;
		height: 100%;
	}

	.stash-lock {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		background: rgba(0, 0, 0, 0.5);
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 22rpx;
		color: #fff;
	}

	.stash-info {
		flex: 1;
		color: #fff;
		display: flex;
		flex-direction: column;
		justify-content: center;
		padding-left: 8rpx;
	}

	.stash-title {
		font-size: 24rpx;
		line-height: 30rpx;
	}

	.stash-num {
		font-size: 22rpx;
		color: rgba(255, 255, 255, 0.6);
		line-height: 28rpx;
	}

	.stash-action {
		width: 46rpx;
		height: 46rpx;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.14);
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.stash-arrow {
		color: #fff;
		font-size: 24rpx;
	}
</style>
