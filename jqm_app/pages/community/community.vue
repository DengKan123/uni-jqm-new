<template>
	<view class="page" :class="{ stuck: tabsStuck }" :style="pageStyle">
		<!-- 未成年人保护模式锁定遮罩(超时/接口423时弹出) -->
		<minor-mode-lock />
		<!-- 固定页头：状态栏 + 白色胶囊条（fixed脱离文档流，始终置顶） -->
		<view class="head-fixed">
			<view class="status-bar-placeholder"></view>
			<view class="header">
				<view class="head-capsule" :class="{ expanded: archiveExpanded }">
					<view class="head-capsule-row">
						<view class="avatar-entry" @click="onMyCenter">
							<image class="entry-avatar" :src="myAvatar" mode="aspectFill"></image>
						</view>
						<!-- 点击名字右侧下拉：顶栏向下延展展示档案头像 -->
						<view class="entry-name-wrap" hover-class="hover-dim" @click="toggleArchive">
							<text class="entry-name">{{ myNickname }}</text>
							<image class="entry-arrow"
								:src="archiveExpanded ? '/static/community/select_up.svg' : '/static/community/select_down.svg'"
								mode="aspectFit" />
						</view>
						<!-- 快捷操作：搜索+发布连体按钮（左半搜索，右半发布动态） -->
						<view class="head-actions" hover-class="hover-dim">
							<image class="head-actions-img" src="/static/community/search_and_add.svg" mode="aspectFit"></image>
							<view class="actions-half left" @click="onSearch"></view>
							<view class="actions-half right" @click="onPublish"></view>
						</view>
					</view>
					<!-- 延展区：档案只展示头像，点击进入档案详情（常驻渲染，用高度/透明度过渡展开） -->
					<view class="archive-strip-wrap">
						<view class="archive-strip">
							<view v-for="p in archiveProfiles" :key="p.id" class="archive-strip-item"
								:class="{ active: String(p.id) === activeProfileId }" hover-class="hover-dim"
								@click="selectArchiveProfile(p)">
								<image v-if="p.avatar" class="archive-strip-avatar" :src="p.avatar" mode="aspectFill" />
								<view v-else class="archive-strip-avatar archive-strip-char">
									<text>{{ avatarChar(p) }}</text>
								</view>
								<view v-if="String(p.id) === activeProfileId" class="archive-strip-check">
									<text>✓</text>
								</view>
							</view>
							<view class="archive-strip-add" hover-class="hover-dim" @click="addArchiveProfile">
								<image class="archive-strip-add-img" src="/static/community/select_add.svg" mode="aspectFit" />
							</view>
						</view>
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
						<!-- 五维能量管：完整移植"五款电池"Canvas 设计效果 -->
						<view class="mood-bars">
							<score-batteries :scores="moodScores" :labels="moodBarLabels" :height="batteryHeight" />
						</view>
						<!-- 吉祥物 IP 形象：挥手动画 GIF -->
						<view class="mood-mascot"></view>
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

					<!-- 毛玻璃功能面板：占卜功能宫格（后台配置，加载中展示骨架屏；无配置时按设计稿展示 8 个占位容器） -->
					<view class="func-panel">
						<view v-if="configLoading" class="func-grid">
							<view class="grid-item" v-for="i in 8" :key="i">
								<view class="grid-icon skeleton"></view>
								<view class="skeleton skeleton-label"></view>
							</view>
						</view>
						<view v-else class="func-grid">
							<view class="grid-item" v-for="item in displayFuncs" :key="item.id" hover-class="hover-dim"
								@click="onFuncClick(item)">
								<view class="grid-icon" :class="{ placeholder: !item.icon }" :style="gridIconStyle(item)"></view>
								<text class="grid-label">{{ item.label }}</text>
							</view>
						</view>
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
	import scoreBatteries from '@/pages/component/score-batteries.vue'
	import { loadAstroProfiles } from '@/utils/astroArchive.js'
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
	const MOOD_DATA = {		score: 93,
		tip: '今天适合主动推进而不是反复等反馈，把想法说出口，机会往往藏在一次直…',
		bars: [
			{ label: '爱情', value: 96 },
			{ label: '财富', value: 80 },
			{ label: '事业', value: 50 },
			{ label: '学习', value: 70 },
			{ label: '人际', value: 30 }
		]
	}

	// 占卜功能宫格：优先后台配置数据(icon 为图片地址)；后台无配置时回退设计稿 8 项，
	// 此时只展示图标容器，图标素材与跳转路径后续补充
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

	import {
		useUserStore
	} from '@/store/user.js'
	export default {
		components: {
			customTabbar,
			communityCard,
			minorModeLock,
			scoreBatteries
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
				imgFileMap: {},
				// 顶栏延展状态与档案列表（延展区只展示档案头像）
				archiveExpanded: false,
				archiveProfiles: [],
				// 当前选中的档案 id（与星盘/星座页共用同一 active 档案缓存）
				activeProfileId: '',
				// 收起状态下的页头高度(px)：延展/收起的占位高度按固定行高直接计算，避免频繁测量引发卡顿
				baseHeadH: 0
			}
		},
		onLoad() {
			// 估算固定页头高度(状态栏 + 状态栏占位20rpx + 胶囊条上下内边距24rpx + 胶囊条108rpx)，onReady再精确测量
			try {
				const sys = uni.getSystemInfoSync()
				this.baseHeadH = Number(sys.statusBarHeight || 0) + uni.upx2px(152)
				this.headH = this.baseHeadH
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
							this.baseHeadH = headRect.height
							this.headH = this.baseHeadH + (this.archiveExpanded ? uni.upx2px(94) : 0)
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
			// 预热档案数据与头像图片，点击展开时直接可用，不产生额外渲染卡顿
			this.loadArchiveProfiles()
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
			// 顶栏处于延展状态时，从档案详情/新增/编辑页返回后刷新档案头像
			if (this.archiveExpanded) {
				this.loadArchiveProfiles()
			}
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
			columns() {
				const left = []
				const right = []
				this.list.forEach((item, index) => {
					if (index % 2 === 0) left.push(item)
					else right.push(item)
				})
				return [left, right]
			},
			// 当前选中的档案（顶栏主头像与主昵称跟随选中档案）
			activeProfile() {
				return this.archiveProfiles.find(p => String(p.id) === this.activeProfileId) || null
			},
			myAvatar() {
				if (this.activeProfile) {
					return this.activeProfile.avatar || '/static/icon/avatar.png'
				}
				const userInfo = useUserStore().userInfo
				return (userInfo && userInfo.avatar) || '/static/icon/avatar.png'
			},
			myNickname() {
				// 昵称最多展示 5 个字符，超出截断加省略号
				let name
				if (this.activeProfile) {
					name = this.activeProfile.name || ''
				} else {
					const userInfo = useUserStore().userInfo
					name = (userInfo && userInfo.nickname) || '白小新'
				}
				if (!name) return '白小新'
				return name.length > 5 ? name.slice(0, 5) + '...' : name
			},
			// 五维电池分数与标签（顺序：爱情/财富/事业/学习/人际）
			moodScores() {
				return this.mood.bars.map(bar => bar.value)
			},
			moodBarLabels() {
				return this.mood.bars.map(bar => bar.label)
			},
			// 电池高度(px)：按 rpx 随屏宽缩放，保证闪电、金属盖与玻璃高光清晰
			batteryHeight() {
				return uni.upx2px(176)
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
			toggleArchive() {
				this.archiveExpanded = !this.archiveExpanded
				// 已在 onReady 预热档案数据；此处仅在为空时兜底加载，避免点击时触发异步渲染
				if (this.archiveExpanded && !this.archiveProfiles.length) {
					this.loadArchiveProfiles()
				}
				// 延展区高度固定（4 + 68 + 22 = 94rpx），直接计算占位高度，单次布局完成，不再逐帧重排
				const expH = this.baseHeadH || this.headH
				this.headH = expH + (this.archiveExpanded ? uni.upx2px(94) : 0)
			},
			async loadArchiveProfiles() {
				this.archiveProfiles = await loadAstroProfiles()
				if (!this.archiveProfiles.length) {
					this.activeProfileId = ''
					return
				}
				// 选中的档案与星盘/星座页共用同一 active 档案缓存，缓存失效时默认第一个
				let active = ''
				try {
					active = uni.getStorageSync('rikalm_astro_active_profile_v1') || ''
				} catch (e) {}
				const exists = this.archiveProfiles.some(p => String(p.id) === String(active))
				this.activeProfileId = String(exists ? active : this.archiveProfiles[0].id)
			},
			avatarChar(p) {
				return String((p && p.name) || '').charAt(0) || '人'
			},
			selectArchiveProfile(p) {
				if (!p || p.id === undefined || p.id === null) return
				this.activeProfileId = String(p.id)
				try {
					uni.setStorageSync('rikalm_astro_active_profile_v1', p.id)
				} catch (e) {}
			},
			addArchiveProfile() {
				uni.navigateTo({
					url: '/pages/my/archive-add'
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
				// 兼容未同步后台 jump_path 的环境：星盘入口直接进 Rikalm-Astro 新星盘
				if (item && item.label === '星盘') {
					uni.navigateTo({
						url: '/pages/community/rikalm-astro'
					})
					return
				}
				// 兼容后台配置尚未同步的环境：紫微/紫微历进入 GPT 紫微内容复刻页
				if (item && (item.label === '紫薇' || item.label === '紫微')) {
					uni.navigateTo({ url: '/pages/community/ziwei' })
					return
				}
				// 兼容未同步后台 jump_path 的环境：星座入口直接进星座解读页
				if (item && item.label === '星座') {
					uni.navigateTo({
						url: '/pages/community/functions?tab=xingzuo'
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
		/* 顶栏延展/收起时占位高度与胶囊动画同步过渡，下方内容平滑下移/上移 */
		transition: padding-top 0.28s cubic-bezier(0.22, 0.61, 0.36, 1);
	}

	.status-bar-placeholder {
		width: 100%;
		height: calc(var(--status-bar-height, 0px) + 20rpx);
	}

	.header {
		padding: 12rpx 30rpx;
	}

	/* 白色胶囊条：快捷入口与搜索都收进同一个胶囊内；展开时高度变高展示档案头像 */
	.head-capsule {
		display: flex;
		flex-direction: column;
		box-sizing: border-box;
		padding: 0 20rpx 0 26rpx;
		background: #fff;
		/* 收起态半径取高度一半(54rpx)，与展开态接近，过渡时不会因 999rpx 被裁切而跳变 */
		border-radius: 54rpx;
		transition: border-radius 0.28s cubic-bezier(0.22, 0.61, 0.36, 1);
		overflow: hidden;
		transform: translateZ(0);
	}

	.head-capsule.expanded {
		border-radius: 44rpx;
	}

	.head-capsule-row {
		display: flex;
		align-items: center;
		height: 108rpx;
		flex-shrink: 0;
	}

	/* 延展区包裹层：高度从 0 过渡到内容高度，实现丝滑展开/收起 */
	.archive-strip-wrap {
		height: 0;
		opacity: 0;
		overflow: hidden;
		transition: height 0.28s cubic-bezier(0.22, 0.61, 0.36, 1), opacity 0.2s ease;
	}

	.head-capsule.expanded .archive-strip-wrap {
		height: 94rpx;
		opacity: 1;
	}

	/* 延展区：档案头像横向排列（隐藏滚动条，避免展开时出现滚动条） */
	.archive-strip {
		display: flex;
		flex-direction: row;
		align-items: center;
		gap: 20rpx;
		height: 94rpx;
		box-sizing: border-box;
		/* 顶部留 8rpx：给选中态外描边环留出空间，避免被 overflow 裁出缺口 */
		padding: 8rpx 6rpx 18rpx;
		overflow-x: auto;
		overflow-y: hidden;
		scrollbar-width: none;
		-ms-overflow-style: none;
		transform: translateY(-12rpx);
		transition: transform 0.28s cubic-bezier(0.22, 0.61, 0.36, 1);
	}

	.head-capsule.expanded .archive-strip {
		transform: translateY(0);
	}

	.archive-strip::-webkit-scrollbar {
		display: none;
		width: 0;
		height: 0;
	}

	.archive-strip-item {
		position: relative;
		flex-shrink: 0;
	}

	.archive-strip-avatar {
		width: 68rpx;
		height: 68rpx;
		box-sizing: border-box;
		border-radius: 50%;
		background: #f0f1f4;
		transition: box-shadow 0.2s ease;
	}

	/* 选中态：深色描边环 + 右下角对勾角标（未选中态无描边） */
	.archive-strip-item.active .archive-strip-avatar {
		box-shadow: 0 0 0 3rpx #111;
	}

	.archive-strip-check {
		position: absolute;
		right: 0;
		bottom: 0;
		width: 28rpx;
		height: 28rpx;
		border-radius: 50%;
		background: #111;
		border: 2rpx solid #fff;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 18rpx;
		line-height: 1;
		color: #fff;
	}

	.archive-strip-char {
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 26rpx;
		font-weight: 700;
		color: #0b0b0c;
	}

	.archive-strip-add {
		width: 68rpx;
		height: 68rpx;
		flex-shrink: 0;
	}

	.archive-strip-add-img {
		display: block;
		width: 100%;
		height: 100%;
	}

	.avatar-entry {
		display: flex;
		align-items: center;
		flex-shrink: 0;
	}

	/* 主头像：无描边，纯圆形头像 */
	.entry-avatar {
		width: 80rpx;
		height: 80rpx;
		box-sizing: border-box;
		border-radius: 50%;
		background: #f0f1f4;
	}

	.entry-name-wrap {
		display: flex;
		align-items: center;
		gap: 12rpx;
		margin-left: 16rpx;
		padding: 10rpx 0;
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

	.entry-arrow {
		width: 48rpx;
		height: 48rpx;
		flex-shrink: 0;
	}

	/* 快捷操作连体按钮：整图展示，左右两个透明半区分别接管点击 */
	.head-actions {
		position: relative;
		margin-left: auto;
		width: 212rpx;
		height: 104rpx;
		flex-shrink: 0;
	}

	.head-actions-img {
		display: block;
		width: 100%;
		height: 100%;
	}

	.actions-half {
		position: absolute;
		top: 0;
		bottom: 0;
		width: 50%;
		z-index: 1;
	}

	.actions-half.left {
		left: 0;
	}

	.actions-half.right {
		right: 0;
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

	/* 五维能量管：电池组件定位（电池/分数/标签样式由 score-batteries 组件承担） */
	.mood-bars {
		position: absolute;
		right: 44rpx;
		top: 44rpx;
		width: 350rpx;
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
		background: rgba(255, 255, 255, 0.6);
		-webkit-backdrop-filter: blur(16rpx);
		backdrop-filter: blur(16rpx);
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
		transition: padding 0.25s ease, top 0.28s cubic-bezier(0.22, 0.61, 0.36, 1);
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
		font-size: 26rpx;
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
		font-size: 28rpx;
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
</style>
