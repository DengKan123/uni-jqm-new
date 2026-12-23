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

		<!-- 实时字幕：AI 在左侧、用户语音转写在右侧（气泡），悬浮于通话下半区 -->
		<scroll-view class="msg-list" scroll-y :scroll-top="scrollTop">
			<view class="msg-inner">
				<view v-for="(msg, index) in messages" :key="index"
					class="msg-row" :class="msg.role === 'user' ? 'row-user' : 'row-ai'">
					<view class="bubble" :class="msg.role === 'user' ? 'bubble-user' : 'bubble-ai'">
						<text class="bubble-text">{{ msg.text }}</text>
					</view>
				</view>
			</view>
		</scroll-view>

		<!-- 底部操作 -->
		<view class="controls">
			<view class="ctrl" :class="{ off: muted }" hover-class="hover-dim" @click="toggleMute">
				<image class="ctrl-icon" src="/static/icon/jingyin.svg" mode="aspectFit"></image>
			</view>
			<view class="hangup" hover-class="hangup-hover" @click="hangup">
				<image class="hangup-icon" src="/static/icon/guaduan.svg" mode="aspectFit"></image>
			</view>
			<view class="ctrl" :class="{ off: !speaker }" hover-class="hover-dim" @click="toggleSpeaker">
				<image class="ctrl-icon" src="/static/icon/mianti.svg" mode="aspectFit"></image>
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
		BASE_URL
	} from '@/utils/request.js'

	/* 非响应式句柄放模块作用域，避免被 Vue 代理后原生调用异常 */
	let socketTask = null
	let ending = false
	let wsOpened = false
	// 当前通话页实例：事件只派发给最新一通电话，防止上一通的残留监听继续播放音频
	let activeCall = null
	// 全局模式 connectWs 的 resolve，由一次性注册的 uni.onSocketOpen 调用
	let wsOpener = null
	// uni 全局 WS 监听（onSocketOpen/Message/Error/Close）重复注册会叠加，
	// 必须整个应用生命周期只注册一次，否则挂断重拨后同一段开场白会被播放 N 次
	let globalWsBound = false

	// H5：采集与播放上下文
	let micStream = null
	let micCtx = null
	let micProcessor = null
	let sendBuf = null // Float32 待发送采样
	let playCtx = null
	let playNextTime = 0
	let playSources = []

	// App：录音器与播放队列
	let recorder = null
	let recActive = false
	let player = null
	let playQueue = [] // 待播放 wav 文件路径
	let playing = false
	let playBytes = [] // 待写文件的 PCM 字节
	let chunkIndex = 0

	/* ---------------- base64（App 无 atob/btoa，手工实现保证双端可用） ---------------- */
	const B64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'

	function bytesToBase64(bytes) {
		let out = ''
		const len = bytes.length
		for (let i = 0; i < len; i += 3) {
			const b1 = bytes[i]
			const b2 = i + 1 < len ? bytes[i + 1] : 0
			const b3 = i + 2 < len ? bytes[i + 2] : 0
			out += B64_CHARS[b1 >> 2]
			out += B64_CHARS[((b1 & 3) << 4) | (b2 >> 4)]
			out += i + 1 < len ? B64_CHARS[((b2 & 15) << 2) | (b3 >> 6)] : '='
			out += i + 2 < len ? B64_CHARS[b3 & 63] : '='
		}
		return out
	}

	function base64ToBytes(b64) {
		let clean = String(b64).replace(/[^A-Za-z0-9+/]/g, '')
		const pad = clean.length % 4
		if (pad) clean += '='.repeat(4 - pad)
		const len = clean.length * 3 / 4 - (clean.endsWith('==') ? 2 : clean.endsWith('=') ? 1 : 0)
		const bytes = new Uint8Array(Math.max(0, len))
		let o = 0
		let buf = 0
		let bits = 0
		for (let i = 0; i < clean.length; i++) {
			const v = B64_CHARS.indexOf(clean[i])
			if (v < 0) continue
			buf = (buf << 6) | v
			bits += 6
			if (bits >= 8) {
				bits -= 8
				if (o < bytes.length) bytes[o++] = (buf >> bits) & 0xff
			}
		}
		return bytes
	}

	/** Int16 PCM → Float32（流式播放用） */
	function int16ToFloat32(int16) {
		const out = new Float32Array(int16.length)
		for (let i = 0; i < int16.length; i++) out[i] = int16[i] / 32768
		return out
	}

	/** Float32 线性插值降采样到 16k 并转 Int16 */
	function downsampleToInt16(samples, srcRate, targetRate) {
		const ratio = srcRate / targetRate
		const outLen = Math.floor(samples.length / ratio)
		const out = new Int16Array(outLen)
		for (let i = 0; i < outLen; i++) {
			const pos = i * ratio
			const idx = Math.floor(pos)
			const frac = pos - idx
			const a = samples[idx] || 0
			const b = samples[idx + 1] || a
			const v = (a + (b - a) * frac)
			out[i] = Math.max(-32768, Math.min(32767, v < 0 ? v * 32768 : v * 32767))
		}
		return out
	}

	/** PCM16 字节 → WAV 文件字节（App 分片播放用），24kHz 单声道 */
	function wrapWav24k(pcmBytes) {
		const header = new ArrayBuffer(44)
		const view = new DataView(header)
		const writeStr = (offset, s) => {
			for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i))
		}
		writeStr(0, 'RIFF')
		view.setUint32(4, 36 + pcmBytes.length, true)
		writeStr(8, 'WAVE')
		writeStr(12, 'fmt ')
		view.setUint32(16, 16, true)
		view.setUint16(20, 1, true)
		view.setUint16(22, 1, true)
		view.setUint32(24, 24000, true)
		view.setUint32(28, 48000, true)
		view.setUint16(32, 2, true)
		view.setUint16(34, 16, true)
		writeStr(36, 'data')
		view.setUint32(40, pcmBytes.length, true)
		const out = new Uint8Array(44 + pcmBytes.length)
		out.set(new Uint8Array(header), 0)
		out.set(pcmBytes, 44)
		return out
	}

	/**
	 * AI 语音通话页（百炼直连模式，不依赖 ZEGO）
	 * 后端 /ws/community/ai-call 作为双向代理对接阿里百炼 Qwen-Omni-Realtime：
	 * - 上行：本地采集 16kHz PCM16 → base64 → input_audio_buffer.append；
	 * - 下行：response.audio.delta（base64 PCM24k）流式播放 + 转写文本展示；
	 * - 服务端 VAD 自动断句并支持打断（speech_started 时丢弃未播放音频）。
	 */
	export default {
		data() {
			return {
				characterId: '',
				character: null,
				callId: '',
				state: 'connecting',
				seconds: 0,
				timer: null,
				muted: false,
				speaker: true,
				messages: [],
				scrollTop: 0,
				aiStreaming: false,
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
			// 模块级状态跨页面实例保留，新通话开始前必须重置，否则上一通挂断后 ending 恒为 true，
			// 会导致再次拨打卡在"正在接通"且挂断/返回按钮无响应
			ending = false
			wsOpened = false
			socketTask = null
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
			this.cleanup()
			if (this.callId && !ending) {
				ending = true
				endAiCall({
					id: this.characterId,
					callId: this.callId,
					duration: this.seconds,
					transcripts: this.callTranscripts()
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
						mode: 'bailian'
					})
					this.callId = (res && res.callId) || ''
					if (ending) {
						this.reportEnd(0)
						return
					}
					await this.connectWs()
					this.state = 'connected'
					this.startCapture()
					if (!this.timer) this.startTimer()
				} catch (err) {
					console.error('[ai-call-ws] start failed', err)
					this.state = 'failed'
					this.clearTimer()
					uni.showToast({
						title: (err && err.message) || '通话连接失败',
						icon: 'none',
						duration: 2500
					})
					this.reportEnd(0)
					setTimeout(() => {
						if (ending) return
						ending = true
						this.goBack()
					}, 1800)
				}
			},
			/** 建立 WS：后端代理百炼实时语音，token 经查询参数传递 */
			connectWs() {
				return new Promise((resolve, reject) => {
					let token = uni.getStorageSync('token') || ''
					if (String(token).startsWith('Bearer ')) token = String(token).slice(7)
					if (!token) {
						reject(new Error('请先登录后再发起通话'))
						return
					}
					const url = BASE_URL.replace(/^http/, 'ws') + '/ws/community/ai-call?token=' +
						encodeURIComponent(token) + '&roleId=' + encodeURIComponent(this.characterId)
					activeCall = this
					wsOpener = resolve
					// uni-app 不同版本 connectSocket 返回值不一致：有 SocketTask 方法时用任务 API，
					// 否则回退全局 uni.onSocketOpen/Message/Error/Close（单例连接）。
					// 全局监听重复注册会叠加（多次拨打后回调成倍累积，AI 开场白重复播报 N 次），
					// 因此全局监听只注册一次，事件统一派发给当前通话实例 activeCall。
					const task = uni.connectSocket({
						url
					})
					const hasTaskApi = task && typeof task.onOpen === 'function'
					if (hasTaskApi) {
						socketTask = task
						wsOpener = null
						socketTask.onOpen(() => {
							wsOpened = true
							resolve()
						})
						socketTask.onMessage(res => {
							if (activeCall !== this) return
							try {
								this.handleEvent(JSON.parse(typeof res.data === 'string' ? res.data : ''))
							} catch (e) {}
						})
						socketTask.onError(err => {
							if (activeCall !== this) return
							console.warn('[ai-call-ws] ws error', err && err.errMsg)
							this.onWsClosed('连接出错，通话已结束')
						})
						socketTask.onClose(() => {
							if (activeCall !== this) return
							this.onWsClosed('')
						})
					} else {
						socketTask = null
						if (!globalWsBound) {
							globalWsBound = true
							uni.onSocketOpen(() => {
								wsOpened = true
								if (wsOpener) {
									const resolveOpen = wsOpener
									wsOpener = null
									resolveOpen()
								}
							})
							uni.onSocketMessage(res => {
								if (ending || !activeCall) return
								try {
									activeCall.handleEvent(JSON.parse(typeof res.data === 'string' ? res.data : ''))
								} catch (e) {}
							})
							uni.onSocketError(err => {
								if (!activeCall) return
								console.warn('[ai-call-ws] ws error', err && err.errMsg)
								activeCall.onWsClosed('连接出错，通话已结束')
							})
							uni.onSocketClose(() => {
								if (!activeCall) return
								activeCall.onWsClosed('')
							})
						}
					}
				})
			},
			/** 处理后端代理转发的百炼实时事件 */
			handleEvent(event) {
				if (ending || !event || !event.type) return
				switch (event.type) {
					case 'session.updated':
						this.state = 'connected'
						break
					case 'response.created':
						this.aiStreaming = false
						break
					case 'response.audio_transcript.delta':
						this.appendAiTranscript(event.delta || '')
						break
					case 'response.audio.delta':
						if (event.delta && !this.muted) this.playAudioChunk(event.delta)
						break
					case 'conversation.item.input_audio_transcription.completed':
						if (event.transcript) {
							const text = this.stripAudioMarker(event.transcript)
							if (text) {
								this.messages.push({
									role: 'user',
									text
								})
								this.scrollToLatest()
							}
						}
						break
					case 'input_audio_buffer.speech_started':
						// 用户开口打断：丢弃尚未播放的 AI 音频
						this.interruptPlayback()
						break
					case 'error':
						uni.showToast({
							title: event.message || '语音服务异常',
							icon: 'none'
						})
						break
					default:
						break
				}
			},
			/** AI 转写增量：同一轮回复追加到最后一条 AI 气泡，新回复开启新气泡 */
			appendAiTranscript(delta) {
				// 语音通话不该出现文本对话的 #audio# 转语音标记，实时剔除
				const text = this.stripAudioMarker(delta || '')
				if (!text) return
				const last = this.messages[this.messages.length - 1]
				if (this.aiStreaming && last && last.role === 'ai') {
					last.text += text
				} else {
					this.messages.push({
						role: 'ai',
						text
					})
					this.aiStreaming = true
				}
				this.scrollToLatest()
			},
			/** 自动滚动到底部展示最新字幕：流式转写高频触发时 scroll-into-view 会被忽略/打断，
			   改用 scroll-top 在两个超大值间来回切换，每次变化都重新滚到内容最底部 */
			scrollToLatest() {
				this.$nextTick(() => {
					this.scrollTop = this.scrollTop === 9999999 ? 9999998 : 9999999
				})
			},
			/** 剔除文本对话的 #audio# 转语音标记（大小写不敏感） */
			stripAudioMarker(text) {
				return String(text || '').replace(/#audio#/gi, '').trim()
			},
			/* ---------------- 上行：麦克风采集 ---------------- */
			startCapture() {
				// #ifdef H5
				if (!window.isSecureContext) {
					uni.showToast({
						title: '浏览器实时语音需要 HTTPS 或 localhost 环境',
						icon: 'none',
						duration: 2500
					})
					return
				}
				navigator.mediaDevices.getUserMedia({
					audio: {
						echoCancellation: true,
						noiseSuppression: true
					}
				}).then(stream => {
					micStream = stream
					micCtx = new (window.AudioContext || window.webkitAudioContext)()
					sendBuf = new Float32Array(0)
					const srcRate = micCtx.sampleRate
					const source = micCtx.createMediaStreamSource(stream)
					micProcessor = micCtx.createScriptProcessor(4096, 1, 1)
					source.connect(micProcessor)
					micProcessor.connect(micCtx.destination)
					micProcessor.onaudioprocess = ev => {
						if (ending || this.muted) return
						// 累积到 100ms(1600 采样@16k) 再发送，压缩单帧体积
						const chunk = new Float32Array(ev.inputBuffer.getChannelData(0))
						const merged = new Float32Array(sendBuf.length + chunk.length)
						merged.set(sendBuf, 0)
						merged.set(chunk, sendBuf.length)
						if (merged.length < 1600) {
							sendBuf = merged
							return
						}
						sendBuf = new Float32Array(0)
						const pcm = downsampleToInt16(merged, srcRate, 16000)
						if (pcm.length) {
							this.wsSend({
								type: 'input_audio_buffer.append',
								audio: bytesToBase64(new Uint8Array(pcm.buffer))
							})
						}
					}
				}).catch(e => {
					console.warn('[ai-call-ws] mic denied', e)
					uni.showToast({
						title: '麦克风授权失败，请允许浏览器使用麦克风',
						icon: 'none',
						duration: 2500
					})
				})
				// #endif
				// #ifdef APP-PLUS
				recorder = uni.getRecorderManager()
				recActive = true
				recorder.onFrameRecorded(res => {
					if (ending || this.muted || !res || !res.frameBuffer) return
					this.wsSend({
						type: 'input_audio_buffer.append',
						audio: bytesToBase64(new Uint8Array(res.frameBuffer))
					})
				})
				recorder.onStop(() => {
					// 达到单次时长上限后自动续录，保证持续通话
					if (recActive) {
						try {
							recorder.start(this.recorderOptions())
						} catch (e) {}
					}
				})
				recorder.onError(err => {
					console.warn('[ai-call-ws] recorder error', err && (err.errMsg || err.message))
					recActive = false
					uni.showToast({
						title: '录音出错，请检查麦克风权限',
						icon: 'none'
					})
				})
				try {
					recorder.start(this.recorderOptions())
				} catch (e) {
					recActive = false
					uni.showToast({
						title: '当前环境不支持实时录音',
						icon: 'none'
					})
				}
				// #endif
			},
			// #ifdef APP-PLUS
			recorderOptions() {
				return {
					duration: 60000,
					sampleRate: 16000,
					numberOfChannels: 1,
					format: 'pcm',
					frameSize: 4
				}
			},
			// #endif
			/* ---------------- 下行：流式播放 ---------------- */
			playAudioChunk(b64) {
				// #ifdef H5
				if (!playCtx) {
					playCtx = new (window.AudioContext || window.webkitAudioContext)()
					playNextTime = 0
				}
				if (playCtx.state === 'suspended') {
					playCtx.resume().catch(() => {})
				}
				const bytes = base64ToBytes(b64)
				if (!bytes.length) return
				const int16 = new Int16Array(bytes.buffer, 0, Math.floor(bytes.length / 2))
				const buffer = playCtx.createBuffer(1, int16.length, 24000)
				buffer.copyToChannel(int16ToFloat32(int16), 0)
				const source = playCtx.createBufferSource()
				source.buffer = buffer
				source.connect(playCtx.destination)
				// 无缝排队：起点取当前时间与上次结束时间的较大者
				const startAt = Math.max(playCtx.currentTime + 0.05, playNextTime)
				source.start(startAt)
				playNextTime = startAt + buffer.duration
				playSources.push(source)
				source.onended = () => {
					playSources = playSources.filter(s => s !== source)
				}
				// #endif
				// #ifdef APP-PLUS
				const bytes = base64ToBytes(b64)
				for (let i = 0; i < bytes.length; i++) playBytes.push(bytes[i])
				// 48000 字节 ≈ 1 秒（24kHz 16bit）即写一个分片 WAV，减少整段延迟
				while (playBytes.length >= 48000) {
					const slice = new Uint8Array(playBytes.splice(0, 48000))
					this.saveAndPlayChunk(slice)
				}
				// #endif
			},
			// #ifdef APP-PLUS
			saveAndPlayChunk(pcmBytes) {
				const wav = wrapWav24k(pcmBytes)
				let binary = ''
				const step = 8192
				for (let i = 0; i < wav.length; i += step) {
					binary += String.fromCharCode.apply(null, wav.subarray(i, Math.min(i + step, wav.length)))
				}
				const path = '_doc/ai_call_chunk_' + (chunkIndex++) + '.wav'
				plus.io.resolveLocalFileSystemURL('_doc/', dirEntry => {
					dirEntry.getFile(path.replace('_doc/', ''), {
						create: true
					}, fileEntry => {
						fileEntry.createWriter(writer => {
							writer.onwrite = () => {
								playQueue.push(plus.io.convertLocalFileSystemURL(path))
								this.playNextChunk()
							}
							writer.onerror = e => console.warn('[ai-call-ws] write wav failed', e)
							writer.writeAsBinary(binary)
						}, e => console.warn('[ai-call-ws] createWriter failed', e))
					}, e => console.warn('[ai-call-ws] getFile failed', e))
				}, e => console.warn('[ai-call-ws] resolve _doc failed', e))
			},
			playNextChunk() {
				if (playing || !playQueue.length) return
				playing = true
				const filePath = playQueue.shift()
				if (player) {
					try {
						player.destroy()
					} catch (e) {}
				}
				player = uni.createInnerAudioContext()
				player.obeyMuteControl = !this.speaker
				player.src = filePath
				player.onEnded(() => {
					playing = false
					this.playNextChunk()
				})
				player.onError(err => {
					console.warn('[ai-call-ws] play chunk failed', err && err.errMsg)
					playing = false
					this.playNextChunk()
				})
				player.play()
			},
			// #endif
			/** 用户开口打断：丢弃未播放的 AI 音频 */
			interruptPlayback() {
				// #ifdef H5
				playSources.forEach(s => {
					try {
						s.stop()
					} catch (e) {}
				})
				playSources = []
				playNextTime = playCtx ? playCtx.currentTime + 0.05 : 0
				// #endif
				// #ifdef APP-PLUS
				playQueue = []
				playBytes = []
				playing = false
				if (player) {
					try {
						player.stop()
					} catch (e) {}
				}
				// #endif
			},
			wsSend(data) {
				const payload = JSON.stringify(data)
				try {
					if (socketTask) socketTask.send({
						data: payload
					})
					else uni.sendSocketMessage({
						data: payload
					})
				} catch (e) {}
			},
			/* ---------------- 生命周期控制 ---------------- */
			toggleMute() {
				this.muted = !this.muted
				// #ifdef APP-PLUS
				if (recorder && recActive) {
					try {
						if (this.muted) recorder.pause()
						else recorder.resume()
					} catch (e) {}
				}
				// #endif
			},
			toggleSpeaker() {
				this.speaker = !this.speaker
				// #ifdef APP-PLUS
				try {
					uni.setInnerAudioOption({
						obeyMuteControl: !this.speaker
					})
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
			onWsClosed(message) {
				if (ending) return
				this.state = 'failed'
				this.clearTimer()
				this.stopCapture()
				const tip = message || (wsOpened ? '通话已结束' : '通话连接失败，请稍后重试')
				uni.showToast({
					title: tip,
					icon: 'none',
					duration: 2200
				})
				setTimeout(() => {
					if (ending) return
					ending = true
					this.reportEnd(this.seconds)
					this.goBack()
				}, 1600)
			},
			stopCapture() {
				// #ifdef H5
				if (micProcessor) {
					try {
						micProcessor.disconnect()
						micProcessor.onaudioprocess = null
					} catch (e) {}
					micProcessor = null
				}
				if (micCtx) {
					try {
						micCtx.close()
					} catch (e) {}
					micCtx = null
				}
				if (micStream) {
					micStream.getTracks().forEach(t => t.stop())
					micStream = null
				}
				// #endif
				// #ifdef APP-PLUS
				recActive = false
				if (recorder) {
					try {
						recorder.stop()
					} catch (e) {}
					recorder = null
				}
				// #endif
			},
			stopPlayback() {
				// #ifdef H5
				this.interruptPlayback()
				if (playCtx) {
					try {
						playCtx.close()
					} catch (e) {}
					playCtx = null
				}
				// #endif
				// #ifdef APP-PLUS
				playQueue = []
				playBytes = []
				playing = false
				if (player) {
					try {
						player.destroy()
					} catch (e) {}
					player = null
				}
				// #endif
			},
			cleanup() {
				this.clearTimer()
				this.stopCapture()
				this.stopPlayback()
				wsOpened = false
				if (activeCall === this) activeCall = null
				wsOpener = null
				if (socketTask) {
					try {
						socketTask.close({
							code: 1000
						})
					} catch (e) {}
					socketTask = null
				} else {
					try {
						uni.closeSocket({
							code: 1000
						})
					} catch (e) {}
				}
			},
			reportEnd(duration) {
				if (!this.callId) return
				endAiCall({
					id: this.characterId,
					callId: this.callId,
					duration,
					transcripts: this.callTranscripts()
				}).catch(() => {})
			},
			/** 通话字幕归档：过滤空文本后作为转写列表上报，由后端写入 IM 聊天记录 */
			callTranscripts() {
				return (this.messages || [])
					.map(m => ({
						role: m.role === 'user' ? 'user' : 'ai',
						text: this.stripAudioMarker(m && m.text)
					}))
					.filter(m => m.text)
					.map(m => ({
						role: m.role,
						text: m.text.slice(0, 500)
					}))
					.slice(-200)
			},
			async hangup() {
				if (ending) return
				ending = true
				this.state = 'ended'
				const duration = this.seconds
				this.cleanup()
				this.reportEnd(duration)
				setTimeout(() => {
					this.goBack()
				}, 300)
			},
			onBack() {
				this.hangup()
			},
			goBack() {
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
		/* 声波与状态文案整体上移，下方留给实时字幕，避免气泡堆叠后遮住「通话中」 */
		top: 56%;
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
		top: calc(56% + 120rpx);
		z-index: 3;
		text-align: center;
		font-size: 22rpx;
		letter-spacing: 2rpx;
		color: rgba(255, 255, 255, 0.7);
	}

	/* ---------- 实时字幕（下半区悬浮，AI 左 / 用户右侧气泡） ---------- */
	.msg-list {
		position: absolute;
		left: 40rpx;
		right: 40rpx;
		/* uni-scroll-view 内置样式带 width:100%，与 left/right 同时生效时按 width 取整屏宽，
		   会把容器向右撑出屏幕导致用户气泡被裁切，这里显式改回 auto 由 left/right 约束宽度 */
		width: auto;
		/* 顶部从状态文案「通话中」下方起算，字幕只在其下方区域内向上堆叠/滚动 */
		top: calc(56% + 180rpx);
		bottom: calc(250rpx + env(safe-area-inset-bottom));
		z-index: 3;
		box-sizing: border-box;
	}

	.msg-inner {
		width: 100%;
		max-width: 100%;
		min-height: 100%;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		padding: 8rpx 0;
		box-sizing: border-box;
		overflow: hidden;
	}

	.msg-row {
		display: flex;
		max-width: 100%;
		margin-bottom: 16rpx;
	}

	.msg-row.row-user {
		justify-content: flex-end;
	}

	.msg-row.row-ai {
		justify-content: flex-start;
	}

	.bubble {
		max-width: 78%;
		min-width: 0;
		padding: 16rpx 24rpx;
		border-radius: 28rpx;
		box-sizing: border-box;
		overflow: hidden;
	}

	.bubble-user {
		background: rgba(255, 255, 255, 0.22);
		-webkit-backdrop-filter: blur(12rpx);
		backdrop-filter: blur(12rpx);
		border-bottom-right-radius: 8rpx;
	}

	.bubble-ai {
		background: rgba(0, 0, 0, 0.38);
		border: 1rpx solid rgba(255, 255, 255, 0.12);
		border-bottom-left-radius: 8rpx;
	}

	.bubble-text {
		font-size: 26rpx;
		line-height: 1.5;
		color: rgba(255, 255, 255, 0.92);
		word-break: break-all;
		overflow-wrap: anywhere;
		white-space: pre-line;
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

	.ctrl-icon {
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
