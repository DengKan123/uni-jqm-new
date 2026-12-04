<template>
	<view class="top-nav">
		<view class="nav-left">
			<view class="menu-icon">☰</view>
			<view class="nav-title">RORO</view>
		</view>
		<view class="nav-right">
			<view class="icon-item">
				<view class="bell-icon">🔔</view>
				<view class="dot"></view>
			</view>
			<view class="icon-item">✉️</view>
			<view class="avatar-item">
				<image class="avatar" src="/static/card/card3.png" mode="aspectFill"></image>
			</view>
		</view>
	</view>
	<view class="device-bar">
		<view class="device-left">
			<view class="watch-icon">⌚</view>
			<text>腕表已连接</text>
			<view class="divider"></view>
			<text>90%</text>
		</view>
		<view class="color-dot-group">
			<view class="dot-red"></view>
			<view class="dot-yellow"></view>
		</view>
	</view>
</template>

<script>
	export default {
		name: "top-nav"
	}
</script>

<style scoped>
	.top-nav {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding-top: env(safe-area-inset-top);
		padding: env(safe-area-inset-top) 30rpx 12rpx;
	}

	.nav-left {
		display: flex;
		align-items: center;
		gap: 20rpx;
	}

	.menu-icon {
		font-size: 40rpx;
		font-weight: bold;
	}

	.nav-title {
		font-size: 72rpx;
		font-weight: 900;
		letter-spacing: -4rpx;
	}

	.nav-right {
		display: flex;
		align-items: center;
		gap: 32rpx;
	}

	.icon-item {
		position: relative;
		font-size: 40rpx;
	}

	.dot {
		position: absolute;
		top: 0rpx;
		right: 0rpx;
		width: 16rpx;
		height: 16rpx;
		background: #ff3b30;
		border-radius: 50%;
	}

	.avatar-item {
		width: 72rpx;
		height: 72rpx;
		border-radius: 50%;
		overflow: hidden;
	}

	.avatar {
		width: 100%;
		height: 100%;
	}

	.device-bar {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0 30rpx 24rpx;
	}

	.device-left {
		display: flex;
		align-items: center;
		gap: 12rpx;
		font-size: 24rpx;
		color: #333;
	}

	.divider {
		width: 1rpx;
		height: 20rpx;
		background: #999;
	}

	.color-dot-group {
		display: flex;
		gap: 8rpx;
	}

	.dot-red {
		width: 32rpx;
		height: 32rpx;
		background: #ff5858;
		border-radius: 50%;
	}

	.dot-yellow {
		width: 32rpx;
		height: 32rpx;
		background: #ffc145;
		border-radius: 50%;
	}
</style>
