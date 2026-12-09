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


		<view v-if="loading" class="feed-state">
			<text class="state-text">加载中…</text>
		</view>
		<view v-else-if="!list.length" class="feed-state">
			<text class="state-text">还没有内容，去关注一些人吧</text>
		</view>
		<view v-else class="card-list">
			<view class="card-col" v-for="(col, colIndex) in columns" :key="colIndex">
				<view class="card" v-for="item in col" :key="item.id" @click="onCardClick(item)">
					<view class="card-cover">
						<image class="cover-img" :src="item.cover" mode="aspectFill"></image>
						<view class="badge" :class="'badge-' + item.type">
							<view v-if="item.type === 'video'" class="badge-play"></view>
							<text v-else class="badge-text">{{ item.type === 'ai' ? 'AI' : '图文' }}</text>
						</view>
					</view>
					<view class="card-body">
						<text class="card-title">{{ item.title }}</text>
						<view class="card-footer">
							<view class="author">
								<image class="author-avatar" :src="item.author.avatar" mode="aspectFill"></image>
								<text class="author-name">{{ item.author.name }}</text>
							</view>
							<view class="like" @click.stop="onLike(item)">
								<text class="like-icon" :class="{ liked: item.liked }">{{ item.liked ? '♥' : '♡' }}</text>
								<text class="like-num">{{ formatLikes(item.stats.likes) }}</text>
							</view>
						</view>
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
	import {
		getFeed,
		likePost
	} from '@/api/community.js'
	import {
		formatCount
	} from '@/common/format.js'

	const ROUTES = {
		video: '/pages/community/video-detail?id=',
		article: '/pages/community/article-detail?id=',
		ai: '/pages/community/ai-chat?id='
	}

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
				list: [],
				loading: true
			}
		},
		onLoad() {
			this.fetchFeed()
		},
		onShow() {
			this.globalTab = getApp().globalData.activeTab
			// 从详情页返回时同步点赞 / 评论等最新状态
			if (!this.loading) this.fetchFeed(true)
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
			fetchFeed(silent = false) {
				const tab = this.activeTab
				if (!silent) this.loading = true
				getFeed({
					tab: tab === 0 ? 'follow' : 'recommend'
				}).then(res => {
					if (tab !== this.activeTab) return
					this.list = (res && res.list) || []
				}).catch(err => {
					uni.showToast({
						title: (err && err.message) || '社区加载失败',
						icon: 'none'
					})
				}).then(() => {
					if (tab !== this.activeTab) return
					this.loading = false
				})
			},
			formatLikes(value) {
				return formatCount(value)
			},
			switchTab(index) {
				if (this.activeTab === index) return
				this.activeTab = index
				this.fetchFeed()
			},
			onSearch() {
				console.log('点击搜索')
			},
			onCardClick(item) {
				const route = ROUTES[item.type]
				if (!route) return
				const id = item.type === 'ai' ? item.characterId : item.id
				uni.navigateTo({
					url: route + encodeURIComponent(id)
				})
			},
			onLike(item) {
				const liked = !item.liked
				item.liked = liked
				item.stats.likes += liked ? 1 : -1
				likePost({
					id: item.id,
					liked
				}).then(res => {
					if (res) {
						item.liked = res.liked
						item.stats = res.stats
					}
				}).catch(() => {
					item.liked = !liked
					item.stats.likes += liked ? -1 : 1
				})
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
		padding-bottom: calc(220rpx + env(safe-area-inset-bottom));
	}

	.status-bar-placeholder {
		width: 100%;
		height: calc(var(--status-bar-height, 0px) + 20rpx);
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

	.feed-state {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 140rpx 0;
	}

	.state-text {
		font-size: 26rpx;
		color: #a0a0a0;
	}

	.card-list {
		display: flex;
		gap: 20rpx;
		padding: 0 30rpx;
	}

	.card-col {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 24rpx;
	}

	.card {
		background: #fff;
		border-radius: 28rpx;
		overflow: hidden;
		box-shadow: 0 6rpx 20rpx rgba(0, 0, 0, 0.06);
	}

	.card-cover {
		position: relative;
		width: 100%;
		height: 360rpx;
		background: #eceef2;
	}

	.cover-img {
		width: 100%;
		height: 100%;
	}

	.badge {
		position: absolute;
		top: 20rpx;
		right: 20rpx;
		min-width: 48rpx;
		height: 48rpx;
		padding: 0 12rpx;
		border-radius: 14rpx;
		background: rgba(0, 0, 0, 0.42);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.badge-play {
		width: 0;
		height: 0;
		margin-left: 4rpx;
		border-left: 16rpx solid #fff;
		border-top: 10rpx solid transparent;
		border-bottom: 10rpx solid transparent;
	}

	.badge-text {
		font-size: 20rpx;
		font-weight: 600;
		color: #fff;
		letter-spacing: 1rpx;
	}

	.badge-ai {
		background: rgba(0, 0, 0, 0.62);
	}

	.card-body {
		padding: 20rpx 22rpx 24rpx;
	}

	.card-title {
		font-size: 28rpx;
		color: #111;
		line-height: 1.5;
		display: block;
		margin-bottom: 18rpx;
	}

	.card-footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.author {
		display: flex;
		align-items: center;
		gap: 10rpx;
		min-width: 0;
	}

	.author-avatar {
		flex-shrink: 0;
		width: 36rpx;
		height: 36rpx;
		border-radius: 50%;
		background: #f0f1f4;
	}

	.author-name {
		font-size: 24rpx;
		color: #666;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.like {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		gap: 8rpx;
		margin-left: 12rpx;
	}

	.like-icon {
		font-size: 30rpx;
		line-height: 1;
		color: #ccc;
	}

	.like-icon.liked {
		color: #ff4d4f;
	}

	.like-num {
		font-size: 24rpx;
		color: #666;
	}
</style>
