/**
 * 全局消息中心：ZIM 新消息的统一监听、未读状态维护与页面刷新广播。
 *
 * 职责：
 * - 全局注册一条 ZIM 消息监听（幂等），任何单聊新消息到达后广播 msg-center-update 事件；
 *   消息列表页等订阅该事件实现实时刷新，无需手动下拉/重进页面；
 * - 按会话维度维护聊天未读计数（storage 持久化），供消息列表会话红点与首页消息图标红点判断；
 *   系统/互动等机器人会话不计入聊天未读，其未读由各自入口摘要承载。
 */
import { onImMessage, IM_CONV } from '@/common/im/index.js'

/** 机器人会话统一以 @ 开头（系统/互动/AI 机器人），不计入聊天未读 */
const BOT_CONV_PREFIX = '@'

/** 系统通知机器人（后端 SystemNotifyService 统一发送方） */
const SYSTEM_BOT_ID = '@RBT#system'
/** 互动通知机器人（后端 InteractionNotifyService 统一发送方） */
const INTERACTION_BOT_ID = '@RBT#interaction'

/** 系统通知入口摘要 storage key（与 system.vue 一致） */
const SYSTEM_ENTRY_KEY = 'system_entry'
/** 互动消息入口摘要 storage key（与 interact.vue 一致） */
const INTERACT_ENTRY_KEY = 'interact_entry'

/** 会话未读计数 storage key（{ 会话ID: 未读数 }） */
const CONV_UNREAD_KEY = 'msg_center_conv_unread'

let inited = false

function getConvUnreadMap() {
	try {
		const map = uni.getStorageSync(CONV_UNREAD_KEY)
		return (map && typeof map === 'object' && !Array.isArray(map)) ? map : {}
	} catch (e) {
		return {}
	}
}

function saveConvUnreadMap(map) {
	try {
		uni.setStorageSync(CONV_UNREAD_KEY, map)
	} catch (e) {}
}

/** 新增指定会话的未读数 */
export function addConvUnread(convId, n) {
	if (!convId) return
	const map = getConvUnreadMap()
	const key = String(convId)
	map[key] = (Number(map[key]) || 0) + (Number(n) || 1)
	saveConvUnreadMap(map)
}

/** 获取指定会话的未读数 */
export function getConvUnread(convId) {
	if (!convId) return 0
	return Number(getConvUnreadMap()[String(convId)]) || 0
}

/** 清空指定会话未读数（进入会话即视为已读） */
export function clearConvUnread(convId) {
	if (!convId) return
	const map = getConvUnreadMap()
	delete map[String(convId)]
	saveConvUnreadMap(map)
}

/** 清空全部聊天未读（进入消息列表即视为已查看） */
export function clearChatUnread() {
	saveConvUnreadMap({})
}

/** 聊天总未读数 */
function getTotalChatUnread() {
	const map = getConvUnreadMap()
	return Object.keys(map).reduce((sum, key) => sum + (Number(map[key]) || 0), 0)
}

/** 是否存在任意未读消息（聊天未读 + 互动入口未读 + 系统入口未读） */
export function hasAnyUnread() {
	let interact = 0
	let system = 0
	try {
		interact = Number((uni.getStorageSync('interact_entry') || {}).unread) || 0
		system = Number((uni.getStorageSync('system_entry') || {}).unread) || 0
	} catch (e) {}
	return getTotalChatUnread() > 0 || interact > 0 || system > 0
}

/** 解析机器人通知 JSON payload（与 system.vue/interact.vue 的解析规则一致） */
function parseBotPayload(msg, expectType) {
	let content = msg && (msg.message || msg.payload)
	if (typeof content !== 'string' || !content) return null
	try {
		const data = JSON.parse(content)
		return (data && data.type === expectType) ? data : null
	} catch (e) {
		return null
	}
}

/** 收到机器人通知时递增入口摘要未读数（用户未打开系统/互动消息页时也能亮角标） */
function bumpBotEntry(entryKey, sub) {
	try {
		const entry = uni.getStorageSync(entryKey) || {}
		uni.setStorageSync(entryKey, {
			unread: (Number(entry.unread) || 0) + 1,
			sub: sub || entry.sub || '',
			ts: Date.now()
		})
	} catch (e) {}
}

/** 系统通知摘要文案：标题即通知主题 */
function systemEntrySub(data) {
	return data.title || '收到新的系统消息'
}

/** 互动通知摘要文案（与 interact.vue 的 descText 规则一致） */
function interactEntrySub(data) {
	const title = data.postTitle ? `「${data.postTitle}」` : ''
	if (data.category === 'like') return `赞了你发布的动态${title}`
	if (data.category === 'collect') return `收藏了你发布的动态${title}`
	if (data.category === 'comment') return '评论了你的动态'
	if (data.category === 'follow') return '关注了你'
	return '与你互动'
}

/**
 * 初始化全局监听（幂等）。新消息到达后广播 msg-center-update，
 * 延迟到本轮事件处理完（互动/系统页的监听会同步更新入口摘要存储）再广播，保证订阅方读到最新状态。
 */
export function initMessageCenter() {
	if (inited) return
	inited = true
	onImMessage(msg => {
		if (!msg || msg.conversationType !== IM_CONV.PEER) return
		const convId = typeof msg.conversationID === 'string' ? msg.conversationID : ''
		if (!convId.startsWith(BOT_CONV_PREFIX)) {
			addConvUnread(convId, 1)
		} else if (convId === SYSTEM_BOT_ID) {
			// 系统通知：无论是否打开过系统消息页，都实时维护入口未读摘要
			const data = parseBotPayload(msg, 'system')
			if (data) bumpBotEntry(SYSTEM_ENTRY_KEY, systemEntrySub(data))
		} else if (convId === INTERACTION_BOT_ID) {
			// 互动通知：同上维护互动入口未读摘要
			const data = parseBotPayload(msg, 'interaction')
			if (data) bumpBotEntry(INTERACT_ENTRY_KEY, interactEntrySub(data))
		}
		setTimeout(() => {
			uni.$emit('msg-center-update')
		}, 0)
	})
}
