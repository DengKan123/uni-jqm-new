// 星盘显示与计算设置。设置项覆盖截图里的现代模式设置：
// 黄道制、宫位制、星体/虚点/小行星开关与相位容许度。
import { ASTRO_OBJECTS, ASPECTS } from './data.js'

export const HOUSE_SYSTEMS = [
	{ key: 'placidus', name: 'Placidus' },
	{ key: 'whole-sign', name: '整宫制' },
	{ key: 'equal-house', name: '等宫制' },
	{ key: 'koch', name: 'Koch' },
	{ key: 'campanus', name: 'Campanus' },
	{ key: 'regiomontanus', name: 'Regiomontanus' },
	{ key: 'topocentric', name: 'Topocentric' }
]

export const ZODIAC_SYSTEMS = [
	{ key: 'tropical', name: '回归黄道（西占）' },
	{ key: 'sidereal', name: '恒星黄道' }
]

export const HIDDEN_BY_DEFAULT = ['chiron', 'southnode']
export const CLASSICAL_HIDDEN = [
	'uranus', 'neptune', 'pluto', 'lilith', 'chiron', 'southnode'
]

export function createSettings(mode = 'modern') {
	const normalizedMode = mode === 'classical' ? 'classical' : 'modern'
	const visible = {}
	ASTRO_OBJECTS.forEach(item => {
		visible[item.key] = HIDDEN_BY_DEFAULT.indexOf(item.key) === -1
	})
	if (normalizedMode === 'classical') {
		CLASSICAL_HIDDEN.forEach(key => { visible[key] = false })
	}
	const aspects = {}
	ASPECTS.forEach(item => {
		aspects[item.key] = {
			enabled: item.defaultEnabled !== false,
			orb: item.orb
		}
	})
	return {
		mode: normalizedMode,
		zodiac: 'tropical',
		houseSystem: 'placidus',
		visible,
		aspects
	}
}

export function normalizeSettings(input) {
	if (!input) return createSettings('modern')
	if (typeof input === 'string') return createSettings(input)
	const mode = input.mode === 'classical' ? 'classical' : 'modern'
	const result = createSettings(mode)
	if (input.zodiac === 'sidereal' || input.zodiac === 'tropical') result.zodiac = input.zodiac
	if (HOUSE_SYSTEMS.some(item => item.key === input.houseSystem)) result.houseSystem = input.houseSystem
	if (input.visible) {
		Object.keys(result.visible).forEach(key => {
			if (typeof input.visible[key] === 'boolean') result.visible[key] = input.visible[key]
		})
	}
	if (input.aspects) {
		Object.keys(result.aspects).forEach(key => {
			const item = input.aspects[key]
			if (!item) return
			if (typeof item.enabled === 'boolean') result.aspects[key].enabled = item.enabled
			const orb = Number(item.orb)
			if (Number.isFinite(orb) && orb >= 0 && orb <= 12) result.aspects[key].orb = orb
		})
	}
	return result
}

export function applyModePreset(settings, mode) {
	const normalizedMode = mode === 'classical' ? 'classical' : 'modern'
	const next = createSettings(normalizedMode)
	// 模式切换只改变「现代/古典」的默认星体集合，保留用户选定的黄道与宫位制。
	if (settings) {
		if (settings.zodiac) next.zodiac = settings.zodiac
		if (settings.houseSystem) next.houseSystem = settings.houseSystem
	}
	return next
}

export function cloneSettings(settings) {
	return JSON.parse(JSON.stringify(normalizeSettings(settings)))
}

export function houseSystemLabel(key) {
	const found = HOUSE_SYSTEMS.find(item => item.key === key)
	return found ? found.name : 'Placidus'
}

export function zodiacLabel(key) {
	const found = ZODIAC_SYSTEMS.find(item => item.key === key)
	return found ? found.name : '回归黄道（西占）'
}
