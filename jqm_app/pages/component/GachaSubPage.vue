<template>
	<view class="gacha-sub-page">
		<view class="status-bar"></view>
		<view class="nav">
			<view class="back" @click="$emit('back')">‹</view>
			<view class="title-wrap">
				<text class="title">{{ title }}</text>
				<text class="subtitle">{{ subtitle }}</text>
				<image class="sparkle" src="/static/sc-mh-sb/gacha-sparkle.png" mode="aspectFit" />
			</view>
			<view class="space"></view>
		</view>
		<view class="frame-body">
			<image class="glass-top" src="/static/sc-mh-sb/gacha-glass-top.png" mode="widthFix" />
			<view class="content"><slot /></view>
			<image class="base" src="/static/sc-mh-sb/gacha-base.png" mode="widthFix" />
		</view>
	</view>
</template>

<script>
	export default {
		name: 'GachaSubPage',
		props: {
			title: { type: String, default: '' },
			subtitle: { type: String, default: '' }
		},
		emits: ['back']
	}
</script>

<style scoped>
	.gacha-sub-page { min-height: 100vh; background: #efedf0; padding-bottom: 30rpx; box-sizing: border-box; }
	.status-bar { height: var(--status-bar-height, 0px); }
	.nav { height: 96rpx; display: flex; align-items: center; padding: 0 24rpx; }
	.back { width: 60rpx; font-size: 56rpx; color: #171719; line-height: 1; }
	.title-wrap { flex: 1; position: relative; text-align: center; }
	.title { display: block; font-size: 36rpx; font-weight: 800; color: #171719; letter-spacing: 2rpx; }
	.subtitle { display: block; margin-top: 4rpx; font-size: 14rpx; color: #8e8a92; letter-spacing: 3rpx; }
	.sparkle { position: absolute; top: -4rpx; left: calc(50% + 96rpx); width: 30rpx; height: 30rpx; }
	.space { width: 60rpx; }
	.frame-body { position: relative; margin: 0 12rpx; }
	.glass-top { position: absolute; top: -12rpx; left: 0; width: 100%; z-index: 0; pointer-events: none; }
	.content { position: relative; z-index: 1; padding: 180rpx 18rpx 30rpx; box-sizing: border-box; }
	.base { display: block; position: relative; z-index: 1; width: 94%; margin: -20rpx auto 0; }
</style>
