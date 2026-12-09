<template>
	<view class="comment-item">
		<image class="comment-avatar" :src="comment.user.avatar" mode="aspectFill"></image>
		<view class="comment-main">
			<text class="comment-name">{{ comment.user.name }}</text>
			<text class="comment-text">{{ comment.content }}</text>
			<image v-if="comment.image" class="comment-image" :src="comment.image" mode="aspectFill"
				@click.stop="previewImage"></image>
			<view class="comment-meta">
				<text class="meta-text">{{ comment.time }}</text>
				<text class="meta-split">|</text>
				<text class="meta-text">{{ comment.location }}</text>
			</view>
		</view>
		<view class="comment-like" @click.stop="onLike">
			<text class="like-icon" :class="{ liked: comment.liked }">{{ comment.liked ? '♥' : '♡' }}</text>
			<text class="like-count">{{ comment.likes }}</text>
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
		methods: {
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

	.comment-text {
		display: block;
		margin-top: 6rpx;
		font-size: 24rpx;
		line-height: 1.6;
		color: #1f1f1f;
		word-break: break-all;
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
		flex-direction: column;
		align-items: center;
	}

	.like-icon {
		font-size: 34rpx;
		line-height: 1;
		color: #c4c4c4;
		transition: color 0.2s;
	}

	.like-icon.liked {
		color: #ff3b5c;
	}

	.like-count {
		margin-top: 8rpx;
		font-size: 19rpx;
		color: #9a9a9a;
	}
</style>
