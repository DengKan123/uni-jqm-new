<template>
	<view class="rikastro-page">
		<!-- #ifdef H5 -->
		<iframe ref="frame" class="rikastro-frame" :src="frameSrc" allow="clipboard-write; fullscreen"
			title="Rikalm 星盘" @load="sendInit"></iframe>
		<!-- #endif -->
		<!-- #ifndef H5 -->
		<web-view :src="frameSrc"></web-view>
		<!-- #endif -->
	</view>
</template>

<script>
	import { BASE_URL } from '@/config/env.js'

	export default {
		data() {
			return {
				frameSrc: '/static/rikalm-astro/index.html',
				initTimer: null,
				initTries: 0,
				frameSynced: false
			}
		},
		onLoad() {
			// #ifndef H5
			// App 的 web-view 没有同源 postMessage，把登录态通过本地页面参数带入。
			let token = ''
			try { token = uni.getStorageSync('token') || '' } catch (e) {}
			if (token && typeof token === 'string') {
				this.frameSrc = '/static/rikalm-astro/index.html?apiBase=' + encodeURIComponent(BASE_URL) + '&token=' + encodeURIComponent(token)
			}
			// #endif
		},
		mounted() {
			window.addEventListener('message', this.onFrameMessage)
			this.startHandshake()
		},
		beforeUnmount() {
			window.removeEventListener('message', this.onFrameMessage)
			this.stopHandshake()
		},
		onUnload() {
			window.removeEventListener('message', this.onFrameMessage)
			this.stopHandshake()
		},
		methods: {
			startHandshake() {
				this.stopHandshake()
				this.initTries = 0
				this.sendInit()
				this.initTimer = setInterval(() => {
					if (this.frameSynced || this.initTries++ >= 40) {
						this.stopHandshake()
						return
					}
					this.sendInit()
				}, 350)
			},
			stopHandshake() {
				if (this.initTimer) clearInterval(this.initTimer)
				this.initTimer = null
			},
			sendInit() {
				const frame = this.$refs.frame
				if (!frame || !frame.contentWindow) return
				let token = ''
				try { token = uni.getStorageSync('token') || '' } catch (e) {}
				frame.contentWindow.postMessage({
					source: 'rikalm-host',
					type: 'init',
					apiBase: BASE_URL,
					token: typeof token === 'string' ? token : ''
				}, '*')
			},
			onFrameMessage(event) {
				const data = event && event.data
				if (!data || data.source !== 'rikalm-astro') return
				if (data.type === 'back') this.goBack()
				if (data.type === 'ready') this.sendInit()
				if (data.type === 'initialized') {
					this.frameSynced = true
					this.stopHandshake()
				}
			},
			goBack() {
				if (getCurrentPages().length > 1) uni.navigateBack()
				else uni.reLaunch({ url: '/pages/community/community' })
			}
		}
	}
</script>

<style scoped>
	.rikastro-page { position: fixed; left: 0; top: 0; right: 0; bottom: 0; overflow: hidden; background: #f8f4f3; }
	.rikastro-frame { display: block; width: 100%; height: 100%; border: 0; background: #f8f4f3; }
</style>
