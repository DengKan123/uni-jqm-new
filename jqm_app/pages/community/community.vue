<template>
	<view class="page">
		<!-- 固定页头：状态栏 + 标题搜索栏（fixed脱离文档流，始终置顶） -->
		<view class="head-fixed">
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
		</view>

		<!-- 黄色渐变头部区：快捷入口行 + 可折叠功能区（顶部为固定页头预留占位） -->
		<view class="top-zone" :style="{ paddingTop: headH + 'px' }">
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

				<!-- 占卜功能宫格：配置加载中展示骨架屏，加载完成后按后端配置渲染，无配置不展示 -->
				<view v-if="configLoading" class="func-grid">
					<view class="grid-item" v-for="i in 8" :key="i">
						<view class="grid-icon skeleton"></view>
						<view class="skeleton skeleton-label"></view>
					</view>
				</view>
				<view v-else-if="funcList.length" class="func-grid">
					<view class="grid-item" v-for="item in funcList" :key="item.id" hover-class="hover-dim"
						@click="onFuncClick(item)">
						<view class="grid-icon" :style="gridIconStyle(item)"></view>
						<text class="grid-label">{{ item.label }}</text>
					</view>
				</view>

				<!-- Banner 轮播：后台配置图片与跳转路径，仅一张时不展示进度点；
				     高度按图片实际宽高比动态计算，图片等比完整展示无白边 -->
				<view v-if="configLoading" class="banner-skeleton skeleton"></view>
				<swiper v-else-if="banners.length" class="banner-swiper" :circular="banners.length > 1"
					:autoplay="banners.length > 1" :interval="4000" :duration="500"
					:current="bannerCurrent" :style="{ height: bannerHeight + 'rpx' }"
					@change="onBannerChange">
					<swiper-item v-for="item in banners" :key="item.id" @click="onBannerClick(item)">
						<image class="banner-img" :src="imgSrc(item.imageUrl)" mode="widthFix"></image>
					</swiper-item>
				</swiper>
				<view v-if="banners.length > 1" class="banner-dots">
					<view class="banner-dot" v-for="(item, index) in banners" :key="index"
						:class="{ active: index === bannerCurrent }"></view>
				</view>
			</view>
		</view>

		<view class="tabs-row" :class="{ stuck: tabsStuck }" :style="{ top: headH + 'px' }">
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

		<!-- 信息流骨架屏：接口未返回前占位 -->
		<view v-if="loading" class="card-list">
			<view class="card-col" v-for="colIndex in 2" :key="colIndex">
				<view class="feed-skeleton" v-for="i in 2" :key="i">
					<view class="skeleton feed-skeleton-cover"></view>
					<view class="skeleton feed-skeleton-line"></view>
					<view class="skeleton feed-skeleton-line short"></view>
					<view class="feed-skeleton-foot">
						<view class="skeleton feed-skeleton-avatar"></view>
						<view class="skeleton feed-skeleton-line"></view>
					</view>
				</view>
			</view>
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
		likePost,
		getCommunityPageConfig
	} from '@/api/community.js'

	const ROUTES = {
		video: '/pages/community/video-detail?id=',
		article: '/pages/community/article-detail?id=',
		ai: '/pages/community/ai-chat?id='
	}
	const FEED_CACHE_PREFIX = 'community_feed_cache_v4_'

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

	// 页面配置(Banner/功能按钮)本地缓存key：优先展示缓存，接口比对有变化才更新
	const PAGE_CONFIG_CACHE_KEY = 'community_page_config_cache_v1'

	// 图片素材本地缓存映射key：远程URL -> 设备已保存文件路径(saveFile持久化，跨启动有效)
	const IMG_FILE_CACHE_KEY = 'community_img_file_cache_v1'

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

	// 占卜功能宫格：后台配置数据，icon 为图片地址，无内置兜底项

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
				// 固定页头高度(px)：onLoad先估算，onReady后精确测量，用于top-zone顶部占位与tabs吸附位置
				headH: 0,
				// tabs行吸附阈值(滚动距离)与吸顶状态：吸顶后背景切换为黄色与页头连成一体
				tabsStickyTop: 0,
				tabsStuck: false,
				list: [],
				loading: true,
				lastFetchAt: 0,
				zoneExpanded: true,
				mood: MOOD_DATA,
				// 后台配置的功能宫格与加载状态(骨架屏展示期间为true)
				funcList: [],
				configLoading: true,
				// 后台配置的Banner列表、当前轮播下标与各图对应高度(rpx)
				banners: [],
				bannerCurrent: 0,
				bannerHeights: [],
				// 图片素材本地缓存映射(远程URL -> 本地已保存文件路径)
				imgFileMap: {}
			}
		},
		onLoad() {
			// 估算固定页头高度(状态栏 + 状态栏占位20rpx + 标题搜索栏98rpx)，onReady再精确测量
			try {
				const sys = uni.getSystemInfoSync()
				this.headH = Number(sys.statusBarHeight || 0) + uni.upx2px(118)
			} catch (e) {}
			// 读取图片素材本地缓存映射
			try {
				this.imgFileMap = uni.getStorageSync(IMG_FILE_CACHE_KEY) || {}
			} catch (e) {
				this.imgFileMap = {}
			}
			// 配置优先用本地缓存立即渲染，图片走设备本地文件，无网络等待
			const cachedConfig = this.readPageConfigCache()
			if (cachedConfig) {
				this.applyPageConfig(cachedConfig)
			}
			this.fetchPageConfig()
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
		onReady() {
			// 精确测量固定页头高度，修正估算值（top-zone占位与tabs吸附位置都依赖它）
			this.$nextTick(() => {
				uni.createSelectorQuery().in(this).select('.head-fixed').boundingClientRect(rect => {
					if (rect && rect.height) {
						this.headH = rect.height
					}
					this.measureTabsStickyTop()
				}).exec()
			})
		},
		// 监听滚动：判断tabs行是否已吸附在页头下方（吸附后tabs背景切换为黄色与页头连成一体）
		onPageScroll(e) {
			const stuck = e.scrollTop >= this.tabsStickyTop
			if (stuck !== this.tabsStuck) {
				this.tabsStuck = stuck
			}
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
			},
			myAvatar() {
				const userInfo = useUserStore().userInfo
				return (userInfo && userInfo.avatar) || '/static/icon/avatar.png'
			},
			myNickname() {
				const userInfo = useUserStore().userInfo
				return (userInfo && userInfo.nickname) || '白小新'
			},
			// 当前Banner容器高度(rpx)，按当前图片宽高比取值，未加载完成回退160
			bannerHeight() {
				return this.bannerHeights[this.bannerCurrent] || 160
			}
		},
		watch: {
			// Banner图片尺寸加载完成后功能区高度变化，tabs自然位置随之改变，重新测量吸附阈值
			bannerHeight() {
				this.measureTabsStickyTop()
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
					const incoming = (res && res.list) || []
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
				// 折叠/展开改变tabs行的自然位置，布局更新后重新测量吸附阈值
				this.$nextTick(() => {
					setTimeout(() => this.measureTabsStickyTop(), 350)
				})
			},
			// 测量tabs行吸附阈值：其文档流位置 - 页头高度，滚动超过该值即吸顶
			measureTabsStickyTop() {
				const query = uni.createSelectorQuery().in(this)
				query.select('.tabs-row').boundingClientRect()
				query.selectViewport().scrollOffset()
				query.exec(res => {
					const rect = res && res[0]
					const scroll = res && res[1]
					if (rect && scroll) {
						this.tabsStickyTop = rect.top + scroll.scrollTop - this.headH
					}
				})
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
			readPageConfigCache() {
				try {
					const cached = uni.getStorageSync(PAGE_CONFIG_CACHE_KEY)
					if (cached && Array.isArray(cached.banners)) {
						return cached
					}
				} catch (e) {}
				return null
			},
			savePageConfigCache(config) {
				try {
					uni.setStorageSync(PAGE_CONFIG_CACHE_KEY, config)
				} catch (e) {}
			},
			applyPageConfig(config) {
				this.banners = config.banners || []
				this.funcList = config.funcs || []
				// 配置变化后轮播回到第一张并重算各图高度，避免旧下标/旧高度残留
				this.bannerCurrent = 0
				this.bannerHeights = []
				this.configLoading = false
				this.pruneImageCache()
				this.resolveAllImages()
				this.calcBannerHeights()
			},
			// 图片展示地址：本地已缓存文件优先，未缓存回退远程URL
			imgSrc(url) {
				if (!url) return url
				return this.imgFileMap[url] || url
			},
			// 持久化本地缓存映射
			persistImgMap() {
				try {
					uni.setStorageSync(IMG_FILE_CACHE_KEY, this.imgFileMap)
				} catch (e) {}
			},
			// 确保所有配置图片都已下载到本地(saveFile持久化)，下次刷新直接用本地文件展示
			resolveAllImages() {
				const urls = new Set()
				this.banners.forEach(item => item.imageUrl && urls.add(item.imageUrl))
				this.funcList.forEach(item => item.icon && urls.add(item.icon))
				urls.forEach(url => this.ensureLocalImage(url))
			},
			ensureLocalImage(url) {
				const localPath = this.imgFileMap[url]
				if (localPath) {
					// 有映射先校验本地文件仍存在(系统清理/重装后可能失效)，失效则重新下载
					uni.getSavedFileInfo({
						filePath: localPath,
						fail: () => {
							delete this.imgFileMap[url]
							this.persistImgMap()
							this.downloadAndCacheImage(url)
						}
					})
					return
				}
				this.downloadAndCacheImage(url)
			},
			// 下载图片并保存到设备，成功后更新映射触发视图改用本地路径
			downloadAndCacheImage(url) {
				if (!url) return
				// 在途去重，避免配置刷新时重复下载
				if (!this.downloadingSet) {
					this.downloadingSet = new Set()
				}
				if (this.downloadingSet.has(url)) return
				this.downloadingSet.add(url)
				uni.downloadFile({
					url,
					success: res => {
						if (res.statusCode !== 200) return
						uni.saveFile({
							tempFilePath: res.tempFilePath,
							success: saveRes => {
								this.imgFileMap[url] = saveRes.savedFilePath
								this.persistImgMap()
								// 新图片落盘后重算未完成的Banner高度(改用本地文件取尺寸，无网络请求)
								this.calcBannerHeights()
							},
							fail: () => {}
						})
					},
					complete: () => {
						this.downloadingSet.delete(url)
					},
					fail: () => {}
				})
			},
			// 清理已不在当前配置中的图片缓存映射与本地文件，防止无限膨胀
			pruneImageCache() {
				const valid = new Set()
				this.banners.forEach(item => item.imageUrl && valid.add(item.imageUrl))
				this.funcList.forEach(item => item.icon && valid.add(item.icon))
				Object.keys(this.imgFileMap).forEach(url => {
					if (!valid.has(url)) {
						const filePath = this.imgFileMap[url]
						delete this.imgFileMap[url]
						uni.removeSavedFile({
							filePath,
							fail: () => {}
						})
					}
				})
				this.persistImgMap()
			},
			// 异步拉取最新配置：与本地缓存比对，无变化不重渲染(避免图片重载)，有变化才更新
			fetchPageConfig() {
				getCommunityPageConfig().then(res => {
					const remote = {
						banners: (res.banners && res.banners.length) ? res.banners : [],
						funcs: (res.funcs && res.funcs.length) ? res.funcs : []
					}
					const cached = this.readPageConfigCache()
					if (JSON.stringify(remote) !== JSON.stringify(cached)) {
						this.applyPageConfig(remote)
						this.savePageConfigCache(remote)
					} else if (!cached) {
						// 无缓存首次加载：仅关闭骨架屏
						this.configLoading = false
					}
				}).catch(() => {}).finally(() => {
					this.configLoading = false
				})
			},
			// 按图片实际宽高比换算Banner容器高度(容器宽690rpx)，图片等比完整展示无白边
			calcBannerHeights() {
				this.banners.forEach((item, index) => {
					// 已取到高度的跳过，避免重复请求
					if (this.bannerHeights[index]) return
					uni.getImageInfo({
						// 优先用本地缓存文件取尺寸，无网络等待
						src: this.imgSrc(item.imageUrl),
						success: res => {
							const height = Math.round(690 * res.height / res.width)
							// 限制高度范围，避免过矮或过高影响页面布局
							this.bannerHeights[index] = Math.min(Math.max(height, 160), 800)
						},
						fail: () => {
							// 获取图片信息失败回退默认高度
							this.bannerHeights[index] = 160
						}
					})
				})
			},
			onBannerChange(e) {
				this.bannerCurrent = e.detail.current
			},
			onBannerClick(item) {
				if (item && item.jumpPath) {
					uni.navigateTo({
						url: item.jumpPath
					})
				}
			},
			onFuncClick(item) {
				// 后台配置了跳转路径则直接跳转，否则占位提示
				if (item && item.jumpPath) {
					uni.navigateTo({
						url: item.jumpPath
					})
					return
				}
				uni.showToast({
					title: (item && item.label ? item.label : '该') + '功能开发中',
					icon: 'none'
				})
			},
			gridIconStyle(item) {
				// 切图铺满图标位(本地缓存文件优先)
				if (!item.icon) return ''
				return 'background-image:url(' + this.imgSrc(item.icon) + ');background-size:100% 100%;background-repeat:no-repeat;'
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

	/* ------- 固定页头（状态栏+标题搜索栏） ------- */
	.head-fixed {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		z-index: 100;
		/* 黄色渐变，底部色值与下方 top-zone 渐变起点衔接，保证视觉连续 */
		background: linear-gradient(180deg, #FFEE9C 0%, #FFF7D6 100%);
	}

	/* ------- 黄色渐变头部区 ------- */
	.top-zone {
		position: relative;
		/* 黄色渐变从固定页头底部(#FFF7D6)继续覆盖快捷入口行后淡出，避免黄色区域过大 */
		background: linear-gradient(180deg, #FFF7D6 0%, rgba(245, 246, 248, 0) 100%) no-repeat;
		background-size: 100% 240rpx;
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
		width: 60rpx;
		height: 60rpx;
		border-radius: 50%;
		border: 3rpx solid #fff;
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
		width: 46rpx;
		height: 46rpx;
		border-radius: 50%;
		background: #fff;
		border: 3rpx solid #1a1a1a;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.entry-add-plus {
		font-size: 30rpx;
		line-height: 30rpx;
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
		overflow: hidden;
	}

	.grid-label {
		font-size: 24rpx;
		color: #333;
		margin-top: 12rpx;
	}

	/* ------- Banner 轮播(后台配置) ------- */
	.banner-swiper {
		border-radius: 32rpx;
		overflow: hidden;
	}

	.banner-img {
		width: 100%;
		display: block;
	}

	/* 进度点：仅Banner多于一张时展示 */
	.banner-dots {
		display: flex;
		justify-content: center;
		gap: 10rpx;
		margin-top: 14rpx;
	}

	.banner-dot {
		width: 12rpx;
		height: 12rpx;
		border-radius: 6rpx;
		background: #d9dbe0;
		transition: background-color 0.2s ease, width 0.2s ease;
	}

	.banner-dot.active {
		width: 28rpx;
		background: #111;
	}

	/* ------- 骨架屏(接口未返回时占位) ------- */
	.skeleton {
		background: linear-gradient(90deg, #EFF1F4 25%, #F8F9FB 37%, #EFF1F4 63%);
		background-size: 400% 100%;
		animation: skeleton-shine 1.4s ease infinite;
	}

	@keyframes skeleton-shine {
		0% {
			background-position: 100% 0;
		}

		100% {
			background-position: -100% 0;
		}
	}

	.banner-skeleton {
		height: 160rpx;
		border-radius: 32rpx;
	}

	.skeleton-label {
		width: 64rpx;
		height: 24rpx;
		border-radius: 6rpx;
		margin-top: 12rpx;
	}

	.feed-skeleton {
		background: #fff;
		border-radius: 24rpx;
		padding: 20rpx;
	}

	.feed-skeleton-cover {
		height: 260rpx;
		border-radius: 16rpx;
	}

	.feed-skeleton-line {
		height: 26rpx;
		border-radius: 6rpx;
		margin-top: 16rpx;
	}

	.feed-skeleton-line.short {
		width: 55%;
	}

	.feed-skeleton-foot {
		display: flex;
		align-items: center;
		gap: 14rpx;
		margin-top: 20rpx;
	}

	.feed-skeleton-avatar {
		width: 48rpx;
		height: 48rpx;
		border-radius: 50%;
		flex-shrink: 0;
	}

	.feed-skeleton-foot .feed-skeleton-line {
		flex: 1;
		margin-top: 0;
	}

	/* ------- Tab 与信息流 ------- */
	.tabs-row {
		position: -webkit-sticky;
		position: sticky;
		z-index: 90;
		/* 不透明背景：信息流从其下方滑过时被遮挡 */
		background: #f5f6f8;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 30rpx 20rpx;
	}

	/* 吸顶后：背景切换为黄色，与固定页头连成一块连续的黄色背景 */
	.tabs-row.stuck {
		background: linear-gradient(180deg, #FFF7D6 0%, #FFF7D6 100%);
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
