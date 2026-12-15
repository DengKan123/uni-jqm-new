/**
 * 公共请求封装：登录页、个人中心等共用
 * 自动携带登录 token（完整 "Bearer xxx" 格式）
 */
import {
	useUserStore
} from '@/store/user.js'

// 接口域名：从 config/env.js 读取(按编译环境 development/production 切换)，全局唯一配置点
import {
	BASE_URL
} from '@/config/env.js'

export {
	BASE_URL
}

/** 登录过期提示文案 */
export const LOGIN_EXPIRED_MESSAGE = '登陆过期啦~请重新登录！'

// 防止并发请求同时触发多次跳转
let redirectingLogin = false

/**
 * 401 统一处理：清除登录信息，提示登录过期并跳转登录页（各请求封装共用）
 */
export function handleUnauthorized() {
	const userStore = useUserStore()
	userStore.clearUser()
	if (redirectingLogin) return
	redirectingLogin = true
	uni.showToast({
		title: LOGIN_EXPIRED_MESSAGE,
		icon: 'none',
		duration: 1800
	})
	setTimeout(() => {
		redirectingLogin = false
		uni.reLaunch({
			url: '/pages/login/login'
		})
	}, 300)
}

export function request(options) {
	const userStore = useUserStore()
	return new Promise((resolve, reject) => {
		uni.request({
			url: BASE_URL + options.url,
			method: options.method || 'POST',
			header: {
				'Content-Type': 'application/json',
				// token 已是完整 "Bearer xxx" 格式，未登录时不携带
				...(userStore.token ? {
					Authorization: userStore.token
				} : {})
			},
			data: options.data || {},
			success: (res) => {
				const body = res.data || {}
				// 登录过期：清除登录信息并跳登录页，提示固定文案
				if (res.statusCode === 401) {
					handleUnauthorized()
					reject(new Error(LOGIN_EXPIRED_MESSAGE))
					return
				}
				if (res.statusCode === 200 && body.success) {
					resolve(body.data)
				} else {
					uni.showToast({
						title: body.message || '请求失败，请稍后再试',
						icon: 'none',
						duration: 1800
					})
					reject(body)
				}
			},
			fail: (err) => {
				uni.showToast({
					title: '网络异常，请稍后再试',
					icon: 'none',
					duration: 1800
				})
				reject(err)
			}
		})
	})
}
