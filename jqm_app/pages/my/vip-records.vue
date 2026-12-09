<template>
	<view class="page">
		<view class="status-bar"></view>

		<!-- 顶部导航 -->
		<view class="nav">
			<view class="back" @click="onBack">
				<text class="back-ico">←</text>
			</view>
			<text class="nav-title">会员购买明细</text>
			<view class="nav-placeholder"></view>
		</view>

		<!-- 购买明细列表 -->
		<view class="list" v-if="records.length">
			<view class="card" v-for="(r, i) in records" :key="i">
				<view class="row-top">
					<text class="goods-name">{{ r.goodsName }}</text>
					<text class="amount">¥ {{ money(r.payAmount) }}</text>
				</view>
				<text class="line">订单编号：{{ r.orderNo }}</text>
				<view class="row-bottom">
					<text class="line">开通时间：{{ r.payDate || '-' }}</text>
					<text class="state">{{ stateText(r.payState) }}</text>
				</view>
			</view>
		</view>

		<!-- 空状态 -->
		<view class="empty" v-else-if="loaded">
			<text class="empty-txt">暂无购买记录</text>
		</view>
	</view>
</template>

<script>
	import {
		request
	} from '@/utils/request.js'

	export default {
		data() {
			return {
				records: [],
				loaded: false
			}
		},
		onLoad() {
			this.loadRecords()
		},
		methods: {
			onBack() {
				uni.navigateBack()
			},
			// 拉取当前用户会员购买明细(失败静默展示空态)
			async loadRecords() {
				try {
					const res = await request({
						url: '/mall/mall_member/purchase_records',
						method: 'GET'
					})
					this.records = Array.isArray(res) ? res : []
				} catch (e) {
					this.records = []
				}
				this.loaded = true
			},
			money(v) {
				return Number(v || 0).toFixed(2)
			},
			stateText(state) {
				// 1待支付 2支付成功待履约 3已履约 4退款中 5已退款 6已关闭
				const map = {
					1: '待支付',
					2: '支付成功',
					3: '支付成功',
					4: '退款中',
					5: '已退款',
					6: '已关闭'
				}
				return map[state] || ''
			}
		}
	}
</script>

<style>
	page {
		background-color: #f2f2f4;
	}
</style>

<style scoped>
	.page {
		position: relative;
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		background-color: #f2f2f4;
		color: #0b0b0c;
		font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue',
			'Microsoft YaHei', sans-serif;
	}

	.status-bar {
		height: var(--status-bar-height);
		flex-shrink: 0;
	}

	/* 顶部导航 */
	.nav {
		flex-shrink: 0;
		position: relative;
		display: flex;
		flex-direction: row;
		align-items: center;
		height: 88rpx;
		padding: 0 36rpx;
	}

	.back {
		width: 64rpx;
		height: 64rpx;
		display: flex;
		align-items: center;
		justify-content: flex-start;
	}

	.back-ico {
		font-size: 48rpx;
		line-height: 1;
		color: #0b0b0c;
	}

	.nav-title {
		position: absolute;
		left: 0;
		right: 0;
		text-align: center;
		font-size: 32rpx;
		font-weight: 700;
		color: #0b0b0c;
		pointer-events: none;
	}

	.nav-placeholder {
		width: 64rpx;
	}

	/* 明细列表 */
	.list {
		padding: 16rpx 24rpx 0;
	}

	.card {
		background-color: #ffffff;
		border-radius: 24rpx;
		padding: 32rpx;
		margin-bottom: 24rpx;
	}

	.row-top {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 20rpx;
	}

	.goods-name {
		font-size: 32rpx;
		font-weight: 700;
		color: #0b0b0c;
	}

	.amount {
		font-size: 32rpx;
		font-weight: 700;
		color: #0b0b0c;
	}

	.line {
		font-size: 26rpx;
		color: #9a9aa0;
		line-height: 1.8;
	}

	.row-bottom {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
	}

	.state {
		font-size: 26rpx;
		color: #9a9aa0;
	}

	/* 空状态 */
	.empty {
		padding-top: 200rpx;
		display: flex;
		justify-content: center;
	}

	.empty-txt {
		font-size: 28rpx;
		color: #b9b9be;
	}
</style>
