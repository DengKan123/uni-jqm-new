<template>
	<view class="page">
		<view class="status-bar" :style="{ height: statusBarHeight + 'px' }"></view>

		<!-- 顶部导航 -->
		<view class="nav">
			<view class="nav-back" @click="onBack">
				<image class="nav-back-ico" :src="toSrc(SVG_BACK)" mode="aspectFit" />
			</view>
			<text class="nav-title">系统消息</text>
			<view class="nav-right" @click="onReadAll">
				<text class="nav-right-txt">全部已读</text>
			</view>
		</view>

		<!-- 筛选 tabs -->
		<view class="filter-tabs">
			<view class="filter-tab" :class="{ active: tab === 'all' }" @click="switchTab('all')">
				<text class="filter-tab-txt">全部通知</text>
			</view>
			<view class="filter-tab" :class="{ active: tab === 'logistics' }" @click="switchTab('logistics')">
				<text class="filter-tab-txt">订单物流</text>
			</view>
			<view class="filter-tab" :class="{ active: tab === 'official' }" @click="switchTab('official')">
				<text class="filter-tab-txt">官方公告</text>
			</view>
		</view>

		<!-- 通知列表 -->
		<view class="notice-list">
			<view class="notice-card" v-for="item in filteredList" :key="item.id" @click="onCardClick(item)">
				<view class="notice-head">
					<view class="notice-icon-wrap" :style="{ background: item.iconBg }">
						<image class="notice-icon" :src="toSrc(item.icon)" mode="aspectFit" />
					</view>
					<text class="notice-title">{{ item.title }}</text>
					<view v-if="!item.read" class="unread-dot"></view>
					<text class="notice-time">{{ item.time }}</text>
				</view>
				<text class="notice-content">{{ item.content }}</text>
				<view v-if="item.action" class="notice-action" @click.stop="onAction(item)">
					<text class="notice-action-txt">{{ item.action }}</text>
					<image class="notice-action-arrow" :src="toSrc(SVG_ARROW)" mode="aspectFit" />
				</view>
			</view>

			<view v-if="!filteredList.length" class="empty-state">
				<text class="empty-text">暂无消息</text>
			</view>
		</view>
	</view>
</template>

<script>
	import { backOrFallback } from '@/common/nav-back.js'
	import {
		IM_CONV,
		onImMessage,
		ensureImLoginAs,
		queryImHistory,
		markImRead
	} from '@/common/im/index.js'
	import { useUserStore } from '@/store/user.js'

	// 系统通知机器人（后端 SystemNotifyService 统一发送方）
	const SYSTEM_BOT = '@RBT#system'
	// 本地已读时间戳（毫秒），配合 IM 已读回执实现"全部已读"
	const LAST_READ_KEY = 'system_last_read_ts'
	// 系统消息入口摘要（消息页聚合入口展示）
	const ENTRY_KEY = 'system_entry'

	const toSrc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

	const SVG_BACK =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M19 12H5'/><path d='M12 19l-7-7 7-7'/></svg>"

	const SVG_ARROW =
		"<svg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='#2b6de5' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'><path d='M9 6l6 6-6 6'/></svg>"

	const ICON_TRUCK =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#2b6de5' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><rect x='1.5' y='6' width='13' height='10' rx='1.5'/><path d='M14.5 9h4l3 3.5V16h-7'/><circle cx='6' cy='17.5' r='2'/><circle cx='17.5' cy='17.5' r='2'/></svg>"

	const ICON_SPEAKER =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#555555' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M3 10v4l4 .5L14 19V5L7 9.5z'/><path d='M17.5 8.5a5 5 0 0 1 0 7'/><path d='M20 6a8.5 8.5 0 0 1 0 12'/></svg>"

	function formatTime(ts) {
		if (!ts) return ''
		const d = new Date(ts)
		const now = new Date()
		const hm = `${d.getHours()}:${d.getMinutes() < 10 ? '0' + d.getMinutes() : d.getMinutes()}`
		if (d.toDateString() === now.toDateString()) return hm
		const yesterday = new Date(now.getTime() - 24 * 3600 * 1000)
		if (d.toDateString() === yesterday.toDateString()) return '昨天 ' + hm
		return `${d.getMonth() + 1}月${d.getDate()}日`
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
		if (!data || data.type !== 'system') return null
		return data
	}

	export default {
		data() {
			return {
				SVG_BACK,
				SVG_ARROW,
				statusBarHeight: 0,
				tab: 'all',
				noticeList: []
			}
		},
		computed: {
			filteredList() {
				if (this.tab === 'all') return this.noticeList
				return this.noticeList.filter(item => item.category === this.tab)
			}
		},
		onLoad() {
			try {
				const info = uni.getSystemInfoSync()
				this.statusBarHeight = Number(info.statusBarHeight || 0)
			} catch (e) {}
			// 实时监听：收到新的系统通知时插入列表头部
			this.unsubMessage = onImMessage(msg => {
				if (msg.conversationID !== SYSTEM_BOT || msg.conversationType !== IM_CONV.PEER) return
				const data = parsePayload(msg)
				if (!data) return
				const item = this.toItem(data, msg)
				if (this.noticeList.some(old => old.id === item.id)) return
				this.noticeList.unshift(item)
				this.saveEntrySummary()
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
				try {
					// 以真实用户ID登录 ZIM，与后端系统通知的接收方身份保持一致
					await ensureImLoginAs(String(info.id), info.nickname, info.avatar)
					const list = await queryImHistory(SYSTEM_BOT, IM_CONV.PEER, 50)
					const lastReadTs = this.getLastReadTs()
					this.noticeList = (list || [])
						.map(msg => {
							const data = parsePayload(msg)
							return data ? this.toItem(data, msg, lastReadTs) : null
						})
						.filter(Boolean)
						.sort((a, b) => b.ts - a.ts)
					this.saveEntrySummary()
				} catch (e) {
					console.warn('[system] load failed', e)
				}
			},
			toItem(data, msg, lastReadTs) {
				const ts = data.ts || msg.timestamp || Date.now()
				const readTs = lastReadTs == null ? this.getLastReadTs() : lastReadTs
				const category = data.category === 'logistics' ? 'logistics' : 'official'
				return {
					id: String(msg.messageID || msg.clientMsgID || msg.timestamp || ts),
					msgID: msg.messageID || msg.clientMsgID,
					ts,
					category,
					title: data.title || '系统通知',
					content: data.content || '',
					icon: category === 'logistics' ? ICON_TRUCK : ICON_SPEAKER,
					iconBg: category === 'logistics' ? '#e8f0fe' : '#f2f3f5',
					time: formatTime(ts),
					read: ts <= readTs,
					action: data.action || '',
					bizId: data.bizId || ''
				}
			},
			getLastReadTs() {
				try {
					return Number(uni.getStorageSync(LAST_READ_KEY)) || 0
				} catch (e) {
					return 0
				}
			},
			// 单条消息已读：已读时间戳取历史最大值持久化，避免刷新/重进后红点复现
			persistItemRead(item) {
				item.read = true
				try {
					const last = this.getLastReadTs()
					if (item.ts > last) {
						uni.setStorageSync(LAST_READ_KEY, item.ts)
					}
				} catch (e) {}
				if (item.msgID) {
					markImRead(SYSTEM_BOT, IM_CONV.PEER, [item.msgID])
				}
				this.saveEntrySummary()
			},
			onReadAll() {
				this.noticeList.forEach(item => {
					item.read = true
				})
				try {
					uni.setStorageSync(LAST_READ_KEY, Date.now())
				} catch (e) {}
				// 全部已读同步通知 IM（发送已读回执）
				const ids = this.noticeList.map(item => item.msgID).filter(Boolean)
				markImRead(SYSTEM_BOT, IM_CONV.PEER, ids)
				this.saveEntrySummary()
				uni.showToast({
					title: '已全部标记为已读',
					icon: 'none'
				})
			},
			saveEntrySummary() {
				const unread = this.noticeList.filter(item => !item.read).length
				const latest = this.noticeList[0]
				try {
					uni.setStorageSync(ENTRY_KEY, {
						unread,
						sub: latest ? latest.title : '',
						ts: latest ? latest.ts : 0
					})
				} catch (e) {}
			},
			switchTab(tab) {
				if (this.tab === tab) return
				this.tab = tab
			},
			onCardClick(item) {
				this.persistItemRead(item)
				// 有跳转动作的通知直接跳转；其余打开详情浮窗查看完整内容
				if (item.action && item.bizId) {
					this.onAction(item)
					return
				}
				uni.showModal({
					title: item.title || '系统通知',
					content: item.content || '（无内容）',
					showCancel: false,
					confirmText: '我知道了',
					confirmColor: '#111111'
				})
			},
			onAction(item) {
				if (!item.action || !item.bizId) return
				if (item.category === 'logistics') {
					// 订单物流类：跳转商城订单列表
					uni.navigateTo({
						url: '/pages/mall/orders'
					})
					return
				}
				uni.showToast({
					title: '功能开发中',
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
		min-width: 64rpx;
		display: flex;
		justify-content: flex-end;
	}

	.nav-right-txt {
		font-size: 26rpx;
		color: #111;
	}

	/* 筛选 tabs */
	.filter-tabs {
		display: flex;
		gap: 20rpx;
		padding: 8rpx 24rpx 24rpx;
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

	/* 通知列表 */
	.notice-list {
		padding: 0 24rpx calc(24rpx + env(safe-area-inset-bottom));
	}

	.notice-card {
		background: #ffffff;
		border-radius: 28rpx;
		padding: 30rpx 32rpx;
		margin-bottom: 24rpx;
		box-shadow: 0 6rpx 24rpx rgba(17, 17, 17, 0.04);
	}

	.notice-head {
		display: flex;
		align-items: center;
		gap: 20rpx;
	}

	.notice-icon-wrap {
		width: 72rpx;
		height: 72rpx;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.notice-icon {
		width: 40rpx;
		height: 40rpx;
	}

	.notice-title {
		font-size: 30rpx;
		font-weight: 600;
		color: #111;
		flex-shrink: 0;
	}

	.unread-dot {
		width: 14rpx;
		height: 14rpx;
		border-radius: 50%;
		background: #e23a3a;
		flex-shrink: 0;
	}

	.notice-time {
		margin-left: auto;
		font-size: 24rpx;
		color: #b0b0b0;
		flex-shrink: 0;
	}

	.notice-content {
		display: block;
		margin-top: 20rpx;
		font-size: 26rpx;
		line-height: 1.7;
		color: #666;
	}

	.notice-action {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: 6rpx;
		margin-top: 20rpx;
	}

	.notice-action-txt {
		font-size: 26rpx;
		font-weight: 500;
		color: #2b6de5;
	}

	.notice-action-arrow {
		width: 24rpx;
		height: 24rpx;
	}

	/* 空态 */
	.empty-state {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 160rpx 0;
	}

	.empty-text {
		font-size: 26rpx;
		color: #b0b0b0;
	}
</style>
