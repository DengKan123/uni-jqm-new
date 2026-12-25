<template>
	<gacha-sub-page title="抽卡记录" subtitle="GACHA HISTORY" @back="goBack">
		<view class="tabs">
			<view class="tab" :class="{ on: activeTab === 'all' }" @click="activeTab = 'all'">全部记录</view>
			<view class="tab" :class="{ on: activeTab === 'current' }" @click="activeTab = 'current'">本期卡池</view>
		</view>
		<view v-if="filteredRecords.length === 0" class="empty">暂无抽卡记录</view>
		<view v-else class="list">
			<view v-for="item in filteredRecords" :key="item.id" class="record">
				<view class="record-head">
					<text class="time">{{ item.createDate }}</text>
					<text class="tag">{{ item.count === 1 ? '单抽' : '十连抽' }}</text>
				</view>
				<view class="thumbs">
					<image v-for="(card, i) in item.cards.slice(0, 5)" :key="i" class="thumb" :src="card.image" mode="aspectFill" @click="openCard(card)" />
					<view v-if="item.cards.length > 5" class="more">+{{ item.cards.length - 5 }}</view>
				</view>
			</view>
		</view>
	</gacha-sub-page>
</template>

<script>
	import { getGachaHistory } from '@/api/gacha.js'
	import { openGachaCard } from '@/utils/gachaCard.js'
	import GachaSubPage from '@/pages/component/GachaSubPage.vue'
	import { useUserStore } from '@/store/user.js'
	export default {
		components: { GachaSubPage },
		data() { return { records: [], activeTab: 'all' } },
		computed: {
			filteredRecords() {
				if (this.activeTab !== 'current') return this.records
				// 兼容尚未重启、未返回 isCurrent 的后端：当前只保留本期卡池的记录
				if (!this.records.some(item => typeof item.isCurrent === 'boolean')) return this.records
				return this.records.filter(item => item.isCurrent)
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
				try { this.records = await getGachaHistory() || [] } catch (e) { this.records = [] }
			},
			goBack() { uni.redirectTo({ url: '/pages/mall/gacha-detail' }) },
			openCard(card) { openGachaCard(card, '/pages/mall/gacha-history') }
		}
	}
</script>

<style scoped>
	.tabs { display: flex; gap: 14rpx; margin-bottom: 20rpx; }
	.tab { padding: 10rpx 22rpx; border-radius: 999rpx; background: #fff; font-size: 20rpx; color: #666; }
	.tab.on { background: #111; color: #fff; }
	.list { display: flex; flex-direction: column; gap: 18rpx; }
	.record { background: #fff; border-radius: 20rpx; padding: 20rpx; }
	.record-head { display: flex; align-items: center; justify-content: space-between; }
	.time { font-size: 19rpx; color: #666; }
	.tag { padding: 4rpx 12rpx; border-radius: 8rpx; background: #fff5d0; color: #8d7000; font-size: 18rpx; }
	.thumbs { display: flex; gap: 10rpx; margin-top: 14rpx; }
	.thumb { width: 96rpx; height: 148rpx; border-radius: 8rpx; background: #eee; }
	.more { width: 60rpx; height: 148rpx; border-radius: 8rpx; background: #f3f3f3; color: #888; font-size: 20rpx; display: flex; align-items: center; justify-content: center; }
	.empty { margin-top: 100rpx; text-align: center; color: #999; font-size: 22rpx; }
</style>
