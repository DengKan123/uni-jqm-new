<template>
	<view class="page">
		<page-nav title="提现账户" bg="#f7f7f7" />
		<view class="body">
			<text class="tip">为保障资金安全，仅支持绑定本人实名认证的收款账户</text>

			<view v-if="!accounts.length && !loading" class="empty">
				<text>还没有添加提现账户</text>
			</view>

			<view class="account-card" v-for="item in accounts" :key="item.id"
				:class="{ active: item.isDefault === 1 }" @click="choose(item)" @longpress="confirmDelete(item)">
				<view class="account-icon-wrap">
					<image class="account-icon" :src="accountIcon(item.accountType)" mode="aspectFit" />
				</view>
				<view class="account-copy">
					<view class="account-title-row">
						<text class="account-title">{{ titleOf(item) }}</text>
						<text v-if="item.isDefault === 1" class="default-tag">默认</text>
					</view>
					<text class="account-sub">{{ subOf(item) }}</text>
				</view>
				<view class="radio" :class="{ on: item.isDefault === 1 }">
					<text v-if="item.isDefault === 1">✓</text>
				</view>
			</view>

			<view class="add-btn" @click="goAdd">添加提现账户</view>
			<text class="delete-tip" v-if="accounts.length">长按账户可删除</text>
		</view>
	</view>
</template>

<script>
	import pageNav from '@/pages/component/page-nav.vue'
	import {
		getWalletAccounts,
		setDefaultWalletAccount,
		deleteWalletAccount
	} from '@/api/wallet.js'
	import {
		formatInteger,
		accountIcon
	} from '@/utils/wallet.js'

	export default {
		components: {
			pageNav
		},
		data() {
			return {
				accounts: [],
				loading: false,
				saving: false
			}
		},
		onShow() {
			this.loadAccounts()
		},
		methods: {
			accountIcon,
			async loadAccounts() {
				this.loading = true
				try {
					const data = await getWalletAccounts()
					this.accounts = data || []
				} catch (e) {
					this.accounts = []
				} finally {
					this.loading = false
				}
			},
			titleOf(item) {
				if (item.accountType === 'bank') {
					return item.bankName ? `${item.bankName}储蓄卡` : '银行卡'
				}
				return item.accountTypeName || (item.accountType === 'wechat' ? '微信零钱' : '支付宝')
			},
			subOf(item) {
				if (item.accountType === 'wechat') {
					return `${item.accountName || '本人'} · 已实名绑定`
				}
				const parts = []
				if (item.accountName) parts.push(item.accountName)
				if (item.accountMasked) parts.push(item.accountMasked)
				let text = parts.join(' · ')
				if (item.singleLimit) {
					text += ` · 单笔限额 ¥${formatInteger(item.singleLimit)}`
				}
				return text
			},
			async choose(item) {
				if (this.saving || item.isDefault === 1) return
				this.saving = true
				try {
					await setDefaultWalletAccount(item.id)
					uni.showToast({
						title: '已设为默认账户',
						icon: 'none'
					})
					await this.loadAccounts()
				} catch (e) {
					// request 封装已提示错误
				} finally {
					this.saving = false
				}
			},
			confirmDelete(item) {
				uni.showModal({
					title: '删除提现账户',
					content: `确定删除「${this.titleOf(item)}」吗？`,
					confirmText: '删除',
					confirmColor: '#e54d42',
					success: async res => {
						if (!res.confirm) return
						try {
							await deleteWalletAccount(item.id)
							uni.showToast({
								title: '已删除',
								icon: 'none'
							})
							await this.loadAccounts()
						} catch (e) {
							// request 封装已提示错误
						}
					}
				})
			},
			goAdd() {
				uni.navigateTo({
					url: '/pages/live/wallet-account-add'
				})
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

	.tip {
		display: block;
		margin-top: 8rpx;
		font-size: 19rpx;
		line-height: 1.6;
		color: #999;
	}

	.account-card {
		display: flex;
		align-items: center;
		margin-top: 20rpx;
		padding: 24rpx;
		border-radius: 22rpx;
		background: #fff;
	}

	.account-card.active {
		box-shadow: 0 0 0 2rpx #f5d400 inset;
	}

	.account-icon-wrap {
		width: 72rpx;
		height: 72rpx;
		border-radius: 50%;
		background: #f7f7f7;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.account-icon {
		width: 48rpx;
		height: 48rpx;
	}

	.account-copy {
		flex: 1;
		min-width: 0;
		margin-left: 18rpx;
		display: flex;
		flex-direction: column;
	}

	.account-title-row {
		display: flex;
		align-items: center;
	}

	.account-title {
		font-size: 24rpx;
		font-weight: 600;
		color: #111;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.default-tag {
		margin-left: 10rpx;
		padding: 2rpx 10rpx;
		border-radius: 6rpx;
		background: #fff3b0;
		font-size: 17rpx;
		color: #8a6d00;
	}

	.account-sub {
		margin-top: 8rpx;
		font-size: 19rpx;
		color: #999;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.radio {
		width: 38rpx;
		height: 38rpx;
		margin-left: 16rpx;
		border-radius: 50%;
		border: 2rpx solid #ddd;
		box-sizing: border-box;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		color: #fff;
		font-size: 22rpx;
	}

	.radio.on {
		background: #111;
		border-color: #111;
	}

	.add-btn {
		margin-top: 36rpx;
		height: 92rpx;
		line-height: 92rpx;
		border-radius: 999rpx;
		background: #111;
		color: #fff;
		text-align: center;
		font-size: 25rpx;
		font-weight: 700;
	}

	.delete-tip {
		display: block;
		margin-top: 18rpx;
		font-size: 17rpx;
		color: #bbb;
		text-align: center;
	}

	.empty {
		padding: 120rpx 0 20rpx;
		text-align: center;
		font-size: 22rpx;
		color: #aaa;
	}
</style>
