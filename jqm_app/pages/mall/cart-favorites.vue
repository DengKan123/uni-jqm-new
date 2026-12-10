<template>
	<view class="page">
		<view class="status-bar"></view>

		<!-- 顶部栏：返回 + 购物车/收藏夹双Tab -->
		<view class="header">
			<view class="back" @click="onBack">
				<image class="back-icon" :src="toSrc(SVG_BACK)" mode="aspectFit" />
			</view>
			<view class="tabs">
				<view class="tab-item" :class="{ active: tab === 'cart' }" @click="switchTab('cart')">
					<text>购物车</text>
				</view>
				<view class="tab-item" :class="{ active: tab === 'fav' }" @click="switchTab('fav')">
					<text>收藏夹</text>
				</view>
			</view>
			<view class="header-right"></view>
		</view>

		<!-- 购物车列表 -->
		<block v-if="tab === 'cart'">
			<view v-if="cartList.length" class="list">
				<view class="cart-row-wrap" v-for="item in cartList" :key="item.id">
					<!-- 左滑露出的删除按钮 -->
					<view class="swipe-del" @click.stop="onDelete(item)">
						<image class="del-icon" :src="toSrc(SVG_TRASH)" mode="aspectFit" />
					</view>
					<!-- 行内容(可左滑) -->
					<view class="cart-row" :class="{ swiped: item._swiped }" @touchstart="onTouchStart($event, item)"
						@touchmove="onTouchMove($event, item)" @touchend="onTouchEnd($event, item)">
						<view class="check" :class="{ checked: item.checked }" @click.stop="toggleCheck(item)">
							<image v-if="item.checked" class="check-icon" :src="toSrc(SVG_CHECK)" mode="aspectFit" />
						</view>
						<image class="cover" :src="item.cover" mode="aspectFill" />
						<view class="info">
							<text class="name">{{ item.name }}</text>
							<text class="tags">AI交互 健康监测 蓝牙通话 多运动模式</text>
							<view class="foot">
								<view class="price">
									<text class="symbol">¥</text>
									<text class="num">{{ fmtPrice(item.price) }}</text>
								</view>
								<view class="stepper">
									<view class="step-btn" @click.stop="onStep(item, 1)">
										<text class="step-txt">＋</text>
									</view>
									<text class="step-num">{{ item.quantity }}</text>
									<view class="step-btn" :class="{ disabled: item.quantity <= 1 }"
										@click.stop="onStep(item, -1)">
										<text class="step-txt">－</text>
									</view>
								</view>
							</view>
						</view>
					</view>
				</view>
			</view>
			<view v-else class="state">
				<text class="state-text">购物车还是空的</text>
			</view>
		</block>

		<!-- 收藏夹列表 -->
		<block v-else>
			<view v-if="favList.length" class="list">
				<view class="fav-row" v-for="item in favList" :key="item.id">
					<image class="cover" :src="item.cover" mode="aspectFill" />
					<view class="info">
						<text class="name">{{ item.name }}</text>
						<text class="tags">AI交互 健康监测 蓝牙通话 多运动模式</text>
						<view class="foot">
							<view class="price">
								<text class="symbol">¥</text>
								<text class="num">{{ fmtPrice(item.price) }}</text>
							</view>
							<view class="view-btn" @click="onView(item)">
								<text class="view-txt">查看</text>
							</view>
						</view>
					</view>
				</view>
			</view>
			<view v-else class="state">
				<text class="state-text">收藏夹还是空的</text>
			</view>
		</block>

		<view class="list-bottom-space"></view>

		<!-- 底部结算栏(仅购物车) -->
		<view v-if="tab === 'cart' && cartList.length" class="footer">
			<view class="check" :class="{ checked: selectAll }" @click="toggleSelectAll">
				<image v-if="selectAll" class="check-icon" :src="toSrc(SVG_CHECK)" mode="aspectFit" />
			</view>
			<text class="all-txt">全选</text>
			<view class="total">
				<text class="total-label">总计</text>
				<text class="total-symbol">¥</text>
				<text class="total-num">{{ fmtPrice(totalPrice) }}</text>
			</view>
			<view class="buy-btn" @click="onBuy">
				<text>确认购买({{ selectedCount }})</text>
			</view>
		</view>
	</view>
</template>

<script>
	import {
		getCartList,
		updateCartQuantity,
		deleteCart,
		getFavoriteList
	} from '@/api/mall.js'
	import {
		useUserStore
	} from '@/store/user.js'

	const SVG_BACK =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M15 5l-7 7 7 7'/></svg>"
	const SVG_CHECK =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#ffffff' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'><path d='M5 12.5l4.5 4.5L19 7.5'/></svg>"
	const SVG_TRASH =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#f43b3b' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6.5 7l1 12a1.5 1.5 0 0 0 1.5 1.4h6a1.5 1.5 0 0 0 1.5-1.4l1-12M10 11v6M14 11v6'/></svg>"

	const toSrc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

	export default {
		data() {
			return {
				SVG_BACK,
				SVG_CHECK,
				SVG_TRASH,
				tab: 'cart',
				cartList: [],
				favList: [],
				loading: false,
				// 左滑手势追踪
				touchStartX: 0,
				touchStartY: 0,
				swipeDecided: false
			}
		},
		computed: {
			selectAll() {
				return this.cartList.length > 0 && this.cartList.every(i => i.checked)
			},
			selectedList() {
				return this.cartList.filter(i => i.checked)
			},
			selectedCount() {
				return this.selectedList.reduce((sum, i) => sum + (i.quantity || 0), 0)
			},
			totalPrice() {
				return this.selectedList.reduce((sum, i) => sum + Number(i.price || 0) * (i.quantity || 0), 0)
			}
		},
		onLoad(options) {
			if (options && options.tab === 'fav') {
				this.tab = 'fav'
			}
		},
		onShow() {
			this.fetchAll()
		},
		methods: {
			toSrc,
			fmtPrice(value) {
				const num = parseFloat(value)
				if (isNaN(num)) return '0'
				return num % 1 === 0 ? String(num) : num.toFixed(2)
			},
			fetchAll() {
				if (!this.ensureLogin()) return
				this.fetchCart()
				this.fetchFav()
			},
			ensureLogin() {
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
					return false
				}
				return true
			},
			fetchCart() {
				this.loading = true
				getCartList().then(list => {
					this.cartList = (list || []).map(c => ({
						id: c.id,
						goodsId: c.goodsId,
						name: c.goodsName,
						cover: c.coverUrl || '/static/sq/1.png',
						price: c.price,
						quantity: c.quantity || 1,
						checked: false,
						_swiped: false
					}))
				}).catch(() => {
					this.cartList = []
				}).then(() => {
					this.loading = false
				})
			},
			fetchFav() {
				getFavoriteList().then(list => {
					this.favList = (list || []).map(f => ({
						id: f.id,
						goodsId: f.goodsId,
						name: f.goodsName,
						cover: f.coverUrl || '/static/sq/1.png',
						price: f.price
					}))
				}).catch(() => {
					this.favList = []
				})
			},
			switchTab(tab) {
				if (this.tab === tab) return
				this.tab = tab
			},
			onBack() {
				// 有上级页面则返回，否则回商城页
				const pages = getCurrentPages()
				if (pages.length > 1) {
					uni.navigateBack()
				} else {
					uni.reLaunch({
						url: '/pages/mall/mall'
					})
				}
			},
			toggleCheck(item) {
				item.checked = !item.checked
			},
			toggleSelectAll() {
				const target = !this.selectAll
				this.cartList.forEach(i => {
					i.checked = target
				})
			},
			onStep(item, delta) {
				const next = item.quantity + delta
				if (next < 1) return
				item.quantity = next
				updateCartQuantity(item.id, next).catch(() => {
					// 失败回滚
					item.quantity = next - delta
				})
			},
			onDelete(item) {
				deleteCart(item.id).then(() => {
					this.cartList = this.cartList.filter(i => i.id !== item.id)
					uni.showToast({
						title: '已删除',
						icon: 'none'
					})
				}).catch(() => {})
			},
			onView(item) {
				uni.showToast({
					title: '商品详情开发中',
					icon: 'none'
				})
			},
			onBuy() {
				if (!this.selectedList.length) {
					uni.showToast({
						title: '请先勾选要购买的商品',
						icon: 'none'
					})
					return
				}
				// 下单支付链路后端尚未提供
				uni.showToast({
					title: '支付流程开发中',
					icon: 'none'
				})
			},
			// ---------- 左滑删除手势 ----------
			onTouchStart(e, item) {
				if (e.touches.length !== 1) return
				this.touchStartX = e.touches[0].clientX
				this.touchStartY = e.touches[0].clientY
				this.swipeDecided = false
			},
			onTouchMove(e, item) {
				if (this.swipeDecided || e.touches.length !== 1) return
				const dx = e.touches[0].clientX - this.touchStartX
				const dy = e.touches[0].clientY - this.touchStartY
				// 水平位移明显大于垂直位移才判定为左滑，避免干扰页面上下滚动
				if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.5) {
					this.swipeDecided = true
					const open = dx < 0
					// 同时只允许一行处于左滑态
					this.cartList.forEach(i => {
						i._swiped = open && i.id === item.id
					})
				}
			},
			onTouchEnd(e, item) {
				this.swipeDecided = false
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
		padding-bottom: calc(160rpx + env(safe-area-inset-bottom));
	}

	.status-bar {
		width: 100%;
		height: var(--status-bar-height, 0px);
	}

	/* 顶部栏 */
	.header {
		display: flex;
		align-items: center;
		padding: 16rpx 30rpx;
	}

	.back {
		width: 64rpx;
		height: 64rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.back-icon {
		width: 40rpx;
		height: 40rpx;
	}

	.tabs {
		flex: 1;
		display: flex;
		justify-content: center;
		gap: 60rpx;
	}

	.header-right {
		width: 64rpx;
	}

	.tab-item {
		font-size: 34rpx;
		color: #9a9aa0;
		position: relative;
		padding-bottom: 12rpx;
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
		width: 40rpx;
		height: 6rpx;
		border-radius: 3rpx;
		background: #111;
	}

	/* 列表 */
	.list {
		padding: 10rpx 30rpx 0;
		display: flex;
		flex-direction: column;
		gap: 24rpx;
	}

	.list-bottom-space {
		height: 40rpx;
	}

	/* 购物车行：外层裁切 + 左滑删除层 */
	.cart-row-wrap {
		position: relative;
		border-radius: 24rpx;
		overflow: hidden;
	}

	.swipe-del {
		position: absolute;
		top: 0;
		right: 0;
		width: 140rpx;
		height: 100%;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.del-icon {
		width: 84rpx;
		height: 84rpx;
		border-radius: 50%;
		background: #fdeceb;
		padding: 18rpx;
		box-sizing: border-box;
	}

	.cart-row {
		position: relative;
		z-index: 1;
		display: flex;
		align-items: center;
		gap: 20rpx;
		background: #fff;
		border-radius: 24rpx;
		padding: 28rpx 24rpx;
		box-shadow: 0 6rpx 20rpx rgba(0, 0, 0, 0.05);
		transition: transform 0.2s ease;
	}

	.cart-row.swiped {
		transform: translateX(-140rpx);
	}

	/* 复选框 */
	.check {
		flex-shrink: 0;
		width: 44rpx;
		height: 44rpx;
		border-radius: 12rpx;
		border: 2rpx solid #dcdce0;
		background: #fff;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.check.checked {
		border-color: #111;
		background: #111;
	}

	.check-icon {
		width: 30rpx;
		height: 30rpx;
	}

	.cover {
		flex-shrink: 0;
		width: 180rpx;
		height: 180rpx;
		border-radius: 16rpx;
		background: #eceef2;
	}

	.info {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}

	.name {
		font-size: 28rpx;
		color: #111;
		line-height: 1.4;
	}

	.tags {
		margin-top: 8rpx;
		font-size: 22rpx;
		color: #b0b0b5;
		line-height: 1.4;
	}

	.foot {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		margin-top: 18rpx;
	}

	.price {
		display: flex;
		align-items: baseline;
		gap: 4rpx;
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

	/* 数量步进器 */
	.stepper {
		display: flex;
		align-items: center;
		gap: 18rpx;
	}

	.step-btn {
		width: 48rpx;
		height: 48rpx;
		border-radius: 50%;
		background: #f2f3f5;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.step-btn.disabled {
		opacity: 0.4;
	}

	.step-txt {
		font-size: 28rpx;
		color: #111;
		line-height: 1;
	}

	.step-num {
		min-width: 40rpx;
		text-align: center;
		font-size: 28rpx;
		color: #111;
	}

	/* 收藏夹行 */
	.fav-row {
		display: flex;
		align-items: center;
		gap: 20rpx;
		background: #fff;
		border-radius: 24rpx;
		padding: 28rpx 24rpx;
		box-shadow: 0 6rpx 20rpx rgba(0, 0, 0, 0.05);
	}

	.view-btn {
		flex-shrink: 0;
		height: 64rpx;
		padding: 0 32rpx;
		border: 2rpx solid #e3e3e7;
		border-radius: 999rpx;
		background: #fff;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.view-btn:active {
		background: #f5f6f8;
	}

	.view-txt {
		font-size: 26rpx;
		color: #333;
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

	/* 底部结算栏 */
	.footer {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 10;
		display: flex;
		align-items: center;
		gap: 16rpx;
		padding: 20rpx 30rpx calc(20rpx + env(safe-area-inset-bottom));
		background: #fff;
		border-top: 2rpx solid #f0f0f2;
	}

	.all-txt {
		font-size: 26rpx;
		color: #111;
	}

	.total {
		flex: 1;
		display: flex;
		align-items: baseline;
		justify-content: flex-end;
		gap: 6rpx;
		margin-right: 20rpx;
	}

	.total-label {
		font-size: 26rpx;
		color: #666;
		margin-right: 8rpx;
	}

	.total-symbol {
		font-size: 26rpx;
		font-weight: 700;
		color: #f5493d;
	}

	.total-num {
		font-size: 36rpx;
		font-weight: 700;
		color: #f5493d;
	}

	.buy-btn {
		flex-shrink: 0;
		min-width: 260rpx;
		height: 88rpx;
		padding: 0 44rpx;
		background: #f5493d;
		border-radius: 999rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 30rpx;
		font-weight: 700;
		color: #fff;
		box-sizing: border-box;
	}
</style>
