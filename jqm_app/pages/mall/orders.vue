<template>
	<view class="page">
		<!-- 固定顶部导航 -->
		<page-nav title="订单" fallback="/pages/mall/mall" />

		<!-- 加载态 -->
		<view v-if="loading" class="state">
			<text class="state-text">加载中…</text>
		</view>

		<!-- 订单列表 -->
		<view v-else-if="orders.length" class="list">
			<view class="order-card" v-for="order in orders" :key="order.id" @click="openDetail(order)">
				<view class="item" v-for="(item, idx) in order.items" :key="item.id">
					<image class="cover" :src="item.coverUrl || '/static/sq/1.png'" mode="aspectFill" />
					<view class="info">
						<view class="top-group">
							<view class="name-row">
								<text class="name">{{ item.goodsName }}</text>
								<text class="status">{{ strategy(order).statusText(order) }}</text>
							</view>
							<text class="tags">{{ strategy(order).itemTags(order, item) }}</text>
						</view>
						<view class="amount-inline" v-if="idx === 0">
							<text class="count">共{{ totalCount(order) }}件</text>
							<view class="pay">
								<text class="pay-label">实付</text>
								<text class="pay-symbol">¥</text>
								<text class="pay-num">{{ fmtPrice(order.payAmount) }}</text>
							</view>
						</view>
					</view>
				</view>
				<view class="action-row">
					<view class="more-wrap">
						<view class="more-btn" @click.stop="togglePopover(order.id)">
							<text class="more-txt">更多</text>
						</view>
						<view class="popover" v-if="popoverOrderId === order.id">
							<view class="popover-item" @click.stop="onDeleteOrder(order)">
								<text class="popover-txt">删除订单</text>
							</view>
						</view>
					</view>
					<view class="actions">
						<view class="act-btn" :class="{ primary: act.primary }" v-for="act in strategy(order).actions(order)"
							:key="act.key" @click.stop="onAction(act.key, order)">
							<text class="act-txt" :class="{ primary: act.primary }">{{ actText(act.key) }}</text>
						</view>
					</view>
				</view>
			</view>
		</view>

		<!-- 空态 -->
		<view v-else class="state">
			<text class="state-text">暂无订单</text>
		</view>

		<!-- 冒泡弹窗外点击遮罩：关闭弹窗 -->
		<view class="pop-mask" v-if="popoverOrderId" @click="closePopover"></view>

		<view class="list-bottom-space"></view>
	</view>
</template>

<script>
	import {
		getMyOrders
	} from '@/api/mall.js'
	import {
		resolveOrderStrategy,
		ACTION_TEXT
	} from '@/utils/order-display.js'
	import {
		useUserStore
	} from '@/store/user.js'
	import pageNav from '@/pages/component/page-nav.vue'

	export default {
		components: {
			pageNav
		},
		data() {
			return {
				orders: [],
				loading: true,
				popoverOrderId: null
			}
		},
		onShow() {
			this.fetchOrders()
		},
		methods: {
			fmtPrice(value) {
				const num = parseFloat(value)
				if (isNaN(num)) return '0'
				return num % 1 === 0 ? String(num) : num.toFixed(2)
			},
			strategy(order) {
				return resolveOrderStrategy(order)
			},
			actText(key) {
				return ACTION_TEXT[key] || key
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
			togglePopover(orderId) {
				this.popoverOrderId = this.popoverOrderId === orderId ? null : orderId
			},
			closePopover() {
				this.popoverOrderId = null
			},
			openDetail(order) {
				uni.navigateTo({
					url: '/pages/mall/order-detail?data=' + encodeURIComponent(JSON.stringify(order))
				})
			},
			onDeleteOrder(order) {
				this.popoverOrderId = null
				uni.showModal({
					title: '删除订单',
					content: '删除后不可恢复，确定删除该订单吗？',
					confirmText: '删除',
					confirmColor: '#e34d59',
					cancelText: '再想想',
					success: (res) => {
						if (res.confirm) {
							// 后端删除接口待接入，先本地移除
							this.orders = this.orders.filter(o => o.id !== order.id)
							uni.showToast({
								title: '订单已删除',
								icon: 'none'
							})
						}
					}
				})
			},
			onAction(key, order) {
				// 申请售后：携带订单数据进入售后申请页
				if (key === 'aftersale' && order) {
					uni.navigateTo({
						url: '/pages/mall/after-sale?data=' + encodeURIComponent(JSON.stringify(order))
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
		align-items: stretch;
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
		min-height: 160rpx;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		padding-top: 4rpx;
	}

	.top-group {
		display: flex;
		flex-direction: column;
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

	/* 共x件(左) + 实付价格(右)：对齐商品图片底部 */
	.amount-inline {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 16rpx;
		margin-top: 12rpx;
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

	.more-wrap {
		position: relative;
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

	/* 「更多」冒泡弹窗 */
	.popover {
		position: absolute;
		top: -70rpx;
		left: 4rpx;
		min-width: 176rpx;
		background: #2b2b30;
		border-radius: 14rpx;
		padding: 6rpx 0;
		z-index: 91;
		box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.25);
	}

	.popover::after {
		content: '';
		position: absolute;
		bottom: -10rpx;
		left: 36rpx;
		width: 0;
		height: 0;
		border-left: 10rpx solid transparent;
		border-right: 10rpx solid transparent;
		border-top: 10rpx solid #2b2b30;
	}

	.popover-item {
		padding: 18rpx 30rpx;
	}

	.popover-txt {
		font-size: 26rpx;
		color: #ffffff;
	}

	/* 冒泡弹窗透明遮罩：点击弹窗外区域关闭 */
	.pop-mask {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 90;
		background: transparent;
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
