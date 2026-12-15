<template>
	<view class="page">
		<view class="status-bar" :style="{ height: statusBarHeight + 'px' }"></view>

		<!-- 顶部导航 -->
		<view class="nav">
			<view class="nav-back" @click="onBack">
				<image class="nav-back-ico" :src="toSrc(SVG_BACK)" mode="aspectFit" />
			</view>
			<text class="nav-title">搜索</text>
			<view class="nav-placeholder"></view>
		</view>

		<!-- 搜索栏 + 取消 -->
		<view class="search-row">
			<view class="search-pill">
				<image class="search-ico" :src="toSrc(SVG_SEARCH)" mode="aspectFit" />
				<input class="search-ipt" v-model="keyword" placeholder="搜索联系人/聊天记录" placeholder-class="search-ph"
					confirm-type="search" focus />
				<view v-if="keyword" class="clear-btn" @click="keyword = ''">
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
			<view class="filter-tab" :class="{ active: tab === 'contact' }" @click="switchTab('contact')">
				<text class="filter-tab-txt">联系人</text>
			</view>
			<view class="filter-tab" :class="{ active: tab === 'record' }" @click="switchTab('record')">
				<text class="filter-tab-txt">聊天记录</text>
			</view>
		</view>

		<!-- 搜索结果 -->
		<view class="result-list">
			<!-- 联系人 -->
			<view class="section-card" v-if="showContacts">
				<view class="section-head">
					<text class="section-title">联系人</text>
					<text class="section-count">{{ matchedContacts.length }} 位匹配</text>
				</view>
				<view class="contact-item" v-for="item in matchedContacts" :key="item.id" @click="onContactClick(item)">
					<image class="avatar" :src="item.avatar" mode="aspectFill" />
					<view class="contact-info">
						<text class="contact-name">{{ item.name }}</text>
						<text class="contact-sub">{{ item.sub }}</text>
					</view>
					<image class="item-arrow" :src="toSrc(SVG_ARROW)" mode="aspectFit" />
				</view>
			</view>

			<!-- 聊天记录 -->
			<view class="section-card" v-if="showRecords">
				<view class="section-head">
					<text class="section-title">聊天记录</text>
					<text class="section-count">{{ matchedRecords.length }} 条相关记录</text>
				</view>
				<view class="record-item" v-for="item in matchedRecords" :key="item.id" @click="onRecordClick(item)">
					<image class="avatar" :src="item.avatar" mode="aspectFill" />
					<view class="record-info">
						<view class="record-line1">
							<text class="record-name">{{ item.name }}</text>
							<text class="record-time">{{ item.time }}</text>
						</view>
						<view class="record-line2">
							<template v-for="(seg, si) in highlight(item.text)" :key="si">
								<text :class="seg.hit ? 'seg-hit' : 'seg-normal'">{{ seg.text }}</text>
							</template>
						</view>
					</view>
				</view>
			</view>

			<view v-if="!matchedContacts.length && !matchedRecords.length" class="empty-state">
				<text class="empty-text">未找到与「{{ keyword }}」相关的内容</text>
			</view>
		</view>
	</view>
</template>

<script>
	import { backOrFallback } from '@/common/nav-back.js'

	const toSrc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

	const SVG_BACK =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M19 12H5'/><path d='M12 19l-7-7 7-7'/></svg>"

	const SVG_SEARCH =
		"<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='#ffffff' stroke-width='2' stroke-linecap='round'><circle cx='11' cy='11' r='7'/><path d='M21 21l-4.3-4.3'/></svg>"

	const SVG_CLEAR =
		"<svg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='#888888' stroke-width='2.4' stroke-linecap='round'><path d='M6 6l12 12'/><path d='M18 6L6 18'/></svg>"

	const SVG_ARROW =
		"<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='#bbbbbb' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'><path d='M9 6l6 6-6 6'/></svg>"

	export default {
		data() {
			return {
				SVG_BACK,
				SVG_SEARCH,
				SVG_CLEAR,
				SVG_ARROW,
				statusBarHeight: 0,
				tab: 'all',
				keyword: '',
				contacts: [{
						id: 1,
						name: '阿听',
						sub: '简介: 每晚一起听歌聊天',
						avatar: '/static/role/role2.png'
					},
					{
						id: 2,
						name: '陈思远',
						sub: '共同歌单: Lo-fi 听歌房',
						avatar: '/static/role/role1.png'
					}
				],
				records: [{
						id: 1,
						name: '阿听',
						avatar: '/static/role/role2.png',
						time: '13:28',
						text: '嗨，要不要一起听歌？ 刚收藏了新专辑'
					},
					{
						id: 2,
						name: '陈思远',
						avatar: '/static/role/role1.png',
						time: '昨天',
						text: '今晚九点建个听歌房，记得来呀'
					},
					{
						id: 3,
						name: '苏晚',
						avatar: '/static/role/role2.png',
						time: '12月07日',
						text: '周末去咖啡馆戴耳机听歌发呆太舒服了'
					}
				]
			}
		},
		computed: {
			matchedContacts() {
				const kw = (this.keyword || '').trim().toLowerCase()
				if (!kw) return []
				return this.contacts.filter(item =>
					item.name.toLowerCase().includes(kw) ||
					item.sub.toLowerCase().includes(kw)
				)
			},
			matchedRecords() {
				const kw = (this.keyword || '').trim().toLowerCase()
				if (!kw) return []
				return this.records.filter(item =>
					item.name.toLowerCase().includes(kw) ||
					item.text.toLowerCase().includes(kw)
				)
			},
			showContacts() {
				return (this.tab === 'all' || this.tab === 'contact') && this.matchedContacts.length
			},
			showRecords() {
				return (this.tab === 'all' || this.tab === 'record') && this.matchedRecords.length
			}
		},
		onLoad(options = {}) {
			try {
				const info = uni.getSystemInfoSync()
				this.statusBarHeight = Number(info.statusBarHeight || 0)
			} catch (e) {}
			if (options && options.keyword) {
				this.keyword = decodeURIComponent(options.keyword)
			}
		},
		methods: {
			toSrc,
			onBack() {
				backOrFallback('/pages/message/message')
			},
			switchTab(tab) {
				if (this.tab === tab) return
				this.tab = tab
			},
			// 关键词高亮：拆分为 [普通文本, 命中文本] 序列
			highlight(text) {
				const kw = (this.keyword || '').trim()
				if (!kw) return [{ text, hit: false }]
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
			onContactClick(item) {
				uni.showToast({
					title: '聊天功能开发中',
					icon: 'none'
				})
			},
			onRecordClick(item) {
				uni.showToast({
					title: '聊天功能开发中',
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

	/* 结果列表 */
	.result-list {
		padding: 0 24rpx calc(24rpx + env(safe-area-inset-bottom));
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
		justify-content: space-between;
		padding-bottom: 12rpx;
	}

	.section-title {
		font-size: 30rpx;
		font-weight: 700;
		color: #111;
	}

	.section-count {
		font-size: 24rpx;
		color: #a5a5a5;
	}

	/* 联系人 */
	.contact-item {
		display: flex;
		align-items: center;
		gap: 24rpx;
		padding: 22rpx 0;
	}

	.avatar {
		width: 88rpx;
		height: 88rpx;
		border-radius: 50%;
		background: #eee;
		flex-shrink: 0;
	}

	.contact-info {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 8rpx;
	}

	.contact-name {
		font-size: 30rpx;
		font-weight: 600;
		color: #111;
	}

	.contact-sub {
		font-size: 24rpx;
		color: #9a9a9a;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.item-arrow {
		width: 28rpx;
		height: 28rpx;
		flex-shrink: 0;
	}

	/* 聊天记录 */
	.record-item {
		display: flex;
		align-items: center;
		gap: 24rpx;
		padding: 22rpx 0;
	}

	.record-info {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 10rpx;
	}

	.record-line1 {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.record-name {
		font-size: 30rpx;
		font-weight: 600;
		color: #111;
	}

	.record-time {
		font-size: 24rpx;
		color: #b0b0b0;
	}

	.record-line2 {
		font-size: 26rpx;
		color: #9a9a9a;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.seg-normal {
		color: #9a9a9a;
	}

	.seg-hit {
		color: #e23a3a;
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
