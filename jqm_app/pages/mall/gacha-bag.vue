<template>
	<gacha-sub-page title="我的背包" subtitle="MY BACKPACK" @back="goBack">
		<view class="fragment-bar">
			<image class="frag-icon" src="/static/sc-mh-sb/gacha-fragment.png" mode="aspectFit" />
			<view><text class="frag-label">卡牌碎片</text><text class="frag-num">{{ fragments }}</text></view>
			<text class="frag-tip">重复卡牌会自动分解为碎片</text>
		</view>
		<view class="tabs">
			<view v-for="tab in tabs" :key="tab.key" class="tab" :class="{ on: activeTab === tab.key }" @click="activeTab = tab.key">{{ tab.name }}<text v-if="cards.length">({{ tabCount(tab.key) }})</text></view>
		</view>
		<view v-if="filteredCards.length === 0" class="empty">还没有抽到卡牌</view>
		<view v-else class="grid">
			<view v-for="card in filteredCards" :key="card.id" class="card" @click="openCard(card)">
				<image class="card-img" :src="card.image" mode="aspectFill" />
				<view class="card-info">
					<text class="card-name">{{ card.name }}</text>
					<text class="card-rarity" :class="card.rarity.toLowerCase()">{{ card.rarity }}</text>
				</view>
			</view>
		</view>
	</gacha-sub-page>
</template>

<script>
	import { getGachaBag } from '@/api/gacha.js'
	import { openGachaCard } from '@/utils/gachaCard.js'
	import GachaSubPage from '@/pages/component/GachaSubPage.vue'
	import { useUserStore } from '@/store/user.js'
	export default {
		components: { GachaSubPage },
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
			goBack() { uni.redirectTo({ url: '/pages/mall/gacha-detail' }) },
			openCard(card) { openGachaCard(card, '/pages/mall/gacha-bag') },
			tabCount(key) {
				if (key === 'all') return this.cards.length
				return this.cards.filter(item => item.rarity === key).length
			}
		}
	}
</script>

<style scoped>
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
