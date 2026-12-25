<template>
	<view class="syn-page" :class="['skin-' + skinTone, { 'selection-active': selectionMode }]">
		<view v-if="selectionMode" class="syn-pick-page">
			<view class="syn-pick-head">
				<view class="syn-back syn-pick-back" @click="goBack"><text>‹</text></view>
				<view class="syn-pick-heading">
					<text class="syn-pick-kicker">SYNASTRY · ARCHIVES</text>
					<text class="syn-pick-title">选择合盘档案</text>
				</view>
				<text class="syn-pick-count">{{ draftIds.length }}/2</text>
			</view>
			<view class="syn-pick-hint">
				<text class="syn-pick-hint-main">选择两位档案进入合盘：先选的为主盘，后选的为合盘对象。</text>
				<text class="syn-pick-hint-sub">必须选择两位不同的档案，也可以先添加新的档案。</text>
			</view>
			<view class="syn-pick-search-box">
				<text class="syn-pick-search-icon">⌕</text>
				<input v-model="profileSearch" class="syn-pick-search-input" type="text" placeholder="搜索档案"
					placeholder-style="color: #b7a9b2" />
				<text v-if="profileSearch" class="syn-pick-search-clear" @click="profileSearch = ''">×</text>
			</view>
			<scroll-view class="syn-pick-list" scroll-y :show-scrollbar="false">
				<view v-if="!profiles.length" class="syn-pick-empty">
					<text class="syn-pick-empty-star">✦</text>
					<text class="syn-pick-empty-title">还没有星盘档案</text>
					<text class="syn-pick-empty-text">合盘需要两个人的出生信息。先添加两位档案，再回来选择要合盘的两个人。</text>
					<view class="syn-pick-add syn-pick-empty-add" @click="goAddProfile"><text>＋ 添加档案</text></view>
				</view>
				<view v-else-if="!filteredProfiles.length" class="syn-pick-noresult"><text>没有找到匹配的档案</text></view>
				<view v-for="p in filteredProfiles" :key="'syn-pick-' + p.id" class="syn-pick-row"
					:class="{ picked: pickIndex(p.id) !== -1 }" @click="toggleDraft(p.id)">
					<view class="syn-pick-check"><text v-if="pickIndex(p.id) !== -1">{{ pickIndex(p.id) + 1 }}</text></view>
					<view class="syn-pick-avatar"><text>{{ avatarOf(p) }}</text></view>
					<view class="syn-pick-main">
						<view class="syn-pick-name-line">
							<text class="syn-pick-name">{{ p.name }}</text>
							<text v-if="pickIndex(p.id) === 0" class="syn-pick-role">主盘</text>
							<text v-else-if="pickIndex(p.id) === 1" class="syn-pick-role secondary">合盘对象</text>
						</view>
						<text class="syn-pick-meta">{{ profileMeta(p) }}</text>
					</view>
				</view>
				<view v-if="profiles.length" class="syn-pick-add" @click="goAddProfile"><text>＋ 添加档案</text></view>
				<view class="syn-pick-bottom-space"></view>
			</scroll-view>
			<view class="syn-pick-foot">
				<view class="syn-pick-selected">
					<text class="syn-pick-selected-main">已选择 {{ draftIds.length }}/2 人</text>
					<text class="syn-pick-selected-names">{{ draftNames || '请选择两位档案' }}</text>
				</view>
				<view class="syn-pick-confirm" :class="{ disabled: !canConfirmSelection }" @click="confirmSelection">
					<text>选择完成</text>
				</view>
			</view>
		</view>

		<template v-else>
		<view class="syn-top">
			<view class="syn-topbar">
				<view class="syn-back" @click="goBack"><text>‹</text></view>
				<view class="syn-who" @click="choosePartner">
					<text>自己 + {{ partnerName }}</text>
					<text class="syn-chevron">⌄</text>
				</view>
				<view class="syn-top-actions">
					<view class="syn-round" @click="choosePartner"><text>♧</text></view>
					<view class="syn-round" @click="refreshPage"><text>↻</text></view>
				</view>
			</view>

			<view v-if="!hasPair" class="syn-empty">
				<text class="syn-empty-icon">☯</text>
				<text class="syn-empty-title">合盘需要两位档案</text>
				<text class="syn-empty-text">请先在「我的档案」里添加至少两位出生信息完整的档案，再回来查看合盘。</text>
				<view class="syn-primary-btn" @click="goAddProfile"><text>去添加档案</text></view>
			</view>

			<template v-else>
				<scroll-view class="syn-tabs" scroll-x :show-scrollbar="false">
					<view class="syn-tab-row">
						<view v-for="item in types" :key="item.key" class="syn-tab"
							:class="{ active: item.key === activeKey }" @click="selectType(item.key)">
							<text>{{ item.label }}</text>
							<view v-if="item.key === activeKey" class="syn-tab-mark"></view>
						</view>
					</view>
				</scroll-view>

				<view v-if="variant" class="syn-chart-head">
					<view class="syn-chart-name-line">
						<text class="syn-chart-name">{{ variant.title }}</text>
						<text class="syn-help">?</text>
					</view>
					<view class="syn-mode-wrap">
						<view class="syn-mode">
							<text class="syn-mode-item" :class="{ active: settings.mode !== 'classical' }"
								@click="setMode('modern')">现代</text>
							<text class="syn-mode-item" :class="{ active: settings.mode === 'classical' }"
								@click="setMode('classical')">古典</text>
						</view>
						<text class="syn-sliders" @click="paramsVisible = true">☰</text>
					</view>
				</view>

				<view class="syn-chart-box">
					<image v-if="wheelUri" class="syn-wheel" :src="wheelUri" mode="aspectFit"></image>
					<view v-else class="syn-chart-placeholder"><text>{{ variantError || '正在排盘…' }}</text></view>
				</view>

				<view class="syn-chart-tools">
					<view class="syn-soft-btn" @click="cycleSkin"><text>♧</text><text>换肤</text></view>
					<view class="syn-soft-btn" @click="paramsVisible = true"><text>▦</text><text>参数</text></view>
				</view>

				<view v-if="isProgressed" class="syn-date-card">
					<view class="syn-date-line">
						<text class="syn-date-arrow" @click="shiftDate(-1)">‹</text>
						<text class="syn-date-icon">▣</text>
						<text class="syn-date-value">{{ displayDateTime }}</text>
						<text class="syn-unit-pill">{{ variant.unitLabel }}</text>
						<text class="syn-date-arrow" @click="shiftDate(1)">›</text>
					</view>
					<view class="syn-week">
						<view v-for="day in weekStrip" :key="day.dateKey" class="syn-day" @click="chooseDay(day)">
							<text class="syn-week-label">{{ day.label }}</text>
							<text class="syn-day-num" :class="{ active: day.active }">{{ day.day }}</text>
						</view>
					</view>
				</view>

				<view class="syn-consult" @click="consult"><text>专业在线解读星盘</text><text class="syn-consult-arrow">↗</text></view>
				<text v-if="isProgressed" class="syn-disclaimer">当前内容为免费内容，仅供您在娱乐中探索自我，不等于专业测评，不代表价值评判，无任何现实指导意义。</text>

				<view v-if="variant" class="syn-reading-head">
					<view class="syn-reading-title-wrap">
						<text class="syn-reading-title">{{ variant.readingTitle }}</text>
						<view class="syn-reading-line"><view class="syn-reading-dot"></view></view>
					</view>
					<image class="syn-mascot" src="/static/xp/image-8069.png" mode="aspectFit"></image>
				</view>

				<view v-if="readingLoading" class="syn-ai-state">
					<text class="syn-ai-state-title">正在读取你们的合盘…</text>
					<text>结合这张盘最有力量的相位与落点生成解读</text>
					<view class="syn-skeleton"></view>
					<view class="syn-skeleton short"></view>
				</view>
				<view v-else-if="readingError" class="syn-ai-state error">
					<text class="syn-ai-state-title">解读暂时没有加载出来</text>
					<text>{{ readingError }}</text>
					<view class="syn-retry" @click="retryReading"><text>重新生成</text></view>
				</view>
				<view v-else-if="currentReading && isMarksBase" class="syn-marks">
					<view v-if="attractionItems.length" class="syn-card syn-attract">
						<view class="syn-card-top"><text class="syn-attract-title">谁更心动</text><text class="syn-heart">♡</text></view>
						<view class="syn-attract-cols">
							<view v-for="(p, idx) in attractionItems" :key="idx" class="syn-attract-col">
								<view class="syn-attract-name-row">
									<view class="syn-avatar" :class="'avatar-' + idx"><text>{{ (p.name || '·').slice(0, 1) }}</text></view>
									<text class="syn-attract-name">{{ p.name }}</text>
									<text class="syn-attract-score">{{ p.score }}<text class="syn-percent">%</text></text>
								</view>
								<view class="syn-bar"><view class="syn-bar-fill" :class="'fill-' + idx" :style="{ width: barWidth(p.score) }"></view></view>
								<text class="syn-attract-text">{{ p.text }}</text>
							</view>
						</view>
					</view>

					<view v-if="perception.title || perception.importanceAnswer" class="syn-card">
						<text class="syn-card-heading">{{ perception.title || ('你眼中的' + partnerName) }}</text>
						<text class="syn-question">{{ perception.importanceQuestion || '对方对你有多重要？' }}</text>
						<text class="syn-answer">{{ perception.importanceAnswer }}</text>
						<view v-if="perception.tags && perception.tags.length" class="syn-tags">
							<text v-for="(tag, idx) in perception.tags" :key="idx" class="syn-tag">{{ tag }}</text>
						</view>
						<text class="syn-question">{{ perception.attractionQuestion || '对方哪里最吸引你？' }}</text>
						<text class="syn-answer">{{ perception.attractionAnswer }}</text>
					</view>

					<view v-if="expectation.self || expectation.other" class="syn-card">
						<text class="syn-card-heading">彼此的期待</text>
						<view class="syn-expect-cols">
							<view class="syn-expect-col"><text class="syn-expect-dot dot-a">●</text><text class="syn-expect-label">{{ expectation.selfLabel || selfName }}</text><text class="syn-expect-value">{{ expectation.self }}</text></view>
							<view class="syn-expect-col"><text class="syn-expect-dot dot-b">●</text><text class="syn-expect-label">{{ expectation.otherLabel || partnerName }}</text><text class="syn-expect-value">{{ expectation.other }}</text></view>
						</view>
						<view class="syn-thin-line"></view>
						<text class="syn-expect-text">{{ expectation.text }}</text>
					</view>
				</view>

				<view v-if="currentCards.length" class="syn-cards">
					<view v-for="(card, index) in currentCards" :key="index" class="syn-card syn-reading-card"
						:class="{ progressed: isProgressed }">
						<template v-if="isProgressed">
							<text class="syn-card-label-gray">{{ card.label }}</text>
							<text class="syn-card-title">{{ card.title }}</text>
							<view class="syn-progress-meta">
								<text v-if="card.tag" class="syn-progress-tag">{{ card.tag }}</text>
								<text v-if="card.timeLabel" class="syn-progress-time">{{ card.timeLabel }}</text>
							</view>
							<view v-if="typeof card.progress === 'number'" class="syn-progress-track">
								<view class="syn-progress-fill" :style="{ width: progressWidth(card.progress) }"></view>
							</view>
							<text class="syn-card-text" :class="{ expanded: isExpanded(index) }">{{ card.text }}</text>
						</template>
						<template v-else>
							<view class="syn-label-stars">
								<text class="syn-card-label-pink">{{ card.label }}</text>
								<text v-if="card.rating" class="syn-stars">{{ starString(card.rating) }}</text>
							</view>
							<text class="syn-card-title">{{ card.title }}</text>
							<text class="syn-card-text" :class="{ expanded: isExpanded(index) }">{{ card.text }}</text>
						</template>
						<view class="syn-card-foot">
							<text class="syn-discuss">◌ 2.8万人正在讨论</text>
							<text class="syn-full-link" @click="toggleCard(index)">{{ isExpanded(index) ? '收起' : '完整解读' }} ›</text>
						</view>
					</view>
				</view>
				<view v-else-if="!readingLoading && !readingError && currentReading && !isMarksBase" class="syn-no-content">
					<text>这张盘暂时没有可展示的解读，请稍后再试</text>
				</view>
			</template>
		</view>

		<view v-if="hasPair" class="syn-bottom-dock">
			<view class="syn-bottom-item active" @click="starTabTap"><text>✡</text><text>星盘合盘</text></view>
			<view class="syn-bottom-item" @click="baziTabTap"><text>☯</text><text>生辰合盘</text></view>
		</view>

		<view v-if="paramsVisible && variant" class="syn-mask" @click="paramsVisible = false">
			<view class="syn-sheet" @click.stop>
				<view class="syn-sheet-head"><text>盘面参数 · {{ variant.title }}</text><text @click="paramsVisible = false">×</text></view>
				<scroll-view class="syn-sheet-scroll" scroll-y :show-scrollbar="false">
					<view v-for="p in variant.chart.placements" :key="p.key" class="syn-param-row">
						<text class="syn-param-name">{{ p.name }}</text>
						<text class="syn-param-value">{{ p.signName }} {{ p.degreeText }}</text>
						<text class="syn-param-house">{{ p.houseId ? p.houseId + '宫' : '' }}</text>
					</view>
					<view class="syn-sheet-sub">主要相位</view>
					<view v-for="a in variant.chart.aspects.slice(0, 20)" :key="a.id" class="syn-param-row">
						<text class="syn-param-value">{{ a.p1Name }} {{ a.short }} {{ a.p2Name }}</text>
						<text class="syn-param-house">{{ a.orbText }}</text>
					</view>
				</scroll-view>
			</view>
		</view>
		</template>
	</view>
</template>

<script>
	import { getSynastryReading } from '@/api/community.js'
	import { getVariantWheelDataUri } from '@/common/astro/wheelSvg.js'
	import { normalizeSettings, applyModePreset, createSettings } from '@/common/astro/settings.js'
	import { todayParts } from '@/common/astro/variants.js'
	import {
		SYNASTRY_TYPES,
		SYNASTRY_TYPE_BY_KEY,
		MARKS_BASE_KEYS,
		buildSynastryVariant,
		buildSynastrySummary
	} from '@/common/astro/synastrySuite.js'

	const PROFILES_KEY = 'rikalm_astro_profiles_v1'
	const ACTIVE_KEY = 'rikalm_astro_active_profile_v1'
	const SETTINGS_KEY = 'rikalm_astro_chart_settings_v1'
	const PARTNER_KEY = 'rikalm_synastry_partner_v1'

	export default {
		data() {
			const now = todayParts()
			return {
				types: SYNASTRY_TYPES,
				activeKey: 'compareA',
				profiles: [],
				activeId: '',
				partnerId: '',
				settings: createSettings('modern'),
				targetDate: now.date,
				targetTime: now.time,
				readings: {},
				loadingKey: '',
				errorKey: '',
				errorMessage: '',
				expandedCards: {},
				paramsVisible: false,
				skinTone: 'rose',
				selectionMode: true,
				draftIds: [],
				profileSearch: ''
			}
		},
		computed: {
			hasPair() {
				return !!(this.selfProfile && this.partnerProfile)
			},
			selfProfile() {
				return this.profiles.find(item => item.id === this.activeId) || null
			},
			partnerProfile() {
				return this.profiles.find(item => item.id === this.partnerId) || null
			},
			selfName() {
				return this.selfProfile ? this.selfProfile.name : ''
			},
			partnerName() {
				return this.partnerProfile ? this.partnerProfile.name : '选择档案'
			},
			filteredProfiles() {
				const q = String(this.profileSearch || '').trim().toLowerCase()
				if (!q) return this.profiles
				return this.profiles.filter(item => {
					return [item.name, item.city, item.gender].join(' ').toLowerCase().indexOf(q) !== -1
				})
			},
			draftNames() {
				return this.draftIds.map(id => {
					const item = this.profiles.find(p => p.id === id)
					return item ? item.name : ''
				}).filter(Boolean).join(' × ')
			},
			canConfirmSelection() {
				return this.draftIds.length === 2
			},
			variantState() {
				if (!this.hasPair) return { variant: null, error: '' }
				try {
					return {
						variant: buildSynastryVariant({
							type: this.activeKey,
							profileA: this.selfProfile,
							profileB: this.partnerProfile,
							targetDate: this.targetDate,
							targetTime: this.targetTime,
							settings: this.settings
						}),
						error: ''
					}
				} catch (e) {
					return { variant: null, error: (e && e.message) || '当前盘式暂时无法计算' }
				}
			},
			variant() {
				return this.variantState.variant
			},
			variantError() {
				return this.variantState.error
			},
			wheelUri() {
				return this.variant ? getVariantWheelDataUri(this.variant) : ''
			},
			isProgressed() {
				return !!(this.variant && this.variant.isProgressed)
			},
			isMarksBase() {
				return MARKS_BASE_KEYS.indexOf(this.activeKey) !== -1
			},
			contentKey() {
				if (!this.variant) return ''
				const a = this.selfProfile
				const b = this.partnerProfile
				const s = this.settings
				const period = this.isProgressed ? '|' + this.targetDate + '|' + this.targetTime : ''
				return [this.activeKey, a.id, a.birthDate, a.birthTime, a.lat, a.lng,
					b.id, b.birthDate, b.birthTime, b.lat, b.lng, s.mode, s.zodiac, s.houseSystem].join('|') + period
			},
			currentReading() {
				return this.readings[this.contentKey] || null
			},
			readingLoading() {
				return !!this.contentKey && this.loadingKey === this.contentKey
			},
			readingError() {
				return this.errorKey === this.contentKey ? this.errorMessage : ''
			},
			currentCards() {
				const cards = this.currentReading && this.currentReading.cards
				return Array.isArray(cards) ? cards.filter(item => item && item.title) : []
			},
			attractionItems() {
				const arr = this.currentReading && this.currentReading.attraction
				return Array.isArray(arr) ? arr.slice(0, 2) : []
			},
			perception() {
				return (this.currentReading && this.currentReading.perception) || {}
			},
			expectation() {
				return (this.currentReading && this.currentReading.expectations) || {}
			},
			displayDateTime() {
				const date = String(this.targetDate || '').replace(/-/g, '.')
				return date + ' ' + (this.targetTime || '')
			},
			weekStrip() {
				if (!this.isProgressed) return []
				const parts = String(this.targetDate || '').split('-').map(Number)
				const dt = new Date(parts[0], (parts[1] || 1) - 1, parts[2] || 1)
				const start = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() - dt.getDay())
				const labels = ['日', '一', '二', '三', '四', '五', '六']
				return labels.map((label, index) => {
					const day = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index)
					const dateKey = day.getFullYear() + '-' + String(day.getMonth() + 1).padStart(2, '0') + '-' + String(day.getDate()).padStart(2, '0')
					return { label, day: day.getDate(), dateKey, active: dateKey === this.targetDate }
				})
			}
		},
		onLoad(options) {
			try {
				const savedSettings = uni.getStorageSync(SETTINGS_KEY)
				this.settings = normalizeSettings(savedSettings || createSettings('modern'))
			} catch (e) {
				this.settings = createSettings('modern')
			}
			if (options && options.kind && SYNASTRY_TYPE_BY_KEY[options.kind]) this.activeKey = options.kind
			this.loadLocalProfiles()
			const draft = [this.activeId, this.partnerId].filter((id, index, arr) => id && arr.indexOf(id) === index)
			this.draftIds = draft.length === 2 ? draft : []
			// 从社区「合盘」入口进入时，先展示两位档案的选择页；选择完成后才排盘和调用 AI。
			this.selectionMode = true
		},
		methods: {
			loadLocalProfiles() {
				let stored = []
				try { stored = uni.getStorageSync(PROFILES_KEY) || [] } catch (e) { stored = [] }
				this.profiles = Array.isArray(stored) ? stored : []
				if (!this.profiles.length) {
					this.activeId = ''
					this.partnerId = ''
					return
				}
				const ids = this.profiles.map(item => item.id)
				let lastActive = ''
				let lastPartner = ''
				try { lastActive = uni.getStorageSync(ACTIVE_KEY) || '' } catch (e) {}
				try { lastPartner = uni.getStorageSync(PARTNER_KEY) || '' } catch (e) {}
				if (!ids.includes(this.activeId)) this.activeId = ids.includes(lastActive) ? lastActive : ids[0]
				if (!ids.includes(this.partnerId) || this.partnerId === this.activeId) {
					this.partnerId = ids.includes(lastPartner) && lastPartner !== this.activeId
						? lastPartner
						: (ids.find(id => id !== this.activeId) || '')
				}
			},
			goAddProfile() {
				uni.navigateTo({ url: '/pages/my/my?tab=archive' })
			},
			goBack() {
				uni.navigateBack({ fail: () => uni.reLaunch({ url: '/pages/community/community' }) })
			},
			choosePartner() {
				if (!this.profiles.length) {
					this.goAddProfile()
					return
				}
				const draft = [this.activeId, this.partnerId].filter((id, index, arr) => id && arr.indexOf(id) === index)
				this.draftIds = draft.length === 2 ? draft : []
				this.profileSearch = ''
				this.selectionMode = true
			},
			pickIndex(id) {
				return this.draftIds.indexOf(id)
			},
			avatarOf(profile) {
				return String((profile && profile.name) || '档').slice(0, 1)
			},
			profileMeta(profile) {
				const date = String((profile && profile.birthDate) || '').replace(/-/g, '.')
				const time = (profile && profile.birthTime) || ''
				const city = (profile && profile.city) || ''
				return [date, time, city].filter(Boolean).join(' · ')
			},
			toggleDraft(id) {
				const index = this.draftIds.indexOf(id)
				if (index !== -1) {
					this.draftIds.splice(index, 1)
					return
				}
				if (this.draftIds.length >= 2) {
					uni.showToast({ title: '合盘最多选择两位档案', icon: 'none' })
					return
				}
				this.draftIds.push(id)
			},
			confirmSelection() {
				if (this.draftIds.length !== 2) {
					uni.showToast({ title: '需要选择两位不同的档案', icon: 'none' })
					return
				}
				const picked = this.draftIds.slice(0, 2)
				this.activeId = picked[0]
				this.partnerId = picked[1]
				try {
					uni.setStorageSync(ACTIVE_KEY, this.activeId)
					uni.setStorageSync(PARTNER_KEY, this.partnerId)
				} catch (e) {}
				this.selectionMode = false
				this.expandedCards = {}
				this.loadingKey = ''
				this.errorKey = ''
				this.errorMessage = ''
				this.ensureReading()
			},
			selectType(key) {
				if (key === this.activeKey) return
				this.activeKey = key
				this.expandedCards = {}
				this.ensureReading()
			},
			setMode(mode) {
				if (mode === this.settings.mode) return
				this.settings = applyModePreset(this.settings, mode)
				this.expandedCards = {}
				this.ensureReading()
			},
			ensureReading() {
				const variant = this.variant
				if (!variant) return
				const key = this.contentKey
				if (!key || this.loadingKey === key || this.readings[key]) return
				this.errorKey = ''
				this.errorMessage = ''
				this.loadingKey = key
				const run = async () => {
					try {
						const data = await getSynastryReading({
							scene: this.activeKey,
							cacheKey: key,
							summary: buildSynastrySummary(variant, this.selfProfile, this.partnerProfile)
						})
						if (data) this.readings[key] = data
					} catch (e) {
						if (this.loadingKey === key) {
							this.errorKey = key
							this.errorMessage = (e && (e.message || e.errMsg)) || '网络开小差了，请稍后再试'
						}
					} finally {
						if (this.loadingKey === key) this.loadingKey = ''
					}
				}
				run()
			},
			retryReading() {
				const key = this.contentKey
				if (!key) return
				this.errorKey = ''
				this.errorMessage = ''
				this.loadingKey = ''
				this.ensureReading()
			},
			refreshPage() {
				const key = this.contentKey
				if (!key) return
				delete this.readings[key]
				this.ensureReading()
			},
			shiftDate(delta) {
				if (!this.isProgressed) return
				const parts = String(this.targetDate || '').split('-').map(Number)
				const dt = new Date(parts[0], (parts[1] || 1) - 1, parts[2] || 1)
				if (this.activeKey.indexOf('Tertiary') !== -1) dt.setMonth(dt.getMonth() + delta)
				else dt.setFullYear(dt.getFullYear() + delta)
				this.targetDate = dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0')
				this.expandedCards = {}
				this.ensureReading()
			},
			chooseDay(day) {
				if (!day || day.dateKey === this.targetDate) return
				this.targetDate = day.dateKey
				this.expandedCards = {}
				this.ensureReading()
			},
			consult() {
				uni.navigateTo({ url: '/pages/community/astrology-chart' })
			},
			starTabTap() {},
			baziTabTap() {
				uni.showToast({ title: '生辰合盘正在接入，敬请期待', icon: 'none' })
			},
			cycleSkin() {
				this.skinTone = this.skinTone === 'rose' ? 'peach' : 'rose'
				uni.showToast({ title: this.skinTone === 'rose' ? '已切换玫瑰星盘肤' : '已切换暖桃星盘肤', icon: 'none' })
			},
			barWidth(score) {
				const num = Number(score)
				return Math.max(8, Math.min(100, Number.isFinite(num) ? num : 50)) + '%'
			},
			progressWidth(value) {
				return Math.round(Math.max(0, Math.min(1, Number(value) || 0.35)) * 100) + '%'
			},
			starString(rating) {
				const n = Math.max(1, Math.min(5, Math.round(Number(rating) || 4)))
				return '★'.repeat(n) + '☆'.repeat(5 - n)
			},
			toggleCard(index) {
				this.expandedCards[index] = !this.expandedCards[index]
			},
			isExpanded(index) {
				return !!this.expandedCards[index]
			}
		}
	}
</script>

<style scoped>
	.syn-page { min-height: 100vh; box-sizing: border-box; padding: var(--status-bar-height, 0px) 24rpx calc(178rpx + env(safe-area-inset-bottom)); background: #fffaf9; color: #24202a; font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif; }
	.syn-topbar { height: 104rpx; display: flex; align-items: center; justify-content: space-between; position: relative; }
	.syn-back { width: 76rpx; font-size: 62rpx; line-height: 1; color: #26222b; }
	.syn-who { position: absolute; left: 150rpx; right: 150rpx; text-align: center; font-size: 35rpx; font-weight: 600; }
	.syn-chevron { margin-left: 10rpx; font-size: 30rpx; color: #403642; }
	.syn-top-actions { display: flex; gap: 8rpx; }
	.syn-round { width: 62rpx; height: 62rpx; line-height: 62rpx; text-align: center; font-size: 39rpx; color: #2e2630; }
	.syn-tabs { width: 100%; white-space: nowrap; }
	.syn-tab-row { display: inline-flex; align-items: center; padding: 0 2rpx; }
	.syn-tab { position: relative; padding: 20rpx 24rpx 28rpx; font-size: 31rpx; color: #9a9297; flex-shrink: 0; }
	.syn-tab.active { color: #2a2029; font-weight: 700; }
	.syn-tab-mark { position: absolute; left: 50%; bottom: 10rpx; margin-left: -28rpx; width: 56rpx; height: 4rpx; border-radius: 4rpx; background: #ee92b1; box-shadow: 0 0 12rpx #f4aac0; }
	.syn-chart-head { display: flex; align-items: center; justify-content: space-between; padding: 24rpx 12rpx 6rpx; }
	.syn-chart-name-line { display: flex; align-items: center; min-width: 0; }
	.syn-chart-name { font-size: 33rpx; color: #302632; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 430rpx; }
	.syn-help { display: inline-block; margin-left: 10rpx; width: 30rpx; height: 30rpx; line-height: 27rpx; text-align: center; border: 2rpx solid #d2c9ce; border-radius: 50%; color: #b3a5ad; font-size: 21rpx; }
	.syn-mode-wrap { display: flex; align-items: center; gap: 18rpx; }
	.syn-mode { background: #f8ecf2; border-radius: 44rpx; padding: 5rpx; display: flex; }
	.syn-mode-item { padding: 10rpx 25rpx; border-radius: 40rpx; font-size: 28rpx; color: #8e8089; }
	.syn-mode-item.active { background: linear-gradient(135deg, #f5aac6, #ee91b1); color: #fff; font-weight: 600; }
	.syn-sliders { font-size: 38rpx; color: #392f38; padding: 6rpx 2rpx; }
	.syn-chart-box { width: 100%; height: 650rpx; display: flex; align-items: center; justify-content: center; }
	.syn-wheel { width: 650rpx; height: 650rpx; }
	.syn-chart-placeholder { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; text-align: center; color: #a596a1; font-size: 27rpx; }
	.syn-chart-tools { display: flex; justify-content: space-between; padding: 0 14rpx 22rpx; }
	.syn-soft-btn { display: flex; align-items: center; gap: 10rpx; padding: 13rpx 28rpx; border-radius: 40rpx; background: #fff; border: 2rpx solid #f2e5eb; box-shadow: 0 6rpx 18rpx rgba(170, 110, 145, .08); font-size: 29rpx; color: #4e3c4b; }
	.syn-date-card { background: #fff; border-radius: 28rpx; padding: 22rpx 20rpx 20rpx; margin: 0 6rpx 24rpx; box-shadow: 0 10rpx 35rpx rgba(157, 124, 144, .1); border: 2rpx solid #fbf2f4; }
	.syn-date-line { display: flex; align-items: center; justify-content: space-between; padding: 0 4rpx 20rpx; }
	.syn-date-arrow { font-size: 55rpx; width: 56rpx; color: #352b35; line-height: 1; }
	.syn-date-icon { color: #c94d86; font-size: 38rpx; margin-right: 2rpx; }
	.syn-date-value { flex: 1; text-align: center; font-size: 36rpx; font-weight: 700; letter-spacing: 1rpx; }
	.syn-unit-pill { margin: 0 15rpx 0 3rpx; background: #ed94b3; color: #fff; font-size: 24rpx; line-height: 42rpx; padding: 0 14rpx; border-radius: 14rpx; }
	.syn-week { display: flex; border-top: 2rpx solid #f8eef2; padding-top: 16rpx; }
	.syn-day { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 10rpx; }
	.syn-week-label { color: #9e939a; font-size: 25rpx; }
	.syn-day-num { width: 56rpx; height: 62rpx; line-height: 62rpx; text-align: center; border-radius: 18rpx; font-size: 33rpx; font-weight: 600; color: #322933; }
	.syn-day-num.active { background: #443b50; color: #fff; }
	.syn-consult { margin: 12rpx 0 0; background: linear-gradient(100deg, #ffe9f0, #ffe6ee); border-radius: 24rpx; padding: 28rpx 28rpx; display: flex; align-items: center; justify-content: space-between; color: #5b3e4e; font-size: 31rpx; }
	.syn-consult::before { content: '✦'; color: #ef91b0; font-size: 37rpx; margin-right: 16rpx; text-shadow: 0 4rpx 13rpx #f4b2c7; }
	.syn-consult text:first-child { flex: 1; }
	.syn-consult-arrow { width: 47rpx; height: 47rpx; line-height: 47rpx; text-align: center; border-radius: 50%; background: #fff; color: #d25d8c; font-size: 32rpx; }
	.syn-disclaimer { display: block; color: #b4a4ac; font-size: 20rpx; line-height: 1.7; margin: 22rpx 12rpx 0; }
	.syn-reading-head { position: relative; margin-top: 32rpx; display: flex; align-items: center; justify-content: space-between; padding: 0 14rpx 12rpx; min-height: 116rpx; }
	.syn-reading-title-wrap { max-width: 540rpx; }
	.syn-reading-title { font-size: 35rpx; font-weight: 700; color: #302630; }
	.syn-reading-line { margin-top: 10rpx; width: 270rpx; height: 3rpx; background: linear-gradient(90deg, #d95893, #f0c5d9); position: relative; }
	.syn-reading-dot { position: absolute; top: -6rpx; left: 55%; width: 10rpx; height: 10rpx; border-radius: 50%; background: #e77fa9; }
	.syn-mascot { width: 150rpx; height: 150rpx; margin: -26rpx 0 -20rpx; }
	.syn-ai-state { background: #fff; border-radius: 26rpx; padding: 32rpx; margin: 8rpx 8rpx 22rpx; box-shadow: 0 8rpx 28rpx rgba(155, 111, 140, .08); display: flex; flex-direction: column; gap: 14rpx; color: #9d8c96; font-size: 26rpx; line-height: 1.6; }
	.syn-ai-state-title { color: #5b4658; font-size: 31rpx; font-weight: 600; }
	.syn-ai-state.error { align-items: flex-start; }
	.syn-retry { margin-top: 8rpx; padding: 12rpx 34rpx; background: linear-gradient(135deg, #f4a4c1, #e88dad); color: #fff; border-radius: 40rpx; font-size: 27rpx; }
	.syn-skeleton { height: 22rpx; width: 90%; border-radius: 20rpx; background: linear-gradient(90deg, #f7edf2, #fdeef5, #f7edf2); }
	.syn-skeleton.short { width: 58%; }
	.syn-card { background: #fff; border-radius: 27rpx; padding: 30rpx 28rpx; margin: 0 8rpx 22rpx; box-shadow: 0 9rpx 32rpx rgba(152, 111, 139, .1); border: 2rpx solid #fcf3f6; }
	.syn-card-top, .syn-label-stars { display: flex; justify-content: space-between; align-items: center; }
	.syn-card-heading { display: block; font-size: 35rpx; font-weight: 700; margin-bottom: 22rpx; }
	.syn-attract-title { font-size: 32rpx; font-weight: 700; }
	.syn-heart { color: #d7a4c3; font-size: 42rpx; }
	.syn-attract-cols { display: flex; gap: 26rpx; margin-top: 28rpx; }
	.syn-attract-col { flex: 1; min-width: 0; }
	.syn-attract-name-row { display: flex; align-items: center; }
	.syn-avatar { width: 38rpx; height: 38rpx; line-height: 38rpx; text-align: center; border-radius: 50%; background: #eef0fc; color: #8593bb; font-size: 21rpx; margin-right: 8rpx; overflow: hidden; }
	.syn-avatar.avatar-1 { background: #fdf0f4; color: #c58da6; }
	.syn-attract-name { font-size: 27rpx; color: #473c45; }
	.syn-attract-score { margin-left: auto; font-size: 48rpx; line-height: 1; font-weight: 600; color: #2a232d; }
	.syn-percent { font-size: 20rpx; font-weight: 400; margin-left: 2rpx; color: #6e6471; }
	.syn-bar { height: 6rpx; border-radius: 8rpx; background: #f5ecf1; margin: 15rpx 0 18rpx; overflow: hidden; }
	.syn-bar-fill { height: 100%; border-radius: 8rpx; background: linear-gradient(90deg, #9da9e9, #c9b3ed); }
	.syn-bar-fill.fill-1 { background: linear-gradient(90deg, #eda5c2, #f5c7c0); }
	.syn-attract-text { display: block; font-size: 24rpx; color: #9d8e99; line-height: 1.7; }
	.syn-question { display: block; color: #ada0a8; font-size: 25rpx; margin: 14rpx 0 10rpx; }
	.syn-answer { display: block; color: #403643; font-size: 28rpx; line-height: 1.65; }
	.syn-tags { display: flex; flex-wrap: wrap; gap: 12rpx; margin: 20rpx 0 24rpx; }
	.syn-tag { padding: 7rpx 17rpx; border-radius: 10rpx; background: #f7f1f6; color: #998996; font-size: 23rpx; }
	.syn-expect-cols { display: flex; gap: 20rpx; }
	.syn-expect-col { flex: 1; display: flex; flex-direction: column; gap: 10rpx; }
	.syn-expect-dot { font-size: 18rpx; }
	.syn-expect-dot.dot-a { color: #8e9bc9; }
	.syn-expect-dot.dot-b { color: #cf8fab; }
	.syn-expect-label { color: #aa99a4; font-size: 24rpx; }
	.syn-expect-value { color: #403643; font-size: 29rpx; font-weight: 600; }
	.syn-thin-line { height: 2rpx; background: #f7eff3; margin: 26rpx 0 20rpx; }
	.syn-expect-text { color: #5c4f5c; font-size: 27rpx; line-height: 1.7; }
	.syn-card-label-pink { color: #d06c9a; font-size: 27rpx; }
	.syn-card-label-gray { display: block; color: #9c929b; font-size: 27rpx; margin-bottom: 14rpx; }
	.syn-card-title { display: block; color: #2e2631; font-size: 36rpx; font-weight: 700; line-height: 1.45; margin: 10rpx 0 18rpx; }
	.syn-stars { color: #e889ac; letter-spacing: 3rpx; font-size: 31rpx; }
	.syn-card-text { display: block; color: #514653; font-size: 28rpx; line-height: 1.9; }
	.syn-reading-card .syn-card-text { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
	.syn-reading-card .syn-card-text.expanded { display: block; -webkit-line-clamp: unset; overflow: visible; }
	.syn-card-foot { display: flex; justify-content: space-between; align-items: center; border-top: 2rpx solid #f9f0f4; margin-top: 25rpx; padding-top: 20rpx; }
	.syn-discuss { color: #ba8ea3; font-size: 23rpx; }
	.syn-full-link { color: #a78699; font-size: 26rpx; }
	.syn-progress-meta { display: flex; align-items: center; justify-content: space-between; margin-top: 20rpx; }
	.syn-progress-tag { color: #d26a99; background: #fceaf2; border-radius: 8rpx; padding: 3rpx 14rpx; font-size: 24rpx; }
	.syn-progress-time { color: #a598a0; font-size: 24rpx; }
	.syn-progress-track { height: 7rpx; border-radius: 8rpx; background: #f7edf3; margin-top: 13rpx; overflow: hidden; }
	.syn-progress-fill { height: 100%; border-radius: 8rpx; background: linear-gradient(90deg, #f5c0d4, #e684aa); }
	.syn-no-content { text-align: center; color: #b1a1ab; font-size: 26rpx; padding: 30rpx 0 48rpx; }
	.syn-empty { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 140rpx 44rpx 0; }
	.syn-empty-icon { font-size: 120rpx; color: #eaa3be; }
	.syn-empty-title { font-size: 38rpx; font-weight: 600; margin: 30rpx 0 20rpx; }
	.syn-empty-text { font-size: 27rpx; line-height: 1.8; color: #9e8e99; }
	.syn-primary-btn { margin-top: 45rpx; padding: 22rpx 68rpx; background: linear-gradient(135deg, #f5a4c3, #e987a9); border-radius: 50rpx; color: #fff; font-size: 30rpx; }
	.syn-bottom-dock { position: fixed; z-index: 20; left: 26rpx; right: 26rpx; bottom: calc(28rpx + env(safe-area-inset-bottom)); height: 98rpx; padding: 8rpx; box-sizing: border-box; border-radius: 55rpx; background: rgba(255,255,255,.97); box-shadow: 0 10rpx 35rpx rgba(63, 42, 56, .16); display: flex; gap: 10rpx; }
	.syn-bottom-item { flex: 1; border-radius: 46rpx; display: flex; align-items: center; justify-content: center; gap: 14rpx; font-size: 31rpx; color: #766a73; }
	.syn-bottom-item text:first-child { font-size: 40rpx; }
	.syn-bottom-item.active { background: #1b161d; color: #fff; }
	.syn-mask { position: fixed; inset: 0; z-index: 100; background: rgba(28, 18, 27, .38); display: flex; flex-direction: column; justify-content: flex-end; }
	.syn-sheet { background: #fffafc; border-radius: 34rpx 34rpx 0 0; padding: 30rpx 30rpx 45rpx; max-height: 78vh; display: flex; flex-direction: column; }
	.syn-sheet-head { display: flex; justify-content: space-between; font-size: 33rpx; font-weight: 600; margin-bottom: 20rpx; }
	.syn-sheet-scroll { height: 55vh; }
	.syn-param-row { display: flex; align-items: center; padding: 15rpx 4rpx; border-bottom: 2rpx solid #f7ebf2; font-size: 27rpx; }
	.syn-param-name { width: 150rpx; color: #675461; }
	.syn-param-value { flex: 1; color: #403443; }
	.syn-param-house { width: 110rpx; color: #b691a8; text-align: right; font-size: 24rpx; }
	.syn-sheet-sub { font-weight: 600; font-size: 29rpx; margin-top: 30rpx; }
	.syn-page.selection-active { padding-bottom: 0; }
	.syn-pick-page { height: calc(100vh - var(--status-bar-height, 0px)); margin: 0 -24rpx; padding: 0 24rpx; box-sizing: border-box; display: flex; flex-direction: column; background: linear-gradient(180deg, #fff7fa 0%, #fffaf9 38%, #fffaf9 100%); }
	.syn-pick-head { position: relative; display: flex; align-items: center; justify-content: center; min-height: 154rpx; padding-top: 10rpx; }
	.syn-pick-back { position: absolute; left: 0; top: 44rpx; width: 64rpx; font-size: 58rpx; }
	.syn-pick-heading { display: flex; flex-direction: column; align-items: center; gap: 6rpx; }
	.syn-pick-kicker { color: #d48daa; font-size: 20rpx; letter-spacing: 3rpx; }
	.syn-pick-title { color: #332731; font-size: 42rpx; font-weight: 700; letter-spacing: 1rpx; }
	.syn-pick-count { position: absolute; right: 2rpx; bottom: 28rpx; color: #b28da2; font-size: 25rpx; background: #fbe9f2; padding: 5rpx 15rpx; border-radius: 20rpx; }
	.syn-pick-hint { padding: 24rpx 27rpx; border-radius: 25rpx; background: linear-gradient(130deg, #fff0f6, #fce9f3); border: 2rpx solid #fbe1eb; display: flex; flex-direction: column; gap: 10rpx; }
	.syn-pick-hint-main { color: #70445d; font-size: 27rpx; line-height: 1.55; }
	.syn-pick-hint-sub { color: #b08ba0; font-size: 23rpx; line-height: 1.55; }
	.syn-pick-search-box { margin: 22rpx 0 12rpx; height: 76rpx; border-radius: 24rpx; background: #fff; border: 2rpx solid #f4e5ed; box-shadow: 0 5rpx 18rpx rgba(169, 118, 148, .06); display: flex; align-items: center; padding: 0 23rpx; }
	.syn-pick-search-icon { font-size: 38rpx; color: #c09aab; margin-right: 13rpx; }
	.syn-pick-search-input { flex: 1; height: 70rpx; line-height: 70rpx; font-size: 27rpx; color: #453541; }
	.syn-pick-search-clear { color: #c7a1b4; font-size: 38rpx; padding: 0 8rpx; }
	.syn-pick-list { flex: 1; min-height: 0; height: 0; padding: 8rpx 0 0; }
	.syn-pick-row { display: flex; align-items: center; gap: 18rpx; min-height: 112rpx; margin-bottom: 14rpx; padding: 17rpx 21rpx; box-sizing: border-box; background: #fff; border: 2rpx solid #fbebf2; border-radius: 26rpx; box-shadow: 0 6rpx 22rpx rgba(169, 119, 148, .06); }
	.syn-pick-row.picked { border-color: #edafc9; background: linear-gradient(120deg, #fff8fb, #fdf0f7); box-shadow: 0 8rpx 24rpx rgba(212, 121, 162, .12); }
	.syn-pick-check { width: 40rpx; height: 40rpx; line-height: 38rpx; text-align: center; border: 2rpx solid #dccdd6; border-radius: 50%; box-sizing: border-box; color: #fff; font-size: 23rpx; flex-shrink: 0; }
	.syn-pick-row.picked .syn-pick-check { border-color: transparent; background: linear-gradient(135deg, #f2a3c2, #e983ab); }
	.syn-pick-avatar { width: 67rpx; height: 67rpx; line-height: 67rpx; text-align: center; color: #b3869d; background: #fcecf4; border-radius: 50%; font-size: 29rpx; font-weight: 600; flex-shrink: 0; }
	.syn-pick-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 8rpx; }
	.syn-pick-name-line { display: flex; align-items: center; gap: 12rpx; }
	.syn-pick-name { font-size: 31rpx; font-weight: 600; color: #382b36; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.syn-pick-role { padding: 3rpx 12rpx; border-radius: 9rpx; background: #f9ddea; color: #c35d8e; font-size: 20rpx; }
	.syn-pick-role.secondary { background: #f3eaf9; color: #9872b1; }
	.syn-pick-meta { color: #ac9ba6; font-size: 23rpx; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.syn-pick-add { margin: 10rpx auto 0; padding: 17rpx 40rpx; border: 2rpx dashed #ecc9d9; border-radius: 24rpx; text-align: center; color: #cf7fa1; font-size: 27rpx; background: #fff9fc; }
	.syn-pick-bottom-space { height: 30rpx; }
	.syn-pick-empty { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 90rpx 30rpx 30rpx; }
	.syn-pick-empty-star { color: #e9a2bd; font-size: 70rpx; }
	.syn-pick-empty-title { font-size: 34rpx; font-weight: 600; color: #4d3a49; margin: 20rpx 0 14rpx; }
	.syn-pick-empty-text { color: #a28f9c; font-size: 26rpx; line-height: 1.75; }
	.syn-pick-empty-add { margin-top: 32rpx; padding: 21rpx 64rpx; background: linear-gradient(135deg, #f3a2c0, #e785a8); border: none; color: #fff; }
	.syn-pick-noresult { text-align: center; color: #aa95a3; font-size: 27rpx; padding: 70rpx 0; }
	.syn-pick-foot { margin: 0 -24rpx; padding: 20rpx 34rpx calc(20rpx + env(safe-area-inset-bottom)); display: flex; align-items: center; justify-content: space-between; gap: 20rpx; background: rgba(255,255,255,.98); border-radius: 33rpx 33rpx 0 0; box-shadow: 0 -8rpx 30rpx rgba(128, 78, 105, .09); }
	.syn-pick-selected { display: flex; flex-direction: column; gap: 7rpx; min-width: 0; flex: 1; }
	.syn-pick-selected-main { color: #4a3946; font-size: 26rpx; font-weight: 600; }
	.syn-pick-selected-names { color: #b08ca0; font-size: 23rpx; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.syn-pick-confirm { flex-shrink: 0; min-width: 207rpx; text-align: center; padding: 22rpx 28rpx; border-radius: 44rpx; background: linear-gradient(135deg, #f3a1bf, #e57fa5); color: #fff; font-size: 29rpx; font-weight: 600; box-shadow: 0 8rpx 20rpx rgba(224, 118, 158, .24); }
	.syn-pick-confirm.disabled { opacity: .38; box-shadow: none; }
	.skin-peach { background: #fffaf5; }
</style>
