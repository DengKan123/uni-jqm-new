<template>
	<view class="gacha-page">
		<gacha-machine
			:request-draw="requestDraw"
			:draw-result="lastDraw"
			:pool-cards="poolCards"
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
	import { getCurrencyBalance } from '@/api/mall.js'
	import { openGachaCard } from '@/utils/gachaCard.js'
	import { useUserStore } from '@/store/user.js'

	// 闪币货币编码，与后端 GachaController 保持一致
	const FLASH_COIN = 'FLASH_COIN'

	export default {
		components: { GachaMachine },
		data() {
			return {
				productId: '',
				title: '神秘盲盒',
				lastDraw: null,
				poolCards: [],
				// 当前卡池单抽/十连价格与用户闪币余额，用于抽卡前余额预检
				singleCost: 0,
				tenCost: 0,
				coinBalance: 0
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
					this.singleCost = Number((res && res.singleCost) || 0)
					this.tenCost = Number((res && res.tenCost) || 0)
					this.refreshBalance()
				} catch (e) {}
			},
			async refreshBalance() {
				try {
					const balance = await getCurrencyBalance(FLASH_COIN)
					this.coinBalance = Number(balance || 0)
				} catch (e) {}
			},
			// 余额不足时引导前往闪币充值页（充值页内有完整支付链路）
			promptRecharge(cost) {
				uni.showModal({
					title: '闪币不足',
					content: '本次需要 ' + cost + ' 闪币，当前余额 ' + this.coinBalance + '，是否前往充值？',
					confirmText: '去充值',
					cancelText: '取消',
					success: (res) => {
						if (res.confirm) uni.navigateTo({ url: '/pages/mall/coin-recharge' })
					}
				})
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
				// 抽卡前余额预检：闪币不足直接引导充值，避免请求到服务端才报错
				const cost = count === 10 ? this.tenCost : this.singleCost
				if (cost > 0 && this.coinBalance < cost) {
					this.promptRecharge(cost)
					throw new Error('闪币不足')
				}
				this.lastDraw = null
				try {
					const res = await drawGacha(count)
					this.lastDraw = res || null
					this.coinBalance = Number((res && res.balance) || this.coinBalance)
					return res
				} catch (e) {
					const msg = (e && (e.message || e.msg)) || ''
					if (msg.indexOf('余额不足') !== -1) {
						// 兜底：余额被并发消耗等场景，服务端判定不足时同样引导充值
						this.coinBalance = 0
						this.refreshBalance()
						this.promptRecharge(count === 10 ? this.tenCost : this.singleCost)
					} else {
						uni.showToast({ title: msg || '抽卡失败', icon: 'none' })
					}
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
