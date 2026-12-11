<template>
	<view class="page">
		<view class="status-bar" :style="{ height: statusBarHeight + 'px' }"></view>

		<!-- 顶部导航 -->
		<view class="nav">
			<view class="nav-back" @click="onBack">
				<image class="nav-back-ico" :src="toSrc(SVG_BACK)" mode="aspectFit" />
			</view>
			<text class="nav-title">系统消息</text>
			<view class="nav-right" @click="onReadAll">
				<text class="nav-right-txt">全部已读</text>
			</view>
		</view>

		<!-- 筛选 tabs -->
		<view class="filter-tabs">
			<view class="filter-tab" :class="{ active: tab === 'all' }" @click="switchTab('all')">
				<text class="filter-tab-txt">全部通知</text>
			</view>
			<view class="filter-tab" :class="{ active: tab === 'logistics' }" @click="switchTab('logistics')">
				<text class="filter-tab-txt">订单物流</text>
			</view>
			<view class="filter-tab" :class="{ active: tab === 'official' }" @click="switchTab('official')">
				<text class="filter-tab-txt">官方公告</text>
			</view>
		</view>

		<!-- 通知列表 -->
		<view class="notice-list">
			<view class="notice-card" v-for="item in filteredList" :key="item.id" @click="onCardClick(item)">
				<view class="notice-head">
					<view class="notice-icon-wrap" :style="{ background: item.iconBg }">
						<image class="notice-icon" :src="toSrc(item.icon)" mode="aspectFit" />
					</view>
					<text class="notice-title">{{ item.title }}</text>
					<view v-if="!item.read" class="unread-dot"></view>
					<text class="notice-time">{{ item.time }}</text>
				</view>
				<text class="notice-content">{{ item.content }}</text>
				<view v-if="item.action" class="notice-action" @click.stop="onAction(item)">
					<text class="notice-action-txt">{{ item.action }}</text>
					<image class="notice-action-arrow" :src="toSrc(SVG_ARROW)" mode="aspectFit" />
				</view>
			</view>

			<view v-if="!filteredList.length" class="empty-state">
				<text class="empty-text">暂无消息</text>
			</view>
		</view>
	</view>
</template>

<script>
	const toSrc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

	const SVG_BACK =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M19 12H5'/><path d='M12 19l-7-7 7-7'/></svg>"

	const SVG_ARROW =
		"<svg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='#2b6de5' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'><path d='M9 6l6 6-6 6'/></svg>"

	const ICON_TRUCK =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#2b6de5' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><rect x='1.5' y='6' width='13' height='10' rx='1.5'/><path d='M14.5 9h4l3 3.5V16h-7'/><circle cx='6' cy='17.5' r='2'/><circle cx='17.5' cy='17.5' r='2'/></svg>"

	const ICON_SHIELD =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#c99400' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M12 2.5l7.5 3v6c0 4.8-3.2 8.3-7.5 10-4.3-1.7-7.5-5.2-7.5-10v-6z'/><path d='M8.8 12l2.2 2.2 4.2-4.4'/></svg>"

	const ICON_SPEAKER =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#555555' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M3 10v4l4 .5L14 19V5L7 9.5z'/><path d='M17.5 8.5a5 5 0 0 1 0 7'/><path d='M20 6a8.5 8.5 0 0 1 0 12'/></svg>"

	const ICON_WALLET =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#555555' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><rect x='3' y='6' width='18' height='13' rx='2'/><path d='M3 10h18'/><path d='M7 15h4'/></svg>"

	export default {
		data() {
			return {
				SVG_BACK,
				SVG_ARROW,
				statusBarHeight: 0,
				tab: 'all',
				noticeList: [{
						id: 1,
						type: 'logistics',
						title: '订单派送提醒',
						icon: ICON_TRUCK,
						iconBg: '#e8f0fe',
						content: '您购买的「Vora FW26 曜方 Active」已到达【上海浦东张江营业部】，派件员张师傅正在为您派送。',
						time: '13:20',
						read: false,
						action: '查看物流'
					},
					{
						id: 2,
						type: 'official',
						title: '账号登录保护提醒',
						icon: ICON_SHIELD,
						iconBg: '#fdf3d8',
						content: '您的账号已在 iPhone 18 Pro（上海市）完成安全验证登录，如非本人操作请及时修改密码。',
						time: '昨天 21:05',
						read: false,
						action: '账号安全中心'
					},
					{
						id: 3,
						type: 'official',
						title: 'Rikalmv 3.2.0 版本更新',
						icon: ICON_SPEAKER,
						iconBg: '#f2f3f5',
						content: '全新一起听歌功能上线！现在可在好友聊天中发起实时音乐同步，快来和好友体验吧。',
						time: '12月08日',
						read: true,
						action: '',
						announce: true
					},
					{
						id: 4,
						type: 'official',
						title: '收益结算到账通知',
						icon: ICON_WALLET,
						iconBg: '#f2f3f5',
						content: '您申请的 ¥ 5,000.00 提现已打款至支付宝账户（138****6620），请注意查收。',
						time: '12月06日',
						read: true,
						action: ''
					}
				]
			}
		},
		computed: {
			filteredList() {
				if (this.tab === 'all') return this.noticeList
				return this.noticeList.filter(item => item.type === this.tab)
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
			switchTab(tab) {
				if (this.tab === tab) return
				this.tab = tab
			},
			onReadAll() {
				this.noticeList.forEach(item => {
					item.read = true
				})
				uni.showToast({
					title: '已全部标记为已读',
					icon: 'none'
				})
			},
			onCardClick(item) {
				item.read = true
				// 版本更新公告跳转公告详情页
				if (item.announce) {
					uni.navigateTo({
						url: '/pages/message/announce'
					})
				}
			},
			onAction(item) {
				// 查看物流 → 商城订单列表；账号安全中心 → 账号设置页
				if (item.action === '查看物流') {
					uni.navigateTo({
						url: '/pages/mall/orders'
					})
				} else if (item.action === '账号安全中心') {
					uni.navigateTo({
						url: '/pages/my/account-settings'
					})
				}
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
		min-width: 64rpx;
		display: flex;
		justify-content: flex-end;
	}

	.nav-right-txt {
		font-size: 26rpx;
		color: #111;
	}

	/* 筛选 tabs */
	.filter-tabs {
		display: flex;
		gap: 20rpx;
		padding: 8rpx 24rpx 24rpx;
	}

	.filter-tab {
		height: 72rpx;
		padding: 0 36rpx;
		border-radius: 999rpx;
		background: #ffffff;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.filter-tab-txt {
		font-size: 26rpx;
		color: #333;
	}

	.filter-tab.active {
		background: #111;
	}

	.filter-tab.active .filter-tab-txt {
		color: #ffffff;
		font-weight: 500;
	}

	/* 通知列表 */
	.notice-list {
		padding: 0 24rpx calc(24rpx + env(safe-area-inset-bottom));
	}

	.notice-card {
		background: #ffffff;
		border-radius: 28rpx;
		padding: 30rpx 32rpx;
		margin-bottom: 24rpx;
		box-shadow: 0 6rpx 24rpx rgba(17, 17, 17, 0.04);
	}

	.notice-head {
		display: flex;
		align-items: center;
		gap: 20rpx;
	}

	.notice-icon-wrap {
		width: 72rpx;
		height: 72rpx;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.notice-icon {
		width: 40rpx;
		height: 40rpx;
	}

	.notice-title {
		font-size: 30rpx;
		font-weight: 600;
		color: #111;
		flex-shrink: 0;
	}

	.unread-dot {
		width: 14rpx;
		height: 14rpx;
		border-radius: 50%;
		background: #e23a3a;
		flex-shrink: 0;
	}

	.notice-time {
		margin-left: auto;
		font-size: 24rpx;
		color: #b0b0b0;
		flex-shrink: 0;
	}

	.notice-content {
		display: block;
		margin-top: 20rpx;
		font-size: 26rpx;
		line-height: 1.7;
		color: #666;
	}

	.notice-action {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: 6rpx;
		margin-top: 20rpx;
	}

	.notice-action-txt {
		font-size: 26rpx;
		font-weight: 500;
		color: #2b6de5;
	}

	.notice-action-arrow {
		width: 24rpx;
		height: 24rpx;
	}

	/* 空态 */
	.empty-state {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 160rpx 0;
	}

	.empty-text {
		font-size: 26rpx;
		color: #b0b0b0;
	}
</style>
