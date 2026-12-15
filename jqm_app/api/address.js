/**
 * 收货地址相关接口
 */
import {
	request
} from '@/utils/request.js'

/**
 * 当前用户收货地址列表(默认地址在前)
 * GET /user/address/list
 * 返回 [{ id, receiverName, receiverPhone, province, city, district, detailAddress, label, isDefault }]
 */
export function getMyAddresses() {
	return request({
		url: '/user/address/list',
		method: 'GET'
	})
}

/**
 * 保存收货地址(id为空新增，否则更新)
 * POST /user/address/save
 * 返回 { id }
 */
export function saveAddress(data) {
	return request({
		url: '/user/address/save',
		method: 'POST',
		data
	})
}

/**
 * 删除收货地址
 * DELETE /user/address/{id}
 */
export function deleteAddress(id) {
	return request({
		url: '/user/address/' + id,
		method: 'DELETE'
	})
}

/**
 * 设为默认地址
 * POST /user/address/default/{id}
 */
export function setDefaultAddress(id) {
	return request({
		url: '/user/address/default/' + id,
		method: 'POST'
	})
}
