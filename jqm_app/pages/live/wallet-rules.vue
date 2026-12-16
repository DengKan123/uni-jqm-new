<template>
	<view class="page">
		<page-nav title="提现规则" bg="#f7f7f7" />
		<view class="body">
			<view class="card">
				<view class="rule-row">
					<text class="rule-label">最低提现金额</text>
					<text class="rule-value">¥ {{ formatMoney(rules.minAmount) }} / 笔</text>
				</view>
				<view class="rule-row">
					<text class="rule-label">单日提现上限</text>
					<text class="rule-value">¥ {{ formatMoney(rules.dailyLimit) }}（每日最多 {{ rules.dailyCount }} 次）</text>
				</view>
				<view class="rule-row">
					<text class="rule-label">平台技术服务费</text>
					<text class="rule-value">{{ rules.feeRateText }}</text>
				</view>
				<view class="rule-row last">
					<text class="rule-label">预计到账时间</text>
					<text class="rule-value">{{ arrivalText }}</text>
				</view>
			</view>

			<view class="card notes-card">
				<text class="card-title">结算与风控说明</text>
				<view class="note-item" v-for="(note, index) in rules.notes" :key="index">
					<view class="note-index">
						<text>{{ index + 1 }}</text>
					</view>
					<text class="note-text">{{ note }}</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import pageNav from '@/pages/component/page-nav.vue'
	import {
		getWalletRules
	} from '@/api/wallet.js'
	import {
		formatMoney
	} from '@/utils/wallet.js'

	export default {
		components: {
			pageNav
		},
		data() {
			return {
				rules: {
					minAmount: 10,
					dailyLimit: 50000,
					dailyCount: 3,
					feeRateText: '0.6%',
					arrivalDaysMin: 1,
					arrivalDaysMax: 3,
					arrivalText: '1-3个工作日',
					notes: [
						'主播直播及连线收益将在每周五 18:00 自动结算至「可提现余额」，活动补贴需待活动结束后统一核算。',
						'提现前需完成平台实名认证，且绑定支付宝或银行卡须与实名信息保持一致。',
						'若订单存在异常打赏或售后核查，对应金额将暂时处于「冻结中」状态，核查完成后自动解冻。',
						'平台将依法代扣代缴个人所得税，具体扣缴明细可在每月账单中查看。'
					]
				}
			}
		},
		computed: {
			arrivalText() {
				if (this.rules.arrivalText) return this.rules.arrivalText
				return `${this.rules.arrivalDaysMin || 1}-${this.rules.arrivalDaysMax || 3}个工作日`
			}
		},
		onLoad() {
			this.loadRules()
		},
		methods: {
			formatMoney,
			async loadRules() {
				try {
					const data = await getWalletRules()
					if (data) {
						this.rules = Object.assign({}, this.rules, data)
					}
				} catch (e) {
					// request 封装已提示错误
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

	.body {
		padding: 0 28rpx;
	}

	.card {
		margin-top: 20rpx;
		padding: 8rpx 28rpx;
		border-radius: 24rpx;
		background: #fff;
	}

	.rule-row {
		min-height: 104rpx;
		display: flex;
		align-items: center;
		justify-content: space-between;
		border-bottom: 1rpx solid #f5f5f5;
	}

	.rule-row.last {
		border-bottom: 0;
	}

	.rule-label {
		font-size: 23rpx;
		color: #888;
		white-space: nowrap;
	}

	.rule-value {
		font-size: 23rpx;
		color: #111;
		text-align: right;
		margin-left: 20rpx;
	}

	.notes-card {
		margin-top: 24rpx;
		padding: 28rpx;
	}

	.card-title {
		font-size: 28rpx;
		font-weight: 700;
		color: #111;
	}

	.note-item {
		display: flex;
		align-items: flex-start;
		margin-top: 28rpx;
	}

	.note-index {
		width: 38rpx;
		height: 38rpx;
		border-radius: 50%;
		background: #fff3b0;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		margin-top: 2rpx;
	}

	.note-index text {
		font-size: 20rpx;
		font-weight: 700;
		color: #111;
	}

	.note-text {
		flex: 1;
		margin-left: 16rpx;
		font-size: 21rpx;
		line-height: 1.7;
		color: #444;
	}
</style>
