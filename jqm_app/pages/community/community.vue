<template>
	<view class="page">
		<view class="status-bar-placeholder"></view>
		<view class="header">
			<view class="header-left">
				<text class="page-title">社区</text>
			</view>
			<view class="search-box" @click="onSearch">
				<text class="search-icon">🔍</text>
				<text class="search-placeholder">搜索感兴趣的内容</text>
			</view>
		</view>
		<view class="tabs">
			<view class="tab-item" :class="{ active: activeTab === 0 }" @click="switchTab(0)">
				<text>关注</text>
			</view>
			<view class="tab-item" :class="{ active: activeTab === 1 }" @click="switchTab(1)">
				<text>推荐</text>
			</view>
		</view>
		<view class="card-list">
			<view class="card-col" v-for="col in columns" :key="col[0].id">
				<community-card v-for="item in col" :key="item.id" :item="item" @click="onCardClick(item)"
					@like="onLike(item)"></community-card>
			</view>
		</view>
		<custom-tabbar :current="globalTab" @change="onTabChange"></custom-tabbar>
	</view>
</template>
<script>
	import customTabbar from '@/pages/component/below-menu.vue'
	import communityCard from '@/pages/component/community-card.vue'
	import {
		useUserStore
	} from '@/store/user.js'
	export default {
		components: {
			customTabbar,
			communityCard
		},
		data() {
			return {
				globalTab: 1,
				activeTab: 1,
				list: [{
						id: 1,
						cover: '/static/sq/1.png',
						avatar: '/static/community/avatar1.jpg',
						name: '晚风过境',
						title: '我去，太可爱了吧～',
						likes: 16,
						liked: true,
						badge: 'play'
					},
					{
						id: 2,
						cover: '/static/sq/2.png',
						avatar: '/static/community/avatar2.jpg',
						name: '阿听',
						title: '这就是绝美之人吗，推荐给大家哈哈',
						likes: 126,
						liked: false,
						badge: 'camera'
					},
					{
						id: 3,
						cover: '/static/sq/3.png',
						avatar: '/static/community/avatar3.jpg',
						name: '雾里调频',
						title: '我去，太可爱了吧～',
						likes: 11,
						liked: true,
						badge: 'ai'
					},
					{
						id: 4,
						cover: '/static/sq/4.png',
						avatar: '/static/community/avatar4.jpg',
						name: '沈叙',
						title: '我去，太可爱了吧～',
						likes: 19,
						liked: true,
						badge: 'play'
					}
				]
			}
		},
		onShow() {
			this.globalTab = getApp().globalData.activeTab
		},
		computed: {
			columns() {
				const left = []
				const right = []
				this.list.forEach((item, index) => {
					if (index % 2 === 0) left.push(item)
					else right.push(item)
				})
				return [left, right]
			}
		},
		methods: {
			switchTab(index) {
				this.activeTab = index
			},
			onSearch() {
				console.log('点击搜索')
			},
			onCardClick(item) {
				console.log('点击卡片', item)
			},
			onLike(item) {
				item.liked = !item.liked
				item.likes += item.liked ? 1 : -1
			},
			onTabChange(index) {
				// 我的：已登录打开个人中心页，未登录先打开登录页
				if (index === 4) {
					getApp().globalData.activeTab = 4
					if (useUserStore().isLogin) {
						uni.reLaunch({
							url: '/pages/my/my'
						})
					} else {
						uni.navigateTo({
							url: '/pages/login/login'
						})
					}
					return
				}
				// 中间 LIVE 按钮：打开直播连线页，返回后仍停留在社区
				if (index === 2) {
					uni.navigateTo({
						url: '/pages/live/live'
					})
					return
				}
				getApp().globalData.activeTab = index
				this.globalTab = index
				if (index === 0) {
					uni.reLaunch({
						url: "/pages/index/index",
						success: () => console.log('跳首页成功'),
						fail: (err) => console.error('跳转首页失败：', err)
					})
				} else if (index === 1) {
					uni.pageScrollTo({
						scrollTop: 0
					})
				} else if (index === 3) {
					console.log('商城，暂未开发')
				}
			}
		}
	}
</script>
<style scoped>
	.page {
		min-height: 100vh;
		background-color: #f5f6f8;
		box-sizing: border-box;
		padding-bottom: 180rpx;
	}

	.status-bar-placeholder {
		width: 100%;
		height: 60rpx;
	}

	.header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 10rpx 30rpx 20rpx;
	}

	.page-title {
		font-size: 52rpx;
		font-weight: 900;
		color: #111;
		letter-spacing: -2rpx;
	}

	.search-box {
		display: flex;
		align-items: center;
		gap: 12rpx;
		background: #000;
		border-radius: 999rpx;
		padding: 18rpx 30rpx;
		width: 380rpx;
	}

	.search-icon {
		font-size: 26rpx;
		color: #fff;
	}

	.search-placeholder {
		font-size: 26rpx;
		color: rgba(255, 255, 255, 0.7);
	}

	.tabs {
		display: flex;
		gap: 40rpx;
		padding: 0 30rpx 20rpx;
	}

	.tab-item {
		font-size: 32rpx;
		color: #999;
		position: relative;
		padding-bottom: 10rpx;
	}

	.tab-item.active {
		color: #111;
		font-weight: 700;
	}

	.tab-item.active::after {
		content: '';
		position: absolute;
		left: 50%;
		bottom: 0;
		transform: translateX(-50%);
		width: 36rpx;
		height: 6rpx;
		border-radius: 3rpx;
		background: #111;
	}

	.card-list {
		display: flex;
		gap: 20rpx;
		padding: 0 30rpx;
	}

	.card-col {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 24rpx;
	}
</style>
