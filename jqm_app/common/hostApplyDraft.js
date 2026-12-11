const KEY = 'host_apply_draft'

export const HOST_TAGS = ['智慧卡', '紫微', '星盘', '星座', '生辰', '合盘']
export const HOST_TAG_IMAGES = {
	'智慧卡': '/static/zb-about/service-card.png',
	'紫微': '/static/zb-about/service-ziwei.png',
	'星盘': '/static/zb-about/service-astro.png',
	'星座': '/static/zb-about/service-constellation.png',
	'生辰': '/static/zb-about/service-birth.png',
	'合盘': '/static/zb-about/service-synastry.png'
}
export const HOST_YEARS = ['1年以内', '1-3年', '3-5年', '5年以上']

export function emptyDraft() {
	return {
		name: '',
		avatar: '',
		intro: '',
		tags: [],
		realName: '',
		idCard: '',
		idCardFront: '',
		idCardBack: '',
		realnameAgreed: false,
		experienceYears: '1-3年',
		experienceDesc: '',
		qualifications: [],
		allowPublic: true,
		allowPrivate: true,
		agreementHost: false,
		agreementService: false,
		agreementLive: false
	}
}

export function fromHost(host = {}, accountNickname = '', accountAvatar = '') {
	const base = emptyDraft()
	return {
		...base,
		name: accountNickname || host.name || base.name,
		avatar: accountAvatar || host.avatar || base.avatar,
		intro: host.intro || host.bio || base.intro,
		tags: Array.isArray(host.tags) ? host.tags.slice(0, 6) : base.tags,
		realName: host.realName || base.realName,
		idCard: host.idCard || base.idCard,
		idCardFront: host.idCardFront || base.idCardFront,
		idCardBack: host.idCardBack || base.idCardBack,
		realnameAgreed: host.realnameStatus === 'approved' || host.realnameStatus === 'pending',
		experienceYears: host.experienceYears || base.experienceYears,
		experienceDesc: host.experienceDesc || base.experienceDesc,
		qualifications: Array.isArray(host.qualifications) ? host.qualifications.slice(0, 5) : base.qualifications,
		allowPublic: host.allowPublic !== false,
		allowPrivate: host.allowPrivate !== false,
		agreementHost: !!host.agreementHost,
		agreementService: !!host.agreementService,
		agreementLive: !!host.agreementLive
	}
}

export function loadDraft(host, accountNickname = '', accountAvatar = '') {
	try {
		const raw = uni.getStorageSync(KEY)
		if (raw) return { ...emptyDraft(), ...(typeof raw === 'string' ? JSON.parse(raw) : raw) }
	} catch (e) {}
	return fromHost(host, accountNickname, accountAvatar)
}

export function saveDraft(patch) {
	const next = { ...loadDraft(), ...(patch || {}) }
	uni.setStorageSync(KEY, JSON.stringify(next))
	return next
}

export function clearDraft() {
	uni.removeStorageSync(KEY)
}
