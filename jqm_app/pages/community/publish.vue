<template>
	<view class="page">
		<view class="status-bar-placeholder"></view>
		<view class="nav">
			<view class="back" hover-class="hover-dim" @click="goBack">
				<view class="back-arrow"></view>
			</view>
			<text class="nav-title">发布</text>
			<view class="nav-space"></view>
		</view>

		<scroll-view class="scroll" scroll-y>
			<view class="editor-card">
				<input class="title-input" v-model="title" maxlength="80" placeholder="添加一个标题吧！"
					placeholder-class="title-ph" />
				<view class="line"></view>
				<textarea class="content-input" v-model="content" maxlength="5000" placeholder="分享自己的故事吧～"
					placeholder-class="content-ph" :auto-height="false" />
				<view class="media-grid">
					<template v-if="mediaType === 'image'">
						<view v-for="(item, index) in images" :key="item.path" class="media-item">
							<image class="media-img" :src="item.path" mode="aspectFill"></image>
							<view class="remove" @click.stop="removeImage(index)">×</view>
						</view>
					</template>

					<view v-if="mediaType === 'video' && video" class="media-item video-item">
						<image v-if="video.thumb" class="media-img" :src="video.thumb" mode="aspectFill" />
						<view v-else class="media-img video-placeholder">
							<text class="video-placeholder-text">视频</text>
						</view>
						<view class="video-tip">视频</view>
						<view class="remove" @click.stop="removeVideo">×</view>
					</view>

					<view v-if="canAddMedia" class="add-media" hover-class="hover-dim" @click="chooseMedia">
						<view class="camera">
							<view class="camera-top"></view>
							<view class="camera-body"></view>
						</view>
						<text class="add-text">{{ mediaType === 'video' ? '添加视频' : '添加图片' }}</text>
					</view>
				</view>
			</view>

			<view class="option-row">
				<view class="selected-topics">
					<view v-for="item in selectedTopics" :key="item.id" class="topic-pill">
						<text class="topic-hash">#</text>
						<text class="topic-text">{{ item.name }}</text>
						<text class="topic-remove" @click.stop="removeTopic(item)">×</text>
					</view>
					<view class="topic-add" hover-class="hover-dim" @click="openTopicPicker">＋</view>
				</view>
			</view>

			<view class="location-row" hover-class="hover-dim" @click="chooseLocation">
				<view class="pin">
					<view class="pin-dot"></view>
				</view>
				<text class="location-text">{{ location || '添加一个位置' }}</text>
				<text class="location-arrow">›</text>
			</view>

			<view class="publish-btn" :class="{ disabled: publishing }" hover-class="publish-hover" @click="submit">
				<text class="publish-text">{{ publishing ? '发布中…' : '发布动态' }}</text>
			</view>
		</scroll-view>

		<!-- 话题选择 -->
		<view v-if="topicPickerVisible" class="modal-mask" @click="closeTopicPicker">
			<view class="topic-modal" @click.stop>
				<view class="modal-head">
					<text class="modal-title">添加话题</text>
					<text class="modal-close" @click="closeTopicPicker">×</text>
				</view>
				<input class="topic-search" v-model="topicKeyword" placeholder="搜索或创建话题" placeholder-class="topic-ph"
					@confirm="filterTopics" />
				<scroll-view class="topic-list" scroll-y>
					<view v-for="item in filteredTopics" :key="item.id" class="topic-row"
						:class="{ selected: isSelected(item) }" @click="toggleTopic(item)">
						<text class="topic-row-hash">#</text>
						<text class="topic-row-name">{{ item.name }}</text>
						<text v-if="item.official" class="official">官方</text>
						<text v-if="item.heat > 0" class="topic-heat">🔥 {{ item.heat }}</text>
						<text class="topic-check">{{ isSelected(item) ? '✓' : '' }}</text>
					</view>
					<view v-if="!filteredTopics.length" class="topic-empty">
						<text class="topic-empty-text">没有找到话题</text>
						<view v-if="topicKeyword.trim()" class="create-here" hover-class="hover-dim"
							@click="createFromSearch">
							<text class="create-here-text">创建话题「{{ topicKeyword.trim() }}」</text>
						</view>
					</view>
				</scroll-view>
				<view class="topic-done" hover-class="hover-dim" @click="closeTopicPicker">
					<text class="topic-done-text">完成{{ selectedTopics.length ? '（' + selectedTopics.length + '）' : '' }}</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import {
		getTopics,
		createTopic,
		uploadCommunityFile,
		uploadCommunityCoverData,
		publishPost
	} from '@/api/community.js'

	export default {
		data() {
			return {
				title: '',
				content: '',
				mediaType: 'image',
				images: [],
				video: null,
				topics: [],
				selectedTopics: [],
				topicPickerVisible: false,
				topicKeyword: '',
				location: '',
				publishing: false,
				topicSearchTimer: null
			}
		},
		watch: {
			topicKeyword(value) {
				if (this.topicSearchTimer) clearTimeout(this.topicSearchTimer)
				const keyword = String(value || '').trim()
				if (!keyword) return
				// 话题搜索计入热度：停顿 500ms 后上报一次搜索
				this.topicSearchTimer = setTimeout(() => {
					getTopics({ keyword, limit: 30 }).catch(() => {})
				}, 500)
			}
		},
		computed: {
			canAddMedia() {
				if (this.mediaType === 'video') return !this.video
				return this.images.length < 9
			},
			filteredTopics() {
				const keyword = (this.topicKeyword || '').trim()
				if (!keyword) return this.topics.slice(0, 10)
				return this.topics.filter(item => item.name.includes(keyword))
			}
		},
		onLoad() {
			this.loadTopics()
		},
		onUnload() {
			if (this.topicSearchTimer) clearTimeout(this.topicSearchTimer)
		},
		methods: {
			loadTopics() {
				getTopics({ limit: 50 }).then(list => {
					this.topics = list || []
					if (!this.selectedTopics.length && this.topics.length) {
						const preferred = this.topics.find(item => item.name === '最近时刻') || this.topics[0]
						this.selectedTopics = [preferred]
					}
				}).catch(() => {})
			},
			chooseMedia() {
				uni.showActionSheet({
					itemList: ['选择图片', '选择视频'],
					success: res => {
						if (res.tapIndex === 0) this.chooseImages()
						else this.chooseVideo()
					}
				})
			},
			chooseImages() {
				const go = () => {
					uni.chooseImage({
						count: Math.max(1, 9 - this.images.length),
						sizeType: ['compressed'],
						sourceType: ['album', 'camera'],
						success: res => {
							const paths = res.tempFilePaths || []
							this.images = this.images.concat(paths.map(path => ({
								path
							}))).slice(0, 9)
							this.mediaType = 'image'
						}
					})
				}
				if (this.video) {
					uni.showModal({
						title: '切换为图片',
						content: '图片和视频只能发布一种，切换后会移除已选视频。',
						success: res => {
							if (res.confirm) {
								this.video = null
								go()
							}
						}
					})
					return
				}
				go()
			},
			chooseVideo() {
				const go = () => {
					uni.chooseVideo({
						sourceType: ['album', 'camera'],
						compressed: true,
						maxDuration: 60,
						success: res => {
							this.video = {
								path: res.tempFilePath,
								thumb: res.thumbTempFilePath || ''
							}
							this.mediaType = 'video'
						}
					})
				}
				if (this.images.length) {
					uni.showModal({
						title: '切换为视频',
						content: '图片和视频只能发布一种，切换后会移除已选图片。',
						success: res => {
							if (res.confirm) {
								this.images = []
								go()
							}
						}
					})
					return
				}
				go()
			},
			removeImage(index) {
				this.images.splice(index, 1)
			},
			captureVideoFrame(filePath) {
				return new Promise(resolve => {
					try {
						const video = document.createElement('video')
						video.src = filePath
						video.muted = true
						video.preload = 'auto'
						video.onloadeddata = () => {
							try { video.currentTime = 0.1 } catch (e) { resolve(this.drawVideoFrame(video)) }
						}
						video.onseeked = () => resolve(this.drawVideoFrame(video))
						video.onerror = () => resolve('')
					} catch (e) {
						resolve('')
					}
				})
			},
			drawVideoFrame(video) {
				try {
					const canvas = document.createElement('canvas')
					canvas.width = video.videoWidth
					canvas.height = video.videoHeight
					if (!canvas.width || !canvas.height) return ''
					canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height)
					return canvas.toDataURL('image/jpeg', 0.8)
				} catch (e) {
					return ''
				}
			},
			removeVideo() {
				this.video = null
			},
			openTopicPicker() {
				this.topicKeyword = ''
				this.topicPickerVisible = true
				this.loadTopics()
			},
			closeTopicPicker() {
				this.topicPickerVisible = false
			},
			filterTopics() {},
			selectTopic(item) {
				this.toggleTopic(item)
			},
			isSelected(item) {
				return this.selectedTopics.some(topic => topic.id === item.id)
			},
			toggleTopic(item) {
				if (this.isSelected(item)) {
					this.removeTopic(item)
					return
				}
				if (this.selectedTopics.length >= 5) {
					uni.showToast({
						title: '最多添加 5 个话题',
						icon: 'none'
					})
					return
				}
				this.selectedTopics.push(item)
			},
			removeTopic(item) {
				this.selectedTopics = this.selectedTopics.filter(topic => topic.id !== item.id)
			},
			createFromSearch() {
				const name = (this.topicKeyword || '').trim().replace(/^#+/, '')
				if (!name) return
				createTopic({
					name
				}).then(topic => {
					const exists = this.topics.find(item => item.id === topic.id)
					if (!exists) this.topics.unshift(topic)
					if (!this.isSelected(topic)) {
						if (this.selectedTopics.length >= 5) {
							uni.showToast({
								title: '最多添加 5 个话题',
								icon: 'none'
							})
							return
						}
						this.selectedTopics.push(topic)
					}
					this.topicKeyword = ''
					uni.showToast({
						title: '话题已添加',
						icon: 'none'
					})
				}).catch(err => {
					uni.showToast({
						title: (err && err.message) || '创建话题失败',
						icon: 'none'
					})
				})
			},
			chooseLocation() {
				uni.chooseLocation({
					success: res => {
						this.location = res.name || res.address || ''
					},
					fail: () => {
						uni.showToast({
							title: '当前环境无法打开地图，请稍后再试',
							icon: 'none'
						})
					}
				})
			},
			validate() {
				if (!this.title.trim()) return '请填写标题'
				if (!this.content.trim()) return '请填写正文'
				if (this.mediaType === 'video' && !this.video) return '请选择视频'
				if (this.mediaType === 'image' && !this.images.length) return '请至少选择一张图片'
				return ''
			},
			async submit() {
				if (this.publishing) return
				const error = this.validate()
				if (error) {
					uni.showToast({
						title: error,
						icon: 'none'
					})
					return
				}
				this.publishing = true
				uni.showLoading({
					title: '上传中…',
					mask: true
				})
				try {
					let mediaUrls = []
					let videoUrl = ''
					let coverUrl = ''
					if (this.mediaType === 'video') {
						const videoRes = await uploadCommunityFile({
							filePath: this.video.path,
							type: 'video'
						})
						videoUrl = videoRes.url
						if (this.video.thumb) {
							const coverRes = await uploadCommunityFile({
								filePath: this.video.thumb,
								type: 'image'
							})
							coverUrl = coverRes.url
						}
						if (!coverUrl) {
							// #ifdef H5
							const frame = await this.captureVideoFrame(this.video.path)
							if (frame) {
								const coverRes = await uploadCommunityCoverData(frame)
								coverUrl = coverRes.url
							}
							// #endif
						}
						if (!coverUrl) {
							throw new Error('视频封面生成失败，请重新选择视频')
						}
					} else {
						for (const item of this.images) {
							const res = await uploadCommunityFile({
								filePath: item.path,
								type: 'image'
							})
							mediaUrls.push(res.url)
						}
						coverUrl = mediaUrls[0] || ''
					}

					uni.showLoading({
						title: '审核中…',
						mask: true
					})
					const created = await publishPost({
						title: this.title.trim(),
						content: this.content.trim(),
						mediaType: this.mediaType,
						mediaUrls,
						videoUrl,
						coverUrl,
						topicId: this.selectedTopics.length ? this.selectedTopics[0].id : null,
						topicName: this.selectedTopics.length ? this.selectedTopics[0].name : '',
						topicIds: this.selectedTopics.map(item => item.id),
						topicNames: this.selectedTopics.map(item => item.name),
						location: this.location
					})
					uni.hideLoading()
					if (created && created.auditState === 2) {
						uni.showModal({
							title: '审核未通过',
							content: (created.auditReason || '内容包含违规信息，未通过系统审核') +
								'\n\n该内容仅你自己可见，可在个人中心查看。',
							showCancel: false,
							confirmText: '知道了'
						})
						return
					}
					if (created && created.auditState === 0) {
						uni.showModal({
							title: '审核中',
							content: '内容正在审核，审核通过后会展示在社区。',
							showCancel: false,
							confirmText: '知道了'
						})
						return
					}
					uni.setStorageSync('community_need_refresh', '1')
					uni.showToast({
						title: '发布成功',
						icon: 'success'
					})
					setTimeout(() => {
						uni.navigateBack({
							delta: 1
						})
					}, 700)
				} catch (e) {
					uni.hideLoading()
					const message = String((e && e.message) || '')
					if (message.includes('401') || /unauthorized|登录/i.test(message)) {
						uni.showModal({
							title: '请先登录',
							content: '登录后才能上传图片、视频并发布动态。',
							confirmText: '去登录',
							success: res => {
								if (res.confirm) {
									uni.navigateTo({
										url: '/pages/login/login'
									})
								}
							}
						})
						return
					}
					uni.showToast({
						title: message || '发布失败',
						icon: 'none'
					})
				} finally {
					this.publishing = false
				}
			},
			goBack() {
				uni.navigateBack({
					delta: 1
				})
			}
		}
	}
</script>

<style scoped>
	.page {
		min-height: 100vh;
		background: #f5f6f8;
	}

	.status-bar-placeholder {
		height: calc(var(--status-bar-height, 0px) + 10rpx);
	}

	.nav {
		height: 90rpx;
		padding: 0 28rpx;
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.back,
	.nav-space {
		width: 52rpx;
		height: 52rpx;
		display: flex;
		align-items: center;
	}

	.back-arrow {
		width: 22rpx;
		height: 22rpx;
		border-left: 4rpx solid #111;
		border-bottom: 4rpx solid #111;
		transform: rotate(45deg);
	}

	.nav-title {
		font-size: 32rpx;
		font-weight: 600;
		color: #111;
	}

	.scroll {
		height: calc(100vh - 140rpx - var(--status-bar-height, 0px));
		box-sizing: border-box;
		padding-bottom: 180rpx;
	}

	.editor-card {
		margin: 18rpx 24rpx 0;
		padding: 28rpx 28rpx 24rpx;
		background: #fff;
		border-radius: 28rpx;
	}

	.title-input {
		height: 72rpx;
		font-size: 34rpx;
		font-weight: 600;
		color: #111;
	}

	.title-ph {
		color: #999;
	}

	.line {
		height: 1rpx;
		margin: 12rpx 0 18rpx;
		background: #f0f0f0;
	}

	.content-input {
		width: 100%;
		height: 280rpx;
		font-size: 26rpx;
		line-height: 42rpx;
		color: #222;
	}

	.content-ph {
		color: #aaa;
	}

	.media-grid {
		display: flex;
		flex-wrap: wrap;
		margin-top: 16rpx;
	}

	.media-item,
	.add-media {
		position: relative;
		width: 176rpx;
		height: 176rpx;
		margin: 0 16rpx 16rpx 0;
		border-radius: 20rpx;
		overflow: hidden;
		background: #f5f5f5;
	}

	.media-img {
		width: 100%;
		height: 100%;
	}

	.video-item .media-img {
		background: #000;
	}

	.video-placeholder {
		display: flex;
		align-items: center;
		justify-content: center;
		background: #111;
	}

	.video-placeholder-text {
		font-size: 22rpx;
		color: rgba(255, 255, 255, 0.7);
	}

	.video-tip {
		position: absolute;
		left: 12rpx;
		bottom: 10rpx;
		padding: 4rpx 10rpx;
		border-radius: 8rpx;
		background: rgba(0, 0, 0, 0.55);
		font-size: 18rpx;
		color: #fff;
	}

	.remove {
		position: absolute;
		right: 8rpx;
		top: 8rpx;
		width: 38rpx;
		height: 38rpx;
		border-radius: 19rpx;
		background: rgba(0, 0, 0, 0.65);
		color: #fff;
		font-size: 28rpx;
		line-height: 38rpx;
		text-align: center;
	}

	.add-media {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		border: 2rpx dashed #ddd;
		background: #fafafa;
	}

	.camera {
		position: relative;
		width: 46rpx;
		height: 38rpx;
	}

	.camera-body {
		position: absolute;
		left: 0;
		bottom: 0;
		width: 46rpx;
		height: 30rpx;
		border-radius: 6rpx;
		background: #111;
	}

	.camera-top {
		position: absolute;
		left: 14rpx;
		top: 0;
		width: 18rpx;
		height: 12rpx;
		border-radius: 4rpx 4rpx 0 0;
		background: #111;
	}

	.add-text {
		margin-top: 12rpx;
		font-size: 20rpx;
		color: #999;
	}

	.option-row {
		display: flex;
		align-items: flex-start;
		margin: 26rpx 24rpx 0;
	}

	.selected-topics {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		flex: 1;
	}

	.topic-pill {
		display: flex;
		align-items: center;
		max-width: 100%;
		margin: 0 12rpx 12rpx 0;
		padding: 16rpx 22rpx;
		border-radius: 999rpx;
		background: #111;
	}

	.topic-hash {
		font-size: 26rpx;
		color: #fff;
		margin-right: 8rpx;
	}

	.topic-text {
		font-size: 24rpx;
		color: #fff;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}

	.topic-remove {
		margin-left: 10rpx;
		font-size: 28rpx;
		line-height: 28rpx;
		color: rgba(255, 255, 255, 0.7);
	}

	.topic-add {
		width: 68rpx;
		height: 68rpx;
		margin: 0 12rpx 12rpx 0;
		border-radius: 34rpx;
		background: #fff;
		font-size: 34rpx;
		line-height: 68rpx;
		text-align: center;
		color: #333;
	}

	.location-row {
		display: flex;
		align-items: center;
		margin: 22rpx 24rpx 0;
		padding: 22rpx 24rpx;
		border-radius: 18rpx;
		background: #fff;
	}

	.pin {
		position: relative;
		width: 26rpx;
		height: 26rpx;
		border-radius: 13rpx 13rpx 13rpx 0;
		transform: rotate(-45deg);
		border: 3rpx solid #111;
	}

	.pin-dot {
		position: absolute;
		left: 7rpx;
		top: 7rpx;
		width: 6rpx;
		height: 6rpx;
		border-radius: 3rpx;
		background: #111;
	}

	.location-text {
		flex: 1;
		margin-left: 22rpx;
		font-size: 24rpx;
		color: #333;
	}

	.location-arrow {
		font-size: 34rpx;
		color: #bbb;
	}

	.publish-btn {
		position: fixed;
		left: 24rpx;
		right: 24rpx;
		bottom: calc(34rpx + env(safe-area-inset-bottom));
		z-index: 5;
		height: 96rpx;
		border-radius: 48rpx;
		background: #111;
		display: flex;
		align-items: center;
		justify-content: center;
		box-shadow: 0 10rpx 30rpx rgba(0, 0, 0, 0.16);
	}

	.publish-btn.disabled {
		opacity: 0.55;
	}

	.publish-hover {
		opacity: 0.85;
	}

	.publish-text {
		font-size: 30rpx;
		font-weight: 600;
		color: #fff;
	}

	.modal-mask {
		position: fixed;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		z-index: 100;
		background: rgba(0, 0, 0, 0.45);
		display: flex;
		align-items: flex-end;
	}

	.topic-modal {
		width: 100%;
		max-height: 84vh;
		background: #fff;
		border-radius: 30rpx 30rpx 0 0;
		padding: 28rpx 28rpx calc(28rpx + env(safe-area-inset-bottom));
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
	}

	.modal-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.modal-title {
		font-size: 30rpx;
		font-weight: 700;
		color: #111;
	}

	.modal-close {
		font-size: 40rpx;
		color: #999;
		padding: 0 8rpx;
	}

	.topic-search {
		height: 76rpx;
		margin-top: 22rpx;
		padding: 0 24rpx;
		border-radius: 999rpx;
		background: #f3f3f3;
		font-size: 24rpx;
	}

	.topic-ph {
		color: #aaa;
	}

	.topic-list {
		height: 38vh;
		max-height: 38vh;
		margin-top: 16rpx;
	}

	.topic-row {
		display: flex;
		align-items: center;
		padding: 22rpx 4rpx;
		border-bottom: 1rpx solid #f2f2f2;
	}

	.topic-row.selected {
		background: #f5f7fa;
	}

	.topic-check {
		margin-left: auto;
		font-size: 28rpx;
		color: #111;
	}

	.topic-empty {
		padding: 40rpx 0;
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.topic-empty-text {
		font-size: 24rpx;
		color: #999;
	}

	.create-here {
		margin-top: 26rpx;
		padding: 18rpx 34rpx;
		border-radius: 999rpx;
		background: #111;
	}

	.create-here-text {
		font-size: 24rpx;
		color: #fff;
	}

	.topic-done {
		height: 88rpx;
		margin-top: 18rpx;
		border-radius: 44rpx;
		background: #111;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.topic-done-text {
		font-size: 28rpx;
		color: #fff;
	}

	.topic-row-hash {
		font-size: 28rpx;
		color: #111;
		margin-right: 8rpx;
	}

	.topic-row-name {
		font-size: 26rpx;
		color: #111;
	}

	.official {
		margin-left: 12rpx;
		padding: 3rpx 10rpx;
		border-radius: 6rpx;
		background: #f1f3f5;
		font-size: 18rpx;
		color: #888;
	}

	.topic-heat {
		margin-left: 14rpx;
		font-size: 20rpx;
		color: #ff6b3d;
	}

	.hover-dim {
		opacity: 0.7;
	}
</style>
