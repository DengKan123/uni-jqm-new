<template>
	<view class="page">
		<view class="status-bar"></view>
		<view class="nav">
			<view class="back" @click="goBack">‹</view>
			<text class="title">{{ approved ? '主播中心' : (pending ? '申请状态' : '主播申请入口') }}</text>
			<text v-if="host.applyStatus === 'approved'" class="nav-link" @click="goHost">去开播</text>
		</view>

		<!-- 已通过 -->
		<view v-if="approved" class="result-card">
			<image class="result-icon-img" src="/static/zb-about/status-approved.png" mode="aspectFit" />
			<text class="result-title">主播申请已通过</text>
			<text class="result-sub">{{ host.name }}，欢迎正式加入 Rikalm 主播</text>
			<view class="result-meta">申请单号：{{ host.applyNo || '—' }}</view>
			<view class="primary" @click="goHost">进入开播设置</view>
		</view>

		<!-- 审核中 -->
		<view v-else-if="pending" class="result-card">
			<image class="result-icon-img" src="/static/zb-about/status-pending.png" mode="aspectFit" />
			<text class="result-title">主播入驻申请审核中</text>
			<text class="result-sub">已收到「{{ host.name }}」的主播申请资料，预计 1-3 个工作日内完成审核。</text>
			<view class="result-meta">申请单号：{{ host.applyNo || '—' }}</view>
			<view class="progress">
				<view class="progress-row done"><view class="dot"></view><text>提交入驻资料</text><text class="time">{{ host.submitTime || '' }}</text></view>
				<view class="progress-row current"><view class="dot"></view><text>人工资质与实名核验</text><text class="state">审核中</text></view>
				<view class="progress-row"><view class="dot"></view><text>开通主播连线权限</text></view>
			</view>
			<view class="ghost" @click="goHome">返回首页</view>
		</view>

		<!-- 申请表单 -->
		<block v-else>
			<view class="banner">
				<image class="banner-img-full" src="/static/zb-about/banner.png" mode="widthFix" />
			</view>

			<view class="section">
				<text class="section-title">基本资料</text>
				<view class="row" @click="pickAvatar">
					<text class="row-label">主播头像</text>
					<view class="row-value">
						<image v-if="form.avatar" class="avatar" :src="form.avatar" mode="aspectFill" />
						<text class="hint">{{ form.avatar ? '更换' : '上传' }}</text>
					</view>
				</view>
				<view class="row">
					<text class="row-label">主播昵称</text>
					<input class="input" v-model="form.name" maxlength="16" placeholder="与个人昵称同步" placeholder-class="ph" />
				</view>
				<view class="row column">
					<view class="row-head"><text class="row-label">个人简介</text><text class="count">{{ form.intro.length }}/150</text></view>
					<textarea class="textarea" v-model="form.intro" maxlength="150" placeholder="介绍你的服务及特点" placeholder-class="ph" />
				</view>
			</view>

			<view class="section">
				<view class="row-head"><text class="section-title">擅长领域</text><text class="count">可选 1-6 项</text></view>
				<view class="tag-grid">
					<view v-for="tag in tagOptions" :key="tag" class="tag" :class="{ on: form.tags.includes(tag) }" @click="toggleTag(tag)">
						<image class="tag-ico-img" :src="tagImages[tag]" mode="aspectFit" />
						<text class="tag-name">{{ tag }}</text>
						<image v-if="form.tags.includes(tag)" class="tag-check-img" src="/static/zb-about/check-circle.png" mode="aspectFit" />
					</view>
				</view>
			</view>

			<view class="section">
				<view class="section-title-row"><image class="section-shield" src="/static/zb-about/shield.png" mode="aspectFit" /><text class="section-title">实名认证</text></view>
				<text class="section-sub">根据平台主播入驻规范，需完成本人实名信息核验。</text>
				<view class="field"><text class="label">真实姓名</text><input class="input" v-model="form.realName" placeholder="请填写本人真实姓名" placeholder-class="ph" /></view>
				<view class="field"><text class="label">身份证号</text><input class="input" v-model="form.idCard" maxlength="18" placeholder="请填写18位身份证号" placeholder-class="ph" /></view>
				<view class="upload-row">
					<view class="upload-box" @click="pickId('front')">
						<image v-if="form.idCardFront" class="upload-img" :src="form.idCardFront" mode="aspectFill" />
						<block v-else>
							<image class="upload-icon" src="/static/zb-about/id-front.png" mode="aspectFit" />
							<text class="upload-label">上传人像面</text>
							<text class="upload-sub">身份证正面</text>
						</block>
					</view>
					<view class="upload-box" @click="pickId('back')">
						<image v-if="form.idCardBack" class="upload-img" :src="form.idCardBack" mode="aspectFill" />
						<block v-else>
							<image class="upload-icon" src="/static/zb-about/id-back.png" mode="aspectFit" />
							<text class="upload-label">上传国徽面</text>
							<text class="upload-sub">身份证反面</text>
						</block>
					</view>
				</view>
			</view>

			<view class="section">
				<view class="row-head"><text class="section-title">从业经验</text><text class="count">选填</text></view>
				<view class="years">
					<view v-for="y in yearOptions" :key="y" class="year" :class="{ on: form.experienceYears === y }" @click="form.experienceYears = y">{{ y }}</view>
				</view>
				<textarea class="textarea" v-model="form.experienceDesc" maxlength="300" placeholder="过往案例与服务经历（选填）" placeholder-class="ph" />
			</view>

			<view class="section">
				<view class="row-head"><text class="section-title">资格证明</text><text class="count">选填，最多5张</text></view>
				<text class="section-sub">支持心理咨询师、占星培训证书或过往平台主页截图。</text>
				<view class="qualifications">
					<view v-for="(url, idx) in form.qualifications" :key="url" class="qual-item">
						<image class="qual-img" :src="url" mode="aspectFill" />
						<text class="qual-remove" @click.stop="removeQualification(idx)">×</text>
					</view>
					<view v-if="form.qualifications.length < 5" class="qual-add" @click="pickQualification">
						<image class="qual-add-icon" src="/static/zb-about/upload-qualification.png" mode="aspectFit" />
						<text>添加材料</text>
					</view>
				</view>
			</view>

			<view class="section">
				<text class="section-title">连线设置</text>
				<view class="row">
					<text class="row-label">公开连线</text>
					<switch :checked="form.allowPublic" color="#f5d000" @change="form.allowPublic = $event.detail.value" />
				</view>
				<view class="row">
					<text class="row-label">私人连线</text>
					<switch :checked="form.allowPrivate" color="#f5d000" @change="form.allowPrivate = $event.detail.value" />
				</view>
				<text class="section-sub">公开和私人至少开启一种。</text>
			</view>

			<view class="agreements">
				<view class="agree-row" @click="form.agreementHost = !form.agreementHost">
					<view class="check" :class="{ on: form.agreementHost }">✓</view>
					<text>我已阅读并同意</text><text class="link" @click.stop="openAgreement('host')">《主播入驻协议》</text>
				</view>
				<view class="agree-row" @click="form.agreementService = !form.agreementService">
					<view class="check" :class="{ on: form.agreementService }">✓</view>
					<text>我已阅读并同意</text><text class="link" @click.stop="openAgreement('service')">《直播服务规范》</text>
				</view>
				<view class="agree-row" @click="form.agreementLive = !form.agreementLive">
					<view class="check" :class="{ on: form.agreementLive }">✓</view>
					<text>我已阅读并同意</text><text class="link" @click.stop="openAgreement('live')">《直播规则》</text>
				</view>
			</view>

			<view class="primary submit" @click="submit">提交申请</view>
		</block>
	</view>
</template>

<script>
	import { getMyLiveHost, applyLiveHost } from '@/api/live.js'
	import { uploadCommunityFile } from '@/api/community.js'

	const TAG_OPTIONS = ['智慧卡', '紫微', '星盘', '星座', '生辰', '合盘']
	const TAG_IMAGES = { '智慧卡': '/static/zb-about/service-card.png', '紫微': '/static/zb-about/service-ziwei.png', '星盘': '/static/zb-about/service-astro.png', '星座': '/static/zb-about/service-constellation.png', '生辰': '/static/zb-about/service-birth.png', '合盘': '/static/zb-about/service-synastry.png' }
	const YEARS = ['1年以内', '1-3年', '3-5年', '5年以上']

	export default {
		data() {
			return {
				host: {},
				form: {
					name: '',
					avatar: '',
					intro: '',
					tags: [],
					realName: '',
					idCard: '',
					idCardFront: '',
					idCardBack: '',
					experienceYears: '1-3年',
					experienceDesc: '',
					qualifications: [],
					allowPublic: true,
					allowPrivate: true,
					agreementHost: false,
					agreementService: false,
					agreementLive: false
				},
				tagOptions: TAG_OPTIONS,
				tagImages: TAG_IMAGES,
				yearOptions: YEARS,
				submitting: false
			}
		},
		computed: {
			approved() { return this.host.applyStatus === 'approved' },
			pending() { return this.host.applyStatus === 'pending' }
		},
		onLoad() { this.load() },
		methods: {
			async load() {
				try {
					const host = await getMyLiveHost()
					this.host = host || {}
					if (host) {
						this.form = {
							...this.form,
							name: host.name || '',
							avatar: host.avatar || '',
							intro: host.intro || host.bio || '',
							tags: host.tags || [],
							realName: host.realName || '',
							idCard: host.idCard || '',
							idCardFront: host.idCardFront || '',
							idCardBack: host.idCardBack || '',
							experienceYears: host.experienceYears || '1-3年',
							experienceDesc: host.experienceDesc || '',
							qualifications: host.qualifications || [],
							allowPublic: host.allowPublic !== false,
							allowPrivate: host.allowPrivate !== false,
							agreementHost: !!host.agreementHost,
							agreementService: !!host.agreementService,
							agreementLive: !!host.agreementLive
						}
					}
				} catch (e) {}
			},
			toggleTag(tag) {
				const idx = this.form.tags.indexOf(tag)
				if (idx >= 0) this.form.tags.splice(idx, 1)
				else {
					if (this.form.tags.length >= 6) return uni.showToast({ title: '最多选择6项', icon: 'none' })
					this.form.tags.push(tag)
				}
			},
			async chooseAndUpload(count = 1) {
				const res = await new Promise(resolve => uni.chooseImage({ count, success: resolve, fail: () => resolve(null) }))
				if (!res) return []
				const urls = []
				for (const path of res.tempFilePaths) {
					try {
						const up = await uploadCommunityFile({ filePath: path, type: 'image' })
						if (up && up.url) urls.push(up.url)
					} catch (e) {
						uni.showToast({ title: e.message || '上传失败', icon: 'none' })
					}
				}
				return urls
			},
			async pickAvatar() {
				const urls = await this.chooseAndUpload(1)
				if (urls[0]) this.form.avatar = urls[0]
			},
			async pickId(side) {
				const urls = await this.chooseAndUpload(1)
				if (!urls[0]) return
				if (side === 'front') this.form.idCardFront = urls[0]
				else this.form.idCardBack = urls[0]
			},
			async pickQualification() {
				const urls = await this.chooseAndUpload(1)
				if (urls[0]) this.form.qualifications.push(urls[0])
			},
			removeQualification(idx) { this.form.qualifications.splice(idx, 1) },
			openAgreement(type) {
				uni.navigateTo({ url: '/pages/live/apply-agreement?type=' + type })
			},
			validate() {
				const f = this.form
				if (f.name.trim().length < 2) return '主播昵称至少2个字'
				if (!f.avatar) return '请上传主播头像'
				if (f.intro.trim().length < 10) return '个人简介至少10个字'
				if (!f.tags.length) return '请至少选择1个擅长领域'
				if (f.realName.trim().length < 2) return '请填写真实姓名'
				if (!/^\d{17}[0-9Xx]$/.test(f.idCard.trim())) return '身份证号格式不正确'
				const birth = f.idCard.trim().slice(6, 14)
				const birthDate = new Date(birth.slice(0, 4) + '-' + birth.slice(4, 6) + '-' + birth.slice(6, 8))
				const age = new Date().getFullYear() - birthDate.getFullYear()
				const monthDiff = new Date().getMonth() - birthDate.getMonth()
				if (age < 18 || (age === 18 && monthDiff < 0)) return '未满18周岁不能申请主播'
				if (!f.idCardFront || !f.idCardBack) return '请上传身份证正反面'
				if (!f.experienceYears) return '请选择从业年限'
				if (!f.agreementHost || !f.agreementService || !f.agreementLive) return '请阅读并同意全部协议'
				if (!f.allowPublic && !f.allowPrivate) return '公开和私人连线至少开启一种'
				return ''
			},
			async submit() {
				if (this.submitting) return
				const error = this.validate()
				if (error) return uni.showToast({ title: error, icon: 'none' })
				this.submitting = true
				uni.showLoading({ title: '提交中', mask: true })
				try {
					this.host = await applyLiveHost({
						name: this.form.name.trim(),
						avatar: this.form.avatar,
						role: this.form.tags[0] + '主播',
						tags: this.form.tags.join(','),
						intro: this.form.intro.trim(),
						experienceYears: this.form.experienceYears,
						experienceDesc: this.form.experienceDesc.trim(),
						qualifications: this.form.qualifications,
						realName: this.form.realName.trim(),
						idCard: this.form.idCard.trim(),
						idCardFront: this.form.idCardFront,
						idCardBack: this.form.idCardBack,
						allowPublic: this.form.allowPublic,
						allowPrivate: this.form.allowPrivate,
						agreementHost: true,
						agreementService: true,
						agreementLive: true
					})
					uni.hideLoading()
					uni.showToast({ title: '申请已提交', icon: 'none' })
				} catch (e) {
					uni.hideLoading()
					uni.showToast({ title: e.message || '提交失败', icon: 'none' })
				} finally {
					this.submitting = false
				}
			},
			goHost() { uni.redirectTo({ url: '/pages/live/host' }) },
			goHome() { uni.reLaunch({ url: '/pages/index/index' }) },
			goBack() { uni.navigateBack() }
		}
	}
</script>

<style scoped>
	.page { min-height: 100vh; background: #f4f4f4; padding: 0 28rpx 60rpx; box-sizing: border-box; }
	.status-bar { height: var(--status-bar-height, 0); }
	.nav { height: 92rpx; display: flex; align-items: center; }
	.back { width: 56rpx; font-size: 52rpx; color: #111; }
	.title { flex: 1; text-align: center; font-size: 30rpx; font-weight: 700; color: #111; }
	.nav-link { font-size: 22rpx; color: #111; }
	.banner { margin-top: 18rpx; border-radius: 26rpx; overflow: hidden; background: #0d0d0d; }
	.banner-img-full { display: block; width: 100%; }
	.section { margin-top: 20rpx; padding: 24rpx; border-radius: 24rpx; background: #fff; }
	.section-title { font-size: 26rpx; font-weight: 800; color: #111; }
	.section-sub { display: block; margin-top: 8rpx; font-size: 20rpx; line-height: 30rpx; color: #999; }
	.row { display: flex; align-items: center; justify-content: space-between; min-height: 88rpx; border-bottom: 1rpx solid #f4f4f4; }
	.row.column { display: block; padding: 16rpx 0; }
	.row-head { display: flex; align-items: center; justify-content: space-between; }
	.row-label { font-size: 23rpx; color: #222; }
	.row-value { display: flex; align-items: center; gap: 12rpx; }
	.input { flex: 1; margin-left: 20rpx; text-align: right; font-size: 22rpx; color: #333; }
	.ph { color: #bbb; }
	.hint { font-size: 21rpx; color: #999; }
	.count { font-size: 19rpx; color: #aaa; }
	.avatar { width: 64rpx; height: 64rpx; border-radius: 50%; }
	.textarea { width: 100%; min-height: 150rpx; margin-top: 12rpx; padding: 18rpx; box-sizing: border-box; border-radius: 16rpx; background: #f6f6f6; font-size: 22rpx; color: #333; }
	.tag-grid { display: flex; flex-wrap: wrap; gap: 14rpx; margin-top: 18rpx; }
	.tag { position: relative; width: 31%; height: 120rpx; border-radius: 18rpx; border: 2rpx solid #eee; display: flex; flex-direction: column; align-items: center; justify-content: center; }
	.tag.on { border-color: #f5d000; background: #fffbea; }
	.tag-ico-img { width: 54rpx; height: 54rpx; }
	.tag-name { margin-top: 8rpx; font-size: 20rpx; color: #333; }
	.tag-check-img { position: absolute; right: 8rpx; top: 6rpx; width: 30rpx; height: 30rpx; }
	.field { margin-top: 16rpx; }
	.label { display: block; font-size: 21rpx; color: #888; }
	.field .input { margin: 8rpx 0 0; height: 78rpx; background: #f6f6f6; border-radius: 14rpx; padding: 0 18rpx; text-align: left; }
	.upload-row { display: flex; gap: 16rpx; margin-top: 16rpx; }
	.upload-box { flex: 1; height: 180rpx; border: 2rpx dashed #ccc; border-radius: 16rpx; display: flex; flex-direction: column; align-items: center; justify-content: center; overflow: hidden; }
	.upload-img { width: 100%; height: 100%; }
	.upload-icon { width: 44rpx; height: 44rpx; }
	.upload-label { margin-top: 10rpx; font-size: 20rpx; color: #333; }
	.upload-sub { margin-top: 4rpx; font-size: 17rpx; color: #aaa; }
	.years { display: flex; gap: 12rpx; margin-top: 14rpx; }
	.year { flex: 1; height: 70rpx; line-height: 70rpx; text-align: center; border-radius: 14rpx; background: #f6f6f6; font-size: 20rpx; color: #333; }
	.year.on { background: #f5d000; font-weight: 700; }
	.qualifications { display: flex; flex-wrap: wrap; gap: 14rpx; margin-top: 14rpx; }
	.qual-item { position: relative; width: 150rpx; height: 150rpx; border-radius: 14rpx; overflow: hidden; }
	.qual-img { width: 100%; height: 100%; }
	.qual-remove { position: absolute; right: 4rpx; top: 4rpx; width: 32rpx; height: 32rpx; line-height: 32rpx; text-align: center; border-radius: 50%; background: rgba(0,0,0,.65); color: #fff; }
	.qual-add { width: 150rpx; height: 150rpx; border: 2rpx dashed #ccc; border-radius: 14rpx; display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: 34rpx; color: #bbb; }
	.qual-add-icon { width: 44rpx; height: 44rpx; }
	.qual-add text { font-size: 18rpx; margin-top: 8rpx; }
	.agreements { margin-top: 26rpx; }
	.agree-row { display: flex; align-items: center; flex-wrap: wrap; margin-bottom: 14rpx; font-size: 20rpx; color: #555; }
	.check { width: 30rpx; height: 30rpx; margin-right: 10rpx; border: 2rpx solid #bbb; border-radius: 50%; text-align: center; line-height: 30rpx; color: transparent; }
	.check.on { border-color: transparent; background: transparent; }
	.check-icon { width: 100%; height: 100%; display: block; }
	.link { color: #111; text-decoration: underline; }
	.primary { margin-top: 24rpx; height: 92rpx; line-height: 92rpx; border-radius: 999rpx; background: #111; color: #fff; text-align: center; font-size: 25rpx; font-weight: 700; }
	.submit { margin-top: 30rpx; }
	.result-card { margin-top: 40rpx; background: #fff; border-radius: 26rpx; padding: 40rpx 28rpx; display: flex; flex-direction: column; align-items: center; }
	.result-icon-img { width: 110rpx; height: 110rpx; }
	.section-title-row { display: flex; align-items: center; }
	.section-shield { width: 34rpx; height: 34rpx; margin-right: 8rpx; }
	.result-title { margin-top: 20rpx; font-size: 29rpx; font-weight: 700; color: #111; }
	.result-sub { margin-top: 10rpx; font-size: 21rpx; line-height: 34rpx; color: #888; text-align: center; }
	.result-meta { margin: 18rpx 0; padding: 10rpx 18rpx; border-radius: 999rpx; background: #f5f5f5; font-size: 19rpx; color: #999; }
	.ghost { width: 100%; height: 82rpx; line-height: 82rpx; margin-top: 20rpx; border-radius: 999rpx; background: #f4f4f4; text-align: center; font-size: 22rpx; color: #555; }
	.progress { width: 100%; margin-top: 18rpx; padding-top: 18rpx; border-top: 1rpx solid #f2f2f2; }
	.progress-row { display: flex; align-items: center; height: 70rpx; font-size: 21rpx; color: #888; }
	.progress-row .dot { width: 14rpx; height: 14rpx; border-radius: 50%; background: #ddd; margin-right: 12rpx; }
	.progress-row.done .dot { background: #27ae60; }
	.progress-row.current .dot { background: #f5d000; }
	.progress-row .time, .progress-row .state { margin-left: auto; font-size: 18rpx; color: #aaa; }
</style>
