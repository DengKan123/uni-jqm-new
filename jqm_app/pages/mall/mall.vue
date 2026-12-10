<template>
	<view class="page" :class="{ 'page-flow': catIndex === 1 }">
		<view class="status-bar"></view>

		<!-- 顶部栏 -->
		<view class="header">
			<text class="page-title">商城</text>
			<view class="header-entries">
				<view class="entry" @click="onEntry('收藏夹')">
					<image class="entry-icon" :src="toSrc(SVG_STAR)" mode="aspectFit" />
					<text class="entry-txt">收藏夹</text>
				</view>
				<view class="entry" @click="onEntry('购物车')">
					<image class="entry-icon" :src="toSrc(SVG_CART)" mode="aspectFit" />
					<text class="entry-txt">购物车</text>
				</view>
				<view class="entry" @click="onEntry('订单')">
					<image class="entry-icon" :src="toSrc(SVG_ORDER)" mode="aspectFit" />
					<text class="entry-txt">订单</text>
				</view>
			</view>
		</view>

		<!-- 搜索栏 -->
		<view class="search">
			<input class="search-ipt" v-model="keyword" placeholder="神奇盲盒" placeholder-class="search-ph"
				confirm-type="search" @confirm="onSearch" />
			<view class="search-right" @click="onSearch">
				<image class="camera" :src="toSrc(SVG_CAMERA)" mode="aspectFit" />
				<view class="divider"></view>
				<text class="search-btn">搜索</text>
			</view>
		</view>

		<!-- 分类 Tabs -->
		<view class="tabs">
			<view class="tab-item" v-for="(t, i) in tabs" :key="t.name" :class="{ active: catIndex === i }"
				@click="switchTab(i)">
				<text>{{ t.name }}</text>
			</view>
		</view>

		<!-- 加载 / 空态 -->
		<view v-if="loading" class="goods-state">
			<text class="state-text">加载中…</text>
		</view>
		<view v-else-if="!list.length" class="goods-state">
			<text class="state-text">{{ catIndex === 1 ? '暂无可购买的流量包' : '该分类暂无商品' }}</text>
		</view>

		<!-- 手表：双列商品卡片 -->
		<view v-else-if="catIndex === 0" class="grid">
			<view class="col" v-for="(col, ci) in columns" :key="ci">
				<view class="card" v-for="item in col" :key="item.id" @click="onGoodsClick(item)">
					<view class="cover">
						<image class="cover-img" :src="item.cover" mode="aspectFill"></image>
					</view>
					<view class="body">
						<text class="name">{{ item.name }}</text>
						<text class="sub">正品保证 后日达</text>
						<view class="foot">
							<view class="price">
								<text class="symbol">¥</text>
								<text class="num">{{ fmtPrice(item.price) }}</text>
							</view>
							<view class="fav" @click.stop="onFav(item)">
								<image class="fav-icon" :src="toSrc(item.fav ? SVG_STAR_FILL : SVG_STAR_LINE)"
									mode="aspectFit" />
							</view>
						</view>
					</view>
				</view>
			</view>
		</view>

		<!-- 流量：余额横幅 + 套餐三列选择 -->
		<view v-else-if="catIndex === 1" class="flow-wrap">
			<view class="flow-banner">
				<view class="flow-info">
					<text class="flow-label">流量余额</text>
					<text class="flow-num">{{ flowBalance }}</text>
				</view>
				<image class="flow-deco" :src="toSrc(SVG_FLOW_DECO)" mode="aspectFit" />
			</view>

			<view class="pkg-grid">
				<view class="pkg-card" v-for="item in list" :key="item.id"
					:class="{ selected: selectedPkgId === item.id }" @click="onPkgClick(item)">
					<image class="pkg-coin" :src="toSrc(SVG_COIN)" mode="aspectFit" />
					<text class="pkg-name">{{ item.name }}</text>
					<view class="pkg-price">¥ {{ fmtPrice(item.price) }}</view>
				</view>
			</view>

			<view class="buy-bar">
				<view class="buy-btn" @click="onBuy">
					<text>确认购买</text>
				</view>
			</view>
		</view>

		<!-- 盲盒：竖版封面卡片 -->
		<view v-else-if="catIndex === 2" class="grid">
			<view class="col" v-for="(col, ci) in columns" :key="ci">
				<view class="card" v-for="item in col" :key="item.id" @click="onGoodsClick(item)">
					<view class="cover cover-tall">
						<image class="cover-img" :src="item.cover" mode="aspectFill"></image>
					</view>
					<view class="body">
						<text class="name">{{ item.name }}</text>
						<text class="sub">星座系列</text>
						<view class="foot">
							<view class="price">
								<text class="symbol">¥</text>
								<text class="num">{{ fmtPrice(item.price) }}</text>
								<text class="unit">/抽</text>
							</view>
						</view>
					</view>
				</view>
			</view>
		</view>

		<view class="list-bottom-space"></view>

		<!-- 底部 tabbar -->
		<custom-tabbar :current="3" @change="onTabChange"></custom-tabbar>
	</view>
</template>

<script>
	import customTabbar from '@/pages/component/below-menu.vue'
	import {
		getGoodsPage,
		getCurrencyBalance
	} from '@/api/mall.js'
	import {
		useUserStore
	} from '@/store/user.js'

	const SVG_STAR =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='1.8' stroke-linejoin='round'><path d='M12 3.2l2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z'/></svg>"
	const SVG_STAR_FILL =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='#f7c948'><path d='M12 3.2l2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z'/></svg>"
	const SVG_STAR_LINE =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#c9c9cf' stroke-width='1.8' stroke-linejoin='round'><path d='M12 3.2l2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z'/></svg>"
	const SVG_CART =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M3.5 4.5h2l2.4 10.3a1.6 1.6 0 0 0 1.6 1.2h7.7a1.6 1.6 0 0 0 1.6-1.2l1.7-7.3H6'/><circle cx='10' cy='20' r='1.4'/><circle cx='17' cy='20' r='1.4'/></svg>"
	const SVG_ORDER =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><rect x='5' y='3.5' width='14' height='17' rx='2'/><path d='M9 8h6M9 12h6M9 16h4'/></svg>"
	const SVG_CAMERA =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#ffffff' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><rect x='3' y='7' width='18' height='13' rx='2.5'/><circle cx='12' cy='13.5' r='3.5'/><path d='M8.5 7l1.2-2h4.6l1.2 2'/></svg>"
	// 流量套餐金币图标
	const SVG_COIN =
		"<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'><circle cx='24' cy='24' r='20' fill='#f7c948'/><circle cx='24' cy='24' r='16' fill='#ffdf7e'/><path d='M24 13l3.4 6.9 7.6 1.1-5.5 5.4 1.3 7.6-6.8-3.6-6.8 3.6 1.3-7.6-5.5-5.4 7.6-1.1z' fill='#ffffff'/><path d='M37 8l1 2.4L40.4 11.4 38 12.4 37 14.8 36 12.4 33.6 11.4 36 10.4z' fill='#f7c948'/></svg>"
	// 流量横幅右侧装饰（星星卡片）
	const SVG_FLOW_DECO =
		"<svg xmlns='http://www.w3.org/2000/svg' width='160' height='110' viewBox='0 0 160 110'><rect x='58' y='14' width='52' height='76' rx='12' fill='#ffdf7e' transform='rotate(10 84 52)'/><rect x='82' y='10' width='52' height='76' rx='12' fill='#ffffff' transform='rotate(18 108 48)'/><circle cx='52' cy='58' r='26' fill='#f7c948'/><circle cx='52' cy='58' r='20' fill='#ffefb8'/><path d='M52 46l4 8.2 9 1.3-6.5 6.3 1.5 9-8-4.2-8 4.2 1.5-9-6.5-6.3 9-1.3z' fill='#ffffff'/><path d='M26 22l1.4 3.4 3.4 1.4-3.4 1.4-1.4 3.4-1.4-3.4-3.4-1.4 3.4-1.4z' fill='#ffffff'/><path d='M142 84l1.2 2.9 2.9 1.2-2.9 1.2-1.2 2.9-1.2-2.9-2.9-1.2 2.9-1.2z' fill='#ffffff'/></svg>"

	const toSrc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

	export default {
		components: {
			customTabbar
		},
		data() {
			return {
				SVG_STAR,
				SVG_STAR_FILL,
				SVG_STAR_LINE,
				SVG_CART,
				SVG_ORDER,
				SVG_CAMERA,
				SVG_COIN,
				SVG_FLOW_DECO,
				keyword: '',
				catIndex: 0,
				tabs: [{
						name: '手表',
						category: 1
					},
					{
						name: '流量',
						category: 2
					},
					{
						name: '盲盒',
						category: 3
					}
				],
				list: [],
				loading: true,
				// 流量余额（货币编码 TOKEN）
				flowBalance: 0,
				selectedPkgId: null
			}
		},
		onShow() {
			this.fetchGoods()
			this.fetchFlowBalance()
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
			fmtPrice(value) {
				const num = parseFloat(value)
				if (isNaN(num)) return '0'
				return num % 1 === 0 ? String(num) : num.toFixed(2)
			},
			fetchGoods() {
				const catIndex = this.catIndex
				this.loading = true
				getGoodsPage({
					goodsCategory: this.tabs[catIndex].category,
					keyword: this.keyword
				}).then(res => {
					if (catIndex !== this.catIndex) return
					this.list = ((res && res.records) || [])
						.filter(g => !g.saleState || g.saleState === 1)
						.map(g => ({
							id: g.id,
							name: g.goodsName,
							cover: g.coverUrl || '/static/sq/1.png',
							price: g.price,
							fav: false
						}))
					if (catIndex === 1) {
						// 切换分类后不保留旧选中项
						this.selectedPkgId = null
					}
				}).catch(() => {
					if (catIndex !== this.catIndex) return
					this.list = []
				}).then(() => {
					if (catIndex !== this.catIndex) return
					this.loading = false
				})
			},
			switchTab(index) {
				if (this.catIndex === index) return
				this.catIndex = index
				this.fetchGoods()
				if (index === 1) this.fetchFlowBalance()
			},
			fetchFlowBalance() {
				getCurrencyBalance('TOKEN').then(res => {
					this.flowBalance = Number(res) || 0
				}).catch(() => {})
			},
			onSearch() {
				this.fetchGoods()
			},
			onFav(item) {
				item.fav = !item.fav
				// 收藏接口暂未提供，先做本地状态
			},
			onPkgClick(item) {
				this.selectedPkgId = item.id
			},
			onBuy() {
				if (!this.selectedPkgId) {
					uni.showToast({
						title: '请先选择流量包',
						icon: 'none'
					})
					return
				}
				// 下单/支付链路后端尚未提供创建订单接口
				uni.showToast({
					title: '支付流程开发中',
					icon: 'none'
				})
			},
			onGoodsClick(item) {
				uni.showToast({
					title: '商品详情开发中',
					icon: 'none'
				})
			},
			onEntry(name) {
				uni.showToast({
					title: name + '开发中',
					icon: 'none'
				})
			},
			onTabChange(index) {
				if (index === 3) return
				if (index === 2) {
					uni.navigateTo({
						url: '/pages/live/live'
					})
					return
				}
				getApp().globalData.activeTab = index
				if (index === 1) {
					uni.reLaunch({
						url: '/pages/community/community'
					})
					return
				}
				if (index === 4) {
					if (useUserStore().isLogin) {
						uni.reLaunch({
							url: '/pages/my/my'
						})
					} else {
						uni.navigateTo({
							url: '/pages/login/login'
						})
					}
					return
				}
				uni.reLaunch({
					url: '/pages/index/index'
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
		min-height: 100vh;
		background-color: #f7f8fa;
		box-sizing: border-box;
		padding-bottom: calc(220rpx + env(safe-area-inset-bottom));
		transition: background-color 0.4s ease;
	}

	/* 流量 tab 使用暖米黄背景（设计稿） */
	.page.page-flow {
		background-color: #faf3e0;
	}

	.status-bar {
		width: 100%;
		height: var(--status-bar-height, 0px);
	}

	/* 顶部栏 */
	.header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 10rpx 30rpx 20rpx;
	}

	.page-title {
		font-size: 52rpx;
		font-weight: 900;
		color: #111;
		letter-spacing: -2rpx;
	}

	.header-entries {
		display: flex;
		align-items: center;
		gap: 36rpx;
	}

	.entry {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 4rpx;
	}

	.entry-icon {
		width: 44rpx;
		height: 44rpx;
	}

	.entry-txt {
		font-size: 22rpx;
		color: #111;
	}

	/* 搜索栏 */
	.search {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin: 10rpx 30rpx 8rpx;
		padding: 0 28rpx;
		height: 76rpx;
		background: #000;
		border-radius: 999rpx;
	}

	.search-ipt {
		flex: 1;
		min-width: 0;
		height: 76rpx;
		line-height: 76rpx;
		font-size: 26rpx;
		color: #fff;
		/* uni-app input 默认白底，会撑破黑色搜索栏，必须显式透明 */
		background-color: transparent;
	}

	.search-ph {
		color: rgba(255, 255, 255, 0.7);
	}

	.search-right {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		gap: 16rpx;
		padding-left: 20rpx;
	}

	.camera {
		width: 36rpx;
		height: 36rpx;
	}

	.divider {
		width: 2rpx;
		height: 28rpx;
		background: rgba(255, 255, 255, 0.4);
	}

	.search-btn {
		font-size: 26rpx;
		color: #fff;
	}

	/* 分类 Tabs */
	.tabs {
		display: flex;
		gap: 40rpx;
		padding: 20rpx 30rpx;
	}

	.tab-item {
		font-size: 34rpx;
		color: #9a9aa0;
		position: relative;
		padding-bottom: 10rpx;
	}

	.tab-item.active {
		color: #111;
		font-weight: 700;
	}

	.tab-item.active::after {
		content: '';
		position: absolute;
		left: 50%;
		bottom: 0;
		transform: translateX(-50%);
		width: 36rpx;
		height: 6rpx;
		border-radius: 3rpx;
		background: #111;
	}

	/* 加载 / 空态 */
	.goods-state {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 140rpx 0;
	}

	.state-text {
		font-size: 26rpx;
		color: #a0a0a0;
	}

	/* 商品双列列表（手表 / 盲盒共用） */
	.grid {
		display: flex;
		gap: 20rpx;
		padding: 0 30rpx;
	}

	.col {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 24rpx;
	}

	.card {
		background: #fff;
		border-radius: 28rpx;
		overflow: hidden;
		box-shadow: 0 6rpx 20rpx rgba(0, 0, 0, 0.06);
	}

	.cover {
		width: 100%;
		height: 340rpx;
		background: #eceef2;
	}

	.cover-tall {
		height: 500rpx;
	}

	.cover-img {
		width: 100%;
		height: 100%;
	}

	.body {
		padding: 20rpx 22rpx 24rpx;
	}

	.name {
		font-size: 28rpx;
		color: #111;
		line-height: 1.4;
		display: block;
	}

	.sub {
		display: block;
		margin-top: 8rpx;
		font-size: 24rpx;
		color: #b0b0b5;
	}

	.foot {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-top: 18rpx;
	}

	.price {
		display: flex;
		align-items: baseline;
		gap: 6rpx;
	}

	.symbol {
		font-size: 24rpx;
		font-weight: 700;
		color: #111;
	}

	.num {
		font-size: 34rpx;
		font-weight: 700;
		color: #111;
	}

	.unit {
		font-size: 24rpx;
		color: #9a9aa0;
	}

	.fav {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 56rpx;
		height: 56rpx;
	}

	.fav-icon {
		width: 44rpx;
		height: 44rpx;
	}

	/* 流量 tab */
	.flow-wrap {
		padding: 0 30rpx;
	}

	.flow-banner {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-between;
		height: 280rpx;
		padding: 0 40rpx;
		border-radius: 32rpx;
		background: linear-gradient(135deg, #ffdf7e 0%, #f7c948 60%, #f0b429 100%);
		overflow: hidden;
	}

	.flow-info {
		display: flex;
		flex-direction: column;
	}

	.flow-label {
		font-size: 26rpx;
		color: #6b5210;
	}

	.flow-num {
		margin-top: 12rpx;
		font-size: 72rpx;
		font-weight: 700;
		color: #111;
	}

	.flow-deco {
		position: absolute;
		right: 0;
		top: 0;
		width: 320rpx;
		height: 220rpx;
	}

	.pkg-grid {
		display: flex;
		flex-wrap: wrap;
		gap: 20rpx;
		margin-top: 30rpx;
	}

	.pkg-card {
		width: calc((100% - 40rpx) / 3);
		box-sizing: border-box;
		background: #fff;
		border-radius: 24rpx;
		padding: 28rpx 12rpx 24rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
		border: 3rpx solid transparent;
		box-shadow: 0 6rpx 20rpx rgba(0, 0, 0, 0.06);
	}

	.pkg-card.selected {
		border-color: #f7c948;
		background: #fffbe6;
	}

	.pkg-coin {
		width: 72rpx;
		height: 72rpx;
	}

	.pkg-name {
		margin-top: 16rpx;
		font-size: 26rpx;
		color: #111;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		max-width: 100%;
	}

	.pkg-price {
		margin-top: 16rpx;
		padding: 10rpx 28rpx;
		font-size: 26rpx;
		font-weight: 700;
		color: #111;
		background: #ffdf7e;
		border-radius: 999rpx;
	}

	.buy-bar {
		margin-top: 48rpx;
	}

	.buy-btn {
		height: 96rpx;
		background: #000;
		border-radius: 999rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 32rpx;
		font-weight: 700;
		color: #fff;
	}

	.list-bottom-space {
		height: 40rpx;
	}
</style>
