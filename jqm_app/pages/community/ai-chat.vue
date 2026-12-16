<template>
	<view class="page">
		<image class="page-bg" :src="pageBgSrc" mode="aspectFill"></image>
		<view class="page-shade"></view>

		<view class="status-bar"></view>

		<!-- 顶部 -->
		<view class="nav">
			<view class="back" hover-class="hover-dim" @click="goBack">
				<view class="back-arrow"></view>
			</view>
			<view v-if="character" class="profile-pill" hover-class="pill-hover" @click="openProfile">
				<image class="pill-avatar" :src="character.avatar" mode="aspectFill"></image>
				<view class="pill-info">
					<text class="pill-name">{{ character.name }}</text>
					<text class="pill-role">{{ character.role }}</text>
				</view>
				<view v-if="isPersonalCharacter" class="pill-creator" hover-class="pill-creator-hover"
					@click.stop="openCreator">
					<image class="pill-creator-avatar" :src="creatorAvatar" mode="aspectFill"></image>
					<text class="pill-creator-name">{{ creatorName }}</text>
				</view>
			</view>
			<view v-if="character" class="nav-actions">
				<view class="nav-action" hover-class="hover-dim" @click="onSearch">
					<image class="nav-icon" src="/static/community/search.svg" mode="aspectFit"></image>
					<text class="nav-label">搜索</text>
				</view>
				<view class="nav-action" hover-class="hover-dim" @click="toggleLike">
					<view class="nav-heart" :class="{ liked: character.liked }"></view>
					<text class="nav-label">{{ likesText }}</text>
				</view>
				<view class="nav-action" hover-class="hover-dim" @click="onHistory">
					<image class="nav-icon" src="/static/community/history.svg" mode="aspectFit"></image>
					<text class="nav-label">历史</text>
				</view>
			</view>
		</view>

		<text v-if="character" class="ai-mark">{{ character.watermark || '内容由 AI 生成' }}</text>

		<!-- 人设卡 -->
		<view v-if="character && showPersona" class="persona-card" @click="hidePersona">
			<view v-for="item in character.persona" :key="item.label" class="persona-line">
				<text class="persona-label">{{ item.label }}：</text>
				<text class="persona-value">{{ item.value }}</text>
			</view>
		</view>

		<!-- 消息 -->
		<view v-if="character" class="chat-area">
			<scroll-view class="chat-scroll" scroll-y :scroll-into-view="scrollTarget" scroll-with-animation>
				<view class="chat-inner">
					<text v-if="timeLabel" class="time-divider">{{ timeLabel }}</text>
					<view v-for="item in messages" :key="item.id" class="msg" :class="item.role">
						<text class="bubble" :class="item.role">{{ item.text }}</text>
					</view>
					<view v-if="typing" id="chat-typing" class="msg ai">
						<view class="typing-bubble">
							<view class="typing-dot"></view>
							<view class="typing-dot"></view>
							<view class="typing-dot"></view>
						</view>
					</view>
					<view id="chat-bottom" class="chat-bottom-space"></view>
				</view>
			</scroll-view>
		</view>

		<!-- 语音播报 -->
		<view v-if="character && latestAiMessage" class="voice-replay" hover-class="hover-dim" @click="playLatest">
			<image class="voice-icon" src="/static/community/vector_5.png" mode="aspectFit"></image>
		</view>

		<!-- 录音浮层 -->
		<view v-if="recording" class="record-overlay">
			<view class="record-wave">
				<view v-for="n in 5" :key="n" class="record-bar" :style="{ animationDelay: (n * 0.08) + 's' }"></view>
			</view>
			<text class="record-text">正在聆听 {{ recordSeconds }}s，松开发送</text>
		</view>

		<!-- 角色详情弹层：整屏背景同聊天页一样铺满图片 -->
		<view v-if="profileVisible && character" class="profile-mask" @click="closeProfile">
			<view class="profile-sheet" @click.stop>
				<image class="profile-bg" :src="character.cover" mode="aspectFill"></image>
				<view class="profile-shade"></view>
				<view class="profile-nav">
					<view class="profile-back" hover-class="hover-dim" @click="closeProfile">
						<view class="profile-back-arrow"></view>
					</view>
					<view class="profile-more" hover-class="hover-dim" @click="onMore">
						<view class="profile-dot"></view>
						<view class="profile-dot"></view>
						<view class="profile-dot"></view>
					</view>
				</view>
				<!-- 角色名固定展示，不参与内容滚动 -->
				<view class="profile-hero">
					<image class="hero-line" src="/static/community/name-left.svg" mode="aspectFit"></image>
					<text class="hero-name">{{ displayName }}</text>
					<image class="hero-line" src="/static/community/name-right.svg" mode="aspectFit"></image>
				</view>
				<!-- 分隔装饰固定展示，不参与内容滚动 -->
				<image class="hero-star" src="/static/community/split.svg" mode="aspectFit"></image>
				<!-- 查看设定固定在底部，不参与内容滚动 -->
				<view v-if="settingText" class="profile-footer">
					<view class="view-setting" hover-class="hover-dim" @click="openCard">
						<text class="view-setting-text">查看设定</text>
						<text class="view-setting-arrow">›</text>
					</view>
					<image class="view-setting-split" src="/static/community/split_2.svg" mode="aspectFit"></image>
				</view>
				<scroll-view class="profile-body" scroll-y :show-scrollbar="false">

					<view class="info-row">
						<image class="info-icon" src="/static/community/icon_author.png" mode="aspectFit"></image>
						<text class="info-label">原创作者</text>
						<view class="info-divider"></view>
						<text class="info-value creator">{{ creatorName }}</text>
					</view>
					<view class="info-row">
							<image class="info-icon" src="/static/community/icon_voice.png" mode="aspectFit"></image>
						<text class="info-label">角色音色</text>
						<view class="info-divider"></view>
						<text class="info-value">{{ character.voice || '暂无音色说明' }}</text>
					</view>
					<view class="info-row">
						<image class="info-icon" src="/static/community/icon_setting.png" mode="aspectFit"></image>
						<text class="info-label">设定</text>
						<view class="info-divider"></view>
						<text class="info-value clamp-4">{{ settingText }}</text>
					</view>
					<view class="info-row">
						<image class="info-icon" src="/static/community/icon_quote.png" mode="aspectFit"></image>
						<text class="info-label">开场白</text>
						<view class="info-divider"></view>
						<text class="info-value clamp-4">{{ character.opening || '暂无开场白' }}</text>
					</view>
				</scroll-view>
			</view>
		</view>

		<!-- 底部输入 -->
		<view v-if="character" class="input-bar">
			<view class="input-pill">
				<view class="call-btn" hover-class="hover-dim" @click="goCall">
					<image class="call-icon" src="/static/icon/phone.png" mode="aspectFit"></image>
				</view>

				<input v-if="inputMode === 'text'" class="chat-input" v-model="inputText" :focus="inputFocused"
					placeholder="说点什么..." placeholder-class="chat-ph" confirm-type="send" :maxlength="500"
					:cursor-spacing="24" @confirm="onSend" @blur="inputFocused = false" />
				<text v-else class="hold-tip" @touchstart.stop="onVoiceStart" @touchend.stop="onVoiceEnd"
					@touchcancel.stop="onVoiceCancel">{{ recording ? '松开 发送' : '按住说话' }}</text>

				<view v-if="inputMode === 'text' && inputText.trim()" class="send-btn" hover-class="hover-dim"
					@click="onSend">
					<text class="send-text">发送</text>
				</view>
				<view class="round-btn" hover-class="hover-dim" @click="toggleInputMode">
					<image class="round-icon" src="/static/community/keyboard.svg" mode="aspectFit"></image>
				</view>
				<view class="round-btn" hover-class="hover-dim" @click="onAdd">
					<image class="round-icon" src="/static/community/add.svg" mode="aspectFit"></image>
				</view>
			</view>
		</view>

		<view v-if="!character" class="loading">
			<text class="loading-text">正在接通…</text>
		</view>
	</view>
</template>

<script>
	import {
		getAiCharacter,
		getAiMessages,
		sendAiMessage,
		triggerZimReply,
		recognizeVoice,
		likeAiCharacter
	} from '@/api/community.js'
	import {
		formatCount
	} from '@/common/format.js'
	import {
		startRecord,
		stopRecord,
		cancelRecord
	} from '@/common/voice-record.js'
	import {
		ensureZimLogin,
		onZimMessage,
		sendZimText,
		getZimUser,
		ZIM_CONV
	} from '@/common/zim.js'
	import * as communityMock from '@/api/mock/community.mock.js'

	/**
	 * AI 对话页
	 * 文本聊天走即构 ZIM：客户端登录 ZIM，向角色机器人发送单聊消息；
	 * 后端以机器人身份分段推送回复，页面按段追加，呈现流式效果。
	 * 本地未配置 ZIM 机器人回调时使用 http 模式：ZIM 发消息后调用 /zim-reply 触发后端推送。
	 */
	export default {
		data() {
			return {
				characterId: '',
				// 页面背景：首页内容元素（卡片）传入的图片，优先于角色 cover
				bgImage: '',
				backUrl: '',
				// 角色接口不可用时回退演示角色，消息收发同步走本地 mock
				useMockChat: false,
				character: null,
				messages: [],
				showPersona: true,
				typing: false,
				sending: false,
				inputMode: 'voice',
				inputText: '',
				inputFocused: false,
				recording: false,
				recordStartAt: 0,
				recordSeconds: 0,
				recordTimer: null,
				profileVisible: false,
				scrollTarget: '',
				audioCtx: null,
				androidTts: null,
				lastSpokenId: '',
				zimReady: false,
				zimBotId: '',
				zimMode: 'http',
				zimAwaitReply: false,
				zimOffMessage: null,
				zimStreaming: false,
				zimFinalizeTimer: null,
				zimReplyTimeout: null
			}
		},
		computed: {
			likesText() {
				return this.character ? formatCount(this.character.stats.likes) : '0'
			},
			pageBgSrc() {
				if (this.bgImage) return this.bgImage
				if (this.character && this.character.cover) return this.character.cover
				return '/static/community/thumb_cover_ai.jpg'
			},
			displayName() {
				const name = (this.character && this.character.name) || ''
				return name.replace(/[（(].*$/, '').trim() || name
			},
			creatorName() {
				return (this.character && this.character.creator && this.character.creator.name) || '官方'
			},
			isPersonalCharacter() {
				const creator = this.character && this.character.creator
				return !!(this.character && this.character.personal && creator && creator.id)
			},
			creatorAvatar() {
				const creator = this.character && this.character.creator
				return (creator && creator.avatar) || '/static/icon/avatar.png'
			},
			settingText() {
				if (!this.character) return ''
				return this.character.setting || this.character.intro || ''
			},
			timeLabel() {
				const first = this.messages.find(item => item.time)
				return first ? first.time : ''
			},
			latestAiMessage() {
				for (let i = this.messages.length - 1; i >= 0; i -= 1) {
					if (this.messages[i].role === 'ai') return this.messages[i]
				}
				return null
			}
		},
		onLoad(options = {}) {
			this.characterId = String(options.id || options.characterId || '')
			this.bgImage = decodeURIComponent(String(options.bg || ''))
			try {
				this.backUrl = decodeURIComponent(String(options.back || ''))
			} catch (e) {
				this.backUrl = String(options.back || '')
			}
			if (!this.characterId) {
				uni.showToast({
					title: '缺少角色 ID',
					icon: 'none'
				})
				return
			}
			this.load()
		},
		onUnload() {
			this.clearRecordTimer()
			cancelRecord()
			this.clearZimTimers()
			if (this.zimOffMessage) {
				this.zimOffMessage()
				this.zimOffMessage = null
			}
			if (this.audioCtx) {
				this.audioCtx.destroy()
				this.audioCtx = null
			}
			if (this.androidTts) {
				try { this.androidTts.shutdown() } catch (e) {}
				this.androidTts = null
			}
		},
		methods: {
			load() {
				Promise.all([
					getAiCharacter({
						id: this.characterId
					}),
					getAiMessages({
						characterId: this.characterId
					})
				]).then(res => {
					this.applyCharacter(res[0] || {}, res[1] || [])
				}).catch(err => {
					// 首页内容元素暂未接入 AI 角色接口：带卡片背景时回退演示角色，保证页面可用
					if (!this.bgImage) {
						uni.showToast({
							title: (err && err.message) || '角色加载失败',
							icon: 'none'
						})
						return
					}
					Promise.all([
						communityMock.fetchAiCharacter({
							id: 'ai_qiye'
						}),
						communityMock.fetchAiMessages({
							characterId: 'ai_qiye'
						})
					]).then(res => {
						this.useMockChat = true
						this.applyCharacter(res[0] || {}, res[1] || [])
					}).catch(() => {
						uni.showToast({
							title: '角色加载失败',
							icon: 'none'
						})
					})
				})
			},
			applyCharacter(character, messages) {
				if (this.bgImage) {
					// 背景与头像兜底使用内容元素的图片
					character.cover = this.bgImage
					if (!character.avatar) character.avatar = this.bgImage
				} else {
					if (!character.cover) character.cover = '/static/community/thumb_cover_ai.jpg'
					if (!character.avatar) character.avatar = '/static/role/role1.png'
				}
				this.character = character
				this.messages = messages
				this.zimBotId = (this.character && this.character.zimBotId) || ''
				this.zimMode = (this.character && this.character.zimMode) || 'http'
				this.initZimChat()
				this.$nextTick(() => {
					this.scrollToBottom()
				})
			},
			initZimChat() {
				if (!this.zimBotId) return
				this.zimOffMessage = onZimMessage(msg => this.onZimMessage(msg))
				ensureZimLogin().then(() => {
					this.zimReady = true
				}).catch(err => {
					this.zimReady = false
					console.warn('[ai-chat] ZIM 登录失败，回退 HTTP', err && err.message)
				})
			},
			onZimMessage(msg) {
				if (!msg || msg.conversationType !== ZIM_CONV.PEER) return
				// 只接收本次发送后的回复，避免把登录时下发的历史/离线消息重复追加
				if (!this.zimAwaitReply) return
				// 注意：ZIM Web/UTS 对服务端机器人消息的 direction 也可能为 1，
				// 不能按 direction 过滤，否则会丢掉机器人回复；这里按发送者判断。
				const from = msg.conversationID || msg.fromUserID || msg.senderUserID || ''
				if (this.zimBotId && from && from !== this.zimBotId) return
				if (this.zimBotId && msg.senderUserID && msg.senderUserID !== this.zimBotId) return
				const text = typeof msg.message === 'string'
					? msg.message
					: (msg.message && msg.message.message) || ''
				if (!text) return
				this.appendZimChunk(text)
			},
			appendZimChunk(text) {
				this.clearZimTimers()
				this.typing = false
				let target = null
				for (let i = this.messages.length - 1; i >= 0; i -= 1) {
					if (this.messages[i].streaming) {
						target = this.messages[i]
						break
					}
				}
				if (!target) {
					target = {
						id: 'zim_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
						role: 'ai',
						text: '',
						streaming: true
					}
					this.messages.push(target)
					this.zimStreaming = true
				}
				target.text += text
				this.$nextTick(() => this.scrollToBottom())
				this.zimFinalizeTimer = setTimeout(() => {
					this.finalizeZimStream()
				}, 1500)
			},
			finalizeZimStream() {
				this.zimStreaming = false
				this.zimAwaitReply = false
				this.typing = false
				this.sending = false
				this.messages.forEach(item => {
					if (item.streaming) item.streaming = false
				})
				const last = this.latestAiMessage
				if (last) this.playReply(last)
				this.clearZimTimers()
				this.$nextTick(() => this.scrollToBottom())
			},
			playReply(message) {
				if (!message || this.lastSpokenId === message.id) return
				this.lastSpokenId = message.id
				if (message.audioUrl) {
					if (!this.audioCtx) this.audioCtx = uni.createInnerAudioContext()
					this.audioCtx.src = message.audioUrl
					this.audioCtx.play()
					return
				}
				this.speakText(message.text)
			},
			async speakText(text) {
				const content = String(text || '').trim()
				if (!content) return false
				// #ifdef APP-PLUS
				try {
					if (plus && plus.speech) {
						if (typeof plus.speech.startSpeak === 'function') {
							plus.speech.startSpeak(content)
							return true
						}
						if (typeof plus.speech.speak === 'function') {
							plus.speech.speak({ content })
							return true
						}
					}
				} catch (e) {}
				try {
					if (plus && plus.android) {
						const main = plus.android.runtimeMainActivity()
						const TextToSpeech = plus.android.importClass('android.speech.tts.TextToSpeech')
						const Locale = plus.android.importClass('java.util.Locale')
						if (this.androidTts) {
							this.androidTts.speak(content, TextToSpeech.QUEUE_FLUSH, null, 'rikalm_tts')
							return true
						}
						this.androidTts = new TextToSpeech(main, new TextToSpeech.OnInitListener({
							onInit: status => {
								try {
									this.androidTts.setLanguage(Locale.CHINA)
									this.androidTts.speak(content, TextToSpeech.QUEUE_FLUSH, null, 'rikalm_tts')
								} catch (e) {}
							}
						}))
						return true
					}
				} catch (e) {}
				// #endif
				// #ifdef H5
				try {
					if (typeof window !== 'undefined' && window.speechSynthesis) {
						window.speechSynthesis.cancel()
						const utterance = new SpeechSynthesisUtterance(content)
						utterance.lang = 'zh-CN'
						utterance.rate = 1
						window.speechSynthesis.speak(utterance)
						return true
					}
				} catch (e) {}
				// #endif
				uni.showToast({ title: '当前设备暂不支持语音播报', icon: 'none' })
				return false
			},
			clearZimTimers() {
				if (this.zimFinalizeTimer) {
					clearTimeout(this.zimFinalizeTimer)
					this.zimFinalizeTimer = null
				}
				if (this.zimReplyTimeout) {
					clearTimeout(this.zimReplyTimeout)
					this.zimReplyTimeout = null
				}
			},
			startZimReplyTimeout() {
				if (this.zimReplyTimeout) clearTimeout(this.zimReplyTimeout)
				this.zimReplyTimeout = setTimeout(() => {
					if (!this.sending || this.zimStreaming) return
					this.zimAwaitReply = false
					this.typing = false
					this.sending = false
					uni.showToast({
						title: 'AI 回复超时，请重试',
						icon: 'none'
					})
				}, 35000)
			},
			scrollToBottom(target) {
				const next = target || 'chat-bottom'
				this.scrollTarget = ''
				this.$nextTick(() => {
					this.scrollTarget = next
				})
			},
			hidePersona() {
				this.showPersona = false
			},
			onSend() {
				const content = this.inputText.trim()
				if (!content) return
				this.sendText(content)
			},
			sendText(content) {
				const text = String(content || '').trim()
				if (!text || this.sending) return
				if (this.inputMode === 'text' && typeof uni.hideKeyboard === 'function') uni.hideKeyboard()
				this.messages.push({
					id: 'local_' + Date.now(),
					role: 'user',
					text
				})
				this.inputText = ''
				this.sending = true
				this.typing = true
				this.showPersona = false
				this.scrollToBottom('chat-typing')
				if (this.zimReady && this.zimBotId) {
					this.sendViaZim(text)
				} else {
					this.sendViaHttp(text)
				}
			},
			sendViaZim(text) {
				const zimUserId = getZimUser().userID
				this.zimAwaitReply = true
				sendZimText(text, this.zimBotId, ZIM_CONV.PEER).then(() => {
					this.startZimReplyTimeout()
					if (this.zimMode === 'callback') return
					triggerZimReply({
						characterId: this.characterId,
						content: text,
						zimUserId
					}).catch(err => {
						this.zimAwaitReply = false
						this.typing = false
						this.sending = false
						uni.showToast({
							title: (err && err.message) || 'AI 回复触发失败',
							icon: 'none'
						})
					})
				}).catch(err => {
					console.warn('[ai-chat] ZIM 发送失败，回退 HTTP', err && err.message)
					this.sendViaHttp(text)
				})
			},
			sendViaHttp(text) {
				this.zimAwaitReply = false
				// 回退演示角色时消息走本地 mock，真实角色走后端接口
				const request = this.useMockChat
					? communityMock.createAiMessage({
						characterId: 'ai_qiye',
						content: text
					})
					: sendAiMessage({
						characterId: this.characterId,
						content: text
					})
				request.then(reply => {
					if (reply) {
						this.messages.push(reply)
						this.playReply(reply)
					}
					this.typing = false
					this.sending = false
					this.scrollToBottom()
				}).catch(err => {
					this.typing = false
					this.sending = false
					uni.showToast({
						title: (err && err.message) || '发送失败，请重试',
						icon: 'none'
					})
				})
			},
			toggleInputMode() {
				if (this.inputMode === 'voice') {
					this.inputMode = 'text'
					this.$nextTick(() => {
						this.inputFocused = true
					})
					return
				}
				this.inputFocused = false
				this.inputMode = 'voice'
				if (typeof uni.hideKeyboard === 'function') uni.hideKeyboard()
			},
			onVoiceStart() {
				if (this.inputMode !== 'voice' || this.sending) return
				this.recording = true
				this.recordStartAt = Date.now()
				this.recordSeconds = 0
				this.startRecordTimer()
				startRecord({
					onError: () => {}
				})
			},
			async onVoiceEnd() {
				if (!this.recording) return
				const elapsed = Date.now() - this.recordStartAt
				const duration = Math.max(1, Math.round(elapsed / 1000))
				this.recording = false
				this.clearRecordTimer()
				const filePath = await stopRecord()
				if (elapsed < 400) {
					uni.showToast({
						title: '按住说话，松开转文字',
						icon: 'none'
					})
					return
				}
				if (!filePath) {
					uni.showToast({
						title: '录音失败，请检查麦克风权限或改用文字输入',
						icon: 'none'
					})
					return
				}
				this.dictate(duration, filePath)
			},
			onVoiceCancel() {
				if (!this.recording) return
				this.recording = false
				this.clearRecordTimer()
				cancelRecord()
			},
			startRecordTimer() {
				this.clearRecordTimer()
				this.recordTimer = setInterval(() => {
					if (!this.recording) return
					this.recordSeconds += 1
				}, 1000)
			},
			clearRecordTimer() {
				if (this.recordTimer) {
					clearInterval(this.recordTimer)
					this.recordTimer = null
				}
			},
			dictate(duration, filePath) {
				uni.showLoading({
					title: '识别中',
					mask: true
				})
				recognizeVoice({
					characterId: this.characterId,
					duration,
					filePath
				}).then(res => {
					uni.hideLoading()
					if (res && res.text) this.sendText(res.text)
				}).catch(err => {
					uni.hideLoading()
					uni.showToast({
						title: (err && err.message) || '语音识别失败，请重试',
						icon: 'none'
					})
				})
			},
			toggleLike() {
				if (!this.character) return
				const liked = !this.character.liked
				this.character.liked = liked
				this.character.stats.likes += liked ? 1 : -1
				likeAiCharacter({
					id: this.characterId,
					liked
				}).then(res => {
					if (res) {
						this.character.liked = res.liked
						this.character.stats = res.stats
					}
				}).catch(() => {
					this.character.liked = !liked
					this.character.stats.likes += liked ? -1 : 1
				})
			},
			playLatest() {
				const message = this.latestAiMessage
				if (!message) return
				this.lastSpokenId = ''
				this.playReply(message)
			},
			openProfile() {
				this.profileVisible = true
			},
			openCreator() {
				if (!this.isPersonalCharacter) return
				uni.navigateTo({
					url: '/pages/community/author-home?id=' + this.character.creator.id
				})
			},
			closeProfile() {
				this.profileVisible = false
			},
			openCard() {
				// 查看设定：打开角色图片的 3D 闪卡效果页
				this.profileVisible = false
				uni.navigateTo({
					url: '/pages/community/ai-card?img=' + encodeURIComponent(this.pageBgSrc)
				})
			},
			onMore() {
				uni.showActionSheet({
					itemList: ['分享角色', '举报'],
					success: () => {
						uni.showToast({
							title: '功能开发中',
							icon: 'none'
						})
					}
				})
			},
			goCall() {
				uni.navigateTo({
					url: '/pages/community/ai-call?id=' + encodeURIComponent(this.characterId)
				})
			},
			onSearch() {
				uni.showToast({
					title: '搜索功能开发中',
					icon: 'none'
				})
			},
			onHistory() {
				uni.showToast({
					title: '历史会话接口待接入',
					icon: 'none'
				})
			},
			onAdd() {
				uni.showActionSheet({
					itemList: ['拍照', '从相册选择'],
					success: () => {
						uni.showToast({
							title: '图片消息接口待接入',
							icon: 'none'
						})
					}
				})
			},
			goBack() {
				if (this.backUrl) {
					uni.redirectTo({ url: this.backUrl })
					return
				}
				const pages = getCurrentPages()
				if (pages && pages.length > 1) {
					uni.navigateBack({
						delta: 1
					})
					return
				}
				uni.reLaunch({
					url: '/pages/community/community'
				})
			}
		}
	}
</script>

<style scoped>
	.page {
		position: relative;
		height: 100vh;
		background: #050507;
		overflow: hidden;
	}

	.page-bg {
		position: absolute;
		left: 0;
		top: 0;
		width: 100%;
		height: 100%;
		z-index: 0;
	}

	.page-shade {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		background:
			linear-gradient(180deg, rgba(0, 0, 0, 0.55) 0%, rgba(0, 0, 0, 0.12) 22%, rgba(0, 0, 0, 0.08) 45%, rgba(5, 5, 7, 0.72) 88%, #050507 100%);
		z-index: 1;
	}

	.status-bar {
		position: relative;
		z-index: 2;
		height: var(--status-bar-height, 0);
	}

	/* ---------- 顶部 ---------- */
	.nav {
		position: relative;
		z-index: 9;
		display: flex;
		align-items: center;
		padding: 12rpx 24rpx 0;
	}

	.back {
		flex-shrink: 0;
		width: 56rpx;
		height: 56rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.back-arrow {
		width: 22rpx;
		height: 22rpx;
		border-left: 4rpx solid #ffffff;
		border-bottom: 4rpx solid #ffffff;
		border-radius: 2rpx;
		transform: rotate(45deg);
	}

	.profile-pill {
		flex: 1;
		min-width: 0;
		height: 68rpx;
		margin-left: 8rpx;
		padding: 4rpx 22rpx 4rpx 4rpx;
		display: flex;
		align-items: center;
		border-radius: 999rpx;
		background: rgba(255, 255, 255, 0.14);
		border: 1rpx solid rgba(255, 255, 255, 0.2);
		-webkit-backdrop-filter: blur(20rpx);
		backdrop-filter: blur(20rpx);
	}

	.pill-hover {
		background: rgba(255, 255, 255, 0.22);
	}

	.pill-avatar {
		width: 60rpx;
		height: 60rpx;
		border-radius: 50%;
		background: #2a2a2e;
	}

	.pill-info {
		flex: 1;
		min-width: 0;
		margin-left: 14rpx;
		display: flex;
		flex-direction: column;
	}

	.pill-name {
		font-size: 25rpx;
		font-weight: 600;
		color: #ffffff;
		line-height: 1.3;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.pill-role {
		margin-top: 4rpx;
		font-size: 18rpx;
		color: rgba(255, 255, 255, 0.55);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.pill-creator {
		flex-shrink: 0;
		max-width: 190rpx;
		display: flex;
		align-items: center;
		margin-left: 10rpx;
		padding-left: 14rpx;
		border-left: 1rpx solid rgba(255, 255, 255, 0.2);
	}

	.pill-creator-hover {
		opacity: 0.7;
	}

	.pill-creator-avatar {
		flex-shrink: 0;
		width: 36rpx;
		height: 36rpx;
		border-radius: 50%;
		margin-right: 8rpx;
		background: rgba(255, 255, 255, 0.2);
	}

	.pill-creator-name {
		font-size: 19rpx;
		color: rgba(255, 255, 255, 0.8);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.nav-actions {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		margin-left: 14rpx;
	}

	.nav-action {
		width: 64rpx;
		margin-left: 12rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.nav-label {
		margin-top: 6rpx;
		font-size: 17rpx;
		line-height: 1.2;
		color: rgba(255, 255, 255, 0.6);
	}

	.nav-icon {
		width: 34rpx;
		height: 34rpx;
	}

	/* 心形用 mask 着色：默认白色，点赞后变红 */
	.nav-heart {
		width: 38rpx;
		height: 32rpx;
		background-color: #ffffff;
		-webkit-mask: url('/static/community/like.svg') no-repeat center / contain;
		mask: url('/static/community/like.svg') no-repeat center / contain;
	}

	.nav-heart.liked {
		background-color: #ff3b5c;
	}

	.ai-mark {
		position: relative;
		z-index: 2;
		display: block;
		margin: 32rpx 0 0 28rpx;
		font-size: 18rpx;
		letter-spacing: 1rpx;
		color: rgba(255, 255, 255, 0.34);
	}

	/* ---------- 人设卡 ---------- */
	.persona-card {
		position: absolute;
		left: 84rpx;
		right: 84rpx;
		top: 39%;
		z-index: 8;
		padding: 22rpx 26rpx;
		border-radius: 24rpx;
		background: rgba(255, 255, 255, 0.13);
		border: 1rpx solid rgba(255, 255, 255, 0.2);
		-webkit-backdrop-filter: blur(24rpx);
		backdrop-filter: blur(24rpx);
		box-shadow: 0 16rpx 50rpx rgba(0, 0, 0, 0.25);
		animation: persona-in 0.32s ease-out;
	}

	@keyframes persona-in {
		from {
			opacity: 0;
			transform: translateY(16rpx);
		}

		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	.persona-line {
		display: block;
		margin-bottom: 8rpx;
	}

	.persona-line:last-child {
		margin-bottom: 0;
	}

	.persona-label {
		font-size: 23rpx;
		line-height: 1.85;
		color: rgba(255, 255, 255, 0.55);
	}

	.persona-value {
		font-size: 23rpx;
		line-height: 1.85;
		color: rgba(255, 255, 255, 0.92);
	}

	/* ---------- 消息 ---------- */
	.chat-area {
		position: absolute;
		left: 0;
		right: 0;
		top: 38%;
		bottom: calc(190rpx + env(safe-area-inset-bottom));
		z-index: 5;
	}

	.chat-scroll {
		height: 100%;
	}

	.chat-inner {
		min-height: 100%;
		box-sizing: border-box;
		padding: 20rpx 30rpx 10rpx;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
	}

	.time-divider {
		display: block;
		margin: 10rpx 0 26rpx;
		text-align: center;
		font-size: 19rpx;
		color: rgba(255, 255, 255, 0.5);
	}

	.msg {
		display: flex;
		margin-bottom: 22rpx;
	}

	.msg.user {
		justify-content: flex-end;
	}

	.msg.ai {
		justify-content: flex-start;
	}

	.bubble {
		max-width: 78%;
		padding: 20rpx 26rpx;
		border-radius: 22rpx;
		font-size: 26rpx;
		line-height: 1.72;
		-webkit-backdrop-filter: blur(16rpx);
		backdrop-filter: blur(16rpx);
		word-break: break-all;
	}

	.bubble.ai {
		color: rgba(255, 255, 255, 0.96);
		background: rgba(255, 255, 255, 0.17);
		border: 1rpx solid rgba(255, 255, 255, 0.18);
		border-top-left-radius: 6rpx;
	}

	.bubble.user {
		color: #ffffff;
		background: rgba(255, 255, 255, 0.28);
		border: 1rpx solid rgba(255, 255, 255, 0.22);
		border-top-right-radius: 6rpx;
	}

	.typing-bubble {
		display: flex;
		align-items: center;
		padding: 24rpx 28rpx;
		border-radius: 22rpx;
		border-top-left-radius: 6rpx;
		background: rgba(255, 255, 255, 0.17);
		border: 1rpx solid rgba(255, 255, 255, 0.18);
	}

	.typing-dot {
		width: 10rpx;
		height: 10rpx;
		margin-right: 10rpx;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.75);
		animation: typing-bounce 1s infinite ease-in-out;
	}

	.typing-dot:nth-child(2) {
		animation-delay: 0.15s;
	}

	.typing-dot:nth-child(3) {
		margin-right: 0;
		animation-delay: 0.3s;
	}

	@keyframes typing-bounce {

		0%,
		100% {
			transform: translateY(0);
			opacity: 0.4;
		}

		50% {
			transform: translateY(-6rpx);
			opacity: 1;
		}
	}

	.chat-bottom-space {
		height: 8rpx;
	}

	/* ---------- 播报 ---------- */
	.voice-replay {
		position: absolute;
		right: 30rpx;
		bottom: calc(202rpx + env(safe-area-inset-bottom));
		z-index: 7;
		width: 64rpx;
		height: 64rpx;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.16);
		border: 1rpx solid rgba(255, 255, 255, 0.2);
		-webkit-backdrop-filter: blur(16rpx);
		backdrop-filter: blur(16rpx);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.voice-icon {
		width: 30rpx;
		height: 30rpx;
	}

	/* ---------- 录音浮层 ---------- */
	.record-overlay {
		position: absolute;
		left: 50%;
		bottom: calc(210rpx + env(safe-area-inset-bottom));
		transform: translateX(-50%);
		z-index: 12;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 24rpx 36rpx;
		border-radius: 28rpx;
		background: rgba(18, 18, 22, 0.82);
		border: 1rpx solid rgba(255, 255, 255, 0.14);
		-webkit-backdrop-filter: blur(20rpx);
		backdrop-filter: blur(20rpx);
	}

	.record-wave {
		display: flex;
		align-items: center;
		height: 40rpx;
	}

	.record-bar {
		width: 6rpx;
		height: 14rpx;
		margin: 0 5rpx;
		border-radius: 4rpx;
		background: #ffffff;
		animation: record-wave 0.9s infinite ease-in-out;
	}

	@keyframes record-wave {

		0%,
		100% {
			transform: scaleY(0.5);
			opacity: 0.5;
		}

		50% {
			transform: scaleY(1.8);
			opacity: 1;
		}
	}

	.record-text {
		margin-top: 12rpx;
		font-size: 21rpx;
		color: rgba(255, 255, 255, 0.8);
	}

	/* ---------- 底部输入 ---------- */
	.input-bar {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 10;
		padding: 16rpx 24rpx;
		padding-bottom: calc(16rpx + env(safe-area-inset-bottom));
	}

	.input-pill {
		display: flex;
		align-items: center;
		height: 88rpx;
		padding: 0 14rpx 0 20rpx;
		border-radius: 999rpx;
		background: rgba(255, 255, 255, 0.14);
		border: 1rpx solid rgba(255, 255, 255, 0.22);
		-webkit-backdrop-filter: blur(24rpx);
		backdrop-filter: blur(24rpx);
	}

	.call-btn {
		flex-shrink: 0;
		width: 52rpx;
		height: 52rpx;
		margin-right: 10rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.call-icon {
		width: 36rpx;
		height: 36rpx;
	}

	.chat-input {
		flex: 1;
		height: 88rpx;
		font-size: 26rpx;
		color: #ffffff;
		/* 去掉 input 默认白色底，避免在玻璃胶囊里发白突兀 */
		background-color: transparent;
		border: none;
		outline: none;
	}

	.chat-ph {
		color: rgba(255, 255, 255, 0.5);
	}

	.hold-tip {
		flex: 1;
		text-align: center;
		font-size: 26rpx;
		line-height: 88rpx;
		color: rgba(255, 255, 255, 0.72);
	}

	.send-btn {
		flex-shrink: 0;
		height: 56rpx;
		margin-right: 10rpx;
		padding: 0 22rpx;
		border-radius: 999rpx;
		background: #ffffff;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.send-text {
		font-size: 22rpx;
		font-weight: 600;
		color: #111111;
	}

	.round-btn {
		flex-shrink: 0;
		width: 44rpx;
		height: 44rpx;
		margin-left: 12rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.round-icon {
		width: 44rpx;
		height: 44rpx;
	}

	/* ---------- 角色详情弹层 ---------- */
	.profile-mask {
		position: fixed;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		z-index: 40;
		background: rgba(2, 5, 10, 0.6);
	}

	.profile-sheet {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		background: #0a0e15;
		overflow: hidden;
		animation: profile-sheet-in 0.28s ease-out;
	}

	@keyframes profile-sheet-in {
		from {
			opacity: 0;
			transform: translateY(60rpx);
		}

		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	.profile-bg {
		position: absolute;
		left: 0;
		top: 0;
		width: 100%;
		height: 100%;
		z-index: 0;
	}

	/* 遮罩与聊天页背景同款：上下压暗、中部透出图片 */
	.profile-shade {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		z-index: 1;
		background: linear-gradient(180deg,
				rgba(0, 0, 0, 0.42) 0%,
				rgba(0, 0, 0, 0.18) 15%,
				rgba(0, 0, 0, 0.2) 30%,
				rgba(5, 5, 7, 0.28) 38%,
				rgba(5, 5, 7, 0.4) 46%,
				rgba(5, 5, 7, 0.55) 54%,
				rgba(5, 5, 7, 0.75) 62%,
				rgba(5, 5, 7, 0.88) 70%,
				rgba(5, 5, 7, 0.92) 78%);
	}

	.profile-nav {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		z-index: 3;
		height: calc(var(--status-bar-height, 0px) + 96rpx);
		padding: var(--status-bar-height, 0) 32rpx 0;
		box-sizing: border-box;
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.profile-back {
		width: 60rpx;
		height: 60rpx;
		display: flex;
		align-items: center;
	}

	.profile-back-arrow {
		width: 20rpx;
		height: 20rpx;
		border-left: 3rpx solid rgba(255, 255, 255, 0.86);
		border-bottom: 3rpx solid rgba(255, 255, 255, 0.86);
		transform: rotate(45deg);
	}

	.profile-more {
		display: flex;
		align-items: center;
		height: 60rpx;
	}

	.profile-dot {
		width: 7rpx;
		height: 7rpx;
		margin: 0 3rpx;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.8);
	}

	.profile-body {
		position: absolute;
		left: 0;
		right: 0;
		/* 顶部让出固定角色名 + 分隔装饰的高度，底部让出固定查看设定的高度 */
		top: calc(44vh + 170rpx);
		bottom: calc(200rpx + env(safe-area-inset-bottom));
		z-index: 2;
		box-sizing: border-box;
		padding: 0 40rpx;
	}

	/* 查看设定固定在弹层底部，不随信息滚动 */
	.profile-footer {
		position: absolute;
		left: 0;
		right: 0;
		bottom: calc(80rpx + env(safe-area-inset-bottom));
		z-index: 3;
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.profile-hero {
		position: absolute;
		left: 0;
		right: 0;
		top: 44vh;
		z-index: 3;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	/* 分隔装饰与名字一起固定，不随信息滚动 */
	.hero-star {
		position: absolute;
		left: 50%;
		top: calc(44vh + 80rpx);
		z-index: 3;
		width: 634rpx;
		height: 62rpx;
		margin-left: -317rpx;
		opacity: 0.9;
	}

	.hero {
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.hero-line {
		width: 68rpx;
		height: 2rpx;
		flex-shrink: 0;
	}

	.hero-name {
		margin: 0 24rpx;
		font-size: 52rpx;
		line-height: 1.1;
		font-weight: 500;
		letter-spacing: 6rpx;
		color: #f5f8ff;
	}

	.info-row {
		display: flex;
		align-items: flex-start;
		margin-top: 26rpx;
	}

	.info-icon {
		width: 28rpx;
		height: 30rpx;
		margin-top: 8rpx;
		opacity: 0.92;
	}

	.info-label {
		width: 148rpx;
		margin-left: 14rpx;
		font-size: 24rpx;
		line-height: 40rpx;
		color: rgba(255, 255, 255, 0.72);
	}

	.info-divider {
		width: 1px;
		height: 30rpx;
		margin: 5rpx 22rpx 0 0;
		background: rgba(255, 255, 255, 0.28);
	}

	.info-value {
		flex: 1;
		font-size: 24rpx;
		line-height: 40rpx;
		color: rgba(255, 255, 255, 0.94);
		word-break: break-all;
	}

	.creator {
		color: #ffffff;
	}

	.clamp-4 {
		display: -webkit-box;
		overflow: hidden;
		-webkit-line-clamp: 4;
		-webkit-box-orient: vertical;
		max-height: 160rpx;
	}

	.view-setting {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 16rpx 0 0;
	}

	.view-setting-text {
		font-size: 24rpx;
		letter-spacing: 2rpx;
		color: rgba(255, 255, 255, 0.92);
	}

	.view-setting-arrow {
		margin-left: 10rpx;
		font-size: 30rpx;
		line-height: 30rpx;
		color: rgba(255, 255, 255, 0.8);
	}

	.view-setting-split {
		display: block;
		width: 192rpx;
		height: 2rpx;
		margin: 0 auto;
	}

	.hover-dim {
		opacity: 0.6;
	}

	.loading {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.loading-text {
		font-size: 24rpx;
		color: rgba(255, 255, 255, 0.5);
	}
</style>
