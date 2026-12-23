/**
 * IM 抽象层（业务统一入口）
 *
 * 业务页面只允许 import 本文件使用 IM 能力，禁止直接 import common/zim.js。
 * 这样后续更换 IM 供应商（融云/腾讯 IM 等）时，业务代码零改动。
 *
 * 抽象方法集契约（实现见 providers/zim.js）：
 * - 订阅：onImStatus(连接状态) / onImMessage(新消息) / onImUserStatus(用户在线状态)
 * - 状态：getImStatus() → 'idle' | 'connecting' | 'connected' | 'reconnecting' | 'local'
 * - 身份：getImUser / setImUser / updateImProfile
 * - 登录：ensureImLogin / ensureImLoginAs(指定身份幂等登录) / logoutIm
 * - 消息：sendImText / queryImHistory / deleteImAllMessage / markImRead
 * - 房间：enterImRoom / leaveImRoom
 * - 在线状态：queryImUsersStatus / subscribeImUsersStatus
 * - 会话类型：IM_CONV.PEER(单聊) / IM_CONV.ROOM(房间) / IM_CONV.GROUP(群聊)
 *
 * 切换供应商步骤：
 * 1. 在 providers/ 下新增 xxx.js，导出上述相同签名的抽象方法集；
 * 2. 在下方 PROVIDERS 注册，并把 ACTIVE_PROVIDER 改为 'xxx'。
 */
import * as zimProvider from './providers/zim.js'

/** 已接入的 IM 供应商实现 */
const PROVIDERS = {
	zim: zimProvider
}

/** 当前生效的 IM 供应商：更换供应商时只改这里 */
const ACTIVE_PROVIDER = 'zim'

const impl = PROVIDERS[ACTIVE_PROVIDER]
if (!impl) {
	throw new Error('IM 供应商未注册: ' + ACTIVE_PROVIDER)
}

export const IM_CONV = impl.IM_CONV

// ---------------- 消息与状态订阅 ----------------
export const getImStatus = impl.getImStatus
export const onImStatus = impl.onImStatus
export const onImMessage = impl.onImMessage
export const onImUserStatus = impl.onImUserStatus

// ---------------- 身份与登录 ----------------
export const getImUser = impl.getImUser
export const setImUser = impl.setImUser
export const updateImProfile = impl.updateImProfile
export const ensureImLogin = impl.ensureImLogin
export const ensureImLoginAs = impl.ensureImLoginAs
export const logoutIm = impl.logoutIm

// ---------------- 会话与消息 ----------------
export const sendImText = impl.sendImText
export const queryImHistory = impl.queryImHistory
export const deleteImAllMessage = impl.deleteImAllMessage
export const markImRead = impl.markImRead

// ---------------- 房间 ----------------
export const enterImRoom = impl.enterImRoom
export const leaveImRoom = impl.leaveImRoom

// ---------------- 用户在线状态 ----------------
export const queryImUsersStatus = impl.queryImUsersStatus
export const subscribeImUsersStatus = impl.subscribeImUsersStatus
