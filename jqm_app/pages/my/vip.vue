<template>
	<view class="page">
		<view class="status-bar"></view>

		<!-- 顶部导航 -->
		<view class="nav">
			<view class="back" @click="onBack">
				<text class="back-ico">←</text>
			</view>
			<text class="nav-title">会员</text>
			<view class="nav-more" @click="onPurchaseRecords">
				<view class="dot"></view>
				<view class="dot"></view>
				<view class="dot"></view>
			</view>
		</view>

		<view class="content">
			<!-- VIP 横幅 -->
			<view class="vip-banner">
				<image class="vip-bg" src="/static/vip/background.png" mode="aspectFill" />
				<view class="vip-banner-inner">
					<text class="vip-txt">VIP</text>
					<text class="vip-desc">{{ isVip ? '会员已开通，' + vipExpireDate + ' 到期' : '解锁专属，让每一次陪伴都更加精彩' }}</text>
				</view>
			</view>

			<!-- 会员尊享权益 -->
			<view class="section-title">
				<view class="line"></view>
				<text class="section-txt">会员尊享权益</text>
				<view class="line"></view>
			</view>

			<view class="benefit-grid">
				<view class="benefit" v-for="(b, i) in benefits" :key="i">
					<view class="benefit-ico">
						<image class="benefit-ico-img" :src="b.icon" mode="aspectFit" />
					</view>
					<text class="benefit-txt">{{ b.text }}</text>
				</view>
			</view>

			<!-- 续费会员 -->
			<view class="renew-toggle" @click="plansOpen = !plansOpen">
				<text class="renew-txt">续费会员</text>
				<text class="renew-arrow" :class="{ open: plansOpen }">⌄</text>
			</view>

			<!-- 套餐横向滚动 -->
			<scroll-view v-show="plansOpen" class="plans-scroll" scroll-x :show-scrollbar="false">
				<view class="plans-row" v-if="plans.length">
					<view class="plan" v-for="(p, i) in plans" :key="i" :class="{ active: planIndex === i }"
						@click="planIndex = i">
						<view class="plan-tag" :class="'tag-' + i">{{ p.tag }}</view>
						<text class="plan-days">{{ p.days }}天</text>
						<view class="plan-price">
							<text class="yen">¥</text>
							<text class="num">{{ p.price }}</text>
						</view>
					</view>
				</view>
				<view class="plans-empty" v-else>
					<text class="plans-empty-txt">暂无可用套餐</text>
				</view>
			</scroll-view>

			<!-- 立即订阅 -->
			<view class="subscribe-btn" hover-class="subscribe-hover" @click="onSubscribe">
				<text class="subscribe-txt">立即订阅</text>
			</view>

			<!-- 协议 -->
			<view class="agreement">
				<view class="agree-check">
					<image class="agree-check-img" :src="toSrc(SVG_AGREE)" mode="aspectFit" />
				</view>
				<text class="agree-txt">开通会员代表接受</text>
				<text class="agree-link" @click="onAgreement('会员服务协议')">《会员服务协议》</text>
				<text class="agree-txt">与</text>
				<text class="agree-link" @click="onAgreement('自动续费协议')">《自动续费协议》</text>
			</view>
		</view>
	</view>

	<!-- 选择支付方式弹窗 -->
	<view class="pay-mask" :class="{ closing: payClosing }" v-if="payShow" @click="closePay"></view>
	<view class="pay-popup" :class="{ closing: payClosing }" v-if="payShow">
		<view class="pay-close" @click="closePay">
			<text class="pay-close-ico">✕</text>
		</view>
		<view class="pay-amount-wrap">
			<text class="pay-amount">¥{{ payAmount }}</text>
			<text class="pay-days">{{ payDays }}天卡</text>
		</view>
		<view class="pay-list">
			<view class="pay-item" v-for="p in visiblePayOptions" :key="p.key" @click="payChannel = p.key">
				<view class="pay-item-left">
					<image class="pay-icon" :src="p.icon" mode="aspectFit" />
					<text class="pay-name">{{ p.name }}</text>
				</view>
				<view class="pay-check" :class="{ checked: payChannel === p.key }">
					<text v-if="payChannel === p.key" class="pay-check-ico">✓</text>
				</view>
			</view>
		</view>
		<view class="pay-confirm" hover-class="pay-confirm-hover" @click="confirmPay">
			<text class="pay-confirm-txt">确认支付</text>
		</view>
	</view>
</template>

<script>
	import {
		request
	} from '@/utils/request.js'
	import {
		getPayChannels
	} from '@/api/mall.js'
	import {
		useUserStore
	} from '@/store/user.js'
	import {
		assertPayAllowed
	} from '@/common/minor-mode.js'

	const toSrc = (svg) =>
		'data:image/svg+xml;utf8,' + encodeURIComponent(svg)

	const SVG_CROWN =
		"<svg xmlns='http://www.w3.org/2000/svg' width='120' height='90' viewBox='0 0 120 90' fill='none' stroke='rgba(255,255,255,0.55)' stroke-width='3' stroke-linejoin='round'><path d='M15 70 L25 30 L45 52 L60 22 L75 52 L95 30 L105 70 Z'/><line x1='15' y1='70' x2='105' y2='70'/></svg>"

	const SVG_AGREE =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'><circle cx='12' cy='12' r='10' fill='#f5b940'/><path d='M7.5 12.5l3 3 6-6.5' fill='none' stroke='#fff' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'/></svg>"

	export default {
		data() {
			return {
				SVG_AGREE,
				plansOpen: true,
				planIndex: 0,
				// 会员权益图标：/static/vip/v1-6.png，从上到下、从左到右
				benefits: [{
						icon: '/static/vip/v1.png',
						text: '专属形象生成'
					},
					{
						icon: '/static/vip/v2.png',
						text: '解锁更多AI角色'
					},
					{
						icon: '/static/vip/v3.png',
						text: '每月获得额外盲盒机会'
					},
					{
						icon: '/static/vip/v4.png',
						text: '解锁会员专属限定表盘'
					},
					{
						icon: '/static/vip/v5.png',
						text: '获得专属会员身份标识'
					},
					{
						icon: '/static/vip/v6.png',
						text: '加快角色成长，获得更好陪伴'
					}
				],
				// 会员套餐列表(完全依赖 mall/mall_vip_plan/list 接口返回，不设前端默认值)
				plans: [],
				// 会员状态(后端 mall/mall_member/vip_status)
				isVip: false,
				vipExpireDate: '',
				// 支付方式弹窗
				payShow: false,
				payClosing: false,
				payChannel: '',
				// 当前设备是否 iOS(非 iOS 不展示 platform=ios 的渠道)
				isIos: false,
				// 可用支付方式(后端配置，onShow 时拉取)
				payOptions: []
			}
		},
		computed: {
			payAmount() {
				const plan = this.plans[this.planIndex] || {}
				return Number(plan.price || 0).toFixed(2)
			},
			payDays() {
				const plan = this.plans[this.planIndex] || {}
				return plan.days || 0
			},
			// 展示的支付方式：仅 iOS 展示的渠道(platform=ios)在非 iOS 设备剔除
			visiblePayOptions() {
				return this.payOptions.filter(p => !p.platform || p.platform === 'all' || this.isIos)
			}
		},
		onShow() {
			this.isIos = uni.getSystemInfoSync().platform === 'ios'
			this.loadPlans()
			this.loadVipStatus()
			this.fetchPayOptions()
		},
		methods: {
			toSrc,
			// 拉取可用支付方式(名称/图标由后端配置)，默认选中第一项
			async fetchPayOptions() {
				try {
					const res = await getPayChannels()
					this.payOptions = res || []
					if (!this.payOptions.some(p => p.key === this.payChannel)) {
						this.payChannel = this.payOptions.length ? this.payOptions[0].key : ''
					}
				} catch (e) {}
			},
			// 会员套餐列表(完全依赖接口，失败时清空，不保留本地兜底数据)
			async loadPlans() {
				try {
					const res = await request({
						url: '/mall/mall_vip_plan/list',
						method: 'GET'
					})
					this.plans = (Array.isArray(res) ? res : []).map(p => ({
						id: p.id,
						tag: p.tag || '',
						days: p.days,
						price: p.price
					}))
					this.planIndex = 0
				} catch (e) {
					this.plans = []
					this.planIndex = 0
				}
			},
			// 当前用户会员状态
			async loadVipStatus() {
				try {
					const res = await request({
						url: '/mall/mall_member/vip_status',
						method: 'GET'
					})
					this.isVip = !!(res && res.isVip)
					this.vipExpireDate = (res && res.expireDate) || ''
				} catch (e) {}
			},
			onBack() {
				uni.navigateBack()
			},
			// 打开会员购买明细页
			onPurchaseRecords() {
				uni.navigateTo({
					url: '/pages/my/vip-records'
				})
			},
			async onSubscribe() {
				const plan = this.plans[this.planIndex]
				if (this.isVip) {
					uni.showToast({
						title: `当前已是会员，${this.vipExpireDate} 到期`,
						icon: 'none'
					})
					return
				}
				// 未登录先去登录
				if (!useUserStore().isLogin) {
					uni.navigateTo({
						url: '/pages/login/login'
					})
					return
				}
				// 套餐未加载(接口未返回)时不允许支付
				if (!plan || !plan.id) {
					uni.showToast({
						title: '套餐未加载，请稍后再试',
						icon: 'none'
					})
					return
				}
				// 未成年人保护/未实名预检(未实名跳实名页，保护模式期间无法充值)
				if (!(await assertPayAllowed())) return
				// 打开选择支付方式弹窗
				this.payShow = true
			},
			// 关闭弹窗：播放滑出动画后再隐藏
			closePay() {
				if (this.payClosing) return
				this.payClosing = true
				setTimeout(() => {
					this.payShow = false
					this.payClosing = false
				}, 250)
			},
			async confirmPay() {
				const opt = this.payOptions.find(p => p.key === this.payChannel)
				// 客户端当前仅支持支付宝与直接支付，其余渠道提示暂未开放
				if (!opt || (opt.key !== 'alipay' && opt.key !== 'direct')) {
					uni.showToast({
						title: '该支付方式暂未开放',
						icon: 'none'
					})
					return
				}
				this.closePay()
				const plan = this.plans[this.planIndex]
				// 订阅下单：按所选渠道路由，直接支付渠道服务端下单即完成支付履约
				uni.showLoading({
					title: '正在唤起支付'
				})
				try {
					const res = await request({
						url: '/mall/mall_vip_plan/subscribe',
						data: {
							planId: plan.id,
							payChannel: opt.code,
							clientType: this.getClientType()
						}
					})
					if (res && res.payType === 4) {
						uni.hideLoading()
						uni.showToast({
							title: '支付成功',
							icon: 'success'
						})
						this.loadVipStatus()
						return
					}
					this.launchAlipay(res && res.payBody)
				} catch (e) {}
				uni.hideLoading()
			},
			// 当前运行终端标识(条件编译)：app-原生APP支付 h5-手机网站支付
			getClientType() {
				// #ifdef APP-PLUS
				return 'app'
				// #endif
				// #ifdef H5
				return 'h5'
				// #endif
				return 'h5'
			},
			/**
			 * 拉起支付宝：
			 * H5 注入后端返回的收银台表单 HTML 自动提交跳转；
			 * App 用 order 字符串通过 uni.requestPayment 原生拉起支付宝
			 */
			launchAlipay(payBody) {
				if (!payBody) {
					uni.showToast({
						title: '支付凭证为空',
						icon: 'none'
					})
					return
				}
				// #ifdef H5
				const div = document.createElement('div')
				div.innerHTML = payBody
				document.body.appendChild(div)
				const form = div.querySelector('form')
				if (form) {
					form.submit()
				} else {
					uni.showToast({
						title: '支付凭证异常',
						icon: 'none'
					})
				}
				// #endif
				// #ifdef APP-PLUS
				uni.requestPayment({
					provider: 'alipay',
					orderInfo: payBody,
					success: () => {
						// 支付结果以服务端异步回调为准，此处仅做UX提示
						uni.showToast({
							title: '支付成功',
							icon: 'success'
						})
					},
					fail: (err) => {
						if (err && err.errMsg && err.errMsg.indexOf('cancel') === -1) {
							uni.showToast({
								title: '支付未完成',
								icon: 'none'
							})
						}
					}
				})
				// #endif
				// #ifndef H5 || APP-PLUS
				uni.showToast({
					title: '该端暂未开放支付',
					icon: 'none'
				})
				// #endif
			},
			onAgreement(name) {
				uni.showToast({
					title: name + '（暂未开放）',
					icon: 'none'
				})
			}
		}
	}
</script>

<style>
	page {
		background-color: #fffaf0;
	}
</style>

<style scoped>
	.page {
		position: relative;
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		background: linear-gradient(180deg, #ffedb3 0%, #fff8e6 34%, #fffaf0 100%);
		color: #3a2c00;
		font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue',
			'Microsoft YaHei', sans-serif;
	}

	.status-bar {
		height: var(--status-bar-height);
		flex-shrink: 0;
	}

	/* 顶部导航 */
	.nav {
		flex-shrink: 0;
		position: relative;
		display: flex;
		flex-direction: row;
		align-items: center;
		height: 88rpx;
		padding: 0 36rpx;
	}

	.back {
		width: 64rpx;
		height: 64rpx;
		display: flex;
		align-items: center;
		justify-content: flex-start;
	}

	.back-ico {
		font-size: 48rpx;
		line-height: 1;
		color: #3a2c00;
	}

	.nav-title {
		position: absolute;
		left: 0;
		right: 0;
		text-align: center;
		font-size: 32rpx;
		font-weight: 700;
		color: #3a2c00;
		pointer-events: none;
	}

	.nav-placeholder {
		width: 64rpx;
	}

	/* 导航右侧三个点入口 */
	.nav-more {
		touch-action: manipulation;
		margin-left: auto;
		width: 64rpx;
		height: 64rpx;
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: flex-end;
		gap: 6rpx;
	}

	.nav-more .dot {
		width: 7rpx;
		height: 7rpx;
		border-radius: 50%;
		background-color: #0b0b0c;
	}

	.content {
		padding: 16rpx 32rpx 0;
	}

	/* VIP 横幅 */
	.vip-banner {
		position: relative;
		overflow: hidden;
		border-radius: 32rpx;
		box-shadow: 0 10rpx 24rpx rgba(245, 185, 64, 0.35);
	}

	.vip-bg {
		position: absolute;
		left: 0;
		top: 0;
		width: 100%;
		height: 100%;
	}

	.vip-banner-inner {
		position: relative;
		padding: 40rpx 44rpx 44rpx;
	}

	.vip-txt {
		display: block;
		font-size: 88rpx;
		font-weight: 900;
		font-style: italic;
		letter-spacing: 4rpx;
		color: #3a2c00;
		line-height: 1.1;
	}

	.vip-desc {
		display: block;
		margin-top: 36rpx;
		font-size: 26rpx;
		color: #6b5414;
	}

	/* 分节标题 */
	.section-title {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: center;
		margin: 44rpx 0 30rpx;
	}

	.section-title .line {
		width: 56rpx;
		height: 2rpx;
		background-color: #d9c37f;
		margin: 0 24rpx;
	}

	.section-txt {
		font-size: 32rpx;
		font-weight: 700;
		color: #3a2c00;
	}

	/* 权益网格 */
	.benefit-grid {
		display: flex;
		flex-direction: row;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 20rpx;
	}

	.benefit {
		width: 318rpx;
		box-sizing: border-box;
		background-color: #fffef8;
		border-radius: 999rpx;
		padding: 16rpx 24rpx;
		display: flex;
		flex-direction: row;
		align-items: center;
		box-shadow: 0 4rpx 12rpx rgba(217, 195, 127, 0.25);
	}

	.benefit-ico {
		width: 64rpx;
		height: 64rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.benefit-ico-img {
		width: 64rpx;
		height: 64rpx;
	}

	.benefit-txt {
		margin-left: 16rpx;
		font-size: 24rpx;
		line-height: 1.4;
		color: #4a3a10;
	}

	/* 续费会员 */
	.renew-toggle {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: center;
		margin: 48rpx 0 28rpx;
	}

	.renew-txt {
		font-size: 30rpx;
		font-weight: 600;
		color: #3a2c00;
	}

	.renew-arrow {
		margin-left: 10rpx;
		font-size: 28rpx;
		color: #3a2c00;
		transition: transform 0.2s;
	}

	.renew-arrow.open {
		transform: rotate(180deg);
	}

	/* 套餐 */
	.plans-scroll {
		width: 100%;
		white-space: nowrap;
	}

	.plans-row {
		display: flex;
		flex-direction: row;
		gap: 20rpx;
		padding: 8rpx 4rpx 16rpx;
	}

	/* 套餐空态(接口未返回数据) */
	.plans-empty {
		flex-shrink: 0;
		width: 100%;
		padding: 40rpx 4rpx 16rpx;
		display: flex;
		justify-content: center;
	}

	.plans-empty-txt {
		font-size: 26rpx;
		color: #9a9aa0;
	}

	.plan {
		position: relative;
		width: 216rpx;
		flex-shrink: 0;
		background-color: #ffffff;
		border: 3rpx solid transparent;
		border-radius: 24rpx;
		padding: 56rpx 0 30rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
		box-shadow: 0 4rpx 14rpx rgba(217, 195, 127, 0.28);
	}

	.plan.active {
		border-color: #f5b940;
		background-color: #fff8e3;
	}

	.plan-tag {
		position: absolute;
		top: 0;
		left: 0;
		padding: 6rpx 18rpx;
		border-radius: 24rpx 0 24rpx 0;
		background: linear-gradient(120deg, #ffd75e, #f5a623);
		font-size: 20rpx;
		color: #3a2c00;
		font-weight: 600;
	}

	.plan-days {
		font-size: 30rpx;
		color: #4a3a10;
	}

	.plan-price {
		margin-top: 14rpx;
		display: flex;
		flex-direction: row;
		align-items: baseline;
	}

	.yen {
		font-size: 28rpx;
		font-weight: 700;
		color: #3a2c00;
	}

	.num {
		font-size: 48rpx;
		font-weight: 800;
		color: #3a2c00;
		margin-left: 4rpx;
	}

	/* 立即订阅 */
	.subscribe-btn {
		margin-top: 40rpx;
		height: 108rpx;
		background-color: #131313;
		border-radius: 999rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.subscribe-hover {
		opacity: 0.85;
	}

	.subscribe-txt {
		font-size: 32rpx;
		font-weight: 600;
		color: #ffffff;
	}

	/* 协议 */
	.agreement {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: center;
		flex-wrap: wrap;
		margin: 30rpx 0 60rpx;
	}

	.agree-check {
		margin-right: 8rpx;
		display: flex;
		align-items: center;
	}

	.agree-check-img {
		width: 28rpx;
		height: 28rpx;
	}

	.agree-txt {
		font-size: 22rpx;
		color: #8a7a4a;
	}

	.agree-link {
		font-size: 22rpx;
		color: #c98a12;
	}

	/* 选择支付方式弹窗 */
	.pay-mask {
		position: fixed;
		left: 0;
		top: 0;
		right: 0;
		bottom: 0;
		background-color: rgba(0, 0, 0, 0.4);
		z-index: 998;
		animation: payMaskIn 0.25s ease-out both;
		touch-action: manipulation;
	}

	.pay-popup {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 999;
		background-color: #ffffff;
		border-radius: 32rpx 32rpx 0 0;
		padding: 24rpx 44rpx calc(48rpx + env(safe-area-inset-bottom));
		animation: payPopupIn 0.3s cubic-bezier(0.22, 0.8, 0.36, 1) both;
	}

	@keyframes payMaskIn {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}

	@keyframes payPopupIn {
		from {
			transform: translateY(100%);
			opacity: 0.6;
		}
		to {
			transform: translateY(0);
			opacity: 1;
		}
	}

	.pay-mask.closing {
		animation: payMaskOut 0.25s ease-in both;
	}

	.pay-popup.closing {
		animation: payPopupOut 0.25s ease-in both;
	}

	@keyframes payMaskOut {
		from {
			opacity: 1;
		}
		to {
			opacity: 0;
		}
	}

	@keyframes payPopupOut {
		from {
			transform: translateY(0);
			opacity: 1;
		}
		to {
			transform: translateY(100%);
			opacity: 0.6;
		}
	}

	.pay-close {
		width: 56rpx;
		height: 56rpx;
		border-radius: 50%;
		background-color: #f2f2f4;
		display: flex;
		align-items: center;
		justify-content: center;
		touch-action: manipulation;
	}

	.pay-close-ico {
		font-size: 26rpx;
		color: #6f6f75;
	}

	.pay-amount-wrap {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 32rpx 0 40rpx;
	}

	.pay-amount {
		font-size: 56rpx;
		font-weight: 800;
		color: #0b0b0c;
	}

	.pay-days {
		margin-top: 8rpx;
		font-size: 26rpx;
		color: #9a9aa0;
	}

	.pay-list {
		border-top: 1rpx solid #f2f2f4;
		padding-top: 12rpx;
		margin-bottom: 40rpx;
	}

	.pay-item {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
		height: 104rpx;
		/* 消除移动端浏览器点击 300ms 延迟 */
		touch-action: manipulation;
	}

	.pay-item-left {
		display: flex;
		flex-direction: row;
		align-items: center;
	}

	.pay-icon {
		width: 56rpx;
		height: 56rpx;
		border-radius: 50%;
	}

	.pay-name {
		margin-left: 20rpx;
		font-size: 30rpx;
		color: #0b0b0c;
	}

	.pay-check {
		width: 40rpx;
		height: 40rpx;
		border-radius: 50%;
		border: 2rpx solid #d9d9de;
		display: flex;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
	}

	.pay-check.checked {
		background-color: #0b0b0c;
		border-color: #0b0b0c;
	}

	.pay-check-ico {
		font-size: 24rpx;
		color: #ffffff;
	}

	.pay-confirm {
		margin-top: 0;
		height: 108rpx;
		background-color: #131313;
		border-radius: 999rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		touch-action: manipulation;
	}

	.pay-confirm-hover {
		opacity: 0.85;
	}

	.pay-confirm-txt {
		font-size: 32rpx;
		font-weight: 600;
		color: #ffffff;
	}
</style>
