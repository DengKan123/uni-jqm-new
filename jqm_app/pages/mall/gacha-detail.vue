<template>
	<view class="gacha-page">
		<gacha-machine
			:request-draw="requestDraw"
			:draw-result="lastDraw"
			@records="go('/pages/mall/gacha-history')"
			@bag="go('/pages/mall/gacha-bag')"
			@rules="go('/pages/mall/gacha-rules')"
			@pool="go('/pages/mall/gacha-pool')"
			@back="goBack"
			@draw="onDraw"
			@flip-complete="onFlipComplete"
			@card-click="onCardClick"
			@carousel-click="onCarouselClick"
		/>
	</view>
</template>

<script>
	import GachaMachine from '@/pages/component/GachaMachine.vue'
	import { drawGacha, getGachaPool } from '@/api/gacha.js'
	import { openGachaCard } from '@/utils/gachaCard.js'
	import { useUserStore } from '@/store/user.js'

	export default {
		components: { GachaMachine },
		data() {
			return {
				productId: '',
				title: '神秘盲盒',
				lastDraw: null,
				poolCards: []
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
			this.loadPool()
		},
		methods: {
			async loadPool() {
				try {
					const res = await getGachaPool()
					this.poolCards = (res && res.cards) || []
				} catch (e) {}
			},
			onCarouselClick(index) {
				openGachaCard(this.poolCards[index], this.gachaBackUrl())
			},
			gachaBackUrl() {
				const query = []
				if (this.productId) query.push('id=' + encodeURIComponent(this.productId))
				if (this.title) query.push('name=' + encodeURIComponent(this.title))
				return '/pages/mall/gacha-detail' + (query.length ? '?' + query.join('&') : '')
			},
			async requestDraw(count) {
				if (!useUserStore().isLogin) {
					uni.redirectTo({ url: '/pages/login/login' })
					throw new Error('请先登录')
				}
				this.lastDraw = null
				try {
					const res = await drawGacha(count)
					this.lastDraw = res || null
					return res
				} catch (e) {
					uni.showToast({ title: (e && e.message) || '抽卡失败', icon: 'none' })
					throw e
				}
			},
			onDraw(result) {
				console.log('gacha draw', this.productId, result)
			},
			onFlipComplete(result) {
				console.log('gacha flip complete', result)
			},
			onCardClick(index) {
				const card = this.lastDraw && this.lastDraw.cards ? this.lastDraw.cards[index] : null
				openGachaCard(card, this.gachaBackUrl())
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

</style>
