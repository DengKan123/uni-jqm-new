<template>
	<view class="page">
		<page-nav title="添加提现账户" bg="#f7f7f7" />
		<view class="body">
			<view class="type-tabs">
				<view class="type-tab" v-for="tab in tabs" :key="tab.key" :class="{ active: type === tab.key }"
					@click="switchType(tab.key)">
					<text>{{ tab.name }}</text>
				</view>
			</view>

			<view class="form-card verify-card">
				<view class="form-row">
					<text class="row-label">实名姓名</text>
					<view class="row-value">
						<text>{{ summary.realName || '-' }}</text>
						<text class="verified-tag" v-if="summary.realNameVerified">已认证</text>
					</view>
				</view>
				<view class="form-row last">
					<text class="row-label">身份证号</text>
					<text class="row-value muted">{{ summary.idCardMasked || '-' }}</text>
				</view>
			</view>

			<view v-if="!summary.realNameVerified" class="warn-card">
				<text>请先完成主播实名认证后再绑定提现账户</text>
			</view>

			<!-- 银行卡 -->
			<block v-if="type === 'bank'">
				<view class="form-card">
					<view class="form-row">
						<text class="row-label">银行卡号</text>
						<input class="row-input" type="number" maxlength="19" v-model="form.accountNo"
							placeholder="请输入本人储蓄卡卡号" placeholder-class="ph" />
					</view>
					<view class="form-row" @click="openBankSheet">
						<text class="row-label">开户银行</text>
						<view class="row-value picker-value">
							<text :class="{ ph: !form.bankName }">{{ form.bankName || '请选择开户银行' }}</text>
							<text class="arrow">›</text>
						</view>
					</view>
					<view class="form-row">
						<text class="row-label">开户支行</text>
						<input class="row-input" v-model="form.bankBranch" placeholder="请输入开户支行"
							placeholder-class="ph" />
					</view>
					<view class="form-row">
						<text class="row-label">预留手机号</text>
						<input class="row-input" type="number" maxlength="11" v-model="form.reservedPhone"
							placeholder="请输入银行卡预留手机号" placeholder-class="ph" />
					</view>
					<view class="form-row last">
						<text class="row-label">验证码</text>
						<input class="row-input code-input" type="number" maxlength="6" v-model="form.captcha"
							placeholder="6位短信验证码" placeholder-class="ph" />
						<view class="code-btn" :class="{ disabled: sending || countdown > 0 }" @click="sendCode">
							<text>{{ countdown > 0 ? countdown + 's' : '获取验证码' }}</text>
						</view>
					</view>
				</view>
			</block>

			<!-- 支付宝 -->
			<block v-if="type === 'alipay'">
				<view class="channel-card">
					<image class="channel-icon" src="/static/zb-money/Frame (19).png" mode="aspectFit" />
					<view class="channel-copy">
						<text class="channel-title">支付宝账号</text>
						<text class="channel-desc">需与当前实名信息一致</text>
					</view>
				</view>
				<view class="form-card">
					<view class="form-row">
						<text class="row-label">收款账号</text>
						<input class="row-input" v-model="form.accountNo" placeholder="手机号或邮箱" placeholder-class="ph" />
					</view>
					<view class="form-row">
						<text class="row-label">单笔限额</text>
						<text class="row-value">¥ {{ formatMoney(summary.alipaySingleLimit || 50000) }}（预计2小时内到账）</text>
					</view>
					<view class="form-row last">
						<text class="row-label">验证码</text>
						<input class="row-input code-input" type="number" maxlength="6" v-model="form.captcha"
							placeholder="6位短信验证码" placeholder-class="ph" />
						<view class="code-btn" :class="{ disabled: sending || countdown > 0 }" @click="sendCode">
							<text>{{ countdown > 0 ? countdown + 's' : '获取验证码' }}</text>
						</view>
					</view>
				</view>
			</block>

			<!-- 微信零钱 -->
			<block v-if="type === 'wechat'">
				<view class="channel-card">
					<image class="channel-icon" src="/static/zb-money/Background (7).png" mode="aspectFit" />
					<view class="channel-copy">
						<text class="channel-title">微信授权账号</text>
						<text class="channel-desc" v-if="summary.wechatBound">已关联当前登录微信号「{{ summary.wechatNickname }}」</text>
						<text class="channel-desc" v-else>当前账号尚未绑定微信</text>
					</view>
					<text class="auth-tag" v-if="summary.wechatBound">已授权</text>
				</view>
				<view class="form-card">
					<view class="form-row">
						<text class="row-label">单笔限额</text>
						<text class="row-value">¥ {{ formatMoney(summary.wechatSingleLimit || 20000) }}（实时到账零钱）</text>
					</view>
					<view class="form-row">
						<text class="row-label">验证手机号</text>
						<text class="row-value">{{ summary.phoneMasked || '-' }}</text>
					</view>
					<view class="form-row last">
						<text class="row-label">验证码</text>
						<input class="row-input code-input" type="number" maxlength="6" v-model="form.captcha"
							placeholder="6位短信验证码" placeholder-class="ph" />
						<view class="code-btn" :class="{ disabled: sending || countdown > 0 }" @click="sendCode">
							<text>{{ countdown > 0 ? countdown + 's' : '获取验证码' }}</text>
						</view>
					</view>
				</view>
			</block>

			<view class="form-card switch-card">
				<view class="switch-copy">
					<text class="switch-title">设为默认提现账户</text>
					<text class="switch-desc">提现时将优先打款至该账户</text>
				</view>
				<switch :checked="form.isDefault" color="#f5d000" @change="onDefaultChange" />
			</view>

			<view class="submit-btn" :class="{ disabled: submitting }" @click="submit">
				<text>{{ submitting ? '提交中...' : submitText }}</text>
			</view>
			<text class="sms-tip" v-if="summary.phoneMasked">验证码将发送至当前账号绑定手机 {{ summary.phoneMasked }}</text>
		</view>

		<!-- 银行选择 -->
		<view v-if="bankSheetVisible" class="sheet-mask" @click="closeBankSheet">
			<view class="sheet" @click.stop>
				<view class="sheet-head">
					<text class="sheet-title">选择开户银行</text>
					<text class="sheet-close" @click="closeBankSheet">关闭</text>
				</view>
				<scroll-view class="sheet-list" scroll-y>
					<view class="sheet-item" v-for="bank in banks" :key="bank" @click="selectBank(bank)">
						<text>{{ bank }}</text>
						<text v-if="form.bankName === bank" class="sheet-check">✓</text>
					</view>
				</scroll-view>
			</view>
		</view>
	</view>
</template>

<script>
	import pageNav from '@/pages/component/page-nav.vue'
	import {
		getWalletSummary,
		addWalletAccount,
		sendWalletCaptcha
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
				type: 'bank',
				tabs: [{
						key: 'bank',
						name: '银行卡'
					},
					{
						key: 'alipay',
						name: '支付宝'
					},
					{
						key: 'wechat',
						name: '微信零钱'
					}
				],
				summary: {
					realName: '',
					realNameVerified: false,
					idCardMasked: '',
					phone: '',
					phoneMasked: '',
					wechatBound: false,
					wechatNickname: '',
					bankSingleLimit: 50000,
					alipaySingleLimit: 50000,
					wechatSingleLimit: 20000
				},
				form: {
					accountNo: '',
					bankName: '',
					bankBranch: '',
					reservedPhone: '',
					captcha: '',
					isDefault: true
				},
				banks: ['招商银行', '工商银行', '建设银行', '农业银行', '中国银行', '交通银行',
					'邮储银行', '浦发银行', '中信银行', '民生银行', '兴业银行', '平安银行',
					'广发银行', '光大银行', '华夏银行'
				],
				bankSheetVisible: false,
				sending: false,
				countdown: 0,
				timer: null,
				submitting: false
			}
		},
		computed: {
			submitText() {
				if (this.type === 'alipay') return '授权并绑定支付宝'
				if (this.type === 'wechat') return '授权并绑定微信'
				return '确认绑定'
			}
		},
		async onLoad(options = {}) {
			const type = String(options.type || 'bank')
			if (['bank', 'alipay', 'wechat'].includes(type)) {
				this.type = type
			}
			await this.loadSummary()
		},
		onUnload() {
			if (this.timer) clearInterval(this.timer)
		},
		methods: {
			formatMoney,
			async loadSummary() {
				try {
					const data = await getWalletSummary()
					if (data) {
						this.summary = Object.assign({}, this.summary, data)
						if (!this.form.reservedPhone) {
							this.form.reservedPhone = data.phone || ''
						}
					}
				} catch (e) {
					// request 封装已提示错误
				}
			},
			switchType(type) {
				if (this.submitting) return
				this.type = type
				this.form.captcha = ''
			},
			openBankSheet() {
				this.bankSheetVisible = true
			},
			closeBankSheet() {
				this.bankSheetVisible = false
			},
			selectBank(bank) {
				this.form.bankName = bank
				this.bankSheetVisible = false
			},
			onDefaultChange(e) {
				this.form.isDefault = !!(e && e.detail && e.detail.value)
			},
			startCountdown() {
				this.countdown = 60
				if (this.timer) clearInterval(this.timer)
				this.timer = setInterval(() => {
					this.countdown -= 1
					if (this.countdown <= 0) clearInterval(this.timer)
				}, 1000)
			},
			async sendCode() {
				if (this.sending || this.countdown > 0) return
				if (!this.summary.phone) {
					uni.showToast({
						title: '当前账号未绑定手机号',
						icon: 'none'
					})
					return
				}
				this.sending = true
				try {
					await sendWalletCaptcha(this.summary.phone)
					uni.showToast({
						title: '验证码已发送',
						icon: 'none'
					})
					this.startCountdown()
				} catch (e) {
					// 开发环境验证码会以错误提示返回，request 封装已提示
				} finally {
					this.sending = false
				}
			},
			async submit() {
				if (this.submitting) return
				if (!this.summary.realNameVerified) {
					uni.showToast({
						title: '请先完成实名认证',
						icon: 'none'
					})
					return
				}
				const accountNo = String(this.form.accountNo || '').trim()
				if (this.type === 'bank') {
					if (!/^\d{16,19}$/.test(accountNo.replace(/\s/g, ''))) {
						uni.showToast({
							title: '请输入正确的银行卡号',
							icon: 'none'
						})
						return
					}
					if (!this.form.bankName) {
						uni.showToast({
							title: '请选择开户银行',
							icon: 'none'
						})
						return
					}
					if (!this.form.bankBranch.trim()) {
						uni.showToast({
							title: '请输入开户支行',
							icon: 'none'
						})
						return
					}
					if (!/^1[3-9]\d{9}$/.test(String(this.form.reservedPhone || '').trim())) {
						uni.showToast({
							title: '请输入正确的预留手机号',
							icon: 'none'
						})
						return
					}
				} else if (this.type === 'alipay') {
					if (!accountNo) {
						uni.showToast({
							title: '请输入支付宝账号',
							icon: 'none'
						})
						return
					}
				} else if (!this.summary.wechatBound) {
					uni.showToast({
						title: '当前账号尚未绑定微信',
						icon: 'none'
					})
					return
				}
				if (!/^\d{6}$/.test(String(this.form.captcha || '').trim())) {
					uni.showToast({
						title: '请输入6位短信验证码',
						icon: 'none'
					})
					return
				}
				this.submitting = true
				try {
					await addWalletAccount({
						accountType: this.type,
						accountNo: this.type === 'wechat' ? '' : accountNo,
						bankName: this.type === 'bank' ? this.form.bankName : '',
						bankBranch: this.type === 'bank' ? this.form.bankBranch.trim() : '',
						reservedPhone: this.type === 'bank' ? String(this.form.reservedPhone).trim() :
							(this.summary.phone || ''),
						captcha: String(this.form.captcha).trim(),
						isDefault: this.form.isDefault
					})
					uni.showToast({
						title: '绑定成功',
						icon: 'success'
					})
					setTimeout(() => {
						uni.navigateBack()
					}, 500)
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

	.body {
		padding: 0 28rpx;
	}

	.type-tabs {
		display: flex;
		gap: 14rpx;
		margin-top: 10rpx;
	}

	.type-tab {
		flex: 1;
		height: 58rpx;
		line-height: 58rpx;
		border-radius: 999rpx;
		background: #fff;
		text-align: center;
		font-size: 21rpx;
		color: #666;
	}

	.type-tab.active {
		background: #111;
		color: #fff;
		font-weight: 600;
	}

	.form-card {
		margin-top: 20rpx;
		padding: 0 24rpx;
		border-radius: 22rpx;
		background: #fff;
	}

	.form-row {
		min-height: 100rpx;
		display: flex;
		align-items: center;
		border-bottom: 1rpx solid #f5f5f5;
	}

	.form-row.last {
		border-bottom: 0;
	}

	.row-label {
		width: 160rpx;
		flex-shrink: 0;
		font-size: 22rpx;
		color: #333;
	}

	.row-value {
		flex: 1;
		font-size: 22rpx;
		color: #111;
		text-align: right;
	}

	.row-value.muted {
		color: #888;
	}

	.row-input {
		flex: 1;
		height: 100rpx;
		font-size: 22rpx;
		color: #111;
		text-align: right;
	}

	.ph {
		color: #bbb;
		font-size: 21rpx;
	}

	.picker-value {
		display: flex;
		align-items: center;
		justify-content: flex-end;
	}

	.arrow {
		margin-left: 10rpx;
		font-size: 30rpx;
		color: #bbb;
	}

	.verified-tag {
		margin-left: 12rpx;
		padding: 2rpx 10rpx;
		border-radius: 6rpx;
		background: #fff3b0;
		font-size: 17rpx;
		color: #8a6d00;
	}

	.channel-card {
		display: flex;
		align-items: center;
		margin-top: 20rpx;
		padding: 22rpx 24rpx;
		border-radius: 22rpx;
		background: #fff;
	}

	.channel-icon {
		width: 64rpx;
		height: 64rpx;
		flex-shrink: 0;
	}

	.channel-copy {
		flex: 1;
		margin-left: 16rpx;
		display: flex;
		flex-direction: column;
	}

	.channel-title {
		font-size: 23rpx;
		color: #111;
	}

	.channel-desc {
		margin-top: 6rpx;
		font-size: 18rpx;
		color: #999;
	}

	.auth-tag {
		padding: 6rpx 16rpx;
		border-radius: 999rpx;
		background: #fff3b0;
		font-size: 18rpx;
		color: #8a6d00;
	}

	.code-input {
		min-width: 0;
	}

	.code-btn {
		margin-left: 12rpx;
		padding: 12rpx 20rpx;
		border-radius: 999rpx;
		background: #f2f2f2;
		font-size: 19rpx;
		color: #333;
		white-space: nowrap;
	}

	.code-btn.disabled {
		opacity: 0.5;
	}

	.switch-card {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 22rpx 24rpx;
	}

	.switch-copy {
		display: flex;
		flex-direction: column;
	}

	.switch-title {
		font-size: 22rpx;
		color: #111;
	}

	.switch-desc {
		margin-top: 6rpx;
		font-size: 18rpx;
		color: #999;
	}

	.submit-btn {
		margin-top: 32rpx;
		height: 92rpx;
		line-height: 92rpx;
		border-radius: 999rpx;
		background: #111;
		color: #fff;
		text-align: center;
		font-size: 25rpx;
		font-weight: 700;
	}

	.submit-btn.disabled {
		opacity: 0.5;
	}

	.sms-tip {
		display: block;
		margin-top: 18rpx;
		font-size: 17rpx;
		color: #bbb;
		text-align: center;
	}

	.warn-card {
		margin-top: 16rpx;
		padding: 20rpx 24rpx;
		border-radius: 18rpx;
		background: #fff7e6;
		font-size: 20rpx;
		color: #b26a00;
	}

	.sheet-mask {
		position: fixed;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		z-index: 99;
		background: rgba(0, 0, 0, 0.45);
		display: flex;
		align-items: flex-end;
	}

	.sheet {
		width: 100%;
		border-radius: 28rpx 28rpx 0 0;
		background: #fff;
		padding-bottom: env(safe-area-inset-bottom);
	}

	.sheet-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 26rpx;
		border-bottom: 1rpx solid #f5f5f5;
	}

	.sheet-title {
		font-size: 25rpx;
		font-weight: 600;
		color: #111;
	}

	.sheet-close {
		font-size: 21rpx;
		color: #999;
	}

	.sheet-list {
		max-height: 60vh;
	}

	.sheet-item {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 26rpx;
		border-bottom: 1rpx solid #f7f7f7;
		font-size: 23rpx;
		color: #333;
	}

	.sheet-check {
		color: #111;
		font-weight: 700;
	}
</style>
