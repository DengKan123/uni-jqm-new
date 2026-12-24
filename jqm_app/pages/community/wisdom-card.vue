<template>
	<view class="wisdom-card-page">
		<Tarot
			ref="tarot"
			:ai="handleAi"
			:create="handleCreate"
			:history="handleHistory"
			:detail="handleDetail"
			:clear-history="handleClearHistory"
			@back="handleBack"
			@error="handleError"
		/>
	</view>
</template>

<script>
	import Tarot from './wisdom-card/Tarot.vue'
	import {
		rephraseWisdomQuestion,
		createWisdomReading,
		interpretWisdomReading,
		getWisdomReadings,
		getWisdomReading,
		deleteWisdomReading
	} from '@/api/community.js'
	import { LOGIN_EXPIRED_MESSAGE } from '@/utils/request.js'

	// 后端返回 /static/tarot/cards/xx.jpg，映射为随包构建的本地图片，兼容 H5 与 App。
	const cardImageModules = import.meta.glob('./wisdom-card/assets/cards/*.jpg', {
		eager: true,
		import: 'default'
	})
	const cardImages = Object.keys(cardImageModules).reduce((map, path) => {
		map[path.split('/').pop()] = cardImageModules[path]
		return map
	}, {})
	const THEME_COLOR_KEY = 'wisdom-card-theme-colors'

	function resolveImage(url) {
		if (!url) return ''
		const filename = String(url).split('/').pop()
		return cardImages[filename] || url
	}

	function readColorMap() {
		try {
			return uni.getStorageSync(THEME_COLOR_KEY) || {}
		} catch (e) {
			return {}
		}
	}

	function rememberColor(id, color) {
		if (id == null) return
		try {
			const map = readColorMap()
			map[id] = color === 1 ? 1 : 0
			const keys = Object.keys(map)
			while (keys.length > 100) {
				const key = keys.shift()
				delete map[key]
			}
			uni.setStorageSync(THEME_COLOR_KEY, map)
		} catch (e) {}
	}

	function formatTime(value) {
		if (!value) return ''
		const text = String(value).replace('T', ' ')
		return text.length > 19 ? text.slice(0, 19) : text
	}

	function normalizeReading(data, color) {
		const rawCards = Array.isArray(data && data.cards) ? data.cards : []
		const cards = rawCards.map(c => ({
			id: c.cardId,
			name: c.name || '',
			nameEn: c.nameEn || '',
			reversed: !!c.reversed,
			image: resolveImage(c.image),
			keywords: Array.isArray(c.keywords) ? c.keywords : [],
			meaning: c.meaning || '',
			position: c.position || ''
		}))
		let themeColor = color
		if (themeColor == null) themeColor = readColorMap()[data.id] || 0
		return {
			id: data.id,
			q: data.question || '',
			time: formatTime(data.createDate),
			spreadId: data.spreadId || '',
			spreadName: data.spreadName || '',
			order: cards.map((_, i) => i),
			positions: cards.map((c, i) => c.position || (cards.length === 1 ? '单牌指引' : '位置' + (i + 1))),
			cards,
			color: themeColor === 1 ? 1 : 0,
			status: data.status || 0,
			interpretation: data.interpretation || null,
			basicInterpretation: data.basicInterpretation || null
		}
	}

	export default {
		name: 'CommunityWisdomCard',
		components: { Tarot },
		onBackPress(options) {
			if (options && options.from === 'navigateBack') return false
			if (this.$refs.tarot) {
				this.$refs.tarot.pageBack()
				return true
			}
			return false
		},
		methods: {
			handleBack() {
				uni.navigateBack()
			},
			handleError(message) {
				if (!message || message === LOGIN_EXPIRED_MESSAGE) return
				uni.showToast({
					title: String(message).slice(0, 30),
					icon: 'none',
					duration: 2500
				})
			},
			async handleAi({ kind, question, readingId }) {
				if (kind === 'rewrite') {
					const data = await rephraseWisdomQuestion({ question })
					return (data && data.question) || ''
				}
				if (!readingId) throw new Error('缺少抽卡记录，请重新抽牌')
				const data = await interpretWisdomReading({ id: readingId })
				const content = data && (data.interpretation || data.basicInterpretation)
				const summary = (content && content.summary) || ''
				const advice = (content && content.advice) || ''
				const text = [summary, advice ? '建议\n' + advice : ''].filter(Boolean).join('\n\n')
				return {
					text,
					interpretation: (data && data.interpretation) || null,
					status: data && data.status
				}
			},
			async handleCreate({ question, spreadId, color }) {
				const data = await createWisdomReading({ question, spreadId })
				rememberColor(data.id, color)
				return normalizeReading(data, color)
			},
			async handleHistory() {
				const data = await getWisdomReadings({ page: 1, size: 20 })
				const list = (data && Array.isArray(data.list) && data.list) || []
				return list
					.filter(item => item && Array.isArray(item.cards) && item.cards.length > 0)
					.map(item => normalizeReading(item))
			},
			async handleDetail(id) {
				const data = await getWisdomReading({ id })
				return normalizeReading(data, readColorMap()[id])
			},
			// 后端提供单条删除接口，没有批量清空接口；分页取第 1 页逐条删除直至清空。
			async handleClearHistory() {
				let guard = 0
				while (guard++ < 50) {
					const data = await getWisdomReadings({ page: 1, size: 30 })
					const list = (data && Array.isArray(data.list) && data.list) || []
					if (!list.length) break
					let deleted = 0
					for (const item of list) {
						if (!item || item.id == null) continue
						await deleteWisdomReading({ id: item.id })
						deleted++
					}
					if (!deleted) break
				}
			}
		}
	}
</script>

<style scoped>
	.wisdom-card-page {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		background: #171b24;
		overflow: hidden;
	}
</style>
