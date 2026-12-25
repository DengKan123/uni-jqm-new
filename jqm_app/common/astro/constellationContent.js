import { computeChart, houseIdForLongitude } from '@/common/astro/chart.js'

const PERSONAL_KEYS = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn']
const DEFAULT_BIRTH_TIME = '12:00'
const DEFAULT_CITY = { name: '成都', lat: 30.5728, lng: 104.0668 }

function pad2(value) {
	return value < 10 ? '0' + value : String(value)
}

function todayText() {
	const now = new Date()
	return now.getFullYear() + '-' + pad2(now.getMonth() + 1) + '-' + pad2(now.getDate())
}

/** 清理模型偶尔输出的字面量 /n、\n 标记，以及 /n 后面误拼接的其他字段内容 */
export function cleanConstellationText(value) {
	if (typeof value !== 'string') return ''
	let text = value.trim().replace(/^[\\/]n+/i, '').trim()
	const sepIdx = text.search(/[\\/]n/i)
	if (sepIdx >= 0) text = text.slice(0, sepIdx).trim()
	if (text.endsWith('.')) text = text.slice(0, -1) + '。'
	return text
}

/**
 * 根据档案排盘并构建星座解读所需的星盘摘要 JSON（供资料保存后同步生成解读使用）。
 * 缺省出生时间按 12:00、缺省地点按成都估算。
 */
export function buildConstellationSummary(rawProfile) {
	if (!rawProfile || !rawProfile.birthDate) {
		throw new Error('出生日期不完整，无法生成星座解读')
	}
	const profile = JSON.parse(JSON.stringify(rawProfile))
	const birthTimeEstimated = !profile.birthTime
	if (birthTimeEstimated) profile.birthTime = DEFAULT_BIRTH_TIME
	const birthCityEstimated = !Number.isFinite(Number(profile.lat)) ||
		!Number.isFinite(Number(profile.lng))
	if (birthCityEstimated) {
		profile.lat = DEFAULT_CITY.lat
		profile.lng = DEFAULT_CITY.lng
	} else {
		profile.lat = Number(profile.lat)
		profile.lng = Number(profile.lng)
	}
	const chart = computeChart(profile)
	const toPlacementInput = (p) => p ? {
		key: p.key,
		name: p.name,
		signName: p.signName,
		element: p.element,
		degree: p.signDegreeText || p.degreeText,
		houseId: p.houseId || null,
		houseName: p.houseName || '',
		retrograde: !!p.retrograde
	} : null
	const placementByKey = (key) => chart.placements.find(item => item.key === key) || null

	// 与星座页一致的今日行运月亮（中午近似）
	let todayTransit = null
	try {
		const transit = computeChart(Object.assign({}, profile, {
			birthDate: todayText(),
			birthTime: '12:00'
		}))
		if (transit && transit.moon) {
			const houseId = houseIdForLongitude(chart, transit.moon.longitude)
			const house = chart.houses.find(item => item.id === houseId)
			todayTransit = {
				moonSignName: transit.moon.signName,
				moonElement: transit.moon.element,
				houseId,
				houseName: house ? house.name : ''
			}
		}
	} catch (e) {}

	const input = {
		person: {
			name: profile.name || '',
			gender: profile.gender || '',
			relation: profile.relation || '',
			birthDate: profile.birthDate,
			birthTime: profile.birthTime,
			birthTimeEstimated,
			birthCity: profile.city || '',
			cityEstimated: birthCityEstimated,
			mbti: profile.mbti || ''
		},
		today: todayText(),
		natal: {
			sun: toPlacementInput(chart.sun),
			moon: toPlacementInput(chart.moon),
			asc: toPlacementInput(chart.ascendant),
			mc: toPlacementInput(chart.midheaven),
			elementCounts: chart.elementCounts,
			placements: PERSONAL_KEYS.map(placementByKey).filter(Boolean).map(toPlacementInput),
			houses: (chart.houses || []).map(h => ({
				id: h.id,
				name: h.name,
				field: h.field,
				signName: h.signName
			})),
			aspects: (chart.aspects || []).slice(0, 12).map(a => ({
				p1: a.p1Name,
				p2: a.p2Name,
				aspect: a.name,
				orb: a.orbText
			}))
		},
		todayTransit
	}
	return JSON.stringify(input)
}

/** 把解读表中保存的 JSON 字符串映射为星座页面板使用的 aiReading 结构 */
export function parseConstellationContent(raw) {
	if (!raw) return null
	let parsed = raw
	if (typeof raw === 'string') {
		try {
			parsed = JSON.parse(raw)
		} catch (e) {
			return null
		}
	}
	if (!parsed || typeof parsed !== 'object') return null
	return {
		headline: cleanConstellationText(parsed.headline),
		heroSub: cleanConstellationText(parsed.heroSub),
		sunKeyword: cleanConstellationText(parsed.kwSun),
		moonKeyword: cleanConstellationText(parsed.kwMoon),
		mercuryKeyword: cleanConstellationText(parsed.kwMercury),
		venusKeyword: cleanConstellationText(parsed.kwVenus),
		marsKeyword: cleanConstellationText(parsed.kwMars),
		jupiterKeyword: cleanConstellationText(parsed.kwJupiter),
		firstImpression: cleanConstellationText(parsed.faceFirst),
		innerVoice: cleanConstellationText(parsed.faceInner),
		hiddenSkill: cleanConstellationText(parsed.faceSkill),
		lovedMoment: cleanConstellationText(parsed.faceLoved),
		meetingSecret: cleanConstellationText(parsed.secretMeet),
		loveSecret: cleanConstellationText(parsed.secretLove),
		comfortSecret: cleanConstellationText(parsed.secretComfort),
		dailyTitle: cleanConstellationText(parsed.dailyTitle),
		dailyDesc: cleanConstellationText(parsed.dailyDesc),
		dailyTags: Array.isArray(parsed.dailyTags) ? parsed.dailyTags.map(cleanConstellationText).filter(Boolean) : [],
		luckyColorName: cleanConstellationText(parsed.luckyColorName),
		luckyColorHex: parsed.luckyColorHex,
		luckyItem: cleanConstellationText(parsed.luckyItem),
		sunDesc: cleanConstellationText(parsed.planetSun),
		moonDesc: cleanConstellationText(parsed.planetMoon),
		mercuryDesc: cleanConstellationText(parsed.planetMercury),
		venusDesc: cleanConstellationText(parsed.planetVenus),
		marsDesc: cleanConstellationText(parsed.planetMars),
		jupiterDesc: cleanConstellationText(parsed.planetJupiter),
		saturnDesc: cleanConstellationText(parsed.planetSaturn),
		sunHouseDesc: cleanConstellationText(parsed.houseSun),
		venusHouseDesc: cleanConstellationText(parsed.houseVenus),
		marsHouseDesc: cleanConstellationText(parsed.houseMars)
	}
}
