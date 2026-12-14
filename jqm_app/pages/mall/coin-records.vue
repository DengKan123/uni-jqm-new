<template>
	<view class="page">
		<view class="status-bar"></view>
		<view class="nav"><view class="back" @click="goBack">‹</view><text class="title">充值记录</text><view class="space"></view></view>

		<view class="balance-card">
			<view class="balance-left">
				<image class="coin" src="/static/sc-mh-sb/coin.png" mode="aspectFit" />
				<view>
					<text class="balance-label">当前闪币余额</text>
					<view class="balance-line"><text class="balance-num">{{ formatNumber(balance) }}</text><text class="unit">闪币</text></view>
				</view>
			</view>
			<view class="go" @click="goRecharge">去充值</view>
		</view>

		<view class="tabs">
			<view v-for="tab in tabs" :key="tab.key" class="tab" :class="{ on: activeTab === tab.key }" @click="activeTab = tab.key">{{ tab.name }}</view>
		</view>

		<view class="summary">
			<view>
				<text class="month">{{ monthLabel }}</text>
				<text class="count">共 {{ filteredRecords.length }} 笔充值记录</text>
			</view>
			<view class="summary-right">
				<text class="sum-label">累计充值 +{{ formatNumber(summaryCoins) }} 闪币</text>
				<text class="sum-label">实付 ¥{{ formatMoney(summaryAmount) }}</text>
			</view>
		</view>

		<view v-if="filteredRecords.length === 0" class="empty">暂无充值记录</view>
		<view v-else class="list">
			<view v-for="item in filteredRecords" :key="item.id" class="record">
				<image class="channel-icon" :src="channelIcon(item.payChannel)" mode="aspectFit" />
				<view class="record-main">
					<view class="record-top">
						<text class="record-coins">+{{ item.coins }} 闪币</text>
						<text class="record-amount">¥{{ formatMoney(item.amount) }}</text>
					</view>
					<view class="record-bottom">
						<text class="record-sub">{{ channelName(item.payChannel) }} · {{ item.payDate || '—' }}</text>
						<text class="record-status" :class="statusClass(item.payState)">{{ statusText(item.payState) }}</text>
					</view>
				</view>
			</view>
		</view>

		<view class="flow-entry" @click="goFlows">查看闪币收支明细 ›</view>
	</view>
</template>

<script>
	import { getCoinRechargeRecords, getCurrencyBalance } from '@/api/mall.js'
	import { useUserStore } from '@/store/user.js'

	export default {
		data() {
			return {
				balance: 0,
				records: [],
				activeTab: 'all',
				tabs: [
					{ key: 'all', name: '全部' },
					{ key: 'success', name: '充值成功' },
					{ key: 'pending', name: '处理中' },
					{ key: 'refund', name: '已退款' }
				]
			}
		},
		computed: {
			filteredRecords() {
				return (this.records || []).filter(item => {
					if (this.activeTab === 'all') return true
					if (this.activeTab === 'success') return [2, 3].includes(item.payState)
					if (this.activeTab === 'pending') return item.payState === 1
					if (this.activeTab === 'refund') return [4, 5].includes(item.payState)
					return true
				})
			},
			summaryCoins() {
				return this.filteredRecords.filter(i => [2, 3].includes(i.payState)).reduce((s, i) => s + Number(i.coins || 0), 0)
			},
			summaryAmount() {
				return this.filteredRecords.filter(i => [2, 3].includes(i.payState)).reduce((s, i) => s + Number(i.amount || 0), 0)
			},
			monthLabel() {
				const d = new Date()
				return d.getFullYear() + '年' + (d.getMonth() + 1) + '月'
			}
		},
		onShow() {
			if (!useUserStore().isLogin) {
				uni.redirectTo({ url: '/pages/login/login' })
				return
			}
			this.load()
		},
		methods: {
			async load() {
				try {
					this.records = await getCoinRechargeRecords('all') || []
				} catch (e) { this.records = [] }
				try { this.balance = Number(await getCurrencyBalance('FLASH_COIN')) || 0 } catch (e) {}
			},
			channelIcon(channel) {
				if (channel === 1) return '/static/sc-mh-sb/wechat.png'
				if (channel === 2) return '/static/sc-mh-sb/alipay.png'
				return '/static/sc-mh-sb/apple.png'
			},
			channelName(channel) {
				if (channel === 1) return '微信支付'
				if (channel === 2) return '支付宝'
				return 'App Store'
			},
			statusText(state) {
				if (state === 1) return '处理中'
				if (state === 2 || state === 3) return '充值成功'
				if (state === 4 || state === 5) return '已退款'
				return '已关闭'
			},
			statusClass(state) {
				if (state === 1) return 'pending'
				if (state === 4 || state === 5) return 'refund'
				return 'success'
			},
			formatNumber(value) {
				return Number(value || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
			},
			formatMoney(value) {
				const num = Number(value || 0)
				return num % 1 === 0 ? String(num) : num.toFixed(2)
			},
			goRecharge() { uni.redirectTo({ url: '/pages/mall/mall?tab=coin' }) },
			goFlows() { uni.redirectTo({ url: '/pages/mall/coin-flows' }) },
			goBack() { uni.reLaunch({ url: '/pages/mall/mall?tab=coin' }) }
		}
	}
</script>

<style scoped>
	.page { min-height: 100vh; background: #f5f5f7; padding: 0 24rpx 50rpx; box-sizing: border-box; }
	.status-bar { height: var(--status-bar-height, 0px); }
	.nav { height: 90rpx; display: flex; align-items: center; }
	.back { width: 56rpx; font-size: 52rpx; color: #111; }
	.title { flex: 1; text-align: center; font-size: 30rpx; font-weight: 700; color: #111; }
	.space { width: 56rpx; }
	.balance-card { display: flex; align-items: center; justify-content: space-between; padding: 22rpx; background: #fff; border-radius: 22rpx; }
	.balance-left { display: flex; align-items: center; }
	.coin { width: 58rpx; height: 58rpx; margin-right: 14rpx; }
	.balance-label { font-size: 19rpx; color: #999; }
	.balance-line { display: flex; align-items: baseline; }
	.balance-num { font-size: 38rpx; font-weight: 800; color: #111; }
	.unit { margin-left: 6rpx; font-size: 18rpx; color: #888; }
	.go { padding: 12rpx 22rpx; border-radius: 999rpx; background: #111; color: #fff; font-size: 20rpx; }
	.tabs { display: flex; gap: 14rpx; margin-top: 24rpx; }
	.tab { padding: 10rpx 20rpx; border-radius: 999rpx; background: #fff; font-size: 19rpx; color: #666; }
	.tab.on { background: #111; color: #fff; }
	.summary { margin-top: 22rpx; padding: 20rpx; background: #fff; border-radius: 20rpx; display: flex; justify-content: space-between; }
	.month { display: block; font-size: 22rpx; font-weight: 700; color: #222; }
	.count { display: block; margin-top: 6rpx; font-size: 18rpx; color: #999; }
	.summary-right { text-align: right; }
	.sum-label { display: block; font-size: 18rpx; color: #888; line-height: 30rpx; }
	.list { margin-top: 20rpx; background: #fff; border-radius: 20rpx; overflow: hidden; }
	.record { display: flex; align-items: center; padding: 22rpx 20rpx; border-bottom: 1rpx solid #f4f4f4; }
	.record:last-child { border-bottom: 0; }
	.channel-icon { width: 54rpx; height: 54rpx; border-radius: 50%; margin-right: 16rpx; }
	.record-main { flex: 1; }
	.record-top, .record-bottom { display: flex; justify-content: space-between; align-items: center; }
	.record-coins { font-size: 22rpx; color: #111; font-weight: 600; }
	.record-amount { font-size: 21rpx; color: #333; }
	.record-sub { margin-top: 6rpx; font-size: 17rpx; color: #aaa; }
	.record-status { margin-top: 6rpx; padding: 2rpx 8rpx; border-radius: 6rpx; font-size: 16rpx; }
	.record-status.success { background: #fff5b8; color: #8d7000; }
	.record-status.pending { background: #edf4ff; color: #3a7bd5; }
	.record-status.refund { background: #f2f2f2; color: #999; }
	.empty { margin-top: 80rpx; text-align: center; font-size: 22rpx; color: #aaa; }
	.flow-entry { margin-top: 22rpx; text-align: center; font-size: 20rpx; color: #777; }
</style>
