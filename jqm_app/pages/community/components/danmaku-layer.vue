<template>
	<view class="danmaku-layer">
		<view v-for="item in flying" :key="item.key" class="danmaku" :class="{ mine: item.mine }" :style="item.style"
			@animationend="remove(item.key)">{{ item.content }}</view>
	</view>
</template>

<script>
	/**
	 * 弹幕层
	 * - 由页面传入弹幕池，组件负责循环飘出；
	 * - 页面发送的新弹幕通过 push() 立即飘出；
	 * - running 为 false 时暂停新增（例如打开评论弹层时）。
	 */
	export default {
		name: 'community-danmaku',
		props: {
			list: {
				type: Array,
				default: () => []
			},
			running: {
				type: Boolean,
				default: true
			},
			// 两条弹幕之间的间隔（毫秒）
			interval: {
				type: Number,
				default: 1000
			}
		},
		data() {
			return {
				flying: [],
				cursor: 0,
				lane: 0,
				timer: null,
				seed: 0
			}
		},
		watch: {
			running(value) {
				if (value) this.start()
				else this.stop()
			},
			list() {
				if (this.running && this.list.length && !this.timer) this.start()
			}
		},
		mounted() {
			if (this.running) this.start()
		},
		beforeUnmount() {
			this.stop()
		},
		methods: {
			start() {
				this.stop()
				if (!this.list.length) return
				this.spawn(this.list[0])
				this.cursor = 1
				this.timer = setInterval(() => {
					if (!this.list.length) return
					const item = this.list[this.cursor % this.list.length]
					this.cursor += 1
					this.spawn(item)
				}, this.interval)
			},
			stop() {
				if (this.timer) {
					clearInterval(this.timer)
					this.timer = null
				}
			},
			spawn(item, mine = false) {
				if (!item || !item.content) return
				this.seed += 1
				const key = 'dm_' + this.seed
				const lane = this.lane % 5
				this.lane += 1
				this.flying.push({
					key,
					content: item.content,
					mine,
					style: {
						top: (22 + lane * 7) + '%',
						animationDuration: (9 + Math.random() * 3).toFixed(1) + 's'
					}
				})
				if (this.flying.length > 30) this.flying.shift()
			},
			/** 页面发送弹幕后调用 */
			push(item) {
				this.spawn(item, true)
			},
			remove(key) {
				this.flying = this.flying.filter(item => item.key !== key)
			}
		}
	}
</script>

<style scoped>
	.danmaku-layer {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		overflow: hidden;
		pointer-events: none;
		z-index: 3;
	}

	.danmaku {
		position: absolute;
		left: 100%;
		white-space: nowrap;
		font-size: 28rpx;
		font-weight: 500;
		color: #ffffff;
		line-height: 1.4;
		text-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.7);
		animation-name: danmaku-run;
		animation-timing-function: linear;
		animation-fill-mode: forwards;
		will-change: transform;
	}

	.danmaku.mine {
		padding: 2rpx 16rpx;
		border: 1rpx solid rgba(255, 232, 168, 0.7);
		border-radius: 999rpx;
		color: #ffe9a8;
	}

	@keyframes danmaku-run {
		from {
			transform: translateX(0);
		}

		to {
			transform: translateX(-160vw);
		}
	}
</style>
