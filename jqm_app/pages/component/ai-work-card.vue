<template>
	<view class="work-card">
		<view class="work-cover-wrap" @click="onCoverClick">
			<image class="work-cover" :src="item.cover || '/static/icon/avatar.png'" mode="aspectFill"></image>
			<text class="status-chip" :class="statusClass">{{ statusLabel }}</text>
		</view>
		<text class="work-name">{{ item.title }}</text>
		<text class="work-sub">{{ statusHint }}</text>
		<view v-if="status === 'draft'" class="work-actions">
			<view class="mini-btn" @click.stop="$emit('edit', item)">修改</view>
			<view class="mini-btn dark" @click.stop="$emit('publish', item)">发布</view>
		</view>
		<view v-else class="work-actions">
			<view class="mini-btn dark" @click.stop="$emit('chat', item)">去聊天</view>
			<view v-if="community === 'shared'" class="mini-btn" @click.stop="$emit('hide', item)">隐藏</view>
			<view v-else class="mini-btn" @click.stop="$emit('share', item)">分享到社区</view>
		</view>
		<view class="work-actions">
			<view class="mini-btn danger" @click.stop="$emit('delete', item)">删除</view>
		</view>
	</view>
</template>

<script>
	export default {
		name: 'aiWorkCard',
		props: {
			item: {
				type: Object,
				required: true
			}
		},
		emits: ['open', 'chat', 'edit', 'publish', 'share', 'hide', 'delete'],
		computed: {
			status() {
				const value = this.item && this.item.workStatus
				if (value === 'draft' || value === 'published') return value
				// 兼容旧接口：hidden 代表已发布但社区帖子已隐藏
				if (value === 'hidden') return 'published'
				return 'draft'
			},
			community() {
				if (this.status === 'draft') return 'none'
				const value = this.item && this.item.communityStatus
				if (value === 'none' || value === 'shared' || value === 'hidden') return value
				if (this.item && this.item.postState === 3) return 'shared'
				if (this.item && this.item.postState === 6) return 'hidden'
				return 'none'
			},
			statusLabel() {
				return this.status === 'published' ? '已发布' : '草稿'
			},
			statusHint() {
				if (this.status === 'draft') return '仅自己可见，发布后才能聊天'
				if (this.community === 'shared') return '社区中可见，可去聊天'
				if (this.community === 'hidden') return '社区中已隐藏，可去聊天'
				return '可去聊天，尚未分享到社区'
			},
			statusClass() {
				return 'status-' + this.status
			}
		},
		methods: {
			onCoverClick() {
				if (this.status === 'draft') {
					this.$emit('edit', this.item)
				} else {
					this.$emit('open', this.item)
				}
			}
		}
	}
</script>

<style scoped>
	.work-card {
		width: 100%;
		padding: 12rpx 12rpx 18rpx;
		border-radius: 22rpx;
		background: #ffffff;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
	}
	.work-cover-wrap {
		position: relative;
		width: 100%;
		height: 340rpx;
		border-radius: 16rpx;
		overflow: hidden;
		background: #e8e8ee;
	}
	.work-cover {
		width: 100%;
		height: 100%;
	}
	.status-chip {
		position: absolute;
		top: 14rpx;
		left: 14rpx;
		padding: 6rpx 16rpx;
		border-radius: 999rpx;
		font-size: 19rpx;
		line-height: 1.4;
		color: #ffffff;
		background: rgba(0, 0, 0, 0.55);
	}
	.status-published {
		background: #1f7a45;
	}
	.status-draft {
		background: #b7791f;
	}
	.work-name {
		margin-top: 14rpx;
		font-size: 26rpx;
		font-weight: 700;
		color: #222222;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.work-sub {
		margin-top: 4rpx;
		min-height: 56rpx;
		font-size: 19rpx;
		line-height: 1.5;
		color: #999999;
	}
	.work-actions {
		display: flex;
		gap: 10rpx;
		margin-top: 12rpx;
	}
	.mini-btn {
		flex: 1;
		min-width: 0;
		height: 56rpx;
		border-radius: 999rpx;
		border: 2rpx solid #e3e3e9;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 20rpx;
		color: #444444;
	}
	.mini-btn.dark {
		background: #111111;
		border-color: #111111;
		color: #ffffff;
	}
	.mini-btn.danger {
		color: #d4380d;
		border-color: #ffd6cc;
	}
</style>
