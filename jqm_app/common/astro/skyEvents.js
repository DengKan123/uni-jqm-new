// 天象页的「今日星象」：按所选日期扫描当天月相、换座与月空亡。
// 月相只取传统七曜（太阳、水星、金星、火星、木星、土星），与主流天象日历口径一致。
import { computeChart } from './chart.js'
import { CORE_BODY_KEYS, EXTRA_BODY_KEYS, OBJECT_BY_KEY, SIGNS } from './data.js'
import { normalizeSettings } from './settings.js'
import { partsFromStamp, stampFromParts, pad2 } from './variants.js'

const DAY_MS = 86400000
const SAMPLE_STEP_MS = 30 * 60000
const CONTEXT_DAYS = 1
const CLASSICAL_PLANET_KEYS = CORE_BODY_KEYS.filter(key => key !== 'moon')
const INGRESS_BODY_KEYS = CORE_BODY_KEYS.concat(EXTRA_BODY_KEYS)
const MAJOR_ASPECTS = [
	{ key: 'conjunction', angle: 0, title: '合' },
	{ key: 'sextile', angle: 60, title: '六合' },
	{ key: 'square', angle: 90, title: '刑' },
	{ key: 'trine', angle: 120, title: '拱' },
	{ key: 'opposition', angle: 180, title: '冲' }
]
const EVENT_ORDER = { aspect: 10, vocStart: 20, vocEnd: 30, ingress: 40 }
const dayCache = new Map()
const SKY_DAY_STORAGE_KEY = 'rikalm_astro_sky_day_events_v1'
const SKY_DAY_STORAGE_LIMIT = 24

function readDayCacheFromStorage(cacheKey) {
	try {
		if (typeof uni === 'undefined') return null
		const saved = uni.getStorageSync(SKY_DAY_STORAGE_KEY)
		const entry = saved && saved.entries ? saved.entries[cacheKey] : null
		return entry && Array.isArray(entry.events) ? entry.events : null
	} catch (e) {
		return null
	}
}

function saveDayCacheToStorage(cacheKey, events) {
	try {
		if (typeof uni === 'undefined') return
		const saved = uni.getStorageSync(SKY_DAY_STORAGE_KEY)
		const entries = Object.assign({}, saved && saved.entries ? saved.entries : {})
		entries[cacheKey] = { events, savedAt: Date.now() }
		const keys = Object.keys(entries)
		if (keys.length > SKY_DAY_STORAGE_LIMIT) {
			keys.sort((a, b) => ((entries[a] && entries[a].savedAt) || 0) -
				((entries[b] && entries[b].savedAt) || 0))
			keys.slice(0, keys.length - SKY_DAY_STORAGE_LIMIT).forEach(key => {
				delete entries[key]
			})
		}
		uni.setStorageSync(SKY_DAY_STORAGE_KEY, { entries })
	} catch (e) {}
}

function normalizeDegrees(value) {
	return ((value % 360) + 360) % 360
}

function signedDegrees(value) {
	const normalized = normalizeDegrees(value + 180) - 180
	return normalized === -180 ? 180 : normalized
}

function timeLabel(stamp) {
	const p = partsFromStamp(stamp)
	return pad2(p.hour) + ':' + pad2(p.minute)
}

function dateLabelFromStamp(stamp) {
	const p = partsFromStamp(stamp)
	return p.year + '-' + pad2(p.month) + '-' + pad2(p.day)
}

function timeFromStamp(stamp) {
	const p = partsFromStamp(stamp)
	return pad2(p.hour) + ':' + pad2(p.minute)
}

function profileAtStamp(profile, stamp) {
	const p = partsFromStamp(stamp)
	return Object.assign({}, profile, {
		birthDate: dateLabelFromStamp(stamp),
		birthTime: timeFromStamp(stamp)
	})
}

function cacheKeyFor(profile, targetDate, settings) {
	return [targetDate, profile.lat, profile.lng, settings.zodiac].join('|')
}

/**
 * 返回某一天的星象事件，按发生时间升序。
 *
 * @param {object} options
 * @param {object} options.profile 档案（用于时区与计算地点）
 * @param {string} options.targetDate YYYY-MM-DD
 * @param {object} options.settings 星盘设置
 * @returns {Array<{id:string, stamp:number, time:string, type:'aspect'|'ingress'|'vocStart'|'vocEnd', title:string}>}
 */
export function buildSkyDayEvents(options) {
	const profile = options && options.profile
	const targetDate = options && options.targetDate
	if (!profile || !targetDate) return []
	const settings = normalizeSettings(options.settings)
	const cacheKey = cacheKeyFor(profile, targetDate, settings)
	if (dayCache.has(cacheKey)) return dayCache.get(cacheKey)
	const stored = readDayCacheFromStorage(cacheKey)
	if (stored) {
		dayCache.set(cacheKey, stored)
		if (dayCache.size > 24) dayCache.delete(dayCache.keys().next().value)
		return stored
	}

	let result = []
	try {
		result = computeSkyDayEvents(profile, targetDate, settings)
	} catch (e) {
		result = []
	}
	dayCache.set(cacheKey, result)
	saveDayCacheToStorage(cacheKey, result)
	if (dayCache.size > 24) dayCache.delete(dayCache.keys().next().value)
	return result
}

function computeSkyDayEvents(profile, targetDate, settings) {
	const dayStart = stampFromParts(targetDate, '00:00')
	const dayEnd = dayStart + DAY_MS
	if (!Number.isFinite(dayStart)) return []

	const chartAt = new Map()
	const longitudesAt = stamp => {
		if (chartAt.has(stamp)) return chartAt.get(stamp)
		let map = null
		try {
			const chart = computeChart(profileAtStamp(profile, stamp), settings)
			map = {}
			chart.allPlacements.forEach(item => { map[item.key] = item.longitude })
		} catch (e) {
			map = null
		}
		chartAt.set(stamp, map)
		return map
	}
	const windowStart = Math.max(dayStart - DAY_MS * CONTEXT_DAYS,
		stampFromParts('1900-01-01', '00:00'))
	const windowEnd = Math.min(dayEnd + DAY_MS * CONTEXT_DAYS,
		stampFromParts('2100-12-31', '23:30'))
	const times = []
	for (let stamp = windowStart; stamp <= windowEnd; stamp += SAMPLE_STEP_MS) times.push(stamp)
	if (times[times.length - 1] !== windowEnd) times.push(windowEnd)

	const eventByKey = new Map()
	const addEvent = (stamp, type, key, title) => {
		if (!Number.isFinite(stamp)) return
		const rounded = Math.round(stamp / 60000) * 60000
		const id = type + '-' + key + '-' + rounded
		if (eventByKey.has(id)) return
		eventByKey.set(id, {
			id,
			stamp: rounded,
			time: timeLabel(rounded),
			type,
			title,
			key
		})
	}
	const refine = (fn, lo, hi, flo) => {
		let left = lo
		let right = hi
		let fLeft = flo
		for (let i = 0; i < 22 && right - left > 30000; i++) {
			const mid = Math.round((left + right) / 2 / 60000) * 60000
			if (mid <= left || mid >= right) break
			const fMid = fn(mid)
			if (fMid === 0) return mid
			if ((fLeft < 0 && fMid < 0) || (fLeft > 0 && fMid > 0)) {
				left = mid
				fLeft = fMid
			} else {
				right = mid
			}
		}
		return Math.round((left + right) / 2 / 60000) * 60000
	}

	const MOON_BODY_LABEL = OBJECT_BY_KEY.moon.name
	for (let i = 1; i < times.length; i++) {
		const from = times[i - 1]
		const to = times[i]
		const before = longitudesAt(from)
		const after = longitudesAt(to)
		if (!before || !after) continue

		// 月相：月亮与七曜形成合、六合、刑、拱、冲的精确时刻。
		for (const planetKey of CLASSICAL_PLANET_KEYS) {
			if (before[planetKey] === undefined || after[planetKey] === undefined) continue
			for (const aspect of MAJOR_ASPECTS) {
				const targets = [aspect.angle]
				if (aspect.angle !== 0 && aspect.angle !== 180) targets.push(360 - aspect.angle)
				for (const target of targets) {
					const fn = stamp => {
						const map = longitudesAt(stamp)
						if (!map || map.moon === undefined || map[planetKey] === undefined) return NaN
						return signedDegrees(normalizeDegrees(map.moon - map[planetKey]) - target)
					}
					const fBefore = fn(from)
					const fAfter = fn(to)
					if (!Number.isFinite(fBefore) || !Number.isFinite(fAfter)) continue
					let hit = null
					if (fBefore === 0) hit = from
					else if (fAfter === 0) hit = to
					else if (((fBefore < 0 && fAfter > 0) || (fBefore > 0 && fAfter < 0)) &&
						Math.abs(fAfter - fBefore) < 30) {
						hit = refine(fn, from, to, fBefore)
					}
					if (hit !== null) {
						addEvent(hit, 'aspect', planetKey + '-' + aspect.key,
							MOON_BODY_LABEL + aspect.title + OBJECT_BY_KEY[planetKey].name)
					}
				}
			}
		}

		// 行星换座：太阳、月亮的换座是「今日星象」里最常见的两类。
		for (const planetKey of INGRESS_BODY_KEYS) {
			if (before[planetKey] === undefined || after[planetKey] === undefined) continue
			const beforeSign = Math.floor(normalizeDegrees(before[planetKey]) / 30)
			const afterSign = Math.floor(normalizeDegrees(after[planetKey]) / 30)
			if (beforeSign === afterSign) continue
			const movingUp = signedDegrees(after[planetKey] - before[planetKey]) > 0
			const boundary = (movingUp ? afterSign : beforeSign) * 30
			const fn = stamp => {
				const map = longitudesAt(stamp)
				if (!map || map[planetKey] === undefined) return NaN
				return signedDegrees(normalizeDegrees(map[planetKey]) - boundary)
			}
			const fBefore = fn(from)
			const fAfter = fn(to)
			let hit = null
			if (fBefore === 0) hit = from
			else if (fAfter === 0) hit = to
			else if (((fBefore < 0 && fAfter > 0) || (fBefore > 0 && fAfter < 0)) &&
				Math.abs(fAfter - fBefore) < 30) {
				hit = refine(fn, from, to, fBefore)
			}
			if (hit !== null) {
				const sign = SIGNS[(movingUp ? afterSign : beforeSign) % 12]
				const name = planetKey === 'moon' ? MOON_BODY_LABEL : OBJECT_BY_KEY[planetKey].name
				addEvent(hit, 'ingress', planetKey, name + '进入' + sign.name)
			}
		}
	}

	// 月空亡：月亮在离开当前星座前，已经做完了最后一个与七曜的主要相位。
	// 开始 = 换座前最后一个精确相位；结束 = 月亮进入下一个星座。
	const moonIngresses = Array.from(eventByKey.values())
		.filter(event => event.type === 'ingress' && event.key === 'moon')
		.sort((a, b) => a.stamp - b.stamp)
	const moonPlanetAspects = Array.from(eventByKey.values())
		.filter(event => event.type === 'aspect')
		.sort((a, b) => a.stamp - b.stamp)
	for (const ingress of moonIngresses) {
		let lastAspect = null
		for (const event of moonPlanetAspects) {
			if (event.stamp < ingress.stamp) lastAspect = event
			else break
		}
		if (!lastAspect) continue
		addEvent(lastAspect.stamp, 'vocStart', 'moon', '月空亡开始')
		addEvent(ingress.stamp, 'vocEnd', 'moon', '月空亡结束')
	}

	return Array.from(eventByKey.values())
		.filter(event => event.stamp >= dayStart && event.stamp < dayEnd)
		.sort((a, b) => a.stamp - b.stamp ||
			(EVENT_ORDER[a.type] || 0) - (EVENT_ORDER[b.type] || 0) ||
			a.title.localeCompare(b.title))
}
