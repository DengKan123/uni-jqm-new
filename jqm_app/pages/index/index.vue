<template>
	<view class="page-wrap" :class="{ 'is-glass': !!openBgSrc }">
		<!-- 未成年人保护模式锁定遮罩(超时/接口423时弹出) -->
		<minor-mode-lock />
		<!-- 首页页面背景：开盖时切换为对应元素的模糊图 -->
		<view class="page-open-bg" :class="{ 'is-show': !!openBgSrc }">
			<image class="page-open-bg-img" :src="openBgSrc" mode="aspectFill"></image>
		</view>
		<view class="status-bar" :style="{ height: statusBarHeight + 'px' }"></view>
		<!-- 顶部栏 -->
		<view class="page-header">
			<view class="header-left">
				<image class="menu-img" src="/static/top-nav-icon/menu.svg" mode="aspectFit" @click="openDrawer"></image>
				<image class="logo-img" src="/static/top-nav-icon/rikalm.svg" mode="aspectFit"></image>
			</view>
			<view class="header-right">
				<view class="bell-wrap" @click="onMessageClick">
					<image class="bell-img" src="/static/top-nav-icon/msg.svg" mode="aspectFit"></image>
					<view v-if="hasMsgUnread" class="red-dot"></view>
				</view>
				<image class="avatar-img" :src="userAvatar" mode="aspectFill"></image>
			</view>
		</view>

		<!-- 腕表状态条 -->
		<view class="watch-status" :class="{ 'is-glass': !!openBgSrc }" @click="onWatchClick">
			<image class="watch-icon" src="/static/top-nav-icon/watch.svg" mode="aspectFit"></image>
			<text class="watch-text">腕表已连接 |</text>
			<image class="arrow-right" src="/static/top-nav-icon/dl.svg" mode="aspectFit"></image>
			<text class="watch-text">90%</text>
			<image class="more-icon" src="/static/top-nav-icon/more.svg" mode="aspectFit"></image>
		</view>

		<!-- 卡片区域：统一使用支持滑动、开卡和卡堆交互的组件 -->
		<card-swiper :imgList="cardImgArr" @open-bg="onOpenBg"></card-swiper>

		<!-- 底部tab -->
		<custom-tabbar :current="tabIndex" @change="onTabChange"></custom-tabbar>

		<!-- 右侧菜单抽屉（共用组件，由 drawerOpen 控制显隐） -->
		<menu-drawer v-if="drawerOpen" @close="closeDrawer"></menu-drawer>
	</view>
</template>

<script>
	import customTabbar from '@/pages/component/below-menu.vue'
	import cardSwiper from '@/pages/component/card-swiper-new.vue'
	import menuDrawer from '@/pages/component/menu-drawer.vue'
	import minorModeLock from '@/pages/component/minor-mode-lock.vue'
	import {
		useUserStore
	} from '@/store/user.js'
	import { getHomeCards } from '@/api/community.js'
	import { BASE_URL } from '@/config/env.js'
	import { refreshUserProfile } from '@/utils/userProfile.js'
	import { initMessageCenter, hasAnyUnread } from '@/common/message-center.js'
	import { ensureImLoginAs } from '@/common/im/index.js'

	// 首页卡片本地缓存：图片文件持久化到设备本地，启动时直接用本地文件渲染，无需等待网络
	const CARD_CACHE_KEY = 'home_card_cache'
	// 角色无封面时的兜底占位图
	const DEFAULT_CARD_IMG = '/static/role/role1.png'

	export default {
		components: {
			cardSwiper,
			customTabbar,
			menuDrawer,
			minorModeLock
		},
		data() {
			return {
				tabIndex: 0,
				statusBarHeight: 0,
				cardImgArr: [],
				originCardList: [],
				openBgSrc: '',
				drawerOpen: false,
				hasMsgUnread: false
			}
		},
		computed: {
			hasUnLockCard() {
				return this.cardImgArr.some(item => item.owned === true)
			},
			// 顶部头像展示当前登录用户的头像，未登录或无头像时回退默认图
			userAvatar() {
				const userStore = useUserStore()
				return (userStore.isLogin && userStore.userInfo && userStore.userInfo.avatar) || '/static/top-nav-icon/hand.png'
			}
		},
		onLoad() {
			try {
				const info = uni.getSystemInfoSync()
				this.statusBarHeight = Number(info.statusBarHeight || 0)
			} catch (e) {}
			// 优先用本地缓存文件立即渲染卡片，避免启动等待网络
			this.loadCachedCards()
			this.initCards()
			this.loadHomeCards()
			// 全局消息中心：红点跟随未读状态实时变化
			initMessageCenter()
			this.refreshMsgUnread()
			uni.$on('msg-center-update', this.refreshMsgUnread)
			// 首页即建立 IM 长连接，保证挂在首页时对其他用户展示在线
			this.connectZim()
		},
		onShow() {
			getApp().globalData.lastTabUrl = '/pages/index/index'
			refreshUserProfile()
			this.refreshMsgUnread()
			this.connectZim()
		},
		onUnload() {
			uni.$off('msg-center-update', this.refreshMsgUnread)
		},
		methods: {
			// 刷新首页消息图标红点：仅存在未读消息时展示
			refreshMsgUnread() {
				this.hasMsgUnread = hasAnyUnread()
			},
			// 以真实用户身份登录 ZIM（幂等），保持全局在线状态
			connectZim() {
				const userStore = useUserStore()
				const info = userStore.userInfo
				if (!userStore.isLogin || !info || info.id == null) return
				ensureImLoginAs(String(info.id), info.nickname, info.avatar).catch(() => {})
			},
			openDrawer() {
				this.drawerOpen = true
			},
			onOpenBg(src) {
				this.openBgSrc = src || ''
			},
			closeDrawer() {
				this.drawerOpen = false
			},
			// 读取本地缓存的卡片记录，直接用已保存的本地文件渲染
			loadCachedCards() {
				try {
					const cached = uni.getStorageSync(CARD_CACHE_KEY)
					if (!Array.isArray(cached) || !cached.length) return
					const list = cached.filter(c => c && c.id != null && c.localPath)
					if (!list.length) return
					this.originCardList = list
					this.cardImgArr = list.map(c => ({
						id: c.id,
						src: c.localPath,
						owned: !!c.owned,
						starCount: c.starCount || 0
					}))
				} catch (e) {}
			},
			loadHomeCards() {
				getHomeCards().then(list => {
					if (!Array.isArray(list) || !list.length) return
					this.syncCardCache(list)
				}).catch(() => {})
			},
			// 与本地缓存对比，仅当接口数据有变化（图片地址变更/卡片增删/状态变化）才更新资源与展示
			async syncCardCache(list) {
				const cached = Array.isArray(uni.getStorageSync(CARD_CACHE_KEY)) ? uni.getStorageSync(CARD_CACHE_KEY) : []
				const cacheMap = new Map(cached.map(c => [c.id, c]))
				let changed = false
				const next = []
				for (const item of list) {
					const old = cacheMap.get(item.id)
					// 图片地址相同且本地文件存在则复用，仅同步 owned/starCount 状态
					if (old && old.localPath && old.imageUrl === item.imageUrl) {
						const rec = {
							...old,
							owned: !!item.owned,
							starCount: item.starCount || 0
						}
						if (rec.owned !== old.owned || rec.starCount !== old.starCount) changed = true
						next.push(rec)
						continue
					}
					changed = true
					const localPath = await this.resolveCardImage(item.imageUrl)
					next.push({
						id: item.id,
						imageUrl: item.imageUrl,
						localPath,
						owned: !!item.owned,
						starCount: item.starCount || 0
					})
				}
				// 清理已被移除的卡片对应的本地文件
				const nextIds = new Set(next.map(c => c.id))
				for (const c of cached) {
					if (!nextIds.has(c.id)) {
						changed = true
						if (c.localPath) {
							uni.removeSavedFile({
								filePath: c.localPath,
								fail: () => {}
							})
						}
					}
				}
				if (!changed) return
				this.originCardList = JSON.parse(JSON.stringify(next))
				this.cardImgArr = next.map(c => ({
					id: c.id,
					// 下载失败时回退远程地址，保证卡片仍可展示
					src: c.localPath || c.imageUrl,
					owned: c.owned,
					starCount: c.starCount
				}))
				uni.setStorageSync(CARD_CACHE_KEY, next)
			},
			// 解析卡片图片：App本地静态资源直接使用；远程/服务器相对路径下载持久化到本地
			async resolveCardImage(url) {
				if (!url) return DEFAULT_CARD_IMG
				// 服务器相对路径（后台上传资源）补全域名后走下载缓存
				if (!/^https?:\/\//i.test(url) && url.indexOf('/static/') !== 0) {
					url = BASE_URL + url
				}
				// App本地静态资源无需下载，直接使用包内路径
				if (!/^https?:\/\//i.test(url)) return url
				const localPath = await this.downloadCardImage(url)
				// 下载失败回退远程地址，保证卡片仍可展示
				return localPath || url
			},
			// 下载图片并持久化保存到设备本地，返回本地文件路径（失败返回空串）
			downloadCardImage(url) {
				return new Promise(resolve => {
					if (!url) return resolve('')
					uni.downloadFile({
						url,
						success: res => {
							if (res.statusCode !== 200 || !res.tempFilePath) return resolve('')
							uni.saveFile({
								tempFilePath: res.tempFilePath,
								success: s => resolve(s.savedFilePath || ''),
								fail: () => resolve('')
							})
						},
						fail: () => resolve('')
					})
				})
			},
			initCards() {
				if (this.originCardList.length === 0) {					this.cardImgArr = [{
							id: 1,
							src: '/static/role/role1.png',
							owned: true,
							starCount: 5
						},
						{
							id: 2,
							src: '/static/role/role2.png',
							owned: false,
							starCount: 0
						},
						{
							id: 3,
							src: '/static/role/role3.png',
							owned: false,
							starCount: 0
						},
						{
							id: 4,
							src: '/static/role/role4.png',
							owned: false,
							starCount: 0
						},
						{
							id: 5,
							src: '/static/role/role5.png',
							owned: false,
							starCount: 0
						}
					];
				} else {
					// 缓存记录字段为 imageUrl/localPath，需映射为卡片所需的 src，否则图片无法渲染
					this.cardImgArr = this.originCardList.map(c => ({
						id: c.id,
						src: c.localPath || c.imageUrl || DEFAULT_CARD_IMG,
						owned: !!c.owned,
						starCount: c.starCount || 0
					}))
				}
			},
			onTabChange(index) {
				// 第二个按钮：切到社区页（与社区页返回首页一致，用 reLaunch 重置页面栈）
				if (index === 1) {
					getApp().globalData.activeTab = 1
					uni.reLaunch({
						url: '/pages/community/community'
					})
					return
				}
				// 中间 LIVE 按钮：打开直播连线页，可返回首页
				if (index === 2) {
					uni.navigateTo({
						url: '/pages/live/live'
					})
					return
				}
				// 我的：已登录打开个人中心页，未登录先打开登录页
				if (index === 4) {
					const userStore = useUserStore()
					if (userStore.isLogin) {
						getApp().globalData.activeTab = 4
						uni.reLaunch({
							url: '/pages/my/my'
						})
					} else {
						getApp().globalData.activeTab = 4
						uni.navigateTo({
							url: '/pages/login/login'
						})
					}
					return
				}
				// 商城：已登录打开商城页，未登录先打开登录页
				if (index === 3) {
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
				this.tabIndex = index
			},
			onWatchClick() {
				// 腕表点击
			},
			onMessageClick() {
				// 消息入口：已登录打开消息页，未登录先打开登录页
				if (useUserStore().isLogin) {
					uni.navigateTo({
						url: '/pages/message/message'
					})
				} else {
					uni.navigateTo({
						url: '/pages/login/login'
					})
				}
			}
		}
	}
</script>

<style scoped>
	page {
		background: #f7f7f7;
	}

	.page-wrap {
		width: 100%;
		min-height: 100vh;
		background: #f7f7f7;
		box-sizing: border-box;
		padding-bottom: 100rpx;
		padding-top: 0;
	}

	/* 首页页面背景层：模糊图铺满全屏，页面内容通过各自的 z-index 抬到其上方 */
	.page-open-bg {
		position: fixed;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		z-index: 0;
		opacity: 0;
		overflow: hidden;
		pointer-events: none;
		transition: opacity 1400ms ease;
	}

	.page-open-bg.is-show {
		opacity: 1;
	}

	.page-open-bg-img {
		width: 100%;
		height: 100%;
		/* 静态模糊只光栅化一次，过渡仅做 opacity，无逐帧 blur 开销 */
		filter: blur(48px);
		transform: scale(1.25);
	}

	.status-bar {
		position: relative;
		z-index: 1;
		width: 100%;
		height: var(--status-bar-height, 0px);
		background: #f7f7f7;
	}

	.page-header {
		position: relative;
		z-index: 1;
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 22rpx 32rpx 12rpx;
	}

	.header-left {
		display: flex;
		align-items: center;
		gap: 16rpx;
	}

	.menu-img {
		width: 36rpx;
		height: 36rpx;
		/* menu.svg 为纯黑填充，选中时翻白，与状态条图标同步过渡 */
		filter: brightness(0);
		transition: filter 1400ms ease;
	}

	.logo-img {
		height: 52rpx;
		width: 180rpx;
		/* rikalm.svg 为纯黑填充，选中时翻白，与状态条图标同步过渡 */
		filter: brightness(0);
		transition: filter 1400ms ease;
	}

	/* 开盖时整页进入玻璃态：菜单/logo 一并翻白 */
	.page-wrap.is-glass .menu-img,
	.page-wrap.is-glass .logo-img {
		filter: brightness(0) invert(1);
	}

	.header-right {
		display: flex;
		gap: 32rpx;
		align-items: center;
	}

	.bell-wrap {
		position: relative;
		display: flex;
		align-items: center;
	}

	.bell-img {
		width: 44rpx;
		height: 44rpx;
		/* msg.svg 为纯黑填充，选中时翻白，与 menu/logo 同步过渡 */
		filter: brightness(0);
		transition: filter 1400ms ease;
	}

	/* 开盖时整页进入玻璃态：铃铛一并翻白 */
	.page-wrap.is-glass .bell-img {
		filter: brightness(0) invert(1);
	}

	.avatar-img {
		width: 64rpx;
		height: 64rpx;
		border-radius: 50%;
		overflow: hidden;
	}

	.red-dot {
		position: absolute;
		top: -4rpx;
		right: -4rpx;
		width: 16rpx;
		height: 16rpx;
		/* 径向渐变：中心亮红、边缘深红，带高光更有立体感 */
		background: radial-gradient(circle at 30% 30%,
				#ff6b60 0%,
				#ff3b30 55%,
				#e0281e 100%);
		border-radius: 50%;
	}

	.watch-status {
		position: relative;
		z-index: 1;
		display: flex;
		align-items: center;
		gap: 12rpx;
		margin: 34rpx 32rpx 24rpx;
		padding: 12rpx 20rpx;
		/* 默认浅灰实底，开盖选中时底色淡出为透明，由 ::before 玻璃层接管 */
		background: #F0F3F8;
		border-radius: 999rpx;
		width: fit-content;
		transition: background-color 1400ms ease;
	}

	/* 选中时底色必须透明，否则玻璃层透出的仍是浅灰底色 */
	.watch-status.is-glass {
		background-color: rgba(240, 243, 248, 0);
	}

	/* 白色高透玻璃层：开盖选中时淡入，取消选择后淡出（与卡堆容器同款） */
	.watch-status::before {
		content: '';
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		border-radius: 999rpx;
		background: linear-gradient(120deg,
				rgba(255, 255, 255, 0.3) 0%,
				rgba(255, 255, 255, 0.14) 45%,
				rgba(255, 255, 255, 0.24) 100%);
		border: 1rpx solid rgba(255, 255, 255, 0.45);
		box-shadow:
			inset 0 1rpx 0 rgba(255, 255, 255, 0.55),
			inset 0 -1rpx 0 rgba(255, 255, 255, 0.18);
		opacity: 0;
		pointer-events: none;
		transition: opacity 1400ms ease;
	}

	.watch-status.is-glass::before {
		opacity: 1;
	}

	.watch-icon {
		width: 30rpx;
		height: 30rpx;
		/* watch.svg 为纯黑填充，选中时用 filter 翻白，与文字同步过渡 */
		transition: filter 1400ms ease;
	}

	.watch-status.is-glass .watch-icon {
		filter: brightness(0) invert(1);
	}

	.watch-text {
		font-size: 22rpx;
		color: #333;
		transition: color 1400ms ease;
	}

	.watch-status.is-glass .watch-text {
		color: #fff;
	}

	.arrow-right {
		width: 30rpx;
		height: 30rpx;
		/* 默认纯黑（svg 自带渐变透明尾），选中时翻纯白，同步过渡 */
		filter: brightness(0);
		transition: filter 1400ms ease;
	}

	.watch-status.is-glass .arrow-right {
		filter: brightness(0) invert(1);
	}

	.more-icon {
		width: 24rpx;
		height: 24rpx;
		/* more.svg 为纯黑填充，选中时翻白，与 watch/dl 同步过渡 */
		filter: brightness(0);
		transition: filter 1400ms ease;
	}

	.watch-status.is-glass .more-icon {
		filter: brightness(0) invert(1);
	}
</style>
