<template>
	<view class="work-card">
		<view class="work-cover-wrap" @click="$emit('open', item)">
			<image class="work-cover" :src="item.cover || '/static/icon/avatar.png'" mode="aspectFill"></image>
			<text class="status-chip" :class="statusClass">{{ statusLabel }}</text>
		</view>
		<text class="work-name">{{ item.title }}</text>
		<text class="work-sub">{{ statusHint }}</text>
		<view class="work-actions">
			<view class="mini-btn" @click.stop="$emit('edit', item)">修改</view>
			<view class="mini-btn" @click.stop="$emit('chat', item)">去聊天</view>
		</view>
		<view class="work-actions">
			<view v-if="status === 'published'" class="mini-btn" @click.stop="$emit('hide', item)">隐藏</view>
			<view v-else class="mini-btn dark" @click.stop="$emit('publish', item)">发布</view>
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
		emits: ['open', 'chat', 'edit', 'publish', 'hide', 'delete'],
		computed: {
			status() {
				const value = this.item && this.item.workStatus
				if (value === 'published' || value === 'hidden' || value === 'draft') return value
				if (this.item && this.item.postState === 3) return 'published'
				if (this.item && this.item.postState === 6) return 'hidden'
				return 'draft'
			},
			statusLabel() {
				if (this.status === 'published') return '已发布'
				if (this.status === 'hidden') return '已隐藏'
				return '草稿'
			},
			statusHint() {
				if (this.status === 'published') return '社区中可见'
				if (this.status === 'hidden') return '已从社区隐藏'
				return '仅自己可见'
			},
			statusClass() {
				return 'status-' + this.status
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
	.status-hidden {
		background: #7a7a82;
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
		font-size: 19rpx;
		color: #999999;
	}
	.work-actions {
		display: flex;
		gap: 10rpx;
		margin-top: 12rpx;
	}
	.mini-btn {
		flex: 1;
		height: 56rpx;
		border-radius: 999rpx;
		border: 2rpx solid #e3e3e9;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 21rpx;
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
