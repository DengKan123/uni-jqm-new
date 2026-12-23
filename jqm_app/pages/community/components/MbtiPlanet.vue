<template>
	<view class="mp" :class="'mp-' + variant">
		<image class="mp-img" :src="heroSrc" mode="aspectFit"></image>
	</view>
</template>

<script>
	import quizHero from './MbtiMotion/assets/mbti-quiz-hero.png'

	export default {
		name: 'MbtiPlanet',
		props: {
			variant: { type: String, default: 'quiz' }
		},
		computed: {
			heroSrc() {
				// 答题/完成页是亮色彩虹星球；报告页是浅紫星球（来自原设计体系已有素材）。
				return this.variant === 'report' ? '/static/xp/mbti-star-cat 1.png' : quizHero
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
		width: 730rpx;
		height: 564rpx;
		margin: 0 auto;
	}

	.mp-complete {
		width: 700rpx;
		height: 541rpx;
		margin-top: 18rpx;
	}

	.mp-report {
		width: 370rpx;
		height: 375rpx;
		margin: 0;
	}
</style>
