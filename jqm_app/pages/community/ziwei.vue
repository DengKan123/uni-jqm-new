<template>
	<view class="ziwei-page">
		<!-- #ifdef H5 -->
		<iframe ref="frame" class="ziwei-frame" :src="frameSrc" allow="clipboard-write; fullscreen"
			title="紫微"></iframe>
		<!-- #endif -->
		<!-- #ifndef H5 -->
		<web-view :src="frameSrc" @message="onWebviewMessage"></web-view>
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
				this.handleHostMessage(data)
			},
			onWebviewMessage(event) {
				const list = event && event.detail && event.detail.data
				const messages = Array.isArray(list) ? list : [list]
				messages.forEach(item => {
					if (!item) return
					const payload = item.data && item.data.source ? item.data : item
					this.handleHostMessage(payload)
				})
			},
			handleHostMessage(data) {
				if (!data || data.source !== 'ziwei-insights') return
				if (data.type === 'back') {
					this.goBack()
					return
				}
				if (data.type === 'navigate') {
					const target = data.target
					if (target === 'xingzuo' || target === 'shengchen') {
						uni.redirectTo({ url: '/pages/community/functions?tab=' + target })
						return
					}
					if (target === 'xingxiu' || target === 'shengxiao') {
						uni.showToast({
							title: (target === 'xingxiu' ? '星宿' : '生肖') + '盘式开发中',
							icon: 'none'
						})
					}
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
	.ziwei-page { position: fixed; left: 0; top: 0; right: 0; bottom: 0; overflow: hidden; background: #f7f7fc; }
	.ziwei-frame { display: block; width: 100%; height: 100%; border: 0; background: #f7f7fc; }
</style>
