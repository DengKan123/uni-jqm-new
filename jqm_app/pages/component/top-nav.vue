<template>
	<view class="page-wrap">
		<!-- 顶部栏 -->
		<view class="page-header">
			<view class="header-left">
				<!-- 菜单图标 -->
				<image class="menu-img" src="/static/top-nav-icon/menu.png" mode="aspectFit"></image>
				<!-- logo -->
				<image class="logo-img" src="/static/top-nav-icon/rikalm.png" mode="aspectFit"></image>
			</view>
			<view class="header-right">
				<view class="bell-wrap">
					<image class="bell-img" src="/static/top-nav-icon/info.png" mode="aspectFit"></image>
					<view class="red-dot"></view>
				</view>
				<image class="mail-img" src="/static/top-nav-icon/msg.png" mode="aspectFit"></image>
				<image class="avatar-img" src="/static/top-nav-icon/hand.png" mode="aspectFill"></image>
			</view>
		</view>

		<!-- 腕表连接状态条 -->
		<view class="watch-status" @click="onWatchClick">
			<image class="watch-icon" src="/static/top-nav-icon/watch.png" mode="aspectFit"></image>
			<text class="watch-text">腕表已连接 | 90%</text>
			<image class="arrow-right" src="/static/top-nav-icon/dl.png" mode="aspectFit"></image>
		</view>


	</view>
</template>
<script>
	import customTabbar from '@/pages/component/below-menu.vue'
	// 旧组件：无解锁卡片
	import cardSwiperNew from '@/pages/component/card-swiper.vue'
	// 新横向滚轮组件：存在解锁卡片
	import cardSwiper from '@/pages/component/card-swiper-new.vue'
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
				// 原始数据源，你后续可以改成接口请求赋值
				originCardList: []
			}
		},
		computed: {
			// 计算是否存在至少一张已解锁 owned:true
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
							src: '/static/card/card1.png',
							owned: true,
							starCount: 5
						},
						{
							id: 2,
							src: '/static/card/card2.png',
							owned: false,
							starCount: 0
						},
						{
							id: 3,
							src: '/static/card/card3.png',
							owned: false,
							starCount: 0
						}
					]
				} else {
					this.cardImgArr = JSON.parse(JSON.stringify(this.originCardList))
				}
			},
			onTabChange(index) {
				this.tabIndex = index
			},
			onWatchClick() {
				// 腕表点击事件，自行补充
			}
		}
	}
</script>
<style scoped>
	.page-wrap {
		width: 100%;
		min-height: 100vh;
		background: #f7f8fa;
		padding-bottom: 140rpx;
		box-sizing: border-box;
	}

	.page-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 40rpx 32rpx 20rpx;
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
		width: auto;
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
		width: 40rpx;
		height: 40rpx;
	}

	.avatar-img {
		width: 64rpx;
		height: 64rpx;
		border-radius: 50%;
		overflow: hidden;
	}

	.red-dot {
		position: absolute;
		top: -6rpx;
		right: -6rpx;
		width: 16rpx;
		height: 16rpx;
		background: #ff3b30;
		border-radius: 50%;
	}

	.watch-status {
		display: flex;
		align-items: center;
		gap: 12rpx;
		margin: 0 32rpx 30rpx;
		padding: 12rpx 24rpx;
		background: #f1f3f5;
		border-radius: 999rpx;
		width: fit-content;
	}

	.watch-icon {
		width: 32rpx;
		height: 32rpx;
	}

	.watch-text {
		font-size: 28rpx;
		color: #333;
	}

	.arrow-right {
		width: 24rpx;
		height: 24rpx;
		opacity: 0.6;
	}
</style>
