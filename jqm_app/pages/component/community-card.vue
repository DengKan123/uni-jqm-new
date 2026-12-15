<template>
	<view class="card" @click="$emit('click', item)">
		<view class="card-cover">
			<image class="cover-img" :src="cover" mode="aspectFill"></image>
			<view class="badge" :class="badgeClass(item.type)"></view>
		</view>
		<view class="card-body">
			<text class="card-title">{{ item.title }}</text>
			<view class="card-footer">
				<view class="author">
					<image class="author-avatar" :src="item.author && item.author.avatar" mode="aspectFill"></image>
					<text class="author-name">{{ item.author && item.author.name }}</text>
				</view>
				<view class="like" @click.stop="$emit('like', item)">
					<view class="like-icon" :class="{ liked: item.liked }"></view>
					<text class="like-num">{{ formatLikes(item.stats && item.stats.likes) }}</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	/**
	 * 社区内容卡片（双列瀑布流单卡），社区页与个人中心「最近动态」共用
	 * 数据为 /community/feed 返回的原始 item 结构：
	 * { id, type: 'video'|'article'|'ai', title, cover, author: { avatar, name }, stats: { likes }, liked }
	 * 事件：click(item) 点击卡片；like(item) 点击点赞(父级负责改数据)
	 */
	import { formatCount } from '@/common/format.js'

	// 首屏使用 360x360 缩略图，避免一进社区就加载 1.5MB 大图
	const THUMB_MAP = {
		'/static/community/cover_video.png': '/static/community/thumb_cover_video.jpg',
		'/static/community/cover_article.png': '/static/community/thumb_cover_article.jpg',
		'/static/community/thumb_cover_ai.jpg': '/static/community/thumb_cover_ai.jpg',
		'/static/card/card2.png': '/static/card/thumb_card2.jpg',
		'/static/card/card4.png': '/static/card/thumb_card4.jpg',
		'/static/card/card6.png': '/static/card/thumb_card6.jpg'
	}

	export default {
		name: 'communityCard',
		props: {
			item: {
				type: Object,
				required: true
			}
		},
		emits: ['click', 'like'],
		computed: {
			cover() {
				const cover = THUMB_MAP[this.item.cover] || this.item.cover
				if (!cover || /\.mp4($|\?)/i.test(cover)) return '/static/community/thumb_cover_video.jpg'
				return cover
			}
		},
		methods: {
			formatLikes(value) {
				return formatCount(value)
			},
			badgeClass(type) {
				return type === 'video' || type === 'ai' ? 'badge-' + type : 'badge-article'
			}
		}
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
		background: #eceef2;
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
		background-size: 100% 100%;
		background-repeat: no-repeat;
	}

	.badge-video {
		background-image: url('/static/icon/page_tag_video.svg');
	}

	.badge-ai {
		background-image: url('/static/icon/page_tag_ai_role.svg');
	}

	.badge-article {
		background-image: url('/static/icon/page_tag_image.svg');
	}

	.card-body {
		padding: 20rpx 22rpx 24rpx;
	}

	.card-title {
		font-size: 26rpx;
		color: #333;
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
		min-width: 0;
	}

	.author-avatar {
		flex-shrink: 0;
		width: 36rpx;
		height: 36rpx;
		border-radius: 50%;
		background: #f0f1f4;
	}

	.author-name {
		font-size: 24rpx;
		line-height: 1;
		color: #666;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.like {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		gap: 8rpx;
		margin-left: 12rpx;
	}

	/* 心形用 mask 着色：统一使用 /static/community/like.svg，未点赞灰色，点赞后变红 */
	.like-icon {
		width: 26rpx;
		height: 24rpx;
		background-color: #666;
		-webkit-mask: url('/static/community/like.svg') no-repeat center / contain;
		mask: url('/static/community/like.svg') no-repeat center / contain;
	}

	.like-icon.liked {
		background-color: #ff4d4f;
	}

	.like-num {
		font-size: 24rpx;
		line-height: 1;
		color: #666;
		/* 固定最小宽度并右对齐：数字变化(含位数不变时字形宽度差异)不再推动左侧icon位移 */
		min-width: 2em;
		text-align: right;
		font-variant-numeric: tabular-nums;
	}
</style>
