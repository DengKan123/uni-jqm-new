<template>
	<view class="ftn-page">
		<view class="ftn-glow ftn-glow-a"></view>
		<view class="ftn-glow ftn-glow-b"></view>
		<view class="ftn-topbar">
			<view class="ftn-back" hover-class="tap-dim" @click="goBack"><text>‹</text></view>
			<view class="ftn-topbar-center">
				<text class="ftn-kicker">RIKALM · TRANSIT FORTUNE</text>
				<text class="ftn-topbar-title">行运运势</text>
			</view>
			<view class="ftn-chart-link" hover-class="tap-dim" @click="viewChart"><text>查看星盘 ›</text></view>
		</view>

		<scroll-view scroll-y class="ftn-scroll" :show-scrollbar="false">
			<view class="ftn-inner">
				<view class="ftn-period-tabs">
					<view v-for="tab in periodTabs" :key="'ftn-tab-' + tab.key" class="ftn-period-tab"
						:class="{ active: periodType === tab.key }" hover-class="tap-dim" @click="setPeriodType(tab.key)">
						<text>{{ tab.label }}</text>
					</view>
				</view>

				<view class="ftn-date-nav">
					<view class="ftn-arrow" hover-class="tap-dim" @click="shiftPeriod(-1)"><text>‹</text></view>
					<picker mode="date" :value="anchorDate" start="1990-01-01" end="2100-12-31" @change="onPickDate">
						<view class="ftn-range">
							<text>{{ period.rangeLabel }}</text><text class="ftn-range-caret">⌄</text>
						</view>
					</picker>
					<view class="ftn-arrow" hover-class="tap-dim" @click="shiftPeriod(1)"><text>›</text></view>
				</view>

				<view class="ftn-period-choices">
					<view v-for="choice in choices" :key="'ftn-choice-' + choice.anchor" class="ftn-choice"
						:class="{ active: choice.anchor === period.baseDate }" hover-class="tap-dim" @click="selectChoice(choice)">
						<text class="ftn-choice-eyebrow">{{ choice.eyebrow }}</text>
						<text class="ftn-choice-title">{{ choice.title }}</text>
						<text class="ftn-choice-caption">{{ choice.caption }}</text>
					</view>
				</view>

				<view v-if="loading" class="ftn-state glass">
					<view class="ftn-spinner"></view>
					<text class="ftn-state-title">正在读取{{ period.periodName }}…</text>
					<text class="ftn-state-sub">首次生成会稍慢，之后会直接读取已保存的运势</text>
				</view>
				<view v-else-if="error" class="ftn-state glass">
					<text class="ftn-state-error">{{ error }}</text>
					<view class="ftn-retry" hover-class="tap-dim" @click="loadFortune"><text>重新加载</text></view>
				</view>
				<template v-else-if="fortune">
					<view class="ftn-overview glass">
						<view class="ftn-overall">
							<text class="ftn-block-caption">综合分数</text>
							<view class="ftn-overall-line">
								<text class="ftn-overall-num">{{ fortune.overall }}</text>
								<text class="ftn-overall-unit">分</text>
							</view>
						</view>
						<view class="ftn-score-grid">
							<view v-for="item in scoreMeta" :key="'ftn-score-' + item.key" class="ftn-score-item">
								<view class="ftn-score-rail">
									<view class="ftn-score-fill" :style="{ height: item.height, backgroundColor: item.color }"></view>
								</view>
								<text class="ftn-score-value">{{ item.score }}</text>
								<text class="ftn-score-label">{{ item.label }} ›</text>
							</view>
						</view>
					</view>

					<view class="ftn-summary-card glass">
						<text class="ftn-summary-text">{{ fortune.summary }}</text>
						<view class="ftn-advice-grid">
							<view class="ftn-advice-col">
								<view class="ftn-advice-title"><text>建议</text></view>
								<text v-for="line in fortune.advice" :key="'ftn-advice-' + line" class="ftn-advice-line">{{ line }}</text>
							</view>
							<view class="ftn-advice-col">
								<view class="ftn-advice-title ftn-avoid-title"><text>避免</text></view>
								<text v-for="line in fortune.avoid" :key="'ftn-avoid-' + line" class="ftn-advice-line">{{ line }}</text>
							</view>
						</view>
					</view>

					<view class="ftn-wear glass">
						<view class="ftn-wear-icon"><text>◐</text></view>
						<text>{{ period.periodWord }}五色穿衣：宜{{ fortune.wear.suitable }}，避开{{ fortune.wear.avoid.join('、') }}</text>
					</view>

					<view class="ftn-luck glass">
						<view v-for="item in luckItems" :key="'ftn-luck-' + item.key" class="ftn-luck-item">
							<text class="ftn-luck-icon">{{ item.icon }}</text>
							<text class="ftn-luck-value">{{ item.value }}</text>
							<text class="ftn-luck-label">{{ item.label }} ›</text>
						</view>
					</view>

					<view class="ftn-tasks glass">
						<text class="ftn-tasks-title">能量任务</text>
						<view v-for="(task, index) in fortune.tasks" :key="'ftn-task-' + index" class="ftn-task"
							hover-class="tap-dim" @click="toggleTask(index)">
							<view class="ftn-checkbox" :class="{ checked: taskDone.indexOf(index) !== -1 }">
								<text v-if="taskDone.indexOf(index) !== -1">✓</text>
							</view>
							<text class="ftn-task-title" :class="{ done: taskDone.indexOf(index) !== -1 }">{{ task.title }}</text>
							<text class="ftn-task-note">（{{ task.note }}）</text>
						</view>
					</view>

					<text class="ftn-disclaimer">当前内容为免费内容，仅供娱乐与自我探索，不代表价值评判，也不构成现实指导。</text>

					<view v-if="mindCards.length" class="ftn-mind">
						<view class="ftn-mind-head">
							<text class="ftn-mind-title">心理解读</text>
							<view class="ftn-mind-badge"><text>✦ 专属AI解读</text></view>
							<text class="ftn-mind-right">影响力</text>
						</view>
						<view v-for="card in mindCards" :key="'ftn-mind-' + card.id" class="ftn-mind-card glass">
							<view class="ftn-mind-card-head">
								<text class="ftn-mind-card-title">{{ card.title }}</text>
								<view class="ftn-mind-tags"><text v-for="tag in card.tags" :key="card.id + '-' + tag">{{ tag }}</text></view>
							</view>
							<view class="ftn-mind-body">
								<text class="ftn-mind-text">{{ isMindExpanded(card.id) ? card.text : mindPreview(card.text) }}</text>
								<text v-if="card.text && card.text.length > 86" class="ftn-mind-more"
									@click.stop="toggleMindCard(card.id)">{{ isMindExpanded(card.id) ? '收起' : '全文' }}</text>
							</view>
							<view class="ftn-mind-foot">
								<text>{{ card.trigger }}</text><text>{{ card.timeLabel }}</text>
							</view>
						</view>
					</view>
					<view class="ftn-bottom-space"></view>
				</template>
			</view>
		</scroll-view>
	</view>
</template>

<script>
	import { buildChartVariant, todayParts } from '@/common/astro/variants.js'
	import { buildBasicReadingInput } from '@/common/astro/basicReadings.js'
	import { normalizeSettings, createSettings } from '@/common/astro/settings.js'
	import { DEMO_PROFILE } from '@/common/astro/data.js'
	import { interpretAstrology } from '@/api/community.js'
	import {
		readTransitFortuneContext, periodInfo, periodChoices, shiftPeriodAnchor,
		buildTransitFortuneInput, parseTransitFortuneResponse, transitFortuneCacheKey, shareTransitFortuneRequest
	} from '@/common/astro/transitFortune.js'

	const PROFILES_KEY = 'rikalm_astro_profiles_v1'
	const ACTIVE_KEY = 'rikalm_astro_active_profile_v1'
	const SETTINGS_KEY = 'rikalm_astro_chart_settings_v1'

	export default {
		data() {
			const now = todayParts()
			return {
				periodTabs: [
					{ key: 'day', label: '日' },
					{ key: 'week', label: '周' },
					{ key: 'month', label: '月' },
					{ key: 'year', label: '年' }
				],
				periodType: 'day',
				anchorDate: now.date,
				today: now.date,
				targetTime: now.time,
				profile: null,
				settings: createSettings('modern'),
				loading: false,
				error: '',
				fortune: null,
				seq: 0,
				fortuneWarmupTimer: null,
				taskDone: [],
				mindCards: [],
				expandedMindCards: []
			}
		},
		computed: {
			period() {
				return periodInfo(this.periodType, this.anchorDate)
			},
			choices() {
				return periodChoices(this.periodType, this.anchorDate, this.today)
			},
			referenceTime() {
				return this.periodType === 'day' ? this.targetTime : '12:00'
			},
			transitVariant() {
				if (!this.profile) return null
				try {
					return buildChartVariant({
						profile: this.profile,
						kind: 'transit',
						targetDate: this.period.baseDate,
						targetTime: this.referenceTime,
						settings: this.settings
					})
				} catch (e) {
					return { error: e && e.message ? e.message : '行运盘计算失败' }
				}
			},
			fortuneCacheKey() {
				return transitFortuneCacheKey(this.period, this.profile, this.settings)
			},
			scoreMeta() {
				const scores = (this.fortune && this.fortune.scores) || {}
				const defs = [
					{ key: 'love', label: '爱情', color: '#f38fb8' },
					{ key: 'wealth', label: '财富', color: '#f4c558' },
					{ key: 'career', label: '事业', color: '#77b9e8' },
					{ key: 'study', label: '学习', color: '#64d7cf' },
					{ key: 'social', label: '人际', color: '#c999f7' }
				]
				return defs.map(item => ({
					key: item.key,
					label: item.label,
					color: item.color,
					score: Number(scores[item.key]) || 0,
					height: Math.max(16, Math.round((Number(scores[item.key]) || 0) * 0.74)) + 'rpx'
				}))
			},
			luckItems() {
				const luck = (this.fortune && this.fortune.luck) || {}
				return [
					{ key: 'color', icon: '◼', label: '幸运色', value: luck.color },
					{ key: 'numbers', icon: '✧', label: '幸运数字', value: (luck.numbers || []).join(' ') },
					{ key: 'hour', icon: '◷', label: '幸运时辰', value: luck.hour },
					{ key: 'direction', icon: '⌖', label: '幸运方位', value: luck.direction },
					{ key: 'accessory', icon: '◆', label: '幸运配饰', value: luck.accessory },
					{ key: 'food', icon: '◉', label: '幸运食物', value: luck.food },
					{ key: 'item', icon: '▣', label: '幸运随身物', value: luck.item },
					{ key: 'plant', icon: '✿', label: '幸运植物', value: luck.plant }
				]
			}
		},
		onLoad(options) {
			const now = todayParts()
			this.today = now.date
			this.loadContext()
			let initial = now.date
			let time = now.time
			let type = 'day'
			try {
				if (options && options.date && /^\d{4}-\d{2}-\d{2}$/.test(decodeURIComponent(options.date))) {
					initial = decodeURIComponent(options.date)
				}
				if (options && options.time && /^\d{2}:\d{2}$/.test(decodeURIComponent(options.time))) {
					time = decodeURIComponent(options.time)
				}
				if (options && ['day', 'week', 'month', 'year'].indexOf(options.period) !== -1) {
					type = options.period
				}
			} catch (e) {}
			this.anchorDate = initial
			this.targetTime = time
			this.periodType = type
			const context = readTransitFortuneContext()
			this.mindCards = context && Array.isArray(context.cards) ? context.cards.slice(0, 4) : []
			this.loadFortune()
		},
		onUnload() {
			if (this.fortuneWarmupTimer) clearTimeout(this.fortuneWarmupTimer)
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
			async loadFortune() {
				const seq = ++this.seq
				this.loading = true
				this.error = ''
				this.fortune = null
				this.taskDone = []
				try {
					const parsed = await this.requestFortune(this.period)
					if (seq !== this.seq) return
					this.fortune = parsed
					this.loading = false
					this.scheduleFortuneWarmup(this.anchorDate)
				} catch (e) {
					if (seq !== this.seq) return
					this.loading = false
					this.error = (e && (e.message || e.msg)) || '运势解读加载失败，请稍后重试'
				}
			},
			requestFortune(period) {
				const cacheKey = transitFortuneCacheKey(period, this.profile, this.settings)
				return shareTransitFortuneRequest(cacheKey, () => {
					const requestTime = period.type === 'day' ? this.targetTime : '12:00'
					const variant = buildChartVariant({
						profile: this.profile,
						kind: 'transit',
						targetDate: period.baseDate,
						targetTime: requestTime,
						settings: this.settings
					})
					if (!variant || variant.error) throw new Error((variant && variant.error) || '行运盘计算失败')
					const input = buildTransitFortuneInput(period, buildBasicReadingInput(variant).input.hits || [])
					return interpretAstrology({
						kind: 'transit',
						title: '行运运势 · ' + period.rangeLabel,
						summary: JSON.stringify(input),
						scene: 'transit-fortune',
						cacheDate: period.start,
						cacheKey
					}).then(response => parseTransitFortuneResponse(response && response.text))
				})
			},
			scheduleFortuneWarmup(anchorDate) {
				if (this.fortuneWarmupTimer) clearTimeout(this.fortuneWarmupTimer)
				this.fortuneWarmupTimer = setTimeout(() => {
					if (this.anchorDate !== anchorDate) return
					for (const type of ['day', 'week', 'month', 'year']) {
						this.requestFortune(periodInfo(type, anchorDate)).catch(() => {})
					}
				}, 700)
			},
			setPeriodType(type) {
				if (this.periodType === type) return
				if (['day', 'week', 'month', 'year'].indexOf(type) === -1) return
				this.periodType = type
				this.loadFortune()
			},
			selectChoice(choice) {
				if (!choice || !choice.anchor) return
				if (choice.anchor === this.period.baseDate) return
				this.anchorDate = choice.anchor
				this.loadFortune()
			},
			shiftPeriod(delta) {
				this.anchorDate = shiftPeriodAnchor(this.periodType, this.anchorDate, delta)
				this.loadFortune()
			},
			onPickDate(event) {
				const value = event && event.detail && event.detail.value
				if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return
				this.anchorDate = value
				this.loadFortune()
			},
			toggleTask(index) {
				const position = this.taskDone.indexOf(index)
				if (position === -1) this.taskDone.push(index)
				else this.taskDone.splice(position, 1)
			},
			mindPreview(text) {
				const value = String(text || '')
				return value.length > 86 ? value.slice(0, 86) + '…' : value
			},
			isMindExpanded(id) {
				return this.expandedMindCards.indexOf(id) !== -1
			},
			toggleMindCard(id) {
				const index = this.expandedMindCards.indexOf(id)
				if (index === -1) this.expandedMindCards.push(id)
				else this.expandedMindCards.splice(index, 1)
			},
			goBack() {
				const pages = getCurrentPages()
				if (pages.length > 1) uni.navigateBack()
				else uni.reLaunch({ url: '/pages/community/astrology-chart?kind=transit' })
			},
			viewChart() {
				this.goBack()
			}
		}
	}
</script>

<style scoped>
	.ftn-page {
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

	.ftn-glow {
		position: absolute;
		border-radius: 50%;
		pointer-events: none;
	}

	.ftn-glow-a {
		left: -260rpx;
		top: -220rpx;
		width: 770rpx;
		height: 770rpx;
		background: radial-gradient(circle, rgba(109, 112, 239, 0.23), rgba(109, 112, 239, 0) 68%);
	}

	.ftn-glow-b {
		right: -300rpx;
		top: 580rpx;
		width: 720rpx;
		height: 720rpx;
		background: radial-gradient(circle, rgba(78, 196, 202, 0.12), rgba(78, 196, 202, 0) 68%);
	}

	.tap-dim {
		opacity: 0.65;
	}

	.ftn-topbar {
		position: relative;
		z-index: 5;
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: calc(var(--status-bar-height, 0px) + 18rpx) 26rpx 12rpx;
		box-sizing: border-box;
	}

	.ftn-back {
		display: flex;
		align-items: center;
		width: 76rpx;
		height: 72rpx;
		font-size: 58rpx;
		line-height: 1;
		color: #eadcc7;
	}

	.ftn-topbar-center {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.ftn-kicker {
		font-size: 16rpx;
		line-height: 1.4;
		letter-spacing: 3rpx;
		color: #9384b4;
	}

	.ftn-topbar-title {
		margin-top: 3rpx;
		font-family: 'Songti SC', 'STSong', 'Noto Serif SC', serif;
		font-size: 32rpx;
		font-weight: 700;
		letter-spacing: 3rpx;
		color: #efdfc4;
	}

	.ftn-chart-link {
		width: 132rpx;
		height: 72rpx;
		display: flex;
		align-items: center;
		justify-content: flex-end;
		font-size: 22rpx;
		color: #8fd5d5;
	}

	.ftn-scroll {
		position: relative;
		z-index: 1;
		flex: 1;
		min-height: 0;
	}

	.ftn-inner {
		padding: 8rpx 24rpx 0;
		box-sizing: border-box;
	}

	.glass {
		border: 1rpx solid rgba(228, 204, 162, 0.14);
		border-radius: 28rpx;
		background: linear-gradient(160deg, rgba(35, 26, 61, 0.92), rgba(16, 12, 34, 0.94));
		box-shadow: 0 18rpx 55rpx rgba(0, 0, 0, 0.22), inset 0 1rpx 0 rgba(255, 255, 255, 0.035);
	}

	.ftn-period-tabs {
		display: flex;
		align-items: center;
		gap: 8rpx;
		padding: 0 5rpx;
		border-bottom: 1rpx solid rgba(211, 193, 222, 0.13);
	}

	.ftn-period-tab {
		position: relative;
		width: 100rpx;
		padding: 10rpx 0 17rpx;
		text-align: center;
		font-size: 28rpx;
		color: #9d8fba;
	}

	.ftn-period-tab.active {
		font-weight: 600;
		color: #f4e4c7;
	}

	.ftn-period-tab.active::after {
		content: '';
		position: absolute;
		left: 27rpx;
		right: 27rpx;
		bottom: -1rpx;
		height: 5rpx;
		border-radius: 999rpx;
		background: #72d0cc;
		box-shadow: 0 0 16rpx rgba(114, 208, 204, 0.45);
	}

	.ftn-date-nav {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin: 16rpx 2rpx 12rpx;
	}

	.ftn-arrow {
		width: 52rpx;
		height: 54rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 40rpx;
		color: #a999c4;
	}

	.ftn-range {
		display: flex;
		align-items: center;
		gap: 10rpx;
		font-size: 29rpx;
		font-weight: 600;
		color: #f0e5d2;
	}

	.ftn-range-caret {
		font-size: 23rpx;
		color: #aa9cc2;
	}

	.ftn-period-choices {
		display: flex;
		align-items: stretch;
		gap: 4rpx;
		margin-bottom: 20rpx;
	}

	.ftn-choice {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 12rpx 2rpx 13rpx;
		border-radius: 18rpx;
		box-sizing: border-box;
	}

	.ftn-choice-eyebrow {
		font-size: 19rpx;
		line-height: 1.3;
		color: #9487ad;
	}

	.ftn-choice-title {
		margin: 2rpx 0;
		font-size: 31rpx;
		font-weight: 600;
		line-height: 1.3;
		color: #e7dcc9;
	}

	.ftn-choice-caption {
		font-size: 16rpx;
		line-height: 1.2;
		color: #7e7397;
	}

	.ftn-choice.active {
		background: linear-gradient(150deg, #5b67cf 0%, #3a71b8 100%);
		box-shadow: 0 8rpx 22rpx rgba(70, 100, 203, 0.3);
	}

	.ftn-choice.active .ftn-choice-eyebrow,
	.ftn-choice.active .ftn-choice-title,
	.ftn-choice.active .ftn-choice-caption {
		color: #ffffff;
	}

	.ftn-state {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 80rpx 35rpx;
		text-align: center;
		font-size: 25rpx;
		line-height: 1.7;
		color: #b8abc9;
	}

	.ftn-spinner {
		width: 43rpx;
		height: 43rpx;
		margin-bottom: 21rpx;
		box-sizing: border-box;
		border-radius: 50%;
		border: 3rpx solid rgba(232, 206, 163, 0.2);
		border-top-color: #e4c385;
		animation: ftn-spin 1s linear infinite;
	}

	@keyframes ftn-spin {
		to { transform: rotate(360deg); }
	}

	.ftn-state-title {
		font-size: 28rpx;
		font-weight: 600;
		color: #eadbc0;
	}

	.ftn-state-sub {
		margin-top: 8rpx;
		font-size: 21rpx;
		color: #9587ad;
	}

	.ftn-state-error {
		color: #e5b3a7;
	}

	.ftn-retry {
		margin-top: 22rpx;
		padding: 9rpx 32rpx;
		border-radius: 999rpx;
		border: 1rpx solid rgba(235, 195, 130, 0.38);
		font-size: 24rpx;
		color: #efd3a6;
	}

	.ftn-overview {
		display: flex;
		align-items: stretch;
		gap: 12rpx;
		padding: 25rpx 22rpx 22rpx;
	}

	.ftn-overall {
		flex-shrink: 0;
		width: 185rpx;
		display: flex;
		flex-direction: column;
		justify-content: center;
		padding-left: 4rpx;
	}

	.ftn-block-caption {
		font-size: 24rpx;
		font-weight: 600;
		color: #e8d4b2;
	}

	.ftn-overall-line {
		display: flex;
		align-items: baseline;
		gap: 6rpx;
		margin-top: 6rpx;
	}

	.ftn-overall-num {
		font-size: 89rpx;
		font-weight: 700;
		line-height: 1;
		color: #62d6d2;
		font-family: 'DIN Alternate', 'Arial Narrow', 'PingFang SC', sans-serif;
	}

	.ftn-overall-unit {
		font-size: 24rpx;
		color: #78cfc9;
	}

	.ftn-score-grid {
		flex: 1;
		display: flex;
		align-items: stretch;
		justify-content: space-between;
		gap: 3rpx;
		min-width: 0;
	}

	.ftn-score-item {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.ftn-score-rail {
		display: flex;
		align-items: flex-end;
		justify-content: center;
		width: 14rpx;
		height: 70rpx;
	}

	.ftn-score-fill {
		width: 14rpx;
		border-radius: 999rpx;
	}

	.ftn-score-value {
		margin-top: 7rpx;
		font-size: 23rpx;
		font-weight: 600;
		line-height: 1.2;
		color: #f0e0c4;
	}

	.ftn-score-label {
		margin-top: 4rpx;
		font-size: 18rpx;
		line-height: 1.2;
		color: #9e90b7;
		white-space: nowrap;
	}

	.ftn-summary-card {
		margin-top: 17rpx;
		padding: 29rpx 27rpx 25rpx;
	}

	.ftn-summary-text {
		display: block;
		font-size: 28rpx;
		line-height: 1.8;
		color: #ecdcc1;
	}

	.ftn-advice-grid {
		display: flex;
		gap: 25rpx;
		margin-top: 24rpx;
		padding-top: 22rpx;
		border-top: 1rpx solid rgba(211, 193, 222, 0.13);
	}

	.ftn-advice-col {
		flex: 1;
		min-width: 0;
	}

	.ftn-advice-title {
		display: inline-block;
		padding: 5rpx 17rpx;
		margin-bottom: 10rpx;
		border-radius: 10rpx;
		font-size: 24rpx;
		font-weight: 600;
		color: #9fe1d4;
		background: rgba(92, 193, 176, 0.13);
	}

	.ftn-avoid-title {
		color: #ffadad;
		background: rgba(222, 116, 128, 0.14);
	}

	.ftn-advice-line {
		display: block;
		margin-top: 6rpx;
		font-size: 25rpx;
		line-height: 1.55;
		color: #cdc0dc;
	}

	.ftn-wear {
		display: flex;
		align-items: center;
		gap: 13rpx;
		margin-top: 17rpx;
		padding: 22rpx 24rpx;
		border-radius: 22rpx;
		font-size: 24rpx;
		line-height: 1.55;
		color: #d7c9df;
	}

	.ftn-wear-icon {
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		width: 41rpx;
		height: 41rpx;
		border-radius: 50%;
		font-size: 29rpx;
		color: #f2d9a3;
		background: rgba(232, 194, 124, 0.14);
	}

	.ftn-luck {
		display: flex;
		flex-wrap: wrap;
		margin-top: 17rpx;
		padding: 20rpx 10rpx 12rpx;
		border-radius: 24rpx;
	}

	.ftn-luck-item {
		width: 25%;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 8rpx 3rpx 15rpx;
		box-sizing: border-box;
	}

	.ftn-luck-icon {
		font-size: 39rpx;
		line-height: 1.15;
		color: #b3a6dc;
	}

	.ftn-luck-value {
		max-width: 100%;
		margin-top: 6rpx;
		overflow: hidden;
		font-size: 23rpx;
		font-weight: 600;
		line-height: 1.35;
		color: #eadbc1;
		text-align: center;
		white-space: nowrap;
		text-overflow: ellipsis;
	}

	.ftn-luck-label {
		margin-top: 3rpx;
		font-size: 18rpx;
		line-height: 1.3;
		color: #8f82a8;
		white-space: nowrap;
	}

	.ftn-tasks {
		margin-top: 17rpx;
		padding: 25rpx 25rpx 8rpx;
	}

	.ftn-tasks-title {
		display: block;
		font-size: 29rpx;
		font-weight: 600;
		color: #f0dfc2;
	}

	.ftn-task {
		display: flex;
		align-items: center;
		gap: 11rpx;
		padding: 19rpx 0;
		border-top: 1rpx solid rgba(211, 193, 222, 0.12);
	}

	.ftn-checkbox {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 31rpx;
		height: 31rpx;
		flex-shrink: 0;
		box-sizing: border-box;
		border: 2rpx solid #776b93;
		border-radius: 7rpx;
		font-size: 22rpx;
		color: #1e1730;
	}

	.ftn-checkbox.checked {
		background: #7bd2cc;
		border-color: #7bd2cc;
	}

	.ftn-task-title {
		font-size: 25rpx;
		line-height: 1.55;
		color: #d8cbdb;
	}

	.ftn-task-title.done {
		color: #8f82a7;
		text-decoration: line-through;
	}

	.ftn-task-note {
		font-size: 20rpx;
		line-height: 1.5;
		color: #9385aa;
	}

	.ftn-disclaimer {
		display: block;
		margin: 22rpx 4rpx 0;
		font-size: 18rpx;
		line-height: 1.65;
		color: #7c7194;
	}

	.ftn-mind {
		margin-top: 28rpx;
	}

	.ftn-mind-head {
		display: flex;
		align-items: center;
		gap: 12rpx;
		margin: 0 3rpx 14rpx;
	}

	.ftn-mind-title {
		font-size: 32rpx;
		font-weight: 600;
		color: #f0dfc3;
	}

	.ftn-mind-badge {
		padding: 4rpx 12rpx;
		border-radius: 999rpx;
		font-size: 18rpx;
		color: #79d8d3;
		background: rgba(89, 194, 191, 0.12);
	}

	.ftn-mind-right {
		margin-left: auto;
		font-size: 20rpx;
		color: #8d81a4;
	}

	.ftn-mind-card {
		margin-top: 15rpx;
		padding: 24rpx 25rpx 19rpx;
		border-radius: 25rpx;
	}

	.ftn-mind-card-head {
		display: flex;
		align-items: flex-start;
		gap: 10rpx;
	}

	.ftn-mind-card-title {
		flex: 1;
		font-size: 29rpx;
		font-weight: 600;
		line-height: 1.45;
		color: #f0dcb8;
	}

	.ftn-mind-tags {
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: 5rpx;
		max-width: 210rpx;
	}

	.ftn-mind-tags text {
		padding: 3rpx 8rpx;
		border-radius: 8rpx;
		font-size: 17rpx;
		color: #8edcd4;
		background: rgba(95, 195, 189, 0.11);
	}

	.ftn-mind-body {
		margin-top: 13rpx;
		font-size: 25rpx;
		line-height: 1.8;
		color: #cec0d9;
	}

	.ftn-mind-text {
		color: #cec0d9;
	}

	.ftn-mind-more {
		margin-left: 10rpx;
		font-size: 23rpx;
		color: #72cdcc;
	}

	.ftn-mind-foot {
		display: flex;
		justify-content: space-between;
		gap: 15rpx;
		margin-top: 17rpx;
		padding-top: 14rpx;
		border-top: 1rpx solid rgba(211, 193, 222, 0.12);
		font-size: 20rpx;
		line-height: 1.45;
		color: #897ca4;
	}

	.ftn-bottom-space {
		height: calc(58rpx + env(safe-area-inset-bottom));
	}
</style>
