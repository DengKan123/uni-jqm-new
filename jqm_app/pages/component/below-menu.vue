<template>
	<view class="tab-wrap">
		<!-- 0 首页 -->
		<view class="tab-item" @click="handleClick(0)">
			<view class="tab-icon" :class="{active: activeIndex === 0}">
				<image class="tab-img"
					:src="activeIndex === 0 ? '/static/icon/below-menu/home-active.svg' : '/static/icon/below-menu/home.svg'"
					mode="aspectFit"></image>
			</view>
		</view>
		<!-- 1 社区 -->
		<view class="tab-item" @click="handleClick(1)">
			<view class="tab-icon" :class="{active: activeIndex === 1}">
				<image class="tab-img"
					:src="activeIndex === 1 ? '/static/icon/below-menu/sq-active.svg' : '/static/icon/below-menu/sq.svg'"
					mode="aspectFit"></image>
			</view>
		</view>
		<!-- 2 发布 中间大按钮 -->
		<view class="tab-item publish-item" @click="handleClick(2)">
			<view class="publish-icon">
				<image class="publish-img" src="/static/icon/below-menu/live.svg" mode="aspectFit"></image>
			</view>
		</view>
		<!-- 3 商城 -->
		<view class="tab-item" @click="handleClick(3)">
			<view class="tab-icon" :class="{active: activeIndex === 3}">
				<image class="tab-img"
					:src="activeIndex === 3 ? '/static/icon/below-menu/sc-active.svg' : '/static/icon/below-menu/sc.svg'"
					mode="aspectFit"></image>
			</view>
		</view>
		<!-- 4 我的 -->
		<view class="tab-item" @click="handleClick(4)">
			<view class="tab-icon" :class="{active: activeIndex === 4}">
				<image class="tab-img"
					:src="activeIndex === 4 ? '/static/icon/below-menu/my-active.svg' : '/static/icon/below-menu/my.svg'"
					mode="aspectFit"></image>
			</view>
		</view>
	</view>
</template>
<script>
	export default {
		name: "belowMenu",
		props: {
			current: {
				type: Number,
				default: 0
			}
		},
		computed: {
			activeIndex() {
				return this.current
			}
		},
		methods: {
			handleClick(idx) {
				this.$emit('change', idx)
			}
		}
	}
</script>
<style scoped>
	.tab-wrap {
		position: fixed;
		left: 38rpx;
		right: 38rpx;
		bottom: 30rpx;
		padding-bottom: env(safe-area-inset-bottom);
		height: 108rpx;
		background: #fff;
		border-radius: 999rpx;
		box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.08);
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding-left: 44rpx;
		padding-right: 44rpx;
		z-index: 999;
	}

	.tab-item {
		flex: 0 0 auto;
		display: flex;
		justify-content: center;
		align-items: center;
	}

	.tab-icon {
		width: 64rpx;
		height: 64rpx;
		border-radius: 18rpx;
		background-color: #eee;
		display: flex;
		align-items: center;
		justify-content: center;
		overflow: hidden;
		transition: all 0.24s;
	}

	.tab-icon.active {
		background-color: #000;
	}

	.tab-img {
		/* 撑满容器，不再固定 40rpx */
		width: 100%;
		height: 100%;
	}

	.publish-item {
		flex: 0 0 auto;
	}

	.publish-icon {
		width: 76rpx;
		height: 76rpx;
		border-radius: 24rpx;
		background-color: #000;
		display: flex;
		align-items: center;
		justify-content: center;
		overflow: hidden;
		box-shadow: 0 8rpx 20rpx rgba(0, 0, 0, 0.15);
	}

	.publish-img {
		width: 100%;
		height: 100%;
	}
</style>
