<template>
	<view class="page">
		<view class="video-wrap" @click="handleClickPlay">
			<view v-if="needClickPlay" class="tip">点击画面加载数字人</view>
			<view id="video-container"></view>
			<view v-if="subtitle.visible" class="subtitle" :class="subtitle.role">
				<view class="subtitle-tag">{{ subtitle.role === 'user' ? '我' : '数字人' }}</view>
				<text class="subtitle-text">{{ subtitle.text }}<text v-if="subtitle.streaming"
						class="subtitle-caret">▍</text></text>
			</view>
			<view v-if="showUnmuteBtn" class="unmute-btn" @click.stop="forceUnmute">
				🔊 点击开启声音
			</view>
		</view>

		<view class="btn-row">
			<button @click="startCall">开始数字人通话</button>
			<button @click="stopCall">结束通话</button>
		</view>

		<view class="btn-row" style="margin-top:16rpx;">
			<button @click="diagnoseMic">麦克风自检</button>
			<button @click="diagnosePublish">推流自检</button>
		</view>

		<view class="btn-row" style="margin-top:16rpx;">
			<button @click="diagnoseSoundLevel">采集电平</button>
			<button @click="diagnoseWebRTC">SDK方法</button>
		</view>

		<view class="chat-area">
			<input v-model="inputText" placeholder="输入你想对数字人说的话" class="chat-input" />
			<button @click="sendTextMsg" :disabled="!agentInstanceId">发送</button>
		</view>

		<view class="debug" v-if="debugLog.length">
			<view v-for="(l, i) in debugLog" :key="i">{{ l }}</view>
		</view>
	</view>
</template>

<script>
	import ZegoExpressEngine from '@/uni_modules/zego-ZegoExpressUniApp-JS/components/zego-ZegoExpressUniApp-JS/lib/ZegoExpressEngine';
	import {
		pushSubtitle,
		onSubtitle
	} from '@/common/subtitle.js'
	import {
		ensureZimLogin,
		enterZimRoom,
		leaveZimRoom,
		onZimMessage
	} from '@/common/zim.js'
	import {
		getZegoToken,
		startDigitalHuman,
		stopAgent,
		sendAgentTts
	} from "@/api/zegoApi.js"

	export default {
		data() {
			return {
				engine: null,
				zg: null, // 真正的 SDK 实例 = engine.zegoWebRTC

				userId: "user_h5_001",
				roomId: "room_h5_001",
				userStreamId: "stream_user_h5_001",
				token: "",
				agentInstanceId: "",
				agentStreamId: "",
				appID: 1858989743,
				digital_human_id: "63c3aa64-1d80-4b04-a0be-1c65614eb7eb",
				config_id: "web",

				isRoomConnected: false,
				playStream: null,
				videoDom: null,
				audioCtx: null,

				localStream: null,
				isPublishing: false,
				hasPublished: false,
				pubStateRaw: null,
				soundLevelOn: false,

				micGranted: false,

				// 推流质量
				lastQualityLog: 0,
				lastQualityStats: null,
				lastAudioBitrate: null,

				retryCount: 0,
				needClickPlay: false,
				showUnmuteBtn: false,
				delayTimer: null,
				inputText: '',
				debugLog: [],
				subtitle: {
					visible: false,
					role: 'agent',
					text: '',
					streaming: false,
					messageId: ''
				},
				subtitleBound: false,
				subtitleHideTimer: null,
				subtitleUnsub: null,
				zimSubtitleBound: false,
				zimConnected: false,
				zimRoomJoined: false,
				zimOffMessage: null
			}
		},

		onLoad() {
			// 即构实例和 Token 必须绑定当前登录用户，不能用固定测试用户 ID
			const userInfo = uni.getStorageSync('userInfo')
			if (userInfo && userInfo.id != null) {
				this.userId = String(userInfo.id)
			}
			// 其他通道（WebSocket / 业务层）可以通过 pushSubtitle 直接喂字幕
			this.subtitleUnsub = onSubtitle(payload => {
				if (!payload || !payload.text) return
				this.applySubtitle(payload.role || 'agent', payload.text, payload.end !== false, true,
					payload.id || '', true)
			})
		},

		onUnload() {
			if (this.subtitleUnsub) this.subtitleUnsub()
			if (this.subtitleHideTimer) clearTimeout(this.subtitleHideTimer)
			this.stopCall()
		},

		methods: {
			// ================= 日志 =================
			log(...args) {
				console.log(...args)
				const line = args.map(a => (typeof a === 'object' ? JSON.stringify(a) : a)).join(' ')
				this.debugLog.push(line)
				if (this.debugLog.length > 24) this.debugLog.shift()
			},

			toast(title, duration = 2500) {
				uni.showToast({
					title: title,
					icon: 'none',
					duration: duration
				})
			},

			normalizeCb(a, b, c, d) {
				if (a !== null && typeof a === 'object' && !Array.isArray(a)) {
					return {
						id: a.streamID || a.roomID || '',
						state: a.state,
						errorCode: a.errorCode,
						extendedData: a.extendedData
					}
				}
				return {
					id: a,
					state: b,
					errorCode: c,
					extendedData: d
				}
			},

			unwrapMediaStream(s) {
				if (!s) return null
				try {
					if (typeof s.getMediaStream === 'function') return s.getMediaStream()
				} catch (e) {}
				return s
			},

			audioTracksOf(s) {
				const ms = this.unwrapMediaStream(s)
				if (ms && typeof ms.getAudioTracks === 'function') return ms.getAudioTracks()
				return []
			},

			videoTracksOf(s) {
				const ms = this.unwrapMediaStream(s)
				if (ms && typeof ms.getVideoTracks === 'function') return ms.getVideoTracks()
				return []
			},

			// ★ 兼容嵌套结构：你这个 SDK 是 stats.audio.audioBitrate
			pickAudioBitrate(stats) {
				if (!stats) return null

				// 1) 嵌套结构优先
				if (stats.audio && typeof stats.audio === 'object') {
					for (const k of ['audioBitrate', 'audioSendBitrate', 'bitrate']) {
						if (stats.audio[k] !== undefined && stats.audio[k] !== null) return stats.audio[k]
					}
				}

				// 2) 扁平字段
				const flat = ['audioSendBitrate', 'audioBitrate', 'audioSendBitrateBps',
					'audioSentBitrate', 'sendAudioBitrate', 'audioKbps'
				]
				for (const k of flat) {
					if (stats[k] !== undefined && stats[k] !== null) return stats[k]
				}

				// 3) 兜底扫描
				for (const k in stats) {
					if (/audio/i.test(k) && /bitrate/i.test(k)) return stats[k]
				}
				return null
			},

			pickAudioMuteState(stats) {
				if (!stats) return null
				if (stats.audio && stats.audio.muteState !== undefined) return stats.audio.muteState
				if (stats.muteState !== undefined) return stats.muteState
				return null
			},

			// ================= AudioContext =================
			async resumeAudioContext() {
				try {
					const AC = window.AudioContext || window.webkitAudioContext
					if (!AC) return
					if (!this.audioCtx) this.audioCtx = new AC()
					if (this.audioCtx.state === 'suspended') {
						await this.audioCtx.resume()
						this.log('🔈 AudioContext resumed:', this.audioCtx.state)
					}
				} catch (e) {
					this.log('⚠️ AudioContext 异常:', e.message)
				}
			},

			// ================= 麦克风权限 =================
			async requestMicPermission() {
				try {
					if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
						const secure = (typeof window !== 'undefined') && window.isSecureContext
						this.log('❌ getUserMedia 不可用 | isSecureContext:', secure, '| origin:',
							(typeof location !== 'undefined' ? location.origin : 'N/A'))
						this.toast(secure ? '当前环境不支持麦克风' : '必须 HTTPS 访问才能用麦克风', 4000)
						return false
					}

					let state = 'prompt'
					try {
						if (navigator.permissions && navigator.permissions.query) {
							const p = await navigator.permissions.query({
								name: 'microphone'
							})
							state = p.state
						}
					} catch (e) {}

					if (state === 'denied') {
						this.log('❌ 麦克风权限已被拒绝')
						this.toast('麦克风被禁用，请点地址栏 🔒 允许', 4000)
						return false
					}

					const probe = await navigator.mediaDevices.getUserMedia({
						audio: true,
						video: false
					})
					const tracks = probe.getAudioTracks()
					this.log('🎤 麦克风授权成功 | 轨道数:', tracks.length, '| 设备:',
						tracks.map(t => t.label || '(无label)').join(','))

					await this.runMicLevelProbe(probe)
					tracks.forEach(t => t.stop())
					this.micGranted = true
					return true
				} catch (e) {
					this.log('❌ 麦克风授权失败:', e.name, e.message)
					const map = {
						NotAllowedError: '麦克风权限被拒绝，请点地址栏 🔒 允许',
						PermissionDeniedError: '麦克风权限被拒绝',
						NotFoundError: '没有检测到麦克风设备',
						DevicesNotFoundError: '没有检测到麦克风设备',
						NotReadableError: '麦克风被其他程序占用',
						TrackStartError: '麦克风被其他程序占用',
						SecurityError: '必须 HTTPS 访问才能用麦克风'
					}
					this.toast(map[e.name] || ('麦克风异常: ' + e.name), 4000)
					return false
				}
			},

			runMicLevelProbe(stream) {
				return new Promise((resolve) => {
					try {
						const AC = window.AudioContext || window.webkitAudioContext
						if (!AC) return resolve()
						const ctx = new AC()
						const src = ctx.createMediaStreamSource(stream)
						const analyser = ctx.createAnalyser()
						analyser.fftSize = 512
						src.connect(analyser)
						const buf = new Uint8Array(analyser.fftSize)
						let peak = 0
						let ticks = 0
						const timer = setInterval(() => {
							analyser.getByteTimeDomainData(buf)
							for (let i = 0; i < buf.length; i++) {
								const v = Math.abs(buf[i] - 128)
								if (v > peak) peak = v
							}
							ticks++
							if (ticks >= 20) {
								clearInterval(timer)
								try {
									src.disconnect()
								} catch (e) {}
								try {
									ctx.close()
								} catch (e) {}
								this.log('🎚 麦克风 2s 峰值:', peak, peak < 3 ? '（几乎无声）' : '（拾音正常）')
								if (peak < 3) this.toast('麦克风拾音几乎为 0，请检查设备', 4000)
								resolve()
							}
						}, 100)
					} catch (e) {
						this.log('⚠️ 电平检测异常:', e.message)
						resolve()
					}
				})
			},

			// ================= 创建本地纯音频流 =================
			async createLocalStreamSafe() {
				if (this.localStream) return this.localStream

				const zg = this.zg
				if (!zg) {
					this.log('❌ zg（zegoWebRTC）不存在')
					return null
				}

				const paramSets = [{
						camera: {
							video: false,
							audio: true
						}
					},
					{
						camera: {
							video: true,
							audio: true
						}
					},
					{}
				]

				for (const p of paramSets) {
					try {
						this.log('🎬 createZegoStream 尝试参数:', JSON.stringify(p))
						const s = await zg.createZegoStream(p)
						if (!s) {
							this.log('⚠️ createZegoStream 返回空')
							continue
						}
						const a = this.audioTracksOf(s)
						const v = this.videoTracksOf(s)
						this.log(`✅ createZegoStream 成功 | 音频:${a.length} 视频:${v.length}`)
						a.forEach((t, i) => this.log(
							`  音频[${i}] label:${t.label || '-'} enabled:${t.enabled} muted:${t.muted} state:${t.readyState}`
							))

						if (a.length === 0) {
							this.log('⚠️ 无音频轨，继续尝试下一组参数')
							continue
						}
						this.localStream = s
						return s
					} catch (e) {
						this.log(`⚠️ createZegoStream 失败 | ${e.name}: ${e.message}`)
					}
				}

				this.log('❌ createZegoStream 全部失败')
				return null
			},

			// ================= 引擎初始化 =================
			async initEngine() {
				this.log("【1】初始化引擎 | scenario: 7（AI Agent 推荐语聊房场景）")
				this.engine = await ZegoExpressEngine.createEngineWithProfile({
					appID: this.appID,
					scenario: 7
				})
				this.zg = this.engine.zegoWebRTC || null
				this.log("【2】引擎创建成功 | zegoWebRTC:", !!this.zg)
				this.bindSubtitleEvents()

				const zg = this.zg || this.engine

				zg.on('roomStateUpdate', (roomID, state, errorCode, extendedData) => {
					this.log('🎯 roomStateUpdate:', roomID, '| state:', state, '| err:', errorCode)
					if (state === 2 || state === 'CONNECTED' || state === 'LOGINED') {
						this.isRoomConnected = true
						this.log('✅ 房间 CONNECTED')
					} else if (state === 0 || state === 'DISCONNECTED') {
						this.isRoomConnected = false
					}
				})

				zg.on('playerStateUpdate', (...args) => {
					const r = this.normalizeCb(...args)
					this.log('🎬 playerStateUpdate | id:', r.id, '| state:', r.state, '| err:', r.errorCode)
					if (r.id && this.agentStreamId && r.id !== this.agentStreamId) return
					if (r.state === 2 || r.state === 'PLAYING') this.log('✅ 拉流 PLAYING')
					else if (r.errorCode) this.toast(`拉流异常，错误码${r.errorCode}`)
				})

				zg.on('publisherStateUpdate', (...args) => {
					const r = this.normalizeCb(...args)
					this.pubStateRaw = r
					this.log('📤 publisherStateUpdate | id:', r.id, '| state:', r.state, '| err:', r.errorCode)
					if (r.state === 2 || r.state === 'PUBLISHING') {
						this.isPublishing = true
						this.hasPublished = true
						this.log('✅ 推流已建立 PUBLISHING')
					} else if (r.state === 1 || r.state === 'PUBLISH_REQUESTING') {
						this.log('⏳ 推流请求中')
					} else if (r.state === 0 || r.state === 'NO_PUBLISH') {
						this.isPublishing = false
					}
					if (r.errorCode) this.log('❌ 推流错误码:', r.errorCode)
				})

				// ★ 推流质量：兼容嵌套 stats.audio.audioBitrate
				zg.on('publishQualityUpdate', (streamID, stats) => {
					this.lastQualityStats = stats
					const abr = this.pickAudioBitrate(stats)
					const mute = this.pickAudioMuteState(stats)
					this.lastAudioBitrate = abr

					const now = Date.now()
					if (now - this.lastQualityLog < 3000) return
					this.lastQualityLog = now

					this.log(
						`📊 推流质量 | 音频码率:${abr} kbps | 音频静音:${mute} | 视频静音:${stats && stats.video ? stats.video.muteState : '-'}`
						)
					if (abr === 0 || abr === null) {
						this.log('📊 完整 stats:', JSON.stringify(stats))
					}
				})

				zg.on('soundLevelUpdate', (levels) => {
					this.log('🎙 soundLevelUpdate:', JSON.stringify(levels))
				})

				this.log("【3】监听注册完毕")
			},

			// ================= 推流 =================
			async startPublishAudio() {
				if (this.hasPublished) return this.log('ℹ️ 已推流，跳过')

				const zg = this.zg
				if (!zg) return this.log('❌ zg 不存在，无法推流')

				if (!this.localStream) {
					this.log('❌ localStream 为空，拒绝推流')
					this.toast('本地流创建失败，无法通话', 4000)
					return
				}

				try {
					this.log("【4】开始推流 | streamID:", this.userStreamId)
					await zg.startPublishingStream(this.userStreamId, this.localStream)
					this.log("✅ startPublishingStream 调用成功")

					this.hasPublished = true

					try {
						if (typeof zg.mutePublishStreamAudio === 'function') {
							await zg.mutePublishStreamAudio(false)
							this.log("🔊 mutePublishStreamAudio(false) 已确认")
						}
					} catch (e) {
						this.log("⚠️ mutePublishStreamAudio 异常:", e.message)
					}

					this.startSoundLevelMonitor()

					setTimeout(() => {
						this.log("🔎 推流回查 isPublishing:", this.isPublishing,
							'| 音频码率:', this.lastAudioBitrate,
							'|', JSON.stringify(this.pubStateRaw))
					}, 6000)

					uni.showToast({
						title: "推流已发起",
						icon: 'success'
					})
				} catch (err) {
					this.hasPublished = false
					this.log("❌ 推流异常:", err.name, err.message, 'code:', err.code)
					this.toast(`推流失败 ${err.name || ''} ${err.message || ''}`, 4000)
				}
			},

			async startSoundLevelMonitor() {
				if (this.soundLevelOn) return
				const zg = this.zg
				try {
					if (zg && typeof zg.startSoundLevelMonitor === 'function') {
						// 部分版本必须传毫秒参数
						try {
							await zg.startSoundLevelMonitor(100)
						} catch (e1) {
							await zg.startSoundLevelMonitor()
						}
						this.soundLevelOn = true
						this.log('🎙 采集电平监测已启动')
					}
				} catch (e) {
					this.log('⚠️ startSoundLevelMonitor 失败:', e.message)
				}
			},

			// ================= 拉流播放 =================
			async handleClickPlay() {
				this.log("👉 点击画面 needClickPlay:", this.needClickPlay, "streamId:", this.agentStreamId)
				if (!this.needClickPlay || !this.agentStreamId || !this.engine) {
					this.log("❌ 不满足拉流条件")
					return
				}

				await this.resumeAudioContext()

				let playTimeout = setTimeout(() => {
					this.log("❌ 拉流超时 4s")
					this.toast("拉流超时，请稍后再点")
				}, 4000)

				try {
					const zg = this.zg
					const stream = await zg.startPlayingStream(this.agentStreamId, {
						jitterBufferTarget: 500
					})
					clearTimeout(playTimeout)
					this.log("✅ startPlayingStream 返回:", !!stream)
					if (!stream) throw new Error("startPlayingStream 返回空")

					this.playStream = stream
					this.needClickPlay = false

					const container = document.getElementById('video-container')
					if (!container) throw new Error("找不到 video-container 容器")
					container.innerHTML = ''

					const videoDom = document.createElement('video')
					videoDom.id = 'rawVideo'
					videoDom.autoplay = true
					videoDom.playsInline = true
					videoDom.setAttribute('webkit-playsinline', 'true')
					videoDom.setAttribute('x5-playsinline', 'true')
					videoDom.style.width = "100%"
					videoDom.style.height = "100%"
					videoDom.style.objectFit = "cover"
					container.appendChild(videoDom)

					videoDom.muted = true
					videoDom.volume = 1.0
					const ms = this.unwrapMediaStream(stream)
					videoDom.srcObject = ms || stream
					this.videoDom = videoDom

					try {
						await videoDom.play()
						videoDom.muted = false
						videoDom.volume = 1.0
						this.showUnmuteBtn = false
						this.log("✅ play 成功，已解除静音 muted:", videoDom.muted)
					} catch (e) {
						this.log("❌ play() 被拦截:", e.message || e)
						this.showUnmuteBtn = true
						this.toast("视频被拦截，请点右下角开启声音", 3000)
					}

					try {
						if (typeof zg.muteSpeaker === 'function') {
							zg.muteSpeaker(false)
							this.log("🔊 muteSpeaker(false) 已执行")
						}
					} catch (e) {}

					try {
						if (typeof zg.setAudioRouteToSpeaker === 'function') {
							zg.setAudioRouteToSpeaker()
							this.log("🔊 setAudioRouteToSpeaker 已执行")
						}
					} catch (e) {}

					const vTracks = ms && ms.getVideoTracks ? ms.getVideoTracks() : []
					const aTracks = ms && ms.getAudioTracks ? ms.getAudioTracks() : []
					this.log("🎞 视频轨:", vTracks.length, "音频轨:", aTracks.length)
					aTracks.forEach((t, i) => {
						if (!t.enabled) t.enabled = true
						this.log(`🎵 音频轨[${i}] enabled:`, t.enabled, 'muted:', t.muted, 'state:', t.readyState)
					})
				} catch (e) {
					clearTimeout(playTimeout)
					this.log("❌ startPlayingStream 异常:", e.message || e)
					this.toast("拉流异常:" + (e.message || e))
				}
			},

			async forceUnmute() {
				await this.resumeAudioContext()
				if (!this.videoDom) return
				this.videoDom.muted = false
				this.videoDom.volume = 1.0
				try {
					await this.videoDom.play()
				} catch (e) {}
				try {
					const zg = this.zg
					if (zg && typeof zg.muteSpeaker === 'function') zg.muteSpeaker(false)
				} catch (e) {}
				this.showUnmuteBtn = false
				this.toast("已开启声音")
			},

			// ================= ZIM 字幕通道 =================
			async initZimSubtitle() {
				if (this.zimSubtitleBound) return
				this.zimSubtitleBound = true
				try {
					this.zimOffMessage = onZimMessage(msg => {
						if (msg.direction === 1) return
						// 只解析字幕报文，普通聊天文本不会命中
						this.handleSubtitlePayload(msg.message)
						if (msg.extendedData) this.handleSubtitlePayload(msg.extendedData)
					})
					await ensureZimLogin()
					this.zimConnected = true
					if (this.roomId) {
						await enterZimRoom(this.roomId)
						this.zimRoomJoined = true
					}
					this.log('🎬 ZIM 字幕通道已连接 | room:', this.roomId)
				} catch (e) {
					this.zimConnected = false
					this.log('⚠️ ZIM 字幕通道未连接:', e && e.message)
				}
			},

			closeZimSubtitle() {
				if (this.zimOffMessage) {
					this.zimOffMessage()
					this.zimOffMessage = null
				}
				if (this.zimRoomJoined) {
					leaveZimRoom(this.roomId)
					this.zimRoomJoined = false
				}
				this.zimSubtitleBound = false
				this.zimConnected = false
			},

			// ================= 字幕 =================
			bindSubtitleEvents() {
				const zg = this.zg || (this.engine && this.engine.zegoWebRTC)
				if (!zg || typeof zg.on !== 'function' || this.subtitleBound) return
				this.subtitleBound = true
				const sub = (name, fn) => {
					try {
						zg.on(name, fn)
						this.log('🎬 已订阅字幕事件:', name)
					} catch (e) {
						this.log('⚠️ 字幕事件订阅失败:', name, e && e.message)
					}
				}
				// AI Agent 优化版 Express SDK 的文本回调：Cmd 3=用户 ASR，Cmd 4=智能体回答
				sub('recvExperimentalAPI', result => {
					this.log('🎬 recvExperimentalAPI:', JSON.stringify(result).slice(0, 240))
					this.handleSubtitlePayload(result)
				})
				// 兼容通过房间消息/自定义信令下发字幕的实现
				sub('IMRecvBroadcastMessage', (roomID, list) => this.handleSubtitlePayload(list))
				sub('IMRecvBarrageMessage', (roomID, list) => this.handleSubtitlePayload(list))
				sub('IMRecvCustomCommand', (roomID, fromUser, command) => this.handleSubtitlePayload(command))
			},

			handleSubtitlePayload(raw, depth = 0) {
				if (raw === null || raw === undefined || depth > 5) return

				if (typeof raw === 'string') {
					const str = raw.trim()
					if (!str) return
					if (str[0] === '{' || str[0] === '[') {
						try {
							this.handleSubtitlePayload(JSON.parse(str), depth + 1)
						} catch (e) {}
					}
					return
				}

				if (Array.isArray(raw)) {
					raw.forEach(item => this.handleSubtitlePayload(item, depth + 1))
					return
				}

				if (typeof raw !== 'object') return

				const cmd = raw.Cmd !== undefined ? raw.Cmd : raw.cmd
				const data = raw.Data !== undefined ? raw.Data : raw.data
				if ((cmd === 3 || cmd === 4) && data && typeof data === 'object') {
					const text = data.Text !== undefined ? data.Text : data.text
					const end = !!(data.EndFlag !== undefined ? data.EndFlag : data.endFlag)
					const start = !!(data.StartFlag !== undefined ? data.StartFlag : data.startFlag)
					const mid = data.MessageId !== undefined ? data.MessageId : data.messageId
					this.applySubtitle(cmd === 3 ? 'user' : 'agent', text, end, start, mid)
					return
				}

				// 业务自定义格式：{ role: 'agent'|'user', text, end, id }
				if (typeof raw.text === 'string' && (raw.role || raw.type === 'subtitle')) {
					const role = raw.role === 'user' ? 'user' : 'agent'
					this.applySubtitle(role, raw.text, raw.end !== false, !!raw.start, raw.id)
					return
				}

				const keys = ['msgContent', 'msg_content', 'content', 'message', 'params', 'payload', 'Data',
					'data'
				]
				for (let i = 0; i < keys.length; i++) {
					const key = keys[i]
					if (raw[key] !== undefined) this.handleSubtitlePayload(raw[key], depth + 1)
				}
			},

			applySubtitle(role, text, end, start, messageId, replace) {
				if (text === null || text === undefined) return
				const value = String(text)
				if (!value.trim() && !end) return

				const nextRole = role === 'user' ? 'user' : 'agent'
				const nextId = messageId ? String(messageId) : ''
				const current = this.subtitle || {}
				const isNew = !!replace || !!start || !current.visible || current.role !== nextRole ||
					(!!nextId && nextId !== current.messageId)

				if (isNew) {
					this.subtitle = {
						visible: true,
						role: nextRole,
						text: value,
						streaming: !end,
						messageId: nextId
					}
				} else {
					// 用户 ASR 每次是全量文本；智能体回答是增量文本
					this.subtitle.text = nextRole === 'user' ? value : current.text + value
					this.subtitle.streaming = !end
					this.subtitle.visible = true
				}

				this.log('🎬 字幕[' + nextRole + ']', value.slice(0, 40), end ? '(end)' : '')
				if (end) this.scheduleSubtitleHide()
				else this.clearSubtitleHide()
			},

			scheduleSubtitleHide(delay = 4000) {
				this.clearSubtitleHide()
				this.subtitleHideTimer = setTimeout(() => {
					this.subtitleHideTimer = null
					if (this.subtitle) {
						this.subtitle.visible = false
						this.subtitle.streaming = false
					}
				}, delay)
			},

			clearSubtitleHide() {
				if (this.subtitleHideTimer) {
					clearTimeout(this.subtitleHideTimer)
					this.subtitleHideTimer = null
				}
			},

			resetSubtitle() {
				this.clearSubtitleHide()
				this.subtitle = {
					visible: false,
					role: 'agent',
					text: '',
					streaming: false,
					messageId: ''
				}
			},

			// ================= TTS =================
			async sendTextMsg() {
				const text = this.inputText.trim()
				if (!text) return
				if (!this.agentInstanceId) return this.toast("请先开始通话")
				this.log('📨 发送 TTS:', text)
				try {
					await sendAgentTts(this.agentInstanceId, text)
					this.inputText = ''
					pushSubtitle({
						role: 'agent',
						text,
						end: true,
						source: 'tts'
					})
					this.toast("发送成功，数字人正在朗读")
				} catch (e) {
					this.log("❌ 发送 TTS 失败:", e.message)
					this.toast("发送失败")
				}
			},

			// ================= 开始通话 =================
			async startCall() {
				try {
					this.log("【开始通话】")
					await this.resumeAudioContext()

					const micOk = await this.requestMicPermission()
					if (!micOk) {
						this.toast('麦克风未授权，无法通话', 4000)
						this.log('❌ 麦克风未授权，终止')
						return
					}

					if (!this.engine) await this.initEngine()
					if (this.isRoomConnected) return this.toast("已经在房间内")

					this.agentStreamId = ""
					this.agentInstanceId = ""
					this.resetSubtitle()
					this.needClickPlay = false
					this.showUnmuteBtn = false
					this.hasPublished = false
					this.isPublishing = false
					this.pubStateRaw = null
					this.lastQualityLog = 0
					this.lastAudioBitrate = null
					if (this.delayTimer) clearTimeout(this.delayTimer)

					// 1. token
					this.log("【5】请求 token")
					const tokenRes = await getZegoToken(this.userId, this.roomId)
					this.token = tokenRes && tokenRes.data && tokenRes.data.token
					if (!this.token) return this.toast("token 为空！")
					this.checkTokenPrivilege(this.token)

					// 2. 登录房间
					this.log("【6】loginRoom")
					const zg = this.zg
					await zg.loginRoom(this.roomId, this.token, {
						userID: this.userId,
						userName: "H5用户"
					})
					this.log("【7】loginRoom 完成")
					this.isRoomConnected = true
					// 尽早建立 ZIM 字幕通道，避免漏掉数字人开场白
					this.initZimSubtitle()

					// 3. 创建本地纯音频流
					this.log("【7.1】createZegoStream")
					const local = await this.createLocalStreamSafe()
					if (!local) {
						this.toast('本地流创建失败，无法通话', 5000)
						this.log('❌ localStream 创建失败，中止流程')
						return
					}

					// 4. 推流
					this.log("【7.2】startPublishingStream")
					await this.startPublishAudio()

					// 5. 启动数字人
					this.log("【8】启动数字人")
					const agentRes = await startDigitalHuman({
						digital_human_id: this.digital_human_id,
						config_id: this.config_id,
						user_id: this.userId,
						room_id: this.roomId,
						user_stream_id: this.userStreamId
					})
					this.log("【后端返回】code:", agentRes.code, '| msg:', agentRes.message)

					if (agentRes.code !== 0 || !agentRes.agent_instance_id) {
						return this.toast("数字人启动失败")
					}

					this.agentInstanceId = agentRes.agent_instance_id
					this.agentStreamId = agentRes.agent_stream_id
					this.log('✅ agentInstanceId:', this.agentInstanceId, '| agentStreamId:', this.agentStreamId)

					this.delayTimer = setTimeout(() => {
						this.needClickPlay = true
						this.toast("可以点击画面加载数字人", 3000)
					}, 5000)
				} catch (e) {
					this.log("❌ 启动通话异常:", e.message || e)
					this.toast("启动失败:" + (e.message || e), 4000)
				}
			},

			checkTokenPrivilege(token) {
				try {
					const payloadB64 = token.split('.')[1]
					if (!payloadB64) return
					const b64 = payloadB64.replace(/-/g, '+').replace(/_/g, '/')
					const json = decodeURIComponent(
						atob(b64).split('').map(c =>
							'%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
						).join('')
					)
					const payload = JSON.parse(json)
					const p = payload.privilege || {}
					this.log('🔑 token 权限:', JSON.stringify(p),
						'| login:', p['1'] === 1 ? '有' : '无',
						'| publish:', p['2'] === 1 ? '有' : '无')
					if (p['2'] !== 1) {
						this.log('❌ token 没有 publish 权限')
						this.toast('token 缺 publish 权限，找后端补', 5000)
					}
				} catch (e) {
					this.log('⚠️ token 解析失败:', e.message)
				}
			},

			// ================= 结束通话 =================
			async stopCall() {
				if (this.delayTimer) {
					clearTimeout(this.delayTimer)
					this.delayTimer = null
				}

				const zg = this.zg || this.engine

				try {
					if (zg && this.agentStreamId) {
						await zg.stopPlayingStream(this.agentStreamId)
						this.log("⏹ stopPlayingStream 完成")
					}
				} catch (e) {}

				try {
					if (zg && this.hasPublished) {
						await zg.stopPublishingStream(this.userStreamId)
						this.log("⏹ stopPublishingStream 完成")
					}
				} catch (e) {}
				this.hasPublished = false
				this.isPublishing = false

				try {
					if (this.soundLevelOn && zg && typeof zg.stopSoundLevelMonitor === 'function') {
						await zg.stopSoundLevelMonitor()
						this.soundLevelOn = false
					}
				} catch (e) {}

				try {
					if (this.localStream && zg && typeof zg.destroyStream === 'function') {
						await zg.destroyStream(this.localStream)
						this.log("⏹ destroyStream 完成")
					} else if (this.localStream) {
						const ms = this.unwrapMediaStream(this.localStream)
						if (ms && typeof ms.getTracks === 'function') ms.getTracks().forEach(t => t.stop())
					}
				} catch (e) {
					this.log('⚠️ destroyStream 异常:', e.message)
				}
				this.localStream = null

				this.videoDom = null
				this.playStream = null
				const container = document.getElementById('video-container')
				if (container) container.innerHTML = ''

				try {
					if (this.agentInstanceId && stopAgent) {
						await stopAgent(this.agentInstanceId)
						this.log("⏹ 后端数字人已释放")
					}
				} catch (e) {}

				if (zg) {
					try {
						await zg.logoutRoom(this.roomId)
					} catch (e) {}
				}
				try {
					ZegoExpressEngine.destroyEngine()
				} catch (e) {}
				this.engine = null
				this.zg = null
				this.subtitleBound = false
				this.resetSubtitle()
				this.closeZimSubtitle()

				try {
					if (this.audioCtx && this.audioCtx.state !== 'closed') await this.audioCtx.close()
				} catch (e) {}
				this.audioCtx = null

				this.retryCount = 0
				this.isRoomConnected = false
				this.needClickPlay = false
				this.showUnmuteBtn = false
				this.micGranted = false
				this.agentStreamId = ""
				this.agentInstanceId = ""
				this.inputText = ''
				this.lastQualityStats = null
				this.lastAudioBitrate = null
				this.debugLog = []

				uni.showToast({
					title: "通话结束",
					icon: 'none'
				})
			},

			// ================= 自检 =================
			async diagnoseMic() {
				this.log("=========== 麦克风自检 ===========")
				this.log('协议:', location.protocol, '| isSecureContext:', window.isSecureContext)
				this.log('mediaDevices:', !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia))
				try {
					const devices = await navigator.mediaDevices.enumerateDevices()
					const audios = devices.filter(d => d.kind === 'audioinput')
					this.log('🎤 音频输入设备数:', audios.length)
					audios.forEach((d, i) => this.log(`  [${i}] ${d.label || '(授权前无label)'}`))
				} catch (e) {}
				await this.requestMicPermission()
				this.log("=========== 自检结束 ===========")
			},

			async diagnosePublish() {
				this.log("=========== 推流自检 ===========")
				this.log('engine:', !!this.engine, '| zg:', !!this.zg, '| localStream:', !!this.localStream)
				this.log('hasPublished:', this.hasPublished, '| isPublishing:', this.isPublishing)
				this.log('最近推流状态:', JSON.stringify(this.pubStateRaw))

				if (this.localStream) {
					const a = this.audioTracksOf(this.localStream)
					const v = this.videoTracksOf(this.localStream)
					this.log('本地流 | 音频轨:', a.length, '| 视频轨:', v.length)
					a.forEach((t, i) => this.log(`  音频[${i}] enabled:`, t.enabled, 'muted:', t.muted, 'state:', t
						.readyState))
				} else {
					this.log('⚠️ localStream 为空')
				}

				if (this.lastQualityStats) {
					this.log('📊 音频码率:', this.pickAudioBitrate(this.lastQualityStats), 'kbps',
						'| 音频静音:', this.pickAudioMuteState(this.lastQualityStats))
				} else {
					this.log('⚠️ 还没收到 publishQualityUpdate')
				}

				this.log("=========== 自检结束 ===========")
			},

			async diagnoseSoundLevel() {
				this.log("=========== 采集电平诊断 ===========")
				await this.startSoundLevelMonitor()
				if (this.soundLevelOn) this.log('✅ 请对着麦克风说话，观察 soundLevelUpdate')
				else this.log('❌ 启动失败（不影响推流）')
				this.log("=========== 诊断结束 ===========")
			},

			async diagnoseWebRTC() {
				this.log("=========== SDK 方法探查 ===========")
				if (!this.zg) return this.log('❌ zg 为空')
				const arr = this.collectMethods(this.zg)
				this.log('🔧 zegoWebRTC 方法数:', arr.length)
				this.log('🔧 含 stream:', arr.filter(n => /stream/i.test(n)).join(',') || '(无)')
				this.log("=========== 探查结束 ===========")
			},

			collectMethods(obj) {
				const names = new Set()
				try {
					let o = obj
					let depth = 0
					while (o && o !== Object.prototype && depth < 4) {
						Object.getOwnPropertyNames(o).forEach(n => names.add(n))
						o = Object.getPrototypeOf(o)
						depth++
					}
				} catch (e) {}
				return [...names].filter(n => !n.startsWith('_') && n !== 'constructor')
			}
		}
	}
</script>

<style scoped>
	.page {
		padding: 30rpx;
	}

	.video-wrap {
		width: 100%;
		height: 600rpx;
		background: #333;
		position: relative;
		margin-bottom: 20rpx;
		overflow: hidden;
	}

	.tip {
		color: #fff;
		font-size: 32rpx;
		text-align: center;
		line-height: 600rpx;
		position: absolute;
		z-index: 2;
		width: 100%;
		height: 100%;
	}

	.subtitle {
		position: absolute;
		left: 20rpx;
		right: 20rpx;
		bottom: 96rpx;
		z-index: 9;
		display: flex;
		align-items: flex-start;
		padding: 16rpx 18rpx;
		border-radius: 16rpx;
		background: rgba(0, 0, 0, 0.66);
	}

	.subtitle-tag {
		flex-shrink: 0;
		margin-right: 12rpx;
		padding: 2rpx 10rpx;
		border-radius: 6rpx;
		font-size: 20rpx;
		line-height: 1.7;
		color: #fff;
		background: rgba(255, 255, 255, 0.18);
	}

	.subtitle.agent .subtitle-tag {
		color: #171717;
		font-weight: 600;
		background: #f6bc06;
	}

	.subtitle-text {
		flex: 1;
		font-size: 25rpx;
		line-height: 1.6;
		color: #fff;
		word-break: break-all;
	}

	.subtitle-caret {
		margin-left: 2rpx;
		color: #f6bc06;
	}

	.unmute-btn {
		position: absolute;
		right: 20rpx;
		bottom: 20rpx;
		z-index: 10;
		padding: 12rpx 24rpx;
		background: rgba(255, 60, 60, 0.85);
		color: #fff;
		font-size: 26rpx;
		border-radius: 30rpx;
	}

	.btn-row {
		display: flex;
		gap: 20rpx;
	}

	.btn-row button {
		flex: 1;
		font-size: 28rpx;
	}

	.chat-area {
		display: flex;
		gap: 16rpx;
		margin-top: 20rpx;
	}

	.chat-input {
		flex: 1;
		border: 1rpx solid #ccc;
		padding: 16rpx;
		border-radius: 8rpx;
	}

	.debug {
		margin-top: 20rpx;
		padding: 16rpx;
		background: #f5f5f5;
		font-size: 22rpx;
		color: #666;
		border-radius: 8rpx;
		word-break: break-all;
	}
</style>
