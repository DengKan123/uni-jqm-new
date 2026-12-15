<template>
	<view class="page">
		<view class="status-bar"></view>

		<!-- 黑色顶部栏 -->
		<view class="nav">
			<image class="nav-icon" src="/static/icon/my-menu.png" mode="aspectFit" @click="onMenu"></image>
			<view class="nav-right">
				<image class="nav-icon" src="/static/icon/my-edit.png" mode="aspectFit" @click="onEdit"></image>
				<image class="nav-icon" src="/static/icon/my-gear.png" mode="aspectFit" @click="onSetting"></image>
			</view>
		</view>

		<!-- 白色圆角面板 -->
		<view class="panel">
			<scroll-view class="panel-scroll" scroll-y>
				<!-- 用户信息 -->
				<view class="profile">
					<view class="avatar-wrap" @click="onAvatar">
						<image class="avatar" :src="avatar" mode="aspectFill" />
						<view class="verify">
							<image class="verify-img" src="/static/icon/my-verify.png" mode="aspectFit" />
						</view>
					</view>
					<text class="nickname">{{ nickname }}</text>
					<text class="uid">@{{ username }}</text>
				</view>

				<!-- 数据统计 -->
				<view class="stats">
					<view class="stat" v-for="s in stats" :key="s.label" @click="onStat(s)">
						<text class="stat-label">{{ s.label }}</text>
						<text class="stat-num">{{ s.value }}</text>
					</view>
				</view>

				<!-- 功能入口 -->
				<view class="actions">
					<view class="action action-dark" @click="onVip">
						<image class="action-ico" src="/static/icon/my-vip.png" mode="aspectFit" />
						<text class="action-txt light">会员中心</text>
					</view>
					<view class="action action-light" @click="onCreator">
						<image class="action-ico" src="/static/icon/my-creator.png" mode="aspectFit" />
						<text class="action-txt">创作中心</text>
					</view>
				</view>

				<!-- 内容 Tabs -->
				<view class="tabs">
					<view class="tab-item" v-for="(t, i) in tabs" :key="t" :class="{ active: tabIndex === i }"
						@click="switchTab(i)">
						<text>{{ t }}</text>
					</view>
				</view>

				<!-- 双列瀑布流 -->
				<view v-if="loading" class="feed-state">
					<text class="state-text">加载中…</text>
				</view>
				<view v-else-if="!list.length" class="feed-state">
					<text class="state-text">{{ emptyText }}</text>
				</view>
				<view v-else class="card-list">
					<view class="card-col" v-for="(col, ci) in columns" :key="ci">
						<community-card v-for="item in col" :key="item.id" :item="item" @click="onCardClick(item)"
							@like="onLike(item)"></community-card>
					</view>
				</view>
				<view class="list-bottom-space"></view>
			</scroll-view>
		</view>

		<!-- 底部 tabbar -->
		<custom-tabbar :current="4" @change="onTabChange"></custom-tabbar>
	</view>
</template>

<script>
	import customTabbar from '@/pages/component/below-menu.vue'
	import communityCard from '@/pages/component/community-card.vue'
	import {
		getFeed,
		likePost,
		likeAiCharacter,
		getMyCommunityPosts,
		getMyAiWorks,
		getMyCollections
	} from '@/api/community.js'
	import {
		useUserStore
	} from '@/store/user.js'
	import { refreshUserProfile, fetchUserProfileStats } from '@/utils/userProfile.js'
	import { getCurrencyBalance } from '@/api/mall.js'

	const ROUTES = {
		video: '/pages/community/video-detail?id=',
		article: '/pages/community/article-detail?id=',
		ai: '/pages/community/ai-chat?id='
	}

	const SVG_EDIT =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#ffffff' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17v3z'/></svg>"
	const SVG_GEAR =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#ffffff' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><circle cx='12' cy='12' r='3'/><path d='M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.11-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.64 8.9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34h.01A1.7 1.7 0 0 0 10 3.09V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87v.01A1.7 1.7 0 0 0 20.91 10H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1z'/></svg>"
	const SVG_CHECK =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'><circle cx='12' cy='12' r='12' fill='#f7c948'/><path d='M7 12.5l3.2 3.2L17 9' fill='none' stroke='#000000' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'/></svg>"
	const SVG_HEART =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='#f7c948'><path d='M12 21s-7.5-4.6-10-9.3C.6 8.6 2.6 5 6.2 5c2 0 3.4 1.1 4.2 2.4h3.2C14.4 6.1 15.8 5 17.8 5c3.6 0 5.6 3.6 4.2 6.7C19.5 16.4 12 21 12 21z' transform='scale(0.92) translate(1,0.5)'/></svg>"
	const SVG_BELL =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#0b0b0c' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M18 9a6 6 0 1 0-12 0c0 5-2 6-2 6h16s-2-1-2-6'/><path d='M10.3 19a2 2 0 0 0 3.4 0'/></svg>"

	const toSrc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

	export default {
		components: {
			customTabbar,
			communityCard
		},
		data() {
			return {
				SVG_EDIT,
				SVG_GEAR,
				SVG_CHECK,
				SVG_HEART,
				SVG_BELL,
				tabIndex: 0,
				tabs: ['最近动态', '作品', '收藏'],
				stats: [{
						label: '粉丝',
						value: 0,
						key: 'fans'
					},
					{
						label: '关注',
						value: 0,
						key: 'follow'
					},
					{
						label: '获赞',
						value: 0,
						key: 'likes'
					},
					{
						label: '流量',
						value: 0,
						key: 'token'
					}
				],
				list: [],
				loading: true,
				emptyText: '还没有发布过动态'
			}
		},
		onShow() {
			getApp().globalData.lastTabUrl = '/pages/my/my'
			refreshUserProfile()
			this.loadTab()
			this.fetchStats()
		},
		computed: {
			userInfo() {
				return useUserStore().userInfo
			},
			nickname() {
				return (this.userInfo && this.userInfo.nickname) || '美少女战士'
			},
			username() {
				return (this.userInfo && this.userInfo.username) || '未设置'
			},
			avatar() {
				return (this.userInfo && this.userInfo.avatar) || '/static/icon/avatar.png'
			},
			columns() {
				const left = []
				const right = []
				this.list.forEach((item, index) => {
					index % 2 === 0 ? left.push(item) : right.push(item)
				})
				return [left, right]
			}
		},
		methods: {
			toSrc,
			timeValue(item) {
				const value = String((item && item.createdAt) || '').replace(/-/g, '/')
				const time = value ? new Date(value).getTime() : 0
				return Number.isNaN(time) ? 0 : time
			},
			async loadTab() {
				if (!useUserStore().isLogin) {
					this.list = []
					this.loading = false
					return
				}
				this.loading = true
				try {
					if (this.tabIndex === 1) {
						this.emptyText = '还没有创作AI数字人'
						this.list = (await getMyAiWorks()) || []
					} else if (this.tabIndex === 2) {
						this.emptyText = '还没有收藏内容'
						this.list = (await getMyCollections()) || []
					} else {
						this.emptyText = '还没有发布过动态'
						const [postRes, works] = await Promise.all([
							getMyCommunityPosts({ state: 'all', page: 1, size: 50 }),
							getMyAiWorks()
						])
						const posts = (postRes && postRes.list) || []
						this.list = [...posts, ...(works || [])].sort((a, b) => this.timeValue(b) - this.timeValue(a))
					}
				} catch (err) {
					this.list = []
					uni.showToast({
						title: (err && err.message) || '内容加载失败',
						icon: 'none'
					})
				} finally {
					this.loading = false
				}
			},
			fetchMine() {
				this.loadTab()
			},
			fetchStats() {
				fetchUserProfileStats().then(stats => {
					if (!stats) return
					this.setStatValue('fans', stats.followMeCount)
					this.setStatValue('follow', stats.followOtherCount)
					this.setStatValue('likes', stats.likesCount)
				})
				if (useUserStore().isLogin) {
					getCurrencyBalance('TOKEN').then(res => {
						this.setStatValue('token', Number(res) || 0)
					}).catch(() => {})
				}
			},
			setStatValue(key, value) {
				const stat = this.stats.find(s => s.key === key)
				if (stat) stat.value = value || 0
			},
			switchTab(index) {
				if (this.tabIndex === index) return
				this.tabIndex = index
				this.loadTab()
			},
			onLike(item) {
				const liked = !item.liked
				item.liked = liked
				item.stats.likes += liked ? 1 : -1
				const request = item.type === 'ai'
					? likeAiCharacter({
						id: item.characterId || item.id,
						liked
					})
					: likePost({
						id: item.id,
						liked
					})
				request.then(res => {
					if (res) {
						item.liked = res.liked
						if (res.stats) item.stats = res.stats
					}
				}).catch(() => {
					item.liked = !liked
					item.stats.likes += liked ? -1 : 1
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
			onMenu() {
				console.log('点击菜单')
			},
			onStat(s) {
				// 粉丝/关注跳转列表页，获赞无跳转
				if (s.key === 'fans' || s.key === 'follow') {
					uni.navigateTo({
						url: '/pages/my/follows?tab=' + s.key
					})
				}
			},
			onEdit() {
				uni.navigateTo({
					url: '/pages/my/profile'
				})
			},
			onSetting() {
				uni.navigateTo({
					url: '/pages/my/settings'
				})
			},
			onAvatar() {
				uni.previewImage({
					urls: [this.avatar]
				})
			},
			onVip() {
				uni.navigateTo({
					url: '/pages/my/vip'
				})
			},
			onCreator() {
				uni.showToast({
					title: '创作中心',
					icon: 'none'
				})
			},
			onTabChange(index) {
				if (index === 4) return
				if (index === 2) {
					uni.navigateTo({
						url: '/pages/live/live'
					})
					return
				}
				if (index === 3) {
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
					return
				}
				getApp().globalData.activeTab = index
				if (index === 1) {
					uni.reLaunch({
						url: '/pages/community/community'
					})
					return
				}
				uni.reLaunch({
					url: '/pages/index/index'
				})
			}
		}
	}
</script>

<style>
	page {
		background-color: #000000;
	}
</style>

<style scoped>
	.page {
		position: relative;
		display: flex;
		flex-direction: column;
		height: 100vh;
		overflow: hidden;
		background-color: #000000;
		color: #0b0b0c;
		font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue',
			'Microsoft YaHei', sans-serif;
	}

	.status-bar {
		height: var(--status-bar-height);
		background-color: #000000;
		flex-shrink: 0;
	}

	/* 顶部栏 */
	.nav {
		flex-shrink: 0;
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
		padding: 40rpx 36rpx 56rpx;
	}

	.nav-icon {
		width: 44rpx;
		height: 44rpx;
	}

	.nav-right {
		display: flex;
		flex-direction: row;
		align-items: center;
		gap: 32rpx;
	}

	/* 白色面板 */
	.panel {
		flex: 1;
		min-height: 0;
		background-color: #ffffff;
		border-radius: 48rpx 48rpx 0 0;
		overflow: hidden;
	}

	.panel-scroll {
		height: 100%;
	}

	/* 用户信息 */
	.profile {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding-top: 56rpx;
	}

	.avatar-wrap {
		position: relative;
		width: 168rpx;
		height: 168rpx;
	}

	.avatar {
		width: 100%;
		height: 100%;
		border-radius: 50%;
		border: 4rpx solid #0b0b0c;
		box-sizing: border-box;
	}

	.verify {
		position: absolute;
		right: 4rpx;
		bottom: 4rpx;
		width: 44rpx;
		height: 44rpx;
		border-radius: 50%;
		background-color: #ffffff;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.verify-img {
		width: 40rpx;
		height: 40rpx;
		border-radius: 50%;
	}

	.nickname {
		margin-top: 26rpx;
		font-size: 40rpx;
		font-weight: 700;
		color: #0b0b0c;
	}

	.uid {
		margin-top: 10rpx;
		font-size: 26rpx;
		color: #9a9aa0;
	}

	/* 数据统计 */
	.stats {
		display: flex;
		flex-direction: row;
		justify-content: center;
		align-items: center;
		margin-top: 40rpx;
		padding: 0 24rpx;
	}

	.stat {
		display: flex;
		flex-direction: row;
		align-items: baseline;
		margin: 0 22rpx;
	}

	.stat-label {
		font-size: 26rpx;
		color: #6f6f75;
	}

	.stat-num {
		margin-left: 10rpx;
		font-size: 30rpx;
		font-weight: 700;
		color: #0b0b0c;
	}

	/* 功能入口 */
	.actions {
		display: flex;
		flex-direction: row;
		justify-content: center;
		gap: 24rpx;
		margin-top: 44rpx;
		padding: 0 58rpx;
	}

	.action {
		flex: 1;
		height: 88rpx;
		border-radius: 999rpx;
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: center;
		gap: 12rpx;
	}

	.action-dark {
		background-color: #0b0b0c;
	}

	.action-light {
		background-color: #f2f2f4;
	}

	.action-ico {
		width: 32rpx;
		height: 32rpx;
	}

	.action-txt {
		font-size: 28rpx;
		font-weight: 500;
		color: #0b0b0c;
	}

	.action-txt.light {
		color: #ffffff;
	}

	/* 内容 Tabs */
	.tabs {
		display: flex;
		flex-direction: row;
		align-items: center;
		gap: 44rpx;
		margin-top: 56rpx;
		padding: 0 44rpx;
	}

	.tab-item {
		font-size: 30rpx;
		color: #9a9aa0;
		padding-bottom: 12rpx;
		border-bottom: 4rpx solid transparent;
	}

	.tab-item.active {
		color: #0b0b0c;
		font-weight: 700;
		border-bottom-color: #0b0b0c;
	}

	/* 双列瀑布流 */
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
		flex-direction: row;
		gap: 20rpx;
		margin-top: 20rpx;
		padding: 0 30rpx;
	}

	.card-col {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 24rpx;
	}

	.list-bottom-space {
		height: 200rpx;
	}
</style>
