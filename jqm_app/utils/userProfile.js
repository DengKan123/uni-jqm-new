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
