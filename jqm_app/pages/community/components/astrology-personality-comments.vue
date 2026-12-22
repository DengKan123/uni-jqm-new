<template>
	<view class="pc-section">
		<view class="pc-head">
			<view class="pc-title-wrap">
				<view class="pc-title-mark" :style="{ background: accentColor }"></view>
				<text class="pc-title">同类评论区</text>
				<text class="pc-type-chip">{{ typeLabel }}</text>
			</view>
			<text class="pc-count">{{ total }} 条</text>
		</view>
		<text class="pc-rule">只有当前为「{{ typeLabel }}」的人可以在这里评论交流。</text>

		<view v-if="loading" class="pc-state"><text>评论加载中…</text></view>
		<view v-else-if="error" class="pc-state pc-error">
			<text>{{ error }}</text>
			<text class="pc-retry" @click="loadComments(true)">重试</text>
		</view>
		<template v-else>
			<view v-if="!list.length" class="pc-empty"><text>还没有同类留言，来写第一条吧。</text></view>
			<view v-for="item in list" :key="'pc-' + item.id" class="pc-item">
				<image v-if="item.avatarUrl" class="pc-avatar" :src="item.avatarUrl" mode="aspectFill"></image>
				<view v-else class="pc-avatar pc-avatar-fallback"><text>{{ initialOf(item.userName) }}</text></view>
				<view class="pc-item-main">
					<view class="pc-item-head">
						<text class="pc-name">{{ item.userName }}</text>
						<text v-if="item.mine" class="pc-mine">我</text>
						<text class="pc-time">{{ item.time }}</text>
					</view>
					<text class="pc-content">{{ item.content }}</text>
				</view>
			</view>
			<view v-if="hasMore" class="pc-more" hover-class="tap-dim" @click="loadMore">
				<text>{{ loadingMore ? '加载中…' : '查看更多评论' }}</text>
			</view>
			<view v-if="canComment" class="pc-compose">
				<input v-model="draft" class="pc-input" type="text" maxlength="300" confirm-type="send"
					:placeholder="'以「' + typeLabel + '」身份说点什么…'" placeholder-class="pc-placeholder"
					@confirm="submit" />
				<view class="pc-send" :class="{ disabled: submitting || !draft.trim() }" hover-class="tap-dim" @click="submit">
					<text>{{ submitting ? '发布中' : '发布' }}</text>
				</view>
			</view>
			<view v-else class="pc-locked">
				<text>{{ lockedHint }}</text>
			</view>
		</template>
	</view>
</template>

<script>
	import {
		getAstrologyPersonalityComments,
		addAstrologyPersonalityComment
	} from '@/api/community.js'

	export default {
		name: 'astrology-personality-comments',
		props: {
			dimension: { type: String, default: '' },
			typeKey: { type: String, default: '' },
			typeLabel: { type: String, default: '' },
			accentColor: { type: String, default: '#f0c982' },
			reloadVersion: { type: Number, default: 0 }
		},
		data() {
			return {
				loading: true,
				loadingMore: false,
				submitting: false,
				list: [],
				page: 1,
				total: 0,
				hasMore: false,
				canComment: false,
				currentPolarityType: '',
				currentElementType: '',
				error: '',
				draft: '',
				requestSeq: 0
			}
		},
		computed: {
			reloadKey() {
				return this.dimension + '|' + this.typeKey + '|' + this.reloadVersion
			},
			lockedHint() {
				if (!this.currentPolarityType && !this.currentElementType) {
					return '完成当前命盘的本命解读并同步人格后，才能在这里评论交流。'
				}
				return '你当前的性格 / 人格与这个评论区不一致，只有「' + this.typeLabel + '」可以在这里评论。'
			}
		},
		watch: {
			reloadKey: {
				immediate: true,
				handler() { this.loadComments(true) }
			}
		},
		methods: {
			initialOf(name) {
				const text = String(name || '星').trim()
				return text ? text.slice(0, 1) : '星'
			},
			async loadComments(reset = true) {
				if (!this.typeKey) return
				const seq = ++this.requestSeq
				if (reset) {
					this.loading = true
					this.error = ''
					this.page = 1
				} else {
					this.loadingMore = true
				}
				try {
					const result = await getAstrologyPersonalityComments({
						dimension: this.dimension,
						typeKey: this.typeKey,
						page: reset ? 1 : this.page + 1,
						size: 20
					})
					if (seq !== this.requestSeq) return
					const incoming = (result && result.list) || []
					this.list = reset ? incoming : this.list.concat(incoming)
					this.page = (result && result.page) || 1
					this.total = (result && result.total) || 0
					this.hasMore = !!(result && result.hasMore)
					this.canComment = !!(result && result.canComment)
					this.currentPolarityType = (result && result.currentPolarityType) || ''
					this.currentElementType = (result && result.currentElementType) || ''
					this.error = ''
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
			async loadMore() {
				if (!this.hasMore || this.loadingMore || this.loading) return
				await this.loadComments(false)
			},
			async submit() {
				const content = String(this.draft || '').trim()
				if (this.submitting || !this.canComment) return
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
					const result = await addAstrologyPersonalityComment({
						dimension: this.dimension,
						typeKey: this.typeKey,
						content
					})
					if (result && result.comment) {
						this.list.unshift(result.comment)
						this.total = result.total !== undefined ? result.total : this.total + 1
						this.hasMore = this.list.length < this.total
						this.draft = ''
						uni.showToast({ title: '已发布到同类型交流区', icon: 'none' })
					}
				} catch (e) {
					const message = (e && (e.message || e.msg)) || '发布失败，请稍后再试'
					this.error = ''
					uni.showToast({ title: String(message).slice(0, 80), icon: 'none' })
					if (/当前|同步|身份|类型/.test(String(message))) this.canComment = false
				} finally {
					this.submitting = false
				}
			}
		}
	}
</script>

<style scoped>
	.pc-section {
		margin-top: 24rpx;
		padding-top: 22rpx;
		border-top: 1rpx solid rgba(228, 204, 162, 0.13);
	}

	.pc-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.pc-title-wrap {
		display: flex;
		align-items: center;
		min-width: 0;
	}

	.pc-title-mark {
		flex-shrink: 0;
		width: 7rpx;
		height: 25rpx;
		margin-right: 11rpx;
		border-radius: 999rpx;
	}

	.pc-title {
		font-size: 27rpx;
		font-weight: 600;
		line-height: 1.4;
		letter-spacing: 1rpx;
		color: #ead9bd;
	}

	.pc-type-chip {
		margin-left: 10rpx;
		padding: 4rpx 13rpx;
		border: 1rpx solid rgba(223, 195, 143, 0.22);
		border-radius: 999rpx;
		background: rgba(212, 178, 112, 0.08);
		font-size: 19rpx;
		line-height: 1.4;
		color: #d8c098;
	}

	.pc-count {
		flex-shrink: 0;
		font-size: 20rpx;
		line-height: 1.4;
		color: #9d8fb7;
	}

	.pc-rule {
		display: block;
		margin-top: 9rpx;
		font-size: 20rpx;
		line-height: 1.6;
		color: #8f82a8;
	}

	.pc-state {
		display: flex;
		align-items: center;
		padding: 24rpx 0 12rpx;
		font-size: 22rpx;
		line-height: 1.5;
		color: #a79abd;
	}

	.pc-error {
		flex-wrap: wrap;
		color: #e1a0ac;
	}

	.pc-retry {
		margin-left: 18rpx;
		color: #e9cda0;
		text-decoration: underline;
	}

	.pc-empty {
		padding: 27rpx 0 18rpx;
		font-size: 22rpx;
		line-height: 1.6;
		color: #9184aa;
	}

	.pc-item {
		display: flex;
		align-items: flex-start;
		padding: 19rpx 0 3rpx;
	}

	.pc-avatar {
		flex-shrink: 0;
		width: 58rpx;
		height: 58rpx;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.08);
	}

	.pc-avatar-fallback {
		display: flex;
		align-items: center;
		justify-content: center;
		background: linear-gradient(140deg, #d0b991, #8b78bd);
		font-size: 24rpx;
		font-weight: 600;
		color: #221934;
	}

	.pc-item-main {
		flex: 1;
		min-width: 0;
		margin-left: 17rpx;
	}

	.pc-item-head {
		display: flex;
		align-items: center;
	}

	.pc-name {
		flex-shrink: 0;
		font-size: 22rpx;
		line-height: 1.4;
		color: #d4c2a5;
	}

	.pc-mine {
		margin-left: 8rpx;
		padding: 1rpx 8rpx;
		border-radius: 6rpx;
		background: rgba(100, 214, 238, 0.11);
		font-size: 17rpx;
		line-height: 1.4;
		color: #92dfee;
	}

	.pc-time {
		margin-left: auto;
		padding-left: 12rpx;
		font-size: 19rpx;
		line-height: 1.4;
		color: #83769b;
		white-space: nowrap;
	}

	.pc-content {
		display: block;
		margin-top: 7rpx;
		font-size: 24rpx;
		line-height: 1.7;
		color: #d7cadd;
		word-break: break-all;
	}

	.pc-more {
		padding: 18rpx 0 4rpx;
		text-align: center;
		font-size: 21rpx;
		line-height: 1.4;
		color: #c0a87e;
	}

	.pc-compose {
		display: flex;
		align-items: center;
		margin-top: 16rpx;
		padding: 7rpx 8rpx 7rpx 19rpx;
		border-radius: 23rpx;
		border: 1rpx solid rgba(228, 204, 162, 0.16);
		background: rgba(255, 255, 255, 0.047);
		box-sizing: border-box;
	}

	.pc-input {
		flex: 1;
		min-width: 0;
		height: 63rpx;
		padding: 0;
		font-size: 23rpx;
		line-height: 63rpx;
		color: #e8d9c2;
		background: transparent;
	}

	.pc-placeholder {
		color: #827694;
	}

	.pc-send {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 108rpx;
		height: 60rpx;
		margin-left: 10rpx;
		border-radius: 17rpx;
		background: rgba(220, 185, 119, 0.19);
		font-size: 22rpx;
		color: #edcf98;
	}

	.pc-send.disabled {
		background: rgba(255, 255, 255, 0.055);
		color: #7d7391;
	}

	.pc-locked {
		margin-top: 17rpx;
		padding: 18rpx 20rpx;
		border-radius: 19rpx;
		border: 1rpx dashed rgba(227, 196, 139, 0.19);
		font-size: 21rpx;
		line-height: 1.65;
		color: #9e91b5;
	}
</style>
