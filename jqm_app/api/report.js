/**
 * 举报 / 拉黑接口层
 *
 * 提交举报：POST /social/social_report/app/submit
 * 拉黑用户：POST /social/social_blacklist/app/block
 * 截图上传：复用社区上传接口 POST /community/upload
 */
import { request, BASE_URL } from '@/utils/request.js'

/** 提交用户举报（可选同时拉黑） */
export function submitReport(params = {}) {
	return request({
		url: '/social/social_report/app/submit',
		method: 'POST',
		data: {
			targetUserId: params.targetUserId,
			reasonType: params.reasonType,
			reasonDesc: params.reasonDesc || '',
			evidenceUrls: params.evidenceUrls || [],
			blockAfterReport: params.blockAfterReport !== false
		}
	})
}

/** 拉黑用户（幂等） */
export function blockUser(targetUserId) {
	return request({
		url: '/social/social_blacklist/app/block?targetUserId=' + targetUserId,
		method: 'POST'
	})
}

/** 上传举报截图（聊天或主页截图，最多3张） */
export function uploadReportImage(filePath) {
	const token = uni.getStorageSync('token')
	return new Promise((resolve, reject) => {
		uni.uploadFile({
			url: BASE_URL + '/community/upload',
			filePath: filePath,
			name: 'file',
			formData: {
				type: 'image'
			},
			header: token ? {
				Authorization: String(token).startsWith('Bearer ') ? token : 'Bearer ' + token
			} : {},
			success: res => {
				let body = {}
				try {
					body = JSON.parse(res.data || '{}')
				} catch (e) {
					body = {}
				}
				if (res.statusCode !== 200 ||
					(body.code !== undefined && body.code !== 0 && body.code !== 200)) {
					reject(new Error(body.message || '上传失败'))
					return
				}
				resolve(body.data !== undefined ? body.data : body)
			},
			fail: err => reject(new Error((err && err.errMsg) || '上传失败'))
		})
	})
}
