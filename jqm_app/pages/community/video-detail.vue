<template>
	<view class="page">
		<template v-if="post">
			<view class="video-wrap" @click="onVideoTap">
				<video v-if="videoSrc" id="community-video" class="video-el" :src="videoSrc" :poster="displayCover"
					:controls="true" :show-center-play-btn="false" :autoplay="true" :loop="true" object-fit="cover"
					@play="onVideoPlay" @pause="onVideoPause" @error="onVideoError" @loadedmetadata="onVideoReady"></video>
				<image v-else class="video-cover" :src="displayCover" mode="aspectFill"></image>

				<view class="mask-top"></view>
				<view class="mask-bottom"></view>

				<danmaku-layer ref="danmaku" :list="danmakuList" :running="danmakuRunning"></danmaku-layer>

				<!-- 顶部：返回 / 作者 / 点赞分享 -->
				<view class="top-bar" @click.stop>
					<view class="back" hover-class="hover-dim" @click="goBack">
						<view class="back-arrow"></view>
					</view>
					<view class="author-block">
						<text class="author-name">{{ post.author.name }}</text>
						<view class="follow-row" hover-class="hover-dim" v-if="!isOwnPost" @click="toggleFollow">
							<text class="follow-text">{{ followText }}</text>
							<text class="chevron">›</text>
						</view>
					</view>
					<view class="top-actions">
						<view class="top-action" hover-class="hover-dim" @click="toggleLike">
							<text class="top-heart" :class="{ liked: post.liked }">{{ post.liked ? '♥' : '♡' }}</text>
							<text class="top-count">{{ likesText }}</text>
						</view>
						<view class="top-action" hover-class="hover-dim" @click="share">
							<view class="share-icon"></view>
						</view>
					</view>
				</view>

				<text class="ai-mark">{{ post.watermark }}</text>

				<view v-if="!playing" class="play-btn" hover-class="hover-dim" @click.stop="togglePlay">
					<view class="play-triangle"></view>
				</view>
			</view>

			<!-- 底部：弹幕输入 + 收藏 / 点赞 / 评论 -->
			<view class="bottom-bar">
				<view class="danmaku-input">
					<input class="dm-field" v-model="danmakuText" placeholder="说点什么..." placeholder-class="dm-ph"
						confirm-type="send" :maxlength="50" :cursor-spacing="20" @confirm="onSendDanmaku" />
					<view v-if="danmakuText.trim()" class="dm-send" hover-class="hover-dim" @click="onSendDanmaku">
						<text class="dm-send-text">发送</text>
					</view>
				</view>
				<view class="metrics">
					<view class="metric" hover-class="hover-dim" @click="toggleCollect">
						<image class="metric-icon" :src="collectIcon" mode="aspectFit"></image>
						<text class="metric-count">{{ collectsText }}</text>
					</view>
					<view class="metric" hover-class="hover-dim" @click="toggleLike">
						<text class="metric-heart" :class="{ liked: post.liked }">{{ post.liked ? '♥' : '♡' }}</text>
						<text class="metric-count">{{ likesText }}</text>
					</view>
					<view class="metric" hover-class="hover-dim" @click="openComments">
						<image class="metric-icon" src="/static/community/frame_8.png" mode="aspectFit"></image>
						<text class="metric-count">{{ commentsText }}</text>
					</view>
				</view>
			</view>
		</template>

		<view v-else class="loading-mask">
			<text class="loading-text">{{ loading ? '加载中…' : '内容不存在' }}</text>
		</view>

		<comment-sheet v-if="commentVisible" :post-id="postId" @close="closeComments"
			@comment-added="onCommentAdded"></comment-sheet>
	</view>
</template>

<script>
	import danmakuLayer from './components/danmaku-layer.vue'
	import commentSheet from './components/comment-sheet.vue'
	import {
		getPostDetail,
		getDanmaku,
		sendDanmaku as apiSendDanmaku,
		likePost,
		collectPost,
		followUser
	} from '@/api/community.js'
	import {
		formatCount
	} from '@/common/format.js'
	import { useUserStore } from '@/store/user.js'

	export default {
		components: {
			danmakuLayer,
			commentSheet
		},
		data() {
			return {
				postId: '',
				post: null,
				danmakuList: [],
				danmakuText: '',
				loading: true,
				playing: false,
				generatedCover: '',
				commentVisible: false
			}
		},
		computed: {
			isOwnPost() {
				const user = useUserStore().userInfo || {}
				const author = this.post && this.post.author
				if (!author || author.id == null || user.id == null) return false
				return String(author.id) === String(user.id)
			},
			likesText() {
				return this.post ? formatCount(this.post.stats.likes) : '0'
			},
			collectsText() {
				return this.post ? formatCount(this.post.stats.collects) : '0'
			},
			commentsText() {
				return this.post ? formatCount(this.post.stats.comments) : '0'
			},
			collectIcon() {
				return this.post && this.post.collected ?
					'/static/community/vector_4.png' :
					'/static/community/vector_2.png'
			},
			followText() {
				if (!this.post) return ''
				return this.post.author.following ? '你关注的' : '关注'
			},
			videoSrc() {
				if (!this.post) return ''
				if (this.post.videoUrl) return this.post.videoUrl
				const cover = this.post.cover || ''
				return /\.mp4($|\?)/i.test(cover) ? cover : ''
			},
			displayCover() {
				if (this.generatedCover) return this.generatedCover
				const cover = this.post && this.post.cover ? this.post.cover : ''
				if (!cover || /\.mp4($|\?)/i.test(cover)) return '/static/community/thumb_cover_video.jpg'
				return cover
			},
			danmakuRunning() {
				return !this.commentVisible
			}
		},
		onLoad(options = {}) {
			this.postId = String(options.id || '')
			if (!this.postId) {
				this.loading = false
				uni.showToast({
					title: '缺少作品 ID',
					icon: 'none'
				})
				return
			}
			this.loadPost()
		},
		methods: {
			loadPost() {
				this.loading = true
				getPostDetail({
					id: this.postId
				}).then(res => {
					this.post = res
					this.loadDanmaku()
				}).catch(err => {
					uni.showToast({
						title: (err && err.message) || '加载失败',
						icon: 'none'
					})
				}).then(() => {
					this.loading = false
				})
			},
			loadDanmaku() {
				getDanmaku({
					postId: this.postId
				}).then(list => {
					this.danmakuList = list || []
				}).catch(() => {})
			},
			toggleLike() {
				if (!this.post) return
				const liked = !this.post.liked
				this.post.liked = liked
				this.post.stats.likes += liked ? 1 : -1
				likePost({
					id: this.postId,
					liked
				}).then(res => {
					if (res) {
						this.post.liked = res.liked
						this.post.stats = res.stats
					}
				}).catch(() => {
					this.post.liked = !liked
					this.post.stats.likes += liked ? -1 : 1
				})
			},
			toggleCollect() {
				if (!this.post) return
				const collected = !this.post.collected
				this.post.collected = collected
				this.post.stats.collects += collected ? 1 : -1
				collectPost({
					id: this.postId,
					collected
				}).then(res => {
					if (res) {
						this.post.collected = res.collected
						this.post.stats = res.stats
					}
					uni.showToast({
						title: collected ? '已收藏' : '已取消收藏',
						icon: 'none'
					})
				}).catch(() => {
					this.post.collected = !collected
					this.post.stats.collects += collected ? -1 : 1
				})
			},
			toggleFollow() {
				if (!this.post || this.isOwnPost) return
				const following = !this.post.author.following
				this.post.author.following = following
				followUser({
					targetId: this.post.author.id,
					following
				}).catch(() => {
					this.post.author.following = !following
				})
			},
			onSendDanmaku() {
				const content = this.danmakuText.trim()
				if (!content) return
				this.danmakuText = ''
				apiSendDanmaku({
					postId: this.postId,
					content
				}).then(item => {
					if (!item) return
					this.danmakuList.unshift(item)
					if (this.$refs.danmaku) this.$refs.danmaku.push(item)
				}).catch(err => {
					uni.showToast({
						title: (err && err.message) || '弹幕发送失败',
						icon: 'none'
					})
				})
			},
			onVideoTap() {
				if (!this.post || !this.videoSrc) return
				this.togglePlay()
			},
			togglePlay() {
				if (!this.post) return
				if (!this.videoSrc) {
					uni.showToast({
						title: '示例视频暂未接入，当前为封面预览',
						icon: 'none'
					})
					return
				}
				const ctx = uni.createVideoContext('community-video', this)
				if (this.playing) ctx.pause()
				else ctx.play()
			},
			onVideoPlay() {
				this.playing = true
				this.captureCover()
			},
			onVideoReady() {
				if (!this.post || !this.videoSrc) return
				try {
					uni.createVideoContext('community-video', this).play()
				} catch (e) {}
			},
			captureCover() {
				// #ifdef H5
				try {
					const video = document.getElementById('community-video')
					if (!video || !video.videoWidth) return
					const canvas = document.createElement('canvas')
					canvas.width = video.videoWidth
					canvas.height = video.videoHeight
					canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height)
					this.generatedCover = canvas.toDataURL('image/jpeg', 0.8)
				} catch (e) {}
				// #endif
			},
			onVideoPause() {
				this.playing = false
			},
			onVideoError() {
				this.playing = false
				const url = this.post && this.post.videoUrl
				uni.showModal({
					title: '视频播放失败',
					content: '当前自定义基座可能未包含 VideoPlayer 模块，是否用系统播放器打开视频？',
					confirmText: '系统播放',
					success: res => {
						if (res.confirm && url) {
							// #ifdef APP-PLUS
							try {
								plus.runtime.openURL(url)
								return
							} catch (e) {}
							// #endif
							// #ifdef H5
							try { window.open(url, '_blank') } catch (e) {}
							// #endif
						}
					}
				})
			},
			openComments() {
				this.commentVisible = true
			},
			closeComments() {
				this.commentVisible = false
			},
			onCommentAdded() {
				if (this.post) this.post.stats.comments += 1
			},
			share() {
				uni.setClipboardData({
					data: 'roro://community/post/' + this.postId,
					success: () => {
						uni.showToast({
							title: '链接已复制',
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
		display: flex;
		flex-direction: column;
		height: 100vh;
		background: #333333;
		overflow: hidden;
	}

	.video-wrap {
		position: relative;
		flex: 1;
		min-height: 0;
		background: #333333;
		overflow: hidden;
	}

	.video-el,
	.video-cover {
		position: absolute;
		left: 0;
		top: 0;
		width: 100%;
		height: 100%;
	}

	.mask-top {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		height: 280rpx;
		background: linear-gradient(180deg, rgba(0, 0, 0, 0.62) 0%, rgba(0, 0, 0, 0) 100%);
		pointer-events: none;
		z-index: 2;
	}

	.mask-bottom {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		height: 300rpx;
		background: linear-gradient(0deg, rgba(0, 0, 0, 0.6) 0%, rgba(0, 0, 0, 0) 100%);
		pointer-events: none;
		z-index: 2;
	}

	/* ---------- 顶部 ---------- */
	.top-bar {
		position: absolute;
		left: 0;
		right: 0;
		top: var(--status-bar-height, 0);
		display: flex;
		align-items: flex-start;
		padding: 20rpx 28rpx 0;
		z-index: 5;
	}

	.back {
		width: 56rpx;
		height: 56rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.back-arrow {
		width: 22rpx;
		height: 22rpx;
		border-left: 4rpx solid #ffffff;
		border-bottom: 4rpx solid #ffffff;
		border-radius: 2rpx;
		transform: rotate(45deg);
	}

	.author-block {
		margin-left: 6rpx;
		padding-top: 2rpx;
	}

	.author-name {
		display: block;
		font-size: 32rpx;
		font-weight: 600;
		line-height: 1.2;
		color: #ffffff;
		text-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.45);
	}

	.follow-row {
		display: flex;
		align-items: center;
		margin-top: 10rpx;
	}

	.follow-text {
		font-size: 20rpx;
		color: rgba(255, 255, 255, 0.7);
		text-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.45);
	}

	.chevron {
		margin-left: 6rpx;
		font-size: 24rpx;
		line-height: 1;
		color: rgba(255, 255, 255, 0.7);
	}

	.top-actions {
		margin-left: auto;
		display: flex;
		align-items: flex-start;
	}

	.top-action {
		display: flex;
		flex-direction: column;
		align-items: center;
		margin-left: 40rpx;
		padding-top: 2rpx;
	}

	.top-heart {
		font-size: 46rpx;
		line-height: 1;
		color: #ffffff;
		text-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.4);
	}

	.top-heart.liked {
		color: #ff3b5c;
	}

	.top-count {
		margin-top: 8rpx;
		font-size: 20rpx;
		line-height: 1.2;
		color: rgba(255, 255, 255, 0.8);
	}

	.share-icon {
		position: relative;
		width: 46rpx;
		height: 46rpx;
		margin-top: 6rpx;
	}

	.share-icon::before {
		content: '';
		position: absolute;
		left: 6rpx;
		bottom: 12rpx;
		width: 32rpx;
		height: 4rpx;
		border-radius: 3rpx;
		background: #ffffff;
		transform: rotate(-38deg);
	}

	.share-icon::after {
		content: '';
		position: absolute;
		right: 5rpx;
		top: 7rpx;
		width: 15rpx;
		height: 15rpx;
		border-top: 4rpx solid #ffffff;
		border-right: 4rpx solid #ffffff;
		border-radius: 3rpx;
		transform: rotate(12deg);
	}

	.ai-mark {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 26rpx;
		text-align: center;
		font-size: 18rpx;
		letter-spacing: 2rpx;
		color: rgba(255, 255, 255, 0.35);
		z-index: 4;
		pointer-events: none;
	}

	.play-btn {
		position: absolute;
		left: 50%;
		top: 50%;
		width: 150rpx;
		height: 150rpx;
		margin: -75rpx 0 0 -75rpx;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.16);
		border: 2rpx solid rgba(255, 255, 255, 0.32);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 4;
	}

	.play-triangle {
		width: 0;
		height: 0;
		margin-left: 10rpx;
		border-left: 42rpx solid rgba(255, 255, 255, 0.95);
		border-top: 26rpx solid transparent;
		border-bottom: 26rpx solid transparent;
	}

	/* ---------- 底部操作栏 ---------- */
	.bottom-bar {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		padding: 18rpx 24rpx;
		padding-bottom: calc(18rpx + env(safe-area-inset-bottom));
		background: #333333;
	}

	.danmaku-input {
		flex: 1;
		min-width: 0;
		height: 76rpx;
		display: flex;
		align-items: center;
		padding: 0 24rpx;
		border-radius: 999rpx;
		border: 1rpx solid rgba(255, 255, 255, 0.16);
		background: rgba(255, 255, 255, 0.04);
	}

	.dm-field {
		flex: 1;
		height: 76rpx;
		font-size: 26rpx;
		color: #ffffff;
	}

	.dm-ph {
		color: rgba(255, 255, 255, 0.5);
	}

	.dm-send {
		flex-shrink: 0;
		height: 52rpx;
		margin-left: 12rpx;
		padding: 0 22rpx;
		border-radius: 999rpx;
		background: #ffffff;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.dm-send-text {
		font-size: 22rpx;
		font-weight: 600;
		color: #111111;
	}

	.metrics {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		margin-left: 12rpx;
	}

	.metric {
		width: 84rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
	}

	.metric-icon {
		width: 38rpx;
		height: 38rpx;
	}

	.metric-heart {
		font-size: 44rpx;
		line-height: 1;
		color: #ffffff;
	}

	.metric-heart.liked {
		color: #ff3b5c;
	}

	.metric-count {
		margin-top: 8rpx;
		font-size: 20rpx;
		line-height: 1.2;
		color: rgba(255, 255, 255, 0.62);
	}

	.hover-dim {
		opacity: 0.6;
	}

	/* ---------- 加载 ---------- */
	.loading-mask {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		background: #333333;
		z-index: 1;
	}

	.loading-text {
		font-size: 24rpx;
		color: rgba(255, 255, 255, 0.5);
	}
</style>
