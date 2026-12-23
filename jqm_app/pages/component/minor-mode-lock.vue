<template>
	<view v-if="visible" class="lock-mask">
		<!-- 居中锁定弹窗卡片 -->
		<view class="lock-card">
			<view class="shield-wrap">
				<text class="shield-ico">🛡️</text>
			</view>
			<text class="lock-title">今日使用时长已达上限</text>
			<text class="lock-desc">为保护视力与身心健康，未成年人模式每日累计可使用 {{ limitMinutes }} 分钟，今日时长已全部用完，请休息一下吧。</text>

			<view class="info-card">
				<view class="info-row">
					<text class="info-label">🕐 今日已用时长</text>
					<text class="info-value">{{ usedMinutes }} / {{ limitMinutes }} 分钟</text>
				</view>
				<view class="info-row">
					<text class="info-label">☀️ 自动恢复时间</text>
					<text class="info-value">明日 06:00</text>
				</view>
				<view class="info-row info-row-last">
					<text class="info-label">🌙 夜间宵禁时段</text>
					<text class="info-value info-value-plain">22:00 – 次日 06:00</text>
				</view>
			</view>

			<!-- 成年人主动开启：可输密码解锁 -->
			<view v-if="canUnlock" class="unlock-btn" hover-class="btn-hover" @click="sheetOpen = true">
				<text class="unlock-txt">输入监护人密码解锁</text>
			</view>

			<view class="switch-row">
				<text class="switch-txt" @click="onLogout">切换账号</text>
				<text class="switch-divider">|</text>
				<text class="switch-txt" @click="onLogout">退出应用</text>
			</view>
		</view>

		<!-- 监护人密码键盘弹层(稿3) -->
		<view v-if="canUnlock && sheetOpen" class="lock-sheet">
			<view class="sheet-head">
				<text class="sheet-title">监护人密码解锁</text>
				<view class="sheet-close" @click="sheetOpen = false">
					<text class="sheet-close-ico">✕</text>
				</view>
			</view>
			<text class="sheet-desc">请输入 4 位监护人独立密码，解锁后今日可继续使用</text>
			<view class="pwd-boxes">
				<view v-for="i in 4" :key="i" class="pwd-box"
					:class="{ 'pwd-box-active': password.length === i - 1 }">
					<text v-if="password.length >= i" class="pwd-dot">•</text>
				</view>
			</view>
			<view class="forgot-link" hover-class="link-hover" @click="goRecover">
				<text class="forgot-txt">忘记密码？通过绑定手机号找回</text>
			</view>
			<num-keyboard @input="onPwdInput" @delete="onPwdDelete"></num-keyboard>
		</view>
	</view>
</template>

<script>
	import {
		fetchStatus
	} from '@/common/minor-mode.js'
	import {
		request
	} from '@/utils/request.js'
	import {
		useUserStore
	} from '@/store/user.js'

	/**
	 * 未成年人保护模式全屏锁定遮罩：
	 * 监听 minor-mode-limit 事件(心跳超时/宵禁/接口返回423时触发)，居中弹窗卡片展示
	 * 锁定信息，覆盖整个页面禁止操作。
	 * 成年人主动开启(已设密码)：黑色按钮唤起密码键盘弹层，输 4 位监护人密码解锁延长当日时长；
	 * 未成年人强制模式：仅展示锁定信息，可切换账号或退出应用，次日自动恢复。
	 */
	export default {
		data() {
			return {
				visible: false,
				status: null,
				sheetOpen: false,
				password: '',
				unlocking: false
			}
		},
		computed: {
			// 仅成年人主动开启且已设密码时可密码解锁
			canUnlock() {
				return !!(this.status && this.status.passwordSet)
			},
			usedMinutes() {
				const used = (this.status && this.status.usedMinutes) || 0
				// 心跳可能补计少量超额时长，展示按上限截断
				return Math.min(used, this.limitMinutes)
			},
			limitMinutes() {
				const v = this.status && this.status.limitMinutes
				return v > 0 ? v : 40
			}
		},
		mounted() {
			uni.$on('minor-mode-limit', this.onLimit)
		},
		beforeDestroy() {
			uni.$off('minor-mode-limit', this.onLimit)
		},
		methods: {
			async onLimit(status) {
				this.status = status || null
				this.password = ''
				this.sheetOpen = false
				this.visible = true
				if (!this.status) {
					try {
						this.status = await fetchStatus()
					} catch (e) {}
				}
			},
			onPwdInput(key) {
				if (this.unlocking) return
				if (this.password.length >= 4) return
				this.password += key
				if (this.password.length < 4) return
				setTimeout(() => this.onUnlock(), 150)
			},
			onPwdDelete() {
				this.password = this.password.slice(0, -1)
			},
			async onUnlock() {
				if (this.unlocking) return
				this.unlocking = true
				try {
					await request({
						url: '/user/minor_mode/unlock',
						method: 'POST',
						data: {
							password: this.password
						}
					})
					// 解锁成功后刷新状态，未超时则关闭遮罩
					const status = await fetchStatus()
					if (status && !status.exceeded) {
						this.visible = false
						uni.showToast({
							title: '已解锁，可继续使用',
							icon: 'none'
						})
					} else {
						this.password = ''
					}
				} catch (e) {
					this.password = ''
				}
				this.unlocking = false
			},
			goRecover() {
				uni.navigateTo({
					url: '/pages/my/minor-pwd-recover'
				})
			},
			/**
			 * 切换账号/退出应用：清空登录态回登录页。
			 * 不用 uni.showModal 二次确认——其 z-index 低于锁定遮罩，会被盖住导致"点了没反应"
			 */
			onLogout() {
				useUserStore().clearUser()
				this.visible = false
				uni.reLaunch({
					url: '/pages/login/login'
				})
			}
		}
	}
</script>

<style scoped>
	.lock-mask {
		position: fixed;
		left: 0;
		top: 0;
		right: 0;
		bottom: 0;
		z-index: 99999;
		background-color: rgba(60, 62, 68, 0.55);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 64rpx;
	}

	/* 居中弹窗卡片 */
	.lock-card {
		width: 100%;
		max-width: 620rpx;
		background-color: #ffffff;
		border-radius: 40rpx;
		padding: 56rpx 40rpx 32rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.shield-wrap {
		width: 112rpx;
		height: 112rpx;
		border-radius: 50%;
		background-color: #f2f2f4;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.shield-ico {
		font-size: 56rpx;
		line-height: 1;
	}

	.lock-title {
		margin-top: 36rpx;
		font-size: 36rpx;
		font-weight: 600;
		color: #0b0b0c;
	}

	.lock-desc {
		margin-top: 20rpx;
		font-size: 26rpx;
		line-height: 1.7;
		color: #6b6b74;
		text-align: center;
	}

	/* 信息行 */
	.info-card {
		margin-top: 40rpx;
		width: 100%;
		box-sizing: border-box;
	}

	.info-row {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
		padding: 30rpx 8rpx;
		border-bottom: 1rpx solid #f2f2f4;
	}

	.info-row-last {
		border-bottom: none;
	}

	.info-label {
		font-size: 28rpx;
		color: #0b0b0c;
	}

	.info-value {
		font-size: 28rpx;
		font-weight: 600;
		color: #0b0b0c;
	}

	.info-value-plain {
		font-weight: 400;
		color: #6b6b74;
	}

	/* 解锁按钮 */
	.unlock-btn {
		margin-top: 48rpx;
		width: 100%;
		height: 100rpx;
		background-color: #0b0b0c;
		border-radius: 999rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.btn-hover {
		opacity: 0.85;
	}

	.unlock-txt {
		font-size: 32rpx;
		font-weight: 500;
		color: #ffffff;
	}

	.switch-row {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: center;
		padding: 12rpx 0 8rpx;
	}

	.switch-txt {
		font-size: 28rpx;
		color: #6b6b74;
		padding: 16rpx 48rpx;
	}

	.link-hover {
		opacity: 0.7;
	}

	.switch-divider {
		font-size: 28rpx;
		color: #d9d9de;
	}

	/* 密码键盘弹层 */
	.lock-sheet {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		background-color: #ffffff;
		border-radius: 40rpx 40rpx 0 0;
		padding-top: 40rpx;
		z-index: 100000;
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

	.forgot-link {
		display: flex;
		justify-content: center;
		padding: 24rpx 0 8rpx;
	}

	.forgot-txt {
		font-size: 26rpx;
		color: #2b6de0;
	}
</style>
