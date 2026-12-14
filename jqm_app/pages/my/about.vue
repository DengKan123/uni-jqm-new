<template>
	<view class="page">
		<!-- 固定顶部导航 -->
		<page-nav title="关于Rikalm" bg="#f5f5f7" />

		<!-- 应用信息 -->
		<view class="app-info">
			<image class="app-logo" src="/static/logo.png" mode="aspectFill" />
			<text class="app-name">Rikalm</text>
			<text class="app-version">版本 {{ version }}</text>
		</view>

		<!-- 菜单卡片 -->
		<view class="group">
			<view class="cell" hover-class="cell-hover" @click="onCheckUpdate">
				<text class="cell-txt">检查更新</text>
				<view class="cell-right">
					<text class="cell-tip">已是最新版本</text>
					<text class="cell-arrow">›</text>
				</view>
			</view>
			<view class="cell" hover-class="cell-hover" @click="onAgreement('用户服务协议')">
				<text class="cell-txt">用户服务协议</text>
				<text class="cell-arrow">›</text>
			</view>
			<view class="cell" hover-class="cell-hover" @click="onAgreement('隐私政策')">
				<text class="cell-txt">隐私政策</text>
				<text class="cell-arrow">›</text>
			</view>
			<view class="cell" hover-class="cell-hover" @click="onAgreement('社区自律公约')">
				<text class="cell-txt">社区自律公约</text>
				<text class="cell-arrow">›</text>
			</view>
		</view>
	</view>
</template>

<script>
	import pageNav from '@/pages/component/page-nav.vue'

	export default {
		components: {
			pageNav
		},
		data() {
			return {
				version: 'v1.0'
			}
		},
		onLoad() {
			this.loadVersion()
		},
		methods: {
			// App端读取安装包版本号，其他端使用默认值
			loadVersion() {
				// #ifdef APP-PLUS
				plus.runtime.getProperty(plus.runtime.appid, (info) => {
					if (info && info.version) {
						this.version = 'v' + info.version
					}
				})
				// #endif
			},
			onCheckUpdate() {
				uni.showToast({
					title: '已是最新版本',
					icon: 'none'
				})
			},
			onAgreement(name) {
				uni.showToast({
					title: name + '（暂未开放）',
					icon: 'none'
				})
			}
		}
	}
</script>

<style>
	page {
		background-color: #f5f5f7;
	}
</style>

<style scoped>
	.page {
		position: relative;
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		background-color: #f5f5f7;
		color: #0b0b0c;
		font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue',
			'Microsoft YaHei', sans-serif;
	}

	/* 应用信息 */
	.app-info {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 80rpx 0 96rpx;
	}

	.app-logo {
		width: 160rpx;
		height: 160rpx;
		border-radius: 36rpx;
		box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.08);
	}

	.app-name {
		margin-top: 36rpx;
		font-size: 36rpx;
		font-weight: 700;
		color: #0b0b0c;
	}

	.app-version {
		margin-top: 16rpx;
		font-size: 26rpx;
		color: #9a9aa0;
	}

	/* 菜单卡片 */
	.group {
		background-color: #ffffff;
		border-radius: 24rpx;
		margin: 0 24rpx;
		padding: 0 32rpx;
	}

	.cell {
		height: 124rpx;
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
		border-bottom: 1rpx solid #f0f0f2;
	}

	.cell:last-child {
		border-bottom: none;
	}

	.cell-hover {
		background-color: #fafafa;
	}

	.cell-txt {
		font-size: 28rpx;
		color: #0b0b0c;
	}

	.cell-right {
		display: flex;
		flex-direction: row;
		align-items: center;
	}

	.cell-tip {
		font-size: 26rpx;
		color: #b9b9be;
	}

	.cell-arrow {
		margin-left: 12rpx;
		font-size: 32rpx;
		line-height: 1;
		color: #c9c9cf;
	}
</style>
