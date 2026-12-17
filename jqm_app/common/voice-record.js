/**
 * 按住说话 / 语音转文字 的录音封装
 *
 * - H5 端 uni.getRecorderManager 未实现（调用抛 not supported），走原生
 *   Web Audio：getUserMedia 采集 PCM → 降采样 16k → 编码 WAV → blob URL 作为临时文件上传；
 * - App 端统一使用一个 RecorderManager，避免多页面重复注册监听；
 * - stopRecord() 返回 Promise<tempFilePath>，页面把文件上传到 /community/upload (type=voice)；
 * - 录音能力不可用（权限被拒 / 非安全上下文）时返回 null，错误原因经 getRecordError() 透出。
 */

let lastError = ''

function setError(msg) {
	lastError = msg || ''
}

/** 取最近一次录音失败原因，供页面提示具体问题 */
export function getRecordError() {
	return lastError
}

// #ifdef H5

let h5Stream = null
let h5Ctx = null
let h5Processor = null
let h5SrcRate = 48000
let h5Chunks = []
let recording = false

function h5Teardown() {
	if (h5Processor) {
		try {
			h5Processor.disconnect()
			h5Processor.onaudioprocess = null
		} catch (e) {}
		h5Processor = null
	}
	if (h5Ctx) {
		try {
			h5Ctx.close()
		} catch (e) {}
		h5Ctx = null
	}
	if (h5Stream) {
		h5Stream.getTracks().forEach(t => t.stop())
		h5Stream = null
	}
}

/** Float32 采集数据合并 → 线性插值降采样到 16k → 编码 16bit 单声道 WAV */
function encodeWav(chunks, srcRate, targetRate) {
	let total = 0
	for (let i = 0; i < chunks.length; i++) total += chunks[i].length
	const raw = new Float32Array(total)
	let off = 0
	for (let i = 0; i < chunks.length; i++) {
		raw.set(chunks[i], off)
		off += chunks[i].length
	}
	const ratio = srcRate / targetRate
	const outLen = Math.floor(raw.length / ratio)
	const out = new Float32Array(outLen)
	for (let i = 0; i < outLen; i++) {
		const pos = i * ratio
		const idx = Math.floor(pos)
		const frac = pos - idx
		const a = raw[idx] || 0
		const b = raw[idx + 1] || a
		out[i] = a + (b - a) * frac
	}
	const buffer = new ArrayBuffer(44 + out.length * 2)
	const view = new DataView(buffer)
	const writeStr = (offset, s) => {
		for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i))
	}
	writeStr(0, 'RIFF')
	view.setUint32(4, 36 + out.length * 2, true)
	writeStr(8, 'WAVE')
	writeStr(12, 'fmt ')
	view.setUint32(16, 16, true)
	view.setUint16(20, 1, true)
	view.setUint16(22, 1, true)
	view.setUint32(24, targetRate, true)
	view.setUint32(28, targetRate * 2, true)
	view.setUint16(32, 2, true)
	view.setUint16(34, 16, true)
	writeStr(36, 'data')
	view.setUint32(40, out.length * 2, true)
	let o = 44
	for (let i = 0; i < out.length; i++, o += 2) {
		const s = Math.max(-1, Math.min(1, out[i]))
		view.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true)
	}
	return new Blob([view], { type: 'audio/wav' })
}

/** 开始录音（getUserMedia 为异步，授权结果通过 onError / stopRecord 的 null 结果体现） */
export function startRecord(handlers = {}) {
	if (recording) return true
	setError('')
	if (typeof navigator === 'undefined' || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
		setError('当前浏览器不支持麦克风采集，请改用 Chrome/Edge 并以 localhost 或 HTTPS 访问')
		return false
	}
	navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
		h5Stream = stream
		h5Ctx = new (window.AudioContext || window.webkitAudioContext)()
		h5SrcRate = h5Ctx.sampleRate
		h5Chunks = []
		const source = h5Ctx.createMediaStreamSource(stream)
		h5Processor = h5Ctx.createScriptProcessor(4096, 1, 1)
		source.connect(h5Processor)
		h5Processor.connect(h5Ctx.destination)
		h5Processor.onaudioprocess = ev => {
			if (!recording) return
			h5Chunks.push(new Float32Array(ev.inputBuffer.getChannelData(0)))
		}
		recording = true
		if (handlers.onStart) handlers.onStart()
	}).catch(e => {
		h5Teardown()
		setError('麦克风授权失败：' + ((e && (e.message || e.name)) || e) + '（请允许浏览器使用麦克风）')
		if (handlers.onError) handlers.onError(e)
	})
	return true
}

/** 停止录音，返回 Promise<blobUrl|null> */
export function stopRecord() {
	return new Promise(resolve => {
		if (!recording) {
			resolve(null)
			return
		}
		recording = false
		const chunks = h5Chunks
		const srcRate = h5SrcRate
		h5Chunks = []
		h5Teardown()
		let total = 0
		for (let i = 0; i < chunks.length; i++) total += chunks[i].length
		if (!total) {
			setError('未采集到音频数据，请重试')
			resolve(null)
			return
		}
		const blob = encodeWav(chunks, srcRate, 16000)
		if (blob.size <= 44) {
			setError('录音时长过短，请重试')
			resolve(null)
			return
		}
		resolve(URL.createObjectURL(blob))
	})
}

/** 取消本次录音，丢弃已采集数据 */
export function cancelRecord() {
	if (!recording) return
	recording = false
	h5Chunks = []
	h5Teardown()
}

// #endif

// #ifndef H5

let manager = null
let session = null
let recording = false

function getManager() {
	if (manager) return manager
	if (typeof uni.getRecorderManager !== 'function') {
		setError('当前环境不支持录音')
		return null
	}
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
			const detail = (err && (err.errMsg || err.message)) || (typeof err === 'string' ? err : '')
			setError(detail ? '录音出错：' + detail : '录音出错，请检查麦克风权限')
			if (current && current.onError) current.onError(err)
		})
	} catch (e) {
		manager = null
		setError('录音初始化失败：' + ((e && e.message) || e))
	}
	return manager
}

/** 开始录音 */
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
		setError('录音启动失败：' + ((e && e.message) || e))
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
		guard = setTimeout(() => {
			setError('录音响应超时，请重试')
			finish(null)
		}, 2500)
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
			setError('录音停止失败：' + ((e && e.message) || e))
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

// #endif

export function isRecording() {
	return recording
}
