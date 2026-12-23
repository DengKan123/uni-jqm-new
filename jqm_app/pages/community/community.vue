<template>
	<view class="page" :class="{ stuck: tabsStuck }" :style="pageStyle">
		<!-- 未成年人保护模式锁定遮罩(超时/接口423时弹出) -->
		<minor-mode-lock />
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

		<!-- 头部区：心情大卡片（顶部为固定页头预留占位）
		     参考稿动效：上滑时本区域钉在原位不随页面滚动，由上滑的白色面板覆盖，同时渐隐 -->
		<view class="top-zone" :style="[{ paddingTop: headH + 'px' }, { opacity: topFade, visibility: topFade <= 0 ? 'hidden' : 'visible' }]">
			<view class="zone-body">
				<!-- 今日心情大卡片：天空背景 + 能量管 + 吉祥物 + 分数 + 引导语 + 毛玻璃功能面板 -->
				<view class="mood-card">
					<!-- 天空背景图容器：素材待补 -->
					<view class="mood-bg"></view>
					<view class="mood-stage" hover-class="hover-dim" @click="onMoodCard">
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
								<view class="mood-face"></view>
							</view>
							<view class="score-underline"></view>
						</view>
						<view class="mood-tip">
							<view class="mood-tip-text">{{ mood.tip }}</view>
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
				     高度按图片实际宽高比动态计算，图片等比完整展示无白边；
				     当前按设计图隐藏（showBanner=false），代码保留后续可恢复 -->
				<view v-if="showBanner && configLoading" class="banner-skeleton skeleton"></view>
				<swiper v-else-if="showBanner && banners.length" class="banner-swiper" :circular="banners.length > 1"
					:autoplay="banners.length > 1" :interval="4000" :duration="500"
					:current="bannerCurrent" :style="{ height: bannerHeight + 'rpx' }"
					@change="onBannerChange">
					<swiper-item v-for="item in banners" :key="item.id" @click="onBannerClick(item)">
						<image class="banner-img" :src="imgSrc(item.imageUrl)" mode="widthFix"></image>
					</swiper-item>
				</swiper>
				<view v-if="showBanner && banners.length > 1" class="banner-dots">
					<view class="banner-dot" v-for="(item, index) in banners" :key="index"
						:class="{ active: index === bannerCurrent }"></view>
				</view>
			</view>
		</view>
	</view>

	<!-- 下半部分：白色圆角面板（凹口+把手背景），tabs 与信息流都在面板上 -->
	<view class="sheet">
			<!-- 面板顶部形状层（圆角+凹口+把手）：上滑临近吸顶时淡出，模拟参考稿凹口压平合并 -->
			<view class="sheet-cap" :style="{ opacity: capFade }"></view>
			<!-- 吸顶频道栏：上滑后停靠在固定页头下方，信息流从其下方继续滚动 -->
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

			<!-- 信息流固定面板：吸顶后容器钉在屏幕上不再移动，只有内部内容滚动（参考稿 pinned 面板行为） -->
			<view class="feed-region" :style="{ minHeight: feedRegionH ? feedRegionH + 'px' : 'auto' }">
				<view class="feed-viewport"
					:style="{ top: feedLine ? feedLine + 'px' : 'auto', height: feedViewportH ? feedViewportH + 'px' : 'auto' }">
					<view class="feed-inner" :style="{ transform: 'translate3d(0,' + -feedOffset + 'px,0)' }">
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
						<view v-else class="card-list" :key="activeTab">
							<view class="card-col" v-for="(col, colIndex) in columns" :key="colIndex">
								<community-card v-for="item in col" :key="item.id" :item="item" @click="onCardClick(item)"
									@like="onLike(item)"></community-card>
							</view>
						</view>
					</view>
				</view>
			</view>
		</view>

		<custom-tabbar :current="globalTab" @change="onTabChange"></custom-tabbar>
	</view>
</template>
<script>
	import customTabbar from '@/pages/component/below-menu.vue'
	import communityCard from '@/pages/component/community-card.vue'
	import minorModeLock from '@/pages/component/minor-mode-lock.vue'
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

	// 参考稿动效的平滑插值：ease = t*t*(3-2t)，p 为面板上滑进度(0~1)
	function phase(p, start, end) {
		let t = (p - start) / (end - start)
		t = Math.max(0, Math.min(1, t))
		return t * t * (3 - 2 * t)
	}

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

	// 占卜功能宫格：后台无配置时回退设计稿 8 项（保留远端兜底能力）
	const FUNC_PLACEHOLDERS = [
		{ id: 'ph-xingpan', label: '星盘', icon: '', jumpPath: '' },
		{ id: 'ph-yaoyiyao', label: '摇一摇', icon: '', jumpPath: '' },
		{ id: 'ph-shengchen', label: '生辰', icon: '', jumpPath: '' },
		{ id: 'ph-hepan', label: '合盘', icon: '', jumpPath: '' },
		{ id: 'ph-xingzuo', label: '星座', icon: '', jumpPath: '' },
		{ id: 'ph-mbti', label: 'Mbti', icon: '', jumpPath: '' },
		{ id: 'ph-ziwei', label: '紫薇', icon: '', jumpPath: '' },
		{ id: 'ph-zhihuika', label: '智慧卡', icon: '', jumpPath: '' }
	]

	// 新设计的八个功能入口：按设计稿重排、换文案并改用 static/community 的插画图标；
	// 后台有配置时优先使用其跳转路径；未匹配到的新增配置会按原顺序追加在后面。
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
			communityCard,
			minorModeLock
		},
		data() {
			return {
				globalTab: 1,
				activeTab: 1,
				// 固定页头高度(px)：onLoad先估算，onReady后精确测量，用于top-zone顶部占位
				headH: 0,
				// 频道栏吸顶状态：滚动超过阈值后为 true，用于切换白底/阴影与页头底色
				tabsStuck: false,
				// 参考稿动效：首屏内容渐隐与凹口淡出不透明度（按 0.05 步进量化，减少滚动重渲染）
				topFade: 1,
				capFade: 1,
				// 吸顶卡淡入进度：与凹口淡出交叉（cap 淡出同时白卡淡入），由 CSS 变量 --dock-fade 下发
				dockFade: 0,
				// 频道栏吸顶滚动阈值：onReady 实测 tabs-row 文档位置减去页头高度，实测前为 null 不生效
				stickThreshold: null,
				// 吸顶后信息流固定面板：灰缝、钉住顶边/视口高、内容位移(px)
				feedGap: 0,
				feedTopDoc: 0,
				feedLine: 0,
				feedViewportH: 0,
				feedRegionH: 0,
				feedInnerH: 0,
				feedOffset: 0,
				list: [],
				loading: true,
				lastFetchAt: 0,
				mood: MOOD_DATA,
				// 后台配置的功能宫格与加载状态(骨架屏展示期间为true)
				funcList: [],
				configLoading: true,
				// Banner 轮播展示开关：按设计图隐藏，代码与后台配置保留，后续改回 true 即可恢复
				showBanner: false,
				// 后台配置的Banner列表、当前轮播下标与各图对应高度(rpx)
				banners: [],
				bannerCurrent: 0,
				bannerHeights: [],
				// 图片素材本地缓存映射(远程URL -> 本地已保存文件路径)
				imgFileMap: {}
			}
		},
		onLoad() {
			// 估算固定页头高度(状态栏 + 状态栏占位20rpx + 胶囊条上下内边距24rpx + 胶囊条108rpx)，onReady再精确测量
			try {
				const sys = uni.getSystemInfoSync()
				this.headH = Number(sys.statusBarHeight || 0) + uni.upx2px(152)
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
			// 精确测量固定页头高度与频道栏吸顶阈值，修正估算值（top-zone占位与tabs吸顶依赖它们）
			this.$nextTick(() => {
				uni.createSelectorQuery().in(this).select('.head-fixed').boundingClientRect(headRect => {
					uni.createSelectorQuery().in(this).select('.tabs-row').boundingClientRect(tabRect => {
						if (headRect && headRect.height) {
							this.headH = headRect.height
						}
						if (tabRect) {
							// rect.top 为视口相对位置，叠加当前滚动量换算为文档位置
							const scroll = this._pageScrollTop || 0
							this.stickThreshold = Math.max(0, tabRect.top + scroll - this.headH)
							// 吸顶卡底边与信息流圆角面板顶边保留 44rpx 固定灰缝
							this.feedGap = uni.upx2px(44)
							this.feedLine = this.headH + tabRect.height + this.feedGap
							try {
								const winH = uni.getSystemInfoSync().windowHeight
								this.feedViewportH = winH - this.feedLine
							} catch (e) {}
							uni.createSelectorQuery().in(this).select('.feed-region').boundingClientRect(regionRect => {
								if (regionRect) this.feedTopDoc = regionRect.top + scroll
							}).exec()
							uni.createSelectorQuery().in(this).select('.feed-inner').boundingClientRect(innerRect => {
								if (innerRect) {
									this.feedInnerH = innerRect.height
									// 内容高度 + 灰缝：保证面板钉住到内容滚完才释放（与滚动时公式一致）
									this.feedRegionH = Math.max(this.feedInnerH + this.feedGap, this.feedViewportH)
								}
							}).exec()
						}
					}).exec()
				}).exec()
			})
		},
		onPageScroll(e) {
			// 记录滚动量供吸顶阈值换算使用；驱动参考稿同款动效相位：
			// 心情卡渐隐 phase(p,0.58,0.959)，透明度量化到 0.05 步进
			this._pageScrollTop = e.scrollTop
			if (this.stickThreshold == null) return
			const s = e.scrollTop
			const p = Math.min(1, s / this.stickThreshold)
			let stuck = s >= this.stickThreshold
			let feedOffset = 0
			// H5 读实时布局：吸顶后信息流面板钉在屏幕上（顶边固定在吸顶卡下方灰缝处），
			// 只有面板内部内容随滚动上移，容器与圆角顶边恒定不动
			if (typeof document !== 'undefined') {
				const headEl = document.querySelector('.head-fixed')
				const tabsEl = document.querySelector('.tabs-row')
				const regionEl = document.querySelector('.feed-region')
				const innerEl = document.querySelector('.feed-inner')
				if (headEl && tabsEl && regionEl && innerEl) {
					const gap = this.feedGap || uni.upx2px(44)
					const headBottom = headEl.getBoundingClientRect().bottom
					const tabsH = tabsEl.getBoundingClientRect().height
					// 面板钉住顶边 = 吸顶卡底边 + 固定灰缝
					const line = headBottom + tabsH + gap
					if (Math.abs(line - this.feedLine) > 0.5) this.feedLine = line
					const winH = window.innerHeight
					const viewportH = winH - line
					if (Math.abs(viewportH - this.feedViewportH) > 0.5) this.feedViewportH = viewportH
					const innerH = innerEl.getBoundingClientRect().height
					// region 高度 = 内容高度 + 灰缝：保证面板钉住到内容滚完才释放（与页面总滚动量精确对齐）
					const regionH = Math.max(innerH + gap, viewportH)
					if (Math.abs(regionH - this.feedRegionH) > 0.5) this.feedRegionH = regionH
					// 面板开始钉住的滚动量 = 面板文档顶 - 钉住顶边（region 随文档流滚动，取其文档位置稳定）
					const stickS = regionEl.getBoundingClientRect().top + s - line
					// 位移上限多留一个灰缝：滚到页底时面板仍钉住，内容底留出 tabbar 白色空间
					feedOffset = Math.min(Math.max(s - stickS, 0), Math.max(0, innerH - (winH - line) + gap))
					stuck = tabsEl.getBoundingClientRect().top <= headBottom + 1
				}
			} else if (this.feedTopDoc && this.feedLine) {
				// 非 H5：用 onReady 实测几何近似计算钉住位移
				try {
					const winH = uni.getSystemInfoSync().windowHeight
					const innerH = this.feedInnerH || winH - this.feedLine
					const gap = this.feedGap || uni.upx2px(44)
					feedOffset = Math.min(Math.max(s - (this.feedTopDoc - this.feedLine), 0), Math.max(0, innerH - (winH - this.feedLine) + gap))
				} catch (e) {}
			}
			const topFade = Math.round((1 - phase(p, 0.58, 0.959)) * 20) / 20
			// 形态切换统一在吸顶瞬间触发（凹口淡出 / 白卡 / 页头卡），渐变由 CSS transition 完成
			const dockFade = stuck ? 1 : 0
			const capFade = stuck ? 0 : 1
			if (topFade !== this.topFade) this.topFade = topFade
			if (capFade !== this.capFade) this.capFade = capFade
			if (dockFade !== this.dockFade) this.dockFade = dockFade
			if (Math.abs(feedOffset - this.feedOffset) > 0.5) this.feedOffset = feedOffset
			if (stuck !== this.tabsStuck) this.tabsStuck = stuck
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
			pageStyle() {
				return `--dock-fade:${this.dockFade}`
			},
			displayFunctions() {
				const remaining = (this.funcList.length ? this.funcList : FUNC_PLACEHOLDERS).slice()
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
			// 宫格展示数据：后台有配置用后台的，无配置回退设计稿 8 项占位容器
			displayFuncs() {
				return this.funcList.length ? this.funcList : FUNC_PLACEHOLDERS
			},
			// 当前Banner容器高度(rpx)，按当前图片宽高比取值，未加载完成回退160
			bannerHeight() {
				return this.bannerHeights[this.bannerCurrent] || 160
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
					this.navigateToPath(item.jumpPath)
				}
			},
			// 统一页面跳转：路径规范化 + 失败提示。navigateTo 失败默认无任何表现（点击无反应），
			// 这里补 fail 回调弹 toast 并打印错误，便于定位路径配置或基座未编译等问题
			navigateToPath(url) {
				let path = (url || '').trim()
				if (!path) return false
				// 内部路由缺开头的 / 时补齐（后台配置漏写斜杠也能跳转）
				if (!/^https?:\/\//i.test(path) && path.charAt(0) !== '/') {
					path = '/' + path
				}
				uni.navigateTo({
					url: path,
					fail: err => {
						console.error('页面跳转失败:', path, err)
						uni.showToast({
							title: (err && err.errMsg) || '页面打开失败',
							icon: 'none'
						})
					}
				})
				return true
			},
			onFuncClick(item) {
				// 后台配置了跳转路径则直接跳转，否则占位提示
				if (item && item.jumpPath && this.navigateToPath(item.jumpPath)) {
					return
				}
				// 兼容未同步后台 jump_path 的环境：智慧卡入口直接进新页面
				if (item && (item.label || '').trim() === '智慧卡') {
					this.navigateToPath('/pages/community/wisdom-card')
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
				// 兼容未同步后台 jump_path 的环境：星座入口直接进星座解读页
				if (item && item.label === '星座') {
					uni.navigateTo({
						url: '/pages/community/constellation'
					})
					return
				}
				uni.showToast({
					title: (item && item.label ? item.label : '该') + '功能开发中',
					icon: 'none'
				})
			},
			gridIconStyle(item) {
				// 图标切图(本地缓存文件优先)，缩放方式由 .grid-icon 样式控制
				if (!item.icon) return ''
				return 'background-image:url(' + this.imgSrc(item.icon) + ');'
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
		/* #ifndef H5 */
		/* H5 端底部留白改由 .feed-inner 承担：页底留白若垫在钉住面板之后，
		   内容滚完后页面仍有多余滚动量，会把已钉住的面板整体带走 */
		padding-bottom: calc(170rpx + env(safe-area-inset-bottom));
		/* #endif */
	}

	/* ------- 固定页头（状态栏+白色胶囊条） ------- */
	.head-fixed {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		z-index: 100;
		background: transparent;
	}

	/* ------- 头部区 ------- */
	.top-zone {
		/* 参考稿动效：上滑时首屏内容钉在原位，由上滑的白色面板覆盖，不透明度由滚动进度驱动 */
		position: sticky;
		top: 0;
		z-index: 0;
		padding-bottom: 24rpx;
	}

	.status-bar-placeholder {
		width: 100%;
		height: calc(var(--status-bar-height, 0px) + 20rpx);
	}

	.header {
		padding: 12rpx 30rpx;
	}

	/* 白色胶囊条：快捷入口与搜索都收进同一个胶囊内 */
	.head-capsule {
		display: flex;
		align-items: center;
		height: 108rpx;
		box-sizing: border-box;
		padding: 0 20rpx 0 26rpx;
		background: #fff;
		border-radius: 999rpx;
	}

	.avatar-entry {
		display: flex;
		align-items: center;
		gap: 16rpx;
	}

	/* 头像：白色描边环 + 细黑外圈 */
	.entry-avatar {
		width: 80rpx;
		height: 80rpx;
		box-sizing: border-box;
		border-radius: 50%;
		border: 6rpx solid #fff;
		box-shadow: 0 0 0 2rpx #111;
		background: #f0f1f4;
	}

	.entry-avatar-sm {
		width: 52rpx;
		height: 52rpx;
		border: none;
		box-shadow: none;
	}

	.entry-avatar-btn {
		margin-left: 20rpx;
		flex-shrink: 0;
	}

	.entry-name-wrap {
		display: flex;
		align-items: center;
		gap: 12rpx;
	}

	.entry-name {
		font-size: 26rpx;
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
		width: 52rpx;
		height: 52rpx;
		margin-left: 16rpx;
		border-radius: 50%;
		background: #FF9C73;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	/* 黑色加号：横竖两条短杠拼成 */
	.entry-add-plus {
		position: relative;
		width: 20rpx;
		height: 20rpx;
	}

	.entry-add-plus::before,
	.entry-add-plus::after {
		content: '';
		position: absolute;
		left: 50%;
		top: 50%;
		background: #111;
		border-radius: 2rpx;
	}

	.entry-add-plus::before {
		width: 20rpx;
		height: 4rpx;
		margin: -2rpx 0 0 -10rpx;
	}

	.entry-add-plus::after {
		width: 4rpx;
		height: 20rpx;
		margin: -10rpx 0 0 -2rpx;
	}

	/* 渐变搜索胶囊：橙黑两圆以收腰相连，左搜索右圈加号 */
	.capsule-search {
		position: relative;
		margin-left: auto;
		width: 176rpx;
		height: 86rpx;
		flex-shrink: 0;
		background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 205 100'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='0'%3E%3Cstop offset='.33' stop-color='%23FF9C73'/%3E%3Cstop offset='.66' stop-color='%23050505'/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath fill='url(%23g)' d='M82.6 12C96 24 109 24 122.4 12A50 50 0 1 1 122.4 88C109 76 96 76 82.6 88A50 50 0 1 1 82.6 12Z'/%3E%3C/svg%3E") center / 100% 100% no-repeat;
	}

	.capsule-search-icon {
		position: absolute;
		left: 28rpx;
		top: 50%;
		width: 30rpx;
		height: 30rpx;
		margin-top: -15rpx;
		background-image: url('/static/icon/search.svg');
		background-size: 100% 100%;
		background-repeat: no-repeat;
		/* 白色图标压黑 */
		filter: brightness(0);
	}

	.capsule-plus {
		position: absolute;
		left: 118rpx;
		top: 50%;
		width: 31rpx;
		height: 31rpx;
		margin-top: -15.5rpx;
		box-sizing: border-box;
		border: 3rpx solid #fff;
		border-radius: 50%;
	}

	.capsule-plus::before,
	.capsule-plus::after {
		content: '';
		position: absolute;
		left: 50%;
		top: 50%;
		background: #fff;
	}

	.capsule-plus::before {
		width: 14rpx;
		height: 3rpx;
		margin: -1.5rpx 0 0 -7rpx;
	}

	.capsule-plus::after {
		width: 3rpx;
		height: 14rpx;
		margin: -7rpx 0 0 -1.5rpx;
	}

	/* ------- 心情大卡片 ------- */
	.zone-body {
		padding: 0 30rpx;
	}

	.mood-card {
		position: relative;
		/* 纵向flex：面板底部外边距留在卡片内，背景图能铺满卡片底部留白 */
		display: flex;
		flex-direction: column;
	}

	/* 天空背景图 */
	.mood-bg {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		border-radius: 32rpx;
		overflow: hidden;
		background: url('/static/community/background.svg') center / cover no-repeat;
	}

	/* 舞台区：签到、标题、能量管、吉祥物、分数、引导语按设计稿定位 */
	.mood-stage {
		position: relative;
		height: 524rpx;
	}

	/* 签到胶囊：白色描边半透明小徽标 */
	.checkin-pill {
		position: absolute;
		left: 42rpx;
		top: 39rpx;
		height: 40rpx;
		box-sizing: border-box;
		padding: 0 11rpx;
		display: flex;
		align-items: center;
		gap: 8rpx;
		border: 2rpx solid rgba(255, 255, 255, 0.95);
		border-radius: 999rpx;
		background: rgba(255, 255, 255, 0.14);
	}

	.checkin-icon {
		width: 18rpx;
		height: 20rpx;
		background-image: url('/static/community/signin.svg');
		background-size: 100% 100%;
		background-repeat: no-repeat;
		/* 黑色图标转白 */
		filter: brightness(0) invert(1);
	}

	.checkin-text {
		font-size: 20rpx;
		line-height: 1;
		font-weight: 600;
		color: #fff;
	}

	.mood-title {
		position: absolute;
		left: 42rpx;
		top: 104rpx;
		font-size: 26rpx;
		line-height: 1;
		font-weight: 700;
		color: #fff;
	}

	/* 五维能量管 */
	.mood-bars {
		position: absolute;
		right: 60rpx;
		top: 52rpx;
		display: flex;
		align-items: flex-start;
		gap: 35rpx;
	}

	.mood-bar-item {
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	/* 玻璃管容器 */
	.bar-track {
		width: 39rpx;
		height: 146rpx;
		box-sizing: border-box;
		border: 2rpx solid rgba(255, 255, 255, 0.85);
		border-radius: 10rpx;
		background: rgba(255, 255, 255, 0.25);
		display: flex;
		align-items: flex-end;
		overflow: hidden;
	}

	.bar-fill {
		position: relative;
		width: 100%;
	}

	/* 闪电图标容器：素材待补 */
	.bar-bolt {
		position: absolute;
		left: 50%;
		top: 50%;
		width: 14rpx;
		height: 26rpx;
		margin: -13rpx 0 0 -7rpx;
		box-sizing: border-box;
		border: 1rpx dashed rgba(255, 255, 255, 0.9);
		border-radius: 4rpx;
	}

	.bar-color-0 {
		background: linear-gradient(180deg, #FAA1C5 0%, #D44D83 60%, #C6316F 100%);
	}

	.bar-color-1 {
		background: linear-gradient(180deg, #FFAA6D 0%, #DF7650 60%, #C64A27 100%);
	}

	.bar-color-2 {
		background: linear-gradient(180deg, #6FC0EE 0%, #117FB6 60%, #096399 100%);
	}

	.bar-color-3 {
		background: linear-gradient(180deg, #70E9DA 0%, #0EA09B 60%, #339193 100%);
	}

	.bar-color-4 {
		background: linear-gradient(180deg, #A386C5 0%, #805CAC 60%, #7755A3 100%);
	}

	.bar-num {
		margin-top: 7rpx;
		font-size: 30rpx;
		line-height: 1;
		font-weight: 700;
		color: #fff;
	}

	.bar-label {
		margin-top: 4rpx;
		font-size: 22rpx;
		line-height: 1;
		color: #fff;
	}

	/* 吉祥物 IP 形象（挥手动画 GIF，900x900 透明底，猫占高约94%） */
	.mood-mascot {
		position: absolute;
		left: -120rpx;
		top: 144rpx;
		width: 487rpx;
		height: 487rpx;
		background: url('/static/community/ip_shake_hands.gif') center / contain no-repeat;
	}

	/* 分数：93分 + 笑脸 + 黄色笔刷下划线 */
	.mood-score-wrap {
		position: absolute;
		right: 93rpx;
		top: 335rpx;
	}

	.mood-score-row {
		display: flex;
		align-items: flex-start;
	}

	.mood-score {
		display: flex;
		align-items: baseline;
	}

	.score-num {
		font-size: 80rpx;
		line-height: 1;
		font-weight: 900;
		color: #fff;
	}

	.score-unit {
		font-size: 26rpx;
		font-weight: 700;
		color: #fff;
		margin-left: 8rpx;
	}

	.mood-face {
		width: 44rpx;
		height: 33rpx;
		margin: 6rpx 0 0 14rpx;
		background-image: url('/static/community/smile.svg');
		background-size: 100% 100%;
		background-repeat: no-repeat;
		/* 黑色图标转白 */
		filter: brightness(0) invert(1);
	}

	.score-underline {
		width: 150rpx;
		height: 36rpx;
		margin: -10rpx 0 0 -12rpx;
		background-image: url('/static/community/sign_background.svg');
		background-size: 100% 100%;
		background-repeat: no-repeat;
	}

	/* 引导语：两行截断 */
	.mood-tip {
		position: absolute;
		left: 250rpx;
		right: 60rpx;
		top: 449rpx;
		display: flex;
		align-items: center;
	}

	.mood-tip-text {
		flex: 1;
		min-width: 0;
		font-size: 20rpx;
		line-height: 30rpx;
		color: #fff;
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		overflow: hidden;
	}

	.mood-arrow {
		font-size: 30rpx;
		line-height: 1;
		color: #fff;
		margin-left: 10rpx;
		flex-shrink: 0;
	}

	/* ------- 毛玻璃功能面板 + 占卜功能宫格 ------- */
	.func-panel {
		position: relative;
		z-index: 2;
		margin: 0 28rpx 27rpx;
		padding: 30rpx 6rpx 8rpx;
		border-radius: 36rpx;
		background: rgba(255, 255, 255, 0.82);
		-webkit-backdrop-filter: blur(20rpx);
		backdrop-filter: blur(20rpx);
	}

	.func-grid {
		display: flex;
		flex-wrap: wrap;
	}

	.grid-item {
		width: 25%;
		display: flex;
		flex-direction: column;
		align-items: center;
		margin-bottom: 28rpx;
	}

	.grid-icon {
		width: 80rpx;
		height: 80rpx;
		background-size: contain;
		background-position: center;
		background-repeat: no-repeat;
	}

	/* 骨架屏占位 */
	.grid-icon.skeleton {
		border-radius: 50%;
	}

	/* 无图标时仅展示容器 */
	.grid-icon.placeholder {
		box-sizing: border-box;
		border: 2rpx dashed rgba(17, 17, 17, 0.28);
		border-radius: 50%;
	}

	.grid-label {
		font-size: 24rpx;
		line-height: 1;
		font-weight: 500;
		color: #111;
		margin-top: 14rpx;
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
	/* ------- 下半部分白色面板：tabs与信息流都在其上 ------- */
	.sheet {
		position: relative;
		z-index: 1;
		margin-top: 20rpx;
		padding-top: 56rpx;
		/* 吸顶后的滚动余量由 .feed-region 按内容实测高度提供 */
	}

	/* 面板主体色层由 .card-list 白色容器背景承担（吸顶后），此处不再另铺色层 */

	/* 面板顶部形状（圆角+凹口+把手投影）独立成层，吸顶瞬间随 dockFade 淡出 */
	.sheet-cap {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		height: 898rpx;
		z-index: -1;
		pointer-events: none;
		background-image: url('/static/community/social_background.svg');
		background-repeat: no-repeat;
		background-position: top center;
		background-size: 100% auto;
		transition: opacity 0.25s ease;
	}

	.tabs-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		/* 吸顶时内容随 --dock-fade 向内收 26rpx：白卡内缩 30rpx 后文字仍留有卡内边距，发布动态不漂出卡外 */
		padding: 0 calc(30rpx + 26rpx * var(--dock-fade, 0)) 40rpx;
		transition: padding 0.25s ease;
		/* 吸顶：滚动越过阈值后停靠在固定页头下方，信息流从其下方继续滚动（top 由 headH 动态绑定）
		   背景保持透明：行进阶段坐在面板白色本体上（无白带），吸顶卡背景由 ::before 淡入提供 */
		position: sticky;
		z-index: 90;
	}

	/* ------- 吸顶形态切换（对齐参考稿吸顶后合并形态） ------- */
	/* 吸顶卡白底、凹口与把手通过 --dock-fade 切换；信息流圆角容器由 .feed-viewport 钉住呈现 */
	/* 吸顶卡片下半段：内缩+底部圆角+投影，底边中央凹弧与参考稿 dock 栏一致
	   top:-2rpx 向上越过吸顶线，与页头白卡重叠，消除拼缝露底 */
	.tabs-row::before {
		content: '';
		position: absolute;
		left: 30rpx;
		right: 30rpx;
		top: -2rpx;
		bottom: 0;
		z-index: -1;
		background: #fff;
		border-radius: 0 0 56rpx 56rpx;
		box-shadow: 0 10rpx 26rpx rgba(17, 17, 17, 0.08);
		opacity: var(--dock-fade, 0);
		transition: opacity 0.25s ease;
		/* 底边中央上凹弧形凹陷（宽约224rpx、深约23rpx，参考稿 dock 栏 lowerDepth=22），灰底与信息流从凹陷处透出 */
		-webkit-mask-image: radial-gradient(ellipse 112rpx 23rpx at 50% 100%, transparent 98%, #000 100%);
		mask-image: radial-gradient(ellipse 112rpx 23rpx at 50% 100%, transparent 98%, #000 100%);
	}

	/* 吸顶后保留黑色把手：悬浮于凹口内（参考稿把手 52x11.2，位于凹口底部上方 2px） */
	.tabs-row::after {
		content: '';
		position: absolute;
		left: 50%;
		bottom: 2rpx;
		width: 54rpx;
		height: 11rpx;
		border-radius: 5.5rpx;
		background: #060505;
		transform: translateX(-50%);
		opacity: var(--dock-fade, 0);
		transition: opacity 0.25s ease;
	}

	/* 吸顶卡片上半段：胶囊白底融入卡片，与 tabs 下半段拼成完整卡片；z-index:-1 沉到内容之下 */
	.head-fixed::after {
		content: '';
		position: absolute;
		left: 30rpx;
		right: 30rpx;
		top: calc(var(--status-bar-height, 0px) + 20rpx);
		bottom: 0;
		z-index: -1;
		background: #fff;
		border-radius: 56rpx 56rpx 0 0;
		/* 页头白卡仅在吸顶完成时淡入：半吸顶阶段只有随面板上行的 tabs 卡，避免上下两截白卡的割裂感 */
		opacity: 0;
		transition: opacity 0.25s ease;
	}

	.page.stuck .head-fixed::after {
		opacity: 1;
	}

	.tabs {
		display: flex;
		gap: 40rpx;
	}

	/* 发布动态：白底黑字（设计稿为文字按钮，无胶囊底） */
	.publish-entry {
		display: flex;
		align-items: center;
		gap: 8rpx;
		padding: 10rpx 0;
	}

	.publish-plus {
		font-size: 32rpx;
		line-height: 32rpx;
		font-weight: 800;
		color: #111;
	}

	.publish-text {
		font-size: 28rpx;
		line-height: 28rpx;
		font-weight: 700;
		color: #111;
	}

	.tab-item {
		font-size: 30rpx;
		font-weight: 400;
		color: rgba(0, 0, 0, 0.45);
		position: relative;
		padding-bottom: 10rpx;
		/* 文字颜色与字号随选中态平滑过渡 */
		transition: color 0.25s ease, font-size 0.25s ease;
	}

	/* 下划线：默认缩起，选中时从中间展开 */
	.tab-item::after {
		content: '';
		position: absolute;
		left: 50%;
		bottom: 0;
		width: 36rpx;
		height: 6rpx;
		border-radius: 3rpx;
		background: #000;
		opacity: 0;
		transform: translateX(-50%) scaleX(0);
		transition: opacity 0.25s ease, transform 0.25s ease;
	}

	.tab-item.active {
		font-size: 34rpx;
		font-weight: 400;
		color: #000;
	}

	.tab-item.active::after {
		opacity: 1;
		transform: translateX(-50%) scaleX(1);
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

	/* 信息流固定面板（参考稿 pinned 面板行为）：吸顶后容器用 sticky 钉在屏幕上
	   （顶边 = 吸顶卡底边 + 44rpx 灰缝），只有内部 .feed-inner 内容随滚动位移，
	   圆角顶边与白色容器恒定不动；白底与左右内缩随 --dock-fade 淡入 */
	.feed-region {
		position: relative;
	}

	.feed-viewport {
		position: sticky;
		z-index: 1;
		overflow: hidden;
		border-radius: 60rpx 60rpx 0 0;
		margin: 0 calc(20rpx * var(--dock-fade, 0));
		background-color: rgba(255, 255, 255, var(--dock-fade, 0));
		transition: background-color 0.25s ease, margin 0.25s ease;
	}

	.feed-inner {
		/* 底部 = 常规留白 40rpx + 底部悬浮 tabbar 让位 170rpx（H5 端页底留白由此承担） */
		padding: 24rpx 0 calc(210rpx + env(safe-area-inset-bottom));
		will-change: transform;
	}

	/* 信息流列表：两列瀑布流；白色圆角容器与钉住行为由外层 .feed-viewport 承担 */
	.card-list {
		display: flex;
		gap: 20rpx;
		/* 吸顶后面板左右各内缩 20rpx，此处同步减去 20rpx：帖子内容宽度与未吸顶时完全一致不缩小 */
		padding: 0 calc(30rpx - 20rpx * var(--dock-fade, 0));
		/* 切换tab时列表淡入上移，重新挂载(:key)后重放动画 */
		animation: feed-fade-in 0.3s ease;
	}

	@keyframes feed-fade-in {
		from {
			opacity: 0;
			transform: translateY(16rpx);
		}

		to {
			opacity: 1;
			transform: translateY(0);
		}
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
		filter: none;
		display: block;
	}

	.capsule-search-icon::after {
		display: none;
	}

	.capsule-plus {
		display: block;
		width: 78rpx;
		height: 78rpx;
		border: 0;
		border-radius: 0;
		background: transparent;
		box-shadow: none;
		font-size: 0;
		color: transparent;
	}

	.capsule-plus::before,
	.capsule-plus::after {
		display: none;
	}

</style>
