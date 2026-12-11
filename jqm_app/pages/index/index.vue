<template>
	<view class="page-wrap">
		<view class="status-bar" :style="{ height: statusBarHeight + 'px' }"></view>
		<!-- 顶部栏 -->
		<view class="page-header">
			<view class="header-left">
				<image class="menu-img" src="/static/top-nav-icon/menu.svg" mode="aspectFit" @click="openDrawer"></image>
				<image class="logo-img" src="/static/top-nav-icon/rikalm.png" mode="aspectFit"></image>
			</view>
			<view class="header-right">
				<view class="bell-wrap" @click="onMessageClick">
					<image class="bell-img" src="/static/top-nav-icon/msg-active.svg" mode="aspectFit"></image>
				</view>
				<view class="scan-wrap">
					<image class="scan-img" src="/static/top-nav-icon/scan.png" mode="aspectFit"></image>
				</view>
				<image class="avatar-img" :src="userAvatar" mode="aspectFill"></image>
			</view>
		</view>

		<!-- 腕表状态条 -->
		<view class="watch-status" @click="onWatchClick">
			<image class="watch-icon" src="/static/top-nav-icon/watch.svg" mode="aspectFit"></image>
			<text class="watch-text">腕表已连接 | 90%</text>
			<image class="arrow-right" src="/static/top-nav-icon/dl.png" mode="aspectFit"></image>
		</view>

		<!-- 卡片区域：统一使用支持滑动、开卡和卡堆交互的组件 -->
		<card-swiper :imgList="cardImgArr"></card-swiper>

		<!-- 底部tab -->
		<custom-tabbar :current="tabIndex" @change="onTabChange"></custom-tabbar>

		<!-- 右侧菜单抽屉 -->
		<view v-if="drawerOpen" class="drawer-mask" @click="closeDrawer">
			<view class="drawer" @click.stop>
				<scroll-view class="drawer-scroll" scroll-y>
					<view class="drawer-group first">
						<view class="drawer-item" v-for="item in starMenus" :key="item.label" @click="onMenu(item)">
							<text class="drawer-icon">{{ item.icon }}</text>
							<text class="drawer-label">{{ item.label }}</text>
						</view>
					</view>

					<view class="drawer-group">
						<view class="drawer-item" v-for="item in shopMenus" :key="item.label" @click="onMenu(item)">
							<text class="drawer-icon">{{ item.icon }}</text>
							<text class="drawer-label">{{ item.label }}</text>
						</view>
					</view>

					<view class="drawer-group">
						<view v-if="hostStatusLoaded && hostApproved" class="drawer-item" @click="onMenu({ label: '开播', route: '/pages/live/host' })">
							<text class="drawer-icon">▣</text>
							<text class="drawer-label">开播</text>
						</view>
						<view v-else-if="hostStatusLoaded" class="drawer-item" @click="onMenu({ label: '主播申请入口', route: '/pages/live/apply' })">
							<text class="drawer-icon">♙</text>
							<text class="drawer-label">主播申请入口</text>
							<text class="drawer-badge">D</text>
						</view>
						<view class="drawer-item" @click="onMenu({ label: '连线记录' })">
							<text class="drawer-icon">▤</text>
							<text class="drawer-label">连线记录</text>
						</view>
					</view>
				</scroll-view>

				<view class="drawer-bottom">
					<view class="bottom-item" v-for="item in bottomMenus" :key="item.label" @click="onMenu(item)">
						<view class="bottom-icon">{{ item.icon }}</view>
						<text class="bottom-label">{{ item.label }}</text>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import customTabbar from '@/pages/component/below-menu.vue'
	import cardSwiper from '@/pages/component/card-swiper-new.vue'
	import {
		useUserStore
	} from '@/store/user.js'
	import { getHomeCards } from '@/api/community.js'
	import { getMyLiveHost } from '@/api/live.js'

	export default {
		components: {
			cardSwiper,
			customTabbar
		},
		data() {
			return {
				tabIndex: 0,
				statusBarHeight: 0,
				cardImgArr: [],
				originCardList: [],
				drawerOpen: false,
				hostApproved: false,
				hostStatusLoaded: false,
				starMenus: [
					{ label: '星盘', icon: '✧' },
					{ label: '星座', icon: '♈' },
					{ label: '生辰', icon: '◔' },
					{ label: '缘分合盘', icon: '♡' },
					{ label: '紫微', icon: '✦' },
					{ label: '智慧卡', icon: '▣' },
					{ label: '星盘报告', icon: '◎' },
					{ label: '生辰历', icon: '☰' }
				],
				shopMenus: [
					{ label: '购物车', icon: '🛒', route: '/pages/mall/cart-favorites' },
					{ label: '收藏夹', icon: '☆', route: '/pages/mall/cart-favorites?tab=fav' },
					{ label: '订单', icon: '▤', route: '/pages/mall/orders' }
				],
				bottomMenus: [
					{ label: '官方客服', icon: '☎', route: '/pages/my/feedback' },
					{ label: '创作', icon: '✎', route: '/pages/community/publish' },
					{ label: '设置', icon: '⚙', route: '/pages/my/settings' }
				]
			}
		},
		computed: {
			hasUnLockCard() {
				return this.cardImgArr.some(item => item.owned === true)
			},
			userAvatar() {
				const user = useUserStore().userInfo
				return (user && user.avatar) || '/static/top-nav-icon/hand.png'
			}
		},
		onLoad() {
			try {
				const info = uni.getSystemInfoSync()
				this.statusBarHeight = Number(info.statusBarHeight || 0)
			} catch (e) {}
			this.initCards()
			this.loadHomeCards()
			this.loadHostStatus()
		},
		onShow() {
			this.loadHostStatus()
		},
		methods: {
			async loadHostStatus() {
				if (!useUserStore().isLogin) {
					this.hostApproved = false
					this.hostStatusLoaded = true
					return
				}
				try {
					const host = await getMyLiveHost()
					this.hostApproved = !!host && host.applyStatus === 'approved'
				} catch (e) {
					this.hostApproved = false
				} finally {
					this.hostStatusLoaded = true
				}
			},
			openDrawer() {
				this.drawerOpen = true
			},
			closeDrawer() {
				this.drawerOpen = false
			},
			onMenu(item) {
				this.drawerOpen = false
				if (item && item.route) {
					// 需要登录的入口：未登录先跳登录页（与底部tab商城/我的入口逻辑一致）
					if (!useUserStore().isLogin) {
						uni.navigateTo({
							url: '/pages/login/login'
						})
						return
					}
					uni.navigateTo({
						url: item.route
					})
					return
				}
				uni.showToast({
					title: (item && item.label ? item.label : '功能') + '开发中',
					icon: 'none'
				})
			},
			loadHomeCards() {
				getHomeCards().then(list => {
					if (!Array.isArray(list) || !list.length) return
					this.cardImgArr = list.map(item => ({
						id: item.id,
						src: item.imageUrl,
						owned: !!item.owned,
						starCount: item.starCount || 0
					}))
				}).catch(() => {})
			},
			initCards() {
				if (this.originCardList.length === 0) {					this.cardImgArr = [{
							id: 1,
							src: '/static/role/role1.png',
							owned: true,
							starCount: 5
						},
						{
							id: 2,
							src: '/static/role/role2.png',
							owned: false,
							starCount: 0
						},
						{
							id: 3,
							src: '/static/role/role3.png',
							owned: false,
							starCount: 0
						},
						{
							id: 4,
							src: '/static/role/role4.png',
							owned: false,
							starCount: 0
						},
						{
							id: 5,
							src: '/static/role/role2.png',
							owned: true,
							starCount: 4
						}
					];
				} else {
					this.cardImgArr = JSON.parse(JSON.stringify(this.originCardList))
				}
			},
			onTabChange(index) {
				// 第二个按钮：切到社区页（与社区页返回首页一致，用 reLaunch 重置页面栈）
				if (index === 1) {
					getApp().globalData.activeTab = 1
					uni.reLaunch({
						url: '/pages/community/community'
					})
					return
				}
				// 中间 LIVE 按钮：打开直播连线页，可返回首页
				if (index === 2) {
					uni.navigateTo({
						url: '/pages/live/live'
					})
					return
				}
				// 我的：已登录打开个人中心页，未登录先打开登录页
				if (index === 4) {
					const userStore = useUserStore()
					if (userStore.isLogin) {
						getApp().globalData.activeTab = 4
						uni.reLaunch({
							url: '/pages/my/my'
						})
					} else {
						getApp().globalData.activeTab = 4
						uni.navigateTo({
							url: '/pages/login/login'
						})
					}
					return
				}
				// 商城：已登录打开商城页，未登录先打开登录页
				if (index === 3) {
					getApp().globalData.activeTab = 3
					if (useUserStore().isLogin) {
						uni.reLaunch({
							url: '/pages/mall/mall'
						})
					} else {
						uni.navigateTo({
							url: '/pages/login/login'
						})
					}
					return
				}
				this.tabIndex = index
			},
			onWatchClick() {
				// 腕表点击
			},
			onMessageClick() {
				// 消息入口：已登录打开消息页，未登录先打开登录页
				if (useUserStore().isLogin) {
					uni.navigateTo({
						url: '/pages/message/message'
					})
				} else {
					uni.navigateTo({
						url: '/pages/login/login'
					})
				}
			}
		}
	}
</script>

<style scoped>
	page {
		background: #f7f7f7;
	}

	.page-wrap {
		width: 100%;
		min-height: 100vh;
		background: #f7f7f7;
		box-sizing: border-box;
		padding-bottom: 100rpx;
		padding-top: 0;
	}

	.status-bar {
		width: 100%;
		height: var(--status-bar-height, 0px);
		background: #f7f7f7;
	}

	.page-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 22rpx 28rpx 8rpx;
	}

	.header-left {
		display: flex;
		align-items: center;
		gap: 16rpx;
	}

	.menu-img {
		width: 36rpx;
		height: 36rpx;
	}

	.logo-img {
		height: 52rpx;
		width: 180rpx;
	}

	.header-right {
		display: flex;
		gap: 24rpx;
		align-items: center;
	}

	.bell-wrap {
		position: relative;
		display: flex;
		align-items: center;
	}

	.bell-img {
		width: 54rpx;
		height: 54rpx;
	}

	.scan-wrap {
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.scan-img {
		width: 50rpx;
		height: 50rpx;
	}

	.avatar-img {
		width: 62rpx;
		height: 62rpx;
		border-radius: 50%;
		overflow: hidden;
	}

	.red-dot {
		position: absolute;
		top: -4rpx;
		right: -4rpx;
		width: 16rpx;
		height: 16rpx;
		background: #ff3b30;
		border-radius: 50%;
	}

	.status-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin: 30rpx 28rpx 0;
	}

	.watch-status {
		display: flex;
		align-items: center;
		gap: 10rpx;
		padding: 10rpx 16rpx;
		background: #F0F3F8;
		border-radius: 999rpx;
		width: fit-content;
	}

	.weather-orb {
		width: 58rpx;
		height: 34rpx;
		border-radius: 999rpx;
		background:
			radial-gradient(circle at 30% 45%, #ffd35c 0 30%, rgba(255, 211, 92, 0) 31%),
			radial-gradient(circle at 70% 55%, #ff7a45 0 36%, rgba(255, 122, 69, 0) 37%);
	}

	.watch-icon {
		width: 30rpx;
		height: 30rpx;
	}

	.watch-text {
		font-size: 25rpx;
		color: #333;
	}

	.arrow-right {
		width: 22rpx;
		height: 22rpx;
		opacity: 0.6;
	}

	.drawer-mask {
		position: fixed;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		z-index: 1000;
		background: rgba(0, 0, 0, 0.32);
		display: flex;
		justify-content: flex-start;
	}

	.drawer {
		position: relative;
		left: 0;
		top: 0;
		width: 70vw;
		max-width: 560rpx;
		height: 100%;
		background: #f7f7f7;
		box-sizing: border-box;
		padding: calc(var(--status-bar-height, 0px) + 50rpx) 24rpx calc(24rpx + env(safe-area-inset-bottom));
		display: flex;
		flex-direction: column;
	}

	.drawer-scroll {
		flex: 1;
		height: 0;
	}

	.drawer-group {
		margin-bottom: 20rpx;
		padding: 10rpx 18rpx;
		border-radius: 24rpx;
		background: #fff;
	}

	.drawer-group.first {
		padding-top: 14rpx;
	}

	.drawer-item {
		display: flex;
		align-items: center;
		height: 96rpx;
		border-bottom: 1rpx solid #f5f5f5;
	}

	.drawer-item:last-child {
		border-bottom: 0;
	}

	.drawer-icon {
		width: 48rpx;
		font-size: 30rpx;
		color: #222;
		text-align: center;
	}

	.drawer-label {
		margin-left: 10rpx;
		font-size: 26rpx;
		color: #222;
	}

	.drawer-badge {
		margin-left: auto;
		width: 40rpx;
		height: 40rpx;
		border-radius: 50%;
		background: linear-gradient(135deg, #d7a2ff, #9b6bff);
		color: #fff;
		font-size: 20rpx;
		line-height: 40rpx;
		text-align: center;
	}

	.drawer-bottom {
		display: flex;
		justify-content: space-around;
		padding-top: 24rpx;
	}

	.bottom-item {
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.bottom-icon {
		width: 92rpx;
		height: 92rpx;
		border-radius: 50%;
		background: #fff;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 34rpx;
		color: #222;
	}

	.bottom-label {
		margin-top: 12rpx;
		font-size: 21rpx;
		color: #333;
	}
</style>
