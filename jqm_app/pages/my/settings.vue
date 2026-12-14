<template>
	<view class="page">
		<!-- 固定顶部导航 -->
		<page-nav title="设置" bg="#f2f2f4" />

		<!-- 分组1 -->
		<view class="group">
			<view class="cell" hover-class="cell-hover" @click="onAddress">
				<text class="cell-txt">收货地址</text>
				<text class="cell-arrow">›</text>
			</view>
			<view class="cell" hover-class="cell-hover" @click="onFeedback">
				<text class="cell-txt">意见与反馈</text>
				<text class="cell-arrow">›</text>
			</view>
			<view class="cell" hover-class="cell-hover" @click="onAbout">
				<text class="cell-txt">关于Rikalm</text>
				<text class="cell-arrow">›</text>
			</view>
		</view>

		<!-- 分组2 -->
		<view class="group">
			<view class="cell" hover-class="cell-hover" @click="onAccount">
				<text class="cell-txt">账号设置</text>
				<text class="cell-arrow">›</text>
			</view>
			<view class="cell" hover-class="cell-hover" @click="onPrivacy">
				<text class="cell-txt">隐私设置</text>
				<text class="cell-arrow">›</text>
			</view>
			<view class="cell" hover-class="cell-hover" @click="onTeenMode">
				<text class="cell-txt">未成年人模式</text>
				<text class="cell-arrow">›</text>
			</view>
			<view class="cell" hover-class="cell-hover" @click="onClearCache">
				<text class="cell-txt">清理缓存</text>
				<text class="cell-arrow">›</text>
			</view>
		</view>

		<!-- 退出登陆 -->
		<view class="logout-wrap">
			<view class="logout-btn" hover-class="logout-hover" @click="onLogout">
				<text class="logout-txt">退出登陆</text>
			</view>
		</view>
	</view>
</template>

<script>
	import {
		useUserStore
	} from '@/store/user.js'
	import pageNav from '@/pages/component/page-nav.vue'

	export default {
		components: {
			pageNav
		},
		methods: {
			onAddress() {
				uni.navigateTo({
					url: '/pages/my/address'
				})
			},
			onFeedback() {
				uni.navigateTo({
					url: '/pages/my/feedback'
				})
			},
			onAbout() {
				uni.navigateTo({
					url: '/pages/my/about'
				})
			},
			onAccount() {
				uni.navigateTo({
					url: '/pages/my/account-settings'
				})
			},
			onPrivacy() {
				uni.showToast({
					title: '隐私设置',
					icon: 'none'
				})
			},
			onTeenMode() {
				uni.showToast({
					title: '未成年人模式',
					icon: 'none'
				})
			},
			onClearCache() {
				uni.showToast({
					title: '缓存已清理',
					icon: 'success'
				})
			},
			onLogout() {
				uni.showModal({
					title: '退出登陆',
					content: '确定要退出当前账号吗？',
					success: (res) => {
						if (!res.confirm) return
						const userStore = useUserStore()
						userStore.clearUser()
						uni.reLaunch({
							url: '/pages/login/login'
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

	.cell-arrow {
		font-size: 36rpx;
		line-height: 1;
		color: #b9b9be;
	}

	/* 退出登陆 */
	.logout-wrap {
		padding: 56rpx 32rpx 0;
	}

	.logout-btn {
		height: 112rpx;
		background-color: #0b0b0c;
		border-radius: 999rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.logout-hover {
		opacity: 0.85;
	}

	.logout-txt {
		font-size: 32rpx;
		font-weight: 500;
		color: #ffffff;
	}
</style>
