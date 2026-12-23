import App from './App'

// H5 / UTS 运行时兼容：zego-zim-uts 的 Web 版在断线事件里会调用 JSON.parseObject，
// 但 H5 原生 JSON 没有该方法，这里补一个最小实现，避免断线时抛 TypeError。
if (typeof JSON !== 'undefined' && typeof JSON.parseObject !== 'function') {
	JSON.parseObject = function(value) {
		if (typeof value !== 'string') return value
		try {
			return JSON.parse(value)
		} catch (e) {
			return null
		}
	}
}

// 默认页面跳转关闭当前页面，避免页面栈持续堆积。
// 记录当前底部 tab，栈为空时返回该 tab。
const TAB_ROUTES = [
	'/pages/index/index',
	'/pages/community/community',
	'/pages/live/live',
	'/pages/mall/mall',
	'/pages/my/my'
]

const rawRedirectTo = uni.redirectTo
const rawNavigateBack = uni.navigateBack
const rawReLaunch = uni.reLaunch

function currentPageUrl() {
	const stack = typeof getCurrentPages === 'function' ? getCurrentPages() : []
	const page = stack && stack.length ? stack[stack.length - 1] : null
	if (!page || !page.route) return ''
	const options = page.options || (page.$page && page.$page.options) || {}
	const query = Object.keys(options)
		.filter(key => options[key] !== undefined && options[key] !== null && options[key] !== '')
		.map(key => key + '=' + encodeURIComponent(options[key]))
		.join('&')
	return '/' + page.route + (query ? '?' + query : '')
}

function rememberTabOrigin(options = {}) {
	const fromUrl = currentPageUrl()
	if (!fromUrl) return
	const fromRoute = fromUrl.split('?')[0]
	if (!TAB_ROUTES.includes(fromRoute)) return
	const app = getApp()
	if (!app || !app.globalData) return
	app.globalData.lastTabUrl = fromUrl
	const toRoute = String(options.url || '').split('?')[0]
	if (fromRoute !== '/pages/live/live' && toRoute === '/pages/live/live') {
		app.globalData.liveReturnUrl = fromUrl
	}
}

uni.redirectTo = function(options = {}) {
	rememberTabOrigin(options)
	const app = getApp()
	if (app && app.globalData) {
		// 记录跳转来源页，供 navigateBack 兜底「回到真正的上一页」
		app.globalData.lastNavFromUrl = currentPageUrl() || null
	}
	const task = rawRedirectTo(options)
	if (task && typeof task.catch === 'function') {
		// 跳转失败不能静默吞掉（表现为点击无反应难排查），至少在控制台留下原因
		task.catch(err => console.error('页面跳转失败:', options.url, err))
	}
	return task
}

uni.navigateTo = function(options = {}) {
	return uni.redirectTo(options)
}

uni.reLaunch = function(options = {}) {
	const app = getApp()
	if (app && app.globalData) {
		// reLaunch 会重置页面栈，清空来源记录，避免兜底回到已不存在的旧页面
		app.globalData.lastNavFromUrl = null
	}
	const task = rawReLaunch(options)
	if (task && typeof task.catch === 'function') {
		task.catch(err => console.error('页面跳转失败:', options.url, err))
	}
	return task
}

uni.navigateBack = function(options = {}) {
	const stack = typeof getCurrentPages === 'function' ? getCurrentPages() : []
	if (stack && stack.length > 1) return rawNavigateBack(options)
	const app = getApp()
	const data = (app && app.globalData) || {}
	const current = stack && stack.length ? '/' + stack[stack.length - 1].route : ''
	// 优先回跳转来源页（真正的上一页），无记录时回最近停留的 tab
	let target = data.lastNavFromUrl || data.lastTabUrl || '/pages/index/index'
	if (current === '/pages/live/live') {
		target = data.liveReturnUrl || '/pages/index/index'
	}
	return uni.reLaunch({ url: target })
}

// #ifndef VUE3
import Vue from 'vue'
import './uni.promisify.adaptor'
Vue.config.productionTip = false
App.mpType = 'app'
const app = new Vue({
	...App
})
app.$mount()
// #endif

// #ifdef VUE3
import * as Pinia from 'pinia'
import {
	createSSRApp
} from 'vue'
export function createApp() {
	const app = createSSRApp(App)
	app.use(Pinia.createPinia())
	return {
		app,
		Pinia
	}
}
// #endif
