<template>
	<view class="page">
		<!-- 顶部导航 -->
		<view class="nav">
			<view class="nav-inner">
				<view class="back" hover-class="hover-dim" @click="goBack">
					<view class="back-arrow"></view>
				</view>
				<template v-if="post">
					<view class="author" hover-class="hover-dim" @click="onAuthorTap">
						<image class="author-avatar" :src="post.author.avatar" mode="aspectFill"></image>
						<text class="author-name">{{ post.author.name }}</text>
						<view class="follow-btn" :class="{ followed: post.author.following }" hover-class="hover-dim"
							@click.stop="toggleFollow">
							<text class="follow-btn-text">{{ post.author.following ? '已关注' : '关注' }}</text>
						</view>
					</view>
					<view class="nav-actions">
						<view class="nav-action" hover-class="hover-dim" @click="toggleCollect">
							<image class="nav-icon" :src="collectIcon" mode="aspectFit"></image>
							<text class="nav-count">{{ collectsText }}</text>
						</view>
						<view class="nav-action" hover-class="hover-dim" @click="toggleLike">
							<text class="nav-heart" :class="{ liked: post.liked }">{{ post.liked ? '♥' : '♡' }}</text>
							<text class="nav-count">{{ likesText }}</text>
						</view>
						<view class="nav-action" hover-class="hover-dim" @click="share">
							<view class="share-icon"></view>
							<text class="nav-count"></text>
						</view>
					</view>
				</template>
			</view>
		</view>

		<view v-if="post" class="content">
			<!-- 封面 -->
			<view class="cover-wrap">
				<image class="cover" :src="post.cover" mode="aspectFill" @click="previewCover"></image>
				<view v-if="post.location" class="location">
					<view class="pin"></view>
					<text class="location-text">{{ post.location }}</text>
				</view>
			</view>

			<view class="article">
				<text class="title">{{ post.title }}</text>
				<text class="body">{{ post.content }}</text>
				<view v-if="extraMedia.length" class="media-list">
					<image v-for="(img, index) in extraMedia" :key="img" class="media-image" :src="img"
						mode="widthFix" @click="previewMedia(index + 1)"></image>
				</view>
				<view v-if="post.tags && post.tags.length" class="tags">
					<view v-for="tag in post.tags" :key="tag" class="tag">
						<text class="tag-text">{{ tag }}</text>
					</view>
				</view>
			</view>

			<view class="divider"></view>

			<!-- 评论 -->
			<view class="comments">
				<text class="comments-title">{{ commentsTitle }}</text>
				<view v-if="commentsLoading" class="comments-state">
					<text class="state-text">评论加载中…</text>
				</view>
				<view v-else-if="!comments.length" class="comments-state">
					<text class="state-text">还没有评论，来说两句</text>
				</view>
				<template v-else>
					<comment-item v-for="item in comments" :key="item.id" :comment="item" @like="onCommentLike">
					</comment-item>
				</template>
				<view class="list-bottom-space"></view>
			</view>
		</view>

		<view v-else class="loading">
			<text class="loading-text">{{ loading ? '加载中…' : '内容不存在' }}</text>
		</view>

		<!-- 底部语音输入栏 -->
		<view v-if="post" class="input-bar">
			<view v-if="recording" class="recording-tip">
				<view class="rec-dot"></view>
				<text class="rec-text">正在聆听 {{ recordSeconds }}s，松开转文字</text>
			</view>
			<view class="input-pill">
				<input v-if="inputMode === 'text'" class="text-input" v-model="inputText" :focus="inputFocused"
					placeholder="说点什么..." placeholder-class="text-ph" confirm-type="send" :maxlength="200"
					:cursor-spacing="24" @confirm="submitComment" @blur="inputFocused = false" />
				<text v-else class="hold-tip" @touchstart.stop="onVoiceStart" @touchend.stop="onVoiceEnd"
					@touchcancel.stop="onVoiceCancel">{{ recording ? '松开 结束' : '按住语音转文字' }}</text>

				<view v-if="inputMode === 'text' && inputText.trim()" class="send-btn" hover-class="hover-dim"
					@click="submitComment">
					<text class="send-text">发送</text>
				</view>
				<view class="round-btn" hover-class="hover-dim" @click="toggleInputMode">
					<view v-if="inputMode === 'text'" class="mic-icon"></view>
					<view v-else class="kb-icon">
						<view class="kb-dots"></view>
						<view class="kb-bar"></view>
					</view>
				</view>
				<view class="round-btn" hover-class="hover-dim" @click="onAdd">
					<view class="plus-icon">
						<view class="plus-h"></view>
						<view class="plus-v"></view>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import commentItem from './components/comment-item.vue'
	import {
		getPostDetail,
		getComments,
		addComment,
		likeComment,
		likePost,
		collectPost,
		followUser,
		recognizeVoice
	} from '@/api/community.js'
	import {
		formatCount
	} from '@/common/format.js'
	import {
		startRecord,
		stopRecord,
		cancelRecord
	} from '@/common/voice-record.js'

	export default {
		components: {
			commentItem
		},
		data() {
			return {
				postId: '',
				post: null,
				loading: true,
				comments: [],
				commentsLoading: true,
				inputMode: 'voice',
				inputText: '',
				inputFocused: false,
				recording: false,
				recordStartAt: 0,
				recordSeconds: 0,
				recordTimer: null
			}
		},
		computed: {
			likesText() {
				return this.post ? formatCount(this.post.stats.likes) : '0'
			},
			collectsText() {
				return this.post ? formatCount(this.post.stats.collects) : '0'
			},
			commentsTitle() {
				return this.comments.length ? this.comments.length + '条评论' : '评论'
			},
			extraMedia() {
				if (!this.post || !this.post.media || this.post.media.length < 2) return []
				return this.post.media.slice(1)
			},
			collectIcon() {
				return this.post && this.post.collected ?
					'/static/community/vector_4.png' :
					'/static/community/star-outline-dark.png'
			}
		},
		onLoad(options = {}) {
			this.postId = String(options.id || '')
			if (!this.postId) {
				uni.showToast({
					title: '缺少作品 ID',
					icon: 'none'
				})
				return
			}
			this.loadPost()
			this.loadComments()
		},
		onUnload() {
			this.clearRecordTimer()
			cancelRecord()
		},
		methods: {
			loadPost() {
				this.loading = true
				getPostDetail({
					id: this.postId
				}).then(res => {
					this.post = res
				}).catch(err => {
					uni.showToast({
						title: (err && err.message) || '加载失败',
						icon: 'none'
					})
				}).then(() => {
					this.loading = false
				})
			},
			loadComments() {
				this.commentsLoading = true
				getComments({
					postId: this.postId
				}).then(res => {
					this.comments = (res && res.list) || []
				}).catch(() => {
					uni.showToast({
						title: '评论加载失败',
						icon: 'none'
					})
				}).then(() => {
					this.commentsLoading = false
				})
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
				if (!this.post) return
				const following = !this.post.author.following
				this.post.author.following = following
				followUser({
					targetId: this.post.author.id,
					following
				}).catch(() => {
					this.post.author.following = !following
				})
			},
			onCommentLike(comment) {
				const liked = !comment.liked
				comment.liked = liked
				comment.likes += liked ? 1 : -1
				likeComment({
					postId: this.postId,
					commentId: comment.id,
					liked
				}).catch(() => {
					comment.liked = !liked
					comment.likes += liked ? -1 : 1
				})
			},
			toggleInputMode() {
				if (this.inputMode === 'voice') {
					this.inputMode = 'text'
					this.$nextTick(() => {
						this.inputFocused = true
					})
					return
				}
				this.inputFocused = false
				this.inputMode = 'voice'
				if (typeof uni.hideKeyboard === 'function') uni.hideKeyboard()
			},
			onVoiceStart() {
				if (this.inputMode !== 'voice') return
				this.recording = true
				this.recordStartAt = Date.now()
				this.startRecordTimer()
				startRecord({
					onError: () => {}
				})
			},
			async onVoiceEnd() {
				if (!this.recording) return
				const elapsed = Date.now() - this.recordStartAt
				const duration = Math.max(1, Math.round(elapsed / 1000))
				this.finishRecord()
				const filePath = await stopRecord()
				if (elapsed < 400) {
					uni.showToast({
						title: '按住说话，松开转文字',
						icon: 'none'
					})
					return
				}
				if (!filePath) {
					uni.showToast({
						title: '录音失败，请检查麦克风权限或改用文字输入',
						icon: 'none'
					})
					return
				}
				this.transcribe(duration, filePath)
			},
			onVoiceCancel() {
				if (!this.recording) return
				this.finishRecord()
				cancelRecord()
			},
			startRecordTimer() {
				this.clearRecordTimer()
				this.recordSeconds = 0
				this.recordTimer = setInterval(() => {
					if (!this.recording) return
					this.recordSeconds += 1
				}, 1000)
			},
			clearRecordTimer() {
				if (this.recordTimer) {
					clearInterval(this.recordTimer)
					this.recordTimer = null
				}
			},
			finishRecord() {
				this.recording = false
				this.clearRecordTimer()
			},
			transcribe(duration, filePath) {
				uni.showLoading({
					title: '识别中',
					mask: true
				})
				recognizeVoice({
					postId: this.postId,
					duration,
					filePath
				}).then(res => {
					uni.hideLoading()
					if (!res || !res.text) return
					this.inputMode = 'text'
					this.inputText = res.text
					this.$nextTick(() => {
						this.inputFocused = true
					})
				}).catch(err => {
					uni.hideLoading()
					uni.showToast({
						title: (err && err.message) || '语音识别失败，请重试',
						icon: 'none'
					})
				})
			},
			submitComment() {
				const content = this.inputText.trim()
				if (!content) return
				if (typeof uni.hideKeyboard === 'function') uni.hideKeyboard()
				addComment({
					postId: this.postId,
					content
				}).then(res => {
					if (!res || !res.comment) return
					this.comments.unshift(res.comment)
					this.inputText = ''
					this.inputFocused = false
					this.inputMode = 'voice'
					uni.showToast({
						title: '评论成功',
						icon: 'none'
					})
					uni.pageScrollTo({
						scrollTop: 999999,
						duration: 200
					})
				}).catch(err => {
					uni.showToast({
						title: (err && err.message) || '评论失败，请重试',
						icon: 'none'
					})
				})
			},
			onAdd() {
				uni.showActionSheet({
					itemList: ['拍照', '从相册选择'],
					success: () => {
						uni.showToast({
							title: '图片评论接口待接入',
							icon: 'none'
						})
					}
				})
			},
			previewCover() {
				if (!this.post || !this.post.cover) return
				const urls = (this.post.media && this.post.media.length) ? this.post.media : [this.post.cover]
				uni.previewImage({
					urls,
					current: this.post.cover
				})
			},
			previewMedia(index) {
				if (!this.post || !this.post.media) return
				uni.previewImage({
					urls: this.post.media,
					current: this.post.media[index] || this.post.media[0]
				})
			},
			onAuthorTap() {
				uni.showToast({
					title: '作者主页开发中',
					icon: 'none'
				})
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
		min-height: 100vh;
		padding-top: calc(var(--status-bar-height, 0px) + 92rpx);
		padding-bottom: calc(200rpx + env(safe-area-inset-bottom));
		background: #ffffff;
		box-sizing: border-box;
	}

	/* ---------- 顶部导航 ---------- */
	.nav {
		position: fixed;
		left: 0;
		right: 0;
		top: 0;
		z-index: 30;
		background: #ffffff;
		padding-top: var(--status-bar-height, 0);
	}

	.nav-inner {
		display: flex;
		align-items: center;
		height: 92rpx;
		padding: 0 24rpx;
	}

	.back {
		flex-shrink: 0;
		width: 56rpx;
		height: 56rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.back-arrow {
		width: 22rpx;
		height: 22rpx;
		border-left: 4rpx solid #111111;
		border-bottom: 4rpx solid #111111;
		border-radius: 2rpx;
		transform: rotate(45deg);
	}

	.author {
		display: flex;
		align-items: center;
		margin-left: 10rpx;
		min-width: 0;
	}

	.author-avatar {
		width: 76rpx;
		height: 76rpx;
		border-radius: 50%;
		border: 3rpx solid #ffd9e1;
		background: #f4f5f7;
		box-sizing: border-box;
	}

	.author-name {
		max-width: 190rpx;
		margin-left: 12rpx;
		font-size: 26rpx;
		color: #111111;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.follow-btn {
		flex-shrink: 0;
		height: 44rpx;
		margin-left: 12rpx;
		padding: 0 20rpx;
		border-radius: 999rpx;
		background: linear-gradient(135deg, #ff5f7e 0%, #ff7f9c 100%);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.follow-btn.followed {
		background: #f2f3f5;
	}

	.follow-btn-text {
		font-size: 21rpx;
		font-weight: 500;
		color: #ffffff;
	}

	.follow-btn.followed .follow-btn-text {
		color: #8a8a8a;
	}

	.nav-actions {
		margin-left: auto;
		display: flex;
		align-items: center;
	}

	.nav-action {
		width: 62rpx;
		margin-left: 14rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
	}

	.nav-icon {
		width: 34rpx;
		height: 34rpx;
	}

	.nav-heart {
		font-size: 38rpx;
		line-height: 1;
		color: #8f8f8f;
	}

	.nav-heart.liked {
		color: #ff3b5c;
	}

	.nav-count {
		margin-top: 2rpx;
		font-size: 18rpx;
		line-height: 1.2;
		color: #9a9a9a;
		min-height: 22rpx;
	}

	.share-icon {
		position: relative;
		width: 36rpx;
		height: 36rpx;
		margin-top: 4rpx;
	}

	.share-icon::before {
		content: '';
		position: absolute;
		left: 4rpx;
		bottom: 9rpx;
		width: 26rpx;
		height: 4rpx;
		border-radius: 2rpx;
		background: #333333;
		transform: rotate(-38deg);
	}

	.share-icon::after {
		content: '';
		position: absolute;
		right: 3rpx;
		top: 5rpx;
		width: 12rpx;
		height: 12rpx;
		border-top: 4rpx solid #333333;
		border-right: 4rpx solid #333333;
		transform: rotate(12deg);
	}

	/* ---------- 正文 ---------- */
	.cover-wrap {
		position: relative;
		width: 100%;
		height: 660rpx;
		background: #f0f1f4;
		overflow: hidden;
	}

	.cover {
		width: 100%;
		height: 100%;
	}

	.location {
		position: absolute;
		right: 20rpx;
		bottom: 20rpx;
		display: flex;
		align-items: center;
		padding: 8rpx 18rpx;
		border-radius: 999rpx;
		background: rgba(0, 0, 0, 0.32);
	}

	.pin {
		position: relative;
		width: 14rpx;
		height: 14rpx;
		margin-right: 8rpx;
		background: #ffffff;
		border-radius: 50% 50% 50% 0;
		transform: rotate(-45deg);
	}

	.pin::after {
		content: '';
		position: absolute;
		left: 50%;
		top: 50%;
		width: 5rpx;
		height: 5rpx;
		margin: -2.5rpx 0 0 -2.5rpx;
		border-radius: 50%;
		background: rgba(0, 0, 0, 0.45);
	}

	.location-text {
		font-size: 22rpx;
		color: #ffffff;
	}

	.article {
		padding: 30rpx 30rpx 0;
	}

	.media-list {
		margin-top: 24rpx;
	}

	.media-image {
		width: 100%;
		margin-bottom: 16rpx;
		border-radius: 18rpx;
		background: #f0f1f4;
	}

	.title {
		display: block;
		font-size: 36rpx;
		font-weight: 600;
		line-height: 1.55;
		color: #111111;
	}

	.body {
		display: block;
		margin-top: 20rpx;
		font-size: 28rpx;
		line-height: 1.9;
		color: #444444;
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		margin-top: 24rpx;
	}

	.tag {
		height: 52rpx;
		margin: 0 16rpx 12rpx 0;
		padding: 0 20rpx;
		border-radius: 10rpx;
		background: #f4f5f7;
		display: flex;
		align-items: center;
	}

	.tag-text {
		font-size: 22rpx;
		color: #666666;
	}

	.divider {
		height: 1rpx;
		margin: 16rpx 30rpx 24rpx;
		background: #f1f1f3;
	}

	/* ---------- 评论 ---------- */
	.comments {
		padding: 0 30rpx;
	}

	.comments-title {
		display: block;
		font-size: 26rpx;
		font-weight: 600;
		color: #111111;
		line-height: 1.6;
	}

	.comments-state {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 60rpx 0;
	}

	.state-text {
		font-size: 24rpx;
		color: #b0b0b0;
	}

	.list-bottom-space {
		height: 30rpx;
	}

	.loading {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 200rpx 0;
	}

	.loading-text {
		font-size: 24rpx;
		color: #b0b0b0;
	}

	/* ---------- 底部输入 ---------- */
	.input-bar {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 40;
		padding: 16rpx 24rpx;
		padding-bottom: calc(16rpx + env(safe-area-inset-bottom));
		background: #ffffff;
	}

	.recording-tip {
		position: absolute;
		left: 50%;
		bottom: 130rpx;
		transform: translateX(-50%);
		display: flex;
		align-items: center;
		padding: 16rpx 28rpx;
		border-radius: 999rpx;
		background: rgba(20, 20, 20, 0.86);
	}

	.rec-dot {
		width: 12rpx;
		height: 12rpx;
		margin-right: 12rpx;
		border-radius: 50%;
		background: #ff4d6a;
	}

	.rec-text {
		font-size: 22rpx;
		color: #ffffff;
	}

	.input-pill {
		display: flex;
		align-items: center;
		height: 88rpx;
		padding: 0 14rpx 0 32rpx;
		border-radius: 999rpx;
		background: #0b0b0b;
	}

	.text-input {
		flex: 1;
		height: 88rpx;
		font-size: 26rpx;
		color: #ffffff;
	}

	.text-ph {
		color: rgba(255, 255, 255, 0.45);
	}

	.hold-tip {
		flex: 1;
		text-align: center;
		font-size: 26rpx;
		color: rgba(255, 255, 255, 0.68);
		line-height: 88rpx;
	}

	.send-btn {
		flex-shrink: 0;
		height: 56rpx;
		margin-right: 12rpx;
		padding: 0 22rpx;
		border-radius: 999rpx;
		background: #ffffff;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.send-text {
		font-size: 22rpx;
		font-weight: 600;
		color: #111111;
	}

	.round-btn {
		flex-shrink: 0;
		width: 60rpx;
		height: 60rpx;
		margin-left: 12rpx;
		border-radius: 50%;
		background: #ffffff;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.kb-icon {
		position: relative;
		width: 34rpx;
		height: 26rpx;
		border: 2rpx solid #111111;
		border-radius: 4rpx;
		box-sizing: border-box;
	}

	.kb-dots {
		position: absolute;
		left: 5rpx;
		top: 5rpx;
		width: 3rpx;
		height: 3rpx;
		border-radius: 1rpx;
		background: #111111;
		box-shadow: 7rpx 0 0 #111111, 14rpx 0 0 #111111, 7rpx 6rpx 0 #111111, 14rpx 6rpx 0 #111111;
	}

	.kb-bar {
		position: absolute;
		left: 6rpx;
		right: 6rpx;
		bottom: 4rpx;
		height: 3rpx;
		border-radius: 2rpx;
		background: #111111;
	}

	.mic-icon {
		position: relative;
		width: 14rpx;
		height: 22rpx;
		border-radius: 8rpx;
		background: #111111;
	}

	.mic-icon::after {
		content: '';
		position: absolute;
		left: 50%;
		bottom: -10rpx;
		width: 22rpx;
		height: 12rpx;
		margin-left: -11rpx;
		border: 3rpx solid #111111;
		border-top: none;
		border-radius: 0 0 12rpx 12rpx;
	}

	.plus-icon {
		position: relative;
		width: 26rpx;
		height: 26rpx;
	}

	.plus-h {
		position: absolute;
		left: 0;
		top: 11rpx;
		width: 26rpx;
		height: 4rpx;
		border-radius: 2rpx;
		background: #111111;
	}

	.plus-v {
		position: absolute;
		left: 11rpx;
		top: 0;
		width: 4rpx;
		height: 26rpx;
		border-radius: 2rpx;
		background: #111111;
	}

	.hover-dim {
		opacity: 0.6;
	}
</style>
