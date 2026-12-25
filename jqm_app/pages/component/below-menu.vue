<template>
	<!-- #ifdef H5 -->
	<view ref="rikalmHost" class="rikalm-tabbar-shell" :class="{ 'rik-profiles-active': current === 4 }"></view>
	<!-- #endif -->
	<!-- #ifndef H5 -->
	<below-menu-legacy :current="current" @change="onLegacyChange" />
	<!-- #endif -->
</template>
<script>
	// #ifdef H5
	import { markRaw } from 'vue'
	import { mountRikalmBar } from './rikalm-tabbar/rikalm-tabbar.js'
	import { useUserStore } from '@/store/user.js'
	import defaultAvatar from './rikalm-tabbar/avatar.png'
	// #endif
	// #ifndef H5
	import BelowMenuLegacy from './below-menu-legacy.vue'
	// #endif

	// 参考稿标签顺序：首页 / 星球（社区） / 商城 / 语音（直播），头像单独作为「我的」
	const REF_TO_TAB = [0, 1, 3, 2]
	const TAB_TO_REF = { 0: 0, 1: 1, 2: 3, 3: 2 }
	const TAB_LABELS = ['首页', '社区', '商城', '直播', '我的']
	// 记录上一个视觉槽位：uni-app 页面切换会重建组件，用 storage 让新页面继续从上一格滑入
	const LAST_TAB_KEY = 'below_menu_last_slot'

	export default {
		name: 'belowMenu',
		// #ifndef H5
		components: { BelowMenuLegacy },
		// #endif
		props: {
			current: {
				type: Number,
				default: 0
			}
		},
		emits: ['change'],
		// #ifdef H5
		data() {
			return { rikalmBar: null, rikalmStartTimer: null }
		},
		computed: {
			avatar() {
				const userStore = useUserStore()
				return (userStore.userInfo && userStore.userInfo.avatar) || defaultAvatar
			}
		},
		mounted() {
			this.mountRikalm()
		},
		beforeUnmount() {
			this.destroyRikalm()
		},
		watch: {
			current(v) {
				this.syncRikalmCurrent(v)
			},
			avatar(v) {
				if (this.rikalmBar) this.rikalmBar.setAvatar(v || defaultAvatar)
			}
		},
		methods: {
			refIndex(tab) {
				const i = TAB_TO_REF[tab]
				return i === undefined ? -1 : i
			},
			rikalmHost() {
				const ref = this.$refs.rikalmHost
				return ref && (ref.$el || ref)
			},
			mountRikalm() {
				const host = this.rikalmHost()
				if (!host || typeof host.appendChild !== 'function') return
				const curRef = this.refIndex(this.current)
				let prev = uni.getStorageSync(LAST_TAB_KEY)
				if (typeof prev !== 'number') prev = Number(prev)
				const hasPrev = Number.isInteger(prev) && prev >= 0 && prev <= 3
				const startRef = hasPrev ? prev : (curRef >= 0 ? curRef : 0)
				const bar = mountRikalmBar(host, {
					index: startRef,
					avatar: this.avatar || defaultAvatar,
					labels: TAB_LABELS,
					activeColor: '#333333',
					speed: 1,
					onChange: (i) => this.$emit('change', REF_TO_TAB[i]),
					// 旧底栏再次点击当前项也会派发 change；保留社区页的「回到顶部」等既有行为
					onReselect: (i) => this.$emit('change', REF_TO_TAB[i]),
					onProfile: () => this.$emit('change', 4)
				})
				this.rikalmBar = markRaw(bar)
				if (curRef >= 0) {
					uni.setStorageSync(LAST_TAB_KEY, curRef)
					if (hasPrev && prev !== curRef) {
						this.rikalmStartTimer = setTimeout(() => {
							this.rikalmStartTimer = null
							if (this.rikalmBar === bar) bar.setIndex(curRef, true)
						}, 30)
					}
				} else {
					uni.removeStorageSync(LAST_TAB_KEY)
					this.clearCurrentAria()
				}
			},
			syncRikalmCurrent(value) {
				const ref = this.refIndex(value)
				if (ref >= 0) {
					// 父页面可能在 reLaunch 前先把 current 改成目标 tab；这里不能再写 LAST_TAB_KEY，
					// 否则新页面挂载时读到的起点等于终点，跨页滑动动效会丢失。
					if (this.rikalmBar && this.rikalmBar.index !== ref) this.rikalmBar.setIndex(ref, true)
				} else {
					uni.removeStorageSync(LAST_TAB_KEY)
					this.clearCurrentAria()
				}
			},
			clearCurrentAria() {
				const host = this.rikalmHost()
				if (!host || !host.querySelectorAll) return
				host.querySelectorAll('.rkMotion [aria-current]').forEach((el) => el.removeAttribute('aria-current'))
			},
			destroyRikalm() {
				if (this.rikalmStartTimer) {
					clearTimeout(this.rikalmStartTimer)
					this.rikalmStartTimer = null
				}
				if (this.rikalmBar) {
					this.rikalmBar.destroy()
					this.rikalmBar = null
				}
			}
		},
		// #endif
		// #ifndef H5
		methods: {
			onLegacyChange(index) {
				this.$emit('change', index)
			}
		}
		// #endif
	}
</script>
<style>
	/* H5：Rikalm-TabBar 参考稿，组件本体由 rikalm-tabbar.js 挂载 */
	.rikalm-tabbar-shell {
		position: fixed;
		left: 50%;
		transform: translateX(-50%);
		width: min(calc(100% - 32px), 430px);
		bottom: calc(env(safe-area-inset-bottom, 0px) + 4px);
		z-index: 999;
	}

	/* 「我的」页：头像保留状态环，四个图标恢复未选中态，隐藏滑动底块 */
	.rikalm-tabbar-shell.rik-profiles-active .rkMotion [data-part="lens"],
	.rikalm-tabbar-shell.rik-profiles-active .rkMotion [data-part="spot"] {
		opacity: 0 !important;
	}
	.rikalm-tabbar-shell.rik-profiles-active .rkMotion [data-part^="g"] {
		color: #bcbaba !important;
	}
	.rikalm-tabbar-shell.rik-profiles-active .rkMotion [data-part="ring"] {
		opacity: 0.68 !important;
	}
</style>
