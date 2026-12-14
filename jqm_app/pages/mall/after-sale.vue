<template>
	<view class="page">
		<!-- 固定顶部导航 -->
		<page-nav title="申请售后" />

		<view v-if="order" class="body">
			<!-- 商品卡片 -->
			<view class="card goods-card">
				<view class="item" v-for="item in order.items" :key="item.id">
					<image class="cover" :src="item.coverUrl || '/static/sq/1.png'" mode="aspectFill" />
					<view class="info">
						<text class="name">{{ item.goodsName }}</text>
						<text class="tags">{{ strategy.itemTags(order, item) }}</text>
						<view class="bottom-row">
							<text class="count">共{{ totalCount }}件</text>
							<view class="pay">
								<text class="pay-label">实付</text>
								<text class="pay-symbol">¥</text>
								<text class="pay-num">{{ fmtPrice(order.payAmount) }}</text>
							</view>
						</view>
					</view>
				</view>
			</view>

			<!-- 选择售后类型 -->
			<view class="card type-card">
				<text class="card-title">选择售后类型</text>
				<view class="type-row" v-for="t in types" :key="t.value" @click="form.type = t.value">
					<image class="type-icon" :src="t.icon" mode="aspectFit" />
					<view class="type-info">
						<text class="type-name">{{ t.label }}</text>
						<text class="type-desc">{{ t.desc }}</text>
					</view>
					<view class="radio" :class="{ active: form.type === t.value }">
						<image class="radio-check" v-if="form.type === t.value" :src="toSrc(SVG_CHECK)" mode="aspectFit" />
					</view>
				</view>
			</view>

			<!-- 申请原因 / 退款金额 -->
			<view class="card reason-card">
				<view class="reason-row" @click="reasonOpen = !reasonOpen">
					<text class="row-label">申请原因</text>
					<view class="row-right">
						<text class="row-value" :class="{ placeholder: !form.reason }">{{ form.reason || '请选择售后原因' }}</text>
						<image class="row-arrow" :class="{ open: reasonOpen }" :src="toSrc(SVG_DOWN)" mode="aspectFit" />
					</view>
				</view>
				<!-- 原因选项内联展开面板 -->
				<view class="reason-list" v-if="reasonOpen">
					<view class="reason-item" v-for="r in reasonOptions" :key="r"
						:class="{ active: form.reason === r }" hover-class="reason-hover" @click="onPickReason(r)">
						<text class="reason-txt">{{ r }}</text>
						<view class="radio radio-sm" :class="{ active: form.reason === r }">
							<image class="radio-check" v-if="form.reason === r" :src="toSrc(SVG_CHECK)" mode="aspectFit" />
						</view>
					</view>
				</view>
				<view class="amount-row" v-if="form.type !== 3">
					<view class="amount-left">
						<text class="row-label">退款金额</text>
						<text class="amount-tip">最多可退 ¥{{ fmtPrice(maxRefund) }}，含运费 ¥0.00</text>
					</view>
					<text class="amount-value">¥ {{ fmtPrice(maxRefund) }}</text>
				</view>
			</view>

			<!-- 补充描述与凭证 -->
			<view class="card desc-card">
				<view class="desc-head">
					<text class="card-title">补充描述与凭证</text>
					<text class="desc-count">{{ form.description.length }}/200</text>
				</view>
				<view class="desc-box">
					<textarea class="desc-ipt" v-model="form.description" :maxlength="200"
						placeholder="请详细描述售后原因，有助于更快审核…" placeholder-class="ph" />
				</view>
				<view class="voucher-area">
					<view class="voucher-grid" v-if="form.images.length">
						<view class="voucher-item" v-for="(img, i) in form.images" :key="i">
							<image class="voucher-thumb" :src="img" mode="aspectFill" @click="onPreviewImage(i)" />
							<view class="voucher-del" @click.stop="onRemoveImage(i)">
								<text class="voucher-del-txt">✕</text>
							</view>
						</view>
					</view>
					<view class="voucher-add" v-if="form.images.length < 3" hover-class="tap" @click="onChooseImage">
						<image class="voucher-cam" :src="toSrc(SVG_CAMERA)" mode="aspectFit" />
						<text class="voucher-add-txt">上传凭证</text>
					</view>
					<text class="voucher-tip" v-if="!form.images.length">最多可上传 3 张商品或快递单照片</text>
				</view>
			</view>

			<view class="bottom-space"></view>
		</view>

		<!-- 底部提交按钮 -->
		<view class="footer" v-if="order">
			<view class="submit-btn" :class="{ disabled: !canSubmit }" hover-class="submit-hover" @click="onSubmit">
				<text class="submit-txt">提交申请</text>
			</view>
		</view>
	</view>
</template>

<script>
	import {
		resolveOrderStrategy
	} from '@/utils/order-display.js'
	import {
		applyAfterSale
	} from '@/api/mall.js'
	import {
		BASE_URL
	} from '@/config/env.js'
	import {
		useUserStore
	} from '@/store/user.js'
	import pageNav from '@/pages/component/page-nav.vue'

	const SVG_CHECK =
		"<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='#ffffff' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'><path d='M5 12.5l4.5 4.5L19 7.5'/></svg>"

	const SVG_DOWN =
		"<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='#66666a' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M6 9l6 6 6-6'/></svg>"

	const SVG_CAMERA =
		"<svg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 24 24' fill='none' stroke='#66666a' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M4 8h3l2-2.5h6L17 8h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z'/><circle cx='12' cy='14' r='3.5'/><circle cx='18.2' cy='10.6' r='0.6' fill='#66666a'/></svg>"

	const ICON_REFUND =
		"<svg xmlns='http://www.w3.org/2000/svg' width='44' height='44' viewBox='0 0 44 44' fill='none'><rect width='44' height='44' rx='10' fill='#f2f2f4'/><rect x='10' y='15' width='24' height='14' rx='3' stroke='#111111' stroke-width='2'/><circle cx='22' cy='22' r='3.4' stroke='#111111' stroke-width='2'/><path d='M14.5 18.5h0.01M29.5 25.5h0.01' stroke='#111111' stroke-width='2' stroke-linecap='round'/></svg>"

	const ICON_RETURN =
		"<svg xmlns='http://www.w3.org/2000/svg' width='44' height='44' viewBox='0 0 44 44' fill='none'><rect width='44' height='44' rx='10' fill='#f2f2f4'/><path d='M11 16l11-5 11 5v12l-11 5-11-5z' stroke='#111111' stroke-width='2' stroke-linejoin='round'/><path d='M11 16l11 5 11-5M22 21v12' stroke='#111111' stroke-width='2' stroke-linejoin='round'/></svg>"

	const ICON_EXCHANGE =
		"<svg xmlns='http://www.w3.org/2000/svg' width='44' height='44' viewBox='0 0 44 44' fill='none'><rect width='44' height='44' rx='10' fill='#f2f2f4'/><path d='M13 17h17M27 12.5l4 4.5-4 4.5M31 27H14M17 22.5L13 27l4 4.5' stroke='#111111' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/></svg>"

	const toSrc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

	/** 售后原因选项 */
	const REASON_OPTIONS = [
		'7天无理由退换货',
		'商品与描述不符',
		'屏幕/功能异常',
		'外观瑕疵/包装破损',
		'配件缺失/发错货',
		'不喜欢/不想要'
	]

	export default {
		components: {
			pageNav
		},
		data() {
			return {
				SVG_CHECK,
				SVG_DOWN,
				SVG_CAMERA,
				toSrc,
				reasonOptions: REASON_OPTIONS,
				types: [{
					value: 1,
					label: '仅退款',
					desc: '未收到货或与商家协商一致退货',
					icon: toSrc(ICON_REFUND)
				}, {
					value: 2,
					label: '退货退款',
					desc: '已收到货，需寄回商品并退还实付金额',
					icon: toSrc(ICON_RETURN)
				}, {
					value: 3,
					label: '换货',
					desc: '商品存在质量问题或规格不符需要更换',
					icon: toSrc(ICON_EXCHANGE)
				}],
				order: null,
				reasonOpen: false,
				form: {
					type: null,
					reason: '',
					description: '',
					images: []
				},
				submitting: false
			}
		},
		computed: {
			strategy() {
				return resolveOrderStrategy(this.order)
			},
			totalCount() {
				return (this.order.items || []).reduce((sum, i) => sum + (i.quantity || 0), 0)
			},
			// 最多可退金额 = 实付金额
			maxRefund() {
				return this.order.payAmount
			},
			canSubmit() {
				return !!this.form.type && !!this.form.reason && !this.submitting
			}
		},
		onLoad(options) {
			try {
				if (options && options.data) {
					this.order = JSON.parse(decodeURIComponent(options.data))
				}
			} catch (e) {
				this.order = null
			}
			if (!this.order) {
				uni.showToast({
					title: '订单信息加载失败',
					icon: 'none'
				})
				setTimeout(() => {
					uni.navigateBack()
				}, 1500)
			}
		},
		methods: {
			fmtPrice(p) {
				return Number(p || 0).toFixed(2)
			},
			onPickReason(r) {
				this.form.reason = r
				// 选中后收起面板
				this.reasonOpen = false
			},
			// 选图并上传至服务端，成功后记录URL(最多3张)
			onChooseImage() {
				const remain = 3 - this.form.images.length
				uni.chooseImage({
					count: remain,
					sizeType: ['compressed'],
					success: (res) => {
						const paths = res.tempFilePaths || []
						paths.forEach(p => this.uploadImage(p))
					}
				})
			},
			uploadImage(filePath) {
				const userStore = useUserStore()
				uni.showLoading({
					title: '上传中'
				})
				uni.uploadFile({
					url: BASE_URL + '/admin/admin_file/upload',
					filePath,
					name: 'file',
					header: userStore.token ? {
						Authorization: userStore.token
					} : {},
					success: (res) => {
						let body = {}
						try {
							body = JSON.parse(res.data) || {}
						} catch (e) {}
						if (res.statusCode === 200 && body.success && body.data && body.data.fileUrl) {
							if (this.form.images.length >= 3) {
								uni.showToast({
									title: '最多上传3张凭证',
									icon: 'none'
								})
								return
							}
							this.form.images.push(body.data.fileUrl)
						} else {
							uni.showToast({
								title: body.message || '图片上传失败',
								icon: 'none'
							})
						}
					},
					fail: () => {
						uni.showToast({
							title: '图片上传失败',
							icon: 'none'
						})
					},
					complete: () => {
						uni.hideLoading()
					}
				})
			},
			onRemoveImage(i) {
				this.form.images.splice(i, 1)
			},
			onPreviewImage(i) {
				uni.previewImage({
					urls: this.form.images,
					current: i
				})
			},
			onSubmit() {
				if (!this.form.type) {
					uni.showToast({
						title: '请选择售后类型',
						icon: 'none'
					})
					return
				}
				if (!this.form.reason) {
					uni.showToast({
						title: '请选择申请原因',
						icon: 'none'
					})
					return
				}
				if (this.submitting) return
				this.submitting = true
				applyAfterSale({
					orderId: this.order.id,
					afterSaleType: this.form.type,
					reason: this.form.reason,
					refundAmount: this.form.type === 3 ? null : this.maxRefund,
					description: this.form.description.trim(),
					voucherImages: this.form.images
				}).then(() => {
					uni.showToast({
						title: '售后申请已提交',
						icon: 'success'
					})
					setTimeout(() => uni.navigateBack(), 800)
				}).catch(() => {
					// 失败提示由 request 统一处理
				}).then(() => {
					this.submitting = false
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

	.body {
		padding: 20rpx 24rpx 0;
	}

	.card {
		background: #ffffff;
		border-radius: 24rpx;
		padding: 28rpx;
		margin-bottom: 20rpx;
	}

	.card-title {
		font-size: 32rpx;
		font-weight: 700;
		color: #111111;
	}

	/* 商品卡片 */
	.goods-card .item {
		display: flex;
	}

	.cover {
		width: 140rpx;
		height: 140rpx;
		border-radius: 16rpx;
		background: #f0f0f2;
		flex-shrink: 0;
	}

	.info {
		flex: 1;
		min-width: 0;
		margin-left: 22rpx;
		display: flex;
		flex-direction: column;
	}

	.name {
		font-size: 30rpx;
		font-weight: 600;
		color: #111111;
		line-height: 1.4;
	}

	.tags {
		font-size: 22rpx;
		color: #9a9a9e;
		margin-top: 8rpx;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.bottom-row {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		margin-top: auto;
	}

	.count {
		font-size: 24rpx;
		color: #9a9a9e;
	}

	.pay {
		display: flex;
		align-items: baseline;
		gap: 4rpx;
	}

	.pay-label {
		font-size: 26rpx;
		color: #111111;
	}

	.pay-symbol {
		font-size: 24rpx;
		font-weight: 700;
		color: #111111;
	}

	.pay-num {
		font-size: 34rpx;
		font-weight: 700;
		color: #111111;
	}

	/* 售后类型 */
	.type-row {
		display: flex;
		align-items: center;
		padding: 28rpx 0;
		border-bottom: 1rpx solid #f0f0f2;
	}

	.type-row:last-child {
		border-bottom: none;
		padding-bottom: 4rpx;
	}

	.type-row:first-of-type {
		padding-top: 24rpx;
	}

	.type-icon {
		width: 68rpx;
		height: 68rpx;
		flex-shrink: 0;
	}

	.type-info {
		flex: 1;
		min-width: 0;
		margin-left: 22rpx;
		display: flex;
		flex-direction: column;
	}

	.type-name {
		font-size: 30rpx;
		font-weight: 600;
		color: #111111;
	}

	.type-desc {
		font-size: 24rpx;
		color: #9a9a9e;
		margin-top: 8rpx;
	}

	.radio {
		width: 40rpx;
		height: 40rpx;
		border-radius: 50%;
		border: 2rpx solid #d8d8dc;
		background: #ffffff;
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
	}

	.radio.active {
		border-color: #F84848;
		background: #F84848;
	}

	.radio-check {
		width: 26rpx;
		height: 26rpx;
	}

	/* 申请原因 / 退款金额 */
	.reason-card {
		padding: 8rpx 28rpx;
	}

	.reason-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 28rpx 0;
	}

	.row-label {
		font-size: 28rpx;
		font-weight: 600;
		color: #111111;
		flex-shrink: 0;
	}

	.row-right {
		display: flex;
		align-items: center;
		margin-left: auto;
	}

	.row-value {
		font-size: 26rpx;
		color: #111111;
	}

	.row-value.placeholder {
		color: #b0b0b5;
	}

	.row-arrow {
		width: 32rpx;
		height: 32rpx;
		margin-left: 8rpx;
		transition: transform 0.2s ease;
	}

	.row-arrow.open {
		transform: rotate(180deg);
	}

	/* 原因选项内联展开面板 */
	.reason-list {
		padding-bottom: 12rpx;
	}

	.reason-item {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 24rpx;
		margin: 8rpx -16rpx;
		border-radius: 16rpx;
	}

	.reason-item.active {
		background: #f5f6f8;
	}

	.reason-hover {
		opacity: 0.7;
	}

	.reason-txt {
		font-size: 28rpx;
		color: #66666a;
	}

	.reason-item.active .reason-txt {
		color: #111111;
	}

	.radio-sm {
		width: 36rpx;
		height: 36rpx;
	}

	.radio-sm .radio-check {
		width: 24rpx;
		height: 24rpx;
	}

	.amount-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 24rpx 0 28rpx;
		border-top: 1rpx solid #f0f0f2;
	}

	.amount-left {
		display: flex;
		flex-direction: column;
	}

	.amount-tip {
		font-size: 22rpx;
		color: #9a9a9e;
		margin-top: 8rpx;
	}

	.amount-value {
		font-size: 34rpx;
		font-weight: 700;
		color: #F84848;
	}

	/* 补充描述与凭证 */
	.desc-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.desc-count {
		font-size: 24rpx;
		color: #9a9a9e;
	}

	.desc-box {
		margin-top: 24rpx;
		background: #f5f6f8;
		border-radius: 16rpx;
		padding: 24rpx;
	}

	.desc-ipt {
		width: 100%;
		height: 160rpx;
		box-sizing: border-box;
		font-size: 26rpx;
		line-height: 1.6;
		color: #111111;
		background: transparent;
	}

	.ph {
		color: #b9b9be;
	}

	.voucher-area {
		margin-top: 24rpx;
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 16rpx;
	}

	.voucher-grid {
		display: flex;
		align-items: center;
		gap: 16rpx;
	}

	.voucher-item {
		position: relative;
		width: 120rpx;
		height: 120rpx;
	}

	.voucher-thumb {
		width: 100%;
		height: 100%;
		border-radius: 16rpx;
		background: #f0f0f2;
	}

	.voucher-del {
		position: absolute;
		top: -12rpx;
		right: -12rpx;
		width: 36rpx;
		height: 36rpx;
		border-radius: 50%;
		background: #111111;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.voucher-del-txt {
		font-size: 20rpx;
		line-height: 1;
		color: #ffffff;
	}

	.voucher-add {
		touch-action: manipulation;
		width: 120rpx;
		height: 120rpx;
		border-radius: 16rpx;
		background: #f2f2f4;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 6rpx;
	}

	.voucher-cam {
		width: 40rpx;
		height: 40rpx;
	}

	.voucher-add-txt {
		font-size: 20rpx;
		color: #9a9aa0;
	}

	.voucher-tip {
		font-size: 22rpx;
		color: #b0b0b5;
		flex: 1;
		min-width: 200rpx;
	}

	.tap {
		opacity: 0.8;
	}

	.bottom-space {
		height: 180rpx;
	}

	/* 底部提交按钮 */
	.footer {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		background: #f5f6f8;
		padding: 16rpx 32rpx calc(16rpx + env(safe-area-inset-bottom));
		z-index: 20;
	}

	.submit-btn {
		touch-action: manipulation;
		height: 96rpx;
		background: #111111;
		border-radius: 999rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.submit-btn.disabled {
		background: #c9c9cf;
	}

	.submit-hover {
		opacity: 0.85;
	}

	.submit-txt {
		font-size: 30rpx;
		font-weight: 600;
		color: #ffffff;
	}
</style>
