import {
	defineStore
} from 'pinia'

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
			this.userInfo = userInfo
			if (userInfo.token) this.token = userInfo.token
			uni.setStorageSync(USER_KEY, userInfo)
			if (this.token) uni.setStorageSync(TOKEN_KEY, this.token)
		},
		clearUser() {
			this.token = ''
			this.userInfo = null
			uni.removeStorageSync(TOKEN_KEY)
			uni.removeStorageSync(USER_KEY)
		}
	}
})
