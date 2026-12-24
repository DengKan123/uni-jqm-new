<template>
	<view class="score-cells" :style="{ '--cell-height': height + 'px' }">
		<view v-for="(item, index) in items" :key="index" class="score-item"
			:aria-label="item.label" :aria-valuenow="clampNum(item.value)">
			<!-- #ifdef H5 -->
			<view class="battery-canvas" :ref="el => setHolderRef(el, index)"></view>
			<!-- #endif -->
			<!-- #ifndef H5 -->
			<view class="fallback-battery">
				<view class="fallback-cap-top"></view>
				<view class="fallback-cap"></view>
				<view class="fallback-tube">
					<view class="fallback-liquid" :class="'bar-color-' + index"
						:style="{ height: (clampNum(item.value) * 0.9) + '%' }"></view>
					<view class="fallback-bolt"></view>
				</view>
			</view>
			<!-- #endif -->
			<template v-if="showLabels">
				<text class="score-num">{{ clampNum(item.value) }}</text>
				<text class="score-label">{{ item.label }}</text>
			</template>
		</view>
	</view>
</template>
<script>
	// 五项评分电池：原版移植"五款电池源码"的 Canvas 2D 绘制效果（设计坐标 128 × 470）
	const TYPES = [
		['爱情', '#ff9ebd', '#fa598f', '#b21c58'],
		['财富', '#ffbf8e', '#ff873b', '#b83d13'],
		['事业', '#74d5ff', '#189fe6', '#015287'],
		['学习', '#7af5e2', '#20caba', '#00716d'],
		['人际', '#ddbbf7', '#b18bda', '#714692']
	]
	const clampNum = n => Math.min(100, Math.max(0, Number(n) || 0))

	// #ifdef H5
	function battery(canvas, kind, value, active = true) {
		const ctx = canvas.getContext('2d')
		const motion = (typeof matchMedia === 'function') ?
			matchMedia('(prefers-reduced-motion: reduce)') : {
				matches: false,
				addEventListener() {},
				removeEventListener() {}
			}
		let level = clampNum(value), goal = level, time = 0, prev = 0, frame = 0, visible = true
		let seed = 823 + Number(kind)
		const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
		const sparks = Array.from({
			length: 460
		}, () => [random(), random(), random(), random()])
		const glow = document.createElement('canvas')
		glow.width = glow.height = 48
		const g = glow.getContext('2d'), light = g.createRadialGradient(24, 24, 0, 24, 24, 24)
		;['#fff', '#ffffffcc', '#ffffff33', '#ffffff00'].forEach((v, i) => light.addColorStop([0, .2, .52, 1][i], v))
		g.fillStyle = light
		g.fillRect(0, 0, 48, 48)

		function draw() {
			const c = ctx, [label, top, mid, base] = TYPES[kind] || TYPES[0]
			const grad = (x, y, u, v, stops) => {
				const a = c.createLinearGradient(x, y, u, v)
				stops.forEach(([t, col]) => a.addColorStop(t, col))
				return a
			}
			function oval(y, w, h, color, stroke, width = 1) {
				c.beginPath()
				c.ellipse(64, y, w, h, 0, 0, Math.PI * 2)
				if (color) {
					c.fillStyle = color
					c.fill()
				}
				if (stroke) {
					c.strokeStyle = stroke
					c.lineWidth = width
					c.stroke()
				}
			}
			function tube(y, b, r, h, paint) {
				c.beginPath()
				c.ellipse(64, y, r, h, 0, Math.PI, Math.PI * 2)
				c.ellipse(64, b, r, h, 0, 0, Math.PI)
				c.closePath()
				if (paint) {
					c.fillStyle = paint
					c.fill()
				}
			}
			function metal(r) {
				return grad(64 - r, 0, 64 + r, 0, [
					[0, '#7e95ac'], [.09, '#f6fcff'], [.25, '#afc2d5'], [.52, '#61778c'],
					[.76, '#becee1'], [.92, '#ffffff'], [1, '#859db5']
				])
			}
			c.setTransform(canvas.width / 128, 0, 0, canvas.height / 470, 0, 0)
			c.clearRect(0, 0, 128, 470)
			// 双层玻璃和下端金属反光
			tube(30, 450, 63, 19, grad(0, 34, 0, 470, [
				[0, '#8eaac6'], [.15, '#b9d8f0'], [.75, '#d8efff'], [.94, '#c5e1f6'], [1, '#69839b']
			]))
			oval(449, 61, 17, '#6d8fac66', '#eef8ff99', 2)
			c.save()
			tube(53, 443, 58, 17)
			c.clip()
			if (level > 0) {
				const y = 446 - 3.8 * level + Math.sin(time * 2.1) * 1.4 * Math.min(1, level / 4)
				const h = Math.min(18, (446 - y) * .55)
				const band = grad(0, y - h, 0, 463, [
					[0, top], [.32, mid], [1, base]
				])
				tube(y, 444, 59, h, band)
				oval(444, 58, 16, base + '99')
				oval(y, 58, h, top + '90', '#ffffffab', 2.4)
				c.save()
				tube(y, 444, 58, h)
				c.clip()
				c.globalCompositeOperation = 'screen'
				for (const [a, b, s, p] of sparks) {
					const travel = 410, d = ((b + time * (.046 + .056 * p)) % 1) * travel
					const x = 10 + a * 108 + 2 * Math.sin(p * 34 + time * 1.8)
					const py = 450 - d
					if (py < y - h) continue
					const pulse = .5 + .5 * Math.sin(time * (2.5 + p * 3) + b * 67)
					const r = 1.6 + Math.pow(s, 3) * 8
					c.globalAlpha = (.18 + .82 * pulse) * Math.min(1, d / 18)
					c.drawImage(glow, x - r, py - r, 2 * r, 2 * r)
					if (s > .91 && pulse > .69) {
						c.fillStyle = '#ffffffcc'
						c.fillRect(x - .62, py - 5, 1.24, 10)
						c.fillRect(x - 3.8, py - .6, 7.6, 1.2)
					}
				}
				c.restore()
				oval(y + 1, 56, h, null, '#ffffff90', 1.6)
			}
			c.restore()
			tube(31, 450, 63, 19, grad(1, 0, 127, 0, [
				[0, '#314f7299'], [.03, '#ffffff88'], [.06, '#5f7d9555'], [.115, '#ffffffaa'],
				[.2, '#ffffff27'], [.48, '#ffffff00'], [.82, '#ffffff18'], [.9, '#ffffff87'],
				[.97, '#57759166'], [1, '#3a5676aa']
			]))
			oval(444, 58, 16, null, '#ffffff61', 2)
			oval(450, 62, 18, null, '#445f7f55', 1.5)
			// 白色闪电
			c.save()
			c.shadowColor = '#25466670'
			c.shadowBlur = canvas.width * .035
			c.shadowOffsetY = canvas.height * .006
			c.beginPath()
			c.moveTo(71, 205)
			c.lineTo(40, 259)
			c.lineTo(61, 259)
			c.lineTo(56, 299)
			c.lineTo(88, 243)
			c.lineTo(68, 243)
			c.closePath()
			c.fillStyle = grad(0, 210, 0, 294, [
				[0, '#fff'], [.45, '#fbfdff'], [1, '#d4e3f1']
			])
			c.fill()
			c.shadowColor = 'transparent'
			c.strokeStyle = '#fff'
			c.lineWidth = 2
			c.lineJoin = 'round'
			c.stroke()
			c.restore()
			// 上盖与正极
			tube(29, 38, 62, 18, metal(62))
			oval(29, 62, 18, grad(0, 11, 0, 47, [
				[0, '#6d8195'], [.26, '#a8bed1'], [.85, '#d3e1ef'], [1, '#fff']
			]), '#e3edf6', 2)
			oval(26, 27, 9, '#526578')
			tube(8, 24, 20, 6, metal(20))
			oval(8, 20, 6.6, '#c7d4e0', '#f5faff', 2.2)
		}

		function tick(now) {
			frame = 0
			const dt = prev ? Math.min(.08, (now - prev) / 1000) : 0
			prev = now
			if (active && !motion.matches) {
				time += dt
				level += (goal - level) * (1 - Math.exp(-8 * dt))
				if (Math.abs(goal - level) < .03) level = goal
			} else level = goal
			draw()
			if (active && !motion.matches && visible) frame = requestAnimationFrame(tick)
		}

		function refresh() {
			cancelAnimationFrame(frame)
			prev = 0
			if (visible) frame = requestAnimationFrame(tick)
		}

		const resize = new ResizeObserver(() => {
			const w = Math.max(1, canvas.getBoundingClientRect().width)
			canvas.width = Math.ceil(w * Math.min(devicePixelRatio || 1, 3) * 2)
			canvas.height = Math.round(canvas.width * 470 / 128)
			refresh()
		})
		resize.observe(canvas)
		const observer = new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting
			refresh()
		})
		observer.observe(canvas)
		if (motion.addEventListener) motion.addEventListener('change', refresh)
		return {
			update(k, v, on = true) {
				kind = k
				goal = clampNum(v)
				active = on
				refresh()
			},
			destroy() {
				cancelAnimationFrame(frame)
				resize.disconnect()
				observer.disconnect()
				if (motion.removeEventListener) motion.removeEventListener('change', refresh)
			}
		}
	}
	// #endif

	export default {
		name: 'score-batteries',
		props: {
			// 五项分数，范围 0~100，顺序对应 TYPES：爱情/财富/事业/学习/人际
			scores: {
				type: Array,
				default: () => [100, 85, 55, 75, 35]
			},
			labels: {
				type: Array,
				default: () => TYPES.map(t => t[0])
			},
			// 单个电池高度（CSS px），宽度按源码 128:470 比例自动计算
			height: {
				type: Number,
				default: 96
			},
			animated: {
				type: Boolean,
				default: true
			},
			showLabels: {
				type: Boolean,
				default: true
			}
		},
		computed: {
			items() {
				return TYPES.map((t, i) => ({
					label: (this.labels && this.labels[i]) || t[0],
					value: this.scores && this.scores.length ? this.scores[i] : 0
				}))
			}
		},
		mounted() {
			// #ifdef H5
			this.$nextTick(() => this.initCells())
			// #endif
		},
		beforeUnmount() {
			;(this._cells || []).forEach(cell => cell && cell.destroy())
			this._cells = []
		},
		watch: {
			scores: {
				handler() {
					this.updateCells()
				},
				deep: true
			},
			animated() {
				this.updateCells()
			}
		},
		methods: {
			clampNum,
			setHolderRef(el, index) {
				const node = el && el.$el ? el.$el : el
				this._holders = this._holders || []
				this._holders[index] = node
			},
			initCells() {
				if (typeof document === 'undefined') return
				;(this._cells || []).forEach(cell => cell && cell.destroy())
				// 必须动态创建原生 canvas：模板内 <canvas> 会被编译为 uni-canvas，
				// 其 hidpi 包装会二次缩放坐标与 lineWidth，破坏源码的 setTransform 映射
				const holders = this._holders || []
				this._cells = TYPES.map((type, i) => {
					const holder = holders[i]
					if (!holder) return null
					holder.innerHTML = ''
					const canvas = document.createElement('canvas')
					canvas.style.display = 'block'
					canvas.style.width = '100%'
					canvas.style.height = '100%'
					holder.appendChild(canvas)
					return battery(canvas, i, clampNum(this.items[i].value), this.animated)
				})
			},
			updateCells() {
				(this._cells || []).forEach((cell, i) => {
					if (cell) cell.update(i, clampNum(this.items[i].value), this.animated)
				})
			}
		}
	}
</script>
<style scoped>
	.score-cells {
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		gap: 4px;
		width: 100%;
		text-align: center;
		color: inherit;
	}

	.score-item {
		display: flex;
		align-items: center;
		flex-direction: column;
		justify-content: flex-end;
		min-width: 0;
	}

	/* #ifdef H5 */
	.battery-canvas {
		display: block;
		width: calc(var(--cell-height) * .272340426);
		height: var(--cell-height);
		max-width: 100%;
	}
	/* #endif */

	.score-num {
		margin-top: 12rpx;
		font-size: 28rpx;
		line-height: 1.2;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		color: inherit;
		text-shadow: 0 2rpx 6rpx rgba(25, 62, 108, 0.32);
	}

	.score-label {
		margin-top: 4rpx;
		font-size: 22rpx;
		line-height: 1.25;
		white-space: nowrap;
		color: inherit;
		opacity: .92;
		text-shadow: 0 2rpx 6rpx rgba(25, 62, 108, 0.32);
	}

	/* 非 H5 端无浏览器 Canvas 环境时的电池造型兜底 */
	/* #ifndef H5 */
	.fallback-battery {
		position: relative;
		width: calc(var(--cell-height) * .272340426);
		height: var(--cell-height);
	}

	.fallback-cap-top {
		position: absolute;
		left: 35%;
		top: 1%;
		width: 30%;
		height: 4%;
		border-radius: 50%;
		background: #d7e3ee;
		border: 1px solid #7e95ac;
		z-index: 2;
	}

	.fallback-cap {
		position: absolute;
		left: 3%;
		top: 5%;
		width: 94%;
		height: 7%;
		border-radius: 40%;
		background: linear-gradient(90deg, #7e95ac 0%, #f6fcff 12%, #61778c 50%, #ffffff 90%, #859db5 100%);
		z-index: 2;
	}

	.fallback-tube {
		position: absolute;
		left: 0;
		right: 0;
		top: 6%;
		bottom: 0;
		border-radius: 999px;
		border: 1px solid rgba(238, 248, 255, 0.8);
		background: linear-gradient(180deg, rgba(142, 170, 198, .75), rgba(216, 239, 255, .55));
		overflow: hidden;
	}

	.fallback-liquid {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		border-radius: 0 0 999px 999px;
	}

	.fallback-bolt {
		position: absolute;
		left: 31%;
		top: 43%;
		width: 38%;
		height: 20%;
		background: #ffffff;
		clip-path: polygon(64.6% 0, 0 57.4%, 43.75% 57.4%, 33.3% 100%, 100% 40.4%, 58.3% 40.4%);
	}

	.bar-color-0 {
		background: linear-gradient(180deg, #ff9ebd 0%, #fa598f 32%, #b21c58 100%);
	}

	.bar-color-1 {
		background: linear-gradient(180deg, #ffbf8e 0%, #ff873b 32%, #b83d13 100%);
	}

	.bar-color-2 {
		background: linear-gradient(180deg, #74d5ff 0%, #189fe6 32%, #015287 100%);
	}

	.bar-color-3 {
		background: linear-gradient(180deg, #7af5e2 0%, #20caba 32%, #00716d 100%);
	}

	.bar-color-4 {
		background: linear-gradient(180deg, #ddbbf7 0%, #b18bda 32%, #714692 100%);
	}
	/* #endif */
</style>
