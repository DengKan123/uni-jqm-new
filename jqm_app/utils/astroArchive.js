import { listAstroArchives } from '@/api/community.js'
import { useUserStore } from '@/store/user.js'

/** 服务端档案条目 → 本地档案结构（星盘页/星座页使用同一份字段） */
export function archiveToLocal(item) {
	if (!item || item.id === undefined || item.id === null || !item.birthDate) return null
	return {
		id: String(item.id),
		name: item.name,
		gender: item.gender,
		relation: item.relation,
		birthDate: item.birthDate,
		birthTime: item.birthTime || '',
		city: item.birthCity || '',
		lat: item.birthLat === undefined || item.birthLat === null ? null : Number(item.birthLat),
		lng: item.birthLng === undefined || item.birthLng === null ? null : Number(item.birthLng),
		avatar: item.avatar || '',
		residenceCity: item.residenceCity || '',
		timezone: item.timezone || '',
		mbti: item.mbti || ''
	}
}

/** 服务端档案按 id 覆盖写入本地缓存，其余本地档案保留 */
export function syncProfilesToLocal(records) {
	let stored = []
	try {
		stored = uni.getStorageSync('rikalm_astro_profiles_v1') || []
	} catch (e) {}
	if (!Array.isArray(stored)) stored = []
	records.forEach(record => {
		const index = stored.findIndex(item => item && item.id === record.id)
		if (index !== -1) {
			stored.splice(index, 1, record)
		} else {
			stored.push(record)
		}
	})
	try {
		uni.setStorageSync('rikalm_astro_profiles_v1', stored)
	} catch (e) {}
}

/** 读取绑定的星盘档案：已登录优先服务端（同步一份到本机缓存），接口失败/未登录回退本机缓存 */
export async function loadAstroProfiles() {
	if (useUserStore().isLogin) {
		try {
			const list = await listAstroArchives()
			const records = (list || []).map(item => archiveToLocal(item)).filter(Boolean)
			if (records.length) {
				syncProfilesToLocal(records)
				return records
			}
		} catch (e) {
			// 接口失败已由 request 统一提示；回退本机缓存展示
		}
	}
	let stored = []
	try {
		stored = uni.getStorageSync('rikalm_astro_profiles_v1') || []
	} catch (e) {}
	if (!Array.isArray(stored)) stored = []
	return stored.filter(item => item && item.id && item.birthDate)
}
