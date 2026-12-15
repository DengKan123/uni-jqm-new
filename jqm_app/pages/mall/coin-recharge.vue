<template>
	<view class="page">
		<view class="status-bar"></view>
		<view class="nav">
			<view class="back" @click="goBack">‹</view>
			<text class="title">商城</text>
			<view class="nav-right" @click="goRecords">充值记录</view>
		</view>

		<view class="balance-card">
			<image class="balance-bg" src="/static/sc-mh-sb/banner.png" mode="aspectFill" />
			<view class="balance-copy">
				<text class="balance-label">当前余额</text>
				<view class="balance-line">
					<text class="balance-num">{{ formatNumber(balance) }}</text>
					<text class="balance-unit">闪币</text>
				</view>
				<view class="flow-link" @click="goFlows">收支明细 ›</view>
			</view>
			<image class="balance-coin" src="/static/sc-mh-sb/coin.png" mode="aspectFit" />
		</view>

		<text class="section-title">选择充值金额</text>
		<view class="package-grid">
			<view v-for="item in packages" :key="item.id" class="package" :class="{ selected: selectedId === item.id }" @click="selectedId = item.id">
				<image class="package-coin" src="/static/sc-mh-sb/coin.png" mode="aspectFit" />
				<text class="package-name">{{ item.name }}</text>
				<text class="package-price">¥{{ formatMoney(item.price) }}</text>
				<view v-if="selectedId === item.id" class="package-check">✓</view>
			</view>
		</view>

		<view class="pay-row" @click="choosePay">
			<text class="pay-label">支付方式</text>
			<view class="pay-right">
				<image v-if="payChannel && payChannel.icon" class="pay-icon" :src="payChannel.icon" mode="aspectFit" />
				<text class="pay-name">{{ payChannel ? payChannel.name : '请选择' }}</text>
				<text class="arrow">›</text>
			</view>
		</view>

		<view class="primary" :class="{ disabled: paying }" @click="recharge">
			{{ paying ? '处理中...' : '立即充值 ¥' + formatMoney(selectedPackage ? selectedPackage.price : 0) }}
		</view>

		<view class="agreement" @click="agreed = !agreed">
			<view v-if="agreed" class="agree-check">✓</view>
			<view v-else class="agree-circle"></view>
			<text>充值即表示同意《闪币充值协议》</text>
		</view>
	</view>
</template>

<script>
	import { getCoinPackages, getCurrencyBalance, getPayChannels, buyGoods } from '@/api/mall.js'
	import { useUserStore } from '@/store/user.js'

	const FALLBACK_PACKAGES = [
		{ id: 1, goodsId: 7, name: '60闪币', price: 6, coin: 60 },
		{ id: 2, goodsId: 8, name: '180闪币', price: 18, coin: 180 },
		{ id: 3, goodsId: 9, name: '300闪币', price: 30, coin: 300 },
		{ id: 4, goodsId: 10, name: '680闪币', price: 68, coin: 680 },
		{ id: 5, goodsId: 11, name: '1280闪币', price: 128, coin: 1280 },
		{ id: 6, goodsId: 12, name: '3280闪币', price: 328, coin: 3280 }
	]

	export default {
		data() {
			return {
				balance: 0,
				packages: [],
				selectedId: null,
				payChannels: [],
				payChannel: null,
				agreed: false,
				paying: false
			}
		},
		computed: {
			selectedPackage() {
				return this.packages.find(p => p.id === this.selectedId) || null
			}
		},
		onShow() {
			this.loadAll()
		},
		methods: {
			async loadAll() {
				if (!useUserStore().isLogin) {
					uni.redirectTo({ url: '/pages/login/login' })
					return
				}
				this.loadPackages()
				this.loadBalance()
				this.loadChannels()
			},
			async loadPackages() {
				try {
					const res = await getCoinPackages()
					const rows = (res || []).map(p => ({
						id: p.id,
						goodsId: p.goodsId,
						name: p.name,
						price: Number(p.price || 0),
						coin: Number(p.coins || 0) + Number(p.bonusCoins || 0)
					}))
					this.packages = rows.length ? rows : FALLBACK_PACKAGES
				} catch (e) {
					this.packages = FALLBACK_PACKAGES
				}
				if (!this.selectedId && this.packages.length) {
					const preferred = this.packages.find(p => p.coin === 300)
					this.selectedId = (preferred || this.packages[0]).id
				}
			},
			async loadBalance() {
				try {
					this.balance = Number(await getCurrencyBalance('FLASH_COIN')) || 0
				} catch (e) {}
			},
			async loadChannels() {
				try {
					const res = await getPayChannels()
					const ios = uni.getSystemInfoSync().platform === 'ios'
					this.payChannels = (res || []).filter(p => !p.platform || p.platform === 'all' || ios)
					if (!this.payChannel && this.payChannels.length) {
						this.payChannel = this.payChannels.find(p => p.key === 'alipay') || this.payChannels[0]
					}
				} catch (e) {}
			},
			choosePay() {
				if (!this.payChannels.length) return
				uni.showActionSheet({
					itemList: this.payChannels.map(p => p.name),
					success: async res => {
						this.payChannel = this.payChannels[res.tapIndex]
					}
				})
			},
			formatNumber(value) {
				const num = Number(value || 0)
				return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
			},
			formatMoney(value) {
				const num = Number(value || 0)
				return num % 1 === 0 ? String(num) : num.toFixed(2)
			},
			async recharge() {
				if (this.paying) return
				if (!this.selectedPackage) return uni.showToast({ title: '请选择充值金额', icon: 'none' })
				if (!this.payChannel) return uni.showToast({ title: '请选择支付方式', icon: 'none' })
				if (!this.agreed) return uni.showToast({ title: '请先同意闪币充值协议', icon: 'none' })
				if (this.payChannel.code == null || this.payChannel.key === 'apple') {
					uni.showModal({
						title: '苹果充值',
						content: 'App Store 内购需要在 iOS App 内完成，当前环境暂未配置内购商品。',
						showCancel: false
					})
					return
				}
				if (this.payChannel.key !== 'alipay' && this.payChannel.key !== 'direct') {
					uni.showToast({ title: '该支付方式暂未开通', icon: 'none' })
					return
				}
				this.paying = true
				uni.showLoading({ title: '正在创建订单', mask: true })
				try {
					const res = await buyGoods(this.selectedPackage.goodsId, this.payChannel.code, this.getClientType())
					if (res && res.payType === 4) {
						uni.hideLoading()
						uni.showToast({ title: '充值成功', icon: 'success' })
						await this.loadBalance()
						setTimeout(() => uni.redirectTo({ url: '/pages/mall/coin-records' }), 600)
						return
					}
					uni.hideLoading()
					this.launchAlipay(res && res.payBody)
				} catch (e) {
					uni.hideLoading()
				} finally {
					this.paying = false
				}
			},
			getClientType() {
				// #ifdef APP-PLUS
				return 'app'
				// #endif
				// #ifdef H5
				return 'h5'
				// #endif
				return 'h5'
			},
			launchAlipay(payBody) {
				if (!payBody) {
					uni.showToast({ title: '支付凭证为空', icon: 'none' })
					return
				}
				// #ifdef H5
				const div = document.createElement('div')
				div.innerHTML = payBody
				document.body.appendChild(div)
				const form = div.querySelector('form')
				if (form) form.submit()
				// #endif
				// #ifdef APP-PLUS
				uni.requestPayment({
					provider: 'alipay',
					orderInfo: payBody,
					success: () => uni.showToast({ title: '支付成功', icon: 'success' }),
					fail: () => uni.showToast({ title: '支付未完成', icon: 'none' })
				})
				// #endif
			},
			goRecords() { uni.redirectTo({ url: '/pages/mall/coin-records' }) },
			goFlows() { uni.redirectTo({ url: '/pages/mall/coin-flows' }) },
			goBack() { uni.reLaunch({ url: '/pages/mall/mall?tab=coin' }) }
		}
	}
</script>

<style scoped>
	.page { min-height: 100vh; background: #f5f5f7; padding: 0 24rpx 50rpx; box-sizing: border-box; }
	.status-bar { height: var(--status-bar-height, 0px); }
	.nav { height: 90rpx; display: flex; align-items: center; }
	.back { width: 56rpx; font-size: 52rpx; color: #111; }
	.title { flex: 1; text-align: center; font-size: 30rpx; font-weight: 700; color: #111; }
	.nav-right { width: 110rpx; text-align: right; font-size: 21rpx; color: #666; }
	.balance-card { position: relative; height: 220rpx; border-radius: 24rpx; overflow: hidden; background: #0d0d0d; }
	.balance-bg { position: absolute; inset: 0; width: 100%; height: 100%; opacity: .95; }
	.balance-copy { position: relative; z-index: 2; padding: 30rpx 0 0 28rpx; color: #fff; }
	.balance-label { font-size: 20rpx; color: rgba(255,255,255,.7); }
	.balance-line { display: flex; align-items: baseline; margin-top: 2rpx; }
	.balance-num { font-size: 58rpx; font-weight: 800; letter-spacing: 1rpx; }
	.balance-unit { margin-left: 10rpx; font-size: 20rpx; color: rgba(255,255,255,.8); }
	.flow-link { margin-top: 6rpx; font-size: 18rpx; color: rgba(255,255,255,.75); }
	.balance-coin { position: absolute; right: 32rpx; bottom: 20rpx; width: 96rpx; height: 96rpx; z-index: 2; }
	.section-title { display: block; margin: 28rpx 0 16rpx; font-size: 25rpx; font-weight: 700; color: #111; }
	.package-grid { display: flex; flex-wrap: wrap; gap: 16rpx; }
	.package { position: relative; width: 31.4%; height: 170rpx; border-radius: 20rpx; border: 2rpx solid transparent; background: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; box-sizing: border-box; }
	.package.selected { border-color: #111; }
	.package-coin { width: 54rpx; height: 54rpx; }
	.package-name { margin-top: 8rpx; font-size: 21rpx; color: #222; font-weight: 600; }
	.package-price { margin-top: 4rpx; font-size: 19rpx; color: #888; }
	.package-check { position: absolute; right: 8rpx; top: 8rpx; width: 28rpx; height: 28rpx; line-height: 28rpx; text-align: center; border-radius: 50%; background: #111; color: #fff; font-size: 17rpx; }
	.pay-row { height: 92rpx; margin-top: 24rpx; padding: 0 20rpx; border-radius: 20rpx; background: #fff; display: flex; align-items: center; justify-content: space-between; }
	.pay-label { font-size: 22rpx; color: #333; }
	.pay-right { display: flex; align-items: center; }
	.pay-icon { width: 36rpx; height: 36rpx; margin-right: 10rpx; }
	.pay-name { font-size: 21rpx; color: #555; }
	.arrow { margin-left: 10rpx; font-size: 30rpx; color: #bbb; }
	.primary { margin-top: 24rpx; height: 94rpx; line-height: 94rpx; border-radius: 999rpx; background: #111; color: #fff; text-align: center; font-size: 25rpx; font-weight: 700; }
	.primary.disabled { opacity: .6; }
	.agreement { margin-top: 20rpx; display: flex; align-items: center; justify-content: center; font-size: 18rpx; color: #888; }
	.agree-circle { width: 28rpx; height: 28rpx; margin-right: 8rpx; border: 2rpx solid #bbb; border-radius: 50%; }
	.agree-check { width: 28rpx; height: 28rpx; line-height: 28rpx; text-align: center; border-radius: 50%; background: #111; color: #fff; font-size: 17rpx; margin-right: 8rpx; }
</style>
