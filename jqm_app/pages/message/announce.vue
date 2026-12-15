<template>
	<view class="page">
		<view class="status-bar" :style="{ height: statusBarHeight + 'px', background: '#ffffff' }"></view>

		<!-- 顶部导航 -->
		<view class="nav">
			<view class="nav-back" @click="onBack">
				<image class="nav-back-ico" :src="toSrc(SVG_BACK)" mode="aspectFit" />
			</view>
			<text class="nav-title">官方公告</text>
			<view class="nav-right"></view>
		</view>

		<!-- 公告正文卡片 -->
		<view class="card">
			<view class="card-head">
				<view class="tag">
					<text class="tag-txt">版本更新</text>
				</view>
				<text class="date">2026年12月08日</text>
			</view>
			<text class="title">RORO v3.2.0 正式上线：和好友一起听歌聊天</text>
			<text class="intro">感谢每一位创作者与听友的支持，本次更新围绕实时社交与佩戴体验带来了三项核心升级：</text>

			<view class="feature" v-for="item in features" :key="item.title" :style="{ background: item.bg }">
				<view class="feature-icon-wrap" :style="{ background: item.iconBg }">
					<image class="feature-icon" :src="toSrc(item.icon)" mode="aspectFit" />
				</view>
				<view class="feature-info">
					<text class="feature-title">{{ item.title }}</text>
					<text class="feature-desc">{{ item.desc }}</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import { backOrFallback } from '@/common/nav-back.js'

	const toSrc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

	const SVG_BACK =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M19 12H5'/><path d='M12 19l-7-7 7-7'/></svg>"

	const ICON_HEADPHONE =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#fbe956' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M4 14v-3a8 8 0 0 1 16 0v3'/><rect x='3' y='14' width='4' height='6' rx='1.5'/><rect x='17' y='14' width='4' height='6' rx='1.5'/></svg>"

	const ICON_WATCH =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#2b6de5' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><circle cx='12' cy='12' r='5.5'/><path d='M12 9.5V12l1.8 1.2'/><path d='M9 4.2L9.5 2h5l.5 2.2'/><path d='M9 19.8L9.5 22h5l.5-2.2'/></svg>"

	const ICON_SEARCH =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='1.8' stroke-linecap='round'><circle cx='11' cy='11' r='7'/><path d='M21 21l-4.3-4.3'/></svg>"

	export default {
		data() {
			return {
				SVG_BACK,
				statusBarHeight: 0,
				features: [{
						title: '聊天内发起一起听歌',
						desc: '好友对话框支持直接分享歌单卡片，一键进入毫秒级同步听歌房。',
						bg: '#f5f6f8',
						iconBg: '#111111',
						icon: ICON_HEADPHONE
					},
					{
						title: 'Vora 手表消息震动协同',
						desc: '可在聊天设置中按联系人开启手表端独立提醒，不错过重要私信。',
						bg: '#eef4fd',
						iconBg: '#ddeafc',
						icon: ICON_WATCH
					},
					{
						title: '全局搜索联系人与记录',
						desc: '支持按关键词快速定位历史聊天片段与好友备注，查找更高效。',
						bg: '#f5f6f8',
						iconBg: '#ffffff',
						icon: ICON_SEARCH
					}
				]
			}
		},
		onLoad() {
			try {
				const info = uni.getSystemInfoSync()
				this.statusBarHeight = Number(info.statusBarHeight || 0)
			} catch (e) {}
		},
		methods: {
			toSrc,
			onBack() {
				backOrFallback('/pages/message/message')
			}
		}
	}
</script>

<style scoped>
	page {
		background: #ffffff;
	}

	.page {
		width: 100%;
		min-height: 100vh;
		background: #ffffff;
		box-sizing: border-box;
	}

	/* 顶部导航 */
	.nav {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 12rpx 32rpx;
		background: #ffffff;
	}

	.nav-back {
		width: 64rpx;
		height: 64rpx;
		display: flex;
		align-items: center;
	}

	.nav-back-ico {
		width: 44rpx;
		height: 44rpx;
	}

	.nav-title {
		font-size: 34rpx;
		font-weight: 600;
		color: #111;
	}

	.nav-right {
		width: 64rpx;
		height: 64rpx;
	}

	/* 公告卡片 */
	.card {
		background: #ffffff;
		border-radius: 32rpx;
		margin: 12rpx 24rpx 24rpx;
		padding: 36rpx 32rpx;
		box-shadow: 0 8rpx 32rpx rgba(17, 17, 17, 0.06);
	}

	.card-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.tag {
		height: 52rpx;
		padding: 0 24rpx;
		border-radius: 12rpx;
		background: #fbe956;
		display: flex;
		align-items: center;
	}

	.tag-txt {
		font-size: 24rpx;
		color: #111;
		font-weight: 500;
	}

	.date {
		font-size: 26rpx;
		color: #9a9a9a;
	}

	.title {
		display: block;
		margin-top: 28rpx;
		font-size: 40rpx;
		font-weight: 700;
		color: #111;
		line-height: 1.4;
	}

	.intro {
		display: block;
		margin-top: 20rpx;
		font-size: 28rpx;
		color: #666;
		line-height: 1.7;
	}

	/* 特性条目 */
	.feature {
		display: flex;
		align-items: flex-start;
		gap: 24rpx;
		border-radius: 24rpx;
		padding: 30rpx;
		margin-top: 24rpx;
	}

	.feature-icon-wrap {
		width: 88rpx;
		height: 88rpx;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.feature-icon {
		width: 44rpx;
		height: 44rpx;
	}

	.feature-info {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 10rpx;
	}

	.feature-title {
		font-size: 30rpx;
		font-weight: 600;
		color: #111;
	}

	.feature-desc {
		font-size: 26rpx;
		color: #9a9a9a;
		line-height: 1.6;
	}
</style>
