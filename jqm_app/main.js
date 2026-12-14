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
// 仍保留 navigateBack 用于返回，栈为空时回到首页，避免返回失效。
const rawNavigateTo = uni.navigateTo
uni.navigateTo = function(options = {}) {
	const task = uni.redirectTo(options)
	if (task && typeof task.catch === 'function') task.catch(() => {})
	return task
}

const rawNavigateBack = uni.navigateBack
uni.navigateBack = function(options = {}) {
	const stack = typeof getCurrentPages === 'function' ? getCurrentPages() : []
	if (stack && stack.length > 1) return rawNavigateBack(options)
	return uni.reLaunch({ url: '/pages/index/index' })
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
