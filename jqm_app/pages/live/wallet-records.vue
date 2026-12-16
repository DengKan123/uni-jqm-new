<template>
	<view class="page">
		<page-nav title="全部记录" bg="#f7f7f7" />
		<view class="body">
			<view class="filter-row">
				<view class="filter-tab" v-for="tab in tabs" :key="tab.key"
					:class="{ active: type === tab.key }" @click="switchType(tab.key)">
					<text>{{ tab.name }}</text>
				</view>
			</view>

			<view class="summary-card">
				<view class="summary-left">
					<text class="summary-month">{{ monthLabel }}</text>
					<text class="summary-count">共 {{ summary.monthCount || 0 }} 笔收支记录</text>
				</view>
				<view class="summary-right">
					<text class="summary-line">收入 ¥ {{ formatMoney(summary.monthIncome) }}</text>
					<text class="summary-line summary-withdraw">提现 ¥ {{ formatMoney(summary.monthWithdraw) }}</text>
				</view>
			</view>

			<view v-if="!records.length && !loading" class="empty-card">
				<text>暂无收支记录</text>
			</view>

			<view v-else class="record-card">
				<view class="record-item" v-for="item in records" :key="item.recordType + '-' + item.id">
					<image class="record-icon" :src="recordIcon(item)" mode="aspectFit" />
					<view class="record-copy">
						<text class="record-title">{{ item.title }}</text>
						<text class="record-time">{{ formatSettleTime(item.createDate) }}</text>
					</view>
					<view class="record-right">
						<text class="record-amount" :class="{ income: Number(item.amount) > 0 }">
							{{ Number(item.amount) >= 0 ? '+' : '-' }} ¥{{ formatMoney(Math.abs(Number(item.amount || 0))) }}
						</text>
						<view class="status-tag" :class="'tone-' + statusTone(item)">
							<text>{{ item.statusText }}</text>
						</view>
					</view>
				</view>
				<view v-if="loading" class="loading-more">
					<text>加载中...</text>
				</view>
				<view v-else-if="finished && records.length" class="loading-more">
					<text>没有更多记录了</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import pageNav from '@/pages/component/page-nav.vue'
	import {
		getWalletRecords
	} from '@/api/wallet.js'
	import {
		formatMoney,
		formatMonthLabel,
		formatSettleTime,
		currentMonth,
		recordIcon,
		statusTone
	} from '@/utils/wallet.js'

	export default {
		components: {
			pageNav
		},
		data() {
			return {
				tabs: [{
						key: 'all',
						name: '全部'
					},
					{
						key: 'income',
						name: '收入'
					},
					{
						key: 'withdraw',
						name: '提现'
					},
					{
						key: 'pending',
						name: '待结算'
					}
				],
				type: 'all',
				month: currentMonth(),
				pageNum: 1,
				pageSize: 20,
				total: 0,
				loading: false,
				finished: false,
				records: [],
				summary: {
					monthIncome: 0,
					monthWithdraw: 0,
					monthCount: 0
				}
			}
		},
		computed: {
			monthLabel() {
				return formatMonthLabel(this.month)
			}
		},
		onLoad(options = {}) {
			const type = String(options.type || 'all')
			this.type = ['all', 'income', 'withdraw', 'pending'].includes(type) ? type : 'all'
		},
		onShow() {
			this.loadRecords(true)
		},
		onReachBottom() {
			if (this.finished || this.loading) return
			this.loadMore()
		},
		methods: {
			formatMoney,
			formatSettleTime,
			recordIcon,
			statusTone,
			async loadRecords(reset) {
				if (this.loading) return
				if (reset) {
					this.pageNum = 1
					this.finished = false
					this.records = []
				}
				this.loading = true
				try {
					const data = await getWalletRecords({
						type: this.type,
						month: this.month,
						pageNum: this.pageNum,
						pageSize: this.pageSize
					})
					const list = (data && data.records) || []
					this.records = reset ? list : this.records.concat(list)
					this.total = (data && data.total) || 0
					if (data) {
						this.summary = {
							monthIncome: data.monthIncome || 0,
							monthWithdraw: data.monthWithdraw || 0,
							monthCount: data.monthCount || 0
						}
					}
					this.finished = this.records.length >= this.total
				} catch (e) {
					if (reset) {
						this.records = []
					}
					this.finished = true
				} finally {
					this.loading = false
				}
			},
			async loadMore() {
				this.pageNum += 1
				await this.loadRecords(false)
			},
			switchType(type) {
				if (this.type === type) return
				this.type = type
				this.loadRecords(true)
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

	.filter-row {
		display: flex;
		gap: 14rpx;
		margin-top: 10rpx;
	}

	.filter-tab {
		flex: 1;
		height: 58rpx;
		line-height: 58rpx;
		border-radius: 999rpx;
		background: #fff;
		text-align: center;
		font-size: 21rpx;
		color: #666;
	}

	.filter-tab.active {
		background: #111;
		color: #fff;
		font-weight: 600;
	}

	.summary-card {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-top: 20rpx;
		padding: 24rpx 26rpx;
		border-radius: 22rpx;
		background: #fff;
	}

	.summary-left {
		display: flex;
		flex-direction: column;
	}

	.summary-month {
		font-size: 27rpx;
		font-weight: 700;
		color: #111;
	}

	.summary-count {
		margin-top: 10rpx;
		font-size: 19rpx;
		color: #999;
	}

	.summary-right {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
	}

	.summary-line {
		font-size: 19rpx;
		color: #333;
	}

	.summary-withdraw {
		margin-top: 12rpx;
	}

	.record-card {
		margin-top: 20rpx;
		padding: 0 22rpx;
		border-radius: 22rpx;
		background: #fff;
	}

	.record-item {
		display: flex;
		align-items: center;
		padding: 26rpx 0;
		border-bottom: 1rpx solid #f5f5f5;
	}

	.record-item:last-child {
		border-bottom: 0;
	}

	.record-icon {
		width: 64rpx;
		height: 64rpx;
		flex-shrink: 0;
	}

	.record-copy {
		flex: 1;
		min-width: 0;
		margin-left: 16rpx;
		display: flex;
		flex-direction: column;
	}

	.record-title {
		font-size: 22rpx;
		color: #111;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.record-time {
		margin-top: 8rpx;
		font-size: 18rpx;
		color: #999;
	}

	.record-right {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		margin-left: 12rpx;
	}

	.record-amount {
		font-size: 23rpx;
		font-weight: 700;
		color: #333;
		white-space: nowrap;
	}

	.record-amount.income {
		color: #111;
	}

	.status-tag {
		margin-top: 8rpx;
		padding: 3rpx 12rpx;
		border-radius: 8rpx;
		font-size: 17rpx;
	}

	.tone-yellow {
		background: #fff3b0;
		color: #8a6d00;
	}

	.tone-blue {
		background: #e8f1ff;
		color: #3a8ee6;
	}

	.tone-gray {
		background: #f2f2f2;
		color: #999;
	}

	.empty-card {
		margin-top: 20rpx;
		padding: 100rpx 0;
		border-radius: 22rpx;
		background: #fff;
		text-align: center;
		font-size: 22rpx;
		color: #aaa;
	}

	.loading-more {
		padding: 24rpx 0;
		text-align: center;
		font-size: 19rpx;
		color: #bbb;
	}
</style>
