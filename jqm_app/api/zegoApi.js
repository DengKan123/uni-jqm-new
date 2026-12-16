import {
	BASE_URL
} from '@/utils/request.js'

function authHeader() {
	const token = uni.getStorageSync('token')
	if (!token) return {}
	return {
		Authorization: String(token).startsWith('Bearer ') ? String(token) : 'Bearer ' + token
	}
}

// 1. 获取zego RTC token
export function getZegoToken(userId, roomId) {
	return new Promise((resolve, reject) => {
		uni.request({
			url: `${BASE_URL}/ai/test/zego-token`,
			method: "GET",
			header: Object.assign({ "Content-Type": "application/json" }, authHeader()),
			data: {
				userId,
				roomId
			},
			success: res => {
				if (res.statusCode === 200) {
					resolve(res.data)
				} else {
					reject(res)
				}
			},
			fail: err => reject(err)
		})
	})
}
// 2. 开始数字人视频通话 start-digital-human
export function startDigitalHuman(params) {
	console.log("=====API层收到入参params=====", params)
	return new Promise((resolve, reject) => {
		const sendBody = {
			digital_human_id: params.digital_human_id,
			config_id: params.config_id,
			user_id: params.user_id,
			room_id: params.room_id,
			user_stream_id: params.user_stream_id
		}
		console.log("=====实际发给后端的body=====", sendBody)
		uni.request({
			url: `${BASE_URL}/ai/test/start-digital-human`,
			method: "POST",
			header: Object.assign({ "Content-Type": "application/json" }, authHeader()),
			data: sendBody,
			success: res => {
				if (res.statusCode === 200) resolve(res.data)
				else reject(res)
			},
			fail: err => reject(err)
		})
	})
}
//3. 开播数字人
export function startLiveDigitalHuman(roomId) {
	return new Promise((resolve, reject) => {
		uni.request({
			url: `${BASE_URL}/ai/test/start-live-digital-human`,
			method: "POST",
			header: Object.assign({ "Content-Type": "application/json" }, authHeader()),
			data: {
				roomId
			},
			success: res => {
				if (res.statusCode === 200) resolve(res.data)
				else reject(res)
			},
			fail: err => reject(err)
		})
	})
}
//4. 触发TTS播报
export function sendAgentTts(instanceId, text) {
	return new Promise((resolve, reject) => {
		uni.request({
			url: `${BASE_URL}/ai/test/send-agent-instance-tts`,
			method: "POST",
			header: Object.assign({ "Content-Type": "application/json" }, authHeader()),
			data: {
				agentInstanceId: instanceId,
				text: text
			},
			success: res => {
				if (res.statusCode === 200) resolve(res.data)
				else reject(res)
			},
			fail: err => reject(err)
		})
	})
}
//5. 停止通话销毁智能体
export function stopAgent(instanceId) {
	return new Promise((resolve, reject) => {
		uni.request({
			url: `${BASE_URL}/ai/test/stop`,
			method: "POST",
			header: Object.assign({ "Content-Type": "application/json" }, authHeader()),
			data: {
				agentInstanceId: instanceId
			},
			success: res => {
				if (res.statusCode === 200) resolve(res.data)
				else reject(res)
			},
			fail: err => reject(err)
		})
	})
}
//6. 获取 ZIM token（即时通讯登录用）
// 约定：GET /ai/test/zim-token?userId=xxx&userName=yyy
// 返回：{ token: "..." }（也兼容 { data: { token } } / { Token }）
export function getZimToken(userId, userName) {
	return new Promise((resolve, reject) => {
		uni.request({
			url: `${BASE_URL}/ai/test/zim-token`,
			method: "GET",
			header: Object.assign({ "Content-Type": "application/json" }, authHeader()),
			data: {
				userId,
				userName
			},
			success: res => {
				if (res.statusCode === 200) resolve(res.data)
				else reject(res)
			},
			fail: err => reject(err)
		})
	})
}
