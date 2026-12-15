<template>
	<view class="page">
		<view class="status-bar-placeholder"></view>
		<view class="header">
			<view class="header-left">
				<text class="page-title">社区</text>
			</view>
			<view class="search-box" @click="onSearch">
				<view class="search-icon"></view>
				<text class="search-placeholder">搜索感兴趣的内容</text>
			</view>
		</view>
		<view class="tabs-row">
			<view class="tabs">
				<view class="tab-item" :class="{ active: activeTab === 0 }" @click="switchTab(0)">
					<text>关注</text>
				</view>
				<view class="tab-item" :class="{ active: activeTab === 1 }" @click="switchTab(1)">
					<text>推荐</text>
				</view>
			</view>
			<view class="publish-entry" hover-class="hover-dim" @click="onPublish">
				<text class="publish-plus">+</text>
				<text class="publish-text">发布动态</text>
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
		getFeed,
		likePost
	} from '@/api/community.js'

	const ROUTES = {
		video: '/pages/community/video-detail?id=',
		article: '/pages/community/article-detail?id=',
		ai: '/pages/community/ai-chat?id='
	}

	const AI_RECORD = {
	id: 'ai_record_1',
	type: 'ai',
	title: '你好，我是张三。',
	cover: '/static/community/thumb_cover_ai.jpg',
	author: {
		id: 1,
		name: '张三',
		avatar: '/static/role/role1.png'
	},
	stats: { likes: 0, collects: 0, comments: 0, shares: 0 },
	liked: false,
	collected: false,
	watermark: '内容由 AI 生成',
	createdAt: '今天',
	characterId: 1,
	content: '你好，我是张三，点击进入和我聊天。'
}

const FEED_CACHE_PREFIX = 'community_feed_cache_v3_'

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
				loading: true,
				lastFetchAt: 0
			}
		},
		onLoad() {
			const cached = this.readCache(this.activeTab)
			if (cached.length) {
				// 有缓存立即渲染，再静默刷新，避免首屏空白等待接口
				this.list = cached
				this.loading = false
				this.fetchFeed(true)
				return
			}
			this.fetchFeed()
		},
		onShow() {
			getApp().globalData.lastTabUrl = '/pages/community/community'
			this.globalTab = getApp().globalData.activeTab
			if (uni.getStorageSync('community_need_refresh')) {
				uni.removeStorageSync('community_need_refresh')
				this.fetchFeed(true)
				return
			}
			// 2 秒内刚请求过就不重复刷新，从详情页返回时保留图片缓存
			if (!this.loading && Date.now() - this.lastFetchAt > 2000) {
				this.fetchFeed(true)
			}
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
			cacheKey(tab) {
				return FEED_CACHE_PREFIX + (tab === 0 ? 'follow' : 'recommend')
			},
			readCache(tab) {
				try {
					const data = uni.getStorageSync(this.cacheKey(tab))
					if (data && Array.isArray(data.list) && data.list.length) {
						return data.list
					}
				} catch (e) {}
				return []
			},
			saveCache(tab) {
				try {
					uni.setStorageSync(this.cacheKey(tab), {
						list: this.list,
						time: Date.now()
					})
				} catch (e) {}
			},
			fetchFeed(silent = false) {
				const tab = this.activeTab
				this.lastFetchAt = Date.now()
				if (!silent) this.loading = true
				getFeed({
					tab: tab === 0 ? 'follow' : 'recommend'
				}).then(res => {
					if (tab !== this.activeTab) return
					let incoming = (res && res.list) || []
					if (!incoming.some(item => item.type === 'ai')) {
						incoming = [AI_RECORD].concat(incoming)
					}
					if (silent && this.list.length) {
						// 复用已有对象，避免整列表重建导致图片重新解码
						const oldMap = new Map(this.list.map(item => [item.id, item]))
						this.list = incoming.map(item => {
							const old = oldMap.get(item.id)
							if (!old) return item
							Object.assign(old, item)
							return old
						})
					} else {
						this.list = incoming
					}
					this.saveCache(tab)
				}).catch(err => {
					if (!silent || !this.list.length) {
						uni.showToast({
							title: (err && err.message) || '社区加载失败',
							icon: 'none'
						})
					}
				}).then(() => {
					if (tab !== this.activeTab) return
					this.loading = false
				})
			},
			switchTab(index) {
				if (this.activeTab === index) return
				this.activeTab = index
				const cached = this.readCache(index)
				if (cached.length) {
					this.list = cached
					this.loading = false
					this.fetchFeed(true)
					return
				}
				this.list = []
				this.loading = true
				this.fetchFeed()
			},
			onSearch() {
				uni.navigateTo({
					url: '/pages/community/search'
				})
			},
			onPublish() {
				uni.navigateTo({
					url: '/pages/community/publish'
				})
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
					// 商城：已登录打开商城页，未登录先打开登录页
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
		padding-bottom: calc(170rpx + env(safe-area-inset-bottom));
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
		width: 30rpx;
		height: 30rpx;
		background-image: url('/static/icon/search.svg');
		background-size: 100% 100%;
		background-repeat: no-repeat;
	}

	.search-placeholder {
		font-size: 26rpx;
		color: rgba(255, 255, 255, 0.7);
	}

	.tabs-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 30rpx 20rpx;
	}

	.tabs {
		display: flex;
		gap: 40rpx;
	}

	.publish-entry {
		display: flex;
		align-items: center;
		gap: 10rpx;
		padding: 14rpx 32rpx;
		border-radius: 999rpx;
		background: #333;
	}

	.publish-plus {
		font-size: 28rpx;
		line-height: 28rpx;
		font-weight: 500;
		color: #fff;
	}

	.publish-text {
		font-size: 26rpx;
		line-height: 26rpx;
		color: #fff;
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
</style>
