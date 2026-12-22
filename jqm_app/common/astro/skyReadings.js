/**
 * 星象日历「更多星象解读」的输入/合并约定。
 * 只有非月亮换座（太阳/行星进入新星座）算当天的重点天象，给完整段落；其余事件给一句提示。
 */
export function isSkyFeaturedEvent(event) {
	return !!event && event.type === 'ingress' && event.key !== 'moon'
}

export function buildSkyReadingInput(date, events) {
	return {
		date,
		events: (events || []).map((event, index) => ({
			id: 'e' + (index + 1),
			time: event.time,
			type: event.type,
			key: event.key,
			title: event.title,
			featured: isSkyFeaturedEvent(event)
		}))
	}
}

export function buildSkyReadingCacheKey(date, events) {
	return ['sky-events', date, (events || []).map(event => event.id + '|' + event.title).join(';')].join('\n')
}

export function mergeSkyReadingResponse(events, rawText) {
	let parsed = null
	try {
		parsed = typeof rawText === 'string' ? JSON.parse(rawText) : rawText
	} catch (e) {
		throw new Error('星象解读内容格式异常，请重试')
	}
	const items = parsed && Array.isArray(parsed.items) ? parsed.items : []
	const byId = {}
	items.forEach(item => {
		if (!item || !item.id) return
		byId[item.id] = {
			advice: String(item.advice || '').trim(),
			text: String(item.text || '').trim()
		}
	})
	const mapped = {}
	const missing = []
	;(events || []).forEach((event, index) => {
		const item = byId['e' + (index + 1)]
		if (item) mapped[event.id] = item
		else missing.push(event.id)
	})
	if (missing.length) throw new Error('星象解读缺少部分事件，请重试')
	return mapped
}
