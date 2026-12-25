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

	const LEGACY_PROFILES_KEY = 'rikalm_astro_profiles_v1'
	const LEGACY_ACTIVE_KEY = 'rikalm_astro_active_profile_v1'
	const LEGACY_PARTNER_KEY = 'rikalm_synastry_partner_v1'
	function authHeader(token) {
		const value = String(token || '').trim()
		return /^Bearer\s+/i.test(value) ? value : 'Bearer ' + value
	}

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
			let legacy = null
			try { legacy = this.readLegacyArchives() } catch (e) {}
			let frameSrc = '/static/rikalm-astro/index.html'
			if (token && typeof token === 'string') {
				frameSrc += '?apiBase=' + encodeURIComponent(BASE_URL) + '&token=' + encodeURIComponent(token)
			}
			if (legacy) frameSrc += (frameSrc.indexOf('?') > -1 ? '&' : '?') + 'legacy=' + encodeURIComponent(JSON.stringify(legacy))
			if (frameSrc !== '/static/rikalm-astro/index.html') this.frameSrc = frameSrc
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
			readLegacyArchives() {
				let profiles = []
				try { profiles = uni.getStorageSync(LEGACY_PROFILES_KEY) || [] } catch (e) {}
				if (typeof profiles === 'string') {
					try { profiles = JSON.parse(profiles) } catch (e) { profiles = [] }
				}
				if (!Array.isArray(profiles) || !profiles.length) return null
				let activeId = ''
				let partnerId = ''
				try { activeId = uni.getStorageSync(LEGACY_ACTIVE_KEY) || '' } catch (e) {}
				try { partnerId = uni.getStorageSync(LEGACY_PARTNER_KEY) || '' } catch (e) {}
				return {
					profiles,
					activeId: typeof activeId === 'string' ? activeId : String(activeId || ''),
					partnerId: typeof partnerId === 'string' ? partnerId : String(partnerId || '')
				}
			},
			sendInit() {
				const frame = this.$refs.frame
				if (!frame || !frame.contentWindow) return
				let token = ''
				try { token = uni.getStorageSync('token') || '' } catch (e) {}
				const payload = {
					source: 'rikalm-host',
					type: 'init',
					apiBase: BASE_URL,
					token: typeof token === 'string' ? token : ''
				}
				let legacy = null
				try { legacy = this.readLegacyArchives() } catch (e) {}
				if (legacy) payload.legacy = legacy
				frame.contentWindow.postMessage(payload, '*')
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
				if (data.type === 'discuss') this.openLegacyDiscussion(data)
				if (data.type === 'full-reading') this.openLegacyReading(data)
			},
			async openLegacyDiscussion(data) {
				const context = data && data.context
				if (context && context.dimension && context.typeKey) {
					try {
						uni.setStorageSync('rikalm_astrology_comment_context_v1', {
							dimension: context.dimension,
							typeKey: context.typeKey,
							typeLabel: context.typeLabel || '',
							signLabel: context.signLabel || '',
							summary: context.summary || ''
						})
					} catch (e) {}
					await this.syncLegacyCommentPermission(context)
					uni.navigateTo({
						url: '/pages/community/astrology-personality-comments?dimension=' +
							encodeURIComponent(context.dimension) + '&typeKey=' + encodeURIComponent(context.typeKey)
					})
					return
				}
				// 新盘式没有旧版同类房间时，仍回到旧星盘页面，不用本机演示讨论。
				this.openLegacyReading(data)
			},
			async syncLegacyCommentPermission(context) {
				let token = ''
				try { token = uni.getStorageSync('token') || '' } catch (e) {}
				if (!token || typeof token !== 'string') return
				const headers = { 'Content-Type': 'application/json', Authorization: authHeader(token) }
				try {
					if (context.identity && context.dimension === 'element') {
						// 旧评论区的「物质型 / 情感型」等房间依赖旧的人格档案权限。
						await fetch(BASE_URL + '/community/astrology/personality/member', {
							method: 'POST', headers, body: JSON.stringify(context.identity)
						})
					}
					if (Array.isArray(context.natalItems) && context.natalItems.length) {
						// 旧版进入本命解读时会同步整张盘的 sign / house / aspect 准入，这里沿用同一接口。
						await fetch(BASE_URL + '/community/astrology/natal-interpretations/sync-membership', {
							method: 'POST', headers, body: JSON.stringify({ items: context.natalItems })
						})
					}
				} catch (e) {}
			},
			openLegacyReading(data) {
				const kindMap = {
					'天象': 'sky', '本命': 'natal', '行运': 'transit', '三限': 'tertiary', '次限': 'secondary',
					'月返': 'lunarReturn', '日返': 'solarReturn', '日弧': 'solarArc', '法达': 'firdaria',
					'小限': 'profections', '重置': 'relocation'
				}
				let kind = kindMap[data.chartKey] || ''
				if (!kind && /^比较盘/.test(data.chartKey || '')) kind = 'synastry'
				let url = '/pages/community/astrology-chart?view=reading'
				if (kind) url += '&kind=' + kind
				uni.navigateTo({ url })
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
