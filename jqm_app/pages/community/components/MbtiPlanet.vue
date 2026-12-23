<template>
	<view class="mp" :class="'mp-' + variant">
		<image class="mp-img" src="/static/community/mbti-cat.gif" mode="aspectFit"></image>
	</view>
</template>

<script>
	export default {
		name: 'MbtiPlanet',
		props: {
			variant: { type: String, default: 'quiz' }
		}
	}
</script>

<style scoped>
	.mp {
		position: relative;
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.mp-img {
		width: 100%;
		height: 100%;
		display: block;
	}

	.mp-quiz {
		width: 700rpx;
		height: 596rpx;
		margin: 0 auto;
	}

	.mp-complete {
		width: 700rpx;
		height: 596rpx;
		margin-top: 18rpx;
	}

	.mp-report {
		width: 370rpx;
		height: 315rpx;
		margin: 0;
	}
</style>
