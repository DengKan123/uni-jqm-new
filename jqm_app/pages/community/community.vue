<template>
	<view class="page">
		<!-- 固定页头：状态栏 + 白色胶囊条（fixed脱离文档流，始终置顶） -->
		<view class="head-fixed">
			<view class="status-bar-placeholder"></view>
			<view class="header">
				<view class="head-capsule">
					<view class="avatar-entry" @click="onMyCenter">
						<image class="entry-avatar" :src="myAvatar" mode="aspectFill"></image>
						<view class="entry-name-wrap">
							<text class="entry-name">{{ myNickname }}</text>
							<view class="caret-down"></view>
						</view>
					</view>
					<view class="entry-avatar-btn" @click="onAiEntry">
						<image class="entry-avatar entry-avatar-sm" src="/static/role/role1.png" mode="aspectFill"></image>
					</view>
					<view class="entry-add" hover-class="hover-dim" @click="onQuickAdd">
						<image class="entry-add-img" src="/static/community/btn_add_silver.png" mode="aspectFit"></image>
					</view>
					<view class="capsule-search" hover-class="hover-dim" @click="onSearch">
						<image class="capsule-search-icon" src="/static/community/btn_search_silver.png" mode="aspectFit"></image>
						<image class="capsule-plus" src="/static/community/btn_add_gold.png" mode="aspectFit"></image>
					</view>
				</view>
			</view>
		</view>

		<!-- 淡紫渐变头部区：功能卡片区（顶部为固定页头预留占位） -->
		<view class="top-zone" :style="{ paddingTop: headH + 'px' }">
			<view class="zone-body">
				<!-- 今日心情卡 -->
				<view class="mood-card" hover-class="hover-dim" @click="onMoodCard">
					<view class="mood-head">
						<view class="checkin-pill" hover-class="hover-dim" @click.stop="onCheckin">
							<view class="checkin-icon"></view>
							<text class="checkin-text">签到</text>
						</view>
						<text class="mood-title">今日心情</text>
					</view>
					<image class="mood-cat" src="/static/xp/image 8069.png" mode="aspectFit"></image>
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
				<view v-else-if="displayFunctions.length" class="func-grid">
					<view class="grid-item" v-for="item in displayFunctions" :key="item.id" hover-class="hover-dim"
						@click="onFuncClick(item)">
						<image class="grid-icon grid-icon-art" :src="imgSrc(item.icon)" mode="aspectFit"></image>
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

	// 页面配置(Banner/功能按钮)本地缓存key：优先展示缓存，接口比对有变化才更新
	const PAGE_CONFIG_CACHE_KEY = 'community_page_config_cache_v1'

	// 图片素材本地缓存映射key：远程URL -> 设备已保存文件路径(saveFile持久化，跨启动有效)
	const IMG_FILE_CACHE_KEY = 'community_img_file_cache_v1'

	// 今日心情 / 五维条为前端展示数据，TODO 待接入心情评估接口
	const MOOD_DATA = {
		score: 93,
		tip: '今天适合主动推进，而不是反复等反馈。把想法说出口，机会往往藏在一次表达里。',
		bars: [
			{ label: '爱情', value: 96, height: '116rpx' },
			{ label: '财富', value: 80, height: '100rpx' },
			{ label: '事业', value: 50, height: '68rpx' },
			{ label: '学习', value: 70, height: '86rpx' },
			{ label: '人际', value: 30, height: '54rpx' }
		]
	}

	// 占卜功能宫格：后台配置数据，icon 为图片地址，无内置兜底项
	// 新设计的八个功能入口：按设计稿重排、换文案并改用 static/community 的插画图标；
	// 仍保留原后台配置对象与跳转路径，未匹配到的新增配置会按原顺序追加在后面。
	const COMMUNITY_FUNC_SKINS = [
		{ label: '星盘', icon: '/static/community/feature_xingpan_icon.png', aliases: ['星盘'] },
		{ label: '摇一摇', icon: '/static/community/Frame 1410113031.png', aliases: ['答案之书', '摇一摇'] },
		{ label: '生辰', icon: '/static/community/image-4 3.png', aliases: ['生辰'] },
		{ label: '合盘', icon: '/static/community/Frame 1410113031 (1).png', aliases: ['缘分合盘', '合盘'] },
		{ label: '星座', icon: '/static/community/Frame 1410113031 (2).png', aliases: ['星座'] },
		{ label: 'Mbti', icon: '/static/community/image-4 3 (1).png', aliases: ['i人e人', 'mbti'] },
		{ label: '紫薇', icon: '/static/community/image-4 3 (2).png', aliases: ['紫薇', '紫微'] },
		{ label: '智慧卡', icon: '/static/community/image-4 3 (3).png', aliases: ['智慧卡', '智能卡'] }
	]

	function normalizeFuncLabel(label) {
		return String(label || '').replace(/\s+/g, '').toLowerCase()
	}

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
				// tabs行吸附阈值(滚动距离)与吸顶状态：吸顶后背景切换为淡紫色与页头连成一体
				tabsStickyTop: 0,
				tabsStuck: false,
				list: [],
				loading: true,
				lastFetchAt: 0,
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
			// 估算固定页头高度(状态栏 + 状态栏占位20rpx + 胶囊条126rpx)，onReady再精确测量
			try {
				const sys = uni.getSystemInfoSync()
				this.headH = Number(sys.statusBarHeight || 0) + uni.upx2px(146)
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
		// 监听滚动：判断tabs行是否已吸附在页头下方（吸附后tabs背景切换为淡紫色与页头连成一体）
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
			displayFunctions() {
				const remaining = this.funcList.slice()
				const display = []
				COMMUNITY_FUNC_SKINS.forEach(skin => {
					const aliases = skin.aliases.map(normalizeFuncLabel)
					const index = remaining.findIndex(item => aliases.indexOf(normalizeFuncLabel(item && item.label)) !== -1)
					if (index === -1) return
					const raw = remaining.splice(index, 1)[0]
					display.push(Object.assign({}, raw, {
						label: skin.label,
						icon: skin.icon,
						sourceLabel: raw.label
					}))
				})
				remaining.forEach(raw => display.push(raw))
				return display
			},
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
				// 兼容未同步后台 jump_path 的环境：智慧卡入口直接进新页面
				if (item && item.label === '智慧卡') {
					uni.navigateTo({
						url: '/pages/community/wisdom-card'
					})
					return
				}
				// 兼容未同步后台 jump_path 的环境：星盘入口直接进本命盘页面
				if (item && item.label === '星盘') {
					uni.navigateTo({
						url: '/pages/community/astrology-chart'
					})
					return
				}
				// MBTI 入口：展示与 MbtiMotion 原型一致的动效首页与第 1 题
				if (item && (item.label === 'Mbti' || item.sourceLabel === 'i人e人')) {
					uni.navigateTo({
						url: '/pages/community/mbti'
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

	/* ------- 固定页头（状态栏+白色胶囊条） ------- */
	.head-fixed {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		z-index: 100;
		/* 淡紫底色，与下方 top-zone 渐变起点衔接，保证视觉连续 */
		background: #E9E5F6;
	}

	/* ------- 淡紫渐变头部区 ------- */
	.top-zone {
		position: relative;
		/* 淡紫从固定页头底部(#E9E5F6)继续覆盖功能卡片区后淡出，避免紫色区域过大 */
		background: linear-gradient(180deg, #E9E5F6 0%, rgba(245, 246, 248, 0) 100%) no-repeat;
		background-size: 100% 240rpx;
		padding-bottom: 24rpx;
	}

	.status-bar-placeholder {
		width: 100%;
		height: calc(var(--status-bar-height, 0px) + 20rpx);
	}

	.header {
		padding: 10rpx 30rpx 20rpx;
	}

	/* 白色胶囊条：快捷入口与搜索都收进同一个胶囊内 */
	.head-capsule {
		display: flex;
		align-items: center;
		gap: 16rpx;
		background: #fff;
		border-radius: 999rpx;
		padding: 12rpx 14rpx;
		box-shadow: 0 4rpx 16rpx rgba(90, 70, 150, 0.10);
	}

	.avatar-entry {
		display: flex;
		align-items: center;
		gap: 14rpx;
	}

	.entry-avatar {
		width: 64rpx;
		height: 64rpx;
		border-radius: 50%;
		border: 3rpx solid #fff;
		background: #f0f1f4;
	}

	.entry-avatar-sm {
		width: 54rpx;
		height: 54rpx;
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

	.entry-add {
		width: 50rpx;
		height: 50rpx;
		border-radius: 50%;
		background: #FF8E5E;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.entry-add-plus {
		font-size: 32rpx;
		line-height: 32rpx;
		font-weight: 700;
		color: #fff;
	}

	/* 渐变搜索胶囊：橙色到黑色，左搜索右加号 */
	.capsule-search {
		margin-left: auto;
		width: 172rpx;
		height: 72rpx;
		border-radius: 999rpx;
		background: linear-gradient(90deg, #FF8E5E 0%, #E4704A 42%, #141414 78%);
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 18rpx 0 20rpx;
		box-sizing: border-box;
		flex-shrink: 0;
	}

	.capsule-search-icon {
		width: 32rpx;
		height: 32rpx;
		background-image: url('/static/icon/search.svg');
		background-size: 100% 100%;
		background-repeat: no-repeat;
	}

	.capsule-plus {
		font-size: 38rpx;
		line-height: 38rpx;
		font-weight: 700;
		color: #fff;
	}

	/* ------- 功能卡片区 ------- */
	.zone-body {
		padding: 0 30rpx;
	}

	.mood-card {
		background: #fff;
		border-radius: 32rpx;
		padding: 24rpx 30rpx 24rpx;
		box-shadow: 0 6rpx 24rpx rgba(110, 90, 180, 0.10);
	}

	.mood-head {
		margin-bottom: 16rpx;
	}

	/* 签到胶囊：描边白底小徽标，与设计稿位置一致 */
	.checkin-pill {
		display: inline-flex;
		align-items: center;
		gap: 8rpx;
		border: 2rpx solid #E5E7EE;
		border-radius: 999rpx;
		padding: 8rpx 22rpx;
	}

	.checkin-icon {
		width: 26rpx;
		height: 28rpx;
		background-image: url('/static/community/signin.svg');
		background-size: 100% 100%;
		background-repeat: no-repeat;
	}

	.checkin-text {
		font-size: 24rpx;
		line-height: 1;
		font-weight: 800;
		color: #111;
	}

	.mood-title {
		display: block;
		margin-top: 14rpx;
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

	/* 吸顶后：背景切换为淡紫色，与固定页头连成一块连续的淡紫背景 */
	.tabs-row.stuck {
		background: #E9E5F6;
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

	/* ================= 新社区顶部：天空漫游 / 云朵黑猫 / 白色功能面板 ================= */

	.head-fixed {
		background: #f7f9fc;
	}

	.top-zone {
		background:
			radial-gradient(ellipse at 50% 20%, rgba(200, 229, 253, 0.72) 0%, rgba(234, 245, 253, 0.35) 48%, rgba(245, 246, 249, 0) 75%),
			linear-gradient(180deg, #f2f8fd 0%, #dceefc 290rpx, #f0f7fd 660rpx, #f5f6f8 820rpx);
		background-size: 100% 820rpx;
		background-position: top center;
		background-repeat: no-repeat;
		padding-bottom: 22rpx;
	}

	.header {
		padding: 10rpx 30rpx 22rpx;
	}

	.head-capsule {
		gap: 12rpx;
		padding: 11rpx 14rpx;
		border-radius: 999rpx;
		background: #fff;
		box-shadow: 0 10rpx 26rpx rgba(64, 86, 120, 0.11);
	}

	.avatar-entry {
		gap: 12rpx;
	}

	.entry-avatar {
		width: 82rpx;
		height: 82rpx;
		box-sizing: border-box;
		border: 4rpx solid #25252d;
		background: #f2f3f6;
	}

	.entry-avatar-sm {
		width: 64rpx;
		height: 64rpx;
		border: 2rpx solid #fff;
		box-shadow: 0 3rpx 8rpx rgba(33, 42, 60, 0.12);
	}

	.entry-name {
		font-size: 31rpx;
		font-weight: 600;
		letter-spacing: 0.5rpx;
		color: #17171f;
	}

	.caret-down {
		width: 14rpx;
		height: 14rpx;
		border-left: 3rpx solid #1c1c24;
		border-bottom: 3rpx solid #1c1c24;
	}

	.entry-add {
		width: 56rpx;
		height: 56rpx;
		box-sizing: border-box;
		background: radial-gradient(circle at 35% 26%, #e8edf3 0%, #b7c2ce 48%, #8e9baa 100%);
		box-shadow: inset 0 4rpx 8rpx rgba(255, 255, 255, 0.8), 0 5rpx 10rpx rgba(74, 88, 110, 0.18);
	}

	.entry-add-plus {
		font-size: 34rpx;
		line-height: 34rpx;
		font-weight: 500;
		color: #727f8d;
	}

	.capsule-search {
		position: relative;
		width: 172rpx;
		height: 78rpx;
		margin-left: auto;
		padding: 0;
		border-radius: 0;
		background: transparent;
		display: block;
		flex-shrink: 0;
	}

	.capsule-search::before {
		content: '';
		position: absolute;
		right: 10rpx;
		top: 9rpx;
		width: 138rpx;
		height: 60rpx;
		border-radius: 999rpx;
		background: linear-gradient(180deg, #262a32 0%, #14161b 55%, #2f333c 100%);
	}

	.capsule-search::after {
		content: '';
		position: absolute;
		left: 0;
		top: 0;
		z-index: 1;
		width: 78rpx;
		height: 78rpx;
		border-radius: 50%;
		background: radial-gradient(circle at 35% 26%, #eef2f6 0%, #bcc7d2 48%, #8f9dac 100%);
		box-shadow: inset 0 4rpx 9rpx rgba(255, 255, 255, 0.8), inset 0 -4rpx 8rpx rgba(110, 125, 145, 0.22), 0 5rpx 10rpx rgba(60, 73, 92, 0.18);
	}

	.capsule-search-icon {
		position: absolute;
		left: 22rpx;
		top: 22rpx;
		z-index: 2;
		width: 34rpx;
		height: 34rpx;
		box-sizing: border-box;
		border-radius: 50%;
		border: 4rpx solid #7c8997;
		background-image: none;
		background-color: transparent;
		box-shadow: none;
	}

	.capsule-search-icon::after {
		content: '';
		position: absolute;
		right: -11rpx;
		bottom: -4rpx;
		width: 15rpx;
		height: 4rpx;
		border-radius: 2rpx;
		background: #7c8997;
		transform: rotate(45deg);
	}

	.capsule-plus {
		position: absolute;
		right: 0;
		top: 0;
		z-index: 2;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 78rpx;
		height: 78rpx;
		border-radius: 50%;
		background: radial-gradient(circle at 35% 26%, #ffe55f 0%, #ffd214 48%, #e8a900 100%);
		box-shadow: inset 0 4rpx 9rpx rgba(255, 255, 255, 0.72), inset 0 -5rpx 8rpx rgba(189, 125, 0, 0.28), 0 6rpx 12rpx rgba(131, 92, 8, 0.2);
		font-size: 38rpx;
		line-height: 1;
		font-weight: 500;
		color: #bb8400;
	}

	/* 今日心情：天空 + 云朵 + 玻璃试管条 */
	.mood-card {
		position: relative;
		min-height: 536rpx;
		padding: 26rpx 28rpx 30rpx;
		box-sizing: border-box;
		overflow: hidden;
		border-radius: 36rpx;
		background:
			radial-gradient(190rpx 70rpx at 90% 68%, rgba(255, 255, 255, 0.85) 0%, rgba(255, 255, 255, 0.42) 52%, rgba(255, 255, 255, 0) 100%),
			radial-gradient(230rpx 96rpx at 58% 96%, rgba(255, 255, 255, 0.76) 0%, rgba(255, 255, 255, 0.35) 55%, rgba(255, 255, 255, 0) 100%),
			radial-gradient(240rpx 88rpx at 98% 34%, rgba(255, 255, 255, 0.77) 0%, rgba(255, 255, 255, 0.25) 57%, rgba(255, 255, 255, 0) 100%),
			linear-gradient(180deg, #68afe2 0%, #84c0ed 34%, #aed7f4 65%, #d9ecfa 100%);
		box-shadow: 0 16rpx 36rpx rgba(65, 123, 180, 0.2);
	}

	.mood-card::before {
		content: '';
		position: absolute;
		right: -120rpx;
		bottom: 60rpx;
		width: 460rpx;
		height: 210rpx;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.45);
		box-shadow: -180rpx 48rpx 0 -10rpx rgba(255, 255, 255, 0.31), -410rpx 84rpx 0 -30rpx rgba(255, 255, 255, 0.36);
		pointer-events: none;
		z-index: 0;
	}

	.mood-head {
		position: relative;
		z-index: 3;
		margin-bottom: 0;
	}

	.checkin-pill {
		border: 2rpx solid rgba(255, 255, 255, 0.55);
		background: rgba(255, 255, 255, 0.09);
		padding: 7rpx 19rpx;
	}

	.checkin-icon {
		filter: brightness(0) invert(1);
		opacity: 0.92;
	}

	.checkin-text {
		font-weight: 500;
		color: #fff;
		text-shadow: 0 1rpx 6rpx rgba(28, 88, 139, 0.25);
	}

	.mood-title {
		margin-top: 13rpx;
		font-size: 30rpx;
		font-weight: 500;
		color: #fff;
		letter-spacing: 1rpx;
		text-shadow: 0 1rpx 7rpx rgba(28, 88, 139, 0.3);
	}

	.mood-cat {
		position: absolute;
		left: -12rpx;
		bottom: -10rpx;
		z-index: 2;
		width: 236rpx;
		height: 208rpx;
		pointer-events: none;
		filter: drop-shadow(0 12rpx 14rpx rgba(16, 29, 61, 0.25));
	}

	.mood-main {
		display: block;
	}

	.mood-bars {
		position: absolute;
		top: 31rpx;
		right: 28rpx;
		z-index: 3;
		display: flex;
		align-items: flex-end;
		gap: 15rpx;
	}

	.mood-bar-item {
		gap: 5rpx;
	}

	.bar-track {
		width: 29rpx;
		height: 130rpx;
		padding: 3rpx;
		box-sizing: border-box;
		border: 2rpx solid rgba(255, 255, 255, 0.7);
		border-radius: 999rpx;
		background: linear-gradient(90deg, rgba(255, 255, 255, 0.22), rgba(255, 255, 255, 0.55), rgba(255, 255, 255, 0.26));
		box-shadow: inset 0 3rpx 10rpx rgba(255, 255, 255, 0.45), 0 5rpx 12rpx rgba(37, 100, 157, 0.13);
	}

	.bar-fill {
		position: relative;
		border-radius: 999rpx;
		box-shadow: inset 0 0 10rpx rgba(255, 255, 255, 0.6);
	}

	.bar-fill::after {
		content: 'ϟ';
		position: absolute;
		left: 50%;
		top: 41%;
		transform: translate(-50%, -50%);
		font-size: 22rpx;
		font-weight: 700;
		line-height: 1;
		color: rgba(255, 255, 255, 0.95);
		text-shadow: 0 0 7rpx rgba(255, 255, 255, 0.7);
	}

	.bar-num {
		font-size: 25rpx;
		font-weight: 600;
		color: #fff;
	}

	.bar-label {
		font-size: 20rpx;
		color: rgba(255, 255, 255, 0.9);
	}

	.mood-score-wrap {
		position: absolute;
		right: 40rpx;
		bottom: 99rpx;
		z-index: 3;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 0;
	}

	.mood-score-row {
		align-items: center;
		justify-content: center;
	}

	.score-num {
		font-size: 96rpx;
		font-weight: 800;
		color: #fff;
		text-shadow: 0 3rpx 14rpx rgba(33, 97, 151, 0.22);
	}

	.score-unit {
		margin-left: 4rpx;
		font-size: 27rpx;
		font-weight: 500;
		color: #fff;
	}

	.mood-face-wrap {
		margin-left: 16rpx;
	}

	.mood-face,
	.mood-spark {
		filter: brightness(0) invert(1);
		opacity: 0.94;
	}

	.score-underline {
		margin-top: -2rpx;
	}

	.mood-divider {
		display: none;
	}

	.mood-footer {
		position: absolute;
		left: 34%;
		right: 26rpx;
		bottom: 22rpx;
		z-index: 3;
		align-items: flex-end;
		justify-content: flex-start;
	}

	.mood-tip {
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		white-space: normal;
		overflow: hidden;
		text-overflow: ellipsis;
		font-size: 21rpx;
		line-height: 1.55;
		font-weight: 400;
		color: rgba(255, 255, 255, 0.94);
		text-shadow: 0 1rpx 5rpx rgba(33, 97, 151, 0.22);
	}

	.mood-arrow {
		margin-left: 8rpx;
		font-size: 26rpx;
		color: rgba(255, 255, 255, 0.92);
	}

	/* 八宫格：覆盖在天空上的白色磨砂面板 */
	.func-grid {
		position: relative;
		z-index: 4;
		margin-top: -8rpx;
		padding: 28rpx 10rpx 8rpx;
		border-radius: 32rpx 32rpx 0 0;
		background: rgba(255, 255, 255, 0.93);
		box-shadow: 0 12rpx 36rpx rgba(88, 132, 178, 0.1);
		backdrop-filter: blur(18rpx);
	}

	.grid-item {
		margin-bottom: 26rpx;
	}

	.grid-icon {
		width: 94rpx;
		height: 94rpx;
		border-radius: 0;
		background-color: transparent;
		overflow: visible;
	}

	.grid-icon-art {
		display: block;
		filter: drop-shadow(0 9rpx 12rpx rgba(56, 70, 112, 0.16));
	}

	.grid-label {
		margin-top: 8rpx;
		font-size: 24rpx;
		font-weight: 500;
		line-height: 1.35;
		color: #20212a;
	}

	/* 下方信息流导航保持轻量白底，不再使用深色胶囊按钮 */
	.tabs-row {
		padding: 16rpx 30rpx 22rpx;
		background: #f5f6f8;
	}

	.tabs-row.stuck {
		background: #f7f8fc;
		box-shadow: 0 6rpx 18rpx rgba(58, 67, 96, 0.05);
	}

	.tabs {
		gap: 36rpx;
	}

	.tab-item {
		font-size: 31rpx;
		color: #9999a3;
	}

	.tab-item.active {
		color: #16161c;
	}

	.publish-entry {
		gap: 4rpx;
		padding: 10rpx 0 10rpx 14rpx;
		border-radius: 0;
		background: transparent;
	}

	.publish-plus {
		font-size: 31rpx;
		font-weight: 600;
		color: #1c1c23;
	}

	.publish-text {
		font-size: 25rpx;
		font-weight: 600;
		color: #1c1c23;
	}

	/* 顶部快捷入口的三个圆形按钮：使用 static/community 下提供的切图，不再用 CSS 绘制 */
	.entry-add {
		background: transparent;
		box-shadow: none;
		overflow: visible;
	}

	.entry-add-img {
		display: block;
		width: 100%;
		height: 100%;
	}

	.capsule-search::after {
		display: none;
	}

	.capsule-search-icon {
		left: 0;
		top: 0;
		width: 78rpx;
		height: 78rpx;
		border: 0;
		border-radius: 0;
		background: transparent;
		box-shadow: none;
		display: block;
	}

	.capsule-search-icon::after {
		display: none;
	}

	.capsule-plus {
		display: block;
		width: 78rpx;
		height: 78rpx;
		border-radius: 0;
		background: transparent;
		box-shadow: none;
		font-size: 0;
		color: transparent;
	}

</style>
