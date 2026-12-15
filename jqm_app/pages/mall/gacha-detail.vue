<template>
	<view class="gacha-page">
		<gacha-machine :request-draw="requestDraw" @draw="onDraw" />
		<!-- 覆盖组件背景中的返回箭头，保持原页面视觉不变 -->
		<view class="gacha-back-hotspot" @click="goBack"></view>
		<!-- 设计图中的抽卡记录/我的背包/规则/查看更多使用透明热区，不再生成额外按钮 -->
		<view class="gacha-hotspot hs-records" @click="go('/pages/mall/gacha-history')"></view>
		<view class="gacha-hotspot hs-bag" @click="go('/pages/mall/gacha-bag')"></view>
		<view class="gacha-hotspot hs-rules" @click="go('/pages/mall/gacha-rules')"></view>
		<view class="gacha-hotspot hs-pool-more" @click="go('/pages/mall/gacha-pool')"></view>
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

	.gacha-hotspot {
		position: fixed;
		right: 2.4%;
		z-index: 210;
	}

	.hs-records {
		top: 7.2%;
		width: 23%;
		height: 4.4%;
	}

	.hs-bag {
		top: 11.5%;
		width: 23%;
		height: 4.4%;
	}

	.hs-rules {
		top: 15.8%;
		width: 23%;
		height: 4.4%;
	}

	.hs-pool-more {
		top: 77.7%;
		width: 21%;
		height: 3.8%;
	}
</style>
