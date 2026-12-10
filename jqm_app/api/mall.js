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

/**
 * 当前用户购物车列表
 * GET /mall/mall_cart/list
 * 返回：[{ id, goodsId, goodsName, coverUrl, price, quantity, goodsCategory, saleState, createDate }]
 */
export function getCartList() {
	return request({
		url: '/mall/mall_cart/list',
		method: 'GET'
	})
}

/**
 * 加入购物车(同一商品重复加入时后端累加数量)
 * POST /mall/mall_cart/add  body: { goodsId, quantity }
 */
export function addCart(goodsId, quantity = 1) {
	return request({
		url: '/mall/mall_cart/add',
		method: 'POST',
		data: {
			goodsId,
			quantity
		}
	})
}

/**
 * 修改购物车数量
 * POST /mall/mall_cart/updateQuantity  body: { id, quantity }
 */
export function updateCartQuantity(id, quantity) {
	return request({
		url: '/mall/mall_cart/updateQuantity',
		method: 'POST',
		data: {
			id,
			quantity
		}
	})
}

/**
 * 删除购物车记录
 * DELETE /mall/mall_cart/{id}
 */
export function deleteCart(id) {
	return request({
		url: '/mall/mall_cart/' + id,
		method: 'DELETE'
	})
}

/**
 * 当前用户收藏夹列表
 * GET /mall/mall_favorite/list
 * 返回：[{ id, goodsId, goodsName, coverUrl, price, goodsCategory, saleState, createDate }]
 */
export function getFavoriteList() {
	return request({
		url: '/mall/mall_favorite/list',
		method: 'GET'
	})
}

/**
 * 收藏商品(后端幂等)
 * POST /mall/mall_favorite/add  body: { goodsId }
 */
export function addFavorite(goodsId) {
	return request({
		url: '/mall/mall_favorite/add',
		method: 'POST',
		data: {
			goodsId
		}
	})
}

/**
 * 取消收藏
 * DELETE /mall/mall_favorite/{goodsId}
 */
export function removeFavorite(goodsId) {
	return request({
		url: '/mall/mall_favorite/' + goodsId,
		method: 'DELETE'
	})
}

/**
 * 当前用户收藏的商品ID集合(星标回显)
 * GET /mall/mall_favorite/ids
 */
export function getFavoriteIds() {
	return request({
		url: '/mall/mall_favorite/ids',
		method: 'GET'
	})
}

/**
 * 当前用户订单分页(含明细与商品封面)
 * GET /mall/mall_order/my/page?pageNum=1&pageSize=10
 * 返回：IPage 结构 { records, total, ... }，records 内含 items 明细列表
 */
export function getMyOrders(pageNum = 1, pageSize = 20) {
	return request({
		url: '/mall/mall_order/my/page',
		method: 'GET',
		data: {
			pageNum,
			pageSize
		}
	})
}

/**
 * 商品购买下单（同会员订阅链路：创建订单+渠道下单）
 * POST /mall/mall_goods/buy { goodsId, payChannel, clientType }
 * payChannel：1微信 2支付宝
 * clientType：h5-手机网站支付(返回收银台表单HTML) app-原生APP支付(返回order字符串)
 * 返回 { orderId, orderNo, payType, payBody, qrCode }
 */
export function buyGoods(goodsId, payChannel, clientType = 'h5') {
	return request({
		url: '/mall/mall_goods/buy',
		method: 'POST',
		data: {
			goodsId,
			payChannel,
			clientType
		}
	})
}
