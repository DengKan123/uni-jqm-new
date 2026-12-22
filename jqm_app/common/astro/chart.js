// 占星盘计算：把天文计算结果整理为中文星座、宫位、相位与被选中显示的落点。
import natalHoroscope from './vendor/circular-natal-horoscope.esm.js'
import {
	SIGNS, SIGN_BY_KEY, OBJECT_BY_KEY, HOUSE_BY_ID,
	CORE_BODY_KEYS, EXTRA_BODY_KEYS, ASTEROID_KEYS, MODERN_POINT_KEYS, EXTRA_POINT_KEYS,
	ASPECTS, ELEMENT_TONE
} from './data.js'
import { normalizeSettings, houseSystemLabel, zodiacLabel as getZodiacLabel } from './settings.js'

const { Origin, Horoscope } = natalHoroscope

function pad2(value) {
	return value < 10 ? '0' + value : String(value)
}

export function zodiacPosition(longitude) {
	let totalMinutes = Math.round((((Number(longitude) % 360) + 360) % 360) * 60)
	if (totalMinutes >= 360 * 60) totalMinutes -= 360 * 60
	const signIndex = Math.floor(totalMinutes / (30 * 60))
	const deg = Math.floor((totalMinutes % (30 * 60)) / 60)
	const min = totalMinutes % 60
	const sign = SIGNS[signIndex]
	return {
		sign,
		signIndex,
		deg,
		min,
		degreeText: deg + '°' + pad2(min) + '′',
		signDegreeText: sign.name + ' ' + deg + '°' + pad2(min) + '′'
	}
}

function formatOrb(orb) {
	const totalMinutes = Math.round(Math.max(0, Number(orb)) * 60)
	return Math.floor(totalMinutes / 60) + '°' + pad2(totalMinutes % 60) + '′'
}

function readUtcOffset(origin) {
	try {
		if (origin && origin.localTime && typeof origin.localTime.utcOffset === 'function') {
			return origin.localTime.utcOffset()
		}
	} catch (e) {}
	return 0
}

function utcOffsetText(offsetMinutes) {
	const abs = Math.abs(offsetMinutes)
	const hours = Math.floor(abs / 60)
	const minutes = abs % 60
	let text = 'UTC' + (offsetMinutes >= 0 ? '+' : '-') + hours
	if (minutes) text += ':' + pad2(minutes)
	return text
}

function meanObliquity(julianDay) {
	const t = (julianDay - 2451545) / 36525
	const seconds = 21.448 - 46.8150 * t - 0.00059 * t * t + 0.001813 * t * t * t
	return 23 + 26 / 60 + seconds / 3600
}

// Swiss Ephemeris 的 Asc1/Asc2 角度交会公式（只用于宿命点与东方点）。
// 输入为 ARMC、地理纬度、黄赤交角，返回黄经度。
function asc1(x1, f, sine, cose) {
	const rad = Math.PI / 180
	const sind = value => Math.sin(value * rad)
	const cosd = value => Math.cos(value * rad)
	const tand = value => Math.tan(value * rad)
	const atand = value => Math.atan(value) / rad
	const normalize = value => ((value % 360) + 360) % 360
	const asc2 = (x, pole, sinE, cosE) => {
		let ass = -tand(pole) * sinE + cosE * cosd(x)
		const sinx = sind(x)
		if (Math.abs(sinx) < 1e-12) return ass < 0 ? 180 : 0
		if (Math.abs(ass) < 1e-12) return sinx < 0 ? 270 : 90
		ass = atand(sinx / ass)
		if (ass < 0) ass += 180
		return ass
	}
	x1 = normalize(x1)
	const quadrant = Math.floor(x1 / 90) + 1
	if (Math.abs(90 - f) < 1e-7) return 180
	if (Math.abs(90 + f) < 1e-7) return 0
	let ass
	if (quadrant === 1) ass = asc2(x1, f, sine, cose)
	else if (quadrant === 2) ass = 180 - asc2(180 - x1, -f, sine, cose)
	else if (quadrant === 3) ass = 180 + asc2(x1 - 180, -f, sine, cose)
	else ass = 360 - asc2(360 - x1, f, sine, cose)
	return normalize(ass)
}

function vertexLongitude(armc, latitude, obliquity) {
	if (![armc, latitude, obliquity].every(Number.isFinite)) return null
	const rad = Math.PI / 180
	const sine = Math.sin(obliquity * rad)
	const cose = Math.cos(obliquity * rad)
	const pole = latitude >= 0 ? 90 - latitude : -90 - latitude
	let vertex = asc1(armc - 90, pole, sine, cose)
	const mc = ((Math.atan(Math.tan(armc * rad) / cose) / rad +
		(armc > 90 && armc <= 270 ? 180 : 0)) % 360 + 360) % 360
	const vemc = ((vertex - mc + 180) % 360 + 360) % 360 - 180
	if (Math.abs(latitude) <= obliquity && vemc > 0) vertex = (vertex + 180) % 360
	return Number.isFinite(vertex) ? vertex : null
}

function eastPointLongitude(armc, obliquity) {
	if (![armc, obliquity].every(Number.isFinite)) return null
	const rad = Math.PI / 180
	const th2 = ((armc + 90) % 360 + 360) % 360
	let equasc
	if (Math.abs(th2 - 90) <= 1e-7) equasc = 90
	else if (Math.abs(th2 - 270) <= 1e-7) equasc = 270
	else {
		equasc = Math.atan(Math.tan(th2 * rad) / Math.cos(obliquity * rad)) / rad
		if (th2 > 90 && th2 <= 270) equasc += 180
	}
	equasc = ((equasc % 360) + 360) % 360
	return Number.isFinite(equasc) ? equasc : null
}

function makePlacement(raw, info, houseIdOverride) {
	const longitude = raw.ChartPosition.Ecliptic.DecimalDegrees
	const z = zodiacPosition(longitude)
	const houseId = houseIdOverride || (raw.House && raw.House.id) || null
	const house = houseId ? HOUSE_BY_ID[houseId] : null
	return {
		key: info.key,
		name: info.name,
		glyph: info.glyph,
		kind: info.kind,
		group: info.group,
		color: info.color,
		theme: info.theme,
		longitude,
		signKey: z.sign.key,
		signName: z.sign.name,
		signShort: z.sign.short,
		signGlyph: z.sign.glyph,
		signColor: z.sign.color,
		element: z.sign.element,
		degreeText: z.degreeText,
		signDegreeText: z.signDegreeText,
		houseId,
		houseName: house ? house.name : '',
		retrograde: raw.isRetrograde === true
	}
}

function findAspect(angle, settings) {
	let matched = null
	let orb = null
	ASPECTS.forEach(aspect => {
		const config = settings.aspects[aspect.key]
		if (!config || config.enabled === false) return
		const limit = Number(config.orb)
		const gap = Math.abs(angle - aspect.angle)
		if (gap <= limit && (orb === null || gap < orb)) {
			matched = aspect
			orb = gap
		}
	})
	if (!matched) return null
	return { aspect: matched, orb }
}

function makeAspect(first, second, matched, gap) {
	return {
		id: first.key + '-' + second.key + '-' + matched.aspect.key,
		p1Key: first.key, p1Name: first.name, p1Glyph: first.glyph, p1Color: first.color,
		p2Key: second.key, p2Name: second.name, p2Glyph: second.glyph, p2Color: second.color,
		p1Longitude: first.longitude, p2Longitude: second.longitude,
		p1Kind: first.kind, p2Kind: second.kind,
		aspectKey: matched.aspect.key, name: matched.aspect.name, short: matched.aspect.short,
		color: matched.aspect.color, angle: matched.aspect.angle, orb: gap, orbText: formatOrb(gap),
		meaning: matched.aspect.meaning, practice: matched.aspect.practice
	}
}

function aspectsWithin(placements, settings) {
	const out = []
	for (let i = 0; i < placements.length; i++) {
		const first = placements[i]
		for (let j = i + 1; j < placements.length; j++) {
			const second = placements[j]
			if (first.kind === 'angle' && second.kind === 'angle') continue
			const diff = Math.abs(first.longitude - second.longitude) % 360
			const angle = diff > 180 ? 360 - diff : diff
			const matched = findAspect(angle, settings)
			if (matched) out.push(makeAspect(first, second, matched, matched.orb))
		}
	}
	out.sort((a, b) => a.orb - b.orb)
	return out
}

/** 两个不同盘（行运/太阳弧/合盘）之间的跨盘相位。 */
export function crossAspects(firstList, secondList, inputSettings) {
	const settings = normalizeSettings(inputSettings)
	const out = []
	firstList.forEach(first => {
		secondList.forEach(second => {
			const diff = Math.abs(first.longitude - second.longitude) % 360
			const angle = diff > 180 ? 360 - diff : diff
			const matched = findAspect(angle, settings)
			if (matched) out.push(makeAspect(first, second, matched, matched.orb))
		})
	})
	out.sort((a, b) => a.orb - b.orb)
	return out
}

/** 把任意黄经放到星盘的宫位区间里；用于把行运落点叠到本命宫位上。 */
export function houseIdForLongitude(chart, longitude) {
	if (!chart || !chart.houses || !chart.houses.length) return null
	const houses = chart.houses
	for (let i = 0; i < houses.length; i++) {
		const start = houses[i].cuspLongitude
		const end = houses[(i + 1) % houses.length].cuspLongitude
		const span = ((end - start) % 360 + 360) % 360
		const offset = ((longitude - start) % 360 + 360) % 360
		if (offset < span - 1e-9) return houses[i].id
	}
	return houses[0].id
}

function safeProfile(profile) {
	return {
		id: profile.id || '',
		name: String(profile.name || '我的星盘').trim().slice(0, 12) || '我的星盘',
		gender: profile.gender || '未指定',
		birthDate: String(profile.birthDate || ''),
		birthTime: String(profile.birthTime || ''),
		city: String(profile.city || ''),
		lat: Number(profile.lat),
		lng: Number(profile.lng)
	}
}

function pickElementTone(element, start, used) {
	const words = ELEMENT_TONE[element] || ['真实']
	for (let i = 0; i < words.length; i++) {
		const word = words[(start + i) % words.length]
		if (!used.has(word)) {
			used.add(word)
			return word
		}
	}
	return words[start % words.length]
}

export function computeChart(profile, modeOrSettings = 'modern') {
	const settings = normalizeSettings(modeOrSettings)
	const safe = safeProfile(profile)
	const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(safe.birthDate)
	const timeMatch = /^(\d{2}):(\d{2})$/.exec(safe.birthTime)
	if (!dateMatch || !timeMatch) throw new Error('请填写完整的出生日期和出生时间')
	const year = Number(dateMatch[1])
	const month = Number(dateMatch[2])
	const date = Number(dateMatch[3])
	const hour = Number(timeMatch[1])
	const minute = Number(timeMatch[2])
	if (year < 1900 || year > 2100 || month < 1 || month > 12 || date < 1 || date > 31 ||
		hour > 23 || minute > 59) {
		throw new Error('出生日期或时间超出可计算范围')
	}
	const dateProbe = new Date(Date.UTC(year, month - 1, date))
	if (dateProbe.getUTCFullYear() !== year || dateProbe.getUTCMonth() !== month - 1 ||
		dateProbe.getUTCDate() !== date) {
		throw new Error('出生日期无效，请重新选择')
	}
	if (!Number.isFinite(safe.lat) || !Number.isFinite(safe.lng) ||
		Math.abs(safe.lat) > 90 || Math.abs(safe.lng) > 180) {
		throw new Error('请选择出生地点，或填写正确的经纬度')
	}
	const origin = new Origin({
		year, month: month - 1, date, hour, minute,
		latitude: safe.lat, longitude: safe.lng
	})
	let houseSystem = settings.houseSystem || 'placidus'
	const zodiac = settings.zodiac || 'tropical'
	let horoscope
	try {
		horoscope = new Horoscope({
			origin, houseSystem, zodiac,
			aspectPoints: ['bodies', 'points', 'angles'],
			aspectWithPoints: ['bodies', 'points', 'angles'],
			aspectTypes: ['major'], language: 'en'
		})
	} catch (e) {
		// 极区（|纬度| > 约 66°）的 Placidus 等分宫法可能无解，回退整宫制。
		houseSystem = 'whole-sign'
		horoscope = new Horoscope({
			origin, houseSystem, zodiac,
			aspectPoints: ['bodies', 'points', 'angles'],
			aspectWithPoints: ['bodies', 'points', 'angles'],
			aspectTypes: ['major'], language: 'en'
		})
	}
	const modern = settings.mode !== 'classical'
	const bodyMap = {}
	;(horoscope.CelestialBodies.all || []).forEach(item => { bodyMap[item.key] = item })
	const pointMap = {}
	;(horoscope.CelestialPoints.all || []).forEach(item => { pointMap[item.key] = item })

	const allPlacements = []
	const bodyKeys = CORE_BODY_KEYS.concat(EXTRA_BODY_KEYS, ASTEROID_KEYS)
	bodyKeys.forEach(key => {
		const raw = bodyMap[key]
		const info = OBJECT_BY_KEY[key]
		if (raw && info) allPlacements.push(makePlacement(raw, info))
	})
	const pointKeys = MODERN_POINT_KEYS.concat(EXTRA_POINT_KEYS)
	pointKeys.forEach(key => {
		const raw = pointMap[key]
		const info = OBJECT_BY_KEY[key]
		if (raw && info) allPlacements.push(makePlacement(raw, info))
	})
	const ascInfo = OBJECT_BY_KEY.ascendant
	const mcInfo = OBJECT_BY_KEY.midheaven
	const ascendant = makePlacement(horoscope.Ascendant, ascInfo, 1)
	const midheaven = makePlacement(horoscope.Midheaven, mcInfo, 10)
	allPlacements.push(ascendant, midheaven)

	const placements = allPlacements.filter(item => settings.visible[item.key] !== false)

	const houses = (horoscope.Houses || []).map(rawHouse => {
		const cusp = rawHouse.ChartPosition.StartPosition.Ecliptic.DecimalDegrees
		const z = zodiacPosition(cusp)
		const sign = z.sign
		const rulerKey = modern ? sign.rulerModern : sign.rulerClassical
		const ruler = OBJECT_BY_KEY[rulerKey]
		const houseInfo = HOUSE_BY_ID[rawHouse.id] || {}
		return {
			id: rawHouse.id,
			name: houseInfo.name || ('第' + rawHouse.id + '宫'),
			field: houseInfo.field || '',
			cuspLongitude: cusp,
			signKey: sign.key,
			signName: sign.name,
			signShort: sign.short,
			signGlyph: sign.glyph,
			signColor: sign.color,
			degreeText: z.degreeText,
			signDegreeText: z.signDegreeText,
			rulerKey,
			rulerName: ruler ? ruler.name : '',
			rulerGlyph: ruler ? ruler.glyph : '',
			rulerColor: ruler ? ruler.color : ''
		}
	})

	// 底层库在部分宫制/纬度下会给落在宫头区间内的星体返回 House=null。
	// 这里用已经算出的宫头区间回填，避免参数表、相位表和宫主星飞入出现空宫位。
	const houseRange = { houses }
	allPlacements.forEach(item => {
		if (!item.houseId) {
			item.houseId = houseIdForLongitude(houseRange, item.longitude)
			const houseInfo = HOUSE_BY_ID[item.houseId]
			item.houseName = houseInfo ? houseInfo.name : ''
		}
		// 南北交点是月亮平均轨道的交点，运动方向为逆行；底层库没有为 points 填 retrograde。
		if (item.key === 'northnode' || item.key === 'southnode') item.retrograde = true
	})

	const sun = allPlacements.find(item => item.key === 'sun')
	const moon = allPlacements.find(item => item.key === 'moon')
	const aspects = aspectsWithin(placements, settings)
	const elementCounts = { 火: 0, 土: 0, 风: 0, 水: 0 }
	placements.filter(item => item.kind === 'planet').forEach(item => {
		if (elementCounts[item.element] !== undefined) elementCounts[item.element]++
	})
	const sunSign = sun ? SIGN_BY_KEY[sun.signKey] : null
	const moonSign = moon ? SIGN_BY_KEY[moon.signKey] : null
	const ascSign = SIGN_BY_KEY[ascendant.signKey]
	let signatureText = ''
	if (sunSign && moonSign) {
		const usedTones = new Set()
		signatureText = '以' + pickElementTone(sunSign.element, 0, usedTones) +
			'为骨，以' + pickElementTone(moonSign.element, 1, usedTones) +
			'为心，以' + pickElementTone(ascSign.element, 0, usedTones) + '与世界照面。'
	}
	const offset = readUtcOffset(origin)
	const rightAscensionMC = origin.localSiderealTime
	const obliquity = meanObliquity(origin.julianDate)
	const rulerSign = modern ? ascSign.rulerModern : ascSign.rulerClassical
	const chartRuler = OBJECT_BY_KEY[rulerSign]
	return {
		profile: safe,
		mode: modern ? 'modern' : 'classical',
		modeLabel: modern ? '现代' : '古典',
		houseSystem,
		houseSystemLabel: houseSystemLabel(houseSystem),
		zodiacLabel: getZodiacLabel(zodiac),
		utcOffsetMinutes: offset,
		utcOffsetText: utcOffsetText(offset),
		timezoneName: (origin.timezone && origin.timezone.name) || '',
		rightAscensionMC,
		obliquity,
		vertexLongitude: vertexLongitude(rightAscensionMC, safe.lat, obliquity),
		eastPointLongitude: eastPointLongitude(rightAscensionMC, obliquity),
		ascendant,
		midheaven,
		sun,
		moon,
		placements,
		allPlacements,
		houses,
		aspects,
		elementCounts,
		signatureText,
		chartRulerName: chartRuler ? chartRuler.name : '',
		chartRulerGlyph: chartRuler ? chartRuler.glyph : '',
		sunSign, moonSign, ascSign,
		settings
	}
}

export function getReadingIntro(chart) {
	if (!chart) return ''
	const sun = chart.sunSign
	const moon = chart.moonSign
	const asc = chart.ascSign
	if (!sun || !moon || !asc) return ''
	return '你以' + sun.name + '的' + sun.keywords[0] + '面对世界，以' + moon.name + '的' + moon.keywords[0] +
		'感受生活，又以' + asc.name + '的' + asc.keywords[0] + '气质让人记住。'
}

export function getSignatureKeywords(chart) {
	if (!chart) return []
	const list = []
	;[chart.sunSign, chart.moonSign, chart.ascSign].forEach((sign, index) => {
		if (!sign) return
		const word = sign.keywords[index === 0 ? 0 : (index === 1 ? 0 : 2)] || sign.keywords[0]
		if (list.indexOf(word) === -1) list.push(word)
	})
	return list
}

export function getObjectByKey(key) {
	return OBJECT_BY_KEY[key]
}
