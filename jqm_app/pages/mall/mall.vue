<template>
	<view class="page" :class="{ 'page-flow': catIndex === 1 }">
		<view class="status-bar"></view>

		<!-- 未成年人保护模式锁定遮罩(超时/接口423时弹出) -->
		<minor-mode-lock />

		<!-- 顶部栏 -->
		<view class="header">
			<text class="page-title">商城</text>
			<view class="header-entries">
				<view class="entry" @click="onEntry('收藏夹')">
					<image class="entry-icon" :src="toSrc(SVG_STAR)" mode="aspectFit" />
					<text class="entry-txt">收藏夹</text>
				</view>
				<view class="entry" @click="onEntry('购物车')">
					<image class="entry-icon" :src="toSrc(SVG_CART)" mode="aspectFit" />
					<text class="entry-txt">购物车</text>
				</view>
				<view class="entry" @click="onEntry('订单')">
					<image class="entry-icon" :src="toSrc(SVG_ORDER)" mode="aspectFit" />
					<text class="entry-txt">订单</text>
				</view>
			</view>
		</view>

		<!-- 搜索栏 -->
		<view class="search">
			<input class="search-ipt" v-model="keyword" placeholder="神奇盲盒" placeholder-class="search-ph"
				confirm-type="search" @confirm="onSearch" />
			<view class="search-right" @click="onSearch">
				<image class="camera" :src="toSrc(SVG_CAMERA)" mode="aspectFit" />
				<view class="divider"></view>
				<text class="search-btn">搜索</text>
			</view>
		</view>

		<!-- 分类 Tabs -->
		<view class="tabs">
			<view class="tab-list">
				<view class="tab-item" v-for="(t, i) in tabs" :key="t.name" :class="{ active: catIndex === i }"
					@click="switchTab(i)">
					<text>{{ t.name }}</text>
				</view>
			</view>
			<text v-if="catIndex === 3" class="records-link" @click="goCoinRecords">充值记录 ›</text>
		</view>

		<!-- 加载态 -->
		<view v-if="loading" class="goods-state">
			<text class="state-text">加载中…</text>
		</view>

		<!-- 手表：双列商品卡片 -->
		<view v-else-if="catIndex === 0">
			<view v-if="list.length" class="grid">
				<view class="col" v-for="(col, ci) in columns" :key="ci">
					<view class="card" v-for="item in col" :key="item.id" @click="onGoodsClick(item)">
						<view class="cover">
							<image class="cover-img" :src="item.cover" mode="aspectFill"></image>
						</view>
						<view class="body">
							<text class="name">{{ item.name }}</text>
							<text class="sub">正品保证 后日达</text>
							<view class="foot">
								<view class="price">
									<text class="symbol">¥</text>
									<text class="num">{{ fmtPrice(item.price) }}</text>
								</view>
								<view class="fav" @click.stop="onFav(item)">
									<image class="fav-icon" :src="toSrc(item.fav ? SVG_STAR_FILL : SVG_STAR_LINE)"
										mode="aspectFit" />
								</view>
							</view>
						</view>
					</view>
				</view>
			</view>
			<view v-else class="goods-state">
				<text class="state-text">该分类暂无商品</text>
			</view>
		</view>

		<!-- 流量：余额横幅常驻，套餐为空时仅隐藏套餐区域 -->
		<view v-else-if="catIndex === 1" class="flow-wrap">
			<view class="flow-banner">
				<image class="flow-bg" src="/static/mall/token_balance_background.svg" mode="widthFix" />
				<view class="flow-info">
					<text class="flow-label">流量余额</text>
					<text class="flow-num">{{ flowBalance }}</text>
				</view>
			</view>

			<view v-if="list.length" class="pkg-grid">
				<view class="pkg-card" v-for="item in list" :key="item.id"
					:class="{ selected: selectedPkgId === item.id }" @click="onPkgClick(item)">
					<image class="pkg-coin" src="/static/mall/token_cron.svg" mode="aspectFit" />
					<text class="pkg-name">{{ item.name }}</text>
					<view class="pkg-price">
						<text class="pkg-symbol">¥</text>
						<text class="pkg-num">{{ fmtPrice(item.price) }}</text>
					</view>
				</view>
			</view>
			<view v-else class="goods-state">
				<text class="state-text">暂无可购买的流量包</text>
			</view>

			<view class="buy-bar">
				<view class="buy-btn" @click="onBuy">
					<text>确认购买</text>
				</view>
			</view>
		</view>

		<!-- 盲盒：竖版封面卡片 -->
		<view v-else-if="catIndex === 2">
			<view v-if="list.length" class="grid">
				<view class="col" v-for="(col, ci) in columns" :key="ci">
					<view class="card" v-for="item in col" :key="item.id" @click="onGoodsClick(item)">
						<view class="cover cover-tall">
							<image class="cover-img" :src="item.cover" mode="aspectFill"></image>
						</view>
						<view class="body">
							<text class="name">{{ item.name }}</text>
							<text class="sub">星座系列</text>
							<view class="foot">
								<view class="price">
									<text class="symbol">¥</text>
									<text class="num">{{ fmtPrice(item.price) }}</text>
									<text class="unit">/抽</text>
								</view>
							</view>
						</view>
					</view>
				</view>
			</view>
			<view v-else class="goods-state">
				<text class="state-text">该分类暂无商品</text>
			</view>
		</view>

		<view v-else-if="catIndex === 3">
			<coin-recharge-panel />
		</view>

		<view class="list-bottom-space"></view>

		<!-- 底部 tabbar -->
		<custom-tabbar :current="3" @change="onTabChange"></custom-tabbar>

		<!-- 选择支付方式弹窗（同会员购买） -->
		<view class="pay-mask" :class="{ closing: payClosing }" v-if="payShow" @click="closePay"></view>
		<view class="pay-popup" :class="{ closing: payClosing }" v-if="payShow">
			<view class="pay-close" @click="closePay">
				<text class="pay-close-ico">✕</text>
			</view>
			<view class="pay-amount-wrap">
				<text class="pay-amount">¥{{ payAmount }}</text>
				<text class="pay-goods">{{ payPkgName }}</text>
			</view>
			<view class="pay-list">
				<view class="pay-item" v-for="p in visiblePayOptions" :key="p.key" @click="payChannel = p.key">
					<view class="pay-item-left">
						<image class="pay-icon" :src="p.icon" mode="aspectFit" />
						<text class="pay-name">{{ p.name }}</text>
					</view>
					<view class="pay-check" :class="{ checked: payChannel === p.key }">
						<text v-if="payChannel === p.key" class="pay-check-ico">✓</text>
					</view>
				</view>
			</view>
			<view class="pay-confirm" hover-class="pay-confirm-hover" @click="confirmPay">
				<text class="pay-confirm-txt">确认支付</text>
			</view>
		</view>
	</view>
</template>

<script>
	import customTabbar from '@/pages/component/below-menu.vue'
	import {
		getGoodsPage,
		getCurrencyBalance,
		buyGoods,
		addFavorite,
		removeFavorite,
		getFavoriteIds,
		getPayChannels
	} from '@/api/mall.js'
	import { useUserStore } from '@/store/user.js'
	import CoinRechargePanel from '@/pages/component/CoinRechargePanel.vue'
	import minorModeLock from '@/pages/component/minor-mode-lock.vue'
	import { assertPayAllowed } from '@/common/minor-mode.js'

	const SVG_STAR =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='1.8' stroke-linejoin='round'><path d='M12 3.2l2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z'/></svg>"
	const SVG_STAR_FILL =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='#f7c948'><path d='M12 3.2l2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z'/></svg>"
	const SVG_STAR_LINE =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#c9c9cf' stroke-width='1.8' stroke-linejoin='round'><path d='M12 3.2l2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z'/></svg>"
	const SVG_CART =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M3.5 4.5h2l2.4 10.3a1.6 1.6 0 0 0 1.6 1.2h7.7a1.6 1.6 0 0 0 1.6-1.2l1.7-7.3H6'/><circle cx='10' cy='20' r='1.4'/><circle cx='17' cy='20' r='1.4'/></svg>"
	const SVG_ORDER =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><rect x='5' y='3.5' width='14' height='17' rx='2'/><path d='M9 8h6M9 12h6M9 16h4'/></svg>"
	const SVG_CAMERA =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#ffffff' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><rect x='3' y='7' width='18' height='13' rx='2.5'/><circle cx='12' cy='13.5' r='3.5'/><path d='M8.5 7l1.2-2h4.6l1.2 2'/></svg>"

	const toSrc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

	export default {
		components: {
			customTabbar,
			CoinRechargePanel,
			minorModeLock
		},
		data() {
			return {
				SVG_STAR,
				SVG_STAR_FILL,
				SVG_STAR_LINE,
				SVG_CART,
				SVG_ORDER,
				SVG_CAMERA,
				keyword: '',
				catIndex: 0,
				tabs: [{
						name: '手表',
						category: 1
					},
					{
						name: '流量',
						category: 2
					},
					{
						name: '盲盒',
						category: 3
					},
					{
						name: '闪币',
						category: 4
					}
				],
				list: [],
				loading: true,
				// 当前用户收藏的商品ID集合(星标回显)
				favIds: [],
				// 流量余额（货币编码 TOKEN）
				flowBalance: 0,
				selectedPkgId: null,
				// 支付方式弹窗（同会员购买）
				payShow: false,
				payClosing: false,
				payChannel: '',
				// 当前设备是否 iOS(非 iOS 不展示 platform=ios 的渠道)
				isIos: false,
				// 可用支付方式(后端配置，打开支付弹窗时再拉取)
				payOptions: [],
				// 商品列表短缓存，先展示上次数据，再后台刷新
				goodsReqId: 0
			}
		},
		onLoad(options = {}) {
			if (options && options.tab === 'coin') {
				this.catIndex = 3
				this.loading = false
			}
			if (options && options.tab === 'flow') {
				this.catIndex = 1
			}
		},
		onShow() {
			getApp().globalData.lastTabUrl = '/pages/mall/mall'
			this.isIos = uni.getSystemInfoSync().platform === 'ios'
			// 优先渲染商品列表；余额和支付方式不再阻塞进入页面
			if (this.catIndex === 3) {
				this.loading = false
				return
			}
			this.fetchGoods()
			this.refreshFavIds()
			if (this.catIndex === 1) this.fetchFlowBalance()
		},
		computed: {
			columns() {
				const left = []
				const right = []
				this.list.forEach((item, index) => {
					index % 2 === 0 ? left.push(item) : right.push(item)
				})
				return [left, right]
			},
			selectedPkg() {
				return this.list.find(g => g.id === this.selectedPkgId) || null
			},
			payAmount() {
				return Number((this.selectedPkg && this.selectedPkg.price) || 0).toFixed(2)
			},
			payPkgName() {
				return (this.selectedPkg && this.selectedPkg.name) || ''
			},
			// 展示的支付方式：仅 iOS 展示的渠道(platform=ios)在非 iOS 设备剔除
			visiblePayOptions() {
				return this.payOptions.filter(p => !p.platform || p.platform === 'all' || this.isIos)
			}
		},
		methods: {
			toSrc,
			// 拉取可用支付方式(名称/图标由后端配置)，默认选中第一项
			async fetchPayOptions() {
				try {
					const res = await getPayChannels()
					this.payOptions = res || []
					if (!this.payOptions.some(p => p.key === this.payChannel)) {
						this.payChannel = this.payOptions.length ? this.payOptions[0].key : ''
					}
				} catch (e) {}
			},
			fmtPrice(value) {
				const num = parseFloat(value)
				if (isNaN(num)) return '0'
				return num % 1 === 0 ? String(num) : num.toFixed(2)
			},
			fetchGoods() {
				const catIndex = this.catIndex
				const category = this.tabs[catIndex].category
				const cacheKey = this.getGoodsCacheKey(category, this.keyword)
				const cached = this.readGoodsCache(cacheKey)
				if (cached) {
					this.list = cached
					this.loading = false
				} else {
					this.list = []
					this.loading = true
				}
				const seq = ++this.goodsReqId
				getGoodsPage({
					goodsCategory: category,
					keyword: this.keyword
				}).then(res => {
					if (seq !== this.goodsReqId || catIndex !== this.catIndex) return
					const rows = ((res && res.records) || [])
						.filter(g => !g.saleState || g.saleState === 1)
						.map(g => ({
							id: g.id,
							name: g.goodsName,
							cover: g.coverUrl,
							price: g.price,
							fav: this.favIds.includes(g.id)
						}))
					this.list = rows
					this.writeGoodsCache(cacheKey, rows)
					if (catIndex === 1) {
						this.selectedPkgId = null
					}
				}).catch(() => {
					if (seq !== this.goodsReqId || catIndex !== this.catIndex) return
					// 请求失败时保留缓存数据，避免页面闪空
					if (!cached) this.list = []
				}).then(() => {
					if (seq === this.goodsReqId && catIndex === this.catIndex) this.loading = false
				})
			},
			getGoodsCacheKey(category, keyword) {
				return 'mall_goods_v1:' + category + ':' + (keyword || '')
			},
			readGoodsCache(key) {
				try {
					const raw = uni.getStorageSync(key)
					if (!raw) return null
					const data = typeof raw === 'string' ? JSON.parse(raw) : raw
					if (!data || !Array.isArray(data.list)) return null
					if (Date.now() - (data.ts || 0) > 2 * 60 * 1000) return null
					return data.list
				} catch (e) {
					return null
				}
			},
			writeGoodsCache(key, list) {
				try {
					uni.setStorageSync(key, JSON.stringify({ ts: Date.now(), list }))
				} catch (e) {}
			},
			switchTab(index) {
				if (this.catIndex === index) return
				this.catIndex = index
				if (index === 3) {
					this.loading = false
					return
				}
				this.fetchGoods()
				if (index === 1) this.fetchFlowBalance()
			},
			goCoinRecords() { uni.redirectTo({ url: '/pages/mall/coin-records' }) },
			fetchFlowBalance() {
				if (!useUserStore().isLogin) {
					this.flowBalance = 0
					return
				}
				getCurrencyBalance('TOKEN').then(res => {
					// 存储单位为token，展示口径 1流量=10000token，保留2位小数
					this.flowBalance = ((Number(res) || 0) / 10000).toFixed(2)
				}).catch(() => {})
			},
			// 拉取收藏ID集合，用于商品列表星标回显(未登录跳过)
			refreshFavIds() {
				if (!useUserStore().isLogin) {
					this.favIds = []
					return Promise.resolve([])
				}
				return getFavoriteIds().then(ids => {
					this.favIds = ids || []
					this.list.forEach(item => {
						item.fav = this.favIds.includes(item.id)
					})
					return this.favIds
				}).catch(() => [])
			},
			onSearch() {
				this.fetchGoods()
			},
			onFav(item) {
				if (!useUserStore().isLogin) {
					uni.navigateTo({
						url: '/pages/login/login'
					})
					return
				}
				// 先本地翻转，失败后回滚(错误提示由 request 统一处理)
				const target = !item.fav
				item.fav = target
				const call = target ? addFavorite(item.id) : removeFavorite(item.id)
				call.then(() => {
					// 同步本地收藏ID集合
					if (target) {
						if (!this.favIds.includes(item.id)) this.favIds.push(item.id)
					} else {
						this.favIds = this.favIds.filter(id => id !== item.id)
					}
				}).catch(() => {
					item.fav = !target
				})
			},
			onPkgClick(item) {
				this.selectedPkgId = item.id
			},
			async onBuy() {
				if (!this.selectedPkgId || !this.selectedPkg) {
					uni.showToast({
						title: '请先选择流量包',
						icon: 'none'
					})
					return
				}
				// 未登录先去登录
				if (!useUserStore().isLogin) {
					uni.navigateTo({
						url: '/pages/login/login'
					})
					return
				}
				// 未成年人保护/未实名预检(未实名跳实名页，保护模式期间无法充值)
				if (!(await assertPayAllowed())) return
				// 打开选择支付方式弹窗
				if (!this.payOptions.length) this.fetchPayOptions()
				this.payShow = true
			},
			// 关闭弹窗：播放滑出动画后再隐藏
			closePay() {
				if (this.payClosing) return
				this.payClosing = true
				setTimeout(() => {
					this.payShow = false
					this.payClosing = false
				}, 250)
			},
			async confirmPay() {
				const opt = this.payOptions.find(p => p.key === this.payChannel)
				// 客户端当前仅支持支付宝与直接支付，其余渠道提示暂未开放（同会员购买）
				if (!opt || (opt.key !== 'alipay' && opt.key !== 'direct')) {
					uni.showToast({
						title: '该支付方式暂未开放',
						icon: 'none'
					})
					return
				}
				this.closePay()
				// 商品下单：按所选渠道路由，直接支付渠道服务端下单即完成支付履约
				uni.showLoading({
					title: '正在唤起支付'
				})
				try {
					const res = await buyGoods(this.selectedPkgId, opt.code, this.getClientType())
					if (res && res.payType === 4) {
						uni.hideLoading()
						uni.showToast({
							title: '支付成功',
							icon: 'success'
						})
						this.fetchFlowBalance()
						return
					}
					this.launchAlipay(res && res.payBody)
				} catch (e) {}
				uni.hideLoading()
			},
			// 当前运行终端标识(条件编译)：app-原生APP支付 h5-手机网站支付
			getClientType() {
				// #ifdef APP-PLUS
				return 'app'
				// #endif
				// #ifdef H5
				return 'h5'
				// #endif
				return 'h5'
			},
			/**
			 * 拉起支付宝：
			 * H5 注入后端返回的收银台表单 HTML 自动提交跳转；
			 * App 用 order 字符串通过 uni.requestPayment 原生拉起支付宝
			 */
			launchAlipay(payBody) {
				if (!payBody) {
					uni.showToast({
						title: '支付凭证为空',
						icon: 'none'
					})
					return
				}
				// #ifdef H5
				const div = document.createElement('div')
				div.innerHTML = payBody
				document.body.appendChild(div)
				const form = div.querySelector('form')
				if (form) {
					form.submit()
				} else {
					uni.showToast({
						title: '支付凭证异常',
						icon: 'none'
					})
				}
				// #endif
				// #ifdef APP-PLUS
				uni.requestPayment({
					provider: 'alipay',
					orderInfo: payBody,
					success: () => {
						// 支付结果以服务端异步回调为准，此处仅做UX提示
						uni.showToast({
							title: '支付成功',
							icon: 'success'
						})
					},
					fail: (err) => {
						if (err && err.errMsg && err.errMsg.indexOf('cancel') === -1) {
							uni.showToast({
								title: '支付未完成',
								icon: 'none'
							})
						}
					}
				})
				// #endif
				// #ifndef H5 || APP-PLUS
				uni.showToast({
					title: '该端暂未开放支付',
					icon: 'none'
				})
				// #endif
			},
			onGoodsClick(item) {
				if (this.catIndex === 2) {
					uni.redirectTo({
						url: '/pages/mall/gacha-detail?id=' + item.id + '&name=' + encodeURIComponent(item.name || '神秘盲盒')
					})
					return
				}
				uni.redirectTo({
					url: '/pages/mall/goods-detail?id=' + item.id
				})
			},
			onEntry(name) {
				if (!useUserStore().isLogin) {
					uni.navigateTo({
						url: '/pages/login/login'
					})
					return
				}
				if (name === '收藏夹') {
					uni.navigateTo({
						url: '/pages/mall/cart-favorites?tab=fav'
					})
					return
				}
				if (name === '购物车') {
					uni.navigateTo({
						url: '/pages/mall/cart-favorites?tab=cart'
					})
					return
				}
				uni.navigateTo({
					url: '/pages/mall/orders'
				})
			},
			onTabChange(index) {
				if (index === 3) return
				if (index === 2) {
					uni.navigateTo({
						url: '/pages/live/live'
					})
					return
				}
				getApp().globalData.activeTab = index
				if (index === 1) {
					uni.reLaunch({
						url: '/pages/community/community'
					})
					return
				}
				if (index === 4) {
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
				uni.reLaunch({
					url: '/pages/index/index'
				})
			}
		}
	}
</script>

<style>
	page {
		background-color: #f7f8fa;
	}
</style>

<style scoped>
	.page {
		min-height: 100vh;
		background-color: #f7f8fa;
		box-sizing: border-box;
		padding-bottom: calc(170rpx + env(safe-area-inset-bottom));
		transition: background-color 0.4s ease;
	}

	/* 流量 tab 使用暖米黄背景（设计稿） */
	.page.page-flow {
		background-color: #faf3e0;
	}

	.status-bar {
		width: 100%;
		height: var(--status-bar-height, 0px);
	}

	/* 顶部栏 */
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

	.header-entries {
		display: flex;
		align-items: center;
		gap: 36rpx;
	}

	.entry {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 4rpx;
	}

	.entry-icon {
		width: 44rpx;
		height: 44rpx;
	}

	.entry-txt {
		font-size: 22rpx;
		color: #111;
	}

	/* 搜索栏 */
	.search {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin: 10rpx 30rpx 8rpx;
		padding: 0 28rpx;
		height: 76rpx;
		background: #333;
		border-radius: 999rpx;
	}

	.search-ipt {
		flex: 1;
		min-width: 0;
		height: 76rpx;
		line-height: 76rpx;
		font-size: 26rpx;
		color: #fff;
		/* uni-app input 默认白底，会撑破黑色搜索栏，必须显式透明 */
		background-color: transparent;
	}

	.search-ph {
		color: rgba(255, 255, 255, 0.7);
	}

	.search-right {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		gap: 16rpx;
		padding-left: 20rpx;
	}

	.camera {
		width: 36rpx;
		height: 36rpx;
	}

	.divider {
		width: 2rpx;
		height: 28rpx;
		background: rgba(255, 255, 255, 0.4);
	}

	.search-btn {
		font-size: 26rpx;
		color: #fff;
	}

	/* 分类 Tabs */
	.tabs {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 20rpx 30rpx;
	}

	.tab-list {
		display: flex;
		gap: 40rpx;
	}

	.records-link {
		font-size: 19rpx;
		color: #999;
	}

	.tab-item {
		font-size: 34rpx;
		color: #9a9aa0;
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

	/* 加载 / 空态 */
	.goods-state {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 140rpx 0;
	}

	.state-text {
		font-size: 26rpx;
		color: #a0a0a0;
	}

	/* 商品双列列表（手表 / 盲盒共用） */
	.grid {
		display: flex;
		gap: 20rpx;
		padding: 0 30rpx;
	}

	.col {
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

	.cover {
		width: 100%;
		height: 340rpx;
		background: #eceef2;
	}

	.cover-tall {
		height: 500rpx;
	}

	.cover-img {
		width: 100%;
		height: 100%;
	}

	.body {
		padding: 20rpx 22rpx 24rpx;
	}

	.name {
		font-size: 28rpx;
		color: #111;
		line-height: 1.4;
		display: block;
	}

	.sub {
		display: block;
		margin-top: 8rpx;
		font-size: 24rpx;
		color: #b0b0b5;
	}

	.foot {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-top: 18rpx;
	}

	.price {
		display: flex;
		align-items: baseline;
		gap: 6rpx;
	}

	.symbol {
		font-size: 24rpx;
		font-weight: 700;
		color: #111;
	}

	.num {
		font-size: 34rpx;
		font-weight: 700;
		color: #111;
	}

	.unit {
		font-size: 24rpx;
		color: #9a9aa0;
	}

	.fav {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 56rpx;
		height: 56rpx;
	}

	.fav-icon {
		width: 44rpx;
		height: 44rpx;
	}

	/* 流量 tab */
	.flow-wrap {
		padding: 0 30rpx;
	}

	.flow-banner {
		position: relative;
		display: flex;
		align-items: center;
		/* 与 SVG 原图等比：690rpx 宽 × (134/358) ≈ 258rpx 高，完整展示不裁切 */
		height: 258rpx;
		padding: 0 40rpx;
		border-radius: 32rpx;
		overflow: hidden;
	}

	.flow-bg {
		position: absolute;
		left: 0;
		top: 0;
		width: 100%;
		height: 100%;
	}

	.flow-info {
		position: relative;
		z-index: 1;
		display: flex;
		flex-direction: column;
	}

	.flow-label {
		font-size: 26rpx;
		color: #6b5210;
	}

	.flow-num {
		margin-top: 12rpx;
		font-size: 72rpx;
		font-weight: 700;
		color: #111;
	}

	.pkg-grid {
		display: flex;
		flex-wrap: wrap;
		gap: 24rpx;
		margin-top: 30rpx;
	}

	.pkg-card {
		width: calc((100% - 48rpx) / 3);
		/* 页面内容区 690rpx，卡片宽 (690-48)/3=214rpx，高度取同值保持正方形 */
		height: 214rpx;
		box-sizing: border-box;
		/* Figma: 渐变底 + 白描边 + 暖色投影 */
		background: linear-gradient(180deg, #fdf9f4 0%, #fcf7f0 100%);
		border: 1rpx solid #ffffff;
		box-shadow: 0 4rpx 10rpx #f0e0cc;
		border-radius: 32rpx;
		padding: 14rpx 12rpx 12rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
		overflow: hidden;
	}

	.pkg-card.selected {
		border: 3rpx solid #f7c948;
		background: #fff7dc;
	}

	.pkg-coin {
		/* 画布比例 66:54，120 宽对应 98 高，正好消除正方形容器的上下留白 */
		width: 120rpx;
		height: 98rpx;
	}

	.pkg-name {
		margin-top: 4rpx;
		height: 30rpx;
		line-height: 30rpx;
		font-size: 24rpx;
		color: #55555c;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		max-width: 100%;
	}

	.pkg-price {
		margin-top: auto;
		width: 100%;
		box-sizing: border-box;
		padding: 4rpx 0;
		display: flex;
		align-items: baseline;
		justify-content: center;
		gap: 4rpx;
		background: #ffe9a6;
		border-radius: 999rpx;
	}

	.pkg-symbol {
		font-size: 18rpx;
		font-weight: 700;
		color: #111;
	}

	.pkg-num {
		font-size: 26rpx;
		font-weight: 700;
		color: #111;
	}

	.buy-bar {
		margin-top: 72rpx;
	}

	.buy-btn {
		height: 96rpx;
		background: #333;
		border-radius: 999rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 32rpx;
		font-weight: 700;
		color: #fff;
	}

	.list-bottom-space {
		height: 40rpx;
	}

	/* 选择支付方式弹窗（同会员购买） */
	.pay-mask {
		position: fixed;
		left: 0;
		top: 0;
		right: 0;
		bottom: 0;
		background-color: rgba(0, 0, 0, 0.4);
		z-index: 1199;
		animation: payMaskIn 0.25s ease-out both;
		touch-action: manipulation;
	}

	.pay-popup {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 1200;
		background-color: #ffffff;
		border-radius: 32rpx 32rpx 0 0;
		padding: 24rpx 44rpx calc(48rpx + env(safe-area-inset-bottom));
		animation: payPopupIn 0.3s cubic-bezier(0.22, 0.8, 0.36, 1) both;
	}

	@keyframes payMaskIn {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}

	@keyframes payPopupIn {
		from {
			transform: translateY(100%);
			opacity: 0.6;
		}
		to {
			transform: translateY(0);
			opacity: 1;
		}
	}

	.pay-mask.closing {
		animation: payMaskOut 0.25s ease-in both;
	}

	.pay-popup.closing {
		animation: payPopupOut 0.25s ease-in both;
	}

	@keyframes payMaskOut {
		from {
			opacity: 1;
		}
		to {
			opacity: 0;
		}
	}

	@keyframes payPopupOut {
		from {
			transform: translateY(0);
			opacity: 1;
		}
		to {
			transform: translateY(100%);
			opacity: 0.6;
		}
	}

	.pay-close {
		width: 56rpx;
		height: 56rpx;
		border-radius: 50%;
		background-color: #f2f2f4;
		display: flex;
		align-items: center;
		justify-content: center;
		touch-action: manipulation;
	}

	.pay-close-ico {
		font-size: 26rpx;
		color: #6f6f75;
	}

	.pay-amount-wrap {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 32rpx 0 40rpx;
	}

	.pay-amount {
		font-size: 56rpx;
		font-weight: 800;
		color: #0b0b0c;
	}

	.pay-goods {
		margin-top: 8rpx;
		font-size: 26rpx;
		color: #9a9aa0;
	}

	.pay-list {
		border-top: 1rpx solid #f2f2f4;
		padding-top: 12rpx;
		margin-bottom: 40rpx;
	}

	.pay-item {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
		height: 104rpx;
		/* 消除移动端浏览器点击 300ms 延迟 */
		touch-action: manipulation;
	}

	.pay-item-left {
		display: flex;
		flex-direction: row;
		align-items: center;
	}

	.pay-icon {
		width: 56rpx;
		height: 56rpx;
		border-radius: 50%;
	}

	.pay-name {
		margin-left: 20rpx;
		font-size: 30rpx;
		color: #0b0b0c;
	}

	.pay-check {
		width: 40rpx;
		height: 40rpx;
		border-radius: 50%;
		border: 2rpx solid #d9d9de;
		display: flex;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
	}

	.pay-check.checked {
		background-color: #0b0b0c;
		border-color: #0b0b0c;
	}

	.pay-check-ico {
		font-size: 24rpx;
		color: #ffffff;
	}

	.pay-confirm {
		margin-top: 0;
		height: 108rpx;
		background-color: #131313;
		border-radius: 999rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		touch-action: manipulation;
	}

	.pay-confirm-hover {
		opacity: 0.85;
	}

	.pay-confirm-txt {
		font-size: 32rpx;
		font-weight: 700;
		color: #ffffff;
	}
</style>
