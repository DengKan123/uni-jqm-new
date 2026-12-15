<template>
	<view v-if="visible" class="sheet-mask" @click="close" @touchmove.stop.prevent>
		<!-- 底部操作面板 -->
		<view class="sheet-panel" @click.stop>
			<view class="action-list">
				<view class="action-item" hover-class="hover-dim" @click="onGenerate">
					<view class="action-icon">
						<image class="action-ico" :src="toSrc(SVG_IMAGE)" mode="aspectFit"></image>
					</view>
					<text class="action-text">生成分享图</text>
				</view>
				<view class="action-item" hover-class="hover-dim" @click="onCopyLink">
					<view class="action-icon">
						<image class="action-ico" :src="toSrc(SVG_LINK)" mode="aspectFit"></image>
					</view>
					<text class="action-text">复制链接</text>
				</view>
				<view class="action-item" hover-class="hover-dim" @click="onReport">
					<view class="action-icon">
						<image class="action-ico" :src="toSrc(SVG_WARN)" mode="aspectFit"></image>
					</view>
					<text class="action-text">举报</text>
				</view>
			</view>
			<view class="sheet-safe"></view>
		</view>
	</view>
</template>

<script>
	const toSrc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

	// 生成分享图：图片图标
	const SVG_IMAGE =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><rect x='3' y='3' width='18' height='18' rx='4'/><circle cx='9' cy='9' r='2'/><path d='M21 15l-5-5-8 9'/></svg>"

	// 复制链接：链条图标
	const SVG_LINK =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71'/><path d='M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71'/></svg>"

	// 举报：感叹号圆圈图标
	const SVG_WARN =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><circle cx='12' cy='12' r='9'/><path d='M12 7v6'/><path d='M12 16.5v0.01'/></svg>"

	export default {
		name: 'share-action-sheet',
		props: {
			visible: {
				type: Boolean,
				default: false
			}
		},
		data() {
			return {
				SVG_IMAGE,
				SVG_LINK,
				SVG_WARN
			}
		},
		methods: {
			toSrc,
			close() {
				this.$emit('close')
			},
			onGenerate() {
				this.$emit('generate')
			},
			onCopyLink() {
				this.$emit('copy-link')
			},
			onReport() {
				this.$emit('report')
			}
		}
	}
</script>

<style scoped>
	.sheet-mask {
		position: fixed;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		z-index: 998;
		background: rgba(0, 0, 0, 0.4);
		animation: mask-in 200ms ease-out;
	}

	@keyframes mask-in {
		from {
			opacity: 0;
		}

		to {
			opacity: 1;
		}
	}

	.sheet-panel {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		background: #ffffff;
		border-radius: 40rpx 40rpx 0 0;
		animation: panel-up 240ms ease-out;
	}

	@keyframes panel-up {
		from {
			transform: translateY(100%);
		}

		to {
			transform: translateY(0);
		}
	}

	.action-list {
		display: flex;
		align-items: flex-start;
		justify-content: center;
		padding: 44rpx 40rpx 24rpx;
	}

	.action-item {
		width: 180rpx;
		margin: 0 30rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.action-icon {
		width: 116rpx;
		height: 116rpx;
		border-radius: 50%;
		background: #f2f3f5;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.action-ico {
		width: 44rpx;
		height: 44rpx;
	}

	.action-text {
		margin-top: 18rpx;
		font-size: 24rpx;
		color: #111111;
	}

	/* 底部安全区占位，避免内容贴到手机手势条 */
	.sheet-safe {
		height: env(safe-area-inset-bottom);
	}

	.hover-dim {
		opacity: 0.6;
	}
</style>
