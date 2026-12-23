/**
 * IM 供应商实现：即构 ZIM
 *
 * 实现 common/im/index.js 约定的抽象方法集，内部委托 common/zim.js（SDK 平台适配层）。
 * ZIM 特有的细节（AppID、token 获取、会话枚举值、重连策略）全部收敛在
 * providers/zim.js 与 common/zim.js，不向业务层外泄。
 *
 * 新增其他供应商（如融云、腾讯 IM）时：
 * 1. 在本目录新增 xxx.js，导出与下表相同签名的抽象方法集（语义见 index.js 注释）；
 * 2. 在 index.js 的 PROVIDERS 注册 xxx，并把 ACTIVE_PROVIDER 改为 'xxx'。
 *    业务代码无需任何改动。
 */

// ---------------- 会话类型 ----------------

/** 会话类型抽象：PEER 单聊 / ROOM 房间 / GROUP 群聊（实现层映射到供应商自身枚举） */
export { ZIM_CONV as IM_CONV } from '@/common/zim.js'

// ---------------- 消息与状态订阅 ----------------

/** 订阅连接状态变更：回调收到 'idle' | 'connecting' | 'connected' | 'reconnecting' | 'local' */
export {
	getZimStatus as getImStatus,
	onZimStatus as onImStatus,
	onZimMessage as onImMessage,
	onZimUserStatus as onImUserStatus
} from '@/common/zim.js'

// ---------------- 身份与登录 ----------------

/**
 * 当前 IM 用户身份：{ userID, userName, userAvatarUrl }。
 * userID 为业务用户 ID（服务端按此定向推送），游客时由实现自行兜底。
 */
export {
	getZimUser as getImUser,
	setZimUser as setImUser,
	updateZimProfile as updateImProfile,
	ensureZimLogin as ensureImLogin,
	ensureZimLoginAs as ensureImLoginAs,
	logoutZim as logoutIm
} from '@/common/zim.js'

// ---------------- 会话与消息 ----------------

/**
 * 发送文本消息（复杂结构由业务层 JSON 序列化后发送）。
 * queryImHistory 按时间正序返回；beforeLocalMessageID 传最早一条已加载消息 ID 时向上翻页。
 * deleteImAllMessage 清空本地+服务端消息；markImRead 发送已读回执，不支持时静默跳过。
 */
export {
	sendZimText as sendImText,
	queryZimHistory as queryImHistory,
	deleteZimAllMessage as deleteImAllMessage,
	markZimRead as markImRead
} from '@/common/zim.js'

// ---------------- 房间 ----------------

/** 进入直播间房间（不存在则创建）；离开页面时必须 leaveImRoom */
export {
	enterZimRoom as enterImRoom,
	leaveZimRoom as leaveImRoom
} from '@/common/zim.js'

// ---------------- 用户在线状态 ----------------

/** 查询指定用户在线状态，返回 { userID: 是否在线 }；失败返回空对象 */
export {
	queryZimUsersStatus as queryImUsersStatus,
	subscribeZimUsersStatus as subscribeImUsersStatus
} from '@/common/zim.js'
