<template>
	<view class="page">
		<!-- 固定顶部导航 -->
		<page-nav title="订单" />

		<view v-if="order" class="body">
			<!-- 订单状态卡片 -->
			<view class="card status-card">
				<view class="status-top">
					<view class="status-left">
						<text class="status-big">{{ statusText }}</text>
						<text class="status-tip">{{ statusTip }}</text>
					</view>
					<image class="status-icon" :src="statusIconSrc" mode="aspectFit" />
				</view>
				<view class="logistics-pill" v-if="showLogistics" @click="onAction('logistics')">
					<view class="pill-left">
						<image class="truck-icon" :src="truckSrc" mode="aspectFit" />
						<text class="pill-text">【物流信息】商品已发出，请留意查收</text>
					</view>
					<text class="pill-arrow">›</text>
				</view>
			</view>

			<!-- 收货地址（仅实物订单） -->
			<view class="card addr-card" v-if="needAddress">
				<image class="addr-icon" :src="locationSrc" mode="aspectFit" />
				<view class="addr-body">
					<view class="addr-line1">
						<text class="addr-name">张三</text>
						<text class="addr-phone">138****8888</text>
					</view>
					<text class="addr-detail">四川省成都市武侯区XX路88号</text>
				</view>
			</view>

			<!-- 商品与金额 -->
			<view class="card goods-card">
				<view class="item" v-for="item in order.items" :key="item.id">
					<image class="cover" :src="item.coverUrl" mode="aspectFill" />
					<view class="info">
						<text class="name">{{ item.goodsName }}</text>
						<text class="tags">{{ strategy.itemTags(order, item) }}</text>
						<view class="price-row">
							<text class="price">{{ fmtPrice(item.price) }}</text>
							<text class="qty">× {{ item.quantity }}</text>
						</view>
					</view>
				</view>

				<view class="amount-block">
					<view class="amount-row">
						<text class="amount-label">商品总价</text>
						<text class="amount-value">￥ {{ fmtPrice(order.totalAmount) }}</text>
					</view>
					<view class="amount-row">
						<text class="amount-label">运费</text>
						<text class="amount-value">￥ {{ fmtPrice(freightAmount) }}</text>
					</view>
					<view class="amount-row">
						<text class="amount-label">优惠减免</text>
						<text class="amount-value">- ￥ {{ fmtPrice(discountAmount) }}</text>
					</view>
					<view class="pay-row">
						<text class="pay-label">实付款</text>
						<text class="pay-value">￥ {{ fmtPrice(order.payAmount) }}</text>
					</view>
				</view>
			</view>

			<!-- 订单信息 -->
			<view class="card info-card">
				<view class="info-row">
					<text class="info-label">订单编号</text>
					<view class="info-right">
						<text class="info-value">{{ order.orderNo }}</text>
						<text class="copy-link" @click="copyOrderNo">复制</text>
					</view>
				</view>
				<view class="info-row">
					<text class="info-label">下单时间</text>
					<text class="info-value">{{ order.createDate || '-' }}</text>
				</view>
				<view class="info-row">
					<text class="info-label">支付方式</text>
					<text class="info-value">{{ payChannelText }}</text>
				</view>
				<view class="info-row" v-if="order.payDate">
					<text class="info-label">支付时间</text>
					<text class="info-value">{{ order.payDate }}</text>
				</view>
			</view>

			<view class="bottom-space"></view>
		</view>

		<!-- 底部操作栏 -->
		<view class="footer" v-if="order">
			<text class="service-link" @click="onService">联系客服</text>
			<view class="foot-actions">
				<template v-for="act in footerActions" :key="act.key">
					<view class="foot-btn" :class="{ primary: act.primary }" @click="onAction(act.key)">
						<text class="foot-txt" :class="{ primary: act.primary }">{{ actText(act.key) }}</text>
					</view>
				</template>
			</view>
		</view>
	</view>
</template>

<script>
	import {
		resolveOrderKey,
		resolveOrderStrategy,
		ACTION_TEXT,
		goRebuyTarget
	} from '@/utils/order-display.js'
	import {
		getPayChannels
	} from '@/api/mall.js'
	import pageNav from '@/pages/component/page-nav.vue'

	const SVG_STATUS =
		"<svg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 24 24' fill='none' stroke='#F84848' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M3 12l2-8h14l2 8'/><path d='M3 12h5a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2h5'/><path d='M5 12v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7'/></svg>"

	const SVG_TRUCK =
		"<svg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='#66666a' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><rect x='1' y='6' width='14' height='10' rx='1'/><path d='M15 9h4l3 3v4h-7'/><circle cx='6' cy='18' r='1.6'/><circle cx='18' cy='18' r='1.6'/></svg>"

	const SVG_LOCATION =
		"<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z'/><circle cx='12' cy='10' r='3'/></svg>"

	const toSrc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

	/** 各订单类型按支付状态展示的状态说明文案 */
	const STATUS_TIPS = {
		physical: {
			1: '订单待支付，请尽快完成付款',
			2: '商家备货中，请耐心等待发货',
			3: '商品已发出，请留意查收',
			4: '退款申请处理中',
			5: '退款已完成',
			6: '订单已关闭'
		},
		flow: {
			1: '订单待支付，请尽快完成付款',
			2: '充值处理中，到账后将自动通知您',
			3: '流量已到账，请注意查收',
			4: '退款申请处理中',
			5: '退款已完成',
			6: '订单已关闭'
		},
		box: {
			1: '订单待支付，请尽快完成付款',
			2: '开盒处理中，请耐心等待',
			3: '开盒完成，可查看开盒记录',
			4: '退款申请处理中',
			5: '退款已完成',
			6: '订单已关闭'
		},
		vip: {
			1: '订单待支付，请尽快完成付款',
			2: '开通处理中，权益生效后将自动通知您',
			3: '会员权益已生效',
			4: '退款申请处理中',
			5: '退款已完成',
			6: '订单已关闭'
		}
	}

	/** 各支付渠道名称兜底映射(优先以后端 /pay/channels 配置为准) */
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
				statusIconSrc: toSrc(SVG_STATUS),
				truckSrc: toSrc(SVG_TRUCK),
				locationSrc: toSrc(SVG_LOCATION),
				order: null,
				// 支付方式名称映射(渠道编码->名称，后端 /pay/channels 配置)
				payChannelMap: {}
			}
		},
		computed: {
			strategy() {
				return resolveOrderStrategy(this.order)
			},
			orderKey() {
				return resolveOrderKey(this.order)
			},
			statusText() {
				return this.order ? this.strategy.statusText(this.order) : ''
			},
			statusTip() {
				const tips = STATUS_TIPS[this.orderKey] || {}
				return tips[this.order.payState] || ''
			},
			payChannelText() {
				// 优先展示后端返回的支付方式名称(pay.channel-options 配置)
				if (this.order.payChannelName) {
					return this.order.payChannelName
				}
				const map = Object.keys(this.payChannelMap).length ? this.payChannelMap : PAY_CHANNEL_TEXT
				return map[this.order.payChannel] || '-'
			},
			// 流量/盲盒/会员为虚拟商品，无需收货信息
			needAddress() {
				return this.orderKey === 'physical'
			},
			// 实物订单待发货/待收货时展示物流提示
			showLogistics() {
				return this.orderKey === 'physical' && (this.order.payState === 2 || this.order.payState === 3)
			},
			// 优惠减免 = 订单总额 - 实付金额
			discountAmount() {
				const total = Number(this.order.totalAmount || 0)
				const pay = Number(this.order.payAmount || 0)
				return Math.max(total - pay, 0)
			},
			freightAmount() {
				return 0
			},
			// 底部操作按钮：已支付(待履约/已履约)订单统一可申请售后，其余按策略返回
			footerActions() {
				const acts = [...this.strategy.actions(this.order)]
				const canAftersale = this.order.payState === 2 || this.order.payState === 3
				if (canAftersale && !acts.some(a => a.key === 'aftersale')) {
					const idx = acts.findIndex(a => a.primary)
					acts.splice(idx === -1 ? acts.length : idx, 0, {
						key: 'aftersale'
					})
				}
				return acts
			}
		},
		onLoad(options) {
			try {
				if (options && options.data) {
					this.order = JSON.parse(decodeURIComponent(options.data))
				}
			} catch (e) {
				this.order = null
			}
			if (!this.order) {
				uni.showToast({
					title: '订单信息加载失败',
					icon: 'none'
				})
				setTimeout(() => {
					uni.navigateBack()
				}, 1500)
			}
			this.fetchPayChannelMap()
		},
		methods: {
			// 拉取支付方式名称映射(名称由后端 pay.channel-options 配置维护)
			async fetchPayChannelMap() {
				try {
					const res = await getPayChannels()
					const map = {}
					;(res || []).forEach(p => {
						if (p.code != null) {
							map[p.code] = p.name
						}
					})
					this.payChannelMap = map
				} catch (e) {}
			},
			fmtPrice(p) {
				return Number(p || 0).toFixed(2)
			},
			actText(key) {
				return ACTION_TEXT[key] || key
			},
			copyOrderNo() {
				uni.setClipboardData({
					data: this.order.orderNo,
					success: () => {
						uni.showToast({
							title: '订单号已复制',
							icon: 'none'
						})
					}
				})
			},
			onService() {
				uni.navigateTo({
					url: '/pages/mall/service'
				})
			},
			onAction(key) {
				// 再次购买：流量订单打开商城流量Tab，其余打开商品详情
				if (key === 'rebuy') {
					goRebuyTarget(this.order)
					return
				}
				// 申请售后：携带订单数据进入售后申请页
				if (key === 'aftersale') {
					uni.navigateTo({
						url: '/pages/mall/after-sale?data=' + encodeURIComponent(JSON.stringify(this.order))
					})
					return
				}
				const name = ACTION_TEXT[key] || key
				uni.showModal({
					title: '操作确认',
					content: '确定要' + name + '吗？',
					confirmText: '确定',
					cancelText: '再想想',
					success: (res) => {
						if (res.confirm) {
							uni.showToast({
								title: name + '开发中',
								icon: 'none'
							})
						}
					}
				})
			}
		}
	}
</script>

<style scoped>
	.page {
		min-height: 100vh;
		background: #f5f6f8;
	}

	.body {
		padding: 12rpx 24rpx 0;
	}

	.card {
		background: #ffffff;
		border-radius: 24rpx;
		padding: 28rpx;
		margin-bottom: 20rpx;
	}

	/* 状态卡片 */
	.status-top {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
	}

	.status-left {
		display: flex;
		flex-direction: column;
	}

	.status-big {
		font-size: 44rpx;
		font-weight: 700;
		color: #F84848;
		line-height: 1.3;
	}

	.status-tip {
		font-size: 24rpx;
		color: #9a9a9e;
		margin-top: 10rpx;
	}

	.status-icon {
		width: 56rpx;
		height: 56rpx;
		flex-shrink: 0;
		margin-top: 4rpx;
	}

	.logistics-pill {
		display: flex;
		align-items: center;
		justify-content: space-between;
		background: #f5f6f8;
		border-radius: 16rpx;
		padding: 22rpx 24rpx;
		margin-top: 24rpx;
	}

	.pill-left {
		display: flex;
		align-items: center;
		flex: 1;
		margin-right: 16rpx;
		overflow: hidden;
	}

	.truck-icon {
		width: 36rpx;
		height: 36rpx;
		flex-shrink: 0;
		margin-right: 14rpx;
	}

	.pill-text {
		font-size: 26rpx;
		color: #333333;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.pill-arrow {
		font-size: 32rpx;
		color: #9a9a9e;
		flex-shrink: 0;
		line-height: 1;
	}

	/* 收货地址 */
	.addr-card {
		display: flex;
		align-items: flex-start;
	}

	.addr-icon {
		width: 40rpx;
		height: 40rpx;
		flex-shrink: 0;
		margin-right: 18rpx;
		margin-top: 4rpx;
	}

	.addr-body {
		flex: 1;
		display: flex;
		flex-direction: column;
	}

	.addr-line1 {
		display: flex;
		align-items: baseline;
	}

	.addr-name {
		font-size: 30rpx;
		font-weight: 600;
		color: #111111;
		margin-right: 18rpx;
	}

	.addr-phone {
		font-size: 26rpx;
		color: #9a9a9e;
	}

	.addr-detail {
		font-size: 26rpx;
		color: #66666a;
		margin-top: 10rpx;
		line-height: 1.5;
	}

	/* 商品与金额 */
	.goods-card {
		padding-bottom: 0;
	}

	.item {
		display: flex;
	}

	.cover {
		width: 160rpx;
		height: 160rpx;
		border-radius: 16rpx;
		background: #f0f0f2;
		flex-shrink: 0;
	}

	.info {
		flex: 1;
		margin-left: 22rpx;
		display: flex;
		flex-direction: column;
	}

	.name {
		font-size: 30rpx;
		font-weight: 600;
		color: #111111;
	}

	.tags {
		font-size: 22rpx;
		color: #9a9a9e;
		margin-top: 10rpx;
	}

	.price-row {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-top: auto;
		padding-top: 12rpx;
	}

	.price {
		font-size: 28rpx;
		color: #111111;
		font-weight: 600;
	}

	.qty {
		font-size: 24rpx;
		color: #9a9a9e;
	}

	.amount-block {
		border-top: 1rpx solid #f0f0f2;
		margin-top: 28rpx;
		padding: 24rpx 0 28rpx;
	}

	.amount-row {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 20rpx;
	}

	.amount-label {
		font-size: 26rpx;
		color: #66666a;
	}

	.amount-value {
		font-size: 26rpx;
		color: #111111;
	}

	.pay-row {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding-top: 8rpx;
	}

	.pay-label {
		font-size: 30rpx;
		font-weight: 600;
		color: #111111;
	}

	.pay-value {
		font-size: 34rpx;
		font-weight: 700;
		color: #F84848;
	}

	/* 订单信息 */
	.info-card {
		padding: 8rpx 28rpx;
	}

	.info-row {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 24rpx 0;
		border-bottom: 1rpx solid #f0f0f2;
	}

	.info-row:last-child {
		border-bottom: none;
	}

	.info-label {
		font-size: 26rpx;
		color: #9a9a9e;
		flex-shrink: 0;
		margin-right: 24rpx;
	}

	.info-right {
		display: flex;
		align-items: center;
		margin-left: auto;
	}

	.info-value {
		font-size: 26rpx;
		color: #111111;
		text-align: right;
		word-break: break-all;
	}

	.copy-link {
		font-size: 26rpx;
		color: #4a7cf6;
		flex-shrink: 0;
		margin-left: 16rpx;
	}

	.bottom-space {
		height: 180rpx;
	}

	/* 底部操作栏 */
	.footer {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		background: #ffffff;
		padding: 16rpx 32rpx calc(16rpx + env(safe-area-inset-bottom));
		display: flex;
		align-items: center;
		justify-content: space-between;
		z-index: 20;
	}

	.service-link {
		font-size: 28rpx;
		color: #333333;
		flex-shrink: 0;
	}

	.foot-actions {
		display: flex;
		align-items: center;
		gap: 16rpx;
	}

	.foot-btn {
		height: 80rpx;
		padding: 0 32rpx;
		border-radius: 40rpx;
		border: 1rpx solid #d8d8dc;
		background: #ffffff;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.foot-btn.primary {
		background: #F84848;
		border-color: #F84848;
		padding: 0 40rpx;
	}

	.foot-txt {
		font-size: 28rpx;
		color: #333333;
	}

	.foot-txt.primary {
		color: #ffffff;
		font-weight: 600;
	}
</style>
