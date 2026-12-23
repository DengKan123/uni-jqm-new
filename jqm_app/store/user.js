import {
	defineStore
} from 'pinia'
import {
	setImUser,
	logoutIm
} from '@/common/im/index.js'

const TOKEN_KEY = 'token'
const USER_KEY = 'userInfo'

/**
 * 用户信息 store：登录成功后保存后端返回的 currentUser
 */
export const useUserStore = defineStore('user', {
	state: () => ({
		token: uni.getStorageSync(TOKEN_KEY) || '',
		userInfo: uni.getStorageSync(USER_KEY) || null
	}),
	getters: {
		isLogin: (state) => !!state.token
	},
	actions: {
		/**
		 * 保存用户信息（含 token），并同步持久化到本地存储
		 */
		setUser(userInfo) {
			if (!userInfo) return
			const previousId = this.userInfo && this.userInfo.id != null ? String(this.userInfo.id) : ''
			this.userInfo = userInfo
			if (userInfo.token) this.token = userInfo.token
			uni.setStorageSync(USER_KEY, userInfo)
			if (this.token) uni.setStorageSync(TOKEN_KEY, this.token)
			// ZIM 身份使用真实用户ID，服务端互动通知按 userId 定向推送
			if (userInfo.id != null) {
				// 切换登录账号时销毁上一个用户的即构会话，避免历史消息串线
				if (previousId && previousId !== String(userInfo.id)) {
					logoutIm()
				}
				setImUser(userInfo.id, userInfo.nickname, userInfo.avatar)
			}
		},
		clearUser() {
			this.token = ''
			this.userInfo = null
			uni.removeStorageSync(TOKEN_KEY)
			uni.removeStorageSync(USER_KEY)
			logoutIm()
			// 通知未成年人保护模式模块清空状态与心跳(见 common/minor-mode.js)
			uni.$emit('minor-mode-clear')
		}
	}
})
