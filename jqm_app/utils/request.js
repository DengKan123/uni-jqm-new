/**
 * 公共请求封装：登录页、个人中心等共用
 * 自动携带登录 token（完整 "Bearer xxx" 格式）
 */
import {
	useUserStore
} from '@/store/user.js'

// 接口域名：从环境变量读取(.env.development / .env.production)，全局唯一配置点
export const BASE_URL = process.env.VITE_API_BASE_URL || 'http://localhost:6600'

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
