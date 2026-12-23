/**
 * 即构 ZIM（即时通讯）客户端封装
 *
 * 统一使用 HBuilderX / DCloud 插件市场的 UTS 插件：
 *   uni_modules/zego-zim-uts
 * 覆盖 App（Android / iOS / HarmonyOS）与 H5（插件内部走 zego-zim-web）。
 *
 * 页面只依赖本文件导出的方法，不直接接触 SDK。
 */
import {
	getZimToken
} from '@/api/zegoApi.js'

// #ifdef APP-PLUS || APP-HARMONY || H5 || MP-WEIXIN
import {
	ZIM as UTS_ZIM
} from '@/uni_modules/zego-zim-uts'
// #endif

export const ZIM_CONV = {
	PEER: 0,
	ROOM: 1,
	GROUP: 2
}

// 与现有 RTC 数字人共用同一个 ZEGO AppID（需在即构控制台开通即时通讯）
export const ZIM_APP_ID = 1858989743

// 联调应急：填入控制台临时 token 可跳过 token 接口（留空则走后端）
const TOKEN_OVERRIDE = ''

/* ---------------- 平台适配层 ---------------- */

// #ifdef APP-PLUS || APP-HARMONY || H5 || MP-WEIXIN
const utsAdapter = {
	create(appID) {
		return UTS_ZIM.create({
			appID,
			appSign: ''
		})
	},
	login(instance, userID, userName, token, userAvatarUrl) {
		return instance.login(userID, {
			token,
			userName,
			userAvatarUrl: userAvatarUrl || '',
			customStatus: '',
			isOfflineLogin: false
		})
	},
	bindEvents(instance, handlers) {
		instance.onConnectionStateChanged(data => {
			handlers.onState(data || {})
		})
		instance.onPeerMessageReceived(data => {
			handlers.onMessage((data && data.messageList) || [], (data && data.fromConversationID) || '', ZIM_CONV.PEER)
		})
		instance.onRoomMessageReceived(data => {
			handlers.onMessage((data && data.messageList) || [], (data && data.fromConversationID) || '', ZIM_CONV.ROOM)
		})
		instance.onTokenWillExpire(() => {
			handlers.onTokenExpire()
		})
		// 用户在线状态实时变更（SDK 版本不支持该事件时静默跳过）
		if (typeof instance.onUserStatusUpdated === 'function') {
			instance.onUserStatusUpdated(data => {
				handlers.onUserStatus((data && data.userStatusList) || [])
			})
		}
	},
	send(instance, text, conversationID, conversationType) {
		return instance.sendMessage({
			type: 1,
			message: text
		}, conversationID, conversationType, {
			priority: 1
		})
	},
	history(instance, conversationID, conversationType, count, nextMessage) {
		const config = {
			count,
			reverse: true
		}
		// 传入最早一条已加载消息的 localMessageID，向上翻页查询更早的历史
		if (nextMessage) config.nextMessage = nextMessage
		return instance.queryHistoryMessage(conversationID, conversationType, config)
	},
	deleteAllMessage(instance, conversationID, conversationType) {
		// 同时删除本地与云端的服务端消息，保证清空后重新拉取历史不再返回旧记录
		return instance.deleteAllMessage(conversationID, conversationType, {
			isAlsoDeleteServerMessage: true
		})
	},
	async enterRoom(instance, roomID) {
		try {
			await instance.enterRoom({
				roomID,
				roomName: roomID
			})
		} catch (e) {
			await instance.joinRoom(roomID)
		}
	},
	leaveRoom(instance, roomID) {
		return instance.leaveRoom(roomID)
	},
	renewToken(instance, token) {
		return instance.renewToken(token)
	},
	destroy(instance) {
		instance.destroy()
	}
}
// #endif

function getAdapter() {
	let adapter = null
	// #ifdef APP-PLUS || APP-HARMONY || H5 || MP-WEIXIN
	adapter = utsAdapter
	// #endif
	return adapter
}

/* ---------------- 单例状态 ---------------- */

let zim = null
let adapter = null
let loginTask = null
let me = null
let status = 'idle'
let eventsBound = false
let loginVersion = 0
const messageHandlers = new Set()
const statusHandlers = new Set()
const userStatusHandlers = new Set()

/* ---------------- 连接可靠性保障 ---------------- */

/** 单次登录最大尝试次数(含首次)：网络闪断/被踢后自动重建会话 */
const LOGIN_MAX_ATTEMPTS = 3
/** 断线自动重连基础退避(毫秒)，按 2^n 指数增长 */
const RECONNECT_BASE_DELAY_MS = 2000
/** 断线自动重连最大间隔(毫秒) */
const RECONNECT_MAX_DELAY_MS = 30000
let reconnectTimer = null
let reconnectAttempts = 0
// 手动登出标记：logoutZim 置 true，主动登录时置 false，防止登出后仍被自动重连拉起
let manualLogout = true

function clearReconnectTimer() {
	if (reconnectTimer) {
		clearTimeout(reconnectTimer)
		reconnectTimer = null
	}
}

/**
 * 断线自动重连调度：非手动登出且身份仍在时，按指数退避触发重新登录。
 * ensureZimLogin 幂等，已连接时直接返回，重复调度无副作用。
 */
function scheduleReconnect(immediate) {
	if (manualLogout || !me || status === 'connected') return
	if (reconnectTimer) return
	const delay = immediate ? 0 : Math.min(
		RECONNECT_BASE_DELAY_MS * Math.pow(2, reconnectAttempts),
		RECONNECT_MAX_DELAY_MS
	)
	reconnectAttempts++
	reconnectTimer = setTimeout(() => {
		reconnectTimer = null
		if (manualLogout || !me) return
		ensureZimLogin().catch(() => {})
	}, delay)
}

// APP 回前台时连接常已被系统断开：立即重连(重置退避次数)
if (typeof uni.onAppShow === 'function') {
	uni.onAppShow(() => {
		if (manualLogout || !me || status === 'connected') return
		reconnectAttempts = 0
		clearReconnectTimer()
		ensureZimLogin().catch(() => {})
	})
}

function setStatus(next) {
	if (status === next) return
	status = next
	statusHandlers.forEach(fn => {
		try {
			fn(status)
		} catch (e) {}
	})
}

export function getZimStatus() {
	return status
}

export function onZimStatus(fn) {
	statusHandlers.add(fn)
	try {
		fn(status)
	} catch (e) {}
	return () => statusHandlers.delete(fn)
}

export function onZimMessage(fn) {
	messageHandlers.add(fn)
	return () => messageHandlers.delete(fn)
}

export function onZimUserStatus(fn) {
	userStatusHandlers.add(fn)
	return () => userStatusHandlers.delete(fn)
}

/** 当前用户：登录后请把真实 userId 写入 storage 的 zim_user */
export function getZimUser() {
	let user = null
	try {
		user = uni.getStorageSync('zim_user')
	} catch (e) {}
	if (!user || !user.userID) {
		user = {
			userID: 'guest_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
			userName: '我',
			userAvatarUrl: ''
		}
		try {
			uni.setStorageSync('zim_user', user)
		} catch (e) {}
	}
	return user
}

/** 允许业务层在登录成功后设置真实身份 */
export function setZimUser(userID, userName, userAvatarUrl) {
	const user = {
		userID: String(userID),
		userName: userName || '我',
		userAvatarUrl: userAvatarUrl || ''
	}
	try {
		uni.setStorageSync('zim_user', user)
	} catch (e) {}
	return user
}

/**
 * 个人中心修改资料后同步 ZIM 身份；已登录时直接更新 SDK，未登录时写入本地供下次登录使用。
 */
export async function updateZimProfile(userName, userAvatarUrl) {
	const current = getZimUser()
	const next = {
		...current,
		userName: userName || current.userName || '我',
		userAvatarUrl: userAvatarUrl || current.userAvatarUrl || ''
	}
	try {
		uni.setStorageSync('zim_user', next)
	} catch (e) {}
	if (zim) {
		try {
			if (userName && typeof zim.updateUserName === 'function') await zim.updateUserName(next.userName)
		} catch (e) {
			console.warn('[zim] update userName failed', e)
		}
		try {
			if (userAvatarUrl && typeof zim.updateUserAvatarUrl === 'function') await zim.updateUserAvatarUrl(next.userAvatarUrl)
		} catch (e) {
			console.warn('[zim] update avatar failed', e)
		}
	}
	return next
}

function pickToken(res) {
	if (!res) return ''
	if (typeof res === 'string') return res
	if (res.token) return res.token
	if (res.Token) return res.Token
	if (res.data) {
		if (typeof res.data === 'string') return res.data
		if (res.data.token) return res.data.token
	}
	return ''
}

function bindEvents(instance) {
	if (eventsBound) return
	eventsBound = true
	adapter.bindEvents(instance, {
		onState(data) {
			const state = data && data.state
			if (state === 2) {
				// 连接恢复：重置重连退避计数
				reconnectAttempts = 0
				clearReconnectTimer()
				setStatus('connected')
			} else if (state === 1) {
				setStatus('connecting')
			} else if (state === 3) {
				// SDK 内部重连中：挂兜底定时器，长时间未恢复则强制重新登录
				setStatus('reconnecting')
				scheduleReconnect(false)
			} else {
				// 断开/被踢：SDK 不会自行恢复的场景由自动重连接管
				setStatus('idle')
				scheduleReconnect(false)
			}
		},
		onMessage(messageList, conversationID, conversationType) {
			(messageList || []).forEach(raw => {
				const msg = Object.assign({}, raw, {
					conversationID,
					conversationType
				})
				messageHandlers.forEach(fn => {
					try {
						fn(msg)
					} catch (e) {}
				})
			})
		},
		onUserStatus(userStatusList) {
			userStatusHandlers.forEach(fn => {
				try {
					fn(userStatusList || [])
				} catch (e) {}
			})
		},
		onTokenExpire() {
			refreshToken()
		}
	})
}

async function refreshToken() {
	try {
		const user = getZimUser()
		const token = TOKEN_OVERRIDE || pickToken(await getZimToken(user.userID, user.userName))
		if (token && zim && adapter) adapter.renewToken(zim, token)
	} catch (e) {
		console.warn('[zim] renew token failed', e)
	}
}

/**
 * 登录（幂等）。失败会抛出异常，并把状态置为 local，页面据此走本地模式。
 */
export function ensureZimLogin() {
	const desiredUser = getZimUser()
	const desiredId = String(desiredUser.userID)
	// 当前 SDK 仍登录着上一个账号时，先销毁旧会话，避免把上一个用户的聊天历史带过来
	if (zim && me && String(me.userID) !== desiredId) {
		logoutZim()
	}
	if (status === 'connected' && zim) return Promise.resolve(me)
	if (loginTask) {
		if (me && String(me.userID) === desiredId) return loginTask
		logoutZim()
	}

	const version = ++loginVersion
	const task = (async () => {
		const currentAdapter = getAdapter()
		if (!currentAdapter) throw new Error('当前平台未安装 ZIM SDK')

		const currentUser = getZimUser()
		me = currentUser
		manualLogout = false
		setStatus('connecting')

		let lastErr = null
		for (let attempt = 1; attempt <= LOGIN_MAX_ATTEMPTS; attempt++) {
			try {
				let token = TOKEN_OVERRIDE
				if (!token) {
					const res = await getZimToken(currentUser.userID, currentUser.userName)
					// 登录期间切换了账号：旧登录结果作废，避免旧身份覆盖新会话
					if (version !== loginVersion) throw new Error('ZIM 登录身份已切换')
					token = pickToken(res)
				}
				if (!token) throw new Error('未获取到 ZIM token')

				let instance = zim
				if (!instance) {
					instance = currentAdapter.create(ZIM_APP_ID)
					if (!instance) throw new Error('ZIM 初始化失败（检查 AppID）')
					zim = instance
					adapter = currentAdapter
					eventsBound = false
					bindEvents(instance)
				}

				await currentAdapter.login(instance, currentUser.userID, currentUser.userName, token, currentUser.userAvatarUrl)
				if (version !== loginVersion) {
					try {
						currentAdapter.destroy(instance)
					} catch (e) {}
					zim = null
					throw new Error('ZIM 登录身份已切换')
				}
				adapter = currentAdapter
				reconnectAttempts = 0
				setStatus('connected')
				return currentUser
			} catch (e) {
				lastErr = e
				// 重试前销毁可能已处于异常状态的旧实例(挂机后连接被踢/断开)，下轮重建
				if (zim && currentAdapter) {
					try {
						currentAdapter.destroy(zim)
					} catch (e2) {}
					zim = null
					eventsBound = false
				}
				if (version !== loginVersion) throw lastErr
				if (attempt < LOGIN_MAX_ATTEMPTS) {
					await new Promise(resolve => setTimeout(resolve, 1000 * attempt))
				}
			}
		}
		throw lastErr
	})()
	loginTask = task
	task.then(() => {
		if (loginTask === task) loginTask = null
	}, err => {
		console.warn('[zim] login failed, fallback to local mode:', err && err.message)
		if (loginTask === task) loginTask = null
		if (version === loginVersion) {
			setStatus('local')
			// 登录失败不放弃：进入自动重连退避，恢复后聊天页通过状态监听自动刷新
			scheduleReconnect(false)
		}
	})
	return task
}

/** 进入直播间房间（不存在则创建） */
export async function enterZimRoom(roomID) {
	await ensureZimLogin()
	if (!zim || !adapter) throw new Error('ZIM 未登录')
	await adapter.enterRoom(zim, roomID)
	return roomID
}

/** 发送文本消息 */
export async function sendZimText(text, conversationID, conversationType) {
	await ensureZimLogin()
	if (!zim || !adapter) throw new Error('ZIM 未登录')
	return adapter.send(zim, text, conversationID, conversationType)
}

/** 拉取最近历史消息（按时间正序）；beforeLocalMessageID 传入最早一条已加载消息的 localMessageID 时向上翻页 */
export async function queryZimHistory(conversationID, conversationType, count, beforeLocalMessageID) {
	await ensureZimLogin()
	if (!zim || !adapter) throw new Error('ZIM 未登录')
	const res = await adapter.history(zim, conversationID, conversationType, count || 30, beforeLocalMessageID || '')
	const list = (res && res.messageList) || []
	return list.slice().sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0))
}

/** 退出房间（离开页面时调用） */
export function leaveZimRoom(roomID) {
	if (!zim || !adapter || status !== 'connected') return Promise.resolve()
	return Promise.resolve(adapter.leaveRoom(zim, roomID)).catch(() => {})
}

/** 退出登录 / 销毁实例 */
export function logoutZim() {
	loginVersion++
	// 手动登出后停止一切自动重连
	manualLogout = true
	clearReconnectTimer()
	reconnectAttempts = 0
	if (zim && adapter) {
		try {
			adapter.destroy(zim)
		} catch (e) {}
	}
	zim = null
	adapter = null
	loginTask = null
	me = null
	eventsBound = false
	setStatus('idle')
}

/**
 * 以指定身份登录（幂等）。
 * 当前身份与目标一致时直接走 ensureZimLogin；不一致时先销毁旧会话再以新身份登录。
 * 用于登录后把 ZIM 身份切换为真实用户ID，保证服务端能按 userId 定向推送。
 */
export async function ensureZimLoginAs(userID, userName, userAvatarUrl) {
	const target = String(userID)
	const current = getZimUser()
	const connectedAsTarget = status === 'connected' && zim && me
		&& String(me.userID) === target && current && String(current.userID) === target
	if (connectedAsTarget) {
		return me
	}
	// 同一账号正在登录（例如首页 onLoad + onShow 同时触发）时复用任务，避免反复销毁 SDK
	if (loginTask && me && String(me.userID) === target &&
		current && String(current.userID) === target) {
		return loginTask
	}
	if (status !== 'idle' || zim || loginTask) {
		logoutZim()
	}
	setZimUser(target, userName, userAvatarUrl)
	return ensureZimLogin()
}

/** 通知 IM 已读：对指定会话的消息发送已读回执。
 * SDK 未暴露该能力时静默跳过（本地已读时间戳兜底）。
 */
export async function markZimRead(conversationID, conversationType, messageIDs) {
	if (!zim || typeof zim.sendMessageReadReceipts !== 'function') return
	const ids = (messageIDs || []).map(String).filter(Boolean)
	if (!ids.length) return
	try {
		await zim.sendMessageReadReceipts(ids, conversationID, conversationType)
	} catch (e) {
		console.warn('[zim] send read receipts failed', e)
	}
}

/** 清空指定会话的全部消息（本地 + 云端）。
 * 未登录、SDK 未暴露该能力或删除失败时静默跳过，不阻塞业务流程。
 */
export async function deleteZimAllMessage(conversationID, conversationType) {
	if (!zim || !adapter || typeof zim.deleteAllMessage !== 'function') return
	try {
		await adapter.deleteAllMessage(zim, conversationID, conversationType)
	} catch (e) {
		console.warn('[zim] delete all message failed', e)
	}
}

/* ---------------- 用户在线状态 ---------------- */

// ZIMUserOnlineStatus：0 在线 / 1 离线 / 2 未登录 / 99 未知
const USER_STATUS_ONLINE = 0

/**
 * 查询指定用户的在线状态，返回 { userID: 是否在线 }。
 * SDK 未暴露该能力或查询失败时返回空对象（调用方保留服务端快照结果）。
 */
export async function queryZimUsersStatus(userIds) {
	await ensureZimLogin()
	if (!zim || typeof zim.queryUsersStatus !== 'function') return {}
	const ids = (userIds || []).map(String).filter(Boolean)
	if (!ids.length) return {}
	try {
		const res = await zim.queryUsersStatus(ids)
		const map = {}
		;((res && res.userStatusList) || []).forEach(item => {
			if (item && item.userID != null) {
				map[String(item.userID)] = item.onlineStatus === USER_STATUS_ONLINE
			}
		})
		return map
	} catch (e) {
		console.warn('[zim] query users status failed', e)
		return {}
	}
}

/**
 * 订阅指定用户的在线状态变更（订阅后由 onZimUserStatus 回调推送）。
 * 订阅时长 24 小时，SDK 未暴露该能力时静默跳过。
 */
export async function subscribeZimUsersStatus(userIds) {
	if (!zim || typeof zim.subscribeUsersStatus !== 'function') return
	const ids = (userIds || []).map(String).filter(Boolean)
	if (!ids.length) return
	try {
		await zim.subscribeUsersStatus(ids, { subscriptionDuration: 86400 })
	} catch (e) {
		console.warn('[zim] subscribe users status failed', e)
	}
}
