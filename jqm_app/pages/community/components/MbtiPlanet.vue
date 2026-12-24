<template>
	<view class="mp" :class="'mp-' + variant">
		<image class="mp-img" :src="heroSrc" mode="aspectFit"></image>
	</view>
</template>

<script>
	export default {
		name: 'MbtiPlanet',
		props: {
			variant: { type: String, default: 'quiz' }
		},
		computed: {
			heroSrc() {
				// 结果报告页使用 xqmm.gif；答题/完成页继续使用亮色星球动图。
				return this.variant === 'report'
					? '/static/community/xqmm.gif'
					: '/static/community/mbti-cat.gif'
			}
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
		height: 375rpx;
		margin: 0;
	}
</style>
