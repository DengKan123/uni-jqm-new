<template>
	<view class="page">
		<view class="status-bar" :style="{ height: statusBarHeight + 'px' }"></view>

		<!-- 顶部导航 -->
		<view class="nav">
			<view class="nav-back" @click="onBack">
				<image class="nav-back-ico" :src="toSrc(SVG_BACK)" mode="aspectFit" />
			</view>
			<text class="nav-title">添加好友</text>
			<view class="nav-placeholder"></view>
		</view>

		<!-- 搜索栏 -->
		<view class="search-row">
			<view class="search-pill">
				<image class="search-ico" :src="toSrc(SVG_SEARCH)" mode="aspectFit" />
				<input class="search-ipt" v-model="keyword" placeholder="输入 Rikalm ID / 手机号 / 昵称"
					placeholder-class="search-ph" confirm-type="search" @confirm="onSearch" />
			</view>
		</view>

		<!-- 我的 Rikalm ID -->
		<view class="card">
			<view class="my-id-row">
				<image class="my-avatar" src="/static/role/role1.png" mode="aspectFill" />
				<view class="my-id-info">
					<text class="my-id-label">我的 Rikalm ID</text>
					<text class="my-id-num">{{ myRikalmId }}</text>
				</view>
				<view class="copy-btn" @click="onCopyId">
					<text class="copy-txt">复制</text>
				</view>
				<view class="qr-btn" @click="onQrCode">
					<image class="qr-ico" :src="toSrc(SVG_QR)" mode="aspectFit" />
				</view>
			</view>
		</view>

		<!-- 新的好友申请 -->
		<view class="card" v-if="requests.length">
			<view class="section-head">
				<text class="section-title">新的好友申请</text>
				<view class="count-badge">
					<text class="count-num">{{ requests.length }}</text>
				</view>
			</view>
			<view class="request-item" v-for="item in requests" :key="item.id">
				<image class="avatar" :src="item.avatar" mode="aspectFill" />
				<view class="item-info">
					<text class="item-name">{{ item.name }}</text>
					<text class="item-sub">{{ item.intro }}</text>
				</view>
				<view class="agree-btn" @click="onAgree(item)">
					<text class="agree-txt">同意</text>
				</view>
			</view>
		</view>

		<!-- 可能认识的人 -->
		<view class="card">
			<view class="section-head">
				<text class="section-title">可能认识的人</text>
			</view>
			<view class="suggest-item" v-for="item in filteredSuggestions" :key="item.id">
				<image class="avatar" :src="item.avatar" mode="aspectFill" />
				<view class="item-info">
					<text class="item-name">{{ item.name }}</text>
					<text class="item-sub">{{ item.reason }}</text>
				</view>
				<view class="add-btn" :class="{ 'add-btn-done': item.added }" @click="onAdd(item)">
					<text class="add-txt">{{ item.added ? '已申请' : '添加' }}</text>
				</view>
			</view>
			<view v-if="!filteredSuggestions.length" class="empty-state">
				<text class="empty-text">未找到相关用户</text>
			</view>
		</view>
	</view>
</template>

<script>
	import { backOrFallback } from '@/common/nav-back.js'

	const toSrc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

	const SVG_BACK =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M19 12H5'/><path d='M12 19l-7-7 7-7'/></svg>"

	const SVG_SEARCH =
		"<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='#ffffff' stroke-width='2' stroke-linecap='round'><circle cx='11' cy='11' r='7'/><path d='M21 21l-4.3-4.3'/></svg>"

	const SVG_QR =
		"<svg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='#ffffff' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><rect x='3' y='3' width='7' height='7' rx='1'/><rect x='14' y='3' width='7' height='7' rx='1'/><rect x='3' y='14' width='7' height='7' rx='1'/><path d='M14 14h3v3h-3z'/><path d='M20 14v.01'/><path d='M14 20v.01'/><path d='M17 17v.01'/><path d='M20 17v.01'/><path d='M17 20v.01'/><path d='M20 20v.01'/></svg>"

	export default {
		data() {
			return {
				SVG_BACK,
				SVG_SEARCH,
				SVG_QR,
				statusBarHeight: 0,
				keyword: '',
				myRikalmId: '88421093',
				requests: [{
					id: 1,
					name: '陈思远',
					intro: '我是张江音乐社的思远，一起听歌~',
					avatar: '/static/role/role2.png'
				}],
				suggestions: [{
						id: 1,
						name: '阿听',
						reason: '共同关注 · 夜间电台',
						avatar: '/static/role/role2.png',
						added: false
					},
					{
						id: 2,
						name: '苏晚',
						reason: '来自手机通讯录',
						avatar: '/static/role/role3.png',
						added: false
					},
					{
						id: 3,
						name: '凌野',
						reason: '附近同城 · 1.2km',
						avatar: '/static/role/role1.png',
						added: false
					}
				]
			}
		},
		computed: {
			filteredSuggestions() {
				const kw = (this.keyword || '').trim().toLowerCase()
				if (!kw) return this.suggestions
				return this.suggestions.filter(item =>
					item.name.toLowerCase().includes(kw)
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
				backOrFallback('/pages/message/message')
			},
			onSearch() {
				uni.showToast({
					title: 'ID/手机号搜索开发中',
					icon: 'none'
				})
			},
			onCopyId() {
				uni.setClipboardData({
					data: this.myRikalmId,
					success: () => {
						uni.showToast({
							title: '已复制',
							icon: 'none'
						})
					}
				})
			},
			onQrCode() {
				uni.showToast({
					title: '二维码名片开发中',
					icon: 'none'
				})
			},
			onAgree(item) {
				this.requests = this.requests.filter(r => r.id !== item.id)
				uni.showToast({
					title: '已同意「' + item.name + '」的好友申请',
					icon: 'none'
				})
			},
			onAdd(item) {
				if (item.added) return
				item.added = true
				uni.showToast({
					title: '已发送好友申请',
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
		background: #f5f6f8;
		box-sizing: border-box;
	}

	/* 顶部导航 */
	.nav {
		display: flex;
		align-items: center;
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
		flex: 1;
		text-align: center;
		font-size: 34rpx;
		font-weight: 600;
		color: #111;
	}

	.nav-placeholder {
		width: 64rpx;
	}

	/* 搜索栏 */
	.search-row {
		padding: 8rpx 24rpx 24rpx;
	}

	.search-pill {
		display: flex;
		align-items: center;
		gap: 14rpx;
		height: 80rpx;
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

	/* 卡片 */
	.card {
		background: #ffffff;
		border-radius: 28rpx;
		padding: 28rpx 32rpx;
		margin: 0 24rpx 24rpx;
		box-shadow: 0 6rpx 24rpx rgba(17, 17, 17, 0.04);
	}

	/* 我的 Rikalm ID */
	.my-id-row {
		display: flex;
		align-items: center;
		gap: 24rpx;
	}

	.my-avatar {
		width: 88rpx;
		height: 88rpx;
		border-radius: 50%;
		background: #eee;
		flex-shrink: 0;
	}

	.my-id-info {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 8rpx;
	}

	.my-id-label {
		font-size: 30rpx;
		font-weight: 600;
		color: #111;
	}

	.my-id-num {
		font-size: 26rpx;
		color: #9a9a9a;
	}

	.copy-btn {
		height: 64rpx;
		padding: 0 32rpx;
		border-radius: 999rpx;
		background: #f2f3f5;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.copy-txt {
		font-size: 26rpx;
		color: #111;
	}

	.qr-btn {
		width: 64rpx;
		height: 64rpx;
		border-radius: 50%;
		background: #111;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.qr-ico {
		width: 32rpx;
		height: 32rpx;
	}

	/* 分组标题 */
	.section-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding-bottom: 12rpx;
	}

	.section-title {
		font-size: 30rpx;
		font-weight: 700;
		color: #111;
	}

	.count-badge {
		min-width: 40rpx;
		height: 40rpx;
		padding: 0 12rpx;
		border-radius: 999rpx;
		background: #e23a3a;
		display: flex;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
	}

	.count-num {
		font-size: 22rpx;
		color: #ffffff;
		font-weight: 600;
	}

	/* 列表项 */
	.request-item,
	.suggest-item {
		display: flex;
		align-items: center;
		gap: 24rpx;
		padding: 22rpx 0;
	}

	.avatar {
		width: 88rpx;
		height: 88rpx;
		border-radius: 50%;
		background: #eee;
		flex-shrink: 0;
	}

	.item-info {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 8rpx;
	}

	.item-name {
		font-size: 30rpx;
		font-weight: 600;
		color: #111;
	}

	.item-sub {
		font-size: 24rpx;
		color: #9a9a9a;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	/* 按钮 */
	.agree-btn {
		height: 68rpx;
		padding: 0 36rpx;
		border-radius: 999rpx;
		background: #111;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.agree-txt {
		font-size: 26rpx;
		color: #ffffff;
		font-weight: 500;
	}

	.add-btn {
		height: 64rpx;
		padding: 0 32rpx;
		border-radius: 999rpx;
		background: #f2f3f5;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.add-btn-done {
		background: #ffffff;
		border: 2rpx solid #cccccc;
		box-sizing: border-box;
	}

	.add-txt {
		font-size: 26rpx;
		color: #111;
	}

	.add-btn-done .add-txt {
		color: #9a9a9a;
	}

	/* 空态 */
	.empty-state {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 60rpx 0;
	}

	.empty-text {
		font-size: 26rpx;
		color: #b0b0b0;
	}
</style>
