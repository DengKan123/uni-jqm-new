<template>
	<view class="page">
		<view class="status-bar"></view>
		<view class="nav">
			<view class="back" @click="leave">‹</view>
			<view class="live-pill"><view class="live-dot"></view><text>直播中</text></view>
			<view class="end" @click="endLive">结束直播</view>
		</view>

		<view class="host-head">
			<image class="avatar" :src="host.avatar || '/static/role/role1.png'" mode="aspectFill" />
			<view class="info">
				<text class="name">{{ host.name }}</text>
				<text class="role">{{ host.role }} · Lv.{{ host.level }}</text>
			</view>
			<view class="audio-state" :class="{ on: !muted }" @click="toggleMic">
				<text>{{ muted ? '已静音' : '麦克风开启' }}</text>
			</view>
		</view>

		<view class="studio">
			<view class="halo"></view>
			<view class="mic-orb" :class="{ muted }">
				<view class="mic-icon"></view>
			</view>
			<text class="studio-title">{{ muted ? '麦克风已关闭' : '正在直播' }}</text>
			<text class="studio-sub">{{ active ? '正在连麦中' : '等待用户进入直播间' }}</text>
			<view class="sound-wave">
				<view v-for="i in 18" :key="i" class="wave-bar" :style="{ animationDelay: (i * 0.06) + 's' }"></view>
			</view>
		</view>

		<view class="panel">
			<view class="panel-head">
				<text class="panel-title">连麦队列</text>
				<text class="panel-count">{{ queue.length }} 人等待</text>
			</view>
			<view v-if="!active && !queue.length" class="empty">还没有用户连麦，直播间可以被随时进入</view>
			<view v-if="active" class="active">
				<view class="row-main">
					<text class="row-name">{{ active.mode === 'private' ? '匿名用户' : '公开连麦用户' }}</text>
					<text class="row-sub">{{ active.mode === 'private' ? '私人连线 · 仅你们可听' : '公开连线 · 全场可听' }}</text>
				</view>
				<view class="row-actions">
					<view class="mini danger" @click="reject(active)">拒麦</view>
					<view class="mini" @click="skip">跳过</view>
				</view>
			</view>
			<view v-for="item in queue" :key="item.id" class="queue-row">
				<view class="row-main">
					<text class="row-name">{{ item.mode === 'private' ? '匿名用户' : '公开连麦用户' }}</text>
					<text class="row-sub">{{ item.mode === 'private' ? '私人连线' : '公开连线' }} · 第 {{ item.queuePosition }} 位</text>
				</view>
				<view class="row-actions">
					<view class="mini accept" @click="accept(item)">接麦</view>
					<view class="mini danger" @click="reject(item)">拒麦</view>
				</view>
			</view>
		</view>

		<view class="bottom">
			<view class="mic-btn" :class="{ muted }" @click="toggleMic">
				<text>{{ muted ? '打开麦克风' : '静音' }}</text>
			</view>
			<text class="bottom-tip">退出页面前请先结束直播</text>
		</view>
	</view>
</template>

<script>
	import ZegoExpressEngine from '@/uni_modules/zego-ZegoExpressUniApp-JS/components/zego-ZegoExpressUniApp-JS/lib/ZegoExpressEngine'
	import { getZegoToken } from '@/api/zegoApi.js'
	import { getLiveRoom, updateLiveSettings, acceptLiveSession, rejectLiveSession, skipLiveQueue } from '@/api/live.js'
	import { getImUser } from '@/common/im/index.js'

	export default {
		data() {
			return {
				host: {},
				active: null,
				queue: [],
				me: null,
				engine: null,
				zegoRoomId: '',
				muted: false,
				ending: false,
				timer: null
			}
		},
		onLoad(options = {}) {
			this.me = getImUser()
			this.hostId = String(options.id || '')
			this.load()
			this.timer = setInterval(() => this.load(true), 3500)
		},
		onUnload() {
			if (this.timer) clearInterval(this.timer)
			this.stopAudio()
			if (!this.ending && this.host.id) {
				updateLiveSettings(this.host.id, {
					online: false,
					allowPublic: this.host.allowPublic,
					allowPrivate: this.host.allowPrivate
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
					await this.ensureAudio()
				} catch (e) {
					if (!silent) uni.showToast({ title: e.message || '直播间加载失败', icon: 'none' })
				}
			},
			async ensureAudio() {
				if (!this.host.online) return
				if (!this.active && !this.host.allowPublic) {
					this.stopAudio()
					return
				}
				const roomId = (this.active && this.active.roomId) || this.host.roomId
				if (!roomId) return
				if (roomId === this.zegoRoomId && this.engine) {
					await this.setMic(!this.muted)
					return
				}
				await this.joinAudio(roomId)
			},
			async joinAudio(roomId) {
				try {
					if (!this.engine) {
						this.engine = await ZegoExpressEngine.createEngineWithProfile({ appID: 1858989743, scenario: 7 })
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
					await this.engine.startPublishingStream('stream_live_host_' + this.me.userID)
					await this.engine.muteMicrophone(this.muted)
				} catch (e) {
					uni.showToast({ title: '主播语音房间连接失败', icon: 'none' })
				}
			},
			async setMic(open) {
				if (!this.engine) return
				try {
					await this.engine.muteMicrophone(!open)
					this.muted = !open
				} catch (e) {}
			},
			async toggleMic() {
				await this.setMic(this.muted)
			},
			async accept(item) {
				try {
					await acceptLiveSession(item.id)
					await this.load(true)
				} catch (e) {
					uni.showToast({ title: e.message || '接麦失败', icon: 'none' })
				}
			},
			async reject(item) {
				try {
					await rejectLiveSession(item.id)
					await this.load(true)
				} catch (e) {
					uni.showToast({ title: e.message || '拒麦失败', icon: 'none' })
				}
			},
			async skip() {
				try {
					await skipLiveQueue(this.host.id)
					await this.load(true)
				} catch (e) {
					uni.showToast({ title: e.message || '跳过失败', icon: 'none' })
				}
			},
			async endLive() {
				if (this.ending) return
				this.ending = true
				try {
					await updateLiveSettings(this.host.id, {
						online: false,
						allowPublic: this.host.allowPublic,
						allowPrivate: this.host.allowPrivate
					})
				} catch (e) {}
				this.stopAudio()
				uni.redirectTo({ url: '/pages/live/host' })
			},
			stopAudio() {
				if (!this.engine) return
				try {
					this.engine.stopPublishingStream()
					this.engine.logoutRoom()
				} catch (e) {}
				this.zegoRoomId = ''
			},
			leave() {
				this.endLive()
			}
		}
	}
</script>

<style scoped>
	.page { min-height: 100vh; background: #f4efff; padding: 0 28rpx 200rpx; box-sizing: border-box; }
	.status-bar { height: var(--status-bar-height, 0); }
	.nav { height: 96rpx; display: flex; align-items: center; }
	.back { width: 56rpx; font-size: 55rpx; color: #222; line-height: 1; }
	.live-pill { flex: 1; display: flex; align-items: center; justify-content: center; font-size: 23rpx; color: #d94a4a; font-weight: 700; }
	.live-dot { width: 12rpx; height: 12rpx; border-radius: 50%; background: #ff4d4f; margin-right: 8rpx; animation: blink 1.2s infinite; }
	.end { font-size: 20rpx; color: #666; background: #fff; border-radius: 999rpx; padding: 12rpx 18rpx; }
	.host-head { display: flex; align-items: center; background: #fff; border-radius: 22rpx; padding: 18rpx; }
	.avatar { width: 78rpx; height: 78rpx; border-radius: 50%; }
	.info { flex: 1; margin-left: 12rpx; display: flex; flex-direction: column; }
	.name { font-size: 25rpx; font-weight: 700; color: #222; }
	.role { margin-top: 4rpx; font-size: 19rpx; color: #999; }
	.audio-state { font-size: 19rpx; color: #999; }
	.audio-state.on { color: #27ae60; }
	.studio { position: relative; height: 470rpx; display: flex; flex-direction: column; align-items: center; justify-content: center; }
	.halo { position: absolute; width: 360rpx; height: 360rpx; border-radius: 50%; background: radial-gradient(circle, rgba(190,150,255,.35), rgba(190,150,255,0) 70%); }
	.mic-orb { position: relative; width: 180rpx; height: 180rpx; border-radius: 50%; background: linear-gradient(135deg, #d4a8ff, #8b5cf6); display: flex; align-items: center; justify-content: center; box-shadow: 0 20rpx 60rpx rgba(139, 92, 246, .35); }
	.mic-orb.muted { background: #c9c4d1; box-shadow: none; }
	.mic-icon { width: 44rpx; height: 64rpx; border: 7rpx solid #fff; border-radius: 24rpx; position: relative; }
	.mic-icon:after { content: ''; position: absolute; left: 50%; bottom: -28rpx; width: 8rpx; height: 24rpx; background: #fff; transform: translateX(-50%); border-radius: 4rpx; }
	.studio-title { margin-top: 28rpx; font-size: 30rpx; font-weight: 700; color: #222; }
	.studio-sub { margin-top: 8rpx; font-size: 21rpx; color: #8a7f9b; }
	.sound-wave { margin-top: 20rpx; height: 42rpx; display: flex; align-items: center; gap: 7rpx; }
	.wave-bar { width: 5rpx; height: 18rpx; border-radius: 6rpx; background: #b18cff; animation: wave .9s ease-in-out infinite alternate; }
	.panel { background: #fff; border-radius: 22rpx; padding: 22rpx; }
	.panel-head { display: flex; align-items: center; justify-content: space-between; }
	.panel-title { font-size: 24rpx; font-weight: 700; color: #222; }
	.panel-count { font-size: 19rpx; color: #9b6bff; }
	.empty { margin-top: 18rpx; font-size: 20rpx; color: #aaa; line-height: 30rpx; }
	.active, .queue-row { display: flex; align-items: center; padding: 18rpx 0; border-bottom: 1rpx solid #f5f5f5; }
	.active { background: #faf7ff; border-radius: 16rpx; padding: 16rpx; margin-top: 16rpx; border-bottom: 0; }
	.row-main { flex: 1; display: flex; flex-direction: column; }
	.row-name { font-size: 22rpx; color: #222; }
	.row-sub { margin-top: 4rpx; font-size: 18rpx; color: #999; }
	.row-actions { display: flex; }
	.mini { height: 50rpx; line-height: 50rpx; padding: 0 18rpx; border-radius: 999rpx; background: #eee; color: #333; font-size: 18rpx; margin-left: 8rpx; }
	.mini.accept { background: #9b6bff; color: #fff; }
	.mini.danger { background: #fff0f0; color: #d94a4a; }
	.bottom { position: fixed; left: 28rpx; right: 28rpx; bottom: calc(28rpx + env(safe-area-inset-bottom)); display: flex; flex-direction: column; align-items: center; }
	.mic-btn { width: 100%; height: 88rpx; border-radius: 999rpx; background: #1d1a22; color: #fff; text-align: center; line-height: 88rpx; font-size: 24rpx; }
	.mic-btn.muted { background: #9b6bff; }
	.bottom-tip { margin-top: 12rpx; font-size: 18rpx; color: #a99bb8; }
	@keyframes wave { from { height: 10rpx; } to { height: 40rpx; } }
	@keyframes blink { 50% { opacity: .3; } }
</style>
