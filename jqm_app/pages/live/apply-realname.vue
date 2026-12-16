<template>
	<view class="page">
		<view class="status-bar"></view>
		<view class="nav"><view class="back" @click="goBack">‹</view><text class="title">实名认证</text><view class="space"></view></view>
		<view class="intro">
			<image class="intro-icon" src="/static/zb-about/shield.png" mode="aspectFit" />
			<view class="intro-copy">
				<text class="intro-title">主播身份核验</text>
				<text class="intro-desc">根据平台主播入驻规范，申请主播需完成本人实名信息核验。认证信息仅用于身份确认与收益提现保障。</text>
			</view>
		</view>
		<view class="card">
			<text class="label">真实姓名</text>
			<input v-model="realName" class="input" placeholder="请填写本人真实姓名" placeholder-class="ph" />
			<text class="label mt">身份证号</text>
			<input v-model="idCard" maxlength="18" class="input" placeholder="请填写18位身份证号码" placeholder-class="ph" />
		</view>
		<view class="card">
			<text class="label">上传身份证照片</text>
			<text class="tip">请上传本人有效期内的二代身份证正反面照片，确保四角完整、字迹清晰。</text>
			<view class="uploads">
				<view class="upload" @click="pick('front')">
					<image v-if="front" class="photo" :src="front" mode="aspectFill" />
					<block v-else>
						<image class="upload-icon" src="/static/zb-about/id-front.png" mode="aspectFit" />
						<text class="upload-main">上传人像面</text>
						<text class="upload-sub">身份证正面</text>
					</block>
				</view>
				<view class="upload" @click="pick('back')">
					<image v-if="back" class="photo" :src="back" mode="aspectFill" />
					<block v-else>
						<image class="upload-icon" src="/static/zb-about/id-back.png" mode="aspectFit" />
						<text class="upload-main">上传国徽面</text>
						<text class="upload-sub">身份证反面</text>
					</block>
				</view>
			</view>
		</view>
		<view class="card tips">
			<text class="label">认证须知</text>
			<text class="bullet">• 请确保姓名与身份证号完全一致，且为申请人本人信息</text>
			<text class="bullet">• 认证通过后将同步解锁主播收益提现与入驻审核资格</text>
			<text class="bullet">• 平台采用加密存储，严格保护您的个人身份隐私安全</text>
		</view>
		<view class="agree" @click="agreed = !agreed">
			<image v-if="agreed" class="check" src="/static/zb-about/check-circle.png" mode="aspectFit" />
			<view v-else class="circle"></view>
			<text>已阅读并同意《实名认证服务协议》</text>
		</view>
		<view class="primary" @click="save">提交认证</view>
	</view>
</template>

<script>
	import { uploadCommunityFile } from '@/api/community.js'
	import { loadDraft, saveDraft } from '@/common/hostApplyDraft.js'
	export default {
		data() { return { realName: '', idCard: '', front: '', back: '', agreed: false } },
		onLoad() {
			const d = loadDraft()
			this.realName = d.realName || ''
			this.idCard = d.idCard || ''
			this.front = d.idCardFront || ''
			this.back = d.idCardBack || ''
			this.agreed = !!d.realnameAgreed
		},
		methods: {
			async pick(side) {
				const res = await new Promise(resolve => uni.chooseImage({ count: 1, success: resolve, fail: () => resolve(null) }))
				if (!res || !res.tempFilePaths.length) return
				uni.showLoading({ title: '上传中' })
				try {
					const up = await uploadCommunityFile({ filePath: res.tempFilePaths[0], type: 'image' })
					if (!up || !up.url) throw new Error('上传失败')
					if (side === 'front') this.front = up.url
					else this.back = up.url
				} catch (e) {
					uni.showToast({ title: e.message || '上传失败', icon: 'none' })
				} finally { uni.hideLoading() }
			},
			save() {
				if (this.realName.trim().length < 2) return uni.showToast({ title: '请填写真实姓名', icon: 'none' })
				if (!/^\d{17}[0-9Xx]$/.test(this.idCard.trim())) return uni.showToast({ title: '身份证号格式不正确', icon: 'none' })
				if (!this.front || !this.back) return uni.showToast({ title: '请上传身份证正反面', icon: 'none' })
				if (!this.agreed) return uni.showToast({ title: '请同意实名认证服务协议', icon: 'none' })
				saveDraft({ realName: this.realName.trim(), idCard: this.idCard.trim().toUpperCase(), idCardFront: this.front, idCardBack: this.back, realnameAgreed: true })
				uni.showToast({ title: '实名信息已保存', icon: 'none' })
				setTimeout(() => uni.redirectTo({ url: '/pages/live/apply' }), 350)
			},
			goBack() { uni.redirectTo({ url: '/pages/live/apply' }) }
		}
	}
</script>

<style scoped>
	.page { min-height: 100vh; background: #f4f4f4; padding: 0 28rpx 60rpx; box-sizing: border-box; }
	.status-bar { height: var(--status-bar-height, 0); }
	.nav { height: 92rpx; display: flex; align-items: center; }
	.back { width: 56rpx; font-size: 52rpx; color: #111; }
	.title { flex: 1; text-align: center; font-size: 30rpx; font-weight: 700; color: #111; }
	.space { width: 56rpx; }
	.intro { display: flex; margin-top: 20rpx; padding: 22rpx; border-radius: 22rpx; background: #fff; }
	.intro-icon { width: 46rpx; height: 46rpx; margin-right: 14rpx; }
	.intro-copy { flex: 1; }
	.intro-title { display: block; font-size: 24rpx; font-weight: 700; color: #111; }
	.intro-desc { display: block; margin-top: 8rpx; font-size: 19rpx; line-height: 30rpx; color: #888; }
	.card { margin-top: 18rpx; padding: 24rpx; border-radius: 24rpx; background: #fff; }
	.label { display: block; font-size: 23rpx; color: #333; }
	.mt { margin-top: 22rpx; }
	.input { height: 86rpx; margin-top: 12rpx; padding: 0 18rpx; border-radius: 14rpx; background: #f6f6f6; font-size: 22rpx; color: #333; }
	.ph { color: #bbb; }
	.tip { display: block; margin-top: 8rpx; font-size: 18rpx; line-height: 29rpx; color: #999; }
	.uploads { display: flex; gap: 16rpx; margin-top: 16rpx; }
	.upload { flex: 1; height: 190rpx; border: 2rpx dashed #ddd; border-radius: 16rpx; display: flex; flex-direction: column; align-items: center; justify-content: center; overflow: hidden; background: #fafafa; }
	.upload-icon { width: 44rpx; height: 44rpx; }
	.upload-main { margin-top: 10rpx; font-size: 20rpx; color: #333; }
	.upload-sub { margin-top: 4rpx; font-size: 17rpx; color: #aaa; }
	.photo { width: 100%; height: 100%; }
	.tips { display: flex; flex-direction: column; }
	.bullet { margin-top: 10rpx; font-size: 18rpx; line-height: 30rpx; color: #888; }
	.agree { display: flex; align-items: center; margin-top: 26rpx; font-size: 19rpx; color: #666; }
	.circle { width: 30rpx; height: 30rpx; margin-right: 10rpx; border: 2rpx solid #bbb; border-radius: 50%; }
	.check { width: 30rpx; height: 30rpx; margin-right: 10rpx; }
	.primary { margin-top: 22rpx; height: 92rpx; line-height: 92rpx; border-radius: 999rpx; background: #111; color: #fff; text-align: center; font-size: 25rpx; font-weight: 700; }
</style>
