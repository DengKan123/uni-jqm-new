<template>
	<view v-if="visible" class="share-mask" @click="close" @touchmove.stop.prevent>
		<!-- 背景：文章首图模糊版 -->
		<view class="share-bg-wrap">
			<image class="share-bg" :src="cover" mode="aspectFill"></image>
			<view class="share-bg-shade"></view>
		</view>

		<!-- 分享卡片 -->
		<view class="share-card" @click.stop>
			<!-- 顶部挂孔装饰 -->
			<view class="card-notch"></view>

			<!-- 上半部分：首图 + 暗色渐变叠加 -->
			<view class="card-top">
				<image class="card-top-bg" :src="cover" mode="aspectFill"></image>
				<view class="card-top-shade"></view>
				<view class="card-top-body">
					<view class="intro">
						<text class="intro-text">我发现了篇超喜欢的笔记，分享给你……</text>
					</view>
					<view class="title-block">
						<text class="main-title">{{ mainTitle }}</text>
						<view v-if="restTitle" class="sub-row">
							<text class="sub-title">{{ restTitle }}</text>
							<text class="sub-arrow">》</text>
						</view>
					</view>
					<view class="author-block">
						<text class="author-label">笔记作者：</text>
						<view class="author-row">
							<image class="author-avatar" :src="avatar" mode="aspectFill"></image>
							<text class="author-name">{{ authorName }}</text>
							<view v-if="showTags.length" class="tag-list">
								<view v-for="t in showTags" :key="t" class="tag-pill">
									<text class="tag-pill-text">{{ t }}</text>
								</view>
							</view>
						</view>
					</view>
				</view>
			</view>

			<!-- 底部白色区域 -->
			<view class="card-bottom">
				<view class="bottom-left">
					<text class="bottom-title">分享笔记</text>
					<text class="bottom-sub">打开 App，查看完整内容</text>
				</view>
				<view class="qr-wrap">
					<view class="qr-placeholder">
						<text class="qr-placeholder-text">二维码占位</text>
					</view>
					<text class="qr-caption">扫码查看</text>
				</view>
			</view>
		</view>

		<!-- 底部步骤条 -->
		<view class="step-bar" @click.stop>
			<view class="step-item">
				<image class="step-icon" src="/static/icon/share-save.svg" mode="aspectFit"></image>
				<text class="step-text">1. 保存图片</text>
			</view>
			<text class="step-arrow">▶</text>
			<view class="step-item">
				<image class="step-icon" src="/static/icon/share-app.svg" mode="aspectFit"></image>
				<text class="step-text">2. 打开 App</text>
			</view>
			<text class="step-arrow">▶</text>
			<view class="step-item">
				<image class="step-icon" src="/static/icon/share-scan.svg" mode="aspectFit"></image>
				<text class="step-text">3. 扫码查看</text>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		name: 'share-card',
		props: {
			visible: {
				type: Boolean,
				default: false
			},
			cover: {
				type: String,
				default: ''
			},
			title: {
				type: String,
				default: ''
			},
			avatar: {
				type: String,
				default: ''
			},
			authorName: {
				type: String,
				default: ''
			},
			tags: {
				type: Array,
				default: () => []
			}
		},
		computed: {
			// 主标题取文章标题前10个字
			mainTitle() {
				return (this.title || '').trim().slice(0, 10)
			},
			// 剩余部分放副标题行，最多10个字，超出截断加...
			restTitle() {
				const rest = (this.title || '').trim().slice(10)
				if (!rest) return ''
				return rest.length > 10 ? rest.slice(0, 10) + '...' : rest
			},
			showTags() {
				return (this.tags || []).slice(0, 2)
			}
		},
		methods: {
			close() {
				this.$emit('close')
			}
		}
	}
</script>

<style scoped>
	.share-mask {
		position: fixed;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		z-index: 999;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		/* 模糊并压暗后面整个文章页，避免图片和输入区域透出 */
		-webkit-backdrop-filter: blur(30px);
		backdrop-filter: blur(30px);
		background: rgba(16, 13, 24, 0.72);
		animation: mask-in 240ms ease-out;
	}

	@keyframes mask-in {
		from {
			opacity: 0;
		}

		to {
			opacity: 1;
		}
	}

	/* ---------- 背景：首图模糊版 ---------- */
	.share-bg-wrap {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		overflow: hidden;
	}

	.share-bg {
		width: 110%;
		height: 110%;
		margin-left: -5%;
		margin-top: -5%;
		filter: blur(40px);
		transform: scale(1.15);
	}

	.share-bg-shade {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		background: rgba(16, 13, 24, 0.55);
	}

	/* ---------- 分享卡片 ---------- */
	.share-card {
		position: relative;
		width: 620rpx;
		border-radius: 36rpx;
		overflow: hidden;
		background: #17131f;
		box-shadow: 0 24rpx 80rpx rgba(0, 0, 0, 0.45);
		animation: card-in 280ms ease-out;
	}

	@keyframes card-in {
		from {
			opacity: 0;
			transform: translateY(40rpx) scale(0.94);
		}

		to {
			opacity: 1;
			transform: translateY(0) scale(1);
		}
	}

	.card-notch {
		position: absolute;
		left: 50%;
		top: 0;
		transform: translateX(-50%);
		width: 80rpx;
		height: 34rpx;
		border-radius: 0 0 18rpx 18rpx;
		background: #0e0b14;
		z-index: 3;
	}

	.card-top {
		position: relative;
		height: 700rpx;
		overflow: hidden;
	}

	.card-top-bg {
		position: absolute;
		left: 0;
		top: 0;
		width: 100%;
		height: 100%;
	}

	.card-top-shade {
		position: absolute;
		left: 0;
		top: 0;
		right: 0;
		bottom: 0;
		background: linear-gradient(100deg, rgba(20, 15, 30, 0.92) 0%, rgba(20, 15, 30, 0.62) 42%, rgba(20, 15, 30, 0.18) 100%);
	}

	.card-top-body {
		position: relative;
		z-index: 2;
		height: 100%;
		box-sizing: border-box;
		padding: 64rpx 36rpx 40rpx;
		display: flex;
		flex-direction: column;
	}

	.intro {
		width: 240rpx;
	}

	.intro-text {
		font-size: 26rpx;
		line-height: 1.75;
		color: rgba(255, 255, 255, 0.88);
	}

	.title-block {
		margin-top: auto;
	}

	.main-title {
		display: block;
		font-size: 60rpx;
		font-weight: 600;
		line-height: 1.35;
		color: #ffffff;
	}

	.sub-row {
		display: flex;
		align-items: center;
		margin-top: 16rpx;
	}

	.sub-title {
		font-size: 32rpx;
		font-weight: 500;
		color: #ffffff;
	}

	.sub-arrow {
		margin-left: 14rpx;
		font-size: 40rpx;
		font-weight: 600;
		color: #ffffff;
	}

	.author-block {
		margin-top: 36rpx;
	}

	.author-label {
		display: block;
		font-size: 22rpx;
		color: rgba(255, 255, 255, 0.6);
	}

	.author-row {
		display: flex;
		align-items: center;
		margin-top: 14rpx;
	}

	.author-avatar {
		width: 56rpx;
		height: 56rpx;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.15);
		flex-shrink: 0;
	}

	.author-name {
		max-width: 180rpx;
		margin-left: 14rpx;
		font-size: 28rpx;
		color: #ffffff;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.tag-list {
		display: flex;
		align-items: center;
		margin-left: auto;
	}

	.tag-pill {
		height: 48rpx;
		margin-left: 12rpx;
		padding: 0 18rpx;
		border-radius: 999rpx;
		background: rgba(255, 255, 255, 0.12);
		border: 1rpx solid rgba(255, 255, 255, 0.28);
		display: flex;
		align-items: center;
	}

	.tag-pill-text {
		font-size: 20rpx;
		color: rgba(255, 255, 255, 0.9);
		white-space: nowrap;
	}

	/* ---------- 底部白色区域 ---------- */
	.card-bottom {
		display: flex;
		align-items: center;
		background: #ffffff;
		padding: 32rpx 36rpx;
	}

	.bottom-left {
		flex: 1;
		min-width: 0;
	}

	.bottom-title {
		display: block;
		font-size: 40rpx;
		font-weight: 700;
		color: #111111;
	}

	.bottom-sub {
		display: block;
		margin-top: 12rpx;
		font-size: 26rpx;
		color: #8a8a8a;
	}

	.qr-wrap {
		flex-shrink: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.qr-placeholder {
		box-sizing: border-box;
		width: 140rpx;
		height: 140rpx;
		border: 2rpx dashed #c0c0c6;
		border-radius: 12rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.qr-placeholder-text {
		font-size: 20rpx;
		color: #b0b0b6;
	}

	.qr-caption {
		margin-top: 10rpx;
		font-size: 22rpx;
		color: #666666;
	}

	/* ---------- 底部步骤条 ---------- */
	.step-bar {
		display: flex;
		align-items: center;
		margin-top: 48rpx;
		padding: 22rpx 40rpx;
		border-radius: 999rpx;
		background: rgba(255, 255, 255, 0.1);
		border: 1rpx solid rgba(255, 255, 255, 0.16);
		-webkit-backdrop-filter: blur(24rpx);
		backdrop-filter: blur(24rpx);
	}

	.step-item {
		display: flex;
		align-items: center;
	}

	.step-icon {
		width: 36rpx;
		height: 36rpx;
	}

	.step-text {
		margin-left: 10rpx;
		font-size: 26rpx;
		color: rgba(255, 255, 255, 0.92);
	}

	.step-arrow {
		margin: 0 22rpx;
		font-size: 16rpx;
		color: rgba(255, 255, 255, 0.55);
	}
</style>
