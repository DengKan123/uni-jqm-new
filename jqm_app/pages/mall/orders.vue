<template>
	<view class="page">
		<view class="status-bar"></view>

		<!-- 顶部栏 -->
		<view class="header">
			<view class="back" @click="onBack">
				<image class="back-icon" :src="toSrc(SVG_BACK)" mode="aspectFit" />
			</view>
			<text class="title">订单</text>
			<view class="header-right"></view>
		</view>

		<!-- 加载态 -->
		<view v-if="loading" class="state">
			<text class="state-text">加载中…</text>
		</view>

		<!-- 订单列表 -->
		<view v-else-if="orders.length" class="list">
			<view class="order-card" v-for="order in orders" :key="order.id">
				<view class="item" v-for="item in order.items" :key="item.id">
					<image class="cover" :src="item.coverUrl || '/static/sq/1.png'" mode="aspectFill" />
					<view class="info">
						<view class="name-row">
							<text class="name">{{ item.goodsName }}</text>
							<text class="status">{{ statusText(order.payState) }}</text>
						</view>
						<text class="tags">AI交互 健康监测 蓝牙通话 多运动模式</text>
					</view>
				</view>
				<view class="amount-row">
					<text class="count">共{{ totalCount(order) }}件</text>
					<view class="pay">
						<text class="pay-label">实付</text>
						<text class="pay-symbol">¥</text>
						<text class="pay-num">{{ fmtPrice(order.payAmount) }}</text>
					</view>
				</view>
				<view class="action-row">
					<view class="more-btn" @click="onAction('更多')">
						<text class="more-txt">更多</text>
					</view>
					<view class="actions">
						<block v-if="order.payState === 3">
							<view class="act-btn" @click="onAction('查看物流')">
								<text class="act-txt">查看物流</text>
							</view>
							<view class="act-btn" @click="onAction('申请售后')">
								<text class="act-txt">申请售后</text>
							</view>
							<view class="act-btn primary" @click="onAction('确认收货')">
								<text class="act-txt primary">确认收货</text>
							</view>
						</block>
						<block v-else-if="order.payState === 2">
							<view class="act-btn" @click="onAction('申请售后')">
								<text class="act-txt">申请售后</text>
							</view>
						</block>
					</view>
				</view>
			</view>
		</view>

		<!-- 空态 -->
		<view v-else class="state">
			<text class="state-text">暂无订单</text>
		</view>

		<view class="list-bottom-space"></view>
	</view>
</template>

<script>
	import {
		getMyOrders
	} from '@/api/mall.js'
	import {
		useUserStore
	} from '@/store/user.js'

	const SVG_BACK =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M15 5l-7 7 7 7'/></svg>"

	const toSrc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

	// 支付状态展示文案：1待支付 2支付成功待履约 3已履约 4退款中 5已退款 6已关闭
	const STATUS_MAP = {
		1: '待付款',
		2: '待发货',
		3: '待确认收货',
		4: '退款中',
		5: '已退款',
		6: '已关闭'
	}

	export default {
		data() {
			return {
				SVG_BACK,
				orders: [],
				loading: true
			}
		},
		onShow() {
			this.fetchOrders()
		},
		methods: {
			toSrc,
			fmtPrice(value) {
				const num = parseFloat(value)
				if (isNaN(num)) return '0'
				return num % 1 === 0 ? String(num) : num.toFixed(2)
			},
			statusText(payState) {
				return STATUS_MAP[payState] || ''
			},
			totalCount(order) {
				return (order.items || []).reduce((sum, i) => sum + (i.quantity || 0), 0)
			},
			fetchOrders() {
				if (!useUserStore().isLogin) {
					uni.showToast({
						title: '请先登录',
						icon: 'none'
					})
					setTimeout(() => {
						uni.navigateTo({
							url: '/pages/login/login'
						})
					}, 600)
					return
				}
				this.loading = true
				getMyOrders(1, 20).then(res => {
					this.orders = (res && res.records) || []
				}).catch(() => {
					this.orders = []
				}).then(() => {
					this.loading = false
				})
			},
			onBack() {
				const pages = getCurrentPages()
				if (pages.length > 1) {
					uni.navigateBack()
				} else {
					uni.reLaunch({
						url: '/pages/mall/mall'
					})
				}
			},
			onAction(name) {
				uni.showToast({
					title: name + '开发中',
					icon: 'none'
				})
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
		box-sizing: border-box;
	}

	.status-bar {
		width: 100%;
		height: var(--status-bar-height, 0px);
	}

	/* 顶部栏 */
	.header {
		display: flex;
		align-items: center;
		padding: 16rpx 30rpx;
	}

	.back {
		width: 64rpx;
		height: 64rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.back-icon {
		width: 40rpx;
		height: 40rpx;
	}

	.title {
		flex: 1;
		text-align: center;
		font-size: 34rpx;
		font-weight: 700;
		color: #111;
	}

	.header-right {
		width: 64rpx;
	}

	/* 订单列表 */
	.list {
		padding: 10rpx 30rpx 0;
		display: flex;
		flex-direction: column;
		gap: 24rpx;
	}

	.order-card {
		background: #fff;
		border-radius: 24rpx;
		padding: 28rpx 24rpx;
		box-shadow: 0 6rpx 20rpx rgba(0, 0, 0, 0.05);
		display: flex;
		flex-direction: column;
		gap: 20rpx;
	}

	.item {
		display: flex;
		align-items: flex-start;
		gap: 20rpx;
	}

	.cover {
		flex-shrink: 0;
		width: 160rpx;
		height: 160rpx;
		border-radius: 16rpx;
		background: #eceef2;
	}

	.info {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		padding-top: 4rpx;
	}

	.name-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16rpx;
	}

	.name {
		flex: 1;
		min-width: 0;
		font-size: 28rpx;
		color: #111;
		line-height: 1.4;
	}

	.status {
		flex-shrink: 0;
		font-size: 26rpx;
		color: #f5493d;
	}

	.tags {
		margin-top: 8rpx;
		font-size: 22rpx;
		color: #b0b0b5;
		line-height: 1.4;
	}

	.amount-row {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
	}

	.count {
		font-size: 24rpx;
		color: #9a9aa0;
	}

	.pay {
		display: flex;
		align-items: baseline;
		gap: 4rpx;
	}

	.pay-label {
		font-size: 26rpx;
		color: #111;
	}

	.pay-symbol {
		font-size: 24rpx;
		font-weight: 700;
		color: #111;
	}

	.pay-num {
		font-size: 34rpx;
		font-weight: 700;
		color: #111;
	}

	/* 操作行 */
	.action-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.more-btn {
		height: 64rpx;
		padding: 0 20rpx;
		display: flex;
		align-items: center;
	}

	.more-txt {
		font-size: 26rpx;
		color: #333;
	}

	.actions {
		display: flex;
		align-items: center;
		gap: 16rpx;
	}

	.act-btn {
		height: 64rpx;
		padding: 0 28rpx;
		border: 2rpx solid #e3e3e7;
		border-radius: 999rpx;
		background: #fff;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.act-txt {
		font-size: 26rpx;
		color: #333;
	}

	.act-btn.primary {
		border-color: #fbc7c2;
		background: #fdeceb;
	}

	.act-txt.primary {
		color: #f5493d;
		font-weight: 700;
	}

	/* 空态 */
	.state {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 160rpx 0;
	}

	.state-text {
		font-size: 26rpx;
		color: #a0a0a0;
	}

	.list-bottom-space {
		height: 40rpx;
	}
</style>
