import {
	request
} from '@/utils/request.js'

/** 钱包首页汇总 */
export function getWalletSummary() {
	return request({
		url: '/live/wallet/summary',
		method: 'GET'
	})
}

/** 提现规则 */
export function getWalletRules() {
	return request({
		url: '/live/wallet/rules',
		method: 'GET'
	})
}

/** 收益统计 */
export function getIncomeStats(month) {
	return request({
		url: '/live/wallet/income/stats',
		method: 'GET',
		data: month ? {
			month
		} : {}
	})
}

/** 收支记录 */
export function getWalletRecords(params = {}) {
	return request({
		url: '/live/wallet/records',
		method: 'GET',
		data: {
			type: params.type || 'all',
			month: params.month || '',
			pageNum: params.pageNum || 1,
			pageSize: params.pageSize || 20
		}
	})
}

/** 提现账户列表 */
export function getWalletAccounts() {
	return request({
		url: '/live/wallet/accounts',
		method: 'GET'
	})
}

/** 添加提现账户 */
export function addWalletAccount(data) {
	return request({
		url: '/live/wallet/accounts',
		method: 'POST',
		data
	})
}

/** 设为默认提现账户 */
export function setDefaultWalletAccount(id) {
	return request({
		url: '/live/wallet/accounts/' + id + '/default',
		method: 'POST'
	})
}

/** 删除提现账户 */
export function deleteWalletAccount(id) {
	return request({
		url: '/live/wallet/accounts/' + id,
		method: 'DELETE'
	})
}

/** 申请提现 */
export function submitWithdraw(data) {
	return request({
		url: '/live/wallet/withdraw',
		method: 'POST',
		data
	})
}

/** 发送短信验证码(复用用户手机号验证码接口) */
export function sendWalletCaptcha(phoneNumber) {
	return request({
		url: '/user/user_account/captcha',
		method: 'POST',
		data: {
			phoneNumber
		}
	})
}
