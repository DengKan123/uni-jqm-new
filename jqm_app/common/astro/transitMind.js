import { transitFortuneCacheKey } from './transitFortune.js'

/**
 * 「心理解读」与「行运解读」分开生成、分开缓存：
 * - 行运解读（basic-cards）：同一个行运命中带来的外在主题、机会与行动。
 * - 心理解读（transit-mind）：同一个行运命中的内在感受、心理需要与自我照顾。
 * 每条心理卡片保留 sourceId / sourceTrigger / sourceTimeLabel，回到对应的行运解读。
 */

export function transitMindCacheKey(period, profile, settings) {
	return transitFortuneCacheKey(period, profile, settings, 'transit-mind')
}

export function buildTransitMindInput(period, hits) {
	return {
		periodType: period.type,
		periodLabel: period.rangeLabel,
		period: { start: period.start, end: period.end },
		hits: (hits || []).slice(0, 4).map(hit => ({
			id: hit.id,
			trigger: hit.trigger,
			fact: hit.fact,
			timeLabel: hit.timeLabel || '',
			progress: typeof hit.progress === 'number' ? Math.round(hit.progress * 100) : null
		}))
	}
}

export function parseTransitMindResponse(rawText, hits) {
	let parsed = null
	try {
		parsed = typeof rawText === 'string' ? JSON.parse(rawText) : rawText
	} catch (e) {
		throw new Error('心理解读返回格式异常，请重试')
	}
	if (!parsed || !Array.isArray(parsed.cards)) throw new Error('心理解读内容不完整，请重试')
	const sourceHits = Array.isArray(hits) ? hits : []
	const byId = {}
	parsed.cards.forEach(card => {
		if (card && card.sourceId) byId[String(card.sourceId)] = card
	})
	const cards = []
	sourceHits.forEach((hit, index) => {
		const item = byId[String(hit.id)] || parsed.cards[index] || null
		if (!item) return
		const title = String(item.title || '').trim()
		const text = String(item.text || '').trim()
		if (!title || !text) return
		const tags = Array.isArray(item.tags)
			? item.tags.map(tag => String(tag || '').trim())
				.filter(tag => /^[\u4e00-\u9fff]{2,4}[↑↓]$/.test(tag)).slice(0, 3)
			: []
		cards.push({
			id: 'mind-' + hit.id,
			sourceId: hit.id,
			sourceTrigger: hit.trigger || '',
			sourceFact: hit.fact || '',
			sourceTimeLabel: hit.timeLabel || '',
			sourceProgress: hit.progress,
			title,
			text,
			tags
		})
	})
	if (cards.length !== sourceHits.length || !cards.length) {
		throw new Error('心理解读缺少部分内容，请重试')
	}
	return cards
}
