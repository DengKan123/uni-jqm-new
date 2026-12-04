<template>
	<view class="page-wrap">
		<!-- 顶部栏 -->
		<view class="page-header">
			<view class="header-left">
				<text class="menu-icon">≡</text>
				<text class="page-title">Rikalm</text>
			</view>
			<view class="header-right">
				<view class="icon-bell">🔔<view class="red-dot"></view>
				</view>
				<view class="icon-mail">✉️</view>
			</view>
		</view>
		<view class="watch-status">
			<text>🕒 腕表已连接 | 100%</text>
		</view>

		<!-- ✅ 核心：判断是否有已解锁卡片，切换组件 -->
		<card-swiper v-if="hasUnLockCard" :imgList="cardImgArr"></card-swiper>
		<card-swiper-new v-else :imgList="cardImgArr"></card-swiper-new>

		<!-- 底部tabbar -->
		<custom-tabbar :current="tabIndex" @change="onTabChange"></custom-tabbar>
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
			// 卡片初始化（你原来的方法放在首页）
			initCards() {
				if (this.originCardList.length === 0) {
					// 兜底默认三张卡片，你可以修改owned测试效果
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
				// 我的：打开登录页，不切换当前 tab 高亮（登录成功后 reLaunch 回首页）
				if (index === 4) {
					uni.navigateTo({
						url: '/pages/login/login'
					})
					return
				}
				this.tabIndex = index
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

	.menu-icon {
		font-size: 44rpx;
		font-weight: 500;
	}

	.page-title {
		font-size: 52rpx;
		font-weight: bold;
	}

	.header-right {
		display: flex;
		gap: 32rpx;
		align-items: center;
	}

	.icon-bell,
	.icon-mail {
		font-size: 40rpx;
		position: relative;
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
		padding: 0 32rpx 30rpx;
		font-size: 28rpx;
		color: #666;
	}
</style>
