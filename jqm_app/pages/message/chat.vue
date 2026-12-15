<template>
	<view class="page">
		<view class="status-bar" :style="{ height: statusBarHeight + 'px', background: '#ffffff' }"></view>

		<!-- 顶部导航 -->
		<view class="nav">
			<view class="nav-back" @click="onBack">
				<image class="nav-back-ico" :src="toSrc(SVG_BACK)" mode="aspectFit" />
			</view>
			<image class="nav-avatar" :src="peerAvatar || '/static/role/role1.png'" mode="aspectFill" />
			<view class="nav-peer">
				<text class="nav-name">{{ peerName }}</text>
				<text class="nav-status" :class="{ online: peerOnline }">{{ peerOnline ? '在线' : '离线' }}</text>
			</view>
			<view class="nav-more" @click="onMore">
				<image class="nav-more-ico" :src="toSrc(SVG_MORE)" mode="aspectFit" />
			</view>
		</view>

		<!-- 消息列表 -->
		<scroll-view class="msg-list" scroll-y :scroll-into-view="anchorId" :scroll-with-animation="true">
			<view class="time-pill">
				<text class="time-pill-txt">今天 13:25</text>
			</view>
			<view class="msg-item" :class="{ mine: msg.role === 'me' }" v-for="msg in msgList" :key="msg.id"
				:id="'msg-' + msg.id">
				<image v-if="msg.role !== 'me'" class="msg-avatar" :src="peerAvatar" mode="aspectFill" />
				<!-- 文本消息 -->
				<view v-if="msg.type === 'text'" class="bubble" :class="{ mine: msg.role === 'me' }">
					<text class="bubble-txt" :class="{ mine: msg.role === 'me' }">{{ msg.text }}</text>
				</view>
				<!-- 图片消息 -->
				<image v-else-if="msg.type === 'image'" class="bubble-img" :src="msg.image" mode="aspectFill"
					@click="previewImage(msg.image)" />
				<!-- 语音消息 -->
				<view v-else-if="msg.type === 'voice'" class="bubble voice-bubble" :class="{ mine: msg.role === 'me' }"
					@click="playVoice(msg)">
					<image class="voice-ico" :class="{ playing: playingId === msg.id }" :src="toSrc(SVG_MIC_W)"
						mode="aspectFit" />
					<text class="voice-dur" :class="{ mine: msg.role === 'me' }">{{ msg.duration }}''</text>
				</view>
				<image v-if="msg.role === 'me'" class="msg-avatar" :src="myAvatar" mode="aspectFill" />
			</view>
			<view :id="'msg-anchor'" class="msg-anchor"></view>
		</scroll-view>

		<!-- 表情面板 -->
		<view v-if="showEmoji" class="emoji-panel">
			<view class="emoji-grid">
				<text class="emoji-cell" v-for="emo in emojiList" :key="emo" @click="insertEmoji(emo)">{{ emo }}</text>
			</view>
		</view>

		<!-- 底部输入栏 -->
		<view class="input-bar" :style="{ paddingBottom: 16 + safeBottom + 'px' }">
			<view class="input-row">
				<view class="round-btn" :class="{ active: voiceMode }" @click="toggleVoiceMode">
					<image class="round-ico" :src="toSrc(SVG_MIC)" mode="aspectFit" />
				</view>
				<!-- 语音模式：按住说话 -->
				<view v-if="voiceMode" class="ipt-pill voice-hold" @touchstart.prevent="startRecord"
					@touchend="stopRecord">
					<text class="voice-hold-txt">{{ recording ? '松开发送' : '按住说话' }}</text>
				</view>
				<view v-else class="ipt-pill">
					<input class="ipt" v-model="draft" placeholder="发点什么..." placeholder-class="ipt-ph"
						confirm-type="send" :adjust-position="true" @confirm="onSend" />
				</view>
				<view class="round-btn" @click="toggleEmoji">
					<image class="round-ico" :src="toSrc(SVG_EMOJI)" mode="aspectFit" />
				</view>
				<view class="round-btn" @click="chooseImage">
					<image class="round-ico" :src="toSrc(SVG_IMAGE)" mode="aspectFit" />
				</view>
				<view class="round-btn send" @click="onSend">
					<image class="round-ico" :src="toSrc(SVG_SEND)" mode="aspectFit" />
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import { useUserStore } from '@/store/user.js'
	import { backOrFallback } from '@/common/nav-back.js'

	const toSrc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

	const SVG_BACK =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M19 12H5'/><path d='M12 19l-7-7 7-7'/></svg>"

	const SVG_MORE =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='#111111'><circle cx='5' cy='12' r='1.8'/><circle cx='12' cy='12' r='1.8'/><circle cx='19' cy='12' r='1.8'/></svg>"

	const SVG_MIC =
		"<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><rect x='9' y='2' width='6' height='12' rx='3'/><path d='M5 10v1a7 7 0 0 0 14 0v-1'/><path d='M12 18v4'/></svg>"

	const SVG_MIC_W =
		"<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><rect x='9' y='2' width='6' height='12' rx='3'/><path d='M5 10v1a7 7 0 0 0 14 0v-1'/><path d='M12 18v4'/></svg>"

	const SVG_EMOJI =
		"<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><circle cx='12' cy='12' r='9'/><path d='M8.5 14.5c.9 1.2 2.1 1.8 3.5 1.8s2.6-.6 3.5-1.8'/><circle cx='9' cy='9.5' r='0.9' fill='#111111' stroke='none'/><circle cx='15' cy='9.5' r='0.9' fill='#111111' stroke='none'/></svg>"

	const SVG_IMAGE =
		"<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><rect x='3' y='3' width='18' height='18' rx='3'/><circle cx='9' cy='9' r='2'/><path d='M21 15l-5-5-8 9'/></svg>"

	const SVG_SEND =
		"<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22' viewBox='0 0 24 24' fill='#ffffff'><path d='M3.4 20.6L22 12 3.4 3.4l2.8 7.2L16 12l-9.8 1.4z'/></svg>"

	let uid = 100

	export default {
		data() {
			return {
				SVG_BACK,
				SVG_MORE,
				SVG_MIC,
				SVG_MIC_W,
				SVG_EMOJI,
				SVG_IMAGE,
				SVG_SEND,
				statusBarHeight: 0,
				safeBottom: 0,
				peerName: '',
				peerAvatar: '',
				peerOnline: false,
				isAi: false,
				peerUserId: '',
				myAvatar: '/static/icon/avatar.png',
				draft: '',
				anchorId: '',
				voiceMode: false,
				recording: false,
				playingId: null,
				showEmoji: false,
				msgList: [{
						id: 1,
						role: 'peer',
						type: 'text',
						text: '嗨，要不要一起听首歌？'
					},
					{
						id: 2,
						role: 'me',
						type: 'text',
						text: '好呀！刚好戴着手表和耳机，我点进来了'
					},
					{
						id: 3,
						role: 'peer',
						type: 'text',
						text: '这首副歌超级好听，戴上耳机沉浸感拉满！'
					}
				],
				emojiList: ['😊', '😂', '🥰', '😎', '🤔', '😴', '😭', '🤩', '😍', '😜', '🙄', '😮', '🥳', '😡', '👍', '👏', '🙏', '🤝', '💪', '🔥', '❤️', '💔', '✨', '🎵', '🎧', '🎤', '🌙', '☀️', '🌈', '⭐', '🎈', '🎁']
			}
		},
		onLoad(options) {
			try {
				const info = uni.getSystemInfoSync()
				this.statusBarHeight = Number(info.statusBarHeight || 0)
				this.safeBottom = Number(info.safeAreaInsets && info.safeAreaInsets.bottom || 0)
			} catch (e) {}
			this.peerName = decodeURIComponent(options.name || '')
			this.peerAvatar = decodeURIComponent(options.avatar || '')
			this.peerOnline = options.online === '1'
			this.isAi = options.isAi === '1'
			this.peerUserId = options.userId || ''
			if (!this.peerAvatar) {
				this.peerAvatar = '/static/role/role1.png'
			}
			// 使用当前登录用户头像
			try {
				const info = (useUserStore() && useUserStore().userInfo) || null
				if (info && info.avatar) {
					this.myAvatar = info.avatar
				}
			} catch (e) {}
			// #ifndef H5
			this.recorder = uni.getRecorderManager()
			this.recorder.onStop((res) => {
				this.onRecordStop(res)
			})
			// #endif
			// 接收聊天设置页的清空事件
			uni.$on('chat-clear', this.onClearMsgs)
		},
		onUnload() {
			uni.$off('chat-clear', this.onClearMsgs)
			this.stopPlay()
		},
		methods: {
			toSrc,
			onClearMsgs() {
				this.msgList = []
			},
			onBack() {
				backOrFallback('/pages/message/message')
			},
			onMore() {
				uni.navigateTo({
					url: '/pages/message/chat-settings?name=' + encodeURIComponent(this.peerName) +
						'&avatar=' + encodeURIComponent(this.peerAvatar) +
						'&userId=' + (this.peerUserId || '')
				})
			},
			scrollBottom() {
				this.$nextTick(() => {
					const last = this.msgList[this.msgList.length - 1]
					if (last) {
						this.anchorId = 'msg-' + last.id
					}
				})
			},
			pushMsg(msg) {
				this.msgList.push(Object.assign({
					id: ++uid
				}, msg))
				this.scrollBottom()
			},
			onSend() {
				const text = (this.draft || '').trim()
				if (!text) return
				this.showEmoji = false
				this.pushMsg({
					role: 'me',
					type: 'text',
					text
				})
				this.draft = ''
				this.mockReply(text)
			},
			// 演示用自动回复
			mockReply() {
				setTimeout(() => {
					const replies = this.isAi ? [
						'今晚的风很适合听点轻摇滚，要试试吗？',
						'我在呢，想听点什么？',
						'给你推荐一首新歌，戴上耳机试试～'
					] : [
						'哈哈，是吧！',
						'这首也超好听，推荐给你～',
						'等等，我马上建个听歌房！'
					]
					const text = replies[Math.floor(Math.random() * replies.length)]
					this.pushMsg({
						role: 'peer',
						type: 'text',
						text
					})
				}, 1000)
			},
			toggleEmoji() {
				this.showEmoji = !this.showEmoji
				if (this.showEmoji) {
					uni.hideKeyboard()
				}
			},
			insertEmoji(emo) {
				this.draft = (this.draft || '') + emo
			},
			previewImage(url) {
				uni.previewImage({
					urls: [url]
				})
			},
			chooseImage() {
				this.showEmoji = false
				uni.chooseImage({
					count: 1,
					success: (res) => {
						const filePath = res.tempFilePaths && res.tempFilePaths[0]
						if (!filePath) return
						this.pushMsg({
							role: 'me',
							type: 'image',
							image: filePath
						})
					}
				})
			},
			// 语音模式
			toggleVoiceMode() {
				this.voiceMode = !this.voiceMode
				this.showEmoji = false
				// #ifdef H5
				if (this.voiceMode) {
					uni.showToast({
						title: '当前环境不支持录音，请在App内使用',
						icon: 'none'
					})
				}
				// #endif
			},
			startRecord() {
				// #ifndef H5
				if (this.recording) return
				this.recording = true
				this._recordStart = Date.now()
				this.recorder.start({
					format: 'mp3'
				})
				// #endif
			},
			stopRecord() {
				// #ifndef H5
				if (!this.recording) return
				this.recording = false
				const dur = Math.round((Date.now() - this._recordStart) / 1000)
				if (dur < 1) {
					this.recorder.stop()
					uni.showToast({
						title: '说话时间太短',
						icon: 'none'
					})
					return
				}
				this._recordDur = Math.min(dur, 60)
				this.recorder.stop()
				// #endif
			},
			onRecordStop(res) {
				if (!res || !res.tempFilePath) return
				this.pushMsg({
					role: 'me',
					type: 'voice',
					duration: this._recordDur || 1,
					voice: res.tempFilePath
				})
			},
			playVoice(msg) {
				// #ifdef H5
				uni.showToast({
					title: '当前环境不支持语音播放，请在App内使用',
					icon: 'none'
				})
				return
				// #endif
				if (this.playingId === msg.id) {
					this.stopPlay()
					return
				}
				this.stopPlay()
				this.playingId = msg.id
				this._audio = uni.createInnerAudioContext()
				this._audio.src = msg.voice
				this._audio.onEnded(() => {
					this.playingId = null
				})
				this._audio.onError(() => {
					this.playingId = null
				})
				this._audio.play()
			},
			stopPlay() {
				if (this._audio) {
					try {
						this._audio.stop()
					} catch (e) {}
					this._audio = null
				}
				this.playingId = null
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
		height: 100vh;
		background: #f5f6f8;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
	}

	/* 顶部导航 */
	.nav {
		display: flex;
		align-items: center;
		gap: 20rpx;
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

	.nav-avatar {
		width: 72rpx;
		height: 72rpx;
		border-radius: 50%;
		background: #eee;
		flex-shrink: 0;
	}

	.nav-peer {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 4rpx;
	}

	.nav-name {
		font-size: 32rpx;
		font-weight: 600;
		color: #111;
	}

	.nav-status {
		font-size: 22rpx;
		color: #9a9a9a;
	}

	.nav-status.online {
		color: #35d07f;
	}

	.nav-more {
		width: 64rpx;
		height: 64rpx;
		display: flex;
		align-items: center;
		justify-content: flex-end;
	}

	.nav-more-ico {
		width: 44rpx;
		height: 44rpx;
	}

	/* 消息列表 */
	.msg-list {
		flex: 1;
		min-height: 0;
		padding: 24rpx 24rpx 12rpx;
		box-sizing: border-box;
	}

	.time-pill {
		margin: 8rpx auto 24rpx;
		padding: 0;
		width: max-content;
	}

	.time-pill-txt {
		font-size: 22rpx;
		color: #9a9a9a;
	}

	.msg-item {
		display: flex;
		align-items: flex-start;
		gap: 16rpx;
		margin-bottom: 32rpx;
	}

	.msg-item.mine {
		justify-content: flex-end;
	}

	.msg-avatar {
		width: 72rpx;
		height: 72rpx;
		border-radius: 50%;
		background: #eee;
		flex-shrink: 0;
	}

	.bubble {
		max-width: 440rpx;
		background: #ffffff;
		border-radius: 28rpx;
		padding: 24rpx 32rpx;
	}

	.bubble-txt {
		font-size: 28rpx;
		color: #111;
		line-height: 1.5;
		word-break: break-all;
	}

	.bubble.mine {
		background: #111111;
	}

	.bubble-txt.mine {
		color: #ffffff;
	}

	.bubble-img {
		width: 320rpx;
		height: 320rpx;
		border-radius: 24rpx;
		background: #eee;
	}

	/* 语音气泡 */
	.voice-bubble {
		display: flex;
		align-items: center;
		gap: 14rpx;
		padding: 24rpx 28rpx;
	}

	.voice-ico {
		width: 32rpx;
		height: 32rpx;
	}

	.voice-ico.playing {
		opacity: 0.5;
	}

	.voice-dur {
		font-size: 26rpx;
		color: #111;
	}

	.voice-dur.mine {
		color: #ffffff;
	}

	.msg-anchor {
		height: 4rpx;
	}

	/* 表情面板 */
	.emoji-panel {
		background: #ffffff;
		border-radius: 32rpx 32rpx 0 0;
		padding: 24rpx 24rpx 16rpx;
		box-shadow: 0 -6rpx 24rpx rgba(17, 17, 17, 0.06);
	}

	.emoji-grid {
		display: flex;
		flex-wrap: wrap;
	}

	.emoji-cell {
		width: 14.28%;
		text-align: center;
		font-size: 52rpx;
		line-height: 96rpx;
	}

	/* 底部输入栏 */
	.input-bar {
		background: #ffffff;
		border-radius: 40rpx 40rpx 0 0;
		padding: 20rpx 24rpx 0;
		box-shadow: 0 -6rpx 24rpx rgba(17, 17, 17, 0.06);
	}

	.input-row {
		display: flex;
		align-items: center;
		gap: 16rpx;
	}

	.round-btn {
		width: 72rpx;
		height: 72rpx;
		border-radius: 50%;
		background: #f2f2f4;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.round-btn.active {
		background: #111111;
	}

	.round-btn.active .round-ico {
		filter: invert(1);
	}

	.round-ico {
		width: 40rpx;
		height: 40rpx;
	}

	.round-btn.send {
		background: #111111;
	}

	.ipt-pill {
		flex: 1;
		min-width: 0;
		height: 72rpx;
		background: #f2f2f4;
		border-radius: 999rpx;
		display: flex;
		align-items: center;
		padding: 0 32rpx;
		box-sizing: border-box;
	}

	.ipt {
		flex: 1;
		height: 100%;
		font-size: 28rpx;
		color: #111;
		background-color: transparent;
	}

	.ipt-ph {
		color: #b0b0b0;
		font-size: 28rpx;
	}

	.voice-hold {
		justify-content: center;
	}

	.voice-hold-txt {
		font-size: 28rpx;
		color: #111;
		font-weight: 500;
	}
</style>
