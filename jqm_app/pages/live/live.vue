<template>
	<view class="page">
		<view class="status-bar"></view>

		<!-- 顶部导航 -->
		<view class="nav">
			<view class="nav-back" hover-class="nav-back-hover" @click="goBack">
				<view class="arrow-left"></view>
			</view>
			<text class="nav-title">直播连线</text>
		</view>

		<!-- LIVE + 搜索 -->
		<view class="search-row">
			<view class="live-badge">
				<text class="live-txt">LIVE</text>
			</view>
			<view class="search-box">
				<view class="search-ico"></view>
				<input class="search-input" v-model="keyword" type="text" confirm-type="search" placeholder="搜索达人"
					placeholder-class="search-ph" @confirm="onSearchConfirm" />
				<view v-if="keyword" class="search-clear" @click="clearKeyword">
					<text class="clear-txt">×</text>
				</view>
			</view>
		</view>

		<!-- 连线类型 -->
		<view class="tabs">
			<view class="tab" :class="{ on: tabIndex === 0 }" @click="switchTab(0)">
				<text class="tab-txt">匹配连线</text>
			</view>
			<view class="tab" :class="{ on: tabIndex === 1 }" @click="switchTab(1)">
				<text class="tab-txt">私人连线</text>
			</view>
		</view>

		<!-- 筛选栏 -->
		<view class="filters">
			<view class="filter" @click="openSheet('sort')">
				<text class="filter-txt strong">{{ sortLabel }}</text>
			</view>
			<view class="filter" :class="{ active: skill !== 'all' }" @click="openSheet('skill')">
				<text class="filter-txt">{{ skillLabel }}</text>
				<view class="chevron"></view>
			</view>
			<view class="filter" :class="{ active: topic !== 'all' }" @click="openSheet('topic')">
				<text class="filter-txt">{{ topicLabel }}</text>
				<view class="chevron"></view>
			</view>
			<view class="filter" :class="{ active: filterMode !== 'all' }" @click="openSheet('filter')">
				<text class="filter-txt">{{ filterLabel }}</text>
				<view class="chevron"></view>
			</view>
		</view>

		<!-- 导师列表 -->
		<view v-if="tabIndex === 0 && visibleList.length" class="grid">
			<view class="card" v-for="item in visibleList" :key="item.id">
				<view class="card-top">
					<text class="card-tag">{{ item.tag }}</text>
					<view class="card-online">
						<view class="person-ico"></view>
						<text class="online-num">{{ item.online }}</text>
					</view>
				</view>

				<view class="voice-row">
					<view class="avatar">
						<image v-if="item.avatars[0]" class="avatar-img" :src="item.avatars[0]" mode="aspectFill" />
						<view v-else class="ghost">
							<view class="ghost-head"></view>
							<view class="ghost-body"></view>
						</view>
					</view>

					<view class="wave">
						<view class="wave-bars">
							<view class="bar" v-for="(h, i) in waveBars" :key="i"
								:style="{ height: h + 'rpx', animationDelay: (i * 0.07) + 's' }"></view>
						</view>
						<text class="wave-label" :class="{ idle: item.status === 'idle' }">{{ item.status === 'answering' ? '解答中' : '空闲中' }}</text>
					</view>

					<view class="avatar">
						<image v-if="item.avatars[1]" class="avatar-img" :src="item.avatars[1]" mode="aspectFill" />
						<view v-else class="ghost">
							<view class="ghost-head"></view>
							<view class="ghost-body"></view>
						</view>
					</view>
				</view>

				<view class="name-row">
					<text class="name">{{ item.name }}</text>
					<text class="level">lv.{{ item.level }}</text>
				</view>

				<view class="stats">
					<view class="stat">
						<text class="stat-label">近期连麦</text>
						<text class="stat-num">{{ item.sessions }}</text>
					</view>
					<view class="stat">
						<text class="stat-label">近期好评</text>
						<text class="stat-num">{{ item.praise }}%</text>
					</view>
				</view>

				<view class="cta" hover-class="cta-hover" @click="connect(item)">
					<view class="call-ico">
						<view class="dot"></view>
						<view class="dot"></view>
						<view class="dot"></view>
					</view>
					<text class="cta-txt">{{ ctaText(item) }}</text>
				</view>
			</view>
		</view>

		<!-- 私人连线列表 -->
		<view v-if="tabIndex === 1 && visibleList.length" class="private-list">
			<view class="pcard" v-for="item in visibleList" :key="item.id" hover-class="pcard-hover"
				@click="openRoom(item)">
				<view class="pcard-top">
					<view class="pcard-avatar">
						<image class="pcard-img" :src="item.avatar" mode="aspectFill" />
						<view class="pcard-dot"></view>
					</view>
					<view class="pcard-info">
						<text class="pcard-name">{{ item.name }}</text>
						<text class="pcard-role">{{ item.role }}</text>
					</view>
					<view class="pcard-chat" hover-class="pcard-chat-hover" @click.stop="openRoom(item)">
						<view class="chat-ico">
							<view class="chat-dot"></view>
							<view class="chat-dot"></view>
							<view class="chat-dot"></view>
						</view>
					</view>
				</view>
				<view class="pcard-tags">
					<view class="ptag">
						<text class="ptag-k">近期连麦</text>
						<text class="ptag-v">{{ item.sessions }}</text>
					</view>
					<view class="ptag">
						<text class="ptag-k">近期好评</text>
						<text class="ptag-v">{{ item.praise }}%</text>
					</view>
					<view class="ptag">
						<text class="ptag-k">入住平台</text>
						<text class="ptag-v">{{ item.days }}天</text>
					</view>
				</view>
			</view>
		</view>

		<!-- 空状态：筛选/搜索无结果 -->
		<view v-if="!visibleList.length" class="empty">
			<view class="empty-ico">
				<view class="empty-lens"></view>
			</view>
			<text class="empty-title">没有找到匹配的达人</text>
			<text class="empty-sub">换个关键词，或调整筛选条件试试</text>
			<view class="empty-btn" hover-class="empty-btn-hover" @click="resetFilters">
				<text class="empty-btn-txt">重置筛选</text>
			</view>
		</view>

	</view>
</template>

<script>
	const SORT_OPTIONS = [
		{ key: 'default', label: '综合排序' },
		{ key: 'praise', label: '好评优先' },
		{ key: 'sessions', label: '连麦最多' },
		{ key: 'online', label: '在线最多' }
	]
	const SKILL_OPTIONS = [
		{ key: 'all', label: '全部技能' },
		{ key: 'starry', label: '星座导师' },
		{ key: 'emotion', label: '情感导师' }
	]
	const TOPIC_OPTIONS = [
		{ key: 'all', label: '全部问题' },
		{ key: 'love', label: '情感困扰' },
		{ key: 'career', label: '事业选择' },
		{ key: 'social', label: '人际关系' }
	]
	const FILTER_OPTIONS = [
		{ key: 'all', label: '全部达人' },
		{ key: 'praise', label: '好评 100%' },
		{ key: 'hot', label: '连麦 1000+' }
	]

	import {
		getLiveHosts
	} from '@/api/live.js'

	export default {
		data() {
			return {
				tabIndex: 0,
				keyword: '',
				sortKey: 'default',
				skill: 'all',
				topic: 'all',
				filterMode: 'all',
				waveBars: [12, 22, 10, 32, 18, 28, 11, 36, 20, 26, 14, 30, 9, 19],
				cards: [{
						id: 1,
						tag: '你的专属星座导师',
						name: '晚风过境',
						level: 7,
						online: 12,
						sessions: 1301,
						praise: 100,
						type: 'starry',
						status: 'answering',
						topics: ['career', 'social'],
						avatars: ['/static/role/role3.png', '/static/role/role1.png']
					},
					{
						id: 2,
						tag: '你的专属情感导师',
						name: '晚风过境',
						level: 7,
						online: 12,
						sessions: 1301,
						praise: 100,
						type: 'emotion',
						status: 'idle',
						topics: ['love'],
						avatars: ['/static/role/role2.png', '']
					},
					{
						id: 3,
						tag: '你的专属情感导师',
						name: '晚风过境',
						level: 7,
						online: 12,
						sessions: 1301,
						praise: 100,
						type: 'emotion',
						status: 'idle',
						topics: ['love', 'social'],
						avatars: ['/static/role/role3.png', '']
					},
					{
						id: 4,
						tag: '你的专属星座导师',
						name: '晚风过境',
						level: 7,
						online: 12,
						sessions: 1301,
						praise: 100,
						type: 'starry',
						status: 'answering',
						topics: ['career'],
						avatars: ['/static/role/role1.png', '/static/role/role3.png']
					}
				],
				privateCards: [{
						id: 101,
						name: '偷听旋律',
						role: '星座达人 | 解忧大师',
						avatar: '/static/sq/2.png',
						online: 12,
						sessions: 1301,
						praise: 100,
						days: 108,
						type: 'starry',
						topics: ['love', 'career']
					},
					{
						id: 102,
						name: '偷听旋律',
						role: '星座达人 | 解忧大师',
						avatar: '/static/sq/1.png',
						online: 12,
						sessions: 1301,
						praise: 100,
						days: 108,
						type: 'starry',
						topics: ['social']
					},
					{
						id: 103,
						name: '偷听旋律',
						role: '星座达人 | 解忧大师',
						avatar: '/static/sq/4.png',
						online: 12,
						sessions: 1301,
						praise: 100,
						days: 108,
						type: 'emotion',
						topics: ['love']
					}
				]
			}
		},
		onLoad() {
			this.fetchHosts()
		},
		onShow() {
			this.fetchHosts()
		},
		computed: {
			sortLabel() {
				const hit = SORT_OPTIONS.find(o => o.key === this.sortKey)
				return hit ? hit.label : SORT_OPTIONS[0].label
			},
			skillLabel() {
				const hit = SKILL_OPTIONS.find(o => o.key === this.skill)
				return hit && hit.key !== 'all' ? hit.label : '技能'
			},
			topicLabel() {
				const hit = TOPIC_OPTIONS.find(o => o.key === this.topic)
				return hit && hit.key !== 'all' ? hit.label : '问题'
			},
			filterLabel() {
				return this.filterMode === 'all' ? '筛选' : '已筛选'
			},
			visibleList() {
				const source = this.tabIndex === 1 ? this.privateCards : this.cards
				const kw = this.keyword.trim()
				let list = source.filter(item => {
					const hay = item.name + (item.tag || '') + (item.role || '')
					if (kw && hay.indexOf(kw) === -1) return false
					if (this.skill !== 'all' && item.type !== this.skill) return false
					if (this.topic !== 'all' && item.topics.indexOf(this.topic) === -1) return false
					if (this.filterMode === 'praise' && item.praise < 100) return false
					if (this.filterMode === 'hot' && item.sessions < 1000) return false
					return true
				})
				if (this.sortKey === 'praise') {
					list = list.slice().sort((a, b) => b.praise - a.praise || b.sessions - a.sessions)
				} else if (this.sortKey === 'sessions') {
					list = list.slice().sort((a, b) => b.sessions - a.sessions)
				} else if (this.sortKey === 'online') {
					list = list.slice().sort((a, b) => b.online - a.online)
				}
				return list
			}
		},

		methods: {
			fetchHosts() {
				const mode = this.tabIndex === 1 ? 'private' : 'public'
				getLiveHosts({
					mode,
					keyword: this.keyword.trim()
				}).then(list => {
					const mapped = (list || []).map(item => this.mapHost(item))
					if (mode === 'private') this.privateCards = mapped
					else this.cards = mapped
				}).catch(err => {
					uni.showToast({
						title: (err && err.message) || '主播加载失败',
						icon: 'none'
					})
				})
			},
			mapHost(item) {
				const tags = item.tags || []
				const type = tags.some(tag => String(tag).includes('星座') || String(tag).includes('塔罗') || String(tag).includes('占星'))
					? 'starry' : 'emotion'
				return {
					id: item.id,
					tag: item.role || (tags[0] ? tags[0] + '导师' : '情感导师'),
					name: item.name,
					role: item.role,
					level: item.level || 1,
					online: 0,
					sessions: item.recentSessions || 0,
					praise: item.rating || 100,
					type,
					status: 'idle',
					topics: tags,
					avatars: [item.avatar],
					avatar: item.avatar,
					days: 108,
					allowPublic: item.allowPublic,
					allowPrivate: item.allowPrivate
				}
			},
			goBack() {
				const pages = getCurrentPages()
				if (pages && pages.length > 1) {
					uni.navigateBack({
						delta: 1
					})
				} else {
					uni.reLaunch({
						url: '/pages/index/index'
					})
				}
			},
			switchTab(index) {
				if (this.tabIndex === index) return
				this.tabIndex = index
				uni.hideKeyboard()
			},
			onSearchConfirm() {
				uni.hideKeyboard()
			},
			clearKeyword() {
				this.keyword = ''
			},
			resetFilters() {
				this.keyword = ''
				this.sortKey = 'default'
				this.skill = 'all'
				this.topic = 'all'
				this.filterMode = 'all'
			},
			openSheet(kind) {
				let options = SORT_OPTIONS
				let currentKey = this.sortKey
				let apply = key => {
					this.sortKey = key
				}
				if (kind === 'skill') {
					options = SKILL_OPTIONS
					currentKey = this.skill
					apply = key => {
						this.skill = key
					}
				} else if (kind === 'topic') {
					options = TOPIC_OPTIONS
					currentKey = this.topic
					apply = key => {
						this.topic = key
					}
				} else if (kind === 'filter') {
					options = FILTER_OPTIONS
					currentKey = this.filterMode
					apply = key => {
						this.filterMode = key
					}
				}
				uni.showActionSheet({
					itemList: options.map(o => (o.key === currentKey ? o.label + '  ✓' : o.label)),
					success: res => {
						const picked = options[res.tapIndex]
						if (picked) apply(picked.key)
					}
				})
			},
			ctaText(item) {
				// 解答中 = 导师正在通话，只能排队；空闲中 = 可直接接通
				return item.status === 'answering' ? '排队连麦' : '立即连麦'
			},
			openRoom(item) {
				// 进入导师直播间：点「连线 / 排队 / 私聊」都先到这里
				uni.navigateTo({
					url: '/pages/live/connect?id=' + item.id
				})
			},
			connect(item) {
				this.openRoom(item)
			}
		}
	}
</script>

<style>
	page {
		background-color: #f5f5f5;
	}
</style>

<style scoped>
	.page {
		position: relative;
		min-height: 100vh;
		box-sizing: border-box;
		background: #f5f5f5;
		padding-bottom: 40rpx;
		padding-bottom: calc(40rpx + env(safe-area-inset-bottom));
	}

	.status-bar {
		width: 100%;
		height: 0;
		height: var(--status-bar-height, 0);
	}

	/* ---------- 导航 ---------- */
	.nav {
		position: relative;
		height: 88rpx;
		padding: 0 32rpx;
		display: flex;
		align-items: center;
	}

	.nav-back {
		position: relative;
		z-index: 2;
		width: 64rpx;
		height: 64rpx;
		display: flex;
		align-items: center;
	}

	.nav-back-hover {
		opacity: 0.55;
	}

	.arrow-left {
		width: 24rpx;
		height: 24rpx;
		border-left: 5rpx solid #111;
		border-bottom: 5rpx solid #111;
		border-radius: 2rpx;
		transform: rotate(45deg);
		margin-left: 4rpx;
	}

	.nav-title {
		position: absolute;
		left: 0;
		right: 0;
		text-align: center;
		font-size: 34rpx;
		font-weight: 700;
		color: #111;
		letter-spacing: 1rpx;
		pointer-events: none;
	}

	/* ---------- LIVE + 搜索 ---------- */
	.search-row {
		display: flex;
		align-items: center;
		padding: 12rpx 32rpx 0;
	}

	.live-badge {
		flex-shrink: 0;
		width: 104rpx;
		height: 68rpx;
		margin-right: 10rpx;
		border-radius: 12rpx;
		background: #fff;
		display: flex;
		align-items: center;
		justify-content: center;
		box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.04);
	}

	.live-txt {
		font-size: 32rpx;
		font-weight: 900;
		font-family: Arial, Helvetica, sans-serif;
		letter-spacing: 1rpx;
		color: #111;
	}

	.search-box {
		flex: 1;
		height: 68rpx;
		padding: 0 22rpx 0 26rpx;
		border-radius: 999rpx;
		background: #000;
		box-sizing: border-box;
		display: flex;
		align-items: center;
	}

	.search-ico {
		position: relative;
		flex-shrink: 0;
		width: 20rpx;
		height: 20rpx;
		border: 3rpx solid #fff;
		border-radius: 50%;
	}

	.search-ico::after {
		content: '';
		position: absolute;
		right: -9rpx;
		bottom: -5rpx;
		width: 11rpx;
		height: 3rpx;
		border-radius: 2rpx;
		background: #fff;
		transform: rotate(45deg);
	}

	.search-input {
		flex: 1;
		height: 68rpx;
		margin-left: 20rpx;
		padding: 0;
		border: none;
		outline: none;
		font-size: 26rpx;
		color: #fff;
		background: transparent;
	}

	.search-ph {
		font-size: 26rpx;
		color: rgba(255, 255, 255, 0.45);
	}

	.search-clear {
		flex-shrink: 0;
		width: 32rpx;
		height: 32rpx;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.18);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.clear-txt {
		font-size: 24rpx;
		line-height: 1;
		color: rgba(255, 255, 255, 0.75);
	}

	/* ---------- 连线类型 ---------- */
	.tabs {
		display: flex;
		padding: 34rpx 32rpx 0;
	}

	.tab {
		position: relative;
		margin-right: 44rpx;
		padding-bottom: 12rpx;
	}

	.tab-txt {
		font-size: 36rpx;
		font-weight: 500;
		color: #9b9b9b;
	}

	.tab.on .tab-txt {
		font-weight: 700;
		color: #111;
	}

	.tab.on::after {
		content: '';
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		height: 6rpx;
		border-radius: 4rpx;
		background: #111;
	}

	/* ---------- 筛选 ---------- */
	.filters {
		display: flex;
		align-items: center;
		padding: 24rpx 32rpx 0;
	}

	.filter {
		display: flex;
		align-items: center;
		margin-right: 36rpx;
		padding: 12rpx 0;
	}

	.filter-txt {
		font-size: 24rpx;
		color: #b3b3b3;
	}

	.filter-txt.strong {
		font-size: 26rpx;
		font-weight: 700;
		color: #1c1c1c;
	}

	.filter.active .filter-txt {
		font-weight: 600;
		color: #111;
	}

	.filter.active .chevron {
		border-right-color: #111;
		border-bottom-color: #111;
	}

	.chevron {
		width: 10rpx;
		height: 10rpx;
		margin: -6rpx 0 0 10rpx;
		border-right: 2rpx solid #c4c4c4;
		border-bottom: 2rpx solid #c4c4c4;
		transform: rotate(45deg);
	}

	/* ---------- 卡片 ---------- */
	.grid {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		padding: 32rpx 32rpx 0;
	}

	.card {
		position: relative;
		z-index: 0;
		width: 332rpx;
		margin-bottom: 24rpx;
		padding: 20rpx 24rpx 18rpx;
		border-radius: 24rpx;
		background: #282828;
		box-sizing: border-box;
		overflow: hidden;
		display: flex;
		flex-direction: column;
	}

	.card::before {
		content: 'R';
		position: absolute;
		left: -12rpx;
		bottom: -70rpx;
		z-index: -1;
		font-family: Arial, Helvetica, sans-serif;
		font-size: 250rpx;
		font-weight: 900;
		line-height: 1;
		color: rgba(255, 255, 255, 0.045);
		pointer-events: none;
	}

	.card-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.card-tag {
		font-size: 21rpx;
		color: rgba(255, 255, 255, 0.62);
		letter-spacing: 0.5rpx;
	}

	.card-online {
		display: flex;
		align-items: center;
	}

	.person-ico {
		position: relative;
		width: 24rpx;
		height: 26rpx;
		margin-right: 8rpx;
	}

	.person-ico::before {
		content: '';
		position: absolute;
		top: 0;
		left: 6rpx;
		width: 8rpx;
		height: 8rpx;
		border: 2rpx solid rgba(255, 255, 255, 0.6);
		border-radius: 50%;
	}

	.person-ico::after {
		content: '';
		position: absolute;
		bottom: 2rpx;
		left: 0;
		width: 20rpx;
		height: 10rpx;
		border: 2rpx solid rgba(255, 255, 255, 0.6);
		border-bottom: none;
		border-radius: 12rpx 12rpx 0 0;
	}

	.online-num {
		font-size: 21rpx;
		color: rgba(255, 255, 255, 0.9);
	}

	/* 头像 + 声波 */
	.voice-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-top: 16rpx;
	}

	.avatar {
		position: relative;
		flex-shrink: 0;
		width: 88rpx;
		height: 88rpx;
		border-radius: 50%;
		overflow: hidden;
		background: #3a3a3a;
	}

	.avatar-img {
		position: absolute;
		top: -10rpx;
		left: -4rpx;
		width: 96rpx;
		height: 122rpx;
	}

	.ghost {
		position: absolute;
		top: 0;
		left: 0;
		width: 88rpx;
		height: 88rpx;
		border-radius: 50%;
		background: #bcbcbc;
	}

	.ghost-head {
		position: absolute;
		top: 22rpx;
		left: 50%;
		width: 26rpx;
		height: 26rpx;
		margin-left: -13rpx;
		border-radius: 50%;
		background: #fff;
	}

	.ghost-body {
		position: absolute;
		top: 54rpx;
		left: 50%;
		width: 44rpx;
		height: 44rpx;
		margin-left: -22rpx;
		border-radius: 24rpx 24rpx 0 0;
		background: #fff;
	}

	.wave {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 0 4rpx;
	}

	.wave-bars {
		display: flex;
		align-items: center;
		justify-content: center;
		height: 40rpx;
	}

	.bar {
		width: 5rpx;
		margin: 0 1rpx;
		border-radius: 3rpx;
		background: rgba(255, 255, 255, 0.9);
		animation: wavePulse 1.1s ease-in-out infinite alternate;
	}


	@keyframes wavePulse {
		from {
			transform: scaleY(0.45);
			opacity: 0.45;
		}

		to {
			transform: scaleY(1);
			opacity: 1;
		}
	}

	.wave-label {
		margin-top: 10rpx;
		font-size: 19rpx;
		color: rgba(255, 255, 255, 0.55);
	}

	.wave-label.idle {
		color: rgba(255, 255, 255, 0.4);
	}

	/* 名称 / 数据 */
	.name-row {
		display: flex;
		align-items: center;
		margin-top: 18rpx;
	}

	.name {
		font-size: 30rpx;
		font-weight: 700;
		color: #fff;
	}

	.level {
		margin-left: 12rpx;
		padding: 1rpx 12rpx;
		border-radius: 999rpx;
		background: rgba(255, 255, 255, 0.12);
		border: 1rpx solid rgba(255, 255, 255, 0.2);
		font-size: 19rpx;
		color: rgba(255, 255, 255, 0.88);
	}

	.stats {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-top: 8rpx;
		margin-bottom: 16rpx;
	}

	.stat {
		display: flex;
		align-items: baseline;
		white-space: nowrap;
	}

	.stat-label {
		font-size: 20rpx;
		color: rgba(255, 255, 255, 0.55);
	}

	.stat-num {
		margin-left: 6rpx;
		font-size: 20rpx;
		font-weight: 500;
		color: rgba(255, 255, 255, 0.9);
	}

	/* 立即连麦 */
	.cta {
		margin-top: auto;
		height: 68rpx;
		border-radius: 999rpx;
		background: #f6bc06;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.cta-hover {
		opacity: 0.82;
	}

	.cta.calling {
		background: #e0ac0a;
	}

	.cta.calling .call-ico::after {
		background: #e0ac0a;
	}

	.call-ico {
		position: relative;
		width: 28rpx;
		height: 28rpx;
		border: 3rpx solid #171717;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.dot {
		width: 5rpx;
		height: 5rpx;
		margin: 0 1rpx;
		border-radius: 50%;
		background: #171717;
	}

	.call-ico::after {
		content: '';
		position: absolute;
		right: -3rpx;
		bottom: -5rpx;
		width: 10rpx;
		height: 10rpx;
		border-right: 3rpx solid #171717;
		border-bottom: 3rpx solid #171717;
		border-radius: 0 0 4rpx 0;
		background: #f6bc06;
		transform: rotate(16deg);
	}

	.cta-txt {
		margin-left: 10rpx;
		font-size: 27rpx;
		font-weight: 700;
		color: #171717;
	}

	/* ---------- 私人连线 ---------- */
	.private-list {
		padding: 24rpx 28rpx 0;
	}

	.pcard {
		position: relative;
		z-index: 0;
		margin-bottom: 22rpx;
		padding: 22rpx 22rpx 20rpx;
		border-radius: 26rpx;
		background: #242424;
		overflow: hidden;
	}

	.pcard-hover {
		opacity: 0.9;
	}

	.pcard::before {
		content: 'R';
		position: absolute;
		right: -30rpx;
		bottom: -80rpx;
		z-index: -1;
		font-family: Arial, Helvetica, sans-serif;
		font-size: 240rpx;
		font-weight: 900;
		line-height: 1;
		color: rgba(255, 255, 255, 0.04);
		pointer-events: none;
	}

	.pcard-top {
		display: flex;
		align-items: center;
	}

	.pcard-avatar {
		position: relative;
		flex-shrink: 0;
		width: 100rpx;
		height: 100rpx;
		padding: 3rpx;
		border-radius: 50%;
		box-sizing: border-box;
		overflow: hidden;
		background: rgba(255, 255, 255, 0.9);
	}

	.pcard-img {
		width: 100%;
		height: 100%;
		border-radius: 50%;
	}

	.pcard-dot {
		position: absolute;
		right: 2rpx;
		bottom: 2rpx;
		width: 22rpx;
		height: 22rpx;
		border-radius: 50%;
		background: #2ee06f;
		border: 4rpx solid #242424;
	}

	.pcard-info {
		flex: 1;
		margin-left: 20rpx;
		overflow: hidden;
	}

	.pcard-name {
		font-size: 32rpx;
		font-weight: 700;
		color: #fff;
	}

	.pcard-role {
		display: block;
		margin-top: 8rpx;
		font-size: 21rpx;
		color: rgba(255, 255, 255, 0.5);
	}

	.pcard-chat {
		flex-shrink: 0;
		width: 76rpx;
		height: 76rpx;
		margin-left: 12rpx;
		border-radius: 50%;
		background: #333;
		border: 2rpx solid rgba(255, 255, 255, 0.22);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.pcard-chat-hover {
		background: #3d3d3d;
	}

	.chat-ico {
		position: relative;
		width: 34rpx;
		height: 30rpx;
		border: 3rpx solid #fff;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.chat-ico::after {
		content: '';
		position: absolute;
		right: 2rpx;
		bottom: -6rpx;
		width: 8rpx;
		height: 8rpx;
		border-right: 3rpx solid #fff;
		border-bottom: 3rpx solid #fff;
		border-radius: 0 0 2rpx 0;
		transform: rotate(30deg);
	}

	.chat-dot {
		width: 5rpx;
		height: 5rpx;
		margin: 0 2rpx;
		border-radius: 50%;
		background: #fff;
	}

	.pcard-tags {
		display: flex;
		align-items: center;
		margin-top: 16rpx;
	}

	.ptag {
		display: flex;
		align-items: center;
		height: 40rpx;
		margin-right: 12rpx;
		padding: 0 12rpx;
		border: 1rpx solid rgba(255, 255, 255, 0.16);
		border-radius: 8rpx;
		background: rgba(255, 255, 255, 0.04);
	}

	.ptag-k {
		font-size: 18rpx;
		color: rgba(255, 255, 255, 0.45);
	}

	.ptag-v {
		margin-left: 6rpx;
		font-size: 19rpx;
		color: rgba(255, 255, 255, 0.8);
	}
	/* ---------- 空状态 ---------- */
	.empty {
		padding: 110rpx 72rpx 40rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.empty-ico {
		position: relative;
		width: 128rpx;
		height: 128rpx;
		border-radius: 50%;
		background: #fff;
		box-shadow: 0 10rpx 30rpx rgba(0, 0, 0, 0.05);
	}

	.empty-lens {
		position: absolute;
		top: 32rpx;
		left: 34rpx;
		width: 46rpx;
		height: 46rpx;
		border: 5rpx solid #c9c9c9;
		border-radius: 50%;
	}

	.empty-lens::after {
		content: '';
		position: absolute;
		right: -16rpx;
		bottom: -12rpx;
		width: 24rpx;
		height: 5rpx;
		border-radius: 3rpx;
		background: #c9c9c9;
		transform: rotate(45deg);
	}


	.empty-title {
		margin-top: 30rpx;
		font-size: 30rpx;
		font-weight: 700;
		color: #1a1a1a;
	}

	.empty-sub {
		margin-top: 14rpx;
		font-size: 24rpx;
		line-height: 1.6;
		color: #9a9a9a;
		text-align: center;
	}

	.empty-btn {
		margin-top: 34rpx;
		height: 76rpx;
		padding: 0 52rpx;
		border-radius: 999rpx;
		background: #111;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.empty-btn-hover {
		opacity: 0.8;
	}

	.empty-btn-txt {
		font-size: 26rpx;
		font-weight: 600;
		color: #fff;
	}
</style>
