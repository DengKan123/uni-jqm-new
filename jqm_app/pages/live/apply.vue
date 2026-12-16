<template>
	<view class="page">
		<view class="status-bar"></view>
		<view class="nav">
			<view class="back" @click="goBack">‹</view>
			<text class="title">主播申请入口</text>
			<view class="nav-space"></view>
		</view>

		<view class="banner">
			<image class="banner-img" src="/static/zb-about/banner.png" mode="widthFix" />
		</view>

		<text class="section-title">基本资料</text>
		<view class="card">
			<view class="row" @click="pickAvatar">
				<text class="row-label">主播头像</text>
				<view class="row-right">
					<image v-if="draft.avatar" class="avatar" :src="draft.avatar" mode="aspectFill" />
					<text class="row-hint">{{ draft.avatar ? '更换' : '上传' }}</text>
					<text class="arrow">›</text>
				</view>
			</view>
			<view class="row" @click="go('/pages/live/apply-nickname')">
				<text class="row-label">主播昵称</text>
				<view class="row-right">
					<text class="row-value" :class="{ placeholder: !draft.name }">{{ draft.name || '未设置' }}</text>
					<text class="arrow">›</text>
				</view>
			</view>
			<view class="row last" @click="go('/pages/live/apply-intro')">
				<text class="row-label">个人简介</text>
				<view class="row-right">
					<text class="row-value intro-value" :class="{ placeholder: !draft.intro }">{{ draft.intro || '介绍你的服务及特点' }}</text>
					<text class="arrow">›</text>
				</view>
			</view>
		</view>

		<view class="section-head">
			<text class="section-title">擅长领域</text>
			<text class="section-tip">可选 · 已选 {{ selectedTags.length }}/6</text>
		</view>
		<view class="tag-grid">
			<view v-for="tag in tags" :key="tag" class="tag" :class="{ on: selectedTags.includes(tag) }" @click="toggleTag(tag)">
				<image class="tag-icon" :src="tagImages[tag]" mode="aspectFit" />
				<text class="tag-name">{{ tag }}</text>
				<image v-if="selectedTags.includes(tag)" class="tag-check" src="/static/zb-about/check-circle.png" mode="aspectFit" />
			</view>
		</view>

		<text class="section-title">认证与补充资料</text>
		<view class="card">
			<view class="row" @click="go('/pages/live/apply-realname')">
				<text class="row-label">实名认证</text>
				<view class="row-right">
					<text class="row-value" :class="{ done: realnameDone }">{{ realnameDone ? '已填写' : '去认证' }}</text>
					<text class="arrow">›</text>
				</view>
			</view>
			<view class="row" @click="go('/pages/live/apply-experience')">
				<text class="row-label">从业经验</text>
				<view class="row-right">
					<text class="row-value" :class="{ placeholder: !draft.experienceYears }">{{ draft.experienceYears || '选填' }}</text>
					<text class="arrow">›</text>
				</view>
			</view>
			<view class="row last" @click="go('/pages/live/apply-qualification')">
				<text class="row-label">资格证明</text>
				<view class="row-right">
					<text class="row-value" :class="{ placeholder: !draft.qualifications.length }">{{ draft.qualifications.length ? '已上传' + draft.qualifications.length + '张' : '选填 · 上传材料' }}</text>
					<text class="arrow">›</text>
				</view>
			</view>
		</view>

		<view class="agree-row" @click="draft.agreementHost = !draft.agreementHost">
			<image v-if="draft.agreementHost" class="agree-check" src="/static/zb-about/check-circle.png" mode="aspectFit" />
			<view v-else class="agree-circle"></view>
			<text class="agree-text">我已阅读并同意</text>
			<text class="agree-link" @click.stop="openAgreement('host')">《主播入驻协议》</text>
			<text class="agree-more" @click.stop="openAgreement('service')">《直播服务规范》</text>
		</view>

		<view class="primary" :class="{ disabled: submitting }" @click="submit">{{ submitting ? '提交中...' : '提交申请' }}</view>
	</view>
</template>

<script>
	import { getMyLiveHost, applyLiveHost, updateHostAvatar } from '@/api/live.js'
	import { uploadCommunityFile } from '@/api/community.js'
	import { HOST_TAGS, HOST_TAG_IMAGES, loadDraft, saveDraft, clearDraft } from '@/common/hostApplyDraft.js'
	import { useUserStore } from '@/store/user.js'
	import { refreshUserProfile } from '@/utils/userProfile.js'

	export default {
		data() {
			return {
				host: {},
				draft: loadDraft({}),
				tags: HOST_TAGS,
				tagImages: HOST_TAG_IMAGES,
				loaded: false,
				submitting: false
			}
		},
		computed: {
			selectedTags() {
				const current = Array.isArray(this.draft.tags) ? this.draft.tags : []
				const valid = current.filter((tag, index) => HOST_TAGS.includes(tag) && current.indexOf(tag) === index)
				return valid.slice(0, 6)
			},
			realnameDone() {
				return !!(this.draft.realName && this.draft.idCard && this.draft.idCardFront && this.draft.idCardBack)
			}
		},
		onLoad() { this.load() },
		onShow() {
			if (this.loaded) {
				this.draft = loadDraft(this.host)
				this.draft.tags = this.selectedTags
			}
		},
		methods: {
			async load() {
				await refreshUserProfile()
				try {
					const host = await getMyLiveHost()
					this.host = host || {}
					if (host && (host.applyStatus === 'pending' || host.applyStatus === 'approved')) {
						const task = uni.redirectTo({ url: '/pages/live/apply-status' })
						if (task && typeof task.catch === 'function') task.catch(() => {})
						return
					}
				} catch (e) {}
				const account = useUserStore().userInfo || {}
				this.draft = loadDraft(this.host, account.nickname || '', account.avatar || '')
				this.draft.tags = this.selectedTags
				// 账号昵称/头像始终优先，避免旧申请草稿覆盖个人中心修改
				this.draft.name = account.nickname || this.draft.name
				this.draft.avatar = account.avatar || this.draft.avatar
				saveDraft(this.draft)
				this.loaded = true
			},
			toggleTag(tag) {
				const tags = [...this.selectedTags]
				const idx = tags.indexOf(tag)
				if (idx >= 0) tags.splice(idx, 1)
				else {
					if (tags.length >= 6) return uni.showToast({ title: '最多选择6项', icon: 'none' })
					tags.push(tag)
				}
				this.draft.tags = tags
				saveDraft({ tags })
			},
			async pickAvatar() {
				const res = await new Promise(resolve => uni.chooseImage({ count: 1, success: resolve, fail: () => resolve(null) }))
				if (!res || !res.tempFilePaths.length) return
				uni.showLoading({ title: '上传中' })
				try {
					const up = await uploadCommunityFile({ filePath: res.tempFilePaths[0], type: 'image' })
					if (!up || !up.url) throw new Error('上传失败')
					await updateHostAvatar(up.url)
					this.draft.avatar = up.url
					saveDraft({ avatar: up.url })
					const store = useUserStore()
					if (store.userInfo) store.setUser({ ...store.userInfo, avatar: up.url })
					uni.showToast({ title: '头像已同步', icon: 'none' })
				} catch (e) {
					uni.showToast({ title: e.message || '上传失败', icon: 'none' })
				} finally {
					uni.hideLoading()
				}
			},
			go(path) {
				const task = uni.navigateTo({
					url: path,
					fail: () => uni.showToast({ title: '页面打开失败', icon: 'none' })
				})
				if (task && typeof task.catch === 'function') task.catch(() => {})
			},
			openAgreement(type) {
				const task = uni.navigateTo({
					url: '/pages/live/apply-agreement?type=' + type,
					fail: () => uni.showToast({ title: '页面打开失败', icon: 'none' })
				})
				if (task && typeof task.catch === 'function') task.catch(() => {})
			},
			validate() {
				const d = this.draft
				if (d.name.trim().length < 2) return '请先填写主播昵称'
				if (!d.avatar) return '请上传主播头像'
				if (d.intro.trim().length < 10) return '请填写个人简介，至少10个字'
				if (!d.tags.length) return '请至少选择1个擅长领域'
				if (!this.realnameDone) return '请完成实名认证'
				if (!d.idCardFront || !d.idCardBack) return '请上传身份证正反面'
				if (!/^\d{17}[0-9Xx]$/.test(d.idCard.trim())) return '身份证号格式不正确'
				if (!d.experienceYears) return '请选择从业年限'
				if (!d.agreementHost) return '请阅读并同意主播入驻协议'
				if (!d.allowPublic && !d.allowPrivate) return '公开和私人连线至少开启一种'
				return ''
			},
			async submit() {
				if (this.submitting) return
				const error = this.validate()
				if (error) return uni.showToast({ title: error, icon: 'none' })
				this.submitting = true
				uni.showLoading({ title: '提交中', mask: true })
				try {
					await applyLiveHost({
						name: this.draft.name.trim(),
						avatar: this.draft.avatar,
						role: this.draft.tags[0] + '主播',
						tags: this.draft.tags.join(','),
						intro: this.draft.intro.trim(),
						experienceYears: this.draft.experienceYears,
						experienceDesc: this.draft.experienceDesc,
						qualifications: this.draft.qualifications,
						realName: this.draft.realName.trim(),
						idCard: this.draft.idCard.trim(),
						idCardFront: this.draft.idCardFront,
						idCardBack: this.draft.idCardBack,
						allowPublic: this.draft.allowPublic,
						allowPrivate: this.draft.allowPrivate,
						receiveUserData: false,
						agreementHost: true,
						agreementService: true,
						agreementLive: true
					})
					clearDraft()
					const store = useUserStore()
					if (store.userInfo) store.setUser({ ...store.userInfo, nickname: this.draft.name.trim() })
					uni.hideLoading()
					const task = uni.redirectTo({ url: '/pages/live/apply-status' })
					if (task && typeof task.catch === 'function') task.catch(() => {})
				} catch (e) {
					uni.hideLoading()
					uni.showToast({ title: e.message || '提交失败', icon: 'none' })
				} finally {
					this.submitting = false
				}
			},
			goBack() { uni.navigateBack({ delta: 1 }) }
		}
	}
</script>

<style scoped>
	.page { min-height: 100vh; background: #f4f4f4; padding: 0 28rpx 60rpx; box-sizing: border-box; }
	.status-bar { height: var(--status-bar-height, 0); }
	.nav { height: 92rpx; display: flex; align-items: center; }
	.back { width: 56rpx; font-size: 52rpx; color: #111; line-height: 1; }
	.title { flex: 1; text-align: center; font-size: 30rpx; font-weight: 700; color: #111; }
	.nav-space { width: 56rpx; }
	.banner { margin-top: 12rpx; border-radius: 24rpx; overflow: hidden; background: #0d0d0d; }
	.banner-img { display: block; width: 100%; }
	.section-title { display: block; margin-top: 26rpx; font-size: 27rpx; font-weight: 800; color: #111; }
	.section-head { display: flex; align-items: center; justify-content: space-between; }
	.section-tip { margin-top: 26rpx; font-size: 19rpx; color: #aaa; }
	.card { margin-top: 14rpx; padding: 0 22rpx; border-radius: 24rpx; background: #fff; }
	.row { min-height: 96rpx; display: flex; align-items: center; justify-content: space-between; border-bottom: 1rpx solid #f5f5f5; }
	.row.last { border-bottom: 0; }
	.row-label { flex-shrink: 0; font-size: 23rpx; color: #222; }
	.row-right { flex: 1; min-width: 0; display: flex; align-items: center; justify-content: flex-end; margin-left: 20rpx; }
	.row-value { max-width: 380rpx; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-size: 21rpx; color: #555; }
	.intro-value { max-width: 400rpx; }
	.row-value.placeholder { color: #bbb; }
	.row-value.done { color: #2f9d63; }
	.row-hint { margin-left: 10rpx; font-size: 20rpx; color: #aaa; }
	.avatar { width: 64rpx; height: 64rpx; border-radius: 50%; }
	.arrow { margin-left: 8rpx; font-size: 32rpx; color: #c5c5c5; }
	.tag-grid { display: flex; flex-wrap: wrap; gap: 14rpx; margin-top: 14rpx; }
	.tag { position: relative; width: 31.2%; height: 138rpx; border-radius: 18rpx; border: 2rpx solid #eee; background: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; }
	.tag.on { border-color: #f5d000; background: #fffbea; }
	.tag-icon { width: 58rpx; height: 58rpx; }
	.tag-name { margin-top: 8rpx; font-size: 20rpx; color: #333; }
	.tag-check { position: absolute; right: 8rpx; top: 7rpx; width: 30rpx; height: 30rpx; }
	.agree-row { display: flex; align-items: center; flex-wrap: wrap; margin-top: 28rpx; font-size: 20rpx; color: #555; }
	.agree-circle { width: 30rpx; height: 30rpx; margin-right: 10rpx; border: 2rpx solid #bbb; border-radius: 50%; }
	.agree-check { width: 30rpx; height: 30rpx; margin-right: 10rpx; }
	.agree-text { color: #555; }
	.agree-link, .agree-more { color: #111; text-decoration: underline; }
	.primary { margin-top: 28rpx; height: 94rpx; line-height: 94rpx; border-radius: 999rpx; background: #111; color: #fff; text-align: center; font-size: 26rpx; font-weight: 700; }
	.primary.disabled { opacity: .55; }
</style>
