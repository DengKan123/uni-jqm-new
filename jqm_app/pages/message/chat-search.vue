<template>
	<view class="page">
		<view class="status-bar" :style="{ height: statusBarHeight + 'px', background: '#f5f6f8' }"></view>

		<!-- 顶部导航 -->
		<view class="nav">
			<view class="nav-back" @click="onBack">
				<image class="nav-back-ico" :src="toSrc(SVG_BACK)" mode="aspectFit" />
			</view>
			<text class="nav-title">聊天记录</text>
			<view class="nav-placeholder"></view>
		</view>

		<!-- 搜索栏 + 取消 -->
		<view class="search-row">
			<view class="search-pill">
				<image class="search-ico" :src="toSrc(SVG_SEARCH)" mode="aspectFit" />
				<input class="search-ipt" v-model="keyword" placeholder="搜索聊天内容" placeholder-class="search-ph"
					confirm-type="search" @input="onKeywordInput" />
				<view v-if="keyword" class="clear-btn" @click="clearKeyword">
					<image class="clear-ico" :src="toSrc(SVG_CLEAR)" mode="aspectFit" />
				</view>
			</view>
			<text class="cancel-txt" @click="onBack">取消</text>
		</view>

		<!-- 筛选 tabs -->
		<view class="filter-tabs">
			<view class="filter-tab" :class="{ active: tab === 'all' }" @click="switchTab('all')">
				<text class="filter-tab-txt">全部</text>
			</view>
			<view class="filter-tab" :class="{ active: tab === 'media' }" @click="switchTab('media')">
				<text class="filter-tab-txt">图片/视频</text>
			</view>
			<view class="filter-tab" :class="{ active: tab === 'link' }" @click="switchTab('link')">
				<text class="filter-tab-txt">链接</text>
			</view>
			<view class="filter-tab" :class="{ active: tab === 'date' }" @click="switchTab('date')">
				<text class="filter-tab-txt">日期</text>
			</view>
		</view>

		<scroll-view class="body" scroll-y>
			<!-- 全部：关键词搜索结果 -->
			<view class="section-card" v-if="tab === 'all' && (matchedList.length || (poolDone && keyword.trim()))">
				<view class="section-head">
					<image class="section-avatar" :src="peerAvatar" mode="aspectFill" />
					<text class="section-title">与{{ peerName }}的聊天记录</text>
					<text class="section-count">{{ matchedList.length }} 条相关记录</text>
				</view>
				<view class="record-item" v-for="item in matchedList" :key="item.id" @click="onRecordClick(item)">
					<image class="avatar" :src="item.mine ? myAvatar : peerAvatar" mode="aspectFill" />
					<view class="record-info">
						<view class="record-line1">
							<text class="record-name">{{ item.mine ? '我' : peerName }}</text>
							<text class="record-time">{{ fmtTime(item.ts) }}</text>
						</view>
						<view class="record-line2" v-if="item.type === 'text'">
							<template v-for="(seg, si) in highlight(item.text)" :key="si">
								<text :class="seg.hit ? 'seg-hit' : 'seg-normal'">{{ seg.text }}</text>
							</template>
						</view>
						<view class="record-line2 media-line" v-else-if="item.type === 'image'">
							<image class="media-thumb" :src="item.image" mode="aspectFill" />
							<text class="seg-normal">图片</text>
						</view>
						<view class="record-line2" v-else>
							<text class="seg-normal">[语音] {{ item.duration }}''</text>
						</view>
					</view>
					<image class="item-arrow" :src="toSrc(SVG_ARROW)" mode="aspectFit" />
				</view>
				<view v-if="!matchedList.length" class="inner-empty">
					<text class="empty-text">未找到与「{{ keyword }}」相关的聊天内容</text>
				</view>
			</view>

			<!-- 图片/视频：按月分组宫格 -->
			<template v-if="tab === 'media'">
				<view class="section-card" v-for="group in mediaGroups" :key="group.key">
					<view class="section-head">
						<image class="section-avatar" :src="peerAvatar" mode="aspectFill" />
						<text class="section-title">{{ group.title }}</text>
						<text class="section-count">{{ group.items.length }} 项</text>
					</view>
					<view class="media-grid">
						<view class="media-cell" v-for="item in group.items" :key="item.id" @click="onRecordClick(item)">
							<image v-if="item.type === 'image'" class="media-img" :src="item.image" mode="aspectFill" />
							<view v-else class="media-img media-voice">
								<image class="media-voice-ico" :src="toSrc(SVG_MIC_W)" mode="aspectFit" />
								<view class="media-badge">
									<text class="media-badge-txt">{{ fmtDur(item.duration) }}</text>
								</view>
							</view>
						</view>
					</view>
				</view>
				<view v-if="poolDone && !mediaGroups.length" class="empty-state">
					<text class="empty-text">暂无图片与语音</text>
				</view>
			</template>

			<!-- 链接：按时间分组列表 -->
			<template v-if="tab === 'link'">
				<view class="section-card" v-for="group in linkGroups" :key="group.key">
					<view class="section-head">
						<image class="section-avatar" :src="peerAvatar" mode="aspectFill" />
						<text class="section-title">{{ group.title }}</text>
						<text class="section-count">{{ group.items.length }} 条链接</text>
					</view>
					<view class="link-item" v-for="it in group.items" :key="it.id" @click="onLinkClick(it)">
						<view class="link-ico-box" :style="{ background: it.bg }">
							<image class="link-ico" :src="toSrc(it.icon)" mode="aspectFit" />
						</view>
						<view class="link-info">
							<text class="link-title">{{ it.title }}</text>
							<text class="link-meta">{{ it.source }} · {{ it.mine ? '我' : peerName }}分享 · {{ fmtTime(it.ts) }}</text>
						</view>
						<image class="item-arrow" :src="toSrc(SVG_ARROW)" mode="aspectFit" />
					</view>
				</view>
				<view v-if="poolDone && !linkGroups.length" class="empty-state">
					<text class="empty-text">暂无分享链接</text>
				</view>
			</template>

			<!-- 日期：日历选择 + 当日记录 -->
			<template v-if="tab === 'date'">
				<view class="section-card cal-card">
					<view class="cal-head">
						<view class="cal-arrow" @click="calPrev">
							<image class="cal-arrow-ico" :src="toSrc(SVG_CHEV_L)" mode="aspectFit" />
						</view>
						<text class="cal-title">{{ calYear }}年{{ calMonth }}月</text>
						<view class="cal-arrow" :class="{ disabled: !calCanNext }" @click="calNext">
							<image class="cal-arrow-ico" :src="toSrc(SVG_CHEV_R)" mode="aspectFit" />
						</view>
					</view>
					<view class="cal-week-row">
						<text class="cal-week-cell" v-for="w in weekHeads" :key="w">{{ w }}</text>
					</view>
					<view class="cal-grid">
						<view class="cal-cell" v-for="(cell, ci) in calCells" :key="ci">
							<view v-if="cell.day" class="cal-day"
								:class="{ has: cell.hasRecord && !cell.isSelected && !cell.isToday, selected: cell.isSelected, today: cell.isToday && !cell.isSelected }"
								@click="onPickDay(cell)">
								<text class="cal-day-txt">{{ cell.day }}</text>
							</view>
						</view>
					</view>
					<view class="cal-legend">
						<view class="legend-item">
							<view class="legend-dot has"></view>
							<text class="legend-txt">有聊天记录</text>
						</view>
						<view class="legend-item">
							<view class="legend-dot selected"></view>
							<text class="legend-txt">当前选中</text>
						</view>
						<view class="legend-item">
							<view class="legend-dot today"></view>
							<text class="legend-txt">今天</text>
						</view>
					</view>
				</view>

				<view class="section-card" v-if="pickDate">
					<view class="section-head">
						<text class="section-title">{{ fmtDateTitle(pickDate) }} · 聊天记录</text>
						<text class="section-count">{{ dateList.length }} 条对话</text>
					</view>
					<view class="record-item" v-for="item in dateList" :key="item.id" @click="onRecordClick(item)">
						<image class="avatar" :src="item.mine ? myAvatar : peerAvatar" mode="aspectFill" />
						<view class="record-info">
							<view class="record-line1">
								<text class="record-name">{{ item.mine ? '我' : peerName }}</text>
								<text class="record-time">{{ fmtClock(item.ts) }}</text>
							</view>
							<view class="record-line2 date-text" v-if="item.type === 'text'">{{ item.text }}</view>
							<view class="record-line2 date-text" v-else-if="item.type === 'image'">[图片]</view>
							<view class="record-line2 date-text" v-else>[语音] {{ item.duration }}''</view>
						</view>
						<image class="item-arrow" :src="toSrc(SVG_ARROW)" mode="aspectFit" />
					</view>
					<view v-if="!dateList.length && poolDone" class="inner-empty">
						<text class="empty-text">该日期没有聊天记录</text>
					</view>
				</view>
				<view v-else class="empty-state">
					<text class="empty-text">选择日期查看当天的聊天记录</text>
				</view>
			</template>

			<!-- 加载状态 -->
			<view class="load-tip" v-if="!poolDone">
				<view class="load-ring"></view>
				<text class="load-txt">正在加载聊天记录</text>
			</view>

			<!-- 按内容类型查找 -->
			<view class="section-card shortcut-card" v-if="tab === 'all' && !keyword.trim()">
				<text class="shortcut-title">按内容类型查找</text>
				<view class="shortcut-grid">
					<view class="shortcut-cell" @click="switchTab('media')">
						<view class="shortcut-box">
							<image class="shortcut-ico" :src="toSrc(SVG_MEDIA)" mode="aspectFit" />
						</view>
						<text class="shortcut-txt">图片与视频</text>
					</view>
					<view class="shortcut-cell" @click="switchTab('link')">
						<view class="shortcut-box">
							<image class="shortcut-ico" :src="toSrc(SVG_LINK)" mode="aspectFit" />
						</view>
						<text class="shortcut-txt">分享链接</text>
					</view>
					<view class="shortcut-cell" @click="switchTab('date')">
						<view class="shortcut-box">
							<image class="shortcut-ico" :src="toSrc(SVG_CALENDAR)" mode="aspectFit" />
						</view>
						<text class="shortcut-txt">按日期</text>
					</view>
				</view>
			</view>
		</scroll-view>
	</view>
</template>

<script>
	import { useUserStore } from '@/store/user.js'
	import { backOrFallback } from '@/common/nav-back.js'
	import {
		IM_CONV,
		ensureImLoginAs,
		queryImHistory,
		getImUser
	} from '@/common/im/index.js'

	const toSrc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

	const SVG_BACK =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M19 12H5'/><path d='M12 19l-7-7 7-7'/></svg>"

	const SVG_SEARCH =
		"<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='#ffffff' stroke-width='2' stroke-linecap='round'><circle cx='11' cy='11' r='7'/><path d='M21 21l-4.3-4.3'/></svg>"

	const SVG_CLEAR =
		"<svg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='#888888' stroke-width='2.4' stroke-linecap='round'><path d='M6 6l12 12'/><path d='M18 6L6 18'/></svg>"

	const SVG_ARROW =
		"<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='#bbbbbb' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'><path d='M9 6l6 6-6 6'/></svg>"

	const SVG_MIC_W =
		"<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 24 24' fill='none' stroke='#ffffff' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><rect x='9' y='2' width='6' height='12' rx='3'/><path d='M5 10v1a7 7 0 0 0 14 0v-1'/><path d='M12 18v4'/></svg>"

	const SVG_MEDIA =
		"<svg xmlns='http://www.w3.org/2000/svg' width='26' height='26' viewBox='0 0 24 24' fill='none' stroke='#3b6ce7' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><rect x='3' y='4' width='18' height='14' rx='3'/><circle cx='8.5' cy='9' r='1.6'/><path d='M21 14l-4.5-4-5.5 5'/></svg>"

	const SVG_LINK =
		"<svg xmlns='http://www.w3.org/2000/svg' width='26' height='26' viewBox='0 0 24 24' fill='none' stroke='#3b6ce7' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7'/><path d='M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7'/></svg>"

	const SVG_CALENDAR =
		"<svg xmlns='http://www.w3.org/2000/svg' width='26' height='26' viewBox='0 0 24 24' fill='none' stroke='#3b6ce7' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><rect x='3' y='5' width='18' height='16' rx='3'/><path d='M8 3v4'/><path d='M16 3v4'/><path d='M3 10h18'/></svg>"

	const SVG_CHEV_L =
		"<svg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'><path d='M15 6l-6 6 6 6'/></svg>"

	const SVG_CHEV_R =
		"<svg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'><path d='M9 6l6 6-6 6'/></svg>"

	// 链接条目图标与底色（按序循环使用）
	const LINK_ICONS = [{
			icon: "<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='#3b6ce7' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M9 18V5l11-2v13'/><circle cx='6.5' cy='18' r='2.5'/><circle cx='17.5' cy='16' r='2.5'/></svg>",
			bg: '#e8eefc'
		},
		{
			icon: "<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='#c99a10' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M17 8h1.5a2.5 2.5 0 0 1 0 5H17'/><path d='M3 8h14v6a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z'/><path d='M7 2v2.5'/><path d='M11 2v2.5'/></svg>",
			bg: '#fdf3d7'
		},
		{
			icon: "<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='#555555' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M12 6c-1.8-1.6-4.2-2-7-2v14c2.8 0 5.2.4 7 2 1.8-1.6 4.2-2 7-2V4c-2.8 0-5.2.4-7 2z'/><path d='M12 6v14'/></svg>",
			bg: '#f2f2f4'
		}
	]

	let uid = 1

	// 搜索池每页条数与最大加载页数（最多约 1000 条）
	const POOL_PAGE = 100
	const POOL_MAX_PAGE = 10

	export default {
		data() {
			return {
				SVG_BACK,
				SVG_SEARCH,
				SVG_CLEAR,
				SVG_ARROW,
				SVG_MIC_W,
				SVG_MEDIA,
				SVG_LINK,
				SVG_CALENDAR,
				SVG_CHEV_L,
				SVG_CHEV_R,
				statusBarHeight: 0,
				peerName: '',
				peerAvatar: '',
				peerUserId: '',
				myAvatar: '/static/icon/avatar.png',
				myZimId: '',
				tab: 'all',
				keyword: '',
				pool: [],
				poolLoading: false,
				poolDone: false,
				pickDate: '',
				today: '',
				weekHeads: ['日', '一', '二', '三', '四', '五', '六'],
				calYear: 0,
				calMonth: 0
			}
		},
		computed: {
			// 关键词匹配的消息（文本按关键词，媒体/链接 tab 各自过滤）
			matchedList() {
				if (this.tab !== 'all') return []
				const kw = (this.keyword || '').trim().toLowerCase()
				if (!kw) return []
				return this.pool.filter(i =>
					i.type === 'text' && (i.text || '').toLowerCase().includes(kw)
				)
			},
			// 图片/语音按月分组（新的月份在前）
			mediaGroups() {
				if (this.tab !== 'media') return []
				const items = this.pool.filter(i => i.type === 'image' || i.type === 'voice')
				return this.groupBy(items, (ts) => {
					const d = new Date(this.toMs(ts))
					return {
						key: d.getFullYear() + '-' + d.getMonth(),
						title: d.getFullYear() + '年' + (d.getMonth() + 1) + '月'
					}
				})
			},
			// 链接消息按时间段分组：本周 / 本月 / 更早月份
			linkGroups() {
				if (this.tab !== 'link') return []
				const now = new Date()
				const startOfWeek = (() => {
					const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate())
					dt.setDate(dt.getDate() - dt.getDay())
					return dt.getTime()
				})()
				const items = this.pool.filter(i => i.type === 'text' && /https?:\/\/|www\./i.test(i.text))
				let seq = 0
				return this.groupBy(items, (ts) => {
					const d = new Date(this.toMs(ts))
					const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
					if (dayStart >= startOfWeek) {
						return { key: 'week', title: '本周分享' }
					}
					if (d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()) {
						return { key: 'month', title: '本月分享' }
					}
					return {
						key: d.getFullYear() + '-' + d.getMonth(),
						title: d.getFullYear() + '年' + (d.getMonth() + 1) + '月分享'
					}
				}, (item) => {
					// 组内条目附加链接解析与图标
					const link = this.parseLink(item.text)
					const style = LINK_ICONS[(seq++) % LINK_ICONS.length]
					return Object.assign({}, item, link, {
						icon: style.icon,
						bg: style.bg
					})
				})
			},
			// 有聊天记录的日期集合（YYYY-MM-DD -> true）
			recordDays() {
				const map = {}
				for (const item of this.pool) {
					map[this.dayOf(item.ts)] = true
				}
				return map
			},
			calCanNext() {
				const now = new Date()
				return !(this.calYear === now.getFullYear() && this.calMonth === now.getMonth() + 1)
			},
			// 当月日历格子（首位补空白）
			calCells() {
				const y = this.calYear
				const m = this.calMonth
				if (!y || !m) return []
				const lead = new Date(y, m - 1, 1).getDay()
				const days = new Date(y, m, 0).getDate()
				const cells = []
				for (let i = 0; i < lead; i++) {
					cells.push({ day: 0 })
				}
				for (let d = 1; d <= days; d++) {
					const key = y + '-' + this.pad2(m) + '-' + this.pad2(d)
					cells.push({
						day: d,
						key,
						hasRecord: !!this.recordDays[key],
						isSelected: this.pickDate === key,
						isToday: key === this.today
					})
				}
				return cells
			},
			dateList() {
				if (!this.pickDate) return []
				return this.pool.filter(i => this.dayOf(i.ts) === this.pickDate)
			}
		},
		onLoad(options) {
			try {
				const info = uni.getSystemInfoSync()
				this.statusBarHeight = Number(info.statusBarHeight || 0)
			} catch (e) {}
			this.peerName = decodeURIComponent(options.name || '')
			this.peerAvatar = decodeURIComponent(options.avatar || '')
			this.peerUserId = options.userId || ''
			if (!this.peerAvatar) {
				this.peerAvatar = '/static/role/role1.png'
			}
			try {
				const info = (useUserStore() && useUserStore().userInfo) || null
				if (info && info.avatar) {
					this.myAvatar = info.avatar
				}
			} catch (e) {}
			const now = new Date()
			this.today = this.dayOf(now.getTime())
			this.calYear = now.getFullYear()
			this.calMonth = now.getMonth() + 1
			this.loadPool()
		},
		methods: {
			toSrc,
			onBack() {
				backOrFallback('/pages/message/chat-settings?name=' + encodeURIComponent(this.peerName) +
					'&avatar=' + encodeURIComponent(this.peerAvatar) +
					'&userId=' + (this.peerUserId || ''))
			},
			clearKeyword() {
				this.keyword = ''
			},
			onKeywordInput() {
				// 输入时回到全部 tab，保证搜索结果直接可见
				if (this.tab !== 'all') {
					this.tab = 'all'
				}
			},
			switchTab(tab) {
				if (this.tab === tab) return
				this.tab = tab
			},
			// 按时间分组：返回按组内最新时间倒序的 [{ key, title, items }]
			groupBy(items, makeGroup, decorate) {
				const map = new Map()
				for (const item of items) {
					const g = makeGroup(item.ts)
					if (!map.has(g.key)) {
						map.set(g.key, { key: g.key, title: g.title, items: [], maxTs: 0 })
					}
					const bucket = map.get(g.key)
					bucket.items.push(decorate ? decorate(item) : item)
					if ((item.ts || 0) > bucket.maxTs) {
						bucket.maxTs = item.ts
					}
				}
				const groups = Array.from(map.values())
				for (const g of groups) {
					g.items.sort((a, b) => (b.ts || 0) - (a.ts || 0))
				}
				groups.sort((a, b) => b.maxTs - a.maxTs)
				return groups
			},
			// 从消息文本中解析链接：标题取 URL 之外的文字，来源取域名
			parseLink(text) {
				const match = (text || '').match(/https?:\/\/[^\s]+|www\.[^\s]+/i)
				const url = match ? match[0] : ''
				let source = '链接'
				if (url) {
					const host = url.replace(/^https?:\/\//i, '').replace(/^www\./i, '').split('/')[0]
					if (host) {
						source = host
					}
				}
				let title = url ? (text || '').replace(url, '').trim() : (text || '').trim()
				if (!title) {
					title = url || '链接'
				}
				return { title, source, url }
			},
			onLinkClick(it) {
				if (!it.url) return
				uni.setClipboardData({
					data: it.url,
					success: () => {
						uni.showToast({
							title: '链接已复制',
							icon: 'none'
						})
					}
				})
			},
			// 日历翻月
			calPrev() {
				let y = this.calYear
				let m = this.calMonth - 1
				if (m < 1) {
					y--
					m = 12
				}
				this.calYear = y
				this.calMonth = m
			},
			calNext() {
				if (!this.calCanNext) return
				let y = this.calYear
				let m = this.calMonth + 1
				if (m > 12) {
					y++
					m = 1
				}
				this.calYear = y
				this.calMonth = m
			},
			onPickDay(cell) {
				if (!cell || !cell.day) return
				this.pickDate = cell.key
			},
			// 全量拉取当前会话历史消息构建本地搜索池
			async loadPool() {
				if (!this.peerUserId || this.poolLoading || this.poolDone) return
				this.poolLoading = true
				try {
					const userStore = useUserStore()
					const info = userStore.userInfo
					if (userStore.isLogin && info && info.id != null) {
						await ensureImLoginAs(String(info.id), info.nickname, info.avatar)
						this.myZimId = String(info.id)
					}
					let oldestId = ''
					for (let page = 0; page < POOL_MAX_PAGE; page++) {
						const list = await queryImHistory(this.peerUserId, IM_CONV.PEER, POOL_PAGE, oldestId)
						if (!list || !list.length) break
						const firstRaw = list[0]
						if (firstRaw && firstRaw.localMessageID) {
							oldestId = firstRaw.localMessageID
						}
						const items = list.map(m => this.toItem(m)).filter(Boolean)
						this.pool = this.pool.concat(items)
						if (list.length < POOL_PAGE) break
					}
					this.pool.sort((a, b) => (b.ts || 0) - (a.ts || 0))
					this.poolDone = true
				} catch (e) {
					console.warn('[chat-search] load pool failed', e)
					uni.showToast({
						title: '聊天记录加载失败',
						icon: 'none'
					})
					this.poolDone = true
				} finally {
					this.poolLoading = false
				}
			},
			// 判断消息是否由自己发送（与聊天页逻辑一致）
			isMine(msg) {
				const myId = this.myZimId || getImUser().userID
				if (msg.senderUserID != null && msg.senderUserID !== '') {
					return String(msg.senderUserID) === String(myId)
				}
				return msg.direction === 0
			},
			extractText(msg) {
				if (!msg) return ''
				return typeof msg.message === 'string'
					? msg.message
					: (msg.message && msg.message.message) || ''
			},
			// ZIM 消息转搜索条目：JSON 协议承载图片/语音，其余为文本
			toItem(msg) {
				const mine = this.isMine(msg)
				const content = this.extractText(msg)
				if (!content) return null
				const ts = msg.timestamp || 0
				try {
					const data = JSON.parse(content)
					if (data && data.ztype === 'image' && data.url) {
						return { id: ++uid, mine, type: 'image', image: data.url, ts }
					}
					if (data && data.ztype === 'voice' && data.url) {
						return { id: ++uid, mine, type: 'voice', voice: data.url, duration: data.duration || 1, ts }
					}
				} catch (e) {}
				return { id: ++uid, mine, type: 'text', text: content, ts }
			},
			// 兼容秒/毫秒时间戳，统一为毫秒
			toMs(ts) {
				return ts > 0 && ts < 1e11 ? ts * 1000 : ts
			},
			dayOf(ts) {
				const d = new Date(this.toMs(ts))
				const m = d.getMonth() + 1
				const day = d.getDate()
				return d.getFullYear() + '-' + (m < 10 ? '0' + m : m) + '-' + (day < 10 ? '0' + day : day)
			},
			pad2(n) {
				return n < 10 ? '0' + n : '' + n
			},
			fmtClock(ts) {
				const d = new Date(this.toMs(ts))
				return this.pad2(d.getHours()) + ':' + this.pad2(d.getMinutes())
			},
			// 语音时长 mm:ss
			fmtDur(sec) {
				const s = Math.max(0, Math.round(Number(sec) || 0))
				return this.pad2(Math.floor(s / 60)) + ':' + this.pad2(s % 60)
			},
			// 'YYYY-MM-DD' -> 'M月D日'
			fmtDateTitle(dateStr) {
				const parts = (dateStr || '').split('-')
				return Number(parts[1]) + '月' + Number(parts[2]) + '日'
			},
			fmtTime(ts) {
				const ms = this.toMs(ts)
				const d = new Date(ms)
				const now = new Date()
				const startOfDay = (t) => new Date(t.getFullYear(), t.getMonth(), t.getDate()).getTime()
				const diffDays = Math.round((startOfDay(now) - startOfDay(d)) / 86400000)
				if (diffDays === 0) {
					return '今天 ' + this.fmtClock(ms)
				}
				if (diffDays === 1) {
					return '昨天 ' + this.fmtClock(ms)
				}
				if (d.getFullYear() === now.getFullYear()) {
					return (d.getMonth() + 1) + '月' + d.getDate() + '日'
				}
				return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日'
			},
			// 关键词高亮：拆分为 [普通文本, 命中文本] 序列
			highlight(text) {
				const kw = (this.keyword || '').trim()
				if (!kw || !text) return [{ text: text || '', hit: false }]
				const segs = []
				let rest = text
				while (rest) {
					const idx = rest.toLowerCase().indexOf(kw.toLowerCase())
					if (idx === -1) {
						segs.push({ text: rest, hit: false })
						break
					}
					if (idx > 0) {
						segs.push({ text: rest.slice(0, idx), hit: false })
					}
					segs.push({ text: rest.slice(idx, idx + kw.length), hit: true })
					rest = rest.slice(idx + kw.length)
				}
				return segs
			},
			// 点击记录：返回聊天页并定位到该消息
			onRecordClick(item) {
				uni.$emit('chat-locate', { ts: item.ts })
				uni.navigateBack({
					delta: 2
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
		height: 100vh;
		background: #f5f6f8;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
	}

	/* 顶部导航 */
	.nav {
		display: flex;
		align-items: center;
		padding: 12rpx 32rpx;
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
		flex: 1;
		text-align: center;
		font-size: 34rpx;
		font-weight: 600;
		color: #111;
	}

	.nav-placeholder {
		width: 64rpx;
	}

	/* 搜索栏 */
	.search-row {
		display: flex;
		align-items: center;
		gap: 24rpx;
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
		padding: 0 28rpx;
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

	.clear-btn {
		width: 40rpx;
		height: 40rpx;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.18);
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.clear-ico {
		width: 22rpx;
		height: 22rpx;
	}

	.cancel-txt {
		font-size: 28rpx;
		color: #111;
		flex-shrink: 0;
	}

	/* 筛选 tabs */
	.filter-tabs {
		display: flex;
		gap: 20rpx;
		padding: 0 24rpx 24rpx;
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

	.body {
		flex: 1;
		min-height: 0;
		padding: 0 24rpx calc(24rpx + env(safe-area-inset-bottom));
		box-sizing: border-box;
	}

	.section-card {
		background: #ffffff;
		border-radius: 28rpx;
		padding: 28rpx 32rpx;
		margin-bottom: 24rpx;
		box-shadow: 0 6rpx 24rpx rgba(17, 17, 17, 0.04);
	}

	.section-head {
		display: flex;
		align-items: center;
		gap: 16rpx;
		padding-bottom: 20rpx;
		border-bottom: 1rpx solid #f2f2f4;
	}

	.section-avatar {
		width: 48rpx;
		height: 48rpx;
		border-radius: 50%;
		background: #eee;
		flex-shrink: 0;
	}

	.section-title {
		flex: 1;
		min-width: 0;
		font-size: 30rpx;
		font-weight: 700;
		color: #111;
	}

	.section-count {
		font-size: 24rpx;
		color: #a5a5a5;
		flex-shrink: 0;
	}

	/* 记录条目 */
	.record-item {
		display: flex;
		align-items: center;
		gap: 24rpx;
		padding: 26rpx 0;
		border-bottom: 1rpx solid #f2f2f4;
	}

	.record-item:last-child {
		border-bottom: none;
	}

	.avatar {
		width: 72rpx;
		height: 72rpx;
		border-radius: 50%;
		background: #eee;
		flex-shrink: 0;
	}

	.record-info {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 12rpx;
	}

	.record-line1 {
		display: flex;
		align-items: center;
		gap: 16rpx;
	}

	.record-name {
		font-size: 30rpx;
		font-weight: 600;
		color: #111;
		flex-shrink: 0;
	}

	.record-time {
		font-size: 24rpx;
		color: #b0b0b0;
	}

	.record-line2 {
		font-size: 26rpx;
		color: #9a9a9a;
		line-height: 1.5;
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		overflow: hidden;
	}

	.date-text {
		color: #333;
	}

	.media-line {
		display: flex;
		align-items: center;
		gap: 16rpx;
	}

	.media-thumb {
		width: 72rpx;
		height: 72rpx;
		border-radius: 12rpx;
		background: #eee;
		flex-shrink: 0;
	}

	.seg-normal {
		color: #9a9a9a;
	}

	.seg-hit {
		color: #e23a3a;
	}

	.item-arrow {
		width: 28rpx;
		height: 28rpx;
		flex-shrink: 0;
	}

	/* 图片/语音宫格 */
	.media-grid {
		display: flex;
		flex-wrap: wrap;
		gap: 10rpx;
		padding-top: 24rpx;
	}

	.media-cell {
		width: calc((100% - 20rpx) / 3);
		height: 220rpx;
		border-radius: 16rpx;
		overflow: hidden;
		position: relative;
	}

	.media-img {
		width: 100%;
		height: 100%;
		background: #eee;
		display: block;
	}

	.media-voice {
		background: linear-gradient(160deg, #3a3a40, #1c1c20);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.media-voice-ico {
		width: 56rpx;
		height: 56rpx;
		opacity: 0.85;
	}

	.media-badge {
		position: absolute;
		left: 12rpx;
		bottom: 12rpx;
		background: rgba(0, 0, 0, 0.55);
		border-radius: 999rpx;
		padding: 6rpx 16rpx;
	}

	.media-badge-txt {
		font-size: 20rpx;
		color: #ffffff;
	}

	/* 链接列表 */
	.link-item {
		display: flex;
		align-items: center;
		gap: 24rpx;
		padding: 26rpx 0;
		border-bottom: 1rpx solid #f2f2f4;
	}

	.link-item:last-child {
		border-bottom: none;
	}

	.link-ico-box {
		width: 88rpx;
		height: 88rpx;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.link-ico {
		width: 40rpx;
		height: 40rpx;
	}

	.link-info {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 12rpx;
	}

	.link-title {
		font-size: 30rpx;
		font-weight: 600;
		color: #111;
		line-height: 1.4;
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		overflow: hidden;
	}

	.link-meta {
		font-size: 24rpx;
		color: #9a9a9a;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	/* 日历 */
	.cal-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding-bottom: 8rpx;
	}

	.cal-title {
		font-size: 32rpx;
		font-weight: 700;
		color: #111;
	}

	.cal-arrow {
		width: 64rpx;
		height: 64rpx;
		border-radius: 50%;
		background: #f2f2f4;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.cal-arrow.disabled {
		opacity: 0.35;
	}

	.cal-arrow-ico {
		width: 32rpx;
		height: 32rpx;
	}

	.cal-week-row {
		display: flex;
		padding: 24rpx 0 8rpx;
	}

	.cal-week-cell {
		flex: 1;
		text-align: center;
		font-size: 26rpx;
		color: #9a9a9a;
	}

	.cal-grid {
		display: flex;
		flex-wrap: wrap;
	}

	.cal-cell {
		width: 14.28%;
		height: 88rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.cal-day {
		width: 64rpx;
		height: 64rpx;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
	}

	.cal-day.has {
		background: #e8eefc;
	}

	.cal-day.has .cal-day-txt {
		color: #3b6ce7;
	}

	.cal-day.selected {
		background: #111111;
	}

	.cal-day.selected .cal-day-txt {
		color: #ffffff;
	}

	.cal-day.today {
		background: #f5c518;
	}

	.cal-day.today .cal-day-txt {
		color: #111111;
		font-weight: 600;
	}

	.cal-day-txt {
		font-size: 28rpx;
		color: #111;
		font-weight: 500;
	}

	.cal-legend {
		display: flex;
		justify-content: center;
		gap: 48rpx;
		padding-top: 16rpx;
		border-top: 1rpx solid #f2f2f4;
	}

	.legend-item {
		display: flex;
		align-items: center;
		gap: 10rpx;
	}

	.legend-dot {
		width: 20rpx;
		height: 20rpx;
		border-radius: 50%;
	}

	.legend-dot.has {
		background: #e8eefc;
	}

	.legend-dot.selected {
		background: #111111;
	}

	.legend-dot.today {
		background: #f5c518;
	}

	.legend-txt {
		font-size: 22rpx;
		color: #9a9a9a;
	}

	/* 加载与空态 */
	.load-tip {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 14rpx;
		padding: 48rpx 0;
	}

	.load-ring {
		width: 30rpx;
		height: 30rpx;
		border: 4rpx solid #e3e4e8;
		border-top-color: #111111;
		border-radius: 50%;
		animation: ring-spin 0.8s linear infinite;
	}

	@keyframes ring-spin {
		to {
			transform: rotate(360deg);
		}
	}

	.load-txt {
		font-size: 24rpx;
		color: #9a9a9a;
	}

	.inner-empty {
		padding: 60rpx 0 20rpx;
		display: flex;
		justify-content: center;
	}

	.empty-state {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 120rpx 0;
	}

	.empty-text {
		font-size: 26rpx;
		color: #b0b0b0;
		text-align: center;
	}

	/* 按内容类型查找 */
	.shortcut-card {
		padding: 32rpx;
	}

	.shortcut-title {
		font-size: 30rpx;
		font-weight: 700;
		color: #111;
	}

	.shortcut-grid {
		display: flex;
		margin-top: 32rpx;
	}

	.shortcut-cell {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 14rpx;
	}

	.shortcut-box {
		width: 140rpx;
		height: 120rpx;
		background: #f5f6f8;
		border-radius: 24rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.shortcut-ico {
		width: 44rpx;
		height: 44rpx;
	}

	.shortcut-txt {
		font-size: 24rpx;
		color: #333;
	}
</style>
