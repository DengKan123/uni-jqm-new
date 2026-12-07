<template>
	<view class="page">
		<view class="status-bar"></view>

		<!-- 顶部 -->
		<view class="nav">
			<view class="back" hover-class="back-hover" @click="goBack">
				<view class="arrow"></view>
			</view>
			<view class="nav-mid">
				<view class="online-row">
					<view class="online-dot"></view>
					<text class="online-txt">在线</text>
				</view>
				<text class="duration">沟通时常 {{ duration }}</text>
			</view>
			<text class="end" hover-class="end-hover" @click="endChat">结束对话</text>
		</view>

		<!-- 导师信息 -->
		<view class="tutor">
			<view class="tutor-avatar">
				<image class="tutor-img" src="/static/sq/2.png" mode="aspectFill" />
				<view class="tutor-dot"></view>
			</view>
			<view class="tutor-main">
				<text class="tutor-name">偷听旋律</text>
				<text class="tutor-role">星座达人 | 解忧大师</text>
			</view>
			<view class="tutor-tags">
				<view class="ttag">
					<text class="ttag-k">近期连麦</text>
					<text class="ttag-v">1301</text>
				</view>
				<view class="ttag">
					<text class="ttag-k">近期好评</text>
					<text class="ttag-v">100%</text>
				</view>
				<view class="ttag">
					<text class="ttag-k">入住平台</text>
					<text class="ttag-v">108天</text>
				</view>
			</view>
		</view>

		<text class="date">2026-11-12 14:21</text>

		<!-- 消息 -->
		<view class="msgs">
			<view class="msg" v-for="(m, i) in messages" :key="i" :class="m.from">
				<text class="bubble">{{ m.text }}</text>
			</view>
		</view>

		<!-- 底部输入 -->
		<view class="input-bar">
			<view class="voice-input">
				<text class="voice-ph">按住语音转文字</text>
			</view>
			<view class="round" hover-class="round-hover" @click="onEmoji">
				<view class="smile"></view>
			</view>
			<view class="round" hover-class="round-hover" @click="onMore">
				<view class="plus"></view>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				duration: '04:14',
				seconds: 254,
				timer: null,
				messages: [{
						from: 'left',
						text: '你好，我是本次文字咨询的顾问，服务期【7】天，有效期内的提问我会在【24】小时内回复。先说说你现在的情况，以及最想解决的那一个问题。'
					},
					{
						from: 'right',
						text: '我和对象在一起两年，最近半年总吵架，吵完就冷战，谁也不找谁，最长一次冷了五天。我现在不确定是该继续磨合，还是该分开。我最想弄清楚的是：我们是真的不合适，还是只是不会吵架？'
					},
					{
						from: 'left',
						text: '先不急定性。请你补充三点：第一，最近一次吵架的具体经过，谁先起的头、因为什么事、说了什么；第二，冷战期间你们各自的反应，是等着对方先开口，还是真的不想再联系；第三，除了吵架，这半年里让你觉得还不错的具体片段有哪些。'
					},
					{
						from: 'right',
						text: '第一，上次吵架是因为他答应的周末陪我但又临时说要加班，我说了句「你每次都这样」，他就炸了…'
					}
				]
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
			endChat() {
				uni.showModal({
					title: '结束对话',
					content: '结束后本次服务有效期内的沟通将结束，确定吗？',
					success: res => {
						if (res.confirm) {
							uni.reLaunch({
								url: '/pages/live/live'
							})
						}
					}
				})
			},
			onEmoji() {
				uni.showToast({
					title: '表情面板开发中',
					icon: 'none'
				})
			},
			onMore() {
				uni.showToast({
					title: '更多功能开发中',
					icon: 'none'
				})
			}
		}
	}
</script>

<style scoped>
	page {
		background-color: #f7f7f7;
	}

	.page {
		min-height: 100vh;
		box-sizing: border-box;
		padding-bottom: 210rpx;
		background: linear-gradient(180deg, #ffffff 0%, #f8f8fa 30%, #f4f4f7 100%);
	}

	.status-bar {
		width: 100%;
		height: 0;
		height: var(--status-bar-height, 0);
	}

	/* ---------- 顶部 ---------- */
	.nav {
		position: relative;
		display: flex;
		align-items: center;
		height: 92rpx;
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
		width: 22rpx;
		height: 22rpx;
		border-left: 4rpx solid #111;
		border-bottom: 4rpx solid #111;
		border-radius: 2rpx;
		transform: rotate(45deg);
	}

	.nav-mid {
		position: absolute;
		left: 0;
		right: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		pointer-events: none;
	}

	.online-row {
		display: flex;
		align-items: center;
	}

	.online-dot {
		width: 14rpx;
		height: 14rpx;
		margin-right: 10rpx;
		border-radius: 50%;
		background: #2ee06f;
	}

	.online-txt {
		font-size: 27rpx;
		font-weight: 600;
		color: #1a1a1a;
	}

	.duration {
		margin-top: 4rpx;
		font-size: 18rpx;
		color: #a3a3a3;
	}

	.end {
		margin-left: auto;
		font-size: 22rpx;
		color: #8a8a8a;
	}

	.end-hover {
		opacity: 0.6;
	}

	/* ---------- 导师卡片 ---------- */
	.tutor {
		position: relative;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		margin: 6rpx 28rpx 0;
		padding: 20rpx;
		border-radius: 26rpx;
		background: #2b2b2b;
		overflow: hidden;
	}

	.tutor::after {
		content: 'R';
		position: absolute;
		right: -20rpx;
		bottom: -70rpx;
		font-family: Arial, Helvetica, sans-serif;
		font-size: 210rpx;
		font-weight: 900;
		line-height: 1;
		color: rgba(255, 255, 255, 0.04);
		pointer-events: none;
	}

	.tutor-avatar {
		position: relative;
		flex-shrink: 0;
		width: 92rpx;
		height: 92rpx;
		padding: 3rpx;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.9);
		box-sizing: border-box;
	}

	.tutor-img {
		width: 100%;
		height: 100%;
		border-radius: 50%;
	}

	.tutor-dot {
		position: absolute;
		right: 0;
		bottom: 2rpx;
		width: 18rpx;
		height: 18rpx;
		border-radius: 50%;
		background: #2ee06f;
		border: 4rpx solid #2b2b2b;
	}

	.tutor-main {
		flex: 1;
		min-width: 0;
		margin-left: 16rpx;
	}

	.tutor-name {
		font-size: 28rpx;
		font-weight: 700;
		color: #fff;
	}

	.tutor-role {
		display: block;
		margin-top: 6rpx;
		font-size: 19rpx;
		color: rgba(255, 255, 255, 0.5);
	}

	.tutor-tags {
		display: flex;
		align-items: center;
		width: 100%;
		margin-top: 14rpx;
	}

	.ttag {
		display: flex;
		align-items: center;
		height: 36rpx;
		margin-right: 10rpx;
		padding: 0 10rpx;
		border: 1rpx solid rgba(255, 255, 255, 0.14);
		border-radius: 8rpx;
		background: rgba(255, 255, 255, 0.04);
	}

	.ttag-k {
		font-size: 16rpx;
		color: rgba(255, 255, 255, 0.45);
	}

	.ttag-v {
		margin-left: 6rpx;
		font-size: 17rpx;
		color: rgba(255, 255, 255, 0.8);
	}

	/* ---------- 消息 ---------- */
	.date {
		display: block;
		margin-top: 22rpx;
		text-align: center;
		font-size: 18rpx;
		color: #b0b0b0;
	}

	.msgs {
		padding: 16rpx 28rpx 0;
	}

	.msg {
		display: flex;
		margin-bottom: 22rpx;
	}

	.msg.left {
		justify-content: flex-start;
	}

	.msg.right {
		justify-content: flex-end;
	}

	.bubble {
		max-width: 78%;
		padding: 22rpx 24rpx;
		border-radius: 26rpx;
		font-size: 22rpx;
		line-height: 1.7;
	}

	.msg.left .bubble {
		background: #fff;
		color: #4a4a4a;
		border-top-left-radius: 8rpx;
		box-shadow: 0 4rpx 14rpx rgba(120, 120, 140, 0.06);
	}

	.msg.right .bubble {
		background: #111;
		color: rgba(255, 255, 255, 0.92);
		border-top-right-radius: 8rpx;
	}

	/* ---------- 输入 ---------- */
	.input-bar {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		padding: 16rpx 24rpx;
		padding-bottom: calc(16rpx + env(safe-area-inset-bottom));
		display: flex;
		align-items: center;
		background: linear-gradient(180deg, rgba(247, 247, 247, 0) 0%, #f7f7f7 40%);
	}

	.voice-input {
		flex: 1;
		height: 84rpx;
		padding: 0 28rpx;
		border-radius: 999rpx;
		background: #111;
		display: flex;
		align-items: center;
	}

	.voice-ph {
		font-size: 21rpx;
		color: rgba(255, 255, 255, 0.55);
	}

	.round {
		flex-shrink: 0;
		width: 72rpx;
		height: 72rpx;
		margin-left: 14rpx;
		border-radius: 50%;
		background: #fff;
		box-shadow: 0 4rpx 14rpx rgba(120, 120, 140, 0.1);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.round-hover {
		opacity: 0.7;
	}

	.smile {
		position: relative;
		width: 32rpx;
		height: 32rpx;
		border: 3rpx solid #333;
		border-radius: 50%;
	}

	.smile::before {
		content: '';
		position: absolute;
		top: 8rpx;
		left: 8rpx;
		width: 4rpx;
		height: 4rpx;
		border-radius: 50%;
		background: #333;
		box-shadow: 12rpx 0 0 #333;
	}

	.smile::after {
		content: '';
		position: absolute;
		left: 8rpx;
		bottom: 7rpx;
		width: 14rpx;
		height: 8rpx;
		border-bottom: 3rpx solid #333;
		border-radius: 0 0 14rpx 14rpx;
	}

	.plus {
		position: relative;
		width: 28rpx;
		height: 28rpx;
	}

	.plus::before,
	.plus::after {
		content: '';
		position: absolute;
		left: 50%;
		top: 50%;
		width: 28rpx;
		height: 3rpx;
		margin: -1rpx 0 0 -14rpx;
		border-radius: 2rpx;
		background: #333;
	}

	.plus::after {
		transform: rotate(90deg);
	}
</style>
