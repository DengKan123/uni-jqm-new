<template>
	<view class="apc-page">
		<view class="apc-glow apc-glow-a"></view>
		<view class="apc-glow apc-glow-b"></view>
		<view class="apc-topbar">
			<view class="apc-back" hover-class="tap-dim" @click="goBack"><text>‹</text></view>
			<text class="apc-topbar-title">{{ roomMeta.typeLabel || '同类交流区' }}</text>
			<view class="apc-back-placeholder"></view>
		</view>

		<scroll-view scroll-y class="apc-scroll" :show-scrollbar="false">
			<view class="apc-inner">
				<view class="apc-title-block">
					<text class="apc-kicker">PERSONALITY COMMUNITY</text>
					<text class="apc-title">{{ roomHeadline }}</text>
					<text class="apc-subtitle">同类交流地 · {{ roomMeta.typeLabel }}交流区</text>
				</view>

				<view class="apc-summary glass">
					<text class="apc-summary-text">{{ summary }}</text>
				</view>

				<view class="apc-list-head">
					<text class="apc-list-title">全部评论（{{ total }}）</text>
					<view class="apc-sort-tabs">
						<text class="apc-sort-tab" :class="{ active: sort === 'hot' }" @click="changeSort('hot')">最热</text>
						<text class="apc-sort-tab" :class="{ active: sort === 'new' }" @click="changeSort('new')">最新</text>
					</view>
				</view>

				<view v-if="canComment" class="apc-composer glass">
					<view v-if="replyTarget" class="apc-replying">
						<text>回复 @{{ replyTarget.userName }}</text>
						<text class="apc-cancel-reply" @click="cancelReply">取消回复</text>
					</view>
					<textarea v-model="draft" class="apc-textarea" maxlength="300" auto-height
						:placeholder="replyTarget ? '说说你的回应…' : '哪一点符合你？分享一段自己的经历吧'"
						placeholder-class="apc-placeholder"></textarea>
					<view class="apc-composer-foot">
						<text class="apc-draft-count">{{ draft.length }}/300</text>
						<view class="apc-send" :class="{ disabled: submitting || !draft.trim() }" hover-class="tap-dim" @click="submit">
							<text>{{ submitting ? '发布中' : '发布' }}</text>
						</view>
					</view>
				</view>
				<view v-else class="apc-locked glass">
					<text>{{ canCommentHint }}</text>
				</view>

				<view v-if="loading" class="apc-state"><text>评论加载中…</text></view>
				<view v-else-if="error" class="apc-state apc-error">
					<text>{{ error }}</text>
					<text class="apc-retry" @click="loadComments(true)">重试</text>
				</view>
				<template v-else>
					<view v-if="!list.length" class="apc-empty glass">
						<text class="apc-empty-main">还没有{{ roomMeta.typeLabel }}同类的留言</text>
						<text class="apc-empty-sub">来写下第一条，把此刻的真实感受留在这里。</text>
					</view>
					<view v-for="comment in list" :key="'apc-' + comment.id" class="apc-comment glass">
						<view class="apc-comment-row">
							<image v-if="comment.avatarUrl" class="apc-avatar" :src="comment.avatarUrl" mode="aspectFill"></image>
							<view v-else class="apc-avatar apc-avatar-fallback"><text>{{ initialOf(comment.userName) }}</text></view>
							<view class="apc-comment-main">
								<view class="apc-comment-head">
									<text class="apc-name">{{ comment.userName }}</text>
									<text v-if="comment.mine" class="apc-mine">我</text>
									<text class="apc-time">{{ comment.time }}</text>
								</view>
								<text class="apc-content">{{ comment.content }}</text>
								<view class="apc-actions">
									<view class="apc-action" :class="{ liked: comment.liked }" @click="toggleLike(comment)">
										<text>{{ comment.liked ? '♥ 已赞' : '♡ 赞' }} {{ comment.likeCount || 0 }}</text>
									</view>
									<view class="apc-action" @click="startReply(comment)">
										<text>回复 {{ comment.replyCount || 0 }}</text>
									</view>
									<text class="apc-hot">热度 {{ comment.hotScore || 0 }}</text>
								</view>
							</view>
						</view>

						<view v-if="comment.replies && comment.replies.length" class="apc-replies">
							<view v-for="reply in shownReplies(comment)" :key="'apc-reply-' + reply.id" class="apc-reply">
								<image v-if="reply.avatarUrl" class="apc-reply-avatar" :src="reply.avatarUrl" mode="aspectFill"></image>
								<view v-else class="apc-reply-avatar apc-avatar-fallback"><text>{{ initialOf(reply.userName) }}</text></view>
								<view class="apc-reply-main">
									<view class="apc-comment-head">
										<text class="apc-name">{{ reply.userName }}</text>
										<text v-if="reply.mine" class="apc-mine">我</text>
										<text class="apc-time">{{ reply.time }}</text>
									</view>
									<text class="apc-reply-content"><text v-if="reply.replyToName" class="apc-reply-to">回复 @{{ reply.replyToName }}：</text>{{ reply.content }}</text>
									<view class="apc-actions apc-actions-reply">
										<view class="apc-action" :class="{ liked: reply.liked }" @click="toggleLike(reply)">
											<text>{{ reply.liked ? '♥ 已赞' : '♡ 赞' }} {{ reply.likeCount || 0 }}</text>
										</view>
									</view>
								</view>
							</view>
							<view v-if="comment.replies.length > 2" class="apc-replies-toggle" @click="toggleReplies(comment.id)">
								<text>{{ isRepliesExpanded(comment.id) ? '收起回复' : '展开更多回复（' + (comment.replies.length - 2) + '）' }}</text>
							</view>
						</view>
					</view>

					<view v-if="hasMore" class="apc-more" hover-class="tap-dim" @click="loadComments(false)">
						<text>{{ loadingMore ? '加载中…' : '加载更多评论' }}</text>
					</view>
					<view v-else-if="list.length" class="apc-end"><text>已经看到全部评论了</text></view>
				</template>
				<view class="apc-bottom-space"></view>
			</view>
		</scroll-view>
	</view>
</template>

<script>
	import {
		getAstrologyPersonalityComments,
		addAstrologyPersonalityComment,
		toggleAstrologyPersonalityCommentLike
	} from '@/api/community.js'
	import {
		personalityRoomMeta, personalityRoomHeadline, readPersonalityCommentContext
	} from '@/common/astro/personalityTypes.js'

	function safeDecode(value) {
		const text = String(value || '')
		try {
			return decodeURIComponent(text)
		} catch (e) {
			return text
		}
	}

	export default {
		data() {
			return {
				dimension: '',
				typeKey: '',
				roomMeta: personalityRoomMeta('', ''),
				summary: '',
				sort: 'hot',
				list: [],
				page: 1,
				size: 20,
				total: 0,
				hasMore: false,
				loading: true,
				loadingMore: false,
				error: '',
				canComment: false,
				draft: '',
				submitting: false,
				replyTarget: null,
				expandedReplies: [],
				likingIds: {},
				requestSeq: 0,
				shownOnce: false
			}
		},
		computed: {
			roomHeadline() {
				return personalityRoomHeadline(this.roomMeta)
			},
			canCommentHint() {
				if (!this.roomMeta.typeLabel) return '评论区参数无效，请返回星盘重新进入。'
				return '只有当前为「' + this.roomMeta.typeLabel + '」且登录有效的人，才能在这里评论和点赞。'
			}
		},
		onLoad(options) {
			this.dimension = safeDecode(options && options.dimension)
			this.typeKey = safeDecode(options && options.typeKey)
			this.roomMeta = personalityRoomMeta(this.dimension, this.typeKey)
			const context = readPersonalityCommentContext(this.dimension, this.typeKey)
			if (context && context.typeLabel) {
				this.roomMeta = Object.assign({}, this.roomMeta, { typeLabel: context.typeLabel })
			}
			this.summary = (context && context.summary) || this.roomMeta.description
			this.loadComments(true)
		},
		onShow() {
			if (this.shownOnce && this.dimension && this.typeKey) this.loadComments(true)
			this.shownOnce = true
		},
		methods: {
			goBack() {
				const pages = getCurrentPages()
				if (pages.length > 1) {
					uni.navigateBack()
				} else {
					uni.reLaunch({ url: '/pages/community/astrology-chart' })
				}
			},
			initialOf(name) {
				const text = String(name || '星').trim()
				return text ? text.slice(0, 1) : '星'
			},
			async loadComments(reset = true) {
				if (!this.dimension || !this.typeKey) {
					this.loading = false
					this.error = '评论区参数无效，请返回星盘重新进入'
					return
				}
				const seq = ++this.requestSeq
				if (reset) {
					this.loading = true
					this.error = ''
				} else {
					this.loadingMore = true
				}
				try {
					const result = await getAstrologyPersonalityComments({
						dimension: this.dimension,
						typeKey: this.typeKey,
						page: reset ? 1 : this.page + 1,
						size: this.size,
						sort: this.sort
					})
					if (seq !== this.requestSeq) return
					const incoming = (result && result.list) || []
					this.list = reset ? incoming : this.list.concat(incoming)
					this.page = (result && result.page) || 1
					this.total = (result && result.total) || 0
					this.hasMore = !!(result && result.hasMore)
					this.canComment = !!(result && result.canComment)
					this.error = ''
					if (reset) this.expandedReplies = []
				} catch (e) {
					if (seq === this.requestSeq) {
						this.error = (e && (e.message || e.msg)) || '评论加载失败，请稍后再试'
					}
				} finally {
					if (seq === this.requestSeq) {
						this.loading = false
						this.loadingMore = false
					}
				}
			},
			changeSort(sort) {
				const next = sort === 'new' ? 'new' : 'hot'
				if (next === this.sort) return
				this.sort = next
				this.loadComments(true)
			},
			isRepliesExpanded(commentId) {
				return this.expandedReplies.indexOf(commentId) !== -1
			},
			shownReplies(comment) {
				const replies = comment.replies || []
				if (this.isRepliesExpanded(comment.id)) return replies
				return replies.slice(0, 2)
			},
			toggleReplies(commentId) {
				const index = this.expandedReplies.indexOf(commentId)
				if (index === -1) this.expandedReplies.push(commentId)
				else this.expandedReplies.splice(index, 1)
			},
			startReply(comment) {
				if (!this.canComment) {
					uni.showToast({ title: '只有同类型且登录有效的人才能回复', icon: 'none' })
					return
				}
				this.replyTarget = comment
			},
			cancelReply() {
				this.replyTarget = null
			},
			async submit() {
				if (this.submitting || !this.canComment) return
				const content = String(this.draft || '').trim()
				if (!content) {
					uni.showToast({ title: '先写点什么再发布吧', icon: 'none' })
					return
				}
				if (content.length > 300) {
					uni.showToast({ title: '评论最多 300 个字', icon: 'none' })
					return
				}
				this.submitting = true
				try {
					await addAstrologyPersonalityComment({
						dimension: this.dimension,
						typeKey: this.typeKey,
						content,
						parentId: this.replyTarget ? this.replyTarget.id : 0
					})
					const wasReply = !!this.replyTarget
					this.draft = ''
					this.replyTarget = null
					this.expandedReplies = []
					uni.showToast({ title: wasReply ? '回复已发布' : '评论已发布', icon: 'none' })
					await this.loadComments(true)
				} catch (e) {
					const message = (e && (e.message || e.msg)) || '发布失败，请稍后再试'
					uni.showToast({ title: String(message).slice(0, 80), icon: 'none' })
				} finally {
					this.submitting = false
				}
			},
			async toggleLike(comment) {
				if (!this.canComment) {
					uni.showToast({ title: this.canCommentHint, icon: 'none' })
					return
				}
				if (this.likingIds[comment.id]) return
				this.likingIds[comment.id] = true
				try {
					const result = await toggleAstrologyPersonalityCommentLike({ commentId: comment.id })
					comment.liked = !!(result && result.liked)
					comment.likeCount = (result && result.likeCount) || 0
					if (comment.parentId === 0 || comment.parentId === undefined) {
						comment.replyCount = (result && result.replyCount) || 0
						comment.hotScore = (result && result.hotScore) || 0
						if (this.sort === 'hot') this.sortHotList()
					}
				} catch (e) {
					uni.showToast({ title: (e && (e.message || e.msg)) || '点赞失败，请稍后再试', icon: 'none' })
				} finally {
					delete this.likingIds[comment.id]
				}
			},
			sortHotList() {
				this.list.sort((a, b) => {
					const scoreDiff = (b.hotScore || 0) - (a.hotScore || 0)
					if (scoreDiff !== 0) return scoreDiff
					const timeDiff = (b.createdAt || 0) - (a.createdAt || 0)
					if (timeDiff !== 0) return timeDiff
					return (b.id || 0) - (a.id || 0)
				})
			}
		}
	}
</script>

<style scoped>
	.apc-page {
		position: relative;
		display: flex;
		flex-direction: column;
		height: 100vh;
		overflow: hidden;
		box-sizing: border-box;
		color: #f1e6d2;
		background-color: #070512;
		background-image: linear-gradient(180deg, #171132 0%, #0d0922 42%, #070511 100%);
		font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
	}

	.apc-glow {
		position: absolute;
		border-radius: 50%;
		pointer-events: none;
	}

	.apc-glow-a {
		left: -280rpx;
		top: -200rpx;
		width: 800rpx;
		height: 800rpx;
		background: radial-gradient(circle, rgba(110, 83, 239, 0.24), rgba(110, 83, 239, 0) 68%);
	}

	.apc-glow-b {
		right: -260rpx;
		top: 460rpx;
		width: 680rpx;
		height: 680rpx;
		background: radial-gradient(circle, rgba(97, 172, 214, 0.12), rgba(97, 172, 214, 0) 68%);
	}

	.tap-dim {
		opacity: 0.65;
	}

	.apc-topbar {
		position: relative;
		z-index: 5;
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: calc(var(--status-bar-height, 0px) + 18rpx) 26rpx 12rpx;
		box-sizing: border-box;
	}

	.apc-back {
		display: flex;
		align-items: center;
		justify-content: flex-start;
		width: 80rpx;
		height: 72rpx;
		font-size: 58rpx;
		line-height: 1;
		color: #eadcc7;
	}

	.apc-back-placeholder {
		width: 80rpx;
		height: 72rpx;
	}

	.apc-topbar-title {
		flex: 1;
		text-align: center;
		font-family: 'Songti SC', 'STSong', 'Noto Serif SC', serif;
		font-size: 30rpx;
		font-weight: 700;
		letter-spacing: 2rpx;
		color: #efdfc4;
	}

	.apc-scroll {
		position: relative;
		z-index: 1;
		flex: 1;
		min-height: 0;
	}

	.apc-inner {
		padding: 26rpx 26rpx 0;
		box-sizing: border-box;
	}

	.apc-title-block {
		padding: 3rpx 3rpx 24rpx;
	}

	.apc-kicker {
		display: block;
		font-size: 19rpx;
		line-height: 1.4;
		letter-spacing: 4rpx;
		color: #9384b4;
	}

	.apc-title {
		display: block;
		margin-top: 12rpx;
		font-family: 'Songti SC', 'STSong', 'Noto Serif SC', serif;
		font-size: 43rpx;
		font-weight: 700;
		line-height: 1.45;
		letter-spacing: 1rpx;
		color: #f4e2bd;
	}

	.apc-subtitle {
		display: block;
		margin-top: 9rpx;
		font-size: 21rpx;
		line-height: 1.6;
		color: #8f82a8;
	}

	.glass {
		border: 1rpx solid rgba(228, 204, 162, 0.14);
		background: rgba(26, 20, 54, 0.6);
		box-shadow: 0 12rpx 38rpx rgba(4, 3, 13, 0.16);
		box-sizing: border-box;
	}

	.apc-summary {
		padding: 25rpx 25rpx;
		border-radius: 24rpx;
	}

	.apc-summary-text {
		display: block;
		font-size: 25rpx;
		line-height: 1.9;
		color: #d6c7dc;
		white-space: pre-wrap;
		word-break: break-word;
	}

	.apc-list-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 34rpx 3rpx 16rpx;
	}

	.apc-list-title {
		font-family: 'Songti SC', 'STSong', 'Noto Serif SC', serif;
		font-size: 31rpx;
		font-weight: 700;
		line-height: 1.4;
		color: #efddc0;
	}

	.apc-sort-tabs {
		display: flex;
		align-items: center;
	}

	.apc-sort-tab {
		margin-left: 25rpx;
		padding-bottom: 5rpx;
		border-bottom: 3rpx solid transparent;
		font-size: 23rpx;
		line-height: 1.4;
		color: #9587ad;
	}

	.apc-sort-tab.active {
		border-bottom-color: #d9b986;
		color: #f0d4a4;
	}

	.apc-composer {
		padding: 19rpx 20rpx 15rpx;
		border-radius: 23rpx;
	}

	.apc-replying {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding-bottom: 11rpx;
		font-size: 20rpx;
		line-height: 1.4;
		color: #c6ad87;
	}

	.apc-cancel-reply {
		padding-left: 20rpx;
		color: #9082ac;
	}

	.apc-textarea {
		width: 100%;
		min-height: 63rpx;
		max-height: 220rpx;
		padding: 2rpx 0;
		font-size: 24rpx;
		line-height: 1.7;
		color: #e6d8c1;
		background: transparent;
		box-sizing: border-box;
	}

	.apc-placeholder {
		color: #827496;
	}

	.apc-composer-foot {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-top: 10rpx;
	}

	.apc-draft-count {
		font-size: 18rpx;
		line-height: 1.4;
		color: #817497;
	}

	.apc-send {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 118rpx;
		height: 58rpx;
		border-radius: 17rpx;
		background: rgba(220, 185, 119, 0.2);
		font-size: 23rpx;
		color: #efd09a;
	}

	.apc-send.disabled {
		background: rgba(255, 255, 255, 0.055);
		color: #7d7391;
	}

	.apc-locked {
		padding: 22rpx 23rpx;
		border-radius: 21rpx;
		font-size: 22rpx;
		line-height: 1.7;
		color: #a596bb;
	}

	.apc-state {
		display: flex;
		align-items: center;
		padding: 36rpx 8rpx 20rpx;
		font-size: 23rpx;
		line-height: 1.6;
		color: #a698bc;
	}

	.apc-error {
		flex-wrap: wrap;
		color: #e4a3af;
	}

	.apc-retry {
		margin-left: 18rpx;
		color: #e9cda0;
		text-decoration: underline;
	}

	.apc-empty {
		margin-top: 8rpx;
		padding: 40rpx 25rpx;
		border-radius: 23rpx;
	}

	.apc-empty-main {
		display: block;
		font-size: 25rpx;
		line-height: 1.6;
		color: #c9b6d5;
	}

	.apc-empty-sub {
		display: block;
		margin-top: 8rpx;
		font-size: 21rpx;
		line-height: 1.7;
		color: #887b9f;
	}

	.apc-comment {
		margin-top: 16rpx;
		padding: 22rpx 20rpx 18rpx;
		border-radius: 23rpx;
	}

	.apc-comment-row {
		display: flex;
		align-items: flex-start;
	}

	.apc-avatar {
		flex-shrink: 0;
		width: 64rpx;
		height: 64rpx;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.08);
	}

	.apc-avatar-fallback {
		display: flex;
		align-items: center;
		justify-content: center;
		background: linear-gradient(140deg, #d0b991, #8b78bd);
		font-size: 26rpx;
		font-weight: 600;
		color: #221934;
	}

	.apc-comment-main {
		flex: 1;
		min-width: 0;
		margin-left: 17rpx;
	}

	.apc-comment-head {
		display: flex;
		align-items: center;
	}

	.apc-name {
		flex-shrink: 0;
		font-size: 23rpx;
		line-height: 1.4;
		color: #d6c2a5;
	}

	.apc-mine {
		margin-left: 8rpx;
		padding: 1rpx 8rpx;
		border-radius: 6rpx;
		background: rgba(100, 214, 238, 0.11);
		font-size: 17rpx;
		line-height: 1.4;
		color: #92dfee;
	}

	.apc-time {
		margin-left: auto;
		padding-left: 12rpx;
		font-size: 19rpx;
		line-height: 1.4;
		color: #817596;
		white-space: nowrap;
	}

	.apc-content {
		display: block;
		margin-top: 8rpx;
		font-size: 25rpx;
		line-height: 1.8;
		color: #dacde0;
		white-space: pre-wrap;
		word-break: break-word;
	}

	.apc-actions {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		margin-top: 10rpx;
	}

	.apc-action {
		margin-right: 24rpx;
		padding: 5rpx 0;
		font-size: 21rpx;
		line-height: 1.4;
		color: #9c8eb4;
	}

	.apc-action.liked {
		color: #f1a5af;
	}

	.apc-hot {
		margin-left: auto;
		font-size: 19rpx;
		line-height: 1.4;
		color: #bca678;
		white-space: nowrap;
	}

	.apc-replies {
		margin-top: 16rpx;
		margin-left: 80rpx;
		padding: 4rpx 15rpx 6rpx;
		border-radius: 17rpx;
		background: rgba(255, 255, 255, 0.038);
	}

	.apc-reply {
		display: flex;
		align-items: flex-start;
		padding: 13rpx 0;
		border-bottom: 1rpx solid rgba(255, 255, 255, 0.05);
	}

	.apc-reply:last-child {
		border-bottom: 0;
	}

	.apc-reply-avatar {
		flex-shrink: 0;
		width: 44rpx;
		height: 44rpx;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.08);
	}

	.apc-reply-main {
		flex: 1;
		min-width: 0;
		margin-left: 12rpx;
	}

	.apc-reply-content {
		display: block;
		margin-top: 5rpx;
		font-size: 23rpx;
		line-height: 1.7;
		color: #d2c4db;
		white-space: pre-wrap;
		word-break: break-word;
	}

	.apc-reply-to {
		color: #b7a2c4;
	}

	.apc-actions-reply {
		margin-top: 3rpx;
	}

	.apc-actions-reply .apc-action {
		font-size: 19rpx;
	}

	.apc-replies-toggle {
		padding: 15rpx 0 8rpx;
		font-size: 20rpx;
		line-height: 1.4;
		color: #c2a878;
	}

	.apc-more {
		display: flex;
		align-items: center;
		justify-content: center;
		height: 86rpx;
		margin-top: 12rpx;
		font-size: 22rpx;
		color: #c3ad86;
	}

	.apc-end {
		padding: 28rpx 0 10rpx;
		text-align: center;
		font-size: 19rpx;
		line-height: 1.5;
		color: #7f7396;
	}

	.apc-bottom-space {
		height: calc(48rpx + env(safe-area-inset-bottom));
	}
</style>
