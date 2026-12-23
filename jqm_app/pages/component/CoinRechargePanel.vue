<template>
	<view class="coin-panel">
		<view class="balance-card">
			<image class="balance-bg" src="/static/mall/shanbi_background.svg" mode="aspectFit" />
			<view class="balance-copy">
				<text class="balance-label">当前余额</text>
				<view class="balance-line">
					<text class="balance-num">{{ formatNumber(balance) }}</text>
					<text class="balance-unit">闪币</text>
				</view>
				<view class="flow-link" @click="goFlows">收支明细 ›</view>
			</view>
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

		<view class="primary" :class="{ disabled: paying }" @click="recharge">
			{{ paying ? '处理中...' : '立即充值 ¥' + formatMoney(selectedPackage ? selectedPackage.price : 0) }}
		</view>

		<view class="agreement" @click="agreed = !agreed">
			<view v-if="agreed" class="agree-check">✓</view>
			<view v-else class="agree-circle"></view>
			<text @click.stop="openAgreement">充值即表示同意《闪币充值协议》</text>
		</view>

		<!-- 支付方式与确认支付弹层（与流量充值保持一致） -->
		<view class="pay-mask" :class="{ closing: payClosing }" v-if="payShow" @click="closePay"></view>
		<view class="pay-popup" :class="{ closing: payClosing }" v-if="payShow">
			<view class="pay-close" @click="closePay"><text class="pay-close-ico">✕</text></view>
			<view class="pay-amount-wrap">
				<text class="pay-amount">¥{{ formatMoney(selectedPackage ? selectedPackage.price : 0) }}</text>
				<text class="pay-goods">{{ selectedPackage ? selectedPackage.name : '' }}</text>
			</view>
			<view class="pay-list">
				<view class="pay-item" v-for="p in payChannels" :key="p.key" @click="payChannel = p">
					<view class="pay-item-left">
						<image class="pay-icon" :src="p.icon" mode="aspectFit" />
						<text class="pay-name">{{ p.name }}</text>
					</view>
					<view class="pay-check" :class="{ checked: payChannel && payChannel.key === p.key }">
						<text v-if="payChannel && payChannel.key === p.key" class="pay-check-ico">✓</text>
					</view>
				</view>
			</view>
			<view class="pay-confirm" hover-class="pay-confirm-hover" @click="confirmPay">
				<text class="pay-confirm-txt">{{ paying ? '处理中...' : '确认支付' }}</text>
			</view>
		</view>
	</view>
</template>

<script>
	import { getCoinPackages, getCurrencyBalance, getPayChannels, buyGoods } from '@/api/mall.js'
	import { assertPayAllowed } from '@/common/minor-mode.js'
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
		name: 'CoinRechargePanel',
		data() {
			return {
				balance: 0,
				packages: [],
				selectedId: null,
				payChannels: [],
				payChannel: null,
				payShow: false,
				payClosing: false,
				agreed: false,
				paying: false
			}
		},
		computed: {
			selectedPackage() {
				return this.packages.find(p => p.id === this.selectedId) || null
			}
		},
		mounted() { this.loadAll() },
		methods: {
			async loadAll() {
				this.loadPackages()
				if (!useUserStore().isLogin) return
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
				try { this.balance = Number(await getCurrencyBalance('FLASH_COIN')) || 0 } catch (e) {}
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
			closePay() {
				if (this.payClosing) return
				this.payClosing = true
				setTimeout(() => {
					this.payShow = false
					this.payClosing = false
				}, 250)
			},
			formatNumber(value) {
				return Number(value || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
			},
			formatMoney(value) {
				const num = Number(value || 0)
				return num % 1 === 0 ? String(num) : num.toFixed(2)
			},
			async recharge() {
				if (this.paying) return
				if (!useUserStore().isLogin) {
					uni.redirectTo({ url: '/pages/login/login' })
					return
				}
				if (!this.selectedPackage) return uni.showToast({ title: '请选择充值金额', icon: 'none' })
				if (!this.agreed) return uni.showToast({ title: '请先同意闪币充值协议', icon: 'none' })
				// 未成年人保护/未实名预检(未实名跳实名页，保护模式期间无法充值)
				const payAllowed = await assertPayAllowed()
				if (!payAllowed) return
				if (!this.payChannels.length) await this.loadChannels()
				if (!this.payChannel) return uni.showToast({ title: '支付方式加载失败', icon: 'none' })
				this.payShow = true
			},
			async confirmPay() {
				if (this.paying) return
				if (!this.selectedPackage) return uni.showToast({ title: '请选择充值金额', icon: 'none' })
				const opt = this.payChannel
				if (!opt) return uni.showToast({ title: '请选择支付方式', icon: 'none' })
				if (opt.code == null || opt.key === 'apple') {
					uni.showModal({ title: '苹果充值', content: 'App Store 内购需要在 iOS App 内完成，当前环境暂未配置内购商品。', showCancel: false })
					return
				}
				if (opt.key !== 'alipay' && opt.key !== 'direct') {
					uni.showToast({ title: '该支付方式暂未开通', icon: 'none' })
					return
				}
				this.closePay()
				this.paying = true
				uni.showLoading({ title: '正在创建订单', mask: true })
				try {
					const res = await buyGoods(this.selectedPackage.goodsId, opt.code, this.getClientType())
					if (res && res.payType === 4) {
						uni.hideLoading()
						uni.showToast({ title: '充值成功', icon: 'success' })
						await this.loadBalance()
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
				if (!payBody) return uni.showToast({ title: '支付凭证为空', icon: 'none' })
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
			openAgreement() { uni.redirectTo({ url: '/pages/mall/coin-agreement' }) },
			goFlows() { uni.redirectTo({ url: '/pages/mall/coin-flows' }) }
		}
	}
</script>

<style scoped>
	.coin-panel { padding: 0 24rpx 40rpx; box-sizing: border-box; }
	.balance-card { position: relative; height: 220rpx; border-radius: 24rpx; overflow: hidden; background: #dbddf6; }
	/* 图片按 826:775 原始比例贴右侧展示，高度撑满卡片，不拉伸不裁剪 */
	.balance-bg { position: absolute; right: 0; bottom: 0; width: 234rpx; height: 220rpx; }
	.balance-copy { position: relative; z-index: 2; padding: 30rpx 0 0 28rpx; color: #111; }
	.balance-label { font-size: 20rpx; color: rgba(0,0,0,.45); }
	.balance-line { display: flex; align-items: baseline; margin-top: 2rpx; }
	.balance-num { font-size: 58rpx; font-weight: 800; }
	.balance-unit { margin-left: 10rpx; font-size: 20rpx; color: rgba(0,0,0,.55); }
	.flow-link { margin-top: 6rpx; font-size: 18rpx; color: rgba(0,0,0,.5); }
	.section-title { display: block; margin: 28rpx 0 16rpx; font-size: 25rpx; font-weight: 700; color: #111; }
	.package-grid { display: flex; flex-wrap: wrap; gap: 16rpx; }
	.package { position: relative; width: 31.4%; height: 170rpx; border-radius: 20rpx; border: 2rpx solid transparent; background: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; box-sizing: border-box; }
	.package.selected { border-color: #111; }
	.package-coin { width: 54rpx; height: 54rpx; }
	.package-name { margin-top: 8rpx; font-size: 21rpx; color: #222; font-weight: 600; }
	.package-price { margin-top: 4rpx; font-size: 19rpx; color: #888; }
	.package-check { position: absolute; right: 8rpx; top: 8rpx; width: 28rpx; height: 28rpx; line-height: 28rpx; text-align: center; border-radius: 50%; background: #111; color: #fff; font-size: 17rpx; }
	.pay-mask { position: fixed; inset: 0; z-index: 1199; background: rgba(0, 0, 0, .4); animation: payMaskIn .25s ease-out both; }
	.pay-popup { position: fixed; left: 0; right: 0; bottom: 0; z-index: 1200; padding: 24rpx 44rpx calc(48rpx + env(safe-area-inset-bottom)); border-radius: 32rpx 32rpx 0 0; background: #fff; animation: payPopupIn .3s cubic-bezier(.22, .8, .36, 1) both; }
	.pay-mask.closing { animation: payMaskOut .25s ease-in both; }
	.pay-popup.closing { animation: payPopupOut .25s ease-in both; }
	.pay-close { width: 60rpx; height: 60rpx; margin: 0 0 0 -10rpx; border-radius: 50%; background: #f5f5f7; display: flex; align-items: center; justify-content: center; }
	.pay-close-ico { font-size: 28rpx; color: #999; }
	.pay-amount-wrap { display: flex; flex-direction: column; align-items: center; padding: 24rpx 0 34rpx; }
	.pay-amount { font-size: 56rpx; font-weight: 800; color: #0b0b0c; }
	.pay-goods { margin-top: 8rpx; font-size: 26rpx; color: #9a9aa0; }
	.pay-list { border-top: 1rpx solid #f2f2f4; padding-top: 12rpx; margin-bottom: 34rpx; }
	.pay-item { display: flex; align-items: center; justify-content: space-between; height: 104rpx; }
	.pay-item-left { display: flex; align-items: center; }
	.pay-icon { width: 40rpx; height: 40rpx; margin-right: 16rpx; }
	.pay-name { font-size: 26rpx; color: #333; }
	.pay-check { width: 34rpx; height: 34rpx; border: 2rpx solid #ddd; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-sizing: border-box; }
	.pay-check.checked { border-color: #111; background: #111; }
	.pay-check-ico { font-size: 20rpx; color: #fff; }
	.pay-confirm { height: 108rpx; border-radius: 999rpx; background: #131313; display: flex; align-items: center; justify-content: center; }
	.pay-confirm-hover { opacity: .85; }
	.pay-confirm-txt { font-size: 32rpx; font-weight: 700; color: #fff; }
	@keyframes payMaskIn { from { opacity: 0; } to { opacity: 1; } }
	@keyframes payMaskOut { from { opacity: 1; } to { opacity: 0; } }
	@keyframes payPopupIn { from { transform: translateY(100%); opacity: .6; } to { transform: translateY(0); opacity: 1; } }
	@keyframes payPopupOut { from { transform: translateY(0); opacity: 1; } to { transform: translateY(100%); opacity: .6; } }
	.primary { margin-top: 24rpx; height: 94rpx; line-height: 94rpx; border-radius: 999rpx; background: #111; color: #fff; text-align: center; font-size: 25rpx; font-weight: 700; }
	.primary.disabled { opacity: .6; }
	.agreement { margin-top: 20rpx; display: flex; align-items: center; justify-content: center; font-size: 18rpx; color: #888; }
	.agree-circle { width: 28rpx; height: 28rpx; margin-right: 8rpx; border: 2rpx solid #bbb; border-radius: 50%; }
	.agree-check { width: 28rpx; height: 28rpx; line-height: 28rpx; text-align: center; border-radius: 50%; background: #111; color: #fff; font-size: 17rpx; margin-right: 8rpx; }
</style>
