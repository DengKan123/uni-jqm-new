<template>
	<view class="card" @click="$emit('click', item)">
		<view class="card-cover">
			<image class="cover-img" :src="item.cover" mode="aspectFill"></image>
			<view v-if="item.badge === 'play'" class="badge badge-play">
				<text class="badge-icon">▶</text>
			</view>
			<view v-else-if="item.badge === 'camera'" class="badge badge-camera">
				<text class="badge-icon">📷</text>
			</view>
			<view v-else-if="item.badge === 'ai'" class="badge badge-ai">
				<text>AI</text>
			</view>
		</view>
		<view class="card-body">
			<text class="card-title">{{ item.title }}</text>
			<view class="card-footer">
				<view class="author">
					<image class="author-avatar" :src="item.avatar" mode="aspectFill"></image>
					<text class="author-name">{{ item.name }}</text>
				</view>
				<view class="like" @click.stop="$emit('like', item)">
					<text class="like-icon" :class="{ liked: item.liked }">{{ item.liked ? '❤' : '♡' }}</text>
					<text class="like-num">{{ item.likes }}</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	/**
	 * 社区内容卡片（双列瀑布流单卡）
	 * 数据外部传入：item = { id, cover, avatar, name, title, likes, liked, badge: 'play'|'camera'|'ai' }
	 * 事件：click(item) 点击卡片；like(item) 点击点赞(父级负责改数据)
	 */
	export default {
		name: 'communityCard',
		props: {
			item: {
				type: Object,
				required: true
			}
		},
		emits: ['click', 'like']
	}
</script>

<style scoped>
	.card {
		background: #fff;
		border-radius: 28rpx;
		overflow: hidden;
		box-shadow: 0 6rpx 20rpx rgba(0, 0, 0, 0.06);
	}

	.card-cover {
		position: relative;
		width: 100%;
		height: 360rpx;
	}

	.cover-img {
		width: 100%;
		height: 100%;
	}

	.badge {
		position: absolute;
		top: 20rpx;
		right: 20rpx;
		width: 48rpx;
		height: 48rpx;
		border-radius: 16rpx;
		background: rgba(0, 0, 0, 0.35);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.badge-icon {
		color: #fff;
		font-size: 24rpx;
	}

	.badge-ai {
		background: rgba(0, 0, 0, 0.55);
		color: #fff;
		font-size: 22rpx;
		font-weight: 700;
	}

	.card-body {
		padding: 20rpx 22rpx 24rpx;
	}

	.card-title {
		font-size: 28rpx;
		color: #111;
		line-height: 1.5;
		display: block;
		margin-bottom: 18rpx;
	}

	.card-footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.author {
		display: flex;
		align-items: center;
		gap: 10rpx;
	}

	.author-avatar {
		width: 36rpx;
		height: 36rpx;
		border-radius: 50%;
	}

	.author-name {
		font-size: 24rpx;
		color: #666;
	}

	.like {
		display: flex;
		align-items: center;
		gap: 8rpx;
	}

	.like-icon {
		font-size: 30rpx;
		color: #ccc;
	}

	.like-icon.liked {
		color: #ff4d4f;
	}

	.like-num {
		font-size: 24rpx;
		color: #666;
	}
</style>
