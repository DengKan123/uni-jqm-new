<template>
	<view class="page">
		<view class="status-bar-placeholder"></view>
		<view class="nav">
			<view class="back" hover-class="hover-dim" @click="goBack">
				<view class="back-arrow"></view>
			</view>
			<view class="search-box">
				<text class="search-icon">⌕</text>
				<input class="search-input" v-model="keyword" :focus="autoFocus" confirm-type="search"
					placeholder="搜索感兴趣的内容" placeholder-class="search-ph" @confirm="runSearch()" />
				<text v-if="keyword" class="clear" @click="clearKeyword">×</text>
			</view>
			<text class="cancel" @click="goBack">取消</text>
		</view>

		<view v-if="!searched" class="start-panel">
			<view v-if="history.length" class="block">
				<view class="block-head">
					<text class="block-title">最近搜索</text>
					<text class="block-action" @click="clearHistory">清空</text>
				</view>
				<view class="chips">
					<view v-for="item in history" :key="item" class="chip" @click="runSearch(item)">
						<text class="chip-text">{{ item }}</text>
					</view>
				</view>
			</view>
			<view class="block">
				<view class="block-head">
					<text class="block-title">热门话题</text>
				</view>
				<view class="chips">
					<view v-for="item in hotTopics" :key="item.id" class="chip hot" @click="runSearch(item.name)">
						<text class="chip-text"># {{ item.name }}</text>
					</view>
				</view>
			</view>
		</view>

		<view v-else class="result-panel">
			<view v-if="loading" class="state">
				<text class="state-text">搜索中…</text>
			</view>

			<view v-else-if="result.risk" class="risk-card">
				<text class="risk-icon">!</text>
				<view class="risk-body">
					<text class="risk-title">该搜索词存在风险</text>
					<text class="risk-text">{{ result.riskMessage || '该搜索词可能涉及违规或限制内容，请更换关键词后再试' }}</text>
				</view>
			</view>

			<template v-else>
				<view v-if="result.list && result.list.length" class="result-head">
					<text class="result-count">为你找到 {{ result.total }} 条内容</text>
				</view>

				<view v-if="result.list && result.list.length" class="card-list">
					<view class="card-col" v-for="(col, colIndex) in columns" :key="colIndex">
						<view class="card" v-for="item in col" :key="item.id" @click="openPost(item)">
							<view class="card-cover">
								<image class="cover-img" :src="item.cover" mode="aspectFill"></image>
								<view class="badge" :class="'badge-' + item.type">
									<text class="badge-text">{{ item.type === 'video' ? '视频' : (item.type === 'ai' ? 'AI' : '图文') }}</text>
								</view>
							</view>
							<view class="card-body">
								<text class="card-title">{{ item.title }}</text>
								<view class="card-footer">
									<view class="author">
										<image class="author-avatar" :src="item.author.avatar" mode="aspectFill"></image>
										<text class="author-name">{{ item.author.name }}</text>
									</view>
									<text class="like-num">♥ {{ formatLikes(item.stats.likes) }}</text>
								</view>
							</view>
						</view>
					</view>
				</view>

				<view v-else class="empty">
					<text class="empty-title">没有找到「{{ lastKeyword }}」相关内容</text>
					<text class="empty-tip">换个关键词试试，或看看这些相关内容</text>
					<view class="chips center">
						<view v-for="item in result.relatedKeywords" :key="item" class="chip" @click="runSearch(item)">
							<text class="chip-text"># {{ item }}</text>
						</view>
					</view>
				</view>
			</template>
		</view>
	</view>
</template>

<script>
	import {
		searchCommunity,
		getTopics
	} from '@/api/community.js'
	import {
		formatCount
	} from '@/common/format.js'

	const HISTORY_KEY = 'community_search_history'

	export default {
		data() {
			return {
				keyword: '',
				lastKeyword: '',
				autoFocus: true,
				searched: false,
				loading: false,
				history: [],
				hotTopics: [],
				result: {
					list: [],
					total: 0,
					relatedKeywords: [],
					risk: false,
					riskMessage: ''
				}
			}
		},
		computed: {
			columns() {
				const left = []
				const right = []
				;(this.result.list || []).forEach((item, index) => {
					if (index % 2 === 0) left.push(item)
					else right.push(item)
				})
				return [left, right]
			}
		},
		onLoad(options = {}) {
			this.history = uni.getStorageSync(HISTORY_KEY) || []
			if (options.keyword) {
				this.keyword = decodeURIComponent(options.keyword)
				this.$nextTick(() => this.runSearch())
			}
			getTopics({ limit: 12 }).then(list => {
				this.hotTopics = list || []
			}).catch(() => {})
		},
		methods: {
			formatLikes(value) {
				return formatCount(value)
			},
			runSearch(word) {
				const text = String(word || this.keyword || '').trim()
				if (!text) return
				this.keyword = text
				this.lastKeyword = text
				this.searched = true
				this.loading = true
				this.saveHistory(text)
				searchCommunity({
					keyword: text,
					page: 1,
					size: 30
				}).then(res => {
					this.result = Object.assign({
						list: [],
						total: 0,
						relatedKeywords: [],
						risk: false,
						riskMessage: ''
					}, res || {})
				}).catch(err => {
					this.result = {
						list: [],
						total: 0,
						relatedKeywords: [],
						risk: false,
						riskMessage: ''
					}
					uni.showToast({
						title: (err && err.message) || '搜索失败',
						icon: 'none'
					})
				}).then(() => {
					this.loading = false
				})
			},
			saveHistory(word) {
				const list = [word].concat((this.history || []).filter(item => item !== word)).slice(0, 8)
				this.history = list
				uni.setStorageSync(HISTORY_KEY, list)
			},
			clearHistory() {
				this.history = []
				uni.removeStorageSync(HISTORY_KEY)
			},
			clearKeyword() {
				this.keyword = ''
				this.searched = false
			},
			openPost(item) {
				const routes = {
					video: '/pages/community/video-detail?id=',
					article: '/pages/community/article-detail?id=',
					ai: '/pages/community/ai-chat?id='
				}
				const route = routes[item.type]
				if (!route) return
				const id = item.type === 'ai' ? item.characterId : item.id
				uni.navigateTo({
					url: route + encodeURIComponent(id)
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
		min-height: 100vh;
		background: #f5f6f8;
		padding-bottom: calc(80rpx + env(safe-area-inset-bottom));
	}

	.status-bar-placeholder {
		height: calc(var(--status-bar-height, 0px) + 20rpx);
	}

	.nav {
		display: flex;
		align-items: center;
		padding: 10rpx 24rpx 24rpx;
	}

	.back {
		width: 52rpx;
		height: 52rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.back-arrow {
		width: 20rpx;
		height: 20rpx;
		border-left: 4rpx solid #111;
		border-bottom: 4rpx solid #111;
		transform: rotate(45deg);
	}

	.search-box {
		flex: 1;
		height: 76rpx;
		margin: 0 18rpx;
		padding: 0 24rpx;
		border-radius: 999rpx;
		background: #111;
		display: flex;
		align-items: center;
	}

	.search-icon {
		font-size: 30rpx;
		color: #fff;
	}

	.search-input {
		flex: 1;
		height: 76rpx;
		margin-left: 12rpx;
		font-size: 26rpx;
		color: #fff;
		background: transparent;
	}

	.search-ph {
		color: rgba(255, 255, 255, 0.62);
	}

	.clear {
		font-size: 34rpx;
		color: rgba(255, 255, 255, 0.7);
		padding: 0 8rpx;
	}

	.cancel {
		font-size: 26rpx;
		color: #333;
	}

	.start-panel,
	.result-panel {
		padding: 10rpx 30rpx 0;
	}

	.block {
		margin-bottom: 42rpx;
	}

	.block-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 20rpx;
	}

	.block-title {
		font-size: 28rpx;
		font-weight: 700;
		color: #111;
	}

	.block-action {
		font-size: 22rpx;
		color: #999;
	}

	.chips {
		display: flex;
		flex-wrap: wrap;
	}

	.chips.center {
		justify-content: center;
		margin-top: 26rpx;
	}

	.chip {
		padding: 14rpx 24rpx;
		margin: 0 16rpx 16rpx 0;
		border-radius: 999rpx;
		background: #fff;
	}

	.chip.hot {
		background: #111;
	}

	.chip.hot .chip-text {
		color: #fff;
	}

	.chip-text {
		font-size: 24rpx;
		color: #333;
	}

	.state {
		padding: 100rpx 0;
		display: flex;
		justify-content: center;
	}

	.state-text {
		font-size: 26rpx;
		color: #999;
	}

	.risk-card {
		display: flex;
		align-items: flex-start;
		padding: 30rpx;
		border-radius: 24rpx;
		background: #fff2f0;
		border: 1rpx solid #ffd4cc;
	}

	.risk-icon {
		width: 44rpx;
		height: 44rpx;
		border-radius: 22rpx;
		background: #ff4d4f;
		color: #fff;
		font-size: 28rpx;
		font-weight: 700;
		text-align: center;
		line-height: 44rpx;
		margin-right: 18rpx;
	}

	.risk-body {
		flex: 1;
	}

	.risk-title {
		display: block;
		font-size: 28rpx;
		font-weight: 700;
		color: #b42318;
		margin-bottom: 10rpx;
	}

	.risk-text {
		font-size: 24rpx;
		line-height: 38rpx;
		color: #8a3a34;
	}

	.result-head {
		margin-bottom: 20rpx;
	}

	.result-count {
		font-size: 24rpx;
		color: #666;
	}

	.card-list {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
	}

	.card-col {
		width: 48.5%;
	}

	.card {
		margin-bottom: 24rpx;
		border-radius: 24rpx;
		background: #fff;
		overflow: hidden;
		box-shadow: 0 6rpx 20rpx rgba(0, 0, 0, 0.05);
	}

	.card-cover {
		position: relative;
		width: 100%;
		height: 300rpx;
		background: #eceef2;
	}

	.cover-img {
		width: 100%;
		height: 100%;
	}

	.badge {
		position: absolute;
		left: 12rpx;
		top: 12rpx;
		padding: 6rpx 12rpx;
		border-radius: 10rpx;
		background: rgba(0, 0, 0, 0.55);
	}

	.badge-text {
		font-size: 18rpx;
		color: #fff;
	}

	.card-body {
		padding: 16rpx 16rpx 18rpx;
	}

	.card-title {
		display: block;
		font-size: 24rpx;
		line-height: 34rpx;
		color: #111;
		max-height: 68rpx;
		overflow: hidden;
	}

	.card-footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-top: 14rpx;
	}

	.author {
		display: flex;
		align-items: center;
		flex: 1;
		min-width: 0;
	}

	.author-avatar {
		width: 32rpx;
		height: 32rpx;
		border-radius: 16rpx;
		background: #eee;
	}

	.author-name {
		flex: 1;
		margin-left: 8rpx;
		font-size: 20rpx;
		color: #666;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}

	.like-num {
		font-size: 20rpx;
		color: #888;
	}

	.empty {
		padding: 70rpx 20rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.empty-title {
		font-size: 28rpx;
		color: #222;
		font-weight: 600;
	}

	.empty-tip {
		margin-top: 12rpx;
		font-size: 24rpx;
		color: #999;
	}

	.hover-dim {
		opacity: 0.7;
	}
</style>
