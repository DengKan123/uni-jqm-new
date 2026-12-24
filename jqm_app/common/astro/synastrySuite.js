// 双人合盘盘式：比较盘 / 组合盘 / 时空盘 / 马盘，以及它们的次限、三限推运。
// 采用现有天文引擎 computeChart 的真实计算结果，不写死落点。
import { computeChart, crossAspects, zodiacPosition, houseIdForLongitude } from './chart.js'
import { normalizeSettings } from './settings.js'
import { SIGN_BY_KEY, OBJECT_BY_KEY } from './data.js'
import { stampFromParts, targetDateString, targetTimeString } from './variants.js'

const DAY_MS = 86400000
const YEAR_DAYS = 365.2422
const LUNAR_MONTH_DAYS = 27.321661

// 与截图中的横排 tab 顺序一致。
export const SYNASTRY_TYPES = [
	{ key: 'compareA', label: '比较盘A' },
	{ key: 'compareB', label: '比较盘B' },
	{ key: 'composite', label: '组合盘' },
	{ key: 'marksA', label: '马盘A' },
	{ key: 'marksB', label: '马盘B' },
	{ key: 'davison', label: '时空盘' },
	{ key: 'compositeTertiary', label: '组合三限' },
	{ key: 'compositeSecondary', label: '组合次限' },
	{ key: 'marksATertiary', label: '马盘A三限' },
	{ key: 'marksBTertiary', label: '马盘B三限' },
	{ key: 'marksASecondary', label: '马盘A次限' },
	{ key: 'marksBSecondary', label: '马盘B次限' },
	{ key: 'davisonTertiary', label: '时空三限' },
	{ key: 'davisonSecondary', label: '时空次限' },
	{ key: 'natalA', label: '本命盘A' },
	{ key: 'natalB', label: '本命盘B' }
]

export const SYNASTRY_TYPE_BY_KEY = SYNASTRY_TYPES.reduce((map, item) => {
	map[item.key] = item
	return map
}, {})

export const PROGRESSED_SYNASTRY_KEYS = [
	'compositeTertiary', 'compositeSecondary', 'marksATertiary', 'marksBTertiary',
	'marksASecondary', 'marksBSecondary', 'davisonTertiary', 'davisonSecondary'
]

export const MARKS_BASE_KEYS = ['marksA', 'marksB']

function midpointAngle(a, b) {
	const diff = ((b - a + 540) % 360) - 180
	return (a + diff / 2 + 360) % 360
}

function profileAtStamp(profile, stamp, label) {
	return Object.assign({}, profile, {
		name: label || profile.name,
		birthDate: targetDateString(stamp),
		birthTime: targetTimeString(stamp)
	})
}

function midpointProfile(a, b, label) {
	const sa = stampFromParts(a.birthDate, a.birthTime)
	const sb = stampFromParts(b.birthDate, b.birthTime)
	if (!Number.isFinite(sa) || !Number.isFinite(sb)) throw new Error('请先选择两位拥有完整出生信息的档案')
	const stamp = Math.round((sa + sb) / 2 / 60000) * 60000
	return {
		id: 'davison-' + a.id + '-' + b.id,
		name: label,
		gender: '',
		birthDate: targetDateString(stamp),
		birthTime: targetTimeString(stamp),
		city: '时空中点',
		lat: (Number(a.lat) + Number(b.lat)) / 2,
		lng: (Number(a.lng) + Number(b.lng)) / 2
	}
}

function marksProfile(a, b, forA) {
	const davison = midpointProfile(a, b, (a.name || '') + ' + ' + (b.name || ''))
	const target = forA ? a : b
	const st = stampFromParts(target.birthDate, target.birthTime)
	const sd = stampFromParts(davison.birthDate, davison.birthTime)
	const stamp = Math.round((st + sd) / 2 / 60000) * 60000
	return {
		id: 'marks-' + (forA ? 'a' : 'b') + '-' + a.id + '-' + b.id,
		name: target.name,
		gender: target.gender || '',
		birthDate: targetDateString(stamp),
		birthTime: targetTimeString(stamp),
		city: 'Marks中点',
		lat: (Number(target.lat) + Number(davison.lat)) / 2,
		lng: (Number(target.lng) + Number(davison.lng)) / 2
	}
}

function progressedProfileAt(profile, targetDate, targetTime, tertiary, label) {
	const birth = stampFromParts(profile.birthDate, profile.birthTime)
	const target = stampFromParts(targetDate, targetTime)
	if (!Number.isFinite(birth) || !Number.isFinite(target)) throw new Error('日期时间格式不正确')
	const ageDays = (target - birth) / DAY_MS
	if (ageDays < 0) throw new Error('目标时间需要晚于起点出生时间')
	const progressedDays = tertiary ? ageDays / LUNAR_MONTH_DAYS : ageDays / YEAR_DAYS
	const stamp = Math.round((birth + progressedDays * DAY_MS) / 60000) * 60000
	return profileAtStamp(profile, stamp, label || profile.name)
}

function withPlacementHouse(placement, chart) {
	const houseId = houseIdForLongitude(chart, placement.longitude)
	const house = chart.houses.find(item => item.id === houseId)
	return Object.assign({}, placement, {
		houseId,
		houseName: house ? house.name : placement.houseName || ''
	})
}

function makeCompositeChart(a, b, settings) {
	const houses = a.houses.map((house, index) => {
		const other = b.houses[index] || house
		const cusp = midpointAngle(house.cuspLongitude, other.cuspLongitude)
		const z = zodiacPosition(cusp)
		const sign = z.sign
		const rulerKey = settings.mode === 'classical' ? sign.rulerClassical : sign.rulerModern
		const ruler = OBJECT_BY_KEY[rulerKey]
		return Object.assign({}, house, {
			cuspLongitude: cusp,
			signKey: sign.key, signName: sign.name, signShort: sign.short, signGlyph: sign.glyph,
			signColor: sign.color, degreeText: z.degreeText, signDegreeText: z.signDegreeText,
			rulerKey, rulerName: ruler ? ruler.name : house.rulerName,
			rulerGlyph: ruler ? ruler.glyph : house.rulerGlyph,
			rulerColor: ruler ? ruler.color : house.rulerColor
		})
	})
	const baseHouses = { houses }
	const secondByKey = {}
	b.allPlacements.forEach(item => { secondByKey[item.key] = item })
	const allPlacements = a.allPlacements.filter(item => secondByKey[item.key]).map(item => {
		const other = secondByKey[item.key]
		const longitude = midpointAngle(item.longitude, other.longitude)
		const z = zodiacPosition(longitude)
		const sign = z.sign
		return Object.assign({}, item, {
			longitude,
			signKey: sign.key, signName: sign.name, signShort: sign.short, signGlyph: sign.glyph,
			signColor: sign.color, element: sign.element,
			degreeText: z.degreeText, signDegreeText: z.signDegreeText,
			retrograde: !!item.retrograde && !!other.retrograde
		})
	}).map(item => withPlacementHouse(item, baseHouses))
	const visible = allPlacements.filter(item => settings.visible[item.key] !== false)
	const seen = new Set()
	const aspects = crossAspects(visible, visible, settings).filter(item => {
		if (item.p1Key === item.p2Key) return false
		const key = [item.p1Key, item.p2Key].sort().join('|') + '|' + item.aspectKey
		if (seen.has(key)) return false
		seen.add(key)
		return true
	})
	const byKey = {}
	visible.forEach(item => { byKey[item.key] = item })
	const asc = byKey.ascendant || a.ascendant
	const mc = byKey.midheaven || a.midheaven
	const sun = byKey.sun || a.sun
	const moon = byKey.moon || a.moon
	return Object.assign({}, a, {
		profile: Object.assign({}, a.profile, { name: '组合中点' }),
		allPlacements, placements: visible, houses, aspects,
		sun, moon, ascendant: asc, midheaven: mc,
		sunSign: sun ? SIGN_BY_KEY[sun.signKey] : null,
		moonSign: moon ? SIGN_BY_KEY[moon.signKey] : null,
		ascSign: asc ? SIGN_BY_KEY[asc.signKey] : null,
		chartRulerName: byKey.ascendant ? (OBJECT_BY_KEY[(settings.mode === 'classical' ? asc.signKey && SIGN_BY_KEY[asc.signKey].rulerClassical : asc.signKey && SIGN_BY_KEY[asc.signKey].rulerModern)] || {}).name || a.chartRulerName : a.chartRulerName
	})
}

function progressedChart(profile, targetDate, targetTime, tertiary, settings) {
	const progressed = progressedProfileAt(profile, targetDate, targetTime, tertiary)
	return computeChart(progressed, settings)
}

function titleFor(type, a, b) {
	const an = a ? a.name : ''
	const bn = b ? b.name : ''
	switch (type) {
		case 'natalA': return '本命盘 ' + an
		case 'natalB': return '本命盘 ' + bn
		case 'compareA': return '比较盘 ' + bn + ' in ' + an
		case 'compareB': return '比较盘 ' + an + ' in ' + bn
		case 'composite': return '组合中点盘'
		case 'compositeSecondary': return '组合次限盘'
		case 'compositeTertiary': return '组合三限盘'
		case 'davison': return '时空中点盘'
		case 'davisonSecondary': return '时空次限盘'
		case 'davisonTertiary': return '时空三限盘'
		case 'marksA': return 'Marks盘 ' + an
		case 'marksB': return 'Marks盘 ' + bn
		case 'marksASecondary': return 'Marks次限盘 ' + an
		case 'marksBSecondary': return 'Marks次限盘 ' + bn
		case 'marksATertiary': return 'Marks三限盘 ' + an
		case 'marksBTertiary': return 'Marks三限盘 ' + bn
		default: return '合盘'
	}
}

function readingTitleFor(type) {
	switch (type) {
		case 'natalA':
		case 'natalB': return '本命解读'
		case 'compareA':
		case 'compareB': return '比较盘解读'
		case 'composite': return '组合盘解读'
		case 'compositeSecondary': return '组合次限解读'
		case 'compositeTertiary': return '组合三限解读'
		case 'davison': return '时空盘解读'
		case 'davisonSecondary': return '时空次限解读'
		case 'davisonTertiary': return '时空三限解读'
		case 'marksA':
		case 'marksB': return '马盘解读'
		case 'marksASecondary': return '马盘A次限解读'
		case 'marksBSecondary': return '马盘B次限解读'
		case 'marksATertiary': return '马盘A三限解读'
		case 'marksBTertiary': return '马盘B三限解读'
		default: return '合盘解读'
	}
}

export function buildSynastryVariant(options) {
	const { type, profileA, profileB, targetDate, targetTime, settings: inputSettings } = options
	const settings = normalizeSettings(inputSettings)
	if (!profileA || !profileB || profileA.id === profileB.id) throw new Error('合盘需要选择两位不同的档案')
	const a = computeChart(profileA, settings)
	const b = computeChart(profileB, settings)
	let chart = a
	let overlayChart = null
	let wheelAspects = null
	const progressed = PROGRESSED_SYNASTRY_KEYS.indexOf(type) !== -1
	const tertiary = type.indexOf('Tertiary') !== -1
	const makeDavison = () => computeChart(midpointProfile(profileA, profileB, profileA.name + ' + ' + profileB.name), settings)
	const makeMarks = forA => computeChart(marksProfile(profileA, profileB, forA), settings)
	if (type === 'natalB') chart = b
	else if (type === 'compareA') { chart = a; overlayChart = b; wheelAspects = crossAspects(a.placements, b.placements, settings) }
	else if (type === 'compareB') { chart = b; overlayChart = a; wheelAspects = crossAspects(b.placements, a.placements, settings) }
	else if (type === 'composite') chart = makeCompositeChart(a, b, settings)
	else if (type === 'compositeSecondary' || type === 'compositeTertiary') {
		const pa = progressedChart(profileA, targetDate, targetTime, tertiary, settings)
		const pb = progressedChart(profileB, targetDate, targetTime, tertiary, settings)
		chart = makeCompositeChart(pa, pb, settings)
	}
	else if (type === 'davison') chart = makeDavison()
	else if (type === 'davisonSecondary' || type === 'davisonTertiary') {
		const base = midpointProfile(profileA, profileB, '时空盘中点')
		chart = progressedChart(base, targetDate, targetTime, tertiary, settings)
	}
	else if (type === 'marksA' || type === 'marksB') chart = makeMarks(type === 'marksA')
	else if (['marksASecondary', 'marksATertiary', 'marksBSecondary', 'marksBTertiary'].indexOf(type) !== -1) {
		const base = marksProfile(profileA, profileB, type.indexOf('marksA') === 0)
		chart = progressedChart(base, targetDate, targetTime, tertiary, settings)
	}
	if (!chart) throw new Error('当前合盘盘式计算失败')
	return {
		key: type,
		label: (SYNASTRY_TYPE_BY_KEY[type] || {}).label || '',
		title: titleFor(type, profileA, profileB),
		readingTitle: readingTitleFor(type),
		chart,
		overlayChart,
		wheelAspects,
		natalA: a,
		natalB: b,
		isProgressed: progressed,
		unitLabel: progressed ? (tertiary ? '月' : '年') : '',
		targetDate: progressed ? targetDate : '',
		targetTime: progressed ? targetTime : ''
	}
}

export function synastryTypeLabel(key) {
	return (SYNASTRY_TYPE_BY_KEY[key] || {}).label || ''
}

function chartBrief(chart) {
	if (!chart) return {}
	const names = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto']
	const points = ['ascendant', 'midheaven']
	const positions = chart.placements.filter(item => names.indexOf(item.key) !== -1 || points.indexOf(item.key) !== -1)
		.map(item => item.name + ' ' + item.signName + ' ' + item.degreeText + (item.houseId ? '（' + item.houseId + '宫）' : ''))
	return {
		positions,
		aspects: chart.aspects.slice(0, 8).map(item => item.p1Name + item.short + item.p2Name + '（' + item.orbText + '）')
	}
}

export function buildSynastrySummary(variant, profileA, profileB) {
	const type = variant.key
	const summary = {
		scene: type,
		label: variant.label,
		targetDate: variant.isProgressed ? variant.targetDate : '',
		targetTime: variant.isProgressed ? variant.targetTime : '',
		mode: variant.chart.modeLabel,
		houseSystem: variant.chart.houseSystemLabel,
		zodiac: variant.chart.zodiacLabel,
		personA: profileA.name,
		personB: profileB.name,
		chartTitle: variant.title,
		chart: chartBrief(variant.chart)
	}
	if (type === 'compareA' || type === 'compareB') {
		const cross = variant.wheelAspects || []
		summary.crossAspects = cross.slice(0, 10).map(item =>
			item.p1Name + item.short + item.p2Name + '（' + item.orbText + '）')
		summary.innerA = chartBrief(variant.natalA)
		summary.innerB = chartBrief(variant.natalB)
	}
	if (type === 'marksA' || type === 'marksB') {
		summary.perspective = type === 'marksA' ? profileA.name : profileB.name
		summary.other = type === 'marksA' ? profileB.name : profileA.name
	}
	if (variant.isProgressed) summary.progressType = type.indexOf('Tertiary') !== -1 ? '三限（一日折一月）' : '次限（一日折一年）'
	return JSON.stringify(summary)
}
