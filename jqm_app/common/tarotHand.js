/**
 * 智慧卡手势抽牌：H5/桌面浏览器通过摄像头 + MediaPipe HandLandmarker 隔空控制。
 *
 * 手势约定：
 * - 举手，食指指向屏幕任意卡牌：悬停
 * - 拇指和食指捏合：选择悬停的牌
 * - 不捏合时左右移动手掌：旋转牌环
 *
 * 摄像头画面只在本地浏览器渲染与处理，不上传；模型与 WASM 由 CDN 加载。
 * 手机端 App 没有可靠的 Web 摄像头链路时，页面自动退回触摸滑动/点选。
 */

const MEDIAPIPE_MODULE = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs'
const MEDIAPIPE_WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
const HAND_MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'

export function getHandTrackingSupport() {
	try {
		return typeof window !== 'undefined' &&
			typeof document !== 'undefined' &&
			typeof navigator !== 'undefined' &&
			!!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) &&
			typeof WebSocket !== 'undefined'
	} catch (e) {
		return false
	}
}

function cameraErrorMessage(err) {
	const name = err && err.name
	if (name === 'NotAllowedError' || name === 'SecurityError') return '摄像头权限被拒绝'
	if (name === 'NotFoundError' || name === 'OverconstrainedError') return '摄像头不可用'
	if (name === 'NotReadableError') return '摄像头正被其他程序占用'
	if (name === 'AbortError') return '摄像头启动被中断'
	return '摄像头不可用'
}

function sleep(ms) {
	return new Promise(resolve => setTimeout(resolve, ms))
}

/**
 * @param {Object} options { hostId, onFrame, onReady }
 * @returns {Promise<{stop: Function}>}
 */
export async function startHandTracking(options = {}) {
	if (!getHandTrackingSupport()) {
		throw new Error('当前端不支持摄像头手势，请使用触摸滑动选牌')
	}
	const host = options.hostId ? document.getElementById(options.hostId) : null
	if (!host) {
		throw new Error('手势预览区域还未准备好')
	}

	let stream = null
	let video = null
	let canvas = null
	let ctx = null
	let landmarker = null
	let raf = 0
	let stopped = false
	let lastVideoTime = -1
	let lastPalmX = null
	let lastPinch = false
	let lastPinchAt = 0
	let lastEmitAt = 0
	let lastPointer = null
	let lastHandedness = ''

	const cleanup = () => {
		stopped = true
		if (raf) {
			cancelAnimationFrame(raf)
			raf = 0
		}
		try {
			if (landmarker) landmarker.close()
		} catch (e) {}
		landmarker = null
		if (stream) {
			stream.getTracks().forEach(track => {
				try { track.stop() } catch (e) {}
			})
			stream = null
		}
		if (video && video.parentNode) video.parentNode.removeChild(video)
		if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas)
		video = null
		canvas = null
		ctx = null
	}

	try {
		stream = await navigator.mediaDevices.getUserMedia({
			video: { facingMode: 'user', width: 640, height: 480 },
			audio: false
		})

		video = document.createElement('video')
		video.setAttribute('playsinline', '')
		video.setAttribute('autoplay', '')
		video.muted = true
		video.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;transform:scaleX(-1);background:#080612;pointer-events:none;'
		canvas = document.createElement('canvas')
		canvas.width = 200
		canvas.height = 150
		canvas.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;transform:scaleX(-1);pointer-events:none;'
		host.appendChild(video)
		host.appendChild(canvas)
		ctx = canvas.getContext('2d')
		video.srcObject = stream
		await video.play()

		let vision = null
		try {
			// @vite-ignore：CDN 模块不参与本地打包，只在用户主动开启手势模式时加载。
			vision = await import(/* @vite-ignore */ MEDIAPIPE_MODULE)
		} catch (e) {
			throw new Error('手势识别组件加载失败，请检查网络或改用触摸选牌')
		}
		const fileset = await vision.FilesetResolver.forVisionTasks(MEDIAPIPE_WASM)
		try {
			landmarker = await vision.HandLandmarker.createFromOptions(fileset, {
				baseOptions: { modelAssetPath: HAND_MODEL, delegate: 'GPU' },
				runningMode: 'VIDEO',
				numHands: 1,
				minHandDetectionConfidence: 0.5,
				minHandPresenceConfidence: 0.5,
				minTrackingConfidence: 0.5
			})
		} catch (gpuError) {
			// 没有 GPU 的桌面浏览器退回 CPU。
			landmarker = await vision.HandLandmarker.createFromOptions(fileset, {
				baseOptions: { modelAssetPath: HAND_MODEL, delegate: 'CPU' },
				runningMode: 'VIDEO',
				numHands: 1,
				minHandDetectionConfidence: 0.5,
				minHandPresenceConfidence: 0.5,
				minTrackingConfidence: 0.5
			})
		}
		if (stopped) {
			cleanup()
			throw new Error('手势模式已关闭')
		}

		const links = [
			[0, 1], [1, 2], [2, 3], [3, 4],
			[0, 5], [5, 6], [6, 7], [7, 8],
			[0, 9], [9, 10], [10, 11], [11, 12],
			[0, 13], [13, 14], [14, 15], [15, 16],
			[0, 17], [17, 18], [18, 19], [19, 20],
			[5, 9], [9, 13], [13, 17]
		]
		const tips = [4, 8, 12, 16, 20]

		const drawSkeleton = landmarks => {
			if (!ctx) return
			ctx.clearRect(0, 0, canvas.width, canvas.height)
			if (!landmarks) return
			const w = canvas.width
			const h = canvas.height
			ctx.strokeStyle = 'rgba(220, 193, 130, 0.7)'
			ctx.lineWidth = 2
			for (const [a, b] of links) {
				const p = landmarks[a]
				const q = landmarks[b]
				ctx.beginPath()
				ctx.moveTo(p.x * w, p.y * h)
				ctx.lineTo(q.x * w, q.y * h)
				ctx.stroke()
			}
			for (let i = 0; i < landmarks.length; i += 1) {
				const p = landmarks[i]
				ctx.beginPath()
				ctx.arc(p.x * w, p.y * h, tips.includes(i) ? 4 : 2.3, 0, Math.PI * 2)
				ctx.fillStyle = tips.includes(i) ? 'rgba(248, 226, 170, 0.95)' : 'rgba(177, 145, 255, 0.85)'
				ctx.fill()
			}
			const a = landmarks[4]
			const b = landmarks[8]
			ctx.beginPath()
			ctx.arc((a.x + b.x) * w / 2, (a.y + b.y) * h / 2, 8, 0, Math.PI * 2)
			ctx.fillStyle = 'rgba(213, 181, 102, 0.35)'
			ctx.fill()
			ctx.strokeStyle = 'rgba(248, 226, 170, 0.98)'
			ctx.lineWidth = 2
			ctx.stroke()
		}

		const tick = now => {
			if (stopped) return
			raf = requestAnimationFrame(tick)
			if (!video || video.readyState < 2 || !landmarker) return
			if (video.currentTime === lastVideoTime) return
			lastVideoTime = video.currentTime
			let result = null
			try {
				result = landmarker.detectForVideo(video, now)
			} catch (e) {
				return
			}
			const lm = result && result.landmarks && result.landmarks.length ? result.landmarks[0] : null
			if (!lm) {
				drawSkeleton(null)
				lastPalmX = null
				lastPinch = false
				lastPointer = null
				if (typeof options.onFrame === 'function' && now - lastEmitAt > 80) {
					lastEmitAt = now
					options.onFrame({ visible: false })
				}
				return
			}
			drawSkeleton(lm)
			const wrist = lm[0]
			const middleMcp = lm[9]
			const thumb = lm[4]
			const indexTip = lm[8]
			const palmSize = Math.max(0.001, Math.hypot(wrist.x - middleMcp.x, wrist.y - middleMcp.y))
			const pinchDistance = Math.hypot(thumb.x - indexTip.x, thumb.y - indexTip.y)
			const pinch = pinchDistance / palmSize < 0.38
			const pinchEdge = pinch && !lastPinch && now - lastPinchAt > 520
			if (pinchEdge) lastPinchAt = now
			lastPinch = pinch

			const palmX = (wrist.x + middleMcp.x) / 2
			let rotateDelta = 0
			if (lastPalmX !== null && !pinch) {
				const dx = palmX - lastPalmX
				if (Math.abs(dx) > 0.003) {
					rotateDelta = dx * 420
				}
			}
			lastPalmX = palmX
			lastHandedness = result.handedness && result.handedness.length
				? (result.handedness[0][0] && result.handedness[0][0].categoryName) || ''
				: ''
			lastPointer = {
				// 水平镜像：摄像头画面中向右移动，屏幕上的指针也向右
				x: 1 - indexTip.x,
				y: indexTip.y,
				pinching: pinch
			}
			if (now - lastEmitAt > 32) {
				lastEmitAt = now
				if (typeof options.onFrame === 'function') {
					options.onFrame({
						visible: true,
						pointer: lastPointer,
						pinched: pinchEdge,
						pinching: pinch,
						rotateDelta,
						handedness: lastHandedness,
						landmarks: lm
					})
				}
			}
		}

		await sleep(60)
		raf = requestAnimationFrame(tick)
		if (typeof options.onReady === 'function') options.onReady()
		return { stop: cleanup }
	} catch (err) {
		cleanup()
		if (err && /手势识别组件|手势模式已关闭|不支持|准备好/.test(err.message || '')) throw err
		throw new Error(cameraErrorMessage(err))
	}
}
