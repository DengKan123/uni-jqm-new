<template>
	<view class="tab-wrap">
		<view class="pill-ring">
			<view class="pill" @touchstart="onDown" @touchmove.stop.prevent="onMove" @touchend="onUp" @touchcancel="cancel">
				<!-- 玻璃滑块：欠阻尼弹簧驱动，1:1移植RikalmHome底栏物理动效 -->
				<view class="lens" :style="lensStyle"></view>
				<view class="tab-item" v-for="(tab, i) in tabs" :key="tab.key" @click="handleClick($event, tab.index)">
					<view class="tab-icon" :class="{ small: i === 0 || i === 2, mid: i === 1 }" :style="iconStyle(i)">
						<view class="icon-layer" :style="{ backgroundImage: bg(tab.gray) }"></view>
						<view class="icon-layer dark-layer" :style="{ backgroundImage: bg(tab.dark), opacity: rend.dark[i] }"></view>
					</view>
				</view>
			</view>
		</view>
		<!-- 4 我的：独立圆形头像按钮 -->
		<view class="avatar-btn" :class="{ active: activeIndex === 4 }" :style="{ backgroundImage: bg(avatar) }" @click="handleClick($event, 4)">
			<!-- 镜面反光扫过效果 -->
			<view class="avatar-shine"></view>
		</view>
	</view>
</template>
<script>
	import { useUserStore } from '@/store/user.js'

	// 图标内联为data URI：页面切换reLaunch重建tabbar时图片无需重新加载，避免全部图标闪烁
	const toSrc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

	// 扁平字形图标：未选中灰、选中深色（参考稿选中核心色为#333）
	const COLOR_NORMAL = '#BCBABA'
	const COLOR_ACTIVE = '#333333'

	const withColor = (shape, color) => shape.replace(/\{C\}/g, color)

	const SHAPE_HOME = `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M13.5448 5.26698L8.35227 0.495611C7.63298 -0.165204 6.36635 -0.165204 5.64706 0.495611L0.454835 5.26698C0.161891 5.53634 0 5.88387 0 6.24366V12.5279C0 13.3411 0.809117 14 1.80761 14H4.68879C5.24149 14 5.68929 13.635 5.68929 13.1848V10.9246C5.68929 10.4153 6.1096 9.94985 6.72164 9.84552C7.56259 9.70212 8.31071 10.2283 8.31071 10.8894V13.1848C8.31071 13.635 8.75884 14 9.31121 14H12.1924C13.1905 14 14 13.3408 14 12.5279V6.24366C13.9997 5.88387 13.8381 5.53634 13.5448 5.26698Z" fill="{C}"/></svg>`

	const SHAPE_SQ = `<svg width="18" height="14" viewBox="0 0 18 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8.51953 0C11.0808 0 13.319 1.3886 14.5205 3.4541C15.9194 3.82795 16.8467 4.49877 17.0137 5.44434C17.1805 6.39084 16.5374 7.3393 15.3486 8.16992C14.7673 11.4136 11.9308 13.875 8.51953 13.875C5.96221 13.8749 3.72833 12.4916 2.52539 10.4326C1.1227 10.0588 0.192748 9.38753 0.0253906 8.44043C-0.141467 7.49403 0.501684 6.54601 1.68945 5.71582C2.26693 2.46769 5.10533 0.000188555 8.51953 0ZM12.7686 8.31152C12.6947 8.31034 12.6214 8.32345 12.5527 8.35059C11.4785 8.77204 10.2456 9.11327 8.94336 9.34277C7.65902 9.56927 6.40124 9.67123 5.25977 9.64648C5.11058 9.6433 4.96614 9.6995 4.8584 9.80273C4.75085 9.90588 4.68881 10.0473 4.68555 10.1963C4.68236 10.3455 4.73856 10.4899 4.8418 10.5977C4.94496 10.7053 5.08631 10.7682 5.23535 10.7715C6.45185 10.7977 7.78342 10.69 9.13867 10.4512C10.5129 10.2086 11.8177 9.84764 12.9629 9.39844C13.0319 9.37169 13.095 9.33142 13.1484 9.28027C13.2019 9.22907 13.2447 9.16741 13.2744 9.09961C13.3041 9.03185 13.3208 8.95874 13.3223 8.88477C13.3237 8.81097 13.3101 8.73768 13.2832 8.66895C13.2562 8.60001 13.2155 8.5367 13.1641 8.4834C13.1127 8.43017 13.0512 8.3869 12.9834 8.35742C12.9156 8.32804 12.8424 8.31272 12.7686 8.31152Z" fill="{C}"/></svg>`

	const SHAPE_SC = `<svg width="15" height="14" viewBox="0 0 15 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M13.6424 1.95293C13.6424 0.878906 12.7635 0 11.6895 0H2.84063C1.7666 0 0.887695 0.878906 0.887695 1.95293L0 11.533C0 12.607 0.878906 13.4859 1.95293 13.4859H12.5771C13.6512 13.4859 14.5301 12.607 14.5301 11.533L13.6424 1.95293ZM11.8406 3.89004C11.649 4.95527 11.1006 5.91504 10.2902 6.60234C9.45879 7.30723 8.38477 7.69394 7.26504 7.69394C6.14531 7.69394 5.07129 7.30723 4.23984 6.60234C3.42949 5.91504 2.8793 4.95352 2.6877 3.88828C2.42051 3.71074 2.25703 3.41016 2.25703 3.08848C2.25703 2.83359 2.35547 2.59453 2.53477 2.41523C2.71406 2.23594 2.95313 2.1375 3.20801 2.1375C3.46289 2.1375 3.70195 2.23594 3.88125 2.41523C4.06055 2.59453 4.15898 2.83359 4.15898 3.08848C4.15898 3.3873 4.02012 3.66504 3.78105 3.84785C4.1168 5.44922 5.56699 6.60234 7.26504 6.60234C8.96484 6.60234 10.415 5.44922 10.7473 3.84961C10.5082 3.6668 10.3693 3.38906 10.3693 3.09023C10.3693 2.83535 10.4678 2.59629 10.6471 2.41699C10.8264 2.23769 11.0654 2.13926 11.3203 2.13926C11.5752 2.13926 11.8143 2.23769 11.9936 2.41699C12.1729 2.59629 12.2713 2.83535 12.2713 3.09023C12.2713 3.4207 12.1113 3.71426 11.8406 3.89004Z" fill="{C}"/></svg>`

	const SHAPE_MIC = `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><g clip-path="url(#clip0_mic)"><path d="M9 0.75C9.89511 0.75 10.7536 1.10558 11.3865 1.73851C12.0194 2.37145 12.375 3.22989 12.375 4.125V9.00019C12.375 9.89529 12.0194 10.7537 11.3865 11.3867C10.7536 12.0196 9.89511 12.3752 9 12.3752C8.10489 12.3752 7.24645 12.0196 6.61351 11.3867C5.98058 10.7537 5.625 9.89529 5.625 9.00019V4.125C5.625 3.22989 5.98058 2.37145 6.61351 1.73851C7.24645 1.10558 8.10489 0.75 9 0.75ZM10.0254 3.49838C9.90898 3.40527 9.76031 3.36221 9.61212 3.37867C9.46392 3.39512 9.32833 3.46974 9.23512 3.58613L7.43569 5.83388L7.39913 5.88506C7.34537 5.97017 7.31544 6.06814 7.31246 6.16875C7.30947 6.26937 7.33354 6.36894 7.38215 6.45708C7.43076 6.54523 7.50213 6.61871 7.58882 6.66987C7.67551 6.72103 7.77434 6.74799 7.875 6.74794H8.95444L7.88569 8.08669L7.84462 8.14463C7.77007 8.26674 7.74485 8.41267 7.77409 8.55273C7.80334 8.69278 7.88485 8.81643 8.00205 8.8985C8.11924 8.98057 8.26331 9.0149 8.40492 8.9945C8.54653 8.9741 8.67505 8.9005 8.76431 8.78869L10.5643 6.53644L10.6009 6.48581C10.6548 6.4007 10.6848 6.30267 10.6879 6.20197C10.6909 6.10127 10.6669 6.0016 10.6183 5.91336C10.5697 5.82513 10.4982 5.75158 10.4114 5.70039C10.3247 5.6492 10.2257 5.62226 10.125 5.62238H9.045L10.1137 4.28869L10.1543 4.23075C10.2257 4.11385 10.2521 3.97489 10.2284 3.83994C10.2047 3.70499 10.1325 3.58333 10.0254 3.49781V3.49838Z" fill="{C}"/><path d="M14.6248 7.875C15.0388 7.875 15.3746 8.21081 15.3746 8.62481C15.3746 12.1461 12.5205 15.0002 8.99981 15.0002C5.47856 15.0002 2.625 12.1461 2.625 8.62481C2.625 8.42595 2.704 8.23523 2.84461 8.09461C2.98523 7.954 3.17595 7.875 3.37481 7.875C3.57368 7.875 3.76439 7.954 3.90501 8.09461C4.04563 8.23523 4.12463 8.42595 4.12463 8.62481C4.12463 9.91779 4.63826 11.1578 5.55253 12.0721C6.46681 12.9864 7.70683 13.5 8.99981 13.5C10.2928 13.5 11.5328 12.9864 12.4471 12.0721C13.3614 11.1578 13.875 9.91779 13.875 8.62481C13.875 8.21081 14.2108 7.875 14.6248 7.875Z" fill="{C}"/><path d="M8.99981 13.5C9.38962 13.5 9.71025 13.7976 9.74625 14.1778L9.74963 14.2498V16.4998C9.75002 16.6926 9.6761 16.8782 9.54322 17.018C9.41035 17.1577 9.22874 17.2409 9.03613 17.2503C8.84352 17.2596 8.65472 17.1944 8.50895 17.0681C8.36318 16.9419 8.27165 16.7643 8.25338 16.5724L8.25 16.4998V14.2498C8.25 13.8358 8.58581 13.5 8.99981 13.5Z" fill="{C}"/></g><defs><clipPath id="clip0_mic"><rect width="18" height="18" fill="white"/></clipPath></defs></svg>`

	/* ================= 滑块物理动效：1:1移植自 RikalmHome.vue（390×844设计稿，单位pt） ================= */
	const CELL = 72               // 每格宽72pt，首个图标中心 x=55
	const FIRST_CENTER = 55
	const center = i => FIRST_CENTER + i * CELL
	const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
	const mix = (a, b, t) => a + (b - a) * t

	function smooth(a, b, value) {
		const t = clamp((value - a) / (b - a))
		return t * t * (3 - 2 * t)
	}

	function rest(index) {
		return {
			x: center(index), v: 0, lift: 0, index, done: true, press: -1,
			tint: [0, 1, 2, 3].map(i => Number(i === index))
		}
	}

	// 欠阻尼弹簧的解析解。连续点按时保留当前位移和速度。
	function spring(offset, v0, t, omega, zeta) {
		const k = omega * zeta
		const wd = omega * Math.sqrt(1 - zeta * zeta)
		const sin = Math.sin(wd * t)
		const cos = Math.cos(wd * t)
		const decay = Math.exp(-k * t)
		const b = (v0 + k * offset) / wd
		const value = decay * (offset * cos + b * sin)
		return [value, -k * value + decay * wd * (b * cos - offset * sin)]
	}

	function createMotion(initial) {
		let start = 0
		let from = rest(initial)
		let mode = 'idle'
		let dest = center(initial)
		let index = initial
		let hit = -1

		function sample(now) {
			if (mode === 'idle') return rest(index)
			const t = Math.max(0, (now - start) * 0.001)
			const held = mode === 'hold'
			const drag = mode === 'drag'
			if (!held && !drag && t >= 0.54) return rest(index)

			const [dx, v] = spring(from.x - dest, from.v, t, drag ? 53 : 20.6, drag ? 0.96 : 0.825)
			const x = clamp(dest + dx, center(0) - 3, center(3) + 3)
			const rise = mix(from.lift, 1, smooth(0, held ? 0.112 : 0.072, t))
			const lift = rise * (held || drag ? 1 : 1 - smooth(0.128, 0.430, t))
			const tint = from.tint.map((q, i) => mix(q, Number(i === index), smooth(0, drag ? 0.08 : 0.155, t)))
			const done = t >= (held ? 0.42 : drag ? 0.20 : 0.535)
			return { x, v, lift, tint, index, press: held ? hit : -1, done }
		}

		function move(next, at, slot, x, pressed = -1) {
			from = sample(at)
			start = at
			mode = next
			index = slot
			dest = x
			hit = pressed
		}

		return {
			sample,
			press(i, at) {
				move('hold', at, index, center(index), i)
			},
			drag(point, at) {
				const x = clamp(point, center(0), center(3))
				move('drag', at, clamp(Math.round((x - FIRST_CENTER) / CELL), 0, 3), x)
			},
			select(i, at) {
				move('travel', at, i, center(i))
			},
			restAt(i) {
				index = i
				mode = 'idle'
				from = rest(i)
			}
		}
	}

	// tab索引→视觉槽位映射：DOM顺序为 首页(0)/社区(1)/商城(3)/麦克风(2)，商城在第3槽、麦克风在第4槽
	const TAB_SLOT = [0, 1, 3, 2]
	const SLOT_TAB = [0, 1, 3, 2]
	// 记录上一个tab槽位：页面切换走reLaunch重建组件，用storage跨页传递滑动起点
	const LAST_TAB_KEY = 'below_menu_last_slot'
	// 设计稿pt → 组件内rpx换算（胶囊内4格共288pt = 554rpx）
	const PX = 554 / 288

	export default {
		name: "belowMenu",
		props: {
			current: {
				type: Number,
				default: 0
			}
		},
		data() {
			const mk = (shape) => ({
				gray: toSrc(withColor(shape, COLOR_NORMAL)),
				dark: toSrc(withColor(shape, COLOR_ACTIVE))
			})
			return {
				tabs: [
					{ key: 'home', index: 0, ...mk(SHAPE_HOME) },
					{ key: 'sq', index: 1, ...mk(SHAPE_SQ) },
					{ key: 'sc', index: 3, ...mk(SHAPE_SC) },
					{ key: 'mic', index: 2, ...mk(SHAPE_MIC) }
				],
				rend: {
					x: center(0), lift: 0, speed: 0, press: -1, hide: false,
					tint: [1, 0, 0, 0], dark: [1, 0, 0, 0], scale: [1, 1, 1, 1]
				}
			}
		},
		created() {
			// 读上一个tab槽位作为滑动起点（仅0-3有效；4=头像独立按钮，不参与滑动）
			const prev = uni.getStorageSync(LAST_TAB_KEY)
			const curSlot = this.slotOf(this.current)
			const startSlot = (typeof prev === 'number' && prev >= 0 && prev <= 3 && prev !== curSlot) ? prev : (curSlot >= 0 ? curSlot : 0)
			this.motion = createMotion(startSlot)
			this.slidePending = (typeof prev === 'number' && prev >= 0 && prev <= 3 && prev !== curSlot && curSlot >= 0)
			this.rend = this.buildRend(this.motion.sample(0))
		},
		mounted() {
			const slot = this.slotOf(this.current)
			if (slot >= 0) {
				uni.setStorageSync(LAST_TAB_KEY, slot)
			} else {
				uni.removeStorageSync(LAST_TAB_KEY)
			}
			this.measureRect()
			if (this.slidePending) {
				// 先渲染起点位置，再弹簧滑到当前tab
				setTimeout(() => {
					this.animateSlot(this.slotOf(this.current))
				}, 30)
			} else if (slot < 0) {
				this.hideLens()
			}
		},
		watch: {
			current(newVal) {
				const slot = this.slotOf(newVal)
				if (slot < 0) {
					this.hideLens()
				} else {
					this.animateSlot(slot)
				}
			}
		},
		beforeDestroy() {
			this.stopLoop()
		},
		beforeUnmount() {
			this.stopLoop()
		},
		computed: {
			activeIndex() {
				return this.current
			},
			avatar() {
				const userStore = useUserStore()
				return (userStore.userInfo && userStore.userInfo.avatar) || '/static/icon/avatar.png'
			},
			lensStyle() {
				const r = this.rend
				const upx = (v) => uni.upx2px(v)
				// 宽度恒定：与首尾槽位内缩后的宽度一致（半宽59.25rpx），不做速度拉伸
				const span = 61.6 + r.lift * 2
				// 高度按本组件图标比例缩放（参考稿玻璃片可溢出胶囊，本组件overflow:hidden会撑满容器，故收小高度上限）
				const h = 40 + r.lift * (4.5 + 0.5 * r.speed)
				const hPx = upx(h * PX)
				const xPx = upx(69.25 + (r.x - FIRST_CENTER) * PX)
				// 滑块外缘距容器左右内壁保留边距，避免首尾槽位选中时滑块边缘与容器边重合；中心不动保持与图标对齐
				const W = upx(554)
				const M = upx(10)
				// 半宽统一换算为px（span*PX为rpx值，必须upx2px后再与px单位的maxHalf比较和写入样式）
				let half = upx(span * PX) / 2
				const maxHalf = Math.min(xPx - M, W - M - xPx)
				if (half > maxHalf) half = maxHalf
				const spanPx = half * 2
				const top = (upx(106) - hPx) / 2
				// 灰底随抬升淡出，玻璃高光随抬升浮现（Canvas折射的CSS近似）
				const alpha = 1 - smooth(0, 0.97, r.lift)
				const g = r.lift
				return {
					position: 'absolute',
					left: '0',
					top: top + 'px',
					width: spanPx + 'px',
					height: hPx + 'px',
					borderRadius: '999px',
					transform: 'translateX(' + (xPx - half) + 'px)',
					willChange: 'transform',
					opacity: r.hide ? 0 : 1,
					backgroundColor: 'rgba(235,235,235,' + alpha.toFixed(3) + ')',
					backgroundImage: 'linear-gradient(180deg, rgba(255,255,255,' + (0.5 * g).toFixed(3) + ') 0%, rgba(255,255,255,' + (0.08 * g).toFixed(3) + ') 55%, rgba(255,255,255,' + (0.3 * g).toFixed(3) + ') 100%)',
					boxShadow: 'inset 0 0 0 1px rgba(255,255,255,' + (0.85 * g).toFixed(3) + '), inset 0 -3px 6px rgba(255,255,255,' + (0.3 * g).toFixed(3) + '), inset 0 3px 6px rgba(0,0,0,' + (0.045 * g).toFixed(3) + '), 0 ' + ((4 + 6 * g) * 0.5).toFixed(1) + 'px ' + ((12 + 14 * g) * 0.5).toFixed(1) + 'px rgba(0,0,0,' + (0.08 * g).toFixed(3) + ')'
				}
			}
		},
		methods: {
			slotOf(idx) {
				const s = TAB_SLOT[idx]
				return s === undefined ? -1 : s
			},
			bg(src) {
				return 'url("' + src + '")'
			},
			iconStyle(i) {
				return { transform: 'scale(' + this.rend.scale[i].toFixed(4) + ')' }
			},
			buildRend(st) {
				const speed = Math.min(1.55, Math.abs(st.v) / 550)
				const dark = []
				const scale = []
				for (let i = 0; i < 4; i++) {
					const proximity = 1 - smooth(8, 44, Math.abs(center(i) - st.x))
					scale.push(1 + st.lift * (0.047 * proximity - (st.press === i ? 0.068 : 0)))
					dark.push(clamp(st.tint[i] + (1 - st.tint[i]) * proximity * 0.51 * st.lift))
				}
				return { x: st.x, lift: st.lift, speed, press: st.press, hide: false, tint: st.tint, dark, scale }
			},
			queueFrame() {
				if (this.rafId) return
				const raf = (typeof window !== 'undefined' && window.requestAnimationFrame) ? window.requestAnimationFrame : (fn) => setTimeout(fn, 16)
				this.rafId = raf(this.paint)
			},
			stopLoop() {
				if (!this.rafId) return
				if (typeof window !== 'undefined' && window.cancelAnimationFrame) {
					window.cancelAnimationFrame(this.rafId)
				} else {
					clearTimeout(this.rafId)
				}
				this.rafId = 0
			},
			paint() {
				this.rafId = 0
				const st = this.motion.sample(Date.now())
				this.rend = this.buildRend(st)
				if (!st.done) this.queueFrame()
			},
			animateSlot(slot) {
				if (slot < 0 || slot > 3) return
				this.motion.select(slot, Date.now())
				this.queueFrame()
			},
			hideLens() {
				this.stopLoop()
				this.rend = {
					x: center(0), lift: 0, speed: 0, press: -1, hide: true,
					tint: [0, 0, 0, 0], dark: [0, 0, 0, 0], scale: [1, 1, 1, 1]
				}
			},
			// 触点px → 设计稿pt（相对4格导航区）
			designX(clientX) {
				const rect = this.rectPx
				if (!rect || !rect.width) return center(this.slotOf(this.current) >= 0 ? this.slotOf(this.current) : 0)
				const cell = rect.width / 4
				return FIRST_CENTER + (clientX - rect.left - cell / 2) / cell * CELL
			},
			tabAt(x) {
				return clamp(Math.floor((x - (FIRST_CENTER - CELL / 2)) / CELL), 0, 3)
			},
			measureRect() {
				uni.createSelectorQuery().in(this).select('.pill').boundingClientRect(rect => {
					if (rect) this.rectPx = rect
				}).exec()
			},
			onDown(e) {
				if (this.gesture || this.slotOf(this.current) < 0) return
				const touch = e.touches && e.touches[0]
				if (!touch) return
				this.measureRect()
				const x = this.designX(touch.clientX)
				this.gesture = { id: touch.identifier, x, y: touch.clientY, dragged: false }
				this.motion.press(this.tabAt(x), Date.now())
				this.queueFrame()
			},
			onMove(e) {
				if (!this.gesture) return
				const touch = e.touches && e.touches[0]
				if (!touch || touch.identifier !== this.gesture.id) return
				const x = this.designX(touch.clientX)
				if (Math.abs(x - this.gesture.x) > 4) this.gesture.dragged = true
				if (this.gesture.dragged) {
					this.motion.drag(x, Date.now())
					this.queueFrame()
				}
			},
			onUp(e) {
				if (!this.gesture) return
				const start = this.gesture
				this.gesture = null
				const touch = (e.changedTouches && e.changedTouches[0]) || null
				const rect = this.rectPx
				const away = touch && rect && Math.abs(touch.clientY - start.y) > rect.height * 1.65
				if (away) return this.animateSlot(this.activeSlot())
				this.select(start.dragged && touch ? this.tabAt(this.designX(touch.clientX)) : this.tabAt(start.x))
			},
			cancel() {
				if (!this.gesture) return
				this.gesture = null
				this.animateSlot(this.activeSlot())
			},
			activeSlot() {
				const s = this.slotOf(this.current)
				return s >= 0 ? s : 0
			},
			select(slot) {
				if (slot < 0 || slot > 3) return
				this.lastSelectAt = Date.now()
				this.animateSlot(slot)
				this.$emit('change', SLOT_TAB[slot])
			},
			handleClick(e, idx) {
				// 触屏选择已由touchend处理，400ms内的click去重避免二次触发
				if (idx !== 4 && Date.now() - (this.lastSelectAt || 0) < 400) return
				if (idx === 4) {
					this.$emit('change', 4)
					return
				}
				const slot = this.slotOf(idx)
				if (slot < 0) return
				this.select(slot)
			}
		}
	}
</script>
<style scoped>
	.tab-wrap {
		position: fixed;
		left: 34rpx;
		right: 28rpx;
		bottom: 30rpx;
		padding-bottom: env(safe-area-inset-bottom);
		display: flex;
		align-items: center;
		z-index: 999;
	}

	/* 渐变描边用垫底式渐变环实现：border-image无法跟随圆角，外层渐变背景+内层白底 */
	.pill-ring {
		flex: 0 0 auto;
		width: 556rpx;
		border-radius: 999rpx;
		padding: 1rpx;
		background-image: linear-gradient(90deg, #AEAEAE 0%, #E4E4E4 23.56%, #E4E4E4 78.37%, #AEAEAE 100%);
		box-shadow: 0 6rpx 24rpx rgba(0, 0, 0, 0.08);
		box-sizing: border-box;
	}

	.pill {
		position: relative;
		height: 106rpx;
		background: #fff;
		border-radius: 999rpx;
		display: flex;
		align-items: center;
		overflow: hidden;
	}

	/* 玻璃滑块：几何与透明度全部由弹簧物理逐帧驱动 */
	.lens {
		position: absolute;
		border-radius: 999rpx;
		pointer-events: none;
	}

	.tab-item {
		position: relative;
		width: 25%;
		height: 100%;
		display: flex;
		justify-content: center;
		align-items: center;
	}

	.tab-icon {
		position: relative;
		width: 40rpx;
		height: 40rpx;
	}

	/* 前三个图标更小一档，麦克风保持原尺寸 */
	.tab-icon.small {
		width: 32rpx;
		height: 32rpx;
	}

	/* 星球图标稍大一点 */
	.tab-icon.mid {
		width: 36rpx;
		height: 36rpx;
	}

	/* 图标用CSS背景渲染：无image组件的异步加载过程，页面重建时不闪烁 */
	.icon-layer {
		position: absolute;
		left: 0;
		top: 0;
		width: 100%;
		height: 100%;
		background-repeat: no-repeat;
		background-position: center;
		background-size: contain;
	}

	.dark-layer {
		opacity: 0;
	}

	/* 我的：独立圆形头像按钮 */
	.avatar-btn {
		position: relative;
		flex: 0 0 auto;
		width: 104rpx;
		height: 104rpx;
		margin-left: auto;
		border-radius: 50%;
		background-color: #fff;
		background-repeat: no-repeat;
		background-position: center;
		background-size: cover;
		overflow: hidden;
		box-shadow: 0 6rpx 24rpx rgba(0, 0, 0, 0.08);
	}

	/* 选中时果冻Q弹：前后弹（向屏幕外弹出再压回的缩放脉动），起手快出、中段紧凑、后摇收短 */
	.avatar-btn.active {
		animation: avatar-jelly 0.5s cubic-bezier(0.18, 0.9, 0.32, 1) both;
	}

	@keyframes avatar-jelly {
		0% {
			transform: scale(1, 1);
		}

		16% {
			transform: scale(1.16, 1.16);
		}

		36% {
			transform: scale(0.88, 0.88);
		}

		54% {
			transform: scale(1.08, 1.08);
		}

		70% {
			transform: scale(0.97, 0.97);
		}

		100% {
			transform: scale(1, 1);
		}
	}

	/* 镜面反光：斜向高光条从左扫到右，在果冻动画结束后触发 */
	.avatar-shine {
		position: absolute;
		top: -20%;
		left: 0;
		width: 55%;
		height: 140%;
		background: linear-gradient(105deg, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.65) 50%, rgba(255, 255, 255, 0) 100%);
		transform: skewX(-20deg) translateX(-130%);
		pointer-events: none;
	}

	.avatar-btn.active .avatar-shine {
		animation: avatar-shine-sweep 0.6s ease-out 0.32s 1 both;
	}

	@keyframes avatar-shine-sweep {
		from {
			transform: skewX(-20deg) translateX(-130%);
		}

		to {
			transform: skewX(-20deg) translateX(330%);
		}
	}
</style>
