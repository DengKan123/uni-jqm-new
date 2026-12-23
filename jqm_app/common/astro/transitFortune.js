/**
 * 行运「更多解读」的日期周期与数据约定。
 * 日 / 周 / 月 / 年各自有独立的周期 key；AI 结果与输入 hits 一起按周期缓存在后端。
 */

import { normalizeSettings } from './settings.js'

export const TRANSIT_FORTUNE_CONTEXT_KEY = 'rikalm_transit_fortune_context_v1'
const transitFortuneRequests = new Map()

const WEEKDAY_NAMES = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

function pad2(value) {
	return String(value).padStart(2, '0')
}

function parseDateKey(dateKey) {
	const parts = String(dateKey || '').split('-').map(Number)
	if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) return new Date()
	return new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0)
}

export function dateKeyOfDate(date) {
	return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate())
}

export function addDaysKey(dateKey, delta) {
	const date = parseDateKey(dateKey)
	date.setDate(date.getDate() + delta)
	return dateKeyOfDate(date)
}

export function startOfWeekKey(dateKey) {
	const date = parseDateKey(dateKey)
	const distance = (date.getDay() + 6) % 7
	return addDaysKey(dateKey, -distance)
}

function dateRangeLabel(start, end) {
	const a = parseDateKey(start)
	const b = parseDateKey(end)
	if (a.getFullYear() === b.getFullYear()) {
		if (a.getMonth() === b.getMonth()) {
			return a.getFullYear() + '年' + (a.getMonth() + 1) + '月' + a.getDate() + '日 - ' + b.getDate() + '日'
		}
		return a.getFullYear() + '年' + (a.getMonth() + 1) + '月' + a.getDate() + '日 - ' +
			(b.getMonth() + 1) + '月' + b.getDate() + '日'
	}
	return dateKeyOfDate(a) + ' - ' + dateKeyOfDate(b)
}

export function periodInfo(periodType, anchorDate) {
	const type = ['week', 'month', 'year'].indexOf(periodType) !== -1 ? periodType : 'day'
	const date = parseDateKey(anchorDate)
	if (type === 'week') {
		const start = startOfWeekKey(anchorDate)
		const end = addDaysKey(start, 6)
		return {
			type, key: start, start, end, baseDate: start,
			periodName: '周运势', periodWord: '本周', rangeLabel: dateRangeLabel(start, end)
		}
	}
	if (type === 'month') {
		const year = date.getFullYear()
		const month = date.getMonth() + 1
		const start = year + '-' + pad2(month) + '-01'
		const end = dateKeyOfDate(new Date(year, month, 0, 12))
		return {
			type, key: year + '-' + pad2(month), start, end, baseDate: start,
			periodName: '月运势', periodWord: '本月', rangeLabel: year + '年' + month + '月'
		}
	}
	if (type === 'year') {
		const year = date.getFullYear()
		const start = year + '-01-01'
		const end = year + '-12-31'
		return {
			type, key: String(year), start, end, baseDate: start,
			periodName: '年运势', periodWord: '本年', rangeLabel: year + '年'
		}
	}
	return {
		type: 'day', key: anchorDate, start: anchorDate, end: anchorDate, baseDate: anchorDate,
		periodName: '日运势', periodWord: '今日', rangeLabel: anchorDate + ' · ' + WEEKDAY_NAMES[date.getDay()]
	}
}

export function buildTransitFortuneInput(period, hits) {
	return {
		periodType: period.type,
		periodLabel: period.rangeLabel,
		period: { start: period.start, end: period.end },
		hits: (hits || []).slice(0, 8).map(hit => ({
			id: hit.id,
			trigger: hit.trigger,
			fact: hit.fact,
			timeLabel: hit.timeLabel || '',
			progress: typeof hit.progress === 'number' ? Math.round(hit.progress * 100) : null
		}))
	}
}

/**
 * 运势按「周期」缓存，不把生成时的具体分钟放进 key：
 * 同一个用户同一天（或同一周 / 月 / 年）无论早上还是晚上点开，都复用同一份结果。
 */
export function transitFortuneCacheKey(period, profile, settings, scene = 'transit-fortune') {
	const p = profile || {}
	return JSON.stringify({
		scene,
		periodType: period.type,
		periodKey: period.key,
		profile: [p.id, p.name, p.birthDate, p.birthTime, p.city, p.lat, p.lng],
		settings: normalizeSettings(settings)
	})
}

/** 同一页面运行期间，星盘页预热和运势页共享同一次请求，避免同时重复调用 AI。 */
export function shareTransitFortuneRequest(cacheKey, loader) {
	if (transitFortuneRequests.has(cacheKey)) return transitFortuneRequests.get(cacheKey)
	const promise = Promise.resolve().then(loader)
	transitFortuneRequests.set(cacheKey, promise)
	promise.catch(() => {
		if (transitFortuneRequests.get(cacheKey) === promise) transitFortuneRequests.delete(cacheKey)
	})
	return promise
}

export function periodChoices(periodType, anchorDate, today) {
	const type = ['week', 'month', 'year'].indexOf(periodType) !== -1 ? periodType : 'day'
	const options = []
	if (type === 'day') {
		const monday = startOfWeekKey(anchorDate)
		for (let i = 0; i < 7; i++) {
			const date = addDaysKey(monday, i)
			const d = parseDateKey(date)
			options.push({
				anchor: date, date,
				eyebrow: date === today ? '今天' : WEEKDAY_NAMES[d.getDay()],
				title: String(d.getDate()),
				caption: (d.getMonth() + 1) + '月'
			})
		}
		return options
	}
	if (type === 'week') {
		const monday = startOfWeekKey(anchorDate)
		for (let i = -2; i <= 2; i++) {
			const start = addDaysKey(monday, i * 7)
			const end = addDaysKey(start, 6)
			options.push({
				anchor: start,
				eyebrow: i === 0 ? '本周' : i === -1 ? '上周' : i === 1 ? '下周' : '',
				title: Number(start.slice(5, 7)) + '/' + Number(start.slice(8, 10)),
				caption: Number(end.slice(5, 7)) + '/' + Number(end.slice(8, 10))
			})
		}
		return options
	}
	if (type === 'month') {
		const date = parseDateKey(anchorDate)
		for (let i = -2; i <= 2; i++) {
			const cursor = new Date(date.getFullYear(), date.getMonth() + i, 1, 12)
			const month = cursor.getMonth() + 1
			options.push({
				anchor: dateKeyOfDate(cursor),
				eyebrow: i === 0 ? '本月' : i === -1 ? '上月' : i === 1 ? '下月' : '',
				title: month + '月',
				caption: String(cursor.getFullYear())
			})
		}
		return options
	}
	const year = parseDateKey(anchorDate).getFullYear()
	for (let i = -1; i <= 1; i++) {
		options.push({
			anchor: (year + i) + '-01-01',
			eyebrow: i === 0 ? '今年' : i === -1 ? '去年' : '明年',
			title: String(year + i),
			caption: '年'
		})
	}
	return options
}

export function shiftPeriodAnchor(periodType, anchorDate, delta) {
	const type = ['week', 'month', 'year'].indexOf(periodType) !== -1 ? periodType : 'day'
	const date = parseDateKey(anchorDate)
	if (type === 'day' || type === 'week') return addDaysKey(anchorDate, delta * 7)
	if (type === 'month') return dateKeyOfDate(new Date(date.getFullYear(), date.getMonth() + delta, 1, 12))
	return dateKeyOfDate(new Date(date.getFullYear() + delta, date.getMonth(), 1, 12))
}

export function parseTransitFortuneResponse(rawText) {
	let parsed = null
	try {
		parsed = typeof rawText === 'string' ? JSON.parse(rawText) : rawText
	} catch (e) {
		throw new Error('运势解读返回格式异常，请重试')
	}
	if (!parsed || typeof parsed !== 'object' || !parsed.scores || !parsed.luck || !parsed.wear) {
		throw new Error('运势解读内容不完整，请重试')
	}
	const number = value => {
		const num = Number(value)
		return Number.isFinite(num) ? Math.max(0, Math.min(100, Math.round(num))) : 0
	}
	const strings = (value, max) => Array.isArray(value)
		? value.map(item => String(item || '').trim().replace(/^[\s\-—–•·]+/, '')).filter(Boolean).slice(0, max) : []
	const tasks = Array.isArray(parsed.tasks) ? parsed.tasks.map(task => ({
		title: String((task && task.title) || '').trim(),
		note: String((task && task.note) || '').trim()
	})).filter(task => task.title).slice(0, 3) : []
	if (!String(parsed.summary || '').trim() || !tasks.length) throw new Error('运势解读内容不完整，请重试')
	const luck = parsed.luck
	return {
		overall: number(parsed.overall),
		scores: {
			love: number(parsed.scores.love),
			wealth: number(parsed.scores.wealth),
			career: number(parsed.scores.career),
			study: number(parsed.scores.study),
			social: number(parsed.scores.social)
		},
		summary: String(parsed.summary).trim(),
		advice: strings(parsed.advice, 4),
		avoid: strings(parsed.avoid, 4),
		wear: { suitable: String(parsed.wear.suitable || '').trim(), avoid: strings(parsed.wear.avoid, 3) },
		luck: {
			color: String(luck.color || '').trim(),
			numbers: strings(luck.numbers, 3),
			hour: String(luck.hour || '').trim(),
			direction: String(luck.direction || '').trim(),
			accessory: String(luck.accessory || '').trim(),
			food: String(luck.food || '').trim(),
			item: String(luck.item || '').trim(),
			plant: String(luck.plant || '').trim()
		},
		tasks
	}
}

export function saveTransitFortuneContext(context) {
	try {
		uni.setStorageSync(TRANSIT_FORTUNE_CONTEXT_KEY, context)
	} catch (e) {}
}

export function readTransitFortuneContext() {
	try {
		return uni.getStorageSync(TRANSIT_FORTUNE_CONTEXT_KEY) || null
	} catch (e) {
		return null
	}
}
