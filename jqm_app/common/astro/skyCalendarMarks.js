/**
 * 星象日历的日期标记：公历节日、农历节日、法定节假日与二十四节气。
 *
 * 农历用浏览器内置的中国农历数据；二十四节气先用寿星天文历 sTermInfo
 * 公式定位大致日期，再用本地星历的太阳黄经在月初/月界校准到北京时间的日期，
 * 避免经典公式在交节时刻靠近午夜时出现一天偏差。
 * 节假日标的是节日日期本身，不包含国务院每年另行公布的调休/补班安排。
 */

import { computeChart } from './chart.js'
import { normalizeSettings } from './settings.js'

const LUNAR_DAY_NAMES = ['', '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十', '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十', '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十']

const LUNAR_MONTH_NUMBERS = {
	正月: 1, 一月: 1,
	二月: 2,
	三月: 3,
	四月: 4,
	五月: 5,
	六月: 6,
	七月: 7,
	八月: 8,
	九月: 9,
	十月: 10,
	十一月: 11, 冬月: 11,
	十二月: 12, 腊月: 12
}

const SOLAR_TERM_NAMES = ['小寒', '大寒', '立春', '雨水', '惊蛰', '春分', '清明', '谷雨', '立夏', '小满', '芒种', '夏至', '小暑', '大暑', '立秋', '处暑', '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪', '冬至']
const SOLAR_TERM_MINUTES = [0, 21208, 42467, 63836, 85337, 107014, 128867, 150921, 173149, 195551, 218072, 240693, 263343, 285989, 308563, 331033, 353350, 375494, 397447, 419210, 440795, 462224, 483532, 504758]
const SOLAR_TERM_CACHE = new Map()
const LUNAR_CACHE = new Map()
const TERM_PROFILE = {
	name: '节气', gender: '女', birthDate: '2000-01-01', birthTime: '00:00',
	city: '东经120°', lat: 30, lng: 120
}
const TERM_SETTINGS = normalizeSettings({ zodiac: 'tropical' })

function pad2(value) {
	return String(value).padStart(2, '0')
}

function addDays(dateKey, delta) {
	const parts = String(dateKey).split('-').map(Number)
	const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + delta, 4))
	return date.getUTCFullYear() + '-' + pad2(date.getUTCMonth() + 1) + '-' + pad2(date.getUTCDate())
}

function signedDegrees(value) {
	const normalized = ((value % 360) + 360) % 360
	const signed = ((normalized + 180) % 360) - 180
	return signed === -180 ? 180 : signed
}

function sunLongitudeAt(dateKey) {
	const chart = computeChart(Object.assign({}, TERM_PROFILE, { birthDate: dateKey, birthTime: '00:00' }), TERM_SETTINGS)
	return chart.sun.longitude
}

/** 用太阳黄经把公式候选日校准为北京时间真正交节的公历日期。 */
function calibratedTermDate(year, termIndex) {
	const target = (285 + termIndex * 15) % 360
	const stamp = 31556925974.7 * (year - 1900) + SOLAR_TERM_MINUTES[termIndex] * 60000 + Date.UTC(1900, 0, 6, 2, 5)
	const guess = new Date(stamp)
	const guessKey = year + '-' + pad2(guess.getUTCMonth() + 1) + '-' + pad2(guess.getUTCDate())
	const angleAt = dateKey => signedDegrees(sunLongitudeAt(dateKey) - target)
	let cursor = guessKey
	if (angleAt(cursor) < 0) {
		for (let i = 0; i < 4; i++) {
			const next = addDays(cursor, 1)
			if (angleAt(next) >= 0) return cursor
			cursor = next
		}
	} else {
		for (let i = 0; i < 4; i++) {
			const prev = addDays(cursor, -1)
			if (angleAt(prev) < 0) return prev
			cursor = prev
		}
	}
	return guessKey
}

function solarTermsForYear(year) {
	if (SOLAR_TERM_CACHE.has(year)) return SOLAR_TERM_CACHE.get(year)
	const map = {}
	for (let i = 0; i < SOLAR_TERM_NAMES.length; i++) {
		const dateKey = calibratedTermDate(year, i)
		const key = dateKey.slice(5)
		map[key] = SOLAR_TERM_NAMES[i]
	}
	SOLAR_TERM_CACHE.set(year, map)
	return map
}

/** 返回公历日期的农历显示信息以及数值月份/日期，日期按北京时间计算。 */
export function lunarDateInfo(dateKey) {
	const key = String(dateKey || '')
	if (LUNAR_CACHE.has(key)) return LUNAR_CACHE.get(key)
	const parts = key.split('-').map(Number)
	const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2], 4, 0, 0))
	let info = { month: '', day: '', full: key, yearName: '', monthNumber: 0, dayNumber: 0, isLeapMonth: false }
	try {
		const formatter = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', {
			timeZone: 'Asia/Shanghai', year: 'numeric', month: 'long', day: 'numeric'
		})
		const dateParts = formatter.formatToParts(date)
		const valueOf = type => {
			const found = dateParts.find(item => item.type === type)
			return found ? found.value : ''
		}
		const rawMonth = valueOf('month')
		const dayNumber = Number(valueOf('day'))
		const isLeapMonth = rawMonth.indexOf('闰') === 0
		const monthCore = isLeapMonth ? rawMonth.slice(1) : rawMonth
		const monthNumber = LUNAR_MONTH_NUMBERS[monthCore] || 0
		const monthName = monthCore === '十一月' ? '冬月' : monthCore === '十二月' ? '腊月' : monthCore === '一月' ? '正月' : monthCore
		const dayName = LUNAR_DAY_NAMES[dayNumber] || ''
		info = {
			month: (isLeapMonth ? '闰' : '') + monthName,
			day: dayName,
			full: (isLeapMonth ? '闰' : '') + monthName + dayName,
			yearName: valueOf('yearName'),
			monthNumber,
			dayNumber,
			isLeapMonth
		}
	} catch (e) {}
	LUNAR_CACHE.set(key, info)
	return info
}

const FIXED_FESTIVALS = {
	'01-01': { name: '元旦', kind: 'holiday' },
	'02-14': { name: '情人节', kind: 'festival' },
	'03-08': { name: '妇女节', kind: 'festival' },
	'03-12': { name: '植树节', kind: 'festival' },
	'04-01': { name: '愚人节', kind: 'festival' },
	'05-01': { name: '劳动节', kind: 'holiday' },
	'05-04': { name: '青年节', kind: 'festival' },
	'06-01': { name: '儿童节', kind: 'festival' },
	'07-01': { name: '建党节', kind: 'festival' },
	'08-01': { name: '建军节', kind: 'festival' },
	'09-10': { name: '教师节', kind: 'festival' },
	'10-01': { name: '国庆节', kind: 'holiday' },
	'10-31': { name: '万圣夜', kind: 'festival' },
	'11-11': { name: '光棍节', kind: 'festival' },
	'12-24': { name: '平安夜', kind: 'festival' },
	'12-25': { name: '圣诞节', kind: 'festival' }
}

const LUNAR_FESTIVALS = {
	'1-1': { name: '春节', kind: 'holiday' },
	'1-15': { name: '元宵节', kind: 'festival' },
	'2-2': { name: '龙抬头', kind: 'festival' },
	'5-5': { name: '端午节', kind: 'holiday' },
	'7-7': { name: '七夕节', kind: 'festival' },
	'7-15': { name: '中元节', kind: 'festival' },
	'8-15': { name: '中秋节', kind: 'holiday' },
	'9-9': { name: '重阳节', kind: 'festival' },
	'10-1': { name: '寒衣节', kind: 'festival' },
	'10-15': { name: '下元节', kind: 'festival' },
	'12-8': { name: '腊八节', kind: 'festival' },
	'12-23': { name: '小年', kind: 'festival' }
}

function nthWeekday(year, month, weekday, nth) {
	let count = 0
	for (let day = 1; day <= 31; day++) {
		const date = new Date(Date.UTC(year, month - 1, day))
		if (date.getUTCMonth() !== month - 1) break
		if (date.getUTCDay() === weekday) {
			count++
			if (count === nth) return day
		}
	}
	return 0
}

/**
 * 某一天的全部节日标记。返回数组已按 节假日 → 节气 → 节日 排序，
 * 首项可直接用作月历格子里的小标签。
 */
export function calendarMarksForDate(dateKey) {
	const year = Number(String(dateKey).slice(0, 4))
	const month = Number(String(dateKey).slice(5, 7))
	const date = Number(String(dateKey).slice(8, 10))
	const monthDay = pad2(month) + '-' + pad2(date)
	const lunar = lunarDateInfo(dateKey)
	const marks = []
	const seen = {}
	const add = (name, kind, flags = {}) => {
		if (!name || seen[name]) return
		seen[name] = true
		marks.push(Object.assign({ name, kind, isHoliday: kind === 'holiday', isTerm: false }, flags))
	}
	const term = solarTermsForYear(year)[monthDay]
	if (term) add(term, term === '清明' ? 'holiday' : 'term', { isTerm: true })
	const fixed = FIXED_FESTIVALS[monthDay]
	if (fixed) add(fixed.name, fixed.kind)
	if (!lunar.isLeapMonth && lunar.monthNumber > 0) {
		const lunarFestival = LUNAR_FESTIVALS[lunar.monthNumber + '-' + lunar.dayNumber]
		if (lunarFestival) add(lunarFestival.name, lunarFestival.kind)
		const tomorrow = lunarDateInfo(addDays(dateKey, 1))
		if (tomorrow.monthNumber === 1 && tomorrow.dayNumber === 1 && !tomorrow.isLeapMonth) add('除夕', 'holiday')
	}
	// 母亲节（5月第二个星期日）、父亲节（6月第三个星期日）、感恩节（11月第四个星期四）
	if (month === 5 && date === nthWeekday(year, 5, 0, 2)) add('母亲节', 'festival')
	if (month === 6 && date === nthWeekday(year, 6, 0, 3)) add('父亲节', 'festival')
	if (month === 11 && date === nthWeekday(year, 11, 4, 4)) add('感恩节', 'festival')
	const order = { holiday: 0, term: 1, festival: 2 }
	return marks.sort((a, b) => order[a.kind] - order[b.kind])
}
