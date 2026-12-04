<script>
	export default {
		onLaunch: function() {
			// 预加载运营商一键登录 SDK（App 端）
			// #ifdef APP-PLUS
			// 若使用 uniCloud univerify：
			// uni.preLogin({ provider: 'univerify' })
			// #endif
		},
		onShow: function() {
			console.log('App Show')
		},
		onHide: function() {
			console.log('App Hide')
		}
	}
</script>

<style>
	/*每个页面公共css */
</style>
