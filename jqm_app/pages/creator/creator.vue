<template>
	<view class="page">
		<view class="status-bar"></view>
		<view class="nav">
			<view class="nav-back" @click="onBack">‹</view>
			<text class="nav-title">{{ editingId ? '编辑作品' : '创作中心' }}</text>
			<view class="nav-space"></view>
		</view>

		<view class="content">
			<view class="hero">
				<text class="hero-tag">AI CHARACTER STUDIO</text>
				<text class="hero-title">{{ editingId ? '修改你的 AI 角色' : '捏一个只属于你的 AI 角色' }}</text>
				<text class="hero-desc">可保存草稿继续修改，也可直接发布。草稿不能聊天或分享；发布后才能聊天和分享到社区，发布后不可修改。</text>
			</view>

			<view class="card">
				<text class="section-title">1. 生成角色形象</text>
				<text class="field-label">角色名称</text>
				<input v-model="form.name" class="input" maxlength="24" placeholder="例如：雪夜邮差" placeholder-class="ph" />

				<text class="field-label">外貌描述</text>
				<textarea v-model="form.appearance" class="textarea" maxlength="300" placeholder="例如：银色短发，冰蓝色眼睛，黑色风衣，安静温柔" placeholder-class="ph" />

				<text class="field-label">画风</text>
				<view class="chips">
					<view v-for="item in styles" :key="item.value" class="chip"
						:class="{ active: form.style === item.value }" @click="form.style = item.value">
						<text>{{ item.label }}</text>
					</view>
				</view>

				<text class="field-label">性别气质</text>
				<view class="chips">
					<view v-for="item in genders" :key="item.value" class="chip"
						:class="{ active: form.gender === item.value }" @click="form.gender = item.value">
						<text>{{ item.label }}</text>
					</view>
				</view>

				<text class="field-label">背景（可选）</text>
				<input v-model="form.background" class="input" maxlength="60" placeholder="例如：雪夜街道、暖色窗光" placeholder-class="ph" />

				<view class="generate-btn" :class="{ disabled: generating }" @click="generateImage">
					<text>{{ generating ? 'AI 正在生成形象…' : (form.imageUrl ? '重新生成角色形象' : 'AI 生成角色形象') }}</text>
				</view>

				<view v-if="form.imageUrl" class="preview-wrap">
					<image class="preview-img" :src="form.imageUrl" mode="aspectFill" />
					<text class="preview-tip">形象已生成，可以在下方继续完善角色设定</text>
				</view>
			</view>

			<view class="card">
				<text class="section-title">2. 完善角色设定</text>
				<text class="field-label">性格 / 人设</text>
				<textarea v-model="form.persona" class="textarea" maxlength="500" placeholder="例如：话少但很会倾听，喜欢在雪夜替人保管心事，说话简短温柔" placeholder-class="ph" />

				<text class="field-label">开场白</text>
				<input v-model="form.greeting" class="input" maxlength="100" placeholder="例如：你来啦，外面雪大，先进来坐吧。" placeholder-class="ph" />

				<text class="field-label">音色</text>
				<view class="voice-grid">
					<view v-for="item in voices" :key="item.value" class="voice-card"
						:class="{ active: form.voiceId === item.value }" @click="chooseVoice(item)">
						<view class="voice-card-head">
							<text class="voice-name">{{ item.label }}</text>
							<view class="voice-check" :class="{ checked: form.voiceId === item.value }">
								<text v-if="form.voiceId === item.value">✓</text>
							</view>
						</view>
						<text class="voice-desc">{{ item.desc }}</text>
					</view>
				</view>

				<view class="primary" :class="{ disabled: creating || !canCreate }" @click="saveCharacter(true)">
					<text>{{ creating && saveIntent === 'publish' ? '发布中…' : '发布' }}</text>
				</view>
				<view class="secondary" :class="{ disabled: creating || !canCreate }" @click="saveCharacter(false)">
					<text>{{ creating && saveIntent === 'draft' ? '保存中…' : '保存草稿' }}</text>
				</view>
				<text class="edit-notice">草稿仅自己可见，可继续修改；发布后才能聊天和分享到社区，发布后不可修改</text>
				<view v-if="editingId" class="cancel-edit" @click="cancelEdit">
					<text>取消编辑，新建作品</text>
				</view>
			</view>

			<view class="works-head">
				<text class="section-title">我的作品</text>
				<text class="works-refresh" @click="loadWorks">刷新</text>
			</view>

			<view v-if="worksLoading" class="empty-box">
				<text>加载中…</text>
			</view>
			<view v-else-if="!works.length" class="empty-box">
				<text>还没有创作角色，先在上面捏一个吧</text>
			</view>
			<view v-else class="works-grid">
				<view v-for="item in works" :key="item.characterId || item.id" class="works-cell">
					<ai-work-card :item="item" @open="openCharacter" @chat="chatCharacter" @edit="editWork"
						@publish="publishWork" @share="shareWork" @hide="hideWork" @delete="deleteWork" />
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import {
		generateAiCharacterImage,
		createAiCharacter,
		updateAiCharacter,
		publishAiCharacter,
		shareAiCharacter,
		hideAiCharacter,
		deleteAiCharacter,
		getMyAiWorkDetail,
		getMyAiWorks
	} from '@/api/community.js'
	import {
		useUserStore
	} from '@/store/user.js'
	import aiWorkCard from '@/pages/component/ai-work-card.vue'

	export default {
		components: {
			aiWorkCard
		},
		data() {
			return {
				styles: [
					{ label: '二次元', value: 'anime' },
					{ label: '写实 2.5D', value: 'realistic' },
					{ label: '治愈插画', value: 'soft' },
					{ label: '国风', value: 'guofeng' }
				],
				genders: [
					{ label: '女性气质', value: 'female' },
					{ label: '男性气质', value: 'male' },
					{ label: '中性气质', value: 'neutral' }
				],
				voices: [
					{ value: 'zhitian_emo', label: '知甜', desc: '甜美多情感女声', name: '知甜 · 甜美多情感女声' },
					{ value: 'zhimi_emo', label: '知米', desc: '亲和女声', name: '知米 · 亲和女声' },
					{ value: 'zhiyan_emo', label: '知燕', desc: '直播女声', name: '知燕 · 直播女声' },
					{ value: 'zhifeng_emo', label: '知风', desc: '多情感男声', name: '知风 · 多情感男声' },
					{ value: 'zhibing_emo', label: '知冰', desc: '多情感男声', name: '知冰 · 多情感男声' },
					{ value: 'xiaoyun', label: '小云', desc: '标准女声', name: '小云 · 标准女声' },
					{ value: 'xiaogang', label: '小刚', desc: '标准男声', name: '小刚 · 标准男声' },
					{ value: 'aishuo', label: '爱硕', desc: '自然男声', name: '爱硕 · 自然男声' },
					{ value: 'zhibei_emo', label: '知贝', desc: '童声', name: '知贝 · 童声' }
				],
				form: {
					name: '',
					appearance: '',
					style: 'anime',
					gender: 'female',
					background: '',
					persona: '',
					greeting: '',
					voiceId: 'zhitian_emo',
					voiceName: '知甜 · 甜美多情感女声',
					imageUrl: ''
				},
				editingId: '',
				saveIntent: '',
				generating: false,
				creating: false,
				worksLoading: false,
				works: []
			}
		},
		computed: {
			canCreate() {
				return !!(this.form.name.trim() && this.form.persona.trim() && this.form.imageUrl)
			}
		},
		onLoad(options = {}) {
			if (!useUserStore().isLogin) {
				uni.redirectTo({ url: '/pages/login/login' })
				return
			}
			if (options.id) {
				this.loadWorkForEdit(options.id)
			}
			this.loadWorks()
		},
		onShow() {
			if (useUserStore().isLogin) this.loadWorks()
		},
		methods: {
			onBack() {
				uni.navigateBack()
			},
			chooseVoice(item) {
				this.form.voiceId = item.value
				this.form.voiceName = item.name
			},
			async loadWorks() {
				if (!useUserStore().isLogin) return
				this.worksLoading = true
				try {
					this.works = (await getMyAiWorks()) || []
				} catch (e) {
					this.works = []
				} finally {
					this.worksLoading = false
				}
			},
			async generateImage() {
				if (this.generating) return
				if (!this.form.appearance.trim()) {
					return uni.showToast({ title: '请先填写角色外貌描述', icon: 'none' })
				}
				this.generating = true
				try {
					const res = await generateAiCharacterImage({
						appearance: this.form.appearance.trim(),
						style: this.form.style,
						gender: this.form.gender,
						background: this.form.background.trim()
					})
					if (!res || !res.imageUrl) throw new Error('图片生成失败，请稍后重试')
					this.form.imageUrl = res.imageUrl
					uni.showToast({ title: '角色形象已生成', icon: 'none' })
				} catch (e) {
					uni.showToast({ title: (e && e.message) || '图片生成失败', icon: 'none' })
				} finally {
					this.generating = false
				}
			},
			formPayload() {
				return {
					name: this.form.name.trim(),
					persona: this.form.persona.trim(),
					greeting: this.form.greeting.trim(),
					voiceId: this.form.voiceId,
					voiceName: this.form.voiceName,
					imageUrl: this.form.imageUrl,
					appearance: this.form.appearance.trim(),
					style: this.form.style,
					gender: this.form.gender,
					background: this.form.background.trim()
				}
			},
			async saveCharacter(publishAfter = false) {
				if (this.creating) return
				if (!this.form.name.trim()) return uni.showToast({ title: '请填写角色名称', icon: 'none' })
				if (!this.form.persona.trim()) return uni.showToast({ title: '请填写性格 / 人设', icon: 'none' })
				if (!this.form.imageUrl) return uni.showToast({ title: '请先生成角色形象', icon: 'none' })
				const wasEditing = !!this.editingId
				this.creating = true
				this.saveIntent = publishAfter ? 'publish' : 'draft'
				let savedId = this.editingId
				try {
					if (this.editingId) {
						await updateAiCharacter({
							id: this.editingId,
							...this.formPayload()
						})
					} else {
						const created = await createAiCharacter(this.formPayload())
						savedId = created && created.id
						if (!savedId) throw new Error('作品保存失败，未获取到作品ID')
						this.editingId = String(savedId)
					}
					if (publishAfter) {
						await publishAiCharacter({ id: savedId })
						uni.showToast({
							title: '作品已发布，可在我的作品中分享到社区',
							icon: 'none',
							duration: 2400
						})
						this.editingId = ''
						this.resetForm()
					} else {
						uni.showToast({
							title: wasEditing ? '草稿已保存' : '已保存到我的作品，当前为草稿',
							icon: 'none',
							duration: 2200
						})
						if (!wasEditing) {
							this.editingId = ''
							this.resetForm()
						}
					}
					await this.loadWorks()
				} catch (e) {
					if (savedId) this.editingId = String(savedId)
					uni.showToast({
						title: (e && e.message) || (publishAfter ? '发布失败' : '保存失败'),
						icon: 'none'
					})
					await this.loadWorks()
				} finally {
					this.creating = false
					this.saveIntent = ''
				}
			},
			async loadWorkForEdit(id) {
				if (!id) return
				try {
					const character = await getMyAiWorkDetail({ id })
					const currentUser = useUserStore().userInfo || {}
					if (!character || !character.creator ||
						String(character.creator.id) !== String(currentUser.id)) {
						uni.showToast({ title: '只能编辑自己的作品', icon: 'none' })
						return
					}
					if (character.workStatus !== 'draft') {
						uni.showToast({ title: '作品发布后不可修改', icon: 'none' })
						return
					}
					const voice = this.voices.find(item => item.value === character.voiceId) ||
						this.voices.find(item => item.name === character.voice) ||
						this.voices[0]
					this.editingId = String(id)
					this.form = {
						name: character.name || '',
						appearance: character.appearance || '',
						style: this.styles.some(item => item.value === character.style) ? character.style : 'anime',
						gender: this.genders.some(item => item.value === character.gender) ? character.gender : 'female',
						background: character.background || '',
						persona: character.setting || character.intro || '',
						greeting: character.opening || character.greeting || '',
						voiceId: voice.value,
						voiceName: voice.name,
						imageUrl: character.avatar || character.cover || ''
					}
					uni.pageScrollTo({ scrollTop: 0, duration: 0 })
				} catch (e) {
					uni.showToast({ title: (e && e.message) || '作品加载失败', icon: 'none' })
				}
			},
			cancelEdit() {
				this.editingId = ''
				this.resetForm()
				uni.pageScrollTo({ scrollTop: 0, duration: 0 })
			},
			resetForm() {
				this.form = {
					name: '',
					appearance: '',
					style: 'anime',
					gender: 'female',
					background: '',
					persona: '',
					greeting: '',
					voiceId: 'zhitian_emo',
					voiceName: '知甜 · 甜美多情感女声',
					imageUrl: ''
				}
			},
			workId(item) {
				return item && (item.characterId || item.id)
			},
			openCharacter(item) {
				const id = this.workId(item)
				if (!id) return
				uni.navigateTo({ url: '/pages/community/ai-profile?id=' + id })
			},
			chatCharacter(item) {
				const id = this.workId(item)
				if (!id) return
				uni.navigateTo({ url: '/pages/community/ai-chat?id=' + id })
			},
			editWork(item) {
				const id = this.workId(item)
				if (!id) return
				this.loadWorkForEdit(id)
			},
			async publishWork(item) {
				const id = this.workId(item)
				if (!id) return
				// 正在编辑这份草稿时按当前表单内容发布，避免丢失未保存的修改
				if (String(this.editingId) === String(id)) {
					await this.saveCharacter(true)
					return
				}
				try {
					await publishAiCharacter({ id })
					uni.showToast({ title: '作品已发布，可去聊天或分享到社区', icon: 'none' })
					await this.loadWorks()
				} catch (e) {
					uni.showToast({ title: (e && e.message) || '发布失败', icon: 'none' })
				}
			},
			async shareWork(item) {
				const id = this.workId(item)
				if (!id) return
				try {
					await shareAiCharacter({ id })
					uni.showToast({ title: '已分享到社区', icon: 'none' })
					await this.loadWorks()
				} catch (e) {
					uni.showToast({ title: (e && e.message) || '分享失败', icon: 'none' })
				}
			},
			async hideWork(item) {
				const id = this.workId(item)
				if (!id) return
				try {
					await hideAiCharacter({ id })
					uni.showToast({ title: '已从社区隐藏', icon: 'none' })
					await this.loadWorks()
				} catch (e) {
					uni.showToast({ title: (e && e.message) || '隐藏失败', icon: 'none' })
				}
			},
			deleteWork(item) {
				const id = this.workId(item)
				if (!id) return
				uni.showModal({
					title: '删除作品',
					content: '删除后作品和对应社区帖子会一并删除，确定删除吗？',
					confirmText: '删除',
					success: async res => {
						if (!res.confirm) return
						try {
							await deleteAiCharacter({ id })
							if (String(this.editingId) === String(id)) {
								this.editingId = ''
								this.resetForm()
							}
							uni.showToast({ title: '作品已删除', icon: 'none' })
							await this.loadWorks()
						} catch (e) {
							uni.showToast({ title: (e && e.message) || '删除失败', icon: 'none' })
						}
					}
				})
				}
		}
	}
</script>

<style scoped>
	.page { min-height: 100vh; background: #f5f5f7; padding-bottom: 60rpx; box-sizing: border-box; }
	.status-bar { height: var(--status-bar-height, 0); }
	.nav { height: 92rpx; display: flex; align-items: center; padding: 0 28rpx; box-sizing: border-box; }
	.nav-back { width: 56rpx; font-size: 52rpx; color: #111; line-height: 1; }
	.nav-title { flex: 1; text-align: center; font-size: 30rpx; font-weight: 700; color: #111; }
	.nav-space { width: 56rpx; }
	.content { padding: 0 28rpx; box-sizing: border-box; }
	.hero { margin-top: 18rpx; padding: 30rpx 28rpx; border-radius: 28rpx; background: #111; color: #fff; display: flex; flex-direction: column; }
	.hero-tag { font-size: 18rpx; letter-spacing: 2rpx; color: rgba(255,255,255,.6); }
	.hero-title { margin-top: 14rpx; font-size: 38rpx; font-weight: 800; line-height: 1.35; }
	.hero-desc { margin-top: 14rpx; font-size: 22rpx; line-height: 1.7; color: rgba(255,255,255,.72); }
	.card { margin-top: 22rpx; padding: 28rpx; border-radius: 26rpx; background: #fff; }
	.section-title { display: block; font-size: 28rpx; font-weight: 700; color: #111; margin-bottom: 18rpx; }
	.field-label { display: block; margin-top: 20rpx; margin-bottom: 10rpx; font-size: 23rpx; color: #555; }
	.input { height: 84rpx; padding: 0 20rpx; border-radius: 16rpx; background: #f6f6f8; font-size: 24rpx; color: #222; box-sizing: border-box; }
	.textarea { width: 100%; min-height: 150rpx; padding: 18rpx 20rpx; border-radius: 16rpx; background: #f6f6f8; font-size: 24rpx; line-height: 1.6; color: #222; box-sizing: border-box; }
	.ph { color: #b3b3ba; }
	.chips { display: flex; flex-wrap: wrap; gap: 14rpx; }
	.chip { padding: 14rpx 22rpx; border-radius: 999rpx; border: 2rpx solid #e7e7ec; background: #fff; font-size: 22rpx; color: #666; }
	.chip.active { border-color: #111; background: #111; color: #fff; }
	.voice-grid { display: flex; flex-wrap: wrap; justify-content: space-between; }
	.voice-card { width: 48.4%; margin-bottom: 14rpx; padding: 16rpx 18rpx; border-radius: 16rpx; border: 2rpx solid #e7e7ec; background: #fff; box-sizing: border-box; }
	.voice-card.active { border-color: #111; background: #f7f7f9; }
	.voice-card-head { display: flex; align-items: center; justify-content: space-between; }
	.voice-name { font-size: 24rpx; font-weight: 700; color: #222; }
	.voice-desc { display: block; margin-top: 6rpx; font-size: 19rpx; color: #888; }
	.voice-check { width: 30rpx; height: 30rpx; border-radius: 50%; border: 2rpx solid #d5d5dc; display: flex; align-items: center; justify-content: center; box-sizing: border-box; font-size: 18rpx; color: #fff; }
	.voice-check.checked { border-color: #111; background: #111; }
	.generate-btn { margin-top: 26rpx; height: 94rpx; border-radius: 999rpx; background: #111; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 26rpx; font-weight: 700; }
	.generate-btn.disabled, .primary.disabled, .secondary.disabled { opacity: .55; }
	.preview-wrap { margin-top: 24rpx; padding: 16rpx; border-radius: 22rpx; background: #f6f6f8; display: flex; flex-direction: column; align-items: center; }
	.preview-img { width: 420rpx; height: 520rpx; border-radius: 18rpx; background: #e8e8ee; }
	.preview-tip { margin-top: 14rpx; font-size: 20rpx; color: #8a8a92; }
	.primary { margin-top: 24rpx; height: 94rpx; border-radius: 999rpx; background: #111; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 27rpx; font-weight: 700; }
	.secondary { margin-top: 18rpx; height: 84rpx; border-radius: 999rpx; border: 2rpx solid #d9d9df; background: #fff; color: #333; display: flex; align-items: center; justify-content: center; font-size: 25rpx; font-weight: 600; }
	.edit-notice { display: block; margin-top: 16rpx; font-size: 21rpx; line-height: 1.6; color: #8a8a92; text-align: center; }
	.cancel-edit { margin-top: 18rpx; height: 72rpx; border-radius: 999rpx; border: 2rpx solid #e3e3e9; display: flex; align-items: center; justify-content: center; font-size: 23rpx; color: #666; }
	.works-head { margin-top: 30rpx; display: flex; align-items: center; justify-content: space-between; }
	.works-refresh { font-size: 22rpx; color: #888; }
	.empty-box { margin-top: 16rpx; padding: 48rpx 0; border-radius: 24rpx; background: #fff; text-align: center; font-size: 23rpx; color: #999; }
	.works-grid { margin-top: 16rpx; display: flex; flex-wrap: wrap; justify-content: space-between; }
	.works-cell { width: 48.2%; margin-bottom: 20rpx; }
</style>
