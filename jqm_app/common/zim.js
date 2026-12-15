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
	},
	send(instance, text, conversationID, conversationType) {
		return instance.sendMessage({
			type: 1,
			message: text
		}, conversationID, conversationType, {
			priority: 1
		})
	},
	history(instance, conversationID, conversationType, count) {
		return instance.queryHistoryMessage(conversationID, conversationType, {
			count,
			reverse: true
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
const messageHandlers = new Set()
const statusHandlers = new Set()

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
			if (state === 2) setStatus('connected')
			else if (state === 1) setStatus('connecting')
			else if (state === 3) setStatus('reconnecting')
			else setStatus('idle')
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
	if (status === 'connected' && zim) return Promise.resolve(me)
	if (loginTask) return loginTask

	loginTask = (async () => {
		adapter = getAdapter()
		if (!adapter) throw new Error('当前平台未安装 ZIM SDK')

		me = getZimUser()
		setStatus('connecting')

		let token = TOKEN_OVERRIDE
		if (!token) {
			const res = await getZimToken(me.userID, me.userName)
			token = pickToken(res)
		}
		if (!token) throw new Error('未获取到 ZIM token')

		if (!zim) {
			zim = adapter.create(ZIM_APP_ID)
			if (!zim) throw new Error('ZIM 初始化失败（检查 AppID）')
			bindEvents(zim)
		}

		await adapter.login(zim, me.userID, me.userName, token, me.userAvatarUrl)
		setStatus('connected')
		return me
	})()

	loginTask.catch(err => {
		console.warn('[zim] login failed, fallback to local mode:', err && err.message)
		setStatus('local')
		loginTask = null
	})

	return loginTask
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

/** 拉取最近历史消息（按时间正序） */
export async function queryZimHistory(conversationID, conversationType, count) {
	await ensureZimLogin()
	if (!zim || !adapter) throw new Error('ZIM 未登录')
	const res = await adapter.history(zim, conversationID, conversationType, count || 30)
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
	if (status === 'connected' && current && current.userID === target) {
		return me
	}
	if (status !== 'idle' || zim) {
		logoutZim()
	}
	setZimUser(target, userName, userAvatarUrl)
	return ensureZimLogin()
}

/**
 * 通知 IM 已读：对指定会话的消息发送已读回执。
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
