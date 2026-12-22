<template>
	<view class="pc-section">
		<view class="pc-head">
			<view class="pc-title-wrap">
				<view class="pc-title-mark" :style="{ background: accentColor }"></view>
				<text class="pc-title">同类评论区</text>
				<text class="pc-type-chip">{{ typeLabel }}</text>
			</view>
			<view class="pc-all" hover-class="tap-dim" @click="openAll">
				<text>全部</text><text class="pc-arrow">›</text>
			</view>
		</view>
		<text class="pc-rule">只展示热度最高的评论，点击「全部」进入完整交流区。</text>

		<view v-if="loading" class="pc-state"><text>评论加载中…</text></view>
		<view v-else-if="error" class="pc-state pc-error">
			<text>{{ error }}</text>
			<text class="pc-retry" @click="loadTopComment">重试</text>
		</view>
		<template v-else>
			<view v-if="!list.length" class="pc-empty"><text>还没有同类留言，来写第一条吧。</text></view>
			<view v-for="item in list" :key="'pc-' + item.id" class="pc-comment" @click="openAll">
				<image v-if="item.avatarUrl" class="pc-avatar" :src="item.avatarUrl" mode="aspectFill"></image>
				<view v-else class="pc-avatar pc-avatar-fallback"><text>{{ initialOf(item.userName) }}</text></view>
				<view class="pc-comment-main">
					<view class="pc-comment-head">
						<text class="pc-name">{{ item.userName }}</text>
						<text v-if="item.mine" class="pc-mine">我</text>
						<text class="pc-time">{{ item.time }}</text>
					</view>
					<text class="pc-content">{{ item.content }}</text>
					<view class="pc-metrics">
						<text class="pc-metric">赞 {{ item.likeCount || 0 }}</text>
						<text class="pc-metric">回复 {{ item.replyCount || 0 }}</text>
						<text class="pc-metric pc-heat">热度 {{ item.hotScore || 0 }}</text>
					</view>
				</view>
			</view>
			<view class="pc-community-link" hover-class="tap-dim" @click="openAll">
				<text class="pc-community-main">同类交流地</text>
				<text class="pc-community-more">{{ participantCount || 0 }}人在讨论 ›</text>
			</view>
		</template>
	</view>
</template>

<script>
	import { getAstrologyPersonalityComments } from '@/api/community.js'
	import {
		personalityRoomMeta, savePersonalityCommentContext
	} from '@/common/astro/personalityTypes.js'

	export default {
		name: 'astrology-personality-comments',
		props: {
			dimension: { type: String, default: '' },
			typeKey: { type: String, default: '' },
			typeLabel: { type: String, default: '' },
			accentColor: { type: String, default: '#f0c982' },
			reloadVersion: { type: Number, default: 0 },
			summary: { type: String, default: '' }
		},
		data() {
			return {
				loading: true,
				list: [],
				total: 0,
				participantCount: 0,
				error: '',
				requestSeq: 0
			}
		},
		computed: {
			reloadKey() {
				return this.dimension + '|' + this.typeKey + '|' + this.reloadVersion
			}
		},
		watch: {
			reloadKey: {
				immediate: true,
				handler() { this.loadTopComment() }
			}
		},
		methods: {
			initialOf(name) {
				const text = String(name || '星').trim()
				return text ? text.slice(0, 1) : '星'
			},
			async loadTopComment() {
				if (!this.typeKey) return
				const seq = ++this.requestSeq
				this.loading = true
				this.error = ''
				try {
					const result = await getAstrologyPersonalityComments({
						dimension: this.dimension,
						typeKey: this.typeKey,
						page: 1,
						size: 1,
						sort: 'hot'
					})
					if (seq !== this.requestSeq) return
					this.list = (result && result.list) || []
					this.total = (result && result.total) || 0
					this.participantCount = (result && result.participantCount) || 0
					this.error = ''
				} catch (e) {
					if (seq === this.requestSeq) {
						this.error = (e && (e.message || e.msg)) || '评论加载失败，请稍后再试'
					}
				} finally {
					if (seq === this.requestSeq) this.loading = false
				}
			},
			openAll() {
				const meta = personalityRoomMeta(this.dimension, this.typeKey)
				savePersonalityCommentContext({
					dimension: this.dimension,
					typeKey: this.typeKey,
					typeLabel: meta.typeLabel || this.typeLabel,
					signLabel: meta.signLabel,
					summary: this.summary || ''
				})
				uni.navigateTo({
					url: '/pages/community/astrology-personality-comments?dimension='
						+ encodeURIComponent(this.dimension) + '&typeKey=' + encodeURIComponent(this.typeKey)
				})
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

	.pc-all {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		padding: 5rpx 0 5rpx 15rpx;
		font-size: 21rpx;
		line-height: 1.4;
		color: #cbb18a;
	}

	.pc-arrow {
		margin-left: 4rpx;
		font-size: 28rpx;
		line-height: 1;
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

	.pc-comment {
		display: flex;
		align-items: flex-start;
		margin-top: 17rpx;
		padding: 18rpx 17rpx 15rpx;
		border-radius: 19rpx;
		border: 1rpx solid rgba(228, 204, 162, 0.11);
		background: rgba(255, 255, 255, 0.035);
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

	.pc-comment-main {
		flex: 1;
		min-width: 0;
		margin-left: 17rpx;
	}

	.pc-comment-head {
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

	.pc-metrics {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		margin-top: 11rpx;
	}

	.pc-metric {
		margin-right: 18rpx;
		font-size: 19rpx;
		line-height: 1.4;
		color: #9083a7;
	}

	.pc-heat {
		color: #c9ac7d;
	}

	.pc-community-link {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-top: 17rpx;
		padding: 17rpx 17rpx;
		border-radius: 19rpx;
		border: 1rpx solid rgba(223, 195, 143, 0.15);
		background: rgba(212, 178, 112, 0.06);
	}

	.pc-community-main {
		font-size: 22rpx;
		line-height: 1.4;
		color: #d8bd92;
	}

	.pc-community-more {
		flex-shrink: 0;
		margin-left: 10rpx;
		font-size: 20rpx;
		line-height: 1.4;
		color: #a691a9;
	}
</style>
