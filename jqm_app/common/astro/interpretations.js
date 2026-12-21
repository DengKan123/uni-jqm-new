// 根据实际落入的星座、宫位、相位生成中文解读，不依赖网络或模型。
import { HOUSE_BY_ID, OBJECT_BY_KEY } from './data.js'

export const READING_FILTERS = [
	{ key: 'core', label: '核心' },
	{ key: 'planet', label: '行星' },
	{ key: 'aspect', label: '相位' },
	{ key: 'all', label: '全部' }
]

function placementLabel(placement) {
	let label = placement.name + ' · ' + placement.signName
	if (placement.houseId) label += ' · 第' + placement.houseId + '宫'
	return label
}

function placementSignPhrase(placement) {
	return placement.signName + (placement.houseId ? '第' + placement.houseId + '宫' : '')
}

function houseText(houseId) {
	const house = houseId ? HOUSE_BY_ID[houseId] : null
	return house ? house.reading : ''
}

function coreText(placement, chart) {
	const sign = chart && placement.key === 'moon' ? chart.moonSign
		: (placement.key === 'sun' ? chart.sunSign : chart.ascSign)
	const object = OBJECT_BY_KEY[placement.key] || placement
	const traits = sign ? sign.keywords.join('、') : placement.signName
	if (placement.key === 'ascendant') {
		return '上升点是你与世界照面的开场，也是别人第一眼读到的你。它落在' + placement.signName +
			'，你自带' + traits + '的气场。' + (sign ? sign.gift + '。' + sign.lesson + '。' : '') +
			houseText(placement.houseId)
	}
	return placement.name + '掌管' + object.theme + '。落在' + placementSignPhrase(placement) +
		'，你的生命底色带上' + traits + '的光。' + (sign ? sign.gift + '。同时也要记得：' + sign.lesson + '。' : '') +
		houseText(placement.houseId)
}

function planetText(placement) {
	const object = OBJECT_BY_KEY[placement.key] || placement
	const traits = placement.signName
	let text = placement.name + '代表' + object.theme + '。它在' + placementSignPhrase(placement) +
		'，让你的这一面带上' + traits + '的气质。'
	if (placement.retrograde) text += '这颗星在出生时处于逆行，力量更倾向向内流动，需要多一点耐心去听见它。'
	if (placement.houseId) {
		const house = HOUSE_BY_ID[placement.houseId]
		if (house) text += '这股能量会在「' + house.field + '」的领域里被看见。'
	}
	return text
}

function aspectText(aspect) {
	return aspect.p1Name + '与' + aspect.p2Name + '形成' + aspect.name + '，容许度' + aspect.orbText +
		'。' + aspect.meaning + '在这组配置里，你可以练习：' + aspect.practice + '。'
}

function aspectPriority(aspect) {
	const keyPoints = ['sun', 'moon', 'ascendant', 'midheaven']
	if (keyPoints.indexOf(aspect.p1Key) !== -1 || keyPoints.indexOf(aspect.p2Key) !== -1) return 0
	if (aspect.p1Kind === 'planet' && aspect.p2Kind === 'planet') return 1
	return 2
}

export function buildReadings(chart) {
	if (!chart) return []
	const byKey = {}
	chart.placements.forEach(item => { byKey[item.key] = item })
	const output = []
	const seen = {}
	const add = (category, placement, extra = {}) => {
		if (!placement) return
		const id = category + '-' + placement.key
		if (seen[id]) return
		seen[id] = true
		output.push({
			id,
			category,
			eyebrow: placementLabel(placement),
			title: extra.title || '',
			text: extra.text || '',
			glyph: placement.glyph,
			color: placement.color,
			secondaryGlyph: extra.secondaryGlyph || '',
			secondaryColor: extra.secondaryColor || ''
		})
	}

	if (byKey.sun) add('core', byKey.sun, { title: '太阳 · 你如何发光', text: coreText(byKey.sun, chart) })
	if (byKey.moon) add('core', byKey.moon, { title: '月亮 · 你如何获得安全感', text: coreText(byKey.moon, chart) })
	if (byKey.ascendant) add('core', byKey.ascendant, { title: '上升 · 世界如何看见你', text: coreText(byKey.ascendant, chart) })

	chart.placements.forEach(placement => {
		if (placement.kind === 'angle' || (placement.kind === 'planet' && ['sun', 'moon'].indexOf(placement.key) !== -1)) return
		add('planet', placement, {
			title: placement.name + ' · 落在' + placement.signName,
			text: planetText(placement)
		})
	})

	const keyAspects = chart.aspects
		.filter(aspect => aspect.p1Kind !== 'point' || aspect.p2Kind !== 'point')
		.sort((a, b) => {
			const priorityDiff = aspectPriority(a) - aspectPriority(b)
			return priorityDiff !== 0 ? priorityDiff : a.orb - b.orb
		})
		.slice(0, 12)
	keyAspects.forEach(aspect => {
		output.push({
			id: 'aspect-' + aspect.id,
			category: 'aspect',
			eyebrow: '相位 · 容许度 ' + aspect.orbText,
			title: aspect.p1Name + ' · ' + aspect.short + ' · ' + aspect.p2Name,
			text: aspectText(aspect),
			glyph: aspect.p1Glyph,
			color: aspect.p1Color,
			secondaryGlyph: aspect.p2Glyph,
			secondaryColor: aspect.p2Color
		})
	})
	return output
}

export function filterReadings(readings, filter) {
	if (!filter || filter === 'all') return readings
	return readings.filter(item => item.category === filter)
}
