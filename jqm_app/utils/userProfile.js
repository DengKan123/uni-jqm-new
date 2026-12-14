import { request } from '@/utils/request.js'
import { useUserStore } from '@/store/user.js'

/**
 * 从后端刷新当前账号昵称/头像，避免 token 中的旧资料覆盖个人中心最新修改。
 */
export async function refreshUserProfile() {
	const store = useUserStore()
	if (!store.isLogin) return null
	try {
		const profile = await request({ url: '/user/user_profile/mine' })
		if (!profile) return null
		const current = store.userInfo || {}
		store.setUser({
			...current,
			nickname: profile.nickname || current.nickname || '',
			avatar: profile.avatar || current.avatar || '',
			username: profile.username || current.username || '',
			gender: profile.gender != null ? profile.gender : current.gender
		})
		return profile
	} catch (e) {
		return null
	}
}

/**
 * 查询当前用户主页统计数据(粉丝数/关注数/获赞数)。
 * GET /user/user_profile/stats，未登录直接返回 null。
 */
export async function fetchUserProfileStats() {
	const store = useUserStore()
	if (!store.isLogin) return null
	try {
		return await request({
			url: '/user/user_profile/stats',
			method: 'GET'
		})
	} catch (e) {
		return null
	}
}
