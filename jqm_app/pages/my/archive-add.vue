<template>
	<view class="page">
		<page-nav title="添加档案" bg="#f5f6f8"></page-nav>

		<scroll-view class="page-scroll" scroll-y>
			<view class="page-inner">
				<!-- 头像 -->
				<view class="avatar-section">
					<view class="avatar-wrap" hover-class="tap-dim" @click="onChooseAvatar">
						<image v-if="form.avatar" class="avatar-img" :src="form.avatar" mode="aspectFill" />
						<view v-else class="avatar-placeholder">
							<image class="avatar-camera" :src="toSrc(SVG_CAMERA)" mode="aspectFit" />
						</view>
					</view>
					<text class="avatar-hint">{{ form.avatar ? '点击更换头像' : '上传头像' }}</text>
				</view>

				<!-- 表单 -->
				<view class="form-card">
					<!-- 姓名 -->
					<view class="form-row">
						<text class="form-label">姓名</text>
						<input class="form-input" v-model="form.name" type="text" maxlength="12"
							placeholder="请输入姓名" placeholder-class="form-placeholder" />
					</view>

					<!-- 关系 -->
					<picker mode="selector" :range="relationOptions" @change="onRelationChange">
						<view class="form-row">
							<text class="form-label">关系</text>
							<view class="form-value-wrap">
								<text class="form-value" :class="{ placeholder: !form.relation }">
									{{ form.relation || '请选择关系' }}
								</text>
								<text class="form-arrow">›</text>
							</view>
						</view>
					</picker>

					<!-- 性别 -->
					<picker mode="selector" :range="genderOptions" @change="onGenderChange">
						<view class="form-row">
							<text class="form-label">性别</text>
							<view class="form-value-wrap">
								<text class="form-value" :class="{ placeholder: !form.gender }">
									{{ form.gender || '请选择性别' }}
								</text>
								<text class="form-arrow">›</text>
							</view>
						</view>
					</picker>

					<!-- 出生日期 -->
					<picker mode="date" :value="form.birthDate" start="1900-01-01" end="2100-12-31"
						@change="onBirthDateChange">
						<view class="form-row">
							<text class="form-label">出生日期</text>
							<view class="form-value-wrap">
								<text class="form-value" :class="{ placeholder: !form.birthDate }">
									{{ form.birthDate || '请选择出生日期' }}
								</text>
								<text class="form-arrow">›</text>
							</view>
						</view>
					</picker>

					<!-- 出生时间 -->
					<picker mode="time" :value="form.birthTime" @change="onBirthTimeChange">
						<view class="form-row">
							<text class="form-label">出生时间</text>
							<view class="form-value-wrap">
								<text class="form-value" :class="{ placeholder: !form.birthTime }">
									{{ form.birthTime || '请选择出生时间' }}
								</text>
								<text class="form-arrow">›</text>
							</view>
						</view>
					</picker>

					<!-- 出生地点 -->
					<picker mode="selector" :range="birthCityRange" @change="onBirthCityChange">
						<view class="form-row">
							<text class="form-label">出生地点</text>
							<view class="form-value-wrap">
								<text class="form-value" :class="{ placeholder: !form.birthCity }">
									{{ form.birthCity || '请选择出生地点' }}
								</text>
								<text class="form-arrow">›</text>
							</view>
						</view>
					</picker>
					<view v-if="isCustomBirthCity" class="coords-row">
						<view class="coord-field">
							<text class="coord-label">纬度</text>
							<input class="coord-input" v-model="form.lat" type="digit" placeholder="如 30.57"
								placeholder-class="form-placeholder" />
						</view>
						<view class="coord-field">
							<text class="coord-label">经度</text>
							<input class="coord-input" v-model="form.lng" type="digit" placeholder="如 104.06"
								placeholder-class="form-placeholder" />
						</view>
					</view>

					<!-- 现居地 -->
					<picker mode="selector" :range="residenceRange" @change="onResidenceChange">
						<view class="form-row">
							<text class="form-label">现居地</text>
							<view class="form-value-wrap">
								<text class="form-value" :class="{ placeholder: !form.residenceCity }">
									{{ form.residenceCity || '请选择现居地' }}
								</text>
								<text class="form-arrow">›</text>
							</view>
						</view>
					</picker>
					<view v-if="isCustomResidence" class="residence-row">
						<input class="form-input" v-model="form.residenceCustom" type="text" maxlength="20"
							placeholder="请填写现居城市" placeholder-class="form-placeholder" />
					</view>

					<!-- 时区 -->
					<picker mode="selector" :range="timezoneOptions" @change="onTimezoneChange">
						<view class="form-row">
							<text class="form-label">时区</text>
							<view class="form-value-wrap">
								<text class="form-value" :class="{ placeholder: !form.timezone }">
									{{ form.timezone || '请选择时区' }}
								</text>
								<text class="form-arrow">›</text>
							</view>
						</view>
					</picker>

					<!-- 人格类型 -->
					<picker mode="selector" :range="mbtiLabels" @change="onMbtiChange">
						<view class="form-row form-row-last">
							<text class="form-label">人格类型</text>
							<view class="form-value-wrap">
								<text class="form-value" :class="{ placeholder: !form.mbti }">
									{{ mbtiDisplay || '请选择 MBTI 人格' }}
								</text>
								<text class="form-arrow">›</text>
							</view>
						</view>
					</picker>
				</view>

				<!-- 保存 -->
				<view class="save-btn" hover-class="tap-dim" @click="onSave">
					<text class="save-btn-text">{{ editingId ? '保存修改' : '保存档案' }}</text>
				</view>
				<view class="bottom-space"></view>
			</view>
		</scroll-view>
	</view>
</template>

<script>
	import pageNav from '@/pages/component/page-nav.vue'
	import { BASE_URL } from '@/config/env.js'
	import { useUserStore } from '@/store/user.js'
	import { CITIES } from '@/common/astro/data.js'
	import { listAstroArchives, saveAstroArchive, syncProfileInterpretation } from '@/api/community.js'
	import { archiveToLocal } from '@/utils/astroArchive.js'
	import { buildConstellationSummary } from '@/common/astro/constellationContent.js'

	const PROFILES_KEY = 'rikalm_astro_profiles_v1'
	const CUSTOM_BIRTH_CITY = '自定义坐标'
	const CUSTOM_RESIDENCE = '其他'

	// MBTI 全部 16 种人格（分组排列，保存时只存四字母代码）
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

	const SVG_CAMERA =
		"<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 24 24' fill='none' stroke='#9a9aa0' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'><path d='M4 8.5A2.5 2.5 0 0 1 6.5 6h1.2l1.1-1.6A1.5 1.5 0 0 1 10 3.8h4a1.5 1.5 0 0 1 1.2.6L16.3 6h1.2A2.5 2.5 0 0 1 20 8.5v8A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5z'/><circle cx='12' cy='12.2' r='3.2'/></svg>"

	const toSrc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

	function emptyForm() {
		// 下拉类字段不设默认值，由用户自主选择
		return {
			avatar: '',
			name: '',
			relation: '',
			gender: '',
			birthDate: '',
			birthTime: '',
			birthCity: '',
			lat: '',
			lng: '',
			residenceCity: '',
			residenceCustom: '',
			timezone: '',
			mbti: ''
		}
	}

	export default {
		components: {
			pageNav
		},
		data() {
			return {
				SVG_CAMERA,
				editingId: '',
				// 编辑旧本地档案（非数字 id）时记录原 id，保存成功后从本地清理
				legacyLocalId: '',
				form: emptyForm(),
				relationOptions: ['自己', '情侣', '家人', '朋友', '同事', '其他'],
				genderOptions: ['女', '男', '未指定'],
				birthCityRange: CITIES.map(item => item.name).concat([CUSTOM_BIRTH_CITY]),
				residenceRange: CITIES.map(item => item.name).concat([CUSTOM_RESIDENCE]),
				timezoneOptions: TIMEZONES,
				mbtiLabels: MBTI_TYPES.map(item => item.label),
				submitting: false
			}
		},
		computed: {
			toSrc() {
				return toSrc
			},
			isCustomBirthCity() {
				return this.form.birthCity === CUSTOM_BIRTH_CITY
			},
			isCustomResidence() {
				return this.form.residenceCity === CUSTOM_RESIDENCE
			},
			mbtiDisplay() {
				const hit = MBTI_TYPES.find(item => item.code === this.form.mbti)
				return hit ? hit.label : ''
			}
		},
		onLoad(options) {
			if (options && options.id) {
				this.editingId = String(options.id)
				this.fillForm(this.editingId)
			} else if (options && options.relation &&
				this.relationOptions.indexOf(options.relation) !== -1) {
				// 外部入口新建时的默认关系（如星座页档案入口默认「自己」）
				this.form.relation = options.relation
			}
			uni.setNavigationBarTitle({
				title: this.editingId ? '编辑档案' : '添加档案'
			})
		},
		methods: {
			async fillForm(id) {
				// 编辑模式：优先读服务端档案，读不到再回退本机缓存
				let record = null
				try {
					const list = await listAstroArchives()
					record = (list || []).find(item => item && String(item.id) === String(id)) || null
				} catch (e) {
					record = null
				}
				let fromLocal = false
				if (!record) {
					let stored = []
					try {
						stored = uni.getStorageSync(PROFILES_KEY) || []
					} catch (e) {}
					record = (Array.isArray(stored) ? stored : []).find(item => item && item.id === id) || null
					fromLocal = !!record
					// 服务端没有这条档案：旧本地档案转为新增保存（服务端生成数字 id）
					if (record && !/^\d+$/.test(String(id))) {
						this.legacyLocalId = String(id)
						this.editingId = ''
					}
				}
				if (!record) {
					uni.showToast({ title: '档案不存在', icon: 'none' })
					return
				}
				const city = fromLocal ? record.city : record.birthCity
				const lat = fromLocal ? record.lat : record.birthLat
				const lng = fromLocal ? record.lng : record.birthLng
				this.form = {
					avatar: record.avatar || '',
					name: record.name || '',
					relation: record.relation || '',
					gender: record.gender || '',
					birthDate: record.birthDate || '',
					birthTime: record.birthTime || '',
					birthCity: city || '',
					lat: lat !== undefined && lat !== null ? String(lat) : '',
					lng: lng !== undefined && lng !== null ? String(lng) : '',
					residenceCity: record.residenceCity || '',
					residenceCustom: '',
					timezone: record.timezone || '',
					mbti: record.mbti || ''
				}
				// 自定义出生地点/现居地标记为「自定义」并回填输入框
				if (this.form.birthCity && CITIES.every(item => item.name !== this.form.birthCity)) {
					this.form.birthCity = CUSTOM_BIRTH_CITY
				}
				if (this.form.residenceCity && CITIES.every(item => item.name !== this.form.residenceCity)) {
					this.form.residenceCustom = this.form.residenceCity
					this.form.residenceCity = CUSTOM_RESIDENCE
				}
			},
			onChooseAvatar() {
				uni.chooseImage({
					count: 1,
					sizeType: ['compressed'],
					success: (res) => {
						const path = (res.tempFilePaths || [])[0]
						if (path) this.uploadAvatar(path)
					}
				})
			},
			uploadAvatar(filePath) {
				const userStore = useUserStore()
				this.submitting = true
				uni.showLoading({ title: '上传中' })
				uni.uploadFile({
					url: BASE_URL + '/admin/admin_file/upload',
					filePath,
					name: 'file',
					header: userStore.token ? { Authorization: userStore.token } : {},
					success: (res) => {
						let body = {}
						try {
							body = JSON.parse(res.data) || {}
						} catch (e) {}
						if (res.statusCode === 200 && body.success && body.data && body.data.fileUrl) {
							this.form.avatar = body.data.fileUrl
						} else {
							uni.showToast({ title: body.message || '头像上传失败', icon: 'none' })
						}
					},
					fail: () => {
						uni.showToast({ title: '头像上传失败', icon: 'none' })
					},
					complete: () => {
						uni.hideLoading()
						this.submitting = false
					}
				})
			},
			onRelationChange(event) {
				this.form.relation = this.relationOptions[Number(event.detail.value)] || ''
			},
			onGenderChange(event) {
				this.form.gender = this.genderOptions[Number(event.detail.value)] || ''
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
			validate() {
				// 必填：姓名、性别、关系、出生日期；其余选填（填了才校验格式）
				const f = this.form
				if (!f.name.trim()) return '请输入姓名'
				if (!f.relation) return '请选择关系'
				if (!f.gender) return '请选择性别'
				if (!f.birthDate) return '请选择出生日期'
				if (f.birthCity) {
					const lat = Number(f.lat)
					const lng = Number(f.lng)
					if (!Number.isFinite(lat) || !Number.isFinite(lng) ||
						Math.abs(lat) > 90 || Math.abs(lng) > 180) {
						return '请填写正确的出生地经纬度'
					}
				}
				if (f.residenceCity === CUSTOM_RESIDENCE && !f.residenceCustom.trim()) return '请填写现居城市'
				return ''
			},
			async onSave() {
				if (this.submitting) return
				const error = this.validate()
				if (error) {
					uni.showToast({ title: error, icon: 'none' })
					return
				}
				const f = this.form
				const residenceName = f.residenceCity === CUSTOM_RESIDENCE
					? f.residenceCustom.trim()
					: f.residenceCity
				this.submitting = true
				let saved
				try {
					saved = await saveAstroArchive({
						id: this.editingId,
						avatar: f.avatar,
						name: f.name.trim(),
						relation: f.relation,
						gender: f.gender,
						birthDate: f.birthDate,
						birthTime: f.birthTime,
						birthCity: this.isCustomBirthCity ? CUSTOM_BIRTH_CITY : f.birthCity,
						birthLat: f.lat,
						birthLng: f.lng,
						residenceCity: residenceName,
						timezone: f.timezone,
						mbti: f.mbti
					})
				} catch (e) {
					// 失败提示已由 request 统一处理（如未登录 401 会跳登录页）
					this.submitting = false
					return
				}
				// 服务端保存成功后同步一份到本机，供星盘页/星座页离线排盘
				this.mirrorLocal(saved)
				// 资料保存后同步生成星座解读落库（资料未变化时后端直接复用）
				let delay = 600
				uni.showLoading({ title: '生成星座解读中', mask: true })
				try {
					const localProfile = archiveToLocal(saved)
					if (localProfile) {
						await syncProfileInterpretation({
							archiveId: saved.id,
							type: 'xingzuo',
							summary: buildConstellationSummary(localProfile)
						})
					}
					uni.hideLoading()
					uni.showToast({ title: this.editingId ? '已保存修改' : '档案已添加', icon: 'success' })
				} catch (e) {
					uni.hideLoading()
					delay = 1500
					uni.showToast({ title: '档案已保存，解读稍后生成', icon: 'none' })
				} finally {
					this.submitting = false
				}
				setTimeout(() => uni.navigateBack({}), delay)
			},
			/** 后端档案条目落到本地档案存储：按 id 覆盖，其余本地档案保留 */
			mirrorLocal(item) {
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
				let stored = []
				try {
					stored = uni.getStorageSync(PROFILES_KEY) || []
				} catch (e) {}
				if (!Array.isArray(stored)) stored = []
				// 旧本地档案（非数字 id）转为服务端档案后清理原记录
				if (this.legacyLocalId) {
					stored = stored.filter(item2 => !(item2 && item2.id === this.legacyLocalId))
					this.legacyLocalId = ''
				}
				const index = stored.findIndex(item2 => item2 && item2.id === record.id)
				if (index !== -1) {
					stored.splice(index, 1, record)
				} else {
					stored.push(record)
				}
				try {
					uni.setStorageSync(PROFILES_KEY, stored)
				} catch (e) {}
			}
		}
	}
</script>

<style scoped>
	.page {
		display: flex;
		flex-direction: column;
		height: 100vh;
		background: #f5f6f8;
	}

	.page-scroll {
		flex: 1;
		height: 0;
	}

	.page-inner {
		padding: 10rpx 30rpx 40rpx;
	}

	.tap-dim {
		opacity: 0.7;
	}

	/* 头像 */
	.avatar-section {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 40rpx 0 30rpx;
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

	.avatar-placeholder {
		width: 100%;
		height: 100%;
		display: flex;
		align-items: center;
		justify-content: center;
		background: #eceef2;
	}

	.avatar-camera {
		width: 56rpx;
		height: 56rpx;
	}

	.avatar-hint {
		margin-top: 18rpx;
		font-size: 24rpx;
		color: #9a9aa0;
	}

	/* 表单卡片 */
	.form-card {
		background: #ffffff;
		border-radius: 24rpx;
		padding: 8rpx 30rpx;
		box-shadow: 0 4rpx 14rpx rgba(0, 0, 0, 0.04);
	}

	.form-row {
		display: flex;
		flex-direction: row;
		align-items: center;
		padding: 30rpx 0;
		border-bottom: 1rpx solid #f2f2f4;
	}

	.form-row-last {
		border-bottom: none;
	}

	.form-label {
		width: 160rpx;
		font-size: 28rpx;
		color: #333333;
		flex-shrink: 0;
	}

	.form-input {
		flex: 1;
		font-size: 28rpx;
		color: #111111;
		text-align: right;
	}

	.form-placeholder {
		color: #c0c0c6;
	}

	.form-value-wrap {
		flex: 1;
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: flex-end;
	}

	.form-value {
		font-size: 28rpx;
		color: #111111;
		text-align: right;
	}

	.form-value.placeholder {
		color: #c0c0c6;
	}

	.form-arrow {
		margin-left: 12rpx;
		font-size: 30rpx;
		color: #c5c5ca;
	}

	/* 自定义出生地经纬度 */
	.coords-row {
		display: flex;
		flex-direction: row;
		padding: 6rpx 0 24rpx;
		border-bottom: 1rpx solid #f2f2f4;
	}

	.coord-field {
		flex: 1;
		display: flex;
		flex-direction: row;
		align-items: center;
		background: #f5f6f8;
		border-radius: 14rpx;
		padding: 14rpx 20rpx;
		margin-right: 16rpx;
	}

	.coord-field:last-child {
		margin-right: 0;
	}

	.coord-label {
		font-size: 24rpx;
		color: #9a9aa0;
		margin-right: 14rpx;
		flex-shrink: 0;
	}

	.coord-input {
		flex: 1;
		font-size: 26rpx;
		color: #111111;
	}

	/* 自定义现居地 */
	.residence-row {
		padding: 6rpx 0 24rpx;
		border-bottom: 1rpx solid #f2f2f4;
	}

	/* 保存按钮 */
	.save-btn {
		margin-top: 50rpx;
		height: 92rpx;
		border-radius: 999rpx;
		background: #0b0b0c;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.save-btn-text {
		font-size: 30rpx;
		font-weight: 600;
		color: #ffffff;
	}

	.bottom-space {
		height: 40rpx;
	}
</style>
