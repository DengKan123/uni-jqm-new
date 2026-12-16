/** 钱包金额/图标等展示工具 */

export function formatMoney(value) {
	const num = Number(value || 0)
	if (!Number.isFinite(num)) return '0.00'
	const fixed = Math.abs(num).toFixed(2)
	const parts = fixed.split('.')
	const intPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',')
	return (num < 0 ? '-' : '') + intPart + '.' + parts[1]
}

export function formatInteger(value) {
	const num = Number(value || 0)
	if (!Number.isFinite(num)) return '0'
	const rounded = Math.round(Math.abs(num)).toString()
	const intPart = rounded.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
	return (num < 0 ? '-' : '') + intPart
}

export function currentMonth() {
	const d = new Date()
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export function formatMonthLabel(month) {
	if (!month) return ''
	const [y, m] = String(month).split('-')
	return `${y}年${Number(m)}月`
}

export function formatMonthDay(dateStr) {
	if (!dateStr) return ''
	const s = String(dateStr).replace(/-/g, '/')
	const d = new Date(s)
	if (Number.isNaN(d.getTime())) return ''
	return `${d.getMonth() + 1}月${d.getDate()}日`
}

export function formatSettleTime(dateStr) {
	if (!dateStr) return ''
	const s = String(dateStr).replace(/-/g, '/')
	const d = new Date(s)
	if (Number.isNaN(d.getTime())) return ''
	const hh = String(d.getHours()).padStart(2, '0')
	const mm = String(d.getMinutes()).padStart(2, '0')
	return `${d.getMonth() + 1}月${d.getDate()}日 ${hh}:${mm}`
}

export function recordIcon(record) {
	if (!record) return '/static/zb-money/Overlay.png'
	if (record.recordType === 'withdraw') return '/static/zb-money/Background (4).png'
	if (record.recordType === 'income') {
		if (record.status === 'pending') return '/static/zb-money/Background (5).png'
		if (record.bizType === 1) return '/static/zb-money/Overlay (7).png'
		if (record.bizType === 2) return '/static/zb-money/Overlay (5).png'
		return '/static/zb-money/Overlay.png'
	}
	return '/static/zb-money/Overlay.png'
}

export function accountIcon(type) {
	if (type === 'alipay') return '/static/zb-money/Frame (19).png'
	if (type === 'wechat') return '/static/zb-money/Background (7).png'
	return '/static/zb-money/Background (6).png'
}

export function accountTypeLabel(type) {
	if (type === 'alipay') return '支付宝'
	if (type === 'wechat') return '微信零钱'
	if (type === 'bank') return '银行卡'
	return '提现账户'
}

/** 记录状态标签样式：yellow / blue / gray */
export function statusTone(record) {
	if (!record) return 'gray'
	if (record.recordType === 'income') {
		return record.status === 'pending' ? 'gray' : 'yellow'
	}
	if (record.recordType === 'withdraw') {
		if (record.status === 'processing') return 'yellow'
		if (record.status === 'success') return 'blue'
		return 'gray'
	}
	return 'gray'
}
