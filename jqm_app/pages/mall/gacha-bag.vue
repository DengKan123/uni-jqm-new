<template>
	<view class="page">
		<view class="status-bar"></view>
		<view class="nav"><view class="back" @click="goBack">‹</view><text class="title">我的背包</text><view class="space"></view></view>
		<view class="fragment-bar">
			<image class="frag-icon" src="/static/sc-mh-sb/coin.png" mode="aspectFit" />
			<view><text class="frag-label">卡牌碎片</text><text class="frag-num">{{ fragments }}</text></view>
			<text class="frag-tip">重复卡牌会自动分解为碎片</text>
		</view>
		<view class="tabs">
			<view v-for="tab in tabs" :key="tab.key" class="tab" :class="{ on: activeTab === tab.key }" @click="activeTab = tab.key">{{ tab.name }}</view>
		</view>
		<view v-if="filteredCards.length === 0" class="empty">还没有抽到卡牌</view>
		<view v-else class="grid">
			<view v-for="card in filteredCards" :key="card.id" class="card">
				<image class="card-img" :src="card.image" mode="aspectFill" />
				<view class="card-info">
					<text class="card-name">{{ card.name }}</text>
					<text class="card-rarity" :class="card.rarity.toLowerCase()">{{ card.rarity }}</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import { getGachaBag } from '@/api/gacha.js'
	import { useUserStore } from '@/store/user.js'
	export default {
		data() {
			return {
				fragments: 0,
				cards: [],
				activeTab: 'all',
				tabs: [
					{ key: 'all', name: '全部' },
					{ key: 'SSR', name: 'SSR' },
					{ key: 'SR', name: 'SR' },
					{ key: 'R', name: 'R' }
				]
			}
		},
		computed: {
			filteredCards() {
				if (this.activeTab === 'all') return this.cards
				return this.cards.filter(c => c.rarity === this.activeTab)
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
					const res = await getGachaBag()
					this.cards = (res && res.cards) || []
					this.fragments = Number(res && res.fragments) || 0
				} catch (e) {}
			},
			goBack() { uni.redirectTo({ url: '/pages/mall/gacha-detail' }) }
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
	.fragment-bar { display: flex; align-items: center; padding: 22rpx; border-radius: 22rpx; background: #fff; }
	.frag-icon { width: 50rpx; height: 50rpx; margin-right: 12rpx; }
	.frag-label { display: block; font-size: 18rpx; color: #999; }
	.frag-num { display: block; font-size: 34rpx; font-weight: 800; color: #111; }
	.frag-tip { margin-left: auto; max-width: 320rpx; font-size: 17rpx; line-height: 28rpx; color: #aaa; text-align: right; }
	.tabs { display: flex; gap: 14rpx; margin-top: 22rpx; }
	.tab { padding: 10rpx 22rpx; border-radius: 999rpx; background: #fff; font-size: 20rpx; color: #666; }
	.tab.on { background: #111; color: #fff; }
	.grid { display: flex; flex-wrap: wrap; gap: 16rpx; margin-top: 20rpx; }
	.card { width: 31.5%; border-radius: 14rpx; overflow: hidden; background: #fff; }
	.card-img { display: block; width: 100%; height: 250rpx; background: #ddd; }
	.card-info { padding: 10rpx; display: flex; justify-content: space-between; align-items: center; }
	.card-name { font-size: 19rpx; color: #222; }
	.card-rarity { font-size: 16rpx; padding: 2rpx 8rpx; border-radius: 6rpx; color: #fff; background: #999; }
	.card-rarity.ssr { background: #b8860b; }
	.card-rarity.sr { background: #7b61c9; }
	.empty { margin-top: 100rpx; text-align: center; color: #999; font-size: 22rpx; }
</style>
