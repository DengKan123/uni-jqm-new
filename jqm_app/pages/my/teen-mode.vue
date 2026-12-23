<template>
	<view class="page">
		<view class="status-bar"></view>
		<!-- 顶部导航 -->
		<view class="nav">
			<view class="nav-back" @click="onBack">
				<text class="nav-back-ico">‹</text>
			</view>
			<text class="nav-title">未成年模式</text>
			<view class="nav-space"></view>
		</view>

		<view class="body">
			<!-- 盾牌图标 -->
			<view class="shield-wrap">
				<text class="shield-ico">🛡️</text>
			</view>
			<text class="main-title">{{ mainTitle }}</text>
			<text v-if="mainDesc" class="main-desc">{{ mainDesc }}</text>

			<!-- 今日可用时长卡片 -->
			<view v-if="status && status.enabled && status.limitMinutes > 0" class="usage-card">
				<view class="usage-head">
					<text class="usage-label">今日剩余可用时长</text>
					<view class="usage-num-wrap">
						<text class="usage-num">{{ remainMinutes }}</text>
						<text class="usage-unit">分钟</text>
					</view>
				</view>
				<view class="usage-bar">
					<view class="usage-inner" :style="{ width: usagePercent + '%' }"></view>
				</view>
				<view class="usage-foot">
					<text class="usage-foot-txt">已使用 {{ status.usedMinutes }} / {{ status.limitMinutes }} 分钟</text>
					<text class="usage-foot-txt">明日 06:00 恢复</text>
				</view>
			</view>

			<!-- 功能列表卡片(仅开启后展示) -->
			<view v-if="status && status.enabled" class="feature-card">
				<view class="feature-item">
					<text class="feature-ico">🕐</text>
					<view class="feature-main">
						<view class="feature-head">
							<text class="feature-title">每日时长限制</text>
							<text class="feature-tag">已开启</text>
						</view>
						<text class="feature-desc">每日累计使用不超过 {{ status.limitMinutes || 40 }} 分钟，超时将自动锁定。</text>
					</view>
				</view>
				<view class="feature-item">
					<text class="feature-ico">🌙</text>
					<view class="feature-main">
						<view class="feature-head">
							<text class="feature-title">夜间宵禁保护</text>
							<text class="feature-tag">已开启</text>
						</view>
						<text class="feature-desc">每日 22:00 至次日 06:00 期间将暂停服务使用。</text>
					</view>
				</view>
				<view class="feature-item">
					<text class="feature-ico">🔒</text>
					<view class="feature-main">
						<view class="feature-head">
							<text class="feature-title">内容与消费限制</text>
							<text class="feature-tag">已开启</text>
						</view>
						<text class="feature-desc">已过滤不适龄内容，并关闭充值及打赏功能。</text>
					</view>
				</view>
			</view>

			<!-- 未开启：开启按钮 -->
			<view v-if="status && !status.enabled" class="bottom-area">
				<view class="primary-btn" hover-class="btn-hover" @click="openEnableSheet">
					<text class="primary-txt">开启未成年人模式</text>
				</view>
			</view>

			<!-- 未成年人强制开启：仅提示，不可关闭 -->
			<view v-if="status && status.forced" class="bottom-area">
				<text class="forced-tip">已由实名信息判定开启，暂不可关闭</text>
			</view>

			<!-- 成年人已开启：关闭 + 找回密码 -->
			<view v-if="status && status.enabled && !status.forced" class="bottom-area">
				<view class="close-btn" hover-class="btn-hover" @click="openDisableSheet">
					<text class="close-txt">关闭未成年人模式</text>
				</view>
				<view class="pwd-link" hover-class="link-hover" @click="goRecover">
					<text class="pwd-link-txt">修改或找回监护人密码</text>
				</view>
			</view>
		</view>

		<!-- 开启模式：设置监护人密码弹层(稿4) -->
		<view v-if="enableSheet" class="sheet-mask" @click="closeEnableSheet">
			<view class="sheet" @click.stop>
				<view class="sheet-head">
					<text class="sheet-title">{{ pwdStep === 'set' ? '设置监护人密码' : '确认监护人密码' }}</text>
					<view class="sheet-close" @click="closeEnableSheet">
						<text class="sheet-close-ico">✕</text>
					</view>
				</view>
				<text class="sheet-desc">请设置 4 位独立密码，关闭模式或超时解锁时需验证</text>
				<view class="pwd-boxes">
					<view v-for="i in 4" :key="i" class="pwd-box"
						:class="{ 'pwd-box-active': pwdStepInput.length === i - 1 }">
						<text v-if="pwdStepInput.length >= i" class="pwd-dot">•</text>
					</view>
				</view>
				<text class="sheet-tip">{{ pwdStepTip }}</text>
				<num-keyboard @input="onPwdInput" @delete="onPwdDelete"></num-keyboard>
			</view>
		</view>

		<!-- 关闭模式：短信验证弹层 -->
		<view v-if="disableSheet" class="sheet-mask" @click="closeDisableSheet">
			<view class="sheet" @click.stop>
				<view class="sheet-head">
					<text class="sheet-title">验证监护人身份</text>
					<view class="sheet-close" @click="closeDisableSheet">
						<text class="sheet-close-ico">✕</text>
					</view>
				</view>
				<text class="sheet-desc">将向绑定手机号 {{ maskedPhone || '' }} 发送短信验证码，验证通过后关闭未成年人模式</text>
				<view class="captcha-row">
					<input v-model="captcha" class="captcha-input" type="number" maxlength="6"
						placeholder="请输入 6 位短信验证码" placeholder-class="ph" />
					<view class="send-btn" hover-class="link-hover" @click="onSendSms">
						<text class="send-txt">{{ smsLeft > 0 ? smsLeft + 's后重发' : '获取验证码' }}</text>
					</view>
				</view>
				<view class="primary-btn sheet-btn" hover-class="btn-hover" @click="onDisable">
					<text class="primary-txt">确认关闭</text>
				</view>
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
	 * 未成年人模式页：
	 * - 未成年人(实名未满18)：强制开启，仅展示状态与说明，不可关闭
	 * - 成年人未开启：底部弹层设置 4 位监护人密码(两步确认)后开启
	 * - 成年人已开启：展示今日剩余时长，可关闭(短信验证)/找回密码
	 */
	export default {
		data() {
			return {
				status: null,
				enableSheet: false,
				pwdStep: 'set',
				firstPwd: '',
				pwdStepInput: '',
				disableSheet: false,
				maskedPhone: '',
				captcha: '',
				smsLeft: 0,
				smsTimer: null,
				submitting: false
			}
		},
		computed: {
			mainTitle() {
				if (!this.status) return '加载中…'
				return this.status.enabled ? '未成年人模式已开启' : '未成年人模式未开启'
			},
			mainDesc() {
				if (!this.status || !this.status.enabled) return ''
				return '当前已由监护人密码保护，超时或关闭模式时均需验证密码。'
			},
			remainMinutes() {
				const s = this.status
				if (!s || !s.enabled) return 0
				return Math.max(0, (s.limitMinutes || 0) - (s.usedMinutes || 0))
			},
			usagePercent() {
				const s = this.status
				if (!s || !s.enabled || !s.limitMinutes || s.limitMinutes <= 0) return 0
				return Math.min(100, Math.round(((s.usedMinutes || 0) / s.limitMinutes) * 100))
			},
			pwdStepTip() {
				return this.pwdStep === 'set' ? '输入 4 位数字后将自动进入确认步骤' : '请再次输入 4 位数字进行确认'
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
					this.status = await fetchStatus()
					if (this.status) this.maskedPhone = this.status.maskedPhone || ''
				} catch (e) {}
			},
			goRecover() {
				uni.navigateTo({
					url: '/pages/my/minor-pwd-recover'
				})
			},
			/* ---------- 开启模式(设置密码) ---------- */
			openEnableSheet() {
				this.pwdStep = 'set'
				this.firstPwd = ''
				this.pwdStepInput = ''
				this.enableSheet = true
			},
			closeEnableSheet() {
				this.enableSheet = false
			},
			onPwdInput(key) {
				if (this.pwdStepInput.length >= 4) return
				this.pwdStepInput += key
				if (this.pwdStepInput.length < 4) return
				// 满4位后稍作停顿再切换/提交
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
				this.submitEnable()
			},
			async submitEnable() {
				if (this.submitting) return
				this.submitting = true
				try {
					await request({
						url: '/user/minor_mode/enable',
						method: 'POST',
						data: {
							password: this.firstPwd
						}
					})
					this.enableSheet = false
					uni.showToast({
						title: '已开启未成年人模式',
						icon: 'none'
					})
					this.refresh()
				} catch (e) {}
				this.pwdStep = 'set'
				this.firstPwd = ''
				this.pwdStepInput = ''
				this.submitting = false
			},
			/* ---------- 关闭模式(短信验证) ---------- */
			openDisableSheet() {
				this.captcha = ''
				this.disableSheet = true
				this.onSendSms()
			},
			closeDisableSheet() {
				this.disableSheet = false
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
			async onDisable() {
				if (this.submitting) return
				if (!this.captcha || this.captcha.length < 6) {
					uni.showToast({
						title: '请输入 6 位短信验证码',
						icon: 'none'
					})
					return
				}
				this.submitting = true
				try {
					await request({
						url: '/user/minor_mode/disable',
						method: 'POST',
						data: {
							captcha: this.captcha
						}
					})
					this.disableSheet = false
					this.captcha = ''
					uni.showToast({
						title: '已关闭未成年人模式',
						icon: 'none'
					})
					this.refresh()
				} catch (e) {}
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
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 24rpx 32rpx 64rpx;
	}

	/* 盾牌 */
	.shield-wrap {
		margin-top: 48rpx;
		width: 128rpx;
		height: 128rpx;
		border-radius: 50%;
		background-color: #ffffff;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.shield-ico {
		font-size: 64rpx;
		line-height: 1;
	}

	.main-title {
		margin-top: 40rpx;
		font-size: 40rpx;
		font-weight: 600;
		color: #0b0b0c;
		text-align: center;
	}

	.main-desc {
		margin-top: 20rpx;
		max-width: 560rpx;
		font-size: 26rpx;
		line-height: 1.7;
		color: #6b6b74;
		text-align: center;
	}

	/* 今日可用时长卡片 */
	.usage-card {
		margin-top: 48rpx;
		width: 100%;
		box-sizing: border-box;
		background-color: #ffffff;
		border-radius: 32rpx;
		padding: 36rpx;
	}

	.usage-head {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
	}

	.usage-label {
		font-size: 28rpx;
		color: #0b0b0c;
	}

	.usage-num-wrap {
		display: flex;
		flex-direction: row;
		align-items: baseline;
	}

	.usage-num {
		font-size: 56rpx;
		font-weight: 600;
		color: #0b0b0c;
	}

	.usage-unit {
		margin-left: 8rpx;
		font-size: 26rpx;
		color: #0b0b0c;
	}

	.usage-bar {
		margin-top: 28rpx;
		height: 16rpx;
		background-color: #f2f2f4;
		border-radius: 999rpx;
		overflow: hidden;
	}

	.usage-inner {
		height: 100%;
		background-color: #0b0b0c;
		border-radius: 999rpx;
		transition: width 0.2s ease;
	}

	.usage-foot {
		margin-top: 24rpx;
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
	}

	.usage-foot-txt {
		font-size: 24rpx;
		color: #6b6b74;
	}

	/* 功能列表卡片 */
	.feature-card {
		margin-top: 32rpx;
		width: 100%;
		box-sizing: border-box;
		background-color: #ffffff;
		border-radius: 32rpx;
		padding: 16rpx 36rpx;
	}

	.feature-item {
		display: flex;
		flex-direction: row;
		align-items: flex-start;
		padding: 28rpx 0;
	}

	.feature-ico {
		font-size: 40rpx;
		line-height: 1.2;
		margin-right: 24rpx;
	}

	.feature-main {
		flex: 1;
	}

	.feature-head {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
	}

	.feature-title {
		font-size: 30rpx;
		font-weight: 600;
		color: #0b0b0c;
	}

	.feature-tag {
		font-size: 24rpx;
		color: #0b0b0c;
	}

	.feature-desc {
		display: block;
		margin-top: 10rpx;
		font-size: 26rpx;
		line-height: 1.6;
		color: #6b6b74;
	}

	/* 底部操作区 */
	.bottom-area {
		margin-top: auto;
		padding-top: 48rpx;
		width: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.forced-tip {
		font-size: 26rpx;
		color: #b9b9be;
	}

	.close-btn {
		width: 100%;
		height: 104rpx;
		background-color: #ffffff;
		border-radius: 999rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.close-txt {
		font-size: 32rpx;
		font-weight: 500;
		color: #0b0b0c;
	}

	.primary-btn {
		width: 100%;
		height: 104rpx;
		background-color: #0b0b0c;
		border-radius: 999rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.primary-txt {
		font-size: 32rpx;
		font-weight: 500;
		color: #ffffff;
	}

	.btn-hover {
		opacity: 0.85;
	}

	.pwd-link {
		margin-top: 32rpx;
		padding: 12rpx 32rpx;
	}

	.link-hover {
		opacity: 0.7;
	}

	.pwd-link-txt {
		font-size: 28rpx;
		color: #6b6b74;
	}

	/* 底部弹层 */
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
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
		padding: 0 40rpx;
	}

	.sheet-title {
		font-size: 36rpx;
		font-weight: 600;
		color: #0b0b0c;
	}

	.sheet-close {
		width: 56rpx;
		height: 56rpx;
		border-radius: 50%;
		background-color: #f2f2f4;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.sheet-close-ico {
		font-size: 28rpx;
		color: #6b6b74;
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

	.sheet-btn {
		margin: 32rpx 40rpx calc(32rpx + constant(safe-area-inset-bottom)) 40rpx;
		margin-bottom: calc(32rpx + env(safe-area-inset-bottom));
		width: auto;
	}

	/* 验证码输入 */
	.captcha-row {
		margin: 40rpx 40rpx 0;
		height: 110rpx;
		background-color: #f5f5f7;
		border-radius: 24rpx;
		display: flex;
		flex-direction: row;
		align-items: center;
		padding: 0 28rpx;
		box-sizing: border-box;
	}

	.captcha-input {
		flex: 1;
		font-size: 30rpx;
		color: #0b0b0c;
	}

	.ph {
		color: #b9b9be;
	}

	.send-btn {
		flex-shrink: 0;
		padding: 12rpx 8rpx 12rpx 24rpx;
	}

	.send-txt {
		font-size: 28rpx;
		color: #2b6de0;
	}
</style>
