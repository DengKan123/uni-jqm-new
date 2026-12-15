<template>
	<view class="page">
		<page-nav :title="''" :bg="'#f7f8fa'" :fallback="'/pages/community/community'">
			<template v-slot:right>
				<image class="nav-more" :src="toSrc(SVG_MORE)" mode="aspectFit" @click="onMore"></image>
			</template>
		</page-nav>

		<scroll-view class="body" scroll-y>
			<!-- 用户信息 -->
			<view class="profile">
				<view class="avatar-wrap" @click="onAvatar">
					<image class="avatar" :src="avatar" mode="aspectFill" />
				</view>
				<text class="nickname">{{ name }}</text>
				<text class="uid">@{{ username }}</text>
			</view>

			<!-- 数据统计 -->
			<view class="stats">
				<view class="stat" v-for="s in stats" :key="s.label">
					<text class="stat-label">{{ s.label }}</text>
					<text class="stat-num">{{ s.value }}</text>
				</view>
			</view>

			<!-- 操作按钮 -->
			<view class="actions" v-if="!isSelf">
				<view class="action action-follow" :class="{ followed: following }" hover-class="hover-dim"
					@click="onFollow">
					<text class="action-txt" :class="{ light: !following }">{{ following ? '已关注' : '关注' }}</text>
				</view>
				<view class="action action-msg" hover-class="hover-dim" @click="onMessage">
					<text class="action-txt">发私信</text>
				</view>
			</view>

			<!-- 内容 Tabs -->
			<view class="tabs">
				<view class="tab-item" v-for="(t, i) in tabs" :key="t" :class="{ active: tabIndex === i }"
					@click="switchTab(i)">
					<text>{{ t }}</text>
				</view>
			</view>

			<!-- 双列瀑布流 -->
			<view v-if="loading" class="feed-state">
				<text class="state-text">加载中…</text>
			</view>
			<view v-else-if="!list.length" class="feed-state">
				<text class="state-text">TA还没有发布过动态</text>
			</view>
			<view v-else class="card-list">
				<view class="card-col" v-for="(col, ci) in columns" :key="ci">
					<community-card v-for="item in col" :key="item.id" :item="item" @click="onCardClick(item)"
						@like="onLike(item)"></community-card>
				</view>
			</view>
			<view class="list-bottom-space"></view>
		</scroll-view>
	</view>
</template>

<script>
	import pageNav from '@/pages/component/page-nav.vue'
	import communityCard from '@/pages/component/community-card.vue'
	import {
		getAuthorProfile,
		getFeed,
		followUser,
		likePost
	} from '@/api/community.js'
	import { useUserStore } from '@/store/user.js'

	const ROUTES = {
		video: '/pages/community/video-detail?id=',
		article: '/pages/community/article-detail?id=',
		ai: '/pages/community/ai-chat?id='
	}

	const SVG_MORE =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='#111111'><circle cx='5' cy='12' r='1.8'/><circle cx='12' cy='12' r='1.8'/><circle cx='19' cy='12' r='1.8'/></svg>"

	const toSrc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

	export default {
		components: {
			pageNav,
			communityCard
		},
		data() {
			return {
				SVG_MORE,
				authorId: '',
				name: '',
				avatar: '/static/icon/avatar.png',
				username: '',
				following: false,
				isSelf: false,
				tabIndex: 0,
				tabs: ['最近动态', '作品', '收藏'],
				stats: [{
						label: '粉丝',
						value: 0,
						key: 'fans'
					},
					{
						label: '关注',
						value: 0,
						key: 'follow'
					},
					{
						label: '获赞',
						value: 0,
						key: 'likes'
					},
					{
						label: '流量',
						value: 0,
						key: 'token'
					}
				],
				list: [],
				loading: true
			}
		},
		onLoad(options) {
			this.authorId = options.id || ''
		},
		onShow() {
			this.fetchProfile()
			this.fetchFeed()
		},
		computed: {
			columns() {
				const left = []
				const right = []
				this.list.forEach((item, index) => {
					index % 2 === 0 ? left.push(item) : right.push(item)
				})
				return [left, right]
			}
		},
		methods: {
			toSrc,
			fetchProfile() {
				if (!this.authorId) return
				getAuthorProfile({
					id: this.authorId
				}).then(profile => {
					if (!profile) return
					this.name = profile.name || '用户'
					this.avatar = profile.avatar || '/static/icon/avatar.png'
					this.username = profile.username || ''
					this.following = profile.following === true
					this.isSelf = profile.self === true
					this.setStatValue('fans', profile.fans)
					this.setStatValue('follow', profile.follow)
					this.setStatValue('likes', profile.likes)
					this.setStatValue('token', profile.token)
				}).catch(err => {
					uni.showToast({
						title: (err && err.message) || '资料加载失败',
						icon: 'none'
					})
				})
			},
			fetchFeed() {
				this.loading = true
				getFeed({
					tab: 'user',
					userId: this.authorId,
					size: 20
				}).then(res => {
					this.list = (res && res.list) || []
				}).catch(err => {
					uni.showToast({
						title: (err && err.message) || '动态加载失败',
						icon: 'none'
					})
				}).then(() => {
					this.loading = false
				})
			},
			setStatValue(key, value) {
				const stat = this.stats.find(s => s.key === key)
				if (stat) stat.value = value || 0
			},
			switchTab(index) {
				this.tabIndex = index
			},
			ensureLogin() {
				if (useUserStore().isLogin) return true
				uni.navigateTo({
					url: '/pages/login/login'
				})
				return false
			},
			onFollow() {
				if (!this.ensureLogin()) return
				const target = !this.following
				this.following = target
				followUser({
					targetId: this.authorId,
					following: target
				}).then(res => {
					if (res && typeof res.following === 'boolean') {
						this.following = res.following
					}
				}).catch(() => {
					this.following = !target
				})
			},
			onMessage() {
				if (!this.ensureLogin()) return
				uni.navigateTo({
					url: '/pages/message/chat?name=' + encodeURIComponent(this.name) +
						'&avatar=' + encodeURIComponent(this.avatar) +
						'&online=1&isAi=0&userId=' + this.authorId
				})
			},
			onMore() {
				if (this.isSelf) return
				uni.navigateTo({
					url: '/pages/my/report-user?targetUserId=' + this.authorId +
						'&name=' + encodeURIComponent(this.name) +
						'&avatar=' + encodeURIComponent(this.avatar) +
						'&username=' + encodeURIComponent(this.username)
				})
			},
			onAvatar() {
				uni.previewImage({
					urls: [this.avatar]
				})
			},
			onLike(item) {
				const liked = !item.liked
				item.liked = liked
				item.stats.likes += liked ? 1 : -1
				likePost({
					id: item.id,
					liked
				}).then(res => {
					if (res) {
						item.liked = res.liked
						if (res.stats) item.stats = res.stats
					}
				}).catch(() => {
					item.liked = !liked
					item.stats.likes += liked ? -1 : 1
				})
			},
			onCardClick(item) {
				const route = ROUTES[item.type]
				if (!route) return
				const id = item.type === 'ai' ? item.characterId : item.id
				uni.navigateTo({
					url: route + encodeURIComponent(id)
				})
			}
		}
	}
</script>

<style>
	page {
		background-color: #f7f8fa;
	}
</style>

<style scoped>
	.page {
		display: flex;
		flex-direction: column;
		height: 100vh;
		overflow: hidden;
		background-color: #f7f8fa;
		color: #0b0b0c;
		font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue',
			'Microsoft YaHei', sans-serif;
	}

	.nav-more {
		width: 44rpx;
		height: 44rpx;
	}

	.body {
		flex: 1;
		min-height: 0;
	}

	/* 用户信息 */
	.profile {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding-top: 48rpx;
	}

	.avatar-wrap {
		width: 168rpx;
		height: 168rpx;
	}

	.avatar {
		width: 100%;
		height: 100%;
		border-radius: 50%;
		border: 4rpx solid #0b0b0c;
		box-sizing: border-box;
		background-color: #eceef2;
	}

	.nickname {
		margin-top: 26rpx;
		font-size: 40rpx;
		font-weight: 700;
		color: #0b0b0c;
	}

	.uid {
		margin-top: 10rpx;
		font-size: 26rpx;
		color: #9a9aa0;
	}

	/* 数据统计 */
	.stats {
		display: flex;
		flex-direction: row;
		justify-content: center;
		align-items: center;
		margin-top: 40rpx;
		padding: 0 24rpx;
	}

	.stat {
		display: flex;
		flex-direction: row;
		align-items: baseline;
		margin: 0 22rpx;
	}

	.stat-label {
		font-size: 26rpx;
		color: #6f6f75;
	}

	.stat-num {
		margin-left: 10rpx;
		font-size: 30rpx;
		font-weight: 700;
		color: #0b0b0c;
	}

	/* 操作按钮 */
	.actions {
		display: flex;
		flex-direction: row;
		gap: 24rpx;
		margin-top: 44rpx;
		padding: 0 58rpx;
	}

	.action {
		flex: 1;
		height: 88rpx;
		border-radius: 18rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.hover-dim {
		opacity: 0.85;
	}

	.action-follow {
		background-color: #0b0b0c;
	}

	.action-follow.followed {
		background-color: #ffffff;
	}

	.action-msg {
		background-color: #ffffff;
		box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
	}

	.action-txt {
		font-size: 28rpx;
		font-weight: 500;
		color: #0b0b0c;
	}

	.action-txt.light {
		color: #ffffff;
	}

	/* 内容 Tabs */
	.tabs {
		display: flex;
		flex-direction: row;
		align-items: center;
		gap: 44rpx;
		margin-top: 56rpx;
		padding: 0 30rpx;
	}

	.tab-item {
		font-size: 30rpx;
		color: #9a9aa0;
		padding-bottom: 12rpx;
		border-bottom: 4rpx solid transparent;
	}

	.tab-item.active {
		color: #0b0b0c;
		font-weight: 700;
		border-bottom-color: #0b0b0c;
	}

	/* 双列瀑布流 */
	.feed-state {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 140rpx 0;
	}

	.state-text {
		font-size: 26rpx;
		color: #a0a0a0;
	}

	.card-list {
		display: flex;
		flex-direction: row;
		gap: 20rpx;
		margin-top: 20rpx;
		padding: 0 30rpx;
	}

	.card-col {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 24rpx;
	}

	.list-bottom-space {
		height: 60rpx;
	}
</style>
