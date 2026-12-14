<template>
	<view class="gacha-page">
		<gacha-machine @draw="onDraw" />
		<!-- 覆盖组件背景中的返回箭头，保持原页面视觉不变 -->
		<view class="gacha-back-hotspot" @click="goBack"></view>
	</view>
</template>

<script>
	import GachaMachine from '@/pages/component/GachaMachine.vue'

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
			onDraw(result) {
				// 预留与盲盒商品/抽卡接口对接；当前按组件演示逻辑展示动画。
				console.log('gacha draw', this.productId, result)
			},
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
</style>
