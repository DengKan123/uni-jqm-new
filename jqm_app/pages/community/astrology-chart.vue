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
				<view class="topbar-profile-line" hover-class="tap-dim" @click="onProfileSwitch">
					<text class="topbar-title">{{ profileDisplayName }}</text>
					<text class="topbar-profile-caret">⌄</text>
				</view>
			</view>
			<view class="topbar-side topbar-side-right">
				<view v-if="profiles.length" class="topbar-pill" hover-class="tap-dim" @click="openProfiles">
					<text>档案</text>
				</view>
			</view>
		</view>

		<scroll-view scroll-y class="content" :show-scrollbar="false">
			<view class="content-inner">
				<view class="profile-head">
					<view class="avatar"><text>{{ avatarText }}</text></view>
					<view class="profile-text">
						<text class="profile-name">{{ profileDisplayName }}</text>
						<text class="profile-meta">{{ birthSummary }}</text>
					</view>
					<view class="profile-switch" hover-class="tap-dim" @click="onProfileSwitch">
						<text>{{ isDemo ? '填入我的生辰' : '切换' }}</text>
						<text class="profile-caret">›</text>
					</view>
				</view>

				<!-- 测测式盘式标签：合盘固定在左侧 -->
				<view class="chart-tabs-shell">
					<view class="chart-tab chart-tab-pin" :class="{ active: kind === 'synastry' }" @click="selectKind('synastry')">
						<text>合盘</text>
					</view>
					<view class="chart-tab-pin-line"></view>
					<scroll-view scroll-x class="chart-tabs-scroll" :scroll-into-view="tabScrollIntoView"
						scroll-with-animation :show-scrollbar="false">
						<view class="chart-tabs-row">
							<view v-for="item in chartTypes" :key="'tab-' + item.key" :id="'tab-' + item.key"
								class="chart-tab" :class="{ active: kind === item.key }" @click="selectKind(item.key)">
								<text>{{ item.name }}</text>
							</view>
						</view>
					</scroll-view>
					<view class="chart-tabs-more" @click="openSheet('chartTypes')"><text>⌄</text></view>
				</view>

				<view v-if="variant" class="variant-area">
					<view class="chart-head">
						<view class="chart-head-left">
							<view class="chart-title-line">
								<text class="chart-title">{{ variant.title }}</text>
								<view class="help-dot" @click="showChartDescription"><text>?</text></view>
							</view>
							<text v-if="variant.exactDate" class="chart-subtitle">{{ variant.exactDate }}</text>
							<text v-if="variant.exactTime" class="chart-subtitle">{{ variant.exactTime }}</text>
							<text v-if="variant.locationLabel" class="chart-subtitle">{{ variant.locationLabel }}</text>
						</view>
						<view class="chart-head-right">
							<view class="mode-switch">
								<view class="mode-switch-option" :class="{ active: chartModeLabel === '现代' }"
									hover-class="tap-dim" @click="applyMode('modern')"><text>现代</text></view>
								<view class="mode-switch-option" :class="{ active: chartModeLabel === '古典' }"
									hover-class="tap-dim" @click="applyMode('classical')"><text>古典</text></view>
							</view>
							<view class="settings-trigger" hover-class="tap-dim" @click="openSettings">
								<view class="sliders-icon"><view></view><view></view><view></view></view>
							</view>
						</view>
					</view>

					<view v-if="isDemo" class="demo-callout" hover-class="tap-dim" @click="openForm(null)">
						<text class="demo-callout-star">✦</text>
						<view class="demo-callout-main">
							<text class="demo-callout-title">输入你的出生时间，生成专属星盘</text>
							<text class="demo-callout-desc">现在看到的是示例盘，所有盘式都可以点开体验</text>
						</view>
						<text class="demo-callout-arrow">→</text>
					</view>

					<view v-if="variant.error" class="chart-error glass">
						<text class="chart-error-icon">✧</text>
						<text class="chart-error-title">{{ variant.error }}</text>
						<text class="chart-error-desc">{{ kind === 'synastry' ? '合盘需要两个人生辰档案。添加对方的出生信息后，就能看到两张星盘的贴合与碰撞。' : '请调整所选的目标日期，或重新填写出生信息。' }}</text>
						<view v-if="kind === 'synastry'" class="chart-error-btn" hover-class="tap-dim" @click="openForm(null)">
							<text>添加合盘档案 →</text>
						</view>
						<view v-else class="chart-error-btn" hover-class="tap-dim" @click="resetTarget"><text>回到今天 →</text></view>
					</view>

					<template v-else>
						<view class="wheel-wrap" :class="{ 'wheel-wrap-dual': !!variant.overlayChart, 'wheel-wrap-ring': !!variant.ring }">
							<view class="wheel-halo"></view>
							<image class="wheel-image" :src="wheelDataUri" mode="aspectFit"></image>
							<view v-if="isDemo" class="wheel-demo-chip"><text>示例盘</text></view>
						</view>
						<view class="chart-meta-line">
							<text>{{ displayChart.houseSystemLabel }} · {{ displayChart.zodiacLabel }} · {{ displayChart.utcOffsetText }}</text>
						</view>

						<view v-if="showDateBar" class="date-bar">
							<view class="date-bar-top">
								<view class="date-arrow" hover-class="tap-dim" @click="stepTarget(-1)"><text>‹</text></view>
								<view class="date-main">
									<view class="date-calendar-icon"></view>
									<picker mode="date" :value="targetDate" start="1900-01-01" end="2100-12-31" @change="onTargetDateChange">
										<text class="date-part date-part-day">{{ targetDateLabel }}</text>
									</picker>
									<picker mode="time" :value="targetTime" @change="onTargetTimeChange">
										<text class="date-part date-part-time">{{ targetTime }}</text>
									</picker>
									<view class="date-unit"><text>{{ dateUnitLabel }}</text></view>
								</view>
								<view class="date-arrow" hover-class="tap-dim" @click="stepTarget(1)"><text>›</text></view>
							</view>
							<view v-if="dateUnit === 'day'" class="date-week-strip">
								<view v-for="day in dateWeekStrip" :key="'date-week-' + day.dateKey" class="date-week-cell"
									:class="{ active: day.selected }" hover-class="tap-dim" @click="selectDateKey(day.dateKey)">
									<text class="date-week-name">{{ day.weekday }}</text>
									<text class="date-week-day">{{ day.day }}</text>
								</view>
							</view>
						</view>

						<view v-if="kind === 'relocation'" class="relocation-bar">
							<text class="relocation-caption">重置地点</text>
							<picker mode="selector" :range="cityNames" :value="relocationCityIndex" @change="onRelocationCityChange">
								<view class="relocation-picker">
									<text class="relocation-city">{{ relocationDisplayLabel }}</text>
									<text class="relocation-arrow">⌄</text>
								</view>
							</picker>
						</view>

						<view v-if="kind === 'synastry'" class="partner-bar">
							<view class="partner-info">
								<text class="partner-caption">合盘两人</text>
								<view class="partner-picked-names">
									<text class="partner-name">{{ primaryProfile.name }}</text>
									<text class="partner-role">主盘</text>
									<text class="partner-x">×</text>
									<text class="partner-name">{{ selectedPartner ? selectedPartner.name : '—' }}</text>
									<text v-if="selectedPartner" class="partner-role">对象</text>
								</view>
							</view>
							<view class="partner-add" hover-class="tap-dim" @click="openSynastryPicker"><text>重选</text></view>
						</view>

						<view class="quick-placement-row">
							<view v-for="item in quickPlacements" :key="'quick-' + item.key" class="quick-placement">
								<image v-if="paramBodyIcon(item.key)" class="quick-icon" :src="paramBodyIcon(item.key)" mode="aspectFit"></image>
								<text v-else class="quick-glyph" :class="{ 'quick-glyph-axis': item.kind === 'angle' }" :style="{ color: item.color }">{{ item.glyph }}</text>
								<view class="quick-main">
									<text class="quick-label">{{ item.name }}</text>
									<text class="quick-sign">{{ item.signName }}</text>
									<text class="quick-degree">{{ item.degreeText }}</text>
								</view>
							</view>
						</view>

						<view class="wheel-actions-row">
							<view v-if="kind !== 'natal'" class="variant-date-caption">
								<text v-if="variant.dateTimeLine">{{ variant.dateTimeLine }}</text>
							</view>
							<view class="param-btn" hover-class="tap-dim" @click="openSheet('params')">
								<text>参数</text>
								<view class="param-grid-icon"><view></view><view></view><view></view><view></view><view></view><view></view></view>
							</view>
						</view>

						<view v-if="kind === 'sky'" class="sky-events-block">
							<view class="sky-events-head">
								<view class="sky-events-heading">
									<view class="sky-events-icon"><text>✦</text></view>
									<text class="sky-events-title">{{ skyEventsTitle }}</text>
								</view>
								<text class="sky-events-count">{{ skyDayEvents.length }} 条</text>
							</view>
							<text class="sky-events-sub">{{ skyEventsSubtitle }}</text>
							<view class="sky-events-card glass">
								<view v-if="!skyDayEvents.length" class="sky-events-empty">
									<text>这一天没有需要特别留意的月亮相位或换座。</text>
								</view>
								<view v-for="event in skyDayEvents" :key="event.id" class="sky-event-row" :class="'sky-event-' + event.type">
									<text class="sky-event-time">{{ event.time }}</text>
									<view class="sky-event-dot"></view>
									<text class="sky-event-title">{{ event.title }}</text>
								</view>
							</view>
							<view class="sky-events-more" hover-class="tap-dim" @click="openSkyCalendar">
								<text>更多星象解读</text><text class="sky-events-more-arrow">›</text>
							</view>
							<text class="sky-events-foot">时间按档案所在地时区显示 · 月空亡以传统七曜的主要相位计。</text>
						</view>

						<view v-if="kind === 'synastry' && synastryPeople.length" class="synastry-people">
							<view v-for="(person, personIndex) in synastryPeople" :key="'syn-people-' + personIndex" class="synastry-person glass">
								<text class="synastry-person-name">{{ person.name }}</text>
								<text class="synastry-person-line">{{ person.line }}</text>
							</view>
						</view>

						<view v-if="kind === 'natal'">
							<view class="reading-mode-tabs">
								<view class="reading-mode-tab" :class="{ active: readingMode === 'basic' }" @click="setReadingMode('basic')">
									<text>基础解读</text>
								</view>
								<view class="reading-mode-tab ai" :class="{ active: readingMode === 'deep' }" @click="setReadingMode('deep')">
									<text class="reading-mode-spark">✧</text>
									<text>AI 深度解读</text>
								</view>
							</view>
						</view>

						<view v-if="showStructuredReader" class="structured-reader">
							<view v-if="kind !== 'natal'" class="structured-head">
								<view class="structured-head-left">
									<view class="structured-head-icon"><text>✦</text></view>
									<text class="structured-head-title">{{ currentTypeName }}解读</text>
									<image v-if="kind === 'transit'" class="structured-mascot"
										src="/static/xp/image 8069.png" mode="aspectFit"></image>
								</view>
								<view v-if="showStructuredMore" class="structured-more-btn" hover-class="tap-dim" @click="handleStructuredMore">
									<text>{{ structuredMoreLabel }}</text>
								</view>
							</view>
							<text class="structured-disclaimer">当前内容为免费内容，仅供娱乐与自我探索，不代表价值评判，也不构成现实指导。</text>

							<view v-if="basicLoading" class="basic-loading-card glass">
								<view class="ai-loading">
									<view class="ai-loading-dot"></view>
									<text>{{ basicLoadingText }}</text>
								</view>
							</view>

							<template v-else-if="basicReadyData">
								<template v-if="basicReadyData.layout === 'natal-elements'">
									<view v-if="personalitySyncError" class="personality-sync-error">
										<text>{{ personalitySyncError }}</text>
										<text class="personality-sync-retry" @click="retryPersonalitySync">重试</text>
									</view>
									<view v-if="natalPolarityProfile" class="element-card glass">
										<text class="element-card-title">{{ natalPolarityProfile.headline }}</text>
										<view class="element-chart-row">
											<view class="element-donut" :style="{ background: polarityDonutBackground }">
												<view class="element-donut-hole"></view>
											</view>
											<view class="element-legend">
												<view v-for="item in natalPolarityProfile.stats" :key="'pol-' + item.key" class="element-legend-item">
													<view class="element-dot" :style="{ background: item.color }"></view>
													<text class="element-legend-main">{{ item.percent }}%{{ item.signLabel }}</text>
													<text class="element-legend-type">{{ item.typeLabel }}</text>
												</view>
											</view>
										</view>
										<view v-if="basicReadyData.polaritySummary" class="element-divider"></view>
										<text v-if="basicReadyData.polaritySummary" class="element-summary-text">{{ expandedTextFor('natal-polarity', basicReadyData.polaritySummary) }}</text>
										<text v-if="basicReadyData.polaritySummary && basicReadyData.polaritySummary.length > 96" class="basic-card-more" @click="toggleBasicCard('natal-polarity')">{{ isBasicCardExpanded('natal-polarity') ? '收起' : '全文' }}</text>
										<astrology-personality-comments dimension="polarity" :type-key="natalPolarityProfile.dominant"
											:type-label="natalPolarityProfile.typeLabel" :accent-color="natalPolarityProfile.color"
											:summary="natalPolaritySummary" :reload-version="commentPreviewReloadVersion"></astrology-personality-comments>
									</view>
									<view class="element-card glass">
										<text class="element-card-title">{{ basicReadyData.headline }}</text>
										<view class="element-chart-row">
											<view class="element-donut" :style="{ background: elementDonutBackground }">
												<view class="element-donut-hole"></view>
											</view>
											<view class="element-legend">
												<view v-for="item in basicReadyData.elementProfile.stats" :key="'el-' + item.element" class="element-legend-item">
													<view class="element-dot" :style="{ background: item.color }"></view>
													<text class="element-legend-main">{{ item.element }}象 {{ item.percent }}%</text>
													<text class="element-legend-type">{{ item.type }}</text>
												</view>
											</view>
										</view>
										<view class="element-divider"></view>
										<text class="element-summary-text">{{ expandedTextFor('natal-elements', basicReadyData.summary) }}</text>
										<text v-if="basicReadyData.summary.length > 96" class="basic-card-more" @click="toggleBasicCard('natal-elements')">{{ isBasicCardExpanded('natal-elements') ? '收起' : '全文' }}</text>
										<astrology-personality-comments dimension="element" :type-key="basicReadyData.elementProfile.elementKey"
											:type-label="basicReadyData.elementProfile.typeLabel" :accent-color="natalElementColor"
											:summary="basicReadyData.summary" :reload-version="commentPreviewReloadVersion"></astrology-personality-comments>
									</view>
								</template>
								<template v-else>
									<view v-for="card in visibleBasicCards" :key="card.id" class="reading-card glass">
										<view class="reading-card-top">
											<text class="reading-card-title">{{ card.title }}</text>
											<view v-if="card.tags && card.tags.length" class="reading-card-tags">
												<text v-for="tag in card.tags" :key="card.id + '-' + tag" class="reading-card-tag"
													@click.stop="openTransitCommentRoom(tag, card)">{{ tag }}</text>
											</view>
										</view>
										<view v-if="typeof card.progress === 'number'" class="reading-card-progress"><view class="reading-card-progress-fill" :style="{ width: Math.round((card.progress || 0) * 100) + '%' }"></view></view>
										<view class="reading-card-meta">
											<text class="reading-card-trigger">{{ card.trigger }}</text>
											<text v-if="card.timeLabel" class="reading-card-time">{{ card.timeLabel }}</text>
										</view>
										<view class="reading-card-body">
											<text class="reading-card-text">{{ expandedTextFor(card.id, card.text) }}</text>
											<text v-if="card.text.length > 96" class="reading-card-more" @click="toggleBasicCard(card.id)">{{ isBasicCardExpanded(card.id) ? '收起' : '全文' }}</text>
										</view>
										<view class="reading-card-community" hover-class="tap-dim" @click="openBasicCardCommunity(card)">
											<text>{{ basicCardCommunityLabel(card) }}</text><text class="reading-card-community-arrow">›</text>
										</view>
									</view>
									<view v-if="kind === 'transit' && hasMoreBasicCards" class="transit-all-cards-link"
										hover-class="tap-dim" @click="toggleBasicExpanded">
										<text>{{ basicExpanded ? '收起行运卡' : '查看全部 ' + basicReadyData.cards.length + ' 张行运卡' }}</text>
										<text class="transit-all-cards-arrow">{{ basicExpanded ? '⌃' : '⌄' }}</text>
									</view>
								</template>
							</template>

							<view v-else class="basic-empty-card glass">
								<view v-if="basicError" class="ai-error-text"><text>{{ basicError }}</text></view>
								<text v-else class="ai-reading-note">AI 会先找出当前盘面的关键宫位、相位与时间窗，再按测测式卡片生成基础解读。</text>
								<view class="ai-generate-btn" hover-class="tap-dim" @click="generateBasicReading">
									<text>{{ basicError ? '重新生成基础解读' : '生成 AI 基础解读' }}</text><text>→</text>
								</view>
							</view>
						</view>

						<view v-if="kind === 'natal' && readingMode === 'deep'" class="ai-reading-panel glass">
							<view class="ai-reading-head">
								<view class="ai-reading-orb"><text>✧</text></view>
								<view class="ai-reading-title-wrap">
									<text class="ai-reading-title">{{ readingPanelTitle }}</text>
									<text class="ai-reading-sub">{{ readingPanelSubtitle }}</text>
								</view>
							</view>
							<view v-if="aiLoading" class="ai-loading">
								<view class="ai-loading-dot"></view>
								<text>{{ readingLoadingText }}</text>
							</view>
							<template v-else-if="aiReadyText || aiReadySections.length">
								<view v-if="aiReadySections.length" class="ai-section-tabs">
									<view v-for="section in aiReadySections" :key="'ai-section-' + section.key" class="ai-section-tab"
										:class="{ active: aiSelectedSection && aiSelectedSection.key === section.key }"
										@click="deepSectionKey = section.key">
										<text>{{ section.title }}</text>
									</view>
								</view>
								<text class="ai-result-text">{{ aiDisplayText }}</text>
								<view v-if="aiMeta" class="ai-meta-row">
									<text class="ai-meta-main">{{ aiMetaLine }}</text>
									<text class="ai-meta-cost">{{ aiMetaCost }}</text>
								</view>
								<view class="ai-again-btn" hover-class="tap-dim" @click="generateAiReading('deep', true)"><text>重新生成 ↻</text></view>
							</template>
							<template v-else>
								<view v-if="aiError" class="ai-error-text"><text>{{ aiError }}</text></view>
								<text class="ai-reading-note">AI 解读会结合你当前选择的本命盘配置，仅作为自我探索的参考，不替代现实中的专业建议。</text>
								<view class="ai-generate-btn" hover-class="tap-dim" @click="generateAiReading(readingMode)"><text>{{ readingGenerateLabel }}</text><text>→</text></view>
							</template>
						</view>

						<view v-if="kind !== 'natal' && !isStructuredBasicKind && variant.signals && variant.signals.length" class="signals-block">
							<view class="section-head">
								<text class="section-head-title">{{ signalsTitle }}</text>
								<text class="section-head-link">共 {{ variant.signals.length }} 条</text>
							</view>
							<view v-for="(signal, index) in variant.signals" :key="'signal-' + index" class="signal-item glass">
								<text class="signal-index">{{ index + 1 < 10 ? '0' + (index + 1) : index + 1 }}</text>
								<view class="signal-body">
									<text class="signal-title">{{ signal.title }}</text>
									<text class="signal-text">{{ signal.text }}</text>
								</view>
							</view>
						</view>

						<view v-if="kind === 'relocation'" class="relocation-note glass">
							<text class="relocation-note-kicker">RELOCATION CHART</text>
							<text class="relocation-note-title">同一个出生时刻，换一座城市生活</text>
							<text class="relocation-note-text">重置盘保留出生时间与日期，仅将地点换成「{{ relocationDisplayLabel }}」。你可以把它理解为：如果当年的那个时刻发生在当前城市，天空会为你摆出怎样的星盘。</text>
						</view>

						<view class="astro-disclaimer">
							<text>星盘是一面照见自己的镜子，而不是命运的判决。愿它陪你看见自己的光，也温柔地看见需要练习的地方。</text>
						</view>
					</template>
				</view>
				<view class="bottom-space"></view>
			</view>
		</scroll-view>

		<!-- 合盘入口：先选两位档案，再进入合盘 -->
		<view v-if="synastryPickerVisible && !sheet" class="synastry-picker">
			<view class="synastry-picker-head">
				<view class="synastry-picker-back" hover-class="tap-dim" @click="cancelSynastryPicker"><text>‹</text></view>
				<view class="synastry-picker-title-wrap">
					<text class="synastry-picker-kicker">SYNASTRY · ARCHIVES</text>
					<text class="synastry-picker-title">选择合盘档案</text>
				</view>
				<text class="synastry-picker-count">{{ synastryDraftIds.length }}/2</text>
			</view>
			<view class="synastry-picker-hint glass">
				<text class="synastry-picker-hint-main">选择两位档案进入合盘：先选的为主盘，后选的为合盘对象。</text>
				<text class="synastry-picker-hint-sub">必须选择两位不同的档案，也可以先添加新的档案。</text>
			</view>
			<view class="synastry-picker-search">
				<text class="synastry-picker-search-icon">⌕</text>
				<input class="synastry-picker-search-input" v-model="synastrySearch" type="text" placeholder="搜索档案"
					placeholder-class="synastry-picker-search-placeholder" />
				<text v-if="synastrySearch" class="synastry-picker-search-clear" @click="synastrySearch = ''">×</text>
			</view>
			<scroll-view scroll-y class="synastry-picker-scroll" :show-scrollbar="false">
				<view v-if="!profiles.length" class="synastry-picker-empty">
					<text class="synastry-picker-empty-star">✦</text>
					<text class="synastry-picker-empty-title">还没有星盘档案</text>
					<text class="synastry-picker-empty-text">合盘需要两个人的出生信息。先添加两位档案，再回来选择要合盘的两个人。</text>
					<view class="synastry-picker-add" hover-class="tap-dim" @click="openForm(null)"><text>＋ 添加档案</text></view>
				</view>
				<template v-else>
					<view v-if="!synastryFilteredProfiles.length" class="synastry-picker-noresult"><text>没有找到匹配的档案</text></view>
					<view v-for="p in synastryFilteredProfiles" :key="'synpick-' + p.id" class="synastry-pick-row"
						:class="{ picked: synastryDraftIds.indexOf(p.id) !== -1 }" @click="toggleSynastryProfile(p.id)">
						<view class="synastry-pick-check"><text v-if="synastryDraftIds.indexOf(p.id) !== -1">{{ synastryDraftIds.indexOf(p.id) + 1 }}</text></view>
						<view class="synastry-pick-avatar"><text>{{ avatarOf(p) }}</text></view>
						<view class="synastry-pick-main">
							<view class="synastry-pick-name-line">
								<text class="synastry-pick-name">{{ p.name }}</text>
								<text v-if="synastryDraftIds.indexOf(p.id) === 0" class="synastry-pick-role">主盘</text>
								<text v-else-if="synastryDraftIds.indexOf(p.id) === 1" class="synastry-pick-role">合盘对象</text>
							</view>
							<text class="synastry-pick-meta">{{ summaryOf(p) }}</text>
						</view>
					</view>
					<view class="synastry-picker-add" hover-class="tap-dim" @click="openForm(null)"><text>＋ 添加档案</text></view>
				</template>
				<view class="synastry-picker-bottom-space"></view>
			</scroll-view>
			<view class="synastry-picker-foot">
				<view class="synastry-picker-selected">
					<text class="synastry-picker-selected-main">已选择 {{ synastryDraftIds.length }}/2 人</text>
					<text class="synastry-picker-selected-names">{{ synastryDraftNames || '请选择两位档案' }}</text>
				</view>
				<view class="synastry-picker-confirm" :class="{ disabled: !synastryCanConfirm }" hover-class="tap-dim"
					@click="confirmSynastrySelection"><text>选择完成</text></view>
			</view>
		</view>

		<!-- 参数 / 解读 / 档案 / 生辰表单 / 模式设置 / 盘式列表 -->
		<view v-if="sheet" class="sheet-mask" @click="closeSheet">
			<view class="sheet-panel" :class="'sheet-' + sheet" @click.stop>
				<view class="sheet-grabber"></view>
				<view class="sheet-head">
					<view class="sheet-heading">
						<text class="sheet-kicker">{{ sheetKicker }}</text>
						<text class="sheet-title">{{ sheetTitle }}</text>
					</view>
					<view class="sheet-close" hover-class="tap-dim" @click="closeSheet"><text>{{ sheet === 'params' ? '‹' : '×' }}</text></view>
				</view>

				<scroll-view scroll-y class="sheet-scroll" :show-scrollbar="false">
					<view v-if="sheet === 'params'" class="sheet-body" :class="{ 'param-transit-mode': kind === 'transit' }">
						<view v-if="kind === 'natal'" class="natal-param-tabs">
							<view class="natal-param-tab" :class="{ active: natalParamTab === 'modern' }" hover-class="tap-dim"
								@click="setNatalParamTab('modern')"><text>现代参数</text></view>
							<view class="natal-param-tab" :class="{ active: natalParamTab === 'classical' }" hover-class="tap-dim"
								@click="setNatalParamTab('classical')"><text>古典参数</text></view>
							<view class="natal-param-tab" :class="{ active: natalParamTab === 'list' }" hover-class="tap-dim"
								@click="setNatalParamTab('list')"><text>解读列表</text></view>
						</view>
						<template v-if="kind !== 'natal' || natalParamTab !== 'list'">
						<view class="param-context">
							<view class="param-context-chip"><text>{{ paramModeLabel }}盘参数</text></view>
							<text class="param-context-text">{{ displayChart.houseSystemLabel }} · {{ displayChart.zodiacLabel }} · {{ paramSourceChart.utcOffsetText }}</text>
						</view>

						<view class="param-card glass param-card-planets">
							<view class="param-card-head">
								<text class="param-card-title">行星与四轴</text>
								<text class="param-card-count">{{ paramPlanetRows.length }} 项 · {{ paramPlanetRetroCount }} 项逆行</text>
							</view>
							<view class="param-grid-table">
								<view class="param-grid-row param-grid-head param-grid-main">
									<text>星体</text>
									<text>星座与度数</text>
									<text class="param-center">宫位</text>
									<text class="param-center">逆行</text>
								</view>
								<view v-for="p in paramPlanetRows" :key="'param-planet-' + p.key" class="param-grid-row param-grid-main">
									<view class="param-cell param-main-name">
										<image v-if="paramBodyIcon(p.key)" class="param-body-icon" :src="paramBodyIcon(p.key)" mode="aspectFit"></image>
										<text v-else class="param-glyph" :class="{ 'param-glyph-axis': p.kind === 'angle' }" :style="{ color: p.color }">{{ p.glyph }}</text>
										<text class="param-name-text">{{ p.name }}</text>
									</view>
									<view class="param-cell">
										<image v-if="paramSignIcon(p.signKey)" class="param-sign-icon" :src="paramSignIcon(p.signKey)" mode="aspectFit"></image>
										<text v-else class="param-sign-glyph" :style="{ color: p.signColor }">{{ p.signGlyph }}</text>
										<text class="param-position-text">{{ p.signName }} {{ p.degreeText }}</text>
									</view>
									<text class="param-cell param-center">{{ p.houseId ? p.houseId + '宫' : '—' }}</text>
									<text class="param-cell param-center param-retro" :class="{ on: p.retrograde }">{{ p.retrograde ? '逆行' : '—' }}</text>
								</view>
							</view>
						</view>

						<view class="param-card glass param-card-points">
							<view class="param-card-head">
								<text class="param-card-title">小行星与虚点</text>
								<text class="param-card-count">{{ paramPointRows.length }} 项 · {{ paramPointRetroCount }} 项逆行</text>
							</view>
							<view class="param-grid-table">
								<view class="param-grid-row param-grid-head param-grid-main">
									<text>星体</text>
									<text>星座与度数</text>
									<text class="param-center">宫位</text>
									<text class="param-center">逆行</text>
								</view>
								<view v-for="p in paramPointRows" :key="'param-point-' + p.key" class="param-grid-row param-grid-main">
									<view class="param-cell param-main-name">
										<image v-if="paramBodyIcon(p.key)" class="param-body-icon" :src="paramBodyIcon(p.key)" mode="aspectFit"></image>
										<text v-else class="param-glyph param-glyph-point" :style="{ color: p.color }">{{ p.glyph }}</text>
										<text class="param-name-text">{{ p.name }}</text>
									</view>
									<view class="param-cell">
										<image v-if="paramSignIcon(p.signKey)" class="param-sign-icon" :src="paramSignIcon(p.signKey)" mode="aspectFit"></image>
										<text v-else class="param-sign-glyph" :style="{ color: p.signColor }">{{ p.signGlyph }}</text>
										<text class="param-position-text">{{ p.signName }} {{ p.degreeText }}</text>
									</view>
									<text class="param-cell param-center">{{ p.houseId ? p.houseId + '宫' : '—' }}</text>
									<text class="param-cell param-center param-retro" :class="{ on: p.retrograde }">{{ p.retrograde ? '逆行' : '—' }}</text>
								</view>
							</view>
						</view>

						<view class="param-card glass param-card-aspects">
								<view class="param-card-head">
									<text class="param-card-title">相位表</text>
									<text class="param-card-count">{{ paramAspectCount }} 组相位</text>
								</view>
								<text v-if="kind === 'transit'" class="param-aspect-hint">左侧为行运星体，底部为本命星体</text>
							<view v-if="kind === 'transit'" class="param-transit-aspect-matrix">
								<view v-for="row in paramTransitAspectRows" :key="'param-transit-aspect-row-' + row.key" class="param-transit-aspect-row">
									<view class="param-transit-axis-label param-transit-row-label"><text>{{ row.label }}</text></view>
									<view v-for="cell in row.cells" :key="'param-transit-aspect-cell-' + cell.key" class="param-aspect-cell"
										:class="[{ 'has-aspect': !!cell.text }, cell.aspectClass]" :style="cell.style">
										<text v-if="cell.text" class="param-aspect-text">{{ cell.text }}</text>
									</view>
								</view>
								<view class="param-transit-aspect-row param-transit-column-row">
									<view class="param-transit-axis-label"></view>
									<view v-for="col in paramTransitAspectColumns" :key="'param-transit-col-' + col.key" class="param-transit-axis-label"><text>{{ col.label }}</text></view>
								</view>
							</view>
							<view v-else class="param-aspect-matrix">
								<view v-for="row in paramAspectRows" :key="'param-aspect-row-' + row.key" class="param-aspect-row">
									<view v-for="cell in row.cells" :key="'param-aspect-cell-' + row.key + '-' + cell.key" class="param-aspect-cell"
										:class="[{ 'is-self': cell.self, 'has-aspect': !!cell.text && !cell.self }, cell.aspectClass]" :style="cell.style">
										<text v-if="cell.text" class="param-aspect-text">{{ cell.text }}</text>
									</view>
								</view>
							</view>
							<view class="param-aspect-legend">
								<view v-for="item in paramAspectLegend" :key="'param-legend-' + item.key" class="param-aspect-legend-item">
									<view class="param-aspect-legend-dot" :style="{ backgroundColor: item.color }"></view>
									<text class="param-aspect-legend-text">{{ item.short }}{{ item.angle }}°</text>
								</view>
							</view>
						</view>

						<view class="param-card glass param-card-houses">
							<view class="param-card-head">
								<text class="param-card-title">宫主星</text>
								<text class="param-card-count">{{ paramRulerModeLabel }}</text>
							</view>
							<view class="param-grid-table">
								<view class="param-grid-row param-grid-head param-grid-house">
									<text>宫位</text>
									<text>宫头位置</text>
									<text>宫主星</text>
									<text>飞入</text>
								</view>
								<view v-for="h in paramHouseRows" :key="'param-house-' + h.id" class="param-grid-row param-grid-house">
									<text class="param-cell param-house-id">{{ h.id }}宫</text>
									<view class="param-cell">
										<image v-if="paramSignIcon(h.cuspSignKey)" class="param-sign-icon" :src="paramSignIcon(h.cuspSignKey)" mode="aspectFit"></image>
										<text v-else class="param-sign-glyph" :style="{ color: h.cuspSignColor }">{{ h.cuspSignGlyph }}</text>
										<text class="param-position-text">{{ h.cuspSignName }} {{ h.cuspDegreeText }}</text>
									</view>
									<view class="param-cell">
										<image v-if="paramBodyIcon(h.rulerKey)" class="param-body-icon param-ruler-body-icon" :src="paramBodyIcon(h.rulerKey)" mode="aspectFit"></image>
										<text v-else class="param-ruler-glyph" :style="{ color: h.rulerColor }">{{ h.rulerGlyph }}</text>
										<text class="param-ruler-text">{{ h.rulerName }}</text>
									</view>
									<view class="param-cell">
										<image v-if="paramSignIcon(h.rulerSignKey)" class="param-sign-icon" :src="paramSignIcon(h.rulerSignKey)" mode="aspectFit"></image>
										<text v-else class="param-sign-glyph" :style="{ color: h.rulerSignColor }">{{ h.rulerSignGlyph }}</text>
										<text class="param-ruler-text">{{ h.rulerSignName }} {{ h.rulerHouseId ? h.rulerHouseId + '宫' : '—' }}</text>
									</view>
								</view>
							</view>
						</view>
						<text class="sheet-footnote">宫主星按{{ paramRulerModeLabel }} · {{ displayChart.houseSystemLabel }} 宫制计算。相位容许度可在右上角设置中调整。</text>
						<view v-if="kind === 'transit'" class="param-snapshot-status">
							<text v-if="paramSnapshotSaving">正在保存行运参数快照…</text>
							<text v-else-if="paramSnapshotError" class="param-snapshot-retry" @click="syncTransitParamSnapshot">快照保存失败：{{ paramSnapshotError }} · 点击重试</text>
							<text v-else-if="paramSnapshotSavedAt" class="param-snapshot-ok">行运参数快照已保存 · {{ paramSnapshotTimeLabel }}</text>
						</view>
						</template>
						<view v-else class="natal-reading-panel">
							<view class="natal-reading-tabs">
								<view v-for="category in natalInterpretCategories" :key="'natal-reading-tab-' + category.key"
									class="natal-reading-tab" :class="{ active: natalInterpretCategory === category.key }"
									hover-class="tap-dim" @click="setNatalInterpretCategory(category.key)">
									<text>{{ category.label }}</text>
								</view>
							</view>

							<view v-if="currentNatalInterpretState.loading" class="natal-reading-state glass">
								<view class="natal-reading-spinner"></view>
								<text class="natal-reading-state-title">AI 正在生成{{ natalInterpretCategoryLabel }}解读…</text>
								<text class="natal-reading-state-sub">首次生成会稍慢；生成后会保存到解读库，下次直接读取</text>
							</view>
							<view v-else-if="currentNatalInterpretState.error" class="natal-reading-state glass">
								<text class="natal-reading-error-text">{{ currentNatalInterpretState.error }}</text>
								<view class="natal-reading-retry" hover-class="tap-dim" @click="ensureNatalInterpretationLoaded()"><text>重新加载</text></view>
							</view>
							<view v-else-if="!currentNatalInterpretItems.length" class="natal-reading-state glass">
								<text>这张本命盘暂时没有可展示的{{ natalInterpretCategoryLabel }}解读条目。</text>
							</view>
							<view v-else class="natal-reading-list">
								<view v-for="item in currentNatalInterpretItems" :key="'natal-reading-' + item.category + '-' + item.itemKey"
									class="natal-reading-card glass">
									<view class="natal-reading-card-head">
										<view class="natal-reading-glyphs">
											<template v-if="natalInterpretCategory === 'aspect'">
												<text class="natal-reading-glyph" :style="{ color: item.p1Color }">{{ item.p1Glyph }}</text>
												<text class="natal-reading-glyph" :style="{ color: item.p2Color }">{{ item.p2Glyph }}</text>
											</template>
											<text v-else class="natal-reading-glyph" :style="{ color: item.color }">{{ item.glyph }}</text>
										</view>
										<text class="natal-reading-title">{{ item.title }}</text>
									</view>
									<text v-if="item.guide && natalInterpretCategory !== 'aspect'" class="natal-reading-guide">{{ item.guide }}</text>
									<view class="natal-reading-body">
										<text class="natal-reading-text">{{ isNatalInterpretExpanded(item.itemKey) ? item.text : natalInterpretPreview(item.text) }}</text>
										<text v-if="item.text.length > 92" class="natal-reading-more"
											@click.stop="toggleNatalInterpretExpanded(item.itemKey)">{{ isNatalInterpretExpanded(item.itemKey) ? '收起' : '全文' }}</text>
									</view>
									<view class="natal-reading-community" hover-class="tap-dim" @click.stop="openNatalInterpretationComments(item)">
										<text class="natal-reading-flame">🔥</text>
										<text class="natal-reading-community-text">同类交流地 · {{ item.participantCount }} 测友正在讨论</text>
										<text class="natal-reading-arrow">›</text>
									</view>
								</view>
							</view>
							<view class="natal-reading-bottom-space"></view>
						</view>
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
									<view class="field-picker"><text>{{ form.birthDate }}</text><text class="field-picker-arrow">⌄</text></view>
								</picker>
							</view>
							<view class="form-field">
								<text class="field-label">出生时间</text>
								<picker mode="time" :value="form.birthTime" @change="onBirthTimeChange">
									<view class="field-picker"><text>{{ form.birthTime }}</text><text class="field-picker-arrow">⌄</text></view>
								</picker>
							</view>
						</view>
						<view class="form-field">
							<text class="field-label">出生地点</text>
							<picker mode="selector" :range="cityPickerRange" :value="formCityIndex" @change="onCityChange">
								<view class="field-picker"><text>{{ form.city }}</text><text class="field-picker-arrow">⌄</text></view>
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

					<view v-else-if="sheet === 'settings'" class="sheet-body settings-body">
						<view class="settings-topline">
							<text class="settings-top-note">修改后立即作用于所有盘式</text>
							<view class="settings-reset" hover-class="tap-dim" @click="resetSettings"><text>↺ 重置</text></view>
						</view>

						<view class="settings-block">
							<text class="settings-section-title">黄道制</text>
							<view class="settings-row">
								<text class="settings-label">黄道</text>
								<text class="settings-value">{{ zodiacDisplayLabel }}</text>
							</view>
						</view>

						<view class="settings-block">
							<text class="settings-section-title">宫位</text>
							<picker mode="selector" :range="houseSystemNames" :value="houseSystemIndex" @change="onHouseSystemChange">
								<view class="settings-row">
									<text class="settings-label">宫位</text>
									<view class="settings-value-row"><text class="settings-value">{{ houseSystemDisplayLabel }}</text><text class="settings-arrow">›</text></view>
								</view>
							</picker>
						</view>

						<view class="settings-block">
							<text class="settings-section-title">行星</text>
							<view v-for="item in primaryBodyOptions" :key="'set-body-' + item.key" class="settings-row settings-toggle-row">
								<view class="settings-name"><text class="settings-glyph" :style="{ color: item.color }">{{ item.glyph }}</text><text class="settings-label">{{ item.name }}</text></view>
								<view class="settings-control">
									<view class="settings-toggle" :class="{ on: settings.visible[item.key] }" @click="toggleVisible(item.key)">
										<view class="settings-toggle-knob"></view>
									</view>
									<text class="settings-number">0.0</text><text class="settings-arrow">›</text>
								</view>
							</view>
							<template v-if="settingsExpanded.bodies">
								<view v-for="item in extraBodyOptions" :key="'set-extra-body-' + item.key" class="settings-row settings-toggle-row">
									<view class="settings-name"><text class="settings-glyph" :style="{ color: item.color }">{{ item.glyph }}</text><text class="settings-label">{{ item.name }}</text></view>
									<view class="settings-control">
										<view class="settings-toggle" :class="{ on: settings.visible[item.key] }" @click="toggleVisible(item.key)"><view class="settings-toggle-knob"></view></view>
										<text class="settings-number">0.0</text><text class="settings-arrow">›</text>
									</view>
								</view>
							</template>
							<view class="settings-all-row" @click="toggleSettingsGroup('bodies')">
								<text>{{ settingsExpanded.bodies ? '收起星体' : '全部星体' }}</text><text class="settings-chevron" :class="{ open: settingsExpanded.bodies }">⌄</text>
							</view>
						</view>

						<view class="settings-block">
							<text class="settings-section-title">虚点</text>
							<view v-for="item in primaryPointOptions" :key="'set-point-' + item.key" class="settings-row settings-toggle-row">
								<view class="settings-name"><text class="settings-glyph" :style="{ color: item.color }">{{ item.glyph }}</text><text class="settings-label">{{ item.name }}</text></view>
								<view class="settings-control">
									<view class="settings-toggle" :class="{ on: settings.visible[item.key] }" @click="toggleVisible(item.key)"><view class="settings-toggle-knob"></view></view>
									<text class="settings-number">0.0</text><text class="settings-arrow">›</text>
								</view>
							</view>
							<template v-if="settingsExpanded.points">
								<view v-for="item in extraPointOptions" :key="'set-extra-point-' + item.key" class="settings-row settings-toggle-row">
									<view class="settings-name"><text class="settings-glyph" :style="{ color: item.color }">{{ item.glyph }}</text><text class="settings-label">{{ item.name }}</text></view>
									<view class="settings-control">
										<view class="settings-toggle" :class="{ on: settings.visible[item.key] }" @click="toggleVisible(item.key)"><view class="settings-toggle-knob"></view></view>
										<text class="settings-number">0.0</text><text class="settings-arrow">›</text>
									</view>
								</view>
							</template>
							<view class="settings-all-row" @click="toggleSettingsGroup('points')">
								<text>{{ settingsExpanded.points ? '收起虚点' : '全部星体' }}</text><text class="settings-chevron" :class="{ open: settingsExpanded.points }">⌄</text>
							</view>
						</view>

						<view class="settings-block">
							<text class="settings-section-title">小行星</text>
							<template v-if="settingsExpanded.asteroids">
								<view v-for="item in asteroidOptions" :key="'set-asteroid-' + item.key" class="settings-row settings-toggle-row">
									<view class="settings-name"><text class="settings-glyph" :style="{ color: item.color }">{{ item.glyph }}</text><text class="settings-label">{{ item.name }}</text></view>
									<view class="settings-control">
										<view class="settings-toggle" :class="{ on: settings.visible[item.key] }" @click="toggleVisible(item.key)"><view class="settings-toggle-knob"></view></view>
										<text class="settings-number">0.0</text><text class="settings-arrow">›</text>
									</view>
								</view>
							</template>
							<view class="settings-all-row" @click="toggleSettingsGroup('asteroids')">
								<text>{{ settingsExpanded.asteroids ? '收起小行星' : '全部星体' }}</text><text class="settings-chevron" :class="{ open: settingsExpanded.asteroids }">⌄</text>
							</view>
						</view>

						<view class="settings-block">
							<text class="settings-section-title">相位容许度</text>
							<view v-for="item in majorAspectOptions" :key="'set-aspect-' + item.key" class="settings-row settings-aspect-row">
								<text class="settings-label">{{ item.angle }}度</text>
								<view class="settings-control">
									<view class="settings-toggle" :class="{ on: settings.aspects[item.key].enabled }" @click="toggleAspect(item.key)"><view class="settings-toggle-knob"></view></view>
									<input class="orb-input" type="digit" v-model="settings.aspects[item.key].orb" @blur="normalizeOrbInput(item.key)" />
									<text class="settings-number">度</text><text class="settings-arrow">›</text>
								</view>
							</view>
							<template v-if="settingsExpanded.aspects">
								<view v-for="item in minorAspectOptions" :key="'set-minor-aspect-' + item.key" class="settings-row settings-aspect-row">
									<text class="settings-label">{{ item.angle }}度 · {{ item.name }}</text>
									<view class="settings-control">
										<view class="settings-toggle" :class="{ on: settings.aspects[item.key].enabled }" @click="toggleAspect(item.key)"><view class="settings-toggle-knob"></view></view>
										<input class="orb-input" type="digit" v-model="settings.aspects[item.key].orb" @blur="normalizeOrbInput(item.key)" />
										<text class="settings-number">度</text><text class="settings-arrow">›</text>
									</view>
								</view>
							</template>
							<view class="settings-all-row" @click="toggleSettingsGroup('aspects')">
								<text>{{ settingsExpanded.aspects ? '收起相位' : '全部相位' }}</text><text class="settings-chevron" :class="{ open: settingsExpanded.aspects }">⌄</text>
							</view>
						</view>
						<text class="sheet-footnote">行星开关、虚点、小行星与容许度会直接改变圆盘上的落点、相位线和参数表。古典模式默认只保留七颗传统行星。</text>
					</view>

					<view v-else-if="sheet === 'chartTypes'" class="sheet-body">
						<view v-for="item in allChartTypeOptions" :key="'type-option-' + item.key" class="chart-type-option"
							:class="{ active: kind === item.key }" @click="selectKind(item.key)">
							<view class="chart-type-option-main">
								<text class="chart-type-option-name">{{ item.name }}</text>
								<text class="chart-type-option-desc">{{ item.description }}</text>
							</view>
							<text v-if="kind === item.key" class="chart-type-option-check">✓</text>
						</view>
					</view>
				</scroll-view>
			</view>
		</view>
	</view>
</template>

<script>
import { computeChart, zodiacPosition, houseIdForLongitude, crossAspects } from '@/common/astro/chart.js'
import { getVariantWheelDataUri } from '@/common/astro/wheelSvg.js'
import {
	buildChartVariant, buildAiSummary, buildBasicAiSummary, CHART_TYPES, CHART_TYPE_BY_KEY, CHART_DESCRIPTIONS,
	SYNASTRY_TYPE, todayParts, shiftTarget
} from '@/common/astro/variants.js'
import {
	CITIES, CUSTOM_CITY, DEMO_PROFILE, OBJECT_BY_KEY, CORE_BODY_KEYS, EXTRA_BODY_KEYS,
	PRIMARY_POINT_KEYS, EXTRA_POINT_KEYS, ASTEROID_KEYS, ASPECTS
} from '@/common/astro/data.js'
import {
	createSettings, normalizeSettings, applyModePreset, HOUSE_SYSTEMS, houseSystemLabel
} from '@/common/astro/settings.js'
import {
	interpretAstrology, getAstrologyBasicReadingCache, saveAstrologyTransitParamSnapshot,
	syncAstrologyPersonality, syncAstrologyTransitCommentTypes, getAstrologyCommentParticipantCounts,
	generateNatalInterpretations, syncNatalInterpretationMembership
} from '@/api/community.js'
import {
	STRUCTURED_BASIC_KINDS, BASIC_INITIAL_VISIBLE,
	buildBasicReadingInput, mergeBasicReadingResponse, buildNatalPolarityProfile
} from '@/common/astro/basicReadings.js'
import { buildSkyDayEvents } from '@/common/astro/skyEvents.js'
import { asteroidPositionAtUtc, ASTEROID_NAMES } from '@/common/astro/asteroidPositions.js'
import { savePersonalityCommentContext } from '@/common/astro/personalityTypes.js'
import {
	NATAL_INTERPRETATION_CATEGORIES, buildNatalSignItems, buildNatalHouseItems, buildNatalAspectItems,
	natalInterpretationRequestItem, natalInterpretationSignature, natalInterpretationMembershipItem
} from '@/common/astro/natalInterpretationList.js'
import {
	saveTransitFortuneContext, periodInfo as transitFortunePeriodInfo,
	buildTransitFortuneInput, transitFortuneCacheKey, shareTransitFortuneRequest, parseTransitFortuneResponse
} from '@/common/astro/transitFortune.js'
import {
	transitMindCacheKey, buildTransitMindInput, parseTransitMindResponse
} from '@/common/astro/transitMind.js'
import AstrologyPersonalityComments from './components/astrology-personality-comments.vue'

const PROFILES_KEY = 'rikalm_astro_profiles_v1'
const ACTIVE_KEY = 'rikalm_astro_active_profile_v1'
const SETTINGS_KEY = 'rikalm_astro_chart_settings_v1'
const BASIC_READING_DISK_KEY = 'rikalm_astro_basic_reading_cache_v1'
const BASIC_READING_DISK_LIMIT = 24

// 当天的结构化基础解读在服务端是不可变缓存；本机再留一份已解析的展示数据，
// 切换盘式/重新进入页面时先展示它，不用等接口，也不用重新跑时间窗搜索。
function basicReadingScopeHash() {
	let token = ''
	try {
		token = uni.getStorageSync('token') || ''
	} catch (e) {}
	const text = typeof token === 'string' ? token : JSON.stringify(token || '')
	let hash = 2166136261
	for (let i = 0; i < text.length; i++) {
		hash ^= text.charCodeAt(i)
		hash = Math.imul(hash, 16777619)
	}
	return (hash >>> 0).toString(36)
}

function readBasicReadingDiskCache() {
	try {
		const saved = uni.getStorageSync(BASIC_READING_DISK_KEY)
		if (!saved || saved.scope !== basicReadingScopeHash()) return {}
		return saved.entries && typeof saved.entries === 'object' ? saved.entries : {}
	} catch (e) {
		return {}
	}
}

function writeBasicReadingDiskCache(entries) {
	try {
		uni.setStorageSync(BASIC_READING_DISK_KEY, {
			scope: basicReadingScopeHash(),
			entries
		})
	} catch (e) {}
}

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

const PARAM_PLANET_KEYS = [
	'sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'
]
const PARAM_GRID_KEYS = PARAM_PLANET_KEYS.concat(['northnode', 'ascendant'])
const PARAM_GRID_SHORT = {
	sun: '日', moon: '月', mercury: '水', venus: '金', mars: '火', jupiter: '木',
	saturn: '土', uranus: '天', neptune: '海', pluto: '冥', northnode: '北交', ascendant: '上升'
}
// 用户新设计的彩色星体/虚点图标（static/xp）。图片缺失双子与水瓶两枚星座图标，暂用字体符号兜底。
const PARAM_BODY_ICONS = {
	sun: '/static/xp/Group (1).png',
	moon: '/static/xp/Group (2).png',
	mercury: '/static/xp/Group (3).png',
	venus: '/static/xp/Group (4).png',
	mars: '/static/xp/Group (5).png',
	jupiter: '/static/xp/Group (6).png',
	saturn: '/static/xp/Group (7).png',
	uranus: '/static/xp/Group (8).png',
	neptune: '/static/xp/Group (9).png',
	pluto: '/static/xp/Group (10).png',
	ascendant: '/static/xp/Group (11).png',
	descendant: '/static/xp/Group (12).png',
	imumCoeli: '/static/xp/Group (13).png',
	midheaven: '/static/xp/Group (14).png',
	chiron: '/static/xp/Group (15).png',
	ceres: '/static/xp/Group (16).png',
	pallas: '/static/xp/Group (17).png',
	juno: '/static/xp/Group (18).png',
	vesta: '/static/xp/Group (19).png',
	northnode: '/static/xp/Group (20).png',
	southnode: '/static/xp/Group (21).png',
	lilith: '/static/xp/Group (22).png',
	fortune: '/static/xp/Group (23).png',
	vertex: '/static/xp/Group (24).png',
	eastPoint: '/static/xp/Group (25).png'
}
const PARAM_SIGN_ICONS = {
	aries: '/static/xp/Vector (21).png',
	taurus: '/static/xp/Vector (25).png',
	cancer: '/static/xp/Vector (23).png',
	leo: '/static/xp/Vector (24).png',
	virgo: '/static/xp/Vector (18).png',
	libra: '/static/xp/Vector (22).png',
	scorpio: '/static/xp/Vector (17).png',
	sagittarius: '/static/xp/Vector (19).png',
	capricorn: '/static/xp/Vector (16).png',
	pisces: '/static/xp/Vector (20).png'
}
const PARAM_ASPECT_KEYS = ['conjunction', 'sextile', 'square', 'trine', 'opposition']
const PARAM_ASPECT_BG = {
	conjunction: '#fff1d5',
	sextile: '#dbf3ed',
	square: '#fde3e8',
	trine: '#dcf2e6',
	opposition: '#ebe2fb'
}
const PARAM_ASPECT_TEXT = {
	conjunction: '#b3872d',
	sextile: '#2c978e',
	square: '#d25a6e',
	trine: '#348c7a',
	opposition: '#785bb5'
}
const PARAM_ASTEROID_INFO = {
	ceres: { name: '谷神星', glyph: '谷', color: '#e2b67c' },
	pallas: { name: '智神星', glyph: '智', color: '#8fc7e1' },
	juno: { name: '婚神星', glyph: '婚', color: '#d8a5ca' },
	vesta: { name: '灶神星', glyph: '灶', color: '#d6a480' }
}

function paramPointFromLongitude(chart, key, name, longitude, glyph, color, retrograde = false) {
	const normalized = ((Number(longitude) % 360) + 360) % 360
	const position = zodiacPosition(normalized)
	const sign = position.sign
	return {
		key,
		name,
		glyph,
		kind: 'point',
		color,
		longitude: normalized,
		signKey: sign.key,
		signName: sign.name,
		signGlyph: sign.glyph,
		signColor: sign.color,
		degreeText: position.degreeText,
		houseId: houseIdForLongitude(chart, normalized),
		retrograde
	}
}

function paramPartOfFortune(chart) {
	if (!chart || !chart.sun || !chart.moon || !chart.ascendant) return null
	const sun = chart.sun
	const moon = chart.moon
	const ascendant = chart.ascendant
	// 日生盘：上升 + 月亮 - 太阳；夜生盘：上升 + 太阳 - 月亮。
	// 太阳落在 7–12 宫（地平线以上）按日生盘处理。
	const sunAboveHorizon = sun.houseId && sun.houseId >= 7 && sun.houseId <= 12
	const longitude = sunAboveHorizon
		? ascendant.longitude + moon.longitude - sun.longitude
		: ascendant.longitude + sun.longitude - moon.longitude
	const point = paramPointFromLongitude(chart, 'fortune', '福点', longitude, '⊗', '#d9b879')
	point.kind = 'point'
	return point
}

function paramAsteroidRows(chart) {
	if (!chart || !chart.profile) return []
	const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(chart.profile.birthDate || ''))
	const timeMatch = /^(\d{2}):(\d{2})$/.exec(String(chart.profile.birthTime || ''))
	if (!dateMatch || !timeMatch) return []
	const offsetMinutes = Number(chart.utcOffsetMinutes) || 0
	const utcMs = Date.UTC(Number(dateMatch[1]), Number(dateMatch[2]) - 1, Number(dateMatch[3]),
		Number(timeMatch[1]), Number(timeMatch[2])) - offsetMinutes * 60000
	const rows = []
	ASTEROID_NAMES.forEach(key => {
		const info = PARAM_ASTEROID_INFO[key]
		const position = info ? asteroidPositionAtUtc(key, utcMs) : null
		if (!position) return
		rows.push(paramPointFromLongitude(chart, key, info.name, position.longitude,
			info.glyph, info.color, position.retrograde))
	})
	return rows
}

function freshSettingsExpanded() {
	return { bodies: false, points: false, asteroids: false, aspects: false }
}

function freshAiSceneState() {
	return {
		loading: false,
		loadingSignature: '',
		text: '',
		textSignature: '',
		sections: [],
		sectionsSignature: '',
		error: '',
		errorSignature: '',
		meta: null,
		metaSignature: '',
		requestSeq: 0
	}
}

function freshAiState() {
	return { basic: freshAiSceneState(), deep: freshAiSceneState() }
}

function freshBasicReadingState() {
	return {
		loading: false,
		cacheChecking: false,
		loadingSignature: '',
		data: null,
		dataSignature: '',
		error: '',
		errorSignature: '',
		requestSeq: 0,
		meta: null,
		metaSignature: ''
	}
}

function freshNatalInterpretState() {
	return { loading: false, loaded: false, error: '', signature: '', items: [], counts: {}, seq: 0, countSeq: 0 }
}

export default {
	components: { AstrologyPersonalityComments },
	data() {
		const now = todayParts()
		return {
			ready: false,
			profiles: [],
			activeId: '',
			kind: 'natal',
			settings: createSettings('modern'),
			targetDate: now.date,
			targetTime: now.time,
			partnerId: '',
			relocationCityName: '',
			tabScrollIntoView: 'tab-sky',
			readingMode: 'basic',
			deepSectionKey: 'personality',
			aiState: freshAiState(),
			aiRequestSeq: 0,
			basicReading: freshBasicReadingState(),
			basicRequestSeq: 0,
			basicReadingMemo: {},
			basicReadingDiskCache: {},
			basicExpanded: false,
			expandedBasicCards: [],
			basicTimer: null,
			personalitySyncKey: '',
			personalitySyncVersion: 0,
			personalitySyncSeq: 0,
			personalitySyncError: '',
			transitCommentTypeSyncSeq: 0,
			transitCommentTypeSyncKey: '',
			transitDiscussionCounts: {},
			transitDiscussionCountSeq: 0,
			commentPreviewVersion: 0,
			paramSnapshotSeq: 0,
			paramSnapshotSaving: false,
			paramSnapshotSavedAt: 0,
			paramSnapshotError: '',
			natalParamTab: 'modern',
			natalInterpretCategory: 'sign',
			natalInterpretCategories: NATAL_INTERPRETATION_CATEGORIES,
			natalInterpret: {
				sign: freshNatalInterpretState(),
				house: freshNatalInterpretState(),
				aspect: freshNatalInterpretState()
			},
			natalInterpretMembershipKey: '',
			natalInterpretMembershipPromise: null,
			natalInterpretExpandedKeys: [],
			transitFortunePrefetchKey: '',
			transitFortunePrefetchTimer: null,
			sheet: '',
			synastryPickerVisible: false,
			synastryDraftIds: [],
			synastrySearch: '',
			formBackTo: '',
			formEditingId: '',
			form: newProfileForm(),
			partnerRescueId: '',
			genderOptions: ['女', '男', '未指定'],
			cityPickerRange: CITIES.map(item => item.name).concat([CUSTOM_CITY]),
			cityNames: CITIES.map(item => item.name),
			pendingView: '',
			chartTypes: CHART_TYPES,
			primaryBodyOptions: CORE_BODY_KEYS.map(key => OBJECT_BY_KEY[key]).filter(Boolean),
			extraBodyOptions: EXTRA_BODY_KEYS.map(key => OBJECT_BY_KEY[key]).filter(Boolean),
			primaryPointOptions: PRIMARY_POINT_KEYS.map(key => OBJECT_BY_KEY[key]).filter(Boolean),
			extraPointOptions: EXTRA_POINT_KEYS.map(key => OBJECT_BY_KEY[key]).filter(Boolean),
			asteroidOptions: ASTEROID_KEYS.map(key => OBJECT_BY_KEY[key]).filter(Boolean),
			majorAspectOptions: ASPECTS.filter(item => item.defaultEnabled !== false),
			minorAspectOptions: ASPECTS.filter(item => item.defaultEnabled === false),
			houseSystemNames: HOUSE_SYSTEMS.map(item => item.name),
			settingsExpanded: freshSettingsExpanded()
		}
	},
	computed: {
		activeProfile() {
			return this.profiles.find(item => item.id === this.activeId) || null
		},
		primaryProfile() {
			return this.activeProfile || DEMO_PROFILE
		},
		isDemo() {
			return !this.activeProfile
		},
		currentType() {
			return this.kind === 'synastry' ? SYNASTRY_TYPE : (CHART_TYPE_BY_KEY[this.kind] || CHART_TYPES[1])
		},
		currentTypeName() {
			return this.currentType.name
		},
		synastryPartners() {
			return this.profiles.filter(item => item.id !== this.activeId)
		},
		selectedPartner() {
			if (this.kind !== 'synastry') return null
			const list = this.synastryPartners
			return list.find(item => item.id === this.partnerId) || list[0] || null
		},
		synastryFilteredProfiles() {
			const query = String(this.synastrySearch || '').trim().toLowerCase()
			if (!query) return this.profiles
			return this.profiles.filter(profile => {
				return [profile.name, profile.gender, profile.birthDate, profile.city]
					.some(value => String(value || '').toLowerCase().indexOf(query) !== -1)
			})
		},
		synastryDraftNames() {
			return this.synastryDraftIds.map(id => {
				const profile = this.profiles.find(item => item.id === id)
				return profile ? profile.name : ''
			}).filter(Boolean).join(' × ')
		},
		synastryCanConfirm() {
			if (this.synastryDraftIds.length !== 2) return false
			const ids = this.synastryDraftIds
			return ids[0] !== ids[1] && ids.every(id => this.profiles.some(profile => profile.id === id))
		},
		relocationCity() {
			let city = CITIES.find(item => item.name === this.relocationCityName)
			if (!city) city = CITIES.find(item => item.name === this.primaryProfile.city)
			if (city) return city
			return {
				name: this.primaryProfile.city || '出生地',
				lat: this.primaryProfile.lat,
				lng: this.primaryProfile.lng
			}
		},
		relocationDisplayLabel() {
			return this.relocationCity.name
		},
		relocationCityIndex() {
			const index = CITIES.findIndex(item => item.name === this.relocationCity.name)
			return index < 0 ? 0 : index
		},
		variant() {
			try {
				return buildChartVariant({
					profile: this.primaryProfile,
					kind: this.kind,
					targetDate: this.targetDate,
					targetTime: this.targetTime,
					settings: this.settings,
					partnerProfile: this.selectedPartner,
					relocationCity: this.relocationCity
				})
			} catch (e) {
				return {
					kind: this.kind,
					title: this.currentTypeName,
					description: CHART_DESCRIPTIONS[this.kind] || '',
					chart: null,
					overlayChart: null,
					signals: [],
					error: e.message || '排盘失败，请稍后再试'
				}
			}
		},
		displayChart() {
			return this.variant && this.variant.chart ? this.variant.chart : null
		},
		natalParamModernChart() {
			if (this.kind !== 'natal' || !this.primaryProfile) return null
			try {
				const modernSettings = applyModePreset(this.settings, 'modern')
				Object.keys(modernSettings.visible).forEach(key => { modernSettings.visible[key] = true })
				return computeChart(this.primaryProfile, modernSettings)
			} catch (e) {
				return null
			}
		},
		natalParamClassicalChart() {
			if (this.kind !== 'natal' || !this.primaryProfile) return null
			try {
				return computeChart(this.primaryProfile, applyModePreset(this.settings, 'classical'))
			} catch (e) {
				return null
			}
		},
		natalParamViewChart() {
			return this.natalParamTab === 'classical' ? this.natalParamClassicalChart : this.natalParamModernChart
		},
		wheelDataUri() {
			if (!this.variant || this.variant.error || !this.variant.chart) return ''
			return getVariantWheelDataUri(this.variant)
		},
		chartModeLabel() {
			return this.settings.mode === 'classical' ? '古典' : '现代'
		},
		zodiacDisplayLabel() {
			return this.settings.zodiac === 'sidereal' ? '恒星黄道' : '回归黄道（西占）'
		},
		houseSystemDisplayLabel() {
			return houseSystemLabel(this.settings.houseSystem)
		},
		houseSystemIndex() {
			const index = HOUSE_SYSTEMS.findIndex(item => item.key === this.settings.houseSystem)
			return index < 0 ? 0 : index
		},
		paramSourceChart() {
			// 行运参数里的星体、度数、逆行都取行运盘；宫位仍按本命宫头回填。
			if (this.kind === 'transit' && this.variant && this.variant.overlayChart) {
				return this.variant.overlayChart
			}
			if (this.kind === 'natal') return this.natalParamViewChart || this.displayChart
			return this.displayChart
		},
		isTransitParamView() {
			return this.kind === 'transit' && this.sheet === 'params'
		},
		paramPlanetRows() {
			const chart = this.paramSourceChart
			const houseChart = this.displayChart
			if (!chart || !chart.allPlacements) return []
			const byKey = {}
			chart.allPlacements.forEach(item => { byKey[item.key] = item })
			const classical = this.kind === 'natal' && this.natalParamTab === 'classical'
			const planetKeys = classical ? PARAM_PLANET_KEYS.slice(0, 7) : PARAM_PLANET_KEYS
			const rows = planetKeys.map(key => byKey[key]).filter(Boolean)
				.map(item => Object.assign({}, item))
			if (chart.ascendant) rows.push(Object.assign({}, chart.ascendant, { name: '上升点' }))
			if (chart.ascendant) {
				const descendant = paramPointFromLongitude(chart, 'descendant', '下降点',
					chart.ascendant.longitude + 180, '降', chart.ascendant.color)
				descendant.kind = 'angle'
				rows.push(descendant)
			}
			if (chart.midheaven) {
				const imumCoeli = paramPointFromLongitude(chart, 'imumCoeli', '天底',
					chart.midheaven.longitude + 180, '底', chart.midheaven.color)
				imumCoeli.kind = 'angle'
				rows.push(imumCoeli)
				rows.push(Object.assign({}, chart.midheaven, { name: '天顶' }))
			}
			if (this.kind !== 'transit' || !houseChart || !houseChart.houses) return rows
			return rows.map(item => Object.assign({}, item, {
				houseId: houseIdForLongitude(houseChart, item.longitude)
			}))
		},
		paramPlanetRetroCount() {
			return this.paramPlanetRows.filter(item => item.retrograde).length
		},
		paramPointRows() {
			const chart = this.paramSourceChart
			const houseChart = this.displayChart
			if (!chart || !chart.allPlacements) return []
			const byKey = {}
			chart.allPlacements.forEach(item => { byKey[item.key] = item })
			const rows = []
			const classical = this.kind === 'natal' && this.natalParamTab === 'classical'
			const isVisible = key => !classical || !chart.settings || !chart.settings.visible || chart.settings.visible[key] !== false
			if (byKey.chiron && isVisible('chiron')) rows.push(Object.assign({}, byKey.chiron))
			if (!classical) rows.push(...paramAsteroidRows(chart))
			;['northnode', 'southnode', 'lilith'].forEach(key => {
				if (byKey[key] && isVisible(key)) rows.push(Object.assign({}, byKey[key]))
			})
			const fortune = paramPartOfFortune(chart)
			if (fortune) rows.push(fortune)
			if (!classical && Number.isFinite(chart.vertexLongitude)) {
				rows.push(paramPointFromLongitude(chart, 'vertex', '宿命点',
					chart.vertexLongitude, 'Vx', '#c4a9e3'))
			}
			if (!classical && Number.isFinite(chart.eastPointLongitude)) {
				rows.push(paramPointFromLongitude(chart, 'eastPoint', '东方点',
					chart.eastPointLongitude, 'EP', '#dfc189'))
			}
			if (this.kind !== 'transit' || !houseChart || !houseChart.houses) return rows
			return rows.map(item => Object.assign({}, item, {
				houseId: houseIdForLongitude(houseChart, item.longitude)
			}))
		},
		paramPointRetroCount() {
			return this.paramPointRows.filter(item => item.retrograde).length
		},
		paramAspectRows() {
			const chart = this.kind === 'natal' ? this.paramSourceChart : this.displayChart
			if (!chart || !chart.allPlacements) return []
			const byKey = {}
			chart.allPlacements.forEach(item => { byKey[item.key] = item })
			const classical = this.kind === 'natal' && this.natalParamTab === 'classical'
			const gridKeys = classical ? PARAM_PLANET_KEYS.slice(0, 7).concat(['northnode', 'ascendant']) : PARAM_GRID_KEYS
			const bodies = gridKeys.map(key => byKey[key]).filter(Boolean)
			const aspectsByPair = {}
			;(chart.aspects || []).forEach(aspect => {
				const pair = [aspect.p1Key, aspect.p2Key].sort().join('|')
				aspectsByPair[pair] = aspect
			})
			return bodies.map((body, bodyIndex) => {
				const cells = []
				for (let index = 0; index < bodyIndex; index++) {
					const other = bodies[index]
					const aspect = aspectsByPair[[other.key, body.key].sort().join('|')]
					cells.push({
						key: other.key + '-' + body.key,
						self: false,
						text: aspect ? aspect.short : '',
						aspectKey: aspect ? aspect.aspectKey : '',
						aspectClass: aspect ? 'aspect-' + aspect.aspectKey : '',
						style: aspect ? {
							color: PARAM_ASPECT_TEXT[aspect.aspectKey] || aspect.color,
							backgroundColor: PARAM_ASPECT_BG[aspect.aspectKey] || 'rgba(255, 255, 255, 0.055)'
						} : null
					})
				}
				cells.push({
					key: body.key,
					self: true,
					text: PARAM_GRID_SHORT[body.key] || body.name,
					style: null
				})
				return { key: body.key, cells }
			})
		},
		paramTransitAspectColumns() {
			const chart = this.displayChart
			if (!chart || !chart.allPlacements) return []
			const byKey = {}
			chart.allPlacements.forEach(item => { byKey[item.key] = item })
			return PARAM_GRID_KEYS.map(key => byKey[key]).filter(Boolean).map(body => ({
				key: body.key,
				label: PARAM_GRID_SHORT[body.key] || body.name
			}))
		},
		paramTransitAspectRows() {
			// 行运参数表是「行运星体 × 本命星体」的完整 12×12 跨盘相位矩阵，
			// 和本命盘的对称下三角不同，所以同一对同名星体也可能有相位。
			const transitChart = this.paramSourceChart
			const natalChart = this.displayChart
			if (!transitChart || !transitChart.allPlacements ||
				!natalChart || !natalChart.allPlacements) return []
			const transitByKey = {}
			transitChart.allPlacements.forEach(item => { transitByKey[item.key] = item })
			const natalByKey = {}
			natalChart.allPlacements.forEach(item => { natalByKey[item.key] = item })
			const transitBodies = PARAM_GRID_KEYS.map(key => transitByKey[key]).filter(Boolean)
			const natalBodies = PARAM_GRID_KEYS.map(key => natalByKey[key]).filter(Boolean)
			const cross = crossAspects(transitBodies, natalBodies, this.settings)
			const byPair = {}
			cross.forEach(aspect => {
				byPair[aspect.p1Key + '|' + aspect.p2Key] = aspect
			})
			return transitBodies.map(body => ({
				key: body.key,
				label: PARAM_GRID_SHORT[body.key] || body.name,
				cells: natalBodies.map(other => {
					const aspect = byPair[body.key + '|' + other.key]
					return {
						key: body.key + '-' + other.key,
						colKey: other.key,
						text: aspect ? aspect.short : '',
						aspectKey: aspect ? aspect.aspectKey : '',
						aspectClass: aspect ? 'aspect-' + aspect.aspectKey : '',
						style: aspect ? {
							color: PARAM_ASPECT_TEXT[aspect.aspectKey] || aspect.color,
							backgroundColor: PARAM_ASPECT_BG[aspect.aspectKey] || 'rgba(255, 255, 255, 0.055)'
						} : null
					}
				})
			}))
		},
		paramAspectCount() {
			if (this.kind === 'transit') {
				return this.paramTransitAspectRows.reduce((count, row) => {
					return count + row.cells.filter(cell => cell.text).length
				}, 0)
			}
			return this.paramAspectRows.reduce((count, row) => {
				return count + row.cells.filter(cell => !cell.self && cell.text).length
			}, 0)
		},
		paramAspectLegend() {
			return PARAM_ASPECT_KEYS.map(key => ASPECTS.find(item => item.key === key)).filter(Boolean)
				.map(item => Object.assign({}, item, { color: PARAM_ASPECT_TEXT[item.key] || item.color }))
		},
		paramHouseRows() {
			const chart = this.kind === 'natal' ? this.paramSourceChart : this.displayChart
			if (!chart || !chart.houses) return []
			const rulerChart = this.paramSourceChart || chart
			const byKey = {}
			;(rulerChart.allPlacements || []).forEach(item => { byKey[item.key] = item })
			return chart.houses.map(house => {
				const ruler = byKey[house.rulerKey]
				return {
					id: house.id,
					cuspSignGlyph: house.signGlyph,
					cuspSignColor: house.signColor,
					cuspSignKey: house.signKey,
					cuspSignName: house.signName,
					cuspDegreeText: house.degreeText,
					rulerGlyph: house.rulerGlyph,
					rulerColor: house.rulerColor,
					rulerKey: house.rulerKey,
					rulerName: house.rulerName,
					rulerSignGlyph: ruler ? ruler.signGlyph : '',
					rulerSignColor: ruler ? ruler.signColor : '#9c8fb5',
					rulerSignKey: ruler ? ruler.signKey : '',
					rulerSignName: ruler ? ruler.signName : '—',
					rulerHouseId: ruler
						? (this.kind === 'transit' ? houseIdForLongitude(chart, ruler.longitude) : ruler.houseId)
						: null
				}
			})
		},
		paramRulerModeLabel() {
			if (this.kind === 'natal') return this.natalParamTab === 'classical' ? '古典守护' : '现代守护'
			return this.settings.mode === 'classical' ? '古典守护' : '现代守护'
		},
		paramModeLabel() {
			if (this.kind === 'natal') return this.natalParamTab === 'classical' ? '古典' : '现代'
			return this.chartModeLabel
		},
		natalInterpretAllRows() {
			const seen = {}
			return this.paramPlanetRows.concat(this.paramPointRows).filter(row => {
				if (!row || seen[row.key]) return false
				seen[row.key] = true
				return true
			})
		},
		natalInterpretCandidates() {
			return {
				sign: buildNatalSignItems(this.natalInterpretAllRows),
				house: buildNatalHouseItems(this.natalInterpretAllRows),
				aspect: buildNatalAspectItems(this.natalParamModernChart ? this.natalParamModernChart.aspects : [])
			}
		},
		currentNatalInterpretState() {
			return this.natalInterpret[this.natalInterpretCategory] || freshNatalInterpretState()
		},
		natalInterpretCategoryLabel() {
			const found = this.natalInterpretCategories.find(item => item.key === this.natalInterpretCategory)
			return found ? found.label : ''
		},
		currentNatalInterpretItems() {
			const candidates = this.natalInterpretCandidates[this.natalInterpretCategory] || []
			const state = this.natalInterpret[this.natalInterpretCategory]
			const byKey = {}
			;((state && state.items) || []).forEach(item => { byKey[item.itemKey] = item })
			return candidates.map(item => {
				const content = byKey[item.itemKey] || {}
				return Object.assign({}, item, {
					guide: content.guide || '',
					text: content.text || '',
					participantCount: Number(state && state.counts && state.counts[item.itemKey]) || 0
				})
			})
		},
		paramSnapshotCacheKey() {
			if (this.kind !== 'transit') return ''
			const profile = this.primaryProfile || {}
			return JSON.stringify({
				kind: 'transit',
				profile: [profile.id, profile.name, profile.birthDate, profile.birthTime, profile.city, profile.lat, profile.lng],
				targetDate: this.targetDate,
				targetTime: this.targetTime,
				settings: normalizeSettings(this.settings)
			})
		},
		paramSnapshotPayload() {
			if (this.kind !== 'transit') return null
			const planets = this.paramPlanetRows
			const points = this.paramPointRows
			if (!planets.length) return null
			const pickPlacement = item => ({
				key: item.key,
				name: item.name,
				glyph: item.glyph,
				signName: item.signName,
				signGlyph: item.signGlyph,
				degreeText: item.degreeText,
				houseId: item.houseId || null,
				retrograde: !!item.retrograde
			})
			const aspects = []
			this.paramTransitAspectRows.forEach(row => {
				row.cells.forEach(cell => {
					if (cell.text) {
						aspects.push({
							row: row.key,
							col: cell.colKey,
							aspect: cell.text,
							aspectKey: cell.aspectKey
						})
					}
				})
			})
			return {
				version: 'transit-param-snapshot-v1',
				kind: 'transit',
				targetDate: this.targetDate,
				targetTime: this.targetTime,
				context: {
					houseSystemLabel: this.displayChart.houseSystemLabel,
					zodiacLabel: this.displayChart.zodiacLabel,
					utcOffsetText: this.paramSourceChart.utcOffsetText,
					rulerModeLabel: this.paramRulerModeLabel
				},
				planets: planets.map(pickPlacement),
				points: points.map(pickPlacement),
				aspectBodies: this.paramTransitAspectColumns,
				aspects,
				houses: this.paramHouseRows.map(house => ({
					id: house.id,
					cuspSignName: house.cuspSignName,
					cuspDegreeText: house.cuspDegreeText,
					rulerName: house.rulerName,
					rulerSignName: house.rulerSignName,
					rulerHouseId: house.rulerHouseId || null
				}))
			}
		},
		paramSnapshotTimeLabel() {
			if (!this.paramSnapshotSavedAt) return ''
			const date = new Date(this.paramSnapshotSavedAt)
			const pad = value => (value < 10 ? '0' + value : String(value))
			return pad(date.getHours()) + ':' + pad(date.getMinutes()) + ':' + pad(date.getSeconds())
		},
		settingsTitle() {
			const baseName = this.kind === 'synastry' ? '合盘' : (this.currentTypeName + '盘')
			return baseName + '·' + this.chartModeLabel + '模式设置'
		},
		dateUnit() {
			return this.currentType.unit || ''
		},
		dateUnitLabel() {
			return this.currentType.unitLabel || ''
		},
		showDateBar() {
			return !!this.dateUnit
		},
		targetDateLabel() {
			return String(this.targetDate || '').replace(/-/g, '.')
		},
		dateWeekStrip() {
			const parts = String(this.targetDate || '').split('-').map(Number)
			if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) return []
			const selectedDate = new Date(parts[0], parts[1] - 1, parts[2], 12)
			const start = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate() - selectedDate.getDay(), 12)
			const names = ['日', '一', '二', '三', '四', '五', '六']
			return names.map((name, index) => {
				const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index, 12)
				const year = date.getFullYear()
				const month = String(date.getMonth() + 1).padStart(2, '0')
				const day = String(date.getDate()).padStart(2, '0')
				const key = year + '-' + month + '-' + day
				return { weekday: name, day: String(date.getDate()), dateKey: key, selected: key === this.targetDate }
			})
		},
		skyDayEvents() {
			if (this.kind !== 'sky') return []
			return buildSkyDayEvents({
				profile: this.primaryProfile,
				targetDate: this.targetDate,
				settings: this.settings
			})
		},
		skyEventsTitle() {
			return this.targetDate === todayParts().date ? '今日星象' : '当日星象'
		},
		skyEventsSubtitle() {
			const city = (this.primaryProfile && this.primaryProfile.city) || '所在地'
			return this.targetDate + ' · ' + city + '当地时间'
		},
		quickPlacements() {
			const chart = this.displayChart
			if (!chart) return []
			return [chart.sun, chart.moon, chart.ascendant].filter(Boolean)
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
		synastryPeople() {
			if (this.kind !== 'synastry' || !this.selectedPartner || !this.displayChart || !this.variant.overlayChart) return []
			const describe = chart => {
				const sun = chart.sun ? chart.sun.signShort : '—'
				const moon = chart.moon ? chart.moon.signShort : '—'
				const asc = chart.ascendant ? chart.ascendant.signShort : '—'
				return '☉ ' + sun + ' · ☽ ' + moon + ' · 上升 ' + asc
			}
			return [
				{ name: this.primaryProfile.name, line: describe(this.displayChart) },
				{ name: this.selectedPartner.name, line: describe(this.variant.overlayChart) }
			]
		},
		signalsTitle() {
			if (this.kind === 'transit') return '行运重点'
			if (this.kind === 'solarArc') return '太阳弧提示'
			if (this.kind === 'synastry') return '合盘提示'
			return '盘面提示'
		},
		allChartTypeOptions() {
			return [SYNASTRY_TYPE].concat(CHART_TYPES).map(item => Object.assign({}, item, {
				description: CHART_DESCRIPTIONS[item.key] || ''
			}))
		},
		aiSignature() {
			const profile = this.primaryProfile || {}
			const partner = this.selectedPartner
			return JSON.stringify({
				kind: this.kind,
				activeId: this.activeId,
				targetDate: this.targetDate,
				targetTime: this.targetTime,
				partnerId: this.partnerId,
				profile: [profile.name, profile.birthDate, profile.birthTime, profile.city, profile.lat, profile.lng],
				partner: partner ? [partner.name, partner.birthDate, partner.birthTime, partner.city, partner.lat, partner.lng] : null,
				relocationCity: this.relocationCity.name,
				settings: normalizeSettings(this.settings)
			})
		},
		dailyReadingCacheKey() {
			const profile = this.primaryProfile || {}
			const partner = this.selectedPartner
			return JSON.stringify({
				kind: this.kind,
				profile: [profile.id, profile.name, profile.birthDate, profile.birthTime, profile.city, profile.lat, profile.lng],
				targetDate: this.kind === 'natal' ? '' : this.targetDate,
				partner: partner ? [partner.id, partner.name, partner.birthDate, partner.birthTime, partner.city, partner.lat, partner.lng] : null,
				relocation: this.kind === 'relocation' ? this.relocationCity.name : '',
				settings: normalizeSettings(this.settings)
			})
		},
		isStructuredBasicKind() {
			return STRUCTURED_BASIC_KINDS.indexOf(this.kind) !== -1
		},
		showStructuredReader() {
			return this.isStructuredBasicKind && (this.kind !== 'natal' || this.readingMode === 'basic')
		},
		basicReadingSlot() {
			return this.readingCacheDate() + '\n' + this.dailyReadingCacheKey
		},
		basicReadyData() {
			const state = this.basicReading
			if (state.dataSignature === this.aiSignature && state.data) return state.data
			const slot = this.basicReadingSlot
			if (this.basicReadingMemo[slot]) return this.basicReadingMemo[slot]
			const saved = this.basicReadingDiskCache[slot]
			return saved && saved.data ? saved.data : null
		},
		basicLoading() {
			const state = this.basicReading
			// 本机已有当天内容时，后台校验期间也不把解读替换成 loading 占位。
			return state.loading && state.loadingSignature === this.aiSignature && !this.basicReadyData
		},
		basicError() {
			const state = this.basicReading
			return state.errorSignature === this.aiSignature ? state.error : ''
		},
		basicMeta() {
			const state = this.basicReading
			return state.metaSignature === this.aiSignature ? state.meta : null
		},
		natalPolarityProfile() {
			const data = this.basicReadyData
			if (!data || data.layout !== 'natal-elements') return null
			if (data.polarityProfile) return data.polarityProfile
			return this.displayChart && this.displayChart.profile
				? buildNatalPolarityProfile(this.displayChart) : null
		},
		natalPolaritySummary() {
			if (this.basicReadyData && this.basicReadyData.polaritySummary) {
				return this.basicReadyData.polaritySummary
			}
			const profile = this.natalPolarityProfile
			if (!profile) return ''
			const guidance = profile.dominant === 'active'
				? '你通常更愿意主动向外表达、推动事情，也更容易在行动中确认自己的方向。'
				: '你通常更擅长观察、感受与沉淀，在回应前会先在心里确认安全感。'
			return '你的星盘中阳性星座占 ' + profile.activePercent + '%，阴性星座占 ' +
				profile.passivePercent + '%，整体呈现' + profile.typeLabel + '。' + guidance
		},
		commentPreviewReloadVersion() {
			return this.personalitySyncVersion + this.commentPreviewVersion
		},
		natalElementColor() {
			const data = this.basicReadyData
			if (!data || !data.elementProfile) return '#f5c178'
			const item = data.elementProfile.stats.find(row => row.element === data.elementProfile.dominant)
			return item ? item.color : '#f5c178'
		},
		polarityDonutBackground() {
			const profile = this.natalPolarityProfile
			if (!profile) return 'conic-gradient(#2b2445 0% 100%)'
			let cursor = 0
			const stops = profile.stats.map(item => {
				const start = cursor
				cursor += item.percent
				return item.color + ' ' + start + '% ' + cursor + '%'
			})
			return 'conic-gradient(' + stops.join(',') + ')'
		},
		personalityIdentityKey() {
			if (!this.showStructuredReader || this.kind !== 'natal') return ''
			const data = this.basicReadyData
			const polarity = this.natalPolarityProfile
			if (!data || data.layout !== 'natal-elements' || !data.elementProfile || !polarity) return ''
			const elementKey = data.elementProfile.elementKey || ''
			const polarityKey = polarity.dominant || ''
			return elementKey && polarityKey ? elementKey + '|' + polarityKey : ''
		},
		transitCommentTypes() {
			if (this.kind !== 'transit') return []
			const data = this.basicReadyData
			if (!data || data.layout !== 'basic-cards') return []
			const tags = []
			;(data.cards || []).forEach(card => {
				;(card.tags || []).forEach(tag => {
					const label = String(tag || '').trim()
					if (/^[\u4e00-\u9fff]{2,4}[↑↓]$/.test(label) && tags.indexOf(label) === -1) {
						tags.push(label)
					}
				})
			})
			return tags
		},
		transitCommentTypeSignature() {
			if (this.kind !== 'transit' || !this.showStructuredReader) return ''
			const data = this.basicReadyData
			if (!data || data.layout !== 'basic-cards') return ''
			return this.transitCommentTypes.join('|') || '__none__'
		},
		basicLoadingText() {
			if (this.basicReading.cacheChecking && this.basicReading.loadingSignature === this.aiSignature) {
				return this.kind === 'natal'
					? '正在读取今日本命基础解读…'
					: '正在读取今日' + this.currentTypeName + '基础解读…'
			}
			return this.kind === 'natal'
				? '正在生成本命基础解读，请稍候…'
				: '正在生成' + this.currentTypeName + '基础解读，请稍候…'
		},
		basicInitialVisible() {
			return BASIC_INITIAL_VISIBLE[this.kind] || 3
		},
		visibleBasicCards() {
			const data = this.basicReadyData
			if (!data || data.layout !== 'basic-cards') return []
			return this.basicExpanded ? data.cards : data.cards.slice(0, this.basicInitialVisible)
		},
		hasMoreBasicCards() {
			const data = this.basicReadyData
			return !!data && data.layout === 'basic-cards' && data.cards.length > this.basicInitialVisible
		},
		showStructuredMore() {
			if (this.kind === 'transit') return !!this.basicReadyData
			return this.hasMoreBasicCards
		},
		structuredMoreLabel() {
			if (this.kind === 'transit') return '更多解读'
			return this.basicExpanded ? '收起解读' : '更多解读'
		},
		elementDonutBackground() {
			const data = this.basicReadyData
			if (!data || !data.elementProfile) return 'conic-gradient(#2b2445 0% 100%)'
			let cursor = 0
			const stops = data.elementProfile.stats.map(item => {
				const start = cursor
				cursor += item.percent
				return item.color + ' ' + start + '% ' + cursor + '%'
			})
			return 'conic-gradient(' + stops.join(',') + ')'
		},
		activeAiState() {
			return this.aiState[this.readingMode] || this.aiState.basic
		},
		aiLoading() {
			const state = this.activeAiState
			return state.loading && state.loadingSignature === this.aiSignature
		},
		aiReadyText() {
			const state = this.activeAiState
			return state.textSignature === this.aiSignature ? state.text : ''
		},
		aiReadySections() {
			const state = this.aiState.deep
			return state.sectionsSignature === this.aiSignature && Array.isArray(state.sections)
				? state.sections : []
		},
		aiSelectedSection() {
			const sections = this.aiReadySections
			if (!sections.length) return null
			return sections.find(section => section.key === this.deepSectionKey) || sections[0]
		},
		aiDisplayText() {
			return this.aiSelectedSection ? this.aiSelectedSection.text : this.aiReadyText
		},
		aiError() {
			const state = this.activeAiState
			return state.errorSignature === this.aiSignature ? state.error : ''
		},
		aiMeta() {
			const state = this.activeAiState
			return state.metaSignature === this.aiSignature ? state.meta : null
		},
		aiMetaLine() {
			const meta = this.aiMeta
			if (!meta) return ''
			if (meta.cached) return '已读取当天缓存' + (meta.model ? ' · ' + meta.model : '')
			const parts = []
			if (meta.promptTokens !== null && meta.promptTokens !== undefined) parts.push('输入 ' + meta.promptTokens + ' tokens')
			if (meta.completionTokens !== null && meta.completionTokens !== undefined) parts.push('输出 ' + meta.completionTokens + ' tokens')
			if (meta.cachedTokens) parts.push('缓存命中 ' + meta.cachedTokens + ' tokens')
			if (meta.model) parts.push(meta.model)
			return parts.join(' · ')
		},
		aiMetaCost() {
			const meta = this.aiMeta
			if (!meta || meta.cached || meta.estimatedCostYuan === null || meta.estimatedCostYuan === undefined) return ''
			const value = Number(meta.estimatedCostYuan)
			if (!Number.isFinite(value)) return ''
			return '本次约 ¥' + value.toFixed(value >= 0.01 ? 4 : 6)
		},
		readingPanelTitle() {
			return this.readingMode === 'basic' ? 'AI 基础解读' : 'AI 深度解读'
		},
		readingPanelSubtitle() {
			return this.readingMode === 'basic'
				? '250–350 字速读：先看太阳、月亮、上升，再抓最关键的落点与相位'
				: '按性格、事业、爱情、婚姻、财富五个主题，结合落点、相位与宫位生成更完整的自我洞察'
		},
		readingGenerateLabel() {
			return this.readingMode === 'basic' ? '生成 AI 基础解读' : '生成 AI 深度解读'
		},
		readingLoadingText() {
			return this.readingMode === 'basic' ? '正在生成基础解读，请稍候…' : '正在生成深度解读，请稍候…'
		},
		formCityIndex() {
			const index = CITIES.findIndex(item => item.name === this.form.city)
			return index < 0 ? CITIES.length : index
		},
		isCustomCity() {
			return this.form.city === CUSTOM_CITY
		},
		sheetTitle() {
			if (this.sheet === 'params') {
				if (this.kind === 'transit') return '行运盘参数'
				if (this.kind === 'natal') return '本命盘参数'
				const base = this.variant && this.variant.title ? this.variant.title.replace('[单盘]', '') : '星盘'
				return base + (this.kind === 'sky' ? '参数' : ' · 参数')
			}
			if (this.sheet === 'profiles') return '星盘档案'
			if (this.sheet === 'form') return this.formEditingId ? '编辑星盘档案' : '新建星盘档案'
			if (this.sheet === 'settings') return this.settingsTitle
			if (this.sheet === 'chartTypes') return '盘式一览'
			return ''
		},
		sheetKicker() {
			if (this.sheet === 'params') {
				if (this.kind === 'sky') return 'CURRENT SKY'
				if (this.kind === 'transit') return 'TRANSIT POSITIONS'
				return 'NATAL POSITIONS'
			}
			if (this.sheet === 'profiles' || this.sheet === 'form') return 'BIRTH RECORD'
			if (this.sheet === 'settings') return 'CHART SETTINGS'
			if (this.sheet === 'chartTypes') return 'CHART MODES'
			return ''
		}
	},
	watch: {
		aiSignature(newSignature, oldSignature) {
			// 同一个盘式内改时间仍保留防抖；切换盘式时立即读取当天已有解读。
			const kindChanged = this.signatureKind(oldSignature) !== this.signatureKind(newSignature)
			this.scheduleBasicReading(kindChanged ? 0 : 650)
			if (this.kind === 'transit') this.prefetchTransitFortune()
		},
		personalityIdentityKey() {
			this.syncPersonalityIdentity()
		},
		transitCommentTypeSignature() {
			this.syncTransitCommentTypesFromReading()
		},
		basicReadyData() {
			if (this.kind === 'transit') this.prefetchTransitFortune()
		},
		sheet(name) {
			if (name === 'params' && this.kind === 'transit') {
				this.$nextTick(() => { this.syncTransitParamSnapshot() })
			}
		}
	},
	onLoad(options) {
		this.pendingView = (options && options.view) || ''
		this.basicReadingDiskCache = readBasicReadingDiskCache()
		if (options && options.kind && (options.kind === 'synastry' || CHART_TYPE_BY_KEY[options.kind])) {
			this.kind = options.kind
		}
		this.loadSettings()
		this.loadProfiles()
		this.ready = true
		if (this.kind === 'synastry') this.openSynastryPicker()
		this.tabScrollIntoView = this.tabAnchorFor(this.kind)
		if (this.pendingView === 'reading') {
			this.readingMode = 'basic'
		}
		this.$nextTick(() => { this.scheduleBasicReading(250) })
		if (this.kind === 'transit') this.$nextTick(() => this.prefetchTransitFortune())
	},
	onShow() {
		// 每次重新进入页面（包含从后台/其他页面返回）都先查今天的库内缓存；
		// 不能因为页面里还留着上一次的数据就直接跳过数据库。
		this.commentPreviewVersion++
		if (this.kind === 'transit' && this.transitCommentTypes.length) this.refreshTransitDiscussionCounts()
		if (this.kind === 'natal' && this.sheet === 'params' && this.natalParamTab === 'list') {
			this.refreshNatalInterpretationCounts()
		}
		this.$nextTick(() => { this.scheduleBasicReading(250, true) })
		if (this.kind === 'transit') this.$nextTick(() => this.prefetchTransitFortune())
	},
	onUnload() {
		if (this.basicTimer) {
			clearTimeout(this.basicTimer)
			this.basicTimer = null
		}
		if (this.transitFortunePrefetchTimer) {
			clearTimeout(this.transitFortunePrefetchTimer)
			this.transitFortunePrefetchTimer = null
		}
	},
	onBackPress() {
		if (this.sheet) {
			this.closeSheet()
			return true
		}
		if (this.synastryPickerVisible) {
			this.cancelSynastryPicker()
			return true
		}
		return false
	},
	methods: {
		loadSettings() {
			let saved = null
			try {
				saved = uni.getStorageSync(SETTINGS_KEY)
			} catch (e) {}
			this.settings = normalizeSettings(saved || createSettings('modern'))
			this.settingsExpanded = freshSettingsExpanded()
		},
		persistSettings() {
			try {
				uni.setStorageSync(SETTINGS_KEY, copyObject(normalizeSettings(this.settings)))
			} catch (e) {}
		},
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
			const chosen = this.profiles.find(item => item.id === this.activeId)
			if (chosen && this.cityNames.indexOf(chosen.city) !== -1) {
				this.relocationCityName = chosen.city
			} else if (!this.relocationCityName) {
				this.relocationCityName = this.cityNames.indexOf(DEMO_PROFILE.city) !== -1 ? DEMO_PROFILE.city : CITIES[0].name
			}
			if (!this.profiles.some(item => item.id === this.partnerId && item.id !== this.activeId)) {
				const firstOther = this.profiles.find(item => item.id !== this.activeId)
				this.partnerId = firstOther ? firstOther.id : ''
			}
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
			// navigateTo 已覆写为 redirectTo（页面栈长度为 1），统一走 navigateBack 兜底回跳转来源页
			uni.navigateBack()
		},
		selectKind(key) {
			if (key !== 'synastry' && !CHART_TYPE_BY_KEY[key]) return
			if (key === 'synastry') {
				this.sheet = ''
				this.openSynastryPicker()
				return
			}
			this.kind = key
			this.readingMode = 'basic'
			this.sheet = ''
			this.tabScrollIntoView = ''
			this.$nextTick(() => { this.tabScrollIntoView = this.tabAnchorFor(key) })
		},
		openSynastryPicker() {
			const draft = []
			if (this.kind === 'synastry') {
				const has = id => this.profiles.some(profile => profile.id === id)
				if (has(this.activeId)) draft.push(this.activeId)
				if (has(this.partnerId) && this.partnerId !== this.activeId) draft.push(this.partnerId)
			}
			this.synastryDraftIds = draft.slice(0, 2)
			this.synastrySearch = ''
			this.synastryPickerVisible = true
			this.sheet = ''
			if (this.basicTimer) {
				clearTimeout(this.basicTimer)
				this.basicTimer = null
			}
		},
		cancelSynastryPicker() {
			this.synastryPickerVisible = false
			this.synastryDraftIds = []
			this.synastrySearch = ''
			if (this.kind !== 'synastry') {
				if (!this.activeProfile && this.profiles.length) {
					const first = this.profiles[0]
					this.activeId = first.id
					if (this.cityNames.indexOf(first.city) !== -1) this.relocationCityName = first.city
					this.persistProfiles()
				}
				this.scheduleBasicReading(120)
			}
		},
		toggleSynastryProfile(id) {
			if (!this.profiles.some(profile => profile.id === id)) return
			const index = this.synastryDraftIds.indexOf(id)
			if (index !== -1) {
				this.synastryDraftIds.splice(index, 1)
				return
			}
			if (this.synastryDraftIds.length >= 2) {
				uni.showToast({ title: '最多选择两位档案', icon: 'none' })
				return
			}
			this.synastryDraftIds.push(id)
		},
		confirmSynastrySelection() {
			if (!this.synastryCanConfirm) {
				uni.showToast({
					title: this.profiles.length < 2 ? '请先添加至少两位档案' : '必须选择两位不同的档案',
					icon: 'none'
				})
				return
			}
			const first = this.profiles.find(profile => profile.id === this.synastryDraftIds[0])
			const second = this.profiles.find(profile => profile.id === this.synastryDraftIds[1])
			if (!first || !second) return
			this.activeId = first.id
			this.partnerId = second.id
			if (this.cityNames.indexOf(first.city) !== -1) this.relocationCityName = first.city
			this.persistProfiles()
			this.kind = 'synastry'
			this.readingMode = 'basic'
			this.basicExpanded = false
			this.expandedBasicCards = []
			this.synastryPickerVisible = false
			this.synastrySearch = ''
			this.tabScrollIntoView = ''
			this.$nextTick(() => {
				uni.showToast({ title: '已进入合盘', icon: 'none' })
			})
		},
		tabAnchorFor(key) {
			if (key === 'synastry') return ''
			const index = this.chartTypes.findIndex(item => item.key === key)
			if (index < 0) return ''
			return 'tab-' + this.chartTypes[Math.max(0, index - 2)].key
		},
		showChartDescription() {
			if (!this.variant) return
			uni.showModal({
				title: this.variant.title || '星盘',
				content: this.variant.description || '',
				showCancel: false,
				confirmText: '知道了'
			})
		},
		paramBodyIcon(key) {
			return PARAM_BODY_ICONS[key] || ''
		},
		paramSignIcon(key) {
			return PARAM_SIGN_ICONS[key] || ''
		},
		chooseMode() {
			uni.showActionSheet({
				itemList: ['现代模式', '古典模式'],
				success: res => {
					const mode = res.tapIndex === 0 ? 'modern' : 'classical'
					if (mode !== this.settings.mode) this.applyMode(mode)
				}
			})
		},
		applyMode(mode) {
			this.settings = applyModePreset(this.settings, mode)
			this.settingsExpanded = freshSettingsExpanded()
			this.persistSettings()
			uni.showToast({ title: '已切换到' + (mode === 'classical' ? '古典' : '现代') + '模式', icon: 'none' })
		},
		openSettings() {
			this.sheet = 'settings'
		},
		resetSettings() {
			this.settings = createSettings(this.settings.mode)
			this.settingsExpanded = freshSettingsExpanded()
			this.persistSettings()
			uni.showToast({ title: '已重置模式设置', icon: 'none' })
		},
		toggleVisible(key) {
			if (!this.settings.visible) return
			this.settings.visible[key] = !this.settings.visible[key]
			this.persistSettings()
		},
		toggleAspect(key) {
			const item = this.settings.aspects[key]
			if (!item) return
			item.enabled = !item.enabled
			this.persistSettings()
		},
		toggleSettingsGroup(group) {
			this.settingsExpanded[group] = !this.settingsExpanded[group]
		},
		normalizeOrbInput(key) {
			const item = this.settings.aspects[key]
			if (!item) return
			let value = Number(item.orb)
			if (!Number.isFinite(value)) value = 0
			item.orb = Math.max(0, Math.min(12, Math.round(value * 10) / 10))
			this.persistSettings()
		},
		onHouseSystemChange(event) {
			const item = HOUSE_SYSTEMS[Number(event.detail.value)]
			if (!item) return
			this.settings.houseSystem = item.key
			this.persistSettings()
		},
		onTargetDateChange(event) {
			this.targetDate = event.detail.value
		},
		selectDateKey(dateKey) {
			if (!dateKey || dateKey === this.targetDate) return
			this.targetDate = dateKey
		},
		onTargetTimeChange(event) {
			this.targetTime = event.detail.value
		},
		stepTarget(direction) {
			if (!this.dateUnit) return
			const next = shiftTarget(this.targetDate, this.targetTime, this.dateUnit, direction)
			this.targetDate = next.date
			this.targetTime = next.time
		},
		resetTarget() {
			const now = todayParts()
			this.targetDate = now.date
			this.targetTime = now.time
		},
		onRelocationCityChange(event) {
			const city = CITIES[Number(event.detail.value)]
			if (city) this.relocationCityName = city.name
		},
		setReadingMode(mode) {
			this.readingMode = mode === 'deep' ? 'deep' : 'basic'
			if (this.readingMode === 'basic') {
				this.scheduleBasicReading(120, true)
			} else if (this.basicTimer) {
				clearTimeout(this.basicTimer)
				this.basicTimer = null
			}
		},
		scheduleBasicReading(delay = 650, force = false) {
			if (!this.showStructuredReader) return
			if (!this.activeProfile) return
			if (this.synastryPickerVisible) return
			if (this.basicTimer) clearTimeout(this.basicTimer)
			if (delay <= 0) {
				// 切换盘式不等待防抖：先同步进入读取/加载态，再渲染目标盘，避免先闪一下“生成”占位。
				this.basicTimer = null
				this.generateBasicReading(force)
				return
			}
			this.basicTimer = setTimeout(() => {
				this.basicTimer = null
				this.generateBasicReading(force)
			}, delay)
		},
		signatureKind(signature) {
			if (!signature) return ''
			try {
				return JSON.parse(signature).kind || ''
			} catch (e) {
				return ''
			}
		},
		localBasicReading(slot) {
			if (!slot) return null
			if (this.basicReadingMemo[slot]) return this.basicReadingMemo[slot]
			const saved = this.basicReadingDiskCache[slot]
			return saved && saved.data ? saved.data : null
		},
		rememberBasicReading(slot, data) {
			if (!slot || !data) return
			const memo = Object.assign({}, this.basicReadingMemo)
			memo[slot] = data
			this.basicReadingMemo = memo
			const entries = Object.assign({}, this.basicReadingDiskCache)
			entries[slot] = { data, savedAt: Date.now() }
			const keys = Object.keys(entries)
			if (keys.length > BASIC_READING_DISK_LIMIT) {
				keys.sort((a, b) => ((entries[a] && entries[a].savedAt) || 0) -
					((entries[b] && entries[b].savedAt) || 0))
				keys.slice(0, keys.length - BASIC_READING_DISK_LIMIT).forEach(key => {
					delete entries[key]
				})
			}
			this.basicReadingDiskCache = entries
			writeBasicReadingDiskCache(entries)
		},
		enrichBasicReadingCards(data, previous) {
			if (!data || data.layout !== 'basic-cards' || !previous || previous.layout !== 'basic-cards' ||
				!Array.isArray(data.cards) || !Array.isArray(previous.cards)) return data
			const previousById = {}
			previous.cards.forEach(card => {
				if (card && card.id) previousById[card.id] = card
			})
			data.cards.forEach(card => {
				const old = card && card.id ? previousById[card.id] : null
				if (!old) return
				if (!card.timeLabel && old.timeLabel) card.timeLabel = old.timeLabel
				if ((card.progress === null || card.progress === undefined) &&
					typeof old.progress === 'number') card.progress = old.progress
			})
			return data
		},
		readingCacheDate() {
			// 本命没有时间盘，按生成当天缓存；推运/行运/返照按用户所选日期缓存。
			return this.kind === 'natal' ? todayParts().date : this.targetDate
		},
		async syncPersonalityIdentity() {
			const key = this.personalityIdentityKey
			const seq = ++this.personalitySyncSeq
			if (!key) {
				this.personalitySyncKey = ''
				this.personalitySyncError = ''
				return
			}
			if (key === this.personalitySyncKey) return
			const data = this.basicReadyData
			const polarity = this.natalPolarityProfile
			if (!data || !data.elementProfile || !polarity) return
			this.personalitySyncError = ''
			try {
				await syncAstrologyPersonality({
					polarityType: polarity.dominant,
					elementType: data.elementProfile.elementKey
				})
				if (seq !== this.personalitySyncSeq || this.personalityIdentityKey !== key) return
				this.personalitySyncKey = key
				this.personalitySyncVersion++
			} catch (e) {
				if (seq !== this.personalitySyncSeq || this.personalityIdentityKey !== key) return
				const message = (e && (e.message || e.msg)) || '同步当前人格身份失败'
				this.personalitySyncError = '交流区身份同步失败：' + String(message).slice(0, 100)
			}
		},
		retryPersonalitySync() {
			this.personalitySyncKey = ''
			this.syncPersonalityIdentity()
		},
		async syncTransitCommentTypesFromReading() {
			const signature = this.transitCommentTypeSignature
			const seq = ++this.transitCommentTypeSyncSeq
			if (!signature) {
				this.transitCommentTypeSyncKey = ''
				this.transitDiscussionCounts = {}
				return false
			}
			if (signature === this.transitCommentTypeSyncKey) return true
			try {
				await syncAstrologyTransitCommentTypes({ tags: this.transitCommentTypes })
				if (seq !== this.transitCommentTypeSyncSeq || this.transitCommentTypeSignature !== signature) return false
				this.transitCommentTypeSyncKey = signature
				this.refreshTransitDiscussionCounts()
				return true
			} catch (e) {
				if (seq === this.transitCommentTypeSyncSeq && this.transitCommentTypeSignature === signature) {
					const message = (e && (e.message || e.msg)) || '同步行运交流类型失败'
					uni.showToast({ title: String(message).slice(0, 60), icon: 'none' })
				}
				return false
			}
		},
		async refreshTransitDiscussionCounts() {
			if (this.kind !== 'transit') return
			const types = this.transitCommentTypes
			const seq = ++this.transitDiscussionCountSeq
			if (!types.length) {
				this.transitDiscussionCounts = {}
				return
			}
			try {
				const result = await getAstrologyCommentParticipantCounts({
					dimension: 'transit',
					typeKeys: types
				})
				if (seq !== this.transitDiscussionCountSeq || this.transitCommentTypeSignature !== this.transitCommentTypeSyncKey) return
				const counts = {}
				types.forEach(tag => {
					counts[tag] = Number(result && result[tag]) || 0
				})
				this.transitDiscussionCounts = counts
			} catch (e) {
				// 人数加载失败时保留上次数值/0，不阻断卡片阅读与进入评论区的链接。
			}
		},
		firstBasicCardTag(card) {
			if (this.kind !== 'transit' || !card || !Array.isArray(card.tags)) return ''
			for (let index = 0; index < card.tags.length; index++) {
				const tag = String(card.tags[index] || '').trim()
				if (/^[\u4e00-\u9fff]{2,4}[↑↓]$/.test(tag)) return tag
			}
			return ''
		},
		basicCardCommunityLabel(card) {
			const tag = this.firstBasicCardTag(card)
			return tag ? '同类交流地 · ' + (this.transitDiscussionCounts[tag] || 0) + '人在讨论' : '同类交流地 · 去社区聊聊'
		},
		async openBasicCardCommunity(card) {
			if (this.kind !== 'transit') {
				this.goCommunity()
				return
			}
			const tag = this.firstBasicCardTag(card)
			if (!tag) {
				this.goCommunity()
				return
			}
			await this.openTransitCommentRoom(tag, card)
		},
		async openTransitCommentRoom(tag, card) {
			const label = String(tag || '').trim()
			if (!label) return
			await this.syncTransitCommentTypesFromReading()
			savePersonalityCommentContext({
				dimension: 'transit',
				typeKey: label,
				typeLabel: label,
				signLabel: '',
				summary: (card && card.text) || ''
			})
			uni.navigateTo({
				url: '/pages/community/astrology-personality-comments?dimension=transit&typeKey=' + encodeURIComponent(label)
			})
		},
		async syncTransitParamSnapshot() {
			if (this.kind !== 'transit' || this.sheet !== 'params') return
			const payload = this.paramSnapshotPayload
			const cacheKey = this.paramSnapshotCacheKey
			if (!payload || !cacheKey) return
			const seq = ++this.paramSnapshotSeq
			this.paramSnapshotSaving = true
			this.paramSnapshotSavedAt = 0
			this.paramSnapshotError = ''
			try {
				const saved = await saveAstrologyTransitParamSnapshot({
					targetDate: this.targetDate,
					targetTime: this.targetTime,
					cacheKey,
					payloadJson: JSON.stringify(payload)
				})
				if (seq !== this.paramSnapshotSeq) return
				this.paramSnapshotSavedAt = (saved && saved.savedAt) || Date.now()
			} catch (e) {
				if (seq !== this.paramSnapshotSeq) return
				const message = (e && (e.message || e.msg)) || '行运参数快照同步失败'
				this.paramSnapshotError = String(message).slice(0, 100)
			} finally {
				if (seq === this.paramSnapshotSeq) this.paramSnapshotSaving = false
			}
		},
		async generateBasicReading(force = false) {
			if (!this.showStructuredReader) return
			if (this.synastryPickerVisible) return
			const variant = this.variant
			if (!variant || !variant.chart || variant.error) return
			const signature = this.aiSignature
			const slot = this.basicReadingSlot
			const state = this.basicReading
			if (!force && this.localBasicReading(slot)) return
			if (!force && state.dataSignature === signature) return
			if (state.loading && state.loadingSignature === signature) return
			const requestId = ++this.basicRequestSeq
			state.requestSeq = requestId
			state.loading = true
			state.cacheChecking = true
			state.loadingSignature = signature
			state.error = ''
			state.errorSignature = ''
			try {
				// 先让 loading 状态渲染出来，再读取缓存。
				await this.$nextTick()
				if (state.requestSeq !== requestId || this.aiSignature !== signature) return
				const cacheDate = this.readingCacheDate()
				const cacheKey = this.dailyReadingCacheKey
				const scene = this.kind === 'natal' ? 'natal-elements' : 'basic-cards'
				// 第一步只查今天数据库里是否已有当前用户的基础解读，不调用模型。
				const cached = await getAstrologyBasicReadingCache({
					kind: this.kind,
					scene,
					cacheDate,
					cacheKey
				})
				if (state.requestSeq !== requestId || this.aiSignature !== signature) return
				let result = null
				let request = null
				let cacheHit = false
				if (cached && cached.found && cached.reading) {
					result = cached.reading
					cacheHit = true
				} else {
					// 今天还没有这份盘面指纹的基础解读，才调用生成接口。
					state.cacheChecking = false
					request = buildBasicReadingInput(variant)
					if (state.requestSeq !== requestId || this.aiSignature !== signature) return
					if (request.scene !== scene) {
						throw new Error('基础解读场景与当前盘式不匹配，请稍后再试')
					}
					result = await interpretAstrology({
						kind: this.kind,
						title: variant.title,
						scene: request.scene,
						summary: JSON.stringify(request.input),
						cacheDate,
						cacheKey
					})
				}
				if (state.requestSeq !== requestId || this.aiSignature !== signature) return
				let previous = null
				if (cacheHit) {
					// 服务端已缓存：用不含时间窗搜索的轻量输入把标题/正文/标签先合出来。
					// 已保存过完整展示数据时，用旧的时间进度补齐这些附加信息。
					previous = this.localBasicReading(slot)
					request = buildBasicReadingInput(variant, { includeWindows: false })
				}
				if (result && result.scene && result.scene !== request.scene) {
					throw new Error('基础解读接口还是旧版本，请重启后端服务后再试')
				}
				const raw = typeof result === 'string' ? result : ((result && result.text) || '')
				const parsed = mergeBasicReadingResponse(request.input, raw)
				if (cacheHit) this.enrichBasicReadingCards(parsed, previous)
				state.data = parsed
				state.dataSignature = signature
				state.meta = result && typeof result === 'object' ? result : null
				state.metaSignature = signature
				this.rememberBasicReading(slot, parsed)
				this.basicExpanded = false
				this.expandedBasicCards = []
			} catch (e) {
				if (state.requestSeq === requestId) {
					const message = (e && (e.message || e.msg)) || '基础解读暂时不可用，请稍后再试'
					state.error = String(message).slice(0, 160)
					state.errorSignature = signature
				}
			} finally {
				if (state.requestSeq === requestId) {
					state.loading = false
					state.cacheChecking = false
				}
			}
		},
		expandedTextFor(id, text) {
			const value = String(text || '')
			if (this.expandedBasicCards.indexOf(id) !== -1 || value.length <= 96) return value
			return value.slice(0, 96) + '…'
		},
		isBasicCardExpanded(id) {
			return this.expandedBasicCards.indexOf(id) !== -1
		},
		toggleBasicCard(id) {
			const index = this.expandedBasicCards.indexOf(id)
			if (index === -1) this.expandedBasicCards.push(id)
			else this.expandedBasicCards.splice(index, 1)
		},
		toggleBasicExpanded() {
			this.basicExpanded = !this.basicExpanded
		},
		handleStructuredMore() {
			if (this.kind === 'transit') {
				this.openTransitFortune()
				return
			}
			this.toggleBasicExpanded()
		},
		openTransitFortune() {
			const cards = (this.basicReadyData && this.basicReadyData.cards) || []
			saveTransitFortuneContext({
				profileId: this.activeId,
				date: this.targetDate,
				time: this.targetTime,
				cards
			})
			uni.navigateTo({
				url: '/pages/community/astrology-transit-fortune?date=' + encodeURIComponent(this.targetDate) +
					'&time=' + encodeURIComponent(this.targetTime) + '&period=day'
			})
		},
		prefetchTransitFortune() {
			if (this.kind !== 'transit' || !this.hasLoginToken()) return
			const variant = this.variant
			if (!variant || variant.error) return
			const period = transitFortunePeriodInfo('day', this.targetDate)
			const cacheKey = transitFortuneCacheKey(period, this.primaryProfile, this.settings)
			const mindKey = transitMindCacheKey(period, this.primaryProfile, this.settings)
			if (this.transitFortunePrefetchKey === cacheKey) return
			this.transitFortunePrefetchKey = cacheKey
			const signature = this.aiSignature
			if (this.transitFortunePrefetchTimer) clearTimeout(this.transitFortunePrefetchTimer)
			this.transitFortunePrefetchTimer = setTimeout(async () => {
				try {
					// 已展示基础解读时直接复用其中的命中项（标题、触发、事实等），
					// 不再在后台重新跑一遍行运的多年窗口搜索，避免切到“行运”后卡顿半秒。
					const liveData = this.aiSignature === signature && this.kind === 'transit'
						? this.basicReadyData : null
					let hits = liveData && liveData.layout === 'basic-cards' && Array.isArray(liveData.cards)
						? liveData.cards : null
					if (!hits) {
						const request = buildBasicReadingInput(variant)
						hits = request.input.hits || []
					}
					const input = buildTransitFortuneInput(period, hits)
					const mindInput = buildTransitMindInput(period, hits)
					await Promise.all([
						shareTransitFortuneRequest(cacheKey, () => {
						return interpretAstrology({
							kind: 'transit',
							title: '行运运势 · ' + period.rangeLabel,
							summary: JSON.stringify(input),
							scene: 'transit-fortune',
							cacheDate: period.start,
							cacheKey
						}).then(response => parseTransitFortuneResponse(response && response.text))
						}),
						shareTransitFortuneRequest(mindKey, () => {
							return interpretAstrology({
								kind: 'transit',
								title: '行运心理解读 · ' + period.rangeLabel,
								summary: JSON.stringify(mindInput),
								scene: 'transit-mind',
								cacheDate: period.start,
								cacheKey: mindKey
							}).then(response => parseTransitMindResponse(response && response.text, hits))
						})
					])
				} catch (e) {
					if (this.aiSignature === signature && this.transitFortunePrefetchKey === cacheKey) {
						this.transitFortunePrefetchKey = ''
					}
				}
			}, 350)
		},
		goCommunity() {
			uni.navigateTo({ url: '/pages/community/community' })
		},
		openSkyCalendar() {
			const date = this.targetDate || todayParts().date
			uni.navigateTo({
				url: '/pages/community/astrology-sky-calendar?date=' + encodeURIComponent(date)
			})
		},
		async generateAiReading(scene, regenerate = false) {
			const targetScene = scene === 'deep' ? 'deep' : 'basic'
			const variant = this.variant
			if (!variant || !variant.chart || variant.error) return
			const signature = this.aiSignature
			const state = this.aiState[targetScene]
			if (state.loading && state.loadingSignature === signature) return
			const requestId = ++this.aiRequestSeq
			state.requestSeq = requestId
			state.loading = true
			state.loadingSignature = signature
			state.error = ''
			state.errorSignature = ''
			try {
				const result = await interpretAstrology({
					kind: this.kind,
					title: variant.title,
					summary: targetScene === 'basic' ? buildBasicAiSummary(variant) : buildAiSummary(variant),
					scene: targetScene,
					cacheDate: this.readingCacheDate(),
					cacheKey: this.dailyReadingCacheKey,
					regenerate: !!regenerate
				})
				if (state.requestSeq !== requestId) return
				const rawSections = result && typeof result === 'object' && Array.isArray(result.sections)
					? result.sections : []
				const sections = rawSections.map(item => ({
					key: String((item && item.key) || ''),
					title: String((item && item.title) || ''),
					text: String((item && item.text) || '')
				})).filter(item => item.key && item.text)
				const text = (typeof result === 'string' ? result : ((result && (result.text || result.content)) || ''))
					|| sections.map(item => item.title + '\n' + item.text).join('\n\n')
				if (!text) throw new Error('AI 没有返回解读内容，请稍后再试')
				state.text = text
				state.textSignature = signature
				state.sections = sections
				state.sectionsSignature = sections.length ? signature : ''
				if (sections.length && !sections.some(item => item.key === this.deepSectionKey)) {
					this.deepSectionKey = sections[0].key
				}
				state.meta = result && typeof result === 'object' ? result : null
				state.metaSignature = signature
				if (regenerate) {
					uni.showToast({ title: '已重新生成深度解读', icon: 'none' })
				}
			} catch (e) {
				if (state.requestSeq === requestId) {
					const message = (e && (e.message || e.msg)) || 'AI 解读暂时不可用，请稍后再试'
					state.error = String(message).slice(0, 160)
					state.errorSignature = signature
				}
			} finally {
				if (state.requestSeq === requestId) state.loading = false
			}
		},
		openSheet(name) {
			this.sheet = name
			if (name === 'params' && this.kind === 'natal') {
				this.natalParamTab = 'modern'
				this.natalInterpretExpandedKeys = []
			}
		},
		setNatalParamTab(tab) {
			if (this.kind !== 'natal') return
			if (tab !== 'modern' && tab !== 'classical' && tab !== 'list') return
			this.natalParamTab = tab
			this.natalInterpretExpandedKeys = []
			if (tab === 'list') this.ensureNatalInterpretationLoaded()
		},
		setNatalInterpretCategory(category) {
			if (category !== 'sign' && category !== 'house' && category !== 'aspect') return
			this.natalInterpretCategory = category
			this.natalInterpretExpandedKeys = []
			this.ensureNatalInterpretationLoaded(category)
		},
		natalInterpretCandidatesOf(category) {
			const candidates = this.natalInterpretCandidates || {}
			return candidates[category || this.natalInterpretCategory] || []
		},
		natalInterpretAllCandidateItems() {
			const candidates = this.natalInterpretCandidates || {}
			return [].concat(candidates.sign || [], candidates.house || [], candidates.aspect || [])
		},
		natalInterpretMembershipSignature(allItems) {
			return (allItems || []).map(item => item.category + ':' + item.itemKey + ':' + item.title).join('|')
		},
		async syncNatalInterpretationMembershipTypes(allItems) {
			const key = this.natalInterpretMembershipSignature(allItems)
			if (this.natalInterpretMembershipKey === key) return true
			if (this.natalInterpretMembershipPromise) {
				try { await this.natalInterpretMembershipPromise } catch (e) {}
				if (this.natalInterpretMembershipKey === key) return true
			}
			const requestItems = allItems.map(natalInterpretationMembershipItem)
			const requestPromise = syncNatalInterpretationMembership({ items: requestItems })
			this.natalInterpretMembershipPromise = requestPromise
			try {
				await requestPromise
				if (this.natalInterpretMembershipSignature(this.natalInterpretAllCandidateItems()) === key) {
					this.natalInterpretMembershipKey = key
				}
				return true
			} finally {
				if (this.natalInterpretMembershipPromise === requestPromise) this.natalInterpretMembershipPromise = null
			}
		},
		async ensureNatalInterpretationLoaded(category) {
			if (this.kind !== 'natal' || this.natalParamTab !== 'list') return
			const target = category || this.natalInterpretCategory
			const state = this.natalInterpret[target]
			if (!state) return
			const candidates = this.natalInterpretCandidatesOf(target)
			const signature = natalInterpretationSignature(candidates)
			if (state.loading && state.signature === signature) return
			if (state.loaded && state.signature === signature) {
				if (!state.counts || !Object.keys(state.counts).length) this.refreshNatalInterpretationCounts(target)
				return
			}
			const seq = ++state.seq
			state.loading = true
			state.loaded = false
			state.error = ''
			state.signature = signature
			state.items = []
			state.counts = {}
			if (!candidates.length) {
				state.loading = false
				state.loaded = true
				return
			}
			if (!this.hasLoginToken()) {
				state.loading = false
				state.error = '登录后查看 AI 解读'
				return
			}
			try {
				const allItems = this.natalInterpretAllCandidateItems()
				await this.syncNatalInterpretationMembershipTypes(allItems)
				if (seq !== state.seq) return
				const data = await generateNatalInterpretations({
					category: target,
					items: candidates.map(natalInterpretationRequestItem)
				})
				if (seq !== state.seq) return
				const returned = (data && data.items) || []
				const byKey = {}
				returned.forEach(item => { if (item && item.itemKey) byKey[item.itemKey] = item })
				const missing = candidates.filter(item => !byKey[item.itemKey] || !String(byKey[item.itemKey].text || '').trim())
				if (missing.length) throw new Error('AI 解读内容不完整，请重试')
				state.items = returned
				state.loaded = true
				state.loading = false
				this.refreshNatalInterpretationCounts(target)
			} catch (e) {
				if (seq !== state.seq) return
				state.loading = false
				state.error = (e && (e.message || e.msg)) || '解读生成失败，请重试'
			}
		},
		async refreshNatalInterpretationCounts(category) {
			const target = category || this.natalInterpretCategory
			const state = this.natalInterpret[target]
			if (!state || state.loading) return
			const candidates = this.natalInterpretCandidatesOf(target)
			const keys = candidates.map(item => item.itemKey)
			if (!keys.length) return
			const countSeq = ++state.countSeq
			const signature = state.signature
			try {
				const counts = {}
				for (let from = 0; from < keys.length; from += 30) {
					const part = keys.slice(from, from + 30)
					const data = await getAstrologyCommentParticipantCounts({ dimension: target, typeKeys: part })
					if (state.countSeq !== countSeq || state.signature !== signature) return
					Object.keys(data || {}).forEach(key => { counts[key] = Number(data[key]) || 0 })
				}
				if (state.countSeq !== countSeq || state.signature !== signature) return
				state.counts = counts
			} catch (e) {
				// 人数加载失败不影响解读列表；下次返回或切换分类会重新刷新。
			}
		},
		hasLoginToken() {
			try {
				return !!uni.getStorageSync('token')
			} catch (e) {
				return false
			}
		},
		natalInterpretPreview(text) {
			const value = String(text || '')
			return value.length > 92 ? value.slice(0, 92) + '…' : value
		},
		isNatalInterpretExpanded(key) {
			return this.natalInterpretExpandedKeys.indexOf(key) !== -1
		},
		toggleNatalInterpretExpanded(key) {
			const index = this.natalInterpretExpandedKeys.indexOf(key)
			if (index === -1) this.natalInterpretExpandedKeys.push(key)
			else this.natalInterpretExpandedKeys.splice(index, 1)
		},
		openNatalInterpretationComments(item) {
			if (!item) return
			const category = this.natalInterpretCategory
			savePersonalityCommentContext({
				dimension: category,
				typeKey: item.itemKey,
				typeLabel: item.title,
				signLabel: '',
				summary: item.text || item.guide || item.title
			})
			uni.navigateTo({
				url: '/pages/community/astrology-personality-comments?dimension=' + category +
					'&typeKey=' + encodeURIComponent(item.itemKey)
			})
		},
		closeSheet() {
			if (this.sheet === 'form' && this.formBackTo === 'profiles') {
				this.sheet = 'profiles'
				return
			}
			this.sheet = ''
		},
		onProfileSwitch() {
			if (this.isDemo) this.openForm(null)
			else this.openProfiles()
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
			this.partnerRescueId = (!profile && !this.synastryPickerVisible &&
				this.kind === 'synastry' && this.activeProfile) ? this.activeProfile.id : ''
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
			const pickerOpen = this.synastryPickerVisible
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
			if (!pickerOpen) {
				this.activeId = saved.id
				if (this.partnerRescueId) {
					this.partnerId = this.partnerRescueId
					this.partnerRescueId = ''
				}
				if (this.cityNames.indexOf(saved.city) !== -1) {
					this.relocationCityName = saved.city
				}
			}
			if (!this.formEditingId && pickerOpen &&
				this.synastryDraftIds.indexOf(saved.id) === -1 && this.synastryDraftIds.length < 2) {
				this.synastryDraftIds.push(saved.id)
			}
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
			const chosen = this.profiles.find(item => item.id === id)
			if (chosen && this.cityNames.indexOf(chosen.city) !== -1) this.relocationCityName = chosen.city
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
					if (this.partnerId === profile.id) {
						const other = this.profiles.find(item => item.id !== this.activeId)
						this.partnerId = other ? other.id : ''
					}
					this.synastryDraftIds = this.synastryDraftIds.filter(id => id !== profile.id)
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
	src: url('/static/fonts/astro-symbols-main.woff2') format('woff2');
	font-weight: 400;
	font-style: normal;
	font-display: swap;
	unicode-range: U+20, U+260A-260B, U+263D, U+263F-2640, U+2642-2653, U+26B7-26B8;
}

@font-face {
	font-family: 'Rikalm Astro Glyphs';
	src: url('/static/fonts/astro-symbols.woff2') format('woff2');
	font-weight: 400;
	font-style: normal;
	font-display: swap;
	unicode-range: U+2609;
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

/* ---------------- 多盘式：盘式标签、日期与设置 ---------------- */

.chart-tabs-shell {
	display: flex;
	align-items: center;
	height: 74rpx;
	margin-top: 22rpx;
}

.chart-tab-pin {
	flex-shrink: 0;
	padding-left: 4rpx;
	padding-right: 4rpx;
}

.chart-tab-pin-line {
	flex-shrink: 0;
	width: 1rpx;
	height: 25rpx;
	margin: 0 4rpx 0 17rpx;
	background: rgba(222, 198, 158, 0.26);
}

.chart-tabs-scroll {
	flex: 1;
	width: 0;
	height: 74rpx;
	white-space: nowrap;
}

.chart-tabs-row {
	display: inline-flex;
	align-items: center;
	height: 74rpx;
	padding-right: 8rpx;
}

.chart-tab {
	position: relative;
	flex-shrink: 0;
	display: inline-flex;
	align-items: center;
	height: 74rpx;
	padding: 0 21rpx;
	font-size: 26rpx;
	line-height: 1.4;
	color: #998db5;
	white-space: nowrap;
}

.chart-tab.active {
	color: #f0d9ad;
	font-weight: 600;
}

.chart-tab.active::after {
	content: '';
	position: absolute;
	left: 50%;
	bottom: 2rpx;
	width: 32rpx;
	height: 5rpx;
	border-radius: 999rpx;
	background: #44d3e1;
	box-shadow: 0 0 12rpx rgba(62, 210, 227, 0.55);
	transform: translateX(-50%);
}

.chart-tabs-more {
	flex-shrink: 0;
	width: 56rpx;
	height: 66rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 31rpx;
	color: #b6a2c7;
	line-height: 1;
}

.chart-head {
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	padding: 15rpx 3rpx 0;
}

.chart-head-left {
	flex: 1;
	min-width: 0;
}

.chart-title-line {
	display: flex;
	align-items: center;
}

.chart-title {
	font-size: 28rpx;
	letter-spacing: 1rpx;
	line-height: 1.5;
	color: #ead5ae;
}

.help-dot {
	width: 34rpx;
	height: 34rpx;
	margin-left: 10rpx;
	border-radius: 50%;
	border: 1rpx solid rgba(73, 207, 222, 0.72);
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 22rpx;
	line-height: 1;
	color: #5bd7e2;
	box-sizing: border-box;
}

.chart-subtitle {
	display: block;
	margin-top: 7rpx;
	font-size: 25rpx;
	line-height: 1.45;
	letter-spacing: 1rpx;
	color: #9a8eb9;
}

.chart-head-right {
	flex-shrink: 0;
	margin-left: 16rpx;
}

.mode-pill {
	display: flex;
	align-items: center;
	height: 62rpx;
	padding: 0 8rpx 0 21rpx;
	border-radius: 999rpx;
	border: 1rpx solid rgba(226, 202, 159, 0.17);
	background: rgba(255, 255, 255, 0.045);
	box-sizing: border-box;
}

.mode-name {
	padding: 12rpx 3rpx;
	font-size: 24rpx;
	line-height: 1.3;
	color: #ddc79f;
}

.mode-pill-rule {
	width: 1rpx;
	height: 24rpx;
	margin: 0 11rpx;
	background: rgba(226, 204, 166, 0.2);
}

.settings-trigger {
	width: 52rpx;
	height: 52rpx;
	display: flex;
	align-items: center;
	justify-content: center;
}

.sliders-icon {
	width: 34rpx;
	height: 27rpx;
	display: flex;
	flex-direction: column;
	justify-content: space-between;
}

.sliders-icon view {
	height: 4rpx;
	width: 34rpx;
	border-radius: 999rpx;
	background: #dac5a0;
}

.sliders-icon view:nth-child(2) {
	width: 24rpx;
	align-self: flex-end;
}

.sliders-icon view:nth-child(3) {
	width: 28rpx;
}

.chart-error {
	margin-top: 28rpx;
	padding: 48rpx 34rpx 44rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	text-align: center;
}

.chart-error-icon {
	font-size: 52rpx;
	line-height: 1;
	color: #d9bd87;
}

.chart-error-title {
	margin-top: 18rpx;
	font-size: 28rpx;
	line-height: 1.6;
	color: #f0dcb5;
}

.chart-error-desc {
	margin-top: 12rpx;
	font-size: 23rpx;
	line-height: 1.8;
	color: #a99bc3;
}

.chart-error-btn {
	margin-top: 24rpx;
	padding: 15rpx 30rpx;
	border-radius: 999rpx;
	background: linear-gradient(135deg, #ead1a0, #c4a36b);
	font-size: 24rpx;
	font-weight: 600;
	color: #261b2e;
	line-height: 1.4;
}

.date-bar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	height: 84rpx;
	margin-top: 18rpx;
	padding: 0 4rpx;
	border-radius: 999rpx;
	border: 1rpx solid rgba(229, 204, 162, 0.16);
	background: rgba(255, 255, 255, 0.052);
	box-sizing: border-box;
}

.date-arrow {
	width: 64rpx;
	height: 64rpx;
	flex-shrink: 0;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 45rpx;
	font-weight: 300;
	color: #c9bbdb;
	line-height: 1;
}

.date-main {
	flex: 1;
	min-width: 0;
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 16rpx;
}

.date-main > picker {
	display: block;
}

.date-part {
	display: block;
	padding: 15rpx 0;
	font-size: 27rpx;
	letter-spacing: 1rpx;
	line-height: 1.4;
	color: #eee0c9;
}

.date-unit {
	width: 48rpx;
	height: 48rpx;
	flex-shrink: 0;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 23rpx;
	font-weight: 600;
	line-height: 1;
	color: #0c2230;
	background: #39cfdd;
}

.relocation-bar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	min-height: 82rpx;
	margin-top: 18rpx;
	padding: 0 24rpx;
	border-radius: 24rpx;
	border: 1rpx solid rgba(226, 202, 159, 0.16);
	background: rgba(255, 255, 255, 0.045);
	box-sizing: border-box;
}

.relocation-caption {
	font-size: 22rpx;
	letter-spacing: 1rpx;
	color: #9f92bb;
}

.relocation-picker {
	display: flex;
	align-items: center;
	padding: 15rpx 0;
}

.relocation-city {
	font-size: 26rpx;
	color: #ecdab9;
}

.relocation-arrow {
	margin-left: 10rpx;
	font-size: 25rpx;
	line-height: 1;
	color: #ae9bc8;
}

.partner-bar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	min-height: 82rpx;
	margin-top: 18rpx;
	padding: 0 20rpx 0 24rpx;
	border-radius: 24rpx;
	border: 1rpx solid rgba(226, 202, 159, 0.16);
	background: rgba(255, 255, 255, 0.045);
	box-sizing: border-box;
}

.partner-info {
	display: flex;
	align-items: center;
	min-width: 0;
}

.partner-caption {
	margin-right: 16rpx;
	font-size: 22rpx;
	color: #9f92bb;
	letter-spacing: 1rpx;
}

.partner-picker {
	display: flex;
	align-items: center;
	padding: 15rpx 0;
}

.partner-name {
	font-size: 25rpx;
	color: #ecdab9;
}

.partner-arrow {
	margin-left: 8rpx;
	font-size: 24rpx;
	color: #ae9bc8;
}

.partner-add {
	flex-shrink: 0;
	margin-left: 12rpx;
	padding: 10rpx 16rpx;
	border-radius: 999rpx;
	border: 1rpx solid rgba(228, 202, 158, 0.22);
	font-size: 21rpx;
	line-height: 1.4;
	color: #d9c399;
}

.wheel-actions-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	min-height: 70rpx;
	margin-top: 2rpx;
	padding: 0 3rpx;
}

.reading-quick-link {
	padding: 12rpx 22rpx;
	border-radius: 999rpx;
	border: 1rpx solid rgba(226, 202, 159, 0.18);
	background: rgba(255, 255, 255, 0.037);
	font-size: 22rpx;
	line-height: 1.4;
	color: #d7c29d;
}

.variant-date-caption {
	flex: 1;
	min-width: 0;
	padding-right: 14rpx;
	font-size: 20rpx;
	line-height: 1.5;
	color: #8a7fa6;
}

.param-btn {
	margin-left: auto;
	display: flex;
	align-items: center;
	padding: 11rpx 18rpx;
	border-radius: 999rpx;
	border: 1rpx solid rgba(226, 202, 159, 0.2);
	background: rgba(255, 255, 255, 0.042);
	font-size: 24rpx;
	line-height: 1.4;
	color: #dcc7a0;
}

.param-grid-icon {
	width: 31rpx;
	height: 31rpx;
	margin-left: 12rpx;
	display: flex;
	flex-wrap: wrap;
	align-content: space-between;
	justify-content: space-between;
}

.param-grid-icon view {
	width: 8rpx;
	height: 8rpx;
	border-radius: 2rpx;
	background: #d2b98c;
	opacity: 0.8;
}

.synastry-people {
	display: flex;
	margin-top: 14rpx;
}

.synastry-person {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
	padding: 18rpx 20rpx;
	margin-right: 12rpx;
}

.synastry-person:last-child {
	margin-right: 0;
}

.synastry-person-name {
	font-size: 24rpx;
	font-weight: 600;
	color: #ecd9b8;
	line-height: 1.4;
}

.synastry-person-line {
	margin-top: 7rpx;
	font-size: 20rpx;
	line-height: 1.5;
	color: #a99bc4;
	white-space: nowrap;
}

.reading-mode-tabs {
	display: flex;
	align-items: center;
	margin-top: 20rpx;
	border-bottom: 1rpx solid rgba(226, 204, 160, 0.1);
}

.reading-mode-tab {
	position: relative;
	display: flex;
	align-items: center;
	margin-right: 38rpx;
	padding: 17rpx 4rpx 22rpx;
	font-size: 27rpx;
	line-height: 1.35;
	color: #9387ac;
}

.reading-mode-tab.active {
	color: #f0dbb7;
	font-weight: 600;
}

.reading-mode-tab.active::after {
	content: '';
	position: absolute;
	left: 50%;
	bottom: -2rpx;
	width: 32rpx;
	height: 5rpx;
	border-radius: 999rpx;
	background: #44d3e1;
	box-shadow: 0 0 12rpx rgba(62, 210, 227, 0.5);
	transform: translateX(-50%);
}

.reading-mode-spark {
	margin-right: 7rpx;
	font-size: 27rpx;
	line-height: 1;
	color: #5bd8e3;
}

.ai-reading-panel {
	margin-top: 18rpx;
	padding: 28rpx 25rpx 26rpx;
}

.ai-reading-head {
	display: flex;
	align-items: center;
}

.ai-reading-orb {
	flex-shrink: 0;
	width: 58rpx;
	height: 58rpx;
	margin-right: 14rpx;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 32rpx;
	line-height: 1;
	color: #5ddde8;
	background: linear-gradient(135deg, rgba(56, 205, 222, 0.23), rgba(124, 94, 224, 0.3));
}

.ai-reading-title-wrap {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
}

.ai-reading-title {
	font-size: 28rpx;
	font-weight: 600;
	line-height: 1.4;
	color: #eed9b3;
}

.ai-reading-sub {
	margin-top: 5rpx;
	font-size: 20rpx;
	line-height: 1.5;
	color: #9c8fba;
}

.ai-loading {
	display: flex;
	align-items: center;
	padding: 32rpx 0 12rpx;
	font-size: 24rpx;
	line-height: 1.6;
	color: #c8bcdb;
}

.ai-loading-dot {
	width: 18rpx;
	height: 18rpx;
	margin-right: 14rpx;
	border-radius: 50%;
	background: #54d9e7;
	box-shadow: 0 0 16rpx #54d9e7;
}

.ai-section-tabs {
	display: flex;
	flex-wrap: wrap;
	margin-top: 22rpx;
	padding-bottom: 15rpx;
	border-bottom: 1rpx solid rgba(228, 204, 162, 0.11);
}

.ai-section-tab {
	margin-right: 11rpx;
	margin-bottom: 9rpx;
	padding: 10rpx 25rpx;
	border-radius: 999rpx;
	border: 1rpx solid rgba(255, 255, 255, 0.05);
	background: rgba(255, 255, 255, 0.045);
	font-size: 24rpx;
	line-height: 1.4;
	color: #a596ba;
}

.ai-section-tab.active {
	border-color: rgba(225, 198, 151, 0.3);
	background: rgba(220, 187, 125, 0.16);
	font-weight: 600;
	color: #f1d4a5;
}

.ai-result-text {
	display: block;
	margin-top: 22rpx;
	font-size: 24rpx;
	line-height: 1.9;
	color: #c6b9d7;
	white-space: pre-wrap;
}

.ai-again-btn {
	display: inline-flex;
	margin-top: 20rpx;
	padding: 12rpx 22rpx;
	border-radius: 999rpx;
	border: 1rpx solid rgba(228, 202, 158, 0.25);
	font-size: 22rpx;
	color: #d3bd93;
}

.ai-error-text {
	margin-top: 18rpx;
	font-size: 23rpx;
	line-height: 1.7;
	color: #ffb19b;
}

.ai-reading-note {
	display: block;
	margin-top: 20rpx;
	font-size: 21rpx;
	line-height: 1.75;
	color: #9488ad;
}

.ai-generate-btn {
	height: 82rpx;
	margin-top: 22rpx;
	border-radius: 999rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 26rpx;
	font-weight: 600;
	letter-spacing: 1rpx;
	color: #251a2f;
	background: linear-gradient(135deg, #e8d3aa 0%, #bfa06a 100%);
}

.ai-generate-btn text + text {
	margin-left: 12rpx;
}

.signals-block {
	margin-top: 4rpx;
}

.signal-item {
	display: flex;
	margin-bottom: 12rpx;
	padding: 22rpx 24rpx;
}

.signal-index {
	flex-shrink: 0;
	width: 49rpx;
	padding-top: 2rpx;
	font-size: 20rpx;
	letter-spacing: 1rpx;
	line-height: 1.6;
	color: #58d5e3;
}

.signal-body {
	flex: 1;
	min-width: 0;
}

.signal-title {
	display: block;
	font-size: 25rpx;
	font-weight: 600;
	line-height: 1.5;
	color: #ecd8b5;
}

.signal-text {
	display: block;
	margin-top: 8rpx;
	font-size: 23rpx;
	line-height: 1.8;
	color: #b9aed0;
}

.relocation-note {
	margin-top: 28rpx;
	padding: 28rpx 26rpx;
}

.relocation-note-kicker {
	display: block;
	font-size: 17rpx;
	letter-spacing: 3rpx;
	color: #9d8fc2;
	line-height: 1.5;
}

.relocation-note-title {
	display: block;
	margin-top: 10rpx;
	font-family: 'Songti SC', 'STSong', 'Noto Serif SC', serif;
	font-size: 29rpx;
	line-height: 1.5;
	color: #efdcb8;
}

.relocation-note-text {
	display: block;
	margin-top: 10rpx;
	font-size: 23rpx;
	line-height: 1.8;
	color: #b6a9cb;
}

/* ---------------- 设置抽屉 ---------------- */

.sheet-panel.sheet-settings {
	height: 94vh;
}

.sheet-panel.sheet-chartTypes {
	height: 78vh;
}

.settings-topline {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 0 2rpx 14rpx;
}

.settings-top-note {
	font-size: 20rpx;
	line-height: 1.5;
	color: #8f84aa;
}

.settings-reset {
	padding: 8rpx 2rpx 8rpx 20rpx;
	font-size: 23rpx;
	color: #dac39b;
}

.settings-block {
	margin-bottom: 26rpx;
}

.settings-section-title {
	display: block;
	margin-bottom: 9rpx;
	padding-left: 2rpx;
	font-size: 22rpx;
	font-weight: 600;
	letter-spacing: 2rpx;
	line-height: 1.5;
	color: #b5a2c8;
}

.settings-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	min-height: 81rpx;
	padding: 0 4rpx;
	box-sizing: border-box;
	border-bottom: 1rpx solid rgba(255, 255, 255, 0.065);
}

.settings-row:last-child {
	border-bottom: 0;
}

.settings-label {
	font-size: 26rpx;
	color: #e8dac4;
	line-height: 1.5;
}

.settings-value {
	font-size: 25rpx;
	color: #e3d5e8;
}

.settings-value-row {
	display: flex;
	align-items: center;
}

.settings-arrow {
	margin-left: 12rpx;
	font-size: 32rpx;
	line-height: 1;
	color: #8e82a9;
}

.settings-name {
	display: flex;
	align-items: center;
	min-width: 0;
}

.settings-glyph {
	display: inline-block;
	width: 64rpx;
	flex-shrink: 0;
	font-family: 'Rikalm Astro Glyphs', 'Noto Sans Symbols', 'Noto Sans Symbols 2', 'Segoe UI Symbol', 'Apple Symbols', 'DejaVu Sans', sans-serif;
	font-size: 30rpx;
	line-height: 1.1;
}

.settings-control {
	display: flex;
	align-items: center;
	flex-shrink: 0;
}

.settings-toggle {
	width: 78rpx;
	height: 44rpx;
	border-radius: 999rpx;
	background: rgba(255, 255, 255, 0.15);
	position: relative;
	box-sizing: border-box;
}

.settings-toggle.on {
	background: #39cfdd;
}

.settings-toggle-knob {
	position: absolute;
	left: 5rpx;
	top: 5rpx;
	width: 34rpx;
	height: 34rpx;
	border-radius: 50%;
	background: #f1ece8;
	box-sizing: border-box;
}

.settings-toggle.on .settings-toggle-knob {
	left: 39rpx;
}

.settings-number {
	min-width: 56rpx;
	margin-left: 17rpx;
	text-align: right;
	font-size: 22rpx;
	color: #cbbddd;
	line-height: 1.5;
}

.settings-all-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	height: 80rpx;
	padding: 0 4rpx;
	font-size: 24rpx;
	color: #a99bc2;
	line-height: 1.5;
}

.settings-chevron {
	display: inline-block;
	font-size: 27rpx;
	color: #9e90b8;
	line-height: 1;
}

.settings-chevron.open {
	transform: rotate(180deg);
}

.orb-input {
	width: 90rpx;
	height: 49rpx;
	margin-left: 13rpx;
	padding: 0 5rpx;
	box-sizing: border-box;
	border-radius: 12rpx;
	border: 1rpx solid rgba(226, 201, 160, 0.18);
	background: rgba(255, 255, 255, 0.045);
	text-align: center;
	font-size: 22rpx;
	color: #ecdab4;
}

.settings-aspect-row .settings-number {
	min-width: 34rpx;
	margin-left: 6rpx;
	text-align: left;
}

.chart-type-option {
	display: flex;
	align-items: center;
	margin-bottom: 12rpx;
	padding: 23rpx 21rpx;
	border-radius: 24rpx;
	border: 1rpx solid rgba(226, 202, 159, 0.11);
	background: rgba(255, 255, 255, 0.037);
}

.chart-type-option.active {
	border-color: rgba(232, 202, 148, 0.4);
	background: linear-gradient(120deg, rgba(214, 179, 110, 0.15), rgba(118, 92, 196, 0.14));
}

.chart-type-option-main {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
}

.chart-type-option-name {
	font-size: 27rpx;
	font-weight: 600;
	color: #eddab9;
	line-height: 1.4;
}

.chart-type-option-desc {
	margin-top: 6rpx;
	font-size: 21rpx;
	line-height: 1.65;
	color: #9f92b9;
}

.chart-type-option-check {
	flex-shrink: 0;
	margin-left: 16rpx;
	font-size: 30rpx;
	color: #4ad4e1;
}

@media (max-width: 360px) {
	.chart-tab {
		padding-left: 15rpx;
		padding-right: 15rpx;
		font-size: 24rpx;
	}

	.chart-tab-pin {
		padding-left: 4rpx;
		padding-right: 4rpx;
	}

	.chart-toolbar-title {
		margin-right: 10rpx;
	}

	.date-part {
		font-size: 25rpx;
	}
}

.reading-mode-badge {
	margin-left: 8rpx;
	padding: 2rpx 8rpx;
	border-radius: 6rpx;
	font-size: 16rpx;
	font-weight: 700;
	letter-spacing: 1rpx;
	line-height: 1.4;
	color: #0d2630;
	background: #57d9e4;
}

.ai-meta-row {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	justify-content: space-between;
	margin-top: 18rpx;
	padding-top: 14rpx;
	border-top: 1rpx solid rgba(255, 255, 255, 0.07);
}

.ai-meta-main {
	flex: 1;
	min-width: 0;
	padding-right: 14rpx;
	font-size: 19rpx;
	line-height: 1.65;
	color: #8f82aa;
}

.ai-meta-cost {
	flex-shrink: 0;
	font-size: 21rpx;
	line-height: 1.5;
	color: #ccbde3;
}

/* ---------------- 测测式基础解读：结构化卡片 ---------------- */

.structured-reader {
	margin-top: 17rpx;
}

.structured-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 2rpx 2rpx 0;
}

.structured-head-left {
	display: flex;
	align-items: center;
	min-width: 0;
}

.structured-head-icon {
	flex-shrink: 0;
	width: 52rpx;
	height: 52rpx;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 26rpx;
	line-height: 1;
	color: #f2dbab;
	background: linear-gradient(135deg, rgba(130, 103, 221, 0.6), rgba(32, 182, 194, 0.42));
}

.structured-head-title {
	margin-left: 15rpx;
	font-family: 'Songti SC', 'STSong', 'Noto Serif SC', serif;
	font-size: 34rpx;
	font-weight: 700;
	letter-spacing: 1rpx;
	line-height: 1.45;
	color: #f3e3c4;
}

.structured-more-btn {
	flex-shrink: 0;
	margin-left: 14rpx;
	padding: 9rpx 22rpx;
	border-radius: 999rpx;
	border: 1rpx solid rgba(92, 210, 224, 0.55);
	font-size: 22rpx;
	line-height: 1.4;
	color: #68d6e1;
}

.structured-disclaimer {
	display: block;
	margin-top: 13rpx;
	padding: 0 3rpx 4rpx;
	font-size: 20rpx;
	line-height: 1.8;
	color: #8b7fa8;
}

.basic-loading-card {
	margin-top: 17rpx;
	padding: 15rpx 24rpx;
}

.basic-loading-card .ai-loading {
	padding: 10rpx 0;
}

.basic-empty-card {
	margin-top: 18rpx;
	padding: 27rpx 25rpx 26rpx;
}

.reading-card {
	margin-top: 18rpx;
	padding: 27rpx 24rpx 0;
	overflow: hidden;
	box-sizing: border-box;
}

.reading-card-top {
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
}

.reading-card-title {
	flex: 1;
	min-width: 0;
	font-family: 'Songti SC', 'STSong', 'Noto Serif SC', serif;
	font-size: 35rpx;
	font-weight: 700;
	letter-spacing: 1rpx;
	line-height: 1.4;
	color: #f4e0b9;
}

.reading-card-tags {
	flex-shrink: 0;
	max-width: 55%;
	margin-left: 12rpx;
	display: flex;
	flex-wrap: wrap;
	justify-content: flex-end;
}

.reading-card-tag {
	margin-left: 7rpx;
	margin-bottom: 6rpx;
	padding: 5rpx 14rpx;
	border-radius: 999rpx;
	border: 1rpx solid rgba(100, 202, 189, 0.22);
	background: rgba(89, 191, 180, 0.12);
	font-size: 18rpx;
	line-height: 1.35;
	color: #87dcd1;
}

.reading-card-progress {
	height: 12rpx;
	margin-top: 16rpx;
	border-radius: 999rpx;
	background: rgba(255, 255, 255, 0.075);
	overflow: hidden;
}

.reading-card-progress-fill {
	height: 100%;
	min-width: 6rpx;
	border-radius: 999rpx;
	background: linear-gradient(90deg, #67e2e8 0%, #3bc4d4 100%);
}

.reading-card-meta {
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	margin-top: 14rpx;
}

.reading-card-trigger {
	flex: 1;
	min-width: 0;
	font-size: 23rpx;
	line-height: 1.55;
	color: #cfc1db;
}

.reading-card-time {
	flex-shrink: 0;
	max-width: 56%;
	margin-left: 16rpx;
	text-align: right;
	font-size: 20rpx;
	line-height: 1.55;
	color: #7ed5df;
}

.reading-card-body {
	margin-top: 17rpx;
	padding-top: 16rpx;
	border-top: 1rpx solid rgba(255, 255, 255, 0.065);
}

.reading-card-text {
	display: inline;
	font-size: 24rpx;
	line-height: 1.9;
	color: #bfb3d4;
	white-space: pre-wrap;
}

.reading-card-more,
.basic-card-more {
	display: inline;
	margin-left: 7rpx;
	font-size: 23rpx;
	color: #6bd8e4;
}

.reading-card-community {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-top: 17rpx;
	padding: 17rpx 0 19rpx;
	border-top: 1rpx solid rgba(255, 255, 255, 0.065);
	font-size: 21rpx;
	line-height: 1.5;
	color: #a89cc0;
}

.reading-card-community-arrow {
	margin-left: 12rpx;
	font-size: 28rpx;
	line-height: 1;
	color: #79cfdb;
}

.element-card {
	margin-top: 17rpx;
	padding: 28rpx 25rpx 25rpx;
	box-sizing: border-box;
}

.element-card-title {
	display: block;
	font-family: 'Songti SC', 'STSong', 'Noto Serif SC', serif;
	font-size: 33rpx;
	font-weight: 700;
	letter-spacing: 1rpx;
	line-height: 1.55;
	color: #f4e2bd;
}

.element-chart-row {
	display: flex;
	align-items: center;
	margin-top: 22rpx;
}

.element-donut {
	position: relative;
	flex-shrink: 0;
	width: 228rpx;
	height: 228rpx;
	border-radius: 50%;
}

.element-donut-hole {
	position: absolute;
	left: 50%;
	top: 50%;
	width: 118rpx;
	height: 118rpx;
	border-radius: 50%;
	transform: translate(-50%, -50%);
	background: #161231;
	border: 1rpx solid rgba(255, 255, 255, 0.12);
	box-shadow: inset 0 0 25rpx rgba(0, 0, 0, 0.25);
}

.element-legend {
	flex: 1;
	min-width: 0;
	margin-left: 24rpx;
	display: flex;
	flex-direction: column;
}

.element-legend-item {
	display: flex;
	align-items: center;
	margin-bottom: 15rpx;
	font-size: 22rpx;
	line-height: 1.4;
	color: #d8cae3;
}

.element-legend-item:last-child {
	margin-bottom: 0;
}

.element-dot {
	flex-shrink: 0;
	width: 16rpx;
	height: 16rpx;
	margin-right: 10rpx;
	border-radius: 50%;
}

.element-legend-main {
	flex: 1;
	min-width: 0;
}

.element-legend-type {
	flex-shrink: 0;
	margin-left: 12rpx;
	font-size: 19rpx;
	color: #9387ad;
}

.element-divider {
	height: 1rpx;
	margin-top: 23rpx;
	margin-bottom: 17rpx;
	background: rgba(255, 255, 255, 0.065);
}

.element-summary-text {
	display: inline;
	font-size: 24rpx;
	line-height: 1.95;
	color: #c3b7d5;
	white-space: pre-wrap;
}

/* ---------------- 天象 · 今日星象 ---------------- */

.sky-events-block {
	margin-top: 6rpx;
}

.sky-events-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin: 28rpx 3rpx 10rpx;
}

.sky-events-heading {
	display: flex;
	align-items: center;
	min-width: 0;
}

.sky-events-icon {
	flex-shrink: 0;
	width: 48rpx;
	height: 48rpx;
	margin-right: 13rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 16rpx;
	border: 1rpx solid rgba(109, 216, 239, 0.28);
	background: rgba(93, 202, 230, 0.1);
	font-size: 23rpx;
	color: #7ddaed;
	line-height: 1;
}

.sky-events-title {
	font-family: 'Songti SC', 'STSong', 'Noto Serif SC', serif;
	font-size: 35rpx;
	font-weight: 600;
	letter-spacing: 2rpx;
	color: #f2e4c9;
	line-height: 1.4;
}

.sky-events-count {
	flex-shrink: 0;
	padding: 7rpx 16rpx;
	border-radius: 999rpx;
	border: 1rpx solid rgba(221, 191, 132, 0.23);
	background: rgba(212, 178, 112, 0.08);
	font-size: 20rpx;
	color: #cdb78f;
	line-height: 1.4;
}

.sky-events-sub {
	display: block;
	margin: 0 4rpx 16rpx;
	font-size: 21rpx;
	line-height: 1.55;
	color: #978baf;
}

.sky-events-card {
	padding: 5rpx 25rpx;
}

.sky-event-row {
	display: flex;
	align-items: center;
	min-height: 80rpx;
	padding: 14rpx 0;
	border-bottom: 1rpx solid rgba(255, 255, 255, 0.055);
	box-sizing: border-box;
}

.sky-event-row:last-child {
	border-bottom: 0;
}

.sky-event-time {
	flex-shrink: 0;
	width: 82rpx;
	font-size: 24rpx;
	font-variant-numeric: tabular-nums;
	letter-spacing: 1rpx;
	line-height: 1.4;
	color: #edddbe;
}

.sky-event-dot {
	flex-shrink: 0;
	width: 17rpx;
	height: 17rpx;
	margin-right: 20rpx;
	border-radius: 50%;
	background: #6bd9ef;
	box-shadow: 0 0 14rpx rgba(95, 212, 239, 0.42);
}

.sky-event-ingress .sky-event-dot {
	background: #f0c982;
	box-shadow: 0 0 14rpx rgba(235, 191, 109, 0.34);
}

.sky-event-vocStart .sky-event-dot,
.sky-event-vocEnd .sky-event-dot {
	background: #b8a6d9;
	box-shadow: 0 0 14rpx rgba(175, 157, 224, 0.34);
}

.sky-event-title {
	flex: 1;
	min-width: 0;
	font-size: 25rpx;
	line-height: 1.5;
	color: #d8cbe8;
}

.sky-event-vocStart .sky-event-title,
.sky-event-vocEnd .sky-event-title {
	color: #b8a8d2;
}

.sky-events-empty {
	padding: 38rpx 0;
	text-align: center;
	font-size: 22rpx;
	line-height: 1.7;
	color: #9d91b5;
}

.sky-events-more {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-top: 16rpx;
	padding: 22rpx 26rpx;
	border: 1rpx solid rgba(245, 193, 120, 0.28);
	border-radius: 22rpx;
	background: linear-gradient(120deg, rgba(245, 193, 120, 0.13), rgba(125, 91, 163, 0.12));
	font-size: 26rpx;
	line-height: 1.3;
	color: #f4d8aa;
	letter-spacing: 2rpx;
}

.sky-events-more-arrow {
	font-size: 34rpx;
	line-height: 1;
	color: #d8b985;
}

.sky-events-foot {
	display: block;
	margin: 15rpx 4rpx 0;
	font-size: 19rpx;
	line-height: 1.65;
	color: #7e7398;
}

/* ---------------- 合盘 · 双人档案选择 ---------------- */

.partner-picked-names {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	min-width: 0;
}

.partner-role {
	margin-left: 8rpx;
	padding: 3rpx 9rpx;
	border-radius: 8rpx;
	background: rgba(200, 170, 112, 0.12);
	font-size: 17rpx;
	line-height: 1.4;
	color: #c4ae85;
}

.partner-x {
	margin: 0 9rpx;
	font-size: 21rpx;
	color: #8d80ab;
}

.synastry-picker {
	position: fixed;
	left: 0;
	top: 0;
	right: 0;
	bottom: 0;
	z-index: 90;
	display: flex;
	flex-direction: column;
	padding: calc(env(safe-area-inset-top) + 22rpx) 30rpx 0;
	box-sizing: border-box;
	background:
		radial-gradient(circle at 15% 0%, rgba(103, 77, 192, 0.24), rgba(103, 77, 192, 0) 48%),
		linear-gradient(180deg, #161135 0%, #0e0b24 52%, #080616 100%);
	color: #f1e6d2;
	font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.synastry-picker-head {
	flex-shrink: 0;
	display: flex;
	align-items: center;
	padding: 6rpx 0 18rpx;
}

.synastry-picker-back {
	flex-shrink: 0;
	width: 66rpx;
	height: 66rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 50%;
	border: 1rpx solid rgba(228, 204, 162, 0.13);
	background: rgba(255, 255, 255, 0.055);
	font-size: 47rpx;
	font-weight: 200;
	line-height: 1;
	color: #e2d0b2;
}

.synastry-picker-title-wrap {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
	margin-left: 18rpx;
}

.synastry-picker-kicker {
	font-size: 16rpx;
	letter-spacing: 4rpx;
	line-height: 1.4;
	color: #8d80ad;
}

.synastry-picker-title {
	margin-top: 3rpx;
	font-family: 'Songti SC', 'STSong', 'Noto Serif SC', serif;
	font-size: 39rpx;
	font-weight: 600;
	letter-spacing: 1rpx;
	line-height: 1.4;
	color: #f3e4c8;
}

.synastry-picker-count {
	flex-shrink: 0;
	margin-left: 14rpx;
	padding: 8rpx 17rpx;
	border-radius: 999rpx;
	border: 1rpx solid rgba(110, 218, 239, 0.25);
	background: rgba(92, 203, 230, 0.09);
	font-size: 22rpx;
	line-height: 1.4;
	color: #8de1ef;
}

.synastry-picker-hint {
	flex-shrink: 0;
	padding: 18rpx 22rpx;
	margin-bottom: 15rpx;
	border-color: rgba(223, 195, 143, 0.17);
	background: rgba(255, 255, 255, 0.042);
}

.synastry-picker-hint-main {
	display: block;
	font-size: 24rpx;
	line-height: 1.65;
	color: #e2cfaf;
}

.synastry-picker-hint-sub {
	display: block;
	margin-top: 2rpx;
	font-size: 20rpx;
	line-height: 1.6;
	color: #9e90b6;
}

.synastry-picker-search {
	flex-shrink: 0;
	display: flex;
	align-items: center;
	height: 76rpx;
	margin-bottom: 15rpx;
	padding: 0 22rpx;
	border-radius: 23rpx;
	border: 1rpx solid rgba(228, 204, 162, 0.09);
	background: rgba(255, 255, 255, 0.047);
	box-sizing: border-box;
}

.synastry-picker-search-icon {
	margin-right: 12rpx;
	font-size: 34rpx;
	line-height: 1;
	color: #a898c4;
}

.synastry-picker-search-input {
	flex: 1;
	height: 70rpx;
	min-width: 0;
	padding: 0;
	font-size: 25rpx;
	line-height: 70rpx;
	color: #e7dac7;
	background: transparent;
}

.synastry-picker-search-placeholder {
	color: #8f82a9;
}

.synastry-picker-search-clear {
	flex-shrink: 0;
	padding: 10rpx 4rpx 10rpx 16rpx;
	font-size: 31rpx;
	line-height: 1;
	color: #a99bbb;
}

.synastry-picker-scroll {
	flex: 1;
	height: 0;
	min-height: 0;
	width: 100%;
}

.synastry-picker-empty {
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 80rpx 24rpx 40rpx;
	text-align: center;
}

.synastry-picker-empty-star {
	font-size: 58rpx;
	line-height: 1;
	color: #d7b982;
}

.synastry-picker-empty-title {
	margin-top: 24rpx;
	font-family: 'Songti SC', 'STSong', 'Noto Serif SC', serif;
	font-size: 32rpx;
	color: #f0dfc0;
}

.synastry-picker-empty-text {
	display: block;
	margin-top: 14rpx;
	font-size: 23rpx;
	line-height: 1.8;
	color: #b2a5c7;
}

.synastry-picker-add {
	display: flex;
	align-items: center;
	justify-content: center;
	height: 86rpx;
	margin: 8rpx 0 12rpx;
	border-radius: 24rpx;
	border: 1rpx dashed rgba(228, 200, 151, 0.34);
	background: rgba(212, 178, 112, 0.065);
	font-size: 25rpx;
	color: #dfc797;
	box-sizing: border-box;
}

.synastry-picker-empty .synastry-picker-add {
	align-self: stretch;
	margin-top: 30rpx;
}

.synastry-picker-noresult {
	padding: 52rpx 0 24rpx;
	text-align: center;
	font-size: 23rpx;
	color: #9f92b5;
}

.synastry-pick-row {
	display: flex;
	align-items: center;
	padding: 19rpx 18rpx;
	margin-bottom: 12rpx;
	border-radius: 24rpx;
	border: 1rpx solid rgba(226, 202, 162, 0.11);
	background: rgba(255, 255, 255, 0.038);
	box-sizing: border-box;
}

.synastry-pick-row.picked {
	border-color: rgba(103, 218, 239, 0.38);
	background: linear-gradient(120deg, rgba(74, 187, 214, 0.14), rgba(118, 92, 196, 0.13));
}

.synastry-pick-check {
	flex-shrink: 0;
	width: 43rpx;
	height: 43rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	margin-right: 15rpx;
	border-radius: 50%;
	border: 2rpx solid rgba(209, 191, 169, 0.32);
	box-sizing: border-box;
	font-size: 23rpx;
	font-weight: 700;
	line-height: 1;
	color: #182430;
}

.synastry-pick-row.picked .synastry-pick-check {
	border-color: #64d8ed;
	background: #64d8ed;
}

.synastry-pick-avatar {
	flex-shrink: 0;
	width: 70rpx;
	height: 70rpx;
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

.synastry-pick-main {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
	margin-left: 17rpx;
}

.synastry-pick-name-line {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
}

.synastry-pick-name {
	max-width: 100%;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	font-size: 27rpx;
	font-weight: 600;
	line-height: 1.4;
	color: #eedcc0;
}

.synastry-pick-role {
	margin-left: 10rpx;
	padding: 3rpx 10rpx;
	border-radius: 999rpx;
	border: 1rpx solid rgba(105, 216, 238, 0.24);
	background: rgba(103, 214, 238, 0.1);
	font-size: 18rpx;
	line-height: 1.45;
	color: #a9e7f1;
}

.synastry-pick-meta {
	margin-top: 4rpx;
	font-size: 20rpx;
	line-height: 1.5;
	color: #9b8eb8;
}

.synastry-picker-bottom-space {
	height: 18rpx;
}

.synastry-picker-foot {
	flex-shrink: 0;
	padding: 14rpx 0 calc(env(safe-area-inset-bottom) + 18rpx);
	border-top: 1rpx solid rgba(228, 204, 162, 0.1);
}

.synastry-picker-selected {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 11rpx;
	padding: 0 4rpx;
}

.synastry-picker-selected-main {
	flex-shrink: 0;
	font-size: 22rpx;
	line-height: 1.5;
	color: #a699bd;
}

.synastry-picker-selected-names {
	flex: 1;
	min-width: 0;
	margin-left: 16rpx;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	text-align: right;
	font-size: 22rpx;
	line-height: 1.5;
	color: #e3c999;
}

.synastry-picker-confirm {
	display: flex;
	align-items: center;
	justify-content: center;
	height: 94rpx;
	border-radius: 999rpx;
	background: linear-gradient(90deg, #f0d9a8, #d7b77e);
	box-shadow: 0 16rpx 40rpx rgba(211, 174, 103, 0.19);
	font-size: 30rpx;
	font-weight: 600;
	letter-spacing: 3rpx;
	color: #221a12;
}

.synastry-picker-confirm.disabled {
	background: rgba(255, 255, 255, 0.075);
	box-shadow: none;
	color: #837896;
}

/* ---------------- 测测式星盘参数页 ---------------- */

.sheet-panel.sheet-params {
	height: 94vh;
}

.param-card {
	margin-bottom: 22rpx;
	padding: 27rpx 22rpx 6rpx;
}

.param-card-head {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	padding: 0 3rpx 15rpx;
}

.param-card-title {
	font-family: 'Songti SC', 'STSong', 'Noto Serif SC', serif;
	font-size: 34rpx;
	font-weight: 600;
	letter-spacing: 1rpx;
	line-height: 1.4;
	color: #f2e0c1;
}

.param-card-count {
	flex-shrink: 0;
	margin-left: 16rpx;
	font-size: 20rpx;
	line-height: 1.4;
	color: #9b8db5;
}

.param-grid-row {
	display: grid;
	align-items: center;
	column-gap: 6rpx;
	min-height: 68rpx;
	padding: 10rpx 2rpx;
	border-bottom: 1rpx solid rgba(255, 255, 255, 0.052);
	box-sizing: border-box;
	color: #d9cce6;
}

.param-grid-row:last-child {
	border-bottom: 0;
}

.param-grid-head {
	min-height: 56rpx;
	padding-top: 4rpx;
	padding-bottom: 9rpx;
	font-size: 19rpx;
	line-height: 1.4;
	color: #8e80a7;
	white-space: nowrap;
}

.param-grid-main {
	grid-template-columns: 142rpx minmax(0, 1fr) 82rpx 80rpx;
}

.param-grid-house {
	grid-template-columns: 48rpx minmax(0, 1.32fr) minmax(0, 1fr) minmax(0, 1.2fr);
}

.param-cell {
	display: flex;
	align-items: center;
	min-width: 0;
}

.param-center {
	justify-content: center;
	text-align: center;
	white-space: nowrap;
}

.param-main-name {
	min-width: 0;
}

.param-glyph {
	display: inline-block;
	flex-shrink: 0;
	width: 36rpx;
	font-family: 'Rikalm Astro Glyphs', 'Noto Sans Symbols 2', 'Segoe UI Symbol', 'Apple Symbols', 'DejaVu Sans', sans-serif;
	font-size: 31rpx;
	line-height: 1;
	text-align: center;
}

.param-glyph-axis {
	font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
	width: 46rpx;
	font-size: 20rpx;
	font-weight: 700;
}

.param-glyph-point {
	font-size: 29rpx;
}

.param-name-text {
	margin-left: 5rpx;
	font-size: 24rpx;
	line-height: 1.45;
	color: #ecdcc6;
	white-space: nowrap;
}

.param-sign-glyph {
	flex-shrink: 0;
	font-family: 'Rikalm Astro Glyphs', 'Noto Sans Symbols 2', 'Segoe UI Symbol', 'Apple Symbols', 'DejaVu Sans', sans-serif;
	font-size: 27rpx;
	line-height: 1;
}

.param-position-text {
	margin-left: 5rpx;
	min-width: 0;
	font-size: 22rpx;
	line-height: 1.45;
	color: #cfc1e0;
	white-space: nowrap;
}

.param-retro {
	font-size: 19rpx;
	line-height: 1.4;
	color: #9184aa;
}

.param-retro.on {
	padding: 3rpx 6rpx;
	border-radius: 8rpx;
	background: rgba(228, 119, 143, 0.13);
	color: #f2a2b0;
}

.param-house-id {
	font-size: 22rpx;
	line-height: 1.4;
	color: #e2d1b9;
	white-space: nowrap;
}

.param-ruler-glyph {
	flex-shrink: 0;
	width: 32rpx;
	font-family: 'Rikalm Astro Glyphs', 'Noto Sans Symbols 2', 'Segoe UI Symbol', 'Apple Symbols', 'DejaVu Sans', sans-serif;
	font-size: 28rpx;
	line-height: 1;
}

.param-ruler-text {
	font-size: 21rpx;
	line-height: 1.45;
	color: #cdbede;
	white-space: nowrap;
}

.sheet-body.param-transit-mode {
	display: flex;
	flex-direction: column;
}

.param-transit-mode .param-context {
	order: 0;
}

.param-transit-mode .param-card-aspects {
	order: 1;
}

.param-transit-mode .param-card-planets {
	order: 2;
}

.param-transit-mode .param-card-points {
	order: 3;
}

.param-transit-mode .param-card-houses {
	order: 4;
}

.param-transit-mode .sheet-footnote {
	order: 5;
}

.param-transit-mode .param-snapshot-status {
	order: 6;
}

.param-snapshot-status {
	margin: 8rpx 6rpx 0;
	font-size: 18rpx;
	line-height: 1.6;
	color: #8f82a8;
}

.param-snapshot-ok {
	color: #8fbda6;
}

.param-snapshot-retry {
	color: #e2a3ad;
}

.param-transit-aspect-matrix {
	padding: 2rpx 0 10rpx;
}

.param-transit-aspect-row {
	display: grid;
	grid-template-columns: 39rpx repeat(12, minmax(0, 1fr));
	column-gap: 3rpx;
	align-items: center;
	width: 100%;
}

.param-transit-axis-label {
	display: flex;
	align-items: center;
	justify-content: center;
	height: 48rpx;
	font-size: 18rpx;
	line-height: 1;
	color: #a99bbd;
	white-space: nowrap;
}

.param-transit-row-label {
	color: #c5b6d4;
}

.param-transit-column-row {
	margin-top: 2rpx;
}

.param-transit-aspect-row .param-aspect-cell {
	height: 48rpx;
	margin-bottom: 3rpx;
	border-radius: 7rpx;
	font-size: 19rpx;
}

.param-transit-aspect-row .param-aspect-text {
	font-size: 19rpx;
}

.param-aspect-matrix {
	padding: 2rpx 0 10rpx;
}

.param-aspect-row {
	display: grid;
	grid-template-columns: repeat(12, minmax(0, 1fr));
	column-gap: 3rpx;
	width: 100%;
}

.param-aspect-cell {
	display: flex;
	align-items: center;
	justify-content: center;
	height: 51rpx;
	margin-bottom: 3rpx;
	border-radius: 8rpx;
	background: rgba(255, 255, 255, 0.048);
	box-sizing: border-box;
	font-size: 21rpx;
	line-height: 1;
}

.param-aspect-cell.is-self {
	background: rgba(255, 255, 255, 0.095);
	color: #dbcce3;
	font-size: 21rpx;
	font-weight: 500;
}

.param-aspect-cell.has-aspect {
	font-weight: 600;
}

.param-aspect-text {
	line-height: 1;
	white-space: nowrap;
}

.param-aspect-legend {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	padding: 17rpx 0 15rpx;
	border-top: 1rpx solid rgba(255, 255, 255, 0.052);
}

.param-aspect-legend-item {
	display: flex;
	align-items: center;
	margin-right: 19rpx;
	margin-bottom: 5rpx;
}

.param-aspect-legend-item:last-child {
	margin-right: 0;
}

.param-aspect-legend-dot {
	width: 12rpx;
	height: 12rpx;
	margin-right: 6rpx;
	border-radius: 50%;
}

.param-aspect-legend-text {
	font-size: 18rpx;
	line-height: 1.4;
	color: #9d90b3;
	white-space: nowrap;
}

.personality-sync-error {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-top: 17rpx;
	padding: 17rpx 22rpx;
	border-radius: 20rpx;
	border: 1rpx solid rgba(232, 139, 154, 0.22);
	background: rgba(217, 109, 130, 0.1);
	font-size: 21rpx;
	line-height: 1.6;
	color: #e2a3ad;
}

.personality-sync-retry {
	flex-shrink: 0;
	margin-left: 16rpx;
	color: #f0d2a1;
	text-decoration: underline;
}

/* ---------------- 本命盘参数 · 现代 / 古典 / 解读列表 ---------------- */

.natal-param-tabs {
	display: flex;
	align-items: center;
	margin: 0 0 22rpx;
	border-bottom: 1rpx solid rgba(211, 193, 222, 0.15);
}

.natal-param-tab {
	position: relative;
	flex: 1;
	padding: 12rpx 0 21rpx;
	text-align: center;
	font-size: 27rpx;
	line-height: 1.3;
	color: #9d8fba;
}

.natal-param-tab.active {
	font-weight: 600;
	color: #f4e4c7;
}

.natal-param-tab.active::after {
	content: '';
	position: absolute;
	left: 24%;
	right: 24%;
	bottom: -1rpx;
	height: 5rpx;
	border-radius: 999rpx;
	background: #72d0cc;
	box-shadow: 0 0 16rpx rgba(114, 208, 204, 0.45);
}

.natal-reading-tabs {
	display: flex;
	align-items: center;
	gap: 8rpx;
	margin: 4rpx 0 20rpx;
	padding: 8rpx;
	border-radius: 22rpx;
	background: rgba(255, 255, 255, 0.045);
}

.natal-reading-tab {
	flex: 1;
	padding: 14rpx 0;
	text-align: center;
	border-radius: 16rpx;
	font-size: 25rpx;
	line-height: 1.3;
	color: #a99bbb;
}

.natal-reading-tab.active {
	font-weight: 600;
	color: #f0d6a6;
	background: rgba(222, 187, 118, 0.16);
}

.natal-reading-state {
	display: flex;
	flex-direction: column;
	align-items: center;
	margin: 14rpx 0;
	padding: 68rpx 34rpx;
	border-radius: 28rpx;
	text-align: center;
	font-size: 25rpx;
	line-height: 1.7;
	color: #b8abc9;
}

.natal-reading-spinner {
	width: 43rpx;
	height: 43rpx;
	margin-bottom: 21rpx;
	box-sizing: border-box;
	border-radius: 50%;
	border: 3rpx solid rgba(232, 206, 163, 0.2);
	border-top-color: #e4c385;
	animation: natal-reading-spin 1s linear infinite;
}

@keyframes natal-reading-spin {
	to { transform: rotate(360deg); }
}

.natal-reading-state-title {
	font-size: 28rpx;
	font-weight: 600;
	color: #eadbc0;
}

.natal-reading-state-sub {
	display: block;
	margin-top: 8rpx;
	font-size: 21rpx;
	line-height: 1.65;
	color: #9587ad;
}

.natal-reading-error-text {
	color: #e5b3a7;
}

.natal-reading-retry {
	margin-top: 22rpx;
	padding: 9rpx 32rpx;
	border-radius: 999rpx;
	border: 1rpx solid rgba(235, 195, 130, 0.38);
	font-size: 24rpx;
	color: #efd3a6;
}

.natal-reading-list {
	display: flex;
	flex-direction: column;
	gap: 17rpx;
}

.natal-reading-card {
	padding: 25rpx 25rpx 0;
	border-radius: 26rpx;
	background: linear-gradient(160deg, rgba(39, 29, 66, 0.92), rgba(16, 12, 34, 0.94));
}

.natal-reading-card-head {
	display: flex;
	align-items: center;
	gap: 13rpx;
}

.natal-reading-glyphs {
	display: flex;
	flex-shrink: 0;
	align-items: center;
	gap: 5rpx;
}

.natal-reading-glyph {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 43rpx;
	height: 43rpx;
	border-radius: 50%;
	background: rgba(255, 255, 255, 0.075);
	font-size: 25rpx;
	line-height: 1;
}

.natal-reading-title {
	flex: 1;
	min-width: 0;
	font-size: 30rpx;
	font-weight: 600;
	line-height: 1.45;
	color: #eed9b2;
}

.natal-reading-guide {
	display: block;
	margin-top: 12rpx;
	font-size: 21rpx;
	line-height: 1.7;
	color: #8e82a7;
}

.natal-reading-body {
	margin-top: 16rpx;
	font-size: 26rpx;
	line-height: 1.85;
	color: #d0c2de;
}

.natal-reading-text {
	color: #d0c2de;
}

.natal-reading-more {
	margin-left: 12rpx;
	font-size: 23rpx;
	color: #76c6c5;
}

.natal-reading-community {
	display: flex;
	align-items: center;
	gap: 9rpx;
	margin-top: 19rpx;
	padding: 17rpx 0 20rpx;
	border-top: 1rpx solid rgba(213, 194, 224, 0.14);
}

.natal-reading-flame {
	font-size: 25rpx;
	line-height: 1.2;
}

.natal-reading-community-text {
	flex: 1;
	font-size: 23rpx;
	line-height: 1.4;
	color: #e0c398;
}

.natal-reading-arrow {
	font-size: 33rpx;
	line-height: 1;
	color: #9e8fb6;
}

.natal-reading-bottom-space {
	height: 18rpx;
}

.transit-all-cards-link {
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 8rpx;
	padding: 18rpx 0 7rpx;
	font-size: 22rpx;
	line-height: 1.4;
	color: #b5a4cf;
}

.transit-all-cards-arrow {
	font-size: 26rpx;
	line-height: 1;
	color: #9285b0;
}

/* ================= 新设计：浅色粉白主题（保留原布局/功能） ================= */

.astro-page {
	color: #262431;
	background-color: #f7f6fa;
	background-image: linear-gradient(180deg, #fbfafc 0%, #f7f5f9 52%, #f5f3f7 100%);
}

.sky {
	display: none;
}

.topbar {
	padding: calc(var(--status-bar-height, 0px) + 22rpx) 22rpx 8rpx;
}

.topbar-side {
	width: 92rpx;
}

.topbar-side-right {
	width: 102rpx;
}

.nav-btn {
	width: 62rpx;
	color: #24222d;
}

.nav-chevron {
	margin-top: -5rpx;
	font-size: 56rpx;
	font-weight: 300;
}

.topbar-center {
	align-items: flex-start;
	text-align: left;
}

.topbar-profile-line {
	display: flex;
	align-items: center;
	gap: 10rpx;
	padding: 6rpx 0;
}

.topbar-title {
	margin-top: 0;
	font-family: inherit;
	font-size: 35rpx;
	font-weight: 600;
	letter-spacing: 0;
	line-height: 1.25;
	color: #22202b;
}

.topbar-profile-caret {
	margin-top: -5rpx;
	font-size: 30rpx;
	font-weight: 600;
	line-height: 1;
	color: #2d2a37;
}

.topbar-pill {
	padding: 10rpx 4rpx;
	border: 0;
	border-radius: 0;
	background: transparent;
	font-size: 21rpx;
	letter-spacing: 0;
	line-height: 1.2;
	color: #6f6b79;
}

.profile-head {
	display: none;
}

.content-inner {
	padding: 2rpx 22rpx 0;
}

.chart-tabs-shell {
	height: 73rpx;
	margin-top: 4rpx;
	border-bottom: 1rpx solid #ebe7f0;
}

.chart-tab-pin-line {
	height: 24rpx;
	margin: 0 4rpx 0 14rpx;
	background: #e2ddea;
}

.chart-tabs-scroll,
.chart-tabs-row,
.chart-tab {
	height: 73rpx;
}

.chart-tab {
	padding: 0 17rpx;
	font-size: 27rpx;
	line-height: 1.4;
	color: #797483;
}

.chart-tab.active {
	font-weight: 600;
	color: #22202a;
}

.chart-tab.active::after {
	bottom: 0;
	width: 26rpx;
	height: 5rpx;
	background: #f383b1;
	box-shadow: none;
}

.chart-tabs-more {
	width: 45rpx;
	color: #8e8998;
}

.chart-head {
	align-items: center;
	padding: 18rpx 3rpx 0;
}

.chart-title {
	font-size: 30rpx;
	font-weight: 500;
	letter-spacing: 0;
	line-height: 1.4;
	color: #33303c;
}

.help-dot {
	width: 32rpx;
	height: 32rpx;
	margin-left: 9rpx;
	border: 1rpx solid #c9c4d3;
	font-size: 20rpx;
	color: #a29daa;
}

.chart-subtitle {
	display: none;
}

.chart-head-right {
	display: flex;
	align-items: center;
	gap: 8rpx;
	margin-left: 12rpx;
}

.mode-switch {
	display: flex;
	align-items: center;
	padding: 4rpx;
	border-radius: 999rpx;
	background: #f3e8f4;
	box-sizing: border-box;
}

.mode-switch-option {
	padding: 9rpx 19rpx;
	border-radius: 999rpx;
	font-size: 24rpx;
	line-height: 1.25;
	color: #7b7587;
	white-space: nowrap;
}

.mode-switch-option.active {
	background: #ffd1e5;
	color: #292531;
	font-weight: 600;
	box-shadow: 0 3rpx 10rpx rgba(242, 125, 174, 0.13);
}

.settings-trigger {
	width: 50rpx;
	height: 52rpx;
	margin-left: 4rpx;
}

.sliders-icon view {
	background: #534e5c;
}

.wheel-wrap {
	margin-top: 4rpx;
}

.wheel-halo {
	background: radial-gradient(circle, rgba(255, 156, 197, 0.2) 0%, rgba(255, 156, 197, 0) 67%);
}

.wheel-demo-chip {
	border: 1rpx solid #f0dbe6;
	background: rgba(255, 255, 255, 0.9);
	color: #8c6d88;
}

.chart-meta-line {
	margin-top: -4rpx;
	font-size: 19rpx;
	letter-spacing: 0;
	color: #a09ca9;
}

.quick-placement-row {
	gap: 12rpx;
	margin-top: 22rpx;
}

.quick-placement {
	margin-right: 0;
	padding: 17rpx 12rpx;
	border: 1rpx solid #f0ebf4;
	border-radius: 24rpx;
	background: #fff;
	box-shadow: 0 8rpx 24rpx rgba(67, 45, 91, 0.045);
}

.quick-glyph,
.quick-icon {
	flex-shrink: 0;
	width: 54rpx;
	height: 54rpx;
	margin-right: 10rpx;
	font-size: 42rpx;
}

.quick-label {
	font-size: 18rpx;
	letter-spacing: 0;
	color: #9c98a8;
}

.quick-sign {
	font-size: 25rpx;
	font-weight: 600;
	color: #282632;
}

.quick-degree {
	color: #8f8b9b;
}

.wheel-actions-row {
	min-height: 64rpx;
	margin-top: 10rpx;
}

.variant-date-caption {
	display: none;
}

.param-btn {
	padding: 13rpx 25rpx;
	border: 1rpx solid #f0e5ec;
	border-radius: 999rpx;
	background: #fff;
	font-size: 24rpx;
	color: #4e4a59;
	box-shadow: 0 8rpx 22rpx rgba(66, 41, 87, 0.06);
}

.param-grid-icon view {
	background: #6c6777;
	opacity: 0.86;
}

.reading-mode-tabs {
	margin-top: 18rpx;
	border-bottom: 1rpx solid #ece8f1;
}

.reading-mode-tab {
	margin-right: 33rpx;
	padding: 17rpx 2rpx 19rpx;
	font-size: 28rpx;
	color: #817d8d;
}

.reading-mode-tab.active {
	font-weight: 600;
	color: #24222d;
}

.reading-mode-tab.active::after {
	width: 30rpx;
	height: 5rpx;
	background: #f383b1;
	box-shadow: none;
}

.reading-mode-spark {
	color: #e88aae;
}

/* 日期卡片 + 一周日期条 */
.date-bar {
	display: block;
	height: auto;
	margin-top: 18rpx;
	padding: 16rpx 17rpx 10rpx;
	border: 1rpx solid #f0ebf4;
	border-radius: 28rpx;
	background: #fff;
	box-shadow: 0 12rpx 34rpx rgba(70, 46, 91, 0.06);
}

.date-bar-top {
	display: flex;
	align-items: center;
	justify-content: space-between;
	min-height: 70rpx;
}

.date-arrow {
	width: 52rpx;
	height: 56rpx;
	font-size: 42rpx;
	font-weight: 300;
	color: #5d5869;
}

.date-main {
	gap: 11rpx;
}

.date-calendar-icon {
	position: relative;
	width: 30rpx;
	height: 29rpx;
	flex-shrink: 0;
	box-sizing: border-box;
	border: 3rpx solid #ed8db5;
	border-top-width: 8rpx;
	border-radius: 6rpx;
}

.date-calendar-icon::before,
.date-calendar-icon::after {
	content: '';
	position: absolute;
	top: -12rpx;
	width: 3rpx;
	height: 9rpx;
	border-radius: 2rpx;
	background: #ed8db5;
}

.date-calendar-icon::before { left: 5rpx; }
.date-calendar-icon::after { right: 5rpx; }

.date-part {
	padding: 8rpx 0;
	font-size: 30rpx;
	font-weight: 600;
	letter-spacing: 0.5rpx;
	line-height: 1.4;
	color: #24212c;
}

.date-part-time {
	margin-left: 3rpx;
}

.date-unit {
	width: 42rpx;
	height: 42rpx;
	margin-left: 2rpx;
	border-radius: 14rpx;
	background: #ff89b6;
	box-shadow: 0 5rpx 14rpx rgba(255, 126, 173, 0.24);
	font-size: 23rpx;
	color: #fff;
}

.date-week-strip {
	display: flex;
	align-items: stretch;
	justify-content: space-between;
	margin-top: 10rpx;
	padding-top: 14rpx;
	border-top: 1rpx solid #f2edf4;
}

.date-week-cell {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	padding: 8rpx 0 11rpx;
	border-radius: 20rpx;
}

.date-week-name {
	font-size: 21rpx;
	font-weight: 400;
	line-height: 1.3;
	color: #9e99a8;
}

.date-week-day {
	margin-top: 5rpx;
	font-size: 29rpx;
	font-weight: 600;
	line-height: 1.2;
	color: #292633;
}

.date-week-cell.active {
	background: #413a55;
	box-shadow: 0 8rpx 18rpx rgba(51, 40, 74, 0.18);
}

.date-week-cell.active .date-week-name,
.date-week-cell.active .date-week-day {
	color: #fff;
}

/* 通用浅色卡片 */
.astro-page .glass {
	border: 1rpx solid #f0ebf4;
	background: #fff;
	box-shadow: 0 12rpx 36rpx rgba(62, 42, 86, 0.055);
}

/* 行运解读 / 今日天象 / 行运卡片 */
.structured-head {
	padding: 11rpx 2rpx 0;
}

.structured-head-left {
	gap: 0;
}

.structured-head-icon {
	width: 47rpx;
	height: 47rpx;
	border-radius: 16rpx;
	background: #f4eafc;
	color: #a779ce;
	font-size: 23rpx;
}

.structured-head-title {
	margin-left: 12rpx;
	font-family: inherit;
	font-size: 35rpx;
	font-weight: 600;
	letter-spacing: 0;
	line-height: 1.35;
	color: #22202b;
}

.structured-mascot {
	width: 103rpx;
	height: 91rpx;
	margin-left: 8rpx;
}

.structured-more-btn {
	margin-left: auto;
	padding: 8rpx 23rpx;
	border: 1.5rpx solid #83cbd3;
	border-radius: 999rpx;
	background: #fff;
	font-size: 23rpx;
	font-weight: 500;
	color: #42aab5;
}

.structured-disclaimer {
	margin-top: 9rpx;
	padding: 0 2rpx 2rpx;
	font-size: 20rpx;
	line-height: 1.75;
	color: #a09caa;
}

.basic-loading-card .ai-loading {
	padding: 20rpx 0;
	color: #777382;
}

.ai-loading {
	color: #777382;
}

.ai-loading-dot {
	background: #f08bb5;
	box-shadow: 0 0 0 6rpx rgba(240, 139, 181, 0.13);
}

.basic-empty-card .ai-reading-note {
	color: #8d8998;
}

.ai-generate-btn {
	height: 80rpx;
	border: 1rpx solid #ffd1e4;
	border-radius: 999rpx;
	background: linear-gradient(135deg, #fff0f7 0%, #ffe4f1 100%);
	font-size: 26rpx;
	font-weight: 600;
	letter-spacing: 0;
	color: #c2538e;
}

.ai-error-text {
	color: #c15b82;
}

.ai-reading-note {
	color: #8e8a99;
}

.reading-card {
	margin-top: 18rpx;
	padding: 29rpx 25rpx 0;
	border-radius: 30rpx;
	background: #fff;
}

.reading-card-title {
	font-family: inherit;
	font-size: 35rpx;
	font-weight: 600;
	letter-spacing: 0;
	line-height: 1.4;
	color: #25232e;
}

.reading-card-tag {
	margin-left: 8rpx;
	padding: 5rpx 14rpx;
	border: 0;
	border-radius: 999rpx;
	font-size: 20rpx;
	line-height: 1.35;
	color: #7b87c4;
	background: #edf1ff;
}

.reading-card-tag:nth-child(3n + 2) {
	color: #42a69b;
	background: #e8f8f1;
}

.reading-card-tag:nth-child(3n) {
	color: #c77da4;
	background: #fceef5;
}

.reading-card-progress {
	height: 15rpx;
	margin-top: 18rpx;
	background: #edf0f4;
}

.reading-card-progress-fill {
	background: linear-gradient(90deg, #8ae3e8 0%, #54d2dc 100%);
}

.reading-card-meta {
	align-items: center;
	margin-top: 14rpx;
}

.reading-card-trigger {
	font-size: 23rpx;
	color: #777382;
}

.reading-card-time {
	font-size: 22rpx;
	color: #3daab7;
}

.reading-card-body {
	margin-top: 17rpx;
	padding-top: 0;
	border-top: 0;
}

.reading-card-text {
	font-size: 26rpx;
	line-height: 1.85;
	color: #3f3c47;
}

.basic-card-more,
.reading-card-more {
	font-size: 23rpx;
	color: #3daab7;
}

.reading-card-community {
	margin-top: 14rpx;
	padding: 18rpx 0 19rpx;
	border-top: 1rpx solid #f0edf4;
	font-size: 22rpx;
	font-weight: 500;
	color: #65616e;
}

.reading-card-community-arrow {
	color: #3daab7;
}

.transit-all-cards-link {
	color: #7e7a89;
}

.transit-all-cards-arrow {
	color: #a19cab;
}

.element-card {
	margin-top: 18rpx;
	padding: 28rpx 25rpx 25rpx;
}

.element-card-title {
	font-family: inherit;
	font-size: 34rpx;
	font-weight: 600;
	letter-spacing: 0;
	color: #24222e;
}

.element-donut-hole {
	border-color: #f0edf4;
	background: #fff;
	box-shadow: none;
}

.element-legend-main {
	font-size: 22rpx;
	color: #55515e;
}

.element-legend-type {
	color: #9a96a5;
}

.element-divider {
	background: #f0edf4;
}

.element-summary-text {
	font-size: 25rpx;
	line-height: 1.9;
	color: #504d5a;
}

/* AI 深度解读 */
.ai-reading-panel {
	margin-top: 18rpx;
	padding: 28rpx 25rpx 26rpx;
}

.ai-reading-orb {
	background: #fbeaf5;
	color: #d476ae;
}

.ai-reading-title {
	font-size: 30rpx;
	font-weight: 600;
	color: #25232e;
}

.ai-reading-sub {
	color: #9a96a5;
}

.ai-section-tabs {
	border-bottom: 1rpx solid #f0edf4;
}

.ai-section-tab {
	border: 1rpx solid #eee9f3;
	background: #f8f6fa;
	color: #777382;
}

.ai-section-tab.active {
	border-color: #ffcfe2;
	background: #fff0f7;
	color: #bb4e88;
}

.ai-result-text {
	color: #484551;
}

.ai-meta-row {
	border-top: 1rpx solid #f0edf4;
}

.ai-meta-main {
	color: #9a96a4;
}

.ai-meta-cost {
	color: #7a7588;
}

.ai-again-btn {
	border: 1rpx solid #ecdae5;
	background: #fff;
	color: #bd719a;
}

.ai-reading-note {
	color: #8e8a99;
}

.signal-index {
	color: #de8ab4;
}

.signal-title {
	color: #25232e;
}

.signal-text {
	color: #55515e;
}

.relocation-note-kicker {
	color: #d68bb2;
}

.relocation-note-title {
	color: #292633;
}

.relocation-note-text {
	color: #605c6c;
}

.astro-disclaimer {
	margin: 30rpx 4rpx 0;
	font-size: 19rpx;
	line-height: 1.7;
	color: #9d99a8;
}

/* 今日星象 */
.sky-events-block {
	margin-top: 18rpx;
	padding: 25rpx 24rpx 20rpx;
	border: 1rpx solid #f0ebf4;
	border-radius: 28rpx;
	background: #fff;
	box-shadow: 0 12rpx 36rpx rgba(62, 42, 86, 0.055);
}

.sky-events-head {
	margin: 0 0 5rpx;
}

.sky-events-icon {
	width: 44rpx;
	height: 44rpx;
	margin-right: 12rpx;
	border: 1rpx solid #f0c9dc;
	border-radius: 13rpx;
	background: #fff0f7;
	color: #e27fa9;
}

.sky-events-title {
	font-family: inherit;
	font-size: 35rpx;
	font-weight: 600;
	letter-spacing: 0;
	color: #23212c;
}

.sky-events-count {
	padding: 0;
	border: 0;
	background: transparent;
	font-size: 21rpx;
	color: #9692a1;
}

.sky-events-sub {
	margin: 0 2rpx 12rpx;
	font-size: 20rpx;
	color: #9c98a8;
}

.sky-events-card {
	padding: 0;
	border: 0;
	background: transparent;
	box-shadow: none;
}

.sky-event-row {
	min-height: 78rpx;
	margin-top: 10rpx;
	padding: 16rpx 20rpx;
	border: 0;
	border-radius: 18rpx;
	background: #fff4f9;
}

.sky-event-time {
	width: 86rpx;
	font-size: 26rpx;
	font-weight: 600;
	color: #ed6f9e;
}

.sky-event-dot {
	display: none;
}

.sky-event-title {
	margin-left: 10rpx;
	font-size: 26rpx;
	color: #282531;
}

.sky-events-empty {
	color: #9d99a8;
}

.sky-events-more {
	margin-top: 15rpx;
	padding: 18rpx 3rpx 0;
	border: 0;
	border-top: 1rpx solid #f1edf4;
	border-radius: 0;
	background: transparent;
	font-size: 21rpx;
	letter-spacing: 0;
	color: #7b7688;
}

.sky-events-more-arrow {
	color: #a49eaf;
	font-size: 27rpx;
}

.sky-events-foot {
	margin-top: 10rpx;
	font-size: 19rpx;
	color: #a5a1ad;
}

/* 参数 / 解读列表抽屉 */
.sheet-mask {
	background: rgba(30, 20, 42, 0.32);
}

.sheet-panel.sheet-params {
	height: 92vh;
	padding: 0 26rpx;
	border-top: 0;
	border-radius: 36rpx 36rpx 0 0;
	background: #f7f6fa;
	box-shadow: 0 -20rpx 70rpx rgba(30, 20, 45, 0.16);
}

.sheet-params .sheet-grabber {
	margin-top: 14rpx;
	background: #d8d2df;
}

.sheet-params .sheet-head {
	position: relative;
	align-items: center;
	justify-content: center;
	padding: 16rpx 62rpx 12rpx;
}

.sheet-params .sheet-heading {
	flex: 0 1 auto;
	align-items: center;
	text-align: center;
}

.sheet-params .sheet-kicker {
	display: none;
}

.sheet-params .sheet-title {
	margin-top: 0;
	font-family: inherit;
	font-size: 32rpx;
	font-weight: 600;
	letter-spacing: 0;
	line-height: 1.4;
	color: #24212c;
}

.sheet-params .sheet-close {
	position: absolute;
	left: 0;
	top: 7rpx;
	justify-content: flex-start;
	width: 58rpx;
	height: 58rpx;
	border-radius: 0;
	background: transparent;
	font-size: 53rpx;
	font-weight: 300;
	color: #24212d;
}

.sheet-params .sheet-scroll {
	margin-top: 2rpx;
}

.sheet-params .natal-param-tabs {
	margin: 7rpx 0 23rpx;
	border-bottom: 1rpx solid #ebe6ef;
}

.sheet-params .natal-param-tab {
	padding: 15rpx 0 20rpx;
	font-size: 28rpx;
	color: #777281;
}

.sheet-params .natal-param-tab.active {
	font-weight: 600;
	color: #24212c;
}

.sheet-params .natal-param-tab.active::after {
	left: 30%;
	right: 30%;
	height: 5rpx;
	background: #f083b0;
	box-shadow: none;
}

.sheet-params .param-context {
	display: none;
}

.sheet-params .param-card {
	margin-bottom: 20rpx;
	padding: 27rpx 21rpx 10rpx;
	border: 1rpx solid #f0ebf4;
	border-radius: 28rpx;
	background: #fff;
	box-shadow: 0 10rpx 30rpx rgba(62, 42, 86, 0.045);
}

.sheet-params .param-card-head {
	padding: 0 3rpx 13rpx;
}

.sheet-params .param-card-title {
	font-family: inherit;
	font-size: 34rpx;
	font-weight: 600;
	letter-spacing: 0;
	color: #24212c;
}

.sheet-params .param-card-count {
	font-size: 20rpx;
	color: #a19caa;
}

.sheet-params .param-grid-row {
	min-height: 68rpx;
	padding: 10rpx 3rpx;
	border-bottom: 1rpx solid #f2eef5;
	color: #3f3c48;
}

.sheet-params .param-grid-row:last-child {
	border-bottom: 0;
}

.sheet-params .param-grid-head {
	min-height: 52rpx;
	padding-top: 3rpx;
	padding-bottom: 9rpx;
	border-radius: 12rpx;
	background: #f7f4f9;
	font-size: 19rpx;
	color: #9c97a6;
}

.sheet-params .param-grid-head text:first-child {
	padding-left: 8rpx;
}

.param-body-icon {
	display: block;
	flex-shrink: 0;
	width: 37rpx;
	height: 37rpx;
}

.param-ruler-body-icon {
	width: 32rpx;
	height: 32rpx;
}

.param-sign-icon {
	display: block;
	flex-shrink: 0;
	width: 31rpx;
	height: 31rpx;
	margin-right: 5rpx;
}

.sheet-params .param-name-text {
	margin-left: 8rpx;
	font-size: 25rpx;
	color: #292631;
}

.sheet-params .param-position-text {
	margin-left: 6rpx;
	font-size: 22rpx;
	color: #534f5e;
}

.sheet-params .param-retro {
	width: 68rpx;
	font-size: 19rpx;
	color: #bbb6c4;
}

.sheet-params .param-retro.on {
	padding: 4rpx 8rpx;
	border-radius: 9rpx;
	background: #fdecf3;
	color: #d1699c;
}

.sheet-params .param-house-id {
	padding-left: 5rpx;
	font-size: 22rpx;
	color: #45414f;
}

.sheet-params .param-ruler-text {
	font-size: 21rpx;
	color: #55515e;
}

.sheet-params .param-ruler-glyph {
	font-size: 29rpx;
}

.param-aspect-hint {
	display: block;
	margin: -6rpx 3rpx 12rpx;
	font-size: 20rpx;
	line-height: 1.5;
	color: #9792a1;
}

.sheet-params .param-aspect-legend {
	padding: 16rpx 0 12rpx;
	border-top: 1rpx solid #f0edf4;
}

.sheet-params .param-aspect-legend-text {
	font-size: 18rpx;
	color: #777381;
}

.sheet-params .param-aspect-cell {
	border-radius: 8rpx;
	background: #f7f5f9;
	color: #6e6a78;
}

.sheet-params .param-aspect-cell.is-self {
	background: #f0edf4;
	color: #575360;
}

.sheet-params .param-aspect-cell.has-aspect {
	font-weight: 600;
}

.sheet-params .param-transit-axis-label {
	color: #8f8a9a;
}

.sheet-params .param-transit-aspect-row .param-aspect-cell {
	border-radius: 8rpx;
}

.sheet-params .sheet-footnote {
	margin: 4rpx 5rpx 0;
	font-size: 19rpx;
	color: #a29eac;
}

.sheet-params .param-snapshot-status {
	margin-top: 12rpx;
	font-size: 19rpx;
}

.sheet-params .param-snapshot-ok {
	color: #4d9d92;
}

.sheet-params .param-snapshot-retry {
	color: #c36f8e;
}

/* 本命盘参数 · 解读列表 */
.sheet-params .natal-reading-tabs {
	margin: 4rpx 0 20rpx;
	padding: 8rpx;
	border-radius: 22rpx;
	background: #eeeaf2;
}

.sheet-params .natal-reading-tab {
	padding: 14rpx 0;
	border-radius: 16rpx;
	font-size: 25rpx;
	color: #777281;
}

.sheet-params .natal-reading-tab.active {
	background: #fff;
	font-weight: 600;
	color: #25222e;
	box-shadow: 0 3rpx 12rpx rgba(48, 30, 70, 0.07);
}

.sheet-params .natal-reading-state {
	margin: 14rpx 0;
	padding: 68rpx 34rpx;
	border-radius: 28rpx;
	font-size: 25rpx;
	color: #807b8b;
}

.sheet-params .natal-reading-state-title {
	color: #2e2b38;
}

.sheet-params .natal-reading-state-sub {
	color: #9b96a5;
}

.sheet-params .natal-reading-error-text {
	color: #c15b82;
}

.sheet-params .natal-reading-retry {
	border-color: #f0cadd;
	background: #fff2f8;
	color: #bd5a8c;
}

.sheet-params .natal-reading-card {
	margin-top: 16rpx;
	padding: 25rpx 25rpx 0;
	border: 1rpx solid #f0ebf4;
	border-radius: 26rpx;
	background: #fff;
	box-shadow: 0 10rpx 30rpx rgba(62, 42, 86, 0.045);
}

.sheet-params .natal-reading-glyph {
	width: 45rpx;
	height: 45rpx;
	background: #f7f4fa;
	font-size: 27rpx;
}

.sheet-params .natal-reading-title {
	font-size: 32rpx;
	font-weight: 600;
	color: #25222e;
}

.sheet-params .natal-reading-guide {
	margin-top: 12rpx;
	font-size: 22rpx;
	font-weight: 500;
	color: #8c76ac;
}

.sheet-params .natal-reading-guide::before {
	content: '✦ ';
	color: #ba8ad0;
}

.sheet-params .natal-reading-body {
	margin-top: 14rpx;
	font-size: 26rpx;
	line-height: 1.85;
	color: #55515e;
}

.sheet-params .natal-reading-text {
	color: #55515e;
}

.sheet-params .natal-reading-more {
	color: #3daab7;
}

.sheet-params .natal-reading-community {
	margin-top: 18rpx;
	padding: 18rpx 0 19rpx;
	border-top: 1rpx solid #f0edf4;
	gap: 8rpx;
}

.sheet-params .natal-reading-flame {
	filter: grayscale(1) brightness(0.65);
	font-size: 23rpx;
	opacity: 0.7;
}

.sheet-params .natal-reading-community-text {
	font-size: 23rpx;
	color: #64606e;
}

.sheet-params .natal-reading-arrow {
	font-size: 31rpx;
	color: #a19cab;
}

.sheet-params .natal-reading-bottom-space {
	height: 25rpx;
}

.chart-tabs-row .chart-tab:nth-child(n + 6) {
	display: none;
}

/* 基础解读里内嵌的同类评论区预览：跟随新的白色卡片 */
.astro-page :deep(.pc-section) {
	border-top-color: #f0edf4;
}

.astro-page :deep(.pc-title) {
	letter-spacing: 0;
	color: #24222e;
}

.astro-page :deep(.pc-type-chip) {
	border-color: #f5dce9;
	background: #fff2f8;
	color: #bd6d98;
}

.astro-page :deep(.pc-all) {
	color: #6d687c;
}

.astro-page :deep(.pc-rule) {
	color: #9a95a5;
}

.astro-page :deep(.pc-state),
.astro-page :deep(.pc-empty) {
	color: #8f8a9a;
}

.astro-page :deep(.pc-error) {
	color: #c15b82;
}

.astro-page :deep(.pc-retry) {
	color: #bd719a;
}

.astro-page :deep(.pc-comment) {
	border-color: #f0edf4;
	background: #faf8fb;
}

.astro-page :deep(.pc-avatar) {
	background: #efeaf4;
}

.astro-page :deep(.pc-avatar-fallback) {
	background: linear-gradient(140deg, #f6cddd, #cbbee8);
	color: #60486c;
}

.astro-page :deep(.pc-name) {
	color: #3e3a49;
}

.astro-page :deep(.pc-mine) {
	background: #eaf8f4;
	color: #3b9c91;
}

.astro-page :deep(.pc-time),
.astro-page :deep(.pc-metric) {
	color: #9893a2;
}

.astro-page :deep(.pc-content) {
	color: #514d5c;
}

.astro-page :deep(.pc-heat) {
	color: #a68b65;
}

.astro-page :deep(.pc-community-link) {
	border-color: #f5dce9;
	background: #fff3f9;
}

.astro-page :deep(.pc-community-main) {
	color: #a65c84;
}

.astro-page :deep(.pc-community-more) {
	color: #a17f93;
}

</style>
