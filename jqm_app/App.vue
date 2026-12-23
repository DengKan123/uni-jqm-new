<script>
	// 未成年人保护模式全局守卫：前台回到APP时刷新状态(超时弹锁定遮罩；实名仅支付前强制)
	import {
		checkGuard
	} from '@/common/minor-mode.js'

	export default {
		globalData: {
			// 当前底部 tab：0 首页 / 1 社区 / 3 商城 / 4 我的（2 为中间 LIVE 按钮，不作为 tab）
			activeTab: 0,
			// 最近一次进入子页面前所在的底部 tab 完整地址
			lastTabUrl: '/pages/index/index',
			// 进入直播页前所在的底部 tab 地址
			liveReturnUrl: ''
		},
		onLaunch: function() {
			// 预加载运营商一键登录 SDK（App 端）
			// #ifdef APP-PLUS
			// 若使用 uniCloud univerify：
			// uni.preLogin({ provider: 'univerify' })
			// #endif
		},
		onShow: function() {
			checkGuard()
		},
		onHide: function() {
			console.log('App Hide')
		}
	}
</script>

<style>
	/*每个页面公共css */
</style>
