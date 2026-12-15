<template>
	<view class="page">
		<!-- 黄色渐变头部区：状态栏 + 标题栏 + 快捷入口行 + 可折叠功能区 -->
		<view class="top-zone">
			<view class="zone-sparkle sparkle-1"></view>
			<view class="zone-sparkle sparkle-2"></view>
			<view class="zone-sparkle sparkle-3"></view>
			<view class="status-bar-placeholder"></view>
			<view class="header">
				<text class="page-title">社区</text>
				<view class="search-box" @click="onSearch">
					<view class="search-icon"></view>
					<text class="search-placeholder">搜索感兴趣的内容</text>
				</view>
				<view class="checkin-btn" hover-class="hover-dim" @click="onCheckin">
					<view class="checkin-icon"></view>
					<text class="checkin-text">签到</text>
				</view>
			</view>
			<view class="avatar-row">
				<view class="avatar-entry" @click="onMyCenter">
					<image class="entry-avatar" :src="myAvatar" mode="aspectFill"></image>
					<view class="entry-name-wrap">
						<text class="entry-name">{{ myNickname }}</text>
						<view class="caret-down"></view>
					</view>
				</view>
				<view class="entry-avatar-btn" @click="onAiEntry">
					<image class="entry-avatar" src="/static/role/role1.png" mode="aspectFill"></image>
				</view>
				<view class="entry-add" @click="onQuickAdd">
					<text class="entry-add-plus">+</text>
				</view>
				<view class="avatar-row-right">
					<view class="row-menu-icon" @click="onOpenPanel">
						<view class="menu-line"></view>
						<view class="menu-line"></view>
						<view class="menu-line"></view>
					</view>
					<view class="collapse-arrow" :class="{ folded: !zoneExpanded }" @click="toggleZone">
						<view class="arrow-triangle"></view>
					</view>
				</view>
			</view>

			<view v-show="zoneExpanded" class="zone-body">
				<!-- 今日心情卡 -->
				<view class="mood-card" hover-class="hover-dim" @click="onMoodCard">
					<view class="mood-head">
						<text class="mood-title">今日心情</text>
					</view>
					<view class="mood-main">
						<view class="mood-score-wrap">
							<view class="mood-score-row">
								<view class="mood-score">
									<text class="score-num">{{ mood.score }}</text>
									<text class="score-unit">分</text>
								</view>
								<view class="mood-face-wrap">
									<view class="mood-face"></view>
									<view class="mood-spark"></view>
								</view>
							</view>
							<view class="score-underline"></view>
						</view>
						<view class="mood-bars">
							<view class="mood-bar-item" v-for="(bar, index) in mood.bars" :key="index">
								<view class="bar-track">
									<view class="bar-fill" :class="'bar-color-' + index" :style="{ height: bar.height }"></view>
								</view>
								<text class="bar-num">{{ bar.value }}</text>
								<text class="bar-label">{{ bar.label }}</text>
							</view>
						</view>
					</view>
					<view class="mood-divider"></view>
					<view class="mood-footer">
						<text class="mood-tip">{{ mood.tip }}</text>
						<text class="mood-arrow">›</text>
					</view>
				</view>

				<!-- 占卜功能宫格 -->
				<view class="func-grid">
					<view class="grid-item" v-for="(item, index) in funcList" :key="index" hover-class="hover-dim"
						@click="onFuncClick(item)">
						<view class="grid-icon" :style="{ background: item.bg }">
							<text class="grid-emoji">{{ item.emoji }}</text>
						</view>
						<text class="grid-label">{{ item.label }}</text>
					</view>
				</view>

				<!-- 星盘 banner -->
				<view class="astro-banner" hover-class="hover-dim" @click="onFuncClick(funcList[0])">
					<view class="banner-rings">
						<view class="ring ring-outer"></view>
						<view class="ring ring-inner"></view>
						<view class="ring-line"></view>
						<view class="banner-star"></view>
					</view>
					<view class="banner-text">
						<text class="banner-title">读懂你的日月升</text>
						<text class="banner-sub">探索我的星盘 →</text>
					</view>
				</view>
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
				<view class="tab-item" :class="{ active: activeTab === 2 }" @click="switchTab(2)">
					<text>成都</text>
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

	const FEED_CACHE_PREFIX = 'community_feed_cache_v4_'

	// 今日心情 / 五维条为前端展示数据，TODO 待接入心情评估接口
	const MOOD_DATA = {
		score: 93,
		tip: '今天的你很有感染力，试着主动开启一场对话。',
		bars: [
			{ label: '爱情', value: 96, height: '108rpx' },
			{ label: '财富', value: 89, height: '72rpx' },
			{ label: '事业', value: 95, height: '100rpx' },
			{ label: '学习', value: 93, height: '88rpx' },
			{ label: '人际', value: 92, height: '82rpx' }
		]
	}

	// 占卜功能宫格：入口与落地页待产品定义，先统一占位提示
	const FUNC_LIST = [
		{ label: '星盘', emoji: '🔮', bg: 'linear-gradient(135deg, #E7D6FF 0%, #B18CFF 100%)' },
		{ label: '星座', emoji: '⭐', bg: 'linear-gradient(135deg, #CFE4FF 0%, #7FB2FF 100%)' },
		{ label: '生辰', emoji: '🌙', bg: 'linear-gradient(135deg, #FFE3C2 0%, #FFB25E 100%)' },
		{ label: '紫微', emoji: '🌸', bg: 'linear-gradient(135deg, #F3D9FF 0%, #C77FE8 100%)' },
		{ label: '答案之书', emoji: '📘', bg: 'linear-gradient(135deg, #CBE2FF 0%, #6D9EFF 100%)' },
		{ label: '缘分合盘', emoji: '💗', bg: 'linear-gradient(135deg, #FFD6E4 0%, #FF8FB8 100%)' },
		{ label: '智慧卡', emoji: '🃏', bg: 'linear-gradient(135deg, #E0D6FF 0%, #9B7BF5 100%)' },
		{ label: 'I人E人', emoji: '🎭', bg: 'linear-gradient(135deg, #FFF0BF 0%, #FFD23E 100%)' }
	]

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
				lastFetchAt: 0,
				zoneExpanded: true,
				mood: MOOD_DATA,
				funcList: FUNC_LIST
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
			},
			myAvatar() {
				const userInfo = useUserStore().userInfo
				return (userInfo && userInfo.avatar) || '/static/icon/avatar.png'
			},
			myNickname() {
				const userInfo = useUserStore().userInfo
				return (userInfo && userInfo.nickname) || '白小新'
			}
		},
		methods: {
			cacheKey(tab) {
				const names = ['follow', 'recommend', 'city']
				return FEED_CACHE_PREFIX + (names[tab] || 'recommend')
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
			// tab：0关注 1推荐 2同城；后端暂无城市维度 feed，同城先复用推荐流（TODO 待后端支持）
			fetchTabName(tab) {
				return tab === 0 ? 'follow' : 'recommend'
			},
			fetchFeed(silent = false) {
				const tab = this.activeTab
				this.lastFetchAt = Date.now()
				if (!silent) this.loading = true
				getFeed({
					tab: this.fetchTabName(tab)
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
			toggleZone() {
				this.zoneExpanded = !this.zoneExpanded
			},
			onSearch() {
				uni.navigateTo({
					url: '/pages/community/search'
				})
			},
			onCheckin() {
				// TODO 签到接口待接入，先做前端占位
				uni.showToast({
					title: '签到成功',
					icon: 'success'
				})
			},
			onMyCenter() {
				if (useUserStore().isLogin) {
					uni.navigateTo({
						url: '/pages/my/my'
					})
				} else {
					uni.navigateTo({
						url: '/pages/login/login'
					})
				}
			},
			onAiEntry() {
				uni.navigateTo({
					url: ROUTES.ai + encodeURIComponent(1)
				})
			},
			onQuickAdd() {
				uni.showToast({
					title: '功能开发中',
					icon: 'none'
				})
			},
			onOpenPanel() {
				uni.showToast({
					title: '功能开发中',
					icon: 'none'
				})
			},
			onMoodCard() {
				// 心情引导语 → 直接开启一场 AI 对话
				uni.navigateTo({
					url: ROUTES.ai + encodeURIComponent(1)
				})
			},
			onFuncClick(item) {
				// TODO 各占卜功能落地页待接入，先统一占位
				uni.showToast({
					title: item.label + '功能开发中',
					icon: 'none'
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

	/* ------- 黄色渐变头部区 ------- */
	.top-zone {
		position: relative;
		/* 黄色渐变只覆盖状态栏+标题栏+快捷入口行，避免黄色区域过大 */
		background: linear-gradient(180deg, #FFEE9C 0%, #FFF7D6 55%, rgba(245, 246, 248, 0) 100%) no-repeat;
		background-size: 100% calc(var(--status-bar-height, 0px) + 380rpx);
		padding-bottom: 24rpx;
	}

	.zone-sparkle {
		position: absolute;
		/* 星光用 mask 着色：设计稿头部为金黄色点缀 */
		background-color: rgba(255, 199, 51, 0.75);
		-webkit-mask: url('/static/community/star_light.svg') no-repeat center / contain;
		mask: url('/static/community/star_light.svg') no-repeat center / contain;
		pointer-events: none;
	}

	.sparkle-1 {
		top: calc(var(--status-bar-height, 0px) + 14rpx);
		right: 210rpx;
		width: 32rpx;
		height: 32rpx;
	}

	.sparkle-2 {
		top: calc(var(--status-bar-height, 0px) + 60rpx);
		right: 60rpx;
		width: 22rpx;
		height: 22rpx;
		opacity: 0.7;
	}

	.sparkle-3 {
		top: calc(var(--status-bar-height, 0px) + 96rpx);
		left: 320rpx;
		width: 18rpx;
		height: 18rpx;
		opacity: 0.55;
	}

	.status-bar-placeholder {
		width: 100%;
		height: calc(var(--status-bar-height, 0px) + 20rpx);
	}

	.header {
		display: flex;
		align-items: center;
		padding: 10rpx 30rpx 20rpx;
		gap: 20rpx;
	}

	.page-title {
		font-size: 52rpx;
		font-weight: 900;
		color: #111;
		letter-spacing: -2rpx;
		flex-shrink: 0;
	}

	.search-box {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
		gap: 12rpx;
		background: #1a1a1a;
		border-radius: 999rpx;
		padding: 0 30rpx;
		height: 68rpx;
		box-sizing: border-box;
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

	.checkin-btn {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 8rpx;
		background: #FFE23F;
		border-radius: 999rpx;
		padding: 0 26rpx;
		height: 68rpx;
		box-sizing: border-box;
	}

	.checkin-icon {
		width: 26rpx;
		height: 28rpx;
		background-image: url('/static/community/signin.svg');
		background-size: 100% 100%;
		background-repeat: no-repeat;
	}

	.checkin-text {
		font-size: 28rpx;
		line-height: 1;
		font-weight: 800;
		color: #111;
	}

	/* ------- 快捷入口行 ------- */
	.avatar-row {
		display: flex;
		align-items: center;
		padding: 6rpx 30rpx 20rpx;
		gap: 20rpx;
	}

	.avatar-entry {
		display: flex;
		align-items: center;
		gap: 14rpx;
	}

	.entry-avatar {
		width: 76rpx;
		height: 76rpx;
		border-radius: 50%;
		border: 4rpx solid #fff;
		background: #f0f1f4;
	}

	.entry-name-wrap {
		display: flex;
		align-items: center;
		gap: 8rpx;
	}

	.entry-name {
		font-size: 30rpx;
		font-weight: 700;
		color: #111;
		max-width: 180rpx;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.caret-down {
		/* 细线条 V 形下拉箭头，与设计稿一致 */
		width: 14rpx;
		height: 14rpx;
		border-left: 3rpx solid #111;
		border-bottom: 3rpx solid #111;
		transform: rotate(-45deg) translateY(-4rpx);
	}

	.entry-avatar-btn {
		margin-left: 6rpx;
	}

	.entry-add {
		width: 56rpx;
		height: 56rpx;
		border-radius: 50%;
		background: #fff;
		border: 3rpx solid #1a1a1a;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.entry-add-plus {
		font-size: 36rpx;
		line-height: 36rpx;
		font-weight: 700;
		color: #111;
	}

	.avatar-row-right {
		margin-left: auto;
		display: flex;
		align-items: center;
		gap: 30rpx;
	}

	.row-menu-icon {
		display: flex;
		flex-direction: column;
		gap: 8rpx;
		padding: 8rpx 4rpx;
	}

	.menu-line {
		width: 36rpx;
		height: 4rpx;
		border-radius: 2rpx;
		background: #111;
	}

	.collapse-arrow {
		padding: 8rpx 4rpx;
	}

	.arrow-triangle {
		width: 0;
		height: 0;
		border-left: 12rpx solid transparent;
		border-right: 12rpx solid transparent;
		border-bottom: 14rpx solid #111;
		transition: transform 0.25s ease;
	}

	.collapse-arrow.folded .arrow-triangle {
		transform: rotate(180deg);
	}

	/* ------- 可折叠功能区 ------- */
	.zone-body {
		padding: 0 30rpx;
	}

	.mood-card {
		background: #fff;
		border-radius: 32rpx;
		padding: 28rpx 30rpx 24rpx;
		box-shadow: 0 6rpx 24rpx rgba(180, 150, 30, 0.10);
	}

	.mood-head {
		margin-bottom: 16rpx;
	}

	.mood-title {
		font-size: 28rpx;
		font-weight: 800;
		color: #111;
	}

	.mood-main {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
	}

	.mood-score-wrap {
		padding: 6rpx 20rpx 6rpx 0;
	}

	/* 笑脸与「93分」同行内联排列，星光定位在笑脸右上角 */
	.mood-score-row {
		display: flex;
		align-items: center;
	}

	.mood-score {
		display: flex;
		align-items: baseline;
	}

	.score-num {
		font-size: 84rpx;
		line-height: 1;
		font-weight: 900;
		color: #111;
	}

	.score-unit {
		font-size: 26rpx;
		color: #111;
		margin-left: 6rpx;
	}

	.mood-face-wrap {
		position: relative;
		width: 64rpx;
		height: 48rpx;
		margin-left: 20rpx;
	}

	.mood-face {
		position: absolute;
		inset: 0;
		background-image: url('/static/community/smile.svg');
		background-size: 100% 100%;
		background-repeat: no-repeat;
	}

	.mood-spark {
		position: absolute;
		right: -18rpx;
		top: -22rpx;
		width: 30rpx;
		height: 30rpx;
		background-image: url('/static/community/star_light.svg');
		background-size: 100% 100%;
		background-repeat: no-repeat;
	}

	.score-underline {
		width: 156rpx;
		height: 38rpx;
		background-image: url('/static/community/sign_background.svg');
		background-size: 100% 100%;
		background-repeat: no-repeat;
		margin-top: 4rpx;
	}

	.mood-bars {
		display: flex;
		align-items: flex-end;
		gap: 26rpx;
	}

	.mood-bar-item {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6rpx;
	}

	.bar-track {
		width: 18rpx;
		height: 110rpx;
		border-radius: 9rpx;
		display: flex;
		align-items: flex-end;
		overflow: hidden;
	}

	.bar-fill {
		width: 100%;
		border-radius: 9rpx;
	}

	.bar-color-0 {
		background: linear-gradient(180deg, #FFD1E3 0%, #FF6FA5 100%);
	}

	.bar-color-1 {
		background: linear-gradient(180deg, #FFE0B8 0%, #FFA14E 100%);
	}

	.bar-color-2 {
		background: linear-gradient(180deg, #C9DFFF 0%, #6FA0FF 100%);
	}

	.bar-color-3 {
		background: linear-gradient(180deg, #C8F2EC 0%, #4FD1C0 100%);
	}

	.bar-color-4 {
		background: linear-gradient(180deg, #E4D2FF 0%, #A67CF0 100%);
	}

	.bar-num {
		font-size: 24rpx;
		line-height: 1;
		font-weight: 700;
		color: #333;
	}

	.bar-label {
		font-size: 20rpx;
		line-height: 1;
		color: #999;
	}

	.mood-divider {
		height: 2rpx;
		background: #F0F1F4;
		margin: 24rpx 0 20rpx;
	}

	.mood-footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.mood-tip {
		font-size: 24rpx;
		color: #666;
		flex: 1;
		min-width: 0;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.mood-arrow {
		font-size: 32rpx;
		line-height: 1;
		color: #bbb;
		margin-left: 12rpx;
		flex-shrink: 0;
	}

	/* ------- 占卜功能宫格 ------- */
	.func-grid {
		display: flex;
		flex-wrap: wrap;
		padding: 30rpx 6rpx 6rpx;
	}

	.grid-item {
		width: 25%;
		display: flex;
		flex-direction: column;
		align-items: center;
		margin-bottom: 30rpx;
	}

	.grid-icon {
		width: 92rpx;
		height: 92rpx;
		border-radius: 30rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		box-shadow: 0 6rpx 16rpx rgba(120, 90, 200, 0.14);
	}

	.grid-emoji {
		font-size: 46rpx;
		line-height: 1;
	}

	.grid-label {
		font-size: 24rpx;
		color: #333;
		margin-top: 12rpx;
	}

	/* ------- 星盘 banner ------- */
	.astro-banner {
		position: relative;
		height: 160rpx;
		border-radius: 32rpx;
		background: linear-gradient(100deg, #FFD9E5 0%, #FFC2D8 55%, #FFB0CE 100%);
		overflow: hidden;
		display: flex;
		align-items: center;
		padding: 0 40rpx;
		box-shadow: 0 6rpx 24rpx rgba(255, 140, 180, 0.22);
	}

	.banner-rings {
		position: absolute;
		right: -50rpx;
		top: 50%;
		transform: translateY(-50%);
		width: 230rpx;
		height: 230rpx;
		pointer-events: none;
	}

	.ring {
		position: absolute;
		border-radius: 50%;
		border: 3rpx solid rgba(255, 255, 255, 0.65);
	}

	.ring-outer {
		inset: 0;
	}

	.ring-inner {
		inset: 38rpx;
		border-style: dashed;
	}

	/* 竖向虚线经线，位于星环左侧 */
	.ring-line {
		position: absolute;
		left: -26rpx;
		top: 24rpx;
		bottom: 24rpx;
		width: 0;
		border-left: 3rpx dashed rgba(255, 255, 255, 0.7);
	}

	.banner-star {
		position: absolute;
		left: 50%;
		top: 50%;
		transform: translate(-50%, -50%);
		/* 星光用 mask 着色为白色，与 banner 星环配套 */
		width: 52rpx;
		height: 52rpx;
		background-color: #fff;
		-webkit-mask: url('/static/community/star_light.svg') no-repeat center / contain;
		mask: url('/static/community/star_light.svg') no-repeat center / contain;
	}

	.banner-text {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: 12rpx;
	}

	.banner-title {
		font-size: 34rpx;
		line-height: 1.2;
		font-weight: 900;
		color: #fff;
		text-shadow: 0 2rpx 8rpx rgba(220, 90, 140, 0.25);
	}

	.banner-sub {
		font-size: 26rpx;
		color: rgba(255, 255, 255, 0.92);
	}

	/* ------- Tab 与信息流 ------- */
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
		gap: 8rpx;
		padding: 14rpx 30rpx;
		border-radius: 999rpx;
		background: #333;
	}

	.publish-plus {
		font-size: 30rpx;
		line-height: 30rpx;
		font-weight: 800;
		color: #FFDB20;
	}

	.publish-text {
		font-size: 26rpx;
		line-height: 26rpx;
		font-weight: 700;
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

	.hover-dim {
		opacity: 0.75;
	}
</style>
