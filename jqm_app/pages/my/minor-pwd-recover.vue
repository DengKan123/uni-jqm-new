<template>
	<view class="page">
		<view class="status-bar"></view>
		<!-- 顶部导航 -->
		<view class="nav">
			<view class="nav-back" @click="onBack">
				<text class="nav-back-ico">‹</text>
			</view>
			<text class="nav-title">找回监护人密码</text>
			<view class="nav-space"></view>
		</view>

		<view class="body">
			<text class="sec-title">验证监护人绑定手机</text>
			<text class="sec-desc">验证通过后，可重新设置 4 位监护人独立密码。</text>

			<view class="form-card">
				<view class="phone-row">
					<text class="phone-label">绑定手机号</text>
					<text class="phone-value">{{ maskedPhone || '未绑定手机号' }}</text>
				</view>
				<view class="captcha-row">
					<input v-model="captcha" class="captcha-input" type="number" maxlength="6"
						placeholder="请输入 6 位短信验证码" placeholder-class="ph" />
					<view class="send-btn" hover-class="send-btn-hover" @click="onSendSms">
						<text class="send-txt">{{ smsLeft > 0 ? smsLeft + 's后重发' : '获取验证码' }}</text>
					</view>
				</view>
			</view>
		</view>

		<!-- 底部主按钮 -->
		<view class="footer">
			<view class="primary-btn" hover-class="btn-hover" @click="onVerify">
				<text class="primary-txt">验证并重置密码</text>
			</view>
		</view>

		<!-- 设置新密码弹层(两步确认) -->
		<view v-if="pwdSheet" class="sheet-mask">
			<view class="sheet">
				<view class="sheet-head">
					<text class="sheet-title">{{ pwdStep === 'set' ? '设置监护人密码' : '确认监护人密码' }}</text>
				</view>
				<text class="sheet-desc">请设置 4 位独立密码，关闭模式或超时解锁时需验证</text>
				<view class="pwd-boxes">
					<view v-for="i in 4" :key="i" class="pwd-box"
						:class="{ 'pwd-box-active': pwdStepInput.length === i - 1 }">
						<text v-if="pwdStepInput.length >= i" class="pwd-dot">•</text>
					</view>
				</view>
				<text class="sheet-tip">{{ pwdStep === 'set' ? '输入 4 位数字后将自动进入确认步骤' : '请再次输入 4 位数字进行确认' }}</text>
				<num-keyboard @input="onPwdInput" @delete="onPwdDelete"></num-keyboard>
			</view>
		</view>
	</view>
</template>

<script>
	import {
		request
	} from '@/utils/request.js'
	import {
		fetchStatus
	} from '@/common/minor-mode.js'

	/**
	 * 找回监护人密码：验证本机绑定手机短信验证码后，重置 4 位监护人独立密码
	 */
	export default {
		data() {
			return {
				maskedPhone: '',
				captcha: '',
				smsLeft: 0,
				smsTimer: null,
				pwdSheet: false,
				pwdStep: 'set',
				firstPwd: '',
				pwdStepInput: '',
				submitting: false
			}
		},
		onShow() {
			this.refresh()
		},
		onUnload() {
			if (this.smsTimer) clearInterval(this.smsTimer)
		},
		methods: {
			onBack() {
				uni.navigateBack()
			},
			async refresh() {
				try {
					const status = await fetchStatus()
					if (status) this.maskedPhone = status.maskedPhone || ''
				} catch (e) {}
			},
			async onSendSms() {
				if (this.submitting) return
				if (this.smsLeft > 0) return
				this.submitting = true
				try {
					// 发送至本机手机号；dev/test 环境验证码通过错误提示返回
					await request({
						url: '/user/minor_mode/send_sms',
						method: 'POST'
					})
					uni.showToast({
						title: '验证码已发送',
						icon: 'none'
					})
					this.startCountdown()
				} catch (e) {}
				this.submitting = false
			},
			startCountdown() {
				this.smsLeft = 60
				if (this.smsTimer) clearInterval(this.smsTimer)
				this.smsTimer = setInterval(() => {
					this.smsLeft--
					if (this.smsLeft <= 0) {
						clearInterval(this.smsTimer)
						this.smsTimer = null
						this.smsLeft = 0
					}
				}, 1000)
			},
			onVerify() {
				if (this.submitting) return
				if (!this.captcha || this.captcha.length < 6) {
					uni.showToast({
						title: '请输入 6 位短信验证码',
						icon: 'none'
					})
					return
				}
				if (!this.maskedPhone) {
					uni.showToast({
						title: '当前账号未绑定手机号',
						icon: 'none'
					})
					return
				}
				this.pwdStep = 'set'
				this.firstPwd = ''
				this.pwdStepInput = ''
				this.pwdSheet = true
			},
			onPwdInput(key) {
				if (this.pwdStepInput.length >= 4) return
				this.pwdStepInput += key
				if (this.pwdStepInput.length < 4) return
				setTimeout(() => this.onPwdFull(), 150)
			},
			onPwdDelete() {
				this.pwdStepInput = this.pwdStepInput.slice(0, -1)
			},
			onPwdFull() {
				if (this.pwdStep === 'set') {
					this.firstPwd = this.pwdStepInput
					this.pwdStep = 'confirm'
					this.pwdStepInput = ''
					return
				}
				if (this.pwdStepInput !== this.firstPwd) {
					uni.showToast({
						title: '两次输入不一致，请重新设置',
						icon: 'none'
					})
					this.pwdStep = 'set'
					this.firstPwd = ''
					this.pwdStepInput = ''
					return
				}
				this.submitReset()
			},
			async submitReset() {
				if (this.submitting) return
				this.submitting = true
				try {
					await request({
						url: '/user/minor_mode/recover_password',
						method: 'POST',
						data: {
							captcha: this.captcha,
							newPassword: this.firstPwd
						}
					})
					this.pwdSheet = false
					this.captcha = ''
					uni.showToast({
						title: '监护人密码已重置',
						icon: 'none'
					})
					setTimeout(() => uni.navigateBack(), 800)
				} catch (e) {}
				this.pwdStep = 'set'
				this.firstPwd = ''
				this.pwdStepInput = ''
				this.submitting = false
			}
		}
	}
</script>

<style>
	page {
		background-color: #f2f2f4;
	}
</style>

<style scoped>
	.page {
		position: relative;
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		background-color: #f2f2f4;
		color: #0b0b0c;
		font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue',
			'Microsoft YaHei', sans-serif;
	}

	.status-bar {
		height: var(--status-bar-height);
		background-color: #f2f2f4;
	}

	.nav {
		display: flex;
		align-items: center;
		justify-content: space-between;
		height: 88rpx;
		padding: 0 32rpx;
	}

	.nav-back {
		width: 120rpx;
		display: flex;
		align-items: center;
	}

	.nav-back-ico {
		font-size: 52rpx;
		line-height: 1;
		color: #0b0b0c;
	}

	.nav-title {
		font-size: 34rpx;
		font-weight: 600;
		color: #0b0b0c;
	}

	.nav-space {
		width: 120rpx;
	}

	.body {
		flex: 1;
		padding: 24rpx 32rpx;
	}

	.sec-title {
		display: block;
		font-size: 36rpx;
		font-weight: 600;
		color: #0b0b0c;
	}

	.sec-desc {
		display: block;
		margin-top: 16rpx;
		font-size: 26rpx;
		color: #6b6b74;
	}

	.form-card {
		margin-top: 40rpx;
		background-color: #ffffff;
		border-radius: 32rpx;
		padding: 8rpx 36rpx;
	}

	.phone-row {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
		padding: 36rpx 0;
		border-bottom: 1rpx solid #f2f2f4;
	}

	.phone-label {
		font-size: 28rpx;
		color: #0b0b0c;
	}

	.phone-value {
		font-size: 28rpx;
		color: #0b0b0c;
	}

	.captcha-row {
		display: flex;
		flex-direction: row;
		align-items: center;
		padding: 28rpx 0;
	}

	.captcha-input {
		flex: 1;
		height: 88rpx;
		background-color: #f5f5f7;
		border-radius: 20rpx;
		padding: 0 28rpx;
		font-size: 28rpx;
		color: #0b0b0c;
		box-sizing: border-box;
	}

	.ph {
		color: #b9b9be;
	}

	.send-btn {
		flex-shrink: 0;
		margin-left: 20rpx;
		height: 88rpx;
		padding: 0 32rpx;
		background-color: #e6eefc;
		border-radius: 20rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.send-btn-hover {
		opacity: 0.8;
	}

	.send-txt {
		font-size: 26rpx;
		color: #2b6de0;
	}

	.footer {
		padding: 0 32rpx calc(40rpx + constant(safe-area-inset-bottom)) 32rpx;
		padding-bottom: calc(40rpx + env(safe-area-inset-bottom));
	}

	.primary-btn {
		height: 104rpx;
		background-color: #0b0b0c;
		border-radius: 999rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.btn-hover {
		opacity: 0.85;
	}

	.primary-txt {
		font-size: 32rpx;
		font-weight: 500;
		color: #ffffff;
	}

	/* 设置密码弹层 */
	.sheet-mask {
		position: fixed;
		left: 0;
		top: 0;
		right: 0;
		bottom: 0;
		z-index: 999;
		background-color: rgba(0, 0, 0, 0.45);
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
	}

	.sheet {
		background-color: #ffffff;
		border-radius: 40rpx 40rpx 0 0;
		padding: 40rpx 0 0;
	}

	.sheet-head {
		padding: 0 40rpx;
	}

	.sheet-title {
		font-size: 36rpx;
		font-weight: 600;
		color: #0b0b0c;
	}

	.sheet-desc {
		display: block;
		margin-top: 16rpx;
		padding: 0 40rpx;
		font-size: 26rpx;
		color: #6b6b74;
	}

	.pwd-boxes {
		margin-top: 40rpx;
		display: flex;
		flex-direction: row;
		justify-content: center;
	}

	.pwd-box {
		width: 110rpx;
		height: 130rpx;
		margin: 0 16rpx;
		background-color: #f5f5f7;
		border-radius: 20rpx;
		border: 3rpx solid transparent;
		display: flex;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
	}

	.pwd-box-active {
		background-color: #ffffff;
		border-color: #2b6de0;
	}

	.pwd-dot {
		font-size: 56rpx;
		color: #0b0b0c;
		line-height: 1;
	}

	.sheet-tip {
		display: block;
		margin: 24rpx 0 16rpx;
		text-align: center;
		font-size: 24rpx;
		color: #b9b9be;
	}
</style>
