<template>
	<view class="page">
		<view class="status-bar"></view>
		<view class="nav"><view class="back" @click="goBack">‹</view><text class="title">抽卡记录</text><view class="space"></view></view>
		<view class="tabs">
			<view class="tab on">全部记录</view>
			<view class="tab">本期卡池</view>
		</view>
		<view v-if="records.length === 0" class="empty">暂无抽卡记录</view>
		<view v-else class="list">
			<view v-for="item in records" :key="item.id" class="record">
				<view class="record-head">
					<text class="time">{{ item.createDate }}</text>
					<text class="tag">{{ item.count === 1 ? '单抽' : '十连抽' }}</text>
				</view>
				<view class="thumbs">
					<image v-for="(card, i) in item.cards.slice(0, 5)" :key="i" class="thumb" :src="card.image" mode="aspectFill" />
					<view v-if="item.cards.length > 5" class="more">+{{ item.cards.length - 5 }}</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import { getGachaHistory } from '@/api/gacha.js'
	import { useUserStore } from '@/store/user.js'
	export default {
		data() { return { records: [] } },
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
