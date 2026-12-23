<template>
	<view class="work-card" @longpress="onLongPress">
		<view class="work-cover-wrap" @click="onCoverClick">
			<image v-if="coverUrl" class="work-cover" :src="coverUrl" mode="aspectFill"></image>
			<view v-else class="cover-loading">
				<view class="loading-ring"></view>
				<text class="loading-text">角色生成中</text>
			</view>
			<text v-if="status !== 'generating'" class="status-chip" :class="statusClass">{{ statusLabel }}</text>
			<view v-if="status !== 'generating' && coverUrl" class="cover-mask">
				<text class="mask-name">{{ item.title }}</text>
				<text v-if="workDesc" class="mask-desc">{{ workDesc }}</text>
			</view>
		</view>
		<text v-if="status === 'generating'" class="work-name">{{ item.title }}</text>
		<view v-if="menuVisible" class="action-mask" @click="menuVisible = false">
			<view class="action-bubble" @click.stop>
				<view v-for="m in menuItems" :key="m.key" class="action-item" :class="{ danger: m.danger }"
					@click="onMenuAction(m)">{{ m.label }}</view>
			</view>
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
		data() {
			return {
				menuVisible: false
			}
		},
		computed: {
			status() {
				const value = this.item && this.item.workStatus
				if (value === 'generating') return 'generating'
				if (value === 'draft' || value === 'published') return value
				// 兼容旧接口：hidden 代表已发布但社区帖子已隐藏
				if (value === 'hidden') return 'published'
				return 'draft'
			},
			coverUrl() {
				return (this.item && (this.item.cover || this.item.avatar)) || ''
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
				if (this.status === 'generating') return '生成中'
				return this.status === 'published' ? '已发布' : '草稿'
			},
			statusClass() {
				return 'status-' + this.status
			},
			workDesc() {
				// 性格/人设优先，为空时兜底外貌描述
				return String((this.item && this.item.content) || '').trim()
					|| String((this.item && this.item.appearance) || '').trim()
			},
			menuItems() {
				if (this.status === 'draft') {
					return [
						{ key: 'edit', label: '修改' },
						{ key: 'publish', label: '发布' },
						{ key: 'delete', label: '删除', danger: true }
					]
				}
				const items = [{ key: 'chat', label: '去聊天' }]
				if (this.community === 'shared') {
					items.push({ key: 'hide', label: '隐藏' })
				} else {
					items.push({ key: 'share', label: '分享到社区' })
				}
				items.push({ key: 'delete', label: '删除', danger: true })
				return items
			}
		},
		methods: {
			onLongPress() {
				if (this.status === 'generating') {
					this.onGeneratingTap()
					return
				}
				this.menuVisible = true
			},
			onMenuAction(m) {
				this.menuVisible = false
				this.$emit(m.key, this.item)
			},
			onCoverClick() {
				if (this.status === 'generating') {
					this.onGeneratingTap()
					return
				}
				if (this.status === 'draft') {
					this.$emit('edit', this.item)
				} else {
					this.$emit('open', this.item)
				}
			},
			onGeneratingTap() {
				uni.showToast({ title: '角色形象生成中，请稍候刷新', icon: 'none' })
			}
		}
	}
</script>

<style scoped>
	.work-card {
		position: relative;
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
	/* 封面底部阴影蒙层：承载角色名与描述 */
	.cover-mask {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		height: 50%;
		background: linear-gradient(to bottom, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.7) 100%);
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		padding: 0 16rpx 14rpx;
		box-sizing: border-box;
	}
	.mask-name {
		width: 100%;
		font-size: 26rpx;
		font-weight: 700;
		color: #ffffff;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.mask-desc {
		margin-top: 4rpx;
		width: 100%;
		font-size: 19rpx;
		line-height: 1.4;
		color: rgba(255, 255, 255, 0.85);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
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
	/* 角色形象生成中：封面 loading 蒙层 */
	.cover-loading {
		width: 100%;
		height: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 18rpx;
		background: linear-gradient(150deg, #1c1830 0%, #2a2148 55%, #1c1830 100%);
	}
	.loading-ring {
		width: 56rpx;
		height: 56rpx;
		border: 5rpx solid rgba(231, 198, 128, 0.25);
		border-top-color: #e7c680;
		border-radius: 50%;
		animation: cover-spin 0.9s linear infinite;
	}
	@keyframes cover-spin {
		to { transform: rotate(360deg); }
	}
	.loading-text {
		font-size: 22rpx;
		letter-spacing: 2rpx;
		color: rgba(231, 198, 128, 0.9);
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
	/* 长按气泡菜单 */
	.action-mask {
		position: absolute;
		left: 0;
		top: 0;
		right: 0;
		bottom: 0;
		z-index: 10;
		border-radius: 22rpx;
		background: rgba(0, 0, 0, 0.4);
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.action-bubble {
		min-width: 240rpx;
		padding: 8rpx 0;
		border-radius: 18rpx;
		background: #ffffff;
		box-shadow: 0 8rpx 30rpx rgba(0, 0, 0, 0.25);
		overflow: hidden;
	}
	.action-item {
		padding: 18rpx 44rpx;
		font-size: 24rpx;
		color: #333333;
		text-align: center;
	}
	.action-item.danger {
		color: #d4380d;
	}
</style>
