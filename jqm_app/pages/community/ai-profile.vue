<template>
	<view class="page" :style="{ backgroundColor: themeColor }">
		<!-- 顶部角色封面：使用当前点击角色的 cover -->
		<view class="cover-wrap" :style="{ backgroundColor: themeColor }">
			<view v-if="character" class="cover-mask">
				<image class="cover" :src="character.cover" mode="top"></image>
			</view>
			<view class="cover-shade" :style="coverShadeStyle"></view>
		</view>

		<!-- 顶部导航 -->
		<view class="nav">
			<view class="nav-left" hover-class="hover-dim" @click="goBack">
				<view class="back-arrow"></view>
				<text class="nav-title">角色介绍</text>
			</view>
			<view class="nav-actions">
				<view class="nav-collect" hover-class="hover-dim" @click="toggleCollect">
					<image class="collect-icon" :src="character && character.collected ? '/static/icon/shoucang-active.svg' : '/static/icon/shoucang.svg'" mode="aspectFit"></image>
				</view>
				<view class="more" hover-class="hover-dim" @click="onMore">
					<view class="dot"></view>
					<view class="dot"></view>
					<view class="dot"></view>
				</view>
			</view>
		</view>

		<view v-if="character" class="content" :style="panelStyle">
			<view class="hero">
				<view class="hero-line"></view>
				<text class="hero-name">{{ displayName }}</text>
				<view class="hero-line"></view>
			</view>
			<image class="hero-star" src="/static/community/profile_star_divider.png" mode="scaleToFill"></image>

			<view class="info-list">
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
			</view>

			<view v-if="fromCard && !checkingCardOwned && !cardOwned" class="own-tip">尚未拥有该卡牌，仅可查看数字人基本信息</view>
			<view v-if="!fromCard || (cardOwned && !checkingCardOwned)" class="view-setting" hover-class="hover-dim" @click="goChat">
				<text class="view-setting-text">立即聊天</text>
				<text class="view-setting-arrow">›</text>
			</view>
		</view>

		<view v-else class="loading">
			<text class="loading-text">{{ loading ? '加载中…' : '角色不存在' }}</text>
		</view>

		<!-- 离屏画布：从封面提取主色调 -->
		<canvas canvas-id="themeCanvas" class="theme-canvas" :style="{ width: canvasSize + 'px', height: canvasSize + 'px' }"></canvas>

		<!-- 设定弹层 -->
		<view v-if="settingVisible" class="modal-mask" @click="closeSetting">
			<view class="modal" :style="modalStyle" @click.stop>
				<image class="modal-header" src="/static/community/profile_setting_header.png" mode="scaleToFill"></image>
				<view class="modal-header-tint" :style="modalTintStyle"></view>
				<view class="modal-header-fade" :style="modalFadeStyle"></view>
				<view class="modal-close" hover-class="hover-dim" @click="closeSetting">
					<text class="modal-close-text">×</text>
				</view>
				<view class="modal-body">
					<text class="modal-text">{{ settingText }}</text>
				</view>
			</view>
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

	const DEFAULT_THEME = '#667F9F'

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
				loading: true,
				settingVisible: false,
				themeColor: DEFAULT_THEME,
				canvasSize: 32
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
			},
			panelStyle() {
				const color = this.themeColor
				return {
					background: `linear-gradient(180deg, ${this.hexToRgba(color, 0)} 0rpx, ${this.hexToRgba(color, 0.55)} 60rpx, ${this.hexToRgba(color, 0.92)} 140rpx, ${this.hexToRgba(color, 1)} 200rpx, ${this.hexToRgba(color, 1)} 100%)`
				}
			},
			coverShadeStyle() {
				const color = this.themeColor
				return {
					background: `linear-gradient(180deg, rgba(4, 8, 14, 0.28) 0%, rgba(4, 8, 14, 0) 42%, ${this.hexToRgba(color, 0.96)} 100%)`
				}
			},
			modalStyle() {
				const color = this.themeColor
				return {
					background: `linear-gradient(180deg, ${this.hexToRgba(color, 0.72)} 0%, rgba(12, 20, 34, 0.96) 38%, rgba(10, 16, 28, 0.99) 100%)`
				}
			},
			modalTintStyle() {
				const color = this.themeColor
				return {
					background: `linear-gradient(180deg, ${this.hexToRgba(color, 0.30)} 0%, ${this.hexToRgba(color, 0.12)} 70%, rgba(14, 21, 34, 0) 100%)`
				}
			},
			modalFadeStyle() {
				const color = this.themeColor
				return {
					background: `linear-gradient(180deg, rgba(12, 20, 34, 0) 0%, rgba(12, 20, 34, 0.92) 100%)`
				}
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
					this.themeColor = DEFAULT_THEME
					this.$nextTick(() => {
						this.extractThemeColor(res && res.cover)
					})
				}).catch(err => {
					uni.showToast({
						title: (err && err.message) || '角色加载失败',
						icon: 'none'
					})
				}).then(() => {
					this.loading = false
				})
			},
			extractThemeColor(src) {
				if (!src) return
				uni.getImageInfo({
					src,
					success: info => {
						this.drawThemeCanvas(info.path || src)
					},
					fail: () => {}
				})
			},
			drawThemeCanvas(path) {
				const size = this.canvasSize
				const ctx = uni.createCanvasContext('themeCanvas', this)
				ctx.clearRect(0, 0, size, size)
				ctx.drawImage(path, 0, 0, size, size)
				ctx.draw(false, () => {
					setTimeout(() => {
						uni.canvasGetImageData({
							canvasId: 'themeCanvas',
							x: 0,
							y: 0,
							width: size,
							height: size,
							success: res => {
								const color = this.pickThemeColor(res.data)
								if (color) this.themeColor = color
							},
							fail: () => {}
						}, this)
					}, 60)
				})
			},
			pickThemeColor(data) {
				if (!data || !data.length) return ''
				const size = this.canvasSize
				const analyze = borderOnly => {
					const buckets = new Map()
					let fallbackR = 0
					let fallbackG = 0
					let fallbackB = 0
					let fallbackCount = 0
					for (let i = 0; i < data.length; i += 4) {
						const index = i / 4
						const x = index % size
						const y = Math.floor(index / size)
						if (borderOnly && !(x < 6 || x >= size - 6 || y < 6 || y >= size - 6)) {
							continue
						}
						const alpha = data[i + 3]
						if (alpha < 200) continue
						const r = data[i]
						const g = data[i + 1]
						const b = data[i + 2]
						const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b
						if (luminance < 50 || luminance > 240) continue
						fallbackR += r
						fallbackG += g
						fallbackB += b
						fallbackCount += 1

						const key = (r >> 4) + ',' + (g >> 4) + ',' + (b >> 4)
						let bucket = buckets.get(key)
						if (!bucket) {
							bucket = {
								r: 0,
								g: 0,
								b: 0,
								count: 0
							}
							buckets.set(key, bucket)
						}
						bucket.r += r
						bucket.g += g
						bucket.b += b
						bucket.count += 1
					}

					let best = null
					let bestScore = 0
					buckets.forEach(bucket => {
						const r = bucket.r / bucket.count
						const g = bucket.g / bucket.count
						const b = bucket.b / bucket.count
						const max = Math.max(r, g, b)
						const min = Math.min(r, g, b)
						const saturation = max === 0 ? 0 : (max - min) / max
						const score = bucket.count * (1 + saturation * 1.8)
						if (score > bestScore) {
							bestScore = score
							best = {
								r,
								g,
								b
							}
						}
					})

					if (!best && fallbackCount > 0) {
						best = {
							r: fallbackR / fallbackCount,
							g: fallbackG / fallbackCount,
							b: fallbackB / fallbackCount
						}
					}
					return best
				}

				// 先看封面四周的环境色，避免把人物肤色、白色头发当成主色
				let color = analyze(true)
				if (!color) color = analyze(false)
				if (!color) return ''

				const hsl = this.rgbToHsl(color.r, color.g, color.b)
				const saturation = Math.min(0.48, Math.max(0.14, hsl[1] * 1.12))
				const lightness = Math.min(0.62, Math.max(0.30, hsl[2] + 0.08))
				return this.hslToHex(hsl[0], saturation, lightness)
			},
			rgbToHsl(r, g, b) {
				r /= 255
				g /= 255
				b /= 255
				const max = Math.max(r, g, b)
				const min = Math.min(r, g, b)
				let h = 0
				let s = 0
				const l = (max + min) / 2
				if (max !== min) {
					const d = max - min
					s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
					switch (max) {
						case r:
							h = (g - b) / d + (g < b ? 6 : 0)
							break
						case g:
							h = (b - r) / d + 2
							break
						default:
							h = (r - g) / d + 4
							break
					}
					h /= 6
				}
				return [h, s, l]
			},
			hslToHex(h, s, l) {
				const hue2rgb = (p, q, t) => {
					if (t < 0) t += 1
					if (t > 1) t -= 1
					if (t < 1 / 6) return p + (q - p) * 6 * t
					if (t < 1 / 2) return q
					if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
					return p
				}
				let r
				let g
				let b
				if (s === 0) {
					r = g = b = l
				} else {
					const q = l < 0.5 ? l * (1 + s) : l + s - l * s
					const p = 2 * l - q
					r = hue2rgb(p, q, h + 1 / 3)
					g = hue2rgb(p, q, h)
					b = hue2rgb(p, q, h - 1 / 3)
				}
				const toHex = value => {
					const hex = Math.round(value * 255).toString(16)
					return hex.length === 1 ? '0' + hex : hex
				}
				return '#' + toHex(r) + toHex(g) + toHex(b)
			},
			hexToRgba(hex, alpha) {
				let value = String(hex || '').replace('#', '')
				if (value.length === 3) {
					value = value.split('').map(item => item + item).join('')
				}
				if (!/^[0-9A-Fa-f]{6}$/.test(value)) {
					value = DEFAULT_THEME.replace('#', '')
				}
				const number = parseInt(value, 16)
				return `rgba(${(number >> 16) & 255}, ${(number >> 8) & 255}, ${number & 255}, ${alpha})`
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
			openSetting() {
				if (!this.settingText) {
					uni.showToast({
						title: '暂无角色设定',
						icon: 'none'
					})
					return
				}
				this.settingVisible = true
			},
			closeSetting() {
				this.settingVisible = false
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
		background: #0a0e15;
		box-sizing: border-box;
		overflow-x: hidden;
	}

	/* 封面 */
	.cover-wrap {
		position: relative;
		width: 100%;
		height: 58vh;
		min-height: 760rpx;
		background: #101722;
		overflow: hidden;
	}

	.cover {
		width: 100%;
		height: 100%;
		background-color: #101722;
	}

	.cover-mask {
		width: 100%;
		height: 100%;
		-webkit-mask-image: linear-gradient(180deg, #000 0%, #000 58%, transparent 100%);
		mask-image: linear-gradient(180deg, #000 0%, #000 58%, transparent 100%);
	}

	.cover-shade {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
	}

	/* 导航 */
	.nav {
		position: fixed;
		left: 0;
		right: 0;
		top: 0;
		z-index: 30;
		height: calc(var(--status-bar-height, 0px) + 96rpx);
		padding: var(--status-bar-height, 0) 32rpx 0;
		box-sizing: border-box;
		display: flex;
		align-items: center;
		justify-content: space-between;
		background: linear-gradient(180deg, rgba(4, 8, 14, 0.45) 0%, rgba(4, 8, 14, 0) 100%);
	}

	.nav-left {
		display: flex;
		align-items: center;
		height: 96rpx;
	}

	.back-arrow {
		width: 20rpx;
		height: 20rpx;
		border-left: 3rpx solid rgba(255, 255, 255, 0.86);
		border-bottom: 3rpx solid rgba(255, 255, 255, 0.86);
		transform: rotate(45deg);
		margin-right: 18rpx;
	}

	.nav-title {
		font-size: 24rpx;
		letter-spacing: 2rpx;
		color: rgba(255, 255, 255, 0.68);
	}

	.nav-actions {
		display: flex;
		align-items: center;
		gap: 12rpx;
	}

	.nav-collect {
		width: 60rpx;
		height: 60rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.collect-icon {
		width: 40rpx;
		height: 40rpx;
	}

	.more {
		width: 60rpx;
		height: 60rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.dot {
		width: 7rpx;
		height: 7rpx;
		margin: 0 3rpx;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.8);
	}

	/* 下半屏内容 */
	.content {
		position: relative;
		margin-top: -116rpx;
		padding: 10rpx 40rpx calc(70rpx + env(safe-area-inset-bottom));
		min-height: 58vh;
		box-sizing: border-box;
	}

	.hero,
	.info-list,
	.view-setting {
		position: relative;
		z-index: 1;
	}

	.hero {
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.hero-line {
		width: 90rpx;
		height: 1px;
		background: rgba(255, 255, 255, 0.45);
	}

	.hero-name {
		margin: 0 24rpx;
		font-size: 56rpx;
		line-height: 1.1;
		font-weight: 500;
		letter-spacing: 6rpx;
		color: #f5f8ff;
	}

	.hero-star {
		display: block;
		width: 600rpx;
		height: 30rpx;
		margin: 0 auto;
		opacity: 0.9;
	}

	.info-list {
		margin-top: 0;
	}

	.info-row {
		display: flex;
		align-items: flex-start;
		margin-bottom: 26rpx;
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

	.view-setting {
		display: flex;
		align-items: center;
		justify-content: center;
		margin-top: 0;
		padding: 16rpx 0;
	}

	.own-tip {
		position: relative;
		z-index: 1;
		padding: 16rpx 0;
		text-align: center;
		font-size: 22rpx;
		letter-spacing: 1rpx;
		color: rgba(255, 255, 255, 0.55);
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

	.theme-canvas {
		position: fixed;
		left: -1000px;
		top: -1000px;
	}

	/* 设定弹层 */
	.modal-mask {
		position: fixed;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		z-index: 100;
		background: rgba(2, 5, 10, 0.72);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0 30rpx;
		box-sizing: border-box;
	}

	.modal {
		position: relative;
		width: 660rpx;
		max-height: 82vh;
		margin-top: 0;
		border-radius: 30rpx;
		overflow: hidden;
		border: 2rpx solid rgba(200, 222, 255, 0.38);
		box-shadow: 0 0 36rpx rgba(120, 160, 230, 0.28), 0 24rpx 80rpx rgba(0, 0, 0, 0.5);
	}

	.modal-header {
		display: block;
		width: 660rpx;
		height: 150rpx;
	}

	.modal-header-tint {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		height: 150rpx;
		z-index: 1;
	}

	.modal-header-fade {
		position: absolute;
		left: 0;
		right: 0;
		top: 60rpx;
		height: 90rpx;
		z-index: 2;
	}

	.modal-close {
		position: absolute;
		right: 22rpx;
		top: 22rpx;
		width: 52rpx;
		height: 52rpx;
		border-radius: 26rpx;
		background: rgba(255, 255, 255, 0.1);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 3;
	}

	.modal-close-text {
		font-size: 36rpx;
		line-height: 36rpx;
		color: rgba(255, 255, 255, 0.85);
	}

	.modal-body {
		position: relative;
		z-index: 3;
		max-height: 56vh;
		padding: 14rpx 40rpx 36rpx;
		overflow-y: auto;
		-webkit-overflow-scrolling: touch;
	}

	.modal-body ::-webkit-scrollbar {
		display: none;
		width: 0;
		height: 0;
	}

	.modal-text {
		font-size: 26rpx;
		line-height: 48rpx;
		letter-spacing: 1rpx;
		color: rgba(255, 255, 255, 0.9);
		white-space: pre-wrap;
	}

	.hover-dim {
		opacity: 0.7;
	}
</style>
