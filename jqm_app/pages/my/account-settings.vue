<template>
	<view class="page">
		<view class="status-bar"></view>

		<!-- 顶部导航 -->
		<view class="nav">
			<view class="back" @click="onBack">
				<text class="back-ico">←</text>
			</view>
			<text class="nav-title">账号设置</text>
			<view class="nav-placeholder"></view>
		</view>

		<!-- 账号信息分组 -->
		<view class="group">
			<view class="cell" hover-class="cell-hover" @click="onPhone">
				<text class="cell-txt">手机号</text>
				<view class="cell-right">
					<text class="cell-value">{{ maskedPhone }}</text>
					<text class="cell-arrow">›</text>
				</view>
			</view>
			<view class="cell" hover-class="cell-hover" @click="onDouyin">
				<text class="cell-txt">抖音账号</text>
				<view class="cell-right">
					<text class="cell-value">{{ douyinName }}</text>
					<text class="cell-arrow">›</text>
				</view>
			</view>
			<view class="cell" hover-class="cell-hover" @click="onApple">
				<text class="cell-txt">Apple ID</text>
				<view class="cell-right">
					<text class="cell-value">未绑定</text>
					<text class="cell-arrow">›</text>
				</view>
			</view>
			<view class="cell" hover-class="cell-hover" @click="onVerify">
				<text class="cell-txt">实名认证</text>
				<view class="cell-right">
					<text class="cell-value">未认证</text>
					<text class="cell-arrow">›</text>
				</view>
			</view>
		</view>

		<!-- 注销账号 -->
		<view class="group">
			<view class="cell" hover-class="cell-hover" @click="onCancelAccount">
				<text class="cell-txt danger">注销账号</text>
			</view>
		</view>
	</view>
</template>

<script>
	import {
		useUserStore
	} from '@/store/user.js'

	export default {
		computed: {
			userInfo() {
				return useUserStore().userInfo
			},
			// 手机号脱敏：153******34
			maskedPhone() {
				const phone = (this.userInfo && this.userInfo.phoneNumber) || ''
				if (!phone || phone.length < 7) return '未绑定'
				return phone.slice(0, 3) + '******' + phone.slice(-2)
			},
			douyinName() {
				return (this.userInfo && this.userInfo.nickname) || '未绑定'
			}
		},
		methods: {
			onBack() {
				uni.navigateBack()
			},
			onPhone() {
				uni.showToast({
					title: '更换手机号',
					icon: 'none'
				})
			},
			onDouyin() {
				uni.showToast({
					title: '抖音账号',
					icon: 'none'
				})
			},
			onApple() {
				uni.showToast({
					title: '绑定 Apple ID',
					icon: 'none'
				})
			},
			onVerify() {
				uni.showToast({
					title: '实名认证',
					icon: 'none'
				})
			},
			onCancelAccount() {
				uni.showModal({
					title: '注销账号',
					content: '注销后账号数据将无法恢复，确定要注销吗？',
					success: (res) => {
						if (!res.confirm) return
						uni.showToast({
							title: '注销流程暂未开放',
							icon: 'none'
						})
					}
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

	/* 分组卡片 */
	.group {
		margin: 32rpx 32rpx 0;
		background-color: #ffffff;
		border-radius: 32rpx;
		padding: 0 44rpx;
	}

	.cell {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
		height: 130rpx;
		border-bottom: 1rpx solid #f2f2f4;
	}

	.cell:last-child {
		border-bottom: none;
	}

	.cell-hover {
		opacity: 0.7;
	}

	.cell-txt {
		font-size: 30rpx;
		color: #0b0b0c;
	}

	.cell-txt.danger {
		color: #e34d4d;
	}

	.cell-right {
		display: flex;
		flex-direction: row;
		align-items: center;
	}

	.cell-value {
		font-size: 28rpx;
		color: #9a9aa0;
		margin-right: 12rpx;
		max-width: 420rpx;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.cell-arrow {
		font-size: 36rpx;
		line-height: 1;
		color: #b9b9be;
	}
</style>
