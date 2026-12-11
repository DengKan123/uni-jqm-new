<template>
	<view class="page">
		<view class="status-bar" :style="{ height: statusBarHeight + 'px', background: '#ffffff' }"></view>

		<!-- 顶部导航 -->
		<view class="nav">
			<view class="nav-back" @click="onBack">
				<image class="nav-back-ico" :src="toSrc(SVG_BACK)" mode="aspectFit" />
			</view>
			<text class="nav-title">举报用户</text>
			<view class="nav-right"></view>
		</view>

		<!-- 被举报账号卡片 -->
		<view class="card target-card">
			<image class="avatar" :src="peerAvatar" mode="aspectFill" />
			<view class="target-info">
				<text class="target-name">{{ peerName }}</text>
				<text v-if="peerUsername" class="target-id">@{{ peerUsername }}</text>
			</view>
			<text class="target-label">被举报账号</text>
		</view>

		<!-- 选择举报原因 -->
		<view class="card">
			<text class="card-title">选择举报原因</text>
			<view class="reason-row" :class="{ divided: idx > 0 }" v-for="(reason, idx) in reasons" :key="reason.type"
				@click="selectReason(reason.type)">
				<text class="reason-txt">{{ reason.label }}</text>
				<view class="radio" :class="{ checked: reasonType === reason.type }">
					<image v-if="reasonType === reason.type" class="radio-check" :src="toSrc(SVG_CHECK)" mode="aspectFit" />
				</view>
			</view>
		</view>

		<!-- 举报描述与证据 -->
		<view class="card">
			<view class="title-row">
				<text class="card-title">举报描述与证据</text>
				<text class="counter">{{ desc.length }}/200</text>
			</view>
			<textarea class="desc-ipt" v-model="desc" maxlength="200" placeholder="请补充对方违规的具体情况，便于平台更快核实处理"
				placeholder-class="desc-ph" />
			<view class="evidence-row">
				<view class="evidence-grid">
					<view class="evidence-item" v-for="(img, idx) in evidenceList" :key="img">
						<image class="evidence-thumb" :src="img" mode="aspectFill" />
						<view class="evidence-del" @click="removeEvidence(idx)">
							<text class="evidence-del-txt">×</text>
						</view>
					</view>
					<view v-if="evidenceList.length < 3" class="upload-tile" :class="{ uploading: uploading }"
						@click="chooseEvidence">
						<image class="upload-ico" :src="toSrc(SVG_IMAGE_ADD)" mode="aspectFit" />
						<text class="upload-txt">{{ uploading ? '上传中...' : '上传截图' }}</text>
					</view>
				</view>
				<text class="evidence-tip">最多可上传 3 张聊天或主页截图（选填）</text>
			</view>
		</view>

		<!-- 同时拉黑 -->
		<view class="card block-card">
			<view class="switch-info">
				<text class="block-title">同时拉黑该用户</text>
				<text class="block-sub">拉黑后将不再接收对方私信与动态</text>
			</view>
			<view class="switch" :class="{ on: blockAfterReport }" @click="blockAfterReport = !blockAfterReport">
				<view class="switch-dot"></view>
			</view>
		</view>

		<!-- 提交按钮 -->
		<view class="footer">
			<view class="submit-btn" :class="{ disabled: submitting || uploading }" @click="onSubmit">
				<text class="submit-txt">{{ submitting ? '提交中...' : '提交举报' }}</text>
			</view>
		</view>
	</view>
</template>

<script>
	import {
		submitReport,
		uploadReportImage
	} from '@/api/report.js'

	const toSrc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

	const SVG_BACK =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M19 12H5'/><path d='M12 19l-7-7 7-7'/></svg>"

	const SVG_CHECK =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#ffffff' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'><path d='M5 12.5l4.5 4.5L19 7'/></svg>"

	const SVG_IMAGE_ADD =
		"<svg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'><rect x='3' y='3' width='18' height='18' rx='3'/><circle cx='9' cy='9' r='2'/><path d='M21 15l-5-5-8 9'/><path d='M12 2v0' /><path d='M17.5 3v5'/><path d='M15 5.5h5'/></svg>"

	export default {
		data() {
			return {
				SVG_BACK,
				SVG_CHECK,
				SVG_IMAGE_ADD,
				statusBarHeight: 0,
				targetUserId: '',
				peerName: '',
				peerAvatar: '',
				peerUsername: '',
				reasonType: 1,
				reasons: [{
						type: 1,
						label: '骚扰辱骂 / 恶意私信'
					},
					{
						type: 2,
						label: '发布低俗色情或违法违规内容'
					},
					{
						type: 3,
						label: '虚假诈骗 / 广告引流'
					},
					{
						type: 4,
						label: '冒充他人 / 侵犯肖像隐私'
					},
					{
						type: 5,
						label: '恶意刷屏或抄袭搬运作品'
					}
				],
				desc: '',
				evidenceList: [],
				blockAfterReport: true,
				uploading: false,
				submitting: false
			}
		},
		onLoad(options) {
			try {
				const info = uni.getSystemInfoSync()
				this.statusBarHeight = Number(info.statusBarHeight || 0)
			} catch (e) {}
			this.targetUserId = options.targetUserId || ''
			this.peerName = decodeURIComponent(options.name || '')
			this.peerAvatar = decodeURIComponent(options.avatar || '')
			this.peerUsername = decodeURIComponent(options.username || '')
			if (!this.peerAvatar) {
				this.peerAvatar = '/static/icon/avatar.png'
			}
		},
		methods: {
			toSrc,
			onBack() {
				uni.navigateBack()
			},
			selectReason(type) {
				this.reasonType = type
			},
			chooseEvidence() {
				if (this.uploading) return
				uni.chooseImage({
					count: 3 - this.evidenceList.length,
					success: async (res) => {
						const paths = res.tempFilePaths || []
						if (!paths.length) return
						this.uploading = true
						try {
							for (const path of paths) {
								const url = await uploadReportImage(path)
								if (url && this.evidenceList.length < 3) {
									this.evidenceList.push(String(url))
								}
							}
						} catch (e) {
							uni.showToast({
								title: e.message || '截图上传失败',
								icon: 'none'
							})
						} finally {
							this.uploading = false
						}
					}
				})
			},
			removeEvidence(idx) {
				this.evidenceList.splice(idx, 1)
			},
			onSubmit() {
				if (this.submitting || this.uploading) return
				if (!this.targetUserId) {
					uni.showToast({
						title: '无法获取对方账号信息',
						icon: 'none'
					})
					return
				}
				this.submitting = true
				submitReport({
					targetUserId: this.targetUserId,
					reasonType: this.reasonType,
					reasonDesc: this.desc,
					evidenceUrls: this.evidenceList,
					blockAfterReport: this.blockAfterReport
				}).then(() => {
					uni.showToast({
						title: '举报已提交，我们会尽快核实处理',
						icon: 'none'
					})
					setTimeout(() => {
						uni.navigateBack()
					}, 1200)
				}).catch((e) => {
					uni.showToast({
						title: (e && e.message) || '提交失败，请稍后重试',
						icon: 'none'
					})
				}).finally(() => {
					this.submitting = false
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
		padding-bottom: 220rpx;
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
		width: 64rpx;
		height: 64rpx;
	}

	/* 卡片 */
	.card {
		background: #ffffff;
		border-radius: 28rpx;
		margin: 24rpx;
		box-shadow: 0 6rpx 24rpx rgba(17, 17, 17, 0.04);
	}

	.card-title {
		font-size: 32rpx;
		font-weight: 700;
		color: #111;
	}

	/* 被举报账号 */
	.target-card {
		display: flex;
		align-items: center;
		gap: 24rpx;
		padding: 32rpx;
	}

	.avatar {
		width: 96rpx;
		height: 96rpx;
		border-radius: 50%;
		background: #eee;
		flex-shrink: 0;
	}

	.target-info {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 10rpx;
	}

	.target-name {
		font-size: 32rpx;
		font-weight: 600;
		color: #111;
	}

	.target-id {
		font-size: 26rpx;
		color: #9a9a9a;
	}

	.target-label {
		font-size: 24rpx;
		color: #b0b0b0;
		flex-shrink: 0;
	}

	/* 举报原因 */
	.reason-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 32rpx 4rpx;
	}

	.reason-row.divided {
		border-top: 1rpx solid #f2f2f4;
	}

	.reason-txt {
		font-size: 28rpx;
		color: #111;
	}

	.radio {
		width: 44rpx;
		height: 44rpx;
		border-radius: 50%;
		border: 2rpx solid #d5d5d8;
		box-sizing: border-box;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.radio.checked {
		background: #111111;
		border-color: #111111;
	}

	.radio-check {
		width: 26rpx;
		height: 26rpx;
	}

	/* 描述与证据 */
	.title-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 30rpx 4rpx 24rpx;
	}

	.counter {
		font-size: 24rpx;
		color: #b0b0b0;
	}

	.desc-ipt {
		width: 100%;
		height: 180rpx;
		background: #f5f6f8;
		border-radius: 20rpx;
		padding: 24rpx 28rpx;
		box-sizing: border-box;
		font-size: 26rpx;
		color: #111;
		line-height: 1.6;
	}

	.desc-ph {
		color: #b0b0b0;
		font-size: 26rpx;
	}

	.evidence-row {
		padding: 24rpx 4rpx 32rpx;
	}

	.evidence-grid {
		display: flex;
		flex-wrap: wrap;
		gap: 20rpx;
	}

	.evidence-item {
		position: relative;
		width: 140rpx;
		height: 140rpx;
	}

	.evidence-thumb {
		width: 140rpx;
		height: 140rpx;
		border-radius: 16rpx;
		background: #eee;
	}

	.evidence-del {
		position: absolute;
		top: -10rpx;
		right: -10rpx;
		width: 36rpx;
		height: 36rpx;
		border-radius: 50%;
		background: rgba(0, 0, 0, 0.6);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.evidence-del-txt {
		color: #fff;
		font-size: 26rpx;
		line-height: 1;
	}

	.upload-tile {
		width: 140rpx;
		height: 140rpx;
		border-radius: 16rpx;
		border: 2rpx dashed #d5d5d8;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 10rpx;
	}

	.upload-tile.uploading {
		opacity: 0.6;
	}

	.upload-ico {
		width: 44rpx;
		height: 44rpx;
	}

	.upload-txt {
		font-size: 20rpx;
		color: #111;
	}

	.evidence-tip {
		display: block;
		margin-top: 20rpx;
		font-size: 24rpx;
		color: #b0b0b0;
	}

	/* 同时拉黑 */
	.block-card {
		display: flex;
		align-items: center;
		padding: 28rpx 32rpx;
	}

	.switch-info {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 8rpx;
	}

	.block-title {
		font-size: 30rpx;
		color: #111;
		font-weight: 500;
	}

	.block-sub {
		font-size: 24rpx;
		color: #9a9a9a;
	}

	.switch {
		width: 88rpx;
		height: 52rpx;
		border-radius: 999rpx;
		background: #e5e5ea;
		position: relative;
		flex-shrink: 0;
		transition: background 0.2s ease;
	}

	.switch.on {
		background: #111111;
	}

	.switch-dot {
		position: absolute;
		top: 4rpx;
		left: 4rpx;
		width: 44rpx;
		height: 44rpx;
		border-radius: 50%;
		background: #ffffff;
		box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.15);
		transition: left 0.2s ease;
	}

	.switch.on .switch-dot {
		left: 40rpx;
	}

	/* 提交按钮 */
	.footer {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		padding: 20rpx 32rpx calc(20rpx + env(safe-area-inset-bottom));
		background: #f5f6f8;
	}

	.submit-btn {
		height: 96rpx;
		border-radius: 999rpx;
		background: #111111;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.submit-btn.disabled {
		opacity: 0.6;
	}

	.submit-txt {
		font-size: 32rpx;
		color: #ffffff;
		font-weight: 500;
	}
</style>
