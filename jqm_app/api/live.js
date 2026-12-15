import {
	BASE_URL,
	handleUnauthorized,
	LOGIN_EXPIRED_MESSAGE
} from '@/utils/request.js'

function request(options = {}) {
	return new Promise((resolve, reject) => {
		const token = uni.getStorageSync('token')
		uni.request({
			url: BASE_URL + options.url,
			method: options.method || 'GET',
			data: options.data || {},
			header: Object.assign({
				'Content-Type': 'application/json'
			}, token ? {
				Authorization: String(token).startsWith('Bearer ') ? token : 'Bearer ' + token
			} : {}),
			success: res => {
				const body = res.data || {}
				if (res.statusCode === 401) {
					// 登录过期：清除登录信息并跳登录页，提示固定文案
					handleUnauthorized()
					reject(new Error(LOGIN_EXPIRED_MESSAGE))
					return
				}
				if (res.statusCode !== 200 || (body.code !== undefined && body.code !== 0 && body.code !== 200)) {
					reject(new Error(body.message || '请求失败'))
					return
				}
				resolve(body.data !== undefined ? body.data : body)
			},
			fail: err => reject(new Error(err.errMsg || '网络异常'))
		})
	})
}

export function getLiveHosts(params = {}) {
	return request({ url: '/live/hosts', data: { mode: params.mode || 'public', keyword: params.keyword || '' } })
}
export function getLiveRoom(hostId) {
	return request({ url: '/live/hosts/' + hostId + '/room' })
}
export function connectLive(hostId, mode) {
	return request({ url: '/live/hosts/' + hostId + '/connect', method: 'POST', data: { mode } })
}
export function endLiveSession(sessionId) {
	return request({ url: '/live/sessions/' + sessionId + '/end', method: 'POST' })
}
export function getLiveMessages(sessionId) {
	return request({ url: '/live/sessions/' + sessionId + '/messages' })
}
export function sendLiveMessage(sessionId, content) {
	return request({ url: '/live/sessions/' + sessionId + '/messages', method: 'POST', data: { content } })
}
export function updateLiveSettings(hostId, settings) {
	return request({ url: '/live/hosts/' + hostId + '/settings', method: 'POST', data: settings })
}

export function getMyLiveHost() {
	return request({ url: '/live/my/host' })
}
export function applyLiveHost(data) {
	return request({ url: '/live/hosts/apply', method: 'POST', data })
}
export function acceptLiveSession(sessionId) {
	return request({ url: '/live/sessions/' + sessionId + '/accept', method: 'POST' })
}
export function rejectLiveSession(sessionId) {
	return request({ url: '/live/sessions/' + sessionId + '/reject', method: 'POST' })
}
export function skipLiveQueue(hostId) {
	return request({ url: '/live/hosts/' + hostId + '/skip', method: 'POST' })
}
export function cancelLiveHost() {
	return request({ url: '/live/my/host/cancel', method: 'POST' })
}

export function leaveLiveHost(hostId) {
	return request({ url: '/live/hosts/' + hostId + '/leave', method: 'POST' })
}

export function updateHostNickname(nickname) {
	return request({ url: '/live/my/host/nickname', method: 'POST', data: { nickname } })
}

export function updateHostAvatar(avatar) {
	return request({ url: '/live/my/host/avatar', method: 'POST', data: { avatar } })
}
