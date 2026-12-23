<template>
	<view class="skc-page">
		<view class="skc-glow skc-glow-a"></view>
		<view class="skc-glow skc-glow-b"></view>
		<view class="skc-topbar">
			<view class="skc-back" hover-class="tap-dim" @click="goBack"><text>‹</text></view>
			<view class="skc-topbar-center">
				<text class="skc-kicker">RIKALM · SKY CALENDAR</text>
				<text class="skc-topbar-title">星象日历</text>
			</view>
			<view class="skc-topbar-side"></view>
		</view>

		<scroll-view scroll-y class="skc-scroll" :show-scrollbar="false">
			<view class="skc-inner">
				<view class="skc-monthbar">
					<view class="skc-month-switch">
						<view class="skc-month-arrow" hover-class="tap-dim" @click="shiftMonth(-1)"><text>‹</text></view>
						<picker mode="date" fields="month" :value="selectedDate" @change="onMonthPick">
							<view class="skc-month-label">
								<text>{{ monthLabel }}</text><text class="skc-month-caret">⌄</text>
							</view>
						</picker>
						<view class="skc-month-arrow" hover-class="tap-dim" @click="shiftMonth(1)"><text>›</text></view>
					</view>
					<view class="skc-today-btn" hover-class="tap-dim" @click="goToday"><text>回今天</text></view>
				</view>

				<view class="skc-calendar glass">
					<view class="skc-weekdays">
						<text v-for="name in weekdayNames" :key="'week-' + name" class="skc-weekday">{{ name }}</text>
					</view>
					<view v-if="monthLoading && !monthWeeks.length" class="skc-month-loading"><text>正在排算这个月的星象…</text></view>
					<view class="skc-weeks">
						<view v-for="week in visibleWeeks" :key="week.key" class="skc-week">
							<view v-for="day in week.days" :key="day.date" class="skc-day"
								:class="{ 'skc-day-muted': !day.inMonth, 'skc-day-selected': day.date === selectedDate, 'skc-day-today': day.date === today }"
								hover-class="tap-dim" @click="selectDay(day)">
								<text v-if="day.markLabel" class="skc-day-mark" :class="'skc-day-mark-' + day.markKind">{{ day.markLabel }}</text>
								<text v-else class="skc-day-lunar">{{ day.lunarShort }}</text>
								<text class="skc-day-number">{{ day.day }}</text>
								<text class="skc-day-moon">{{ day.moonShort }}</text>
							</view>
						</view>
					</view>
					<view class="skc-calendar-toggle" hover-class="tap-dim" @click="calendarExpanded = !calendarExpanded">
						<text>{{ calendarExpanded ? '收起日历' : '展开日历' }}</text>
						<text class="skc-toggle-chevron">{{ calendarExpanded ? '⌃' : '⌄' }}</text>
					</view>
				</view>

				<view class="skc-day-summary">
					<view class="skc-lunar-line">
						<text class="skc-lunar-chip">农历</text>
						<text class="skc-lunar-date">{{ selectedLunar.full }}</text>
					</view>
					<text class="skc-gregorian">{{ selectedDate }}</text>
				</view>

				<view class="skc-now-card glass">
					<text class="skc-now-label">{{ selectedDate === today ? '今天是' : '这一天是' }}</text>
					<view class="skc-now-tags">
						<text v-if="selectedSunSign" class="skc-now-tag">{{ selectedSunSign }}座</text>
						<text v-for="mark in selectedMarks" :key="'now-mark-' + mark.name" class="skc-now-tag"
							:class="'skc-now-mark-' + mark.kind">{{ mark.name }}</text>
						<text v-if="!selectedSunSign" class="skc-now-tag">正在换算星位</text>
					</view>
				</view>

				<view class="skc-section-head">
					<view class="skc-section-heading">
						<view class="skc-section-icon"><text>✦</text></view>
						<text class="skc-section-title">星象日历</text>
					</view>
					<text class="skc-event-count">{{ selectedEvents.length }} 条</text>
				</view>

				<view v-if="eventsLoading" class="skc-state glass"><text>正在排算这一天的星象…</text></view>
				<view v-else-if="!selectedEvents.length" class="skc-state glass"><text>这一天没有需要特别留意的月亮相位或换座。</text></view>
				<view v-else class="skc-event-list">
					<view v-if="readingLoading" class="skc-reading-state">
						<text class="skc-reading-dot"></text><text>正在生成这一天的星象解读…</text>
					</view>
					<view v-else-if="readingError" class="skc-reading-state skc-reading-error">
						<text>{{ readingError }}</text><text class="skc-retry" @click="retryReading">重试</text>
					</view>
					<view v-for="event in decoratedEvents" :key="event.id" class="skc-event-row">
						<text class="skc-event-time">{{ event.time }}</text>
						<view class="skc-event-card glass" :class="'skc-event-' + event.type">
							<text class="skc-event-title">{{ event.title }}</text>
							<text v-if="event.advice" class="skc-event-advice">{{ event.advice }}</text>
							<view v-if="event.text" class="skc-event-detail">
								<text class="skc-event-text">{{ isEventExpanded(event.id) ? event.text : shortText(event.text) }}</text>
								<text v-if="event.text.length > 80" class="skc-event-more" @click.stop="toggleEvent(event.id)">{{ isEventExpanded(event.id) ? '收起' : '全文' }}</text>
							</view>
							<view v-if="event.featured && event.text" class="skc-event-community-row">
								<view class="skc-event-community" hover-class="tap-dim" @click.stop="openEventCommunity(event)">
									<text class="skc-event-flame">🔥</text>
									<text class="skc-event-community-text">同类交流地 · {{ participantsOf(event.title) }} 测友正在讨论</text>
									<text class="skc-event-arrow">›</text>
								</view>
							</view>
						</view>
					</view>
				</view>

				<view class="skc-disclaimer">
					<text>星象解读仅供娱乐与自我探索，不代表价值评判，也不构成现实指导。</text>
					<text>时间按档案所在地时区显示 · 月空亡以传统七曜的主要相位计。</text>
				</view>
				<view class="skc-bottom-space"></view>
			</view>
		</scroll-view>
	</view>
</template>

<script>
	import { buildSkyDayEvents } from '@/common/astro/skyEvents.js'
	import { computeChart } from '@/common/astro/chart.js'
	import { normalizeSettings, createSettings } from '@/common/astro/settings.js'
	import { DEMO_PROFILE } from '@/common/astro/data.js'
	import { todayParts } from '@/common/astro/variants.js'
	import {
		interpretAstrology, syncAstrologySkyCommentTypes, getAstrologyCommentParticipantCounts
	} from '@/api/community.js'
	import {
		buildSkyReadingInput, buildSkyReadingCacheKey, mergeSkyReadingResponse, isSkyFeaturedEvent
	} from '@/common/astro/skyReadings.js'
	import { lunarDateInfo, calendarMarksForDate } from '@/common/astro/skyCalendarMarks.js'
	import { savePersonalityCommentContext } from '@/common/astro/personalityTypes.js'

	const PROFILES_KEY = 'rikalm_astro_profiles_v1'
	const ACTIVE_KEY = 'rikalm_astro_active_profile_v1'
	const SETTINGS_KEY = 'rikalm_astro_chart_settings_v1'
	const WEEKDAY_NAMES = ['日', '一', '二', '三', '四', '五', '六']
	const SIGN_SHORT = { 白羊: '羊', 金牛: '牛', 双子: '双', 巨蟹: '蟹', 狮子: '狮', 处女: '处', 天秤: '秤', 天蝎: '蝎', 射手: '射', 摩羯: '摩', 水瓶: '瓶', 双鱼: '鱼' }

	function pad2(value) {
		return String(value).padStart(2, '0')
	}

	function dateToKey(date) {
		return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate())
	}

	function parseDate(dateKey) {
		const parts = String(dateKey || '').split('-').map(Number)
		if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) return new Date()
		return new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0)
	}

	function addDays(dateKey, delta) {
		const date = parseDate(dateKey)
		date.setDate(date.getDate() + delta)
		return dateToKey(date)
	}

	export default {
		data() {
			return {
				weekdayNames: WEEKDAY_NAMES,
				today: todayParts().date,
				selectedDate: todayParts().date,
				displayMonth: todayParts().date.slice(0, 7),
				calendarExpanded: false,
				monthWeeks: [],
				monthLoading: true,
				monthSeq: 0,
				monthTimer: null,
				daySeq: 0,
				dayTimer: null,
				eventsLoading: true,
				selectedEvents: [],
				expandedEventIds: [],
				readingSeq: 0,
				readingLoading: false,
				readingError: '',
				readingMap: {},
				commentSeq: 0,
				commentCounts: {},
				profile: null,
				settings: createSettings('modern')
			}
		},
		computed: {
			monthLabel() {
				const parts = this.displayMonth.split('-')
				return Number(parts[0]) + '年' + Number(parts[1]) + '月'
			},
			visibleWeeks() {
				if (this.calendarExpanded) return this.monthWeeks
				return this.monthWeeks.filter(week => week.days.some(day => day.date === this.selectedDate))
			},
			selectedLunar() {
				return lunarDateInfo(this.selectedDate)
			},
			selectedDayInfo() {
				for (let i = 0; i < this.monthWeeks.length; i++) {
					const found = this.monthWeeks[i].days.find(day => day.date === this.selectedDate)
					if (found) return found
				}
				return null
			},
			selectedMarks() {
				if (this.selectedDayInfo && Array.isArray(this.selectedDayInfo.marks)) return this.selectedDayInfo.marks
				return calendarMarksForDate(this.selectedDate)
			},
			selectedSunSign() {
				if (this.selectedDayInfo && this.selectedDayInfo.sunSign) return this.selectedDayInfo.sunSign.replace('座', '')
				const ingress = this.selectedEvents.find(event => event.type === 'ingress' && event.key === 'sun')
				return ingress ? ingress.title.replace('太阳进入', '').replace('座', '') : ''
			},
			selectedSolarTerm() {
				const mark = this.selectedMarks.find(item => item.isTerm)
				return mark ? mark.name : ''
			},
			decoratedEvents() {
				return this.selectedEvents.map(event => {
					const insight = this.readingMap[event.id] || {}
					return Object.assign({}, event, {
						featured: isSkyFeaturedEvent(event),
						advice: insight.advice || '',
						text: insight.text || ''
					})
				})
			}
		},
		onLoad(options) {
			this.loadContext()
			this.today = todayParts().date
			let initial = this.today
			try {
				const queried = options && options.date ? decodeURIComponent(options.date) : ''
				if (/^\d{4}-\d{2}-\d{2}$/.test(queried)) initial = queried
			} catch (e) {}
			this.selectedDate = initial
			this.displayMonth = initial.slice(0, 7)
			this.refreshMonthView()
			this.loadSelectedDay()
		},
		onShow() {
			// 从某个天象的交流区返回时，刷新讨论人数。
			if (!this.eventsLoading && this.selectedEvents.length) this.ensureSkyCommentTypes(this.selectedEvents)
		},
		onUnload() {
			if (this.monthTimer) clearTimeout(this.monthTimer)
			if (this.dayTimer) clearTimeout(this.dayTimer)
		},
		methods: {
			loadContext() {
				let profiles = []
				let active = ''
				let savedSettings = null
				try {
					profiles = uni.getStorageSync(PROFILES_KEY) || []
					active = uni.getStorageSync(ACTIVE_KEY) || ''
					savedSettings = uni.getStorageSync(SETTINGS_KEY)
				} catch (e) {}
				if (!Array.isArray(profiles)) profiles = []
				const chosen = profiles.find(item => item && item.id === active) || profiles[0]
				this.profile = chosen || DEMO_PROFILE
				this.settings = normalizeSettings(savedSettings || createSettings('modern'))
			},
			hasLogin() {
				try {
					return !!uni.getStorageSync('token')
				} catch (e) {
					return false
				}
			},
			goBack() {
				const pages = getCurrentPages()
				if (pages.length > 1) uni.navigateBack()
				else uni.reLaunch({ url: '/pages/community/astrology-chart?kind=sky' })
			},
			buildDayPreview(dateKey, month) {
				const date = parseDate(dateKey)
				const lunar = lunarDateInfo(dateKey)
				const marks = calendarMarksForDate(dateKey)
				const primaryMark = marks[0] || null
				let sunSign = ''
				let moonShort = ''
				try {
					const chart = computeChart(Object.assign({}, this.profile, { birthDate: dateKey, birthTime: '12:00' }), this.settings)
					const sun = chart && chart.sun
					const moon = chart && chart.moon
					sunSign = sun ? (sun.signName || '') : ''
					const moonName = moon ? String(moon.signName || '').replace('座', '') : ''
					moonShort = SIGN_SHORT[moonName] ? '月' + SIGN_SHORT[moonName] : ''
				} catch (e) {}
				return {
					date: dateKey,
					day: date.getDate(),
					inMonth: dateKey.slice(0, 7) === month,
					lunarShort: lunar.day,
					moonShort,
					sunSign,
					marks,
					markLabel: primaryMark ? primaryMark.name : '',
					markKind: primaryMark ? primaryMark.kind : ''
				}
			},
			buildMonthWeeks(month) {
				const parts = month.split('-').map(Number)
				const first = new Date(parts[0], parts[1] - 1, 1, 12)
				const start = addDays(dateToKey(first), -first.getDay())
				const weeks = []
				for (let w = 0; w < 6; w++) {
					const days = []
					for (let i = 0; i < 7; i++) days.push(this.buildDayPreview(addDays(start, w * 7 + i), month))
					weeks.push({ key: month + '-' + w, days })
				}
				return weeks
			},
			refreshMonthView() {
				const seq = ++this.monthSeq
				const month = this.displayMonth
				if (this.monthTimer) clearTimeout(this.monthTimer)
				this.monthLoading = true
				this.monthTimer = setTimeout(() => {
					if (seq !== this.monthSeq) return
					try {
						this.monthWeeks = this.buildMonthWeeks(month)
					} catch (e) {
						this.monthWeeks = []
					}
					this.monthLoading = false
				}, 30)
			},
			loadSelectedDay() {
				const seq = ++this.daySeq
				const date = this.selectedDate
				if (this.dayTimer) clearTimeout(this.dayTimer)
				this.eventsLoading = true
				this.selectedEvents = []
				this.expandedEventIds = []
				this.readingSeq += 1
				this.commentSeq += 1
				this.readingMap = {}
				this.readingLoading = false
				this.readingError = ''
				this.commentCounts = {}
				this.dayTimer = setTimeout(() => {
					if (seq !== this.daySeq) return
					let events = []
					try {
						if (this.profile) {
							events = buildSkyDayEvents({ profile: this.profile, targetDate: date, settings: this.settings })
						}
					} catch (e) {
						events = []
					}
					if (seq !== this.daySeq) return
					this.selectedEvents = events
					this.eventsLoading = false
					if (!events.length) return
					this.ensureSkyCommentTypes(events)
					this.generateSkyReading(events)
				}, 30)
			},
			async ensureSkyCommentTypes(events) {
				const seq = ++this.commentSeq
				const titles = []
				;(events || []).forEach(event => {
					if (event.title && titles.indexOf(event.title) === -1) titles.push(event.title)
				})
				if (!titles.length || !this.hasLogin()) return
				try {
					await syncAstrologySkyCommentTypes({ titles })
					if (seq !== this.commentSeq) return
					const counts = await getAstrologyCommentParticipantCounts({ dimension: 'sky', typeKeys: titles })
					if (seq !== this.commentSeq) return
					const next = {}
					titles.forEach(title => { next[title] = Number(counts && counts[title]) || 0 })
					this.commentCounts = next
				} catch (e) {
					if (seq === this.commentSeq) this.commentCounts = {}
				}
			},
			async generateSkyReading(events) {
				const seq = ++this.readingSeq
				this.readingLoading = true
				this.readingError = ''
				this.readingMap = {}
				if (!events || !events.length) {
					this.readingLoading = false
					return
				}
				if (!this.hasLogin()) {
					this.readingLoading = false
					this.readingError = '登录后查看完整星象解读'
					return
				}
				try {
					const data = await interpretAstrology({
						kind: 'sky',
						title: '星象日历 · ' + this.selectedDate,
						summary: JSON.stringify(buildSkyReadingInput(this.selectedDate, events)),
						scene: 'sky-events',
						cacheDate: this.selectedDate,
						cacheKey: buildSkyReadingCacheKey(this.selectedDate, events)
					})
					if (seq !== this.readingSeq) return
					this.readingMap = mergeSkyReadingResponse(events, data && data.text)
					this.readingLoading = false
				} catch (e) {
					if (seq !== this.readingSeq) return
					this.readingLoading = false
					this.readingError = (e && (e.message || e.msg)) || '星象解读生成失败，请重试'
				}
			},
			retryReading() {
				if (this.selectedEvents.length) this.generateSkyReading(this.selectedEvents)
			},
			shiftMonth(delta) {
				const parts = this.displayMonth.split('-').map(Number)
				const target = new Date(parts[0], parts[1] - 1 + delta, 1, 12)
				this.setDisplayMonth(dateToKey(target).slice(0, 7))
			},
			onMonthPick(event) {
				const value = event && event.detail && event.detail.value
				if (/^\d{4}-\d{2}$/.test(value || '')) this.setDisplayMonth(value)
			},
			setDisplayMonth(month) {
				const parts = month.split('-').map(Number)
				const oldDay = Number(this.selectedDate.slice(8, 10))
				const maxDay = new Date(parts[0], parts[1], 0).getDate()
				const nextDay = Math.max(1, Math.min(oldDay, maxDay))
				this.displayMonth = month
				this.selectedDate = month + '-' + pad2(nextDay)
				this.refreshMonthView()
				this.loadSelectedDay()
			},
			selectDay(day) {
				if (!day || day.date === this.selectedDate) return
				this.selectedDate = day.date
				if (this.displayMonth !== day.date.slice(0, 7)) {
					this.displayMonth = day.date.slice(0, 7)
					this.refreshMonthView()
				}
				this.loadSelectedDay()
			},
			goToday() {
				const today = todayParts().date
				this.today = today
				if (this.displayMonth !== today.slice(0, 7)) {
					this.displayMonth = today.slice(0, 7)
					this.refreshMonthView()
				}
				this.selectedDate = today
				this.loadSelectedDay()
			},
			shortText(text) {
				const value = String(text || '')
				return value.length > 80 ? value.slice(0, 80) + '…' : value
			},
			isEventExpanded(id) {
				return this.expandedEventIds.indexOf(id) !== -1
			},
			toggleEvent(id) {
				const index = this.expandedEventIds.indexOf(id)
				if (index === -1) this.expandedEventIds.push(id)
				else this.expandedEventIds.splice(index, 1)
			},
			participantsOf(title) {
				return this.commentCounts[title] || 0
			},
			openEventCommunity(event) {
				if (!event) return
				savePersonalityCommentContext({
					dimension: 'sky',
					typeKey: event.title,
					typeLabel: event.title,
					signLabel: '',
					summary: event.text || event.advice || event.title
				})
				uni.navigateTo({
					url: '/pages/community/astrology-personality-comments?dimension=sky&typeKey=' + encodeURIComponent(event.title)
				})
			}
		}
	}
</script>

<style scoped>
	.skc-page {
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

	.skc-glow {
		position: absolute;
		border-radius: 50%;
		pointer-events: none;
	}

	.skc-glow-a {
		left: -260rpx;
		top: -200rpx;
		width: 760rpx;
		height: 760rpx;
		background: radial-gradient(circle, rgba(110, 83, 239, 0.22), rgba(110, 83, 239, 0) 68%);
	}

	.skc-glow-b {
		right: -280rpx;
		top: 520rpx;
		width: 700rpx;
		height: 700rpx;
		background: radial-gradient(circle, rgba(245, 193, 120, 0.11), rgba(245, 193, 120, 0) 68%);
	}

	.tap-dim {
		opacity: 0.65;
	}

	.skc-topbar {
		position: relative;
		z-index: 5;
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: calc(var(--status-bar-height, 0px) + 18rpx) 26rpx 12rpx;
		box-sizing: border-box;
	}

	.skc-back {
		display: flex;
		align-items: center;
		width: 80rpx;
		height: 72rpx;
		font-size: 58rpx;
		line-height: 1;
		color: #eadcc7;
	}

	.skc-topbar-center {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.skc-kicker {
		font-size: 17rpx;
		line-height: 1.4;
		letter-spacing: 3rpx;
		color: #9384b4;
	}

	.skc-topbar-title {
		margin-top: 3rpx;
		font-family: 'Songti SC', 'STSong', 'Noto Serif SC', serif;
		font-size: 32rpx;
		font-weight: 700;
		letter-spacing: 3rpx;
		color: #efdfc4;
	}

	.skc-topbar-side {
		width: 80rpx;
		height: 72rpx;
	}

	.skc-scroll {
		position: relative;
		z-index: 1;
		flex: 1;
		min-height: 0;
	}

	.skc-inner {
		padding: 10rpx 24rpx 0;
		box-sizing: border-box;
	}

	.glass {
		border: 1rpx solid rgba(228, 204, 162, 0.14);
		border-radius: 28rpx;
		background: linear-gradient(160deg, rgba(35, 26, 61, 0.92), rgba(16, 12, 34, 0.94));
		box-shadow: 0 18rpx 55rpx rgba(0, 0, 0, 0.22), inset 0 1rpx 0 rgba(255, 255, 255, 0.035);
	}

	.skc-monthbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin: 8rpx 0 20rpx;
	}

	.skc-month-switch {
		display: flex;
		align-items: center;
		gap: 8rpx;
	}

	.skc-month-arrow {
		width: 48rpx;
		height: 48rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 36rpx;
		color: #a999c4;
	}

	.skc-month-label {
		display: flex;
		align-items: center;
		gap: 10rpx;
		font-size: 45rpx;
		font-weight: 600;
		line-height: 1.3;
		color: #f3e9d7;
	}

	.skc-month-caret {
		font-size: 25rpx;
		color: #b7a8d0;
	}

	.skc-today-btn {
		padding: 7rpx 21rpx;
		border: 1rpx solid rgba(222, 205, 172, 0.27);
		border-radius: 30rpx;
		font-size: 23rpx;
		line-height: 1.4;
		color: #dbcaae;
		background: rgba(255, 255, 255, 0.035);
	}

	.skc-calendar {
		padding: 18rpx 12rpx 0;
	}

	.skc-weekdays {
		display: flex;
		align-items: center;
		height: 44rpx;
	}

	.skc-weekday {
		flex: 1;
		text-align: center;
		font-size: 22rpx;
		color: #a59ab5;
	}

	.skc-week {
		display: flex;
		align-items: stretch;
		margin-top: 5rpx;
	}

	.skc-month-loading {
		padding: 60rpx 0;
		text-align: center;
		font-size: 24rpx;
		color: #9f91b9;
	}

	.skc-day {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		height: 112rpx;
		margin: 0 3rpx;
		border-radius: 20rpx;
		box-sizing: border-box;
	}

	.skc-day-muted {
		opacity: 0.3;
	}

	.skc-day-lunar {
		font-size: 18rpx;
		line-height: 1.25;
		color: #9184a8;
	}

	.skc-day-mark {
		max-width: 100%;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
		font-size: 18rpx;
		font-weight: 500;
		line-height: 1.25;
	}

	.skc-day-mark-holiday {
		color: #ff929c;
	}

	.skc-day-mark-term {
		color: #72d3cd;
	}

	.skc-day-mark-festival {
		color: #ffb69f;
	}

	.skc-day-number {
		margin: 2rpx 0 4rpx;
		font-size: 39rpx;
		font-weight: 600;
		line-height: 1.15;
		color: #ebe0cc;
	}

	.skc-day-today .skc-day-number {
		color: #f6d598;
	}

	.skc-day-moon {
		min-height: 24rpx;
		font-size: 18rpx;
		line-height: 1.2;
		color: #79c7c2;
	}

	.skc-day-selected {
		background: linear-gradient(150deg, #6459ca 0%, #3d63bf 100%);
		box-shadow: 0 10rpx 26rpx rgba(82, 90, 208, 0.3);
	}

	.skc-day-selected .skc-day-lunar,
	.skc-day-selected .skc-day-mark,
	.skc-day-selected .skc-day-number,
	.skc-day-selected .skc-day-moon {
		color: #ffffff;
	}

	.skc-calendar-toggle {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 8rpx;
		height: 65rpx;
		font-size: 22rpx;
		color: #a99abd;
	}

	.skc-toggle-chevron {
		font-size: 30rpx;
		line-height: 1;
	}

	.skc-day-summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin: 24rpx 4rpx 16rpx;
	}

	.skc-lunar-line {
		display: flex;
		align-items: center;
		gap: 10rpx;
	}

	.skc-lunar-chip {
		padding: 4rpx 10rpx;
		border-radius: 8rpx;
		font-size: 20rpx;
		line-height: 1.4;
		color: #0d1223;
		background: #66c8c4;
	}

	.skc-lunar-date {
		font-size: 31rpx;
		font-weight: 600;
		color: #f0e5d2;
	}

	.skc-gregorian {
		font-size: 20rpx;
		color: #8e82a6;
	}

	.skc-now-card {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 28rpx 30rpx;
		border-radius: 22rpx;
	}

	.skc-now-label {
		font-size: 28rpx;
		color: #eee3ce;
	}

	.skc-now-tags {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: 8rpx 10rpx;
	}

	.skc-now-tag {
		padding: 8rpx 15rpx;
		border-radius: 12rpx;
		font-size: 22rpx;
		line-height: 1.35;
		color: #99ded8;
		background: rgba(93, 197, 193, 0.12);
	}

	.skc-now-term {
		color: #ff9e9d;
		background: rgba(239, 135, 137, 0.12);
	}

	.skc-now-mark-holiday {
		color: #ffaeb1;
		background: rgba(239, 135, 137, 0.14);
	}

	.skc-now-mark-term {
		color: #99ded8;
		background: rgba(93, 197, 193, 0.12);
	}

	.skc-now-mark-festival {
		color: #ffd0b4;
		background: rgba(245, 193, 120, 0.12);
	}

	.skc-section-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin: 36rpx 4rpx 16rpx;
	}

	.skc-section-heading {
		display: flex;
		align-items: center;
		gap: 12rpx;
	}

	.skc-section-icon {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 42rpx;
		height: 42rpx;
		border-radius: 13rpx;
		font-size: 22rpx;
		color: #212012;
		background: linear-gradient(135deg, #ffe7a7, #eabf73);
	}

	.skc-section-title {
		font-size: 31rpx;
		font-weight: 600;
		color: #f0e3c8;
	}

	.skc-event-count {
		font-size: 21rpx;
		color: #8d82a4;
	}

	.skc-state {
		padding: 46rpx 24rpx;
		text-align: center;
		font-size: 25rpx;
		line-height: 1.7;
		color: #a599b8;
	}

	.skc-event-list {
		display: flex;
		flex-direction: column;
		gap: 16rpx;
	}

	.skc-reading-state {
		display: flex;
		align-items: center;
		gap: 12rpx;
		padding: 10rpx 6rpx 4rpx;
		font-size: 22rpx;
		color: #a99abd;
	}

	.skc-reading-dot {
		width: 12rpx;
		height: 12rpx;
		border-radius: 50%;
		background: #f0bc72;
		box-shadow: 0 0 18rpx rgba(245, 193, 120, 0.7);
	}

	.skc-reading-error {
		justify-content: space-between;
		color: #df9e9d;
	}

	.skc-retry {
		padding: 4rpx 12rpx;
		border: 1rpx solid rgba(239, 150, 143, 0.4);
		border-radius: 16rpx;
		color: #f3c3a7;
	}

	.skc-event-row {
		display: flex;
		align-items: flex-start;
		gap: 16rpx;
	}

	.skc-event-time {
		flex-shrink: 0;
		width: 76rpx;
		padding-top: 24rpx;
		text-align: right;
		font-size: 23rpx;
		line-height: 1.3;
		color: #a79abb;
		font-variant-numeric: tabular-nums;
	}

	.skc-event-card {
		flex: 1;
		min-width: 0;
		padding: 23rpx 27rpx;
		border-radius: 24rpx;
	}

	.skc-event-title {
		display: block;
		font-size: 29rpx;
		font-weight: 600;
		line-height: 1.45;
		color: #e8ca9d;
	}

	.skc-event-advice {
		display: block;
		margin-top: 8rpx;
		font-size: 24rpx;
		line-height: 1.65;
		color: #baaecb;
	}

	.skc-event-detail {
		margin-top: 12rpx;
		font-size: 25rpx;
		line-height: 1.8;
		color: #c5b8d6;
	}

	.skc-event-text {
		color: #c5b8d6;
	}

	.skc-event-more {
		margin-left: 10rpx;
		font-size: 23rpx;
		color: #72c7c9;
	}

	.skc-event-community-row {
		margin-top: 18rpx;
		padding-top: 15rpx;
		border-top: 1rpx solid rgba(207, 191, 223, 0.13);
	}

	.skc-event-community {
		display: flex;
		align-items: center;
		gap: 8rpx;
	}

	.skc-event-flame {
		font-size: 25rpx;
	}

	.skc-event-community-text {
		flex: 1;
		font-size: 23rpx;
		line-height: 1.5;
		color: #e2c59c;
	}

	.skc-event-arrow {
		font-size: 32rpx;
		line-height: 1;
		color: #a696c0;
	}

	.skc-disclaimer {
		display: flex;
		flex-direction: column;
		gap: 5rpx;
		padding: 30rpx 7rpx 0;
		font-size: 19rpx;
		line-height: 1.65;
		color: #7d7394;
	}

	.skc-bottom-space {
		height: calc(50rpx + env(safe-area-inset-bottom));
	}
</style>
