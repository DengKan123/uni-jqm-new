<template>
	<gacha-sub-page title="抽卡规则" subtitle="GACHA RULES" @back="goBack">
		<view class="card">
			<text class="h">抽卡方式</text>
			<text class="p">• 可使用闪币抽卡：单抽消耗 10 闪币，十连抽消耗 100 闪币。</text>
			<text class="p">• 抽卡结果会实时展示，抽到的卡牌自动进入「我的背包」。</text>
		</view>
		<view class="card">
			<text class="h">卡池概率</text>
			<view class="rate-row"><text>SSR 超稀有</text><text>2.00%</text></view>
			<view class="rate-row"><text>SR 稀有</text><text>8.00%</text></view>
			<view class="rate-row"><text>R 普通</text><text>90.00%</text></view>
		</view>
		<view class="card">
			<text class="h">保底规则</text>
			<text class="p">• 每累计 60 次未获得 SSR，下一次抽取必得 SSR。</text>
			<text class="p">• 获得 SSR 后保底计数重置。</text>
		</view>
		<view class="card">
			<text class="h">重复卡牌处理</text>
			<text class="p">• 抽到未拥有的卡牌时自动进入背包。</text>
			<text class="p">• 抽到已拥有的卡牌时自动分解为卡牌碎片。</text>
			<text class="p">• SSR 重复分解 100 碎片，SR 重复分解 30 碎片，R 重复分解 10 碎片。</text>
		</view>
	</gacha-sub-page>
</template>

<script>
	import GachaSubPage from '@/pages/component/GachaSubPage.vue'
	export default {
		components: { GachaSubPage },
		methods: { goBack() { uni.redirectTo({ url: '/pages/mall/gacha-detail' }) } }
	}
</script>

<style scoped>
	.card { margin-top: 20rpx; padding: 24rpx; border-radius: 22rpx; background: #fff; }
	.h { display: block; font-size: 24rpx; font-weight: 700; color: #111; margin-bottom: 10rpx; }
	.p { display: block; margin-top: 8rpx; font-size: 20rpx; line-height: 32rpx; color: #666; }
	.rate-row { display: flex; justify-content: space-between; margin-top: 12rpx; font-size: 20rpx; color: #555; }
</style>
