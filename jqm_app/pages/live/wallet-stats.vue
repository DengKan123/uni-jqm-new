<template>
	<view class="page">
		<page-nav title="收益统计" bg="#f7f7f7" />
		<view class="body">
			<view class="hero-card">
				<view class="hero-head">
					<text class="hero-label">本月收益</text>
					<view class="mom-pill">
						<text>{{ momText }}</text>
					</view>
				</view>
				<text class="hero-amount">¥ {{ formatMoney(stats.monthIncome) }}</text>
				<view class="hero-line"></view>
				<view class="hero-foot">
					<view class="hero-stat">
						<text class="hero-stat-value">¥ {{ formatMoney(stats.totalIncome) }}</text>
						<text class="hero-stat-label">累计收益</text>
					</view>
					<view class="hero-stat">
						<text class="hero-stat-value">¥ {{ formatMoney(stats.totalWithdraw) }}</text>
						<text class="hero-stat-label">累计提现</text>
					</view>
					<view class="hero-stat">
						<text class="hero-stat-value">¥ {{ formatMoney(stats.pendingSettlement) }}</text>
						<text class="hero-stat-label">待结算</text>
					</view>
				</view>
			</view>

			<view class="card">
				<text class="card-title">本月收益构成</text>
				<view class="category-item" v-for="(item, index) in stats.categories" :key="item.bizType">
					<view class="category-head">
						<text class="category-name">{{ item.name }}</text>
						<view class="category-amount">
							<text>¥ {{ formatMoney(item.amount) }}</text>
							<text class="category-dot">·</text>
							<text>{{ item.percent }}%</text>
						</view>
					</view>
					<view class="bar-track">
						<view class="bar-fill" :class="'bar-' + (index % 3)"
							:style="{ width: Math.min(Number(item.percent || 0), 100) + '%' }"></view>
					</view>
				</view>
			</view>

			<view class="card pending-card">
				<view class="pending-head">
					<text class="card-title">待结算明细</text>
					<text class="pending-tip">{{ settleShort }}</text>
				</view>
				<view v-if="!stats.pendingItems || !stats.pendingItems.length" class="empty">
					<text>暂无待结算收益</text>
				</view>
				<view v-for="item in stats.pendingItems" :key="item.id" class="pending-item">
					<view class="pending-copy">
						<text class="pending-title">{{ item.title }}</text>
						<text class="pending-time">预计 {{ formatSettleTime(item.settleDate) }} 结算</text>
					</view>
					<text class="pending-amount">¥ {{ formatMoney(item.amount) }}</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import pageNav from '@/pages/component/page-nav.vue'
	import {
		getIncomeStats
	} from '@/api/wallet.js'
	import {
		formatMoney,
		formatSettleTime,
		currentMonth
	} from '@/utils/wallet.js'

	export default {
		components: {
			pageNav
		},
		data() {
			return {
				stats: {
					monthIncome: 0,
					totalIncome: 0,
					totalWithdraw: 0,
					pendingSettlement: 0,
					momRate: null,
					categories: [],
					pendingItems: []
				},
				settleShort: '每周五自动结算'
			}
		},
		computed: {
			momText() {
				const rate = this.stats.momRate
				if (rate === null || rate === undefined || rate === '') return '环比 --'
				const value = Number(rate)
				return `环比 ${value >= 0 ? '+' : ''}${value}%`
			}
		},
		onShow() {
			this.loadStats()
		},
		methods: {
			formatMoney,
			formatSettleTime,
			async loadStats() {
				try {
					const data = await getIncomeStats(currentMonth())
					if (data) {
						this.stats = Object.assign({}, this.stats, data)
					}
				} catch (e) {
					// request 封装已提示错误
				}
			}
		}
	}
</script>

<style scoped>
	.page {
		min-height: 100vh;
		background: #f7f7f7;
		padding-bottom: 60rpx;
		box-sizing: border-box;
	}

	.body {
		padding: 0 28rpx;
	}

	.hero-card {
		margin-top: 16rpx;
		padding: 32rpx 28rpx 26rpx;
		border-radius: 26rpx;
		background: #111;
	}

	.hero-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.hero-label {
		font-size: 21rpx;
		color: #f5d400;
	}

	.mom-pill {
		padding: 8rpx 20rpx;
		border-radius: 999rpx;
		background: #f5d400;
		font-size: 19rpx;
		font-weight: 600;
		color: #111;
	}

	.hero-amount {
		display: block;
		margin-top: 14rpx;
		font-size: 56rpx;
		font-weight: 800;
		color: #fff;
		line-height: 1.1;
	}

	.hero-line {
		height: 1rpx;
		margin-top: 28rpx;
		background: rgba(255, 255, 255, 0.14);
	}

	.hero-foot {
		display: flex;
		justify-content: space-between;
		margin-top: 22rpx;
	}

	.hero-stat {
		display: flex;
		flex-direction: column;
	}

	.hero-stat-value {
		font-size: 22rpx;
		font-weight: 600;
		color: #fff;
	}

	.hero-stat-label {
		margin-top: 8rpx;
		font-size: 18rpx;
		color: #999;
	}

	.card {
		margin-top: 22rpx;
		padding: 28rpx 24rpx;
		border-radius: 24rpx;
		background: #fff;
	}

	.card-title {
		font-size: 26rpx;
		font-weight: 700;
		color: #111;
	}

	.category-item {
		margin-top: 28rpx;
	}

	.category-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.category-name {
		font-size: 22rpx;
		color: #333;
	}

	.category-amount {
		display: flex;
		align-items: center;
		font-size: 20rpx;
		color: #333;
	}

	.category-dot {
		margin: 0 8rpx;
		color: #bbb;
	}

	.bar-track {
		height: 10rpx;
		margin-top: 14rpx;
		border-radius: 999rpx;
		background: #f0f0f0;
		overflow: hidden;
	}

	.bar-fill {
		height: 100%;
		border-radius: 999rpx;
	}

	.bar-0 {
		background: #f5d400;
	}

	.bar-1 {
		background: #111;
	}

	.bar-2 {
		background: #3a8ee6;
	}

	.pending-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.pending-tip {
		font-size: 19rpx;
		color: #999;
	}

	.pending-item {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 26rpx 0 4rpx;
		border-bottom: 1rpx solid #f5f5f5;
	}

	.pending-item:last-child {
		border-bottom: 0;
	}

	.pending-copy {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	.pending-title {
		font-size: 22rpx;
		color: #111;
	}

	.pending-time {
		margin-top: 8rpx;
		font-size: 18rpx;
		color: #999;
	}

	.pending-amount {
		font-size: 24rpx;
		font-weight: 700;
		color: #111;
		margin-left: 16rpx;
	}

	.empty {
		padding: 40rpx 0 16rpx;
		text-align: center;
		font-size: 21rpx;
		color: #aaa;
	}
</style>
