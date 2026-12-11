<template>
	<view class="page">
		<view class="status-bar" :style="{ height: statusBarHeight + 'px' }"></view>

		<!-- 顶部导航 -->
		<view class="nav">
			<view class="nav-back" @click="onBack">
				<image class="nav-back-ico" :src="toSrc(SVG_BACK)" mode="aspectFit" />
			</view>
			<text class="nav-title">消息</text>
			<view class="nav-right" @click="onClear">
				<image class="nav-right-ico" :src="toSrc(SVG_TRASH)" mode="aspectFit" />
			</view>
		</view>

		<!-- 搜索栏 + 新建 -->
		<view class="search-row">
			<view class="search-pill">
				<image class="search-ico" :src="toSrc(SVG_SEARCH)" mode="aspectFit" />
				<input class="search-ipt" v-model="keyword" placeholder="搜索联系人/聊天记录" placeholder-class="search-ph"
					confirm-type="search" />
			</view>
			<view class="add-btn" @click="onAdd">
				<image class="add-ico" :src="toSrc(SVG_PLUS)" mode="aspectFit" />
			</view>
		</view>

		<!-- 消息列表 -->
		<view class="msg-list">
			<!-- 系统消息入口 -->
			<view class="sys-card" @click="onSysClick">
				<view class="sys-icon-wrap">
					<image class="sys-icon" :src="toSrc(SVG_BELL)" mode="aspectFit" />
				</view>
				<text class="sys-label">系统消息</text>
			</view>

			<!-- 会话列表 -->
			<view class="conv-card" v-for="item in filteredList" :key="item.id" @click="onConvClick(item)">
				<view class="avatar-wrap">
					<image class="avatar" :src="item.avatar" mode="aspectFill" />
					<view v-if="item.online" class="online-dot"></view>
				</view>
				<view class="conv-main">
					<view class="conv-line1">
						<text class="conv-name">{{ item.name }}</text>
						<text class="conv-time">{{ item.time }}</text>
					</view>
					<view class="conv-line2">
						<text class="conv-preview">{{ item.preview }}</text>
						<view v-if="item.unread > 0" class="unread-badge">
							<text class="unread-num">{{ item.unread }}</text>
						</view>
					</view>
				</view>
			</view>

			<view v-if="!filteredList.length" class="empty-state">
				<text class="empty-text">暂无聊天记录</text>
			</view>
		</view>
	</view>
</template>

<script>
	const toSrc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

	const SVG_BACK =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M19 12H5'/><path d='M12 19l-7-7 7-7'/></svg>"

	const SVG_TRASH =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M3 6h18'/><path d='M8 6V4h8v2'/><path d='M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6'/><path d='M10 11v6'/><path d='M14 11v6'/></svg>"

	const SVG_SEARCH =
		"<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='#ffffff' stroke-width='2' stroke-linecap='round'><circle cx='11' cy='11' r='7'/><path d='M21 21l-4.3-4.3'/></svg>"

	const SVG_PLUS =
		"<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='#ffffff' stroke-width='2.2' stroke-linecap='round'><path d='M12 5v14'/><path d='M5 12h14'/></svg>"

	const SVG_BELL =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#7b6cf6' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9'/><path d='M13.7 21a2 2 0 0 1-3.4 0'/></svg>"

	export default {
		data() {
			return {
				SVG_BACK,
				SVG_TRASH,
				SVG_SEARCH,
				SVG_PLUS,
				SVG_BELL,
				statusBarHeight: 0,
				keyword: '',
				convList: [{
						id: 1,
						name: '阿听',
						avatar: '/static/role/role1.png',
						preview: '嗨，要不要一起听首歌？',
						time: '13:28',
						unread: 1,
						online: true
					},
					{
						id: 2,
						name: '阿听',
						avatar: '/static/role/role2.png',
						preview: '嗨，要不要一起听首歌？',
						time: '13:28',
						unread: 0,
						online: false
					},
					{
						id: 3,
						name: '阿听',
						avatar: '/static/role/role1.png',
						preview: '嗨，要不要一起听首歌？',
						time: '13:28',
						unread: 1,
						online: true
					},
					{
						id: 4,
						name: '阿听',
						avatar: '/static/role/role2.png',
						preview: '嗨，要不要一起听首歌？',
						time: '13:28',
						unread: 0,
						online: false
					}
				]
			}
		},
		computed: {
			filteredList() {
				const kw = (this.keyword || '').trim().toLowerCase()
				if (!kw) return this.convList
				return this.convList.filter(item =>
					item.name.toLowerCase().includes(kw) ||
					item.preview.toLowerCase().includes(kw)
				)
			}
		},
		onLoad() {
			try {
				const info = uni.getSystemInfoSync()
				this.statusBarHeight = Number(info.statusBarHeight || 0)
			} catch (e) {}
		},
		methods: {
			toSrc,
			onBack() {
				uni.navigateBack()
			},
			onClear() {
				if (!this.convList.length) return
				uni.showModal({
					title: '清空聊天记录',
					content: '确定清空所有聊天记录吗？',
					confirmColor: '#111111',
					success: (res) => {
						if (res.confirm) {
							this.convList = []
						}
					}
				})
			},
			onAdd() {
				uni.showToast({
					title: '发起聊天开发中',
					icon: 'none'
				})
			},
			onSysClick() {
				uni.showToast({
					title: '系统消息开发中',
					icon: 'none'
				})
			},
			onConvClick(item) {
				uni.showToast({
					title: '聊天功能开发中',
					icon: 'none'
				})
			}
		}
	}
</script>

<style scoped>
	page {
		background: #f5f6f8;
	}

	.page {
		width: 100%;
		min-height: 100vh;
		display: flex;
		flex-direction: column;
		background: #f5f6f8;
		box-sizing: border-box;
	}

	.status-bar {
		width: 100%;
		background: #f5f6f8;
	}

	/* 顶部导航 */
	.nav {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 20rpx 32rpx;
		background: #f5f6f8;
	}

	.nav-back {
		width: 64rpx;
		height: 64rpx;
		display: flex;
		align-items: center;
	}

	.nav-back-ico {
		width: 44rpx;
		height: 44rpx;
	}

	.nav-title {
		font-size: 34rpx;
		font-weight: 600;
		color: #111;
	}

	.nav-right {
		width: 64rpx;
		height: 64rpx;
		display: flex;
		align-items: center;
		justify-content: flex-end;
	}

	.nav-right-ico {
		width: 42rpx;
		height: 42rpx;
	}

	/* 搜索栏 */
	.search-row {
		display: flex;
		align-items: center;
		gap: 20rpx;
		padding: 16rpx 32rpx 28rpx;
		background: #f5f6f8;
	}

	.search-pill {
		flex: 1;
		display: flex;
		align-items: center;
		gap: 14rpx;
		height: 72rpx;
		background: #111111;
		border-radius: 999rpx;
		padding: 0 32rpx;
		box-sizing: border-box;
	}

	.search-ico {
		width: 34rpx;
		height: 34rpx;
		flex-shrink: 0;
	}

	.search-ipt {
		flex: 1;
		height: 100%;
		font-size: 28rpx;
		color: #ffffff;
		background-color: transparent;
	}

	.search-ph {
		color: rgba(255, 255, 255, 0.55);
		font-size: 28rpx;
	}

	.add-btn {
		width: 72rpx;
		height: 72rpx;
		border-radius: 20rpx;
		background: #111111;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.add-ico {
		width: 36rpx;
		height: 36rpx;
	}

	/* 消息列表 */
	.msg-list {
		flex: 1;
		padding: 8rpx 24rpx calc(24rpx + env(safe-area-inset-bottom));
		box-sizing: border-box;
	}

	/* 系统消息卡片 */
	.sys-card {
		display: flex;
		align-items: center;
		gap: 24rpx;
		background: #ffffff;
		border-radius: 28rpx;
		padding: 30rpx 32rpx;
		margin-bottom: 24rpx;
		box-shadow: 0 6rpx 24rpx rgba(17, 17, 17, 0.04);
	}

	.sys-icon-wrap {
		width: 80rpx;
		height: 80rpx;
		border-radius: 50%;
		background: #e9e5fc;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.sys-icon {
		width: 40rpx;
		height: 40rpx;
	}

	.sys-label {
		font-size: 30rpx;
		font-weight: 600;
		color: #111;
	}

	/* 会话卡片 */
	.conv-card {
		display: flex;
		align-items: center;
		gap: 24rpx;
		background: #ffffff;
		border-radius: 28rpx;
		padding: 28rpx 32rpx;
		margin-bottom: 24rpx;
		box-shadow: 0 6rpx 24rpx rgba(17, 17, 17, 0.04);
	}

	.avatar-wrap {
		position: relative;
		width: 96rpx;
		height: 96rpx;
		flex-shrink: 0;
	}

	.avatar {
		width: 96rpx;
		height: 96rpx;
		border-radius: 50%;
		background: #eee;
	}

	.online-dot {
		position: absolute;
		right: 4rpx;
		bottom: 4rpx;
		width: 22rpx;
		height: 22rpx;
		border-radius: 50%;
		background: #35d07f;
		border: 4rpx solid #ffffff;
		box-sizing: content-box;
	}

	.conv-main {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 14rpx;
	}

	.conv-line1 {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.conv-name {
		font-size: 30rpx;
		font-weight: 600;
		color: #111;
	}

	.conv-time {
		font-size: 24rpx;
		color: #c2c2c2;
	}

	.conv-line2 {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.conv-preview {
		font-size: 26rpx;
		color: #9a9a9a;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		max-width: 460rpx;
	}

	.unread-badge {
		min-width: 36rpx;
		height: 36rpx;
		padding: 0 10rpx;
		border-radius: 999rpx;
		background: #f43a4f;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		box-sizing: border-box;
	}

	.unread-num {
		font-size: 20rpx;
		color: #ffffff;
		font-weight: 600;
	}

	/* 空态 */
	.empty-state {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 120rpx 0;
	}

	.empty-text {
		font-size: 26rpx;
		color: #b0b0b0;
	}
</style>
