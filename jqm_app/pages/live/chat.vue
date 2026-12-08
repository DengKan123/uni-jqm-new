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
					<view class="online-dot" :class="statusClass"></view>
					<text class="online-txt">{{ statusText }}</text>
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
				<text class="tutor-name">{{ peerName }}</text>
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

		<view v-if="connection === 'connected' && !messages.length" class="chat-tip">
			已连接即构 IM，开始和导师对话吧
		</view>
		<view v-else-if="connection === 'local'" class="chat-tip local">
			未获取到 ZIM Token，当前为本地模式；后端就绪后消息会自动实时同步
		</view>

		<!-- 消息 -->
		<view class="msgs">
			<view class="msg" v-for="(m, i) in messages" :key="m.id || i" :class="m.from">
				<text class="bubble" :class="{ pending: m.pending, failed: m.failed }">{{ m.text }}</text>
			</view>
		</view>

		<!-- 底部输入 -->
		<view class="input-bar">
			<view class="voice-input">
				<input class="msg-input" v-model="inputText" confirm-type="send" placeholder="输入消息…"
					placeholder-class="msg-ph" @confirm="send" />
			</view>
			<view class="round" hover-class="round-hover" @click="onEmoji">
				<view class="smile"></view>
			</view>
			<view class="round send" :class="{ on: inputText.trim() }" hover-class="round-hover" @click="send">
				<view class="send-arrow"></view>
			</view>
		</view>
	</view>
</template>

<script>
	import {
		ensureZimLogin,
		onZimMessage,
		onZimStatus,
		sendZimText,
		queryZimHistory,
		getZimUser,
		ZIM_CONV
	} from '@/common/zim.js'

	const SEED_MESSAGES = [{
			id: 'seed_1',
			from: 'left',
			text: '你好，我是本次文字咨询的顾问，服务期【7】天，有效期内的提问我会在【24】小时内回复。先说说你现在的情况，以及最想解决的那一个问题。'
		},
		{
			id: 'seed_2',
			from: 'right',
			text: '我和对象在一起两年，最近半年总吵架，吵完就冷战，谁也不找谁，最长一次冷了五天。我现在不确定是该继续磨合，还是该分开。我最想弄清楚的是：我们是真的不合适，还是只是不会吵架？'
		},
		{
			id: 'seed_3',
			from: 'left',
			text: '先不急定性。请你补充三点：第一，最近一次吵架的具体经过，谁先起的头、因为什么事、说了什么；第二，冷战期间你们各自的反应，是等着对方先开口，还是真的不想再联系；第三，除了吵架，这半年里让你觉得还不错的具体片段有哪些。'
		}
	]

	const STATUS_TEXT = {
		idle: '连接中',
		connecting: '连接中',
		connected: '在线',
		reconnecting: '重连中',
		local: '本地模式'
	}

	export default {
		data() {
			return {
				peerName: '偷听旋律',
				peerID: 'tutor_101',
				convID: 'tutor_101',
				connection: 'idle',
				me: null,
				inputText: '',
				sending: false,
				historyLoaded: false,
				historyLoading: false,
				messages: SEED_MESSAGES.slice(),
				duration: '04:14',
				seconds: 254,
				timer: null,
				offStatus: null,
				offMessage: null
			}
		},
		computed: {
			statusText() {
				return STATUS_TEXT[this.connection] || '连接中'
			},
			statusClass() {
				if (this.connection === 'connected') return 'ok'
				if (this.connection === 'local') return 'off'
				return 'wait'
			}
		},
		onLoad(options) {
			if (options && options.peerId) {
				this.peerID = String(options.peerId)
				this.convID = this.peerID
			}
			if (options && options.peerName) {
				this.peerName = decodeURIComponent(options.peerName)
			}
			this.startTimer()
			this.bindZim()
		},
		onUnload() {
			if (this.timer) {
				clearInterval(this.timer)
				this.timer = null
			}
			if (this.offStatus) this.offStatus()
			if (this.offMessage) this.offMessage()
		},
		methods: {
			startTimer() {
				this.timer = setInterval(() => {
					this.seconds += 1
					const m = Math.floor(this.seconds / 60)
					const s = this.seconds % 60
					this.duration = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s
				}, 1000)
			},
			bindZim() {
				this.me = getZimUser()
				this.offStatus = onZimStatus(state => {
					this.connection = state
					if (state === 'connected' && !this.historyLoaded && !this.historyLoading) {
						this.loadHistory()
					}
				})
				this.offMessage = onZimMessage(msg => {
					if (msg.conversationType !== ZIM_CONV.PEER) return
					if (msg.conversationID !== this.convID) return
					if (msg.direction === 1) return
					this.appendServerMessage(msg)
				})
				ensureZimLogin().then(() => {
					this.connection = 'connected'
					this.loadHistory()
				}).catch(() => {
					this.connection = 'local'
					this.messages = SEED_MESSAGES.slice()
				})
			},
			loadHistory() {
				if (this.historyLoading) return
				this.historyLoading = true
				queryZimHistory(this.convID, ZIM_CONV.PEER, 30).then(list => {
					const mapped = list.map(this.normalizeMessage).filter(Boolean)
					this.messages = mapped
					this.historyLoaded = true
					this.scrollToBottom()
				}).catch(err => {
					console.warn('[zim] history failed', err)
				}).then(() => {
					this.historyLoading = false
				})
			},
			normalizeMessage(msg) {
				const text = typeof msg.message === 'string' ? msg.message : (msg.message && msg.message.message) || ''
				if (!text) return null
				return {
					id: msg.messageID || msg.localMessageID || ('m_' + (msg.timestamp || Date.now()) + '_' + Math.random()),
					from: msg.direction === 1 ? 'right' : 'left',
					text
				}
			},
			appendServerMessage(msg) {
				const item = this.normalizeMessage(msg)
				if (!item) return
				if (this.messages.some(m => m.id === item.id)) return
				this.messages.push(item)
				if (this.messages.length > 200) this.messages.splice(0, this.messages.length - 200)
				this.scrollToBottom()
			},
			scrollToBottom() {
				this.$nextTick(() => {
					uni.pageScrollTo({
						scrollTop: 999999,
						duration: 150
					})
				})
			},
			send() {
				const text = this.inputText.trim()
				if (!text || this.sending) return
				this.inputText = ''
				const local = {
					id: 'local_' + Date.now(),
					from: 'right',
					text
				}
				this.messages.push(local)
				this.scrollToBottom()

				if (this.connection !== 'connected') {
					uni.showToast({
						title: '本地模式：消息未发送到即构',
						icon: 'none'
					})
					return
				}
				this.sending = true
				sendZimText(text, this.convID, ZIM_CONV.PEER).then(() => {
					local.pending = false
				}).catch(err => {
					local.failed = true
					console.warn('[zim] send failed', err)
					uni.showToast({
						title: '发送失败，请重试',
						icon: 'none'
					})
				}).then(() => {
					this.sending = false
				})
			},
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

	.online-dot.wait {
		background: #f6bc06;
	}

	.online-dot.off {
		background: #b5b5b5;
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

	.chat-tip {
		margin: 18rpx 28rpx 0;
		padding: 16rpx 22rpx;
		border-radius: 18rpx;
		background: rgba(246, 188, 6, 0.12);
		font-size: 19rpx;
		line-height: 1.5;
		color: #a07a00;
	}

	.chat-tip.local {
		background: rgba(0, 0, 0, 0.05);
		color: #8a8a8a;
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

	.bubble.pending {
		opacity: 0.55;
	}

	.bubble.failed {
		background: #7a1f26;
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

	.msg-input {
		flex: 1;
		height: 84rpx;
		border: none;
		outline: none;
		padding: 0;
		background: transparent;
		font-size: 21rpx;
		color: #fff;
	}

	.msg-ph {
		font-size: 21rpx;
		color: rgba(255, 255, 255, 0.45);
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

	.round.send {
		background: #e6e6e6;
	}

	.round.send.on {
		background: #111;
	}

	.send-arrow {
		width: 18rpx;
		height: 18rpx;
		border-left: 4rpx solid #9a9a9a;
		border-top: 4rpx solid #9a9a9a;
		transform: rotate(45deg);
		margin-left: 6rpx;
	}

	.round.send.on .send-arrow {
		border-color: #fff;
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
</style>
