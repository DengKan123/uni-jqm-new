// 测测式星盘盘式：本命、天象、行运、三限、次限、日月返、太阳弧、法达、小限、重置与合盘。
import { computeChart, crossAspects, zodiacPosition } from './chart.js'
import { SIGN_BY_KEY, OBJECT_BY_KEY } from './data.js'
import { normalizeSettings } from './settings.js'

const DAY_MS = 86400000
const YEAR_DAYS = 365.2422
const LUNAR_MONTH_DAYS = 27.321661
const SOLAR_SPEED = 0.98564736
const MOON_SPEED = 13.176358

export const CHART_TYPES = [
	{ key: 'sky', name: '天象', unit: 'day', unitLabel: '日' },
	{ key: 'natal', name: '本命', unit: '', unitLabel: '' },
	{ key: 'transit', name: '行运', unit: 'day', unitLabel: '日' },
	{ key: 'tertiary', name: '三限', unit: 'month', unitLabel: '月' },
	{ key: 'secondary', name: '次限', unit: 'year', unitLabel: '年' },
	{ key: 'lunarReturn', name: '月返', unit: 'month', unitLabel: '月' },
	{ key: 'solarReturn', name: '日返', unit: 'year', unitLabel: '年' },
	{ key: 'solarArc', name: '日弧', unit: 'year', unitLabel: '年' },
	{ key: 'firdaria', name: '法达', unit: 'year', unitLabel: '年' },
	{ key: 'profections', name: '小限', unit: 'year', unitLabel: '年' },
	{ key: 'relocation', name: '重置', unit: '', unitLabel: '' }
]

export const CHART_TYPE_BY_KEY = CHART_TYPES.reduce((map, item) => {
	map[item.key] = item
	return map
}, {})

export const CHART_DESCRIPTIONS = {
	sky: '此刻天空中行星、星座与宫位的分布，以你档案所在的地点与所选时间绘制。',
	natal: '以出生那一刻和时间、地点绘制的先天星盘，是你星盘中所有推运的起点。',
	transit: '把所选时刻的天空叠放在你的本命盘上，观察行运行星如何引动你的本命落点。',
	tertiary: '月亮三限盘：以「一日折一月」的推运方式，观察内在节奏与近期情绪的变化。',
	secondary: '月亮次限盘：以「一日折一年」的推运方式，观察人生阶段与内在成长的节奏。',
	lunarReturn: '月亮返照盘：月亮回到本命月亮同度的那一刻，是一段新情绪周期的起点。',
	solarReturn: '太阳返照盘：太阳回到本命太阳同度的那一刻，提示这一岁里被强调的主题。',
	solarArc: '太阳弧盘：把次限太阳移动的度数加到本命盘所有星体与轴点上，观察人生向度。',
	firdaria: '法达盘：古典占星的时间主星体系，以行星大运与小运观察人生不同阶段的主题。',
	profections: '小限盘：一年推进一宫，由该宫宫主星担任年主星，提示这一年的关注领域。',
	relocation: '重置盘：保留你的出生时间，把出生地点换到另一座城市，看看星盘如何重新展开。',
	synastry: '合盘：把两个人的星盘叠在一起，观察彼此之间的相吸、支持与需要磨合的地方。'
}

export const SYNASTRY_TYPE = { key: 'synastry', name: '合盘', unit: '', unitLabel: '' }

export function pad2(value) {
	return value < 10 ? '0' + value : String(value)
}

function dateString(parts) {
	return parts.year + '-' + pad2(parts.month) + '-' + pad2(parts.day)
}

function timeString(parts) {
	return pad2(parts.hour) + ':' + pad2(parts.minute)
}

export function partsFromStamp(stamp) {
	const d = new Date(stamp)
	return {
		year: d.getUTCFullYear(),
		month: d.getUTCMonth() + 1,
		day: d.getUTCDate(),
		hour: d.getUTCHours(),
		minute: d.getUTCMinutes()
	}
}

export function stampFromParts(dateStr, timeStr) {
	const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr || ''))
	const timeMatch = /^(\d{2}):(\d{2})$/.exec(String(timeStr || '00:00'))
	if (!dateMatch || !timeMatch) return NaN
	return Date.UTC(Number(dateMatch[1]), Number(dateMatch[2]) - 1, Number(dateMatch[3]),
		Number(timeMatch[1]), Number(timeMatch[2]), 0, 0)
}

export function targetDateString(stamp) {
	return dateString(partsFromStamp(stamp))
}

export function targetTimeString(stamp) {
	return timeString(partsFromStamp(stamp))
}

export function targetDateTimeLabel(stamp) {
	const p = partsFromStamp(stamp)
	return p.year + '-' + pad2(p.month) + '-' + pad2(p.day) + ' ' + pad2(p.hour) + ':' + pad2(p.minute)
}

export function dottedDate(date) {
	return String(date || '').replace(/-/g, '.')
}

export function todayParts() {
	const d = new Date()
	return {
		date: d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()),
		time: pad2(d.getHours()) + ':' + pad2(d.getMinutes())
	}
}

export function shiftTarget(dateStr, timeStr, unit, delta) {
	const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr || ''))
	if (!dateMatch) return { date: dateStr, time: timeStr }
	let year = Number(dateMatch[1])
	let month = Number(dateMatch[2])
	let day = Number(dateMatch[3])
	if (unit === 'day') {
		const p = partsFromStamp(Date.UTC(year, month - 1, day) + delta * DAY_MS)
		return { date: dateString(p), time: timeStr }
	}
	if (unit === 'month') {
		const cursor = year * 12 + (month - 1) + delta
		year = Math.floor(cursor / 12)
		month = cursor - year * 12 + 1
	} else if (unit === 'year') {
		year += delta
	}
	year = Math.max(1900, Math.min(2100, year))
	const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate()
	day = Math.min(day, daysInMonth)
	return { date: year + '-' + pad2(month) + '-' + pad2(day), time: timeStr }
}

function profileAtStamp(profile, stamp) {
	const p = partsFromStamp(stamp)
	return Object.assign({}, profile, { birthDate: dateString(p), birthTime: timeString(p) })
}

function requireAfterBirth(birthStamp, targetStamp) {
	if (!Number.isFinite(targetStamp) || targetStamp < birthStamp) {
		throw new Error('所选时间早于出生时间，请调整日期')
	}
}

function signedAngle(value) {
	return ((value + 180) % 360 + 360) % 360 - 180
}

function normalizedAngle(value) {
	return ((value % 360) + 360) % 360
}

function sunLongitude(profile, stamp, settings) {
	return computeChart(profileAtStamp(profile, stamp), settings).sun.longitude
}

function moonLongitude(profile, stamp, settings) {
	return computeChart(profileAtStamp(profile, stamp), settings).moon.longitude
}

function findSolarReturn(profile, targetStamp, settings, birthStamp) {
	const birth = partsFromStamp(birthStamp)
	const target = partsFromStamp(targetStamp)
	const natalSun = computeChart(profile, settings).sun.longitude
	const solve = year => {
		let guess = Date.UTC(year, birth.month - 1, birth.day, birth.hour, birth.minute)
		for (let i = 0; i < 6; i++) {
			const lon = sunLongitude(profile, guess, settings)
			const delta = signedAngle(lon - natalSun)
			guess -= delta / SOLAR_SPEED * DAY_MS
			if (Math.abs(delta) < 0.00005) break
		}
		return Math.round(guess / 60000) * 60000
	}
	let stamp = solve(target.year)
	// 目标日期在当年日返之前时，应使用上一年度的日返盘（它才覆盖这一刻）。
	if (stamp > targetStamp && target.year > 1900) {
		stamp = solve(target.year - 1)
	}
	return stamp
}

function findLunarReturn(profile, targetStamp, settings) {
	const natalMoon = computeChart(profile, settings).moon.longitude
	let guess = targetStamp
	for (let i = 0; i < 7; i++) {
		const lon = moonLongitude(profile, guess, settings)
		guess -= signedAngle(lon - natalMoon) / MOON_SPEED * DAY_MS
	}
	if (guess > targetStamp + 1000) {
		guess -= LUNAR_MONTH_DAYS * DAY_MS
		for (let i = 0; i < 6; i++) {
			const lon = moonLongitude(profile, guess, settings)
			guess -= signedAngle(lon - natalMoon) / MOON_SPEED * DAY_MS
		}
	}
	return Math.round(guess / 60000) * 60000
}

function shiftedPlacements(placements, angle) {
	return placements.map(item => {
		const longitude = normalizedAngle(item.longitude + angle)
		const z = zodiacPosition(longitude)
		return Object.assign({}, item, {
			longitude,
			signKey: z.sign.key,
			signName: z.sign.name,
			signShort: z.sign.short,
			signGlyph: z.sign.glyph,
			signColor: z.sign.color,
			element: z.sign.element,
			degreeText: z.degreeText,
			signDegreeText: z.signDegreeText
		})
	})
}

function withCrossAspects(baseChart, overlayPlacements, settings) {
	const cross = crossAspects(overlayPlacements, baseChart.placements, settings)
	cross.forEach(item => {
		item.p1Side = 'overlay'
		item.p2Side = 'base'
	})
	const base = baseChart.aspects.map(item => Object.assign({}, item, { p1Side: 'base', p2Side: 'base' }))
	return { cross, wheelAspects: base.concat(cross) }
}

function synopsisForAspect(aspect) {
	return aspect.p1Name + ' · ' + aspect.short + ' · ' + aspect.p2Name +
		'（' + aspect.orbText + '）'
}

function makeSignalsFromCross(cross, limit = 5) {
	return cross.slice(0, limit).map(item => ({
		title: synopsisForAspect(item),
		text: item.meaning
	}))
}

function makeTransitSignals(cross, limit = 5) {
	return cross.slice(0, limit).map(item => {
		// cross 的 p1 是行运行星，p2 是本命落点
		return {
			title: synopsisForAspect(item),
			text: '行运的' + item.p1Name + '来到你本命' + item.p2Name + '附近，' + item.meaning
		}
	})
}

const DAY_SEQUENCE = [
	{ key: 'sun', years: 10 }, { key: 'venus', years: 8 }, { key: 'mercury', years: 13 },
	{ key: 'moon', years: 9 }, { key: 'saturn', years: 11 }, { key: 'jupiter', years: 12 },
	{ key: 'mars', years: 7 }, { key: 'northnode', years: 3 }, { key: 'southnode', years: 2 }
]
const NIGHT_SEQUENCE = [
	{ key: 'moon', years: 9 }, { key: 'saturn', years: 11 }, { key: 'jupiter', years: 12 },
	{ key: 'mars', years: 7 }, { key: 'sun', years: 10 }, { key: 'venus', years: 8 },
	{ key: 'mercury', years: 13 }, { key: 'northnode', years: 3 }, { key: 'southnode', years: 2 }
]
const CHALDEAN_ORDER = ['saturn', 'jupiter', 'mars', 'sun', 'venus', 'mercury', 'moon']

function buildFirdaria(chart, targetStamp, birthStamp) {
	const ageDays = (targetStamp - birthStamp) / DAY_MS
	requireAfterBirth(birthStamp, targetStamp)
	const ageYears = ageDays / YEAR_DAYS
	const isDay = chart.sun && chart.sun.houseId >= 7
	const sequence = isDay ? DAY_SEQUENCE : NIGHT_SEQUENCE
	let cursor = 0
	const periods = sequence.map(item => {
		const info = OBJECT_BY_KEY[item.key]
		const period = {
			key: item.key,
			name: info ? info.name : item.key,
			glyph: info ? info.glyph : '',
			color: info ? info.color : '#f1d39a',
			years: item.years,
			startAge: cursor,
			endAge: cursor + item.years,
			subPeriods: []
		}
		if (CHALDEAN_ORDER.indexOf(item.key) !== -1) {
			const start = CHALDEAN_ORDER.indexOf(item.key)
			const span = item.years / 7
			for (let i = 0; i < 7; i++) {
				const subKey = CHALDEAN_ORDER[(start + i) % 7]
				const subInfo = OBJECT_BY_KEY[subKey]
				period.subPeriods.push({
					key: subKey,
					name: subInfo ? subInfo.name : subKey,
					glyph: subInfo ? subInfo.glyph : '',
					color: subInfo ? subInfo.color : '#f1d39a',
					startAge: cursor + span * i,
					endAge: cursor + span * (i + 1)
				})
			}
		}
		cursor += item.years
		return period
	})
	const cycleAge = ((ageYears % 75) + 75) % 75
	const major = periods.find(period => cycleAge < period.endAge) || periods[periods.length - 1]
	const sub = major.subPeriods.find(item => cycleAge < item.endAge) || major.subPeriods[major.subPeriods.length - 1] || null
	return {
		type: 'firdaria',
		sect: isDay ? 'day' : 'night',
		sectLabel: isDay ? '日生' : '夜生',
		ageYears,
		cycleAge,
		totalYears: 75,
		periods,
		currentMajorKey: major.key,
		currentSubKey: sub ? sub.key : '',
		info: '当前大运：' + major.name + ' · 当前小运：' + (sub ? sub.name : '—')
	}
}

function makeProfectionsData(chart, targetStamp, birthStamp) {
	requireAfterBirth(birthStamp, targetStamp)
	const ageDays = (targetStamp - birthStamp) / DAY_MS
	const ageYears = ageDays / YEAR_DAYS
	const age = Math.max(0, Math.floor(ageYears))
	const annualHouse = (age % 12) + 1
	const monthIndex = Math.max(0, Math.min(11, Math.floor((ageYears - age) * 12)))
	const monthHouse = ((annualHouse - 1 + monthIndex) % 12) + 1
	const houseInfo = chart.houses.find(item => item.id === annualHouse) || chart.houses[0]
	const monthInfo = chart.houses.find(item => item.id === monthHouse) || chart.houses[0]
	const annualSign = SIGN_BY_KEY[houseInfo.signKey]
	const monthSign = SIGN_BY_KEY[monthInfo.signKey]
	const annualRuler = OBJECT_BY_KEY[annualSign.rulerClassical]
	const monthRuler = OBJECT_BY_KEY[monthSign.rulerClassical]
	return {
		type: 'profections',
		age,
		ageYears,
		annualHouse,
		monthHouse,
		monthIndex: monthIndex + 1,
		annualRulerKey: annualRuler ? annualRuler.key : '',
		annualRulerName: annualRuler ? annualRuler.name : '',
		annualRulerGlyph: annualRuler ? annualRuler.glyph : '',
		annualRulerColor: annualRuler ? annualRuler.color : '',
		monthRulerKey: monthRuler ? monthRuler.key : '',
		monthRulerName: monthRuler ? monthRuler.name : '',
		monthRulerGlyph: monthRuler ? monthRuler.glyph : '',
		monthRulerColor: monthRuler ? monthRuler.color : '',
		houseName: houseInfo.name,
		monthHouseName: monthInfo.name,
		// 外环 12 年小限循环：每一年由所落宫位的古典宫主星值年
		yearRulers: chart.houses.map(house => {
			const sign = SIGN_BY_KEY[house.signKey]
			const ruler = OBJECT_BY_KEY[sign.rulerClassical]
			return {
				id: house.id,
				rulerKey: ruler ? ruler.key : '',
				rulerGlyph: ruler ? ruler.glyph : '',
				rulerName: ruler ? ruler.name : '',
				rulerColor: ruler ? ruler.color : ''
			}
		})
	}
}

function titleFor(kind, targetDate, targetTime) {
	const today = todayParts()
	const isNow = targetDate === today.date && targetTime <= today.time
	switch (kind) {
		case 'sky': return isNow ? '此刻天象' : '天象盘'
		case 'transit': return isNow ? '此刻行运' : '行运盘'
		case 'natal': return '本命盘'
		case 'tertiary': return '月亮三限盘[单盘]'
		case 'secondary': return '月亮次限盘[单盘]'
		case 'lunarReturn': return '月亮返照盘[单盘]'
		case 'solarReturn': return '太阳返照盘[单盘]'
		case 'solarArc': return '太阳弧盘'
		case 'firdaria': return '法达盘'
		case 'profections': return '小限盘'
		case 'relocation': return '重置盘'
		case 'synastry': return '合盘'
		default: return ''
	}
}

/**
 * @param {object} options
 * @param {object} options.profile 当前档案
 * @param {string} options.kind 盘式 key
 * @param {string} options.targetDate YYYY-MM-DD
 * @param {string} options.targetTime HH:mm
 * @param {object} options.settings normalizeSettings 对象
 * @param {object} [options.partnerProfile] 合盘对象
 * @param {object} [options.relocationCity] { name, lat, lng }
 */
export function buildChartVariant(options) {
	const { profile, kind, targetDate, targetTime, partnerProfile, relocationCity } = options
	if (!profile) throw new Error('请先填写生辰档案')
	const settings = normalizeSettings(options.settings)
	const birthStamp = stampFromParts(profile.birthDate, profile.birthTime)
	const targetStamp = stampFromParts(targetDate, targetTime)
	if (!Number.isFinite(birthStamp)) throw new Error('出生日期或时间无效')
	if (!Number.isFinite(targetStamp)) throw new Error('请选择正确的目标日期和时间')
	const base = computeChart(profile, settings)
	const type = CHART_TYPE_BY_KEY[kind] || SYNASTRY_TYPE
	const result = {
		kind,
		title: titleFor(kind, targetDate, targetTime),
		description: CHART_DESCRIPTIONS[kind] || '',
		sourceProfile: profile,
		chart: base,
		overlayChart: null,
		wheelAspects: null,
		ring: null,
		signals: [],
		exactDate: '',
		exactTime: '',
		locationLabel: '',
		dateTimeLine: '',
		targetDate,
		targetTime
	}
	if (kind === 'natal') {
		return result
	}

	if (kind === 'sky') {
		// 天象盘描述的是所选日期的天空，不要求晚于出生时间。
		result.chart = computeChart(profileAtStamp(profile, targetStamp), settings)
		return result
	}

	requireAfterBirth(birthStamp, targetStamp)
	const ageDays = (targetStamp - birthStamp) / DAY_MS

	if (kind === 'transit') {
		const transitChart = computeChart(profileAtStamp(profile, targetStamp), settings)
		const composed = withCrossAspects(base, transitChart.placements, settings)
		result.chart = base
		result.overlayChart = transitChart
		result.wheelAspects = composed.wheelAspects
		result.signals = makeTransitSignals(composed.cross, 5)
		return result
	}

	if (kind === 'secondary' || kind === 'tertiary') {
		const progressedDays = kind === 'secondary'
			? ageDays / YEAR_DAYS
			: ageDays / LUNAR_MONTH_DAYS
		const progressedStamp = Math.round((birthStamp + progressedDays * DAY_MS) / 60000) * 60000
		result.chart = computeChart(profileAtStamp(profile, progressedStamp), settings)
		result.dateTimeLine = kind === 'secondary'
			? '一日折一年 · 推运至 ' + targetDateTimeLabel(progressedStamp)
			: '一日折一月 · 推运至 ' + targetDateTimeLabel(progressedStamp)
		return result
	}

	if (kind === 'solarReturn') {
		const stamp = findSolarReturn(profile, targetStamp, settings, birthStamp)
		result.chart = computeChart(profileAtStamp(profile, stamp), settings)
		const p = partsFromStamp(stamp)
		result.exactDate = dottedDate(dateString(p))
		result.exactTime = timeString(p)
		result.dateTimeLine = targetDateTimeLabel(stamp)
		return result
	}

	if (kind === 'lunarReturn') {
		const stamp = findLunarReturn(profile, targetStamp, settings)
		result.chart = computeChart(profileAtStamp(profile, stamp), settings)
		const p = partsFromStamp(stamp)
		result.exactDate = dottedDate(dateString(p))
		result.exactTime = timeString(p)
		result.dateTimeLine = targetDateTimeLabel(stamp)
		return result
	}

	if (kind === 'solarArc') {
		const progressedStamp = birthStamp + (ageDays / YEAR_DAYS) * DAY_MS
		const progressedChart = computeChart(profileAtStamp(profile, progressedStamp), settings)
		const arc = normalizedAngle(progressedChart.sun.longitude - base.sun.longitude)
		const directed = shiftedPlacements(base.placements, arc)
		const composed = withCrossAspects(base, directed, settings)
		result.overlayChart = { placements: directed }
		result.wheelAspects = composed.wheelAspects
		result.signals = makeSignalsFromCross(composed.cross, 5)
		result.dateTimeLine = '太阳弧推进 ' + arc.toFixed(2) + '° · ' + targetDateTimeLabel(Math.round(progressedStamp / 60000) * 60000)
		return result
	}

	if (kind === 'firdaria') {
		const ring = buildFirdaria(base, targetStamp, birthStamp)
		result.ring = ring
		result.signals = [
			{ title: ring.info, text: '法达用一生中的行星时间段提示不同阶段的主题。' },
			{ title: ring.sectLabel + '法达 · ' + Math.floor(ring.ageYears) + '岁', text: '当前时间主星与大运小运，是这一阶段最值得留意的能量。' }
		]
		return result
	}

	if (kind === 'profections') {
		const ring = makeProfectionsData(base, targetStamp, birthStamp)
		result.ring = ring
		result.signals = [
			{
				title: '年主星：' + ring.annualRulerName + ' · ' + ring.annualHouse + '宫（' + ring.houseName + '）',
				text: '这一岁由第' + ring.annualHouse + '宫的主题开启，' + ring.annualRulerName + '是这一年的引路人。'
			},
			{
				title: '月主星：' + ring.monthRulerName + ' · 第' + ring.monthHouse + '宫（' + ring.monthHouseName + '）',
				text: '这是当前农历月的小限主题，适合观察这段时间里被反复提起的事情。'
			}
		]
		return result
	}

	if (kind === 'relocation') {
		let city = relocationCity
		if (!city || !Number.isFinite(Number(city.lat)) || !Number.isFinite(Number(city.lng))) {
			city = { name: profile.city, lat: profile.lat, lng: profile.lng }
		}
		result.chart = computeChart(Object.assign({}, profile, {
			city: city.name, lat: Number(city.lat), lng: Number(city.lng)
		}), settings)
		result.locationLabel = city.name
		return result
	}

	if (kind === 'synastry') {
		if (!partnerProfile) {
			const empty = Object.assign({}, result)
			empty.title = '合盘'
			empty.error = '还没有可以合盘的档案，请先添加对方'
			return empty
		}
		const partnerChart = computeChart(partnerProfile, settings)
		const cross = crossAspects(partnerChart.placements, base.placements, settings)
		cross.forEach(item => { item.p1Side = 'overlay'; item.p2Side = 'base' })
		result.overlayChart = partnerChart
		result.wheelAspects = cross
		result.signals = makeSignalsFromCross(cross, 6)
		result.partnerProfile = partnerProfile
		return result
	}

	throw new Error('暂不支持这种盘式')
}

export function buildAiSummary(variant) {
	if (!variant || !variant.chart) return ''
	const chart = variant.chart
	const lines = []
	lines.push('盘式：' + variant.title)
	if (variant.targetDate && variant.kind !== 'natal') {
		lines.push('目标时间：' + variant.targetDate + ' ' + (variant.targetTime || ''))
	}
	if (variant.exactDate) lines.push('返照时间：' + variant.exactDate + ' ' + variant.exactTime)
	if (variant.dateTimeLine) lines.push(variant.dateTimeLine)
	lines.push('姓名：' + (chart.profile && chart.profile.name))
	lines.push('出生：' + (chart.profile && chart.profile.birthDate) + ' ' + (chart.profile && chart.profile.birthTime) + ' ' + (chart.profile && chart.profile.city))
	lines.push('设置：' + chart.modeLabel + '模式，' + chart.houseSystemLabel + '，' + chart.zodiacLabel)
	if (chart.sun) lines.push('太阳：' + chart.sun.signName + ' ' + chart.sun.degreeText)
	if (chart.moon) lines.push('月亮：' + chart.moon.signName + ' ' + chart.moon.degreeText)
	if (chart.ascendant) lines.push('上升：' + chart.ascendant.signName + ' ' + chart.ascendant.degreeText)
	lines.push('落点：')
	chart.placements.forEach(item => {
		lines.push('- ' + item.name + '：' + item.signName + ' ' + item.degreeText + (item.houseId ? '，第' + item.houseId + '宫' : '') + (item.retrograde ? '，逆行' : ''))
	})
	if (chart.aspects.length) {
		lines.push('主要相位：')
		chart.aspects.slice(0, 24).forEach(item => {
			lines.push('- ' + item.p1Name + item.short + item.p2Name + '，容许度 ' + item.orbText)
		})
	}
	if (variant.signals.length) {
		lines.push('盘面提示：')
		variant.signals.forEach(item => { lines.push('- ' + item.title + '：' + item.text) })
	}
	if (variant.ring && variant.ring.info) lines.push(variant.ring.info)
	if (variant.locationLabel) lines.push('重置地点：' + variant.locationLabel)
	return lines.join('\n')
}

// 基础解读只需要能支撑 250–350 字的精简盘面，避免把完整参数表与所有相位都发给模型。
export function buildBasicAiSummary(variant) {
	if (!variant || !variant.chart) return ''
	const chart = variant.chart
	const compact = placement => placement.name + ' ' + placement.signName +
		(placement.houseId ? ' 第' + placement.houseId + '宫' : '') +
		(placement.retrograde ? ' 逆行' : '')
	const lines = []
	lines.push('盘式：' + variant.title)
	lines.push('核心：' + ['sun', 'moon', 'ascendant'].map(key => chart[key]).filter(Boolean).map(compact).join('；'))
	const points = chart.placements.filter(item => item.kind !== 'angle').map(compact)
	if (points.length) lines.push('落点：' + points.join('；'))
	const aspects = chart.aspects.slice().sort((a, b) => a.orb - b.orb).slice(0, 10)
	if (aspects.length) {
		lines.push('关键相位：' + aspects.map(item =>
			item.p1Name + item.short + item.p2Name + ' ' + item.orbText
		).join('；'))
	}
	return lines.join('\n')
}
