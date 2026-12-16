<template>
	<view class="page">
		<page-nav title="钱包" bg="#f7f7f7">
			<template #right>
				<text class="nav-link" @click="goRules">提现规则</text>
			</template>
		</page-nav>

		<view class="body">
			<!-- 余额卡片 -->
			<view class="wallet-card">
				<image class="wallet-card-bg" src="/static/zb-money/Group 1410112906.png" mode="scaleToFill" />
				<view class="wallet-card-content">
					<text class="card-en">Withdrawable Balance</text>
					<text class="card-cn">可提现余额</text>
					<text class="card-amount">¥ {{ formatMoney(summary.availableBalance) }}</text>
					<view class="card-foot">
						<text>冻结中 ¥{{ formatMoney(summary.frozenBalance) }}</text>
						<text class="card-foot-sep">|</text>
						<text>本月预计到账 ¥{{ formatMoney(summary.monthExpectedIncome) }}</text>
					</view>
				</view>
			</view>

			<!-- 收益/提现入口 -->
			<view class="stat-grid">
				<view class="stat-card" @click="goRecords('all')">
					<image class="stat-icon" src="/static/zb-money/Overlay.png" mode="aspectFit" />
					<view class="stat-copy">
						<text class="stat-label">累计收益</text>
						<text class="stat-value">¥ {{ formatMoney(summary.totalIncome) }}</text>
					</view>
					<text class="stat-arrow">›</text>
				</view>
				<view class="stat-card" @click="goStats">
					<image class="stat-icon" src="/static/zb-money/Overlay (1).png" mode="aspectFit" />
					<view class="stat-copy">
						<text class="stat-label">本月收益</text>
						<text class="stat-value">¥ {{ formatMoney(summary.monthIncome) }}</text>
					</view>
					<text class="stat-arrow">›</text>
				</view>
				<view class="stat-card" @click="goRecords('withdraw')">
					<image class="stat-icon" src="/static/zb-money/Overlay (2).png" mode="aspectFit" />
					<view class="stat-copy">
						<text class="stat-label">累计提现</text>
						<text class="stat-value">¥ {{ formatMoney(summary.totalWithdraw) }}</text>
					</view>
					<text class="stat-arrow">›</text>
				</view>
				<view class="stat-card" @click="goRecords('pending')">
					<image class="stat-icon" src="/static/zb-money/Overlay (3).png" mode="aspectFit" />
					<view class="stat-copy">
						<text class="stat-label">待结算</text>
						<text class="stat-value">¥ {{ formatMoney(summary.pendingSettlement) }}</text>
					</view>
					<text class="stat-arrow">›</text>
				</view>
			</view>

			<!-- 提现账户 -->
			<view class="account-row" @click="goAccounts">
				<text class="account-label">提现账户</text>
				<view class="account-main">
					<template v-if="summary.defaultAccount">
						<image class="account-icon" :src="accountIcon(summary.defaultAccount.accountType)" mode="aspectFit" />
						<text class="account-name">{{ accountTypeLabel(summary.defaultAccount.accountType) }} {{ summary.defaultAccount.accountMasked }}</text>
					</template>
					<text v-else class="account-empty">添加提现账户</text>
				</view>
				<text class="account-edit">{{ summary.defaultAccount ? '修改' : '添加' }} ›</text>
			</view>

			<!-- 提现金额 -->
			<view class="withdraw-card">
				<text class="section-title">提现金额</text>
				<view class="amount-input-wrap">
					<text class="currency">¥</text>
					<input class="amount-input" type="digit" v-model="amountInput" placeholder="请输入提现金额"
						placeholder-class="ph" />
				</view>
				<view class="quick-row">
					<view class="chip" :class="{ active: isCustom }" @click="useCustom">自定义</view>
					<view class="chip" v-for="v in quickAmounts" :key="v" :class="{ active: !isCustom && Number(amountInput) === v }"
						@click="useQuick(v)">{{ v }}</view>
				</view>
				<view class="fee-row">
					<view class="fee-item" @click="goRules">
						<text>手续费 {{ summary.feeRateText || '0.6%' }}</text>
						<text class="info">ⓘ</text>
					</view>
					<view class="fee-item" @click="goRules">
						<text>预计{{ summary.arrivalText || '1-3个工作日' }}到账</text>
						<text class="info">ⓘ</text>
					</view>
				</view>
				<view class="estimate" v-if="estimatedFee > 0">
					<text>本次手续费 ¥{{ formatMoney(estimatedFee) }}，预计到账 ¥{{ formatMoney(estimatedArrival) }}</text>
				</view>
				<view class="withdraw-btn" :class="{ disabled: submitting }" @click="handleWithdraw">
					{{ submitting ? '提交中...' : '申请提现' }}
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import pageNav from '@/pages/component/page-nav.vue'
	import {
		getWalletSummary,
		submitWithdraw
	} from '@/api/wallet.js'
	import {
		formatMoney,
		accountIcon,
		accountTypeLabel
	} from '@/utils/wallet.js'

	export default {
		components: {
			pageNav
		},
		data() {
			return {
				summary: {
					availableBalance: 0,
					frozenBalance: 0,
					pendingSettlement: 0,
					monthExpectedIncome: 0,
					totalIncome: 0,
					monthIncome: 0,
					totalWithdraw: 0,
					defaultAccount: null,
					minWithdrawAmount: 10,
					feeRate: 0.006,
					feeRateText: '0.6%',
					arrivalText: '1-3个工作日'
				},
				amountInput: '',
				quickAmounts: [500, 1000, 2000],
				submitting: false
			}
		},
		computed: {
			amountValue() {
				const n = Number(this.amountInput)
				return Number.isFinite(n) ? n : 0
			},
			isCustom() {
				if (!this.amountInput) return true
				return !this.quickAmounts.includes(Number(this.amountInput))
			},
			estimatedFee() {
				const n = this.amountValue
				if (n <= 0) return 0
				return Math.round(n * Number(this.summary.feeRate || 0.006) * 100) / 100
			},
			estimatedArrival() {
				return Math.max(this.amountValue - this.estimatedFee, 0)
			}
		},
		onShow() {
			this.loadSummary()
		},
		methods: {
			formatMoney,
			accountIcon,
			accountTypeLabel,
			async loadSummary() {
				try {
					const data = await getWalletSummary()
					if (data) {
						this.summary = Object.assign({}, this.summary, data)
					}
				} catch (e) {
					// request 封装已提示错误
				}
			},
			useQuick(value) {
				this.amountInput = String(value)
			},
			useCustom() {
				this.amountInput = ''
			},
			goRules() {
				uni.navigateTo({
					url: '/pages/live/wallet-rules'
				})
			},
			goStats() {
				uni.navigateTo({
					url: '/pages/live/wallet-stats'
				})
			},
			goRecords(type) {
				uni.navigateTo({
					url: '/pages/live/wallet-records?type=' + (type || 'all')
				})
			},
			goAccounts() {
				uni.navigateTo({
					url: '/pages/live/wallet-accounts'
				})
			},
			handleWithdraw() {
				if (this.submitting) return
				const amount = this.amountValue
				if (!amount || amount <= 0) {
					uni.showToast({
						title: '请输入提现金额',
						icon: 'none'
					})
					return
				}
				const min = Number(this.summary.minWithdrawAmount || 10)
				if (amount < min) {
					uni.showToast({
						title: `单笔最低提现 ¥${min}`,
						icon: 'none'
					})
					return
				}
				if (amount > Number(this.summary.availableBalance || 0)) {
					uni.showToast({
						title: '可提现余额不足',
						icon: 'none'
					})
					return
				}
				if (!this.summary.defaultAccount) {
					uni.showToast({
						title: '请先添加提现账户',
						icon: 'none'
					})
					setTimeout(() => this.goAccounts(), 600)
					return
				}
				uni.showModal({
					title: '确认提现',
					content: `申请提现 ¥${formatMoney(amount)}，手续费 ¥${formatMoney(this.estimatedFee)}，预计到账 ¥${formatMoney(this.estimatedArrival)}`,
					confirmText: '确认提现',
					confirmColor: '#111111',
					success: res => {
						if (res.confirm) this.doWithdraw(amount)
					}
				})
			},
			async doWithdraw(amount) {
				this.submitting = true
				try {
					await submitWithdraw({
						amount
					})
					uni.showToast({
						title: '提现申请已提交',
						icon: 'success'
					})
					this.amountInput = ''
					await this.loadSummary()
				} catch (e) {
					// request 封装已提示错误
				} finally {
					this.submitting = false
				}
			}
		}
	}
</script>

<style scoped>
	.page {
		min-height: 100vh;
		background: #f7f7f7;
		padding-bottom: 60rpx;
		box-sizing: border-box;
	}

	.nav-link {
		font-size: 24rpx;
		color: #999;
	}

	.body {
		padding: 0 28rpx;
	}

	.wallet-card {
		position: relative;
		height: 304rpx;
		margin-top: 8rpx;
		border-radius: 28rpx;
		overflow: hidden;
		background: #000;
	}

	.wallet-card-bg {
		position: absolute;
		left: 0;
		top: 0;
		width: 100%;
		height: 100%;
	}

	.wallet-card-content {
		position: absolute;
		left: 36rpx;
		top: 30rpx;
		right: 36%;
		display: flex;
		flex-direction: column;
	}

	.card-en {
		font-size: 18rpx;
		color: #f5d400;
		letter-spacing: 1rpx;
	}

	.card-cn {
		margin-top: 4rpx;
		font-size: 22rpx;
		color: #fff;
	}

	.card-amount {
		margin-top: 16rpx;
		font-size: 60rpx;
		font-weight: 800;
		color: #fff;
		line-height: 1.1;
	}

	.card-foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4rpx 12rpx;
		margin-top: 18rpx;
		font-size: 17rpx;
		color: #d8d8d8;
		white-space: normal;
	}

	.card-foot-sep {
		display: none;
	}

	.stat-grid {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		margin-top: 20rpx;
	}

	.stat-card {
		width: calc(50% - 8rpx);
		height: 130rpx;
		margin-bottom: 16rpx;
		padding: 0 16rpx;
		box-sizing: border-box;
		border-radius: 24rpx;
		background: #fff;
		display: flex;
		align-items: center;
	}

	.stat-icon {
		width: 54rpx;
		height: 54rpx;
		flex-shrink: 0;
	}

	.stat-copy {
		flex: 1;
		min-width: 0;
		margin-left: 12rpx;
		display: flex;
		flex-direction: column;
	}

	.stat-label {
		font-size: 19rpx;
		color: #999;
	}

	.stat-value {
		margin-top: 6rpx;
		font-size: 26rpx;
		font-weight: 700;
		color: #111;
		white-space: nowrap;
	}

	.stat-arrow {
		font-size: 30rpx;
		color: #bbb;
		margin-left: 4rpx;
	}

	.account-row {
		height: 104rpx;
		padding: 0 24rpx;
		box-sizing: border-box;
		border-radius: 22rpx;
		background: #fff;
		display: flex;
		align-items: center;
	}

	.account-label {
		font-size: 22rpx;
		color: #333;
	}

	.account-main {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: flex-end;
		min-width: 0;
	}

	.account-icon {
		width: 40rpx;
		height: 40rpx;
		flex-shrink: 0;
	}

	.account-name {
		margin-left: 10rpx;
		font-size: 21rpx;
		color: #111;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.account-empty {
		font-size: 21rpx;
		color: #999;
	}

	.account-edit {
		margin-left: 16rpx;
		font-size: 20rpx;
		color: #999;
	}

	.withdraw-card {
		margin-top: 20rpx;
		padding: 28rpx 24rpx 32rpx;
		border-radius: 28rpx;
		background: #fff;
	}

	.section-title {
		font-size: 24rpx;
		font-weight: 700;
		color: #111;
	}

	.amount-input-wrap {
		height: 88rpx;
		margin-top: 18rpx;
		padding: 0 24rpx;
		box-sizing: border-box;
		border-radius: 18rpx;
		background: #f5f5f5;
		display: flex;
		align-items: center;
	}

	.currency {
		font-size: 34rpx;
		font-weight: 700;
		color: #111;
	}

	.amount-input {
		flex: 1;
		height: 88rpx;
		margin-left: 12rpx;
		font-size: 30rpx;
		color: #111;
	}

	.ph {
		color: #bbb;
		font-size: 24rpx;
	}

	.quick-row {
		display: flex;
		gap: 14rpx;
		margin-top: 18rpx;
	}

	.chip {
		flex: 1;
		height: 56rpx;
		line-height: 56rpx;
		border-radius: 999rpx;
		border: 1rpx solid #e5e5e5;
		text-align: center;
		font-size: 21rpx;
		color: #333;
		background: #fff;
	}

	.chip.active {
		background: #fff3b0;
		border-color: #fff3b0;
		color: #111;
		font-weight: 600;
	}

	.fee-row {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-top: 24rpx;
		font-size: 19rpx;
		color: #999;
	}

	.fee-item {
		display: flex;
		align-items: center;
	}

	.info {
		margin-left: 6rpx;
		font-size: 20rpx;
		color: #bbb;
	}

	.estimate {
		margin-top: 12rpx;
		font-size: 18rpx;
		color: #999;
	}

	.withdraw-btn {
		margin-top: 26rpx;
		height: 92rpx;
		line-height: 92rpx;
		border-radius: 999rpx;
		background: #111;
		color: #fff;
		text-align: center;
		font-size: 26rpx;
		font-weight: 700;
	}

	.withdraw-btn.disabled {
		opacity: 0.5;
	}
</style>
