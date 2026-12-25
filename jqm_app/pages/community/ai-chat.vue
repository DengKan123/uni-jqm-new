<template>
	<view class="page">
		<image class="page-bg" :src="pageBgSrc" mode="aspectFill"></image>
		<view class="page-shade"></view>

		<view class="status-bar"></view>

		<!-- 顶部 -->
		<view v-if="character && !searchMode && !historyMode" class="nav">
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
		<!-- 搜索态顶栏：整体替换为搜索框，返回箭头退出搜索 -->
		<view v-else-if="searchMode" class="nav">
			<view class="back" hover-class="hover-dim" @click="exitSearch">
				<view class="back-arrow"></view>
			</view>
			<view class="search-field">
				<image class="search-ico" src="/static/community/search.svg" mode="aspectFit"></image>
				<input class="search-field-input" v-model="searchKeyword" placeholder="搜索聊天记录"
					placeholder-class="chat-ph" confirm-type="search" :focus="searchFocused"
					@confirm="doSearch" />
				<view v-if="searchKeyword" class="search-clear" hover-class="hover-dim" @click="clearKeyword">
					<text class="search-clear-txt">✕</text>
				</view>
			</view>
			<text class="search-go" hover-class="hover-dim" @click="doSearch">搜索</text>
		</view>
		<!-- 历史态顶栏：标题栏展示完整聊天记录 -->
		<view v-else-if="character" class="nav">
			<view class="back" hover-class="hover-dim" @click="exitHistory">
				<view class="back-arrow"></view>
			</view>
			<view class="history-title-wrap">
				<text class="history-title">聊天记录</text>
			</view>
			<view class="history-nav-space"></view>
		</view>

		<text v-if="character" class="ai-mark">{{ character.watermark || '内容由 AI 生成' }}</text>

		<!-- 消息 -->
		<view v-if="character" class="chat-area">
			<scroll-view class="chat-scroll" scroll-y :scroll-into-view="scrollTarget" scroll-with-animation
				:upper-threshold="100" @scrolltoupper="onLoadMore">
				<view class="chat-inner">
					<!-- 搜索态：结果列表复用消息区滚动容器 -->
					<block v-if="searchMode">
						<view v-if="searching" class="load-more">
							<view class="load-ring"></view>
							<text class="load-txt">搜索中</text>
						</view>
						<view v-else-if="!searchResults.length" class="search-empty-inline">
							<text class="search-empty-txt">{{ searchKeyword ? '没有找到相关聊天记录' : '输入关键词搜索当前会话的聊天记录' }}</text>
						</view>
						<view v-else v-for="(item, idx) in searchResults" :key="idx" class="search-item"
							hover-class="hover-dim" @click="locateMessage(item)">
							<view class="search-item-head">
								<text class="search-item-role">{{ item.role === 'user' ? '我' : ((character && character.name) || 'AI') }}</text>
								<text class="search-item-time">{{ item.time }}</text>
							</view>
							<text class="search-item-text">
								<text v-for="(seg, si) in highlightSegments(item.text)" :key="si"
									:class="{ 'search-hit': seg.hit }">{{ seg.text }}</text>
							</text>
						</view>
					</block>
					<block v-else>
					<view v-if="historyLoading" class="load-more">
						<view class="load-ring"></view>
						<text class="load-txt">加载中</text>
					</view>
					<view v-if="loadingMore" class="load-more">
						<view class="load-ring"></view>
						<text class="load-txt">加载中</text>
					</view>
					<view v-else-if="historyDone && zimBotId && messages.length > 1" class="load-more">
						<text class="load-done">没有更多消息了</text>
					</view>
					<text v-if="timeLabel" class="time-divider">{{ timeLabel }}</text>
					<view v-for="item in messages" :key="item.id" class="msg" :class="item.role" :id="'msg-' + item.id">
						<text v-if="item.role === 'system'" class="sys-text">{{ item.text }}</text>
						<view v-else-if="item.type === 'voice'" class="voice-wrap">
							<view class="bubble voice-bubble" :class="[item.role, { playing: playingId === item.id }]"
								hover-class="hover-dim" @click="playVoice(item)">
								<image class="voice-ico" :class="{ spin: playingId === item.id }"
									src="/static/community/vector_5.png" mode="aspectFit"></image>
								<text class="voice-dur">{{ item.duration }}''</text>
							</view>
							<text v-if="item.text" class="voice-caption">{{ item.text }}</text>
							<text v-else-if="item.recognizing" class="voice-caption">正在识别语音…</text>
						</view>
						<text v-else-if="item.role === 'ai'" class="bubble ai">
							<text v-for="(seg, idx) in parseBubbleSegments(item.text)" :key="idx"
								:class="{ 'bubble-action': seg.action }">{{ seg.text }}</text>
						</text>
						<text v-else class="bubble" :class="item.role">{{ item.text }}</text>
					</view>
					<view v-if="typing" id="chat-typing" class="msg ai">
						<view class="typing-bubble">
							<view class="typing-dot"></view>
							<view class="typing-dot"></view>
							<view class="typing-dot"></view>
						</view>
					</view>
					<view id="chat-bottom" class="chat-bottom-space"></view>
					</block>
				</view>
			</scroll-view>
		</view>

		<!-- 语音播报 -->
		<view v-if="character && !searchMode && !historyMode && latestAiMessage" class="voice-replay" hover-class="hover-dim" @click="playLatest">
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
				<view class="profile-shade" :style="profileShadeStyle"></view>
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
					<view class="view-setting" hover-class="hover-dim" @click="openSetting">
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

		<!-- 设定弹层：沿用角色介绍页旧版设定弹层 -->
		<view v-if="settingVisible && character" class="profile-setting-mask" @click="closeSetting">
			<view class="profile-setting-modal" :style="settingModalStyle" @click.stop>
				<image class="profile-setting-header" src="/static/community/profile_setting_header.png" mode="scaleToFill"></image>
				<view class="profile-setting-tint" :style="settingModalTintStyle"></view>
				<view class="profile-setting-fade" :style="settingModalFadeStyle"></view>
				<view class="profile-setting-close" hover-class="hover-dim" @click="closeSetting">
					<text class="profile-setting-close-text">×</text>
				</view>
				<view class="profile-setting-body">
					<text class="profile-setting-text">{{ settingText }}</text>
				</view>
			</view>
		</view>
		<canvas canvas-id="themeCanvas" class="profile-theme-canvas" :style="{ width: canvasSize + 'px', height: canvasSize + 'px' }"></canvas>

		<!-- 底部输入 -->
		<view v-if="character && !searchMode && !historyMode" class="input-bar">
			<view class="input-pill">
				<view v-if="character.callMode" class="call-btn" hover-class="hover-dim" @click="goCall">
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
		synthesizeAiVoice,
		recognizeVoice,
		uploadCommunityFile,
		likeAiCharacter
	} from '@/api/community.js'
	import {
		formatCount
	} from '@/common/format.js'
	import {
		startRecord,
		stopRecord,
		getRecordError,
		cancelRecord
	} from '@/common/voice-record.js'
	import {
		ensureImLogin,
		ensureImLoginAs,
		onImMessage,
		sendImText,
		queryImHistory,
		getImUser,
		IM_CONV
	} from '@/common/im/index.js'
	import * as communityMock from '@/api/mock/community.mock.js'

	// 历史消息分页大小（首屏与每次向上懒加载的条数，与普通聊天页一致）
	const PAGE_SIZE = 30
	// 本地缓存的消息条数上限
	const CACHE_MAX = 200
	// AI 回复分片合并的时间间隔阈值：历史消息中可能残留旧版分片推送的数据（相邻分片间隔约 180ms）
	const CHUNK_MERGE_GAP_MS = 5000
	// 本地打字机节奏：与服务端原分片流式节奏一致（每 180ms 显示 16 字），AI 回复现在单条推送、由前端本地播放
	const TYPE_TICK_MS = 180
	const TYPE_CHARS_PER_TICK = 16

	// 本地缓存必须带当前登录用户 ID，否则切换账号后会读到上一个用户的聊天记录
	function chatCacheKey(botId) {
		const info = uni.getStorageSync('userInfo') || {}
		const uid = info.id != null ? info.id : (getImUser() && getImUser().userID) || 'guest'
		return 'ai_chat_hist_' + uid + '_' + botId
	}

	/**
	 * AI 对话页
	 * 文本聊天走即构 ZIM：客户端登录 ZIM，向角色机器人发送单聊消息；
	 * 后端以机器人身份分段推送回复，页面按段追加，呈现流式效果。
	 * 历史消息与普通用户聊天一致，直接查 ZIM 会话记录（本地缓存优先 + 向上分页），不再查后端数据库。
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
				loadingHistory: false,
				loadingMore: false,
				historyDone: false,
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
				settingVisible: false,
				canvasSize: 32,
				coverThemeColor: '',
				searchMode: false,
				searchFocused: false,
				searchKeyword: '',
				searchResults: [],
				searching: false,
				historyMode: false,
				historyLoading: false,
				scrollTarget: '',
				audioCtx: null,
				androidTts: null,
				lastSpokenId: '',
				playingId: '',
				zimReady: false,
				zimBotId: '',
				zimMode: 'http',
				zimAwaitReply: false,
				zimOffMessage: null,
				zimStreaming: false,
				zimTypeTimer: null,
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
				return ''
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
			themeColor() {
				return this.coverThemeColor || (this.character && this.character.themeColor) || '#667F9F'
			},
			profileShadeStyle() {
				const color = this.themeColor
				return {
					background: `linear-gradient(180deg, rgba(4, 8, 14, 0.28) 0%, rgba(4, 8, 14, 0) 24%, ${this.hexToRgba(color, 0.10)} 38%, ${this.hexToRgba(color, 0.78)} 54%, ${this.hexToRgba(color, 0.98)} 68%, ${this.hexToRgba(color, 1)} 100%)`
				}
			},
			settingModalStyle() {
				const color = this.themeColor
				return {
					background: `linear-gradient(180deg, ${this.hexToRgba(color, 0.72)} 0%, rgba(12, 20, 34, 0.96) 38%, rgba(10, 16, 28, 0.99) 100%)`
				}
			},
			settingModalTintStyle() {
				const color = this.themeColor
				return {
					background: `linear-gradient(180deg, ${this.hexToRgba(color, 0.30)} 0%, ${this.hexToRgba(color, 0.12)} 70%, rgba(14, 21, 34, 0) 100%)`
				}
			},
			settingModalFadeStyle() {
				return {
					background: 'linear-gradient(180deg, rgba(12, 20, 34, 0) 0%, rgba(12, 20, 34, 0.92) 100%)'
				}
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
		onShow() {
			// 从语音通话页返回时刷新最新消息并自动定位到底部；首次 onShow 由 onLoad 流程接管
			if (this._entered) {
				this.refreshLatest()
			}
			this._entered = true
		},
		onUnload() {
			this._chatUnloaded = true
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
			this.stopVoicePlay()
			if (this.androidTts) {
				try { this.androidTts.shutdown() } catch (e) {}
				this.androidTts = null
			}
		},
		methods: {
			load() {
				getAiCharacter({
					id: this.characterId
				}).then(character => {
					this.applyCharacter(character || {}, [])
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
					if (!character.avatar) character.avatar = '/static/role/role1.png'
				}
				this.coverThemeColor = ''
				this.character = character
				this.messages = messages
				this.zimBotId = (this.character && this.character.zimBotId) || ''
				this.zimMode = (this.character && this.character.zimMode) || 'http'
				if (this.useMockChat) {
					this.ensureSystemMessage()
				} else if (!this.zimBotId) {
					// HTTP 直连模式：本地缓存优先，再从后端会话历史接口恢复聊天记录
					this.loadCachedMsgs()
					this.ensureSystemMessage()
					this.loadHttpHistory()
				} else {
					// 真实角色：本地缓存优先渲染，再从 ZIM 会话拉取历史
					this.loadCachedMsgs()
					this.ensureSystemMessage()
					this.initZimChat()
				}
				this.$nextTick(() => {
					this.scrollToBottom()
					this.extractThemeColor(character.cover)
				})
			},
			initZimChat() {
				if (!this.zimBotId) return
				this.zimOffMessage = onImMessage(msg => this.onImMessage(msg))
				const info = uni.getStorageSync('userInfo') || {}
				const loginPromise = info.id != null
					? ensureImLoginAs(String(info.id), info.nickname, info.avatar)
					: ensureImLogin()
				loginPromise.then(() => {
					this.zimReady = true
					this.loadHistory()
				}).catch(err => {
					this.zimReady = false
					console.warn('[ai-chat] ZIM 登录失败，回退 HTTP', err && err.message)
					// ZIM 历史拉不了，从后端落库的会话历史兜底恢复聊天记录
					this.loadHttpHistory()
				})
			},
			/* ---------------- 历史消息（与普通聊天页一致，走 ZIM 会话） ---------------- */
			loadCachedMsgs() {
				try {
					// 清理旧版本不带用户 ID 的共享缓存，防止历史账号记录残留
					uni.removeStorageSync('ai_chat_hist_' + this.zimBotId)
					const cache = uni.getStorageSync(chatCacheKey(this.zimBotId))
					if (cache && Array.isArray(cache.list) && cache.list.length) {
						this.messages = cache.list
						this.historyDone = !!cache.historyDone
						this._oldestLocalId = cache.oldestLocalId || ''
					}
				} catch (e) {}
			},
			saveCachedMsgs() {
				// 历史浏览态的 messages 是后端快照（无本地时间戳），不回写本地缓存
				if (this.historyMode) return
				try {
					uni.setStorageSync(chatCacheKey(this.zimBotId), {
						list: this.messages.slice(-CACHE_MAX),
						oldestLocalId: this._oldestLocalId || '',
						historyDone: !!this.historyDone
					})
				} catch (e) {}
			},
			/* ---------------- 返回本页刷新 ---------------- */
			// 通话结束后归档的转写/通话记录可能未实时到达（ZIM 离线推送滞后），
			// 返回时重查最新一页历史兜底，并定位到最新一条消息
			async refreshLatest() {
				if (this.useMockChat || !this.zimBotId || !this.zimReady) {
					this.scrollToBottom()
					return
				}
				try {
					const list = await queryImHistory(this.zimBotId, IM_CONV.PEER, PAGE_SIZE)
					this.applyHistoryPage(list, false)
				} catch (e) {
					console.warn('[ai-chat] refresh latest failed', e && (e.message || e.code || e))
				}
				this.scrollToBottom()
			},
			async loadHistory() {
				if (!this.zimBotId || this.loadingHistory) return
				this.loadingHistory = true
				try {
					const list = await queryImHistory(this.zimBotId, IM_CONV.PEER, PAGE_SIZE)
					console.log('[ai-chat] history loaded', {
						user: getImUser().userID,
						bot: this.zimBotId,
						count: (list || []).length,
						oldestTs: list && list.length ? list[0].timestamp : null,
						newestTs: list && list.length ? list[list.length - 1].timestamp : null
					})
					this.applyHistoryPage(list, false)
					this.scrollToBottom()
				} catch (e) {
					console.warn('[ai-chat] load history failed', e && (e.message || e.code || e))
				} finally {
					this.loadingHistory = false
				}
			},
			// 应用一页历史消息（首屏整体替换 / 向上翻页前插）
			applyHistoryPage(list, prepend) {
				const items = (list || []).map(m => this.zimToItem(m)).filter(Boolean)
				// 登记历史消息ID：登录后离线消息回调与历史查询重复，实时接收据此去重
				const rawList = list || []
				rawList.forEach(m => {
					const key = String((m && (m.messageID || m.localMessageID)) || '')
					if (!key) return
					if (!this._handledMsgIds) this._handledMsgIds = new Set()
					this._handledMsgIds.add(key)
				})
				const firstRaw = (list || [])[0]
				if (firstRaw && firstRaw.localMessageID) {
					this._oldestLocalId = firstRaw.localMessageID
				}
				this.historyDone = (list || []).length < PAGE_SIZE
				if (prepend) {
					// 去掉旧系统消息后前插，合并边界处可能被分页截断的分片，ensureSystemMessage 会重建系统消息
					const old = this.messages.filter(item => item.role !== 'system')
					this.messages = this.mergeAiChunks(items.concat(old))
				} else {
					// 首屏：ZIM 查询结果可能落后于本地缓存（消息未同步到云端/查询异常返回空），
					// 此时保留缓存渲染且不覆盖缓存，避免刚聊过的消息被整体替换丢失
					const cached = this.messages.filter(item => item.role !== 'system' && !item.syntheticOpening)
					const cachedMaxTs = cached.reduce((max, i) => Math.max(max, i.ts || 0), 0)
					const itemsMaxTs = items.reduce((max, i) => Math.max(max, i.ts || 0), 0)
					if (items.length && itemsMaxTs >= cachedMaxTs) {
						this.messages = this.mergeAiChunks(items)
					}
				}
				this.ensureSystemMessage()
				this.saveCachedMsgs()
			},
			// AI 回复在服务端按 chunk-size 分片逐条推送，实时链路由 appendZimChunk 合并展示；
			// 历史查询时每片是独立 ZIM 消息，这里按时间间隔把连续 AI 文本分片合并回完整回复
			mergeAiChunks(items) {
				const out = []
				for (const item of items) {
					const prev = out[out.length - 1]
					if (prev && prev.role === 'ai' && item.role === 'ai' &&
						prev.type !== 'voice' && item.type !== 'voice' &&
						prev.ts && item.ts && ((item.ts - (prev._lastTs || prev.ts)) <= CHUNK_MERGE_GAP_MS)) {
						prev.text += item.text
						prev._lastTs = item.ts
					} else {
						out.push(item)
					}
				}
				return out
			},
			// 向上滚动懒加载更早的历史消息
			async onLoadMore() {
				if (this.useMockChat || !this.zimBotId) return
				// 搜索态展示结果列表、历史态展示落库快照，均不触发 ZIM 历史分页
				if (this.searchMode || this.historyMode) return
				if (this.historyDone || this.loadingMore || !this._oldestLocalId) return
				this.loadingMore = true
				const anchorId = this.messages.length ? 'msg-' + this.messages[0].id : ''
				try {
					const list = await queryImHistory(this.zimBotId, IM_CONV.PEER, PAGE_SIZE, this._oldestLocalId)
					if (!list.length) {
						this.historyDone = true
						this.loadingMore = false
						this.saveCachedMsgs()
						return
					}
					this.applyHistoryPage(list, true)
					// 前插后锚定原首条消息，保持视口位置不跳动
					if (anchorId) {
						this.$nextTick(() => {
							setTimeout(() => {
								this.scrollToBottom(anchorId)
								setTimeout(() => {
									this.loadingMore = false
								}, 150)
							}, 50)
						})
					} else {
						this.loadingMore = false
					}
				} catch (e) {
					console.warn('[ai-chat] load more failed', e)
					this.loadingMore = false
				}
			},
			// ZIM 消息转渲染条目：自己发的为 user，机器人发的为 ai
			zimToItem(msg) {
				const myId = getImUser().userID
				const mine = (msg.senderUserID != null && msg.senderUserID !== '')
					? String(msg.senderUserID) === String(myId)
					: msg.direction === 0
				const content = typeof msg.message === 'string'
					? msg.message
					: (msg.message && msg.message.message) || ''
				if (!content) return null
				const voice = this.parseVoicePayload(content)
				if (voice) {
					return {
						id: 'zim_' + (msg.localMessageID || msg.messageID || Date.now()),
						role: mine ? 'user' : 'ai',
						type: 'voice',
						voice: voice.url,
						audioUrl: voice.url,
						duration: voice.duration,
						text: voice.text,
						time: this.formatTs(msg.timestamp),
						ts: msg.timestamp || 0
					}
				}
				// 通话转写（挂断后机器人推送 {ztype:'call_transcript', role, text}）：按 role 渲染左右气泡
				const transcript = this.parseCallTranscriptPayload(content)
				if (transcript) {
					return {
						id: 'zim_' + (msg.localMessageID || msg.messageID || Date.now()),
						role: transcript.role,
						text: transcript.text,
						time: this.formatTs(msg.timestamp),
						ts: msg.timestamp || 0
					}
				}
				// 通话记录（后端挂断后推送 {ztype:'call', text}）：渲染为居中系统提示
				const call = this.parseCallPayload(content)
				if (call) {
					return {
						id: 'zim_' + (msg.localMessageID || msg.messageID || Date.now()),
						role: 'system',
						text: call.text,
						time: this.formatTs(msg.timestamp),
						ts: msg.timestamp || 0
					}
				}
				return {
					id: 'zim_' + (msg.localMessageID || msg.messageID || Date.now()),
					role: mine ? 'user' : 'ai',
					text: content,
					time: this.formatTs(msg.timestamp),
					ts: msg.timestamp || 0
				}
			},
			// 将 AI 回复按括号（动作/表情描述）拆分为分段，括号内容单独着色弱化展示；
			// 流式打字中未闭合的尾部括号同样按动作文本处理，避免打字过程中颜色跳变
			parseBubbleSegments(text) {
				const raw = String(text || '')
				if (!raw) return [{ text: '', action: false }]
				const segments = []
				const regex = /[（(][^（）()]*[）)]|[（(][^（）()]*$/g
				let last = 0
				let match
				while ((match = regex.exec(raw)) !== null) {
					if (match.index > last) {
						segments.push({ text: raw.slice(last, match.index), action: false })
					}
					segments.push({ text: match[0], action: true })
					last = match.index + match[0].length
				}
				if (last < raw.length) {
					segments.push({ text: raw.slice(last), action: false })
				}
				return segments
			},
			/* ---------------- 后端会话历史兜底 ---------------- */
			// HTTP 直连模式 / ZIM 登录失败时，从后端落库的会话历史（GET /community/ai/:id/messages）恢复聊天记录。
			// 本地缓存已有记录时跳过，避免与缓存内容重复叠加
			async loadHttpHistory() {
				const cached = this.messages.filter(item => item.role !== 'system' && !item.syntheticOpening)
				if (cached.length) return
				try {
					const list = await getAiMessages({
						characterId: this.characterId
					})
					const items = (list || []).map(m => this.backendToItem(m)).filter(Boolean)
					if (!items.length) return
					this.messages = items
					this.ensureSystemMessage()
					// 异步历史渲染完成后定位到最新一条消息
					this.scrollToBottom()
				} catch (e) {
					console.warn('[ai-chat] 后端聊天记录加载失败', e && (e.message || e))
				}
			},
			// 后端落库消息转渲染条目：{ id, role: 'user'|'ai', text, time, audioUrl }
			backendToItem(m) {
				const text = String((m && m.text) || '').trim()
				const audioUrl = String((m && m.audioUrl) || '')
				if (!text && !audioUrl) return null
				const role = (m && m.role) === 'user' ? 'user' : 'ai'
				// 语音段消息：有音频地址时按语音气泡渲染，文本作为气泡下方说明
				if (audioUrl) {
					return {
						id: 'db_' + ((m && m.id) || Date.now()),
						role,
						type: 'voice',
						voice: audioUrl,
						audioUrl,
						duration: 1,
						text,
						time: (m && m.time) || '',
						ts: 0
					}
				}
				return {
					id: 'db_' + ((m && m.id) || Date.now()),
					role,
					text,
					time: (m && m.time) || '',
					ts: 0
				}
			},
			formatTs(ts) {
				if (!ts) return ''
				const d = new Date(ts)
				if (isNaN(d.getTime())) return ''
				const pad = n => (n < 10 ? '0' + n : '' + n)
				const hm = pad(d.getHours()) + ':' + pad(d.getMinutes())
				const now = new Date()
				const sameDay = d.getFullYear() === now.getFullYear() &&
					d.getMonth() === now.getMonth() && d.getDate() === now.getDate()
				return sameDay ? '今天 ' + hm : (pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + hm)
			},
			/* ---------------- 身份系统消息 ---------------- */
			// 「身份」提示不悬浮在屏幕中央，而是作为消息列表第一条系统消息（非双方发送的系统提示样式）
			ensureOpeningMessage() {
				const opening = String((this.character && (this.character.opening || this.character.greeting)) || '').trim()
				const items = this.messages || []
				const withoutSyntheticOpening = items.filter(item => !item.syntheticOpening)
				if (!opening) {
					this.messages = withoutSyntheticOpening
					return
				}
				// 即构历史里已经包含该开场白时不再重复插入
				const hasOpening = withoutSyntheticOpening.some(item =>
					item.role === 'ai' && String(item.text || '').trim().startsWith(opening))
				this.messages = hasOpening ? withoutSyntheticOpening : [{
					id: 'local_opening_' + this.characterId,
					role: 'ai',
					text: opening,
					time: '',
					ts: 0,
					syntheticOpening: true
				}].concat(withoutSyntheticOpening)
			},
			ensureSystemMessage() {
				// 聊天记录改为即构历史后，新会话不会自动出现开场白；本地补一条角色开场白
				this.ensureOpeningMessage()
				const persona = (this.character && this.character.persona) || []
				const text = persona
					.filter(item => item && item.label)
					.map(item => item.label + '：' + (item.value || ''))
					.join('\n')
				const body = this.messages.filter(item => item.role !== 'system')
				this.messages = text ? [{
					id: 'sys_identity',
					role: 'system',
					text
				}].concat(body) : body
			},
			onImMessage(msg) {
				if (!msg || msg.conversationType !== IM_CONV.PEER) return
				// 注意：ZIM Web/UTS 对服务端机器人消息的 direction 也可能为 1，
				// 不能按 direction 过滤，否则会丢掉机器人回复；这里按发送者判断。
				const from = msg.conversationID || msg.fromUserID || msg.senderUserID || ''
				if (this.zimBotId && from && from !== this.zimBotId) return
				if (this.zimBotId && msg.senderUserID && msg.senderUserID !== this.zimBotId) return
				const text = typeof msg.message === 'string'
					? msg.message
					: (msg.message && msg.message.message) || ''
				if (!text) return
				// 历史查询结果登记消息ID，拦截登录时下发的离线消息重复追加（不用时间戳比较，
				// 服务端时间戳与本地时钟可能有偏差，会把页面打开后的新消息误拦）
				const msgKey = String(msg.messageID || msg.localMessageID || '')
				if (msgKey) {
					if (!this._handledMsgIds) this._handledMsgIds = new Set()
					if (this._handledMsgIds.has(msgKey)) return
					this._handledMsgIds.add(msgKey)
					if (this._handledMsgIds.size > 500) this._handledMsgIds.clear()
				}
				// AI 语音回复：JSON 协议 {ztype:'voice', url, duration, text}
				const voice = this.parseVoicePayload(text)
				if (voice) {
					console.log('[ai-chat] 收到语音回复', voice)
					this.appendZimVoice(voice)
					return
				}
				// 通话转写：JSON 协议 {ztype:'call_transcript', role, text}，按 role 渲染左右气泡
				const transcript = this.parseCallTranscriptPayload(text)
				if (transcript) {
					this.messages.push({
						id: 'zim_ct_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
						role: transcript.role,
						text: transcript.text,
						ts: Date.now()
					})
					this.scrollToBottom()
					return
				}
				// 通话记录：JSON 协议 {ztype:'call', text}，按居中系统提示渲染
				const call = this.parseCallPayload(text)
				if (call) {
					this.messages.push({
						id: 'zim_call_' + Date.now(),
						role: 'system',
						text: call.text,
						ts: Date.now()
					})
					this.scrollToBottom()
					return
				}
				this.appendZimChunk(text)
			},
			// 收到 AI 回复后本地逐字播放（打字机效果）；旧版分片消息同样汇入缓冲按此节奏追加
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
						_pending: '',
						streaming: true,
						ts: Date.now()
					}
					this.messages.push(target)
					this.zimStreaming = true
				}
				target._pending = (target._pending || '') + text
				this.startTypeTick()
			},
			// 打字机播放：每帧从待显示缓冲取出若干字追加到气泡，播完自动 finalize
			startTypeTick() {
				if (this.zimTypeTimer) return
				this.zimTypeTimer = setInterval(() => {
					const target = this.messages.find(item => item.streaming)
					if (!target) {
						this.stopTypeTick()
						if (this.zimStreaming) this.finalizeZimStream()
						return
					}
					const pending = target._pending || ''
					if (!pending) {
						this.stopTypeTick()
						this.finalizeZimStream()
						return
					}
					target.text += pending.slice(0, TYPE_CHARS_PER_TICK)
					target._pending = pending.slice(TYPE_CHARS_PER_TICK)
					this.$nextTick(() => this.scrollToBottom())
				}, TYPE_TICK_MS)
			},
			stopTypeTick() {
				if (this.zimTypeTimer) {
					clearInterval(this.zimTypeTimer)
					this.zimTypeTimer = null
				}
			},
			finalizeZimStream() {
				this.zimStreaming = false
				this.zimAwaitReply = false
				this.typing = false
				this.sending = false
				let reply = null
				this.messages.forEach(item => {
					if (item.streaming) {
						item.streaming = false
						item._pending = ''
						reply = item
					}
				})
				this.saveCachedMsgs()
				this.clearZimTimers()
				this.$nextTick(() => this.scrollToBottom())
				if (reply) this.autoPlayReply(reply)
			},
			// 文字聊天：AI 文本回复完成后自动用角色音色播报（流式回复在打字结束后播报一次）
			autoPlayReply(message) {
				if (this._chatUnloaded || !message || message.role !== 'ai') return
				const target = this.messages.find(item => item.id === message.id) || message
				// 若回复还在打字时被手动点过播报，结束后仍要完整播报一次
				if (this.lastSpokenId === target.id) this.lastSpokenId = ''
				this.playReply(target)
			},
			playAudioUrl(url) {
				if (!url) return
				if (!this.audioCtx) this.audioCtx = uni.createInnerAudioContext()
				this.audioCtx.src = url
				this.audioCtx.play()
			},
			async playReply(message) {
				if (!message || this.lastSpokenId === message.id) return
				this.lastSpokenId = message.id
				if (message.audioUrl && (message.type === 'voice' || message._ttsVersion === 2)) {
					this.playAudioUrl(message.audioUrl)
					return
				}
				if (message.role === 'ai' && message.text && this.characterId) {
					// 括号里是动作/神态描写，只显示不朗读
					const spokenText = this.parseBubbleSegments(message.text)
						.filter(seg => !seg.action)
						.map(seg => seg.text)
						.join('')
						.replace(/\s+/g, ' ')
						.trim()
					if (!spokenText) {
						this.lastSpokenId = ''
						uni.showToast({ title: '没有可播报的台词', icon: 'none' })
						return
					}
					try {
						const res = await synthesizeAiVoice({
							characterId: this.characterId,
							text: spokenText
						})
						if (this.lastSpokenId !== message.id || this._chatUnloaded) return
						if (res && res.url) {
							message.audioUrl = res.url
							message.voice = res.url
							message.duration = Number(res.duration) || 0
							message._ttsVersion = 2
							this.playAudioUrl(res.url)
							return
						}
					} catch (e) {
						console.warn('[ai-chat] 文字转语音失败，回退系统语音:', e && e.message)
					}
					this.speakText(spokenText)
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
				this.stopTypeTick()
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
				}, 60000)
			},
			scrollToBottom(target) {
				const next = target || 'chat-bottom'
				this.scrollTarget = ''
				this.$nextTick(() => {
					this.scrollTarget = next
				})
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
					text,
					ts: Date.now()
				})
				this.inputText = ''
				this.sending = true
				this.typing = true
				this.scrollToBottom('chat-typing')
				if (this.zimReady && this.zimBotId) {
					this.sendViaZim(text)
				} else {
					this.sendViaHttp(text)
				}
			},
			sendViaZim(text) {
				const zimUserId = getImUser().userID
				this.zimAwaitReply = true
				sendImText(text, this.zimBotId, IM_CONV.PEER).then(() => {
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
						this.autoPlayReply(this.messages[this.messages.length - 1])
					}
					this.typing = false
					this.sending = false
					// HTTP 模式没有 ZIM 流式链路的落缓存时机，收发完成后主动保存
					this.saveCachedMsgs()
					this.scrollToBottom()
				}).catch(err => {
					this.typing = false
					this.sending = false
					this.saveCachedMsgs()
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
						title: getRecordError() || '录音失败，请检查麦克风权限或改用文字输入',
						icon: 'none'
					})
					return
				}
				// ZIM 就绪时发送语音消息（AI 回语音）；否则降级为语音转文字
				if (this.zimReady && this.zimBotId) {
					this.sendVoiceMessage(duration, filePath)
				} else {
					this.dictate(duration, filePath)
				}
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
			/* ---------------- 语音消息 ---------------- */
			// 解析语音协议消息 {ztype:'voice', url, duration, text}，非语音返回 null
			parseVoicePayload(text) {
				const raw = String(text || '').trim()
				if (!raw.startsWith('{') || !raw.includes('ztype')) return null
				try {
					const data = JSON.parse(raw)
					if (data && data.ztype === 'voice' && data.url) {
						return {
							url: data.url,
							duration: data.duration || 1,
							text: data.text || ''
						}
					}
				} catch (e) {}
				return null
			},
			// 解析通话记录协议消息 {ztype:'call', text}，非通话记录返回 null
			parseCallPayload(text) {
				const raw = String(text || '').trim()
				if (!raw.startsWith('{') || !raw.includes('ztype')) return null
				try {
					const data = JSON.parse(raw)
					if (data && data.ztype === 'call' && data.text) {
						return { text: data.text }
					}
				} catch (e) {}
				return null
			},
			// 解析通话转写协议消息 {ztype:'call_transcript', role:'user'|'ai', text}，非转写返回 null
			parseCallTranscriptPayload(text) {
				const raw = String(text || '').trim()
				if (!raw.startsWith('{') || !raw.includes('ztype')) return null
				try {
					const data = JSON.parse(raw)
					if (data && data.ztype === 'call_transcript' && data.text) {
						return {
							role: data.role === 'user' ? 'user' : 'ai',
							text: data.text
						}
					}
				} catch (e) {}
				return null
			},
			// 发送语音消息：上传录音的同时自动转文字，文字会显示在语音气泡下方并随协议发给 AI
			sendVoiceMessage(duration, filePath) {
				if (this.sending) return
				const item = {
					id: 'local_' + Date.now(),
					role: 'user',
					type: 'voice',
					voice: filePath,
					duration,
					recognizing: true,
					ts: Date.now()
				}
				this.messages.push(item)
				this.sending = true
				this.scrollToBottom()
				const uploadPromise = uploadCommunityFile({ filePath, type: 'voice' })
				const recognizePromise = recognizeVoice({
					characterId: this.characterId,
					duration,
					filePath
				}).catch(err => {
					console.warn('[ai-chat] 语音转文字失败，仍发送语音', err && err.message)
					return null
				})
				Promise.all([uploadPromise, recognizePromise]).then(([up, speech]) => {
					if (!up || !up.url) throw new Error('上传失败')
					const text = (speech && speech.text) ? String(speech.text).trim() : ''
					item.voice = up.url
					item.text = text
					item.recognizing = false
					this.saveCachedMsgs()
					this.sendVoiceViaZim(up.url, duration, text)
				}).catch(err => {
					item.recognizing = false
					this.messages = this.messages.filter(m => m !== item)
					this.sending = false
					uni.showToast({
						title: (err && err.message) || '语音发送失败',
						icon: 'none'
					})
				})
			},
			sendVoiceViaZim(url, duration, text) {
				const voicePayload = { ztype: 'voice', url, duration }
				if (text) voicePayload.text = text
				const payload = JSON.stringify(voicePayload)
				const zimUserId = getImUser().userID
				this.sending = true
				this.typing = true
				this.zimAwaitReply = true
				this.scrollToBottom('chat-typing')
				sendImText(payload, this.zimBotId, IM_CONV.PEER).then(() => {
					this.startZimReplyTimeout()
					if (this.zimMode === 'callback') return
					triggerZimReply({
						characterId: this.characterId,
						content: payload,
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
					this.zimAwaitReply = false
					this.typing = false
					this.sending = false
					uni.showToast({
						title: (err && err.message) || '语音消息发送失败',
						icon: 'none'
					})
				})
			},
			// 追加 AI 的语音回复（不走流式文本，语音气泡 + 文字说明，自动播放）
			appendZimVoice(voice) {
				this.clearZimTimers()
				this.typing = false
				this.sending = false
				this.zimAwaitReply = false
				this.zimStreaming = false
				this.messages.forEach(item => {
					if (item.streaming) item.streaming = false
				})
				this.messages.push({
					id: 'zim_voice_' + Date.now(),
					role: 'ai',
					type: 'voice',
					voice: voice.url,
					audioUrl: voice.url,
					duration: voice.duration,
					text: voice.text,
					ts: Date.now()
				})
				this.saveCachedMsgs()
				this.$nextTick(() => this.scrollToBottom())
			},
			playVoice(item) {
				if (this.playingId === item.id) {
					this.stopVoicePlay()
					return
				}
				this.stopVoicePlay()
				if (!item.voice) return
				this.playingId = item.id
				this._voiceAudio = uni.createInnerAudioContext()
				this._voiceAudio.src = item.voice
				this._voiceAudio.onEnded(() => {
					this.stopVoicePlay()
				})
				this._voiceAudio.onError(() => {
					this.stopVoicePlay()
					uni.showToast({
						title: '语音播放失败',
						icon: 'none'
					})
				})
				this._voiceAudio.play()
			},
			stopVoicePlay() {
				if (this._voiceAudio) {
					try {
						this._voiceAudio.stop()
					} catch (e) {}
					this._voiceAudio = null
				}
				this.playingId = ''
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
				this.settingVisible = false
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
				this.settingVisible = false
			},
			openSetting() {
				if (!this.settingText) {
					uni.showToast({ title: '暂无角色设定', icon: 'none' })
					return
				}
				this.settingVisible = true
			},
			closeSetting() {
				this.settingVisible = false
			},
			hexToRgba(hex, alpha) {
				let value = String(hex || '').replace('#', '')
				if (value.length === 3) {
					value = value.split('').map(item => item + item).join('')
				}
				if (!/^[0-9A-Fa-f]{6}$/.test(value)) {
					value = '667F9F'
				}
				const number = parseInt(value, 16)
				return `rgba(${(number >> 16) & 255}, ${(number >> 8) & 255}, ${number & 255}, ${alpha})`
			},
			extractThemeColor(src) {
				if (!src) return
				uni.getImageInfo({
					src,
					success: info => {
						this.drawThemeCanvas(info.path || src)
					},
					fail: () => {}
				})
			},
			drawThemeCanvas(path) {
				const size = this.canvasSize
				const ctx = uni.createCanvasContext('themeCanvas', this)
				ctx.clearRect(0, 0, size, size)
				ctx.drawImage(path, 0, 0, size, size)
				ctx.draw(false, () => {
					setTimeout(() => {
						uni.canvasGetImageData({
							canvasId: 'themeCanvas',
							x: 0,
							y: 0,
							width: size,
							height: size,
							success: res => {
								const color = this.pickThemeColor(res.data)
								if (color) this.coverThemeColor = color
							},
							fail: () => {}
						}, this)
					}, 60)
				})
			},
			pickThemeColor(data) {
				if (!data || !data.length) return ''
				const size = this.canvasSize
				const analyze = borderOnly => {
					const buckets = new Map()
					let fallbackR = 0
					let fallbackG = 0
					let fallbackB = 0
					let fallbackCount = 0
					for (let i = 0; i < data.length; i += 4) {
						const index = i / 4
						const x = index % size
						const y = Math.floor(index / size)
						if (borderOnly && !(x < 6 || x >= size - 6 || y < 6 || y >= size - 6)) {
							continue
						}
						const alpha = data[i + 3]
						if (alpha < 200) continue
						const r = data[i]
						const g = data[i + 1]
						const b = data[i + 2]
						const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b
						if (luminance < 50 || luminance > 240) continue
						fallbackR += r
						fallbackG += g
						fallbackB += b
						fallbackCount += 1

						const key = (r >> 4) + ',' + (g >> 4) + ',' + (b >> 4)
						let bucket = buckets.get(key)
						if (!bucket) {
							bucket = {
								r: 0,
								g: 0,
								b: 0,
								count: 0
							}
							buckets.set(key, bucket)
						}
						bucket.r += r
						bucket.g += g
						bucket.b += b
						bucket.count += 1
					}

					let best = null
					let bestScore = 0
					buckets.forEach(bucket => {
						const r = bucket.r / bucket.count
						const g = bucket.g / bucket.count
						const b = bucket.b / bucket.count
						const max = Math.max(r, g, b)
						const min = Math.min(r, g, b)
						const saturation = max === 0 ? 0 : (max - min) / max
						const score = bucket.count * (1 + saturation * 1.8)
						if (score > bestScore) {
							bestScore = score
							best = {
								r,
								g,
								b
							}
						}
					})

					if (!best && fallbackCount > 0) {
						best = {
							r: fallbackR / fallbackCount,
							g: fallbackG / fallbackCount,
							b: fallbackB / fallbackCount
						}
					}
					return best
				}

				// 先看封面四周的环境色，避免把人物肤色、白色头发当成主色
				let color = analyze(true)
				if (!color) color = analyze(false)
				if (!color) return ''

				const hsl = this.rgbToHsl(color.r, color.g, color.b)
				const saturation = Math.min(0.48, Math.max(0.14, hsl[1] * 1.12))
				const lightness = Math.min(0.62, Math.max(0.30, hsl[2] + 0.08))
				return this.hslToHex(hsl[0], saturation, lightness)
			},
			rgbToHsl(r, g, b) {
				r /= 255
				g /= 255
				b /= 255
				const max = Math.max(r, g, b)
				const min = Math.min(r, g, b)
				let h = 0
				let s = 0
				const l = (max + min) / 2
				if (max !== min) {
					const d = max - min
					s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
					switch (max) {
						case r:
							h = (g - b) / d + (g < b ? 6 : 0)
							break
						case g:
							h = (b - r) / d + 2
							break
						default:
							h = (r - g) / d + 4
							break
					}
					h /= 6
				}
				return [h, s, l]
			},
			hslToHex(h, s, l) {
				const hue2rgb = (p, q, t) => {
					if (t < 0) t += 1
					if (t > 1) t -= 1
					if (t < 1 / 6) return p + (q - p) * 6 * t
					if (t < 1 / 2) return q
					if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
					return p
				}
				let r
				let g
				let b
				if (s === 0) {
					r = g = b = l
				} else {
					const q = l < 0.5 ? l * (1 + s) : l + s - l * s
					const p = 2 * l - q
					r = hue2rgb(p, q, h + 1 / 3)
					g = hue2rgb(p, q, h)
					b = hue2rgb(p, q, h - 1 / 3)
				}
				const toHex = value => {
					const hex = Math.round(value * 255).toString(16)
					return hex.length === 1 ? '0' + hex : hex
				}
				return '#' + toHex(r) + toHex(g) + toHex(b)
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
				// 按角色后台配置的通话链路分流：bailian 走 WS 代理实时语音，默认走 ZEGO 通话
				const callPage = this.character && this.character.callMode === 'bailian'
					? 'ai-call-ws'
					: 'ai-call'
				uni.navigateTo({
					url: '/pages/community/' + callPage + '?id=' + encodeURIComponent(this.characterId)
				})
			},
			/* ---------------- 聊天记录搜索（复用页面：顶栏换搜索框，消息区展示结果） ---------------- */
			onSearch() {
				this.searchMode = true
				this.searchKeyword = ''
				this.searchResults = []
				this.searchFocused = false
				this.$nextTick(() => {
					this.searchFocused = true
				})
			},
			exitSearch() {
				this.searchMode = false
				this.searchFocused = false
				this.searchKeyword = ''
				this.searchResults = []
				if (typeof uni.hideKeyboard === 'function') uni.hideKeyboard()
			},
			clearKeyword() {
				this.searchKeyword = ''
				this.searchResults = []
				this.searchFocused = true
			},
			async doSearch() {
				const keyword = String(this.searchKeyword || '').trim()
				if (!keyword) {
					this.searchResults = []
					return
				}
				if (typeof uni.hideKeyboard === 'function') uni.hideKeyboard()
				this.searching = true
				try {
					const pool = await this.buildSearchPool()
					this.searchResults = pool
						.filter(item => item.text && item.text.indexOf(keyword) !== -1)
						.slice(0, 50)
				} catch (e) {
					this.searchResults = []
					uni.showToast({
						title: '搜索失败，请重试',
						icon: 'none'
					})
				} finally {
					this.searching = false
				}
			},
			// 搜索池：后端落库会话历史为主（覆盖未加载进内存的记录），本地内存消息补充去重
			async buildSearchPool() {
				const pool = []
				const seen = new Set()
				const pushItem = item => {
					if (!item || !item.text) return
					const key = item.role + '|' + String(item.text).trim()
					if (seen.has(key)) return
					seen.add(key)
					pool.push(item)
				}
				try {
					const list = await getAiMessages({
						characterId: this.characterId
					})
					;(list || []).map(m => this.backendToItem(m)).forEach(pushItem)
				} catch (e) {
					// 后端历史不可用时退化为只搜本地已加载消息
					console.warn('[ai-chat] 搜索读取后端历史失败', e && (e.message || e))
				}
				this.messages.forEach(pushItem)
				return pool
			},
			// 按关键词拆分文本用于高亮，英文关键词不区分大小写
			highlightSegments(text) {
				const raw = String(text || '')
				const keyword = String(this.searchKeyword || '').trim()
				if (!raw || !keyword) return [{ text: raw, hit: false }]
				const lower = raw.toLowerCase()
				const key = keyword.toLowerCase()
				const segments = []
				let last = 0
				let idx = lower.indexOf(key)
				while (idx !== -1) {
					if (idx > last) segments.push({ text: raw.slice(last, idx), hit: false })
					segments.push({ text: raw.slice(idx, idx + key.length), hit: true })
					last = idx + key.length
					idx = lower.indexOf(key, last)
				}
				if (last < raw.length) segments.push({ text: raw.slice(last), hit: false })
				return segments
			},
			// 点击搜索结果：退出搜索态并定位到对应气泡（消息需已加载进内存）
			locateMessage(item) {
				if (!this.messages.includes(item)) {
					uni.showToast({
						title: '该记录未加载，退出搜索后向上滑动可查看更早消息',
						icon: 'none'
					})
					return
				}
				this.searchMode = false
				this.searchFocused = false
				this.searchKeyword = ''
				this.searchResults = []
				if (typeof uni.hideKeyboard === 'function') uni.hideKeyboard()
				this.scrollToBottom('msg-' + item.id)
			},
			onHistory() {
				this.enterHistory()
			},
			// 历史浏览：顶栏换标题栏，消息区换成后端落库的完整聊天记录（复用消息气泡渲染）
			async enterHistory() {
				this.historyMode = true
				// 快照进入前的消息列表，退出时恢复
				this._messagesBackup = this.messages
				this.historyLoading = true
				try {
					const list = await getAiMessages({
						characterId: this.characterId
					})
					const items = (list || []).map(m => this.backendToItem(m)).filter(Boolean)
					if (items.length) {
						this.messages = items
						this.ensureSystemMessage()
						this.$nextTick(() => this.scrollToBottom())
					}
				} catch (e) {
					console.warn('[ai-chat] 聊天记录加载失败', e && (e.message || e))
					uni.showToast({
						title: '聊天记录加载失败',
						icon: 'none'
					})
				} finally {
					this.historyLoading = false
				}
			},
			exitHistory() {
				this.historyMode = false
				this.historyLoading = false
				// 恢复进入前的消息列表（可能含未落库的本地/ZIM 消息）
				if (this._messagesBackup) {
					this.messages = this._messagesBackup
					this._messagesBackup = null
					this.$nextTick(() => this.scrollToBottom())
				}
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

	/* 心形用 mask 着色：默认空心白色(/static/icon/ai-talk-like.svg)，点赞后实心红(/static/icon/ai-talk-like-active.svg) */
	.nav-heart {
		width: 38rpx;
		height: 32rpx;
		background-color: #ffffff;
		-webkit-mask: url('/static/icon/ai-talk-like.svg') no-repeat center / contain;
		mask: url('/static/icon/ai-talk-like.svg') no-repeat center / contain;
	}

	.nav-heart.liked {
		background-color: #f84848;
		-webkit-mask: url('/static/icon/ai-talk-like-active.svg') no-repeat center / contain;
		mask: url('/static/icon/ai-talk-like-active.svg') no-repeat center / contain;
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

	/* ---------- 消息 ---------- */
	.chat-area {
		position: absolute;
		left: 0;
		right: 0;
		/* 顶到导航栏与 AI 水印下方，消息可滚动到页面顶部 */
		top: calc(var(--status-bar-height, 0px) + 140rpx);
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
		border: 4rpx solid rgba(255, 255, 255, 0.25);
		border-top-color: rgba(255, 255, 255, 0.9);
		border-radius: 50%;
		animation: load-ring-spin 0.8s linear infinite;
	}

	@keyframes load-ring-spin {
		to {
			transform: rotate(360deg);
		}
	}

	.load-txt {
		font-size: 22rpx;
		color: rgba(255, 255, 255, 0.55);
	}

	.load-done {
		font-size: 22rpx;
		color: rgba(255, 255, 255, 0.4);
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

	/* 系统提示消息：居中展示，非双方发送的气泡样式 */
	.msg.system {
		justify-content: center;
		margin: 6rpx 0 30rpx;
	}

	.sys-text {
		max-width: 86%;
		text-align: center;
		font-size: 22rpx;
		line-height: 1.8;
		color: rgba(255, 255, 255, 0.55);
		white-space: pre-line;
		word-break: break-all;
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

	/* 语音消息气泡 */
	.voice-wrap {
		max-width: 78%;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 8rpx;
	}

	.msg.user .voice-wrap {
		align-items: flex-end;
	}

	.voice-bubble {
		display: flex;
		align-items: center;
		gap: 14rpx;
		min-width: 160rpx;
	}

	.voice-bubble.ai {
		border-top-left-radius: 6rpx;
	}

	.voice-bubble.user {
		border-top-right-radius: 6rpx;
	}

	.voice-ico {
		width: 36rpx;
		height: 36rpx;
	}

	.voice-dur {
		font-size: 24rpx;
	}

	.voice-caption {
		max-width: 100%;
		font-size: 22rpx;
		line-height: 1.6;
		color: rgba(255, 255, 255, 0.6);
		padding: 0 8rpx;
		word-break: break-all;
	}

	.bubble.ai {
		color: #1f1f1f;
		background: rgba(255, 255, 255, 0.92);
		border: 1rpx solid rgba(0, 0, 0, 0.05);
		border-top-left-radius: 6rpx;
	}

	/* AI 回复中括号内的动作/表情描述：淡黑色弱化展示 */
	.bubble-action {
		color: rgba(0, 0, 0, 0.45);
	}

	.bubble.user {
		color: #ffffff;
		background: #333333;
		border: 1rpx solid rgba(255, 255, 255, 0.08);
		border-top-right-radius: 6rpx;
	}

	/* 浅色 AI 气泡上的语音图标反色为深色，保证可见 */
	.voice-bubble.ai .voice-ico {
		filter: brightness(0);
	}

	.typing-bubble {
		display: flex;
		align-items: center;
		padding: 24rpx 28rpx;
		border-radius: 22rpx;
		border-top-left-radius: 6rpx;
		background: rgba(255, 255, 255, 0.92);
		border: 1rpx solid rgba(0, 0, 0, 0.05);
	}

	.typing-dot {
		width: 10rpx;
		height: 10rpx;
		margin-right: 10rpx;
		border-radius: 50%;
		background: rgba(0, 0, 0, 0.4);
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
				rgba(0, 0, 0, 0.2) 12%,
				rgba(0, 0, 0, 0.3) 30%,
				rgba(5, 5, 7, 0.42) 42%,
				rgba(5, 5, 7, 0.52) 55%,
				rgba(5, 5, 7, 0.62) 70%,
				rgba(5, 5, 7, 0.72) 100%);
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

	/* ---------- 聊天记录搜索（搜索态顶栏 + 结果列表） ---------- */
	.search-field {
		flex: 1;
		min-width: 0;
		height: 68rpx;
		margin-left: 8rpx;
		padding: 0 20rpx;
		display: flex;
		align-items: center;
		border-radius: 999rpx;
		background: rgba(255, 255, 255, 0.14);
		border: 1rpx solid rgba(255, 255, 255, 0.2);
	}

	.search-ico {
		flex-shrink: 0;
		width: 30rpx;
		height: 30rpx;
		margin-right: 12rpx;
		opacity: 0.7;
	}

	.search-field-input {
		flex: 1;
		min-width: 0;
		height: 68rpx;
		font-size: 25rpx;
		color: #ffffff;
		background-color: transparent;
	}

	.search-clear {
		flex-shrink: 0;
		width: 40rpx;
		height: 40rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.search-clear-txt {
		font-size: 24rpx;
		line-height: 1;
		color: rgba(255, 255, 255, 0.6);
	}

	.search-go {
		flex-shrink: 0;
		margin-left: 16rpx;
		font-size: 26rpx;
		font-weight: 600;
		color: #ffffff;
	}

	/* 历史态顶栏标题 */
	.history-title-wrap {
		flex: 1;
		min-width: 0;
		display: flex;
		justify-content: center;
	}

	.history-title {
		font-size: 28rpx;
		font-weight: 600;
		color: #ffffff;
	}

	/* 与左侧返回按钮等宽的占位，保证标题居中 */
	.history-nav-space {
		flex-shrink: 0;
		width: 56rpx;
	}

	/* 搜索态空提示 */
	.search-empty-inline {
		padding: 80rpx 0;
		display: flex;
		justify-content: center;
	}

	.search-empty-txt {
		font-size: 24rpx;
		color: rgba(255, 255, 255, 0.5);
	}

	/* 结果列表项 */
	.search-item {
		margin-top: 18rpx;
		padding: 18rpx 22rpx;
		border-radius: 18rpx;
		background: rgba(255, 255, 255, 0.08);
		border: 1rpx solid rgba(255, 255, 255, 0.1);
	}

	.search-item-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.search-item-role {
		font-size: 22rpx;
		font-weight: 600;
		color: rgba(255, 255, 255, 0.9);
	}

	.search-item-time {
		font-size: 20rpx;
		color: rgba(255, 255, 255, 0.45);
	}

	.search-item-text {
		display: block;
		margin-top: 8rpx;
		font-size: 24rpx;
		line-height: 1.6;
		color: rgba(255, 255, 255, 0.75);
		word-break: break-all;
	}

	/* 关键词命中高亮 */
	.search-hit {
		color: #ffd66b;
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

<style scoped>
.profile-theme-canvas {
	position: fixed;
	left: -1000px;
	top: -1000px;
}

.profile-setting-mask {
	position: fixed;
	left: 0;
	right: 0;
	top: 0;
	bottom: 0;
	z-index: 100;
	background: rgba(2, 5, 10, 0.72);
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 0 30rpx;
	box-sizing: border-box;
}
.profile-setting-modal {
	position: relative;
	width: 660rpx;
	max-height: 82vh;
	border-radius: 30rpx;
	overflow: hidden;
	border: 2rpx solid rgba(200, 222, 255, 0.38);
	box-shadow: 0 0 36rpx rgba(120, 160, 230, 0.28), 0 24rpx 80rpx rgba(0, 0, 0, 0.5);
}
.profile-setting-header {
	display: block;
	width: 660rpx;
	height: 150rpx;
}
.profile-setting-tint {
	position: absolute;
	left: 0;
	right: 0;
	top: 0;
	height: 150rpx;
	z-index: 1;
}
.profile-setting-fade {
	position: absolute;
	left: 0;
	right: 0;
	top: 60rpx;
	height: 90rpx;
	z-index: 2;
}
.profile-setting-close {
	position: absolute;
	right: 22rpx;
	top: 22rpx;
	width: 52rpx;
	height: 52rpx;
	border-radius: 26rpx;
	background: rgba(255, 255, 255, 0.1);
	display: flex;
	align-items: center;
	justify-content: center;
	z-index: 3;
}
.profile-setting-close-text {
	font-size: 36rpx;
	line-height: 36rpx;
	color: rgba(255, 255, 255, 0.85);
}
.profile-setting-body {
	position: relative;
	z-index: 3;
	max-height: 56vh;
	padding: 14rpx 40rpx 36rpx;
	overflow-y: auto;
	-webkit-overflow-scrolling: touch;
}
.profile-setting-body::-webkit-scrollbar { display: none; width: 0; height: 0; }
.profile-setting-text {
	font-size: 26rpx;
	line-height: 48rpx;
	letter-spacing: 1rpx;
	color: rgba(255, 255, 255, 0.9);
	white-space: pre-wrap;
}
</style>
