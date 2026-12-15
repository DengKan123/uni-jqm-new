/**
 * 返回上一页兜底工具
 * 页面栈被 reLaunch 重置后，bare navigateBack 可能直接落回首页，
 * 此方法保证：栈中有上一页则正常返回，否则兜底跳转到 fallbackUrl
 */
export function backOrFallback(fallbackUrl) {
	const pages = getCurrentPages()
	if (pages && pages.length > 1) {
		uni.navigateBack({
			delta: 1
		})
		return
	}
	uni.reLaunch({
		url: fallbackUrl
	})
}
