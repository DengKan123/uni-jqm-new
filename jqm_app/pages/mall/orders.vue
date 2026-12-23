<template>
	<view class="page">
		<!-- 固定顶部导航 -->
		<page-nav title="订单" fallback="/pages/mall/mall" />

		<!-- 搜索 + 筛选 -->
		<view class="search-row">
			<view class="search-pill">
				<image class="search-ico" :src="toSrc(SVG_SEARCH)" mode="aspectFit" />
				<input class="search-ipt" v-model="keyword" placeholder="搜索商品名称" placeholder-class="search-ph"
					confirm-type="search" @confirm="onSearch" @input="onKeywordInput" />
				<view v-if="keyword" class="clear-btn" @click="clearKeyword">
					<image class="clear-ico" :src="toSrc(SVG_CLEAR)" mode="aspectFit" />
				</view>
			</view>
			<view class="filter-btn" @click="openFilter">
				<image class="filter-ico" :src="toSrc(SVG_FILTER)" mode="aspectFit" />
				<text class="filter-txt">筛选</text>
				<view class="filter-badge" v-if="filterCount > 0">
					<text class="filter-badge-txt">{{ filterCount }}</text>
				</view>
			</view>
		</view>

		<!-- 加载态 -->
		<view v-if="loading" class="state">
			<text class="state-text">加载中…</text>
		</view>

		<!-- 订单列表 -->
		<view v-else-if="orders.length" class="list">
			<view class="order-card" v-for="order in orders" :key="order.id" @click="openDetail(order)">
				<view class="item" v-for="(item, idx) in order.items" :key="item.id">
					<image class="cover" :src="item.coverUrl" mode="aspectFill" />
					<view class="info">
						<view class="top-group">
							<view class="name-row">
								<text class="name">{{ item.goodsName }}</text>
								<text class="status">{{ strategy(order).statusText(order) }}</text>
							</view>
							<text class="tags">{{ strategy(order).itemTags(order, item) }}</text>
						</view>
						<view class="amount-inline" v-if="idx === 0">
							<text class="count">共{{ totalCount(order) }}件</text>
							<view class="pay">
								<text class="pay-label">实付</text>
								<text class="pay-symbol">¥</text>
								<text class="pay-num">{{ fmtPrice(order.payAmount) }}</text>
							</view>
						</view>
					</view>
				</view>
				<view class="action-row">
					<view class="more-wrap">
						<view class="more-btn" @click.stop="togglePopover(order.id)">
							<text class="more-txt">更多</text>
						</view>
						<view class="popover" v-if="popoverOrderId === order.id">
							<view class="popover-item" @click.stop="onDeleteOrder(order)">
								<text class="popover-txt">删除订单</text>
							</view>
						</view>
					</view>
					<view class="actions">
						<view class="act-btn" :class="{ primary: act.primary }" v-for="act in strategy(order).actions(order)"
							:key="act.key" @click.stop="onAction(act.key, order)">
							<text class="act-txt" :class="{ primary: act.primary }">{{ actText(act.key) }}</text>
						</view>
					</view>
				</view>
			</view>
		</view>

		<!-- 空态 -->
		<view v-else class="state">
			<text class="state-text">{{ hasFilter ? '未找到相关订单' : '暂无订单' }}</text>
		</view>

		<!-- 筛选抽屉 -->
		<view class="filter-mask" v-if="filterVisible" @click="closeFilter"></view>
		<view class="filter-sheet" v-if="filterVisible">
			<view class="sheet-head">
				<text class="sheet-title">筛选订单</text>
				<view class="sheet-close" @click="closeFilter">
					<image class="sheet-close-ico" :src="toSrc(SVG_CLEAR)" mode="aspectFit" />
				</view>
			</view>
			<view class="sheet-section">
				<text class="section-label">分类</text>
				<view class="chip-row">
					<view class="chip" :class="{ active: draftCategory === opt.v }" v-for="opt in CATEGORIES"
						:key="opt.t" @click="draftCategory = opt.v">
						<text class="chip-txt">{{ opt.t }}</text>
					</view>
				</view>
			</view>
			<view class="sheet-section">
				<text class="section-label">下单时间</text>
				<view class="chip-row">
					<view class="chip" :class="{ active: draftDays === opt.v }" v-for="opt in TIME_RANGES"
						:key="opt.t" @click="draftDays = opt.v">
						<text class="chip-txt">{{ opt.t }}</text>
					</view>
				</view>
			</view>
			<view class="sheet-section">
				<text class="section-label">订单状态</text>
				<view class="chip-row">
					<view class="chip" :class="{ active: draftStatus === opt.key }" v-for="opt in STATUS_OPTIONS"
						:key="opt.key" @click="draftStatus = opt.key">
						<text class="chip-txt">{{ opt.text }}</text>
					</view>
				</view>
			</view>
			<view class="sheet-footer">
				<view class="reset-btn" @click="resetFilter">
					<text class="reset-txt">重置</text>
				</view>
				<view class="confirm-btn" @click="applyFilter">
					<text class="confirm-txt">确认筛选</text>
				</view>
			</view>
		</view>

		<!-- 冒泡弹窗外点击遮罩：关闭弹窗 -->
		<view class="pop-mask" v-if="popoverOrderId" @click="closePopover"></view>

		<view class="list-bottom-space"></view>
	</view>
</template>

<script>
	import {
		getMyOrders
	} from '@/api/mall.js'
	import {
		resolveOrderStrategy,
		ACTION_TEXT,
		goRebuyTarget
	} from '@/utils/order-display.js'
	import {
		useUserStore
	} from '@/store/user.js'
	import pageNav from '@/pages/component/page-nav.vue'

	const toSrc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

	const SVG_SEARCH =
		"<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='#9a9aa0' stroke-width='2' stroke-linecap='round'><circle cx='11' cy='11' r='7'/><path d='M21 21l-4.3-4.3'/></svg>"

	const SVG_CLEAR =
		"<svg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='#888888' stroke-width='2.4' stroke-linecap='round'><path d='M6 6l12 12'/><path d='M18 6L6 18'/></svg>"

	const SVG_FILTER =
		"<svg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='2' stroke-linecap='round'><line x1='4' y1='7' x2='20' y2='7'/><line x1='4' y1='17' x2='20' y2='17'/><circle cx='15' cy='7' r='2.6' fill='#111111' stroke='none'/><circle cx='9' cy='17' r='2.6' fill='#111111' stroke='none'/></svg>"

	/** 分类筛选项(goodsCategory: 1手表 2流量 3盲盒) */
	const CATEGORIES = [{
		v: '',
		t: '全部'
	}, {
		v: 1,
		t: '手表'
	}, {
		v: 2,
		t: '流量'
	}, {
		v: 3,
		t: '盲盒'
	}]

	/** 下单时间筛选项(最近N天) */
	const TIME_RANGES = [{
		v: '',
		t: '全部'
	}, {
		v: 7,
		t: '近7天'
	}, {
		v: 30,
		t: '近1个月'
	}, {
		v: 90,
		t: '近3个月'
	}]

	/**
	 * 订单状态筛选项(映射后端payState；待确认收货/充值成功/已开盒同为已履约，
	 * 需附带隐含分类区分：待确认收货→手表、充值成功→流量、已开盒→盲盒)
	 */
	const STATUS_OPTIONS = [{
		key: 'all',
		text: '全部'
	}, {
		key: 'waitDeliver',
		text: '待发货',
		payState: 2
	}, {
		key: 'waitReceive',
		text: '待确认收货',
		payState: 3,
		category: 1
	}, {
		key: 'done',
		text: '交易完成',
		payState: 3
	}, {
		key: 'recharged',
		text: '充值成功',
		payState: 3,
		category: 2
	}, {
		key: 'opened',
		text: '已开盒',
		payState: 3,
		category: 3
	}]

	export default {
		components: {
			pageNav
		},
		data() {
			return {
				SVG_SEARCH,
				SVG_CLEAR,
				SVG_FILTER,
				CATEGORIES,
				TIME_RANGES,
				STATUS_OPTIONS,
				orders: [],
				loading: true,
				popoverOrderId: null,
				// 搜索与筛选
				keyword: '',
				filterVisible: false,
				category: '',
				days: '',
				status: 'all',
				draftCategory: '',
				draftDays: '',
				draftStatus: 'all'
			}
		},
		computed: {
			hasFilter() {
				return this.filterCount > 0 || !!(this.keyword && this.keyword.trim())
			},
			// 已生效筛选项数量(分类/时间/状态，关键词不计入)
			filterCount() {
				let count = 0
				if (this.category !== '') count++
				if (this.days !== '') count++
				if (this.status !== 'all') count++
				return count
			}
		},
		onShow() {
			this.fetchOrders()
		},
		methods: {
			toSrc,
			fmtPrice(value) {
				const num = parseFloat(value)
				if (isNaN(num)) return '0'
				return num % 1 === 0 ? String(num) : num.toFixed(2)
			},
			strategy(order) {
				return resolveOrderStrategy(order)
			},
			actText(key) {
				return ACTION_TEXT[key] || key
			},
			totalCount(order) {
				return (order.items || []).reduce((sum, i) => sum + (i.quantity || 0), 0)
			},
			fetchOrders() {
				if (!useUserStore().isLogin) {
					uni.showToast({
						title: '请先登录',
						icon: 'none'
					})
					setTimeout(() => {
						uni.navigateTo({
							url: '/pages/login/login'
						})
					}, 600)
					return
				}
				this.loading = true
				getMyOrders(1, 20, this.buildParams()).then(res => {
					this.orders = (res && res.records) || []
				}).catch(() => {
					this.orders = []
				}).then(() => {
					this.loading = false
				})
			},
			// 组装搜索/筛选请求参数(仅传已选中的条件)
			buildParams() {
				const params = {}
				const kw = (this.keyword || '').trim()
				if (kw) params.keyword = kw
				if (this.category !== '') params.goodsCategory = this.category
				const opt = STATUS_OPTIONS.find(o => o.key === this.status)
				if (opt && opt.payState) {
					params.payState = opt.payState
					// 状态隐含分类仅在未选择分类时生效
					if (this.category === '' && opt.category) params.goodsCategory = opt.category
				}
				if (this.days !== '') params.days = this.days
				return params
			},
			onKeywordInput() {
				// 输入防抖后自动搜索
				if (this._searchTimer) clearTimeout(this._searchTimer)
				this._searchTimer = setTimeout(() => {
					this.fetchOrders()
				}, 500)
			},
			onSearch() {
				if (this._searchTimer) clearTimeout(this._searchTimer)
				this.fetchOrders()
			},
			clearKeyword() {
				this.keyword = ''
				this.onSearch()
			},
			openFilter() {
				this.draftCategory = this.category
				this.draftDays = this.days
				this.draftStatus = this.status
				this.filterVisible = true
			},
			closeFilter() {
				this.filterVisible = false
			},
			resetFilter() {
				this.draftCategory = ''
				this.draftDays = ''
				this.draftStatus = 'all'
			},
			applyFilter() {
				this.category = this.draftCategory
				this.days = this.draftDays
				this.status = this.draftStatus
				this.filterVisible = false
				this.fetchOrders()
			},
			togglePopover(orderId) {
				this.popoverOrderId = this.popoverOrderId === orderId ? null : orderId
			},
			closePopover() {
				this.popoverOrderId = null
			},
			openDetail(order) {
				uni.navigateTo({
					url: '/pages/mall/order-detail?data=' + encodeURIComponent(JSON.stringify(order))
				})
			},
			onDeleteOrder(order) {
				this.popoverOrderId = null
				uni.showModal({
					title: '删除订单',
					content: '删除后不可恢复，确定删除该订单吗？',
					confirmText: '删除',
					confirmColor: '#e34d59',
					cancelText: '再想想',
					success: (res) => {
						if (res.confirm) {
							// 后端删除接口待接入，先本地移除
							this.orders = this.orders.filter(o => o.id !== order.id)
							uni.showToast({
								title: '订单已删除',
								icon: 'none'
							})
						}
					}
				})
			},
			onAction(key, order) {
				// 再次购买：流量订单打开商城流量Tab，其余打开商品详情
				if (key === 'rebuy' && order) {
					goRebuyTarget(order)
					return
				}
				// 申请售后：携带订单数据进入售后申请页
				if (key === 'aftersale' && order) {
					uni.navigateTo({
						url: '/pages/mall/after-sale?data=' + encodeURIComponent(JSON.stringify(order))
					})
					return
				}
				const name = ACTION_TEXT[key] || key
				uni.showModal({
					title: '操作确认',
					content: '确定要' + name + '吗？',
					confirmText: '确定',
					cancelText: '再想想',
					success: (res) => {
						if (res.confirm) {
							uni.showToast({
								title: name + '开发中',
								icon: 'none'
							})
						}
					}
				})
			}
		}
	}
</script>

<style>
	page {
		background-color: #f5f6f8;
	}
</style>

<style scoped>
	.page {
		min-height: 100vh;
		background-color: #f5f6f8;
		box-sizing: border-box;
	}

	/* 搜索 + 筛选 */
	/* 吸顶：位置在固定导航(状态栏+96rpx)之下 */
	.search-row {
		position: sticky;
		top: calc(var(--status-bar-height, 0px) + 96rpx);
		z-index: 29;
		background: #f5f6f8;
		display: flex;
		align-items: center;
		gap: 16rpx;
		padding: 20rpx 30rpx 28rpx;
	}

	.search-pill {
		flex: 1;
		min-width: 0;
		height: 72rpx;
		background: #fff;
		border-radius: 999rpx;
		display: flex;
		align-items: center;
		padding: 0 28rpx;
		gap: 14rpx;
	}

	.search-ico {
		flex-shrink: 0;
		width: 32rpx;
		height: 32rpx;
	}

	.search-ipt {
		flex: 1;
		min-width: 0;
		height: 100%;
		font-size: 26rpx;
		color: #111;
	}

	.search-ph {
		color: #b0b0b5;
		font-size: 26rpx;
	}

	.clear-btn {
		flex-shrink: 0;
		width: 40rpx;
		height: 40rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.clear-ico {
		width: 28rpx;
		height: 28rpx;
	}

	.filter-btn {
		flex-shrink: 0;
		height: 72rpx;
		background: #fff;
		border-radius: 999rpx;
		display: flex;
		align-items: center;
		padding: 0 30rpx;
		gap: 10rpx;
		position: relative;
	}

	/* 筛选角标(已选条件数) */
	.filter-badge {
		position: absolute;
		top: -18rpx;
		right: -14rpx;
		min-width: 44rpx;
		height: 44rpx;
		box-sizing: border-box;
		padding: 0 10rpx;
		background: #111;
		border: 3rpx solid #f5f6f8;
		border-radius: 999rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.filter-badge-txt {
		font-size: 26rpx;
		color: #fff;
		line-height: 1;
	}

	.filter-ico {
		width: 30rpx;
		height: 30rpx;
	}

	.filter-txt {
		font-size: 26rpx;
		color: #111;
	}

	/* 筛选抽屉 */
	.filter-mask {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 95;
		background: rgba(0, 0, 0, 0.4);
		animation: maskIn 0.25s ease both;
	}

	.filter-sheet {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 96;
		background: #fff;
		border-radius: 32rpx 32rpx 0 0;
		padding: 36rpx 30rpx calc(30rpx + env(safe-area-inset-bottom));
		animation: sheetUp 0.25s ease both;
	}

	@keyframes maskIn {
		from {
			opacity: 0;
		}

		to {
			opacity: 1;
		}
	}

	@keyframes sheetUp {
		from {
			transform: translateY(100%);
		}

		to {
			transform: translateY(0);
		}
	}

	.sheet-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.sheet-title {
		font-size: 34rpx;
		font-weight: 700;
		color: #111;
	}

	.sheet-close {
		width: 56rpx;
		height: 56rpx;
		border-radius: 50%;
		background: #f2f2f4;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.sheet-close-ico {
		width: 28rpx;
		height: 28rpx;
	}

	.sheet-section {
		margin-top: 36rpx;
	}

	.section-label {
		font-size: 28rpx;
		font-weight: 600;
		color: #111;
	}

	.chip-row {
		margin-top: 20rpx;
		display: flex;
		flex-wrap: wrap;
		gap: 20rpx;
	}

	.chip {
		height: 72rpx;
		padding: 0 44rpx;
		background: #f2f2f4;
		border-radius: 999rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.chip-txt {
		font-size: 26rpx;
		color: #55555c;
	}

	.chip.active {
		background: #111;
	}

	.chip.active .chip-txt {
		color: #f7c948;
		font-weight: 600;
	}

	.sheet-footer {
		margin-top: 44rpx;
		display: flex;
		gap: 24rpx;
	}

	.reset-btn {
		flex: 1;
		height: 88rpx;
		background: #f2f2f4;
		border-radius: 999rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.reset-txt {
		font-size: 30rpx;
		color: #111;
	}

	.confirm-btn {
		flex: 1;
		height: 88rpx;
		background: #111;
		border-radius: 999rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.confirm-txt {
		font-size: 30rpx;
		color: #f7c948;
		font-weight: 600;
	}

	/* 订单列表 */
	.list {
		padding: 10rpx 30rpx 0;
		display: flex;
		flex-direction: column;
		gap: 24rpx;
	}

	.order-card {
		background: #fff;
		border-radius: 24rpx;
		padding: 28rpx 24rpx;
		box-shadow: 0 6rpx 20rpx rgba(0, 0, 0, 0.05);
		display: flex;
		flex-direction: column;
		gap: 20rpx;
	}

	.item {
		display: flex;
		align-items: stretch;
		gap: 20rpx;
	}

	.cover {
		flex-shrink: 0;
		width: 160rpx;
		height: 160rpx;
		border-radius: 16rpx;
		background: #eceef2;
	}

	.info {
		flex: 1;
		min-width: 0;
		min-height: 160rpx;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		padding-top: 4rpx;
	}

	.top-group {
		display: flex;
		flex-direction: column;
	}

	.name-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16rpx;
	}

	.name {
		flex: 1;
		min-width: 0;
		font-size: 28rpx;
		color: #111;
		line-height: 1.4;
	}

	.status {
		flex-shrink: 0;
		font-size: 26rpx;
		color: #f5493d;
	}

	.tags {
		margin-top: 8rpx;
		font-size: 22rpx;
		color: #b0b0b5;
		line-height: 1.4;
	}

	/* 共x件(左) + 实付价格(右)：对齐商品图片底部 */
	.amount-inline {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 16rpx;
		margin-top: 12rpx;
	}

	.count {
		font-size: 24rpx;
		color: #9a9aa0;
	}

	.pay {
		display: flex;
		align-items: baseline;
		gap: 4rpx;
	}

	.pay-label {
		font-size: 26rpx;
		color: #111;
	}

	.pay-symbol {
		font-size: 24rpx;
		font-weight: 700;
		color: #111;
	}

	.pay-num {
		font-size: 34rpx;
		font-weight: 700;
		color: #111;
	}

	/* 操作行 */
	.action-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.more-wrap {
		position: relative;
	}

	.more-btn {
		height: 64rpx;
		padding: 0 20rpx;
		display: flex;
		align-items: center;
	}

	.more-txt {
		font-size: 26rpx;
		color: #333;
	}

	/* 「更多」冒泡弹窗 */
	.popover {
		position: absolute;
		top: -70rpx;
		left: 4rpx;
		min-width: 176rpx;
		background: #2b2b30;
		border-radius: 14rpx;
		padding: 6rpx 0;
		z-index: 91;
		box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.25);
	}

	.popover::after {
		content: '';
		position: absolute;
		bottom: -10rpx;
		left: 36rpx;
		width: 0;
		height: 0;
		border-left: 10rpx solid transparent;
		border-right: 10rpx solid transparent;
		border-top: 10rpx solid #2b2b30;
	}

	.popover-item {
		padding: 18rpx 30rpx;
	}

	.popover-txt {
		font-size: 26rpx;
		color: #ffffff;
	}

	/* 冒泡弹窗透明遮罩：点击弹窗外区域关闭 */
	.pop-mask {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 90;
		background: transparent;
	}

	.actions {
		display: flex;
		align-items: center;
		gap: 16rpx;
	}

	.act-btn {
		height: 64rpx;
		padding: 0 28rpx;
		border: 2rpx solid #e3e3e7;
		border-radius: 999rpx;
		background: #fff;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.act-txt {
		font-size: 26rpx;
		color: #333;
	}

	.act-btn.primary {
		border-color: #fbc7c2;
		background: #fdeceb;
	}

	.act-txt.primary {
		color: #f5493d;
		font-weight: 700;
	}

	/* 空态 */
	.state {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 160rpx 0;
	}

	.state-text {
		font-size: 26rpx;
		color: #a0a0a0;
	}

	.list-bottom-space {
		height: 40rpx;
	}
</style>
