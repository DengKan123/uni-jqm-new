// 本命星盘计算：对原生天文计算结果做中文命名、宫位/相位整理。
import natalHoroscope from './vendor/circular-natal-horoscope.esm.js'
import {
	SIGNS, SIGN_BY_KEY, OBJECT_BY_KEY, HOUSE_BY_ID,
	MODERN_BODY_KEYS, CLASSICAL_BODY_KEYS, MODERN_POINT_KEYS, ASPECTS,
	ELEMENT_TONE
} from './data.js'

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

function calculateAspects(placements) {
	const out = []
	for (let i = 0; i < placements.length; i++) {
		const first = placements[i]
		for (let j = i + 1; j < placements.length; j++) {
			const second = placements[j]
			if (first.kind === 'angle' && second.kind === 'angle') continue
			let diff = Math.abs(first.longitude - second.longitude) % 360
			const angle = diff > 180 ? 360 - diff : diff
			let matched = null
			let orb = null
			ASPECTS.forEach(aspect => {
				const gap = Math.abs(angle - aspect.angle)
				if (gap <= aspect.orb && (orb === null || gap < orb)) {
					matched = aspect
					orb = gap
				}
			})
			if (!matched) continue
			out.push({
				id: first.key + '-' + second.key + '-' + matched.key,
				p1Key: first.key, p1Name: first.name, p1Glyph: first.glyph, p1Color: first.color,
				p2Key: second.key, p2Name: second.name, p2Glyph: second.glyph, p2Color: second.color,
				p1Longitude: first.longitude, p2Longitude: second.longitude,
				p1Kind: first.kind, p2Kind: second.kind,
				aspectKey: matched.key, name: matched.name, short: matched.short,
				color: matched.color, angle: matched.angle, orb, orbText: formatOrb(orb),
				meaning: matched.meaning, practice: matched.practice
			})
		}
	}
	out.sort((a, b) => a.orb - b.orb)
	return out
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

export function computeChart(profile, mode = 'modern') {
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
	let houseSystem = 'placidus'
	let horoscope
	try {
		horoscope = new Horoscope({
			origin, houseSystem, zodiac: 'tropical',
			aspectPoints: ['bodies', 'points', 'angles'],
			aspectWithPoints: ['bodies', 'points', 'angles'],
			aspectTypes: ['major'], language: 'en'
		})
	} catch (e) {
		// 极区（|纬度| > 约 66°）的 Placidus 宫位可能无解，回退整宫制。
		houseSystem = 'whole-sign'
		horoscope = new Horoscope({
			origin, houseSystem, zodiac: 'tropical',
			aspectPoints: ['bodies', 'points', 'angles'],
			aspectWithPoints: ['bodies', 'points', 'angles'],
			aspectTypes: ['major'], language: 'en'
		})
	}
	const modern = mode !== 'classical'
	const bodyMap = {}
	;(horoscope.CelestialBodies.all || []).forEach(item => { bodyMap[item.key] = item })
	const pointMap = {}
	;(horoscope.CelestialPoints.all || []).forEach(item => { pointMap[item.key] = item })

	const placements = []
	const bodyKeys = modern ? MODERN_BODY_KEYS : CLASSICAL_BODY_KEYS
	bodyKeys.forEach(key => {
		const raw = bodyMap[key]
		const info = OBJECT_BY_KEY[key]
		if (raw && info) placements.push(makePlacement(raw, info))
	})
	if (modern) {
		MODERN_POINT_KEYS.forEach(key => {
			const raw = pointMap[key]
			const info = OBJECT_BY_KEY[key]
			if (raw && info) placements.push(makePlacement(raw, info))
		})
	}
	const ascInfo = OBJECT_BY_KEY.ascendant
	const mcInfo = OBJECT_BY_KEY.midheaven
	const ascendant = makePlacement(horoscope.Ascendant, ascInfo, 1)
	const midheaven = makePlacement(horoscope.Midheaven, mcInfo, 10)
	// 轴点也纳入落点列表，参数表与解读都使用同一份数据。
	placements.push(ascendant, midheaven)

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

	const sun = placements.find(item => item.key === 'sun')
	const moon = placements.find(item => item.key === 'moon')
	const aspects = calculateAspects(placements)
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
	const rulerSign = modern ? ascSign.rulerModern : ascSign.rulerClassical
	const chartRuler = OBJECT_BY_KEY[rulerSign]
	return {
		profile: safe,
		mode: modern ? 'modern' : 'classical',
		modeLabel: modern ? '现代' : '古典',
		houseSystem,
		houseSystemLabel: houseSystem === 'placidus' ? 'Placidus 分宫' : '整宫制',
		zodiacLabel: '回归黄道',
		utcOffsetMinutes: offset,
		utcOffsetText: utcOffsetText(offset),
		timezoneName: (origin.timezone && origin.timezone.name) || '',
		ascendant,
		midheaven,
		sun,
		moon,
		placements,
		houses,
		aspects,
		elementCounts,
		signatureText,
		chartRulerName: chartRuler ? chartRuler.name : '',
		chartRulerGlyph: chartRuler ? chartRuler.glyph : '',
		sunSign, moonSign, ascSign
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
