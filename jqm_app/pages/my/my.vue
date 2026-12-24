<template>
	<view class="page">
		<view class="status-bar"></view>

		<!-- 未成年人保护模式锁定遮罩(超时/接口423时弹出) -->
		<minor-mode-lock />

		<!-- 黑色顶部栏 -->
		<view class="nav">
			<image class="nav-icon menu-white" src="/static/top-nav-icon/menu.svg" mode="aspectFit" @click="onMenu"></image>
			<view class="nav-right">
				<image class="nav-icon" src="/static/community/edit.svg" mode="aspectFit" @click="onEdit"></image>
				<image class="nav-icon" src="/static/community/settings.svg" mode="aspectFit" @click="onSetting"></image>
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

				<!-- 档案 Tab：我绑定的人的星盘档案（共用组件，与社区顶栏延展抽屉一致） -->
				<template v-if="tabIndex === 3">
					<archive-list ref="archiveList" />
					<view class="list-bottom-space"></view>
				</template>

				<template v-else>
					<!-- 双列瀑布流 -->
					<view v-if="loading" class="feed-state">
						<text class="state-text">加载中…</text>
					</view>
					<view v-else-if="!list.length" class="feed-state">
						<text class="state-text">{{ emptyText }}</text>
					</view>
					<view v-else-if="tabIndex === 1" class="works-grid">
						<view v-for="item in list" :key="item.characterId || item.id" class="works-cell">
							<ai-work-card :item="item" @open="openWork" @chat="chatWork" @edit="editWork"
								@publish="publishWork" @share="shareWork" @hide="hideWork" @delete="deleteWork" />
						</view>
					</view>
					<view v-else class="card-list">
						<view class="card-col" v-for="(col, ci) in columns" :key="ci">
							<community-card v-for="item in col" :key="item.id" :item="item" @click="onCardClick(item)"
								@like="onLike(item)"></community-card>
						</view>
					</view>
					<view class="list-bottom-space"></view>
				</template>
			</scroll-view>
		</view>

		<!-- 底部 tabbar -->
		<custom-tabbar :current="4" @change="onTabChange"></custom-tabbar>

		<!-- 左上角菜单抽屉（与首页共用） -->
		<menu-drawer v-if="drawerOpen" @close="drawerOpen = false"></menu-drawer>
	</view>
</template>

<script>
	import customTabbar from '@/pages/component/below-menu.vue'
	import communityCard from '@/pages/component/community-card.vue'
	import menuDrawer from '@/pages/component/menu-drawer.vue'
	import minorModeLock from '@/pages/component/minor-mode-lock.vue'
	import aiWorkCard from '@/pages/component/ai-work-card.vue'
	import archiveList from '@/pages/component/archive-list.vue'
	import {
		getFeed,
		likePost,
		likeAiCharacter,
		getMyCommunityPosts,
		getMyAiWorks,
		getMyCollections,
		publishAiCharacter,
		shareAiCharacter,
		hideAiCharacter,
		deleteAiCharacter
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

	const SVG_CHECK =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'><circle cx='12' cy='12' r='12' fill='#f7c948'/><path d='M7 12.5l3.2 3.2L17 9' fill='none' stroke='#333333' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'/></svg>"
	const SVG_HEART =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='#f7c948'><path d='M12 21s-7.5-4.6-10-9.3C.6 8.6 2.6 5 6.2 5c2 0 3.4 1.1 4.2 2.4h3.2C14.4 6.1 15.8 5 17.8 5c3.6 0 5.6 3.6 4.2 6.7C19.5 16.4 12 21 12 21z' transform='scale(0.92) translate(1,0.5)'/></svg>"
	const SVG_BELL =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#0b0b0c' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M18 9a6 6 0 1 0-12 0c0 5-2 6-2 6h16s-2-1-2-6'/><path d='M10.3 19a2 2 0 0 0 3.4 0'/></svg>"
	export default {
		components: {
			customTabbar,
			communityCard,
			aiWorkCard,
			archiveList,
			menuDrawer,
			minorModeLock
		},
		data() {
			return {
				SVG_CHECK,
				SVG_HEART,
				SVG_BELL,
				// 左上角菜单抽屉显隐（与首页共用同一抽屉组件）
				drawerOpen: false,
				tabIndex: 0,
				tabs: ['最近动态', '作品', '收藏', '档案'],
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
		onLoad(options) {
			// 支持外部入口直达「档案」Tab（如星座页右上角「档案」）
			if (options && options.tab === 'archive') {
				this.tabIndex = 3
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
			timeValue(item) {
				const value = String((item && item.createdAt) || '').replace(/-/g, '/')
				const time = value ? new Date(value).getTime() : 0
				return Number.isNaN(time) ? 0 : time
			},
			async loadTab() {
				// 档案 Tab 由共用组件 archive-list 自行加载/刷新
				if (this.tabIndex === 3) {
					this.$nextTick(() => {
						if (this.$refs.archiveList) this.$refs.archiveList.reload()
					})
					return
				}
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
						const postRes = await getMyCommunityPosts({ state: 'all', page: 1, size: 50 })
						this.list = (postRes && postRes.list) || []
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
						// 存储单位为token，展示口径 1流量=10000token，保留2位小数
						this.setStatValue('token', ((Number(res) || 0) / 10000).toFixed(2))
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
			workId(item) {
				return item && (item.characterId || item.id)
			},
			openWork(item) {
				const id = this.workId(item)
				if (!id) return
				uni.navigateTo({ url: '/pages/community/ai-profile?id=' + id })
			},
			chatWork(item) {
				const id = this.workId(item)
				if (!id) return
				uni.navigateTo({ url: '/pages/community/ai-chat?id=' + id })
			},
			editWork(item) {
				const id = this.workId(item)
				if (!id) return
				uni.navigateTo({ url: '/pages/creator/creator?id=' + id })
			},
			async publishWork(item) {
				const id = this.workId(item)
				if (!id) return
				try {
					await publishAiCharacter({ id })
					uni.showToast({ title: '作品已发布，可去聊天或分享到社区', icon: 'none' })
					await this.loadTab()
				} catch (e) {
					uni.showToast({ title: (e && e.message) || '发布失败', icon: 'none' })
				}
			},
			async shareWork(item) {
				const id = this.workId(item)
				if (!id) return
				try {
					await shareAiCharacter({ id })
					uni.showToast({ title: '已分享到社区', icon: 'none' })
					await this.loadTab()
				} catch (e) {
					uni.showToast({ title: (e && e.message) || '分享失败', icon: 'none' })
				}
			},
			async hideWork(item) {
				const id = this.workId(item)
				if (!id) return
				try {
					await hideAiCharacter({ id })
					uni.showToast({ title: '已从社区隐藏', icon: 'none' })
					await this.loadTab()
				} catch (e) {
					uni.showToast({ title: (e && e.message) || '隐藏失败', icon: 'none' })
				}
			},
			deleteWork(item) {
				const id = this.workId(item)
				if (!id) return
				uni.showModal({
					title: '删除作品',
					content: '删除后作品和对应社区帖子会一并删除，确定删除吗？',
					confirmText: '删除',
					success: async res => {
						if (!res.confirm) return
						try {
							await deleteAiCharacter({ id })
							uni.showToast({ title: '作品已删除', icon: 'none' })
							await this.loadTab()
						} catch (e) {
							uni.showToast({ title: (e && e.message) || '删除失败', icon: 'none' })
						}
					}
				})
			},
			onMenu() {
				// 与首页左上角菜单一致：打开共用抽屉
				this.drawerOpen = true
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
				if (!useUserStore().isLogin) {
					uni.redirectTo({ url: '/pages/login/login' })
					return
				}
				uni.navigateTo({
					url: '/pages/creator/creator'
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
		background-color: #333333;
	}
</style>

<style scoped>
	.page {
		position: relative;
		display: flex;
		flex-direction: column;
		height: 100vh;
		overflow: hidden;
		background-color: #333333;
		color: #0b0b0c;
		font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue',
			'Microsoft YaHei', sans-serif;
	}

	.status-bar {
		height: var(--status-bar-height);
		background-color: #333333;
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

	/* menu.svg为黑色且被首页共用，个人中心顶部栏需白色，用filter翻白而不改源文件 */
	.menu-white {
		filter: brightness(0) invert(1);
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

	.tap-dim {
		opacity: 0.7;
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

	.works-grid {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		margin-top: 20rpx;
		padding: 0 30rpx;
		box-sizing: border-box;
	}

	.works-cell {
		width: 48.2%;
		margin-bottom: 24rpx;
	}

	.list-bottom-space {
		height: 200rpx;
	}
</style>
