<template>
	<view class="page">
		<!-- 固定顶部导航 -->
		<page-nav title="确认购买" bg="#f5f6f8" />

		<!-- 收货地址卡片 -->
		<view class="card addr-card" @click="chooseAddress">
			<view class="addr-row">
				<view class="addr-pin"></view>
				<view class="addr-main">
					<view class="addr-line1">
						<text class="addr-tag" v-if="address && address.isDefault === 1">默认</text>
						<text class="addr-name" v-if="address">{{ address.receiverName }}</text>
						<text class="addr-phone" v-if="address">{{ maskPhone(address.receiverPhone) }}</text>
					</view>
					<view class="addr-line2">
						<text class="addr-detail">{{ addressText }}</text>
					</view>
				</view>
				<view class="addr-arrow"></view>
			</view>
		</view>

		<!-- 商品卡片 -->
		<view class="card goods-card">
			<view class="goods-row">
				<image class="goods-cover" :src="goods.cover" mode="aspectFill" />
				<view class="goods-info">
					<text class="goods-name">{{ goods.name }}</text>
					<text class="goods-sell">{{ sellPoints }}</text>
					<view class="goods-bottom">
						<view class="goods-price-wrap">
							<text class="price-symbol">¥</text>
							<text class="price-num">{{ fmtPrice(goods.price) }}</text>
						</view>
						<view class="stepper">
							<view class="step-btn" hover-class="step-hover" @click="changeQty(-1)">
								<text class="step-txt">−</text>
							</view>
							<text class="step-num">{{ quantity }}</text>
							<view class="step-btn" hover-class="step-hover" @click="changeQty(1)">
								<text class="step-txt">+</text>
							</view>
						</view>
					</view>
				</view>
			</view>
			<view class="info-rows">
				<view class="info-row">
					<text class="info-label">配送方式</text>
					<text class="info-value">顺丰包邮 · 预计后日达</text>
				</view>
				<view class="info-row">
					<text class="info-label">服务保障</text>
					<text class="info-value">正品保证 · 7天无理由退换</text>
				</view>
				<view class="info-row info-row-top">
					<text class="info-label">订单备注</text>
					<input class="remark-input" v-model="remark" placeholder="选填，可填写配送时间需求"
						placeholder-class="remark-placeholder" :maxlength="100" />
				</view>
			</view>
		</view>

		<!-- 金额明细卡片 -->
		<view class="card amount-card">
			<view class="amount-row">
				<text class="amount-label">商品金额</text>
				<text class="amount-value">¥ {{ fmtPrice(goodsAmount) }}</text>
			</view>
			<view class="amount-row">
				<text class="amount-label">运费</text>
				<text class="amount-value">¥ 0.00</text>
			</view>
			<view class="amount-row">
				<text class="amount-label">优惠减免</text>
				<text class="amount-value amount-discount">- ¥ 0.00</text>
			</view>
			<view class="amount-row amount-final">
				<text class="amount-final-label">实付款</text>
				<text class="amount-final-value">¥ {{ fmtPrice(payAmount) }}</text>
			</view>
		</view>

		<!-- 支付方式卡片 -->
		<view class="card pay-card">
			<text class="pay-title">支付方式</text>
			<view class="pay-item" v-for="p in visiblePayOptions" :key="p.key" @click="payChannel = p.key">
				<view class="pay-item-left">
					<image class="pay-icon" :src="p.icon" mode="aspectFit" />
					<text class="pay-name">{{ p.name }}</text>
				</view>
				<view class="pay-radio" :class="{ checked: payChannel === p.key }"></view>
			</view>
		</view>

		<!-- 底部合计与支付 -->
		<view class="footer-safe"></view>
		<view class="footer">
			<view class="total-wrap">
				<text class="total-label">合计</text>
				<text class="total-symbol">¥</text>
				<text class="total-num">{{ fmtPrice(payAmount) }}</text>
			</view>
			<view class="pay-btn" hover-class="pay-btn-hover" @click="submitOrder">
				<text class="pay-btn-txt">立即支付</text>
			</view>
		</view>
	</view>
</template>

<script>
	/**
	 * 确认购买页(实物商品下单)：收货地址 + 商品数量 + 金额明细 + 支付方式 + 立即支付
	 *
	 * 调用方式：由商品详情页(手表分类)携带商品数据跳转
	 *   uni.navigateTo({
	 *     url: '/pages/mall/confirm-order?data=' + encodeURIComponent(JSON.stringify(goods)),
	 *     data: { id, name, cover, price, goodsCategory }
	 *   })
	 */
	import pageNav from '@/pages/component/page-nav.vue'
	import {
		buyGoods,
		getPayChannels
	} from '@/api/mall.js'
	import {
		getMyAddresses
	} from '@/api/address.js'
	import {
		useUserStore
	} from '@/store/user.js'

	// 卖点标签为设计稿内置文案，待后端补充商品扩展字段后替换
	const DEFAULT_SELL_POINTS = 'AI交互 · 健康监测 · 蓝牙通话'

	// 各支付渠道名称兜底映射(优先以后端 /pay/channels 配置为准)
	const PAY_CHANNEL_TEXT = {
		1: '微信支付',
		2: '支付宝',
		3: '云闪付',
		4: '直接支付'
	}

	export default {
		components: {
			pageNav
		},
		data() {
			return {
				goods: {
					id: null,
					name: '',
					cover: '',
					price: 0,
					goodsCategory: null
				},
				sellPoints: DEFAULT_SELL_POINTS,
				// 收货地址(onLoad 从接口拉取默认地址，可从地址选择页回传更换)
				address: null,
				quantity: 1,
				remark: '',
				// 支付方式(后端配置，onLoad 时拉取)
				payChannel: '',
				isIos: false,
				payOptions: [],
				submitting: false
			}
		},
		onLoad(options) {
			this.isIos = uni.getSystemInfoSync().platform === 'ios'
			try {
				if (options && options.data) {
					const goods = JSON.parse(decodeURIComponent(options.data))
					if (goods && goods.id) {
						this.goods = goods
					}
				}
			} catch (e) {}
			if (!this.goods.id) {
				uni.showToast({
					title: '商品信息加载失败',
					icon: 'none'
				})
				setTimeout(() => {
					uni.navigateBack()
				}, 1500)
				return
			}
			this.fetchPayOptions()
			this.fetchDefaultAddress()
		},
		computed: {
			addressText() {
				const a = this.address
				if (!a || !a.receiverName) return '请选择收货地址'
				return `${a.province}${a.city}${a.district}${a.detailAddress}`
			},
			goodsAmount() {
				return Number(this.goods.price || 0) * this.quantity
			},
			payAmount() {
				// 运费/优惠暂无数据来源，实付款=商品金额
				return this.goodsAmount
			},
			// 展示的支付方式：仅 iOS 展示的渠道(platform=ios)在非 iOS 设备剔除
			visiblePayOptions() {
				return this.payOptions.filter(p => !p.platform || p.platform === 'all' || this.isIos)
			}
		},
		methods: {
			fmtPrice(value) {
				return Number(value || 0).toFixed(2)
			},
			maskPhone(phone) {
				if (!phone || phone.length < 7) return phone
				return phone.slice(0, 3) + '****' + phone.slice(-4)
			},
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
			// 拉取默认收货地址(无地址时展示空态，由用户进入地址页新增)
			async fetchDefaultAddress() {
				try {
					const list = await getMyAddresses() || []
					if (list.length) {
						this.address = list.find(a => a.isDefault === 1) || list[0]
					}
				} catch (e) {}
			},
			// 调整购买数量(1~99)
			changeQty(delta) {
				const next = this.quantity + delta
				if (next < 1) {
					uni.showToast({
						title: '至少购买1件',
						icon: 'none'
					})
					return
				}
				if (next > 99) {
					uni.showToast({
						title: '单笔最多购买99件',
						icon: 'none'
					})
					return
				}
				this.quantity = next
			},
			// 打开收货地址选择页(选择模式)，选中后回传
			chooseAddress() {
				uni.navigateTo({
					url: '/pages/my/address?mode=select',
					events: {
						addressSelected: (item) => {
							if (item) {
								this.address = item
							}
						}
					}
				})
			},
			// 提交订单：校验地址与支付方式后按渠道路由
			async submitOrder() {
				if (this.submitting) return
				if (!this.address || !this.address.receiverName) {
					uni.showToast({
						title: '请选择收货地址',
						icon: 'none'
					})
					return
				}
				const opt = this.payOptions.find(p => p.key === this.payChannel)
				// 客户端当前仅支持支付宝与直接支付，其余渠道提示暂未开放
				if (!opt || (opt.key !== 'alipay' && opt.key !== 'direct')) {
					uni.showToast({
						title: '该支付方式暂未开放',
						icon: 'none'
					})
					return
				}
				this.submitting = true
				uni.showLoading({
					title: '正在提交订单'
				})
				try {
					const res = await buyGoods(this.goods.id, opt.code, this.getClientType(), this.quantity)
					uni.hideLoading()
					if (res && res.payType === 4) {
						// 直接支付渠道：服务端已直接完成支付履约
						uni.showToast({
							title: '支付成功',
							icon: 'success'
						})
						setTimeout(() => {
							uni.redirectTo({
								url: '/pages/mall/orders'
							})
						}, 1200)
						return
					}
					this.launchAlipay(res && res.payBody)
				} catch (e) {}
				this.submitting = false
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
						setTimeout(() => {
							uni.redirectTo({
								url: '/pages/mall/orders'
							})
						}, 1200)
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
		background-color: #f5f6f8;
	}
</style>

<style scoped>
	.page {
		min-height: 100vh;
		background-color: #f5f6f8;
		color: #1a1a1a;
		font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue',
			'Microsoft YaHei', sans-serif;
		box-sizing: border-box;
	}

	/* 通用卡片 */
	.card {
		background-color: #ffffff;
		border-radius: 24rpx;
		margin: 24rpx 24rpx 0;
		box-sizing: border-box;
	}

	/* 收货地址卡片 */
	.addr-card {
		padding: 36rpx 32rpx;
	}

	.addr-row {
		display: flex;
		flex-direction: row;
		align-items: center;
	}

	.addr-pin {
		width: 32rpx;
		height: 32rpx;
		flex-shrink: 0;
		margin-right: 20rpx;
		background-color: #ee4a56;
		-webkit-mask-repeat: no-repeat;
		mask-repeat: no-repeat;
		-webkit-mask-position: center;
		mask-position: center;
		-webkit-mask-size: contain;
		mask-size: contain;
		-webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0116 0z'/%3E%3Ccircle cx='12' cy='10' r='3'/%3E%3C/svg%3E");
		mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0116 0z'/%3E%3Ccircle cx='12' cy='10' r='3'/%3E%3C/svg%3E");
	}

	.addr-main {
		flex: 1;
		min-width: 0;
	}

	.addr-line1 {
		display: flex;
		flex-direction: row;
		align-items: center;
		flex-wrap: wrap;
	}

	.addr-tag {
		font-size: 22rpx;
		color: #ffffff;
		background-color: #ee4a56;
		border-radius: 8rpx;
		padding: 4rpx 14rpx;
		margin-right: 14rpx;
	}

	.addr-name {
		font-size: 32rpx;
		font-weight: 600;
		color: #1a1a1a;
		margin-right: 16rpx;
	}

	.addr-phone {
		font-size: 28rpx;
		color: #6b6b70;
	}

	.addr-line2 {
		margin-top: 14rpx;
	}

	.addr-detail {
		font-size: 26rpx;
		color: #6b6b70;
		line-height: 1.5;
	}

	.addr-arrow {
		width: 16rpx;
		height: 16rpx;
		flex-shrink: 0;
		margin-left: 16rpx;
		border-top: 3rpx solid #9a9aa0;
		border-right: 3rpx solid #9a9aa0;
		transform: rotate(45deg);
	}

	/* 商品卡片 */
	.goods-card {
		padding: 32rpx;
	}

	.goods-row {
		display: flex;
		flex-direction: row;
		align-items: flex-start;
	}

	.goods-cover {
		width: 160rpx;
		height: 160rpx;
		border-radius: 16rpx;
		background-color: #f5f6f8;
		flex-shrink: 0;
	}

	.goods-info {
		flex: 1;
		min-width: 0;
		margin-left: 24rpx;
		display: flex;
		flex-direction: column;
	}

	.goods-name {
		font-size: 32rpx;
		font-weight: 600;
		color: #1a1a1a;
		line-height: 1.4;
	}

	.goods-sell {
		font-size: 24rpx;
		color: #9a9aa0;
		margin-top: 10rpx;
	}

	.goods-bottom {
		margin-top: 20rpx;
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
	}

	.goods-price-wrap {
		display: flex;
		flex-direction: row;
		align-items: baseline;
		color: #ee4a56;
	}

	.price-symbol {
		font-size: 24rpx;
		font-weight: 600;
	}

	.price-num {
		font-size: 36rpx;
		font-weight: 600;
		margin-left: 4rpx;
	}

	/* 数量步进器 */
	.stepper {
		display: flex;
		flex-direction: row;
		align-items: center;
		background-color: #f5f6f8;
		border-radius: 999rpx;
		padding: 6rpx;
	}

	.step-btn {
		width: 52rpx;
		height: 52rpx;
		border-radius: 50%;
		background-color: #ffffff;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.step-hover {
		opacity: 0.7;
	}

	.step-txt {
		font-size: 30rpx;
		color: #1a1a1a;
		line-height: 1;
	}

	.step-num {
		font-size: 28rpx;
		color: #1a1a1a;
		min-width: 64rpx;
		text-align: center;
	}

	/* 配送/保障/备注 */
	.info-rows {
		margin-top: 28rpx;
		border-top: 1rpx solid #f2f2f4;
		padding-top: 8rpx;
	}

	.info-row {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
		padding: 20rpx 0;
	}

	.info-row-top {
		align-items: flex-start;
	}

	.info-label {
		font-size: 28rpx;
		color: #6b6b70;
		flex-shrink: 0;
	}

	.info-value {
		font-size: 28rpx;
		color: #1a1a1a;
		text-align: right;
	}

	.remark-input {
		flex: 1;
		margin-left: 40rpx;
		font-size: 28rpx;
		color: #1a1a1a;
		text-align: right;
	}

	.remark-placeholder {
		color: #c0c0c6;
	}

	/* 金额明细卡片 */
	.amount-card {
		padding: 32rpx;
	}

	.amount-row {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
		padding: 12rpx 0;
	}

	.amount-label {
		font-size: 28rpx;
		color: #6b6b70;
	}

	.amount-value {
		font-size: 28rpx;
		color: #1a1a1a;
	}

	.amount-discount {
		color: #6b6b70;
	}

	.amount-final {
		margin-top: 16rpx;
		border-top: 1rpx solid #f2f2f4;
		padding-top: 28rpx;
	}

	.amount-final-label {
		font-size: 30rpx;
		font-weight: 600;
		color: #1a1a1a;
	}

	.amount-final-value {
		font-size: 36rpx;
		font-weight: 600;
		color: #ee4a56;
	}

	/* 支付方式卡片 */
	.pay-card {
		padding: 32rpx;
	}

	.pay-title {
		font-size: 32rpx;
		font-weight: 600;
		color: #1a1a1a;
	}

	.pay-item {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
		padding: 28rpx 0 8rpx;
	}

	.pay-item-left {
		display: flex;
		flex-direction: row;
		align-items: center;
	}

	.pay-icon {
		width: 44rpx;
		height: 44rpx;
		border-radius: 50%;
		margin-right: 20rpx;
	}

	.pay-name {
		font-size: 30rpx;
		color: #1a1a1a;
	}

	.pay-radio {
		width: 36rpx;
		height: 36rpx;
		border-radius: 50%;
		border: 3rpx solid #d9d9de;
		box-sizing: border-box;
	}

	.pay-radio.checked {
		border-color: #ee4a56;
		background-color: #ee4a56;
		position: relative;
	}

	.pay-radio.checked::after {
		content: '';
		position: absolute;
		left: 50%;
		top: 50%;
		width: 16rpx;
		height: 9rpx;
		border-left: 4rpx solid #ffffff;
		border-bottom: 4rpx solid #ffffff;
		transform: translate(-50%, -65%) rotate(-45deg);
	}

	/* 底部合计与支付 */
	.footer-safe {
		height: calc(150rpx + env(safe-area-inset-bottom));
	}

	.footer {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		background-color: #ffffff;
		padding: 20rpx 32rpx calc(20rpx + env(safe-area-inset-bottom));
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
		box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.04);
	}

	.total-wrap {
		display: flex;
		flex-direction: row;
		align-items: baseline;
	}

	.total-label {
		font-size: 28rpx;
		color: #1a1a1a;
		margin-right: 12rpx;
	}

	.total-symbol {
		font-size: 26rpx;
		font-weight: 600;
		color: #ee4a56;
	}

	.total-num {
		font-size: 40rpx;
		font-weight: 600;
		color: #ee4a56;
		margin-left: 4rpx;
	}

	.pay-btn {
		width: 280rpx;
		height: 92rpx;
		border-radius: 999rpx;
		background: linear-gradient(90deg, #f25a5a, #ee4a56);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.pay-btn-hover {
		opacity: 0.85;
	}

	.pay-btn-txt {
		font-size: 32rpx;
		font-weight: 500;
		color: #ffffff;
	}
</style>
