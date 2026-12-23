<template>
	<view class="page">
		<view class="status-bar"></view>
		<view class="nav">
			<view class="back" @click="goBack"><view class="arrow"></view></view>
			<text class="title">主播开播</text>
			<text class="live-tag" :class="{ on: host.online }">{{ host.online ? '直播中' : '未开播' }}</text>
		</view>

		<view v-if="!host.id" class="apply">
			<text class="apply-title">申请成为主播</text>
			<text class="apply-sub">通过后可以在首页菜单直接开播</text>
			<input class="field" v-model="applyForm.name" placeholder="主播昵称" placeholder-class="ph" />
			<input class="field" v-model="applyForm.role" placeholder="主播身份，如情感导师/星座达人" placeholder-class="ph" />
			<input class="field" v-model="applyForm.tags" placeholder="业务标签，用逗号分隔，如情感,星座" placeholder-class="ph" />
			<view class="primary" @click="apply">提交申请</view>
		</view>

		<block v-else>
			<view class="host-card">
				<image class="avatar" :src="host.avatar || '/static/role/role1.png'" mode="aspectFill" />
				<view class="host-info">
					<text class="host-name">{{ host.name }}</text>
					<text class="host-role">{{ host.role }} · Lv.{{ host.level }}</text>
					<text class="host-tags">{{ (host.tags || []).join(' · ') }}</text>
				</view>
				<view class="switch-live" :class="{ on: host.online }" @click="toggleLive">
					{{ host.online ? '停止直播' : '开始直播' }}
				</view>
			</view>

			<view class="wallet-entry" @click="goWallet">
				<view class="wallet-entry-copy">
					<text class="wallet-entry-title">主播钱包</text>
					<text class="wallet-entry-desc">收益统计 · 提现 · 收款账户</text>
				</view>
				<text class="wallet-entry-arrow">›</text>
			</view>

			<view class="panel">
				<text class="panel-title">连线设置</text>
				<view class="setting-row">
					<view>
						<text class="setting-name">公开连线</text>
						<text class="setting-desc">房间内所有人可听可见</text>
					</view>
					<switch :checked="host.allowPublic" color="#9b6bff" @change="onSetting('allowPublic', $event)" />
				</view>
				<view class="setting-row">
					<view>
						<text class="setting-name">私人连线</text>
						<text class="setting-desc">仅主播和连麦用户可听可见</text>
					</view>
					<switch :checked="host.allowPrivate" color="#9b6bff" @change="onSetting('allowPrivate', $event)" />
				</view>
				<view class="setting-row">
					<view>
						<text class="setting-name">接收用户资料</text>
						<text class="setting-desc">允许查看用户主动分享的星盘、生辰等内容</text>
					</view>
					<switch :checked="host.receiveUserData" color="#9b6bff" @change="onSetting('receiveUserData', $event)" />
				</view>
				<text class="tip">公开和私人至少开启一种；开播前设置会同步到首页列表。</text>
			</view>

			<view class="panel">
				<view class="panel-head">
					<text class="panel-title">当前连线</text>
					<text v-if="active && active.mode === 'private'" class="anon-tag">匿名用户</text>
				</view>
				<view v-if="!active" class="empty">暂无用户连麦</view>
				<view v-else class="active-card">
					<view class="active-main">
						<text class="active-name">{{ active.mode === 'private' ? '匿名用户' : '公开连麦用户' }}</text>
						<text class="active-mode">{{ active.mode === 'private' ? '私人连线' : '公开连线' }}</text>
					</view>
					<view class="active-actions">
						<view class="mini danger" @click="reject(active)">拒麦</view>
						<view class="mini" @click="skip">跳过</view>
					</view>
				</view>
			</view>

			<view class="panel">
				<view class="panel-head">
					<text class="panel-title">排队列表</text>
					<text class="queue-count">{{ queue.length }} 人</text>
				</view>
				<view v-if="!queue.length" class="empty">暂无排队用户</view>
				<view v-for="item in queue" :key="item.id" class="queue-item">
					<view class="queue-main">
						<text class="queue-name">{{ item.mode === 'private' ? '匿名用户' : '公开连麦用户' }}</text>
						<text class="queue-mode">{{ item.mode === 'private' ? '私人' : '公开' }} · 第 {{ item.queuePosition }} 位</text>
					</view>
					<view class="mini accept" @click="accept(item)">接麦</view>
					<view class="mini danger" @click="reject(item)">拒麦</view>
				</view>
			</view>

			<view class="zeg-state">
				<view class="dot" :class="{ on: publishing }"></view>
				<text>{{ publishing ? 'ZEGO 语音推流中' : '未推流' }}</text>
			</view>

			<view class="cancel-host" @click="cancelHost">注销主播</view>
		</block>
	</view>
</template>

<script>
	import ZegoExpressEngine from '@/uni_modules/zego-ZegoExpressUniApp-JS/components/zego-ZegoExpressUniApp-JS/lib/ZegoExpressEngine'
	import { getZegoToken } from '@/api/zegoApi.js'
	import {
		getMyLiveHost, applyLiveHost, updateLiveSettings, getLiveRoom,
		acceptLiveSession, rejectLiveSession, skipLiveQueue, endLiveSession, cancelLiveHost
	} from '@/api/live.js'
	import { getImUser } from '@/common/im/index.js'

	export default {
		data() {
			return {
				host: {},
				active: null,
				queue: [],
				applyForm: { name: '', role: '情感主播', tags: '情感,星座' },
				engine: null,
				me: null,
				zegoRoomId: '',
				publishing: false,
				pollTimer: null,
				saving: false,
				autoStart: false
			}
		},
		onLoad(options = {}) {
			this.me = getImUser()
			this.autoStart = String(options.start || '') === '1'
			this.load()
		},
		onUnload() {
			if (this.pollTimer) clearInterval(this.pollTimer)
			this.stopZego()
		},
		methods: {
			async load() {
				try {
					const host = await getMyLiveHost()
					if (!host || host.applyStatus !== 'approved') {
						uni.redirectTo({ url: '/pages/live/apply' })
						return
					}
					this.host = host
					if (this.host.id) {
						await this.loadState()
						this.pollTimer = setInterval(() => this.loadState(true), 4000)
						if (this.autoStart) {
							this.autoStart = false
							if (this.host.online) this.enterRoom()
							else await this.startLive()
						}
					}
				} catch (e) {
					uni.showToast({ title: e.message || '主播信息加载失败', icon: 'none' })
				}
			},
			async loadState(silent) {
				if (!this.host.id) return
				try {
					const state = await getLiveRoom(this.host.id)
					this.host = state.host || this.host
					this.active = state.activeSession || null
					this.queue = (state.queue || []).filter(item => item.status === 'waiting')
					await this.applyHostRoom()
				} catch (e) {
					if (!silent) uni.showToast({ title: e.message || '状态加载失败', icon: 'none' })
				}
			},
			async apply() {
				try {
					this.host = await applyLiveHost(this.applyForm)
					await this.loadState()
					this.pollTimer = setInterval(() => this.loadState(true), 4000)
				} catch (e) {
					uni.showToast({ title: e.message || '申请失败', icon: 'none' })
				}
			},
			async onSetting(key, event) {
				const value = !!(event && event.detail && event.detail.value)
				const next = { ...this.host, [key]: value }
				if (!next.allowPublic && !next.allowPrivate) {
					this.host[key] = !value
					uni.showToast({ title: '公开和私人至少开启一种', icon: 'none' })
					return
				}
				this.host[key] = value
				await this.saveSettings()
			},
			async saveSettings() {
				if (this.saving) return
				this.saving = true
				try {
					this.host = await updateLiveSettings(this.host.id, {
						online: this.host.online,
						allowPublic: this.host.allowPublic,
						allowPrivate: this.host.allowPrivate,
						receiveUserData: this.host.receiveUserData
					})
					await this.loadState(true)
				} catch (e) {
					uni.showToast({ title: e.message || '保存失败', icon: 'none' })
				} finally {
					this.saving = false
				}
			},
			async toggleLive() {
				if (this.host.online) {
					this.stopZego()
					try {
						this.host = await updateLiveSettings(this.host.id, {
							online: false,
							allowPublic: this.host.allowPublic,
							allowPrivate: this.host.allowPrivate,
							receiveUserData: this.host.receiveUserData
						})
					} catch (e) {
						uni.showToast({ title: e.message || '停止直播失败', icon: 'none' })
					}
					return
				}
				await this.startLive()
			},
			async startLive() {
				if (!this.host.id) return
				uni.showLoading({ title: '正在开播', mask: true })
				try {
					this.host = await updateLiveSettings(this.host.id, {
						online: true,
						allowPublic: this.host.allowPublic,
						allowPrivate: this.host.allowPrivate,
						receiveUserData: this.host.receiveUserData
					})
					uni.hideLoading()
					this.enterRoom()
				} catch (e) {
					uni.hideLoading()
					uni.showToast({ title: e.message || '开播失败，请检查登录状态', icon: 'none' })
				}
			},
			enterRoom() {
				uni.redirectTo({
					url: '/pages/live/room?id=' + this.host.id + '&host=1',
					fail: () => {
						uni.showToast({ title: '直播间页面未注册', icon: 'none' })
					}
				})
			},
			async applyHostRoom() {
				if (!this.host.online) {
					this.stopZego()
					return
				}
				const roomId = (this.active && this.active.roomId) || this.host.roomId
				if (!roomId) return
				if (roomId !== this.zegoRoomId) await this.joinZego(roomId)
			},
			async joinZego(roomId) {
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
						userID: this.me.userID, userName: this.me.userName || this.me.userID
					}, { token })
					this.zegoRoomId = roomId
					await this.engine.startPublishingStream('stream_live_host_' + this.me.userID)
					this.publishing = true
				} catch (e) {
					this.publishing = false
					uni.showToast({ title: '主播语音房间连接失败', icon: 'none' })
				}
			},
			stopZego() {
				if (!this.engine) return
				try {
					this.engine.stopPublishingStream()
					this.engine.logoutRoom()
				} catch (e) {}
				this.publishing = false
				this.zegoRoomId = ''
			},
			async accept(item) {
				try {
					await acceptLiveSession(item.id)
					await this.loadState(true)
				} catch (e) {
					uni.showToast({ title: e.message || '接麦失败', icon: 'none' })
				}
			},
			async reject(item) {
				try {
					await rejectLiveSession(item.id)
					await this.loadState(true)
				} catch (e) {
					uni.showToast({ title: e.message || '拒麦失败', icon: 'none' })
				}
			},
			async skip() {
				try {
					await skipLiveQueue(this.host.id)
					await this.loadState(true)
				} catch (e) {
					uni.showToast({ title: e.message || '跳过失败', icon: 'none' })
				}
			},
			goWallet() {
				uni.navigateTo({ url: '/pages/live/wallet' })
			},
			goBack() {
				uni.navigateBack()
			},
			cancelHost() {
				uni.showModal({
					title: '注销主播',
					content: '注销后将下播并退出主播身份，确定注销吗？',
					confirmText: '注销',
					confirmColor: '#d94a4a',
					success: async res => {
						if (!res.confirm) return
						try {
							this.stopZego()
							await cancelLiveHost()
							this.host = {}
							this.active = null
							this.queue = []
							uni.showToast({ title: '已注销主播', icon: 'none' })
						} catch (e) {
							uni.showToast({ title: e.message || '注销失败', icon: 'none' })
						}
					}
				})
			}
		}
	}
</script>

<style scoped>
	.page { min-height: 100vh; background: #f6f2ff; padding: 0 28rpx 60rpx; box-sizing: border-box; }
	.status-bar { height: var(--status-bar-height, 0); }
	.nav { height: 94rpx; display: flex; align-items: center; }
	.back { width: 56rpx; height: 56rpx; display: flex; align-items: center; }
	.arrow { width: 22rpx; height: 22rpx; border-left: 4rpx solid #111; border-bottom: 4rpx solid #111; transform: rotate(45deg); }
	.title { flex: 1; text-align: center; font-size: 31rpx; font-weight: 700; color: #111; }
	.live-tag { font-size: 20rpx; color: #999; }
	.live-tag.on { color: #27ae60; }
	.apply, .host-card, .panel { margin-top: 22rpx; background: #fff; border-radius: 24rpx; padding: 24rpx; }
	.wallet-entry { margin-top: 22rpx; background: #111; border-radius: 24rpx; padding: 24rpx; display: flex; align-items: center; }
	.wallet-entry-copy { flex: 1; display: flex; flex-direction: column; }
	.wallet-entry-title { font-size: 25rpx; font-weight: 700; color: #fff; }
	.wallet-entry-desc { margin-top: 6rpx; font-size: 19rpx; color: #aaa; }
	.wallet-entry-arrow { font-size: 36rpx; color: #fff; }
	.apply-title { font-size: 32rpx; font-weight: 700; color: #111; display: block; }
	.apply-sub { margin-top: 8rpx; font-size: 21rpx; color: #999; display: block; margin-bottom: 20rpx; }
	.field { height: 84rpx; background: #f6f6f8; border-radius: 16rpx; padding: 0 20rpx; margin-top: 14rpx; font-size: 23rpx; }
	.ph { color: #aaa; }
	.primary { margin-top: 22rpx; height: 84rpx; border-radius: 999rpx; background: #111; color: #fff; text-align: center; line-height: 84rpx; font-size: 24rpx; }
	.host-card { display: flex; align-items: center; }
	.avatar { width: 92rpx; height: 92rpx; border-radius: 50%; }
	.host-info { flex: 1; margin-left: 14rpx; display: flex; flex-direction: column; }
	.host-name { font-size: 27rpx; font-weight: 700; color: #222; }
	.host-role, .host-tags { margin-top: 4rpx; font-size: 19rpx; color: #999; }
	.switch-live { font-size: 21rpx; color: #fff; background: #9b6bff; border-radius: 999rpx; padding: 14rpx 18rpx; }
	.switch-live.on { background: #333; }
	.panel-title { font-size: 25rpx; font-weight: 700; color: #222; }
	.setting-row { display: flex; align-items: center; justify-content: space-between; padding: 22rpx 0; border-bottom: 1rpx solid #f4f4f4; }
	.setting-name { font-size: 23rpx; color: #222; display: block; }
	.setting-desc { margin-top: 4rpx; font-size: 19rpx; color: #aaa; display: block; }
	.tip { display: block; margin-top: 14rpx; font-size: 19rpx; color: #aaa; line-height: 30rpx; }
	.panel-head { display: flex; align-items: center; justify-content: space-between; }
	.anon-tag, .queue-count { font-size: 19rpx; color: #9b6bff; }
	.empty { margin-top: 20rpx; font-size: 21rpx; color: #aaa; }
	.active-card { margin-top: 18rpx; display: flex; align-items: center; background: #faf7ff; border-radius: 18rpx; padding: 18rpx; }
	.active-main { flex: 1; display: flex; flex-direction: column; }
	.active-name { font-size: 23rpx; color: #222; }
	.active-mode { margin-top: 4rpx; font-size: 19rpx; color: #999; }
	.active-actions { display: flex; gap: 10rpx; }
	.queue-item { display: flex; align-items: center; padding: 18rpx 0; border-bottom: 1rpx solid #f5f5f5; }
	.queue-main { flex: 1; display: flex; flex-direction: column; }
	.queue-name { font-size: 22rpx; color: #222; }
	.queue-mode { margin-top: 4rpx; font-size: 18rpx; color: #999; }
	.mini { height: 52rpx; line-height: 52rpx; padding: 0 20rpx; border-radius: 999rpx; background: #eee; color: #333; font-size: 19rpx; margin-left: 8rpx; }
	.mini.accept { background: #9b6bff; color: #fff; }
	.mini.danger { background: #fff0f0; color: #d94a4a; }
	.zeg-state { margin-top: 22rpx; display: flex; align-items: center; justify-content: center; font-size: 20rpx; color: #999; }
	.dot { width: 12rpx; height: 12rpx; border-radius: 50%; background: #ccc; margin-right: 8rpx; }
	.dot.on { background: #27ae60; }
	.cancel-host {
		margin-top: 30rpx;
		height: 76rpx;
		line-height: 76rpx;
		text-align: center;
		font-size: 21rpx;
		color: #d94a4a;
		border-radius: 999rpx;
		background: #fff0f0;
	}
</style>
