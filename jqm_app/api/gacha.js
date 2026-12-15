import { request } from '@/utils/request.js'

/** 是否拥有卡牌 */
export function getGachaCardOwned(cardId) {
	return request({ url: '/gacha/card/owned', method: 'GET', data: { cardId } })
}

export function getGachaPool() {
	return request({ url: '/gacha/pool', method: 'GET' })
}

export function getGachaPools() {
	return request({ url: '/gacha/pools', method: 'GET' })
}

export function getGachaBag() {
	return request({ url: '/gacha/bag', method: 'GET' })
}

export function getGachaHistory() {
	return request({ url: '/gacha/history', method: 'GET' })
}

export function drawGacha(count = 1) {
	return request({ url: '/gacha/draw', method: 'POST', data: { count } })
}
