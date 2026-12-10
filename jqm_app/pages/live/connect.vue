<template>
	<view class="page">
		<view class="status-bar"></view>
		<view class="nav">
			<view class="back" @click="goBack"><view class="arrow"></view></view>
			<view class="host">
				<image class="host-avatar" :src="host.avatar || '/static/role/role1.png'" mode="aspectFill" />
				<view class="host-info">
					<text class="host-name">{{ host.name || '语音主播' }}</text>
					<text class="host-role">{{ host.role || '情感导师' }}</text>
				</view>
			</view>
			<text class="online">在线</text>
		</view>

		<view class="privacy" :class="active && active.mode === 'private' ? 'private' : 'public'">
			<text class="privacy-title">
				{{ !active ? '选择连线方式' : (active.mode === 'private' ? '私人连线中' : '公开连线中') }}
			</text>
			<text class="privacy-sub">
				{{ active && active.mode === 'private' && !canHear ? '私人连线内容仅参与者可见' :
					(active && active.mode === 'private' ? '已进入私密房间，仅你和主播可听可见' : '公开连线：房间内所有人可听可见') }}
			</text>
		</view>

		<view class="queue" v-if="queuePosition">
			<text class="queue-text">正在排队，当前第 {{ queuePosition }} 位</text>
		</view>

		<view class="messages">
			<view v-for="m in messages" :key="m.id" class="bubble" :class="{ mine: m.mine }">
				<text class="bubble-text">{{ m.text }}</text>
			</view>
			<text v-if="!messages.length" class="empty">还没有公屏消息，打个招呼吧</text>
		</view>

		<view class="input-row">
			<input class="input" v-model="sayText" confirm-type="send" placeholder="分享点什么…"
				placeholder-class="input-ph" @confirm="sendSay" />
			<view class="send" @click="sendSay">发送</view>
		</view>

		<view class="actions">
			<view class="action private" @click="connect('private')">私人连线</view>
			<view class="action public" @click="connect('public')">公开连线</view>
			<view v-if="active && active.mine" class="action end" @click="end">结束连线</view>
		</view>
	</view>
</template>

<script>
	import ZegoExpressEngine from '@/uni_modules/zego-ZegoExpressUniApp-JS/components/zego-ZegoExpressUniApp-JS/lib/ZegoExpressEngine'
	import {
		getZegoToken
	} from '@/api/zegoApi.js'
	import {
		getLiveRoom,
		connectLive,
		endLiveSession,
		getLiveMessages
	} from '@/api/live.js'
	import {
		ensureZimLogin,
		enterZimRoom,
		leaveZimRoom,
		onZimMessage,
		sendZimText,
		getZimUser,
		ZIM_CONV
	} from '@/common/zim.js'

	export default {
		data() {
			return {
				hostId: '',
				host: {},
				active: null,
				canHear: true,
				canSeeMessages: true,
				queuePosition: 0,
				messages: [],
				sayText: '',
				me: null,
				engine: null,
				zegoRoomId: '',
				publishing: false,
				pollTimer: null,
				zimRoomId: '',
				offMessage: null
			}
		},
		onLoad(options = {}) {
			this.hostId = String(options.id || '')
			this.me = getZimUser()
			this.loadState()
			this.pollTimer = setInterval(() => this.loadState(true), 4000)
		},
		onUnload() {
			if (this.pollTimer) clearInterval(this.pollTimer)
			if (this.offMessage) this.offMessage()
			if (this.zimRoomId) leaveZimRoom(this.zimRoomId)
			if (this.engine) {
				try {
					this.engine.stopPublishingStream()
					this.engine.logoutRoom()
					ZegoExpressEngine.destroyEngine()
				} catch (e) {}
			}
		},
		methods: {
			async loadState(silent) {
				if (!this.hostId) return
				try {
					const state = await getLiveRoom(this.hostId)
					this.host = state.host || {}
					this.active = state.activeSession || null
					this.canHear = state.canHear !== false
					this.canSeeMessages = state.canSeeMessages !== false
					this.queuePosition = state.queuePosition || 0
					await this.applyPrivacy()
					if (this.active && this.canSeeMessages) await this.loadMessages()
					else this.messages = []
				} catch (e) {
					if (!silent) uni.showToast({ title: e.message || '房间加载失败', icon: 'none' })
				}
			},
			async applyPrivacy() {
				if (!this.active) {
					// 没有连麦时也能进入主播公开房间旁听
					const publicRoom = this.host.roomId
					if (publicRoom && publicRoom !== this.zegoRoomId) {
						await this.joinZego(publicRoom, false)
					}
					return
				}
				if (!this.canHear) {
					try {
						if (this.engine) {
							await this.engine.muteSpeaker(true)
							await this.engine.logoutRoom()
							this.zegoRoomId = ''
						}
					} catch (e) {}
					if (this.offMessage) {
						this.offMessage()
						this.offMessage = null
					}
					if (this.zimRoomId) {
						leaveZimRoom(this.zimRoomId)
						this.zimRoomId = ''
					}
					return
				}
				const roomId = this.active.roomId || this.host.roomId
				if (!roomId) return
				if (roomId !== this.zegoRoomId) {
					await this.joinZego(roomId, !!this.active.mine)
				}
				const zimRoom = this.active.mode === 'private' ? 'zim_private_' + this.active.id : 'zim_live_' + this.hostId
				if (zimRoom !== this.zimRoomId) this.joinZim(zimRoom)
			},
			async joinZego(roomId, publish) {
				try {
					if (!this.engine) {
						this.engine = await ZegoExpressEngine.createEngineWithProfile({
							appID: 1858989743,
							scenario: 7
						})
						this.engine.on('roomStreamUpdate', (roomID, updateType, streamList) => {
							if (updateType !== 'ADD' && updateType !== 0) return
							for (const item of streamList || []) this.playStream(item.streamID)
						})
					}
					if (this.zegoRoomId) {
						try { await this.engine.logoutRoom() } catch (e) {}
					}
					const tokenRes = await getZegoToken(this.me.userID, roomId)
					const token = tokenRes && tokenRes.data && tokenRes.data.token
					await this.engine.loginRoom(roomId, {
						userID: this.me.userID,
						userName: this.me.userName || this.me.userID
					}, { token })
					this.zegoRoomId = roomId
					await this.engine.muteSpeaker(false)
					if (publish) {
						await this.engine.startPublishingStream('stream_live_' + this.me.userID)
						this.publishing = true
					} else {
						try { await this.engine.muteMicrophone(true) } catch (e) {}
					}
				} catch (e) {
					uni.showToast({ title: '语音房间连接失败', icon: 'none' })
				}
			},
			async playStream(streamID) {
				if (!this.engine || !streamID) return
				try {
					await this.engine.startPlayingStream(streamID)
				} catch (e) {}
			},
			joinZim(roomId) {
				if (this.offMessage) this.offMessage()
				this.offMessage = onZimMessage(msg => {
					if (msg.conversationType !== ZIM_CONV.ROOM || msg.conversationID !== roomId) return
					const text = typeof msg.message === 'string' ? msg.message : ''
					if (!text) return
					const mine = msg.senderUserID === this.me.userID
					this.messages.push({
						id: msg.messageID || ('m_' + Date.now()),
						text: (mine ? '我' : '用户') + '：' + text,
						mine
					})
				})
				ensureZimLogin().then(() => enterZimRoom(roomId)).then(() => {
					this.zimRoomId = roomId
				}).catch(() => {})
			},
			async loadMessages() {
				try {
					const list = await getLiveMessages(this.active.id)
					const existing = this.messages.filter(m => m.fromZim)
					this.messages = (list || []).map(m => ({
						id: m.id,
						text: (m.senderName || '用户') + '：' + m.content
					})).concat(existing)
				} catch (e) {}
			},
			async connect(mode) {
				try {
					const state = await connectLive(this.hostId, mode)
					this.active = state.activeSession
					this.canHear = state.canHear !== false
					this.canSeeMessages = state.canSeeMessages !== false
					this.queuePosition = state.queuePosition || 0
					if (this.queuePosition) {
						uni.showToast({ title: '已加入排队，第 ' + this.queuePosition + ' 位', icon: 'none' })
					}
					await this.applyPrivacy()
				} catch (e) {
					uni.showToast({ title: e.message || '连线失败', icon: 'none' })
				}
			},
			async end() {
				if (!this.active) return
				await endLiveSession(this.active.id).catch(() => {})
				this.active = null
				this.canHear = true
				await this.loadState(true)
			},
			sendSay() {
				const text = this.sayText.trim()
				if (!text || !this.active) return
				if (!this.canSeeMessages) {
					uni.showToast({ title: '私人连线内容仅参与者可见', icon: 'none' })
					return
				}
				const roomId = this.zimRoomId || (this.active.mode === 'private' ? 'zim_private_' + this.active.id : 'zim_live_' + this.hostId)
				ensureZimLogin().then(() => enterZimRoom(roomId)).then(() => sendZimText(text, roomId, ZIM_CONV.ROOM))
				this.messages.push({ id: 'local_' + Date.now(), text: '我：' + text, mine: true, fromZim: true })
				this.sayText = ''
			},
			goBack() {
				uni.navigateBack()
			}
		}
	}
</script>

<style scoped>
	.page { min-height: 100vh; background: #faf6ff; padding: 0 28rpx 180rpx; box-sizing: border-box; }
	.status-bar { height: var(--status-bar-height, 0); }
	.nav { display: flex; align-items: center; height: 96rpx; }
	.back { width: 56rpx; height: 56rpx; display: flex; align-items: center; }
	.arrow { width: 22rpx; height: 22rpx; border-left: 4rpx solid #111; border-bottom: 4rpx solid #111; transform: rotate(45deg); }
	.host { flex: 1; display: flex; align-items: center; background: #fff; border-radius: 999rpx; padding: 8rpx; margin: 0 16rpx; }
	.host-avatar { width: 64rpx; height: 64rpx; border-radius: 50%; }
	.host-info { margin-left: 12rpx; display: flex; flex-direction: column; }
	.host-name { font-size: 25rpx; font-weight: 700; color: #222; }
	.host-role { font-size: 19rpx; color: #999; }
	.online { font-size: 20rpx; color: #27ae60; }
	.privacy { margin-top: 22rpx; padding: 24rpx; border-radius: 24rpx; display: flex; flex-direction: column; }
	.privacy.public { background: #e8f8ee; }
	.privacy.private { background: #f1e9ff; }
	.privacy-title { font-size: 27rpx; font-weight: 700; color: #222; }
	.privacy-sub { margin-top: 8rpx; font-size: 21rpx; color: #666; }
	.queue { margin-top: 16rpx; background: #fff6e5; border-radius: 18rpx; padding: 18rpx; }
	.queue-text { font-size: 22rpx; color: #9a6418; }
	.messages { margin-top: 24rpx; min-height: 480rpx; }
	.bubble { align-self: flex-start; max-width: 78%; margin-bottom: 14rpx; padding: 16rpx 22rpx; border-radius: 20rpx; background: #fff; }
	.bubble.mine { background: #e6ddff; align-self: flex-end; }
	.bubble-text { font-size: 23rpx; color: #333; line-height: 34rpx; }
	.empty { display: block; text-align: center; margin-top: 120rpx; font-size: 22rpx; color: #aaa; }
	.input-row { position: fixed; left: 28rpx; right: 28rpx; bottom: 132rpx; display: flex; align-items: center; }
	.input { flex: 1; height: 76rpx; background: #111; border-radius: 999rpx; color: #fff; padding: 0 24rpx; font-size: 23rpx; }
	.input-ph { color: rgba(255,255,255,.55); }
	.send { margin-left: 12rpx; width: 112rpx; height: 76rpx; border-radius: 999rpx; background: #111; color: #fff; text-align: center; line-height: 76rpx; font-size: 22rpx; }
	.actions { position: fixed; left: 28rpx; right: 28rpx; bottom: 30rpx; display: flex; gap: 14rpx; }
	.action { flex: 1; height: 82rpx; border-radius: 999rpx; text-align: center; line-height: 82rpx; font-size: 23rpx; color: #fff; }
	.action.private { background: linear-gradient(135deg, #c68cff, #9c6bff); }
	.action.public { background: linear-gradient(135deg, #ffb27d, #ff7a59); }
	.action.end { background: #333; flex: .7; }
</style>
