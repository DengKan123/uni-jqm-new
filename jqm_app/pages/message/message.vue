<template>
	<view class="page">
		<view class="status-bar" :style="{ height: statusBarHeight + 'px' }"></view>

		<!-- 顶部导航 -->
		<view class="nav">
			<view class="nav-back" @click="onBack">
				<image class="nav-back-ico" :src="toSrc(SVG_BACK)" mode="aspectFit" />
			</view>
			<text class="nav-title">消息</text>
			<view class="nav-right" @click="onClear">
				<image class="nav-right-ico" src="/static/icon/clean.svg" mode="aspectFit" />
			</view>
		</view>

		<!-- 搜索栏 + 新建 -->
		<view class="search-row">
			<view class="search-pill">
				<image class="search-ico" :src="toSrc(SVG_SEARCH)" mode="aspectFit" />
				<input class="search-ipt" v-model="keyword" placeholder="搜索联系人/聊天记录" placeholder-class="search-ph"
					confirm-type="search" @confirm="onSearch" />
			</view>
			<view class="add-btn" @click="onAdd">
				<image class="add-ico" :src="toSrc(SVG_PLUS)" mode="aspectFit" />
			</view>
		</view>

		<!-- 聚合入口：系统消息 / 互动消息 -->
		<view class="entry-list">
			<view class="entry-card" v-for="entry in sysEntries" :key="entry.id" @click="onEntryClick(entry)">
				<view class="entry-icon-wrap" :style="{ background: entry.iconBg }">
					<image class="entry-icon" :src="toSrc(entry.icon)" mode="aspectFit" />
				</view>
				<view class="entry-info">
					<view class="entry-line1">
						<text class="entry-title">{{ entry.title }}</text>
						<text class="entry-time">{{ entry.time }}</text>
					</view>
					<view class="entry-line2">
						<text class="entry-sub">{{ entry.sub }}</text>
						<view v-if="entry.unread > 0" class="unread-badge">
							<text class="unread-num">{{ entry.unread }}</text>
						</view>
					</view>
				</view>
			</view>
		</view>

		<!-- 筛选 tabs -->
		<view class="filter-tabs">
			<view class="filter-tab" :class="{ active: tab === 'all' }" @click="switchTab('all')">
				<text class="filter-tab-txt">全部</text>
			</view>
			<view class="filter-tab" :class="{ active: tab === 'user' }" @click="switchTab('user')">
				<text class="filter-tab-txt">用户聊天</text>
			</view>
			<view class="filter-tab" :class="{ active: tab === 'ai' }" @click="switchTab('ai')">
				<text class="filter-tab-txt">AI 聊天</text>
			</view>
		</view>

		<!-- 会话列表：用户与AI混合，按时间倒序 -->
		<view class="section">
			<view class="conv-list">
				<view class="conv-wrap" :id="'conv-' + item.id"
					:class="{ swiped: swipeId === item.id, deleting: deletingId === item.id, collapsing: collapsingId === item.id }"
					:style="deletingId === item.id ? { height: deletingHeight, overflow: 'hidden' } : {}"
					v-for="item in mergedList" :key="item.id">
					<!-- 左滑操作按钮（垫在卡片下方） -->
					<view class="swipe-actions">
						<view class="swipe-btn btn-read" @click.stop="onMarkRead(item)">
							<image class="swipe-ico" :src="toSrc(SVG_CHECK_ALL)" mode="aspectFit" />
							<text class="swipe-txt">标为已读</text>
						</view>
						<view class="swipe-btn btn-del" @click.stop="onDelete(item)">
							<image class="swipe-ico" :src="toSrc(SVG_TRASH_W)" mode="aspectFit" />
							<text class="swipe-txt">删除</text>
						</view>
					</view>
					<view class="conv-card" :class="{ swiped: swipeId === item.id }" @touchstart="onTouchStart"
						@touchmove="onTouchMove($event, item)" @touchend="onTouchEnd" @click="onConvClick(item)">
						<view class="avatar-wrap">
							<image class="avatar" :src="item.avatar" mode="aspectFill" />
							<view v-if="item.online" class="online-dot"></view>
						</view>
						<view class="conv-main">
							<view class="conv-line1">
								<view class="name-row">
									<text class="conv-name">{{ item.name }}</text>
									<view v-if="item.isAi" class="ai-tag">
										<text class="ai-tag-txt">AI</text>
									</view>
								</view>
								<text class="conv-time">{{ item.time }}</text>
							</view>
							<view class="conv-line2">
								<text class="conv-preview">{{ item.preview }}</text>
								<view v-if="item.unread > 0" class="unread-badge">
									<text class="unread-num">{{ item.unread }}</text>
								</view>
							</view>
						</view>
					</view>
				</view>
			</view>
		</view>

		<view v-if="!mergedList.length" class="empty-state">
			<text class="empty-text">暂无聊天记录</text>
		</view>
	</view>
</template>

<script>
	import {
		fetchConversations
	} from '@/api/community.js'

	const toSrc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

	const SVG_BACK =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M19 12H5'/><path d='M12 19l-7-7 7-7'/></svg>"

	const SVG_SEARCH =
		"<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='#ffffff' stroke-width='2' stroke-linecap='round'><circle cx='11' cy='11' r='7'/><path d='M21 21l-4.3-4.3'/></svg>"

	const SVG_PLUS =
		"<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='#ffffff' stroke-width='2.2' stroke-linecap='round'><path d='M12 5v14'/><path d='M5 12h14'/></svg>"

	const SVG_BELL =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#7b6cf6' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9'/><path d='M13.7 21a2 2 0 0 1-3.4 0'/></svg>"

	const SVG_HEART =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='#111111'><path d='M12 21s-7.5-4.7-10-9.3C.6 8.6 2.4 5 6 5c2.2 0 3.6 1.2 4.5 2.5h3C14.4 6.2 15.8 5 18 5c3.6 0 5.4 3.6 4 6.7C19.5 16.3 12 21 12 21z' transform='scale(0.92) translate(1,0.5)'/></svg>"

	const SVG_CHECK_ALL =
		"<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='#ffffff' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'><path d='M2 13l4 4L14 9'/><path d='M10 13l4 4L22 9'/></svg>"

	const SVG_TRASH_W =
		"<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='#ffffff' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M3 6h18'/><path d='M8 6V4h8v2'/><path d='M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6'/><path d='M10 11v6'/><path d='M14 11v6'/></svg>"

	export default {
		data() {
			return {
				SVG_BACK,
				SVG_SEARCH,
				SVG_PLUS,
				SVG_CHECK_ALL,
				SVG_TRASH_W,
				statusBarHeight: 0,
				keyword: '',
				tab: 'all',
				swipeId: null,
				deletingId: null,
				collapsingId: null,
				deletingHeight: '0px',
				sysEntries: [{
						id: 'system',
						title: '系统消息',
						time: '',
						sub: '暂无消息',
						unread: 0,
						iconBg: '#e9e5fc',
						icon: SVG_BELL,
						type: 'system'
					},
					{
						id: 'interact',
						title: '互动消息',
						time: '',
						sub: '暂无互动消息',
						unread: 0,
						iconBg: '#fbe956',
						icon: SVG_HEART,
						type: 'interact'
					}
				],
				convList: [],
				aiList: []
			}
		},
		computed: {
			filteredConvList() {
				const kw = (this.keyword || '').trim().toLowerCase()
				if (!kw) return this.convList
				return this.convList.filter(item =>
					item.name.toLowerCase().includes(kw) ||
					item.preview.toLowerCase().includes(kw)
				)
			},
			filteredAiList() {
				const kw = (this.keyword || '').trim().toLowerCase()
				if (!kw) return this.aiList
				return this.aiList.filter(item =>
					item.name.toLowerCase().includes(kw) ||
					item.preview.toLowerCase().includes(kw)
				)
			},
			// 用户与AI会话合并，按时间倒序混排；tab控制显示范围
			mergedList() {
				let list = []
				if (this.tab !== 'ai') list = list.concat(this.filteredConvList)
				if (this.tab !== 'user') list = list.concat(this.filteredAiList)
				return list.slice().sort((a, b) => (b.ts || 0) - (a.ts || 0))
			}
		},
		onLoad() {
			try {
				const info = uni.getSystemInfoSync()
				this.statusBarHeight = Number(info.statusBarHeight || 0)
			} catch (e) {}
		},
		onShow() {
			// 从后端拉取聊天会话列表（后端调用 ZIM 服务端组装用户/AI信息与最近消息）
			this.loadConversations()
			// 聚合入口摘要：由互动消息页/系统消息页在浏览、已读后写入
			try {
				const item = this.sysEntries.find(e => e.id === 'interact')
				const entry = uni.getStorageSync('interact_entry')
				if (item && entry) {
					item.unread = Number(entry.unread) || 0
					item.sub = entry.sub || '暂无互动消息'
					item.time = entry.ts ? this.entryTime(entry.ts) : ''
				}
			} catch (e) {}
			try {
				const item = this.sysEntries.find(e => e.id === 'system')
				const entry = uni.getStorageSync('system_entry')
				if (item && entry) {
					item.unread = Number(entry.unread) || 0
					item.sub = entry.sub || '暂无消息'
					item.time = entry.ts ? this.entryTime(entry.ts) : ''
				}
			} catch (e) {}
		},
		methods: {
			toSrc,
			async loadConversations() {
				try {
					const list = await fetchConversations()
					const format = ts => this.entryTime(ts)
					const userConvs = []
					const aiConvs = []
					for (const item of (list || [])) {
						if (item.isAi) {
							aiConvs.push({
								id: 'ai_' + item.roleId,
								name: item.name,
								avatar: item.avatar || '/static/icon/avatar.png',
								preview: item.preview || '',
								time: item.ts ? format(item.ts) : '',
								unread: 0,
								isAi: true,
								roleId: item.roleId,
								ts: item.ts || 0
							})
						} else {
							userConvs.push({
								id: 'u_' + item.convId,
								name: item.name,
								userId: Number(item.convId),
								avatar: item.avatar || '/static/icon/avatar.png',
								preview: item.preview || '',
								time: item.ts ? format(item.ts) : '',
								unread: 0,
								online: !!item.online,
								isAi: false,
								ts: item.ts || 0
							})
						}
					}
					this.convList = userConvs
					this.aiList = aiConvs
				} catch (e) {
					// 未登录或接口失败时保持空列表
					console.warn('[message] load conversations failed', e)
				}
			},
			entryTime(ts) {
				const d = new Date(ts)
				const now = new Date()
				const hm = `${d.getHours()}:${d.getMinutes() < 10 ? '0' + d.getMinutes() : d.getMinutes()}`
				if (d.toDateString() === now.toDateString()) return hm
				const yesterday = new Date(now.getTime() - 24 * 3600 * 1000)
				if (d.toDateString() === yesterday.toDateString()) return '昨天 ' + hm
				return `${d.getMonth() + 1}-${d.getDate()} ${hm}`
			},
			onBack() {
				uni.navigateBack()
			},
			onSearch() {
				// 搜索确认后跳转搜索结果页
				const kw = (this.keyword || '').trim()
				if (!kw) return
				uni.navigateTo({
					url: '/pages/message/search?keyword=' + encodeURIComponent(kw)
				})
			},
			onAdd() {
				uni.navigateTo({
					url: '/pages/message/add-friend'
				})
			},
			onClear() {
				if (!this.convList.length && !this.aiList.length) return
				uni.showModal({
					title: '清空聊天记录',
					content: '确定清空所有聊天记录吗？',
					confirmColor: '#111111',
					success: (res) => {
						if (res.confirm) {
							this.convList = []
							this.aiList = []
						}
					}
				})
			},
			onEntryClick(entry) {
				// 进入后清除该入口红点
				entry.unread = 0
				if (entry.type === 'system') {
					uni.navigateTo({
						url: '/pages/message/system'
					})
				} else {
					uni.navigateTo({
						url: '/pages/message/interact'
					})
				}
			},
			switchTab(tab) {
				if (this.tab === tab) return
				this.tab = tab
				this.swipeId = null
			},
			onConvClick(item) {
				// 已打开滑动按钮时，先收起而不是进入聊天
				if (this.swipeId) {
					this.swipeId = null
					return
				}
				// 进入时清除该会话红点
				item.unread = 0
				if (item.isAi && item.roleId) {
					// AI 会话进入 AI 聊天页
					uni.navigateTo({
						url: '/pages/community/ai-chat?id=' + item.roleId
					})
					return
				}
				uni.navigateTo({
					url: '/pages/message/chat?name=' + encodeURIComponent(item.name) +
						'&avatar=' + encodeURIComponent(item.avatar || '') +
						'&online=' + (item.online ? 1 : 0) +
						'&isAi=' + (item.isAi ? 1 : 0) +
						'&userId=' + (item.userId || '')
				})
			},
			// 左滑手势：水平位移锁定后才触发，避免与页面纵向滚动冲突
			onTouchStart(e) {
				const t = e.touches[0]
				this._sx = t.clientX
				this._sy = t.clientY
				this._locked = false
			},
			onTouchMove(e, item) {
				const t = e.touches[0]
				const dx = t.clientX - this._sx
				const dy = t.clientY - this._sy
				if (!this._locked) {
					if (Math.abs(dx) < 24 || Math.abs(dx) <= Math.abs(dy)) return
					this._locked = true
				}
				if (dx < -10) {
					this.swipeId = item.id
				} else if (dx > 10 && this.swipeId === item.id) {
					this.swipeId = null
				}
			},
			onTouchEnd() {
				this._locked = false
			},
			onMarkRead(item) {
				item.unread = 0
				this.swipeId = null
			},
			onDelete(item) {
				if (this.deletingId) return
				this.swipeId = null
				// 先测量卡片高度，动画收起后再移除数据，保证后续卡片平滑补位
				uni.createSelectorQuery().in(this)
					.select('#conv-' + item.id)
					.boundingClientRect(rect => {
						const height = rect && rect.height ? rect.height : 0
						this.deletingHeight = height + 'px'
						this.deletingId = item.id
						// 压碎动画先播，随后收起高度让下方卡片平滑上移
						setTimeout(() => {
							this.collapsingId = item.id
						}, 180)
						setTimeout(() => {
							this.convList = this.convList.filter(c => c.id !== item.id)
							this.aiList = this.aiList.filter(c => c.id !== item.id)
							this.deletingId = null
							this.collapsingId = null
						}, 480)
					}).exec()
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
		padding: 20rpx 32rpx;
		background: #f5f6f8;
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
		width: 64rpx;
		height: 64rpx;
		display: flex;
		align-items: center;
		justify-content: flex-end;
	}

	.nav-right-ico {
		width: 42rpx;
		height: 42rpx;
	}

	/* 搜索栏 */
	.search-row {
		display: flex;
		align-items: center;
		gap: 20rpx;
		padding: 8rpx 32rpx 24rpx;
	}

	.search-pill {
		flex: 1;
		display: flex;
		align-items: center;
		gap: 14rpx;
		height: 72rpx;
		background: #111111;
		border-radius: 999rpx;
		padding: 0 32rpx;
		box-sizing: border-box;
	}

	.search-ico {
		width: 34rpx;
		height: 34rpx;
		flex-shrink: 0;
	}

	.search-ipt {
		flex: 1;
		height: 100%;
		font-size: 28rpx;
		color: #ffffff;
		background-color: transparent;
	}

	.search-ph {
		color: rgba(255, 255, 255, 0.55);
		font-size: 28rpx;
	}

	.add-btn {
		width: 72rpx;
		height: 72rpx;
		border-radius: 20rpx;
		background: #111111;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.add-ico {
		width: 36rpx;
		height: 36rpx;
	}

	/* 聚合入口卡片 */
	.entry-list {
		padding: 0 24rpx;
	}

	.entry-card {
		display: flex;
		align-items: center;
		gap: 24rpx;
		background: #ffffff;
		border-radius: 28rpx;
		padding: 28rpx 32rpx;
		margin-bottom: 24rpx;
		box-shadow: 0 6rpx 24rpx rgba(17, 17, 17, 0.04);
	}

	.entry-icon-wrap {
		width: 88rpx;
		height: 88rpx;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.entry-icon {
		width: 44rpx;
		height: 44rpx;
	}

	.entry-info {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 12rpx;
	}

	.entry-line1 {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.entry-title {
		font-size: 30rpx;
		font-weight: 600;
		color: #111;
	}

	.entry-time {
		font-size: 24rpx;
		color: #c2c2c2;
	}

	.entry-line2 {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.entry-sub {
		font-size: 24rpx;
		color: #9a9a9a;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		max-width: 420rpx;
	}

	/* 筛选 tabs */
	.filter-tabs {
		display: flex;
		gap: 20rpx;
		padding: 8rpx 32rpx 28rpx;
	}

	.filter-tab {
		height: 72rpx;
		padding: 0 36rpx;
		border-radius: 999rpx;
		background: #ffffff;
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

	/* 分组 */
	.section {
		padding: 0 24rpx 8rpx;
	}

	.section-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 4rpx 8rpx 20rpx;
	}

	.section-title {
		font-size: 32rpx;
		font-weight: 700;
		color: #111;
	}

	.section-count {
		font-size: 24rpx;
		color: #a5a5a5;
	}

	/* 会话卡片（含滑动操作） */
	.conv-list {
		position: relative;
	}

	.conv-wrap {
		position: relative;
		margin-bottom: 24rpx;
		border-radius: 28rpx;
		overflow: hidden;
	}

	.swipe-actions {
		position: absolute;
		top: 0;
		right: 0;
		bottom: 0;
		display: flex;
		opacity: 0;
		transition: opacity 0.2s ease;
	}

	.conv-wrap.swiped .swipe-actions {
		opacity: 1;
	}

	/* 删除动画：压碎 + 高度收起，下方卡片平滑补位（兼容手机端，不依赖transition-group） */
	.conv-wrap.deleting {
		animation: crush 0.34s ease-in forwards;
	}

	.conv-wrap.collapsing {
		transition: height 0.3s ease, margin-bottom 0.3s ease;
		height: 0 !important;
		margin-bottom: 0 !important;
	}

	@keyframes crush {
		0% {
			transform: scale(1);
			opacity: 1;
		}

		35% {
			transform: scale(0.96, 0.82);
			opacity: 1;
		}

		100% {
			transform: scale(0.82, 0.1);
			opacity: 0;
		}
	}

	.swipe-btn {
		width: 132rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 10rpx;
	}

	.btn-read {
		background: #2b6de5;
	}

	.btn-del {
		background: #f43a4f;
	}

	.swipe-ico {
		width: 36rpx;
		height: 36rpx;
	}

	.swipe-txt {
		font-size: 22rpx;
		color: #ffffff;
	}

	.conv-card {
		position: relative;
		z-index: 1;
		display: flex;
		align-items: center;
		gap: 24rpx;
		background: #ffffff;
		border-radius: 28rpx;
		padding: 28rpx 32rpx;
		box-shadow: 0 6rpx 24rpx rgba(17, 17, 17, 0.04);
		transition: transform 0.2s ease, border-radius 0.2s ease;
	}

	/* 滑开时卡片右侧变直角，与操作按钮无缝拼接，整体圆角由外层容器裁切 */
	.conv-card.swiped {
		transform: translateX(-264rpx);
		border-radius: 28rpx 0 0 28rpx;
		box-shadow: none;
	}

	.avatar-wrap {
		position: relative;
		width: 96rpx;
		height: 96rpx;
		flex-shrink: 0;
	}

	.avatar {
		width: 96rpx;
		height: 96rpx;
		border-radius: 50%;
		background: #eee;
	}

	.online-dot {
		position: absolute;
		right: 4rpx;
		bottom: 4rpx;
		width: 22rpx;
		height: 22rpx;
		border-radius: 50%;
		background: #35d07f;
		border: 4rpx solid #ffffff;
		box-sizing: content-box;
	}

	.conv-main {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 14rpx;
	}

	.conv-line1 {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.name-row {
		display: flex;
		align-items: center;
		gap: 12rpx;
	}

	.ai-tag {
		height: 32rpx;
		padding: 0 10rpx;
		border-radius: 8rpx;
		background: #fbe956;
		display: flex;
		align-items: center;
	}

	.ai-tag-txt {
		font-size: 20rpx;
		color: #111;
		font-weight: 700;
	}

	.conv-name {
		font-size: 30rpx;
		font-weight: 600;
		color: #111;
	}

	.conv-time {
		font-size: 24rpx;
		color: #c2c2c2;
	}

	.conv-line2 {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.conv-preview {
		font-size: 26rpx;
		color: #9a9a9a;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		max-width: 460rpx;
	}

	.unread-badge {
		min-width: 36rpx;
		height: 36rpx;
		padding: 0 10rpx;
		border-radius: 999rpx;
		background: #f43a4f;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		box-sizing: border-box;
	}

	.unread-num {
		font-size: 20rpx;
		color: #ffffff;
		font-weight: 600;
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
