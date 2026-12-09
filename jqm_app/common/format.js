/**
 * 通用格式化工具
 */

/** 4500 -> 4.5k，12800 -> 1.3w，108 -> 108 */
export function formatCount(value) {
	const num = Number(value) || 0
	if (num >= 10000) {
		return (num / 10000).toFixed(1).replace(/\.0$/, '') + 'w'
	}
	if (num >= 1000) {
		return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'k'
	}
	return String(num)
}

/** 秒 -> mm:ss */
export function formatDuration(seconds) {
	const total = Math.max(0, Math.floor(Number(seconds) || 0))
	const minute = Math.floor(total / 60)
	const second = total % 60
	return (minute < 10 ? '0' : '') + minute + ':' + (second < 10 ? '0' : '') + second
}
