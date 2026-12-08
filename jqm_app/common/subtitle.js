/**
 * 字幕总线：任何数据源（AI Agent 回调、WebSocket、ZIM、业务轮询）
 * 都可以调用 pushSubtitle 把文本推到数字人页面。
 *
 * payload: { role: 'user' | 'agent', text: string, end?: boolean, start?: boolean, id?: string }
 */
const handlers = new Set()

export function onSubtitle(fn) {
	handlers.add(fn)
	return () => handlers.delete(fn)
}

export function pushSubtitle(payload) {
	if (!payload) return
	const data = typeof payload === 'string' ? { text: payload } : payload
	if (!data.text) return
	handlers.forEach(fn => {
		try {
			fn(data)
		} catch (e) {}
	})
}
