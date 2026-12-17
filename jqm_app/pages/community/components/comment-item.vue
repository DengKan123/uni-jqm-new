<template>
	<view class="comment-item">
		<image class="comment-avatar" :src="comment.user.avatar" mode="aspectFill"></image>
		<view class="comment-main" @click="onCommentTap">
			<text class="comment-name">{{ comment.user.name }}</text>
			<!-- 隐藏测高节点：用于判断全文是否超过三行 -->
			<text v-if="comment.content" class="comment-text-measure">{{ comment.content }}</text>
			<view v-if="comment.content" class="comment-text-wrap">
				<text class="comment-text">{{ comment.content }}</text>
				<!-- 超出三行时底部白色渐变雾化淡出 -->
				<view v-if="overflow" class="comment-fade"></view>
			</view>
			<image v-if="comment.image" class="comment-image" :src="comment.image" mode="aspectFill"
				@click.stop="previewImage"></image>
			<view class="comment-meta">
				<text class="meta-text">{{ comment.time }}</text>
				<text class="meta-split">|</text>
				<text class="meta-text">{{ comment.location }}</text>
			</view>
		</view>
		<view class="comment-like" @click.stop="onLike">
			<view class="like-icon" :class="{ liked: comment.liked }"></view>
			<text class="like-count">{{ comment.likes }}</text>
		</view>
	</view>

	<!-- 评论全文浮窗 -->
	<view v-if="showFull" class="full-mask" @click="showFull = false">
		<view class="full-card" @click.stop>
			<view class="full-head">
				<image class="full-avatar" :src="comment.user.avatar" mode="aspectFill"></image>
				<view class="full-user">
					<text class="full-name">{{ comment.user.name }}</text>
					<text class="full-time">{{ comment.time }}</text>
				</view>
			</view>
			<view class="full-close" hover-class="full-close-hover" @click="showFull = false">
				<text class="full-close-icon">×</text>
			</view>
			<scroll-view class="full-scroll" scroll-y>
				<text v-if="comment.content" class="full-content">{{ comment.content }}</text>
				<image v-if="comment.image" class="full-image" :src="comment.image" mode="widthFix"
					@click.stop="previewImage"></image>
				<view class="full-bottom-space"></view>
			</scroll-view>
		</view>
	</view>
</template>

<script>
	export default {
		name: 'community-comment-item',
		props: {
			comment: {
				type: Object,
				default: () => ({})
			}
		},
		data() {
			return {
				overflow: false,
				showFull: false
			}
		},
		mounted() {
			this.checkOverflow()
		},
		methods: {
			checkOverflow() {
				this.$nextTick(() => {
					const query = uni.createSelectorQuery().in(this)
					query.select('.comment-text-measure').boundingClientRect(rect => {
						if (!rect) return
						// 正文 24rpx、行高1.6，三行总高度，超出即判定溢出
						const maxThreeLines = uni.upx2px(24) * 1.6 * 3
						this.overflow = rect.height > maxThreeLines + 1
					}).exec()
				})
			},
			onCommentTap() {
				// 点击评论相当于展开：超出三行时打开全文浮窗
				if (this.overflow) this.showFull = true
			},
			onLike() {
				this.$emit('like', this.comment)
			},
			previewImage() {
				if (!this.comment.image) return
				uni.previewImage({
					urls: [this.comment.image],
					current: this.comment.image
				})
			}
		}
	}
</script>

<style scoped>
	.comment-item {
		display: flex;
		align-items: flex-start;
		padding: 18rpx 0;
	}

	.comment-avatar {
		flex-shrink: 0;
		width: 72rpx;
		height: 72rpx;
		border-radius: 50%;
		background: #f0f1f4;
	}

	.comment-main {
		position: relative;
		flex: 1;
		min-width: 0;
		margin-left: 20rpx;
	}

	.comment-name {
		display: block;
		font-size: 22rpx;
		color: #9a9a9a;
		line-height: 1.4;
	}

	/* 隐藏测高节点：绝对定位脱离文档流，与正文同宽同排版，用于测全文高度 */
	.comment-text-measure {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		font-size: 24rpx;
		line-height: 1.6;
		word-break: break-all;
		visibility: hidden;
		z-index: -1;
	}

	.comment-text {
		display: block;
		margin-top: 6rpx;
		font-size: 24rpx;
		line-height: 1.6;
		color: #1f1f1f;
		word-break: break-all;
	}

	.comment-text-wrap {
		position: relative;
		/* 固定三行高度裁切（24rpx * 1.6行高 * 3行），行内不展开，全文只在浮窗查看 */
		max-height: 115rpx;
		overflow: hidden;
	}

	.comment-fade {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		height: 60rpx;
		background: linear-gradient(to bottom, rgba(255, 255, 255, 0), #ffffff);
		pointer-events: none;
	}

	.comment-image {
		width: 160rpx;
		height: 160rpx;
		margin-top: 12rpx;
		border-radius: 12rpx;
		background: #f0f1f4;
	}

	.comment-meta {
		display: flex;
		align-items: center;
		margin-top: 10rpx;
	}

	.meta-text {
		font-size: 19rpx;
		color: #b3b3b3;
		line-height: 1.4;
	}

	.meta-split {
		margin: 0 8rpx;
		font-size: 18rpx;
		color: #d0d0d0;
	}

	.comment-like {
		flex-shrink: 0;
		width: 68rpx;
		margin-left: 14rpx;
		padding-top: 24rpx;
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: center;
		gap: 6rpx;
	}

	/* 心形用 mask 着色：默认空心(/static/icon/like.svg)，点赞后实心(/static/icon/like-active.svg) */
	.like-icon {
		width: 22rpx;
		height: 19rpx;
		background-color: #b0b0b0;
		-webkit-mask: url('/static/icon/comment-like.svg') no-repeat center / contain;
		mask: url('/static/icon/comment-like.svg') no-repeat center / contain;
	}

	.like-icon.liked {
		background-color: #ff3b5c;
		-webkit-mask: url('/static/icon/comment-like-active.svg') no-repeat center / contain;
		mask: url('/static/icon/comment-like-active.svg') no-repeat center / contain;
	}

	.like-count {
		font-size: 19rpx;
		color: #b0b0b0;
	}

	/* ---------- 评论全文浮窗 ---------- */
	.full-mask {
		position: fixed;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		z-index: 90;
		background: rgba(0, 0, 0, 0.35);
	}

	.full-card {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		max-height: 62vh;
		display: flex;
		flex-direction: column;
		background: #ffffff;
		border-radius: 28rpx 28rpx 0 0;
		box-shadow: 0 -10rpx 40rpx rgba(0, 0, 0, 0.12);
		animation: full-up 0.24s ease-out;
		box-sizing: border-box;
	}

	@keyframes full-up {
		from {
			transform: translateY(100%);
		}

		to {
			transform: translateY(0);
		}
	}

	.full-head {
		position: relative;
		flex-shrink: 0;
		display: flex;
		align-items: center;
		padding: 28rpx 30rpx 16rpx;
	}

	.full-avatar {
		width: 72rpx;
		height: 72rpx;
		border-radius: 50%;
		background: #f0f1f4;
	}

	.full-user {
		margin-left: 18rpx;
		display: flex;
		flex-direction: column;
	}

	.full-name {
		font-size: 26rpx;
		font-weight: 500;
		color: #111111;
	}

	.full-time {
		margin-top: 6rpx;
		font-size: 20rpx;
		color: #9a9a9a;
	}

	.full-close {
		position: absolute;
		right: 24rpx;
		top: 28rpx;
		width: 56rpx;
		height: 56rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.full-close-hover {
		opacity: 0.5;
	}

	.full-close-icon {
		font-size: 44rpx;
		line-height: 1;
		color: #999999;
	}

	.full-scroll {
		flex: 1;
		min-height: 0;
		padding: 0 30rpx;
		box-sizing: border-box;
	}

	.full-content {
		display: block;
		padding: 10rpx 0 24rpx;
		font-size: 26rpx;
		line-height: 1.7;
		color: #1f1f1f;
		word-break: break-all;
	}

	.full-image {
		width: 240rpx;
		margin-bottom: 24rpx;
		border-radius: 12rpx;
		background: #f0f1f4;
	}

	.full-bottom-space {
		height: 30rpx;
		padding-bottom: env(safe-area-inset-bottom);
	}
</style>
