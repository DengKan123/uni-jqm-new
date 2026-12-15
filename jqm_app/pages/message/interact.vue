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
						<!-- 内容最多展示2行，超出部分右下角渐变淡出，引导点击查看详情 -->
						<view class="desc-wrap">
							<!-- 隐藏测高节点：判断描述是否超过2行 -->
							<text class="desc-measure">{{ item.desc }}</text>
							<text class="desc">{{ item.desc }}</text>
							<view v-if="item.descOverflow" class="desc-fade"></view>
						</view>
						<text v-if="item.time" class="time">{{ item.time }}</text>
					</view>
					<!-- 右侧：缩略图 / 回关按钮，点击缩略图打开动态详情页 -->
					<image v-if="item.thumb" class="thumb" :src="item.thumb" mode="aspectFill"
						@click.stop="onThumbClick(item)" />
					<view v-else-if="item.type === 'follow'" class="pill-btn dark" @click.stop="onBackFollow(item)">
						<text class="pill-txt white">{{ item.followed ? '已回关' : '回关' }}</text>
					</view>
				</view>
				<!-- 评论引用气泡 -->
				<view v-if="item.quote" class="quote-row">
					<view class="quote-text-wrap">
						<!-- 隐藏测高节点：判断评论内容是否超过2行 -->
						<text :id="'qmeasure-' + item.id" class="quote-measure">“{{ item.quote }}”</text>
						<text class="quote-txt">“{{ item.quote }}”</text>
						<view v-if="item.quoteOverflow" class="quote-fade"></view>
					</view>
					<text class="quote-time">{{ item.quoteTime }}</text>
				</view>
			</view>

			<view v-if="!filteredList.length" class="empty-state">
				<text class="empty-text">暂无互动消息</text>
			</view>
		</view>

		<!-- 互动消息详情浮窗：点击消息内容打开，展示具体评论内容 -->
		<view v-if="detailItem" class="detail-mask" @click="closeDetail">
			<view class="detail-card" @click.stop>
				<view class="detail-head">
					<image class="detail-avatar" :src="detailItem.avatar" mode="aspectFill" />
					<view class="detail-user">
						<text class="detail-name">{{ detailItem.name }}</text>
						<text class="detail-time">{{ detailItem.time }}</text>
					</view>
					<view class="detail-close" hover-class="detail-close-hover" @click="closeDetail">
						<text class="detail-close-icon">×</text>
					</view>
				</view>
				<scroll-view class="detail-scroll" scroll-y>
					<text v-if="detailItem.postTitle" class="detail-post">「{{ detailItem.postTitle }}」</text>
					<text class="detail-content">{{ detailContent }}</text>
					<view class="detail-bottom-space"></view>
				</scroll-view>
			</view>
		</view>
	</view>
</template>

<script>
	import { backOrFallback } from '@/common/nav-back.js'
	import {
		ZIM_CONV,
		onZimMessage,
		ensureZimLoginAs,
		queryZimHistory,
		markZimRead
	} from '@/common/zim.js'
	import { followUser } from '@/api/community.js'
	import { useUserStore } from '@/store/user.js'

	// 互动通知系统机器人（后端 InteractionNotifyService 统一发送方）
	const INTERACTION_BOT = '@RBT#interaction'
	// 本地已读时间戳（毫秒），配合 IM 已读回执实现"全部已读"
	const LAST_READ_KEY = 'interact_last_read_ts'
	// 互动消息入口摘要（消息页聚合入口展示）
	const ENTRY_KEY = 'interact_entry'
	// 已逐条点击查看的消息ID集合（点击消息打开浮窗即算已读）
	const READ_IDS_KEY = 'interact_read_ids'

	const toSrc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

	const SVG_BACK =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M19 12H5'/><path d='M12 19l-7-7 7-7'/></svg>"

	function formatTime(ts) {
		if (!ts) return ''
		const d = new Date(ts)
		const now = new Date()
		const hm = `${d.getHours()}:${d.getMinutes() < 10 ? '0' + d.getMinutes() : d.getMinutes()}`
		if (d.toDateString() === now.toDateString()) return hm
		const yesterday = new Date(now.getTime() - 24 * 3600 * 1000)
		if (d.toDateString() === yesterday.toDateString()) return '昨天 ' + hm
		return `${d.getMonth() + 1}-${d.getDate()} ${hm}`
	}

	function parsePayload(msg) {
		let content = msg && (msg.message || msg.payload)
		if (typeof content !== 'string' || !content) return null
		let data
		try {
			data = JSON.parse(content)
		} catch (e) {
			return null
		}
		if (!data || data.type !== 'interaction') return null
		return data
	}

	function descText(data) {
		const title = data.postTitle ? `「${data.postTitle}」` : ''
		if (data.category === 'like') return `赞了你发布的动态${title}`
		if (data.category === 'collect') return `收藏了你发布的动态${title}`
		if (data.category === 'comment') return '评论了你的动态'
		if (data.category === 'follow') return '关注了你'
		return '与你互动'
	}

	// 浮窗内展示的互动动作文案（不含动态标题，标题单独展示）
	function actionText(data) {
		if (data.category === 'like') return '赞了你发布的动态'
		if (data.category === 'collect') return '收藏了你发布的动态'
		if (data.category === 'comment') return '评论了你的动态'
		return '与你互动'
	}

	export default {
		data() {
			return {
				SVG_BACK,
				statusBarHeight: 0,
				tab: 'all',
				msgList: [],
				loading: false,
				unsubMessage: null,
				detailItem: null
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
			},
			detailContent() {
				const item = this.detailItem
				if (!item) return ''
				// 评论类消息展示具体评论内容，赞/收藏类展示互动动作
				return item.category === 'comment' ? (item.quote || '（评论内容为空）') : (item.action || item.desc)
			}
		},
		onLoad() {
			try {
				const info = uni.getSystemInfoSync()
				this.statusBarHeight = Number(info.statusBarHeight || 0)
			} catch (e) {}
			// 实时监听：收到新的互动通知时插入列表头部
			this.unsubMessage = onZimMessage(msg => {
				if (msg.conversationID !== INTERACTION_BOT || msg.conversationType !== ZIM_CONV.PEER) return
				const data = parsePayload(msg)
				if (!data) return
				const item = this.toItem(data, msg)
				if (this.msgList.some(old => old.id === item.id)) return
				this.msgList.unshift(item)
				this.saveEntrySummary()
				this.checkOverflow()
			})
			this.load()
		},
		onUnload() {
			this.saveEntrySummary()
			if (this.unsubMessage) {
				this.unsubMessage()
				this.unsubMessage = null
			}
		},
		methods: {
			toSrc,
			onBack() {
				backOrFallback('/pages/message/message')
			},
			async load() {
				const userStore = useUserStore()
				const info = userStore.userInfo
				if (!userStore.isLogin || !info || info.id == null) return
				this.loading = true
				try {
					// 以真实用户ID登录 ZIM，与后端互动通知的接收方身份保持一致
					await ensureZimLoginAs(String(info.id), info.nickname, info.avatar)
					const list = await queryZimHistory(INTERACTION_BOT, ZIM_CONV.PEER, 50)
					const lastReadTs = this.getLastReadTs()
					this.msgList = (list || [])
						.map(msg => {
							const data = parsePayload(msg)
							return data ? this.toItem(data, msg, lastReadTs) : null
						})
						.filter(Boolean)
						.sort((a, b) => b.ts - a.ts)
					this.saveEntrySummary()
					this.checkOverflow()
				} catch (e) {
					console.warn('[interact] load failed', e)
				} finally {
					this.loading = false
				}
			},
			toItem(data, msg, lastReadTs) {
				const ts = data.ts || msg.timestamp || Date.now()
				const readTs = lastReadTs == null ? this.getLastReadTs() : lastReadTs
				const category = data.category === 'collect' ? 'like'
					: data.category === 'follow' ? 'social'
					: data.category
				const id = String(msg.messageID || msg.clientMsgID || msg.timestamp || ts)
				return {
					id,
					msgID: msg.messageID || msg.clientMsgID,
					ts,
					category,
					type: data.category === 'follow' ? 'follow' : '',
					name: data.operatorName || '用户',
					avatar: data.operatorAvatar || '/static/icon/avatar.png',
					desc: descText(data),
					action: actionText(data),
					time: formatTime(ts),
					// 点击消息打开浮窗已逐条标记已读，未点击且早于全部已读时间的仍视为未读
					unread: ts > readTs && !this.getReadIds().includes(id),
					thumb: data.postCover || '',
					quote: data.category === 'comment' ? (data.commentContent || '') : '',
					quoteTime: formatTime(ts),
					descOverflow: false,
					quoteOverflow: false,
					postId: data.postId,
					postTitle: data.postTitle || '',
					commentId: data.commentId,
					operatorId: data.operatorId,
					followed: false
				}
			},
			getReadIds() {
				try {
					const ids = uni.getStorageSync(READ_IDS_KEY)
					return Array.isArray(ids) ? ids : []
				} catch (e) {
					return []
				}
			},
			saveReadId(id) {
				try {
					const ids = this.getReadIds()
					if (ids.includes(id)) return
					ids.push(id)
					// 仅保留最近200条，避免无限膨胀
					if (ids.length > 200) ids.splice(0, ids.length - 200)
					uni.setStorageSync(READ_IDS_KEY, ids)
				} catch (e) {}
			},
			// 检测描述/评论引用是否超过2行，超过才显示淡出遮罩
			checkOverflow() {
				this.$nextTick(() => {
					const query = uni.createSelectorQuery().in(this)
					query.selectAll('.desc-measure').boundingClientRect()
					this.filteredList.forEach(item => {
						if (item.quote) query.select('#qmeasure-' + item.id).boundingClientRect()
					})
					query.exec(rects => {
						if (!rects) return
						// 26rpx字号 * 1.5行高 * 2行
						const maxTwoLines = uni.upx2px(26) * 1.5 * 2
						const descRects = rects[0] || []
						this.filteredList.forEach((item, i) => {
							if (descRects[i]) item.descOverflow = descRects[i].height > maxTwoLines + 1
						})
						// 评论引用测高节点按查询顺序与带quote的条目一一对应
						let idx = 1
						this.filteredList.forEach(item => {
							if (item.quote && rects[idx]) {
								item.quoteOverflow = rects[idx].height > maxTwoLines + 1
								idx++
							}
						})
					})
				})
			},
			getLastReadTs() {
				try {
					return Number(uni.getStorageSync(LAST_READ_KEY)) || 0
				} catch (e) {
					return 0
				}
			},
			onReadAll() {
				this.msgList.forEach(item => {
					item.unread = false
				})
				try {
					uni.setStorageSync(LAST_READ_KEY, Date.now())
				} catch (e) {}
				// 全部已读同步通知 IM（发送已读回执）
				const ids = this.msgList.map(item => item.msgID).filter(Boolean)
				markZimRead(INTERACTION_BOT, ZIM_CONV.PEER, ids)
				this.saveEntrySummary()
			},
			// 点击消息即标记已读：记录消息ID + 发送单条已读回执
			markItemRead(item) {
				if (!item.unread) return
				item.unread = false
				this.saveReadId(item.id)
				if (item.msgID) {
					markZimRead(INTERACTION_BOT, ZIM_CONV.PEER, [item.msgID])
				}
				this.saveEntrySummary()
			},
			// 点击消息内容：打开浮窗展示具体评论内容
			onItemClick(item) {
				this.markItemRead(item)
				if (item.type === 'follow') {
					return
				}
				this.detailItem = item
			},
			closeDetail() {
				this.detailItem = null
			},
			// 点击消息中的文章缩略图：打开动态详情页
			onThumbClick(item) {
				this.markItemRead(item)
				if (!item.postId) {
					uni.showToast({
						title: '动态详情开发中',
						icon: 'none'
					})
					return
				}
				this.detailItem = null
				uni.navigateTo({
					url: '/pages/community/article-detail?id=' + item.postId
				})
			},
			saveEntrySummary() {
				const unread = this.msgList.filter(item => item.unread).length
				const latest = this.msgList[0]
				try {
					uni.setStorageSync(ENTRY_KEY, {
						unread,
						sub: latest ? (latest.name + latest.desc) : '',
						ts: latest ? latest.ts : 0
					})
				} catch (e) {}
			},
			switchTab(tab) {
				if (this.tab === tab) return
				this.tab = tab
			},
			onBackFollow(item) {
				if (item.followed || !item.operatorId) return
				followUser({
					targetId: item.operatorId,
					following: true
				}).then(() => {
					item.followed = true
					uni.showToast({
						title: '已回关',
						icon: 'none'
					})
				}).catch(err => {
					uni.showToast({
						title: (err && err.message) || '回关失败，请重试',
						icon: 'none'
					})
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

	.desc-wrap {
		position: relative;
	}

	/* 隐藏测高节点：绝对定位脱离文档流，与描述同宽同排版，用于测全文高度 */
	.desc-measure {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		font-size: 26rpx;
		color: #9a9a9a;
		line-height: 1.5;
		word-break: break-all;
		visibility: hidden;
		z-index: -1;
	}

	/* 内容最多2行，超出裁切，由淡出遮罩引导点击查看详情 */
	.desc {
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		overflow: hidden;
		font-size: 26rpx;
		color: #9a9a9a;
		line-height: 1.5;
	}

	/* 右下角渐变淡出：文字未填满至该区域时与卡片底色一致不可见 */
	.desc-fade {
		position: absolute;
		right: 0;
		bottom: 0;
		width: 160rpx;
		height: 40rpx;
		background: linear-gradient(to right, rgba(255, 255, 255, 0), #ffffff);
		pointer-events: none;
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

	.quote-text-wrap {
		position: relative;
		flex: 1;
		min-width: 0;
	}

	/* 隐藏测高节点：与引用文字同宽同排版，用于测全文高度 */
	.quote-measure {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		font-size: 26rpx;
		color: #555;
		line-height: 1.5;
		word-break: break-all;
		visibility: hidden;
		z-index: -1;
	}

	/* 评论内容最多2行，超出裁切，由淡出遮罩引导点击查看详情 */
	.quote-txt {
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		overflow: hidden;
		font-size: 26rpx;
		color: #555;
		line-height: 1.5;
	}

	/* 右下角渐变淡出：文字未填满至该区域时与气泡底色一致不可见 */
	.quote-fade {
		position: absolute;
		right: 0;
		bottom: 0;
		width: 160rpx;
		height: 40rpx;
		background: linear-gradient(to right, rgba(245, 246, 248, 0), #f5f6f8);
		pointer-events: none;
	}

	.quote-time {
		font-size: 24rpx;
		color: #c2c2c2;
		flex-shrink: 0;
	}

	/* ---------- 互动消息详情浮窗 ---------- */
	.detail-mask {
		position: fixed;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		z-index: 90;
		background: rgba(0, 0, 0, 0.35);
	}

	.detail-card {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		max-height: 62vh;
		display: flex;
		flex-direction: column;
		background: #ffffff;
		border-radius: 28rpx 28rpx 0 0;
		box-shadow: 0 -10rpx 40rpx rgba(0, 0, 0, 0.12);
		animation: detail-up 0.24s ease-out;
		box-sizing: border-box;
	}

	@keyframes detail-up {
		from {
			transform: translateY(100%);
		}

		to {
			transform: translateY(0);
		}
	}

	.detail-head {
		position: relative;
		flex-shrink: 0;
		display: flex;
		align-items: center;
		padding: 28rpx 30rpx 16rpx;
	}

	.detail-avatar {
		width: 72rpx;
		height: 72rpx;
		border-radius: 50%;
		background: #f0f1f4;
	}

	.detail-user {
		margin-left: 18rpx;
		display: flex;
		flex-direction: column;
	}

	.detail-name {
		font-size: 26rpx;
		font-weight: 500;
		color: #111111;
	}

	.detail-time {
		margin-top: 6rpx;
		font-size: 20rpx;
		color: #9a9a9a;
	}

	.detail-close {
		position: absolute;
		right: 24rpx;
		top: 28rpx;
		width: 56rpx;
		height: 56rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.detail-close-hover {
		opacity: 0.5;
	}

	.detail-close-icon {
		font-size: 44rpx;
		line-height: 1;
		color: #999999;
	}

	.detail-scroll {
		flex: 1;
		min-height: 0;
		padding: 0 30rpx;
		box-sizing: border-box;
	}

	.detail-post {
		display: block;
		padding: 10rpx 0 6rpx;
		font-size: 22rpx;
		color: #9a9a9a;
		word-break: break-all;
	}

	.detail-content {
		display: block;
		padding: 6rpx 0 24rpx;
		font-size: 28rpx;
		line-height: 1.7;
		color: #1f1f1f;
		word-break: break-all;
	}

	.detail-bottom-space {
		height: 30rpx;
		padding-bottom: env(safe-area-inset-bottom);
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
