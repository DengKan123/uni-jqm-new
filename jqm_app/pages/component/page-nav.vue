<template>
	<view>
		<!-- 固定顶部导航：状态栏占位 + 返回 + 标题 -->
		<view class="pn-wrap" :style="{ background: bg }">
			<view class="pn-status-bar"></view>
			<view class="pn-nav">
				<view class="pn-back" @click="onBack">
					<image class="pn-back-icon" :src="backSrc" mode="aspectFit" />
				</view>
				<text class="pn-title">{{ title }}</text>
				<view class="pn-right">
					<slot name="right"></slot>
				</view>
			</view>
		</view>
		<!-- 占位：撑起固定导航高度，防止内容被遮挡 -->
		<view class="pn-holder"></view>
	</view>
</template>

<script>
	const SVG_BACK =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M15 5l-7 7 7 7'/></svg>"

	const toSrc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

	export default {
		name: 'page-nav',
		props: {
			// 导航标题
			title: {
				type: String,
				default: ''
			},
			// 导航背景色(默认与浅灰页面背景一致)
			bg: {
				type: String,
				default: '#f5f6f8'
			},
			// 无上一页可返回时的兜底跳转地址(如直接进入本页的场景)
			fallback: {
				type: String,
				default: ''
			}
		},
		data() {
			return {
				backSrc: toSrc(SVG_BACK)
			}
		},
		methods: {
			onBack() {
				this.$emit('back')
				const pages = getCurrentPages()
				if (pages.length > 1) {
					uni.navigateBack()
				} else if (this.fallback) {
					uni.reLaunch({
						url: this.fallback
					})
				} else {
					uni.navigateBack()
				}
			}
		}
	}
</script>

<style scoped>
	.pn-wrap {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		z-index: 30;
	}

	.pn-status-bar {
		width: 100%;
		height: var(--status-bar-height, 0px);
	}

	.pn-nav {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		height: 64rpx;
		padding: 16rpx 32rpx;
		box-sizing: content-box;
	}

	.pn-back {
		position: absolute;
		left: 16rpx;
		top: 50%;
		transform: translateY(-50%);
		width: 64rpx;
		height: 64rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.pn-back-icon {
		width: 44rpx;
		height: 44rpx;
		display: block;
	}

	.pn-title {
		font-size: 34rpx;
		font-weight: 600;
		color: #111111;
	}

	.pn-right {
		position: absolute;
		right: 32rpx;
		top: 50%;
		transform: translateY(-50%);
		display: flex;
		align-items: center;
	}

	.pn-holder {
		height: calc(var(--status-bar-height, 0px) + 96rpx);
	}
</style>
