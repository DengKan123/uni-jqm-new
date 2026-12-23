/**
 * 智慧卡手势抽牌：通过摄像头 + MediaPipe HandLandmarker 隔空控制。
 * H5 直接运行；App-vue 逻辑层没有 DOM，由页面内的 renderjs（handRender）在视图层运行同一套代码。
 *
 * 手势约定：
 * - 举手，用拇指与食指之间的位置指向屏幕任意卡牌：悬停
 * - 拇指和食指捏合：选择悬停的牌
 * - 五指张开，左右移动手掌：旋转牌环（指向卡牌时不会误转）
 * - 五指张开快速横扫（挥手）：触发一次大幅度转动牌环（wave 事件）
 *
 * 摄像头画面只在本地浏览器渲染与处理，不上传；模型与 WASM 优先使用随包静态资源，
 * 本地加载失败时再回退 CDN。
 * 不支持的环境会自动退回触摸滑动/点选。
 */

function resolveLocalMediaPipe(relativePath) {
	try {
		if (typeof location !== 'undefined' && location.href) {
			// H5 与 App 的 renderjs 都按当前页面地址解析：App 是 file:///.../www/__uniappview.html，
			// 不能用根路径 /static（file 协议下会指向手机根目录）。
			return new URL('static/tarot/mediapipe/' + relativePath, location.href).href
		}
	} catch (e) {}
	return '/static/tarot/mediapipe/' + relativePath
}

const LOCAL_MEDIAPIPE = {
	module: resolveLocalMediaPipe('vision_bundle.mjs'),
	wasm: resolveLocalMediaPipe('wasm'),
	model: resolveLocalMediaPipe('hand_landmarker.task')
}
const CDN_MEDIAPIPE = {
	module: 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs',
	wasm: 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm',
	model: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'
}

function loadModelBuffer(url) {
	return new Promise((resolve, reject) => {
		try {
			const xhr = new XMLHttpRequest()
			xhr.open('GET', url, true)
			xhr.responseType = 'arraybuffer'
			xhr.onload = () => {
				if ((xhr.status === 0 || (xhr.status >= 200 && xhr.status < 300)) && xhr.response && xhr.response.byteLength > 0) {
					resolve(new Uint8Array(xhr.response))
				} else {
					reject(new Error('模型文件读取失败'))
				}
			}
			xhr.onerror = () => reject(new Error('模型文件读取失败'))
			xhr.send()
		} catch (e) {
			reject(e)
		}
	})
}

// 挥手大滑：张开手掌在窗口时间内横扫超过阈值距离，触发一次大幅度转动牌环。
// 慢速的逐帧平移（用于连续旋转）不会达到该速度与幅度，二者互不干扰。
const WAVE_WINDOW_MS = 320
const WAVE_DISTANCE = 0.26
const WAVE_COOLDOWN_MS = 600

export function getHandTrackingSupport() {
	try {
		return typeof window !== 'undefined' &&
			typeof document !== 'undefined' &&
			typeof navigator !== 'undefined' &&
			!!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)
	} catch (e) {
		return false
	}
}

/** 不支持时的原因说明，给页面用更明确的提示，避免用户点了没有反应。 */
export function getHandTrackingHint() {
	if (getHandTrackingSupport()) return ''
	if (typeof window !== 'undefined' && window.isSecureContext === false) {
		return '手势模式需要通过 HTTPS 或 localhost 打开，当前环境无法使用摄像头'
	}
	if (typeof navigator === 'undefined' || !(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) {
		return '当前浏览器或 App 端不支持摄像头手势，请使用触摸滑动选牌'
	}
	return '当前环境不支持摄像头手势，请使用触摸滑动选牌'
}

/**
 * 从一帧 MediaPipe 手部 21 个关键点读取手势状态。
 * - 指针：拇指尖(4)与食指尖(8)的中点，捏合时位置不会突然跳走
 * - 捏合：0.06 内触发，已捏合时放宽到 0.09 释放（防抖）
 * - 张掌：至少 4 根手指伸直，用于区分“指向卡牌”和“挥动旋转”
 */
export function readHandGestureState(landmarks, wasPinching) {
	const wrist = landmarks[0]
	const thumb = landmarks[4]
	const indexTip = landmarks[8]
	const pinchDistance = Math.hypot(thumb.x - indexTip.x, thumb.y - indexTip.y)
	const pinching = wasPinching ? pinchDistance < 0.09 : pinchDistance < 0.06
	const tips = [4, 8, 12, 16, 20]
	const fingerRefs = [2, 6, 10, 14, 18]
	let extendedCount = 0
	for (let i = 0; i < tips.length; i += 1) {
		const tip = landmarks[tips[i]]
		const ref = landmarks[fingerRefs[i]]
		if (i === 0 ? Math.abs(tip.x - ref.x) >= 0.02 : tip.y < ref.y) extendedCount += 1
	}
	return {
		pointer: {
			// 水平镜像：摄像头画面中向右移动，屏幕上的指针也向右
			x: 1 - (thumb.x + indexTip.x) / 2,
			y: (thumb.y + indexTip.y) / 2
		},
		wristX: wrist.x,
		pinchDistance,
		pinching,
		extendedCount,
		openPalm: extendedCount >= 4 && !pinching
	}
}

/**
 * 手势虚拟指针的牌环命中：几何最近邻 + 自适应吸附（H5 与 App renderjs 共用）。
 *
 * 不能只靠 document.elementsFromPoint 的层叠结果：牌环后半圈（“后面的牌”）缩放小、
 * 透明度低、z-index 也低，还会被前排牌盖住；24 张牌在远端水平间距只有约 29px，近乎重叠，
 * 单点像素命中时栈顶永远是上层牌，后排牌几乎轮不到。隔空指针是一个虚拟光点，
 * 更符合直觉的判定是：在吸附热区内，选择牌面中心离光点最近的那张，与 DOM 层叠顺序无关。
 *
 * @param {number} x 视口坐标 x（与 getBoundingClientRect 同坐标系）
 * @param {number} y 视口坐标 y
 * @param {Object} [options]
 * @param {number} [options.snapRadius] 基础吸附距离(px)，默认按屏宽取 22~34
 * @param {number} [options.viewWidth] 视口宽，缺省取 window.innerWidth
 * @returns {number} data-ring-index；未命中返回 -1
 */
export function hitRingCardAtPoint(x, y, options = {}) {
	if (typeof document === 'undefined' || !document.querySelectorAll) return -1
	const viewWidth = options.viewWidth
		|| (typeof window !== 'undefined' && window.innerWidth) || 375
	const baseSnap = options.snapRadius
		|| Math.max(22, Math.min(34, Math.round(viewWidth * 0.08)))
	let nodes = null
	try {
		nodes = document.querySelectorAll('.ring-card[data-ring-index]')
	} catch (e) {
		return -1
	}
	let bestIndex = -1
	let bestCenterDist = Infinity
	for (let i = 0; i < nodes.length; i += 1) {
		const el = nodes[i]
		const rect = el.getBoundingClientRect()
		if (!rect || rect.width < 4 || rect.height < 4) continue
		// 远处的牌缩放后很小（最小约 27px 宽），给越小的牌越大的额外吸附宽容度。
		const minSide = Math.min(rect.width, rect.height)
		const snap = baseSnap + Math.max(0, 16 - minSide / 3)
		// 光点到矩形的最近距离：落在牌面内为 0，落在牌面外按外扩热区判定。
		const dx = Math.max(rect.left - x, 0, x - rect.right)
		const dy = Math.max(rect.top - y, 0, y - rect.bottom)
		if (Math.hypot(dx, dy) > snap) continue
		const cx = rect.left + rect.width / 2
		const cy = rect.top + rect.height / 2
		const centerDist = Math.hypot(x - cx, y - cy)
		// 多张牌同时进入热区（远端重叠）时，中心最近者就是用户瞄准的牌。
		if (centerDist < bestCenterDist) {
			bestCenterDist = centerDist
			bestIndex = Number(el.dataset.ringIndex)
		}
	}
	return Number.isFinite(bestIndex) ? bestIndex : -1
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
 * One Euro 滤波（指针坐标平滑）：
 * 手慢时增强平滑、滤掉关键点抖动；手快时自动降低平滑、避免光标拖后发黏。
 * 入参是 0~1 的归一化坐标，参数按归一化速度调校；x/y 各持一个实例。
 */
class OneEuroFilter {
	constructor(minCutoff = 1.6, beta = 1.1, dCutoff = 1) {
		this.minCutoff = minCutoff
		this.beta = beta
		this.dCutoff = dCutoff
		this.xPrev = 0
		this.dxPrev = 0
		this.tPrev = 0
		this.hasPrev = false
	}

	static alpha(cutoff, dt) {
		const tau = 1 / (2 * Math.PI * cutoff)
		return 1 / (1 + tau / dt)
	}

	filter(x, t) {
		if (!this.hasPrev) {
			this.hasPrev = true
			this.xPrev = x
			this.tPrev = t
			this.dxPrev = 0
			return x
		}
		let dt = (t - this.tPrev) / 1000
		if (!isFinite(dt) || dt <= 0) dt = 1 / 30
		// 标签页切走后再回来可能间隔很大，钳制住避免滤波系数异常。
		dt = Math.min(dt, 0.2)
		const dx = (x - this.xPrev) / dt
		const aD = OneEuroFilter.alpha(this.dCutoff, dt)
		const dxHat = this.dxPrev + aD * (dx - this.dxPrev)
		const cutoff = this.minCutoff + this.beta * Math.abs(dxHat)
		const a = OneEuroFilter.alpha(cutoff, dt)
		const xHat = this.xPrev + a * (x - this.xPrev)
		this.xPrev = xHat
		this.dxPrev = dxHat
		this.tPrev = t
		return xHat
	}

	reset() {
		this.hasPrev = false
		this.xPrev = 0
		this.dxPrev = 0
		this.tPrev = 0
	}
}

function createPointerSmoother() {
	return { x: new OneEuroFilter(), y: new OneEuroFilter() }
}

/**
 * @param {Object} options { hostId, onFrame, onReady, detectIntervalMs, videoWidth, videoHeight }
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
	let lastWristX = null
	let lastPinch = false
	let lastPinchAt = 0
	let pendingPinch = false
	let pendingRotation = 0
	let pendingWave = 0
	let waveSamples = []
	let lastWaveAt = 0
	let lastEmitAt = 0
	let lastPointer = null
	let lastHandedness = ''
	let activeDelegate = 'GPU'
	let cpuFallbackAttempted = false
	let detectErrorCount = 0
	// 检测节奏：detectIntervalMs 作为基准/初始间隔，实际间隔会按推理耗时与设备档位自适应，
	// 兼容低端机性能（自动拉大间隔给渲染让路）与高端机颗粒度（自动缩短到更细的检测粒度）。
	const baseInterval = Math.max(0, Number(options.detectIntervalMs) || 0)
	const hwCores = (typeof navigator !== 'undefined' && navigator.hardwareConcurrency) || 4
	const hwMemory = (typeof navigator !== 'undefined' && navigator.deviceMemory) || 4
	const lowEndDevice = hwCores <= 4 || hwMemory <= 3
	const intervalMin = baseInterval > 0 ? Math.max(24, Math.round(baseInterval * 0.55)) : 24
	const intervalMax = baseInterval > 0
		? Math.round(baseInterval * (lowEndDevice ? 1.45 : 1.25))
		: (lowEndDevice ? 120 : 80)
	let activeInterval = baseInterval > 0 ? baseInterval : 33
	let detectEmaMs = 0
	let detectSampleCount = 0
	let lastDetectAt = 0
	const pointerSmoother = options.smoothPointer === false ? null : createPointerSmoother()
	const videoWidth = Number(options.videoWidth) || 640
	const videoHeight = Number(options.videoHeight) || 480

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
		try {
			stream = await navigator.mediaDevices.getUserMedia({
				video: { facingMode: 'user', width: { ideal: videoWidth }, height: { ideal: videoHeight } },
				audio: false
			})
		} catch (firstCameraError) {
			// 部分外接摄像头或者浏览器不接受 facingMode/分辨率约束，退回最宽松的摄像头约束。
			const constraintError = firstCameraError && (
				firstCameraError.name === 'OverconstrainedError' ||
				firstCameraError.name === 'NotFoundError' ||
				firstCameraError.name === 'TypeError'
			)
			if (!constraintError) throw firstCameraError
			stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
		}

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
		let mediapipeSource = LOCAL_MEDIAPIPE
		try {
			// 优先加载随包静态资源，不再等待海外 CDN。
			vision = await import(/* @vite-ignore */ mediapipeSource.module)
		} catch (e) {
			try {
				mediapipeSource = CDN_MEDIAPIPE
				vision = await import(/* @vite-ignore */ CDN_MEDIAPIPE.module)
			} catch (cdnError) {
				throw new Error('手势识别组件加载失败，请检查网络或改用触摸选牌')
			}
		}
		let fileset = null
		try {
			fileset = await vision.FilesetResolver.forVisionTasks(mediapipeSource.wasm)
		} catch (e) {
			throw new Error('手势识别组件加载失败，请改用触摸选牌')
		}
		let modelBuffer = null
		try {
			// App 的页面与模型都在 file:// 下，Chromium 不允许 fetch(file://)，会报 Failed to fetch；
			// 用 XHR 拿到 ArrayBuffer，再走 modelAssetBuffer，H5/App 都兼容。
			modelBuffer = await loadModelBuffer(mediapipeSource.model)
		} catch (e) {
			throw new Error('手势模型加载失败，请改用触摸选牌')
		}
		try {
			landmarker = await vision.HandLandmarker.createFromOptions(fileset, {
				baseOptions: { modelAssetBuffer: modelBuffer, delegate: 'GPU' },
				runningMode: 'VIDEO',
				numHands: 1,
				minHandDetectionConfidence: 0.5,
				minHandPresenceConfidence: 0.5,
				minTrackingConfidence: 0.5
			})
			activeDelegate = 'GPU'
		} catch (gpuError) {
			// 没有 GPU 的桌面浏览器退回 CPU。
			try {
				landmarker = await vision.HandLandmarker.createFromOptions(fileset, {
					baseOptions: { modelAssetBuffer: modelBuffer, delegate: 'CPU' },
					runningMode: 'VIDEO',
					numHands: 1,
					minHandDetectionConfidence: 0.5,
					minHandPresenceConfidence: 0.5,
					minTrackingConfidence: 0.5
				})
				activeDelegate = 'CPU'
			} catch (e) {
				throw new Error('手势模型加载失败，请改用触摸选牌')
			}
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
		// 少数设备 GPU delegate 能创建成功，但真正推理时才报错；此时自动降级到 CPU。
		const switchToCpu = async () => {
			if (cpuFallbackAttempted || activeDelegate === 'CPU') return
			cpuFallbackAttempted = true
			try {
				const cpuLandmarker = await vision.HandLandmarker.createFromOptions(fileset, {
					baseOptions: { modelAssetBuffer: modelBuffer, delegate: 'CPU' },
					runningMode: 'VIDEO',
					numHands: 1,
					minHandDetectionConfidence: 0.5,
					minHandPresenceConfidence: 0.5,
					minTrackingConfidence: 0.5
				})
				if (stopped) {
					cpuLandmarker.close()
					return
				}
				try { landmarker.close() } catch (e) {}
				landmarker = cpuLandmarker
				activeDelegate = 'CPU'
				lastVideoTime = -1
				detectErrorCount = 0
				// CPU 推理明显更慢，直接把检测间隔放宽到上限，避免降级后持续卡帧。
				detectEmaMs = 0
				detectSampleCount = 0
				activeInterval = intervalMax
			} catch (e) {
				console.warn('[智慧卡] 手势推理 CPU 降级也失败了', e)
			}
		}

		const drawSkeleton = landmarks => {
			if (!ctx) return
			ctx.clearRect(0, 0, canvas.width, canvas.height)
			if (!landmarks) return
			const w = canvas.width
			const h = canvas.height
			// 23 条骨架连线合并成一条 path，只提交一次描边。
			ctx.beginPath()
			for (const [a, b] of links) {
				const p = landmarks[a]
				const q = landmarks[b]
				ctx.moveTo(p.x * w, p.y * h)
				ctx.lineTo(q.x * w, q.y * h)
			}
			ctx.strokeStyle = 'rgba(220, 193, 130, 0.7)'
			ctx.lineWidth = 2
			ctx.stroke()
			// 非指尖关键点合并成一次填充。
			ctx.beginPath()
			for (let i = 0; i < landmarks.length; i += 1) {
				if (tips.includes(i)) continue
				const p = landmarks[i]
				ctx.moveTo(p.x * w + 2.3, p.y * h)
				ctx.arc(p.x * w, p.y * h, 2.3, 0, Math.PI * 2)
			}
			ctx.fillStyle = 'rgba(177, 145, 255, 0.85)'
			ctx.fill()
			// 5 个指尖合并成一次填充。
			ctx.beginPath()
			for (let i = 0; i < tips.length; i += 1) {
				const p = landmarks[tips[i]]
				ctx.moveTo(p.x * w + 4, p.y * h)
				ctx.arc(p.x * w, p.y * h, 4, 0, Math.PI * 2)
			}
			ctx.fillStyle = 'rgba(248, 226, 170, 0.95)'
			ctx.fill()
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
			// 检测/桥接频率按设备性能与实测推理耗时自适应：低端机自动降频给渲染线程让路，
			// 高端机自动升频获得更细的指针/旋转颗粒度，避免固定 90ms 在好机器上也发“顿”。
			if (activeInterval && now - lastDetectAt < activeInterval) return
			lastDetectAt = now
			lastVideoTime = video.currentTime
			let result = null
			const detectStartMs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : now
			try {
				result = landmarker.detectForVideo(video, now)
				detectErrorCount = 0
			} catch (e) {
				detectErrorCount += 1
				if (detectErrorCount === 1) console.warn('[智慧卡] 手势识别推理失败', e)
				if (detectErrorCount >= 3 && activeDelegate !== 'CPU') switchToCpu()
				return
			}
			const detectEndMs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : now
			const detectCostMs = detectEndMs - detectStartMs
			detectEmaMs = detectEmaMs ? detectEmaMs * 0.75 + detectCostMs * 0.25 : detectCostMs
			detectSampleCount += 1
			if (detectSampleCount % 4 === 0) {
				// 目标让推理占约 60% 的检测周期，其余时间留给样式计算、骨架绘制与跨层桥接；
				// 10ms 迟滞带避免间隔在临界值附近反复横跳。
				const targetInterval = Math.max(intervalMin, Math.min(intervalMax, Math.round(detectEmaMs * 1.5 / 5) * 5))
				if (Math.abs(targetInterval - activeInterval) >= 10) activeInterval = targetInterval
			}
			const lm = result && result.landmarks && result.landmarks.length ? result.landmarks[0] : null
			if (!lm) {
				drawSkeleton(null)
				if (pointerSmoother) {
					pointerSmoother.x.reset()
					pointerSmoother.y.reset()
				}
				lastWristX = null
				lastPinch = false
				pendingPinch = false
				lastPointer = null
				pendingRotation = 0
				pendingWave = 0
				waveSamples = []
				if (typeof options.onFrame === 'function' && now - lastEmitAt > 80) {
					lastEmitAt = now
					options.onFrame({ visible: false, cadenceMs: activeInterval })
				}
				return
			}
			drawSkeleton(lm)
			const gesture = readHandGestureState(lm, lastPinch)
			if (pointerSmoother) {
				// 滤波后钳回合法区间，避免极端帧外推导致光标跑到屏幕外。
				gesture.pointer.x = Math.max(0, Math.min(1, pointerSmoother.x.filter(gesture.pointer.x, now)))
				gesture.pointer.y = Math.max(0, Math.min(1, pointerSmoother.y.filter(gesture.pointer.y, now)))
			}
			const pinch = gesture.pinching
			const pinchEdge = pinch && !lastPinch && now - lastPinchAt > 500
			if (pinchEdge) {
				lastPinchAt = now
				// 捏合边沿可能落在两次 30fps 上报之间，必须保留到下一次 onFrame，否则会“捏了没反应”。
				pendingPinch = true
			}
			lastPinch = pinch

			// 只有真正张开手掌时，手腕横向移动才旋转牌环；指向/捏合时不会跟着乱转。
			const extendedCount = gesture.extendedCount
			const openPalm = gesture.openPalm
			if (openPalm && lastWristX !== null) {
				const dx = gesture.wristX - lastWristX
				if (Math.abs(dx) >= 0.004) {
					pendingRotation += Math.max(-0.02, Math.min(0.02, dx)) * 120
				}
			}
			// 挥手大滑：仅统计张开手掌的连续横扫轨迹，中途收手/捏合则清空重新累计。
			if (openPalm) {
				waveSamples.push({ x: gesture.wristX, t: now })
				while (waveSamples.length && now - waveSamples[0].t > WAVE_WINDOW_MS) waveSamples.shift()
				if (waveSamples.length && now - lastWaveAt > WAVE_COOLDOWN_MS) {
					const waveDx = gesture.wristX - waveSamples[0].x
					if (Math.abs(waveDx) >= WAVE_DISTANCE) {
						pendingWave = waveDx > 0 ? 1 : -1
						lastWaveAt = now
						waveSamples = []
					}
				}
			} else {
				waveSamples = []
			}
			lastWristX = gesture.wristX
			lastHandedness = result.handedness && result.handedness.length
				? (result.handedness[0][0] && result.handedness[0][0].categoryName) || ''
				: ''
			lastPointer = {
				x: gesture.pointer.x,
				y: gesture.pointer.y,
				pinching: pinch
			}
			if (now - lastEmitAt > 32) {
				lastEmitAt = now
				const rotateDelta = pendingRotation
				const pinched = pendingPinch
				const wave = pendingWave
				pendingRotation = 0
				pendingPinch = false
				pendingWave = 0
				if (typeof options.onFrame === 'function') {
					options.onFrame({
						visible: true,
						pointer: lastPointer,
						pinched,
						pinching: pinch,
						rotateDelta,
						wave,
						openPalm,
						extendedCount,
						handedness: lastHandedness,
						cadenceMs: activeInterval,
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
		if (err && /手势识别|手势模型|手势模式已关闭|不支持|准备好/.test(err.message || '')) throw err
		throw new Error(cameraErrorMessage(err))
	}
}
