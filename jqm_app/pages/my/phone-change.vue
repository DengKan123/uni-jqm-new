<template>
	<view class="page">
		<view class="status-bar"></view>

		<!-- 顶部导航 -->
		<view class="nav">
			<view class="back" @click="onBack">
				<text class="back-ico">←</text>
			</view>
			<text class="nav-title">手机号换绑</text>
			<view class="nav-placeholder"></view>
		</view>

		<!-- 步骤1：输入原手机号 -->
		<block v-if="step === 1">
			<view class="head">
				<text class="head-title">输入原手机号</text>
				<text class="head-sub">验证通过原手机号后，可换绑新手机号</text>
			</view>
			<view class="form">
				<view class="input-row">
					<text class="prefix">+86</text>
					<view class="divider"></view>
					<input class="input" type="number" maxlength="11" placeholder="请输入手机号"
						placeholder-class="input-placeholder" v-model="oldPhone" :disabled="sending" />
				</view>
				<view class="btn" :class="{ 'btn-active': canSubmitOld, 'btn-disabled': !canSubmitOld || sending }"
					@click="sendOldCaptcha">
					<text class="btn-txt">{{ sending ? '发送中...' : '获取验证码' }}</text>
				</view>
			</view>
		</block>

		<!-- 步骤2：验证原手机号 -->
		<block v-if="step === 2">
			<view class="head">
				<text class="head-title">验证已有手机号</text>
				<text class="head-sub">验证码已发送至手机 +86 {{ maskedOldPhone }}</text>
			</view>
			<view class="form">
				<view class="code-box" @click="codeFocused = true">
					<view v-for="i in 6" :key="i" class="code-cell"
						:class="{ 'code-cell-active': codeFocused && i === oldCaptcha.length + 1 }">
						<text v-if="oldCaptcha[i - 1]" class="code-char">{{ oldCaptcha[i - 1] }}</text>
						<view v-else-if="codeFocused && i === oldCaptcha.length + 1" class="code-cursor"></view>
					</view>
				</view>
				<view class="resend-row" @click="resendOldCaptcha">
					<text class="resend-txt" :class="{ 'resend-active': countdown === 0 }">
						{{ countdown > 0 ? countdown + 's' : '重新发送' }}
					</text>
				</view>
				<view class="btn" :class="{ 'btn-active': oldCaptcha.length === 6, 'btn-disabled': oldCaptcha.length < 6 }"
					@click="verifyOld">
					<text class="btn-txt">确定</text>
				</view>
			</view>
		</block>

		<!-- 步骤3：输入新手机号 -->
		<block v-if="step === 3">
			<view class="head">
				<text class="head-title">输入新手机号</text>
				<text class="head-sub">新手机号将作为后续登录与接收通知使用</text>
			</view>
			<view class="form">
				<view class="input-row">
					<text class="prefix">+86</text>
					<view class="divider"></view>
					<input class="input" type="number" maxlength="11" placeholder="请输入手机号"
						placeholder-class="input-placeholder" v-model="newPhone" :disabled="sending" />
				</view>
				<view class="btn" :class="{ 'btn-active': canSubmitNew, 'btn-disabled': !canSubmitNew || sending }"
					@click="sendNewCaptcha">
					<text class="btn-txt">{{ sending ? '发送中...' : '获取验证码' }}</text>
				</view>
			</view>
		</block>

		<!-- 步骤4：验证新手机号 -->
		<block v-if="step === 4">
			<view class="head">
				<text class="head-title">验证新手机号</text>
				<text class="head-sub">验证码已发送至手机 +86 {{ maskedNewPhone }}</text>
			</view>
			<view class="form">
				<view class="code-box" @click="codeFocused = true">
					<view v-for="i in 6" :key="i" class="code-cell"
						:class="{ 'code-cell-active': codeFocused && i === newCaptcha.length + 1 }">
						<text v-if="newCaptcha[i - 1]" class="code-char">{{ newCaptcha[i - 1] }}</text>
						<view v-else-if="codeFocused && i === newCaptcha.length + 1" class="code-cursor"></view>
					</view>
				</view>
				<view class="resend-row" @click="resendNewCaptcha">
					<text class="resend-txt" :class="{ 'resend-active': countdown === 0 }">
						{{ countdown > 0 ? countdown + 's' : '重新发送' }}
					</text>
				</view>
				<view class="btn" :class="{ 'btn-active': newCaptcha.length === 6, 'btn-disabled': newCaptcha.length < 6 }"
					@click="submitChange">
					<text class="btn-txt">确定</text>
				</view>
			</view>
		</block>

		<!-- 隐藏的验证码输入框 -->
		<input v-if="step === 2 || step === 4" class="code-hidden-input" type="number" maxlength="6"
			:value="step === 2 ? oldCaptcha : newCaptcha" :focus="codeFocused" @input="onCodeInput"
			@blur="codeFocused = false" />
	</view>
</template>

<script>
	import {
		request
	} from '@/utils/request.js'

	export default {
		data() {
			return {
				step: 1,
				oldPhone: '',
				newPhone: '',
				oldCaptcha: '',
				newCaptcha: '',
				ticket: '',
				codeFocused: false,
				sending: false,
				countdown: 0,
				timer: null
			}
		},
		computed: {
			isPhone() {
				return (v) => /^1[3-9]\d{9}$/.test(v)
			},
			canSubmitOld() {
				return this.isPhone(this.oldPhone)
			},
			canSubmitNew() {
				return this.isPhone(this.newPhone) && this.newPhone !== this.oldPhone
			},
			maskedOldPhone() {
				return this.maskPhone(this.oldPhone)
			},
			maskedNewPhone() {
				return this.maskPhone(this.newPhone)
			}
		},
		onUnload() {
			if (this.timer) clearInterval(this.timer)
		},
		methods: {
			onBack() {
				uni.navigateBack()
			},
			maskPhone(phone) {
				if (!phone || phone.length < 7) return ''
				return phone.slice(0, 3) + '****' + phone.slice(7)
			},
			startCountdown() {
				this.countdown = 60
				if (this.timer) clearInterval(this.timer)
				this.timer = setInterval(() => {
					this.countdown--
					if (this.countdown <= 0) clearInterval(this.timer)
				}, 1000)
			},
			// 发送短信验证码
			sendCaptcha(phone) {
				return request({
					url: '/user/user_account/captcha',
					method: 'POST',
					data: {
						phoneNumber: phone
					},
					loading: true
				})
			},
			async sendOldCaptcha() {
				if (!this.canSubmitOld || this.sending) return
				this.sending = true
				try {
					// 失败时 request 封装已自行 toast 并 reject
					await this.sendCaptcha(this.oldPhone)
					this.oldCaptcha = ''
					this.step = 2
					this.startCountdown()
					setTimeout(() => {
						this.codeFocused = true
					}, 300)
				} catch (e) {
					// 已由 request 封装提示
				} finally {
					this.sending = false
				}
			},
			async resendOldCaptcha() {
				if (this.countdown > 0) return
				await this.sendOldCaptcha()
			},
			onCodeInput(e) {
				const val = (e.detail.value || '').replace(/\D/g, '').slice(0, 6)
				if (this.step === 2) {
					this.oldCaptcha = val
				} else if (this.step === 4) {
					this.newCaptcha = val
				}
			},
			// 校验原手机号验证码，换取换绑凭证
			async verifyOld() {
				if (this.oldCaptcha.length < 6) return
				try {
					// 成功 resolve 的即为 ticket，失败时封装已 toast
					const ticket = await request({
						url: '/user/user_account/phone/verify_old',
						method: 'POST',
						data: {
							captcha: this.oldCaptcha
						},
						loading: true
					})
					this.ticket = ticket
					this.newPhone = ''
					this.newCaptcha = ''
					this.step = 3
				} catch (e) {
					// 已由 request 封装提示
				} finally {
					this.codeFocused = false
				}
			},
			async sendNewCaptcha() {
				if (!this.canSubmitNew || this.sending) return
				this.sending = true
				try {
					await this.sendCaptcha(this.newPhone)
					this.newCaptcha = ''
					this.step = 4
					this.startCountdown()
					setTimeout(() => {
						this.codeFocused = true
					}, 300)
				} catch (e) {
					// 已由 request 封装提示
				} finally {
					this.sending = false
				}
			},
			async resendNewCaptcha() {
				if (this.countdown > 0) return
				await this.sendNewCaptcha()
			},
			// 提交换绑
			async submitChange() {
				if (this.newCaptcha.length < 6) return
				try {
					await request({
						url: '/user/user_account/phone/change',
						method: 'POST',
						data: {
							ticket: this.ticket,
							newPhoneNumber: this.newPhone,
							captcha: this.newCaptcha
						},
						loading: true
					})
					uni.showToast({
						title: '换绑成功',
						icon: 'success'
					})
					setTimeout(() => {
						uni.navigateBack()
					}, 1200)
				} catch (e) {
					// 已由 request 封装提示
				} finally {
					this.codeFocused = false
				}
			}
		}
	}
</script>

<style>
	page {
		background-color: #f5f5f7;
	}
</style>

<style scoped>
	.page {
		position: relative;
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		background-color: #f5f5f7;
		color: #0b0b0c;
		font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue',
			'Microsoft YaHei', sans-serif;
	}

	.status-bar {
		height: var(--status-bar-height);
		flex-shrink: 0;
	}

	/* 顶部导航 */
	.nav {
		flex-shrink: 0;
		position: relative;
		display: flex;
		flex-direction: row;
		align-items: center;
		height: 88rpx;
		padding: 0 36rpx;
	}

	.back {
		width: 64rpx;
		height: 64rpx;
		display: flex;
		align-items: center;
		justify-content: flex-start;
	}

	.back-ico {
		font-size: 48rpx;
		line-height: 1;
		color: #0b0b0c;
	}

	.nav-title {
		position: absolute;
		left: 0;
		right: 0;
		text-align: center;
		font-size: 32rpx;
		font-weight: 700;
		color: #0b0b0c;
		pointer-events: none;
	}

	.nav-placeholder {
		width: 64rpx;
	}

	/* 标题区 */
	.head {
		padding: 56rpx 48rpx 48rpx;
	}

	.head-title {
		display: block;
		font-size: 44rpx;
		font-weight: 700;
		color: #0b0b0c;
	}

	.head-sub {
		display: block;
		margin-top: 16rpx;
		font-size: 26rpx;
		color: #9a9aa0;
	}

	/* 表单区 */
	.form {
		padding: 0 48rpx;
	}

	.input-row {
		display: flex;
		flex-direction: row;
		align-items: center;
		height: 108rpx;
		background-color: #ffffff;
		border-radius: 20rpx;
		padding: 0 32rpx;
	}

	.prefix {
		font-size: 30rpx;
		color: #0b0b0c;
	}

	.divider {
		width: 1rpx;
		height: 36rpx;
		background-color: #e3e3e7;
		margin: 0 28rpx;
	}

	.input {
		flex: 1;
		height: 100%;
		font-size: 30rpx;
		color: #0b0b0c;
	}

	.input-placeholder {
		color: #b9b9be;
	}

	/* 验证码格子 */
	.code-box {
		display: flex;
		flex-direction: row;
		justify-content: space-between;
	}

	.code-cell {
		width: 92rpx;
		height: 108rpx;
		background-color: #ffffff;
		border-radius: 16rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.code-cell-active {
		border: 2rpx solid #0b0b0c;
	}

	.code-char {
		font-size: 40rpx;
		font-weight: 600;
		color: #0b0b0c;
	}

	.code-cursor {
		width: 2rpx;
		height: 44rpx;
		background-color: #0b0b0c;
		animation: blink 1s infinite;
	}

	@keyframes blink {
		0% {
			opacity: 1;
		}

		50% {
			opacity: 0;
		}

		100% {
			opacity: 1;
		}
	}

	.code-hidden-input {
		position: absolute;
		left: -9999rpx;
		top: 0;
		width: 1rpx;
		height: 1rpx;
		opacity: 0;
	}

	/* 重发倒计时 */
	.resend-row {
		display: flex;
		flex-direction: row;
		justify-content: flex-end;
		padding: 24rpx 4rpx 0;
	}

	.resend-txt {
		font-size: 26rpx;
		color: #b9b9be;
	}

	.resend-active {
		color: #0b0b0c;
	}

	/* 底部按钮 */
	.btn {
		margin-top: 96rpx;
		height: 104rpx;
		border-radius: 52rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		background-color: #d9d9de;
		transition: background-color 0.2s;
	}

	.btn-active {
		background-color: #0b0b0c;
	}

	.btn-disabled {
		opacity: 1;
	}

	.btn-txt {
		font-size: 30rpx;
		color: #ffffff;
	}
</style>
