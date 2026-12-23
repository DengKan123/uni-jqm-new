/**
 * 本命性格 / 人格评论区的展示元数据。
 * 真正的房间鉴权和数据以后端 member / comment 表为准，这里只负责标题、配色与文案。
 */
export const PERSONALITY_COMMENT_CONTEXT_KEY = 'rikalm_astrology_comment_context_v1'

const ROOMS = {
	active: {
		dimension: 'polarity', typeKey: 'active', typeLabel: '主动型', signLabel: '阳性星座',
		color: '#ff9b9f',
		description: '阳性星座（火象与风象）占比更大。你通常更愿意主动向外表达、推动事情，也更容易在行动中确认自己的方向。'
	},
	passive: {
		dimension: 'polarity', typeKey: 'passive', typeLabel: '被动型', signLabel: '阴性星座',
		color: '#7cc7ee',
		description: '阴性星座（土象与水象）占比更大。你通常更擅长观察、感受与沉淀，在回应前会先在心里确认安全感。'
	},
	fire: {
		dimension: 'element', typeKey: 'fire', typeLabel: '动力型', signLabel: '火象星座',
		color: '#ff9b9f',
		description: '火象星座占比更大，你的动力属性更强。你常常处在兴奋、活跃的状态，对新鲜事物充满好奇，也更容易用行动带动身边的人。'
	},
	earth: {
		dimension: 'element', typeKey: 'earth', typeLabel: '物质型', signLabel: '土象星座',
		color: '#f5c178',
		description: '土象星座占比更大，你的物质属性更强。你重视可触摸的成果、秩序和稳定的节奏，习惯把想法一步步落到现实。'
	},
	air: {
		dimension: 'element', typeKey: 'air', typeLabel: '社交型', signLabel: '风象星座',
		color: '#8edcae',
		description: '风象星座占比更大，你的社交属性更强。你擅长在想法的流动中理解世界，也需要交流、连接和新的视角。'
	},
	water: {
		dimension: 'element', typeKey: 'water', typeLabel: '情感型', signLabel: '水象星座',
		color: '#7cc7ee',
		description: '水象星座占比更大，你的情感属性更强。你对他人的情绪和环境的细微变化很敏感，重视情感的真实与深度。'
	}
}

export function personalityRoomMeta(dimension, typeKey) {
	const meta = ROOMS[typeKey]
	if (meta && meta.dimension === dimension) return Object.assign({}, meta)
	if (dimension === 'transit' && typeKey) {
		return {
			dimension: 'transit',
			typeKey,
			typeLabel: typeKey,
			signLabel: '',
			color: '#8edcae',
			description: '正在经历「' + typeKey + '」行运主题的测友，在这里分享真实感受与经验。'
		}
	}
	if (dimension === 'sky' && typeKey) {
		return {
			dimension: 'sky',
			typeKey,
			typeLabel: typeKey,
			signLabel: '',
			color: '#f5c178',
			description: '同一个天象下，在这里分享你的感受、观察和此刻的状态。'
		}
	}
	if ((dimension === 'sign' || dimension === 'house' || dimension === 'aspect') && typeKey) {
		return {
			dimension,
			typeKey,
			typeLabel: typeKey,
			signLabel: '',
			color: '#e3b995',
			description: '和你拥有相同星盘配置的测友，在这里分享真实体验。'
		}
	}
	return {
		dimension: dimension || '',
		typeKey: typeKey || '',
		typeLabel: typeKey || '同类型',
		signLabel: '',
		color: '#d8bb89',
		description: '每个性格与人格都有自己的同类交流区，在这里分享你的真实体验。'
	}
}

export function personalityRoomHeadline(meta) {
	if (!meta) return ''
	return meta.typeLabel + (meta.signLabel ? '（' + meta.signLabel + '占比大）' : '')
}

export function readPersonalityCommentContext(dimension, typeKey) {
	try {
		const context = uni.getStorageSync(PERSONALITY_COMMENT_CONTEXT_KEY)
		if (!context) return null
		if (context.dimension !== dimension || context.typeKey !== typeKey) return null
		return context
	} catch (e) {
		return null
	}
}

export function savePersonalityCommentContext(context) {
	try {
		uni.setStorageSync(PERSONALITY_COMMENT_CONTEXT_KEY, context)
	} catch (e) {}
}
