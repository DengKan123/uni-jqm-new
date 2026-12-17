<template>
	<view class="page">
		<image v-if="character" class="page-bg" :src="character.cover" mode="aspectFill"></image>
		<view class="page-shade"></view>

		<view class="status-bar"></view>

		<!-- 顶部 -->
		<view class="nav">
			<view class="back" hover-class="hover-dim" @click="onBack">
				<view class="back-arrow"></view>
			</view>
			<view class="nav-center">
				<text class="nav-name">{{ character ? character.name : '' }}</text>
			</view>
			<text class="nav-mark">{{ watermark }}</text>
		</view>

		<view class="call-meta">
			<view class="meta-dot" :class="state"></view>
			<text class="meta-text">{{ state === 'connected' ? '通话时长 ' + duration : (state === 'failed' ? '连接失败' : '正在接通…') }}</text>
		</view>

		<!-- 声波 -->
		<view class="wave-box" :class="{ active: state === 'connected' }">
			<view v-for="(bar, index) in bars" :key="index" class="wave-bar"
				:style="{ height: bar.height + '%', animationDelay: bar.delay + 's' }"></view>
		</view>
		<text class="state-text">{{ stateText }}</text>

		<!-- 底部操作 -->
		<view class="controls">
			<view class="ctrl" hover-class="hover-dim" @click="toggleMute">
				<view class="mic" :class="{ muted: muted }"></view>
			</view>
			<view class="hangup" hover-class="hangup-hover" @click="hangup">
				<image class="hangup-icon" src="/static/icon/phone.png" mode="aspectFit"></image>
			</view>
			<view class="ctrl" :class="{ off: !speaker }" hover-class="hover-dim" @click="toggleSpeaker">
				<image class="speaker-icon" src="/static/community/vector_5.png" mode="aspectFit"></image>
			</view>
		</view>

		<view class="home-bar"></view>

		<view v-if="!character" class="loading">
			<text class="loading-text">正在接通…</text>
		</view>
	</view>
</template>

<script>
	import {
		getAiCharacter,
		startAiCall,
		endAiCall
	} from '@/api/community.js'
	import {
		formatDuration
	} from '@/common/format.js'
	import {
		getZimUser
	} from '@/common/zim.js'
	// #ifdef APP-PLUS
	import ZegoExpressEngine from '@/uni_modules/zego-ZegoExpressUniApp-JS/components/zego-ZegoExpressUniApp-JS/lib/ZegoExpressEngine'
	// #endif
	// #ifdef H5
	// H5 走 ZEGO Express Web SDK（node_modules 依赖，见 package.json），与 App 端原生插件同协议互通
	import {
		ZegoExpressEngine
	} from 'zego-express-engine-webrtc'
	// #endif

	// 即构引擎实例放在模块作用域，避免被 Vue 做成响应式代理后调用原生方法异常
	let zegoEngine = null
	let agentPlaying = false
	// H5 远端音频播放元素（web SDK 拉流返回 MediaStream，需挂 audio 元素播放）
	let agentAudioEl = null
	// H5 本地采集媒体流引用（挂断必须显式关闭，否则浏览器一直提示摄像头/麦克风占用）
	let localStreamRef = null

	/**
	 * AI 语音通话页
	 * 后端 /community/ai/{id}/call 会创建即构 AI Agent 实例并返回房间凭证，
	 * 前端用 ZegoExpressEngine 登录同一房间：推麦克风音频、拉 agentStreamId 音频。
	 */
	export default {
		data() {
			return {
				characterId: '',
				character: null,
				callId: '',
				rtc: null,
				roomId: '',
				agentStreamId: '',
				userStreamId: '',
				state: 'connecting',
				seconds: 0,
				timer: null,
				ending: false,
				muted: false,
				speaker: true,
				bars: [{
						height: 30,
						delay: 0
					},
					{
						height: 55,
						delay: 0.1
					},
					{
						height: 78,
						delay: 0.2
					},
					{
						height: 45,
						delay: 0.15
					},
					{
						height: 86,
						delay: 0.05
					},
					{
						height: 58,
						delay: 0.25
					},
					{
						height: 34,
						delay: 0.35
					}
				]
			}
		},
		computed: {
			duration() {
				return formatDuration(this.seconds)
			},
			stateText() {
				if (this.state === 'connected') return '通话中...'
				if (this.state === 'ended') return '通话已结束'
				if (this.state === 'failed') return '连接失败'
				return '正在接通...'
			},
			watermark() {
				return (this.character && this.character.watermark) || '内容由 AI 生成'
			}
		},
		onLoad(options = {}) {
			this.characterId = String(options.id || options.characterId || '')
			if (!this.characterId) {
				uni.showToast({
					title: '缺少角色 ID',
					icon: 'none'
				})
				return
			}
			this.loadCharacter()
			this.beginCall()
		},
		onUnload() {
			this.clearTimer()
			if (this.ending) return
			this.ending = true
			this.cleanupRtc()
			if (this.callId) {
				endAiCall({
					id: this.characterId,
					callId: this.callId,
					duration: this.seconds
				}).catch(() => {})
			}
		},
		methods: {
			loadCharacter() {
				getAiCharacter({
					id: this.characterId
				}).then(res => {
					this.character = res
				}).catch(() => {})
			},
			async beginCall() {
				try {
					const res = await startAiCall({
						id: this.characterId,
						zimUserId: getZimUser().userID
					})
					this.callId = (res && res.callId) || ''
					if (this.ending) {
						if (this.callId) {
							endAiCall({
								id: this.characterId,
								callId: this.callId,
								duration: 0
							}).catch(() => {})
						}
						return
					}
					if (!res || !res.rtc) {
						if (res && res.mock) {
							// mock 模式（USE_MOCK=true）只走 UI 模拟，方便本地看页面
							this.state = 'connected'
							if (!this.timer) this.startTimer()
							uni.showToast({
								title: '当前为模拟通话',
								icon: 'none'
							})
							return
						}
						throw new Error('后端未返回即构房间信息')
					}
					this.rtc = res.rtc
					this.roomId = res.rtc.roomId
					this.agentStreamId = res.rtc.agentStreamId
					this.userStreamId = res.rtc.userStreamId
					await this.connectRtc(res.rtc)
					if (this.ending) {
						await this.cleanupRtc()
						return
					}
					this.state = 'connected'
					if (!this.timer) this.startTimer()
				} catch (err) {
					console.error('[ai-call] start call failed', err)
					this.state = 'failed'
					this.clearTimer()
					uni.showToast({
						title: (err && err.message) || '通话连接失败',
						icon: 'none',
						duration: 2500
					})
					await this.cleanupRtc()
					if (this.callId) {
						endAiCall({
							id: this.characterId,
							callId: this.callId,
							duration: 0
						}).catch(() => {})
					}
					setTimeout(() => {
						if (this.ending) return
						this.ending = true
						this.goBack()
					}, 1800)
				}
			},
			async connectRtc(rtc) {
				// #ifdef H5
				if (!window.isSecureContext) {
					throw new Error('浏览器实时语音需要 HTTPS 或 localhost 环境')
				}
				const engine = new ZegoExpressEngine(Number(rtc.appId),
					'wss://webliveroom' + rtc.appId + '-api.zego.im/ws')
				zegoEngine = engine
				engine.on('roomStreamUpdate', (roomID, updateType, streamList) => {
					const isAdd = updateType === 'ADD' || updateType === 0
					if (!isAdd) return
					;(streamList || []).forEach(item => {
						if (item && item.streamID === rtc.agentStreamId) {
							this.playAgentStream(rtc.agentStreamId)
						}
					})
				})
				await engine.loginRoom(rtc.roomId, rtc.token, {
					userID: String(rtc.userId),
					userName: '社区用户'
				}, {
					userUpdate: true
				})
				// 纯音频通话：不申请摄像头
				const localStream = await engine.createZegoStream({
					video: false
				})
				localStreamRef = localStream
				await engine.startPublishingStream(rtc.userStreamId, localStream)
				try {
					engine.enableMic(!this.muted)
				} catch (e) {}
				// #endif
				// #ifdef APP-PLUS
				zegoEngine = await ZegoExpressEngine.createEngineWithProfile({
					appID: rtc.appId,
					scenario: 7
				})
				try {
					await zegoEngine.enableCamera(false)
				} catch (e) {}

				zegoEngine.on('roomStateUpdate', (roomID, state, errorCode) => {
					if (state === 2 || state === 'CONNECTED' || state === 'LOGINED') {
						this.state = 'connected'
						if (!this.timer) this.startTimer()
					}
					if (errorCode) console.warn('[ai-call] roomState error', errorCode)
				})
				zegoEngine.on('roomStreamUpdate', (roomID, updateType, streamList) => {
					const isAdd = updateType === 'ADD' || updateType === 0
					if (!isAdd) return
					;(streamList || []).forEach(item => {
						if (item && item.streamID === rtc.agentStreamId) {
							this.playAgentStream(rtc.agentStreamId)
						}
					})
				})

				await zegoEngine.loginRoom(rtc.roomId, {
					userID: String(rtc.userId),
					userName: '社区用户'
				}, {
					token: rtc.token
				})
				await zegoEngine.startPublishingStream(rtc.userStreamId)
				try {
					zegoEngine.muteMicrophone(this.muted)
				} catch (e) {}
				try {
					zegoEngine.muteSpeaker(!this.speaker)
				} catch (e) {}
				try {
					zegoEngine.setAudioRouteToSpeaker(true)
				} catch (e) {}
				try {
					zegoEngine.startSoundLevelMonitor(200)
				} catch (e) {}

				await this.playAgentStream(rtc.agentStreamId)
				setTimeout(() => this.playAgentStream(rtc.agentStreamId), 2000)
				// #endif
			},
			async playAgentStream(streamId) {
				// #ifdef H5
				if (!zegoEngine || !streamId || agentPlaying) return
				try {
					const remoteStream = await zegoEngine.startPlayingStream(streamId, {
						video: false
					})
					const audio = document.createElement('audio')
					audio.srcObject = remoteStream
					audio.autoplay = true
					audio.setAttribute('playsinline', 'true')
					audio.style.display = 'none'
					document.body.appendChild(audio)
					agentAudioEl = audio
					agentPlaying = true
					audio.play().catch(() => {})
				} catch (e) {
					console.warn('[ai-call] startPlayingStream retry', e && e.message)
				}
				// #endif
				// #ifdef APP-PLUS
				if (!zegoEngine || !streamId || agentPlaying) return
				try {
					await zegoEngine.startPlayingStream(streamId)
					agentPlaying = true
					try {
						zegoEngine.muteSpeaker(!this.speaker)
					} catch (e) {}
				} catch (e) {
					console.warn('[ai-call] startPlayingStream retry', e && e.message)
				}
				// #endif
			},
			async cleanupRtc() {
				// #ifdef H5
				const engine = zegoEngine
				zegoEngine = null
				agentPlaying = false
				// 释放本地采集流：不 stop 的话浏览器会一直显示摄像头/麦克风占用
				if (localStreamRef) {
					try {
						if (localStreamRef.getTracks) {
							localStreamRef.getTracks().forEach(track => track.stop())
						}
						if (localStreamRef.close) localStreamRef.close()
					} catch (e) {}
					localStreamRef = null
				}
				if (agentAudioEl) {
					try {
						agentAudioEl.pause()
						agentAudioEl.srcObject = null
						agentAudioEl.remove()
					} catch (e) {}
					agentAudioEl = null
				}
				if (!engine) return
				try {
					if (this.agentStreamId) await engine.stopPlayingStream(this.agentStreamId)
				} catch (e) {}
				try {
					await engine.stopPublishingStream()
				} catch (e) {}
				try {
					await engine.logoutRoom(this.roomId)
				} catch (e) {}
				try {
					ZegoExpressEngine.destroyEngine()
				} catch (e) {}
				// #endif
				// #ifdef APP-PLUS
				const engine = zegoEngine
				zegoEngine = null
				const wasPlaying = agentPlaying
				agentPlaying = false
				if (!engine) return
				try {
					if (engine.stopSoundLevelMonitor) engine.stopSoundLevelMonitor()
				} catch (e) {}
				if (wasPlaying && this.agentStreamId) {
					try {
						await engine.stopPlayingStream(this.agentStreamId)
					} catch (e) {}
				}
				try {
					await engine.stopPublishingStream()
				} catch (e) {}
				try {
					await engine.logoutRoom(this.roomId)
				} catch (e) {}
				try {
					ZegoExpressEngine.destroyEngine()
				} catch (e) {}
				// #endif
			},
			startTimer() {
				this.clearTimer()
				this.seconds = 0
				this.timer = setInterval(() => {
					if (this.state !== 'connected') return
					this.seconds += 1
				}, 1000)
			},
			clearTimer() {
				if (this.timer) {
					clearInterval(this.timer)
					this.timer = null
				}
			},
			toggleMute() {
				this.muted = !this.muted
				// #ifdef H5
				if (zegoEngine && zegoEngine.enableMic) {
					try {
						zegoEngine.enableMic(!this.muted)
					} catch (e) {}
				}
				// #endif
				// #ifdef APP-PLUS
				if (zegoEngine && zegoEngine.muteMicrophone) {
					try {
						zegoEngine.muteMicrophone(this.muted)
					} catch (e) {}
				}
				// #endif
			},
			toggleSpeaker() {
				this.speaker = !this.speaker
				// #ifdef APP-PLUS
				if (zegoEngine && zegoEngine.muteSpeaker) {
					try {
						zegoEngine.muteSpeaker(!this.speaker)
						if (zegoEngine.setAudioRouteToSpeaker) zegoEngine.setAudioRouteToSpeaker(this.speaker)
					} catch (e) {}
				}
				// #endif
			},
			async hangup() {
				if (this.ending) return
				this.ending = true
				this.state = 'ended'
				this.clearTimer()
				await this.cleanupRtc()
				if (this.callId) {
					try {
						await endAiCall({
							id: this.characterId,
							callId: this.callId,
							duration: this.seconds
						})
					} catch (e) {}
				}
				setTimeout(() => {
					this.goBack()
				}, 300)
			},
			onBack() {
				this.hangup()
			},
			goBack() {
				// 全局 navigateBack：栈中有上一页则返回，否则兜底回跳转来源页/最近 tab
				uni.navigateBack({
					delta: 1
				})
			}
		}
	}
</script>

<style scoped>
	.page {
		position: relative;
		display: flex;
		flex-direction: column;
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
			linear-gradient(180deg, rgba(0, 0, 0, 0.5) 0%, rgba(0, 0, 0, 0.08) 24%, rgba(0, 0, 0, 0.1) 55%, rgba(5, 5, 7, 0.82) 100%);
		z-index: 1;
	}

	.status-bar {
		position: relative;
		z-index: 2;
		height: var(--status-bar-height, 0);
	}

	.nav {
		position: relative;
		z-index: 3;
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

	.back-arrow {
		width: 22rpx;
		height: 22rpx;
		border-left: 4rpx solid #ffffff;
		border-bottom: 4rpx solid #ffffff;
		border-radius: 2rpx;
		transform: rotate(45deg);
	}

	.nav-center {
		position: absolute;
		left: 0;
		right: 0;
		display: flex;
		justify-content: center;
		pointer-events: none;
	}

	.nav-name {
		font-size: 30rpx;
		font-weight: 600;
		color: #ffffff;
		text-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.5);
	}

	.nav-mark {
		margin-left: auto;
		font-size: 18rpx;
		letter-spacing: 1rpx;
		color: rgba(255, 255, 255, 0.4);
	}

	.call-meta {
		position: relative;
		z-index: 3;
		display: flex;
		align-items: center;
		justify-content: center;
		margin-top: 8rpx;
	}

	.meta-dot {
		width: 12rpx;
		height: 12rpx;
		margin-right: 10rpx;
		border-radius: 50%;
		background: #f6bc06;
	}

	.meta-dot.connected {
		background: #2ee06f;
	}

	.meta-text {
		font-size: 20rpx;
		color: rgba(255, 255, 255, 0.62);
	}

	/* ---------- 声波 ---------- */
	.wave-box {
		position: absolute;
		left: 0;
		right: 0;
		top: 62%;
		z-index: 3;
		display: flex;
		align-items: center;
		justify-content: center;
		height: 100rpx;
	}

	.wave-bar {
		width: 6rpx;
		margin: 0 6rpx;
		border-radius: 4rpx;
		background: rgba(255, 255, 255, 0.9);
		box-shadow: 0 0 16rpx rgba(255, 255, 255, 0.35);
		transform-origin: center center;
	}

	.wave-box.active .wave-bar {
		animation: wave 1.1s infinite ease-in-out;
	}

	@keyframes wave {

		0%,
		100% {
			transform: scaleY(0.45);
			opacity: 0.55;
		}

		50% {
			transform: scaleY(1);
			opacity: 1;
		}
	}

	.state-text {
		position: absolute;
		left: 0;
		right: 0;
		top: calc(62% + 130rpx);
		z-index: 3;
		text-align: center;
		font-size: 22rpx;
		letter-spacing: 2rpx;
		color: rgba(255, 255, 255, 0.7);
	}

	/* ---------- 操作 ---------- */
	.controls {
		position: absolute;
		left: 0;
		right: 0;
		bottom: calc(90rpx + env(safe-area-inset-bottom));
		z-index: 4;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.ctrl {
		width: 112rpx;
		height: 112rpx;
		margin: 0 36rpx;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.16);
		border: 1rpx solid rgba(255, 255, 255, 0.22);
		-webkit-backdrop-filter: blur(18rpx);
		backdrop-filter: blur(18rpx);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.ctrl.off {
		background: rgba(255, 255, 255, 0.08);
	}

	.mic {
		position: relative;
		width: 24rpx;
		height: 40rpx;
		border-radius: 14rpx;
		background: #ffffff;
	}

	.mic::after {
		content: '';
		position: absolute;
		left: 50%;
		bottom: -14rpx;
		width: 36rpx;
		height: 22rpx;
		margin-left: -18rpx;
		border: 4rpx solid #ffffff;
		border-top: none;
		border-radius: 0 0 20rpx 20rpx;
		box-sizing: border-box;
	}

	.mic.muted::before {
		content: '';
		position: absolute;
		left: -14rpx;
		top: 50%;
		width: 52rpx;
		height: 4rpx;
		margin-top: -2rpx;
		border-radius: 2rpx;
		background: #ff5a6e;
		transform: rotate(-45deg);
	}

	.speaker-icon {
		width: 42rpx;
		height: 42rpx;
	}

	.hangup {
		width: 132rpx;
		height: 132rpx;
		border-radius: 50%;
		background: #f2424f;
		display: flex;
		align-items: center;
		justify-content: center;
		box-shadow: 0 14rpx 40rpx rgba(242, 66, 79, 0.4);
	}

	.hangup-hover {
		opacity: 0.85;
	}

	.hangup-icon {
		width: 54rpx;
		height: 54rpx;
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
		z-index: 5;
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
		z-index: 6;
		display: flex;
		align-items: center;
		justify-content: center;
		background: rgba(0, 0, 0, 0.35);
		pointer-events: none;
	}

	.loading-text {
		font-size: 24rpx;
		color: rgba(255, 255, 255, 0.6);
	}
</style>
