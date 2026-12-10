<template>
	<view class="page-wrap">
		<!-- 顶部栏 -->
		<view class="page-header">
			<view class="header-left">
				<image class="menu-img" src="/static/top-nav-icon/menu.png" mode="aspectFit"></image>
				<image class="logo-img" src="/static/top-nav-icon/rikalm.png" mode="aspectFit"></image>
			</view>
			<view class="header-right">
				<view class="bell-wrap">
					<image class="bell-img" src="/static/top-nav-icon/info.png" mode="aspectFit"></image>
				</view>
				<image class="mail-img" src="/static/top-nav-icon/msg.png" mode="aspectFit"></image>
				<image class="avatar-img" src="/static/top-nav-icon/hand.png" mode="aspectFill"></image>
			</view>
		</view>

		<!-- 腕表状态条 -->
		<view class="watch-status" @click="onWatchClick">
			<image class="watch-icon" src="/static/top-nav-icon/watch.png" mode="aspectFit"></image>
			<text class="watch-text">腕表已连接 | 90%</text>
			<image class="arrow-right" src="/static/top-nav-icon/dl.png" mode="aspectFit"></image>
		</view>

		<!-- 卡片区域，保留你原来的组件 -->
		<card-swiper v-if="hasUnLockCard" :imgList="cardImgArr"></card-swiper>
		<card-swiper-new v-else :imgList="cardImgArr"></card-swiper-new>

		<!-- 底部tab -->
		<custom-tabbar :current="tabIndex" @change="onTabChange"></custom-tabbar>
	</view>
</template>

<script>
	import customTabbar from '@/pages/component/below-menu.vue'
	import cardSwiperNew from '@/pages/component/card-swiper.vue'
	import cardSwiper from '@/pages/component/card-swiper-new.vue'
	import {
		useUserStore
	} from '@/store/user.js'

	export default {
		components: {
			cardSwiper,
			cardSwiperNew,
			customTabbar
		},
		data() {
			return {
				tabIndex: 0,
				cardImgArr: [],
				originCardList: []
			}
		},
		computed: {
			hasUnLockCard() {
				return this.cardImgArr.some(item => item.owned === true)
			}
		},
		onLoad() {
			this.initCards()
		},
		methods: {
			initCards() {
				if (this.originCardList.length === 0) {
					this.cardImgArr = [{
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
		padding-bottom: 140rpx;
		padding-top: env(safe-area-inset-top);
	}

	.page-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 22rpx 32rpx 12rpx;
	}

	.header-left {
		display: flex;
		align-items: center;
		gap: 16rpx;
	}

	.menu-img {
		width: 44rpx;
		height: 44rpx;
	}

	.logo-img {
		height: 52rpx;
		width: 180rpx;
	}

	.header-right {
		display: flex;
		gap: 32rpx;
		align-items: center;
	}

	.bell-wrap {
		position: relative;
	}

	.bell-img,
	.mail-img {
		width: 60rpx;
		height: 60rpx;
	}

	.avatar-img {
		width: 64rpx;
		height: 64rpx;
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

	.watch-status {
		display: flex;
		align-items: center;
		gap: 12rpx;
		margin: 34rpx 32rpx 24rpx;
		padding: 12rpx 20rpx;
		background: #F0F3F8	;
		border-radius: 999rpx;
		width: fit-content;
	}

	.watch-icon {
		width: 30rpx;
		height: 30rpx;
	}

	.watch-text {
		font-size: 28rpx;
		color: #333;
	}

	.arrow-right {
		width: 22rpx;
		height: 22rpx;
		opacity: 0.6;
	}
</style>
