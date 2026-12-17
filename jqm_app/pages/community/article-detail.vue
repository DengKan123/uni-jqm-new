<template>
	<view class="page">
		<!-- 顶部导航 -->
		<view class="nav">
			<view class="nav-inner">
				<view class="back" hover-class="hover-dim" @click="goBack">
					<image class="back-icon" src="/static/icon/back.svg" mode="aspectFit"></image>
				</view>
				<template v-if="post">
					<view class="author" hover-class="hover-dim" @click="onAuthorTap">
						<image class="author-avatar" :src="post.author.avatar" mode="aspectFill"></image>
						<text class="author-name">{{ post.author.name }}</text>
						<view class="follow-btn" :class="{ followed: post.author.following }" hover-class="hover-dim"
							v-if="!isOwnPost" @click.stop="toggleFollow">
							<text class="follow-btn-text">{{ post.author.following ? '已关注' : '关注' }}</text>
						</view>
					</view>
					<view class="nav-actions">
						<view class="nav-action" hover-class="hover-dim" @click="toggleCollect">
							<image class="nav-icon" :src="collectIcon" mode="aspectFit"></image>
							<text class="nav-count">{{ collectsText }}</text>
						</view>
						<view class="nav-action" hover-class="hover-dim" @click="toggleLike">
							<view class="nav-heart" :class="{ liked: post.liked }"></view>
							<text class="nav-count">{{ likesText }}</text>
						</view>
						<view class="nav-action" hover-class="hover-dim" @click="share">
							<image class="nav-icon" src="/static/icon/share.svg" mode="aspectFit"></image>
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
			<view v-if="commentImage || imageUploading" class="comment-media-preview">
				<view class="comment-media-box">
					<image v-if="commentImage" class="comment-media-img" :src="commentImage" mode="aspectFill"
						@click="previewSelectedImage"></image>
					<view v-else class="comment-media-loading">
						<text>上传中…</text>
					</view>
					<view v-if="commentImage && !imageUploading" class="comment-media-remove"
						@click="removeCommentImage">
						<text>×</text>
					</view>
				</view>
			</view>
			<view class="input-pill">
				<input v-if="inputMode === 'text'" class="text-input" v-model="inputText" :focus="inputFocused"
					placeholder="说点什么..." placeholder-class="text-ph" confirm-type="send" :maxlength="300"
					:cursor-spacing="24" @confirm="submitComment" @blur="inputFocused = false" />
				<text v-else class="hold-tip" @touchstart.stop="onVoiceStart" @touchend.stop="onVoiceEnd"
					@touchcancel.stop="onVoiceCancel">{{ recording ? '松开 结束' : '按住语音转文字' }}</text>

				<view v-if="!imageUploading && ((inputMode === 'text' && inputText.trim()) || commentImage)"
					class="send-btn" hover-class="hover-dim"
					@click="submitComment">
					<text class="send-text">发送</text>
				</view>
				<view class="round-btn" hover-class="hover-dim" @click="toggleInputMode">
					<image class="round-icon" src="/static/community/keyboard.svg" mode="aspectFit"></image>
				</view>
				<view class="round-btn" hover-class="hover-dim" @click="onAdd">
					<image class="round-icon" src="/static/community/add.svg" mode="aspectFit"></image>
				</view>
			</view>
		</view>

		<!-- 分享操作面板：先选择操作，再进入对应功能 -->
		<share-action-sheet v-if="post" :visible="actionSheetVisible" @close="actionSheetVisible = false"
			@generate="onGenerateShare" @copy-link="onCopyLink" @report="onReport"></share-action-sheet>

		<!-- 分享卡片浮层 -->
		<share-card v-if="post" :visible="shareVisible" :cover="post.cover" :title="post.title"
			:avatar="post.author.avatar" :author-name="post.author.name" :tags="post.tags"
			@close="shareVisible = false"></share-card>
	</view>
</template>

<script>
	import commentItem from './components/comment-item.vue'
	import shareCard from './components/share-card.vue'
	import shareActionSheet from './components/share-action-sheet.vue'
	import {
		getPostDetail,
		getComments,
		addComment,
		likeComment,
		likePost,
		collectPost,
		followUser,
		recognizeVoice,
		uploadCommunityFile
	} from '@/api/community.js'
	import {
		formatCount
	} from '@/common/format.js'
	import { useUserStore } from '@/store/user.js'
	import {
		startRecord,
		stopRecord,
		cancelRecord,
		getRecordError
	} from '@/common/voice-record.js'

	export default {
		components: {
			commentItem,
			shareCard,
			shareActionSheet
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
				commentImage: '',
				imageUploading: false,
				submittingComment: false,
				recording: false,
				recordStartAt: 0,
				recordSeconds: 0,
				recordTimer: null,
				actionSheetVisible: false,
				shareVisible: false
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
			commentsTitle() {
				return this.comments.length ? this.comments.length + '条评论' : '评论'
			},
			extraMedia() {
				if (!this.post || !this.post.media || this.post.media.length < 2) return []
				return this.post.media.slice(1)
			},
			collectIcon() {
				return this.post && this.post.collected ?
					'/static/icon/shoucang-active.svg' :
					'/static/icon/shoucang.svg'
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
						title: getRecordError() || '录音失败，请检查麦克风权限或改用文字输入',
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
				const content = this.inputText.trim().slice(0, 300)
				if ((!content && !this.commentImage) || this.submittingComment || this.imageUploading) return
				if (typeof uni.hideKeyboard === 'function') uni.hideKeyboard()
				this.submittingComment = true
				addComment({
					postId: this.postId,
					content,
					image: this.commentImage
				}).then(res => {
					if (!res || !res.comment) return
					this.comments.unshift(res.comment)
					this.inputText = ''
					this.commentImage = ''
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
				}).then(() => {
					this.submittingComment = false
				})
			},
			onAdd() {
				if (this.imageUploading) return
				uni.showActionSheet({
					itemList: ['拍照', '从相册选择'],
					success: res => {
						this.pickCommentImage(res.tapIndex === 0 ? 'camera' : 'album')
					}
				})
			},
			pickCommentImage(sourceType) {
				uni.chooseImage({
					count: 1,
					sizeType: ['compressed'],
					sourceType: [sourceType],
					success: res => {
						const file = res.tempFiles && res.tempFiles[0]
						if (file && file.size && file.size > 10 * 1024 * 1024) {
							uni.showToast({ title: '图片不能超过 10MB', icon: 'none' })
							return
						}
						const filePath = res.tempFilePaths && res.tempFilePaths[0]
						if (filePath) this.uploadCommentImage(filePath)
					}
				})
			},
			uploadCommentImage(filePath) {
				this.imageUploading = true
				this.commentImage = ''
				uploadCommunityFile({
					filePath,
					type: 'image'
				}).then(res => {
					if (!res || !res.url) throw new Error('图片上传失败')
					this.commentImage = res.url
				}).catch(err => {
					uni.showToast({
						title: (err && err.message) || '图片上传失败',
						icon: 'none'
					})
				}).then(() => {
					this.imageUploading = false
				})
			},
			removeCommentImage() {
				if (this.imageUploading) return
				this.commentImage = ''
			},
			previewSelectedImage() {
				if (!this.commentImage) return
				uni.previewImage({
					urls: [this.commentImage],
					current: this.commentImage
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
				if (!this.post || !this.post.author || !this.post.author.id) return
				uni.navigateTo({
					url: '/pages/community/author-home?id=' + this.post.author.id
				})
			},
			share() {
				this.actionSheetVisible = true
			},
			// 生成分享图：关闭操作面板后打开分享海报浮层
			onGenerateShare() {
				this.actionSheetVisible = false
				this.shareVisible = true
			},
			// 复制链接：复制当前笔记分享链接
			onCopyLink() {
				this.actionSheetVisible = false
				if (!this.post) return
				// TODO 分享域名待接入正式配置，当前拼接占位链接
				const link = 'https://app.rikalm.com/pages/community/article-detail?id=' + this.postId
				uni.setClipboardData({
					data: '【' + this.post.author.name + '的笔记】' + this.post.title + '\n' + link,
					success: () => {
						uni.showToast({
							title: '链接已复制',
							icon: 'none'
						})
					}
				})
			},
			// 举报：跳转举报页
			onReport() {
				this.actionSheetVisible = false
				uni.navigateTo({
					url: '/pages/community/report-article?id=' + this.postId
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
		padding-top: calc(var(--status-bar-height, 0px) + 120rpx);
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
		height: 120rpx;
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

	.back-icon {
		width: 28rpx;
		height: 28rpx;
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
		background: #f4f5f7;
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

	/* 心形用 mask 着色：默认空心黑色(/static/icon/like.svg)，点赞后实心变红(/static/community/like.svg) */
	.nav-heart {
		width: 38rpx;
		height: 32rpx;
		background-color: #111111;
		-webkit-mask: url('/static/icon/like.svg') no-repeat center / contain;
		mask: url('/static/icon/like.svg') no-repeat center / contain;
	}

	.nav-heart.liked {
		background-color: #F84848;
		-webkit-mask: url('/static/icon/like-active.svg') no-repeat center / contain;
		mask: url('/static/icon/like-active.svg') no-repeat center / contain;
	}

	.nav-count {
		margin-top: 10rpx;
		font-size: 18rpx;
		line-height: 1.2;
		/* 三个操作(收藏/喜欢/分享)下方的数字统一色值，与社区卡片点赞数一致 */
		color: #666666;
		min-height: 22rpx;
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
		border-radius: 999rpx;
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
		font-family: PingFang SC;
		font-size: 20rpx;
		font-weight: 400;
		color: #9a9a9a;
		line-height: 1;
		letter-spacing: 0;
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
		bottom: calc(48rpx + env(safe-area-inset-bottom));
		z-index: 40;
		padding: 16rpx 24rpx;
		padding-bottom: 0;
		/* 背景透明，胶囊悬空于内容之上(参考AI聊天页输入区) */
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

	.comment-media-preview {
		display: flex;
		justify-content: flex-end;
		margin-bottom: 12rpx;
	}

	.comment-media-box {
		position: relative;
		width: 150rpx;
		height: 150rpx;
		border-radius: 20rpx;
		overflow: hidden;
		background: rgba(11, 11, 11, 0.85);
		border: 1rpx solid rgba(255, 255, 255, 0.18);
	}

	.comment-media-img {
		width: 100%;
		height: 100%;
	}

	.comment-media-loading {
		width: 100%;
		height: 100%;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 21rpx;
		color: rgba(255, 255, 255, 0.65);
	}

	.comment-media-remove {
		position: absolute;
		top: 8rpx;
		right: 8rpx;
		width: 40rpx;
		height: 40rpx;
		border-radius: 50%;
		background: rgba(0, 0, 0, 0.65);
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 28rpx;
		line-height: 1;
		color: #ffffff;
	}

	.input-pill {
		display: flex;
		align-items: center;
		height: 88rpx;
		padding: 0 14rpx 0 32rpx;
		border-radius: 999rpx;
		background: rgba(11, 11, 11, 0.85);
		border: 1rpx solid rgba(255, 255, 255, 0.18);
		-webkit-backdrop-filter: blur(24rpx);
		backdrop-filter: blur(24rpx);
		box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.14);
		box-sizing: border-box;
	}

	.text-input {
		flex: 1;
		height: 88rpx;
		font-size: 26rpx;
		color: #ffffff;
		/* 去掉 input 默认白色底，避免在玻璃胶囊里发白突兀 */
		background-color: transparent;
		border: none;
		outline: none;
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
		width: 44rpx;
		height: 44rpx;
		margin-left: 12rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.round-icon {
		width: 44rpx;
		height: 44rpx;
	}

	.hover-dim {
		opacity: 0.6;
	}
</style>
