/**
 * 本命盘参数 → 解读列表。
 *
 * 只从前端已经算好的本命盘（现代参数口径）生成稳定的配置 key；AI 解读正文、
 * 通用说明和同类交流区都在后端，按 (category, itemKey) 归类。
 */

export const NATAL_INTERPRETATION_CATEGORIES = [
	{ key: 'sign', label: '星座' },
	{ key: 'house', label: '落宫' },
	{ key: 'aspect', label: '相位' }
]

const ANGLE_KEYS = ['ascendant', 'midheaven', 'descendant', 'imumcoeli']

function lowerKey(value) {
	return String(value || '').trim().toLowerCase()
}

function displayAspectBodyName(key, name) {
	if (key === 'ascendant') return '上升点'
	if (key === 'midheaven') return '天顶'
	if (key === 'descendant') return '下降点'
	if (key === 'imumcoeli') return '天底'
	return String(name || key || '').trim()
}

export function buildNatalSignItems(rows) {
	const seen = {}
	const items = []
	;(rows || []).forEach(row => {
		if (!row || !row.signKey || !row.signName) return
		const objectKey = lowerKey(row.key)
		if (!objectKey) return
		const signKey = lowerKey(row.signKey)
		const itemKey = objectKey + ':' + signKey
		if (seen[itemKey]) return
		seen[itemKey] = true
		items.push({
			category: 'sign',
			itemKey,
			title: String(row.name || objectKey) + '·' + String(row.signName).replace(/座$/, ''),
			objectKey,
			objectName: String(row.name || objectKey),
			signKey,
			signName: String(row.signName),
			retrograde: !!row.retrograde,
			glyph: row.glyph || '',
			color: row.color || ''
		})
	})
	return items
}

export function buildNatalHouseItems(rows) {
	const seen = {}
	const items = []
	;(rows || []).forEach(row => {
		if (!row || !row.houseId) return
		const objectKey = lowerKey(row.key)
		if (!objectKey || ANGLE_KEYS.indexOf(objectKey) !== -1) return
		const itemKey = objectKey + ':' + row.houseId
		if (seen[itemKey]) return
		seen[itemKey] = true
		items.push({
			category: 'house',
			itemKey,
			title: String(row.name || objectKey) + '·' + row.houseId + '宫',
			objectKey,
			objectName: String(row.name || objectKey),
			houseId: Number(row.houseId),
			glyph: row.glyph || '',
			color: row.color || ''
		})
	})
	return items
}

export function buildNatalAspectItems(aspects) {
	const seen = {}
	const items = []
	;(aspects || []).forEach(aspect => {
		if (!aspect) return
		const p1Key = lowerKey(aspect.p1Key)
		const p2Key = lowerKey(aspect.p2Key)
		const aspectKey = lowerKey(aspect.aspectKey)
		if (!p1Key || !p2Key || !aspectKey || p1Key === p2Key) return
		const first = p1Key < p2Key ? p1Key : p2Key
		const second = p1Key < p2Key ? p2Key : p1Key
		const itemKey = first + ':' + second + ':' + aspectKey
		if (seen[itemKey]) return
		seen[itemKey] = true
		const p1Name = displayAspectBodyName(p1Key, aspect.p1Name)
		const p2Name = displayAspectBodyName(p2Key, aspect.p2Name)
		items.push({
			category: 'aspect',
			itemKey,
			title: p1Name + ' ' + (aspect.short || '').replace(/相$/, '') + ' ' + p2Name,
			p1Key,
			p1Name,
			p2Key,
			p2Name,
			aspectKey,
			aspectName: aspect.name || aspectKey,
			aspectShort: aspect.short || '',
			orbText: aspect.orbText || '',
			p1Glyph: aspect.p1Glyph || '',
			p1Color: aspect.p1Color || '',
			p2Glyph: aspect.p2Glyph || '',
			p2Color: aspect.p2Color || '',
			aspectColor: aspect.color || ''
		})
	})
	return items
}

export function natalInterpretationRequestItem(item) {
	const payload = {
		itemKey: item.itemKey,
		title: item.title,
		objectKey: item.objectKey || '',
		objectName: item.objectName || '',
		signKey: item.signKey || '',
		signName: item.signName || '',
		houseId: item.houseId || null,
		retrograde: !!item.retrograde,
		p1Key: item.p1Key || '',
		p1Name: item.p1Name || '',
		p2Key: item.p2Key || '',
		p2Name: item.p2Name || '',
		aspectKey: item.aspectKey || '',
		aspectName: item.aspectName || '',
		aspectShort: item.aspectShort || '',
		orbText: item.orbText || ''
	}
	return payload
}

export function natalInterpretationSignature(items) {
	return (items || []).map(item => item.itemKey).join('|')
}

export function natalInterpretationMembershipItem(item) {
	return { category: item.category, itemKey: item.itemKey, title: item.title }
}
