<template>
	<view class="astro-page">
		<view class="sky" aria-hidden="true">
			<view class="sky-glow sky-glow-a"></view>
			<view class="sky-glow sky-glow-b"></view>
			<view class="sky-stars"></view>
			<text class="sky-symbol sky-symbol-a">✦</text>
			<text class="sky-symbol sky-symbol-b">✧</text>
			<text class="sky-symbol sky-symbol-c">⋆</text>
		</view>

		<view class="topbar">
			<view class="topbar-side">
				<view class="nav-btn" hover-class="tap-dim" @click="goBack">
					<text class="nav-chevron">‹</text>
				</view>
			</view>
			<view class="topbar-center">
				<text class="topbar-kicker">RIKALM · ASTROLOGY</text>
				<text class="topbar-title">星盘</text>
			</view>
			<view class="topbar-side topbar-side-right">
				<view v-if="profiles.length" class="topbar-pill" hover-class="tap-dim" @click="openProfiles">
					<text>档案</text>
				</view>
			</view>
		</view>

		<scroll-view scroll-y class="content" :show-scrollbar="false">
			<view v-if="displayChart" class="content-inner">
				<view class="profile-head">
					<view class="avatar">
						<text>{{ avatarText }}</text>
					</view>
					<view class="profile-text">
						<text class="profile-name">{{ profileDisplayName }}</text>
						<text class="profile-meta">{{ birthSummary }}</text>
					</view>
					<view class="profile-switch" hover-class="tap-dim" @click="onProfileSwitch">
						<text>{{ isDemo ? '填入我的生辰' : '切换' }}</text>
						<text class="profile-caret">›</text>
					</view>
				</view>

				<view class="chart-hero">
					<text class="chart-hero-eyebrow">{{ isDemo ? 'SAMPLE NATAL CHART' : 'NATAL CHART' }}</text>
					<text class="chart-hero-title">{{ heroTitle }}</text>
					<text class="chart-hero-sub">{{ displayChart.signatureText }}</text>
				</view>

				<view v-if="isDemo" class="demo-callout" hover-class="tap-dim" @click="openForm(null)">
					<text class="demo-callout-star">✦</text>
					<view class="demo-callout-main">
						<text class="demo-callout-title">输入你的出生时间，生成专属本命盘</text>
						<text class="demo-callout-desc">现在看到的是一张示例盘，答案藏在你的生辰里</text>
					</view>
					<text class="demo-callout-arrow">→</text>
				</view>

				<view class="chart-toolbar">
					<text class="chart-toolbar-title">本命盘</text>
					<view class="mode-tabs">
						<text class="mode-tab" :class="{ active: mode === 'modern' }" @click="setMode('modern')">现代</text>
						<text class="mode-tab" :class="{ active: mode === 'classical' }" @click="setMode('classical')">古典</text>
					</view>
					<text class="chart-tool-link" @click="openSheet('params')">参数</text>
					<view class="chart-tool-cta" hover-class="tap-dim" @click="openSheet('readings')">
						<text>解读列表</text>
						<text class="chart-tool-arrow">›</text>
					</view>
				</view>

				<view class="wheel-wrap">
					<view class="wheel-halo"></view>
					<image class="wheel-image" :src="wheelDataUri" mode="aspectFit"></image>
					<view v-if="isDemo" class="wheel-demo-chip"><text>示例盘</text></view>
				</view>
				<view class="chart-meta-line">
					<text>{{ displayChart.houseSystemLabel }} · {{ displayChart.zodiacLabel }} · {{ displayChart.utcOffsetText }}</text>
				</view>

				<view class="quick-placement-row">
					<view v-for="item in keyPlacements" :key="'quick-' + item.key" class="quick-placement">
						<text class="quick-glyph" :class="{ 'quick-glyph-axis': item.kind === 'angle' }" :style="{ color: item.color }">{{ item.glyph }}</text>
						<view class="quick-main">
							<text class="quick-label">{{ item.name }}</text>
							<text class="quick-sign">{{ item.signName }}</text>
							<text class="quick-degree">{{ item.degreeText }}</text>
						</view>
					</view>
				</view>

				<view class="summary-card glass">
					<view class="summary-top">
						<text class="section-kicker">YOUR COSMIC COORDINATES</text>
						<text class="glass-star">✧</text>
					</view>
					<text class="summary-quote">{{ displayChart.signatureText }}</text>
					<text class="summary-body">{{ readingIntro }}</text>
					<view class="keyword-row">
						<text v-for="word in signatureKeywords" :key="word" class="keyword"># {{ word }}</text>
						<text class="keyword"># {{ displayChart.chartRulerName }}守护</text>
					</view>
				</view>

				<view class="section-head">
					<text class="section-head-title">行星落点</text>
					<text class="section-head-link" @click="openSheet('params')">完整参数 →</text>
				</view>
				<view class="placement-card glass">
					<view v-for="p in previewPlacements" :key="'preview-' + p.key" class="placement-row">
						<text class="placement-glyph" :style="{ color: p.color }">{{ p.glyph }}</text>
						<text class="placement-name">{{ p.name }}</text>
						<text class="placement-sign">{{ p.signName }} {{ p.degreeText }}</text>
						<text class="placement-house">{{ p.houseId ? p.houseId + '宫' : '' }}</text>
						<text class="placement-retro" :class="{ show: p.retrograde }">R</text>
					</view>
				</view>

				<view v-if="readingPreview" class="section-head">
					<text class="section-head-title">本命解读</text>
					<text class="section-head-link" @click="openSheet('readings')">全部解读 →</text>
				</view>
				<view v-if="readingPreview" class="reading-preview glass" hover-class="tap-dim" @click="openSheet('readings')">
					<text class="reading-preview-glyph" :style="{ color: readingPreview.color }">{{ readingPreview.glyph }}</text>
					<view class="reading-preview-body">
						<text class="reading-preview-kicker">{{ readingPreview.eyebrow }}</text>
						<text class="reading-preview-title">{{ readingPreview.title }}</text>
						<text class="reading-preview-text">{{ readingPreviewShort }}</text>
						<text class="reading-more">展开完整解读 →</text>
					</view>
				</view>

				<view class="astro-disclaimer">
					<text>星盘是一面照见自己的镜子，而不是命运的判决。愿它陪你看见自己的光，也温柔地看见需要练习的地方。</text>
				</view>
				<view class="bottom-space"></view>
			</view>
		</scroll-view>

		<!-- 星盘参数 / 解读 / 档案 / 生辰表单 底部抽屉 -->
		<view v-if="sheet" class="sheet-mask" @click="closeSheet">
			<view class="sheet-panel" :class="'sheet-' + sheet" @click.stop>
				<view class="sheet-grabber"></view>
				<view class="sheet-head">
					<view class="sheet-heading">
						<text class="sheet-kicker">{{ sheetKicker }}</text>
						<text class="sheet-title">{{ sheetTitle }}</text>
					</view>
					<view class="sheet-close" hover-class="tap-dim" @click="closeSheet"><text>×</text></view>
				</view>

				<scroll-view scroll-y class="sheet-scroll" :show-scrollbar="false">
					<view v-if="sheet === 'params'" class="sheet-body">
						<view class="param-context">
							<view class="param-context-chip"><text>{{ displayChart.modeLabel }}盘参数</text></view>
							<text class="param-context-text">{{ displayChart.houseSystemLabel }} · {{ displayChart.zodiacLabel }}</text>
						</view>

						<view class="param-block">
							<view class="block-title-row">
								<text class="block-title">行星信息</text>
								<text class="block-note">星体 · 星座度数 · 宫位 · 逆行</text>
							</view>
							<view class="param-table">
								<view class="table-row table-head param-cols">
									<text class="col param-object">星体</text>
									<text class="col param-sign">星座度数</text>
									<text class="col param-house">宫位</text>
									<text class="col param-retro">逆行</text>
								</view>
								<view v-for="p in displayChart.placements" :key="'param-' + p.key" class="table-row param-cols">
									<view class="col param-object">
										<text class="cell-glyph" :class="{ 'cell-glyph-axis': p.kind === 'angle' }" :style="{ color: p.color }">{{ p.glyph }}</text>
										<text class="cell-name">{{ p.name }}</text>
									</view>
									<text class="col param-sign">{{ p.signName }} {{ p.degreeText }}</text>
									<text class="col param-house">{{ p.houseId ? p.houseId + '宫' : '—' }}</text>
									<text class="col param-retro" :class="{ on: p.retrograde }">{{ p.retrograde ? 'R' : '—' }}</text>
								</view>
							</view>
						</view>

						<view class="param-block">
							<view class="block-title-row">
								<text class="block-title">宫位信息</text>
								<text class="block-note">{{ displayChart.houseSystemLabel }}</text>
							</view>
							<view class="param-table">
								<view class="table-row table-head param-cols">
									<text class="col house-id">宫位</text>
									<text class="col house-cusp">宫头星座度数</text>
									<text class="col house-ruler">宫主星</text>
								</view>
								<view v-for="h in displayChart.houses" :key="'house-' + h.id" class="table-row param-cols">
									<text class="col house-id">{{ h.id }}宫</text>
									<text class="col house-cusp">{{ h.signName }} {{ h.degreeText }}</text>
									<view class="col house-ruler">
										<text class="house-ruler-glyph" :style="{ color: h.rulerColor }">{{ h.rulerGlyph }}</text>
										<text>{{ h.rulerName }}</text>
									</view>
								</view>
							</view>
						</view>

						<view class="param-block">
							<view class="block-title-row">
								<text class="block-title">相位信息</text>
								<text class="block-note">共 {{ displayChart.aspects.length }} 组主要相位</text>
							</view>
							<view class="aspect-table">
								<view v-for="a in displayChart.aspects" :key="'aspect-' + a.id" class="aspect-row">
									<view class="aspect-symbols">
										<text :style="{ color: a.p1Color }">{{ a.p1Glyph }}</text>
										<text class="aspect-short" :style="{ color: a.color }">{{ a.short }}</text>
										<text :style="{ color: a.p2Color }">{{ a.p2Glyph }}</text>
									</view>
									<text class="aspect-pair">{{ a.p1Name }} · {{ a.p2Name }}</text>
									<text class="aspect-orb">{{ a.orbText }}</text>
								</view>
							</view>
						</view>
						<text class="sheet-footnote">主要相位容许度：合相 8° · 六合 5° · 刑相 7° · 拱相 7° · 冲相 8°。容许度越小，格局越集中。</text>
					</view>

					<view v-else-if="sheet === 'readings'" class="sheet-body">
						<view class="reading-intro-card">
							<text class="reading-intro-kicker">YOUR NATAL STORY</text>
							<text class="reading-intro-text">{{ readingIntro }}</text>
						</view>
						<view class="reading-filter-row">
							<view v-for="item in readingFilters" :key="item.key" class="reading-filter"
								:class="{ active: readingFilter === item.key }" @click="readingFilter = item.key">
								<text>{{ item.label }}</text>
								<text class="reading-filter-count">{{ readingCounts[item.key] || 0 }}</text>
							</view>
						</view>
						<view v-for="r in filteredReadings" :key="'reading-' + r.id" class="reading-item">
							<view class="reading-item-head">
								<text class="reading-glyph" :style="{ color: r.color }">{{ r.glyph }}</text>
								<text v-if="r.secondaryGlyph" class="reading-glyph secondary" :style="{ color: r.secondaryColor }">{{ r.secondaryGlyph }}</text>
								<text class="reading-eyebrow">{{ r.eyebrow }}</text>
							</view>
							<text class="reading-title">{{ r.title }}</text>
							<text class="reading-text">{{ r.text }}</text>
						</view>
						<text class="sheet-footnote">以上解读依据你的出生时间、地点与本盘落点生成，仅供自我探索与娱乐参考。</text>
					</view>

					<view v-else-if="sheet === 'profiles'" class="sheet-body">
						<view v-for="p in profiles" :key="'profile-' + p.id" class="profile-list-item"
							:class="{ active: p.id === activeId }" @click="switchProfile(p.id)">
							<view class="profile-list-avatar"><text>{{ avatarOf(p) }}</text></view>
							<view class="profile-list-main">
								<text class="profile-list-name">{{ p.name }}</text>
								<text class="profile-list-meta">{{ summaryOf(p) }}</text>
							</view>
							<view class="profile-list-actions">
								<text class="profile-action" @click.stop="editProfile(p)">编辑</text>
								<text class="profile-action danger" @click.stop="removeProfile(p)">移除</text>
							</view>
						</view>
						<view class="sheet-add-btn" hover-class="tap-dim" @click="openForm(null)">
							<text class="sheet-add-plus">＋</text>
							<text>新建星盘档案</text>
						</view>
						<text class="sheet-tip">档案仅保存在当前设备，可随时编辑或删除。</text>
					</view>

					<view v-else-if="sheet === 'form'" class="sheet-body form-body">
						<view class="form-field">
							<text class="field-label">称呼</text>
							<input class="field-input" v-model="form.name" type="text" maxlength="12"
								placeholder="给这张星盘取个名字" placeholder-class="field-placeholder" />
						</view>
						<view class="form-field">
							<text class="field-label">性别</text>
							<view class="gender-row">
								<view v-for="item in genderOptions" :key="'gender-' + item" class="gender-chip"
									:class="{ active: form.gender === item }" @click="form.gender = item">
									<text>{{ item }}</text>
								</view>
							</view>
						</view>
						<view class="form-row">
							<view class="form-field">
								<text class="field-label">出生日期</text>
								<picker mode="date" :value="form.birthDate" start="1900-01-01" end="2100-12-31" @change="onBirthDateChange">
									<view class="field-picker">
										<text>{{ form.birthDate }}</text>
										<text class="field-picker-arrow">⌄</text>
									</view>
								</picker>
							</view>
							<view class="form-field">
								<text class="field-label">出生时间</text>
								<picker mode="time" :value="form.birthTime" @change="onBirthTimeChange">
									<view class="field-picker">
										<text>{{ form.birthTime }}</text>
										<text class="field-picker-arrow">⌄</text>
									</view>
								</picker>
							</view>
						</view>
						<view class="form-field">
							<text class="field-label">出生地点</text>
							<picker mode="selector" :range="cityPickerRange" :value="formCityIndex" @change="onCityChange">
								<view class="field-picker">
									<text>{{ form.city }}</text>
									<text class="field-picker-arrow">⌄</text>
								</view>
							</picker>
							<view v-if="isCustomCity" class="coords-row">
								<view class="coord-field">
									<text class="field-label">经度</text>
									<input class="field-input" v-model="form.lng" type="text" placeholder="如 104.07" />
								</view>
								<view class="coord-field">
									<text class="field-label">纬度</text>
									<input class="field-input" v-model="form.lat" type="text" placeholder="如 30.57" />
								</view>
							</view>
							<text class="field-hint">{{ isCustomCity ? '东经、北纬为正，西经、南纬为负。请填写十进制度数。' : '按出生地点当地时间排盘，并自动处理当地夏令时。' }}</text>
						</view>
						<view class="form-note">
							<text>出生时间越准确，上升星座与宫位的落点越准确。不知道具体时间时，可以先按大致时间生成。</text>
						</view>
						<view class="form-primary-btn" hover-class="tap-dim" @click="saveForm">
							<text>{{ formEditingId ? '保存修改' : '生成我的星盘' }}</text>
							<text class="form-btn-arrow">→</text>
						</view>
						<view class="form-bottom-space"></view>
					</view>
				</scroll-view>
			</view>
		</view>
	</view>
</template>

<script>
import { computeChart, getReadingIntro, getSignatureKeywords } from '@/common/astro/chart.js'
import { buildReadings, filterReadings, READING_FILTERS } from '@/common/astro/interpretations.js'
import { buildWheelSvg, svgToDataUri } from '@/common/astro/wheelSvg.js'
import { CITIES, CUSTOM_CITY, DEMO_PROFILE } from '@/common/astro/data.js'

const PROFILES_KEY = 'rikalm_astro_profiles_v1'
const ACTIVE_KEY = 'rikalm_astro_active_profile_v1'

function newProfileForm() {
	return {
		name: '',
		gender: '女',
		birthDate: '1995-06-15',
		birthTime: '08:30',
		city: '成都',
		lat: 30.5728,
		lng: 104.0668
	}
}

function copyObject(value) {
	return JSON.parse(JSON.stringify(value))
}

function formatProfileSummary(profile) {
	if (!profile) return ''
	return String(profile.birthDate || '').replace(/-/g, '.') + ' ' + (profile.birthTime || '') +
		' · ' + (profile.city || '')
}

export default {
	data() {
		return {
			ready: false,
			profiles: [],
			activeId: '',
			mode: 'modern',
			sheet: '',
			formBackTo: '',
			formEditingId: '',
			form: newProfileForm(),
			genderOptions: ['女', '男', '未指定'],
			cityPickerRange: CITIES.map(item => item.name).concat([CUSTOM_CITY]),
			readingFilters: READING_FILTERS,
			readingFilter: 'core',
			pendingView: ''
		}
	},
	computed: {
		activeProfile() {
			return this.profiles.find(item => item.id === this.activeId) || null
		},
		chart() {
			if (!this.activeProfile) return null
			try {
				return computeChart(this.activeProfile, this.mode)
			} catch (e) {
				return null
			}
		},
		demoChart() {
			return computeChart(DEMO_PROFILE, this.mode)
		},
		displayChart() {
			return this.chart || this.demoChart
		},
		isDemo() {
			return !this.activeProfile
		},
		wheelDataUri() {
			if (!this.displayChart) return ''
			return svgToDataUri(buildWheelSvg(this.displayChart))
		},
		profileDisplayName() {
			return this.activeProfile ? this.activeProfile.name : '星盘示例'
		},
		birthSummary() {
			const profile = this.activeProfile || DEMO_PROFILE
			return formatProfileSummary(profile)
		},
		avatarText() {
			const name = this.activeProfile ? this.activeProfile.name : '示例'
			const first = String(name || '').trim().slice(0, 1)
			return first ? first.toUpperCase() : '星'
		},
		heroTitle() {
			const chart = this.displayChart
			if (!chart) return ''
			return '太阳' + chart.sun.signShort + ' · 月亮' + chart.moon.signShort + ' · 上升' + chart.ascendant.signShort
		},
		readingIntro() {
			return getReadingIntro(this.displayChart)
		},
		signatureKeywords() {
			return getSignatureKeywords(this.displayChart)
		},
		keyPlacements() {
			const chart = this.displayChart
			if (!chart) return []
			return [chart.sun, chart.moon, chart.ascendant]
		},
		previewPlacements() {
			const chart = this.displayChart
			if (!chart) return []
			return chart.placements.filter(item => item.kind !== 'angle').slice(0, 6)
		},
		readings() {
			return buildReadings(this.displayChart)
		},
		filteredReadings() {
			return filterReadings(this.readings, this.readingFilter)
		},
		readingCounts() {
			const counts = { core: 0, planet: 0, aspect: 0, all: this.readings.length }
			this.readings.forEach(item => {
				if (counts[item.category] !== undefined) counts[item.category]++
			})
			return counts
		},
		readingPreview() {
			return this.readings.find(item => item.id === 'core-sun') || this.readings[0] || null
		},
		readingPreviewShort() {
			const preview = this.readingPreview
			if (!preview) return ''
			const text = preview.text || ''
			return text.length > 86 ? text.slice(0, 86) + '…' : text
		},
		formCityIndex() {
			const index = CITIES.findIndex(item => item.name === this.form.city)
			return index < 0 ? CITIES.length : index
		},
		isCustomCity() {
			return this.form.city === CUSTOM_CITY
		},
		sheetTitle() {
			if (this.sheet === 'params') return '本命盘参数'
			if (this.sheet === 'readings') return '本命解读'
			if (this.sheet === 'profiles') return '星盘档案'
			if (this.sheet === 'form') return this.formEditingId ? '编辑星盘档案' : '新建星盘档案'
			return ''
		},
		sheetKicker() {
			if (this.sheet === 'params') return 'NATAL POSITIONS'
			if (this.sheet === 'readings') return 'NATAL INTERPRETATION'
			if (this.sheet === 'profiles' || this.sheet === 'form') return 'BIRTH RECORD'
			return ''
		}
	},
	onLoad(options) {
		this.pendingView = (options && options.view) || ''
		this.loadProfiles()
		this.ready = true
		if (this.pendingView === 'reading' && this.profiles.length) {
			this.$nextTick(() => { this.openSheet('readings') })
		}
	},
	onBackPress() {
		if (this.sheet) {
			this.closeSheet()
			return true
		}
		return false
	},
	methods: {
		loadProfiles() {
			let stored = []
			let active = ''
			try {
				stored = uni.getStorageSync(PROFILES_KEY) || []
				active = uni.getStorageSync(ACTIVE_KEY) || ''
			} catch (e) {}
			if (!Array.isArray(stored)) stored = []
			const valid = stored.filter(item => {
				if (!item || !item.id || !item.birthDate || !item.birthTime) return false
				try {
					computeChart(item)
					return true
				} catch (e) {
					return false
				}
			}).slice(0, 12)
			this.profiles = valid.map(item => copyObject(item))
			this.activeId = valid.some(item => item.id === active) ? active : (valid[0] ? valid[0].id : '')
		},
		persistProfiles() {
			try {
				uni.setStorageSync(PROFILES_KEY, copyObject(this.profiles))
				uni.setStorageSync(ACTIVE_KEY, this.activeId)
			} catch (e) {
				uni.showToast({ title: '档案保存失败，请检查存储空间', icon: 'none' })
			}
		},
		goBack() {
			if (this.sheet) {
				this.closeSheet()
				return
			}
			const pages = getCurrentPages()
			if (pages.length > 1) {
				uni.navigateBack()
			} else {
				uni.reLaunch({ url: '/pages/community/community' })
			}
		},
		setMode(mode) {
			if (this.mode !== mode) this.mode = mode
		},
		openSheet(name) {
			this.sheet = name
		},
		closeSheet() {
			if (this.sheet === 'form' && this.formBackTo === 'profiles') {
				this.sheet = 'profiles'
				return
			}
			this.sheet = ''
		},
		onProfileSwitch() {
			if (this.isDemo) {
				this.openForm(null)
			} else {
				this.openProfiles()
			}
		},
		openProfiles() {
			if (!this.profiles.length) {
				this.openForm(null)
				return
			}
			this.sheet = 'profiles'
		},
		avatarOf(profile) {
			const first = String((profile && profile.name) || '').trim().slice(0, 1)
			return first ? first.toUpperCase() : '星'
		},
		summaryOf(profile) {
			return formatProfileSummary(profile)
		},
		openForm(profile) {
			this.formBackTo = this.sheet === 'profiles' ? 'profiles' : ''
			if (profile) {
				this.formEditingId = profile.id
				this.form = Object.assign(newProfileForm(), copyObject(profile))
			} else {
				this.formEditingId = ''
				this.form = newProfileForm()
			}
			this.sheet = 'form'
		},
		editProfile(profile) {
			this.openForm(profile)
		},
		onBirthDateChange(event) {
			this.form.birthDate = event.detail.value
		},
		onBirthTimeChange(event) {
			this.form.birthTime = event.detail.value
		},
		onCityChange(event) {
			const index = Number(event.detail.value)
			if (index < CITIES.length) {
				const city = CITIES[index]
				this.form.city = city.name
				this.form.lat = city.lat
				this.form.lng = city.lng
			} else {
				this.form.city = CUSTOM_CITY
			}
		},
		saveForm() {
			const name = String(this.form.name || '').trim() || '我的星盘'
			const lat = Number(this.form.lat)
			const lng = Number(this.form.lng)
			if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
				uni.showToast({ title: '请填写正确的经纬度', icon: 'none' })
				return
			}
			const saved = {
				id: this.formEditingId || ('astro-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 100000).toString(36)),
				name,
				gender: this.form.gender,
				birthDate: this.form.birthDate,
				birthTime: this.form.birthTime,
				city: this.isCustomCity ? '自定义坐标' : this.form.city,
				lat,
				lng
			}
			try {
				computeChart(saved)
			} catch (e) {
				uni.showToast({ title: e.message || '排盘失败，请检查出生信息', icon: 'none' })
				return
			}
			if (this.formEditingId) {
				this.profiles = this.profiles.map(item => item.id === saved.id ? saved : item)
			} else {
				if (this.profiles.length >= 12) {
					uni.showToast({ title: '最多保存 12 个星盘档案', icon: 'none' })
					return
				}
				this.profiles = this.profiles.concat([saved])
			}
			this.activeId = saved.id
			this.mode = 'modern'
			this.persistProfiles()
			this.sheet = ''
			this.formBackTo = ''
			this.$nextTick(() => {
				uni.showToast({ title: '星盘已生成', icon: 'none' })
			})
		},
		switchProfile(id) {
			if (!this.profiles.some(item => item.id === id)) return
			this.activeId = id
			this.mode = 'modern'
			this.persistProfiles()
			this.sheet = ''
		},
		removeProfile(profile) {
			uni.showModal({
				title: '移除星盘档案',
				content: '确定移除「' + profile.name + '」吗？移除后需要重新输入生辰。',
				confirmText: '移除',
				confirmColor: '#f4a37e',
				success: res => {
					if (!res.confirm) return
					this.profiles = this.profiles.filter(item => item.id !== profile.id)
					if (this.activeId === profile.id) {
						this.activeId = this.profiles[0] ? this.profiles[0].id : ''
					}
					this.persistProfiles()
					if (!this.profiles.length) this.sheet = ''
				}
			})
		}
	}
}
</script>

<style scoped>
@font-face {
	font-family: 'Rikalm Astro Glyphs';
	src: url('/static/fonts/astro-symbols.woff2') format('woff2');
	font-weight: 400;
	font-style: normal;
	font-display: swap;
}

.astro-page {
	position: relative;
	display: flex;
	flex-direction: column;
	height: 100vh;
	overflow: hidden;
	box-sizing: border-box;
	color: #f1e6d2;
	background-color: #070512;
	background-image: linear-gradient(180deg, #171132 0%, #0d0922 42%, #070511 100%);
	font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.sky {
	position: absolute;
	left: 0;
	top: 0;
	right: 0;
	bottom: 0;
	overflow: hidden;
	pointer-events: none;
}

.sky-glow {
	position: absolute;
	border-radius: 50%;
}

.sky-glow-a {
	left: -280rpx;
	top: -200rpx;
	width: 800rpx;
	height: 800rpx;
	background: radial-gradient(circle, rgba(110, 83, 239, 0.24), rgba(110, 83, 239, 0) 68%);
}

.sky-glow-b {
	right: -260rpx;
	top: 400rpx;
	width: 680rpx;
	height: 680rpx;
	background: radial-gradient(circle, rgba(97, 172, 214, 0.12), rgba(97, 172, 214, 0) 68%);
}

.sky-stars {
	position: absolute;
	left: 0;
	top: 0;
	right: 0;
	bottom: 0;
	opacity: 0.65;
	background-repeat: no-repeat;
	background-image:
		radial-gradient(circle at 12% 19%, rgba(255, 255, 255, 0.8) 0 1px, transparent 1.8px),
		radial-gradient(circle at 81% 12%, rgba(255, 235, 198, 0.8) 0 1px, transparent 1.8px),
		radial-gradient(circle at 68% 28%, rgba(212, 206, 255, 0.65) 0 1px, transparent 1.8px),
		radial-gradient(circle at 22% 48%, rgba(255, 255, 255, 0.55) 0 1px, transparent 1.8px),
		radial-gradient(circle at 91% 57%, rgba(255, 233, 190, 0.6) 0 1px, transparent 1.8px),
		radial-gradient(circle at 36% 83%, rgba(205, 208, 255, 0.6) 0 1px, transparent 1.8px),
		radial-gradient(circle at 73% 77%, rgba(255, 255, 255, 0.45) 0 1px, transparent 1.8px),
		radial-gradient(circle at 9% 88%, rgba(255, 235, 204, 0.55) 0 1px, transparent 1.8px),
		radial-gradient(circle at 51% 9%, rgba(255, 255, 255, 0.5) 0 1px, transparent 1.8px),
		radial-gradient(circle at 59% 93%, rgba(255, 255, 255, 0.42) 0 1px, transparent 1.8px);
}

.sky-symbol {
	position: absolute;
	color: rgba(232, 208, 166, 0.35);
	font-size: 32rpx;
}

.sky-symbol-a {
	right: 72rpx;
	top: 220rpx;
	font-size: 24rpx;
}

.sky-symbol-b {
	left: 36rpx;
	top: 388rpx;
	font-size: 22rpx;
}

.sky-symbol-c {
	right: 46rpx;
	top: 590rpx;
	font-size: 30rpx;
}

.tap-dim {
	opacity: 0.65;
}

.topbar {
	position: relative;
	z-index: 5;
	flex-shrink: 0;
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: calc(var(--status-bar-height, 0px) + 20rpx) 26rpx 14rpx;
	box-sizing: border-box;
}

.topbar-side {
	width: 140rpx;
	display: flex;
	align-items: center;
}

.topbar-side-right {
	justify-content: flex-end;
}

.topbar-center {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
	text-align: center;
}

.topbar-kicker {
	font-size: 15rpx;
	letter-spacing: 4rpx;
	color: #9487b8;
	line-height: 1.3;
}

.topbar-title {
	margin-top: 5rpx;
	font-family: 'Songti SC', 'STSong', 'Noto Serif SC', serif;
	font-size: 35rpx;
	font-weight: 600;
	letter-spacing: 5rpx;
	color: #f3e4c8;
	line-height: 1.25;
}

.nav-btn {
	width: 68rpx;
	height: 64rpx;
	display: flex;
	align-items: center;
	justify-content: flex-start;
	color: #f0dfc3;
}

.nav-chevron {
	font-size: 66rpx;
	font-weight: 200;
	line-height: 0.9;
	margin-top: -8rpx;
}

.topbar-pill {
	padding: 12rpx 24rpx;
	border-radius: 999rpx;
	border: 1rpx solid rgba(228, 204, 159, 0.28);
	background: rgba(255, 255, 255, 0.04);
	font-size: 23rpx;
	letter-spacing: 2rpx;
	color: #dfcba7;
	line-height: 1;
}

.content {
	position: relative;
	z-index: 1;
	flex: 1;
	height: 0;
	min-height: 0;
	box-sizing: border-box;
}

.content-inner {
	padding: 4rpx 28rpx 0;
	box-sizing: border-box;
}

.profile-head {
	display: flex;
	align-items: center;
	padding-top: 10rpx;
}

.avatar {
	width: 76rpx;
	height: 76rpx;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
	background: linear-gradient(140deg, #ead4a8 0%, #b694c8 55%, #8471dc 100%);
	box-shadow: 0 0 28rpx rgba(195, 155, 224, 0.28);
	color: #221934;
	font-family: 'Songti SC', 'STSong', serif;
	font-size: 33rpx;
	font-weight: 700;
}

.profile-text {
	flex: 1;
	min-width: 0;
	margin-left: 20rpx;
	display: flex;
	flex-direction: column;
}

.profile-name {
	font-size: 30rpx;
	font-weight: 600;
	color: #f1e5d2;
	line-height: 1.4;
}

.profile-meta {
	font-size: 21rpx;
	color: #9f93bf;
	line-height: 1.5;
	margin-top: 4rpx;
}

.profile-switch {
	display: flex;
	align-items: center;
	flex-shrink: 0;
	padding: 16rpx 0 16rpx 22rpx;
	font-size: 23rpx;
	color: #d5bf99;
}

.profile-caret {
	margin-left: 7rpx;
	font-size: 29rpx;
	line-height: 1;
	color: #ac9bc9;
}

.chart-hero {
	padding: 40rpx 10rpx 0;
	display: flex;
	flex-direction: column;
	align-items: center;
	text-align: center;
}

.chart-hero-eyebrow {
	font-size: 17rpx;
	letter-spacing: 4rpx;
	color: #9084b3;
	line-height: 1.5;
}

.chart-hero-title {
	margin-top: 15rpx;
	font-family: 'Songti SC', 'STSong', 'Noto Serif SC', serif;
	font-size: 38rpx;
	font-weight: 600;
	letter-spacing: 1rpx;
	color: #f4e5ca;
	line-height: 1.5;
}

.chart-hero-sub {
	margin-top: 12rpx;
	font-size: 24rpx;
	line-height: 1.65;
	color: #b9abc9;
}

.demo-callout {
	display: flex;
	align-items: center;
	margin-top: 24rpx;
	padding: 20rpx 22rpx;
	border-radius: 24rpx;
	background: linear-gradient(120deg, rgba(205, 165, 99, 0.16), rgba(118, 95, 211, 0.16));
	border: 1rpx solid rgba(228, 200, 148, 0.28);
}

.demo-callout-star {
	flex-shrink: 0;
	margin-right: 16rpx;
	font-size: 30rpx;
	color: #e4c488;
}

.demo-callout-main {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
}

.demo-callout-title {
	font-size: 25rpx;
	font-weight: 600;
	color: #f0dbb7;
	line-height: 1.4;
}

.demo-callout-desc {
	margin-top: 4rpx;
	font-size: 20rpx;
	color: #b0a2c8;
	line-height: 1.5;
}

.demo-callout-arrow {
	flex-shrink: 0;
	margin-left: 12rpx;
	font-size: 32rpx;
	color: #d5b987;
}

.chart-toolbar {
	display: flex;
	align-items: center;
	margin-top: 28rpx;
	min-height: 64rpx;
	white-space: nowrap;
}

.chart-toolbar-title {
	flex-shrink: 0;
	margin-right: 18rpx;
	font-size: 27rpx;
	font-weight: 600;
	letter-spacing: 1rpx;
	color: #f0e0c2;
}

.mode-tabs {
	display: flex;
	align-items: center;
	padding: 4rpx;
	border-radius: 999rpx;
	border: 1rpx solid rgba(228, 205, 165, 0.22);
	background: rgba(7, 5, 18, 0.34);
}

.mode-tab {
	padding: 8rpx 17rpx;
	border-radius: 999rpx;
	font-size: 21rpx;
	line-height: 1.25;
	color: #9b90b8;
}

.mode-tab.active {
	color: #241a2e;
	font-weight: 600;
	background: linear-gradient(135deg, #f0dcb5, #c7a267);
}

.chart-tool-link {
	margin-left: auto;
	font-size: 23rpx;
	color: #c8bce0;
	padding: 12rpx 10rpx;
}

.chart-tool-cta {
	display: flex;
	align-items: center;
	margin-left: 8rpx;
	padding: 12rpx 16rpx;
	border-radius: 999rpx;
	border: 1rpx solid rgba(227, 201, 157, 0.3);
	background: linear-gradient(135deg, rgba(211, 181, 118, 0.2), rgba(121, 94, 212, 0.22));
}

.chart-tool-cta text:first-child {
	font-size: 23rpx;
	font-weight: 600;
	color: #edd5ab;
}

.chart-tool-arrow {
	margin-left: 3rpx;
	font-size: 27rpx;
	color: #cfba91;
	line-height: 1;
}

.wheel-wrap {
	position: relative;
	width: 694rpx;
	height: 694rpx;
	margin: 6rpx auto 0;
	display: flex;
	align-items: center;
	justify-content: center;
}

.wheel-halo {
	position: absolute;
	left: 47rpx;
	top: 47rpx;
	width: 600rpx;
	height: 600rpx;
	border-radius: 50%;
	background: radial-gradient(circle, rgba(130, 105, 255, 0.24) 0%, rgba(103, 83, 221, 0.08) 46%, rgba(103, 83, 221, 0) 72%);
}

.wheel-image {
	position: relative;
	display: block;
	width: 694rpx;
	height: 694rpx;
}

.wheel-demo-chip {
	position: absolute;
	right: 20rpx;
	top: 20rpx;
	padding: 8rpx 17rpx;
	border-radius: 999rpx;
	border: 1rpx solid rgba(230, 205, 157, 0.3);
	background: rgba(12, 8, 30, 0.74);
	font-size: 18rpx;
	letter-spacing: 2rpx;
	color: #dcc49a;
	line-height: 1.3;
}

.chart-meta-line {
	margin-top: -8rpx;
	text-align: center;
	font-size: 19rpx;
	letter-spacing: 1rpx;
	line-height: 1.5;
	color: #81779f;
}

.quick-placement-row {
	display: flex;
	margin-top: 24rpx;
}

.quick-placement {
	flex: 1;
	min-width: 0;
	display: flex;
	align-items: center;
	padding: 18rpx 14rpx;
	margin-right: 12rpx;
	border-radius: 22rpx;
	border: 1rpx solid rgba(228, 204, 164, 0.13);
	background: rgba(255, 255, 255, 0.043);
	box-sizing: border-box;
}

.quick-placement:last-child {
	margin-right: 0;
}

.quick-glyph {
	flex-shrink: 0;
	width: 55rpx;
	margin-right: 10rpx;
	text-align: center;
	font-size: 45rpx;
	line-height: 1;
	font-family: 'Rikalm Astro Glyphs', 'Noto Sans Symbols 2', 'Segoe UI Symbol', 'Apple Symbols', 'DejaVu Sans', sans-serif;
}

.quick-glyph-axis {
	font-size: 28rpx;
	font-weight: 600;
	letter-spacing: -1rpx;
	font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.quick-main {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
}

.quick-label {
	font-size: 18rpx;
	letter-spacing: 1rpx;
	color: #988bb8;
	line-height: 1.3;
}

.quick-sign {
	margin-top: 3rpx;
	font-size: 24rpx;
	font-weight: 600;
	color: #eee0ca;
	line-height: 1.35;
}

.quick-degree {
	margin-top: 2rpx;
	font-size: 18rpx;
	color: #a195bb;
	line-height: 1.4;
	white-space: nowrap;
}

.glass {
	border: 1rpx solid rgba(228, 204, 162, 0.13);
	border-radius: 28rpx;
	background: linear-gradient(145deg, rgba(255, 255, 255, 0.064), rgba(255, 255, 255, 0.023));
	box-sizing: border-box;
}

.summary-card {
	margin-top: 24rpx;
	padding: 30rpx 30rpx 24rpx;
}

.summary-top {
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.section-kicker {
	font-size: 17rpx;
	letter-spacing: 3rpx;
	color: #9d8fc2;
	line-height: 1.5;
}

.glass-star {
	font-size: 30rpx;
	color: #d8b87e;
	line-height: 1;
}

.summary-quote {
	display: block;
	margin-top: 18rpx;
	font-family: 'Songti SC', 'STSong', 'Noto Serif SC', serif;
	font-size: 31rpx;
	line-height: 1.65;
	color: #f1ddb6;
}

.summary-body {
	display: block;
	margin-top: 12rpx;
	font-size: 24rpx;
	line-height: 1.8;
	color: #b9add0;
}

.keyword-row {
	display: flex;
	flex-wrap: wrap;
	margin-top: 18rpx;
}

.keyword {
	margin: 0 12rpx 8rpx 0;
	padding: 8rpx 17rpx;
	border-radius: 999rpx;
	border: 1rpx solid rgba(223, 191, 130, 0.2);
	background: rgba(212, 180, 116, 0.1);
	font-size: 21rpx;
	line-height: 1.4;
	color: #dcc494;
}

.section-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin: 38rpx 4rpx 15rpx;
}

.section-head-title {
	font-size: 30rpx;
	font-weight: 600;
	letter-spacing: 2rpx;
	color: #f1e4cf;
	line-height: 1.4;
}

.section-head-link {
	font-size: 22rpx;
	color: #b7a6dc;
	line-height: 1.4;
}

.placement-card {
	padding: 4rpx 26rpx;
}

.placement-row {
	display: flex;
	align-items: center;
	height: 78rpx;
	border-bottom: 1rpx solid rgba(255, 255, 255, 0.055);
	box-sizing: border-box;
}

.placement-row:last-child {
	border-bottom: 0;
}

.placement-glyph {
	width: 48rpx;
	flex-shrink: 0;
	text-align: left;
	font-family: 'Rikalm Astro Glyphs', 'Noto Sans Symbols 2', 'Segoe UI Symbol', 'Apple Symbols', 'DejaVu Sans', sans-serif;
	font-size: 35rpx;
	line-height: 1;
}

.placement-name {
	width: 100rpx;
	flex-shrink: 0;
	font-size: 24rpx;
	color: #e8dbc5;
}

.placement-sign {
	flex: 1;
	font-size: 23rpx;
	color: #cfc2df;
}

.placement-house {
	width: 72rpx;
	text-align: right;
	font-size: 22rpx;
	color: #a093bb;
}

.placement-retro {
	width: 34rpx;
	text-align: right;
	font-size: 20rpx;
	color: transparent;
}

.placement-retro.show {
	color: #efad7e;
}

.reading-preview {
	display: flex;
	padding: 28rpx 26rpx 26rpx;
}

.reading-preview-glyph {
	flex-shrink: 0;
	width: 76rpx;
	margin-right: 14rpx;
	padding-top: 2rpx;
	text-align: left;
	font-family: 'Rikalm Astro Glyphs', 'Noto Sans Symbols 2', 'Segoe UI Symbol', 'Apple Symbols', 'DejaVu Sans', sans-serif;
	font-size: 54rpx;
	line-height: 1;
}

.reading-preview-body {
	flex: 1;
	min-width: 0;
}

.reading-preview-kicker {
	display: block;
	font-size: 20rpx;
	letter-spacing: 1rpx;
	color: #a494c2;
	line-height: 1.5;
}

.reading-preview-title {
	display: block;
	margin-top: 4rpx;
	font-size: 28rpx;
	font-weight: 600;
	color: #f0dcb4;
	line-height: 1.5;
}

.reading-preview-text {
	display: block;
	margin-top: 10rpx;
	font-size: 23rpx;
	line-height: 1.8;
	color: #b8accd;
}

.reading-more {
	display: block;
	margin-top: 14rpx;
	font-size: 22rpx;
	color: #cbb691;
}

.astro-disclaimer {
	margin: 36rpx 12rpx 0;
	text-align: center;
	font-size: 19rpx;
	line-height: 1.75;
	color: #70678c;
}

.bottom-space {
	height: 58rpx;
}

/* -------------------- 底部抽屉 -------------------- */

.sheet-mask {
	position: fixed;
	left: 0;
	top: 0;
	right: 0;
	bottom: 0;
	z-index: 100;
	display: flex;
	align-items: flex-end;
	background: rgba(4, 3, 13, 0.76);
}

.sheet-panel {
	position: relative;
	width: 100%;
	display: flex;
	flex-direction: column;
	height: 86vh;
	padding: 0 30rpx;
	box-sizing: border-box;
	overflow: hidden;
	border-radius: 36rpx 36rpx 0 0;
	border-top: 1rpx solid rgba(230, 207, 165, 0.27);
	background: linear-gradient(180deg, #1a143b 0%, #110d2a 50%, #0b081e 100%);
	box-shadow: 0 -24rpx 80rpx rgba(0, 0, 0, 0.45);
}

.sheet-panel.sheet-profiles {
	height: 68vh;
}

.sheet-panel.sheet-form {
	height: 91vh;
}

.sheet-panel.sheet-params,
.sheet-panel.sheet-readings {
	height: 88vh;
}

.sheet-grabber {
	flex-shrink: 0;
	width: 76rpx;
	height: 8rpx;
	margin: 16rpx auto 0;
	border-radius: 999rpx;
	background: rgba(229, 208, 173, 0.26);
}

.sheet-head {
	flex-shrink: 0;
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	padding: 22rpx 2rpx 18rpx;
}

.sheet-heading {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
}

.sheet-kicker {
	font-size: 17rpx;
	letter-spacing: 3rpx;
	color: #9d8fbe;
	line-height: 1.4;
}

.sheet-title {
	margin-top: 5rpx;
	font-family: 'Songti SC', 'STSong', 'Noto Serif SC', serif;
	font-size: 36rpx;
	font-weight: 600;
	color: #f2e2c5;
	line-height: 1.4;
}

.sheet-close {
	width: 62rpx;
	height: 62rpx;
	flex-shrink: 0;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 50%;
	background: rgba(255, 255, 255, 0.065);
	color: #d9c9dd;
	font-size: 43rpx;
	font-weight: 200;
	line-height: 1;
}

.sheet-scroll {
	flex: 1;
	height: 0;
	min-height: 0;
	width: 100%;
}

.sheet-body {
	padding-bottom: calc(34rpx + env(safe-area-inset-bottom));
}

.sheet-footnote {
	display: block;
	margin: 24rpx 6rpx 0;
	font-size: 19rpx;
	line-height: 1.7;
	color: #80759b;
}

/* 参数表 */

.param-context {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 24rpx;
}

.param-context-chip {
	padding: 9rpx 18rpx;
	border-radius: 999rpx;
	border: 1rpx solid rgba(226, 195, 138, 0.3);
	background: rgba(211, 177, 107, 0.13);
	font-size: 22rpx;
	color: #e0c89a;
	line-height: 1.4;
}

.param-context-text {
	font-size: 20rpx;
	color: #867ba2;
	line-height: 1.5;
}

.param-block {
	margin-bottom: 30rpx;
}

.block-title-row {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	margin: 0 2rpx 13rpx;
}

.block-title {
	font-size: 28rpx;
	font-weight: 600;
	color: #ecd8b5;
	line-height: 1.4;
}

.block-note {
	font-size: 18rpx;
	color: #8b80a8;
	line-height: 1.5;
}

.param-table {
	padding: 0 18rpx;
	border-radius: 24rpx;
	border: 1rpx solid rgba(224, 199, 157, 0.12);
	background: rgba(255, 255, 255, 0.04);
}

.table-row {
	display: flex;
	align-items: center;
	min-height: 74rpx;
	border-bottom: 1rpx solid rgba(255, 255, 255, 0.055);
	box-sizing: border-box;
}

.table-row:last-child {
	border-bottom: 0;
}

.table-head {
	min-height: 58rpx;
	font-size: 19rpx;
	letter-spacing: 1rpx;
	color: #8a7ea6;
}

.table-head .col {
	color: #8a7ea6;
	font-size: 19rpx;
	letter-spacing: 1rpx;
}

.col {
	display: block;
	flex-shrink: 0;
}

.param-object {
	width: 168rpx;
	display: flex;
	align-items: center;
}

.table-head .param-object {
	display: block;
}

.cell-glyph {
	width: 43rpx;
	flex-shrink: 0;
	font-family: 'Rikalm Astro Glyphs', 'Noto Sans Symbols 2', 'Segoe UI Symbol', 'Apple Symbols', 'DejaVu Sans', sans-serif;
	font-size: 30rpx;
	line-height: 1;
}

.cell-glyph-axis {
	font-size: 20rpx;
	font-weight: 700;
	letter-spacing: -1rpx;
	font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.cell-name {
	font-size: 23rpx;
	color: #e8dac4;
	white-space: nowrap;
}

.param-sign {
	flex: 1;
	font-size: 23rpx;
	color: #cfc2df;
	white-space: nowrap;
}

.table-head .param-sign,
.table-head .param-house,
.table-head .param-retro {
	font-size: 19rpx;
	color: #8a7ea6;
}

.param-house {
	width: 76rpx;
	text-align: right;
	font-size: 22rpx;
	color: #a598bf;
}

.param-retro {
	width: 56rpx;
	text-align: right;
	font-size: 21rpx;
	color: #6e6387;
}

.param-retro.on {
	color: #ffad7e;
}

.house-id {
	width: 94rpx;
	font-size: 23rpx;
	color: #e4d4bb;
}

.house-cusp {
	flex: 1;
	font-size: 23rpx;
	color: #cfc2df;
	white-space: nowrap;
}

.house-ruler {
	width: 150rpx;
	display: flex;
	align-items: center;
	justify-content: flex-end;
	font-size: 22rpx;
	color: #c7b8d8;
}

.house-ruler-glyph {
	margin-right: 8rpx;
	font-family: 'Rikalm Astro Glyphs', 'Noto Sans Symbols 2', 'Segoe UI Symbol', 'Apple Symbols', 'DejaVu Sans', sans-serif;
	font-size: 28rpx;
	line-height: 1;
}

.aspect-table {
	padding: 0 18rpx;
	border-radius: 24rpx;
	border: 1rpx solid rgba(224, 199, 157, 0.12);
	background: rgba(255, 255, 255, 0.04);
}

.aspect-row {
	display: flex;
	align-items: center;
	min-height: 68rpx;
	border-bottom: 1rpx solid rgba(255, 255, 255, 0.055);
	box-sizing: border-box;
}

.aspect-row:last-child {
	border-bottom: 0;
}

.aspect-symbols {
	width: 122rpx;
	display: flex;
	align-items: center;
	font-family: 'Rikalm Astro Glyphs', 'Noto Sans Symbols 2', 'Segoe UI Symbol', 'Apple Symbols', 'DejaVu Sans', sans-serif;
	font-size: 28rpx;
	line-height: 1;
}

.aspect-symbols text {
	display: inline-block;
}

.aspect-short {
	margin: 0 8rpx;
	font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
	font-size: 18rpx;
	font-weight: 600;
	white-space: nowrap;
}

.aspect-pair {
	flex: 1;
	font-size: 22rpx;
	color: #cdc0db;
	white-space: nowrap;
}

.aspect-orb {
	width: 92rpx;
	text-align: right;
	font-size: 20rpx;
	color: #9589ae;
}

/* 解读 */

.reading-intro-card {
	padding: 24rpx 26rpx;
	margin-bottom: 20rpx;
	border-radius: 24rpx;
	border: 1rpx solid rgba(226, 199, 155, 0.16);
	background: linear-gradient(135deg, rgba(211, 178, 112, 0.11), rgba(117, 91, 192, 0.14));
}

.reading-intro-kicker {
	display: block;
	font-size: 17rpx;
	letter-spacing: 3rpx;
	color: #a391c1;
	line-height: 1.5;
}

.reading-intro-text {
	display: block;
	margin-top: 10rpx;
	font-size: 24rpx;
	line-height: 1.8;
	color: #e1d2e2;
}

.reading-filter-row {
	display: flex;
	align-items: center;
	margin-bottom: 22rpx;
}

.reading-filter {
	flex: 1;
	display: flex;
	align-items: center;
	justify-content: center;
	margin-right: 11rpx;
	padding: 15rpx 0;
	border-radius: 999rpx;
	border: 1rpx solid rgba(226, 201, 161, 0.17);
	background: rgba(255, 255, 255, 0.035);
	font-size: 23rpx;
	color: #a99bc2;
	line-height: 1.4;
}

.reading-filter:last-child {
	margin-right: 0;
}

.reading-filter.active {
	border-color: rgba(230, 200, 144, 0.5);
	background: linear-gradient(135deg, rgba(218, 184, 116, 0.25), rgba(117, 92, 198, 0.18));
	color: #f0d9ae;
}

.reading-filter-count {
	margin-left: 7rpx;
	font-size: 18rpx;
	color: #8e81ab;
}

.reading-filter.active .reading-filter-count {
	color: #dac49b;
}

.reading-item {
	margin-bottom: 16rpx;
	padding: 26rpx 26rpx 28rpx;
	border-radius: 25rpx;
	border: 1rpx solid rgba(226, 201, 160, 0.13);
	background: rgba(255, 255, 255, 0.045);
}

.reading-item-head {
	display: flex;
	align-items: center;
}

.reading-glyph {
	margin-right: 4rpx;
	font-family: 'Rikalm Astro Glyphs', 'Noto Sans Symbols 2', 'Segoe UI Symbol', 'Apple Symbols', 'DejaVu Sans', sans-serif;
	font-size: 36rpx;
	line-height: 1;
}

.reading-glyph.secondary {
	margin-right: 8rpx;
}

.reading-eyebrow {
	margin-left: 8rpx;
	font-size: 20rpx;
	letter-spacing: 1rpx;
	color: #a596c4;
	line-height: 1.5;
}

.reading-title {
	display: block;
	margin: 11rpx 0 10rpx;
	font-family: 'Songti SC', 'STSong', 'Noto Serif SC', serif;
	font-size: 29rpx;
	font-weight: 600;
	color: #f0ddb8;
	line-height: 1.5;
}

.reading-text {
	display: block;
	text-align: justify;
	font-size: 24rpx;
	line-height: 1.88;
	color: #c5b9d7;
}

/* 档案 */

.profile-list-item {
	display: flex;
	align-items: center;
	margin-bottom: 14rpx;
	padding: 21rpx 18rpx;
	border-radius: 24rpx;
	border: 1rpx solid rgba(226, 202, 162, 0.11);
	background: rgba(255, 255, 255, 0.038);
}

.profile-list-item.active {
	border-color: rgba(231, 201, 144, 0.41);
	background: linear-gradient(120deg, rgba(214, 179, 110, 0.15), rgba(118, 92, 196, 0.14));
}

.profile-list-avatar {
	flex-shrink: 0;
	width: 68rpx;
	height: 68rpx;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	background: linear-gradient(140deg, #e4cda1, #9e88d1);
	color: #221934;
	font-family: 'Songti SC', 'STSong', serif;
	font-size: 30rpx;
	font-weight: 700;
}

.profile-list-main {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
	margin-left: 18rpx;
}

.profile-list-name {
	font-size: 27rpx;
	font-weight: 600;
	color: #eedcc0;
	line-height: 1.4;
}

.profile-list-meta {
	margin-top: 5rpx;
	font-size: 20rpx;
	color: #9b8eb8;
	line-height: 1.45;
}

.profile-list-actions {
	flex-shrink: 0;
	display: flex;
	align-items: center;
	margin-left: 12rpx;
}

.profile-action {
	margin-left: 16rpx;
	padding: 14rpx 0;
	font-size: 21rpx;
	color: #c5b290;
	line-height: 1.4;
}

.profile-action.danger {
	color: #bb8e9a;
}

.sheet-add-btn {
	display: flex;
	align-items: center;
	justify-content: center;
	height: 86rpx;
	margin-top: 8rpx;
	border-radius: 24rpx;
	border: 1rpx dashed rgba(228, 200, 151, 0.34);
	background: rgba(212, 178, 112, 0.065);
	font-size: 25rpx;
	color: #dfc797;
}

.sheet-add-plus {
	margin-right: 9rpx;
	font-size: 30rpx;
	line-height: 1;
}

.sheet-tip {
	display: block;
	margin: 20rpx 6rpx 0;
	text-align: center;
	font-size: 19rpx;
	line-height: 1.6;
	color: #7f759a;
}

/* 生辰表单 */

.form-body {
	padding-top: 4rpx;
}

.form-field {
	margin-bottom: 24rpx;
}

.field-label {
	display: block;
	margin-bottom: 11rpx;
	font-size: 22rpx;
	letter-spacing: 1rpx;
	color: #b4a4cd;
	line-height: 1.4;
}

.field-input {
	width: 100%;
	height: 82rpx;
	padding: 0 24rpx;
	box-sizing: border-box;
	border-radius: 20rpx;
	border: 1rpx solid rgba(228, 204, 164, 0.16);
	background: rgba(255, 255, 255, 0.045);
	font-size: 27rpx;
	color: #f0e2cb;
	line-height: 82rpx;
}

.field-placeholder {
	color: #766c91;
}

.gender-row {
	display: flex;
}

.gender-chip {
	flex: 1;
	margin-right: 14rpx;
	height: 70rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 999rpx;
	border: 1rpx solid rgba(228, 204, 164, 0.15);
	background: rgba(255, 255, 255, 0.035);
	font-size: 24rpx;
	color: #a99ac2;
}

.gender-chip:last-child {
	margin-right: 0;
}

.gender-chip.active {
	border-color: rgba(233, 203, 147, 0.52);
	background: linear-gradient(135deg, rgba(220, 184, 117, 0.27), rgba(123, 95, 197, 0.17));
	color: #f0d8ad;
}

.form-row {
	display: flex;
}

.form-row .form-field {
	flex: 1;
	min-width: 0;
}

.form-row .form-field + .form-field {
	margin-left: 18rpx;
}

.field-picker {
	height: 82rpx;
	padding: 0 22rpx;
	display: flex;
	align-items: center;
	justify-content: space-between;
	border-radius: 20rpx;
	border: 1rpx solid rgba(228, 204, 164, 0.16);
	background: rgba(255, 255, 255, 0.045);
	font-size: 26rpx;
	color: #f0e2cb;
}

.field-picker-arrow {
	font-size: 24rpx;
	color: #b39ac8;
}

.coords-row {
	display: flex;
	margin-top: 18rpx;
}

.coord-field {
	flex: 1;
	min-width: 0;
}

.coord-field + .coord-field {
	margin-left: 18rpx;
}

.coord-field .field-label {
	margin-bottom: 8rpx;
	font-size: 20rpx;
}

.field-hint {
	display: block;
	margin: 10rpx 4rpx 0;
	font-size: 19rpx;
	line-height: 1.6;
	color: #80759d;
}

.form-note {
	margin: 4rpx 4rpx 0;
	font-size: 20rpx;
	line-height: 1.7;
	color: #8e82a9;
}

.form-primary-btn {
	display: flex;
	align-items: center;
	justify-content: center;
	height: 94rpx;
	margin-top: 24rpx;
	border-radius: 999rpx;
	background: linear-gradient(135deg, #f0d9ac 0%, #d1ad72 54%, #bc9559 100%);
	box-shadow: 0 12rpx 36rpx rgba(202, 158, 91, 0.22);
	font-size: 29rpx;
	font-weight: 700;
	letter-spacing: 2rpx;
	color: #24192e;
}

.form-btn-arrow {
	margin-left: 12rpx;
	font-size: 32rpx;
	font-weight: 400;
}

.form-bottom-space {
	height: 30rpx;
}
</style>
