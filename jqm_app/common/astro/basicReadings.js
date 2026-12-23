// 测测式「基础解读」的数据准备：
// 先从当前盘面找出真正被引动的宫位 / 相位，并算出大致起止时间；
// 文案与短标题再交给后端 AI 生成（见 buildBasicReadingInput 的返回值）。
import { computeChart, houseIdForLongitude } from './chart.js'
import { normalizeSettings } from './settings.js'
import {
	CHART_TYPE_BY_KEY, stampFromParts,
	targetDateString, targetTimeString
} from './variants.js'

const DAY_MS = 86400000
const YEAR_DAYS = 365.2422
const LUNAR_MONTH_DAYS = 27.321661
const MAX_YEARS = 80

/** 有结构化「基础解读」的盘式（与用户截图里的六种一致）。 */
export const STRUCTURED_BASIC_KINDS = ['natal', 'transit', 'tertiary', 'secondary', 'lunarReturn', 'solarReturn']

/** 首屏默认展示的卡片数；其余收在「更多解读」。 */
export const BASIC_INITIAL_VISIBLE = {
	transit: 3,
	tertiary: 3,
	secondary: 2,
	lunarReturn: 1,
	solarReturn: 1
}

const ELEMENT_ORDER = ['火', '土', '风', '水']
const ELEMENT_META = {
	火: { type: '动力型', color: '#ff9b9f' },
	土: { type: '物质型', color: '#f5c178' },
	风: { type: '社交型', color: '#8edcae' },
	水: { type: '情感型', color: '#7cc7ee' }
}
const ELEMENT_KEYS = { 火: 'fire', 土: 'earth', 风: 'air', 水: 'water' }
const POLARITY_META = {
	active: { typeLabel: '主动型', signLabel: '阳性星座', color: '#ff9b9f' },
	passive: { typeLabel: '被动型', signLabel: '阴性星座', color: '#7cc7ee' }
}

const WEIGHT = {
	sun: 14, moon: 14, mercury: 8, venus: 9, mars: 9, jupiter: 8, saturn: 8,
	uranus: 4, neptune: 4, pluto: 5, ascendant: 7, midheaven: 5,
	northnode: 2, southnode: 1, lilith: 2, chiron: 3
}

const TRANSIT_HOUSE_STEP = {
	moon: 0.3, sun: 1.5, mercury: 1, venus: 1.5, mars: 3, jupiter: 15,
	saturn: 35, uranus: 120, neptune: 180, pluto: 250
}

function weightOf(key) {
	return WEIGHT[key] || 3
}

function profileAtStamp(profile, stamp) {
	return Object.assign({}, profile, {
		birthDate: targetDateString(stamp),
		birthTime: targetTimeString(stamp)
	})
}

function angularSeparation(first, second) {
	const diff = Math.abs(first - second) % 360
	return diff > 180 ? 360 - diff : diff
}

function aspectGap(firstLongitude, secondLongitude, angle) {
	return Math.abs(angularSeparation(firstLongitude, secondLongitude) - angle)
}

function hasLongitude(placement) {
	return placement && Number.isFinite(placement.longitude)
}

// ---------------------------------------------------------------------------
// 本命：测测式的元素分布 + 主导类型
// ---------------------------------------------------------------------------

export function buildNatalElementProfile(chart) {
	const counts = { 火: 0, 土: 0, 风: 0, 水: 0 }
	const planets = chart.placements.filter(item => item.kind === 'planet')
	planets.forEach(item => {
		if (counts[item.element] !== undefined) counts[item.element]++
	})
	const total = ELEMENT_ORDER.reduce((sum, key) => sum + counts[key], 0)
	const raw = ELEMENT_ORDER.map(element => total ? counts[element] * 100 / total : 0)
	const percent = raw.map(value => Math.floor(value))
	let remainder = 100 - percent.reduce((sum, value) => sum + value, 0)
	const order = raw.map((value, index) => ({ index, fraction: value - percent[index] }))
		.sort((a, b) => b.fraction - a.fraction)
	for (let i = 0; remainder > 0 && i < order.length; i++, remainder--) {
		percent[order[i].index]++
	}
	let dominant = ELEMENT_ORDER[0]
	ELEMENT_ORDER.forEach(element => {
		if (counts[element] > counts[dominant]) dominant = element
	})
	const meta = ELEMENT_META[dominant]
	return {
		total,
		dominant,
		elementKey: ELEMENT_KEYS[dominant],
		typeLabel: meta.type,
		headline: '[' + (chart.profile.name || '你') + '] 是' + meta.type +
			'（' + dominant + '象星座占比大）',
		stats: ELEMENT_ORDER.map((element, index) => ({
			element,
			percent: percent[index],
			count: counts[element],
			key: ELEMENT_KEYS[element],
			type: ELEMENT_META[element].type,
			color: ELEMENT_META[element].color
		}))
	}
}

/** 本命性格维度：按元素占比归并阳性（火/风）与阴性（土/水）星座。 */
export function buildNatalPolarityProfile(chart) {
	const elements = buildNatalElementProfile(chart)
	const percentOf = keys => keys.reduce((sum, element) => {
		const item = elements.stats.find(row => row.element === element)
		return sum + (item ? item.percent : 0)
	}, 0)
	const activePercent = percentOf(['火', '风'])
	const passivePercent = percentOf(['土', '水'])
	const dominant = activePercent >= passivePercent ? 'active' : 'passive'
	const meta = POLARITY_META[dominant]
	return {
		dominant,
		typeLabel: meta.typeLabel,
		signLabel: meta.signLabel,
		color: meta.color,
		activePercent,
		passivePercent,
		headline: '[' + (chart.profile.name || '你') + '] 是' + meta.typeLabel +
			'（' + meta.signLabel + '占比大）',
		stats: [
			Object.assign({ key: 'active', percent: activePercent }, POLARITY_META.active, {
				signLabel: '阳性星座', typeLabel: '主动型'
			}),
			Object.assign({ key: 'passive', percent: passivePercent }, POLARITY_META.passive, {
				signLabel: '阴性星座', typeLabel: '被动型'
			})
		]
	}
}

function compactPlacement(item) {
	let text = item.name + ' ' + item.signName + (item.houseId ? ' 第' + item.houseId + '宫' : '')
	if (item.retrograde) text += ' 逆行'
	return text
}

function compactAspect(item) {
	return item.p1Name + item.short + item.p2Name + '（容许度 ' + item.orbText + '）'
}

function buildNatalInput(variant) {
	const chart = variant.chart
	const elementProfile = buildNatalElementProfile(chart)
	const polarityProfile = buildNatalPolarityProfile(chart)
	const coreKeys = ['sun', 'moon', 'ascendant', 'midheaven']
	const core = coreKeys.map(key => chart[key]).filter(Boolean).map(compactPlacement)
	const placements = chart.placements.filter(item => item.kind !== 'angle').map(compactPlacement)
	const aspects = chart.aspects.slice().sort((a, b) => a.orb - b.orb).slice(0, 10).map(compactAspect)
	return {
		layout: 'natal-elements',
		mode: 'natal',
		modeLabel: '本命',
		name: chart.profile.name,
		headline: elementProfile.headline,
		elementProfile,
		polarityProfile,
		core,
		placements,
		aspects
	}
}

// ---------------------------------------------------------------------------
// 通用：活跃时间窗与文案
// ---------------------------------------------------------------------------

function searchBoundary(active, originStamp, direction, initialDays, maxYears = MAX_YEARS) {
	const limitMs = maxYears * 365.25 * DAY_MS
	let step = initialDays * DAY_MS
	let inside = originStamp
	let outside = null
	while (step <= limitMs) {
		const stamp = originStamp + direction * step
		let isActive = false
		try {
			isActive = active(stamp)
		} catch (e) {
			return null
		}
		if (!isActive) {
			outside = stamp
			break
		}
		step *= 1.6
	}
	if (outside === null) return null
	for (let i = 0; i < 18; i++) {
		const middle = (inside + outside) / 2
		let isActive = false
		try {
			isActive = active(middle)
		} catch (e) {
			return null
		}
		if (isActive) inside = middle
		else outside = middle
	}
	return Math.round((inside + outside) / 2 / 60000) * 60000
}

function formatSpan(days) {
	if (days < 1) return Math.max(1, Math.round(days * 24)) + '小时'
	if (days < 30) return Math.max(1, Math.round(days)) + '天'
	if (days < 365) return Math.max(1, Math.round(days / 30)) + '个月'
	return Math.max(1, Math.round(days / 365)) + '年'
}

function windowDescription(startStamp, endStamp, nowStamp) {
	if (!Number.isFinite(startStamp) || !Number.isFinite(endStamp)) {
		return { timeLabel: '当前正处于这个阶段', progress: null }
	}
	const startDays = (nowStamp - startStamp) / DAY_MS
	const endDays = (endStamp - nowStamp) / DAY_MS
	const left = startDays < 1 ? '刚刚开始' : '已开始' + formatSpan(startDays)
	const right = endDays < 1 ? '今天结束' : formatSpan(endDays) + '后结束'
	const progress = endStamp > startStamp
		? Math.max(0, Math.min(1, (nowStamp - startStamp) / (endStamp - startStamp)))
		: 0.5
	return { timeLabel: left + '，' + right + '。', progress: Number(progress.toFixed(3)) }
}

function attachWindow(hit, active, nowStamp, initialDays, maxYears = MAX_YEARS) {
	const start = searchBoundary(active, nowStamp, -1, initialDays, maxYears)
	const end = searchBoundary(active, nowStamp, 1, initialDays, maxYears)
	const description = windowDescription(start, end, nowStamp)
	const result = Object.assign({}, hit, description)
	delete result.active
	return result
}

function pickByFocus(sorted, max) {
	const picked = []
	const seen = new Set()
	const focusUsed = new Set()
	for (const item of sorted) {
		if (picked.length >= max) break
		if (seen.has(item.uid) || focusUsed.has(item.focus)) continue
		seen.add(item.uid)
		focusUsed.add(item.focus)
		picked.push(item)
	}
	if (picked.length < max) {
		for (const item of sorted) {
			if (picked.length >= max) break
			if (seen.has(item.uid)) continue
			seen.add(item.uid)
			picked.push(item)
		}
	}
	return picked
}

export function buildBasicCommon(variant) {
	const chart = variant.chart
	return {
		mode: variant.kind,
		modeLabel: (CHART_TYPE_BY_KEY[variant.kind] || {}).name || '',
		name: chart.profile.name,
		target: variant.targetDate + ' ' + (variant.targetTime || ''),
		settings: chart.modeLabel + '模式 · ' + chart.houseSystemLabel + ' · ' + chart.zodiacLabel
	}
}

// ---------------------------------------------------------------------------
// 行运：过宫 / 行运与本命形成相位
// ---------------------------------------------------------------------------

function buildTransitInput(variant, includeWindows = true) {
	const chart = variant.chart
	const settings = normalizeSettings(chart.settings)
	const overlay = variant.overlayChart
	const targetStamp = stampFromParts(variant.targetDate, variant.targetTime)
	const cache = new Map()
	const chartAt = stamp => {
		const key = Math.round(stamp / 60000)
		if (cache.has(key)) return cache.get(key)
		const next = computeChart(profileAtStamp(chart.profile, stamp), settings)
		cache.set(key, next)
		return next
	}
	const baseMap = {}
	chart.placements.forEach(item => { baseMap[item.key] = item })
	const overlayMap = {}
	overlay.placements.forEach(item => { overlayMap[item.key] = item })

	// 行运行星落本命宫位
	const houses = overlay.placements
		.filter(item => item.kind === 'planet')
		.map(item => {
			const houseId = houseIdForLongitude(chart, item.longitude)
			if (!houseId) return null
			const angular = [1, 4, 7, 10].indexOf(houseId) !== -1
			const focus = item.key
			const score = weightOf(item.key) + (angular ? 2.5 : 0)
			const uid = 'house-' + item.key + '-' + houseId
			const hits = {
				uid,
				focus,
				score,
				hit: {
					id: 'transit-' + uid,
					trigger: item.name + houseId + '宫',
					fact: '行运的' + item.name + '在' + item.signName + ' ' + item.degreeText +
						'，落入本命第' + houseId + '宫' + (item.retrograde ? '（逆行）' : '') + '。',
					hint: '这是行运行星经过本命宫位带来的阶段主题。'
				},
				active: stamp => {
					const current = chartAt(stamp)
					const placement = current.placements.find(entry => entry.key === item.key)
					return hasLongitude(placement) && houseIdForLongitude(chart, placement.longitude) === houseId
				},
				initialDays: TRANSIT_HOUSE_STEP[item.key] || 1
			}
			return hits
		})
		.filter(Boolean)
		.sort((a, b) => b.score - a.score)

	// 行运与本命之间的跨盘相位
	const cross = (variant.wheelAspects || []).filter(item =>
		item.p1Side === 'overlay' && item.p2Side === 'base' && item.p1Kind === 'planet'
	)
	const aspects = cross.map(item => {
		const p1 = overlayMap[item.p1Key]
		const p2 = baseMap[item.p2Key]
		const limit = Number(settings.aspects[item.aspectKey] && settings.aspects[item.aspectKey].orb) || 5
		const tight = Math.max(0, 1 - item.orb / Math.max(limit, 0.01))
		const focus = weightOf(item.p1Key) >= weightOf(item.p2Key) ? item.p1Key : item.p2Key
		const uid = 'aspect-' + item.aspectKey + '-' + item.p1Key + '-' + item.p2Key
		return {
			uid,
			focus,
			score: weightOf(item.p1Key) + weightOf(item.p2Key) + tight * 3,
			hit: {
				id: 'transit-' + uid,
				trigger: item.p1Name + item.short + item.p2Name,
				fact: '行运的' + item.p1Name + (p1 ? '在' + p1.signName + ' ' + p1.degreeText : '') +
					'，与本命' + item.p2Name + (p2 ? '（' + p2.signName + ' ' + p2.degreeText + '）' : '') +
					'形成' + item.name + '，容许度 ' + item.orbText + '。',
				hint: '这是行运行星触发本命落点的相位。'
			},
			active: stamp => {
				const current = chartAt(stamp)
				const transitPlacement = current.placements.find(entry => entry.key === item.p1Key)
				return hasLongitude(transitPlacement) &&
					aspectGap(transitPlacement.longitude, item.p2Longitude, item.angle) <= limit + 1e-6
			},
			initialDays: 0.5
		}
	}).sort((a, b) => b.score - a.score)

	const selected = []
	const used = new Set()
	const take = candidate => {
		if (!candidate || used.has(candidate.uid)) return
		used.add(candidate.uid)
		selected.push(candidate)
	}
	if (houses[0]) take(houses[0])
	if (aspects[0]) take(aspects[0])
	if (aspects[0]) {
		const differentFocus = aspects.find(item => item.focus !== aspects[0].focus)
		if (differentFocus) take(differentFocus)
	}
	if (houses[0]) {
		const differentHouse = houses.find(item => item.focus !== houses[0].focus)
		if (differentHouse) take(differentHouse)
	}
	while (selected.length < 4) {
		const next = aspects.find(item => !used.has(item.uid)) || houses.find(item => !used.has(item.uid))
		if (!next) break
		take(next)
	}
	const hits = selected.slice(0, 4).map(item => includeWindows
		? attachWindow(item.hit, item.active, targetStamp, item.initialDays, MAX_YEARS)
		// 读取今日服务端缓存时先把内容显示出来，不再为进度条重跑多年时间窗搜索。
		: Object.assign({}, item.hit, { timeLabel: '', progress: null }))
	return Object.assign(buildBasicCommon(variant), {
		layout: 'basic-cards',
		hits
	})
}

// ---------------------------------------------------------------------------
// 次限 / 三限：推运盘内部的当令相位
// ---------------------------------------------------------------------------

function makeProgressedChartAt(kind, profile, settings, birthStamp) {
	const cache = new Map()
	return stamp => {
		const key = Math.round(stamp / 60000)
		if (cache.has(key)) return cache.get(key)
		const ageDays = (stamp - birthStamp) / DAY_MS
		const progressedDays = kind === 'secondary'
			? ageDays / YEAR_DAYS
			: ageDays / LUNAR_MONTH_DAYS
		const progressedStamp = Math.round((birthStamp + progressedDays * DAY_MS) / 60000) * 60000
		const next = computeChart(profileAtStamp(profile, progressedStamp), settings)
		cache.set(key, next)
		return next
	}
}

function polarityOfAspect(aspect) {
	if (aspect.aspectKey === 'sextile' || aspect.aspectKey === 'trine') return '正相'
	if (aspect.aspectKey === 'square' || aspect.aspectKey === 'opposition') return '负相'
	if (aspect.aspectKey === 'conjunction') return '合相'
	return aspect.short
}

function buildProgressedInput(variant, includeWindows = true) {
	const chart = variant.chart
	const settings = normalizeSettings(chart.settings)
	const prefix = variant.kind === 'secondary' ? '次限' : '三限'
	const sourceProfile = variant.sourceProfile || chart.profile
	const birthStamp = stampFromParts(sourceProfile.birthDate, sourceProfile.birthTime)
	const targetStamp = stampFromParts(variant.targetDate, variant.targetTime)
	const chartAt = makeProgressedChartAt(variant.kind, sourceProfile, settings, birthStamp)
	const map = {}
	chart.placements.forEach(item => { map[item.key] = item })
	const activeAspects = chart.aspects.filter(item =>
		(item.p1Kind === 'planet' || item.p2Kind === 'planet')
	)
	const sorted = activeAspects.map(item => {
		const focusKey = weightOf(item.p1Key) >= weightOf(item.p2Key) ? item.p1Key : item.p2Key
		const limit = Number(settings.aspects[item.aspectKey] && settings.aspects[item.aspectKey].orb) || 5
		const tight = Math.max(0, 1 - item.orb / Math.max(limit, 0.01))
		return {
			uid: item.id,
			focus: focusKey,
			score: weightOf(item.p1Key) + weightOf(item.p2Key) + tight * 2,
			aspect: item
		}
	}).sort((a, b) => b.score - a.score)
	const selected = pickByFocus(sorted, 4)
	const hits = selected.map(item => {
		const aspect = item.aspect
		const p1 = map[aspect.p1Key]
		const p2 = map[aspect.p2Key]
		const limit = Number(settings.aspects[aspect.aspectKey] && settings.aspects[aspect.aspectKey].orb) || 5
		const active = stamp => {
			const current = chartAt(stamp)
			const a = current.placements.find(entry => entry.key === aspect.p1Key)
			const b = current.placements.find(entry => entry.key === aspect.p2Key)
			if (!hasLongitude(a) || !hasLongitude(b)) return false
			return aspectGap(a.longitude, b.longitude, aspect.angle) <= limit + 1e-6
		}
		const hit = {
			id: variant.kind + '-aspect-' + aspect.id,
			trigger: prefix + aspect.p1Name + polarityOfAspect(aspect) + aspect.p2Name,
			fact: prefix + '盘：' + aspect.p1Name + (p1 ? '在' + p1.signName + ' ' + p1.degreeText + '，' : '') +
				aspect.p2Name + (p2 ? '在' + p2.signName + ' ' + p2.degreeText + '，' : '') +
				'形成' + aspect.name + '，容许度 ' + aspect.orbText + '。',
			hint: variant.kind === 'secondary'
				? '这是次限盘内部正在发挥作用的阶段相位。'
				: '这是三限盘内部正在起作用的月度节奏相位。'
		}
		if (!includeWindows) return Object.assign({}, hit, { timeLabel: '', progress: null })
		return attachWindow(hit, active, targetStamp, variant.kind === 'secondary' ? 30 : 7,
			variant.kind === 'secondary' ? 80 : 30)
	})
	return Object.assign(buildBasicCommon(variant), {
		layout: 'basic-cards',
		hits
	})
}

// ---------------------------------------------------------------------------
// 日返 / 月返：返照盘的当令落点
// ---------------------------------------------------------------------------

function returnDateTimeLabel(exactDate, exactTime) {
	const parts = String(exactDate || '').split('.')
	if (parts.length !== 3) return String(exactDate || '') + ' ' + exactTime
	return Number(parts[0]) + '/' + Number(parts[1]) + '/' + Number(parts[2]) + ' ' + exactTime
}

function buildReturnInput(variant) {
	const chart = variant.chart
	const prefix = variant.kind === 'solarReturn' ? '日返' : '月返'
	const primaryKey = variant.kind === 'solarReturn' ? 'sun' : 'moon'
	const otherKey = primaryKey === 'sun' ? 'moon' : 'sun'
	const duration = variant.kind === 'solarReturn' ? '一年' : '一个月'
	const timeLabel = returnDateTimeLabel(variant.exactDate, variant.exactTime) + '开始，持续' + duration
	const targetStamp = stampFromParts(variant.targetDate, variant.targetTime)
	const primary = chart[primaryKey] || chart.placements.find(item => item.key === primaryKey)
	const other = chart[otherKey] || chart.placements.find(item => item.key === otherKey)
	const placementPool = []
	chart.placements
		.filter(item => item.kind === 'planet')
		.forEach(item => {
			const houseId = item.houseId
			if (!houseId) return
			const angular = [1, 4, 7, 10].indexOf(houseId) !== -1
			placementPool.push({
				uid: 'placement-' + item.key,
				focus: item.key,
				score: weightOf(item.key) + (angular ? 3 : 0),
				hit: {
					id: variant.kind + '-placement-' + item.key + '-' + houseId,
					trigger: prefix + item.name + houseId + '宫',
					fact: prefix + '盘中，' + item.name + '在' + item.signName + ' ' + item.degreeText +
						'，落第' + houseId + '宫。',
					hint: '这是返照盘里的当令落点，' + (variant.kind === 'solarReturn' ? '提示这一年的主题。' : '提示这个月的情绪与主题。')
				}
			})
		})
	placementPool.sort((a, b) => b.score - a.score)

	const aspects = chart.aspects
		.filter(item => item.p1Kind === 'planet' && item.p2Kind === 'planet')
		.map(item => {
			const focus = weightOf(item.p1Key) >= weightOf(item.p2Key) ? item.p1Key : item.p2Key
			// 返照盘里，与太阳/月亮这张返照主角有关的相位优先。
			const luminaryBonus = (item.p1Key === primaryKey || item.p2Key === primaryKey) ? 8 : 0
			return {
				uid: item.id,
				focus,
				score: weightOf(item.p1Key) + weightOf(item.p2Key) + luminaryBonus,
				aspect: item
			}
		})
		.sort((a, b) => b.score - a.score)
	const aspectHits = aspects.slice(0, 3).map(item => {
		const aspect = item.aspect
		return {
			uid: 'aspect-' + aspect.id,
			focus: item.focus,
			score: item.score,
			hit: {
				id: variant.kind + '-aspect-' + aspect.id,
				trigger: prefix + aspect.p1Name + aspect.short + aspect.p2Name,
				fact: prefix + '盘中，' + aspect.p1Name + '与' + aspect.p2Name +
					'形成' + aspect.name + '，容许度 ' + aspect.orbText + '。',
				hint: '这是返照盘内部的相位主题。'
			}
		}
	})

	const selected = []
	const used = new Set()
	const take = item => {
		if (!item || used.has(item.uid)) return
		used.add(item.uid)
		selected.push(item)
	}
	const primaryHit = placementPool.find(item => item.focus === primaryKey)
	if (primaryHit) take(primaryHit)
	if (aspectHits[0]) take(aspectHits[0])
	const otherHit = placementPool.find(item => item.focus === otherKey)
	if (otherHit) take(otherHit)
	const secondAspect = aspectHits.find(item => !used.has(item.uid) && item.focus !== (aspectHits[0] || {}).focus)
	if (secondAspect) take(secondAspect)
	while (selected.length < 4) {
		const next = placementPool.find(item => !used.has(item.uid)) ||
			aspectHits.find(item => !used.has(item.uid))
		if (!next) break
		take(next)
	}

	const hits = selected.slice(0, 4).map(item => Object.assign({}, item.hit, {
		timeLabel,
		progress: 1
	}))
	return Object.assign(buildBasicCommon(variant), {
		layout: 'basic-cards',
		hits,
		exactStart: returnDateTimeLabel(variant.exactDate, variant.exactTime),
		durationLabel: '持续' + duration
	})
}

/**
 * 生成发给后端 /community/astrology/interpret（scene = basic-cards 或 natal-elements）的输入。
 * 输入 JSON 只包含当前盘式的真实命中项，AI 不能凭空新增。
 */
export function buildBasicReadingInput(variant, options = {}) {
	if (!variant || !variant.chart) throw new Error('当前星盘尚未计算完成')
	// 当后端已经命中了今天的解读缓存，只需触发/事实文字即可把已有内容渲染出来。
	// 行运/推运的多年时间窗搜索需要数百毫秒，留到真正需要生成新解读时再算。
	const includeWindows = !options || options.includeWindows !== false
	if (variant.kind === 'natal') {
		const input = buildNatalInput(variant)
		return { scene: 'natal-elements', input }
	}
	if (variant.kind === 'transit') {
		const input = buildTransitInput(variant, includeWindows)
		return { scene: 'basic-cards', input }
	}
	if (variant.kind === 'secondary' || variant.kind === 'tertiary') {
		const input = buildProgressedInput(variant, includeWindows)
		return { scene: 'basic-cards', input }
	}
	if (variant.kind === 'solarReturn' || variant.kind === 'lunarReturn') {
		const input = buildReturnInput(variant)
		return { scene: 'basic-cards', input }
	}
	throw new Error('当前盘式暂无结构化基础解读')
}

function parseJsonObject(raw) {
	let text = String(raw || '').trim()
	text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim()
	const start = text.indexOf('{')
	const end = text.lastIndexOf('}')
	if (start < 0 || end < start) throw new Error('AI 没有返回可解析的解读数据，请重新生成')
	try {
		return JSON.parse(text.slice(start, end + 1))
	} catch (e) {
		throw new Error('AI 返回的解读格式无法解析，请重新生成')
	}
}

/** 把后端返回的 { summary } / { cards:[...] } JSON 合回本地生成的 trigger 与时间窗。 */
export function mergeBasicReadingResponse(original, rawText) {
	const parsed = parseJsonObject(rawText)
	if (original.layout === 'natal-elements') {
		const summary = String(parsed.summary || parsed.text || '').trim()
		if (!summary) throw new Error('AI 没有返回基础解读内容，请重新生成')
		const polaritySummary = String(parsed.polaritySummary || '').trim()
		if (!polaritySummary) throw new Error('AI 没有返回性格倾向解读内容，请重新生成')
		return {
			layout: 'natal-elements',
			headline: original.headline,
			name: original.name,
			summary,
			polaritySummary,
			elementProfile: original.elementProfile,
			polarityProfile: original.polarityProfile
		}
	}
	const sourceCards = Array.isArray(parsed.cards) ? parsed.cards : []
	const byId = {}
	sourceCards.forEach(item => {
		if (item && item.id !== undefined) byId[String(item.id)] = item
	})
	const cards = []
	original.hits.forEach((hit, index) => {
		const result = byId[hit.id] || sourceCards[index] || null
		if (!result) return
		const title = String(result.title || hit.trigger || '').trim().slice(0, 20)
		const text = String(result.text || '').trim()
		if (!text) return
		// 标签只属于「行运」卡片；AI 偶尔会给其他盘式也带标签，这里统一丢弃。
		const tags = original.mode === 'transit' && Array.isArray(result.tags)
			? result.tags.map(tag => String(tag).trim())
				.filter(tag => /^[\u4e00-\u9fff]{2,4}[↑↓]$/.test(tag)).slice(0, 3)
			: []
		cards.push({
			id: hit.id,
			title: title || hit.trigger,
			text,
			tags,
			trigger: hit.trigger,
			fact: hit.fact,
			timeLabel: hit.timeLabel || '',
			progress: hit.progress
		})
	})
	if (!cards.length) throw new Error('AI 没有返回有效的解读卡片，请重新生成')
	return { layout: 'basic-cards', cards }
}
