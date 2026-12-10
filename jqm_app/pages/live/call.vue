<template>
	<view class="call">
		<view class="bg">
			<image class="bg-photo" src="/static/sq/2.png" mode="aspectFill" />
			<view class="bg-tint"></view>
		</view>
		<view class="status-bar"></view>

		<!-- 顶部 -->
		<view class="nav">
			<view class="back" hover-class="back-hover" @click="goBack">
				<view class="arrow"></view>
			</view>
			<view class="online">
				<view class="online-dot"></view>
				<text class="online-txt">在线</text>
			</view>
		</view>

		<!-- 头像 -->
		<view class="hero">
			<view class="halo"></view>
			<view class="halo inner"></view>
			<view class="avatar-box">
				<image class="avatar-img" src="/static/sq/2.png" mode="aspectFill" />
			</view>
			<image class="avatar-frame" src="/static/live/live_rectangle_34627053.png" mode="aspectFill" />
		</view>

		<text class="name">偷听旋律</text>
		<text class="role">星座达人 | 解忧大师</text>

		<view class="tags">
			<view class="tag">
				<text class="tag-k">近期连麦</text>
				<text class="tag-v">1301</text>
			</view>
			<view class="tag">
				<text class="tag-k">近期好评</text>
				<text class="tag-v">100%</text>
			</view>
			<view class="tag">
				<text class="tag-k">入住平台</text>
				<text class="tag-v">108天</text>
			</view>
		</view>

		<view class="timer">
			<view class="timer-dot"></view>
			<text class="timer-txt">通话时长 {{ duration }}</text>
		</view>

		<view class="bottom">
			<view class="controls">
				<view class="ctrl" hover-class="ctrl-hover" @click="toggleMute">
					<view class="ic-mic" :class="{ muted: muted }"></view>
				</view>
				<view class="ctrl" :class="{ off: !speaker }" hover-class="ctrl-hover" @click="toggleSpeaker">
					<view class="ic-spk">
						<view class="spk-wave"></view>
					</view>
				</view>
			</view>

			<view class="hangup" hover-class="hangup-hover" @click="hangup">
				<view class="ic-phone"></view>
				<text class="hangup-txt">结束通话</text>
			</view>
		</view>

		<view class="home-bar"></view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				muted: true,
				speaker: true,
				seconds: 32,
				duration: '00:32',
				timer: null
			}
		},
		onLoad() {
			this.timer = setInterval(() => {
				this.seconds += 1
				const m = Math.floor(this.seconds / 60)
				const s = this.seconds % 60
				this.duration = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s
			}, 1000)
		},
		onUnload() {
			if (this.timer) {
				clearInterval(this.timer)
				this.timer = null
			}
		},
		methods: {
			goBack() {
				const pages = getCurrentPages()
				if (pages && pages.length > 1) {
					uni.navigateBack({
						delta: 1
					})
				} else {
					uni.reLaunch({
						url: '/pages/live/live'
					})
				}
			},
			toggleMute() {
				this.muted = !this.muted
			},
			toggleSpeaker() {
				this.speaker = !this.speaker
			},
			hangup() {
				uni.showModal({
					title: '结束通话',
					content: '确定要结束本次语音连线吗？',
					success: res => {
						if (res.confirm) {
							uni.reLaunch({
								url: '/pages/live/live'
							})
						}
					}
				})
			}
		}
	}
</script>

<style scoped>
	.call {
		position: relative;
		z-index: 0;
		min-height: 100vh;
		box-sizing: border-box;
		overflow: hidden;
		background: #0d0907;
	}

	.bg {
		position: fixed;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		z-index: -1;
		overflow: hidden;
		background: #120c08;
	}

	.bg-photo {
		position: absolute;
		left: -12%;
		top: -12%;
		width: 124%;
		height: 124%;
		filter: blur(46rpx) saturate(1.05);
		opacity: 0.68;
	}

	.bg-tint {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		background:
			radial-gradient(60% 40% at 25% 18%, rgba(190, 138, 84, 0.45) 0%, rgba(190, 138, 84, 0) 70%),
			radial-gradient(90% 70% at 50% 100%, rgba(28, 17, 11, 0.1) 0%, rgba(10, 7, 5, 0.75) 72%),
			linear-gradient(180deg, rgba(16, 10, 7, 0.22) 0%, rgba(12, 8, 6, 0.42) 55%, rgba(10, 7, 5, 0.82) 100%);
	}

	.status-bar {
		position: relative;
		width: 100%;
		height: 0;
		height: var(--status-bar-height, 0);
	}

	/* ---------- 顶部 ---------- */
	.nav {
		position: relative;
		display: flex;
		align-items: center;
		height: 88rpx;
		padding: 0 28rpx;
	}

	.back {
		width: 56rpx;
		height: 56rpx;
		display: flex;
		align-items: center;
	}

	.back-hover {
		opacity: 0.5;
	}

	.arrow {
		width: 24rpx;
		height: 24rpx;
		border-left: 4rpx solid #fff;
		border-bottom: 4rpx solid #fff;
		border-radius: 2rpx;
		transform: rotate(45deg);
	}

	.online {
		position: absolute;
		left: 0;
		right: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		pointer-events: none;
	}

	.online-dot {
		width: 14rpx;
		height: 14rpx;
		margin-right: 10rpx;
		border-radius: 50%;
		background: #2ee06f;
	}

	.online-txt {
		font-size: 26rpx;
		color: rgba(255, 255, 255, 0.9);
	}

	/* ---------- 头像 ---------- */
	.hero {
		position: relative;
		width: 460rpx;
		height: 460rpx;
		margin: 70rpx auto 0;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.halo {
		position: absolute;
		width: 440rpx;
		height: 440rpx;
		border: 2rpx solid rgba(255, 255, 255, 0.16);
		border-radius: 110rpx;
	}

	.halo.inner {
		width: 400rpx;
		height: 400rpx;
		border-color: rgba(255, 255, 255, 0.1);
	}

	.avatar-box {
		position: relative;
		width: 330rpx;
		height: 330rpx;
		border-radius: 76rpx;
		overflow: hidden;
		box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.45);
	}

	.avatar-img {
		width: 330rpx;
		height: 330rpx;
	}

	.avatar-frame {
		position: absolute;
		width: 400rpx;
		height: 400rpx;
		pointer-events: none;
	}

	/* ---------- 资料 ---------- */
	.name {
		display: block;
		margin-top: 10rpx;
		text-align: center;
		font-size: 36rpx;
		font-weight: 700;
		color: #fff;
		letter-spacing: 2rpx;
	}

	.role {
		display: block;
		margin-top: 12rpx;
		text-align: center;
		font-size: 21rpx;
		color: rgba(255, 255, 255, 0.45);
	}

	.tags {
		display: flex;
		align-items: center;
		justify-content: center;
		margin-top: 26rpx;
	}

	.tag {
		display: flex;
		align-items: center;
		height: 44rpx;
		margin: 0 6rpx;
		padding: 0 12rpx;
		border-radius: 8rpx;
		background: rgba(255, 255, 255, 0.12);
	}

	.tag-k {
		font-size: 16rpx;
		color: rgba(255, 255, 255, 0.45);
	}

	.tag-v {
		margin-left: 6rpx;
		font-size: 17rpx;
		color: rgba(255, 255, 255, 0.8);
	}

	.timer {
		display: flex;
		align-items: center;
		justify-content: center;
		margin-top: 180rpx;
	}

	.timer-dot {
		width: 12rpx;
		height: 12rpx;
		margin-right: 10rpx;
		border-radius: 50%;
		background: #2ee06f;
	}

	.timer-txt {
		font-size: 22rpx;
		color: rgba(255, 255, 255, 0.55);
	}

	/* ---------- 操作 ---------- */
	.bottom {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		padding: 0 32rpx;
		padding-bottom: calc(40rpx + env(safe-area-inset-bottom));
	}

	.controls {
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.ctrl {
		width: 118rpx;
		height: 118rpx;
		margin: 0 40rpx;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.14);
		border: 2rpx solid rgba(255, 255, 255, 0.18);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.ctrl-hover {
		opacity: 0.7;
	}

	.ctrl.off {
		background: rgba(255, 255, 255, 0.06);
	}

	.ic-mic {
		position: relative;
		width: 24rpx;
		height: 40rpx;
		border-radius: 14rpx;
		background: #fff;
	}

	.ic-mic::after {
		content: '';
		position: absolute;
		left: 50%;
		bottom: -14rpx;
		width: 36rpx;
		height: 22rpx;
		margin-left: -18rpx;
		border: 4rpx solid #fff;
		border-top: none;
		border-radius: 0 0 20rpx 20rpx;
	}

	.ic-mic.muted::before {
		content: '';
		position: absolute;
		left: -16rpx;
		top: 50%;
		width: 56rpx;
		height: 4rpx;
		margin-top: -2rpx;
		background: #fff;
		border-radius: 2rpx;
		transform: rotate(-45deg);
		box-shadow: 0 0 0 3rpx rgba(40, 30, 24, 0.6);
	}

	.ic-spk {
		position: relative;
		width: 46rpx;
		height: 40rpx;
	}

	.ic-spk::before {
		content: '';
		position: absolute;
		left: 0;
		top: 12rpx;
		width: 16rpx;
		height: 16rpx;
		border-radius: 4rpx;
		background: #fff;
	}

	.ic-spk::after {
		content: '';
		position: absolute;
		left: 14rpx;
		top: 4rpx;
		border-top: 16rpx solid transparent;
		border-bottom: 16rpx solid transparent;
		border-right: 20rpx solid #fff;
	}

	.spk-wave {
		position: absolute;
		right: -2rpx;
		top: 4rpx;
		width: 26rpx;
		height: 32rpx;
		border: 4rpx solid #fff;
		border-top-color: transparent;
		border-bottom-color: transparent;
		border-left-color: transparent;
		border-radius: 50%;
	}

	.hangup {
		height: 104rpx;
		margin-top: 46rpx;
		border-radius: 999rpx;
		background: #f2424f;
		display: flex;
		align-items: center;
		justify-content: center;
		box-shadow: 0 14rpx 34rpx rgba(242, 66, 79, 0.35);
	}

	.hangup-hover {
		opacity: 0.85;
	}

	.hangup-txt {
		margin-left: 10rpx;
		font-size: 27rpx;
		font-weight: 600;
		color: #fff;
	}

	.ic-phone {
		position: relative;
		width: 38rpx;
		height: 38rpx;
	}

	.ic-phone::before {
		content: '';
		position: absolute;
		left: 6rpx;
		top: 15rpx;
		width: 26rpx;
		height: 8rpx;
		border-radius: 6rpx;
		background: #fff;
		transform: rotate(-35deg);
	}

	.ic-phone::after {
		content: '';
		position: absolute;
		left: 2rpx;
		top: 4rpx;
		width: 8rpx;
		height: 8rpx;
		border-radius: 50%;
		background: #fff;
		box-shadow: 20rpx 20rpx 0 #fff;
	}

	.home-bar {
		position: absolute;
		left: 50%;
		bottom: 14rpx;
		width: 250rpx;
		height: 8rpx;
		margin-left: -125rpx;
		border-radius: 4rpx;
		background: rgba(255, 255, 255, 0.85);
	}
</style>
