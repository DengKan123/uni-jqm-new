/**
 * 商城接口层
 * 统一走 utils/request.js：自动携带登录 token、统一响应解包与错误提示
 */
import {
	request
} from '@/utils/request.js'

/**
 * 商品分页列表
 * GET /mall/mall_goods/page?pageNum=1&pageSize=20&keyword=xxx&goodsCategory=1
 * goodsCategory：1手表 2流量 3盲盒
 * 返回：IPage 结构 { records, total, ... }
 */
export function getGoodsPage(params = {}) {
	return request({
		url: '/mall/mall_goods/page',
		method: 'GET',
		data: {
			pageNum: params.pageNum || 1,
			pageSize: params.pageSize || 20,
			keyword: params.keyword || '',
			goodsCategory: params.goodsCategory
		}
	})
}

/**
 * 商品详情
 * GET /mall/mall_goods/{id}
 */
export function getGoodsDetail(params = {}) {
	return request({
		url: '/mall/mall_goods/' + params.id,
		method: 'GET'
	})
}

/**
 * 查询当前登录用户指定货币的余额
 * GET /user/user_currency_account/balance?currencyCode=xxx
 * 流量货币编码固定为 TOKEN
 */
export function getCurrencyBalance(currencyCode) {
	return request({
		url: '/user/user_currency_account/balance',
		method: 'GET',
		data: {
			currencyCode
		}
	})
}
