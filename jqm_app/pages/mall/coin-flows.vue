<template>
	<view class="page">
		<view class="status-bar"></view>
		<view class="nav"><view class="back" @click="goBack">‹</view><text class="title">闪币收支明细</text><view class="space"></view></view>

		<view class="balance-card">
			<image class="coin" src="/static/sc-mh-sb/coin.png" mode="aspectFit" />
			<view>
				<text class="label">当前闪币余额</text>
				<view class="line"><text class="num">{{ formatNumber(balance) }}</text><text class="unit">闪币</text></view>
			</view>
		</view>

		<view class="tabs">
			<view v-for="tab in tabs" :key="tab.key" class="tab" :class="{ on: activeTab === tab.key }" @click="activeTab = tab.key">{{ tab.name }}</view>
		</view>

		<view v-if="filteredFlows.length === 0" class="empty">暂无收支明细</view>
		<view v-else class="list">
			<view v-for="item in filteredFlows" :key="item.id" class="flow-row">
				<view class="flow-icon" :class="{ income: Number(item.changeValue) > 0 }">◈</view>
				<view class="flow-main">
					<text class="flow-title">{{ item.remark || flowTitle(item.flowType) }}</text>
					<text class="flow-time">{{ item.createDate || '' }}</text>
				</view>
				<view class="flow-right">
					<text class="flow-change" :class="{ income: Number(item.changeValue) > 0 }">{{ formatChange(item.changeValue) }}</text>
					<text class="flow-balance">余额 {{ formatNumber(item.balanceAfter) }}</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import { getCoinFlows, getCurrencyBalance } from '@/api/mall.js'
	import { useUserStore } from '@/store/user.js'

	export default {
		data() {
			return {
				balance: 0,
				flows: [],
				activeTab: 'all',
				tabs: [{ key: 'all', name: '全部' }, { key: 'income', name: '收入' }, { key: 'expense', name: '支出' }]
			}
		},
		computed: {
			filteredFlows() {
				return (this.flows || []).filter(item => {
					const value = Number(item.changeValue || 0)
					if (this.activeTab === 'income') return value > 0
					if (this.activeTab === 'expense') return value < 0
					return true
				})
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
				try { this.flows = await getCoinFlows() || [] } catch (e) { this.flows = [] }
				try { this.balance = Number(await getCurrencyBalance('FLASH_COIN')) || 0 } catch (e) {}
			},
			flowTitle(type) {
				if (type === 7) return '闪币充值'
				if (type === 6) return '商品购买'
				return '闪币变动'
			},
			formatNumber(value) {
				const num = Number(value || 0)
				return Math.abs(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
			},
			formatChange(value) {
				const num = Number(value || 0)
				if (num > 0) return '+' + this.formatNumber(num)
				if (num < 0) return '-' + this.formatNumber(num)
				return '0'
			},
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
	.balance-card { display: flex; align-items: center; padding: 24rpx; background: #fff; border-radius: 22rpx; }
	.coin { width: 58rpx; height: 58rpx; margin-right: 14rpx; }
	.label { font-size: 19rpx; color: #999; }
	.line { display: flex; align-items: baseline; }
	.num { font-size: 38rpx; font-weight: 800; color: #111; }
	.unit { margin-left: 6rpx; font-size: 18rpx; color: #888; }
	.tabs { display: flex; gap: 14rpx; margin-top: 24rpx; }
	.tab { padding: 10rpx 24rpx; border-radius: 999rpx; background: #fff; font-size: 20rpx; color: #666; }
	.tab.on { background: #111; color: #fff; }
	.list { margin-top: 20rpx; background: #fff; border-radius: 20rpx; overflow: hidden; }
	.flow-row { display: flex; align-items: center; padding: 22rpx 20rpx; border-bottom: 1rpx solid #f4f4f4; }
	.flow-row:last-child { border-bottom: 0; }
	.flow-icon { width: 52rpx; height: 52rpx; line-height: 52rpx; text-align: center; border-radius: 50%; background: #f3f3f3; color: #999; margin-right: 14rpx; }
	.flow-icon.income { background: #fff6c4; color: #8d7000; }
	.flow-main { flex: 1; }
	.flow-title { display: block; font-size: 21rpx; color: #222; }
	.flow-time { display: block; margin-top: 5rpx; font-size: 17rpx; color: #aaa; }
	.flow-right { text-align: right; }
	.flow-change { display: block; font-size: 23rpx; color: #333; font-weight: 600; }
	.flow-change.income { color: #c28a00; }
	.flow-balance { display: block; margin-top: 4rpx; font-size: 17rpx; color: #aaa; }
	.empty { margin-top: 80rpx; text-align: center; font-size: 22rpx; color: #aaa; }
</style>
