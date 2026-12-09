<template>
	<view class="page">
		<view v-if="character" class="cover-wrap">
			<image class="cover" :src="character.cover" mode="aspectFill"></image>
			<view class="cover-shade"></view>
			<view class="cover-top-shade"></view>
			<text class="cover-mark">{{ character.watermark || '内容由 AI 生成' }}</text>
		</view>

		<!-- 顶部导航 -->
		<view class="nav">
			<view class="back" hover-class="hover-dim" @click="goBack">
				<view class="back-arrow"></view>
			</view>
			<view class="more" hover-class="hover-dim" @click="onMore">
				<view class="dot"></view>
				<view class="dot"></view>
				<view class="dot"></view>
			</view>
		</view>

		<template v-if="character">
			<view class="creator">
				<text class="creator-label">原创作者：</text>
				<image class="creator-avatar" :src="character.creator.avatar" mode="aspectFill"
					@click="onCreatorTap"></image>
				<text class="creator-name">{{ character.creator.name }}</text>
				<text class="creator-arrow">›</text>
			</view>

			<view class="sections">
				<view class="section">
					<text class="section-label">角色名</text>
					<text class="section-name">{{ character.name }}</text>
				</view>

				<view class="section">
					<text class="section-label">简介</text>
					<text class="section-value">{{ character.intro }}</text>
				</view>

				<view class="section">
					<text class="section-label">角色音色</text>
					<text class="section-value">{{ character.voice }}</text>
				</view>

				<view class="section">
					<text class="section-label">设定</text>
					<text class="section-value">{{ character.setting }}</text>
				</view>

				<view class="section">
					<text class="section-label">开场白</text>
					<text class="section-value">{{ character.opening }}</text>
				</view>

				<view class="tags">
					<view v-for="tag in character.tags" :key="tag" class="tag">
						<text class="tag-text">{{ tag }}</text>
					</view>
				</view>
			</view>
		</template>

		<view v-else class="loading">
			<text class="loading-text">{{ loading ? '加载中…' : '角色不存在' }}</text>
		</view>
	</view>
</template>

<script>
	import {
		getAiCharacter
	} from '@/api/community.js'

	export default {
		data() {
			return {
				characterId: '',
				character: null,
				loading: true
			}
		},
		onLoad(options = {}) {
			this.characterId = String(options.id || options.characterId || '')
			if (!this.characterId) {
				uni.showToast({
					title: '缺少角色 ID',
					icon: 'none'
				})
				this.loading = false
				return
			}
			getAiCharacter({
				id: this.characterId
			}).then(res => {
				this.character = res
			}).catch(err => {
				uni.showToast({
					title: (err && err.message) || '角色加载失败',
					icon: 'none'
				})
			}).then(() => {
				this.loading = false
			})
		},
		methods: {
			onCreatorTap() {
				uni.showToast({
					title: '作者主页开发中',
					icon: 'none'
				})
			},
			onMore() {
				uni.showActionSheet({
					itemList: ['分享角色', '举报'],
					success: () => {
						uni.showToast({
							title: '功能开发中',
							icon: 'none'
						})
					}
				})
			},
			goBack() {
				const pages = getCurrentPages()
				if (pages && pages.length > 1) {
					uni.navigateBack({
						delta: 1
					})
					return
				}
				uni.reLaunch({
					url: '/pages/community/community'
				})
			}
		}
	}
</script>

<style scoped>
	.page {
		position: relative;
		min-height: 100vh;
		padding-bottom: calc(80rpx + env(safe-area-inset-bottom));
		background: #0a0a0c;
		box-sizing: border-box;
	}

	.cover-wrap {
		position: relative;
		width: 100%;
		height: 1120rpx;
		background: #101014;
		overflow: hidden;
	}

	.cover {
		width: 100%;
		height: 100%;
	}

	.cover-shade {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		background: linear-gradient(180deg, rgba(0, 0, 0, 0) 45%, rgba(10, 10, 12, 0.55) 74%, #0a0a0c 100%);
	}

	.cover-top-shade {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		height: 260rpx;
		background: linear-gradient(180deg, rgba(0, 0, 0, 0.5) 0%, rgba(0, 0, 0, 0) 100%);
	}

	.cover-mark {
		position: absolute;
		right: 32rpx;
		bottom: 48rpx;
		font-size: 18rpx;
		letter-spacing: 1rpx;
		color: rgba(255, 255, 255, 0.32);
	}

	/* ---------- 导航 ---------- */
	.nav {
		position: fixed;
		left: 0;
		right: 0;
		top: 0;
		z-index: 20;
		display: flex;
		align-items: center;
		justify-content: space-between;
		height: calc(var(--status-bar-height, 0px) + 96rpx);
		padding: 0 28rpx;
		padding-top: var(--status-bar-height, 0);
		box-sizing: border-box;
		background: linear-gradient(180deg, rgba(0, 0, 0, 0.42) 0%, rgba(0, 0, 0, 0) 100%);
	}

	.back {
		width: 56rpx;
		height: 56rpx;
		display: flex;
		align-items: center;
	}

	.back-arrow {
		width: 22rpx;
		height: 22rpx;
		border-left: 4rpx solid #ffffff;
		border-bottom: 4rpx solid #ffffff;
		border-radius: 2rpx;
		transform: rotate(45deg);
	}

	.more {
		width: 56rpx;
		height: 56rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.dot {
		width: 8rpx;
		height: 8rpx;
		margin: 0 3rpx;
		border-radius: 50%;
		background: #ffffff;
	}

	/* ---------- 作者 ---------- */
	.creator {
		display: flex;
		align-items: center;
		padding: 0 40rpx;
		margin-top: -6rpx;
	}

	.creator-label {
		font-size: 22rpx;
		color: rgba(255, 255, 255, 0.45);
	}

	.creator-avatar {
		width: 42rpx;
		height: 42rpx;
		margin-left: 4rpx;
		border-radius: 50%;
		background: #26262b;
	}

	.creator-name {
		margin-left: 12rpx;
		font-size: 24rpx;
		color: #e9e9ec;
	}

	.creator-arrow {
		margin-left: 10rpx;
		font-size: 26rpx;
		color: rgba(255, 255, 255, 0.35);
	}

	/* ---------- 内容 ---------- */
	.sections {
		padding: 8rpx 40rpx 0;
	}

	.section {
		margin-top: 40rpx;
	}

	.section-label {
		display: block;
		font-size: 22rpx;
		line-height: 1.6;
		color: rgba(255, 255, 255, 0.4);
		letter-spacing: 1rpx;
	}

	.section-name {
		display: block;
		margin-top: 12rpx;
		font-size: 40rpx;
		font-weight: 600;
		color: #ffffff;
		letter-spacing: 1rpx;
	}

	.section-value {
		display: block;
		margin-top: 14rpx;
		font-size: 28rpx;
		line-height: 1.9;
		color: rgba(255, 255, 255, 0.84);
		white-space: pre-wrap;
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		margin-top: 44rpx;
	}

	.tag {
		height: 52rpx;
		margin: 0 16rpx 16rpx 0;
		padding: 0 20rpx;
		border-radius: 10rpx;
		background: rgba(255, 255, 255, 0.08);
		display: flex;
		align-items: center;
	}

	.tag-text {
		font-size: 22rpx;
		color: rgba(255, 255, 255, 0.6);
	}

	/* ---------- 加载 ---------- */
	.loading {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.loading-text {
		font-size: 24rpx;
		color: rgba(255, 255, 255, 0.5);
	}

	.hover-dim {
		opacity: 0.6;
	}
</style>
