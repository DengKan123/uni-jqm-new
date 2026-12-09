/**
 * 接口域名配置(全局唯一配置点)
 *
 * 通过 process.env.NODE_ENV 区分环境，uni-app 编译时自动注入：
 * - 开发运行(运行到浏览器/模拟器/自定义基座调试) => development
 * - 发行打包(发行云打包/正式包)                 => production
 *
 * App 真机调试请把 development 值改为电脑局域网 IP(如 http://192.168.1.222:6600)
 */
const BASE_URL_MAP = {
	development: 'http://47.109.188.152:6600',
	production: 'http://47.109.188.152:6600'
}

export const BASE_URL = BASE_URL_MAP[process.env.NODE_ENV] || BASE_URL_MAP.development
