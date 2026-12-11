<template>
	<view class="page">
		<view class="status-bar" :style="{ height: statusBarHeight + 'px', background: '#ffffff' }"></view>

		<!-- 顶部导航 -->
		<view class="nav">
			<view class="nav-back" @click="onBack">
				<image class="nav-back-ico" :src="toSrc(SVG_BACK)" mode="aspectFit" />
			</view>
			<text class="nav-title">互动消息</text>
			<view class="nav-right" @click="onReadAll">
				<text class="read-all-txt">全部已读</text>
			</view>
		</view>

		<!-- 筛选 tabs -->
		<view class="filter-tabs">
			<view class="filter-tab" :class="{ active: tab === 'all' }" @click="switchTab('all')">
				<text class="filter-tab-txt">全部</text>
			</view>
			<view class="filter-tab" :class="{ active: tab === 'like' }" @click="switchTab('like')">
				<text class="filter-tab-txt">赞与收藏</text>
			</view>
			<view class="filter-tab" :class="{ active: tab === 'comment' }" @click="switchTab('comment')">
				<text class="filter-tab-txt">评论</text>
			</view>
			<view class="filter-tab" :class="{ active: tab === 'social' }" @click="switchTab('social')">
				<text class="filter-tab-txt">关注访客</text>
			</view>
		</view>

		<!-- 消息列表 -->
		<view class="msg-list">
			<view class="msg-card" v-for="item in filteredList" :key="item.id" @click="onItemClick(item)">
				<view class="msg-top">
					<view class="avatar-wrap">
						<image class="avatar" :src="item.avatar" mode="aspectFill" />
						<view v-if="item.unread" class="unread-dot"></view>
					</view>
					<view class="msg-info">
						<view class="name-row">
							<text class="name">{{ item.name }}</text>
							<text v-if="item.count > 1" class="name-extra">等 {{ item.count }} 人</text>
						</view>
						<text class="desc">{{ item.desc }}</text>
						<text v-if="item.time" class="time">{{ item.time }}</text>
					</view>
					<!-- 右侧：缩略图 / 按钮 -->
					<image v-if="item.thumb" class="thumb" :src="item.thumb" mode="aspectFill" />
					<view v-else-if="item.action === 'back-follow'" class="pill-btn dark" @click.stop="onBackFollow(item)">
						<text class="pill-txt white">{{ item.followed ? '已回关' : '回关' }}</text>
					</view>
					<view v-else-if="item.action === 'view'" class="pill-btn light" @click.stop="onItemClick(item)">
						<text class="pill-txt">查看</text>
					</view>
				</view>
				<!-- 评论引用气泡 -->
				<view v-if="item.quote" class="quote-row">
					<text class="quote-txt">“{{ item.quote }}”</text>
					<text class="quote-time">{{ item.quoteTime }}</text>
				</view>
			</view>

			<view v-if="!filteredList.length" class="empty-state">
				<text class="empty-text">暂无互动消息</text>
			</view>
		</view>
	</view>
</template>

<script>
	const toSrc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

	const SVG_BACK =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M19 12H5'/><path d='M12 19l-7-7 7-7'/></svg>"

	export default {
		data() {
			return {
				SVG_BACK,
				statusBarHeight: 0,
				tab: 'all',
				msgList: [{
						id: 1,
						category: 'like',
						name: '阿听',
						avatar: '/static/role/role1.png',
						desc: '赞了你发布的动态「戴着手表和耳机一起听歌」',
						time: '13:25',
						unread: true,
						thumb: '/static/sq/1.png'
					},
					{
						id: 2,
						category: 'comment',
						name: '陈思远',
						avatar: '/static/role/role2.png',
						desc: '评论了你的动态',
						unread: true,
						thumb: '/static/sq/2.png',
						quote: '这首歌真的太好听了，求歌单！',
						quoteTime: '12:50'
					},
					{
						id: 3,
						category: 'like',
						name: '苏晚',
						avatar: '/static/role/role4.png',
						desc: '收藏了你发布的动态「秋日午后的光影抓拍」',
						time: '11:18',
						unread: true,
						thumb: '/static/sq/3.png'
					},
					{
						id: 4,
						category: 'social',
						type: 'follow',
						name: '美少女战士',
						avatar: '/static/icon/avatar.png',
						desc: '关注了你',
						time: '昨天 21:30',
						unread: true,
						action: 'back-follow',
						followed: false
					},
					{
						id: 5,
						category: 'social',
						type: 'visit',
						name: '凌夜',
						count: 3,
						avatar: '/static/role/role3.png',
						desc: '访问了你的个人主页',
						time: '昨天 19:05',
						unread: true,
						action: 'view'
					}
				]
			}
		},
		computed: {
			filteredList() {
				if (this.tab === 'all') return this.msgList
				if (this.tab === 'like') {
					return this.msgList.filter(item => item.category === 'like')
				}
				if (this.tab === 'comment') {
					return this.msgList.filter(item => item.category === 'comment')
				}
				return this.msgList.filter(item => item.category === 'social')
			}
		},
		onLoad() {
			try {
				const info = uni.getSystemInfoSync()
				this.statusBarHeight = Number(info.statusBarHeight || 0)
			} catch (e) {}
		},
		methods: {
			toSrc,
			onBack() {
				uni.navigateBack()
			},
			onReadAll() {
				this.msgList.forEach(item => {
					item.unread = false
				})
			},
			switchTab(tab) {
				if (this.tab === tab) return
				this.tab = tab
			},
			onItemClick(item) {
				item.unread = false
				if (item.type === 'follow') {
					return
				}
				uni.showToast({
					title: '动态详情开发中',
					icon: 'none'
				})
			},
			onBackFollow(item) {
				if (item.followed) return
				item.followed = true
				uni.showToast({
					title: '已回关',
					icon: 'none'
				})
			}
		}
	}
</script>

<style scoped>
	page {
		background: #f5f6f8;
	}

	.page {
		width: 100%;
		min-height: 100vh;
		background: #f5f6f8;
		box-sizing: border-box;
	}

	/* 顶部导航 */
	.nav {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 12rpx 32rpx;
		background: #ffffff;
	}

	.nav-back {
		width: 64rpx;
		height: 64rpx;
		display: flex;
		align-items: center;
	}

	.nav-back-ico {
		width: 44rpx;
		height: 44rpx;
	}

	.nav-title {
		font-size: 34rpx;
		font-weight: 600;
		color: #111;
	}

	.nav-right {
		width: 120rpx;
		height: 64rpx;
		display: flex;
		align-items: center;
		justify-content: flex-end;
	}

	.read-all-txt {
		font-size: 26rpx;
		color: #111;
	}

	/* 筛选 tabs */
	.filter-tabs {
		display: flex;
		gap: 18rpx;
		padding: 20rpx 32rpx 12rpx;
		background: #ffffff;
	}

	.filter-tab {
		height: 72rpx;
		padding: 0 32rpx;
		border-radius: 999rpx;
		background: #f5f6f8;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.filter-tab-txt {
		font-size: 26rpx;
		color: #333;
	}

	.filter-tab.active {
		background: #111;
	}

	.filter-tab.active .filter-tab-txt {
		color: #ffffff;
		font-weight: 500;
	}

	/* 消息列表 */
	.msg-list {
		padding: 24rpx;
	}

	.msg-card {
		background: #ffffff;
		border-radius: 28rpx;
		padding: 28rpx 32rpx;
		margin-bottom: 24rpx;
		box-shadow: 0 6rpx 24rpx rgba(17, 17, 17, 0.04);
	}

	.msg-top {
		display: flex;
		align-items: flex-start;
		gap: 24rpx;
	}

	.avatar-wrap {
		position: relative;
		width: 88rpx;
		height: 88rpx;
		flex-shrink: 0;
	}

	.avatar {
		width: 88rpx;
		height: 88rpx;
		border-radius: 50%;
		background: #eee;
	}

	.unread-dot {
		position: absolute;
		right: 0;
		top: 0;
		width: 18rpx;
		height: 18rpx;
		border-radius: 50%;
		background: #f43a4f;
	}

	.msg-info {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 10rpx;
	}

	.name-row {
		display: flex;
		align-items: center;
		gap: 10rpx;
	}

	.name {
		font-size: 30rpx;
		font-weight: 600;
		color: #111;
	}

	.name-extra {
		font-size: 30rpx;
		font-weight: 600;
		color: #111;
	}

	.desc {
		font-size: 26rpx;
		color: #9a9a9a;
		line-height: 1.5;
	}

	.time {
		font-size: 24rpx;
		color: #c2c2c2;
	}

	.thumb {
		width: 96rpx;
		height: 96rpx;
		border-radius: 16rpx;
		background: #eee;
		flex-shrink: 0;
	}

	/* 胶囊按钮 */
	.pill-btn {
		height: 72rpx;
		padding: 0 36rpx;
		border-radius: 999rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		align-self: center;
	}

	.pill-btn.dark {
		background: #111;
	}

	.pill-btn.light {
		background: #f2f2f4;
	}

	.pill-txt {
		font-size: 26rpx;
		color: #111;
	}

	.pill-txt.white {
		color: #ffffff;
	}

	/* 评论引用气泡 */
	.quote-row {
		margin-top: 20rpx;
		background: #f5f6f8;
		border-radius: 20rpx;
		padding: 22rpx 28rpx;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 20rpx;
	}

	.quote-txt {
		font-size: 26rpx;
		color: #555;
		line-height: 1.5;
	}

	.quote-time {
		font-size: 24rpx;
		color: #c2c2c2;
		flex-shrink: 0;
	}

	/* 空态 */
	.empty-state {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 120rpx 0;
	}

	.empty-text {
		font-size: 26rpx;
		color: #b0b0b0;
	}
</style>
