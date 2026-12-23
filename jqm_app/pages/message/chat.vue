<template>
	<view class="page">
		<view class="status-bar" :style="{ height: statusBarHeight + 'px', background: '#ffffff' }"></view>

		<!-- 顶部导航 -->
		<view class="nav">
			<view class="nav-back" @click="onBack">
				<image class="nav-back-ico" :src="toSrc(SVG_BACK)" mode="aspectFit" />
			</view>
			<image class="nav-avatar" :src="peerAvatar || '/static/role/role1.png'" mode="aspectFill" @click="onPeerAvatarTap" />
			<view class="nav-peer">
				<text class="nav-name">{{ peerName }}</text>
				<text class="nav-status" :class="{ online: peerOnline }">{{ peerOnline ? '在线' : '离线' }}</text>
			</view>
			<view class="nav-more" @click="onMore">
				<image class="nav-more-ico" :src="toSrc(SVG_MORE)" mode="aspectFit" />
			</view>
		</view>

		<!-- 消息列表 -->
		<scroll-view class="msg-list" scroll-y :scroll-into-view="anchorId" :scroll-with-animation="scrollAnim"
			:upper-threshold="100" @scrolltoupper="onLoadMore">
			<!-- 向上懒加载指示器 -->
			<view v-if="loadingMore" class="load-more">
				<view class="load-ring"></view>
				<text class="load-txt">加载中</text>
			</view>
			<view v-else-if="historyDone && msgList.length" class="load-more">
				<text class="load-done">没有更多消息了</text>
			</view>
			<view class="msg-item" :class="{ mine: msg.role === 'me' }" v-for="msg in msgList" :key="msg.id"
				:id="'msg-' + msg.id">
				<image v-if="msg.role !== 'me'" class="msg-avatar" :src="peerAvatar" mode="aspectFill"
					@click="onPeerAvatarTap" />
				<!-- 文本消息 -->
				<view v-if="msg.type === 'text'" class="bubble" :class="{ mine: msg.role === 'me', flash: flashId === msg.id }">
					<text class="bubble-txt" :class="{ mine: msg.role === 'me' }">{{ msg.text }}</text>
				</view>
				<!-- 图片消息 -->
				<image v-else-if="msg.type === 'image'" class="bubble-img" :src="msg.image" mode="aspectFill"
					@click="previewImage(msg.image)" />
				<!-- 语音消息 -->
				<view v-else-if="msg.type === 'voice'" class="bubble voice-bubble" :class="{ mine: msg.role === 'me', flash: flashId === msg.id }"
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
	import {
		IM_CONV,
		onImMessage,
		onImStatus,
		onImUserStatus,
		ensureImLoginAs,
		queryImHistory,
		sendImText,
		deleteImAllMessage,
		queryImUsersStatus,
		subscribeImUsersStatus,
		getImUser
	} from '@/common/im/index.js'
	import { uploadCommunityFile } from '@/api/community.js'
	import { clearConvUnread } from '@/common/message-center.js'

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

	// 历史消息分页大小（首屏与每次向上懒加载的条数）
	const PAGE_SIZE = 30
	// 本地缓存的消息条数上限
	const CACHE_MAX = 200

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
				peerConvId: '',
				myZimId: '',
				zimReady: false,
				zimOffConn: null,
				myAvatar: '/static/icon/avatar.png',
				draft: '',
				anchorId: '',
				scrollAnim: false,
				loadingHistory: false,
				loadingMore: false,
				historyDone: false,
				voiceMode: false,
				recording: false,
				playingId: null,
				showEmoji: false,
				flashId: null,
				msgList: [],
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
			// ZIM 单聊会话ID即对方用户ID
			this.peerConvId = this.peerUserId ? String(this.peerUserId) : ''
			// 进入会话即视为已读
			clearConvUnread(this.peerConvId)
			// 本地缓存优先渲染，无需等待接口即可看到最近聊天并定位到最新消息
			this.loadCachedMsgs()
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
			// 接收聊天记录搜索页的定位跳转事件
			uni.$on('chat-locate', this.onLocateMsg)
			// 全局监听新消息（登录前后注册均可，连接建立后才会触发）
			this.zimOffMessage = onImMessage(msg => this.onImMessage(msg))
			// 监听对方在线状态实时变更
			this.zimOffStatus = onImUserStatus(list => this.onPeerStatus(list))
			// ZIM 连接恢复后自动补齐会话(挂机断线由 zim.js 自动重连拉起)
			this.zimOffConn = onImStatus(s => {
				if (s === 'connected' && !this.zimReady) this.onZimConnected()
			})
			// 以真实用户身份登录 ZIM 并拉取历史消息
			const userStore = useUserStore()
			const info = userStore.userInfo
			if (userStore.isLogin && info && info.id != null) {
				ensureImLoginAs(String(info.id), info.nickname, info.avatar).then(() => {
					this.onZimConnected()
				}).catch(err => {
					console.warn('[chat] ZIM 登录失败，等待自动重连', err && err.message)
					uni.showToast({
						title: '消息通道连接失败，正在自动重连',
						icon: 'none'
					})
				})
			}
		},
		onUnload() {
			uni.$off('chat-clear', this.onClearMsgs)
			uni.$off('chat-locate', this.onLocateMsg)
			if (this.zimOffMessage) {
				this.zimOffMessage()
				this.zimOffMessage = null
			}
			if (this.zimOffStatus) {
				this.zimOffStatus()
				this.zimOffStatus = null
			}
			if (this.zimOffConn) {
				this.zimOffConn()
				this.zimOffConn = null
			}
			this.stopPlay()
		},
		methods: {
			toSrc,
			onClearMsgs() {
				this.msgList = []
				this.historyDone = false
				this._oldestLocalId = ''
				// 同步删除本地 storage 缓存，避免清空后重进页面又渲染出旧缓存
				try {
					uni.removeStorageSync('chat_hist_' + this.peerConvId)
				} catch (e) {}
				// 同步删除 ZIM 本地与云端会话消息，未登录/失败时静默跳过
				deleteImAllMessage(this.peerConvId, IM_CONV.PEER)
			},
			onBack() {
				backOrFallback('/pages/message/message')
			},
			// 定位到指定时间戳的消息（来自聊天记录搜索页跳转）
			async onLocateMsg(payload) {
				const target = Number(payload && payload.ts) || 0
				if (!target || !this.peerConvId) return
				let item = this.findMsgByTs(target)
				let guard = 0
				// 本地未命中时继续向上翻历史，直到找到或没有更多
				while (!item && !this.historyDone && this._oldestLocalId && guard < 30) {
					guard++
					try {
						const list = await queryImHistory(this.peerConvId, IM_CONV.PEER, PAGE_SIZE, this._oldestLocalId)
						if (!list.length) {
							this.historyDone = true
							break
						}
						this.applyHistoryPage(list, true)
						item = this.findMsgByTs(target)
					} catch (e) {
						break
					}
				}
				if (!item) {
					uni.showToast({
						title: '未能定位到该消息',
						icon: 'none'
					})
					return
				}
				this.showEmoji = false
				this.scrollAnim = false
				this.anchorId = ''
				this.$nextTick(() => {
					setTimeout(() => {
						this.anchorId = 'msg-' + item.id
						this.flashId = item.id
						setTimeout(() => {
							this.scrollAnim = true
						}, 300)
						setTimeout(() => {
							this.flashId = null
						}, 1600)
					}, 60)
				})
			},
			// 按时间戳就近匹配消息（容忍秒/毫秒口径差异）
			findMsgByTs(target) {
				const tol = target > 1e11 ? 3000 : 3
				let best = null
				let bestDiff = Infinity
				for (const m of this.msgList) {
					const diff = Math.abs((m.ts || 0) - target)
					if (diff <= tol && diff < bestDiff) {
						best = m
						bestDiff = diff
					}
				}
				return best
			},
			onMore() {
				uni.navigateTo({
					url: '/pages/message/chat-settings?name=' + encodeURIComponent(this.peerName) +
						'&avatar=' + encodeURIComponent(this.peerAvatar) +
						'&userId=' + (this.peerUserId || '')
				})
			},
			// 点击对方头像跳转到对方作者主页
			onPeerAvatarTap() {
				if (!this.peerUserId) return
				uni.navigateTo({
					url: '/pages/community/author-home?id=' + this.peerUserId
				})
			},
			scrollBottom() {
				this.$nextTick(() => {
					setTimeout(() => {
						this.anchorId = 'msg-anchor'
						// 首次定位不播动画，定位完成后恢复后续滚动动画
						if (!this._positioned) {
							this._positioned = true
							setTimeout(() => {
								this.scrollAnim = true
							}, 300)
						}
					}, 80)
				})
			},
			pushMsg(msg) {
				const item = Object.assign({
					id: ++uid,
					ts: Date.now()
				}, msg)
				this.msgList.push(item)
				this.scrollBottom()
				this.saveCachedMsgs()
				return item
			},
			// ---------------- IM 对接 ----------------
			// 本地缓存优先渲染：进入聊天无需等待接口
			loadCachedMsgs() {
				try {
					const cache = uni.getStorageSync('chat_hist_' + this.peerConvId)
					if (cache && Array.isArray(cache.list) && cache.list.length) {
						this.msgList = cache.list
						this.historyDone = !!cache.historyDone
						this._oldestLocalId = cache.oldestLocalId || ''
						this.scrollBottom()
					}
				} catch (e) {}
			},
			// 缓存最近消息到本地（上限 CACHE_MAX 条）
			saveCachedMsgs() {
				try {
					uni.setStorageSync('chat_hist_' + this.peerConvId, {
						list: this.msgList.slice(-CACHE_MAX),
						oldestLocalId: this._oldestLocalId || '',
						historyDone: !!this.historyDone
					})
				} catch (e) {}
			},
			// 首屏拉取最近一页历史消息
			async loadHistory() {
				if (!this.peerConvId || this.loadingHistory) return
				this.loadingHistory = true
				try {
					const list = await queryImHistory(this.peerConvId, IM_CONV.PEER, PAGE_SIZE)
					this.applyHistoryPage(list, false)
					this.scrollBottom()
				} catch (e) {
					console.warn('[chat] load history failed', e)
				} finally {
					this.loadingHistory = false
				}
			},
			// 应用一页历史消息（首屏整体替换 / 向上翻页前插）
			applyHistoryPage(list, prepend) {
				const items = (list || [])
					.map(m => this.zimToItem(m))
					.filter(Boolean)
					.sort((a, b) => (a.ts || 0) - (b.ts || 0))
				const firstRaw = (list || [])[0]
				if (firstRaw && firstRaw.localMessageID) {
					this._oldestLocalId = firstRaw.localMessageID
				}
				this.historyDone = (list || []).length < PAGE_SIZE
				if (prepend) {
					this.msgList = items.concat(this.msgList)
				} else {
					// 首屏：ZIM 查询结果落后于本地缓存（消息未同步到云端/查询异常返回空）时保留缓存，避免刚聊过的消息丢失
					const cachedMaxTs = (this.msgList || []).reduce((max, i) => Math.max(max, i.ts || 0), 0)
					const itemsMaxTs = items.reduce((max, i) => Math.max(max, i.ts || 0), 0)
					if (items.length && itemsMaxTs >= cachedMaxTs) {
						this.msgList = items
					}
				}
				this.saveCachedMsgs()
			},
			// 向上滚动懒加载更早的历史消息
			async onLoadMore() {
				if (this.historyDone || this.loadingMore || !this.peerConvId || !this._oldestLocalId) return
				this.loadingMore = true
				const anchorId = this.msgList.length ? 'msg-' + this.msgList[0].id : ''
				try {
					const list = await queryImHistory(this.peerConvId, IM_CONV.PEER, PAGE_SIZE, this._oldestLocalId)
					if (!list.length) {
						this.historyDone = true
						this.loadingMore = false
						return
					}
					this.applyHistoryPage(list, true)
					// 前插后锚定原首条消息，保持视口位置不跳动
					if (anchorId) {
						this.scrollAnim = false
						this.$nextTick(() => {
							setTimeout(() => {
								this.anchorId = anchorId
								setTimeout(() => {
									this.loadingMore = false
									this.scrollAnim = true
								}, 150)
							}, 50)
						})
					} else {
						this.loadingMore = false
					}
				} catch (e) {
					console.warn('[chat] load more failed', e)
					this.loadingMore = false
				}
			},
			// 提取消息文本（兼容不同端 SDK 的包装结构）
			extractText(msg) {
				if (!msg) return ''
				return typeof msg.message === 'string'
					? msg.message
					: (msg.message && msg.message.message) || ''
			},
			// 判断消息是否由自己发送
			isMine(msg) {
				const myId = this.myZimId || getImUser().userID
				if (msg.senderUserID != null && msg.senderUserID !== '') {
					return String(msg.senderUserID) === String(myId)
				}
				return msg.direction === 0
			},
			// ZIM 消息转渲染条目：JSON 协议承载图片/语音，其余为文本
			zimToItem(msg) {
				const mine = this.isMine(msg)
				const content = this.extractText(msg)
				if (!content) return null
				const ts = msg.timestamp || 0
				try {
					const data = JSON.parse(content)
					if (data && data.ztype === 'image' && data.url) {
						return { role: mine ? 'me' : 'peer', type: 'image', image: data.url, ts }
					}
					if (data && data.ztype === 'voice' && data.url) {
						return { role: mine ? 'me' : 'peer', type: 'voice', voice: data.url, duration: data.duration || 1, ts }
					}
				} catch (e) {}
				return { role: mine ? 'me' : 'peer', type: 'text', text: content, ts }
			},
			// 查询对方实时在线状态并订阅后续变更（覆盖会话列表带来的过期快照）
			async refreshPeerOnline() {
				if (!this.peerConvId || !this.zimReady) return
				try {
					const map = await queryImUsersStatus([this.peerConvId])
					if (map[this.peerConvId] !== undefined) {
						this.peerOnline = map[this.peerConvId]
					}
					subscribeImUsersStatus([this.peerConvId])
				} catch (e) {}
			},
			// 在线状态实时回调：仅处理当前会话对方
			onPeerStatus(list) {
				const target = (list || []).find(s => String(s.userID) === this.peerConvId)
				if (target) {
					this.peerOnline = target.onlineStatus === 0
				}
			},
			// ZIM 连接就绪(含断线重连成功后)：补齐身份并首次加载历史/在线状态
			onZimConnected() {
				const userStore = useUserStore()
				const info = userStore.userInfo
				if (!userStore.isLogin || !info || info.id == null) return
				this.myZimId = String(info.id)
				const firstReady = !this.zimReady
				this.zimReady = true
				if (firstReady) {
					this.loadHistory()
					this.refreshPeerOnline()
				}
			},
			// 实时接收对方消息
			onImMessage(msg) {				if (!msg || msg.conversationType !== IM_CONV.PEER) return
				if (!this.peerConvId || msg.conversationID !== this.peerConvId) return
				if (this.isMine(msg)) return
				const item = this.zimToItem(msg)
				if (!item) return
				this.pushMsg(item)
				// 正在本会话内查看，本会话未读清零
				clearConvUnread(this.peerConvId)
			},
			// 消息通道就绪校验
			checkZimReady() {
				if (this.zimReady && this.peerConvId) return true
				uni.showToast({
					title: '消息通道未就绪，请稍后重试',
					icon: 'none'
				})
				return false
			},
			onSend() {
				const text = (this.draft || '').trim()
				if (!text) return
				if (!this.checkZimReady()) return
				this.showEmoji = false
				this.pushMsg({
					role: 'me',
					type: 'text',
					text
				})
				this.draft = ''
				sendImText(text, this.peerConvId, IM_CONV.PEER).catch(err => {
					uni.showToast({
						title: (err && err.message) || '发送失败',
						icon: 'none'
					})
				})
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
				if (!this.checkZimReady()) return
				uni.chooseImage({
					count: 1,
					success: (res) => {
						const filePath = res.tempFilePaths && res.tempFilePaths[0]
						if (!filePath) return
						// 先本地展示，上传成功后经 IM 发送图片协议消息
						const item = this.pushMsg({
							role: 'me',
							type: 'image',
							image: filePath
						})
						uploadCommunityFile({ filePath, type: 'image' }).then(up => {
							if (!up || !up.url) throw new Error('上传失败')
							item.image = up.url
							return sendImText(JSON.stringify({ ztype: 'image', url: up.url }),
								this.peerConvId, IM_CONV.PEER)
						}).catch(err => {
							uni.showToast({
								title: (err && err.message) || '图片发送失败',
								icon: 'none'
							})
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
				// 先本地展示，上传成功后经 IM 发送语音协议消息
				const item = this.pushMsg({
					role: 'me',
					type: 'voice',
					duration: this._recordDur || 1,
					voice: res.tempFilePath
				})
				uploadCommunityFile({ filePath: res.tempFilePath, type: 'voice' }).then(up => {
					if (!up || !up.url) throw new Error('上传失败')
					item.voice = up.url
					return sendImText(JSON.stringify({ ztype: 'voice', url: up.url, duration: item.duration }),
						this.peerConvId, IM_CONV.PEER)
				}).catch(err => {
					uni.showToast({
						title: (err && err.message) || '语音发送失败',
						icon: 'none'
					})
				})
			},
			playVoice(msg) {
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

	/* 搜索定位高亮 */
	.bubble.flash {
		box-shadow: 0 0 0 6rpx rgba(226, 58, 58, 0.4);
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

	/* 向上懒加载指示器 */
	.load-more {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 14rpx;
		padding: 20rpx 0 8rpx;
	}

	.load-ring {
		width: 30rpx;
		height: 30rpx;
		border: 4rpx solid #e3e4e8;
		border-top-color: #111111;
		border-radius: 50%;
		animation: ring-spin 0.8s linear infinite;
	}

	@keyframes ring-spin {
		to {
			transform: rotate(360deg);
		}
	}

	.load-txt {
		font-size: 22rpx;
		color: #9a9a9a;
	}

	.load-done {
		font-size: 22rpx;
		color: #c2c2c2;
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
