/**
 * 未成年人保护模式：全局守卫/心跳/支付预检
 * - 登录后、APP 每次回到前台时调用 checkGuard()：未实名强制跳实名页、超时弹出锁定遮罩
 * - 模式生效期间每60秒心跳上报累计当日使用时长
 * - 支付前调用 assertPayAllowed() 预检，后端 /mall buy+subscribe 也会兜底拦截
 */
import {
	request
} from '@/utils/request.js'
import {
	useUserStore
} from '@/store/user.js'

const HEARTBEAT_INTERVAL_MS = 60000
const REAL_NAME_PAGE = '/pages/my/real-name'

let cachedStatus = null
let heartbeatTimer = null

export function getCachedStatus() {
	return cachedStatus
}

function applyStatus(status) {
	cachedStatus = status || null
	const enabled = !!(status && status.enabled)
	if (enabled && !heartbeatTimer) startHeartbeat()
	if (!enabled && heartbeatTimer) stopHeartbeat()
	if (status && status.exceeded) {
		uni.$emit('minor-mode-limit', status)
	}
}

/**
 * 拉取保护模式状态(同时维护心跳定时器与锁定事件)
 */
export function fetchStatus() {
	return request({
		url: '/user/minor_mode/status',
		method: 'POST'
	}).then(status => {
		applyStatus(status)
		return status
	})
}

export function startHeartbeat() {
	if (heartbeatTimer) return
	heartbeatTimer = setInterval(() => {
		request({
			url: '/user/minor_mode/heartbeat',
			method: 'POST'
		}).then(s => applyStatus(s)).catch(() => {})
	}, HEARTBEAT_INTERVAL_MS)
}

export function stopHeartbeat() {
	if (heartbeatTimer) {
		clearInterval(heartbeatTimer)
		heartbeatTimer = null
	}
}

/**
 * 全局守卫：已登录时拉取状态并维护心跳。
 * 登录不再强制实名(仅新用户注册后引导一次)，未实名只在支付前拦截(assertPayAllowed)。
 * 超时：由 applyStatus 发出 minor-mode-limit 事件(锁定遮罩组件监听)。
 */
export async function checkGuard() {
	const userStore = useUserStore()
	if (!userStore.isLogin) {
		stopHeartbeat()
		cachedStatus = null
		return null
	}
	try {
		return await fetchStatus()
	} catch (e) {
		return null
	}
}

/**
 * 支付前置校验：通过返回 true；被拦截时已完成提示/跳转。
 * 未实名是唯一强制实名点：弹窗引导去实名页(可返回)。
 */
export async function assertPayAllowed() {
	const userStore = useUserStore()
	if (!userStore.isLogin) return true
	let status = cachedStatus
	if (!status) {
		try {
			status = await fetchStatus()
		} catch (e) {
			return true
		}
	}
	if (!status) return true
	if (!status.realNameVerified) {
		uni.showModal({
			title: '需要实名认证',
			content: '根据相关要求，充值支付前需完成本人实名认证',
			confirmText: '去实名',
			success: (res) => {
				if (!res.confirm) return
				uni.navigateTo({
					url: REAL_NAME_PAGE
				})
			}
		})
		return false
	}
	if (status.exceeded) {
		uni.$emit('minor-mode-limit', status)
		return false
	}
	if (status.enabled) {
		uni.showToast({
			title: status.forced ? '暂不支持未成年人进行充值' : '未成年人保护模式期间不支持充值',
			icon: 'none'
		})
		return false
	}
	return true
}

// 退出登录时清空模式状态(由 store/user.js clearUser 触发)
uni.$on('minor-mode-clear', () => {
	stopHeartbeat()
	cachedStatus = null
})
