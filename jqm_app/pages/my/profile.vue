<template>
	<view class="page">
		<view class="status-bar"></view>

		<!-- 顶部导航 -->
		<view class="nav">
			<view class="back" @click="onBack">
				<text class="back-ico">←</text>
			</view>
			<text class="nav-title">修改资料</text>
			<view class="nav-placeholder"></view>
		</view>

		<!-- 头像（与添加档案页同款设计） -->
		<view class="avatar-section">
			<view class="avatar-wrap" hover-class="cell-hover" @click="onChooseAvatar">
				<image class="avatar-img" :src="avatar" mode="aspectFill" />
			</view>
			<text class="avatar-hint">点击更换头像</text>
		</view>

		<!-- 表单 -->
		<view class="form">
			<text class="label">昵称</text>
			<input class="ipt" v-model="form.nickname" maxlength="16" placeholder="请输入昵称" placeholder-class="ph" />

			<text class="label gap">ID</text>
			<input class="ipt" v-model="form.username" placeholder="请输入ID" placeholder-class="ph" />

			<text class="label gap">性别</text>
			<view class="gender-cell" hover-class="cell-hover" @click="chooseGender">
				<text class="gender-value">{{ genderLabel }}</text>
				<text class="gender-arrow">›</text>
			</view>

			<text class="label gap">出生日期</text>
			<picker mode="date" :value="form.birthDate" start="1900-01-01" end="2100-12-31" @change="onBirthDateChange">
				<view class="gender-cell">
					<text class="gender-value">{{ form.birthDate || '请选择' }}</text>
					<text class="gender-arrow">›</text>
				</view>
			</picker>

			<text class="label gap">出生时间</text>
			<picker mode="time" :value="form.birthTime" @change="onBirthTimeChange">
				<view class="gender-cell">
					<text class="gender-value">{{ form.birthTime || '请选择' }}</text>
					<text class="gender-arrow">›</text>
				</view>
			</picker>

			<text class="label gap">出生地点</text>
			<picker mode="selector" :range="birthCityRange" @change="onBirthCityChange">
				<view class="gender-cell">
					<text class="gender-value">{{ form.birthCity || '请选择' }}</text>
					<text class="gender-arrow">›</text>
				</view>
			</picker>
			<view v-if="isCustomBirthCity" class="coords-row">
				<view class="coord-field">
					<text class="coord-key">纬度</text>
					<input class="coord-ipt" v-model="form.lat" type="digit" placeholder="如 30.57"
						placeholder-class="ph" />
				</view>
				<view class="coord-field">
					<text class="coord-key">经度</text>
					<input class="coord-ipt" v-model="form.lng" type="digit" placeholder="如 104.06"
						placeholder-class="ph" />
				</view>
			</view>

			<text class="label gap">现居地</text>
			<picker mode="selector" :range="residenceRange" @change="onResidenceChange">
				<view class="gender-cell">
					<text class="gender-value">{{ residenceDisplay || '请选择' }}</text>
					<text class="gender-arrow">›</text>
				</view>
			</picker>
			<input v-if="isCustomResidence" class="ipt mt" v-model="form.residenceCustom" maxlength="20"
				placeholder="请填写现居城市" placeholder-class="ph" />

			<text class="label gap">时区</text>
			<picker mode="selector" :range="timezoneOptions" @change="onTimezoneChange">
				<view class="gender-cell">
					<text class="gender-value">{{ form.timezone || '请选择' }}</text>
					<text class="gender-arrow">›</text>
				</view>
			</picker>

			<text class="label gap">人格类型</text>
			<picker mode="selector" :range="mbtiLabels" @change="onMbtiChange">
				<view class="gender-cell">
					<text class="gender-value">{{ mbtiDisplay || '请选择' }}</text>
					<text class="gender-arrow">›</text>
				</view>
			</picker>
		</view>

		<!-- 保存按钮 -->
		<view class="save-wrap">
			<view class="save-btn" hover-class="save-hover" @click="onSave">
				<text class="save-txt">保存修改</text>
			</view>
		</view>
	</view>
</template>

<script>
	import {
		useUserStore
	} from '@/store/user.js'
	import {
		request
	} from '@/utils/request.js'
	import { uploadCommunityFile, listAstroArchives, saveAstroArchive, syncProfileInterpretation } from '@/api/community.js'
	import { archiveToLocal } from '@/utils/astroArchive.js'
	import { buildConstellationSummary } from '@/common/astro/constellationContent.js'
	import { updateImProfile } from '@/common/im/index.js'
	import { CITIES } from '@/common/astro/data.js'

	const CUSTOM_BIRTH_CITY = '自定义坐标'
	const CUSTOM_RESIDENCE = '其他'

	// MBTI 全部 16 种人格（与添加档案页保持一致，保存时只存四字母代码）
	const MBTI_TYPES = [
		{ code: 'INTJ', label: 'INTJ · 建筑师' },
		{ code: 'INTP', label: 'INTP · 逻辑学家' },
		{ code: 'ENTJ', label: 'ENTJ · 指挥官' },
		{ code: 'ENTP', label: 'ENTP · 辩论家' },
		{ code: 'INFJ', label: 'INFJ · 提倡者' },
		{ code: 'INFP', label: 'INFP · 调停者' },
		{ code: 'ENFJ', label: 'ENFJ · 主人公' },
		{ code: 'ENFP', label: 'ENFP · 竞选者' },
		{ code: 'ISTJ', label: 'ISTJ · 物流师' },
		{ code: 'ISFJ', label: 'ISFJ · 守卫者' },
		{ code: 'ESTJ', label: 'ESTJ · 总经理' },
		{ code: 'ESFJ', label: 'ESFJ · 执政官' },
		{ code: 'ISTP', label: 'ISTP · 鉴赏家' },
		{ code: 'ISFP', label: 'ISFP · 探险家' },
		{ code: 'ESTP', label: 'ESTP · 企业家' },
		{ code: 'ESFP', label: 'ESFP · 表演者' }
	]

	const TIMEZONES = [
		'UTC+8 北京时间',
		'UTC+9 东京/首尔',
		'UTC+7 曼谷/河内',
		'UTC+5:30 印度',
		'UTC+4 迪拜',
		'UTC+1 巴黎/柏林',
		'UTC+0 伦敦',
		'UTC-5 纽约',
		'UTC-8 洛杉矶'
	]

	export default {
		data() {
			return {
				form: {
					nickname: '',
					username: '',
					gender: 0,
					birthDate: '',
					birthTime: '',
					birthCity: '',
					lat: '',
					lng: '',
					residenceCity: '',
					residenceCustom: '',
					timezone: '',
					mbti: ''
				},
				// 「我」的档案ID；为空表示尚无档案，首次保存时自动创建（关系=自己）
				archiveId: '',
				birthCityRange: CITIES.map(item => item.name).concat([CUSTOM_BIRTH_CITY]),
				residenceRange: CITIES.map(item => item.name).concat([CUSTOM_RESIDENCE]),
				timezoneOptions: TIMEZONES,
				mbtiLabels: MBTI_TYPES.map(item => item.label)
			}
		},
		computed: {
			userInfo() {
				return useUserStore().userInfo
			},
			avatar() {
				return this.form.avatar || (this.userInfo && this.userInfo.avatar) || '/static/icon/avatar.png'
			},
			genderLabel() {
				return ['未知', '男', '女'][this.form.gender] || '未知'
			},
			/** 档案存储用性别文本 */
			archiveGender() {
				return ['未指定', '男', '女'][this.form.gender] || '未指定'
			},
			isCustomBirthCity() {
				return this.form.birthCity === CUSTOM_BIRTH_CITY
			},
			isCustomResidence() {
				return this.form.residenceCity === CUSTOM_RESIDENCE
			},
			residenceDisplay() {
				return this.form.residenceCity === CUSTOM_RESIDENCE
					? (CUSTOM_RESIDENCE + (this.form.residenceCustom ? '·' + this.form.residenceCustom : ''))
					: this.form.residenceCity
			},
			mbtiDisplay() {
				const hit = MBTI_TYPES.find(item => item.code === this.form.mbti)
				return hit ? hit.label : ''
			}
		},
		onLoad() {
			this.form.nickname = (this.userInfo && this.userInfo.nickname) || ''
			this.form.username = (this.userInfo && this.userInfo.username) || ''
			this.form.avatar = (this.userInfo && this.userInfo.avatar) || ''
			this.form.gender = this.userInfo && this.userInfo.gender != null ? this.userInfo.gender : 0
			this.loadProfile()
			this.loadArchive()
		},
		methods: {
			chooseGender() {
				uni.showActionSheet({
					itemList: ['未知', '男', '女'],
					success: (res) => {
						this.form.gender = res.tapIndex
					}
				})
			},
			onBirthDateChange(event) {
				this.form.birthDate = event.detail.value || ''
			},
			onBirthTimeChange(event) {
				this.form.birthTime = event.detail.value || ''
			},
			onBirthCityChange(event) {
				const index = Number(event.detail.value)
				if (index < CITIES.length) {
					const city = CITIES[index]
					this.form.birthCity = city.name
					this.form.lat = String(city.lat)
					this.form.lng = String(city.lng)
				} else {
					this.form.birthCity = CUSTOM_BIRTH_CITY
					this.form.lat = ''
					this.form.lng = ''
				}
			},
			onResidenceChange(event) {
				const index = Number(event.detail.value)
				this.form.residenceCity = index < CITIES.length
					? CITIES[index].name
					: CUSTOM_RESIDENCE
				if (this.form.residenceCity !== CUSTOM_RESIDENCE) this.form.residenceCustom = ''
			},
			onTimezoneChange(event) {
				this.form.timezone = this.timezoneOptions[Number(event.detail.value)] || ''
			},
			onMbtiChange(event) {
				const hit = MBTI_TYPES[Number(event.detail.value)]
				this.form.mbti = hit ? hit.code : ''
			},
			/** 拉取「我」的档案并回显档案信息字段；没有则保存时自动创建 */
			async loadArchive() {
				try {
					const list = await listAstroArchives()
					const mine = (list || []).find(item => item && item.relation === '自己')
					if (!mine) return
					this.archiveId = String(mine.id)
					this.form.birthDate = mine.birthDate || ''
					this.form.birthTime = mine.birthTime || ''
					this.form.birthCity = mine.birthCity || ''
					this.form.lat = mine.birthLat !== undefined && mine.birthLat !== null ? String(mine.birthLat) : ''
					this.form.lng = mine.birthLng !== undefined && mine.birthLng !== null ? String(mine.birthLng) : ''
					this.form.residenceCity = mine.residenceCity || ''
					this.form.timezone = mine.timezone || ''
					this.form.mbti = mine.mbti || ''
					if (this.form.birthCity && CITIES.every(item => item.name !== this.form.birthCity)) {
						this.form.birthCity = CUSTOM_BIRTH_CITY
					}
					if (this.form.residenceCity && CITIES.every(item => item.name !== this.form.residenceCity)) {
						this.form.residenceCustom = this.form.residenceCity
						this.form.residenceCity = CUSTOM_RESIDENCE
					}
				} catch (e) {}
			},
			// 拉取后端资料回显(失败静默用 Pinia 兜底值)
			async loadProfile() {
				try {
					const res = await request({
						url: '/user/user_profile/mine'
					})
					if (res && res.username) this.form.username = res.username
					if (res && res.nickname) this.form.nickname = res.nickname
					if (res && res.avatar) this.form.avatar = res.avatar
					if (res && res.gender != null) this.form.gender = res.gender
				} catch (e) {}
			},
			onBack() {
				uni.navigateBack()
			},
			onChooseAvatar() {
				if (this.uploadingAvatar) return
				uni.chooseImage({
					count: 1,
					sizeType: ['compressed'],
					success: async (res) => {
						const path = res.tempFilePaths && res.tempFilePaths[0]
						if (!path) return
						const previous = this.form.avatar
						this.form.avatar = path
						this.uploadingAvatar = true
						uni.showLoading({ title: '上传中', mask: true })
						try {
							const uploaded = await uploadCommunityFile({ filePath: path, type: 'image' })
							if (!uploaded || !uploaded.url) throw new Error('上传失败')
							this.form.avatar = uploaded.url
						} catch (e) {
							this.form.avatar = previous
							uni.showToast({ title: e.message || '头像上传失败', icon: 'none' })
						} finally {
							this.uploadingAvatar = false
							uni.hideLoading()
						}
					}
				})
			},
			validateArchive() {
				// 档案必填项与添加档案页一致：姓名/性别/关系由本页自动带出，出生日期必填
				if (!this.form.birthDate) return '请选择出生日期'
				if (this.form.birthCity) {
					const lat = Number(this.form.lat)
					const lng = Number(this.form.lng)
					if (!Number.isFinite(lat) || !Number.isFinite(lng) ||
						Math.abs(lat) > 90 || Math.abs(lng) > 180) {
						return '请填写正确的出生地经纬度'
					}
				}
				if (this.form.residenceCity === CUSTOM_RESIDENCE && !this.form.residenceCustom.trim()) {
					return '请填写现居城市'
				}
				return ''
			},
			/** 保存档案信息到「我」的档案（没有则自动创建），并同步一份到本机缓存 */
			async syncArchive(nickname) {
				const saved = await saveAstroArchive({
					id: this.archiveId,
					avatar: /^https?:/i.test(this.form.avatar || '') ? this.form.avatar : '',
					name: nickname,
					relation: '自己',
					gender: this.archiveGender,
					birthDate: this.form.birthDate,
					birthTime: this.form.birthTime,
					birthCity: this.form.birthCity,
					birthLat: this.form.lat,
					birthLng: this.form.lng,
					residenceCity: this.form.residenceCity === CUSTOM_RESIDENCE
						? this.form.residenceCustom.trim()
						: this.form.residenceCity,
					timezone: this.form.timezone,
					mbti: this.form.mbti
				})
				if (saved && saved.id !== undefined && saved.id !== null) {
					this.archiveId = String(saved.id)
				}
				this.syncArchiveLocal(saved)
				return saved
			},
			syncArchiveLocal(item) {
				if (!item || item.id === undefined || item.id === null) return
				const record = {
					id: String(item.id),
					name: item.name,
					gender: item.gender,
					relation: item.relation,
					birthDate: item.birthDate,
					birthTime: item.birthTime || '',
					city: item.birthCity || '',
					lat: item.birthLat === undefined || item.birthLat === null ? null : Number(item.birthLat),
					lng: item.birthLng === undefined || item.birthLng === null ? null : Number(item.birthLng),
					avatar: item.avatar || '',
					residenceCity: item.residenceCity || '',
					timezone: item.timezone || '',
					mbti: item.mbti || ''
				}
				const KEY = 'rikalm_astro_profiles_v1'
				let stored = []
				try {
					stored = uni.getStorageSync(KEY) || []
				} catch (e) {}
				if (!Array.isArray(stored)) stored = []
				const index = stored.findIndex(row => row && row.id === record.id)
				if (index !== -1) {
					stored.splice(index, 1, record)
				} else {
					stored.push(record)
				}
				try {
					uni.setStorageSync(KEY, stored)
				} catch (e) {}
			},
			async onSave() {
				const nickname = this.form.nickname.trim()
				if (nickname.length < 2 || nickname.length > 16) {
					uni.showToast({
						title: '昵称需为2-16个字符',
						icon: 'none'
					})
					return
				}
				if (this.uploadingAvatar) {
					uni.showToast({ title: '头像正在上传，请稍候', icon: 'none' })
					return
				}
				const username = this.form.username.trim()
				if (!/^[a-zA-Z0-9_]{4,32}$/.test(username)) {
					uni.showToast({
						title: 'ID仅支持4-32位字母、数字或下划线',
						icon: 'none'
					})
					return
				}
				const archiveError = this.validateArchive()
				if (archiveError) {
					uni.showToast({ title: archiveError, icon: 'none' })
					return
				}
				// 保存用户名+性别到后端
				const res = await request({
					url: '/user/user_profile/update',
					data: {
						username,
						nickname,
						avatar: this.form.avatar,
						gender: this.form.gender
					}
				})
				const avatar = (res && res.avatar) || this.form.avatar
				const userStore = useUserStore()
				userStore.setUser(Object.assign({}, this.userInfo || {}, {
					nickname: (res && res.nickname) || nickname,
					avatar,
					username: (res && res.username) || username,
					gender: (res && res.gender) != null ? res.gender : this.form.gender
				}))
				try {
					await updateImProfile((res && res.nickname) || nickname, avatar)
				} catch (e) {}
				// 档案信息自动同步到「我」的档案；新用户首次保存即创建
				let saved
				try {
					saved = await this.syncArchive(nickname)
				} catch (e) {
					uni.showToast({ title: '资料已保存，档案保存失败', icon: 'none' })
					setTimeout(() => uni.navigateBack(), 900)
					return
				}
				// 档案保存成功后同步生成星座解读落库；失败不影响已保存的资料与档案
				let savedTip = '保存成功'
				let delay = 600
				try {
					const localProfile = archiveToLocal(saved)
					if (localProfile) {
						uni.showLoading({ title: '生成星座解读中', mask: true })
						try {
							await syncProfileInterpretation({
								archiveId: saved.id,
								type: 'xingzuo',
								summary: buildConstellationSummary(localProfile)
							})
						} finally {
							uni.hideLoading()
						}
					}
				} catch (e) {
					savedTip = '资料已保存，星座解读稍后生成'
					delay = 1500
				}
				uni.showToast({
					title: savedTip,
					icon: savedTip === '保存成功' ? 'success' : 'none'
				})
				setTimeout(() => uni.navigateBack(), delay)
			}
		}
	}
</script>

<style>
	page {
		background-color: #f2f2f4;
	}
</style>

<style scoped>
	.page {
		position: relative;
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		background-color: #f2f2f4;
		color: #0b0b0c;
		font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue',
			'Microsoft YaHei', sans-serif;
	}

	.status-bar {
		height: var(--status-bar-height);
		flex-shrink: 0;
	}

	/* 顶部导航 */
	.nav {
		flex-shrink: 0;
		position: relative;
		display: flex;
		flex-direction: row;
		align-items: center;
		height: 88rpx;
		padding: 0 36rpx;
	}

	.back {
		width: 64rpx;
		height: 64rpx;
		display: flex;
		align-items: center;
		justify-content: flex-start;
	}

	.back-ico {
		font-size: 48rpx;
		line-height: 1;
		color: #0b0b0c;
	}

	.nav-title {
		position: absolute;
		left: 0;
		right: 0;
		text-align: center;
		font-size: 32rpx;
		font-weight: 700;
		color: #0b0b0c;
		pointer-events: none;
	}

	.nav-placeholder {
		width: 64rpx;
	}

	/* 头像（与添加档案页同款） */
	.avatar-section {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 40rpx 0 10rpx;
	}

	.avatar-wrap {
		width: 160rpx;
		height: 160rpx;
		border-radius: 80rpx;
		overflow: hidden;
		background: #ffffff;
		box-shadow: 0 6rpx 18rpx rgba(0, 0, 0, 0.06);
	}

	.avatar-img {
		width: 100%;
		height: 100%;
	}

	.avatar-hint {
		margin-top: 18rpx;
		font-size: 24rpx;
		color: #9a9aa0;
	}

	/* 表单 */
	.form {
		padding: 64rpx 56rpx 0;
		/* 底部留出固定保存按钮的高度，避免遮住最后的表单项 */
		padding-bottom: calc(200rpx + env(safe-area-inset-bottom));
	}

	.label {
		display: block;
		font-size: 28rpx;
		font-weight: 500;
		color: #0b0b0c;
		margin-bottom: 20rpx;
	}

	.label.gap {
		margin-top: 44rpx;
	}

	.ipt {
		width: 100%;
		height: 112rpx;
		box-sizing: border-box;
		background-color: #ffffff;
		border-radius: 999rpx;
		padding: 0 44rpx;
		font-size: 28rpx;
		color: #9a9aa0;
		box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
	}

	.ph {
		color: #b9b9be;
	}

	/* 性别选择行 */
	.gender-cell {
		width: 100%;
		height: 112rpx;
		box-sizing: border-box;
		background-color: #ffffff;
		border-radius: 999rpx;
		padding: 0 44rpx;
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
		box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
	}

	.cell-hover {
		opacity: 0.8;
	}

	.gender-value {
		font-size: 28rpx;
		color: #9a9aa0;
	}

	.gender-arrow {
		font-size: 36rpx;
		line-height: 1;
		color: #b9b9be;
	}

	/* 自定义出生地经纬度 */
	.coords-row {
		display: flex;
		flex-direction: row;
		justify-content: space-between;
		margin-top: 20rpx;
	}

	.coord-field {
		flex: 1;
		height: 88rpx;
		box-sizing: border-box;
		background-color: #ffffff;
		border-radius: 999rpx;
		padding: 0 32rpx;
		display: flex;
		flex-direction: row;
		align-items: center;
		box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
	}

	.coord-field:first-child {
		margin-right: 4%;
	}

	.coord-key {
		font-size: 24rpx;
		color: #6f6f75;
		margin-right: 12rpx;
		flex-shrink: 0;
	}

	.coord-ipt {
		flex: 1;
		font-size: 26rpx;
		color: #0b0b0c;
	}

	/* 自定义现居地输入框 */
	.ipt.mt {
		margin-top: 20rpx;
	}

	/* 保存按钮 */
	.save-wrap {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		padding: 24rpx 56rpx calc(40rpx + env(safe-area-inset-bottom));
	}

	.save-btn {
		height: 112rpx;
		background-color: #0b0b0c;
		border-radius: 999rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.save-hover {
		opacity: 0.85;
	}

	.save-txt {
		font-size: 32rpx;
		font-weight: 500;
		color: #ffffff;
	}
</style>
