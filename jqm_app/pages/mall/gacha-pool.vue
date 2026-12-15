<template>
	<gacha-sub-page title="卡池一览" subtitle="GACHA POOL" @back="goBack">
		<view class="pool-card" v-if="pool">
			<view class="pool-head"><text class="pool-name">{{ pool.name }}</text><text class="pool-tag">本期卡池</text></view>
			<view class="rates">
				<view class="rate"><text class="r-name ssr">SSR</text><text>{{ pool.ssrRate }}%</text></view>
				<view class="rate"><text class="r-name sr">SR</text><text>{{ pool.srRate }}%</text></view>
				<view class="rate"><text class="r-name r">R</text><text>{{ pool.rRate }}%</text></view>
			</view>
			<text class="tip">每 60 抽未获得 SSR，下一次必得 SSR</text>
		</view>
		<view class="section" v-if="upCards.length">
			<text class="section-title">本期 UP 角色</text>
			<view class="grid">
				<view v-for="card in upCards" :key="card.id" class="card">
					<image class="card-img" :src="card.image" mode="aspectFill" />
					<text class="card-name">{{ card.name }}</text>
					<text class="rarity" :class="card.rarity.toLowerCase()">{{ card.rarity }}</text>
				</view>
			</view>
		</view>
		<view class="section">
			<text class="section-title">卡池内全部角色</text>
			<view class="grid all">
				<view v-for="card in allCards" :key="card.id" class="card small">
					<image class="card-img" :src="card.image" mode="aspectFill" />
					<text class="card-name">{{ card.name }}</text>
					<text class="rarity" :class="card.rarity.toLowerCase()">{{ card.rarity }}</text>
				</view>
			</view>
		</view>
	</gacha-sub-page>
</template>

<script>
	import { getGachaPool } from '@/api/gacha.js'
	import GachaSubPage from '@/pages/component/GachaSubPage.vue'
	export default {
		components: { GachaSubPage },
		data() { return { pool: null, allCards: [] } },
		computed: {
			upCards() { return (this.pool && this.pool.cards || []).filter(c => c.isUp) }
		},
		onLoad() { this.load() },
		methods: {
			async load() {
				try {
					this.pool = await getGachaPool()
					this.allCards = (this.pool && this.pool.cards) || []
				} catch (e) {}
			},
			goBack() { uni.redirectTo({ url: '/pages/mall/gacha-detail' }) }
		}
	}
</script>

<style scoped>
	.pool-card, .section { background: #fff; border-radius: 22rpx; padding: 22rpx; margin-top: 20rpx; }
	.pool-head { display: flex; align-items: center; justify-content: space-between; }
	.pool-name { font-size: 26rpx; font-weight: 700; color: #111; }
	.pool-tag { padding: 4rpx 14rpx; border-radius: 999rpx; background: #fff5c4; color: #856b00; font-size: 18rpx; }
	.rates { display: flex; gap: 14rpx; margin-top: 20rpx; }
	.rate { flex: 1; padding: 14rpx; border-radius: 14rpx; background: #f7f7f9; text-align: center; font-size: 20rpx; color: #333; }
	.r-name { display: block; font-weight: 700; margin-bottom: 4rpx; }
	.ssr { color: #b8860b; }
	.sr { color: #7b61c9; }
	.r { color: #888; }
	.tip { display: block; margin-top: 16rpx; color: #aaa; font-size: 17rpx; }
	.section-title { display: block; font-size: 23rpx; font-weight: 700; color: #111; margin-bottom: 14rpx; }
	.grid { display: flex; flex-wrap: wrap; gap: 14rpx; }
	.card { width: 31%; border-radius: 12rpx; overflow: hidden; background: #f7f7f9; position: relative; }
	.card-img { display: block; width: 100%; height: 220rpx; }
	.card-name { display: block; font-size: 18rpx; color: #333; padding: 6rpx 8rpx 0; }
	.rarity { display: inline-block; margin: 4rpx 8rpx 8rpx; font-size: 15rpx; }
</style>
