<template>
	<view class="page">
		<view class="status-bar"></view>
		<view class="nav"><view class="back" @click="back">‹</view><text class="title">申请状态</text><view class="space"></view></view>

		<view class="card result">
			<image class="result-icon" :src="approved ? '/static/zb-about/status-approved.png' : '/static/zb-about/status-pending.png'" mode="aspectFit" />
			<text class="result-title">{{ approved ? '主播申请已通过' : (rejected ? '主播申请未通过' : '主播入驻申请审核中') }}</text>
			<text class="result-sub" v-if="approved">恭喜你，已获得 Rikalm 主播资格，可以开始设置开播。</text>
			<text class="result-sub" v-else-if="rejected">{{ host.reviewRemark || '很抱歉，本次申请未通过，请根据审核意见修改后重新提交。' }}</text>
			<text class="result-sub" v-else>我们已收到「{{ host.name }}」的主播申请资料，预计将在 1-3 个工作日内完成审核。</text>
			<view class="apply-no">申请单号：{{ host.applyNo || '—' }}</view>
		</view>

		<view class="card progress-card" v-if="!rejected">
			<text class="card-title">审核进度</text>
			<view class="step done"><view class="step-dot"><text>✓</text></view><view class="step-copy"><text class="step-title">提交入驻资料</text><text class="step-time">{{ host.submitTime || '—' }}</text></view></view>
			<view class="step" :class="{ done: approved, current: !approved }">
				<view class="step-dot"><image v-if="!approved" class="dot-img" src="/static/zb-about/status-pending.png" mode="aspectFit" /><text v-else>✓</text></view>
				<view class="step-copy"><text class="step-title">人工资质与实名核验</text><text class="step-state">{{ approved ? '已通过' : '审核中 · 结果将通过系统消息通知' }}</text></view>
			</view>
			<view class="step" :class="{ done: approved }">
				<view class="step-dot"><text v-if="approved">✓</text><image v-else class="dot-img" src="/static/zb-about/status-mic.png" mode="aspectFit" /></view>
				<view class="step-copy"><text class="step-title">开通主播连线权限</text><text class="step-state">{{ approved ? '审核通过后自动生效' : '审核通过后自动生效' }}</text></view>
			</view>
		</view>

		<view class="card rejected-actions" v-if="rejected">
			<view class="primary" @click="reapply">重新提交申请</view>
		</view>

		<view class="primary" v-if="approved" @click="goHost">去开播</view>
		<view class="ghost" v-if="approved" @click="goWallet">查看主播钱包</view>
		<view class="ghost" @click="goMessage">查看系统消息通知</view>
	</view>
</template>

<script>
	import { getMyLiveHost } from '@/api/live.js'
	export default {
		data() { return { host: {} } },
		computed: {
			approved() { return this.host.applyStatus === 'approved' },
			rejected() { return this.host.applyStatus === 'rejected' }
		},
		onShow() { this.load() },
		methods: {
			async load() {
				try {
					this.host = (await getMyLiveHost()) || {}
					if (!this.host.applyStatus || this.host.applyStatus === 'none') {
						uni.redirectTo({ url: '/pages/live/apply' })
					}
				} catch (e) {
					uni.showToast({ title: e.message || '状态加载失败', icon: 'none' })
				}
			},
			goHost() { uni.redirectTo({ url: '/pages/live/host' }) },
			reapply() { uni.redirectTo({ url: '/pages/live/apply' }) },
			goWallet() { uni.showToast({ title: '主播钱包即将开放', icon: 'none' }) },
			goMessage() { uni.navigateTo({ url: '/pages/message/message' }) },
			back() { uni.reLaunch({ url: '/pages/index/index' }) }
		}
	}
</script>

<style scoped>
	.page { min-height: 100vh; background: #f4f4f4; padding: 0 28rpx 60rpx; box-sizing: border-box; }
	.status-bar { height: var(--status-bar-height, 0); }
	.nav { height: 92rpx; display: flex; align-items: center; }
	.back { width: 56rpx; font-size: 52rpx; color: #111; }
	.title { flex: 1; text-align: center; font-size: 30rpx; font-weight: 700; color: #111; }
	.space { width: 56rpx; }
	.card { margin-top: 20rpx; padding: 30rpx 24rpx; border-radius: 24rpx; background: #fff; }
	.result { display: flex; flex-direction: column; align-items: center; }
	.result-icon { width: 112rpx; height: 112rpx; }
	.result-title { margin-top: 20rpx; font-size: 29rpx; font-weight: 700; color: #111; }
	.result-sub { margin-top: 12rpx; font-size: 20rpx; line-height: 32rpx; color: #888; text-align: center; }
	.apply-no { margin-top: 18rpx; padding: 10rpx 20rpx; border-radius: 999rpx; background: #f5f5f5; font-size: 19rpx; color: #999; }
	.card-title { display: block; font-size: 26rpx; font-weight: 700; color: #111; }
	.progress-card { padding-bottom: 10rpx; }
	.step { display: flex; align-items: flex-start; padding: 18rpx 0; }
	.step-dot { width: 40rpx; height: 40rpx; flex-shrink: 0; margin-right: 14rpx; display: flex; align-items: center; justify-content: center; border-radius: 50%; background: #eee; color: #fff; font-size: 22rpx; }
	.step.done .step-dot { background: #111; }
	.step.current .step-dot { background: transparent; }
	.dot-img { width: 40rpx; height: 40rpx; }
	.step-copy { flex: 1; }
	.step-title { display: block; font-size: 22rpx; color: #333; }
	.step-time, .step-state { display: block; margin-top: 4rpx; font-size: 18rpx; color: #aaa; }
	.step-state { color: #3a8ee6; }
	.primary { margin-top: 28rpx; height: 92rpx; line-height: 92rpx; border-radius: 999rpx; background: #111; color: #fff; text-align: center; font-size: 25rpx; font-weight: 700; }
	.ghost { margin-top: 16rpx; height: 88rpx; line-height: 88rpx; border-radius: 999rpx; background: #fff; color: #333; text-align: center; font-size: 23rpx; }
	.rejected-actions .primary { margin-top: 0; }
</style>
