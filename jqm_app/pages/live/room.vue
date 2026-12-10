<template>
	<view class="page">
		<view class="status-bar"></view>

		<view class="nav">
			<view class="back" hover-class="back-hover" @click="goBack"><view class="arrow"></view></view>
			<view class="host">
				<image class="host-avatar" :src="host.avatar || '/static/role/role1.png'" mode="aspectFill" />
				<view class="host-info">
					<text class="host-name">{{ host.name || '语音主播' }}</text>
					<text class="host-role">{{ host.role || '情感导师' }}</text>
				</view>
				<view v-if="!isHost" class="follow" :class="{ on: followed }" hover-class="follow-hover" @click="toggleFollow">
					<text class="follow-txt">{{ followed ? '已关注' : '关注' }}</text>
				</view>
				<view v-else class="host-live-tag">主播端</view>
			</view>
			<view class="nav-right">
				<view class="mini-person"></view>
				<text class="mini-num">{{ queue.length || 0 }}</text>
				<text class="share">↗</text>
			</view>
		</view>

		<view class="stage">
			<view class="stage-blob"></view>
			<view class="stage-row">
				<view class="stage-avatar">
					<image class="stage-img" :src="host.avatar || '/static/role/role1.png'" mode="aspectFill" />
				</view>
				<view class="wave-wrap">
					<image class="stage-wave" src="/static/live/live_group_1410112206.png" mode="widthFix" />
				</view>
				<view class="stage-avatar">
					<image v-if="!leftUser.anonymous" class="stage-img" :src="leftUser.avatar" mode="aspectFill" />
					<view v-else class="anon-avatar">?</view>
				</view>
			</view>

			<view class="stage-names">
				<view class="sn-left">
					<text class="sn-name">{{ host.name || '主播' }}</text>
					<text class="sn-lv">lv.{{ host.level || 1 }}</text>
				</view>
				<text class="sn-right">{{ leftUser.name }}</text>
			</view>

			<view class="stage-tags">
				<view class="stag"><text class="stag-k">近期连麦</text><text class="stag-v">{{ host.recentSessions || 0 }}</text></view>
				<view class="stag"><text class="stag-k">近期好评</text><text class="stag-v">{{ host.rating || 100 }}%</text></view>
				<view class="stag"><text class="stag-k">入住平台</text><text class="stag-v">108天</text></view>
				<view class="seat"><text class="seat-num">{{ active ? '1' : '0' }}</text><text class="seat-txt">麦序</text></view>
			</view>
		</view>

		<!-- 主播操作台 -->
		<view v-if="isHost" class="host-console">
			<view class="console-head">
				<view class="console-live"><view class="dot"></view><text>直播中</text></view>
				<text class="console-mic" :class="{ muted }" @click="toggleMic">{{ muted ? '麦克风已关闭' : '麦克风开启' }}</text>
			</view>
			<view class="console-settings">
				<view class="toggle" :class="{ on: host.allowPublic }" @click="toggleSetting('allowPublic')">公开连线</view>
				<view class="toggle" :class="{ on: host.allowPrivate }" @click="toggleSetting('allowPrivate')">私人连线</view>
				<text class="console-end" @click="endLive">结束直播</text>
			</view>
			<view v-if="!active && !queue.length" class="console-empty">等待用户进入直播间，用户可以随时进入旁听</view>
			<view v-if="active" class="console-session">
				<view class="cs-main">
					<text class="cs-name">{{ active.mode === 'private' ? '匿名用户' : '公开连麦用户' }}</text>
					<text class="cs-sub">{{ active.mode === 'private' ? '私人连线 · 仅你们可听' : '公开连线 · 全场可听' }}</text>
				</view>
				<view class="mini danger" @click="reject(active)">拒麦</view>
				<view class="mini" @click="skip">跳过</view>
			</view>
			<view v-if="queue.length" class="queue-head">
				<text class="queue-title">排队列表 {{ queue.length }} 人</text>
				<text class="queue-toggle" @click="toggleQueue">{{ queueExpanded ? '收起' : '展开' }}</text>
			</view>
			<view v-for="item in visibleQueue" :key="item.id" class="console-session wait">
				<view class="cs-main">
					<text class="cs-name">{{ item.mode === 'private' ? '匿名用户' : '公开连麦用户' }}</text>
					<text class="cs-sub">{{ item.mode === 'private' ? '私人连线' : '公开连线' }} · 排队第{{ item.queuePosition }}位</text>
				</view>
				<view class="mini accept" @click="accept(item)">接麦</view>
				<view class="mini danger" @click="reject(item)">拒麦</view>
			</view>
			<view v-if="queueExpanded && queue.length > 10" class="queue-pager">
				<text class="pager-btn" :class="{ disabled: queuePage <= 1 }" @click="prevQueuePage">上一页</text>
				<text class="pager-info">{{ queuePage }} / {{ queuePages }}</text>
				<text class="pager-btn" :class="{ disabled: queuePage >= queuePages }" @click="nextQueuePage">下一页</text>
			</view>
		</view>

		<view v-if="!isHost && queuePosition" class="user-queue">
			<text>排队中 · 第 {{ queuePosition }} 位</text>
			<text class="user-queue-cancel" @click="cancelQueue">取消排队</text>
		</view>

		<scroll-view v-if="!isHost" class="cats" scroll-x :show-scrollbar="false">
			<view class="cat" v-for="c in cats" :key="c.name" hover-class="cat-hover" @click="pickCat(c)">
				<image class="cat-ico" :src="c.icon" mode="aspectFit" />
				<text class="cat-name">{{ c.name }}</text>
			</view>
		</scroll-view>

		<view v-if="canSeeMessages" class="talk">
			<text v-if="active && active.mode === 'private'" class="talk-state private">私人连线 · 内容仅你和主播可见</text>
			<text v-else-if="connection === 'connected'" class="talk-state ok">公屏实时同步</text>
			<text v-else class="talk-state off">本地模式</text>
			<view class="bubble" v-for="m in messages" :key="m.id" :class="{ mine: m.mine }">
				<text class="bubble-txt">{{ m.text }}</text>
			</view>
		</view>
		<view v-else class="talk-private-lock">
			<text class="lock-title">私人连线中</text>
			<text class="lock-sub">连线内容仅主播和参与者可见</text>
		</view>

		<view v-if="!isHost" class="gift" hover-class="gift-hover" @click="sendGift">
			<image class="gift-img" src="/static/live/live_group_1410112330.png" mode="aspectFill" />
		</view>

		<view class="bottom">
			<view class="share-box">
				<input class="share-input" v-model="sayText" confirm-type="send" placeholder="分享点什么…"
					placeholder-class="share-ph" @confirm="sendSay" />
				<view class="share-send" :class="{ on: sayText.trim() }" @click="sendSay"><view class="send-arrow"></view></view>
			</view>
			<block v-if="!isHost">
				<view v-if="active && active.mine" class="conn host-end" @click="downMic">
					<view class="mic"></view><text class="conn-txt">下麦</text>
				</view>
				<block v-else>
					<block v-if="!queuePosition">
						<view class="conn private" hover-class="conn-hover" @click="connect('private')">
							<view class="mic"></view><text class="conn-txt">私人连线</text>
						</view>
						<view class="conn public" hover-class="conn-hover" @click="connect('public')">
							<view class="mic"></view><text class="conn-txt">公开连线</text>
						</view>
					</block>
				</block>
			</block>
			<block v-else>
				<view class="conn host-mic" :class="{ muted }" @click="toggleMic">
					<view class="mic"></view><text class="conn-txt">{{ muted ? '开麦' : '静音' }}</text>
				</view>
				<view class="conn host-end" @click="endLive"><text class="conn-txt">结束直播</text></view>
			</block>
		</view>
	</view>
</template>

<script>
	import ZegoExpressEngine from '@/uni_modules/zego-ZegoExpressUniApp-JS/components/zego-ZegoExpressUniApp-JS/lib/ZegoExpressEngine'
	import { getZegoToken } from '@/api/zegoApi.js'
	import {
		getLiveRoom, connectLive, endLiveSession, getLiveMessages,
		updateLiveSettings, acceptLiveSession, rejectLiveSession, skipLiveQueue, leaveLiveHost
	} from '@/api/live.js'
	import {
		ensureZimLogin, enterZimRoom, leaveZimRoom, onZimMessage, sendZimText, getZimUser, ZIM_CONV
	} from '@/common/zim.js'

	export default {
		data() {
			return {
				hostId: '',
				isHost: false,
				host: {},
				active: null,
				queue: [],
				canHear: true,
				canSeeMessages: true,
				queuePosition: 0,
				followed: false,
				connection: 'idle',
				messages: [],
				sayText: '',
				me: null,
				engine: null,
				zegoRoomId: '',
				muted: false,
				publishing: false,
				queueExpanded: false,
				queuePage: 1,
				zimRoomId: '',
				offMessage: null,
				timer: null,
				cats: [
					{ name: '星盘', icon: '/static/live/live_image_248.png' },
					{ name: '星座', icon: '/static/live/live_image_248_1.png' },
					{ name: '生辰', icon: '/static/live/live_image_248_2.png' },
					{ name: '合盘', icon: '/static/live/live_image_248_3.png' },
					{ name: '紫微', icon: '/static/live/live_image_248_4.png' },
					{ name: '智能', icon: '/static/live/live_image_248_5.png' }
				]
			}
		},
		computed: {
			leftUser() {
				if (this.isHost) {
					if (!this.active) return { name: '等待用户连麦', avatar: '/static/role/role4.png', anonymous: false }
					if (this.active.mode === 'private') return { name: '匿名用户', avatar: '', anonymous: true }
					return { name: '公开连麦用户', avatar: '/static/role/role4.png', anonymous: false }
				}
				return {
					name: (this.me && (this.me.userName || this.me.userID)) || '我',
					avatar: '/static/role/role4.png',
					anonymous: false
				}
			},
			visibleQueue() {
				if (!this.queueExpanded) return this.queue.slice(0, 3)
				const start = (this.queuePage - 1) * 10
				return this.queue.slice(start, start + 10)
			},
			queuePages() {
				return Math.max(1, Math.ceil(this.queue.length / 10))
			}
		},
		onLoad(options = {}) {
			this.hostId = String(options.id || '')
			this.isHost = String(options.host || '') === '1'
			this.me = getZimUser()
			this.load()
			this.timer = setInterval(() => this.load(true), 4000)
		},
		onUnload() {
			if (this.timer) clearInterval(this.timer)
			if (!this.isHost && (this.active && this.active.mine || this.queuePosition > 0)) {
				leaveLiveHost(this.hostId).catch(() => {})
			}
			if (this.offMessage) this.offMessage()
			if (this.zimRoomId) leaveZimRoom(this.zimRoomId)
			this.stopAudio()
			if (this.isHost && this.host.id) {
				updateLiveSettings(this.host.id, {
					online: false, allowPublic: this.host.allowPublic, allowPrivate: this.host.allowPrivate
				}).catch(() => {})
			}
		},
		methods: {
			async load(silent) {
				if (!this.hostId) return
				try {
					const state = await getLiveRoom(this.hostId)
					this.host = state.host || this.host
					this.active = state.activeSession || null
					this.queue = (state.queue || []).filter(item => item.status === 'waiting')
					if (this.queuePage > Math.max(1, Math.ceil(this.queue.length / 10))) {
						this.queuePage = Math.max(1, Math.ceil(this.queue.length / 10))
					}
					this.canHear = state.canHear !== false
					this.canSeeMessages = state.canSeeMessages !== false
					this.queuePosition = state.queuePosition || 0
					await this.ensureAudio()
					await this.ensureZim()
					if (this.canSeeMessages && this.active) this.loadMessages()
					if (!this.canSeeMessages) this.messages = []
				} catch (e) {
					if (!silent) uni.showToast({ title: e.message || '直播间加载失败', icon: 'none' })
				}
			},
			async ensureAudio() {
				if (this.isHost) {
					if (!this.host.online) return
					if (!this.active && !this.host.allowPublic) { this.stopAudio(); return }
					const roomId = (this.active && this.active.roomId) || this.host.roomId
					if (!roomId) return
					if (roomId !== this.zegoRoomId) await this.joinAudio(roomId, true)
					else if (this.engine) {
						if (!this.publishing) {
							await this.engine.startPublishingStream('stream_live_host_' + ((this.me && this.me.userID) || Date.now()))
							this.publishing = true
						}
						await this.engine.muteMicrophone(this.muted)
					}
					return
				}
				if (!this.canHear) { this.stopAudio(); return }
				const roomId = (this.active && this.active.roomId) || this.host.roomId
				if (!roomId) return
				const publish = !!(this.active && this.active.mine)
				if (roomId !== this.zegoRoomId) await this.joinAudio(roomId, publish)
				else if (this.engine) {
					if (publish && !this.publishing) {
						await this.engine.startPublishingStream('stream_live_' + ((this.me && this.me.userID) || Date.now()))
						this.publishing = true
					} else if (!publish && this.publishing) {
						try { await this.engine.stopPublishingStream() } catch (e) {}
						this.publishing = false
					}
					await this.engine.muteMicrophone(!publish || this.muted)
				}
			},
			async joinAudio(roomId, publish) {
				try {
					if (!this.engine) {
						this.engine = await ZegoExpressEngine.createEngineWithProfile({ appID: 1858989743, scenario: 7 })
						this.engine.on('roomStreamUpdate', (roomID, updateType, streamList) => {
							if (updateType !== 'ADD' && updateType !== 0) return
							for (const item of streamList || []) this.playStream(item.streamID)
						})
					}
					if (this.zegoRoomId) {
						try { await this.engine.logoutRoom() } catch (e) {}
					}
					const tokenRes = await getZegoToken((this.me && this.me.userID) || ('live_' + Date.now()), roomId)
					const token = tokenRes && tokenRes.data && tokenRes.data.token
					await this.engine.loginRoom(roomId, {
						userID: (this.me && this.me.userID) || ('live_' + Date.now()),
						userName: (this.me && this.me.userName) || '直播用户'
					}, { token })
					this.zegoRoomId = roomId
					if (publish || this.isHost) {
						await this.engine.startPublishingStream('stream_live_' + ((this.me && this.me.userID) || Date.now()))
						this.publishing = true
						await this.engine.muteMicrophone(this.isHost ? this.muted : false)
					} else {
						this.publishing = false
						try { await this.engine.muteMicrophone(true) } catch (e) {}
					}
				} catch (e) {
					uni.showToast({ title: '语音房间连接失败', icon: 'none' })
				}
			},
			async playStream(streamID) {
				if (!this.engine || !streamID) return
				try { await this.engine.startPlayingStream(streamID) } catch (e) {}
			},
			stopAudio() {
				if (!this.engine) return
				try {
					this.engine.stopPublishingStream()
					this.engine.logoutRoom()
				} catch (e) {}
				this.zegoRoomId = ''
				this.publishing = false
			},
			async toggleMic() {
				if (!this.engine) return
				this.muted = !this.muted
				try { await this.engine.muteMicrophone(this.muted) } catch (e) {}
			},
			async ensureZim() {
				let roomId
				if (this.active && this.active.mode === 'private') {
					if (!this.canSeeMessages) { this.leaveZim(); return }
					roomId = 'zim_private_' + this.active.id
				} else {
					roomId = 'zim_live_' + this.hostId
				}
				if (roomId === this.zimRoomId) return
				this.leaveZim()
				this.offMessage = onZimMessage(msg => {
					if (msg.conversationType !== ZIM_CONV.ROOM || msg.conversationID !== roomId) return
					const text = typeof msg.message === 'string' ? msg.message : ''
					if (!text) return
					const mine = msg.senderUserID === (this.me && this.me.userID)
					this.messages.push({
						id: msg.messageID || ('m_' + Date.now() + Math.random()),
						text: (mine ? '我' : (this.active && this.active.mode === 'private' ? '用户' : '用户')) + '：' + text,
						mine
					})
				})
				ensureZimLogin().then(() => enterZimRoom(roomId)).then(() => {
					this.zimRoomId = roomId
					this.connection = 'connected'
				}).catch(() => { this.connection = 'local' })
			},
			leaveZim() {
				if (this.offMessage) { this.offMessage(); this.offMessage = null }
				if (this.zimRoomId) { leaveZimRoom(this.zimRoomId); this.zimRoomId = '' }
			},
			async loadMessages() {
				try {
					const list = await getLiveMessages(this.active.id)
					const zimOnly = this.messages.filter(m => String(m.id).startsWith('m_') || String(m.id).startsWith('local_'))
					this.messages = (list || []).map(m => ({
						id: 'db_' + m.id,
						text: (m.senderName || '用户') + '：' + m.content
					})).concat(zimOnly)
				} catch (e) {}
			},
			async connect(mode) {
				try {
					const state = await connectLive(this.hostId, mode)
					this.active = state.activeSession
					this.canHear = state.canHear !== false
					this.canSeeMessages = state.canSeeMessages !== false
					this.queuePosition = state.queuePosition || 0
					await this.ensureAudio()
					await this.ensureZim()
					if (this.queuePosition) uni.showToast({ title: '已排队，第' + this.queuePosition + '位', icon: 'none' })
				} catch (e) {
					uni.showToast({ title: e.message || '连线失败', icon: 'none' })
				}
			},
			async toggleSetting(key) {
				const next = { ...this.host, [key]: !this.host[key] }
				if (!next.allowPublic && !next.allowPrivate) {
					uni.showToast({ title: '公开和私人至少开启一种', icon: 'none' })
					return
				}
				this.host = next
				try {
					this.host = await updateLiveSettings(this.host.id, {
						online: true, allowPublic: this.host.allowPublic, allowPrivate: this.host.allowPrivate
					})
					await this.load(true)
				} catch (e) {
					uni.showToast({ title: e.message || '设置失败', icon: 'none' })
				}
			},
			async accept(item) {
				try { await acceptLiveSession(item.id); await this.load(true) } catch (e) { uni.showToast({ title: e.message || '接麦失败', icon: 'none' }) }
			},
			async reject(item) {
				try { await rejectLiveSession(item.id); await this.load(true) } catch (e) { uni.showToast({ title: e.message || '拒麦失败', icon: 'none' }) }
			},
			async skip() {
				try { await skipLiveQueue(this.host.id); await this.load(true) } catch (e) { uni.showToast({ title: e.message || '跳过失败', icon: 'none' }) }
			},
			async endLive() {
				try {
					await updateLiveSettings(this.host.id, {
						online: false, allowPublic: this.host.allowPublic, allowPrivate: this.host.allowPrivate
					})
				} catch (e) {}
				this.stopAudio()
				this.leaveZim()
				uni.redirectTo({ url: '/pages/live/host' })
			},
			async downMic() {
				if (!this.active) return
				try {
					await leaveLiveHost(this.hostId)
					this.active = null
					this.canHear = true
					this.canSeeMessages = true
					this.queuePosition = 0
					await this.load(true)
				} catch (e) {
					uni.showToast({ title: e.message || '下麦失败', icon: 'none' })
				}
			},
			async cancelQueue() {
				try {
					await leaveLiveHost(this.hostId)
					this.queuePosition = 0
					await this.load(true)
				} catch (e) {
					uni.showToast({ title: e.message || '取消失败', icon: 'none' })
				}
			},
			toggleQueue() {
				this.queueExpanded = !this.queueExpanded
				this.queuePage = 1
			},
			prevQueuePage() {
				if (this.queuePage > 1) this.queuePage--
			},
			nextQueuePage() {
				if (this.queuePage < this.queuePages) this.queuePage++
			},
			sendSay() {
				const text = this.sayText.trim()
				if (!text) return
				if (!this.canSeeMessages) { uni.showToast({ title: '私人连线内容仅参与者可见', icon: 'none' }); return }
				if (this.connection !== 'connected' || !this.zimRoomId) { uni.showToast({ title: '聊天连接中', icon: 'none' }); return }
				this.sayText = ''
				this.messages.push({ id: 'local_' + Date.now(), text: '我：' + text, mine: true })
				sendZimText(text, this.zimRoomId, ZIM_CONV.ROOM).catch(() => {
					uni.showToast({ title: '发送失败', icon: 'none' })
				})
			},
			toggleFollow() {
				this.followed = !this.followed
				uni.showToast({ title: this.followed ? '已关注' : '已取消关注', icon: 'none' })
			},
			pickCat(cat) { uni.showToast({ title: cat.name + ' 话题', icon: 'none' }) },
			sendGift() { uni.showToast({ title: '礼物面板开发中', icon: 'none' }) },
			goBack() {
				if (this.isHost) { this.endLive(); return }
				const pages = getCurrentPages()
				if (pages && pages.length > 1) uni.navigateBack()
				else uni.reLaunch({ url: '/pages/live/live' })
			}
		}
	}
</script>

<style scoped>
	.page {
		position: relative;
		min-height: 100vh;
		box-sizing: border-box;
		padding-bottom: 180rpx;
		background:
			radial-gradient(120% 50% at 100% 0%, rgba(253, 226, 240, 0.9) 0%, rgba(253, 226, 240, 0) 60%),
			radial-gradient(120% 55% at 0% 28%, rgba(232, 226, 252, 0.9) 0%, rgba(232, 226, 252, 0) 62%),
			linear-gradient(180deg, #ffffff 0%, #f8f4fb 42%, #f0eaf8 100%);
	}

	.status-bar {
		width: 100%;
		height: 0;
		height: var(--status-bar-height, 0);
	}

	/* ---------- 顶部 ---------- */
	.nav {
		display: flex;
		align-items: center;
		padding: 12rpx 28rpx 0;
	}

	.back {
		flex-shrink: 0;
		width: 56rpx;
		height: 56rpx;
		display: flex;
		align-items: center;
		justify-content: center;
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

	.host {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
		height: 92rpx;
		margin-right: 14rpx;
		padding: 0 10rpx 0 8rpx;
		border-radius: 999rpx;
		background: #fff;
		box-shadow: 0 8rpx 24rpx rgba(140, 110, 170, 0.12);
	}

	.host-avatar {
		flex-shrink: 0;
		width: 74rpx;
		height: 74rpx;
		border-radius: 50%;
	}

	.host-info {
		flex: 1;
		min-width: 0;
		margin-left: 12rpx;
		display: flex;
		flex-direction: column;
	}

	.host-name {
		font-size: 26rpx;
		font-weight: 700;
		color: #1a1a1a;
		line-height: 1.25;
	}

	.host-role {
		font-size: 19rpx;
		color: #9a9a9a;
		line-height: 1.3;
	}

	.follow {
		flex-shrink: 0;
		height: 50rpx;
		margin-left: 8rpx;
		padding: 0 22rpx;
		border-radius: 999rpx;
		background: linear-gradient(135deg, #ff7f9a 0%, #ff5f7d 100%);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.follow.on {
		background: #f1f1f1;
	}

	.follow-hover {
		opacity: 0.85;
	}

	.follow-txt {
		font-size: 20rpx;
		font-weight: 600;
		color: #fff;
	}

	.follow.on .follow-txt {
		color: #999;
	}

	.nav-right {
		display: flex;
		align-items: center;
	}

	.mini-person {
		position: relative;
		width: 22rpx;
		height: 24rpx;
		margin-right: 8rpx;
	}

	.mini-person::before {
		content: '';
		position: absolute;
		top: 0;
		left: 5rpx;
		width: 8rpx;
		height: 8rpx;
		border: 2rpx solid #5b5b5b;
		border-radius: 50%;
	}

	.mini-person::after {
		content: '';
		position: absolute;
		bottom: 1rpx;
		left: 0;
		width: 18rpx;
		height: 9rpx;
		border: 2rpx solid #5b5b5b;
		border-bottom: none;
		border-radius: 10rpx 10rpx 0 0;
	}

	.mini-num {
		font-size: 21rpx;
		color: #5b5b5b;
	}

	.share {
		margin-left: 18rpx;
		font-size: 32rpx;
		line-height: 1;
		color: #4a4a4a;
	}

	/* ---------- 舞台 ---------- */
	.stage {
		position: relative;
		margin: 24rpx 44rpx 0;
		padding: 34rpx 28rpx 0;
		border-radius: 36rpx;
		background: #111;
		overflow: hidden;
	}

	.stage-blob {
		position: absolute;
		right: -60rpx;
		top: -40rpx;
		width: 360rpx;
		height: 360rpx;
		border-radius: 50%;
		background: radial-gradient(circle, rgba(255, 255, 255, 0.09) 0%, rgba(255, 255, 255, 0) 70%);
	}

	.stage-row {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.stage-avatar {
		flex-shrink: 0;
		width: 148rpx;
		height: 148rpx;
		border-radius: 50%;
		border: 3rpx solid rgba(255, 255, 255, 0.85);
		overflow: hidden;
	}

	.stage-img {
		width: 100%;
		height: 100%;
	}

	.wave-wrap {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0 18rpx;
	}

	.stage-wave {
		width: 100%;
		height: 46rpx;
	}

	.stage-names {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-top: 18rpx;
	}

	.sn-left {
		display: flex;
		align-items: center;
	}

	.sn-name {
		font-size: 26rpx;
		font-weight: 700;
		color: #fff;
	}

	.sn-lv {
		margin-left: 10rpx;
		padding: 1rpx 12rpx;
		border-radius: 999rpx;
		border: 1rpx solid rgba(255, 255, 255, 0.35);
		font-size: 17rpx;
		color: rgba(255, 255, 255, 0.85);
	}

	.sn-right {
		font-size: 22rpx;
		color: rgba(255, 255, 255, 0.55);
	}

	.stage-tags {
		display: flex;
		align-items: flex-end;
		margin-top: 20rpx;
	}

	.stag {
		display: flex;
		align-items: center;
		height: 48rpx;
		margin-right: 10rpx;
		padding: 0 12rpx;
		border-radius: 10rpx;
		background: rgba(255, 255, 255, 0.1);
	}

	.stag-k {
		font-size: 17rpx;
		color: rgba(255, 255, 255, 0.45);
	}

	.stag-v {
		margin-left: 6rpx;
		font-size: 18rpx;
		color: rgba(255, 255, 255, 0.82);
	}

	.seat {
		margin-left: auto;
		height: 66rpx;
		padding: 0 20rpx;
		border-radius: 14rpx 14rpx 0 0;
		background: #2c2c2c;
		display: flex;
		align-items: center;
	}

	.seat-num {
		font-size: 22rpx;
		font-weight: 700;
		color: #fff;
	}

	.seat-txt {
		margin-left: 6rpx;
		font-size: 19rpx;
		color: rgba(255, 255, 255, 0.55);
	}

	/* ---------- 分类 ---------- */
	.cats {
		display: flex;
		white-space: nowrap;
		padding: 26rpx 0 0 44rpx;
	}

	.cat {
		display: inline-flex;
		flex-shrink: 0;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		width: 116rpx;
		height: 128rpx;
		margin-right: 14rpx;
		border-radius: 22rpx;
		background: #fff;
		box-shadow: 0 8rpx 20rpx rgba(140, 110, 170, 0.08);
	}

	.cat-hover {
		background: #f7f7f9;
	}

	.cat-ico {
		width: 64rpx;
		height: 64rpx;
	}

	.cat-name {
		margin-top: 6rpx;
		font-size: 19rpx;
		color: #4a4a4a;
	}

	/* ---------- 公屏 ---------- */
	.talk {
		padding: 34rpx 44rpx 0;
	}

	.bubble {
		max-width: 640rpx;
		margin-bottom: 18rpx;
		padding: 18rpx 24rpx;
		border-radius: 28rpx;
		background: rgba(255, 255, 255, 0.62);
	}


	.bubble.mine {
		background: rgba(246, 188, 6, 0.18);
	}

	.talk-state {
		display: block;
		margin-bottom: 12rpx;
		font-size: 18rpx;
		color: #9a9a9a;
	}

	.talk-state.ok {
		color: #3fae6a;
	}

	.talk-state.off {
		color: #a0a0a0;
	}
	.bubble-txt {
		font-size: 21rpx;
		line-height: 1.5;
		color: #7b6a8c;
	}

	/* ---------- 礼物 ---------- */
	.gift {
		position: fixed;
		right: 32rpx;
		bottom: 196rpx;
		width: 92rpx;
		height: 92rpx;
		border-radius: 50%;
		overflow: hidden;
		box-shadow: 0 10rpx 26rpx rgba(200, 100, 180, 0.35);
	}

	.gift-hover {
		opacity: 0.85;
	}

	.gift-img {
		width: 92rpx;
		height: 92rpx;
	}

	/* ---------- 底部 ---------- */
	.bottom {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		padding: 18rpx 28rpx;
		padding-bottom: calc(18rpx + env(safe-area-inset-bottom));
		display: flex;
		align-items: center;
	}

	.share-box {
		flex: 1;
		height: 86rpx;
		padding: 0 20rpx 0 28rpx;
		border-radius: 999rpx;
		background: #0d0d0d;
		display: flex;
		align-items: center;
	}

	.share-input {
		flex: 1;
		height: 86rpx;
		padding: 0;
		border: none;
		outline: none;
		background: transparent;
		font-size: 21rpx;
		color: #fff;
	}

	.share-ph {
		font-size: 21rpx;
		color: rgba(255, 255, 255, 0.55);
	}

	.share-send {
		flex-shrink: 0;
		width: 60rpx;
		height: 60rpx;
		margin-left: 10rpx;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.12);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.share-send.on {
		background: #fff;
	}

	.send-arrow {
		width: 16rpx;
		height: 16rpx;
		margin-left: 5rpx;
		border-left: 4rpx solid rgba(255, 255, 255, 0.5);
		border-top: 4rpx solid rgba(255, 255, 255, 0.5);
		transform: rotate(45deg);
	}

	.share-send.on .send-arrow {
		border-color: #111;
	}

	.conn {
		flex-shrink: 0;
		height: 86rpx;
		margin-left: 14rpx;
		padding: 0 22rpx;
		border-radius: 999rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.conn.private {
		background: linear-gradient(135deg, #d98fe8 0%, #c265dd 100%);
	}

	.conn.public {
		background: linear-gradient(135deg, #ff9078 0%, #f4616b 100%);
	}

	.conn-hover {
		opacity: 0.85;
	}

	.conn-txt {
		margin-left: 8rpx;
		font-size: 21rpx;
		font-weight: 600;
		color: #fff;
	}

	.mic {
		position: relative;
		width: 14rpx;
		height: 30rpx;
	}

	.mic::before {
		content: '';
		position: absolute;
		left: 0;
		top: 2rpx;
		width: 14rpx;
		height: 20rpx;
		border-radius: 7rpx;
		background: #fff;
	}

	.mic::after {
		content: '';
		position: absolute;
		left: 50%;
		top: 8rpx;
		width: 24rpx;
		height: 18rpx;
		margin-left: -13rpx;
		border: 3rpx solid #fff;
		border-top: none;
		border-radius: 0 0 14rpx 14rpx;
	}

	.anon-avatar {
		width: 100%;
		height: 100%;
		display: flex;
		align-items: center;
		justify-content: center;
		background: #2b2b2b;
		color: #fff;
		font-size: 48rpx;
		font-weight: 700;
	}
	.host-live-tag {
		font-size: 18rpx;
		color: #9b6bff;
		background: #f1ebff;
		padding: 8rpx 14rpx;
		border-radius: 999rpx;
	}
	.host-console {
		margin: 20rpx 44rpx 0;
		background: rgba(255, 255, 255, .95);
		border-radius: 26rpx;
		padding: 20rpx;
		box-shadow: 0 10rpx 30rpx rgba(140, 110, 170, .12);
	}
	.console-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.console-live {
		display: flex;
		align-items: center;
		font-size: 21rpx;
		color: #d94a4a;
		font-weight: 700;
	}
	.console-live .dot {
		width: 12rpx;
		height: 12rpx;
		border-radius: 50%;
		background: #ff4d4f;
		margin-right: 8rpx;
	}
	.console-mic {
		font-size: 19rpx;
		color: #27ae60;
	}
	.console-mic.muted {
		color: #999;
	}
	.console-settings {
		display: flex;
		align-items: center;
		margin-top: 14rpx;
		gap: 10rpx;
	}
	.toggle {
		font-size: 19rpx;
		color: #999;
		background: #f1f1f1;
		padding: 10rpx 16rpx;
		border-radius: 999rpx;
	}
	.toggle.on {
		color: #fff;
		background: #9b6bff;
	}
	.console-end {
		margin-left: auto;
		font-size: 19rpx;
		color: #d94a4a;
	}
	.console-empty {
		margin-top: 16rpx;
		font-size: 20rpx;
		color: #999;
	}
	.console-session {
		display: flex;
		align-items: center;
		margin-top: 14rpx;
		padding: 14rpx;
		border-radius: 18rpx;
		background: #faf7ff;
	}
	.console-session.wait {
		background: #f7f7f7;
	}
	.cs-main {
		flex: 1;
		display: flex;
		flex-direction: column;
	}
	.cs-name {
		font-size: 21rpx;
		color: #222;
	}
	.cs-sub {
		margin-top: 4rpx;
		font-size: 17rpx;
		color: #999;
	}
	.mini {
		height: 48rpx;
		line-height: 48rpx;
		padding: 0 16rpx;
		border-radius: 999rpx;
		background: #eee;
		color: #333;
		font-size: 18rpx;
		margin-left: 8rpx;
	}
	.mini.accept {
		background: #9b6bff;
		color: #fff;
	}
	.mini.danger {
		background: #fff0f0;
		color: #d94a4a;
	}
	.queue-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-top: 18rpx;
		padding-top: 14rpx;
		border-top: 1rpx solid #f2edf8;
	}
	.queue-title {
		font-size: 21rpx;
		font-weight: 700;
		color: #333;
	}
	.queue-toggle {
		font-size: 19rpx;
		color: #9b6bff;
	}
	.queue-pager {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 22rpx;
		margin-top: 14rpx;
	}
	.pager-btn {
		font-size: 19rpx;
		color: #9b6bff;
	}
	.pager-btn.disabled {
		color: #ccc;
	}
	.pager-info {
		font-size: 19rpx;
		color: #999;
	}
	.user-queue {
		margin: 16rpx 44rpx 0;
		padding: 14rpx 20rpx;
		border-radius: 18rpx;
		background: #fff6e5;
		display: flex;
		align-items: center;
		justify-content: space-between;
		font-size: 20rpx;
		color: #9a6418;
	}
	.user-queue-cancel {
		color: #d94a4a;
	}
	.talk-private-lock {
		margin: 36rpx 44rpx 0;
		min-height: 180rpx;
		border-radius: 24rpx;
		background: #f4efff;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
	}
	.lock-title {
		font-size: 25rpx;
		font-weight: 700;
		color: #222;
	}
	.lock-sub {
		margin-top: 8rpx;
		font-size: 19rpx;
		color: #999;
	}
	.talk-state.private {
		color: #9b6bff;
	}
	.conn.host-mic.muted {
		background: #9b6bff;
	}
	.conn.host-end {
		background: #222;
	}
	.conn.host-end .conn-txt {
		color: #fff;
	}

</style>
