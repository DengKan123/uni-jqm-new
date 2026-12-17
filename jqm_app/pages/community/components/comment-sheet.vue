<template>
	<view class="sheet-mask" @click="close">
		<view class="sheet" :style="{ bottom: keyboardHeight + 'px' }" @click.stop>
			<view class="sheet-head">
				<text class="sheet-title">{{ title }}</text>
				<view class="sheet-close" hover-class="sheet-close-hover" @click="close">
					<text class="close-icon">×</text>
				</view>
			</view>

			<view class="sheet-body">
				<scroll-view class="sheet-scroll" scroll-y :scroll-into-view="scrollTarget">
					<view id="comment-top"></view>
					<view v-if="loading" class="sheet-state">
						<text class="state-text">评论加载中…</text>
					</view>
					<view v-else-if="!comments.length" class="sheet-state">
						<text class="state-text">还没有评论，来说两句</text>
					</view>
					<template v-else>
						<comment-item v-for="item in comments" :key="item.id" :comment="item" @like="onLike"></comment-item>
					</template>
					<view class="sheet-bottom-space"></view>
				</scroll-view>
			</view>

			<view v-if="commentImage || imageUploading" class="sheet-media-preview">
				<view class="sheet-media-box">
					<image v-if="commentImage" class="sheet-media-img" :src="commentImage" mode="aspectFill"
						@click="previewSelectedImage"></image>
					<view v-else class="sheet-media-loading">
						<text>上传中…</text>
					</view>
					<view v-if="commentImage && !imageUploading" class="sheet-media-remove"
						@click="removeCommentImage">
						<text>×</text>
					</view>
				</view>
			</view>

			<view class="sheet-input-bar">
				<view class="sheet-image-btn" hover-class="sheet-image-btn-hover" @click="chooseImage">
					<image class="sheet-image-icon" src="/static/community/add.svg" mode="aspectFit"></image>
				</view>
				<view class="sheet-input-wrap">
					<input class="sheet-input" v-model="inputText" placeholder="说点什么..." placeholder-class="sheet-ph"
						confirm-type="send" :maxlength="300" :cursor-spacing="24" :adjust-position="true"
						@confirm="submit" />
				</view>
				<view v-if="inputText.trim() || commentImage" class="sheet-send"
					:class="{ on: (inputText.trim() || commentImage) && !sending && !imageUploading }"
					hover-class="sheet-send-hover" @click="submit">
					<text class="sheet-send-text">发送</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import commentItem from './comment-item.vue'
	import {
		getComments,
		addComment,
		likeComment,
		uploadCommunityFile
	} from '@/api/community.js'

	export default {
		name: 'community-comment-sheet',
		components: {
			commentItem
		},
		props: {
			postId: {
				type: String,
				default: ''
			}
		},
		emits: ['close', 'count-change', 'comment-added'],
		data() {
			return {
				comments: [],
				loading: true,
				sending: false,
				inputText: '',
				commentImage: '',
				imageUploading: false,
				scrollTarget: '',
				keyboardHeight: 0,
				keyboardHandler: null
			}
		},
		computed: {
			title() {
				return this.comments.length ? this.comments.length + '条评论' : '评论'
			}
		},
		mounted() {
			this.load()
			if (typeof uni.onKeyboardHeightChange === 'function') {
				this.keyboardHandler = res => {
					this.keyboardHeight = res && res.height ? res.height : 0
				}
				uni.onKeyboardHeightChange(this.keyboardHandler)
			}
		},
		beforeUnmount() {
			if (this.keyboardHandler && typeof uni.offKeyboardHeightChange === 'function') {
				uni.offKeyboardHeightChange(this.keyboardHandler)
			}
		},
		methods: {
			load() {
				this.loading = true
				getComments({
					postId: this.postId
				}).then(res => {
					this.comments = (res && res.list) || []
					this.$emit('count-change', this.comments.length)
				}).catch(() => {
					uni.showToast({
						title: '评论加载失败',
						icon: 'none'
					})
				}).then(() => {
					this.loading = false
				})
			},
			onLike(comment) {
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
			submit() {
				const content = this.inputText.trim().slice(0, 300)
				if ((!content && !this.commentImage) || this.sending || this.imageUploading) return
				this.sending = true
				addComment({
					postId: this.postId,
					content,
					image: this.commentImage
				}).then(res => {
					if (res && res.comment) {
						this.comments.unshift(res.comment)
						this.inputText = ''
						this.commentImage = ''
						this.$emit('comment-added', res.comment)
						this.$emit('count-change', this.comments.length)
						this.scrollTarget = ''
						this.$nextTick(() => {
							this.scrollTarget = 'comment-top'
						})
						uni.showToast({
							title: '评论成功',
							icon: 'none'
						})
					}
				}).catch(err => {
					uni.showToast({
						title: (err && err.message) || '评论失败，请重试',
						icon: 'none'
					})
				}).then(() => {
					this.sending = false
				})
			},
			chooseImage() {
				if (this.imageUploading) return
				uni.showActionSheet({
					itemList: ['拍照', '从相册选择'],
					success: res => {
						this.pickImage(res.tapIndex === 0 ? 'camera' : 'album')
					}
				})
			},
			pickImage(sourceType) {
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
						if (filePath) this.uploadImage(filePath)
					}
				})
			},
			uploadImage(filePath) {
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
			close() {
				if (typeof uni.hideKeyboard === 'function') uni.hideKeyboard()
				this.$emit('close')
			}
		}
	}
</script>

<style scoped>
	.sheet-mask {
		position: fixed;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		z-index: 60;
		background: rgba(0, 0, 0, 0.18);
	}

	.sheet {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		height: 54vh;
		display: flex;
		flex-direction: column;
		background: #ffffff;
		border-radius: 28rpx 28rpx 0 0;
		box-shadow: 0 -10rpx 40rpx rgba(0, 0, 0, 0.12);
		animation: sheet-up 0.24s ease-out;
	}

	@keyframes sheet-up {
		from {
			transform: translateY(100%);
		}

		to {
			transform: translateY(0);
		}
	}

	.sheet-head {
		position: relative;
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: flex-start;
		height: 96rpx;
		padding: 0 28rpx;
	}

	.sheet-title {
		margin-left: 4rpx;
		font-size: 32rpx;
		font-weight: 600;
		color: #111111;
	}

	.sheet-close {
		position: absolute;
		right: 24rpx;
		top: 50%;
		width: 56rpx;
		height: 56rpx;
		margin-top: -28rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.sheet-close-hover {
		opacity: 0.5;
	}

	.close-icon {
		font-size: 46rpx;
		line-height: 1;
		color: #333333;
	}

	.sheet-body {
		flex: 1;
		min-height: 0;
		padding: 0 28rpx;
	}

	.sheet-scroll {
		height: 100%;
	}

	.sheet-state {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 80rpx 0;
	}

	.state-text {
		font-size: 24rpx;
		color: #b0b0b0;
	}

	.sheet-bottom-space {
		height: 24rpx;
	}

	.sheet-media-preview {
		flex-shrink: 0;
		display: flex;
		justify-content: flex-end;
		padding: 0 28rpx 12rpx;
		background: #ffffff;
	}

	.sheet-media-box {
		position: relative;
		width: 140rpx;
		height: 140rpx;
		border-radius: 16rpx;
		overflow: hidden;
		background: #f2f3f5;
	}

	.sheet-media-img {
		width: 100%;
		height: 100%;
	}

	.sheet-media-loading {
		width: 100%;
		height: 100%;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 21rpx;
		color: #999999;
	}

	.sheet-media-remove {
		position: absolute;
		top: 6rpx;
		right: 6rpx;
		width: 36rpx;
		height: 36rpx;
		border-radius: 50%;
		background: rgba(0, 0, 0, 0.62);
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 26rpx;
		line-height: 1;
		color: #ffffff;
	}

	.sheet-image-btn {
		flex-shrink: 0;
		width: 64rpx;
		height: 64rpx;
		margin-right: 14rpx;
		border-radius: 50%;
		background: #f4f5f7;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.sheet-image-btn-hover {
		opacity: 0.6;
	}

	.sheet-image-icon {
		width: 40rpx;
		height: 40rpx;
	}

	.sheet-input-bar {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		padding: 16rpx 28rpx;
		padding-bottom: calc(16rpx + env(safe-area-inset-bottom));
		background: #ffffff;
		border-top: 1rpx solid #f2f2f4;
	}

	.sheet-input-wrap {
		flex: 1;
		height: 76rpx;
		padding: 0 28rpx;
		display: flex;
		align-items: center;
		border-radius: 999rpx;
		background: #f4f5f7;
	}

	.sheet-input {
		flex: 1;
		height: 76rpx;
		font-size: 26rpx;
		color: #222222;
	}

	.sheet-ph {
		color: #b5b5b5;
	}

	.sheet-send {
		flex-shrink: 0;
		height: 68rpx;
		margin-left: 16rpx;
		padding: 0 30rpx;
		border-radius: 999rpx;
		background: #ececef;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.sheet-send.on {
		background: #111111;
	}

	.sheet-send-hover {
		opacity: 0.75;
	}

	.sheet-send-text {
		font-size: 26rpx;
		font-weight: 500;
		color: #9a9a9a;
	}

	.sheet-send.on .sheet-send-text {
		color: #ffffff;
	}
</style>
