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

let redirectingLogin = false

export {
	BASE_URL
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
				if (res.statusCode === 401) {
					userStore.clearUser()
					const stack = typeof getCurrentPages === 'function' ? getCurrentPages() : []
					const current = stack.length ? '/' + stack[stack.length - 1].route : ''
					if (!redirectingLogin && current !== '/pages/login/login') {
						redirectingLogin = true
						uni.reLaunch({
							url: '/pages/login/login',
							complete: () => setTimeout(() => { redirectingLogin = false }, 1200)
						})
					}
					reject({ message: '登录已失效，请重新登录' })
					return
				}
				const body = res.data || {}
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
