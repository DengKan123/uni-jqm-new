/**
 * 按住说话 / 语音转文字 的录音封装
 *
 * - 统一使用一个 RecorderManager，避免多页面重复注册监听；
 * - stopRecord() 返回 Promise<tempFilePath>，页面把文件上传到 /community/asr；
 * - 录音能力不可用（H5 / 权限被拒）时返回 null，页面提示用户改用文字输入。
 */

let manager = null
let session = null
let recording = false

function getManager() {
	if (manager) return manager
	if (typeof uni.getRecorderManager !== 'function') return null
	try {
		manager = uni.getRecorderManager()
		manager.onStop(res => {
			recording = false
			const current = session
			session = null
			if (current && current.onStop) current.onStop(res || {})
		})
		manager.onError(err => {
			recording = false
			const current = session
			session = null
			if (current && current.onError) current.onError(err)
		})
	} catch (e) {
		manager = null
	}
	return manager
}

/**
 * 开始录音
 * @param {Object} handlers { onStart, onStop, onError }
 * @returns {Boolean} 是否真正调用了原生录音
 */
export function startRecord(handlers = {}) {
	if (recording) return true
	session = handlers
	const recorder = getManager()
	if (!recorder) {
		// 当前平台没有录音能力，交给页面走语音转文字兜底
		if (handlers.onStart) handlers.onStart()
		return false
	}
	try {
		recorder.start({
			duration: 60000,
			sampleRate: 16000,
			numberOfChannels: 1,
			encodeBitRate: 48000,
			format: 'mp3'
		})
		recording = true
		if (handlers.onStart) handlers.onStart()
		return true
	} catch (e) {
		session = null
		recording = false
		if (handlers.onError) handlers.onError(e)
		return false
	}
}

/** 停止录音，返回 Promise<tempFilePath|null> */
export function stopRecord() {
	return new Promise(resolve => {
		if (!recording) {
			resolve(null)
			return
		}
		const recorder = getManager()
		if (!recorder) {
			recording = false
			const current = session
			session = null
			if (current && current.onStop) current.onStop({})
			resolve(null)
			return
		}
		const previous = session
		let settled = false
		let guard = null
		const finish = path => {
			if (settled) return
			settled = true
			if (guard) clearTimeout(guard)
			resolve(path || null)
		}
		guard = setTimeout(() => finish(null), 2500)
		session = {
			onStart: previous && previous.onStart,
			onError: err => {
				if (previous && previous.onError) previous.onError(err)
				finish(null)
			},
			onStop: res => {
				if (previous && previous.onStop) previous.onStop(res || {})
				finish(res && res.tempFilePath ? res.tempFilePath : null)
			}
		}
		try {
			recorder.stop()
		} catch (e) {
			recording = false
			session = null
			if (previous && previous.onError) previous.onError(e)
			finish(null)
		}
	})
}

/** 取消本次录音，不触发 onStop 回调 */
export function cancelRecord() {
	if (!recording) return
	session = null
	recording = false
	const recorder = getManager()
	if (recorder) {
		try {
			recorder.stop()
		} catch (e) {}
	}
}

export function isRecording() {
	return recording
}
