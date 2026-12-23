<template>
	<view class="page">
		<view class="status-bar"></view>
		<!-- 顶部导航(强制实名页，无返回按钮) -->
		<view class="nav">
			<view class="nav-space"></view>
			<text class="nav-title">实名认证</text>
			<view class="nav-space"></view>
		</view>

		<view class="body">
			<!-- 说明卡片 -->
			<view class="info-card">
				<text class="info-title">为什么需要实名认证？</text>
				<text class="info-desc">根据《未成年人保护法》相关规定，完成本人实名认证后才能进行充值支付。认证信息仅用于年龄校验与未成年人保护，不会用于其他用途；未满18周岁的用户将自动开启未成年人保护模式。</text>
			</view>

			<!-- 表单 -->
			<view class="form-card">
				<view class="form-item">
					<text class="form-label">真实姓名</text>
					<input v-model="realName" class="form-input" placeholder="请填写本人真实姓名"
						placeholder-class="ph" />
				</view>
				<view class="form-item">
					<text class="form-label">身份证号码</text>
					<input v-model="idCard" class="form-input" placeholder="请填写本人18位身份证号码"
						placeholder-class="ph" maxlength="18" />
				</view>
			</view>

			<!-- 协议 -->
			<view class="agree-row" @click="agreed = !agreed">
				<view class="agree-check" :class="{ checked: agreed }">
					<text v-if="agreed" class="agree-check-txt">✓</text>
				</view>
				<text class="agree-txt">已阅读并同意《实名认证服务协议》</text>
			</view>

			<!-- 提交 -->
			<view class="submit-btn" hover-class="btn-hover" @click="onSubmit">
				<text class="submit-txt">{{ submitting ? '认证中…' : '提交认证' }}</text>
			</view>

			<!-- 不实名跳过 -->
			<view class="skip-row" @click="onSkip">
				<text class="skip-txt">跳过，稍后再实名</text>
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

	// 18位身份证基础格式校验(具体有效性由后端二要素核验兜底)
	const ID_CARD_REG = /^[1-9]\d{5}(18|19|20)\d{2}((0[1-9])|(1[0-2]))(([0-2]\d)|3[01])\d{3}[0-9Xx]$/

	/**
	 * 实名认证页：
	 * - 新用户注册后自动引导进入(可跳过)；
	 * - 支付前未实名会被预检引导进入(实名是支付的唯一强制前提)。
	 */
	export default {
		data() {
			return {
				realName: '',
				idCard: '',
				agreed: false,
				submitting: false
			}
		},
		methods: {
			async onSubmit() {
				if (this.submitting) return
				if (this.realName.trim().length < 2) {
					uni.showToast({
						title: '请填写真实姓名',
						icon: 'none'
					})
					return
				}
				if (!ID_CARD_REG.test(this.idCard.trim().toUpperCase())) {
					uni.showToast({
						title: '身份证号码格式不正确',
						icon: 'none'
					})
					return
				}
				if (!this.agreed) {
					uni.showToast({
						title: '请先同意实名认证服务协议',
						icon: 'none'
					})
					return
				}
				this.submitting = true
				try {
					await request({
						url: '/user/user_account/real-name',
						method: 'POST',
						data: {
							realName: this.realName.trim(),
							idCard: this.idCard.trim().toUpperCase()
						}
					})
					// 重新拉取状态：未成年人将强制开启保护模式(心跳随全局守卫启动)
					const status = await fetchStatus()
					uni.showToast({
						title: status && status.forced ? '认证完成，已为你开启未成年人保护模式' : '实名认证完成',
						icon: 'none',
						duration: 1800
					})
					setTimeout(() => {
						const target = getApp().globalData.lastTabUrl || '/pages/index/index'
						uni.reLaunch({
							url: target
						})
					}, 1500)
				} catch (e) {}
				this.submitting = false
			},
			onSkip() {
				// 可跳过：直接进入首页，支付时会再次引导实名
				const target = getApp().globalData.lastTabUrl || '/pages/index/index'
				uni.reLaunch({
					url: target
				})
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

	.nav-space {
		width: 120rpx;
	}

	.nav-title {
		font-size: 34rpx;
		font-weight: 600;
		color: #0b0b0c;
	}

	.body {
		flex: 1;
		padding: 24rpx 32rpx 64rpx;
	}

	/* 说明卡片 */
	.info-card {
		background-color: #ffffff;
		border-radius: 32rpx;
		padding: 40rpx 36rpx;
	}

	.info-title {
		display: block;
		font-size: 30rpx;
		font-weight: 600;
		color: #0b0b0c;
	}

	.info-desc {
		display: block;
		margin-top: 16rpx;
		font-size: 26rpx;
		line-height: 1.7;
		color: #6b6b74;
	}

	/* 表单卡片 */
	.form-card {
		margin-top: 32rpx;
		background-color: #ffffff;
		border-radius: 32rpx;
		padding: 0 36rpx;
	}

	.form-item {
		display: flex;
		flex-direction: row;
		align-items: center;
		height: 120rpx;
		border-bottom: 1rpx solid #f2f2f4;
	}

	.form-item:last-child {
		border-bottom: none;
	}

	.form-label {
		width: 190rpx;
		font-size: 28rpx;
		color: #0b0b0c;
	}

	.form-input {
		flex: 1;
		font-size: 28rpx;
		color: #0b0b0c;
	}

	.ph {
		color: #b9b9be;
	}

	/* 协议 */
	.agree-row {
		margin-top: 32rpx;
		display: flex;
		flex-direction: row;
		align-items: center;
		padding: 0 8rpx;
	}

	.agree-check {
		width: 36rpx;
		height: 36rpx;
		border-radius: 50%;
		border: 2rpx solid #b9b9be;
		display: flex;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
	}

	.agree-check.checked {
		background-color: #0b0b0c;
		border-color: #0b0b0c;
	}

	.agree-check-txt {
		font-size: 22rpx;
		color: #ffffff;
	}

	.agree-txt {
		margin-left: 16rpx;
		font-size: 26rpx;
		color: #6b6b74;
	}

	/* 提交 */
	.submit-btn {
		margin-top: 56rpx;
		height: 112rpx;
		background-color: #0b0b0c;
		border-radius: 999rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.btn-hover {
		opacity: 0.85;
	}

	.submit-txt {
		font-size: 32rpx;
		font-weight: 500;
		color: #ffffff;
	}

	/* 暂不实名 */
	.skip-row {
		margin-top: 40rpx;
		display: flex;
		justify-content: center;
		padding: 20rpx;
	}

	.skip-txt {
		font-size: 28rpx;
		color: #b9b9be;
	}
</style>
