<template>
	<view class="page" @touchstart="onTouch" @touchmove="onTouch" @touchend="onTouchEnd" @touchcancel="onTouchEnd"
		@mousemove="onMouseMove" @mouseleave="onTouchEnd">
		<view class="back" hover-class="hover-dim" @click.stop="goBack">
			<view class="back-arrow"></view>
		</view>

		<view class="stage">
			<!-- 卡面：指针位置、背景偏移、3D 旋转角度全部由 CSS 变量驱动 -->
			<view class="holo-card" :class="['effect-' + effect, { 'is-active': touching }]" :style="cardStyle">
				<image class="card-img" :src="img" mode="aspectFill"></image>
				<!-- 箔底：给暗部一点中性灰反光，避免 color-dodge 在纯黑区域把青色/紫色放大成纯绿/纯红 -->
				<view class="card-foil"></view>
				<!-- 闪光层：不同效果对应不同的渐变/混合模式 -->
				<view class="card-shine"></view>
				<!-- 逆向闪的画框区域：把卡图原位贴回，盖住下面的闪光层 -->
				<view v-if="effect === 'reverse'" class="card-art">
					<image class="card-art-img" :src="img" mode="aspectFill"
						:style="{ width: cardWidth + 'rpx', height: cardHeight + 'rpx' }"></image>
				</view>
				<!-- 箔面颗粒质感：打破纯渐变的塑料感 -->
				<view class="card-grain"></view>
				<!-- 指针处反光斑 -->
				<view class="card-glare"></view>
			</view>
		</view>

		<!-- 效果切换栏：横向滑动选择 -->
		<scroll-view class="effect-bar" scroll-x :show-scrollbar="false" @touchstart.stop @touchmove.stop
			@touchend.stop @touchcancel.stop>
			<view class="effect-inner">
				<view v-for="item in effects" :key="item.key" class="effect-chip"
					:class="{ 'is-active': effect === item.key }" @click="effect = item.key">
					<text class="effect-label">{{ item.label }}</text>
				</view>
			</view>
		</scroll-view>
	</view>
</template>

<script>
	/**
	 * 3D 闪卡查看页（宝可梦闪卡风格）
	 * 做法：指针（手指/鼠标）位置写入 CSS 变量，卡面顶层叠两层混合模式图层：
	 *   card-shine：重复线性渐变彩虹柱 + 指针处径向高光，color-dodge 混合并带扫描线遮罩
	 *   card-glare：指针处径向反光，overlay 混合
	 * 容器开启透视，卡片按指针位置做 rotateX / rotateY 倾斜；无操作时自动缓慢摆动展示闪光。
	 */
	const clamp = (value, min, max) => Math.max(min, Math.min(max, value))

	export default {
		data() {
			return {
				img: '',
				// 可切换的闪光效果：rainbow 经典彩虹 / reverse 逆向闪 / etched 斜纹闪 / facets 钻面闪 / ice 碎冰闪 / cosmos 宇宙闪 / pillar 竖柱闪 / glitter 闪粉闪
				effects: [{
						key: 'rainbow',
						label: '经典彩虹'
					},
					{
						key: 'reverse',
						label: '逆向闪'
					},
					{
						key: 'etched',
						label: '斜纹闪'
					},
					{
						key: 'facets',
						label: '钻面闪'
					},
					{
						key: 'ice',
						label: '碎冰闪'
					},
					{
						key: 'cosmos',
						label: '宇宙闪'
					},
					{
						key: 'pillar',
						label: '竖柱闪'
					},
					{
						key: 'glitter',
						label: '闪粉闪'
					}
				],
				effect: 'rainbow',
				// 卡面尺寸：按图片真实宽高比自适应（上限 500×700rpx），保证整张图完整显示
				cardWidth: 500,
				cardHeight: 700,
				touching: false,
				pointerX: 50,
				pointerY: 50,
				backgroundX: 50,
				backgroundY: 50,
				rotateX: 0,
				rotateY: 0,
				intensity: 0.65,
				cardRect: null,
				idleTimer: null,
				idleAngle: 0
			}
		},
		computed: {
			cardStyle() {
				return {
					width: this.cardWidth + 'rpx',
					height: this.cardHeight + 'rpx',
					'--pointer-x': this.pointerX + '%',
					'--pointer-y': this.pointerY + '%',
					'--background-x': this.backgroundX + '%',
					'--background-y': this.backgroundY + '%',
					'--rotate-x': this.rotateX + 'deg',
					'--rotate-y': this.rotateY + 'deg',
					'--effect-intensity': this.intensity
				}
			}
		},
		onLoad(options = {}) {
			this.img = decodeURIComponent(String(options.img || ''))
			this.applyImageRatio()
		},
		onReady() {
			this.$nextTick(() => this.measureCard())
			this.startIdle()
		},
		onUnload() {
			this.stopIdle()
		},
		methods: {
			// 读取图片真实宽高比，卡面按比例缩放，不裁切图片
			applyImageRatio() {
				if (!this.img) return
				const maxWidth = 500
				const maxHeight = 700
				uni.getImageInfo({
					src: this.img,
					success: info => {
						if (!info || !info.width || !info.height) return
						const ratio = info.width / info.height
						if (ratio >= maxWidth / maxHeight) {
							this.cardWidth = maxWidth
							this.cardHeight = Math.round(maxWidth / ratio)
						} else {
							this.cardHeight = maxHeight
							this.cardWidth = Math.round(maxHeight * ratio)
						}
						this.$nextTick(() => this.measureCard())
					},
					fail: () => {}
				})
			},
			measureCard() {
				uni.createSelectorQuery().in(this).select('.holo-card').boundingClientRect(rect => {
					if (rect && rect.width) this.cardRect = rect
				}).exec()
			},
			// 指针位置（0~1）→ CSS 变量：位置、背景偏移、倾斜角度、光斑强度
			applyPointer(x, y) {
				const fromCenter = Math.hypot(x - 0.5, y - 0.5) * 2
				this.pointerX = Math.round(x * 100)
				this.pointerY = Math.round(y * 100)
				this.backgroundX = this.pointerX
				this.backgroundY = this.pointerY
				this.rotateY = Number(((x - 0.5) * 40).toFixed(2))
				this.rotateX = Number(((0.5 - y) * 40).toFixed(2))
				// 指针越靠近中心光斑越弱，保留一点基础强度避免中心完全无效果
				this.intensity = Number(clamp(0.35 + 0.65 * fromCenter, 0, 1).toFixed(2))
			},
			updateFromClient(clientX, clientY) {
				const rect = this.cardRect
				if (!rect || !rect.width || !rect.height) {
					this.measureCard()
					return
				}
				const x = clamp((clientX - rect.left) / rect.width, 0, 1)
				const y = clamp((clientY - rect.top) / rect.height, 0, 1)
				this.applyPointer(x, y)
			},
			onTouch(e) {
				const touch = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0])
				if (!touch) return
				this.touching = true
				const clientX = touch.pageX !== undefined ? touch.pageX : touch.clientX
				const clientY = touch.pageY !== undefined ? touch.pageY : touch.clientY
				this.updateFromClient(clientX, clientY)
			},
			onTouchEnd() {
				this.touching = false
			},
			onMouseMove(e) {
				if (this.touching) return
				this.updateFromClient(e.clientX, e.clientY)
			},
			// 无操作时让指针沿 8 字轨迹缓慢移动，卡片自动摆动展示闪光
			startIdle() {
				this.stopIdle()
				this.idleTimer = setInterval(() => {
					if (this.touching) return
					this.idleAngle += 0.035
					const x = 0.5 + 0.34 * Math.cos(this.idleAngle)
					const y = 0.5 + 0.38 * Math.sin(this.idleAngle * 1.5)
					this.applyPointer(clamp(x, 0, 1), clamp(y, 0, 1))
				}, 33)
			},
			stopIdle() {
				if (this.idleTimer) {
					clearInterval(this.idleTimer)
					this.idleTimer = null
				}
			},
			goBack() {
				const pages = getCurrentPages()
				if (pages && pages.length > 1) {
					uni.navigateBack({
						delta: 1
					})
					return
				}
				uni.reLaunch({
					url: '/pages/community/community'
				})
			}
		}
	}
</script>

<style scoped>
	.page {
		position: relative;
		height: 100vh;
		background: radial-gradient(circle at 50% 40%, #1b2233 0%, #0a0e15 60%, #050507 100%);
		overflow: hidden;
	}

	.back {
		position: absolute;
		left: 24rpx;
		top: calc(var(--status-bar-height, 0px) + 12rpx);
		z-index: 5;
		width: 56rpx;
		height: 56rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.back-arrow {
		width: 22rpx;
		height: 22rpx;
		border-left: 4rpx solid #ffffff;
		border-bottom: 4rpx solid #ffffff;
		border-radius: 2rpx;
		transform: rotate(45deg);
	}

	.stage {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		perspective: 900px;
	}

	.holo-card {
		position: relative;
		/* 宽高由内联样式按图片比例设置 */
		border-radius: 30rpx;
		overflow: hidden;
		background: #101722;
		box-shadow: 0 30rpx 80rpx rgba(0, 0, 0, 0.55);
		transform: rotateY(var(--rotate-y)) rotateX(var(--rotate-x));
		transition: transform 0.25s ease-out;
	}

	/* 手指按住时不加过渡，指针移动零延迟 */
	.holo-card.is-active {
		transition: none;
	}

	.card-img {
		width: 100%;
		height: 100%;
	}

	/* 箔底：真实闪卡的箔面有中性灰底反光，暗部不会纯黑 */
	.card-foil {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		background: #8a8fa0;
		opacity: calc(var(--effect-intensity) * 0.16);
		pointer-events: none;
	}

	/* 彩虹柱闪光：蓝 → 紫 → 蓝 重复线性渐变，随指针位置移动
	   色相收在蓝紫区间（不用青/品红/金），避免 color-dodge 在暗部或红绿底色上溢成刺眼的纯绿、纯红 */
	.card-shine {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		border-radius: 30rpx;
		background:
			radial-gradient(farthest-corner circle at var(--pointer-x) var(--pointer-y),
				hsla(0, 0%, 90%, 0.8) 0%,
				hsla(0, 0%, 90%, 0.65) 15%,
				hsla(0, 0%, 0%, 0.5) 40%,
				hsla(0, 0%, 0%, 0) 70%),
			repeating-linear-gradient(133deg,
				hsl(208, 78%, 64%) calc(var(--background-y) * 0.8),
				hsl(272, 78%, 66%) calc(var(--background-x) * 0.8),
				hsl(208, 78%, 64%) calc(var(--background-y) * 0.8));
		background-size: 200% 200%, 400% 400%;
		background-position: var(--background-x) var(--background-y), var(--background-x) var(--background-y);
		mix-blend-mode: color-dodge;
		filter: brightness(0.66) contrast(1.33);
		opacity: var(--effect-intensity);
		-webkit-mask-image: repeating-linear-gradient(133deg, #000 0, #000 3px, transparent 3px, transparent 6px);
		mask-image: repeating-linear-gradient(133deg, #000 0, #000 3px, transparent 3px, transparent 6px);
		pointer-events: none;
	}

	/* 指针处反光斑 */
	.card-glare {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		border-radius: 30rpx;
		background: radial-gradient(farthest-corner circle at var(--pointer-x) var(--pointer-y),
			hsla(0, 0%, 100%, 0.8) 0%,
			hsla(0, 0%, 100%, 0.65) 15%,
			hsla(0, 0%, 0%, 0.5) 40%,
			hsla(0, 0%, 0%, 0) 70%);
		mix-blend-mode: overlay;
		opacity: var(--effect-intensity);
		pointer-events: none;
	}

	/* 逆向闪画框：画框内的图片不参与闪光（按卡面比例取区域，卡图整体反移对齐） */
	.card-art {
		position: absolute;
		left: 8%;
		top: 10%;
		width: 84%;
		height: 56%;
		border-radius: 8rpx;
		overflow: hidden;
	}

	.card-art-img {
		position: absolute;
		left: -9.5238%;
		top: -17.857%;
	}

	/* 箔面颗粒：静态噪点，overlay 叠加 */
	.card-grain {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		background-image: url("data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='120'%20height='120'%3E%3Cfilter%20id='n'%3E%3CfeTurbulence%20type='fractalNoise'%20baseFrequency='0.9'%20numOctaves='2'%20stitchTiles='stitch'/%3E%3CfeColorMatrix%20values='0%200%200%200%200.5%200%200%200%200%200.5%200%200%200%200%200.5%200%200%200%200.6%200'/%3E%3C/filter%3E%3Crect%20width='120'%20height='120'%20filter='url(%23n)'/%3E%3C/svg%3E");
		mix-blend-mode: overlay;
		opacity: 0.3;
		pointer-events: none;
	}

	/* ---------- 效果切换 ----------
	   全部沿用经典彩虹的构成（指针驱动渐变 + color-dodge + 亮度/对比度滤镜），只换箔纹几何 */

	/* 逆向闪：细圆点箔纹，画框外反光（画框由 .card-art 盖住） */
	.effect-reverse .card-shine {
		-webkit-mask-image: radial-gradient(circle, #000 0, #000 1.2px, transparent 1.8px);
		-webkit-mask-size: 9px 9px;
		mask-image: radial-gradient(circle, #000 0, #000 1.2px, transparent 1.8px);
		mask-size: 9px 9px;
	}

	/* 闪粉闪：彩虹层只透过随机噪点显现，形成零星闪点（噪点静止，彩虹随指针流动） */
	.effect-glitter .card-shine {
		-webkit-mask-image: url("data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='160'%20height='160'%3E%3Cfilter%20id='g'%3E%3CfeTurbulence%20type='fractalNoise'%20baseFrequency='0.85'%20numOctaves='1'%20seed='3'%20stitchTiles='stitch'/%3E%3CfeColorMatrix%20values='0%200%200%200%201%200%200%200%200%201%200%200%200%200%201%200%200%200%206%20-4'/%3E%3C/filter%3E%3Crect%20width='160'%20height='160'%20filter='url(%23g)'/%3E%3C/svg%3E");
		-webkit-mask-size: 160px 160px;
		mask-image: url("data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='160'%20height='160'%3E%3Cfilter%20id='g'%3E%3CfeTurbulence%20type='fractalNoise'%20baseFrequency='0.85'%20numOctaves='1'%20seed='3'%20stitchTiles='stitch'/%3E%3CfeColorMatrix%20values='0%200%200%200%201%200%200%200%200%201%200%200%200%200%201%200%200%200%206%20-4'/%3E%3C/filter%3E%3Crect%20width='160'%20height='160'%20filter='url(%23g)'/%3E%3C/svg%3E");
		mask-size: 160px 160px;
	}

	/* 钻面闪：三角刻面遮罩，每个刻面反光强度不同（刻面静止，彩虹随指针流动） */
	.effect-facets .card-shine {
		-webkit-mask-image: url("data:image/svg+xml,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'200'%20height%3D'200'%3E%3Cpolygon%20points%3D'0%2C0%2025.6%2C0%2039.2%2C33.7'%20fill%3D'%23fff'%20opacity%3D'0.77'%2F%3E%3Cpolygon%20points%3D'0%2C0%2039.2%2C33.7%200%2C38.5'%20fill%3D'%23fff'%20opacity%3D'0.84'%2F%3E%3Cpolygon%20points%3D'25.6%2C0%2074.6%2C0%2039.2%2C33.7'%20fill%3D'%23fff'%20opacity%3D'0.96'%2F%3E%3Cpolygon%20points%3D'74.6%2C0%2071.9%2C46.2%2039.2%2C33.7'%20fill%3D'%23fff'%20opacity%3D'0.42'%2F%3E%3Cpolygon%20points%3D'74.6%2C0%20130.4%2C0%20109.6%2C36.6'%20fill%3D'%23fff'%20opacity%3D'0.32'%2F%3E%3Cpolygon%20points%3D'74.6%2C0%20109.6%2C36.6%2071.9%2C46.2'%20fill%3D'%23fff'%20opacity%3D'0.84'%2F%3E%3Cpolygon%20points%3D'130.4%2C0%20160.5%2C0%20109.6%2C36.6'%20fill%3D'%23fff'%20opacity%3D'0.96'%2F%3E%3Cpolygon%20points%3D'160.5%2C0%20162.5%2C49.4%20109.6%2C36.6'%20fill%3D'%23fff'%20opacity%3D'0.78'%2F%3E%3Cpolygon%20points%3D'160.5%2C0%20200%2C0%20200%2C38.5'%20fill%3D'%23fff'%20opacity%3D'1.00'%2F%3E%3Cpolygon%20points%3D'160.5%2C0%20200%2C38.5%20162.5%2C49.4'%20fill%3D'%23fff'%20opacity%3D'0.84'%2F%3E%3Cpolygon%20points%3D'0%2C38.5%2039.2%2C33.7%200%2C66.9'%20fill%3D'%23fff'%20opacity%3D'0.53'%2F%3E%3Cpolygon%20points%3D'39.2%2C33.7%2036.6%2C68%200%2C66.9'%20fill%3D'%23fff'%20opacity%3D'0.39'%2F%3E%3Cpolygon%20points%3D'39.2%2C33.7%2071.9%2C46.2%2071.9%2C86.8'%20fill%3D'%23fff'%20opacity%3D'0.68'%2F%3E%3Cpolygon%20points%3D'39.2%2C33.7%2071.9%2C86.8%2036.6%2C68'%20fill%3D'%23fff'%20opacity%3D'0.20'%2F%3E%3Cpolygon%20points%3D'71.9%2C46.2%20109.6%2C36.6%2071.9%2C86.8'%20fill%3D'%23fff'%20opacity%3D'0.96'%2F%3E%3Cpolygon%20points%3D'109.6%2C36.6%20122.7%2C81.6%2071.9%2C86.8'%20fill%3D'%23fff'%20opacity%3D'0.86'%2F%3E%3Cpolygon%20points%3D'109.6%2C36.6%20162.5%2C49.4%20159.4%2C72.4'%20fill%3D'%23fff'%20opacity%3D'0.47'%2F%3E%3Cpolygon%20points%3D'109.6%2C36.6%20159.4%2C72.4%20122.7%2C81.6'%20fill%3D'%23fff'%20opacity%3D'0.90'%2F%3E%3Cpolygon%20points%3D'162.5%2C49.4%20200%2C38.5%20159.4%2C72.4'%20fill%3D'%23fff'%20opacity%3D'0.18'%2F%3E%3Cpolygon%20points%3D'200%2C38.5%20200%2C66.9%20159.4%2C72.4'%20fill%3D'%23fff'%20opacity%3D'0.73'%2F%3E%3Cpolygon%20points%3D'0%2C66.9%2036.6%2C68%2034.5%2C128.5'%20fill%3D'%23fff'%20opacity%3D'0.96'%2F%3E%3Cpolygon%20points%3D'0%2C66.9%2034.5%2C128.5%200%2C117.4'%20fill%3D'%23fff'%20opacity%3D'0.63'%2F%3E%3Cpolygon%20points%3D'36.6%2C68%2071.9%2C86.8%2034.5%2C128.5'%20fill%3D'%23fff'%20opacity%3D'0.74'%2F%3E%3Cpolygon%20points%3D'71.9%2C86.8%2065.9%2C111.2%2034.5%2C128.5'%20fill%3D'%23fff'%20opacity%3D'0.60'%2F%3E%3Cpolygon%20points%3D'71.9%2C86.8%20122.7%2C81.6%20122.2%2C126.1'%20fill%3D'%23fff'%20opacity%3D'0.88'%2F%3E%3Cpolygon%20points%3D'71.9%2C86.8%20122.2%2C126.1%2065.9%2C111.2'%20fill%3D'%23fff'%20opacity%3D'0.54'%2F%3E%3Cpolygon%20points%3D'122.7%2C81.6%20159.4%2C72.4%20122.2%2C126.1'%20fill%3D'%23fff'%20opacity%3D'0.94'%2F%3E%3Cpolygon%20points%3D'159.4%2C72.4%20146%2C116.7%20122.2%2C126.1'%20fill%3D'%23fff'%20opacity%3D'1.00'%2F%3E%3Cpolygon%20points%3D'159.4%2C72.4%20200%2C66.9%20200%2C117.4'%20fill%3D'%23fff'%20opacity%3D'0.53'%2F%3E%3Cpolygon%20points%3D'159.4%2C72.4%20200%2C117.4%20146%2C116.7'%20fill%3D'%23fff'%20opacity%3D'0.85'%2F%3E%3Cpolygon%20points%3D'0%2C117.4%2034.5%2C128.5%200%2C159.1'%20fill%3D'%23fff'%20opacity%3D'0.60'%2F%3E%3Cpolygon%20points%3D'34.5%2C128.5%2051.1%2C160.6%200%2C159.1'%20fill%3D'%23fff'%20opacity%3D'0.36'%2F%3E%3Cpolygon%20points%3D'34.5%2C128.5%2065.9%2C111.2%2068.4%2C163.2'%20fill%3D'%23fff'%20opacity%3D'0.22'%2F%3E%3Cpolygon%20points%3D'34.5%2C128.5%2068.4%2C163.2%2051.1%2C160.6'%20fill%3D'%23fff'%20opacity%3D'0.22'%2F%3E%3Cpolygon%20points%3D'65.9%2C111.2%20122.2%2C126.1%2068.4%2C163.2'%20fill%3D'%23fff'%20opacity%3D'0.86'%2F%3E%3Cpolygon%20points%3D'122.2%2C126.1%20133.2%2C154.8%2068.4%2C163.2'%20fill%3D'%23fff'%20opacity%3D'0.27'%2F%3E%3Cpolygon%20points%3D'122.2%2C126.1%20146%2C116.7%20171.6%2C146.1'%20fill%3D'%23fff'%20opacity%3D'0.47'%2F%3E%3Cpolygon%20points%3D'122.2%2C126.1%20171.6%2C146.1%20133.2%2C154.8'%20fill%3D'%23fff'%20opacity%3D'0.63'%2F%3E%3Cpolygon%20points%3D'146%2C116.7%20200%2C117.4%20171.6%2C146.1'%20fill%3D'%23fff'%20opacity%3D'0.49'%2F%3E%3Cpolygon%20points%3D'200%2C117.4%20200%2C159.1%20171.6%2C146.1'%20fill%3D'%23fff'%20opacity%3D'0.57'%2F%3E%3Cpolygon%20points%3D'0%2C159.1%2051.1%2C160.6%2025.6%2C200'%20fill%3D'%23fff'%20opacity%3D'0.27'%2F%3E%3Cpolygon%20points%3D'0%2C159.1%2025.6%2C200%200%2C200'%20fill%3D'%23fff'%20opacity%3D'0.49'%2F%3E%3Cpolygon%20points%3D'51.1%2C160.6%2068.4%2C163.2%2025.6%2C200'%20fill%3D'%23fff'%20opacity%3D'0.32'%2F%3E%3Cpolygon%20points%3D'68.4%2C163.2%2074.6%2C200%2025.6%2C200'%20fill%3D'%23fff'%20opacity%3D'0.65'%2F%3E%3Cpolygon%20points%3D'68.4%2C163.2%20133.2%2C154.8%20130.4%2C200'%20fill%3D'%23fff'%20opacity%3D'0.63'%2F%3E%3Cpolygon%20points%3D'68.4%2C163.2%20130.4%2C200%2074.6%2C200'%20fill%3D'%23fff'%20opacity%3D'0.94'%2F%3E%3Cpolygon%20points%3D'133.2%2C154.8%20171.6%2C146.1%20130.4%2C200'%20fill%3D'%23fff'%20opacity%3D'0.26'%2F%3E%3Cpolygon%20points%3D'171.6%2C146.1%20160.5%2C200%20130.4%2C200'%20fill%3D'%23fff'%20opacity%3D'0.98'%2F%3E%3Cpolygon%20points%3D'171.6%2C146.1%20200%2C159.1%20200%2C200'%20fill%3D'%23fff'%20opacity%3D'1.00'%2F%3E%3Cpolygon%20points%3D'171.6%2C146.1%20200%2C200%20160.5%2C200'%20fill%3D'%23fff'%20opacity%3D'0.81'%2F%3E%3C%2Fsvg%3E");
		-webkit-mask-size: 200px 200px;
		mask-image: url("data:image/svg+xml,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'200'%20height%3D'200'%3E%3Cpolygon%20points%3D'0%2C0%2025.6%2C0%2039.2%2C33.7'%20fill%3D'%23fff'%20opacity%3D'0.77'%2F%3E%3Cpolygon%20points%3D'0%2C0%2039.2%2C33.7%200%2C38.5'%20fill%3D'%23fff'%20opacity%3D'0.84'%2F%3E%3Cpolygon%20points%3D'25.6%2C0%2074.6%2C0%2039.2%2C33.7'%20fill%3D'%23fff'%20opacity%3D'0.96'%2F%3E%3Cpolygon%20points%3D'74.6%2C0%2071.9%2C46.2%2039.2%2C33.7'%20fill%3D'%23fff'%20opacity%3D'0.42'%2F%3E%3Cpolygon%20points%3D'74.6%2C0%20130.4%2C0%20109.6%2C36.6'%20fill%3D'%23fff'%20opacity%3D'0.32'%2F%3E%3Cpolygon%20points%3D'74.6%2C0%20109.6%2C36.6%2071.9%2C46.2'%20fill%3D'%23fff'%20opacity%3D'0.84'%2F%3E%3Cpolygon%20points%3D'130.4%2C0%20160.5%2C0%20109.6%2C36.6'%20fill%3D'%23fff'%20opacity%3D'0.96'%2F%3E%3Cpolygon%20points%3D'160.5%2C0%20162.5%2C49.4%20109.6%2C36.6'%20fill%3D'%23fff'%20opacity%3D'0.78'%2F%3E%3Cpolygon%20points%3D'160.5%2C0%20200%2C0%20200%2C38.5'%20fill%3D'%23fff'%20opacity%3D'1.00'%2F%3E%3Cpolygon%20points%3D'160.5%2C0%20200%2C38.5%20162.5%2C49.4'%20fill%3D'%23fff'%20opacity%3D'0.84'%2F%3E%3Cpolygon%20points%3D'0%2C38.5%2039.2%2C33.7%200%2C66.9'%20fill%3D'%23fff'%20opacity%3D'0.53'%2F%3E%3Cpolygon%20points%3D'39.2%2C33.7%2036.6%2C68%200%2C66.9'%20fill%3D'%23fff'%20opacity%3D'0.39'%2F%3E%3Cpolygon%20points%3D'39.2%2C33.7%2071.9%2C46.2%2071.9%2C86.8'%20fill%3D'%23fff'%20opacity%3D'0.68'%2F%3E%3Cpolygon%20points%3D'39.2%2C33.7%2071.9%2C86.8%2036.6%2C68'%20fill%3D'%23fff'%20opacity%3D'0.20'%2F%3E%3Cpolygon%20points%3D'71.9%2C46.2%20109.6%2C36.6%2071.9%2C86.8'%20fill%3D'%23fff'%20opacity%3D'0.96'%2F%3E%3Cpolygon%20points%3D'109.6%2C36.6%20122.7%2C81.6%2071.9%2C86.8'%20fill%3D'%23fff'%20opacity%3D'0.86'%2F%3E%3Cpolygon%20points%3D'109.6%2C36.6%20162.5%2C49.4%20159.4%2C72.4'%20fill%3D'%23fff'%20opacity%3D'0.47'%2F%3E%3Cpolygon%20points%3D'109.6%2C36.6%20159.4%2C72.4%20122.7%2C81.6'%20fill%3D'%23fff'%20opacity%3D'0.90'%2F%3E%3Cpolygon%20points%3D'162.5%2C49.4%20200%2C38.5%20159.4%2C72.4'%20fill%3D'%23fff'%20opacity%3D'0.18'%2F%3E%3Cpolygon%20points%3D'200%2C38.5%20200%2C66.9%20159.4%2C72.4'%20fill%3D'%23fff'%20opacity%3D'0.73'%2F%3E%3Cpolygon%20points%3D'0%2C66.9%2036.6%2C68%2034.5%2C128.5'%20fill%3D'%23fff'%20opacity%3D'0.96'%2F%3E%3Cpolygon%20points%3D'0%2C66.9%2034.5%2C128.5%200%2C117.4'%20fill%3D'%23fff'%20opacity%3D'0.63'%2F%3E%3Cpolygon%20points%3D'36.6%2C68%2071.9%2C86.8%2034.5%2C128.5'%20fill%3D'%23fff'%20opacity%3D'0.74'%2F%3E%3Cpolygon%20points%3D'71.9%2C86.8%2065.9%2C111.2%2034.5%2C128.5'%20fill%3D'%23fff'%20opacity%3D'0.60'%2F%3E%3Cpolygon%20points%3D'71.9%2C86.8%20122.7%2C81.6%20122.2%2C126.1'%20fill%3D'%23fff'%20opacity%3D'0.88'%2F%3E%3Cpolygon%20points%3D'71.9%2C86.8%20122.2%2C126.1%2065.9%2C111.2'%20fill%3D'%23fff'%20opacity%3D'0.54'%2F%3E%3Cpolygon%20points%3D'122.7%2C81.6%20159.4%2C72.4%20122.2%2C126.1'%20fill%3D'%23fff'%20opacity%3D'0.94'%2F%3E%3Cpolygon%20points%3D'159.4%2C72.4%20146%2C116.7%20122.2%2C126.1'%20fill%3D'%23fff'%20opacity%3D'1.00'%2F%3E%3Cpolygon%20points%3D'159.4%2C72.4%20200%2C66.9%20200%2C117.4'%20fill%3D'%23fff'%20opacity%3D'0.53'%2F%3E%3Cpolygon%20points%3D'159.4%2C72.4%20200%2C117.4%20146%2C116.7'%20fill%3D'%23fff'%20opacity%3D'0.85'%2F%3E%3Cpolygon%20points%3D'0%2C117.4%2034.5%2C128.5%200%2C159.1'%20fill%3D'%23fff'%20opacity%3D'0.60'%2F%3E%3Cpolygon%20points%3D'34.5%2C128.5%2051.1%2C160.6%200%2C159.1'%20fill%3D'%23fff'%20opacity%3D'0.36'%2F%3E%3Cpolygon%20points%3D'34.5%2C128.5%2065.9%2C111.2%2068.4%2C163.2'%20fill%3D'%23fff'%20opacity%3D'0.22'%2F%3E%3Cpolygon%20points%3D'34.5%2C128.5%2068.4%2C163.2%2051.1%2C160.6'%20fill%3D'%23fff'%20opacity%3D'0.22'%2F%3E%3Cpolygon%20points%3D'65.9%2C111.2%20122.2%2C126.1%2068.4%2C163.2'%20fill%3D'%23fff'%20opacity%3D'0.86'%2F%3E%3Cpolygon%20points%3D'122.2%2C126.1%20133.2%2C154.8%2068.4%2C163.2'%20fill%3D'%23fff'%20opacity%3D'0.27'%2F%3E%3Cpolygon%20points%3D'122.2%2C126.1%20146%2C116.7%20171.6%2C146.1'%20fill%3D'%23fff'%20opacity%3D'0.47'%2F%3E%3Cpolygon%20points%3D'122.2%2C126.1%20171.6%2C146.1%20133.2%2C154.8'%20fill%3D'%23fff'%20opacity%3D'0.63'%2F%3E%3Cpolygon%20points%3D'146%2C116.7%20200%2C117.4%20171.6%2C146.1'%20fill%3D'%23fff'%20opacity%3D'0.49'%2F%3E%3Cpolygon%20points%3D'200%2C117.4%20200%2C159.1%20171.6%2C146.1'%20fill%3D'%23fff'%20opacity%3D'0.57'%2F%3E%3Cpolygon%20points%3D'0%2C159.1%2051.1%2C160.6%2025.6%2C200'%20fill%3D'%23fff'%20opacity%3D'0.27'%2F%3E%3Cpolygon%20points%3D'0%2C159.1%2025.6%2C200%200%2C200'%20fill%3D'%23fff'%20opacity%3D'0.49'%2F%3E%3Cpolygon%20points%3D'51.1%2C160.6%2068.4%2C163.2%2025.6%2C200'%20fill%3D'%23fff'%20opacity%3D'0.32'%2F%3E%3Cpolygon%20points%3D'68.4%2C163.2%2074.6%2C200%2025.6%2C200'%20fill%3D'%23fff'%20opacity%3D'0.65'%2F%3E%3Cpolygon%20points%3D'68.4%2C163.2%20133.2%2C154.8%20130.4%2C200'%20fill%3D'%23fff'%20opacity%3D'0.63'%2F%3E%3Cpolygon%20points%3D'68.4%2C163.2%20130.4%2C200%2074.6%2C200'%20fill%3D'%23fff'%20opacity%3D'0.94'%2F%3E%3Cpolygon%20points%3D'133.2%2C154.8%20171.6%2C146.1%20130.4%2C200'%20fill%3D'%23fff'%20opacity%3D'0.26'%2F%3E%3Cpolygon%20points%3D'171.6%2C146.1%20160.5%2C200%20130.4%2C200'%20fill%3D'%23fff'%20opacity%3D'0.98'%2F%3E%3Cpolygon%20points%3D'171.6%2C146.1%20200%2C159.1%20200%2C200'%20fill%3D'%23fff'%20opacity%3D'1.00'%2F%3E%3Cpolygon%20points%3D'171.6%2C146.1%20200%2C200%20160.5%2C200'%20fill%3D'%23fff'%20opacity%3D'0.81'%2F%3E%3C%2Fsvg%3E");
		mask-size: 200px 200px;
	}

	/* 竖柱闪：竖向彩虹柱 + 竖向扫描线 */
	.effect-pillar .card-shine {
		background:
			radial-gradient(farthest-corner circle at var(--pointer-x) var(--pointer-y),
				hsla(0, 0%, 90%, 0.8) 0%,
				hsla(0, 0%, 90%, 0.65) 15%,
				hsla(0, 0%, 0%, 0.5) 40%,
				hsla(0, 0%, 0%, 0) 70%),
			repeating-linear-gradient(90deg,
				hsl(208, 78%, 64%) calc(var(--background-x) * 0.6),
				hsl(40, 70%, 86%) calc(var(--background-x) * 0.9),
				hsl(272, 78%, 66%) calc(var(--background-x) * 1.2),
				hsl(208, 78%, 64%) calc(var(--background-x) * 1.5));
		background-size: 200% 200%, 400% 400%;
		background-position: var(--background-x) var(--background-y), var(--background-x) 0%;
		-webkit-mask-image: repeating-linear-gradient(90deg, #000 0, #000 2px, transparent 2px, transparent 5px);
		mask-image: repeating-linear-gradient(90deg, #000 0, #000 2px, transparent 2px, transparent 5px);
	}

	/* 斜纹闪：经典彩虹 + 两组交叉细纹，模拟蚀刻箔纹 */
	.effect-etched .card-shine {
		background:
			radial-gradient(farthest-corner circle at var(--pointer-x) var(--pointer-y),
				hsla(0, 0%, 90%, 0.8) 0%,
				hsla(0, 0%, 90%, 0.65) 15%,
				hsla(0, 0%, 0%, 0.5) 40%,
				hsla(0, 0%, 0%, 0) 70%),
			repeating-linear-gradient(133deg,
				hsl(208, 78%, 64%) calc(var(--background-y) * 0.8),
				hsl(272, 78%, 66%) calc(var(--background-x) * 0.8),
				hsl(208, 78%, 64%) calc(var(--background-y) * 0.8)),
			repeating-linear-gradient(133deg,
				transparent 0, transparent 4px,
				rgba(255, 255, 255, 0.4) 4px, rgba(255, 255, 255, 0.4) 5px,
				transparent 5px, transparent 9px),
			repeating-linear-gradient(43deg,
				transparent 0, transparent 4px,
				rgba(255, 255, 255, 0.4) 4px, rgba(255, 255, 255, 0.4) 5px,
				transparent 5px, transparent 9px);
		background-size: 200% 200%, 400% 400%, 9px 9px, 9px 9px;
		background-position: var(--background-x) var(--background-y), var(--background-x) var(--background-y), 0 0, 0 0;
		-webkit-mask-image: none;
		mask-image: none;
	}

	/* 碎冰闪：四个角度的窄亮带互相叠加，交错出冰裂质感 */
	.effect-ice .card-shine {
		background:
			radial-gradient(farthest-corner circle at var(--pointer-x) var(--pointer-y),
				hsla(0, 0%, 90%, 0.8) 0%,
				hsla(0, 0%, 90%, 0.65) 15%,
				hsla(0, 0%, 0%, 0.5) 40%,
				hsla(0, 0%, 0%, 0) 70%),
			repeating-linear-gradient(15deg,
				hsla(208, 78%, 66%, 0) 0, hsla(208, 78%, 66%, 0.75) 6%, hsla(272, 78%, 68%, 0) 12%, hsla(0, 0%, 0%, 0) 16%),
			repeating-linear-gradient(75deg,
				hsla(40, 70%, 86%, 0) 0, hsla(40, 70%, 86%, 0.7) 5%, hsla(272, 78%, 68%, 0) 11%, hsla(0, 0%, 0%, 0) 14%),
			repeating-linear-gradient(120deg,
				hsla(272, 78%, 70%, 0) 0, hsla(272, 78%, 70%, 0.65) 7%, hsla(208, 78%, 66%, 0) 13%, hsla(0, 0%, 0%, 0) 18%),
			repeating-linear-gradient(160deg,
				hsla(0, 0%, 100%, 0) 0, hsla(0, 0%, 100%, 0.5) 4%, hsla(0, 0%, 0%, 0) 9%);
		background-size: 200% 200%, 300% 300%, 320% 320%, 280% 280%, 260% 260%;
		background-position: var(--background-x) var(--background-y),
			var(--background-x) var(--background-y),
			calc(var(--background-x) * -1) var(--background-y),
			var(--background-x) calc(var(--background-y) * -1),
			calc(var(--background-x) * -1) calc(var(--background-y) * -1);
		-webkit-mask-image: none;
		mask-image: none;
	}

	/* 宇宙闪：大小三套错位圆点，每颗圆内带虹彩，底层保留淡彩虹柱 */
	.effect-cosmos .card-shine {
		background:
			radial-gradient(farthest-corner circle at var(--pointer-x) var(--pointer-y),
				hsla(0, 0%, 90%, 0.8) 0%,
				hsla(0, 0%, 90%, 0.65) 15%,
				hsla(0, 0%, 0%, 0.5) 40%,
				hsla(0, 0%, 0%, 0) 70%),
			radial-gradient(circle at 28% 30%,
				hsla(208, 78%, 70%, 0.95) 0, hsla(272, 78%, 70%, 0.6) 14px, hsla(0, 0%, 0%, 0) 16px),
			radial-gradient(circle at 72% 68%,
				hsla(40, 70%, 88%, 0.95) 0, hsla(272, 78%, 70%, 0.6) 10px, hsla(0, 0%, 0%, 0) 12px),
			radial-gradient(circle at 60% 22%,
				hsla(272, 78%, 72%, 0.9) 0, hsla(208, 78%, 70%, 0.5) 7px, hsla(0, 0%, 0%, 0) 9px),
			repeating-linear-gradient(133deg,
				hsla(208, 78%, 64%, 0.35) calc(var(--background-y) * 0.8),
				hsla(272, 78%, 66%, 0.35) calc(var(--background-x) * 0.8),
				hsla(208, 78%, 64%, 0.35) calc(var(--background-y) * 0.8));
		background-size: 200% 200%, 110px 110px, 150px 150px, 90px 90px, 400% 400%;
		background-position: var(--background-x) var(--background-y),
			var(--background-x) var(--background-y),
			calc(var(--background-x) * -1) var(--background-y),
			var(--background-x) calc(var(--background-y) * -1),
			var(--background-x) var(--background-y);
		-webkit-mask-image: none;
		mask-image: none;
	}

	/* ---------- 底部效果切换栏 ---------- */
	.effect-bar {
		position: absolute;
		left: 0;
		right: 0;
		bottom: calc(60rpx + env(safe-area-inset-bottom));
		z-index: 6;
		white-space: nowrap;
	}

	.effect-inner {
		display: inline-flex;
		padding: 0 32rpx;
	}

	.effect-chip {
		flex-shrink: 0;
		height: 60rpx;
		margin-right: 20rpx;
		padding: 0 30rpx;
		border-radius: 999rpx;
		background: rgba(255, 255, 255, 0.12);
		border: 1rpx solid rgba(255, 255, 255, 0.2);
		display: flex;
		align-items: center;
	}

	.effect-chip.is-active {
		background: #ffffff;
		border-color: #ffffff;
	}

	.effect-label {
		font-size: 24rpx;
		color: rgba(255, 255, 255, 0.85);
	}

	.effect-chip.is-active .effect-label {
		font-weight: 600;
		color: #111111;
	}

	.hover-dim {
		opacity: 0.6;
	}
</style>
