<template>
	<view class="ziwei-page">
		<!-- #ifdef H5 -->
		<iframe ref="frame" class="ziwei-frame" :src="frameSrc" allow="clipboard-write; fullscreen"
			title="紫微"></iframe>
		<!-- #endif -->
		<!-- #ifndef H5 -->
		<web-view :src="frameSrc"></web-view>
		<!-- #endif -->
	</view>
</template>

<script>
	export default {
		data() {
			return {
				frameSrc: '/static/ziwei-insights/index.html#2-home'
			}
		},
		onLoad(options) {
			if (options && options.tab === 'ziweili') {
				this.frameSrc = '/static/ziwei-insights/index.html#7-home'
			}
		},
		mounted() {
			window.addEventListener('message', this.onFrameMessage)
		},
		beforeUnmount() {
			window.removeEventListener('message', this.onFrameMessage)
		},
		onUnload() {
			window.removeEventListener('message', this.onFrameMessage)
		},
		methods: {
			onFrameMessage(event) {
				const data = event && event.data
				if (!data || data.source !== 'ziwei-insights') return
				if (data.type === 'back') this.goBack()
			},
			goBack() {
				if (getCurrentPages().length > 1) uni.navigateBack()
				else uni.reLaunch({ url: '/pages/community/community' })
			}
		}
	}
</script>

<style scoped>
	.ziwei-page { position: fixed; left: 0; top: 0; right: 0; bottom: 0; overflow: hidden; background: #f7f7fc; }
	.ziwei-frame { display: block; width: 100%; height: 100%; border: 0; background: #f7f7fc; }
</style>
