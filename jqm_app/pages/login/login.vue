<template>
	<view class="page">
		<view class="status-bar"></view>

		<!-- 品牌区 -->
		<view class="brand">
			<image class="logo" src="/static/logo.png" mode="aspectFit" />
			<text class="slogan">专属心灵栖息地</text>
		</view>

		<!-- 黑色面板 -->
		<view class="panel">
			<image class="panel-bg" src="/pages/login/img.png" mode="scaleToFill" />
			<!-- ========== 1. 检测 SIM ========== -->
			<view v-if="step === 'detect'" class="detect">
				<view class="spinner"></view>
				<text class="detect-txt">正在检测本机号码</text>
				<text class="detect-sub">读取 SIM 卡运营商信息…</text>
			</view>

			<!-- ========== 2. 本机号码一键登录 ========== -->
			<view v-else-if="step === 'onekey'" class="body">
				<view class="main">
					<text class="phone">{{ maskedPhone || '正在识别本机号码…' }}</text>
					<button class="btn btn-white" @click="oneKeyLogin">本机号码一键登录</button>
					<text class="link" @click="goSms">其他号码</text>
				</view>

				<view class="socials">
					<view v-for="s in socials" :key="s.key" class="social" hover-class="social-hover"
						@click="thirdLogin(s.key)">
						<image class="s-ico" :src="s.src" mode="aspectFit" />
					</view>
				</view>

				<view class="agree" @click="agreed = !agreed">
					<view class="radio" :class="{ on: agreed }"></view>
					<text class="agree-txt">
						我已经阅读<text class="em">《用户协议》</text>与<text class="em">《隐私政策》</text>
					</text>
				</view>
			</view>

			<!-- ========== 3. 验证码登录 ========== -->
			<view v-else-if="step === 'sms'" class="body">
				<view class="main">
					<view class="field">
						<text class="prefix">+86</text>
						<view class="split"></view>
						<input class="ipt" v-model="form.smsPhone" type="number" maxlength="11" placeholder="请输入手机号"
							placeholder-class="ph" />
					</view>
					<view class="field">
						<input class="ipt" v-model="form.smsCode" type="number" maxlength="6" placeholder="请输入验证码"
							placeholder-class="ph" />
						<view class="split"></view>
						<text class="code-btn" :class="{ disabled: smsLeft > 0 }" @click="sendSms">
							{{ smsLeft > 0 ? smsLeft + 's 后重发' : '获取验证码' }}
						</text>
					</view>
					<button class="btn btn-yellow" @click="smsLogin">立即登录</button>
					<text class="link" @click="step = 'onekey'">本机号码一键登录</text>
				</view>

				<view class="socials">
					<view v-for="s in socials" :key="s.key" class="social" hover-class="social-hover"
						@click="thirdLogin(s.key)">
						<image class="s-ico" :src="s.src" mode="aspectFit" />
					</view>
				</view>

				<view class="agree" @click="agreed = !agreed">
					<view class="radio" :class="{ on: agreed }"></view>
					<text class="agree-txt">
						我已经阅读<text class="em">《用户协议》</text>与<text class="em">《隐私政策》</text>
					</text>
				</view>
			</view>

			<!-- ========== 4. 三方登录后：一键绑定 ========== -->
			<view v-else-if="step === 'bindOne'" class="body">
				<view class="main">
					<text class="title">绑定手机号</text>
					<text class="phone small">{{ maskedPhone }}</text>
					<text class="carrier">{{ carrier || '中国移动/中国电信/中国联通' }}提供认证服务</text>
					<button class="btn btn-yellow" @click="bindByOneKey">一键绑定</button>
					<text class="link sub" @click="step = 'bindOther'">绑定其他手机号</text>
				</view>

				<view class="agree" @click="agreed = !agreed">
					<view class="radio" :class="{ on: agreed }"></view>
					<text class="agree-txt">
						我已经阅读<text class="em">《用户协议》</text>与<text class="em">《隐私政策》</text>
					</text>
				</view>
			</view>

			<!-- ========== 5. 三方登录后：绑定其他号码 ========== -->
			<view v-else class="body">
				<view class="main">
					<view class="title-row">
						<view class="back" @click="step = 'bindOne'">
							<text class="back-ico">‹</text>
						</view>
						<text class="title">绑定手机号</text>
					</view>
					<view class="field gap">
						<text class="prefix">+86</text>
						<view class="split"></view>
						<input class="ipt" v-model="form.bindPhone" type="number" maxlength="11" placeholder="请输入手机号"
							placeholder-class="ph" />
					</view>
					<view class="field">
						<input class="ipt" v-model="form.bindCode" type="number" maxlength="6" placeholder="请输入验证码"
							placeholder-class="ph" />
						<view class="split"></view>
						<text class="code-btn" :class="{ disabled: bindLeft > 0 }" @click="sendBindSms">
							{{ bindLeft > 0 ? bindLeft + 's 后重发' : '获取验证码' }}
						</text>
					</view>
					<button class="btn btn-yellow" @click="bindBySms">立即绑定</button>
				</view>

				<view class="agree" @click="agreed = !agreed">
					<view class="radio" :class="{ on: agreed }"></view>
					<text class="agree-txt">
						我已经阅读<text class="em">《用户协议》</text>与<text class="em">《隐私政策》</text>
					</text>
				</view>
			</view>
		</view>

		<!-- 登录中 -->
		<view v-if="loading" class="loading">
			<view class="spinner"></view>
			<text class="loading-txt">{{ loadingText }}</text>
		</view>
	</view>
</template>

<script>
	/* =========================================================
	 * 一、SIM 检测（App 端真实能力，H5 自动降级）
	 * =======================================================*/
	function plusReady() {
		// #ifdef APP-PLUS
		return new Promise((resolve) => {
			if (window.plus) resolve()
			else document.addEventListener('plusready', () => resolve(), false)
		})
		// #endif
		// #ifndef APP-PLUS
		return Promise.resolve()
		// #endif
	}

	function detectSim() {
		return new Promise(async (resolve) => {
			// #ifdef APP-ANDROID
			try {
				await plusReady()
				const main = plus.android.runtimeMainActivity()
				const Context = plus.android.importClass('android.content.Context')
				const tm = main.getSystemService(Context.TELEPHONY_SERVICE)
				plus.android.importClass(tm)
				const hasSim = tm.getSimState() === 5 // SIM_STATE_READY
				let phone = ''
				let carrier = ''
				if (hasSim) {
					try {
						phone = tm.getLine1Number() || ''
					} catch (e) {
						phone = ''
					}
					try {
						carrier = tm.getSimOperatorName() || ''
					} catch (e) {
						carrier = ''
					}
				}
				resolve({
					hasSim,
					phone: normalizePhone(phone),
					carrier
				})
				return
			} catch (e) {
				resolve({
					hasSim: false,
					phone: '',
					carrier: ''
				})
				return
			}
			// #endif

			// #ifdef APP-IOS
			uni.getNetworkType({
				success: (r) =>
					resolve({
						hasSim: r.networkType === '4g' || r.networkType === '5g',
						phone: '',
						carrier: ''
					}),
				fail: () => resolve({
					hasSim: false,
					phone: '',
					carrier: ''
				})
			})
			return
			// #endif

			// H5 / 小程序：浏览器拿不到 SIM
			resolve({
				hasSim: false,
				phone: '',
				carrier: ''
			})
		})
	}

	function normalizePhone(num) {
		if (!num) return ''
		let p = String(num).replace(/[\s-]/g, '')
		if (p.indexOf('+86') === 0) p = p.slice(3)
		if (p.indexOf('86') === 0 && p.length === 13) p = p.slice(2)
		return p
	}

	const maskPhone = (p) => (String(p).length === 11 ? p.slice(0, 3) + '****' + p.slice(7) : p)
	const isPhone = (v) => /^1[3-9]\d{9}$/.test(String(v || '').trim())
	const isSmsCode = (v) => /^\d{4,6}$/.test(String(v || '').trim())
	const toast = (title) => uni.showToast({
		title,
		icon: 'none',
		duration: 1800
	})

	/* =========================================================
	 * 二、接口
	 * =======================================================*/
	import {
		useUserStore
	} from '../../store/user.js'
	import {
		request
	} from '@/utils/request.js'
	import {
		checkGuard
	} from '@/common/minor-mode.js'

	const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

	const api = {
		/** 运营商预取号：返回掩码号 + 临时 token */
		async preFetchNumber() {
			await sleep(700)
			return {
				token: 'prefetch_token',
				number: '176****4349',
				carrier: '中国移动'
			}
			// return uni.request({ url: '/auth/onekey/prefetch', method: 'POST' }).then(r => r.data.data)
		},
		/** 一键登录 */
		async loginByOneKey(prefetchToken) {
			await sleep(900)
			return {
				token: 'biz_token',
				phone: '17634564349'
			}
		},
		/** 发送短信验证码 */
		async sendSmsCode(phone) {
			return request({
				url: '/user/user_account/captcha',
				data: {
					phoneNumber: phone
				}
			})
		},
		/** 验证码登录 */
		async loginBySms(phone, code) {
			const data = await request({
				url: '/user/user_account/login',
				data: {
					authorizationMethod: 'SMS',
					roleWay: 'USER',
					phoneNumber: phone,
					captcha: code
				}
			})
			const currentUser = data && data.currentUser
			if (!currentUser || !currentUser.token) throw new Error('登录失败：未获取到token')
			return currentUser
		},
		/** 第三方登录 */
		async thirdPartyLogin(platform, code) {
			await sleep(600)
			return {
				needBind: true,
				tempToken: 'temp_token_' + platform
			}
		},
		/** 绑定手机号 */
		async bindPhone(payload) {
			await sleep(900)
			return {
				token: 'biz_token',
				phone: payload.phone || '17634564349'
			}
		}
	}

	/* =========================================================
	 * 三、页面
	 * =======================================================*/
	const SVG_BELL =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#ffffff' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'><path d='M18 9a6 6 0 1 0-12 0c0 5-2 6-2 6h16s-2-1-2-6'/><path d='M10.3 19a2 2 0 0 0 3.4 0'/></svg>"
	const SVG_SYNC =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#ffffff' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'><path d='M18.5 9.5a6.5 6.5 0 0 0-12.4-1.9'/><path d='M5.5 14.5a6.5 6.5 0 0 0 12.4 1.9'/><path d='M18.6 4.4v3.4h-3.4M5.4 19.6v-3.4h3.4'/></svg>"
	const SVG_APPLE =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='#ffffff'><path d='M16.3 12.7c0-2.2 1.8-3.3 1.9-3.4-1-1.5-2.6-1.7-3.2-1.7-1.4-.1-2.6.8-3.3.8-.7 0-1.7-.8-2.8-.8-1.4 0-2.8.8-3.5 2.1-1.5 2.6-.4 6.5 1.1 8.6.7 1 1.6 2.2 2.7 2.1 1.1 0 1.5-.7 2.8-.7 1.3 0 1.7.7 2.8.7 1.2 0 1.9-1 2.6-2.1.8-1.2 1.2-2.4 1.2-2.5-.1 0-2.3-.9-2.3-3.1zM14.4 6.3c.6-.7 1-1.7.9-2.7-.9 0-2 .6-2.6 1.3-.6.6-1 1.6-.9 2.6 1 .1 2-.5 2.6-1.2z'/></svg>"
	const toSrc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

	export default {
		data() {
			return {
				step: 'detect',
				agreed: true,
				maskedPhone: '',
				phoneRaw: '',
				carrier: '',
				prefetchToken: '',
				platform: '',
				tempToken: '',
				loading: false,
				loadingText: '',
				smsLeft: 0,
				bindLeft: 0,
				// 验证码请求在途标记(按钮幂等，防止连点重复发送)
				sendingSms: false,
				sendingBind: false,
				form: {
					smsPhone: '',
					smsCode: '',
					bindPhone: '',
					bindCode: ''
				},
				socials: [{
						key: 'weixin',
						src: toSrc(SVG_BELL)
					},
					{
						key: 'qq',
						src: toSrc(SVG_SYNC)
					},
					{
						key: 'apple',
						src: toSrc(SVG_APPLE)
					}
				]
			}
		},
		onLoad() {
			this.runDetect()
		},
		onUnload() {
			clearInterval(this.t1)
			clearInterval(this.t2)
		},
		methods: {
			async runDetect() {
				this.step = 'detect'
				const res = await detectSim()
				this.carrier = res.carrier || ''
				this.phoneRaw = res.phone || ''

				if (!res.hasSim) {
					this.step = 'sms'
					return
				}
				try {
					const pre = await api.preFetchNumber()
					this.prefetchToken = pre.token
					this.maskedPhone = pre.number || maskPhone(res.phone)
					if (pre.carrier) this.carrier = pre.carrier
				} catch (e) {
					this.maskedPhone = maskPhone(res.phone)
				}
				this.step = 'onekey'
			},

			/* ------- 一键登录 ------- */
			async oneKeyLogin() {
				if (!this.checkAgree()) return
				if (!this.prefetchToken) {
					toast('本机号码获取失败，请用验证码登录')
					this.step = 'sms'
					return
				}
				this.showLoading('正在获取本机号码…')
				try {
					const res = await api.loginByOneKey(this.prefetchToken)
					this.finish(res)
				} catch (e) {
					this.hideLoading()
					this.step = 'sms'
					this.form.smsPhone = this.phoneRaw
				}
			},

			/* ------- 验证码 ------- */
			goSms() {
				this.step = 'sms'
				if (this.phoneRaw) this.form.smsPhone = this.phoneRaw
			},
			async sendSms() {
				if (this.smsLeft > 0 || this.sendingSms) return
				if (!isPhone(this.form.smsPhone)) return toast('请输入正确的手机号')
				this.sendingSms = true
				try {
					await api.sendSmsCode(this.form.smsPhone)
					toast('验证码已发送')
					this.startCountdown('sms')
				} catch (e) {
					// 已由 request 封装提示
				} finally {
					this.sendingSms = false
				}
			},
			async smsLogin() {
				if (!this.checkAgree()) return
				if (!isPhone(this.form.smsPhone)) return toast('请输入正确的手机号')
				if (!isSmsCode(this.form.smsCode)) return toast('请输入验证码')
				this.showLoading('正在登录…')
				try {
					const res = await api.loginBySms(this.form.smsPhone, this.form.smsCode)
					this.finish(res)
				} catch (e) {
					this.hideLoading()
				}
			},

			/* ------- 第三方登录 ------- */
			async thirdLogin(platform) {
				if (!this.checkAgree()) return
				const name = {
					weixin: '微信',
					qq: 'QQ',
					apple: 'Apple'
				} [platform] || '第三方'
				this.showLoading('正在跳转' + name + '授权…')
				try {
					const code = await this.getAuthCode(platform)
					const res = await api.thirdPartyLogin(platform, code)
					this.platform = platform
					this.tempToken = res.tempToken || ''
					if (!res.needBind) {
						this.finish(res)
						return
					}
					this.hideLoading()
					if (!this.maskedPhone && this.phoneRaw) this.maskedPhone = maskPhone(this.phoneRaw)
					this.step = 'bindOne'
				} catch (e) {
					this.hideLoading()
				}
			},
			getAuthCode(platform) {
				return new Promise((resolve) => {
					// #ifdef MP-WEIXIN
					if (platform === 'weixin') {
						uni.login({
							provider: 'weixin',
							success: (r) => resolve(r.code || ''),
							fail: () => resolve('')
						})
						return
					}
					// #endif
					// #ifdef APP-PLUS
					if (platform === 'weixin' || platform === 'qq' || platform === 'apple') {
						uni.login({
							provider: platform,
							success: (r) => {
								const ar = r.authResult || {}
								resolve(ar.access_token || ar.openid || r.code || '')
							},
							fail: () => resolve('')
						})
						return
					}
					// #endif
					resolve('mock_code_' + platform)
				})
			},

			/* ------- 绑定手机号 ------- */
			async bindByOneKey() {
				if (!this.checkAgree()) return
				this.showLoading('正在验证本机号码…')
				try {
					const res = await api.bindPhone({
						platform: this.platform,
						tempToken: this.tempToken,
						prefetchToken: this.prefetchToken,
						phone: this.phoneRaw
					})
					this.finish(res)
				} catch (e) {
					this.hideLoading()
				}
			},
			async sendBindSms() {
				if (this.bindLeft > 0 || this.sendingBind) return
				if (!isPhone(this.form.bindPhone)) return toast('请输入正确的手机号')
				this.sendingBind = true
				try {
					await api.sendSmsCode(this.form.bindPhone)
					toast('验证码已发送')
					this.startCountdown('bind')
				} catch (e) {
					// 已由 request 封装提示
				} finally {
					this.sendingBind = false
				}
			},
			async bindBySms() {
				if (!this.checkAgree()) return
				if (!isPhone(this.form.bindPhone)) return toast('请输入正确的手机号')
				if (!isSmsCode(this.form.bindCode)) return toast('请输入验证码')
				this.showLoading('正在绑定…')
				try {
					const res = await api.bindPhone({
						platform: this.platform,
						tempToken: this.tempToken,
						phone: this.form.bindPhone,
						code: this.form.bindCode
					})
					this.finish(res)
				} catch (e) {
					this.hideLoading()
				}
			},

			/* ------- 公共 ------- */
			checkAgree() {
				if (!this.agreed) {
					toast('请先阅读并同意用户协议与隐私政策')
					return false
				}
				return true
			},
			showLoading(text) {
				this.loadingText = text
				this.loading = true
			},
			hideLoading() {
				this.loading = false
			},
			startCountdown(type) {
				const key = type === 'sms' ? 'smsLeft' : 'bindLeft'
				const timer = type === 'sms' ? 't1' : 't2'
				this[key] = 60
				clearInterval(this[timer])
				this[timer] = setInterval(() => {
					this[key]--
					if (this[key] <= 0) {
						clearInterval(this[timer])
						this[key] = 0
					}
				}, 1000)
			},
			finish(res) {
				const userStore = useUserStore()
				userStore.setUser(res)
				this.loadingText = '正在安全登录…'
				this.loading = true
				// 拉取未成年人保护模式状态(维护心跳/超时，登录不再强制实名)
				checkGuard().finally(() => {
					this.loading = false
					// 新注册用户：自动引导进入实名页(可跳过，跳过后进入首页)
					if (res && res.newRegistered) {
						uni.reLaunch({
							url: '/pages/my/real-name?from=register'
						})
						return
					}
					// 从当前底部 tab 进入登录的，成功后回到该 tab
					const tabTarget = getApp().globalData.lastTabUrl || '/pages/index/index'
					const target = getApp().globalData.activeTab === 4 ? '/pages/my/my' : tabTarget
					uni.reLaunch({
						url: target
					})
				})
			}
		}
	}
</script>

<!-- 仅作用于本页（page 选择器不能写在 scoped 里） -->
<style>
	page {
		background-color: #ffffff;
	}
</style>

<style scoped>
	.page {
		position: relative;
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		background-color: #ffffff;
		color: #0b0b0c;
		font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue',
			'Microsoft YaHei', sans-serif;
		overflow: hidden;
	}

	.btn::after {
		border: none;
	}

	.status-bar {
		height: var(--status-bar-height);
		background-color: #ffffff;
		flex-shrink: 0;
	}

	/* 白色拱形 */
	.brand {
		flex-shrink: 0;
		background-color: #ffffff;
		text-align: center;
		padding: 70rpx 0 120rpx;
		border-radius: 0 0 50% 50% / 0 0 50rpx 50rpx;
		z-index: 0;
	}

	.logo {
		display: block;
		width: 220rpx;
		height: 88rpx;
		margin: 0 auto;
	}

	.slogan {
		display: block;
		margin-top: 20rpx;
		font-size: 24rpx;
		letter-spacing: 8rpx;
		text-indent: 8rpx;
		color: #111111;
	}

	/* 黑色面板 */
	.panel {
		position: relative;
		z-index: 1;
		flex: 1;
		margin-top: -50rpx;
		padding: 134rpx 58rpx 56rpx;
		display: flex;
		flex-direction: column;
	}

	.panel-bg {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
	}

	.body {
		position: relative;
		z-index: 1;
		flex: 1;
		display: flex;
		flex-direction: column;
		min-height: 0;
	}

	.main {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding-top: 64rpx;
	}

	/* 检测中 */
	.detect {
		position: relative;
		z-index: 1;
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding-bottom: 120rpx;
	}

	.spinner {
		width: 52rpx;
		height: 52rpx;
		border-radius: 50%;
		border: 4rpx solid rgba(255, 255, 255, 0.16);
		border-top-color: #f7c948;
		animation: spin 0.8s linear infinite;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	.detect-txt {
		margin-top: 36rpx;
		font-size: 26rpx;
		color: rgba(255, 255, 255, 0.72);
		letter-spacing: 2rpx;
	}

	.detect-sub {
		margin-top: 14rpx;
		font-size: 22rpx;
		color: #5e5e64;
	}

	/* 文字 */
	.phone {
		font-size: 30rpx;
		font-weight: 500;
		color: #ffffff;
		letter-spacing: 2rpx;
	}

	.phone.small {
		margin-top: 40rpx;
	}

	.carrier {
		margin-top: 14rpx;
		font-size: 19rpx;
		color: #6e6e74;
	}

	.title {
		font-size: 34rpx;
		font-weight: 600;
		color: #ffffff;
		letter-spacing: 2rpx;
	}

	.title-row {
		position: relative;
		width: 100%;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.back {
		position: absolute;
		left: -12rpx;
		top: 0;
		width: 64rpx;
		height: 48rpx;
		display: flex;
		align-items: center;
	}

	.back-ico {
		font-size: 40rpx;
		line-height: 1;
		color: rgba(255, 255, 255, 0.7);
	}

	/* 按钮 */
	.btn {
		width: 100%;
		height: 96rpx;
		line-height: 96rpx;
		box-sizing: border-box;
		margin: 44rpx 0 0;
		padding: 0;
		border: none;
		border-radius: 999rpx;
		font-size: 30rpx;
		font-weight: 400;
		letter-spacing: 1rpx;
	}

	.btn::after {
		border: none;
	}

	.btn-white {
		background-color: #ffffff;
		color: #0b0b0c;
	}

	.btn-yellow {
		background-color: #f7c948;
		color: #0b0b0c;
	}

	.link {
		margin-top: 34rpx;
		padding: 12rpx 20rpx;
		font-size: 26rpx;
		color: rgba(255, 255, 255, 0.82);
		letter-spacing: 1rpx;
	}

	.link.sub {
		font-size: 24rpx;
		color: rgba(255, 255, 255, 0.6);
	}

	/* 输入框 */
	.field {
		width: 100%;
		height: 96rpx;
		line-height: 96rpx;
		box-sizing: border-box;
		display: flex;
		flex-direction: row;
		align-items: center;
		background-color: #ffffff;
		border-radius: 999rpx;
		padding: 0 40rpx;
		margin-top: 24rpx;
	}

	.field.gap {
		margin-top: 50rpx;
	}

	.field:first-child {
		margin-top: 0;
	}

	.prefix {
		margin-right: 20rpx;
		font-size: 28rpx;
		font-weight: 400;
		color: #0b0b0c;
	}

	.split {
		width: 1rpx;
		height: 28rpx;
		margin-right: 20rpx;
		background-color: #8a8a8f;
	}

	.ipt {
		flex: 1;
		height: 96rpx;
		line-height: 96rpx;
		font-size: 28rpx;
		font-weight: 400;
		color: #0b0b0c;
		background-color: transparent;
	}

	.ph {
		font-size: 24rpx;
		font-weight: 400;
		color: #ababb0;
	}

	.code-btn {
		font-size: 26rpx;
		font-weight: 400;
		color: #0b0b0c;
		white-space: nowrap;
	}

	.code-btn.disabled {
		color: #b4b4b9;
	}

	/* 第三方 */
	.socials {
		display: flex;
		flex-direction: row;
		justify-content: center;
		align-items: center;
		padding-bottom: 56rpx;
	}

	.social {
		width: 88rpx;
		height: 88rpx;
		margin: 0 23rpx;
		border-radius: 50%;
		background-color: #1b1b1d;
		border: 1rpx solid rgba(255, 255, 255, 0.07);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.social-hover {
		background-color: #232326;
	}

	.s-ico {
		width: 40rpx;
		height: 40rpx;
	}

	/* 协议 */
	.agree {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: center;
		padding: 8rpx 0;
	}

	.radio {
		position: relative;
		width: 26rpx;
		height: 26rpx;
		margin-right: 14rpx;
		border-radius: 50%;
		border: 1rpx solid #4b4b50;
	}

	.radio.on {
		background-color: #ffffff;
		border-color: #ffffff;
	}

	.radio.on::after {
		content: '';
		position: absolute;
		left: 7rpx;
		top: 7rpx;
		width: 10rpx;
		height: 10rpx;
		border-radius: 50%;
		background-color: #0a0a0b;
	}

	.agree-txt {
		font-size: 21rpx;
		line-height: 1.5;
		color: #6f6f75;
	}

	.em {
		color: #b9b9be;
		text-decoration: underline;
	}

	/* 遮罩 */
	.loading {
		position: fixed;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		z-index: 99;
		background-color: rgba(8, 8, 9, 0.78);
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
	}

	.loading-txt {
		margin-top: 32rpx;
		font-size: 26rpx;
		letter-spacing: 1rpx;
		color: rgba(255, 255, 255, 0.86);
	}
</style>
