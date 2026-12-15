export function openGachaCard(card, backUrl = '') {
	if (!card) return
	if (!uni.getStorageSync('token')) {
		uni.redirectTo({ url: '/pages/login/login' })
		return
	}
	if (!card.roleId) {
		uni.showToast({ title: '该卡牌尚未绑定数字人，请在后台卡牌管理中配置', icon: 'none' })
		return
	}
	const cardId = card.id ? '&cardId=' + card.id : ''
	const back = backUrl ? '&back=' + encodeURIComponent(backUrl) : ''
	uni.redirectTo({ url: '/pages/community/ai-profile?id=' + card.roleId + cardId + back })
}
