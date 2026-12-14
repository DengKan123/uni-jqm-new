<template>
	<view class="page">
		<view class="status-bar"></view>

		<!-- 顶部导航：返回 + 收藏 -->
		<view class="nav-bar">
			<view class="nav-btn" @click="onBack">
				<image class="nav-icon" :src="toSrc(SVG_BACK)" mode="aspectFit" />
			</view>
			<view class="nav-btn" @click="onFav">
				<image class="nav-icon" :src="toSrc(fav ? SVG_STAR_FILL : SVG_STAR_LINE)" mode="aspectFit" />
			</view>
		</view>

		<!-- 加载态 -->
		<view v-if="loading" class="state-wrap">
			<text class="state-text">加载中…</text>
		</view>

		<template v-else-if="goods.id">
			<!-- 商品大图 -->
			<view class="hero">
				<image class="hero-img" :src="goods.cover" mode="aspectFit" />
			</view>

			<!-- 信息区 -->
			<view class="info">
				<view class="price-row">
					<text class="p-symbol">¥</text>
					<text class="p-num">{{ fmtPrice(goods.price) }}</text>
				</view>
				<text class="name">{{ goods.name }}</text>

				<!-- 卖点标签（后端暂无字段，先展示内置文案） -->
				<view class="tags">
					<view class="tag" :class="{ hot: i === 0 }" v-for="(t, i) in tags" :key="t">
						<text>{{ t }}</text>
					</view>
				</view>

				<!-- 商品描述（后端暂无字段，先展示内置文案） -->
				<text class="desc">{{ desc }}</text>

				<!-- 服务承诺(后端返回，兜底内置文案) -->
				<view class="srv-row">
					<text class="srv-label">服务</text>
					<text class="srv-item" v-for="s in serviceItems" :key="s">{{ s }}</text>
				</view>
			</view>

			<view class="divider"></view>

			<!-- 商品详情 -->
			<view class="detail-sec">
				<text class="sec-title">商品详情</text>
				<view class="detail-media" v-for="(img, i) in detailImages" :key="img">
					<image class="detail-img" :src="img" mode="aspectFit" />
				</view>
			</view>
		</template>

		<view v-else class="state-wrap">
			<text class="state-text">商品不存在或已下架</text>
		</view>

		<view class="bottom-space"></view>

		<!-- 底部操作栏 -->
		<view class="bottom-bar">
			<view class="cs" @click="onService">
				<image class="cs-icon" :src="toSrc(SVG_HEADSET)" mode="aspectFit" />
				<text class="cs-txt">客服</text>
			</view>
			<view class="cart-btn" @click="onAddCart">
				<image class="cart-icon" :src="toSrc(SVG_CART_PLUS)" mode="aspectFit" />
			</view>
			<view class="buy-btn" hover-class="buy-hover" @click="onBuy">
				<text>确认购买</text>
			</view>
		</view>

		<!-- 选择支付方式弹窗（同商城购买） -->
		<view class="pay-mask" :class="{ closing: payClosing }" v-if="payShow" @click="closePay"></view>
		<view class="pay-popup" :class="{ closing: payClosing }" v-if="payShow">
			<view class="pay-close" @click="closePay">
				<text class="pay-close-ico">✕</text>
			</view>
			<view class="pay-amount-wrap">
				<text class="pay-amount">¥{{ payAmount }}</text>
				<text class="pay-goods">{{ goods.name }}</text>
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
	import {
		getGoodsDetail,
		buyGoods,
		addCart,
		addFavorite,
		removeFavorite,
		getFavoriteIds,
		getPayChannels
	} from '@/api/mall.js'
	import {
		useUserStore
	} from '@/store/user.js'

	const SVG_BACK =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M15 4.5L7.5 12l7.5 7.5'/></svg>"
	const SVG_STAR_FILL =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='#f7c948'><path d='M12 3.2l2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z'/></svg>"
	const SVG_STAR_LINE =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='1.8' stroke-linejoin='round'><path d='M12 3.2l2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z'/></svg>"
	const SVG_HEADSET =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M4 13a8 8 0 0 1 16 0'/><rect x='3' y='13' width='4' height='6' rx='2'/><rect x='17' y='13' width='4' height='6' rx='2'/><path d='M19 19v1.2a2.3 2.3 0 0 1-2.3 2.3H13'/></svg>"
	const SVG_CART_PLUS =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M3.5 4.5h2l2.4 10.3a1.6 1.6 0 0 0 1.6 1.2h7.7a1.6 1.6 0 0 0 1.6-1.2l1.7-7.3H6'/><circle cx='10' cy='20' r='1.4'/><circle cx='17' cy='20' r='1.4'/><path d='M11 7.5h4M13 5.5v4'/></svg>"

	// 卖点标签/描述/服务承诺为设计稿内置文案兜底，后端配置了对应字段后优先展示后端数据
	const DEFAULT_TAGS = ['AI交互', '健康监测', '蓝牙通话', '多运动模式']
	const DEFAULT_DESC =
		'RORO智能手表 采用 1.91 英寸方屏高清表盘，金属拉丝壳搭配亲肤硅胶表带，商务与运动场景都能搭。支持蓝牙通话、心率与血氧监测、多运动模式、热量 / 步数 / 海拔记录、天气推送与消息提醒，续航持久、日常佩戴轻盈。一块表，覆盖健康追踪与智能提醒的全部所需。'
	const DEFAULT_SERVICES = ['正品保证', '后日达']

	// 逗号分隔字符串转数组，空值回退兜底文案
	const splitOrDefault = (value, fallback) => {
		const arr = (value || '').split(',').map(t => t.trim()).filter(Boolean)
		return arr.length ? arr : fallback
	}

	const toSrc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

	export default {
		data() {
			return {
				SVG_BACK,
				SVG_STAR_FILL,
				SVG_STAR_LINE,
				SVG_HEADSET,
				SVG_CART_PLUS,
				goodsId: null,
				goods: {
					id: null,
					name: '',
					cover: '',
					price: 0
				},
				tags: DEFAULT_TAGS,
				desc: DEFAULT_DESC,
				serviceItems: DEFAULT_SERVICES,
				// 商品详情图列表(后端配置，空时回退封面图)
				detailImages: [],
				fav: false,
				loading: true,
				// 支付方式弹窗（同商城购买）
				payShow: false,
				payClosing: false,
				payChannel: '',
				// 当前设备是否 iOS(非 iOS 不展示 platform=ios 的渠道)
				isIos: false,
				// 可用支付方式(后端配置，onShow 时拉取)
				payOptions: []
			}
		},
		onLoad(options) {
			this.goodsId = options.id ? Number(options.id) : null
		},
		onShow() {
			this.isIos = uni.getSystemInfoSync().platform === 'ios'
			this.fetchDetail()
			this.refreshFavState()
			this.fetchPayOptions()
		},
		computed: {
			payAmount() {
				return Number(this.goods.price || 0).toFixed(2)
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
			fetchDetail() {
				if (!this.goodsId) {
					this.loading = false
					return
				}
				this.loading = true
				getGoodsDetail({
					id: this.goodsId
				}).then(g => {
					if (!g || (g.saleState && g.saleState !== 1)) {
						this.goods = {
							id: null,
							name: '',
							cover: '',
							price: 0
						}
						return
					}
					// 主图轮播优先取后端配置的第一张，未配置回退封面图
					const cover = (g.subImages && g.subImages.length) ? g.subImages[0] : g.coverUrl
					this.goods = {
						id: g.id,
						name: g.goodsName,
						cover: cover,
						price: g.price,
						goodsCategory: g.goodsCategory
					}
					this.tags = splitOrDefault(g.sellTags, DEFAULT_TAGS)
					this.desc = g.description || DEFAULT_DESC
					this.serviceItems = splitOrDefault(g.serviceTags, DEFAULT_SERVICES)
					this.detailImages = (g.detailImages && g.detailImages.length) ? g.detailImages : [cover]
				}).catch(() => {
					this.goods = {
						id: null,
						name: '',
						cover: '',
						price: 0
					}
				}).then(() => {
					this.loading = false
				})
			},
			// 星标回显(未登录跳过)
			refreshFavState() {
				if (!useUserStore().isLogin || !this.goodsId) {
					this.fav = false
					return
				}
				getFavoriteIds().then(ids => {
					this.fav = (ids || []).includes(this.goodsId)
				}).catch(() => {})
			},
			onBack() {
				if (getCurrentPages().length > 1) {
					uni.navigateBack()
				} else {
					uni.reLaunch({
						url: '/pages/mall/mall'
					})
				}
			},
			onFav() {
				if (!this.goods.id) return
				if (!useUserStore().isLogin) {
					uni.navigateTo({
						url: '/pages/login/login'
					})
					return
				}
				// 先本地翻转，失败后回滚(错误提示由 request 统一处理)
				const target = !this.fav
				this.fav = target
				const call = target ? addFavorite(this.goodsId) : removeFavorite(this.goodsId)
				call.catch(() => {
					this.fav = !target
				})
			},
			onService() {
				uni.showToast({
					title: '客服功能开发中',
					icon: 'none'
				})
			},
			onAddCart() {
				if (!this.goods.id) return
				if (!useUserStore().isLogin) {
					uni.navigateTo({
						url: '/pages/login/login'
					})
					return
				}
				addCart(this.goodsId, 1).then(() => {
					uni.showToast({
						title: '已加入购物车',
						icon: 'success'
					})
				})
			},
			onBuy() {
				if (!this.goods.id) return
				// 未登录先去登录
				if (!useUserStore().isLogin) {
					uni.navigateTo({
						url: '/pages/login/login'
					})
					return
				}
				// 手表等实物商品：跳转确认购买页(收货地址/数量/金额明细/支付方式)
				if (this.goods.goodsCategory === 1) {
					uni.navigateTo({
						url: '/pages/mall/confirm-order?data=' + encodeURIComponent(JSON.stringify(this.goods))
					})
					return
				}
				// 打开选择支付方式弹窗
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
				// 客户端当前仅支持支付宝与直接支付，其余渠道提示暂未开放（同商城购买）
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
					const res = await buyGoods(this.goodsId, opt.code, this.getClientType())
					if (res && res.payType === 4) {
						uni.hideLoading()
						uni.showToast({
							title: '支付成功',
							icon: 'success'
						})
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
			}
		}
	}
</script>

<style>
	page {
		background-color: #ffffff;
	}
</style>

<style scoped>
	.page {
		min-height: 100vh;
		background-color: #ffffff;
		box-sizing: border-box;
	}

	.status-bar {
		width: 100%;
		height: var(--status-bar-height, 0px);
	}

	/* 顶部导航 */
	.nav-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 16rpx 30rpx;
	}

	.nav-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 64rpx;
		height: 64rpx;
		touch-action: manipulation;
	}

	.nav-icon {
		width: 44rpx;
		height: 44rpx;
	}

	/* 加载 / 空态 */
	.state-wrap {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 200rpx 0;
	}

	.state-text {
		font-size: 26rpx;
		color: #a0a0a0;
	}

	/* 商品大图 */
	.hero {
		height: 700rpx;
		background: #f4f4f6;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.hero-img {
		width: 100%;
		height: 100%;
	}

	/* 信息区 */
	.info {
		padding: 36rpx 36rpx 8rpx;
	}

	.price-row {
		display: flex;
		align-items: baseline;
		gap: 8rpx;
	}

	.p-symbol {
		font-size: 32rpx;
		font-weight: 700;
		color: #fa3e3e;
	}

	.p-num {
		font-size: 60rpx;
		font-weight: 800;
		color: #fa3e3e;
		letter-spacing: -1rpx;
	}

	.name {
		display: block;
		margin-top: 16rpx;
		font-size: 34rpx;
		font-weight: 600;
		color: #111;
		line-height: 1.4;
	}

	/* 卖点标签 */
	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 16rpx;
		margin-top: 24rpx;
	}

	.tag {
		padding: 8rpx 24rpx;
		border-radius: 999rpx;
		background: #f2f3f5;
		font-size: 24rpx;
		color: #9a9aa0;
	}

	/* 首个标签高亮（设计稿金色胶囊） */
	.tag.hot {
		background: #f7c948;
		color: #111;
		font-weight: 600;
	}

	.desc {
		display: block;
		margin-top: 28rpx;
		font-size: 28rpx;
		color: #8a8a90;
		line-height: 1.75;
	}

	/* 服务行 */
	.srv-row {
		display: flex;
		align-items: center;
		gap: 28rpx;
		margin-top: 32rpx;
	}

	.srv-label {
		font-size: 24rpx;
		color: #b0b0b5;
	}

	.srv-item {
		font-size: 24rpx;
		color: #6f6f75;
	}

	.divider {
		height: 1rpx;
		background: #f0f0f2;
		margin: 36rpx 36rpx 0;
	}

	/* 商品详情 */
	.detail-sec {
		padding: 36rpx 36rpx 0;
	}

	.sec-title {
		font-size: 30rpx;
		font-weight: 700;
		color: #111;
	}

	.detail-media {
		margin-top: 24rpx;
		height: 680rpx;
		background: #17181c;
		border-radius: 24rpx;
		overflow: hidden;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.detail-img {
		width: 100%;
		height: 100%;
	}

	.bottom-space {
		height: calc(180rpx + env(safe-area-inset-bottom));
	}

	/* 底部操作栏 */
	.bottom-bar {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 100;
		display: flex;
		align-items: center;
		background: #ffffff;
		padding: 20rpx 30rpx calc(20rpx + env(safe-area-inset-bottom));
		box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.04);
	}

	.cs {
		flex-shrink: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 2rpx;
		width: 88rpx;
		touch-action: manipulation;
	}

	.cs-icon {
		width: 44rpx;
		height: 44rpx;
	}

	.cs-txt {
		font-size: 22rpx;
		color: #111;
	}

	.cart-btn {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 160rpx;
		height: 92rpx;
		margin-left: 24rpx;
		border: 2rpx solid #e8e8ec;
		border-radius: 999rpx;
		touch-action: manipulation;
	}

	.cart-icon {
		width: 44rpx;
		height: 44rpx;
	}

	.buy-btn {
		flex: 1;
		height: 92rpx;
		margin-left: 24rpx;
		background: #fa3e3e;
		border-radius: 999rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 32rpx;
		font-weight: 700;
		color: #fff;
		touch-action: manipulation;
	}

	.buy-hover {
		opacity: 0.85;
	}

	/* 选择支付方式弹窗（同商城购买） */
	.pay-mask {
		position: fixed;
		left: 0;
		top: 0;
		right: 0;
		bottom: 0;
		background-color: rgba(0, 0, 0, 0.4);
		z-index: 998;
		animation: payMaskIn 0.25s ease-out both;
		touch-action: manipulation;
	}

	.pay-popup {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 999;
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
