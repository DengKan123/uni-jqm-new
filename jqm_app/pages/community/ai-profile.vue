<template>
	<view class="page">
		<!-- 整屏角色详情：与聊天页角色详情弹层同款，背景铺满图片 -->
		<view v-if="character" class="profile-sheet">
			<image class="profile-bg" :src="character.cover" mode="aspectFill"></image>
			<view class="profile-shade"></view>

			<!-- 顶部导航：白色返回 + 收藏 + 更多 -->
			<view class="profile-nav">
				<view class="profile-back" hover-class="hover-dim" @click="goBack">
					<view class="profile-back-arrow"></view>
				</view>
				<view class="profile-nav-actions">
					<view class="profile-collect" hover-class="hover-dim" @click="toggleCollect">
						<image class="profile-collect-icon" :src="character && character.collected ? '/static/icon/shoucang-active.svg' : '/static/icon/shoucang.svg'" mode="aspectFit"></image>
					</view>
					<view class="profile-more" hover-class="hover-dim" @click="onMore">
						<view class="profile-dot"></view>
						<view class="profile-dot"></view>
						<view class="profile-dot"></view>
					</view>
				</view>
			</view>

			<!-- 角色名固定展示，不参与内容滚动 -->
			<view class="profile-hero">
				<image class="hero-line" src="/static/community/name-left.svg" mode="aspectFit"></image>
				<text class="hero-name">{{ displayName }}</text>
				<image class="hero-line" src="/static/community/name-right.svg" mode="aspectFit"></image>
			</view>
			<!-- 分隔装饰固定展示，不参与内容滚动 -->
			<image class="hero-star" src="/static/community/split.svg" mode="aspectFit"></image>

			<!-- 立即聊天固定在底部，不随信息滚动 -->
			<view class="profile-footer">
				<view v-if="fromCard && !checkingCardOwned && !cardOwned" class="own-tip">尚未拥有该卡牌，仅可查看数字人基本信息</view>
				<view v-if="!fromCard || (cardOwned && !checkingCardOwned)" class="view-setting" hover-class="hover-dim" @click="goChat">
					<text class="view-setting-text">立即聊天</text>
					<text class="view-setting-arrow">›</text>
				</view>
				<image class="view-setting-split" src="/static/community/split_2.svg" mode="aspectFit"></image>
			</view>

			<scroll-view class="profile-body" scroll-y :show-scrollbar="false">
				<view class="info-row">
					<image class="info-icon" src="/static/community/icon_author.png" mode="aspectFit"></image>
					<text class="info-label">原创作者</text>
					<view class="info-divider"></view>
					<view class="info-value creator" @click="onCreatorTap">
						<image class="creator-avatar" :src="creatorAvatar" mode="aspectFill"></image>
						<text class="creator-name">{{ creatorName }}</text>
					</view>
				</view>
				<view class="info-row">
					<image class="info-icon" src="/static/community/icon_voice.png" mode="aspectFit"></image>
					<text class="info-label">角色音色</text>
					<view class="info-divider"></view>
					<text class="info-value">{{ character.voice || '暂无音色说明' }}</text>
				</view>
				<view class="info-row">
					<image class="info-icon" src="/static/community/icon_setting.png" mode="aspectFit"></image>
					<text class="info-label">设定</text>
					<view class="info-divider"></view>
					<text class="info-value clamp-4">{{ settingText }}</text>
				</view>
				<view class="info-row">
					<image class="info-icon" src="/static/community/icon_quote.png" mode="aspectFit"></image>
					<text class="info-label">开场白</text>
					<view class="info-divider"></view>
					<text class="info-value clamp-4">{{ character.opening || '暂无开场白' }}</text>
				</view>
			</scroll-view>
		</view>

		<view v-else class="loading">
			<text class="loading-text">{{ loading ? '加载中…' : '角色不存在' }}</text>
		</view>
	</view>
</template>

<script>
	import {
		getAiCharacter,
		collectAiCharacter
	} from '@/api/community.js'
	import { getGachaCardOwned } from '@/api/gacha.js'
	import { useUserStore } from '@/store/user.js'

	export default {
		data() {
			return {
				characterId: '',
				cardId: '',
				cardOwned: false,
				checkingCardOwned: false,
				bgImage: '',
				backUrl: '',
				character: null,
				loading: true
			}
		},
		computed: {
			fromCard() {
				return !!this.cardId
			},
			displayName() {
				const name = (this.character && this.character.name) || ''
				return name.replace(/[（(].*$/, '').trim() || name
			},
			creatorName() {
				return (this.character && this.character.creator && this.character.creator.name) || '官方'
			},
			creatorAvatar() {
				const creator = this.character && this.character.creator
				return (creator && creator.avatar) || '/static/icon/avatar.png'
			},
			settingText() {
				if (!this.character) return ''
				return this.character.setting || this.character.intro || ''
			}
		},
		onLoad(options = {}) {
			this.characterId = String(options.id || options.characterId || '')
			this.cardId = String(options.cardId || '')
			try {
				this.bgImage = decodeURIComponent(String(options.bg || ''))
			} catch (e) {
				this.bgImage = String(options.bg || '')
			}
			try {
				this.backUrl = decodeURIComponent(String(options.back || ''))
			} catch (e) {
				this.backUrl = String(options.back || '')
			}
			if (this.cardId) this.checkCardOwned()
			if (!this.characterId) {
				uni.showToast({
					title: '缺少角色 ID',
					icon: 'none'
				})
				this.loading = false
				return
			}
			this.loadCharacter()
		},
		methods: {
			loadCharacter() {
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
			async checkCardOwned() {
				this.checkingCardOwned = true
				try {
					if (!useUserStore().isLogin) {
						this.cardOwned = false
						return
					}
					this.cardOwned = !!(await getGachaCardOwned(this.cardId))
				} catch (e) {
					this.cardOwned = false
				} finally {
					this.checkingCardOwned = false
				}
			},
			goChat() {
				if (!this.characterId) return
				if (this.fromCard && !this.cardOwned) {
					uni.showToast({ title: '尚未拥有该卡牌，仅可查看数字人基本信息', icon: 'none' })
					return
				}
				const bg = this.bgImage ? '&bg=' + encodeURIComponent(this.bgImage) : ''
				const back = this.backUrl ? '&back=' + encodeURIComponent(this.backUrl) : ''
				uni.redirectTo({
					url: '/pages/community/ai-chat?id=' + this.characterId + bg + back
				})
			},
			async toggleCollect() {
				if (!this.character) return
				if (!useUserStore().isLogin) {
					uni.redirectTo({ url: '/pages/login/login' })
					return
				}
				const collected = !this.character.collected
				this.character.collected = collected
				try {
					const res = await collectAiCharacter({ id: this.characterId, collected })
					if (res) this.character.collected = res.collected
					uni.showToast({ title: collected ? '已收藏' : '已取消收藏', icon: 'none' })
				} catch (e) {
					this.character.collected = !collected
				}
			},
			onCreatorTap() {
				const creator = this.character && this.character.creator
				if (!creator || !creator.id) return
				uni.navigateTo({
					url: '/pages/community/author-home?id=' + creator.id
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
				if (this.backUrl) {
					uni.redirectTo({ url: this.backUrl })
					return
				}
				// navigateTo 已被覆写为 redirectTo（页面栈长度为 1），
				// 统一走 uni.navigateBack：栈>1 原生返回，栈=1 由 main.js 兜底回跳转来源页（lastNavFromUrl）
				uni.navigateBack({
					delta: 1
				})
			}
		}
	}
</script>

<style scoped>
	.page {
		position: relative;
		width: 100%;
		height: 100vh;
		background: #0a0e15;
		overflow: hidden;
		box-sizing: border-box;
	}

	/* ---------- 角色详情：与聊天页角色详情弹层同款 ---------- */
	.profile-sheet {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		background: #0a0e15;
		overflow: hidden;
		animation: profile-sheet-in 0.28s ease-out;
	}

	@keyframes profile-sheet-in {
		from {
			opacity: 0;
			transform: translateY(60rpx);
		}

		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	.profile-bg {
		position: absolute;
		left: 0;
		top: 0;
		width: 100%;
		height: 100%;
		z-index: 0;
	}

	/* 遮罩与聊天页背景同款：上下压暗、中部透出图片 */
	.profile-shade {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		z-index: 1;
		background: linear-gradient(180deg,
				rgba(0, 0, 0, 0.42) 0%,
				rgba(0, 0, 0, 0.2) 12%,
				rgba(0, 0, 0, 0.3) 30%,
				rgba(5, 5, 7, 0.42) 42%,
				rgba(5, 5, 7, 0.52) 55%,
				rgba(5, 5, 7, 0.62) 70%,
				rgba(5, 5, 7, 0.72) 100%);
	}

	.profile-nav {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		z-index: 3;
		height: calc(var(--status-bar-height, 0px) + 96rpx);
		padding: var(--status-bar-height, 0) 32rpx 0;
		box-sizing: border-box;
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.profile-back {
		width: 60rpx;
		height: 60rpx;
		display: flex;
		align-items: center;
	}

	.profile-back-arrow {
		width: 20rpx;
		height: 20rpx;
		border-left: 3rpx solid rgba(255, 255, 255, 0.86);
		border-bottom: 3rpx solid rgba(255, 255, 255, 0.86);
		transform: rotate(45deg);
	}

	.profile-nav-actions {
		display: flex;
		align-items: center;
		gap: 12rpx;
	}

	.profile-collect {
		width: 60rpx;
		height: 60rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.profile-collect-icon {
		width: 40rpx;
		height: 40rpx;
	}

	.profile-more {
		display: flex;
		align-items: center;
		height: 60rpx;
	}

	.profile-dot {
		width: 7rpx;
		height: 7rpx;
		margin: 0 3rpx;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.8);
	}

	.profile-body {
		position: absolute;
		left: 0;
		right: 0;
		/* 顶部让出固定角色名 + 分隔装饰的高度，底部让出固定立即聊天的高度 */
		top: calc(44vh + 170rpx);
		bottom: calc(200rpx + env(safe-area-inset-bottom));
		z-index: 2;
		box-sizing: border-box;
		padding: 0 40rpx;
	}

	/* 立即聊天固定在底部，不随信息滚动 */
	.profile-footer {
		position: absolute;
		left: 0;
		right: 0;
		bottom: calc(80rpx + env(safe-area-inset-bottom));
		z-index: 3;
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.profile-hero {
		position: absolute;
		left: 0;
		right: 0;
		top: 44vh;
		z-index: 3;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	/* 分隔装饰与名字一起固定，不随信息滚动 */
	.hero-star {
		position: absolute;
		left: 50%;
		top: calc(44vh + 80rpx);
		z-index: 3;
		width: 634rpx;
		height: 62rpx;
		margin-left: -317rpx;
		opacity: 0.9;
	}

	.hero-line {
		width: 68rpx;
		height: 2rpx;
		flex-shrink: 0;
	}

	.hero-name {
		margin: 0 24rpx;
		font-size: 52rpx;
		line-height: 1.1;
		font-weight: 500;
		letter-spacing: 6rpx;
		color: #f5f8ff;
	}

	.info-row {
		display: flex;
		align-items: flex-start;
		margin-top: 26rpx;
	}

	.info-icon {
		width: 28rpx;
		height: 30rpx;
		margin-top: 8rpx;
		opacity: 0.92;
	}

	.info-label {
		width: 148rpx;
		margin-left: 14rpx;
		font-size: 24rpx;
		line-height: 40rpx;
		color: rgba(255, 255, 255, 0.72);
	}

	.info-divider {
		width: 1px;
		height: 30rpx;
		margin: 5rpx 22rpx 0 0;
		background: rgba(255, 255, 255, 0.28);
	}

	.info-value {
		flex: 1;
		font-size: 24rpx;
		line-height: 40rpx;
		color: rgba(255, 255, 255, 0.94);
		word-break: break-all;
	}

	.creator {
		color: #ffffff;
		display: flex;
		align-items: center;
	}

	.creator-avatar {
		flex-shrink: 0;
		width: 44rpx;
		height: 44rpx;
		border-radius: 50%;
		margin-right: 12rpx;
		background: rgba(255, 255, 255, 0.15);
	}

	.creator-name {
		min-width: 0;
	}

	.clamp-4 {
		display: -webkit-box;
		overflow: hidden;
		-webkit-line-clamp: 4;
		-webkit-box-orient: vertical;
		max-height: 160rpx;
	}

	.own-tip {
		padding: 0 40rpx 12rpx;
		text-align: center;
		font-size: 22rpx;
		letter-spacing: 1rpx;
		color: rgba(255, 255, 255, 0.55);
	}

	.view-setting {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 16rpx 0 0;
	}

	.view-setting-text {
		font-size: 24rpx;
		letter-spacing: 2rpx;
		color: rgba(255, 255, 255, 0.92);
	}

	.view-setting-arrow {
		margin-left: 10rpx;
		font-size: 30rpx;
		line-height: 30rpx;
		color: rgba(255, 255, 255, 0.8);
	}

	.view-setting-split {
		display: block;
		width: 192rpx;
		height: 2rpx;
		margin: 0 auto;
	}

	.loading {
		display: flex;
		align-items: center;
		justify-content: center;
		height: 100vh;
	}

	.loading-text {
		font-size: 26rpx;
		color: rgba(255, 255, 255, 0.6);
	}

	.hover-dim {
		opacity: 0.7;
	}
</style>
