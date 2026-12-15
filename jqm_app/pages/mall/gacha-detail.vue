<template>
	<view class="gacha-page">
		<gacha-machine :request-draw="requestDraw" @draw="onDraw" />
		<!-- 覆盖组件背景中的返回箭头，保持原页面视觉不变 -->
		<view class="gacha-back-hotspot" @click="goBack"></view>
		<view class="gacha-menu">
			<view class="menu-item" @click="go('/pages/mall/gacha-history')">记录</view>
			<view class="menu-item" @click="go('/pages/mall/gacha-bag')">背包</view>
			<view class="menu-item" @click="go('/pages/mall/gacha-pool')">卡池</view>
			<view class="menu-item" @click="go('/pages/mall/gacha-rules')">规则</view>
		</view>
	</view>
</template>

<script>
	import GachaMachine from '@/pages/component/GachaMachine.vue'
	import { drawGacha } from '@/api/gacha.js'
	import { useUserStore } from '@/store/user.js'

	export default {
		components: { GachaMachine },
		data() {
			return {
				productId: '',
				title: '神秘盲盒'
			}
		},
		onLoad(options = {}) {
			this.productId = String(options.id || '')
			if (options.name) {
				try {
					this.title = decodeURIComponent(options.name)
				} catch (e) {
					this.title = options.name
				}
			}
		},
		methods: {
			async requestDraw(count) {
				if (!useUserStore().isLogin) {
					uni.redirectTo({ url: '/pages/login/login' })
					throw new Error('请先登录')
				}
				try {
					const res = await drawGacha(count)
					if (res && res.fragmentsGained > 0) {
						uni.showToast({ title: '重复卡分解 +' + res.fragmentsGained + ' 碎片', icon: 'none' })
					}
					return res
				} catch (e) {
					uni.showToast({ title: (e && e.message) || '抽卡失败', icon: 'none' })
					throw e
				}
			},
			onDraw(result) {
				console.log('gacha draw', this.productId, result)
			},
			go(path) { uni.redirectTo({ url: path }) },
			goBack() {
				uni.reLaunch({ url: '/pages/mall/mall' })
			}
		}
	}
</script>

<style scoped>
	.gacha-page {
		min-height: 100vh;
		background: #efedf0;
	}

	.gacha-back-hotspot {
		position: fixed;
		left: 16rpx;
		top: calc(var(--status-bar-height, 0px) + 100rpx);
		width: 96rpx;
		height: 96rpx;
		z-index: 200;
	}

	.gacha-menu {
		position: fixed;
		right: 16rpx;
		top: calc(var(--status-bar-height, 0px) + 150rpx);
		z-index: 210;
		display: flex;
		flex-direction: column;
		gap: 12rpx;
	}

	.menu-item {
		padding: 10rpx 16rpx;
		border-radius: 999rpx;
		background: rgba(255, 255, 255, .82);
		color: #333;
		font-size: 18rpx;
		box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, .08);
	}
</style>
