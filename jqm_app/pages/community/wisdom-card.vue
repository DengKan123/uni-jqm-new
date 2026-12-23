<template>
	<view class="wisdom-page" :class="{ 'hand-mode-on': handActive || handLoading }"
		:style="{ '--hand-follow-ms': handFollowMs + 'ms' }"
		:handrender="handRenderCmd" :change:handrender="handRender.onCmd">
		<!-- 星云与星点背景 -->
		<view class="cosmos" aria-hidden="true">
			<view class="nebula nebula-a"></view>
			<view class="nebula nebula-b"></view>
			<view class="stars stars-a"></view>
			<view class="stars stars-b"></view>
		</view>

		<!-- 自定义顶栏 -->
		<view class="topbar">
			<view class="topbar-side topbar-left">
				<view class="nav-back" hover-class="tap-dim" @click="goBack">
					<view class="back-chevron"></view>
				</view>
			</view>
			<text class="topbar-title">{{ stageTitle }}</text>
			<view class="topbar-side topbar-right">
				<view v-if="stage === 'home'" class="mini-pill" @click="openHistory">记录</view>
				<view v-else-if="stage === 'setup'" class="mini-pill" @click="openLibrary">牌库</view>
				<view v-else-if="stage === 'draw'" class="mini-pill"
					:class="{ active: handActive || handLoading, silent: !handSupported }" @click="toggleHandMode">
					<text>{{ handActive ? '关闭手势' : (handLoading ? '启动中…' : '手势模式') }}</text>
				</view>
				<view v-else-if="stage === 'reading'" class="mini-pill" @click="startNewReading">再测一次</view>
			</view>
		</view>

		<!-- 首页 -->
		<scroll-view v-if="stage === 'home'" scroll-y class="stage-scroll home-scroll">
			<view class="home-hero">
				<text class="eyebrow">RIKALM · WISDOM CARDS</text>
				<text class="home-title">聆听牌面，</text>
				<text class="home-title home-title-second">看见内心的答案</text>
				<text class="home-subtitle">静下心来，想一个你真正想知道的问题</text>

				<view class="hero-stage">
					<view class="hero-aura"></view>
					<view class="hero-orbit"></view>
					<view class="hero-orbit hero-orbit-small"></view>
					<text class="hero-rune rune-a">✦</text>
					<text class="hero-rune rune-b">✧</text>
					<text class="hero-rune rune-c">☽</text>
					<text class="hero-rune rune-d">⋆</text>
					<image class="hero-card hero-card-a" src="/static/tarot/card-back.jpg" mode="aspectFill">
					</image>
					<image class="hero-card hero-card-b" src="/static/tarot/card-back.jpg" mode="aspectFill">
					</image>
					<image class="hero-card hero-card-main" src="/static/tarot/card-back.jpg" mode="aspectFill">
					</image>
					<view class="hero-spark"></view>
				</view>

				<view class="home-cta-row">
					<view class="btn-gold home-main-btn" hover-class="tap-dim" @click="openSetup()">
						<text>开始占卜</text>
						<text class="btn-arrow">→</text>
					</view>
					<view class="btn-ghost home-daily-btn" hover-class="tap-dim" @click="openDaily">
						<text class="daily-glyph">☽</text>
						<text>今日一牌</text>
					</view>
				</view>
			</view>

			<view class="home-pillars">
				<view class="home-pillar"><text class="pillar-dot">✧</text><text>AI 智能解读</text></view>
				<view class="home-pillar"><text class="pillar-dot">☝</text><text>隔空手势抽牌</text></view>
				<view class="home-pillar"><text class="pillar-dot">☾</text><text>解牌记录留存</text></view>
			</view>

			<view class="home-section">
				<view class="section-head">
					<text class="section-title">从一个牌阵开始</text>
					<text class="section-link" @click="openSetup()">查看全部 →</text>
				</view>
				<scroll-view scroll-x class="quick-spread-scroll" :show-scrollbar="false">
					<view class="quick-spread-row">
						<view v-for="spread in homeSpreads" :key="spread.id" class="quick-spread"
							hover-class="tap-dim" @click="openSetup(spread.id)">
							<view class="quick-spread-top">
								<text class="quick-spread-symbol">{{ spread.symbol }}</text>
								<text class="quick-spread-count">{{ spread.count }} 张牌</text>
							</view>
							<text class="quick-spread-name">{{ spread.name }}</text>
							<text class="quick-spread-desc">{{ spread.desc }}</text>
							<view class="quick-spread-line"></view>
						</view>
					</view>
				</scroll-view>
			</view>

			<view class="home-section">
				<view class="section-head">
					<text class="section-title">探索智慧卡</text>
				</view>
				<view class="explore-grid">
					<view class="explore-tile" hover-class="tap-dim" @click="openDaily"><text class="explore-icon">☽</text><text class="explore-name">每日塔罗</text><text class="explore-desc">一天一张牌</text></view>
					<view class="explore-tile" hover-class="tap-dim" @click="openLibrary"><text class="explore-icon">❖</text><text class="explore-name">78 张牌库</text><text class="explore-desc">牌义随时翻阅</text></view>
					<view class="explore-tile" hover-class="tap-dim" @click="openHistory"><text class="explore-icon">◌</text><text class="explore-name">解牌记录</text><text class="explore-desc">回看曾抽到的牌</text></view>
				</view>
			</view>

			<text class="home-disclaimer">塔罗是一面自省的镜子，而不是命运的判决。请把它当作温柔的参考，而不是专业建议的替代。</text>
			<view class="home-bottom-space"></view>
		</scroll-view>

		<!-- 提问与选择牌阵 -->
		<scroll-view v-else-if="stage === 'setup'" scroll-y class="stage-scroll form-scroll">
			<view class="page-heading">
				<text class="eyebrow">SET YOUR INTENTION</text>
				<text class="page-title">你想寻求什么指引？</text>
				<text class="page-subtitle">专注此刻最在意的一件事，让牌面陪你看见它。</text>
			</view>

			<view class="question-card">
				<textarea class="question-input" v-model="question" placeholder="写下你的问题，例如：关于眼前的选择，我需要了解什么？"
					placeholder-class="question-ph" :maxlength="200" auto-height :show-confirm-bar="false"
					:adjust-position="true"></textarea>
				<view class="question-foot">
					<text class="question-count">{{ question.length }} / 200</text>
					<view class="ai-rephrase" :class="{ disabled: !question.trim() || rephrasing || creating }"
						hover-class="tap-dim" @click="rephraseQuestion">
						<text class="ai-spark">✧</text>
						<text>{{ rephrasing ? '正在改写…' : 'AI 帮我改写' }}</text>
					</view>
				</view>
			</view>

			<view class="example-area">
				<view class="example-tabs">
					<view v-for="(group, index) in exampleGroups" :key="index" class="example-tab"
						:class="{ active: activeExampleGroup === index }" @click="activeExampleGroup = index">
						<text>{{ group.name }}</text>
					</view>
				</view>
				<view class="example-list">
					<view v-for="(q, index) in exampleGroups[activeExampleGroup].items" :key="index" class="example-item"
						hover-class="tap-dim" @click="useExample(q)">
						<text class="example-star">✧</text>
						<text class="example-text">{{ q }}</text>
					</view>
				</view>
			</view>

			<view class="section-head spread-head">
				<text class="section-title">选择牌阵</text>
				<text class="section-note">共 {{ spreads.length }} 种</text>
			</view>
			<view class="spread-grid">
				<view v-for="spread in spreads" :key="spread.id" class="spread-pick"
					:class="{ selected: selectedSpreadId === spread.id }" hover-class="tap-dim"
					@click="selectedSpreadId = spread.id">
					<view class="spread-symbol-box"><text>{{ spread.symbol }}</text></view>
					<view class="spread-pick-main">
						<text class="spread-pick-name">{{ spread.name }}</text>
						<text class="spread-pick-desc">{{ spread.desc }}</text>
						<text class="spread-pick-count">{{ spread.count }} 张牌 · {{ spread.positions.length }} 个位置</text>
					</view>
					<view v-if="selectedSpreadId === spread.id" class="spread-tick"><text>✓</text></view>
				</view>
			</view>

			<view class="form-actions">
				<view class="btn-gold big-btn" :class="{ disabled: creating }" hover-class="tap-dim" @click="startDraw">
					<text>{{ creating ? '正在洗牌…' : '开始抽牌' }}</text>
					<text v-if="!creating" class="btn-arrow">→</text>
				</view>
				<text class="form-note">完整 78 张牌随机洗牌 · 约三成牌出现逆位</text>
			</view>
			<view class="form-bottom-space"></view>
		</scroll-view>

		<!-- 抽牌与手势 -->
		<view v-else-if="stage === 'draw' && currentReading" class="draw-body">
			<view class="draw-head">
				<text class="eyebrow">TRUST YOUR INTUITION</text>
				<text class="draw-title">{{ revealAll ? '牌面正在回应你' : ('凭直觉，选出 ' + currentReading.cards.length + ' 张牌') }}</text>
				<text v-if="currentReading.question" class="draw-question">“{{ currentReading.question }}”</text>
			</view>

			<scroll-view scroll-x class="slot-strip" :show-scrollbar="false">
				<view class="slots-row" :class="{ compact: currentReading.cards.length > 4, single: currentReading.cards.length === 1 }">
					<view v-for="(slot, index) in currentReading.cards" :key="index" class="slot">
						<text class="slot-position">{{ slot.position }}</text>
						<view class="slot-card"
							:class="{ filled: pickedRingIndexes.length > index, flipped: revealAll && pickedRingIndexes.length > index, reversedSlot: revealAll && slot.reversed }">
							<view v-if="pickedRingIndexes.length <= index" class="slot-empty">
								<text class="slot-plus">+</text>
								<text class="slot-order">{{ index + 1 }}</text>
							</view>
							<view v-else class="slot-flip">
								<image class="slot-back" src="/static/tarot/card-back.jpg" mode="aspectFill"></image>
								<image class="slot-front" :src="slot.image" mode="aspectFill"></image>
							</view>
						</view>
						<text v-if="revealAll && pickedRingIndexes.length > index" class="slot-name">{{ slot.name }}</text>
						<text v-else class="slot-wait">{{ pickedRingIndexes.length > index ? '已选' : '待选' }}</text>
					</view>
				</view>
			</scroll-view>

			<view class="ring-hint-row">
				<text class="ring-hint">{{ drawHint }}</text>
				<text class="ring-progress">{{ pickedRingIndexes.length }} / {{ currentReading.cards.length }}</text>
			</view>

			<view class="ring-stage">
				<view class="ring-aura"></view>
				<view class="ring-orbit ring-orbit-a"></view>
				<view class="ring-orbit ring-orbit-b"></view>
				<text class="ring-star ring-star-a">✦</text>
				<text class="ring-star ring-star-b">✧</text>
				<text class="ring-star ring-star-c">⋆</text>
				<text class="ring-star ring-star-d">☽</text>
				<view class="ring-world"
					@touchstart="onRingTouchStart" @touchmove.stop.prevent="onRingTouchMove"
					@touchend="onRingTouchEnd" @touchcancel="onRingTouchEnd"
					@mousedown="onRingMouseDown">
					<view v-for="index in ringCards" :key="index" class="ring-card"
						:class="{ 'is-hover': ringHoverIndex === index, 'is-picked': isRingPicked(index) }"
						:data-ring-index="index" :style="ringStyles[index]" @click="onRingCardClick(index)">
						<view class="ring-card-inner">
							<image class="ring-card-back" src="/static/tarot/card-back.jpg" mode="aspectFill"></image>
						</view>
					</view>
				</view>
				<view v-if="handSupported && (handActive || handLoading)" id="wisdom-hand-host" class="hand-host"></view>
				<view v-if="handActive" class="hand-badge">
					<view class="hand-dot"></view>
					<text>{{ handBadge }}</text>
				</view>
				<view v-if="handActive" class="hand-cursor"
					:class="{ 'is-visible': handCursorVisible }"
					:style="handCursorStyle">
					<view class="hand-cursor-ring"></view>
					<text class="hand-cursor-label">{{ handCursorPinching ? '捏合' : '指向' }}</text>
				</view>
			</view>

			<view class="draw-footer">
				<view class="btn-gold draw-reveal-btn" :class="{ disabled: !canReveal || interpreting }"
					hover-class="tap-dim" @click="revealReading">
					<view v-if="interpreting" class="btn-spinner"></view>
					<text>{{ revealButtonText }}</text>
				</view>
				<view class="draw-sub-row">
					<text v-if="revealError" class="draw-error">{{ revealError }}</text>
					<text v-else-if="!revealAll && pickedRingIndexes.length" class="draw-reset" @click="resetSelection">重新选牌</text>
					<text v-else-if="!handSupported" class="hand-off-tip">触摸滑动旋转牌环，轻点选牌</text>
				</view>
			</view>
			<view v-if="handError" class="hand-error-toast"><text>{{ handError }}</text></view>
		</view>

		<!-- 解读结果 -->
		<scroll-view v-else-if="stage === 'reading' && currentReading" scroll-y class="stage-scroll reading-scroll">
			<view class="reading-intro">
				<text class="eyebrow">YOUR READING</text>
				<text class="reading-title">{{ readingContent ? readingContent.title : '正在读取牌面…' }}</text>
				<view class="reading-question"><text class="quote-mark">“</text><text>{{ currentReading.question }}</text><text class="quote-mark">”</text></view>
				<text class="reading-meta">{{ currentReading.spreadName }} · {{ currentReading.createDate }}</text>
				<text v-if="!currentReading.interpretation && readingContent" class="reading-tag">基础解读 · 传统牌义</text>
			</view>

			<scroll-view scroll-x class="reading-cards-strip" :show-scrollbar="false">
				<view class="reading-cards-row" :class="{ compact: currentReading.cards.length > 4 }">
					<view v-for="(card, index) in currentReading.cards" :key="index" class="reading-card">
						<text class="rc-position">{{ card.position }}</text>
						<view class="rc-art">
							<image :src="card.image" mode="aspectFill"
								:class="{ reversedImage: card.reversed }"></image>
							<view class="rc-orient-tag">{{ card.reversed ? '逆位' : '正位' }}</view>
						</view>
						<text class="rc-name">{{ card.name }}</text>
						<text class="rc-en">{{ card.nameEn }}</text>
					</view>
				</view>
			</scroll-view>

			<view v-if="interpreting" class="reading-loading">
				<view class="mystic-loader">
					<view class="loader-orbit"></view>
					<view class="loader-core">✦</view>
				</view>
				<text class="loading-title">AI 正在为你读取牌面…</text>
				<text class="loading-sub">把牌义、位置与你的问题轻轻放在一起</text>
			</view>

			<template v-else-if="readingContent">
				<view class="reading-block summary-block">
					<text class="block-label">整体讯息</text>
					<text class="block-text">{{ readingContent.summary }}</text>
				</view>

				<view class="reading-block">
					<text class="block-label">逐牌解读</text>
					<view v-for="(item, index) in readingContent.cards" :key="index" class="card-reading">
						<view class="card-reading-head">
							<text class="cr-index">{{ index + 1 }}</text>
							<text class="cr-position">{{ item.position }}</text>
							<text class="cr-name">{{ currentReading.cards[index] ? currentReading.cards[index].name : '' }}</text>
						</view>
						<text class="cr-text">{{ item.text }}</text>
					</view>
				</view>

				<view class="reading-block advice-block">
					<text class="block-label">牌给你的建议</text>
					<text class="advice-text">{{ readingContent.advice }}</text>
				</view>

				<text v-if="currentReading.interpretation" class="reading-disclaimer">内容由 AI 生成，仅供自我反思与娱乐参考，不替代医疗、法律、财务等专业意见。</text>
				<view v-else class="ai-upgrade">
					<text class="ai-upgrade-tip">以上是基于传统牌义的基础解读。让 AI 结合牌阵位置、正逆位与你的提问综合分析，会更贴合你的处境。</text>
					<view class="btn-gold ai-upgrade-btn" hover-class="tap-dim" @click="retryInterpret">
						<text>✦ AI 解读</text>
					</view>
				</view>
			</template>

			<view v-else class="reading-failed">
				<text class="failed-symbol">✧</text>
				<text class="failed-title">牌面已经翻开，解读还没抵达</text>
				<text class="failed-sub">{{ revealError || '请检查网络后再试一次' }}</text>
				<view class="btn-gold" hover-class="tap-dim" @click="retryInterpret"><text>重新解读</text></view>
			</view>
			<view v-if="!interpreting && readingContent" class="reading-actions">
				<view class="btn-gold" hover-class="tap-dim" @click="startNewReading"><text>再抽一次</text></view>
				<view class="btn-ghost" hover-class="tap-dim" @click="returnToWisdomHome"><text>回到智慧卡</text></view>
			</view>
			<view class="reading-bottom-space"></view>
		</scroll-view>

		<!-- 历史记录 -->
		<scroll-view v-else-if="stage === 'history'" scroll-y class="stage-scroll history-scroll">
			<view class="page-heading">
				<text class="eyebrow">YOUR JOURNEY</text>
				<text class="page-title">解牌记录</text>
				<text class="page-subtitle">回看那些曾与你相遇的牌面，也许会有新的体会。</text>
			</view>
			<view v-if="historyLoading" class="list-state">
				<view class="small-spinner"></view>
				<text>正在翻阅记录…</text>
			</view>
			<view v-else-if="!historyList.length" class="list-empty">
				<text class="empty-symbol">☽</text>
				<text class="empty-title">这里还很安静</text>
				<text class="empty-sub">完成第一次抽牌后，解读会留在这里。</text>
				<view class="btn-gold empty-btn" hover-class="tap-dim" @click="startNewReading"><text>开始第一次抽牌</text></view>
			</view>
			<view v-else class="history-list">
				<view v-for="item in historyList" :key="item.id" class="history-item"
					:class="{ opening: historyOpeningId === item.id }" hover-class="tap-dim" @click="openHistoryItem(item)">
					<view class="history-art">
						<image v-for="(card, index) in item.cards.slice(0, 3)" :key="index" :src="card.image"
							class="history-mini" :class="{ rev: card.reversed }" mode="aspectFill"></image>
					</view>
					<view class="history-main">
						<text class="history-question">{{ item.question }}</text>
						<text class="history-meta">{{ item.spreadName }} · {{ item.createDate }}</text>
						<text v-if="item.status !== 1" class="history-pending">解读待完成</text>
					</view>
					<text class="history-arrow">›</text>
				</view>
			</view>
			<text v-if="historyList.length" class="history-note">这些记录只有你自己能看到。</text>
			<view class="history-bottom-space"></view>
		</scroll-view>

		<!-- 牌库 -->
		<scroll-view v-else-if="stage === 'library'" scroll-y class="stage-scroll library-scroll">
			<view class="page-heading">
				<text class="eyebrow">THE DECK</text>
				<text class="page-title">智慧卡牌库</text>
				<text class="page-subtitle">78 张牌，22 张大阿卡纳与四个牌组。点开一张，看看它想说什么。</text>
			</view>
			<view class="library-search">
				<text class="search-glyph">⌕</text>
				<input class="library-search-input" v-model="librarySearch" placeholder="搜索牌名，例如：星星、圣杯"
					placeholder-class="library-search-ph" confirm-type="search" />
			</view>
			<scroll-view scroll-x class="library-tabs" :show-scrollbar="false">
				<view class="library-tabs-row">
					<view v-for="filter in libraryFilters" :key="filter.key" class="library-tab"
						:class="{ active: libraryFilter === filter.key }" @click="libraryFilter = filter.key">
						<text>{{ filter.label }}</text>
					</view>
				</view>
			</scroll-view>
			<view v-if="!libraryList.length" class="list-empty library-empty">
				<text class="empty-symbol">✧</text>
				<text class="empty-title">没有找到这张牌</text>
				<text class="empty-sub">换个关键词，或点“全部”看看整副牌吧。</text>
			</view>
			<view v-else class="library-grid">
				<view v-for="card in libraryList" :key="card.id" class="library-card" hover-class="tap-dim"
					@click="openLibraryCard(card)">
					<view class="library-art">
						<image :src="card.image" mode="aspectFill" lazy-load></image>
					</view>
					<text class="library-card-name">{{ card.name }}</text>
					<text class="library-card-en">{{ card.nameEn }}</text>
				</view>
			</view>
			<text class="library-source">牌面：公有领域 Rider–Waite–Smith 1909 · 牌义为 Rikalm 改编</text>
			<view class="library-bottom-space"></view>
		</scroll-view>

		<view v-else class="lost-state">
			<text class="empty-symbol">☽</text>
			<text class="empty-title">牌面正在重新排列</text>
			<view class="btn-gold empty-btn" @click="returnToWisdomHome"><text>返回智慧卡</text></view>
		</view>

		<!-- 牌库详情 -->
		<view v-if="libraryCard" class="modal-mask" @click="closeLibraryCard">
			<view class="modal-panel library-detail" @click.stop>
				<view class="modal-close" hover-class="tap-dim" @click="closeLibraryCard"><text>×</text></view>
				<scroll-view scroll-y class="library-detail-scroll">
					<image class="detail-card-img" :src="libraryCard.image" mode="aspectFill"></image>
					<text class="detail-name">{{ libraryCard.name }}</text>
					<text class="detail-en">{{ libraryCard.nameEn }}</text>
					<view class="detail-tags">
						<text>{{ libraryCard.arcana === 'major' ? '大阿卡纳' : '小阿卡纳' }}</text>
						<text v-if="libraryCard.suit">{{ libraryCard.suit }}牌组</text>
						<text>数字 {{ libraryCard.number }}</text>
					</view>
					<view class="meaning-block">
						<text class="meaning-label">正位 · 光</text>
						<view class="keyword-row">
							<text v-for="(word, index) in libraryCard.uprightKeywords" :key="'u' + index" class="keyword">{{ word }}</text>
						</view>
						<text class="meaning-text">{{ libraryCard.uprightText }}</text>
					</view>
					<view class="meaning-block reversed-mean">
						<text class="meaning-label">逆位 · 影</text>
						<view class="keyword-row">
							<text v-for="(word, index) in libraryCard.reversedKeywords" :key="'r' + index" class="keyword">{{ word }}</text>
						</view>
						<text class="meaning-text">{{ libraryCard.reversedText }}</text>
					</view>
					<view class="detail-bottom-space"></view>
				</scroll-view>
			</view>
		</view>

		<!-- 今日一牌 -->
		<view v-if="dailyVisible" class="modal-mask daily-mask" @click="closeDaily">
			<view class="modal-panel daily-panel" @click.stop>
				<view class="modal-close" hover-class="tap-dim" @click="closeDaily"><text>×</text></view>
				<text class="daily-eyebrow">DAILY WISDOM · {{ dailyCard ? dailyCard.date : '今日' }}</text>
				<view v-if="dailyLoading" class="list-state daily-state">
					<view class="small-spinner"></view>
					<text>正在为你抽取今天的牌…</text>
				</view>
				<template v-else-if="dailyCard">
					<view class="daily-card-stage" :class="{ flipped: dailyFlipped }">
						<view class="daily-card-inner">
							<image class="daily-face daily-back" src="/static/tarot/card-back.jpg" mode="aspectFill"></image>
							<image class="daily-face daily-front" :class="{ reversedImage: dailyCard.card.reversed }"
								:src="dailyCard.card.image" mode="aspectFill"></image>
						</view>
					</view>
					<text class="daily-name">{{ dailyCard.card.name }}</text>
					<text class="daily-orient">{{ dailyCard.card.reversed ? '逆位' : '正位' }} · {{ dailyCard.card.nameEn }}</text>
					<view class="keyword-row daily-keywords">
						<text v-for="(word, index) in dailyCard.card.keywords" :key="index" class="keyword">{{ word }}</text>
					</view>
					<text class="daily-meaning">{{ dailyCard.card.meaning }}</text>
					<text class="daily-note">把这张牌当作今天的提醒，而不是对一天的预言。</text>
					<view class="btn-gold daily-ok" hover-class="tap-dim" @click="closeDaily"><text>收下这张牌</text></view>
				</template>
				<view v-else class="list-state daily-state">
					<text>今天的牌暂时没有抽到，请稍后再试。</text>
				</view>
			</view>
		</view>

		<!-- 手势指南 -->
		<view v-if="showHandTutorial" class="modal-mask" @click="showHandTutorial = false">
			<view class="modal-panel hand-tutorial" @click.stop>
				<text class="eyebrow">GESTURE MAGIC</text>
				<text class="tutorial-title">手势操作指南</text>
				<text class="tutorial-sub">使用摄像头隔空与牌组互动</text>
				<view class="gesture-grid">
					<view class="gesture-item">
						<view class="gesture-orb"><text>☝</text></view>
						<text class="gesture-name">指向悬停</text>
						<text class="gesture-desc">让拇指与食指之间的圆点悬停在卡牌上，使其高亮</text>
					</view>
					<view class="gesture-item">
						<view class="gesture-orb"><text>🤏</text></view>
						<text class="gesture-name">捏合选择</text>
						<text class="gesture-desc">拇指和食指捏合，选择高亮的那张牌</text>
					</view>
					<view class="gesture-item">
						<view class="gesture-orb"><text>↔</text></view>
						<text class="gesture-name">左右挥动</text>
						<text class="gesture-desc">五指张开，左右移动手掌，旋转卡牌圆环</text>
					</view>
				</view>
				<view class="btn-gold tutorial-btn" hover-class="tap-dim" @click="acceptHandTutorial"><text>明白了，开始吧</text></view>
				<text class="privacy-note">视频仅在本地处理，绝不会被保存或上传</text>
			</view>
		</view>
	</view>
</template>

<script>
	import {
		TAROT_CARDS,
		TAROT_SPREADS,
		TAROT_SPREAD_MAP
	} from '@/common/tarotData.js'
	import {
		createWisdomReading,
		interpretWisdomReading,
		getWisdomReadings,
		getWisdomReading,
		getDailyWisdomCard,
		rephraseWisdomQuestion
	} from '@/api/community.js'
	import {
		getHandTrackingHint,
		getHandTrackingSupport,
		startHandTracking,
		hitRingCardAtPoint
	} from '@/common/tarotHand.js'
	// App 端由视图层 handRender（renderjs）复用同一套手势检测代码。

	const RING_COUNT = 24
	const HAND_TUTORIAL_KEY = 'wisdom_hand_tutorial_v1'

	const EXAMPLE_GROUPS = [
		{
			name: '爱与关系',
			items: [
				'我的暗恋对象对我是什么感觉？',
				'我在2026年的感情生活会如何发展？',
				'如何才能吸引到一段健康的关系？'
			]
		},
		{
			name: '事业与成长',
			items: [
				'关于这份工作机会，我需要了解什么？',
				'我该如何突破现在的瓶颈？',
				'什么能量能帮助我更好地成长？'
			]
		},
		{
			name: '此刻的自己',
			items: [
				'我此刻最需要看见什么？',
				'是什么让我难以获得内心的平静？',
				'我该如何更好地照顾自己？'
			]
		}
	]

	const LIBRARY_FILTERS = [
		{ key: 'all', label: '全部' },
		{ key: 'major', label: '大阿卡纳' },
		{ key: '权杖', label: '权杖' },
		{ key: '圣杯', label: '圣杯' },
		{ key: '宝剑', label: '宝剑' },
		{ key: '星币', label: '星币' }
	]

	function normalizeDegree(value) {
		const num = Number(value) || 0
		return ((num % 360) + 360) % 360
	}

	export default {
		name: 'community-wisdom-card',
		data() {
			return {
				stage: 'home',
				spreads: TAROT_SPREADS,
				exampleGroups: EXAMPLE_GROUPS,
				activeExampleGroup: 0,
				libraryFilters: LIBRARY_FILTERS,
				question: '',
				selectedSpreadId: 'three-card',
				creating: false,
				rephrasing: false,

				currentReading: null,
				ringCards: Array.from({ length: RING_COUNT }, (_, index) => index),
				ringRotation: 0,
				ringHoverIndex: -1,
				pickedRingIndexes: [],
				revealAll: false,
				interpreting: false,
				revealError: '',
				readingOrigin: 'home',

				historyList: [],
				historyLoading: false,
				historyOpeningId: null,

				libraryFilter: 'all',
				librarySearch: '',
				libraryCard: null,

				dailyVisible: false,
				dailyLoading: false,
				dailyCard: null,
				dailyFlipped: false,

				handSupported: false,
				isAppPlus: false,
				handRenderCmd: { action: '', seq: 0 },
				handActive: false,
				handLoading: false,
				handError: '',
				handBadge: '伸出手掌',
				handCursorVisible: false,
				handCursorX: 0,
				handCursorY: 0,
				handCursorPinching: false,
				// 指针/牌环补间时长，随手势检测的实际颗粒度（cadenceMs）自适应，由根节点 CSS 变量下发
				handFollowMs: 90,
				showHandTutorial: false
			}
		},
		computed: {
			homeSpreads() {
				const ids = ['single', 'three-card', 'cross', 'lovers-cross', 'secret-crush']
				return this.spreads.filter(item => ids.indexOf(item.id) !== -1)
			},
			stageTitle() {
				const titles = {
					home: '智慧卡',
					setup: '静心提问',
					draw: '抽取牌面',
					reading: '你的解读',
					history: '解牌记录',
					library: '智慧卡牌库'
				}
				return titles[this.stage] || '智慧卡'
			},
			selectedSpread() {
				return TAROT_SPREAD_MAP[this.selectedSpreadId] || TAROT_SPREADS[0]
			},
			slotCount() {
				return this.currentReading ? this.currentReading.cards.length : 0
			},
			selectedCount() {
				return this.pickedRingIndexes.length
			},
			canReveal() {
				return !!this.currentReading && this.selectedCount >= this.slotCount
			},
			// 当前展示的解读内容：优先 AI 解读，未解读时展示基础解读（传统牌义）
			readingContent() {
				const reading = this.currentReading
				if (!reading) return null
				return reading.interpretation || reading.basicInterpretation || null
			},
			drawHint() {
				if (this.revealAll) return '牌面已揭晓'
				if (this.selectedCount >= this.slotCount) return '已选齐，点击下方按钮揭示你的解读'
				if (this.handActive) {
					return this.selectedCount === 0
						? '指向卡牌并捏合选择，张开手掌左右挥动可旋转牌环，快速挥手可大幅转动'
						: '继续指向卡牌并捏合，选出下一张'
				}
				if (this.selectedCount === 0) return '滑动旋转牌环，凭直觉轻点一张牌'
				return '凭直觉，再选出 ' + (this.slotCount - this.selectedCount) + ' 张牌'
			},
			revealButtonText() {
				if (this.interpreting) return '正在解读牌面…'
				if (this.revealError) return '重新获取解读'
				if (this.revealAll) return '正在开启解读…'
				if (this.canReveal) return '揭示我的解读'
				return '还需选择 ' + Math.max(0, this.slotCount - this.selectedCount) + ' 张牌'
			},
			ringStyles() {
				const count = this.ringCards.length
				return this.ringCards.map((_, index) => {
					const angle = normalizeDegree(this.ringRotation + index * 360 / count)
					const rad = angle * Math.PI / 180
					const sin = Math.sin(rad)
					const cos = Math.cos(rad)
					const depth = (cos + 1) / 2
					const x = (sin * 30).toFixed(2)
					const y = (-cos * 22).toFixed(2)
					const scale = (0.55 + 0.36 * depth).toFixed(3)
					const tilt = (sin * 17).toFixed(1)
					const opacity = (0.28 + 0.72 * depth).toFixed(2)
					return {
						transform: 'translate(-50%, -50%) translate3d(' + x + 'vw, ' + y + 'vw, 0) rotate(' + tilt + 'deg) scale(' + scale + ')',
						opacity: opacity,
						zIndex: 30 + Math.round(depth * 100)
					}
				})
			},
			handCursorStyle() {
				// App 端光标高频坐标由 renderjs 直接写 transform（视图层），逻辑层不输出定位样式，
				// 避免 Vue 响应式回写覆盖 renderjs 的跟随结果；H5 端在本层直接绑定 transform3d。
				if (this.isAppPlus) return {}
				return {
					transform: 'translate3d(' + this.handCursorX + 'px,' + this.handCursorY + 'px,0) translate(-50%,-50%)'
				}
			},
			libraryList() {
				const keyword = String(this.librarySearch || '').trim().toLowerCase()
				return TAROT_CARDS.filter(card => {
					if (this.libraryFilter === 'major' && card.arcana !== 'major') return false
					if (this.libraryFilter !== 'all' && this.libraryFilter !== 'major' && card.suit !== this.libraryFilter) return false
					if (!keyword) return true
					const haystack = (card.name + ' ' + card.nameEn + ' ' + card.uprightKeywords.join(' ') +
						' ' + card.reversedKeywords.join(' ')).toLowerCase()
					return haystack.indexOf(keyword) !== -1
				})
			}
		},
		onLoad() {
			this.isAppPlus = typeof plus !== 'undefined'
			this.handSupported = this.isAppPlus || getHandTrackingSupport()
			this._initRuntimeFields()
		},
		onUnload() {
			this.stopRingInertia()
			this.stopHandMode()
			this.detachMouseDrag()
			if (this._dailyTimer) {
				clearTimeout(this._dailyTimer)
				this._dailyTimer = null
			}
		},
		onHide() {
			// 退到后台时停止摄像头；首次授权弹窗可能触发 onHide，此时 loading 中不要取消启动。
			if (!this.handLoading) this.stopHandMode()
		},
		onBackPress() {
			if (this.libraryCard) {
				this.libraryCard = null
				return true
			}
			if (this.dailyVisible) {
				this.closeDaily()
				return true
			}
			if (this.showHandTutorial) {
				this.showHandTutorial = false
				return true
			}
			if (this.stage !== 'home') {
				this.goBack()
				return true
			}
			return false
		},
		methods: {
			_initRuntimeFields() {
				this._ringTimer = null
				this._ringVelocity = 0
				this._dragStartX = null
				this._dragLastX = null
				this._ringMoved = false
				this._ignoreTapUntil = 0
				this._mouseMoveHandler = null
				this._mouseUpHandler = null
				this._handTracker = null
				this._handSeq = 0
				this._handStartTimer = null
				this._dailyRequestSeq = 0
				this._dailyTimer = null
			},

			/* ---------------- 导航 ---------------- */
			goBack() {
				if (this.libraryCard) {
					this.libraryCard = null
					return
				}
				if (this.dailyVisible) {
					this.closeDaily()
					return
				}
				if (this.showHandTutorial) {
					this.showHandTutorial = false
					return
				}
				if (this.stage === 'home') {
					// navigateTo 已覆写为 redirectTo（页面栈长度为 1），统一走 navigateBack 兜底回跳转来源页
					uni.navigateBack()
					return
				}
				if (this.stage === 'draw') {
					this.stopHandMode()
					this.stopRingInertia()
					this.detachMouseDrag()
					this.interpreting = false
					this.stage = 'setup'
					return
				}
				if (this.stage === 'reading') {
					this.stopHandMode()
					if (this.readingOrigin === 'history') {
						this.stage = 'history'
						this.loadHistory()
					} else {
						this.currentReading = null
						this.revealAll = false
						this.revealError = ''
						this.stage = 'home'
					}
					return
				}
				this.stopHandMode()
				this.stopRingInertia()
				this.detachMouseDrag()
				this.stage = 'home'
			},
			returnToWisdomHome() {
				this.stopHandMode()
				this.stopRingInertia()
				this.detachMouseDrag()
				this.currentReading = null
				this.revealAll = false
				this.interpreting = false
				this.revealError = ''
				this.stage = 'home'
			},
			openSetup(spreadId) {
				if (spreadId && TAROT_SPREAD_MAP[spreadId]) {
					this.selectedSpreadId = spreadId
				}
				this.stopHandMode()
				this.stage = 'setup'
			},
			useExample(q) {
				this.question = q
				if (typeof uni.hideKeyboard === 'function') uni.hideKeyboard()
			},
			async rephraseQuestion() {
				const text = String(this.question || '').trim()
				if (!text || this.rephrasing || this.creating) return
				this.rephrasing = true
				try {
					const res = await rephraseWisdomQuestion({ question: text })
					if (res && res.question) {
						this.question = res.question
						uni.showToast({
							title: res.rephrased ? '已帮你改写，还可以继续修改' : '暂时保留你的原问题',
							icon: 'none'
						})
					}
				} catch (err) {
					uni.showToast({
						title: (err && err.message) || '改写失败，请稍后再试',
						icon: 'none'
					})
				} finally {
					this.rephrasing = false
				}
			},

			/* ---------------- 创建抽牌 ---------------- */
			async startDraw() {
				if (this.creating) return
				if (typeof uni.hideKeyboard === 'function') uni.hideKeyboard()
				this.creating = true
				try {
					const reading = await createWisdomReading({
						question: String(this.question || '').trim(),
						spreadId: this.selectedSpreadId
					})
					this.currentReading = reading
					this.pickedRingIndexes = []
					this.ringRotation = 0
					this.ringHoverIndex = -1
					this.revealAll = false
					this.interpreting = false
					this.revealError = ''
					this.readingOrigin = 'home'
					this.stopRingInertia()
					this.handError = ''
					this.stage = 'draw'
				} catch (err) {
					uni.showToast({
						title: (err && err.message) || '抽牌失败，请稍后再试',
						icon: 'none'
					})
				} finally {
					this.creating = false
				}
			},
			startNewReading() {
				this.stopHandMode()
				this.stopRingInertia()
				this.detachMouseDrag()
				this.currentReading = null
				this.pickedRingIndexes = []
				this.revealAll = false
				this.interpreting = false
				this.revealError = ''
				this.stage = 'setup'
			},
			revealReading() {
				if (!this.currentReading || !this.canReveal || this.interpreting) return
				this.revealAll = true
				this.revealError = ''
				this.stopHandMode()
				this.stopRingInertia()
				this.detachMouseDrag()
				this.haptic()
				// 揭示后先展示基础解读（后端随抽牌结果返回的本地牌义，无需等待 AI）；
				// 稍作停顿保留翻牌仪式感，用户点「AI 解读」后才调大模型
				setTimeout(() => {
					if (this.stage === 'draw' && this.currentReading) {
						this.readingOrigin = 'draw'
						this.stage = 'reading'
					}
				}, 800)
			},
			async retryInterpret() {
				if (!this.currentReading || this.interpreting) return
				this.interpreting = true
				this.revealError = ''
				try {
					const reading = await interpretWisdomReading({ id: this.currentReading.id })
					this.currentReading = reading
				} catch (err) {
					this.revealError = (err && err.message) || '解读失败，请重试'
					uni.showToast({ title: this.revealError, icon: 'none' })
				} finally {
					this.interpreting = false
				}
			},

			/* ---------------- 牌环：触摸、鼠标、旋转 ---------------- */
			isRingPicked(index) {
				return this.pickedRingIndexes.indexOf(index) !== -1
			},
			onRingCardClick(index) {
				if (Date.now() < (this._ignoreTapUntil || 0)) return
				if (this.revealAll || !this.currentReading) return
				this.selectRingCard(index)
			},
			selectRingCard(index) {
				if (!this.currentReading || this.revealAll) return
				if (this.pickedRingIndexes.length >= this.slotCount) return
				if (this.isRingPicked(index)) return
				this.pickedRingIndexes.push(index)
				this.haptic()
			},
			resetSelection() {
				if (!this.currentReading || this.interpreting) return
				this.pickedRingIndexes = []
				this.ringHoverIndex = -1
				this.revealAll = false
				this.revealError = ''
				this.stopHandMode()
			},
			haptic() {
				try {
					if (typeof uni.vibrateShort === 'function') {
						const result = uni.vibrateShort({
							type: 'light',
							success() {},
							fail() {}
						})
						if (result && typeof result.catch === 'function') result.catch(() => {})
					}
				} catch (e) {}
			},
			onRingTouchStart(e) {
				if (!this.currentReading || this.revealAll) return
				this.stopRingInertia()
				const touch = e.touches && e.touches[0]
				const x = touch ? touch.clientX : null
				if (x == null) return
				this._dragStartX = x
				this._dragLastX = x
				this._ringMoved = false
				this._ringVelocity = 0
			},
			onRingTouchMove(e) {
				const touch = e.touches && e.touches[0]
				if (!touch) return
				this.rotateRingByPointer(touch.clientX)
			},
			onRingTouchEnd() {
				this.finishRingDrag()
			},
			onRingMouseDown(e) {
				if (!this.currentReading || this.revealAll || this.stage !== 'draw') return
				if (e && e.button && e.button !== 0) return
				const x = e && e.clientX
				if (x == null) return
				this.detachMouseDrag()
				this.stopRingInertia()
				this._dragStartX = x
				this._dragLastX = x
				this._ringMoved = false
				this._ringVelocity = 0
				if (typeof document !== 'undefined' && document.addEventListener) {
					this._mouseMoveHandler = ev => this.rotateRingByPointer(ev.clientX)
					this._mouseUpHandler = () => {
						this.finishRingDrag()
						this.detachMouseDrag()
					}
					document.addEventListener('mousemove', this._mouseMoveHandler)
					document.addEventListener('mouseup', this._mouseUpHandler)
				}
			},
			rotateRingByPointer(x) {
				if (this._dragLastX == null || x == null) return
				if (Math.abs(x - this._dragStartX) > 7) this._ringMoved = true
				const dx = x - this._dragLastX
				if (dx) {
					const rotate = dx * 0.55
					this.ringRotation = normalizeDegree(this.ringRotation + rotate)
					this._ringVelocity = rotate
				}
				this._dragLastX = x
			},
			finishRingDrag() {
				if (this._dragLastX == null) return
				const moved = this._ringMoved
				const velocity = this._ringVelocity
				this._dragStartX = null
				this._dragLastX = null
				this._ringMoved = false
				this._ringVelocity = 0
				if (moved) {
					this._ignoreTapUntil = Date.now() + 220
					if (Math.abs(velocity) > 0.15) this.startRingInertia(velocity)
				}
			},
			startRingInertia(velocity) {
				this.stopRingInertia()
				let speed = Number(velocity) || 0
				if (Math.abs(speed) < 0.12) return
				const step = () => {
					if (this.stage !== 'draw' || this.revealAll) {
						this._ringTimer = null
						return
					}
					speed *= 0.94
					if (Math.abs(speed) < 0.05) {
						this._ringTimer = null
						return
					}
					this.ringRotation = normalizeDegree(this.ringRotation + speed)
					this._ringTimer = setTimeout(step, 16)
				}
				this._ringTimer = setTimeout(step, 16)
			},
			stopRingInertia() {
				if (this._ringTimer) {
					clearTimeout(this._ringTimer)
					this._ringTimer = null
				}
			},
			detachMouseDrag() {
				if (typeof document !== 'undefined' && document.removeEventListener) {
					if (this._mouseMoveHandler) document.removeEventListener('mousemove', this._mouseMoveHandler)
					if (this._mouseUpHandler) document.removeEventListener('mouseup', this._mouseUpHandler)
				}
				this._mouseMoveHandler = null
				this._mouseUpHandler = null
			},

			/* ---------------- 手势模式（H5 摄像头） ---------------- */
			toggleHandMode() {
				if (this.handActive || this.handLoading) {
					this.stopHandMode()
					return
				}
				if (!this.handSupported) {
					this.handError = getHandTrackingHint() || '当前端不支持摄像头手势，请使用触摸滑动选牌'
					uni.showToast({ title: this.handError, icon: 'none' })
					return
				}
				if (!uni.getStorageSync(HAND_TUTORIAL_KEY)) {
					this.showHandTutorial = true
					return
				}
				this.startHandMode()
			},
			acceptHandTutorial() {
				uni.setStorageSync(HAND_TUTORIAL_KEY, '1')
				this.showHandTutorial = false
				this.startHandMode()
			},
			ensureAppCameraPermission() {
				return new Promise(resolve => {
					try {
						if (typeof plus === 'undefined' || !plus.android || !plus.android.requestPermissions) {
							resolve(false)
							return
						}
						plus.android.requestPermissions(['android.permission.CAMERA'], result => {
							resolve(!!(result && result.granted && result.granted.length > 0))
						}, () => resolve(false))
					} catch (e) {
						resolve(false)
					}
				})
			},
			armHandStartTimer(seq) {
				if (this._handStartTimer) clearTimeout(this._handStartTimer)
				this._handStartTimer = setTimeout(() => {
					if (seq !== this._handSeq || !this.handLoading) return
					this.stopHandMode()
					this.handError = '手势模式启动超时，请重试或改用触摸选牌'
					uni.showToast({ title: this.handError, icon: 'none' })
				}, 20000)
			},
			async startHandMode() {
				if (!this.handSupported || this.handActive || this.handLoading || this.stage !== 'draw') return
				this._handSeq = (this._handSeq || 0) + 1
				const seq = this._handSeq
				this.handError = ''
				this.handLoading = true
				if (this.isAppPlus) {
					// App-vue 的页面逻辑在 V8 逻辑层，无 DOM / navigator.mediaDevices；
					// 实际操作 WebView 摄像头的手势逻辑在页面底部的 renderjs 模块（handRender）里。
					const granted = await this.ensureAppCameraPermission()
					if (seq !== this._handSeq) return
					if (!granted) {
						this.handLoading = false
						this.handError = '需要摄像头权限，请在系统设置中允许后重试'
						uni.showToast({ title: this.handError, icon: 'none' })
						return
					}
					this.armHandStartTimer(seq)
					await this.$nextTick()
					if (seq !== this._handSeq || this.stage !== 'draw') return
					this.handRenderCmd = {
						action: 'start',
						seq,
						hostId: 'wisdom-hand-host',
						at: Date.now()
					}
					return
				}
				this.armHandStartTimer(seq)
				try {
					await this.$nextTick()
					const tracker = await startHandTracking({
						hostId: 'wisdom-hand-host',
						onFrame: frame => {
							if (seq === this._handSeq) this.onHandFrame(frame)
						}
					})
					if (this._handStartTimer) {
						clearTimeout(this._handStartTimer)
						this._handStartTimer = null
					}
					if (seq !== this._handSeq || this.stage !== 'draw') {
						tracker.stop()
						return
					}
					this._handTracker = tracker
					this.handLoading = false
					this.handActive = true
					this.handBadge = '伸出手掌'
					this.ringHoverIndex = -1
				} catch (err) {
					if (seq !== this._handSeq) return
					if (this._handStartTimer) {
						clearTimeout(this._handStartTimer)
						this._handStartTimer = null
					}
					this.handLoading = false
					this.handActive = false
					this.handError = (err && err.message) || '摄像头不可用'
					console.warn('[智慧卡] 手势启动失败', err)
					uni.showToast({ title: this.handError, icon: 'none' })
				}
			},
			onAppHandReady(payload) {
				if (!payload || payload.seq !== this._handSeq) return
				if (this._handStartTimer) {
					clearTimeout(this._handStartTimer)
					this._handStartTimer = null
				}
				this.handLoading = false
				this.handActive = true
				this.handBadge = '伸出手掌'
				this.ringHoverIndex = -1
			},
			onAppHandError(payload) {
				if (!payload || payload.seq !== this._handSeq) return
				if (this._handStartTimer) {
					clearTimeout(this._handStartTimer)
					this._handStartTimer = null
				}
				this.handLoading = false
				this.handActive = false
				this.handError = payload.message || '摄像头不可用'
				console.warn('[智慧卡] App 手势启动失败', this.handError)
				uni.showToast({ title: this.handError, icon: 'none' })
			},
			onAppHandFrame(frame) {
				if (!frame || frame.seq !== this._handSeq) return
				this.onHandFrame(frame)
			},
			stopHandMode() {
				this._handSeq = (this._handSeq || 0) + 1
				if (this._handStartTimer) {
					clearTimeout(this._handStartTimer)
					this._handStartTimer = null
				}
				if (this._handTracker) {
					try { this._handTracker.stop() } catch (e) {}
					this._handTracker = null
				}
				if (this.isAppPlus) {
					this.handRenderCmd = { action: 'stop', seq: this._handSeq, at: Date.now() }
				}
				this.handLoading = false
				this.handActive = false
				this.handCursorVisible = false
				this.handCursorPinching = false
				this.handBadge = '伸出手掌'
				this.ringHoverIndex = -1
			},
			onHandFrame(frame) {
				if (!this.handActive || this.stage !== 'draw') return
				if (!frame || !frame.visible || !frame.pointer) {
					this.handCursorVisible = false
					this.handBadge = '未检测到手'
					if (this.ringHoverIndex !== -1) this.ringHoverIndex = -1
					return
				}
				if (frame.cadenceMs) {
					// 补间时长贴着检测间隔走（约 1.15 倍）：检测稀疏时用稍长补间盖住跳变，
					// 检测细密时缩短补间减少拖后；按 10ms 取整，避免响应式样式频繁更新。
					const follow = Math.max(50, Math.min(160, Math.round(frame.cadenceMs * 1.15 / 10) * 10))
					if (follow !== this.handFollowMs) this.handFollowMs = follow
				}
				const width = frame.viewWidth || (typeof window !== 'undefined' ? window.innerWidth : 375)
				const height = frame.viewHeight || (typeof window !== 'undefined' ? window.innerHeight : 667)
				const x = Math.max(0, Math.min(width, frame.pointer.x * width))
				const y = Math.max(0, Math.min(height, frame.pointer.y * height))
				const wasCursorVisible = this.handCursorVisible
				this.handCursorVisible = true
				// App 端指针由 renderjs 直接改 DOM，避免每个摄像头帧都跨层刷新坐标。
				if (!frame.keepCursor || !wasCursorVisible) {
					this.handCursorX = x
					this.handCursorY = y
				}
				this.handCursorPinching = !!frame.pinching
				let hovered = typeof frame.hoverIndex === 'number' ? frame.hoverIndex : this.hitTestRingCard(x, y)
				// 捏合的瞬间食指尖会向拇指靠拢，圆点可能刚好落进缝隙；
				// 保留捏合前已高亮的牌，避免“明明指着却选不中”。
				if (frame.pinching && hovered === -1 && this.ringHoverIndex !== -1) hovered = this.ringHoverIndex
				if (hovered !== this.ringHoverIndex) this.ringHoverIndex = hovered
				if (frame.rotateDelta) {
					const delta = Math.max(-32, Math.min(32, frame.rotateDelta))
					this.ringRotation = normalizeDegree(this.ringRotation + delta)
				}
				if (frame.wave) {
					// 挥手横扫：复用触摸惯性动画，一次大幅转动约 150°，比逐帧增量更痛快。
					this.startRingInertia(frame.wave * 9)
					this.haptic()
				}
				if (frame.pinching) this.handBadge = '捏合选择'
				else if (frame.wave) this.handBadge = '挥手大滑'
				else if (frame.rotateDelta && Math.abs(frame.rotateDelta) > 0.5) this.handBadge = '挥动旋转'
				else if (hovered !== -1) this.handBadge = '指向悬停'
				else this.handBadge = '伸出手掌'
				if (frame.pinched && hovered !== -1) this.selectRingCard(hovered)
			},
			hitTestRingCard(x, y) {
				// 手势虚拟指针统一走几何最近邻 + 吸附，保证远处/被遮挡的后排牌也能摸到，
				// 不再受 elementsFromPoint 层叠顺序与小尺寸命中区限制。
				return hitRingCardAtPoint(x, y)
			},

			/* ---------------- 历史记录 ---------------- */
			openHistory() {
				this.stopHandMode()
				this.stage = 'history'
				this.historyList = []
				this.loadHistory()
			},
			async loadHistory() {
				this.historyLoading = true
				try {
					const res = await getWisdomReadings({ page: 1, size: 30 })
					this.historyList = (res && res.list) || []
				} catch (err) {
					this.historyList = []
					uni.showToast({ title: (err && err.message) || '记录加载失败', icon: 'none' })
				} finally {
					this.historyLoading = false
				}
			},
			async openHistoryItem(item) {
				if (!item || this.historyOpeningId) return
				this.historyOpeningId = item.id
				try {
					const reading = await getWisdomReading({ id: item.id })
					this.currentReading = reading
					this.revealAll = true
					this.interpreting = false
					this.revealError = ''
					this.readingOrigin = 'history'
					this.stage = 'reading'
					// 未做过 AI 解读的历史记录：直接展示基础解读，由用户点击「AI 解读」按需触发
				} catch (err) {
					uni.showToast({ title: (err && err.message) || '记录加载失败', icon: 'none' })
				} finally {
					this.historyOpeningId = null
				}
			},

			/* ---------------- 牌库 ---------------- */
			openLibrary() {
				this.stopHandMode()
				this.stage = 'library'
			},
			openLibraryCard(card) {
				this.libraryCard = card
			},
			closeLibraryCard() {
				this.libraryCard = null
			},

			/* ---------------- 每日一牌 ---------------- */
			async openDaily() {
				this._dailyRequestSeq = (this._dailyRequestSeq || 0) + 1
				const seq = this._dailyRequestSeq
				if (this._dailyTimer) {
					clearTimeout(this._dailyTimer)
					this._dailyTimer = null
				}
				this.dailyVisible = true
				this.dailyLoading = true
				this.dailyCard = null
				this.dailyFlipped = false
				try {
					const res = await getDailyWisdomCard()
					if (seq !== this._dailyRequestSeq || !this.dailyVisible) return
					this.dailyCard = res
					this.dailyLoading = false
					this.$nextTick(() => {
						this._dailyTimer = setTimeout(() => {
							this.dailyFlipped = true
							this._dailyTimer = null
						}, 80)
					})
				} catch (err) {
					if (seq !== this._dailyRequestSeq) return
					this.dailyLoading = false
					this.dailyVisible = false
					uni.showToast({ title: (err && err.message) || '今日一牌暂时抽不到', icon: 'none' })
				}
			},
			closeDaily() {
				this._dailyRequestSeq = (this._dailyRequestSeq || 0) + 1
				if (this._dailyTimer) {
					clearTimeout(this._dailyTimer)
					this._dailyTimer = null
				}
				this.dailyVisible = false
				this.dailyLoading = false
				this.dailyCard = null
				this.dailyFlipped = false
			}
		}
	}
</script>

<!-- renderjs 运行在视图层 WebView，能拿到真实 DOM / 摄像头；App-vue 逻辑层不能。 -->
<script module="handRender" lang="renderjs">
	import { startHandTracking, hitRingCardAtPoint } from '../../common/tarotHand.js'

	export default {
		data() {
			return {
				handTrackerLocal: null,
				handRenderSeq: 0,
				onPageHide: null,
				onVisibilityChange: null
			}
		},
		mounted() {
			this.onPageHide = () => this.stopTracker()
			window.addEventListener('pagehide', this.onPageHide)
			this.onVisibilityChange = () => {
				if (document.visibilityState === 'hidden') this.stopTracker()
			}
			document.addEventListener('visibilitychange', this.onVisibilityChange)
		},
		methods: {
			stopTracker() {
				this.handRenderSeq = 0
				this._handCursorEl = null
				if (this.handTrackerLocal) {
					try { this.handTrackerLocal.stop() } catch (e) {}
					this.handTrackerLocal = null
				}
			},
			hitTestRingCard(x, y) {
				// 与 H5 逻辑层共用同一套几何吸附命中（含后排小牌热区补偿），保证双端手感一致。
				return hitRingCardAtPoint(x, y, { viewWidth: window.innerWidth })
			},
			onCmd(cmd, oldCmd, ownerInstance) {
				if (!cmd || !cmd.action) return
				if (cmd.action === 'stop') {
					this.stopTracker()
					return
				}
				if (cmd.action === 'start') {
					this.startTracker(cmd, ownerInstance || this.$ownerInstance)
				}
			},
			async startTracker(cmd, owner) {
				this.stopTracker()
				const seq = cmd.seq
				this.handRenderSeq = seq
				const send = (name, payload) => {
					try {
						if (owner && owner.callMethod) owner.callMethod(name, payload)
						else console.warn('[智慧卡] renderjs 缺少 ownerInstance，无法回调逻辑层')
					} catch (e) {
						console.warn('[智慧卡] renderjs 回调逻辑层失败', e)
					}
				}
				try {
					const hostId = cmd.hostId || 'wisdom-hand-host'
					for (let i = 0; i < 15 && !document.getElementById(hostId); i += 1) {
						await new Promise(resolve => setTimeout(resolve, 30))
					}
					const tracker = await startHandTracking({
						hostId,
						// 90ms 是基准间隔，模块会按实测推理耗时与设备核心/内存自动在约 50~130ms 间调整：
						// 高端机更细密、低端机更省主线程；指针补间时长由 cadenceMs 同步给 CSS 变量。
						detectIntervalMs: 90,
						videoWidth: 320,
						videoHeight: 240,
						onFrame: frame => {
							if (this.handRenderSeq !== seq) return
							let hoverIndex = -1
							if (frame && frame.visible && frame.pointer) {
								const px = frame.pointer.x * window.innerWidth
								const py = frame.pointer.y * window.innerHeight
								hoverIndex = this.hitTestRingCard(px, py)
								// 缓存光标节点；v-if 重建或节点脱离文档时重新查询。
								if (!this._handCursorEl || !this._handCursorEl.parentNode) {
									this._handCursorEl = document.querySelector('.hand-cursor')
								}
								const cursor = this._handCursorEl
								if (cursor) {
									// 只写 transform（合成层属性），配合 CSS transition 补间，
									// 不再写 left/top 触发每帧 layout，检测长任务期间补间仍可由合成线程推进。
									cursor.style.transform = 'translate3d(' + px + 'px,' + py + 'px,0) translate(-50%,-50%)'
								}
							}
							send('onAppHandFrame', {
								seq,
								keepCursor: true,
								visible: !!(frame && frame.visible),
								pointer: frame && frame.pointer
									? { x: frame.pointer.x, y: frame.pointer.y, pinching: !!frame.pointer.pinching }
									: null,
								pinched: !!(frame && frame.pinched),
								pinching: !!(frame && frame.pinching),
								rotateDelta: (frame && frame.rotateDelta) || 0,
								wave: (frame && frame.wave) || 0,
								hoverIndex,
								cadenceMs: (frame && frame.cadenceMs) || 0,
								viewWidth: window.innerWidth,
								viewHeight: window.innerHeight
							})
						}
					})
					if (this.handRenderSeq !== seq) {
						try { tracker.stop() } catch (e) {}
						return
					}
					this.handTrackerLocal = tracker
					send('onAppHandReady', { seq })
				} catch (e) {
					if (this.handRenderSeq !== seq) return
					this.handRenderSeq = 0
					send('onAppHandError', { seq, message: (e && e.message) || '摄像头不可用' })
				}
			}
		}
	}
</script>

<style scoped>
	.wisdom-page {
		position: relative;
		display: flex;
		flex-direction: column;
		height: 100vh;
		overflow: hidden;
		box-sizing: border-box;
		background-color: #070412;
		background-image: linear-gradient(180deg, #1a103a 0%, #0b0720 38%, #05030d 100%);
		color: #f1e2c5;
		font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
	}

	.cosmos {
		position: absolute;
		left: 0;
		top: 0;
		right: 0;
		bottom: 0;
		z-index: 0;
		overflow: hidden;
		pointer-events: none;
	}

	.nebula {
		position: absolute;
		border-radius: 50%;
		filter: blur(80rpx);
		-webkit-filter: blur(80rpx);
	}

	.nebula-a {
		width: 720rpx;
		height: 720rpx;
		left: -270rpx;
		top: 70rpx;
		background: radial-gradient(circle, rgba(119, 75, 211, 0.48) 0%, rgba(119, 75, 211, 0) 70%);
		opacity: 0.7;
	}

	.nebula-b {
		width: 620rpx;
		height: 620rpx;
		right: -250rpx;
		top: 500rpx;
		background: radial-gradient(circle, rgba(51, 107, 176, 0.28) 0%, rgba(51, 107, 176, 0) 70%);
		opacity: 0.75;
	}

	.stars {
		position: absolute;
		left: 0;
		top: 0;
		right: 0;
		bottom: 0;
		background-repeat: repeat;
		animation: starTwinkle 5.5s ease-in-out infinite alternate;
	}

	.stars-a {
		opacity: 0.62;
		background-image:
			radial-gradient(1.6rpx 1.6rpx at 36rpx 48rpx, rgba(255, 245, 219, 0.9) 50%, rgba(255, 245, 219, 0) 52%),
			radial-gradient(1.4rpx 1.4rpx at 132rpx 26rpx, rgba(255, 236, 196, 0.65) 50%, rgba(255, 236, 196, 0) 52%),
			radial-gradient(1.2rpx 1.2rpx at 198rpx 122rpx, rgba(201, 183, 255, 0.7) 50%, rgba(201, 183, 255, 0) 52%),
			radial-gradient(1.8rpx 1.8rpx at 76rpx 186rpx, rgba(255, 247, 226, 0.55) 50%, rgba(255, 247, 226, 0) 52%);
		background-size: 232rpx 246rpx;
	}

	.stars-b {
		opacity: 0.45;
		animation-delay: -2.4s;
		background-image:
			radial-gradient(1.2rpx 1.2rpx at 48rpx 180rpx, rgba(255, 243, 215, 0.8) 50%, rgba(255, 243, 215, 0) 52%),
			radial-gradient(1.8rpx 1.8rpx at 260rpx 80rpx, rgba(224, 208, 255, 0.62) 50%, rgba(224, 208, 255, 0) 52%),
			radial-gradient(1.2rpx 1.2rpx at 160rpx 270rpx, rgba(255, 234, 183, 0.52) 50%, rgba(255, 234, 183, 0) 52%);
		background-size: 346rpx 336rpx;
	}

	.topbar {
		position: relative;
		z-index: 5;
		flex-shrink: 0;
		box-sizing: border-box;
		height: calc(var(--status-bar-height, 0px) + 88rpx);
		padding: var(--status-bar-height, 0px) 28rpx 0;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.topbar-side {
		position: absolute;
		top: var(--status-bar-height, 0px);
		bottom: 0;
		display: flex;
		align-items: center;
	}

	.topbar-left {
		left: 24rpx;
	}

	.topbar-right {
		right: 24rpx;
		justify-content: flex-end;
	}

	.topbar-title {
		font-family: 'Songti SC', 'STSong', 'SimSun', serif;
		font-size: 31rpx;
		font-weight: 600;
		letter-spacing: 5rpx;
		color: rgba(243, 224, 185, 0.85);
	}

	.nav-back {
		width: 68rpx;
		height: 68rpx;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.045);
		border: 1rpx solid rgba(224, 190, 118, 0.2);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.back-chevron {
		width: 16rpx;
		height: 16rpx;
		margin-left: 7rpx;
		border-left: 3rpx solid #f0deb8;
		border-bottom: 3rpx solid #f0deb8;
		transform: rotate(45deg);
	}

	.mini-pill {
		padding: 12rpx 24rpx;
		border-radius: 999rpx;
		border: 1rpx solid rgba(219, 183, 105, 0.28);
		background: rgba(24, 17, 50, 0.57);
		color: rgba(235, 211, 163, 0.9);
		font-size: 22rpx;
		line-height: 1.2;
		white-space: nowrap;
	}

	.mini-pill.active {
		color: #fff1cf;
		border-color: rgba(238, 202, 127, 0.55);
		background: rgba(221, 180, 99, 0.16);
	}

	.mini-pill.silent {
		opacity: 0.55;
	}

	.stage-scroll {
		position: relative;
		z-index: 1;
		flex: 1;
		height: 0;
		min-height: 0;
		box-sizing: border-box;
	}

	.tap-dim {
		opacity: 0.65;
	}

	.eyebrow {
		display: block;
		font-size: 19rpx;
		line-height: 1.4;
		letter-spacing: 5rpx;
		color: rgba(221, 188, 128, 0.55);
		text-transform: uppercase;
	}

	.btn-gold,
	.btn-ghost {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 12rpx;
		box-sizing: border-box;
		height: 82rpx;
		padding: 0 38rpx;
		border-radius: 999rpx;
		font-size: 27rpx;
		font-weight: 600;
		line-height: 1.2;
		white-space: nowrap;
	}

	.btn-gold {
		color: #281b0e;
		background: linear-gradient(135deg, #f4dca4 0%, #d2aa64 100%);
		box-shadow: 0 12rpx 30rpx rgba(184, 132, 54, 0.22);
	}

	.btn-ghost {
		color: #e5cea0;
		border: 1rpx solid rgba(225, 191, 117, 0.3);
		background: rgba(255, 255, 255, 0.035);
		font-weight: 500;
	}

	.btn-gold.disabled {
		opacity: 0.38;
	}

	.btn-arrow {
		font-size: 32rpx;
		line-height: 1;
		margin-left: 4rpx;
	}

	/* ---------------- 首页 ---------------- */
	.home-scroll {
		padding-bottom: 20rpx;
	}

	.home-hero {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		padding: 20rpx 36rpx 0;
	}

	.home-title {
		display: block;
		margin-top: 16rpx;
		font-family: 'Songti SC', 'STSong', 'SimSun', serif;
		font-size: 64rpx;
		line-height: 1.25;
		font-weight: 600;
		letter-spacing: 2rpx;
		color: #f9e8c5;
		text-shadow: 0 0 32rpx rgba(215, 172, 97, 0.22);
	}

	.home-title-second {
		margin-top: 0;
		color: #e8ca8e;
	}

	.home-subtitle {
		display: block;
		margin-top: 18rpx;
		font-size: 23rpx;
		line-height: 1.7;
		letter-spacing: 1rpx;
		color: rgba(236, 219, 190, 0.57);
	}

	.hero-stage {
		position: relative;
		width: 100%;
		height: 458rpx;
		margin-top: 4rpx;
	}

	.hero-aura {
		position: absolute;
		left: 50%;
		top: 50%;
		width: 520rpx;
		height: 520rpx;
		margin-left: -260rpx;
		margin-top: -260rpx;
		border-radius: 50%;
		background: radial-gradient(circle, rgba(153, 105, 238, 0.34) 0%, rgba(108, 67, 191, 0.12) 42%, rgba(88, 51, 166, 0) 70%);
		filter: blur(8rpx);
		animation: breathe 5s ease-in-out infinite;
	}

	.hero-orbit {
		position: absolute;
		left: 50%;
		top: 50%;
		width: 510rpx;
		height: 510rpx;
		margin-left: -255rpx;
		margin-top: -255rpx;
		border-radius: 50%;
		border: 1rpx solid rgba(224, 190, 118, 0.14);
		transform: rotate(-20deg) scaleY(0.63);
	}

	.hero-orbit-small {
		width: 400rpx;
		height: 400rpx;
		margin-left: -200rpx;
		margin-top: -200rpx;
		border-color: rgba(224, 190, 118, 0.09);
		transform: rotate(26deg) scaleY(0.68);
	}

	.hero-card {
		position: absolute;
		width: 230rpx;
		height: 394rpx;
		left: 50%;
		top: 50%;
		border-radius: 20rpx;
		box-shadow: 0 20rpx 48rpx rgba(0, 0, 0, 0.45), 0 0 0 1rpx rgba(232, 197, 123, 0.28);
	}

	.hero-card-a {
		transform: translate(calc(-50% - 182rpx), calc(-50% + 42rpx)) rotate(-19deg) scale(0.88);
		opacity: 0.56;
		z-index: 1;
	}

	.hero-card-b {
		transform: translate(calc(-50% + 182rpx), calc(-50% + 42rpx)) rotate(19deg) scale(0.88);
		opacity: 0.56;
		z-index: 1;
	}

	.hero-card-main {
		z-index: 3;
		transform: translate(-50%, -50%) rotate(-3deg);
		animation: heroFloat 5.5s ease-in-out infinite;
	}

	.hero-rune {
		position: absolute;
		z-index: 4;
		color: rgba(231, 197, 131, 0.68);
		text-shadow: 0 0 22rpx rgba(230, 183, 94, 0.35);
		animation: runeFloat 4.8s ease-in-out infinite;
	}

	.rune-a {
		left: 12%;
		top: 24%;
		font-size: 32rpx;
	}

	.rune-b {
		right: 11%;
		top: 29%;
		font-size: 28rpx;
		animation-delay: -1.2s;
	}

	.rune-c {
		left: 18%;
		bottom: 11%;
		font-size: 38rpx;
		animation-delay: -2s;
	}

	.rune-d {
		right: 18%;
		bottom: 9%;
		font-size: 24rpx;
		animation-delay: -3s;
	}

	.hero-spark {
		position: absolute;
		left: 50%;
		top: 50%;
		width: 14rpx;
		height: 14rpx;
		margin-left: 155rpx;
		margin-top: -188rpx;
		border-radius: 50%;
		background: #f5dfaa;
		box-shadow: 0 0 28rpx 10rpx rgba(236, 189, 96, 0.56);
		animation: breathe 2.8s ease-in-out infinite;
	}

	.home-cta-row {
		display: flex;
		align-items: center;
		gap: 18rpx;
		width: 100%;
		margin-top: 12rpx;
	}

	.home-main-btn {
		flex: 1;
		height: 92rpx;
		font-size: 29rpx;
		letter-spacing: 2rpx;
	}

	.home-daily-btn {
		flex-shrink: 0;
		height: 92rpx;
		padding: 0 30rpx;
		gap: 6rpx;
		font-size: 23rpx;
	}

	.daily-glyph {
		font-size: 30rpx;
		color: #d8b471;
	}

	.home-pillars {
		display: flex;
		align-items: center;
		margin: 40rpx 30rpx 0;
		padding: 22rpx 0;
		border-top: 1rpx solid rgba(223, 184, 106, 0.11);
		border-bottom: 1rpx solid rgba(223, 184, 106, 0.11);
	}

	.home-pillar {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 8rpx;
		font-size: 20rpx;
		line-height: 1.3;
		color: rgba(237, 220, 190, 0.6);
	}

	.pillar-dot {
		font-size: 27rpx;
		color: #d7b574;
	}

	.home-section {
		margin-top: 36rpx;
		padding: 0 30rpx;
	}

	.section-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 18rpx;
	}

	.section-title {
		font-family: 'Songti SC', 'STSong', 'SimSun', serif;
		font-size: 32rpx;
		font-weight: 600;
		letter-spacing: 2rpx;
		color: #f2e0bb;
	}

	.section-link {
		font-size: 21rpx;
		color: rgba(213, 179, 112, 0.68);
	}

	.section-note {
		font-size: 20rpx;
		color: rgba(233, 216, 185, 0.36);
	}

	.quick-spread-scroll {
		width: 100%;
		white-space: nowrap;
	}

	.quick-spread-row {
		display: inline-flex;
		gap: 16rpx;
		padding-bottom: 8rpx;
	}

	.quick-spread {
		display: flex;
		flex-direction: column;
		width: 286rpx;
		min-height: 198rpx;
		padding: 22rpx 22rpx 18rpx;
		box-sizing: border-box;
		border-radius: 26rpx;
		background: linear-gradient(155deg, rgba(37, 26, 73, 0.86) 0%, rgba(16, 11, 35, 0.9) 100%);
		border: 1rpx solid rgba(219, 181, 104, 0.15);
		white-space: normal;
	}

	.quick-spread-top {
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.quick-spread-symbol {
		font-size: 36rpx;
		color: #d9ba7e;
		line-height: 1.2;
	}

	.quick-spread-count {
		font-size: 18rpx;
		color: rgba(223, 189, 119, 0.48);
	}

	.quick-spread-name {
		font-family: 'Songti SC', 'STSong', 'SimSun', serif;
		font-size: 28rpx;
		color: #f2deba;
		margin-top: 10rpx;
		line-height: 1.35;
	}

	.quick-spread-desc {
		margin-top: 8rpx;
		font-size: 20rpx;
		line-height: 1.55;
		color: rgba(236, 221, 191, 0.46);
	}

	.quick-spread-line {
		margin-top: 14rpx;
		width: 42rpx;
		height: 3rpx;
		border-radius: 999rpx;
		background: rgba(219, 177, 95, 0.55);
	}

	.explore-grid {
		display: flex;
		gap: 14rpx;
	}

	.explore-tile {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 22rpx 10rpx;
		border-radius: 24rpx;
		background: rgba(255, 255, 255, 0.032);
		border: 1rpx solid rgba(219, 183, 106, 0.11);
	}

	.explore-icon {
		font-size: 38rpx;
		line-height: 1.3;
		color: #d7b679;
	}

	.explore-name {
		margin-top: 8rpx;
		font-size: 23rpx;
		color: #eedcba;
	}

	.explore-desc {
		margin-top: 5rpx;
		font-size: 17rpx;
		color: rgba(235, 218, 187, 0.4);
		text-align: center;
	}

	.home-disclaimer {
		display: block;
		margin: 38rpx 50rpx 0;
		text-align: center;
		font-size: 19rpx;
		line-height: 1.7;
		color: rgba(230, 213, 183, 0.33);
	}

	.home-bottom-space {
		height: 56rpx;
	}

	/* ---------------- 提问与牌阵 ---------------- */
	.page-heading {
		display: flex;
		flex-direction: column;
		padding: 26rpx 36rpx 18rpx;
	}

	.page-title {
		font-family: 'Songti SC', 'STSong', 'SimSun', serif;
		font-size: 50rpx;
		font-weight: 600;
		line-height: 1.35;
		color: #f6e4bf;
		margin-top: 10rpx;
	}

	.page-subtitle {
		margin-top: 12rpx;
		font-size: 23rpx;
		line-height: 1.7;
		color: rgba(234, 219, 191, 0.55);
	}

	.question-card {
		margin: 12rpx 30rpx 0;
		padding: 22rpx 24rpx 18rpx;
		border-radius: 28rpx;
		background: rgba(19, 13, 41, 0.8);
		border: 1rpx solid rgba(220, 184, 108, 0.24);
		box-shadow: inset 0 0 44rpx rgba(156, 113, 240, 0.055), 0 14rpx 38rpx rgba(0, 0, 0, 0.2);
	}

	.question-input {
		width: 100%;
		min-height: 122rpx;
		box-sizing: border-box;
		font-size: 27rpx;
		line-height: 1.7;
		color: #f4e7d0;
		background-color: transparent;
		border: none;
	}

	.question-ph {
		color: rgba(232, 214, 185, 0.32);
	}

	.question-foot {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-top: 14rpx;
	}

	.question-count {
		font-size: 20rpx;
		color: rgba(231, 214, 184, 0.34);
	}

	.ai-rephrase {
		display: flex;
		align-items: center;
		gap: 8rpx;
		padding: 10rpx 22rpx;
		border-radius: 999rpx;
		font-size: 22rpx;
		color: #dac6fc;
		background: rgba(157, 112, 243, 0.14);
		border: 1rpx solid rgba(187, 151, 255, 0.31);
	}

	.ai-rephrase.disabled {
		opacity: 0.38;
	}

	.ai-spark {
		color: #f1d69a;
	}

	.example-area {
		margin: 22rpx 30rpx 0;
	}

	.example-tabs {
		display: flex;
		gap: 12rpx;
		margin-bottom: 12rpx;
	}

	.example-tab {
		padding: 10rpx 20rpx;
		border-radius: 999rpx;
		font-size: 21rpx;
		color: rgba(235, 219, 186, 0.52);
		border: 1rpx solid transparent;
	}

	.example-tab.active {
		color: #efdaaa;
		background: rgba(219, 180, 103, 0.12);
		border-color: rgba(219, 180, 103, 0.25);
	}

	.example-list {
		display: flex;
		flex-direction: column;
		gap: 9rpx;
	}

	.example-item {
		display: flex;
		align-items: flex-start;
		gap: 12rpx;
		padding: 15rpx 20rpx;
		border-radius: 17rpx;
		background: rgba(255, 255, 255, 0.028);
		border: 1rpx solid rgba(255, 255, 255, 0.045);
	}

	.example-star {
		color: #d8b372;
		font-size: 22rpx;
		line-height: 1.5;
	}

	.example-text {
		flex: 1;
		font-size: 23rpx;
		line-height: 1.55;
		color: rgba(239, 225, 198, 0.74);
	}

	.spread-head {
		margin: 34rpx 30rpx 0;
	}

	.spread-grid {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		margin: 8rpx 30rpx 0;
	}

	.spread-pick {
		position: relative;
		display: flex;
		align-items: flex-start;
		gap: 12rpx;
		width: 49%;
		margin-bottom: 14rpx;
		padding: 18rpx 14rpx;
		box-sizing: border-box;
		border-radius: 23rpx;
		background: rgba(18, 13, 38, 0.68);
		border: 1rpx solid rgba(217, 182, 104, 0.13);
	}

	.spread-pick.selected {
		background: linear-gradient(155deg, rgba(56, 38, 97, 0.77), rgba(26, 17, 52, 0.9));
		border-color: rgba(231, 194, 119, 0.6);
		box-shadow: 0 0 36rpx rgba(197, 148, 67, 0.12);
	}

	.spread-symbol-box {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 54rpx;
		height: 54rpx;
		border-radius: 17rpx;
		font-size: 28rpx;
		color: #d9b879;
		background: rgba(214, 178, 102, 0.1);
		border: 1rpx solid rgba(214, 178, 102, 0.2);
	}

	.spread-pick-main {
		display: flex;
		flex-direction: column;
		flex: 1;
		min-width: 0;
	}

	.spread-pick-name {
		font-family: 'Songti SC', 'STSong', 'SimSun', serif;
		font-size: 24rpx;
		line-height: 1.4;
		color: #f2dfbb;
	}

	.spread-pick.selected .spread-pick-name {
		padding-right: 22rpx;
	}

	.spread-pick-desc {
		min-height: 52rpx;
		margin-top: 5rpx;
		font-size: 18rpx;
		line-height: 1.5;
		color: rgba(233, 219, 191, 0.46);
	}

	.spread-pick-count {
		margin-top: 7rpx;
		font-size: 17rpx;
		color: rgba(218, 184, 112, 0.55);
	}

	.spread-tick {
		position: absolute;
		right: -1rpx;
		top: -1rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 40rpx;
		height: 40rpx;
		border-radius: 0 23rpx 0 18rpx;
		background: rgba(231, 194, 122, 0.2);
		font-size: 21rpx;
		color: #f4d99e;
	}

	.form-actions {
		display: flex;
		flex-direction: column;
		align-items: center;
		margin: 20rpx 30rpx 0;
	}

	.big-btn {
		width: 100%;
		height: 94rpx;
		font-size: 30rpx;
		letter-spacing: 2rpx;
	}

	.form-note {
		margin-top: 16rpx;
		font-size: 19rpx;
		letter-spacing: 1rpx;
		color: rgba(231, 215, 183, 0.35);
	}

	.form-bottom-space {
		height: 56rpx;
	}

	/* ---------------- 抽牌 ---------------- */
	.draw-body {
		position: relative;
		z-index: 1;
		flex: 1;
		min-height: 0;
		display: flex;
		flex-direction: column;
	}

	.draw-head {
		flex-shrink: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 10rpx 34rpx 0;
		text-align: center;
	}

	.draw-title {
		margin-top: 6rpx;
		font-family: 'Songti SC', 'STSong', 'SimSun', serif;
		font-size: 39rpx;
		line-height: 1.35;
		color: #f4e2bc;
	}

	.draw-question {
		max-width: 620rpx;
		margin-top: 6rpx;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
		font-size: 21rpx;
		line-height: 1.5;
		color: rgba(235, 219, 190, 0.5);
	}

	.slot-strip {
		flex-shrink: 0;
		width: 100%;
		margin-top: 14rpx;
		white-space: nowrap;
	}

	.slots-row {
		display: inline-flex;
		align-items: flex-start;
		gap: 14rpx;
		padding: 0 24rpx;
	}

	.slots-row.compact {
		gap: 8rpx;
		padding: 0 18rpx;
	}

	.slot {
		display: flex;
		flex-direction: column;
		align-items: center;
		flex-shrink: 0;
		width: 90rpx;
	}

	.slots-row.compact .slot {
		width: 74rpx;
	}

	.slots-row.single .slot {
		width: 146rpx;
	}

	.slot-position {
		display: block;
		box-sizing: border-box;
		width: 100%;
		height: 42rpx;
		overflow: hidden;
		text-align: center;
		font-size: 17rpx;
		line-height: 1.3;
		color: rgba(232, 212, 175, 0.68);
	}

	.slot-card {
		position: relative;
		width: 78rpx;
		height: 134rpx;
		perspective: 600rpx;
	}

	.slots-row.compact .slot-card {
		width: 64rpx;
		height: 110rpx;
	}

	.slots-row.single .slot-card {
		width: 120rpx;
		height: 206rpx;
		perspective: 900rpx;
	}

	.slot-empty {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		width: 100%;
		height: 100%;
		box-sizing: border-box;
		border-radius: 11rpx;
		border: 1rpx dashed rgba(218, 183, 112, 0.27);
		background: rgba(255, 255, 255, 0.014);
		color: rgba(218, 183, 112, 0.38);
	}

	.slot-plus {
		font-size: 30rpx;
		line-height: 1;
	}

	.slot-order {
		margin-top: 8rpx;
		font-size: 17rpx;
	}

	.slot-flip {
		position: relative;
		width: 100%;
		height: 100%;
		transform-style: preserve-3d;
		transition: transform 0.75s cubic-bezier(0.2, 0.75, 0.2, 1);
	}

	.slot-card.flipped .slot-flip {
		transform: rotateY(180deg);
	}

	.slot-back,
	.slot-front {
		position: absolute;
		left: 0;
		top: 0;
		width: 100%;
		height: 100%;
		border-radius: 11rpx;
		overflow: hidden;
		backface-visibility: hidden;
		-webkit-backface-visibility: hidden;
		box-shadow: 0 8rpx 20rpx rgba(0, 0, 0, 0.32), 0 0 0 1rpx rgba(232, 198, 125, 0.28);
	}

	.slot-front {
		transform: rotateY(180deg);
	}

	.slot-card.reversedSlot .slot-front {
		transform: rotateY(180deg) rotate(180deg);
	}

	.slot-name {
		display: block;
		max-width: 100%;
		margin-top: 6rpx;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
		font-size: 15rpx;
		color: #d9be89;
	}

	.slot-wait {
		margin-top: 6rpx;
		font-size: 15rpx;
		color: rgba(231, 213, 182, 0.32);
	}

	.ring-hint-row {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 20rpx;
		padding: 12rpx 34rpx 0;
	}

	.ring-hint {
		font-size: 22rpx;
		line-height: 1.4;
		color: rgba(239, 225, 199, 0.73);
	}

	.ring-progress {
		flex-shrink: 0;
		font-family: 'Songti SC', 'STSong', 'SimSun', serif;
		font-size: 23rpx;
		letter-spacing: 2rpx;
		color: #d9b571;
	}

	.ring-stage {
		position: relative;
		flex: 1;
		min-height: 0;
		overflow: hidden;
	}

	.ring-aura {
		position: absolute;
		left: 50%;
		top: 54%;
		width: 560rpx;
		height: 440rpx;
		margin-left: -280rpx;
		margin-top: -220rpx;
		border-radius: 50%;
		background: radial-gradient(ellipse, rgba(115, 77, 217, 0.28) 0%, rgba(57, 32, 120, 0.12) 46%, rgba(49, 25, 104, 0) 72%);
		filter: blur(12rpx);
		animation: breathe 5.4s ease-in-out infinite;
	}

	.ring-orbit {
		position: absolute;
		left: 50%;
		top: 54%;
		width: 548rpx;
		height: 548rpx;
		margin-left: -274rpx;
		margin-top: -274rpx;
		border-radius: 50%;
		border: 1rpx solid rgba(217, 182, 108, 0.1);
		transform: rotate(-14deg) scaleY(0.62);
	}

	.ring-orbit-b {
		width: 414rpx;
		height: 414rpx;
		margin-left: -207rpx;
		margin-top: -207rpx;
		border-color: rgba(217, 182, 108, 0.075);
		border-style: dashed;
		transform: rotate(24deg) scaleY(0.58);
	}

	.ring-star {
		position: absolute;
		z-index: 2;
		font-size: 28rpx;
		color: rgba(229, 197, 132, 0.56);
		text-shadow: 0 0 16rpx rgba(229, 196, 128, 0.38);
		animation: starTwinkle 4.2s ease-in-out infinite alternate;
	}

	.ring-star-a {
		left: 9%;
		top: 16%;
	}

	.ring-star-b {
		right: 10%;
		top: 21%;
		font-size: 24rpx;
		animation-delay: -1.7s;
	}

	.ring-star-c {
		left: 15%;
		bottom: 23%;
		font-size: 23rpx;
		animation-delay: -2.8s;
	}

	.ring-star-d {
		right: 15%;
		bottom: 16%;
		font-size: 32rpx;
		animation-delay: -0.8s;
	}

	.ring-world {
		position: absolute;
		left: 0;
		top: 0;
		width: 100%;
		height: 100%;
		touch-action: none;
	}

	.ring-card {
		position: absolute;
		left: 50%;
		top: 54%;
		width: 132rpx;
		height: 224rpx;
		transform-origin: center center;
		will-change: transform, opacity;
		transition: opacity 0.22s ease;
	}

	.ring-card-inner {
		width: 100%;
		height: 100%;
		border-radius: 12rpx;
		overflow: hidden;
		background: #16102c;
		box-shadow: 0 10rpx 28rpx rgba(0, 0, 0, 0.4), 0 0 0 1rpx rgba(231, 198, 128, 0.28);
		transition: transform 0.22s ease, box-shadow 0.22s ease;
	}

	.ring-card-back {
		display: block;
		width: 100%;
		height: 100%;
	}

	.ring-card.is-hover {
		z-index: 400 !important;
	}

	.ring-card.is-hover .ring-card-inner {
		transform: translateY(-16rpx) scale(1.1);
		box-shadow: 0 0 0 2rpx rgba(242, 213, 151, 0.88), 0 0 38rpx rgba(226, 180, 94, 0.34), 0 22rpx 42rpx rgba(0, 0, 0, 0.5);
	}

	.ring-card.is-picked {
		opacity: 0 !important;
		pointer-events: none;
	}

	.hand-host {
		position: absolute;
		left: 18rpx;
		top: 18rpx;
		width: 170rpx;
		height: 128rpx;
		border-radius: 20rpx;
		overflow: hidden;
		background: rgba(8, 5, 20, 0.9);
		border: 1rpx solid rgba(225, 190, 119, 0.4);
		box-shadow: 0 10rpx 30rpx rgba(0, 0, 0, 0.35);
		z-index: 50;
		pointer-events: none;
	}

	.hand-badge {
		position: absolute;
		left: 18rpx;
		top: 156rpx;
		z-index: 51;
		display: flex;
		align-items: center;
		gap: 8rpx;
		padding: 7rpx 14rpx;
		border-radius: 999rpx;
		background: rgba(10, 7, 25, 0.76);
		border: 1rpx solid rgba(224, 190, 117, 0.2);
		font-size: 18rpx;
		color: #ead4a8;
		pointer-events: none;
	}

	.hand-dot {
		width: 10rpx;
		height: 10rpx;
		border-radius: 50%;
		background: #d9b66f;
		box-shadow: 0 0 12rpx rgba(233, 191, 103, 0.7);
		animation: breathe 1.5s ease-in-out infinite;
	}

	.hand-cursor {
		position: fixed;
		left: 0;
		top: 0;
		z-index: 700;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 64rpx;
		height: 64rpx;
		transform: translate(-50%, -50%);
		will-change: transform;
		/* 会话内常驻节点，未拿到有效坐标前隐藏，避免在 (0,0) 闪现；位置由 transform 控制 */
		opacity: 0;
		pointer-events: none;
	}

	.hand-cursor.is-visible {
		opacity: 1;
	}

	.hand-cursor-ring {
		width: 64rpx;
		height: 64rpx;
		border-radius: 50%;
		border: 2rpx solid rgba(247, 217, 153, 0.93);
		box-shadow: 0 0 24rpx rgba(241, 200, 120, 0.55), inset 0 0 14rpx rgba(255, 233, 186, 0.22);
		animation: cursorPulse 1.2s ease-in-out infinite;
	}

	.hand-cursor-label {
		position: absolute;
		top: 66rpx;
		left: 50%;
		transform: translateX(-50%);
		padding: 4rpx 12rpx;
		border-radius: 999rpx;
		background: rgba(12, 8, 26, 0.86);
		font-size: 18rpx;
		color: #ecd29b;
		white-space: nowrap;
	}

	/* App 手势模式：摄像头、MediaPipe 同在 WebView 里跑，暂停装饰动画并把星云降级为静态渐变，给识别让出 GPU。 */
	.wisdom-page.hand-mode-on .nebula,
	.wisdom-page.hand-mode-on .stars,
	.wisdom-page.hand-mode-on .hero-aura,
	.wisdom-page.hand-mode-on .hero-rune,
	.wisdom-page.hand-mode-on .hero-card-main,
	.wisdom-page.hand-mode-on .hero-spark,
	.wisdom-page.hand-mode-on .ring-aura,
	.wisdom-page.hand-mode-on .ring-star,
	.wisdom-page.hand-mode-on .hand-dot,
	.wisdom-page.hand-mode-on .hand-cursor-ring {
		animation: none;
	}

	.wisdom-page.hand-mode-on .nebula {
		filter: none;
		-webkit-filter: none;
		opacity: 0.42;
	}

	/* 检测帧率有限（约 8~20fps）时，用合成层 transform 补间让圆环和指针保持顺滑；
	   补间时长随实际检测颗粒度通过 --hand-follow-ms 自适应，避免固定时长在稀疏帧下露跳变、
	   在细密帧下又徒增拖后感。只用 transform/opacity，不触发 layout。 */
	.wisdom-page.hand-mode-on .ring-card {
		transition: transform var(--hand-follow-ms, 100ms) linear, opacity 0.22s ease;
	}

	.wisdom-page.hand-mode-on .hand-cursor {
		transition: opacity 0.2s ease, transform var(--hand-follow-ms, 90ms) linear;
	}

	.draw-footer {
		flex-shrink: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 8rpx 34rpx calc(24rpx + env(safe-area-inset-bottom));
	}

	.draw-reveal-btn {
		width: 100%;
		height: 92rpx;
		font-size: 28rpx;
		letter-spacing: 2rpx;
	}

	.btn-spinner {
		width: 30rpx;
		height: 30rpx;
		border-radius: 50%;
		border: 2rpx solid rgba(40, 27, 14, 0.25);
		border-top-color: #281b0e;
		animation: spin 0.9s linear infinite;
	}

	.draw-sub-row {
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 46rpx;
		margin-top: 8rpx;
	}

	.draw-reset {
		font-size: 21rpx;
		color: rgba(229, 209, 168, 0.55);
		text-decoration: underline;
	}

	.draw-error {
		max-width: 600rpx;
		text-align: center;
		font-size: 21rpx;
		line-height: 1.5;
		color: #f3b0b0;
	}

	.hand-off-tip {
		font-size: 19rpx;
		color: rgba(231, 214, 180, 0.34);
	}

	.hand-error-toast {
		position: absolute;
		left: 50%;
		top: 112rpx;
		z-index: 80;
		max-width: 620rpx;
		padding: 14rpx 24rpx;
		border-radius: 18rpx;
		transform: translateX(-50%);
		text-align: center;
		font-size: 22rpx;
		line-height: 1.5;
		color: #f6c1c1;
		background: rgba(55, 22, 33, 0.93);
		border: 1rpx solid rgba(247, 142, 142, 0.3);
	}

	/* ---------------- 解读 ---------------- */
	.reading-scroll {
		padding-bottom: 20rpx;
	}

	.reading-intro {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		padding: 26rpx 36rpx 8rpx;
	}

	.reading-title {
		margin-top: 12rpx;
		font-family: 'Songti SC', 'STSong', 'SimSun', serif;
		font-size: 46rpx;
		font-weight: 600;
		line-height: 1.4;
		color: #f7e4be;
	}

	.reading-question {
		max-width: 650rpx;
		margin-top: 18rpx;
		padding: 15rpx 26rpx;
		border-radius: 20rpx;
		font-size: 24rpx;
		line-height: 1.6;
		color: rgba(240, 226, 201, 0.8);
		background: rgba(255, 255, 255, 0.033);
		border: 1rpx solid rgba(219, 183, 106, 0.14);
	}

	.quote-mark {
		color: #d7b46f;
		font-size: 30rpx;
	}

	.reading-meta {
		margin-top: 14rpx;
		font-size: 20rpx;
		letter-spacing: 1rpx;
		color: rgba(228, 208, 172, 0.36);
	}

	/* 基础解读标识 */
	.reading-tag {
		display: inline-block;
		align-self: flex-start;
		margin-top: 14rpx;
		padding: 6rpx 18rpx;
		border-radius: 999rpx;
		font-size: 20rpx;
		color: #d7b46f;
		background: rgba(219, 183, 106, 0.12);
		border: 1rpx solid rgba(219, 183, 106, 0.3);
	}

	/* AI 解读升级引导 */
	.ai-upgrade {
		margin-top: 26rpx;
		padding: 28rpx;
		border-radius: 24rpx;
		background: rgba(219, 183, 106, 0.08);
		border: 1rpx solid rgba(219, 183, 106, 0.22);
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.ai-upgrade-tip {
		font-size: 22rpx;
		line-height: 1.7;
		text-align: center;
		color: rgba(228, 208, 172, 0.7);
	}

	.ai-upgrade-btn {
		margin-top: 22rpx;
		min-width: 280rpx;
		display: flex;
		justify-content: center;
	}

	.reading-cards-strip {
		width: 100%;
		margin-top: 12rpx;
		white-space: nowrap;
	}

	.reading-cards-row {
		display: inline-flex;
		align-items: flex-end;
		gap: 20rpx;
		padding: 8rpx 34rpx 14rpx;
	}

	.reading-card {
		display: flex;
		flex-direction: column;
		align-items: center;
		flex-shrink: 0;
		width: 190rpx;
	}

	.reading-cards-row.compact .reading-card {
		width: 150rpx;
	}

	.rc-position {
		display: block;
		width: 100%;
		height: 44rpx;
		overflow: hidden;
		text-align: center;
		font-size: 20rpx;
		line-height: 1.25;
		color: rgba(232, 214, 179, 0.52);
	}

	.rc-art {
		position: relative;
		width: 170rpx;
		height: 292rpx;
		border-radius: 18rpx;
		overflow: hidden;
		background: #0e0b20;
		box-shadow: 0 14rpx 34rpx rgba(0, 0, 0, 0.32), 0 0 0 1rpx rgba(235, 201, 132, 0.35);
	}

	.reading-cards-row.compact .rc-art {
		width: 130rpx;
		height: 223rpx;
		border-radius: 14rpx;
	}

	.rc-art image {
		display: block;
		width: 100%;
		height: 100%;
	}

	.reversedImage {
		transform: rotate(180deg);
	}

	.rc-orient-tag {
		position: absolute;
		right: 8rpx;
		bottom: 8rpx;
		padding: 4rpx 12rpx;
		border-radius: 999rpx;
		font-size: 17rpx;
		color: #efd9a9;
		background: rgba(14, 9, 27, 0.8);
		border: 1rpx solid rgba(231, 199, 132, 0.35);
	}

	.rc-name {
		display: block;
		max-width: 100%;
		margin-top: 14rpx;
		text-align: center;
		white-space: normal;
		font-family: 'Songti SC', 'STSong', 'SimSun', serif;
		font-size: 25rpx;
		line-height: 1.3;
		color: #f1ddaf;
	}

	.reading-cards-row.compact .rc-name {
		font-size: 21rpx;
	}

	.rc-en {
		display: block;
		max-width: 100%;
		margin-top: 4rpx;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
		font-size: 16rpx;
		text-align: center;
		color: rgba(227, 210, 178, 0.35);
	}

	.reading-loading {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 60rpx 40rpx 80rpx;
	}

	.mystic-loader {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 140rpx;
		height: 140rpx;
		margin-bottom: 22rpx;
	}

	.loader-orbit {
		position: absolute;
		left: 0;
		top: 0;
		right: 0;
		bottom: 0;
		border-radius: 50%;
		border: 2rpx solid rgba(217, 182, 106, 0.18);
		border-top-color: #e5c482;
		border-right-color: rgba(185, 140, 237, 0.7);
		animation: spin 1.6s linear infinite;
	}

	.loader-core {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 86rpx;
		height: 86rpx;
		border-radius: 50%;
		font-size: 36rpx;
		color: #e7c789;
		background: radial-gradient(circle, rgba(129, 92, 205, 0.35) 0%, rgba(19, 12, 44, 0.4) 100%);
		border: 1rpx solid rgba(220, 183, 107, 0.2);
		animation: breathe 2.4s ease-in-out infinite;
	}

	.loading-title {
		font-family: 'Songti SC', 'STSong', 'SimSun', serif;
		font-size: 30rpx;
		color: #f0dfbc;
	}

	.loading-sub {
		margin-top: 12rpx;
		font-size: 21rpx;
		color: rgba(235, 219, 190, 0.45);
	}

	.reading-block {
		margin: 24rpx 30rpx 0;
		padding: 28rpx 26rpx;
		border-radius: 30rpx;
		background: rgba(19, 13, 41, 0.76);
		border: 1rpx solid rgba(217, 182, 106, 0.14);
		box-shadow: inset 0 0 50rpx rgba(151, 109, 228, 0.035);
	}

	.summary-block {
		background: linear-gradient(155deg, rgba(53, 36, 89, 0.67) 0%, rgba(20, 13, 41, 0.86) 100%);
		border-color: rgba(224, 189, 114, 0.3);
	}

	.block-label {
		display: block;
		margin-bottom: 14rpx;
		font-family: 'Songti SC', 'STSong', 'SimSun', serif;
		font-size: 28rpx;
		letter-spacing: 2rpx;
		color: #e7c78b;
	}

	.block-text,
	.advice-text {
		display: block;
		font-size: 26rpx;
		line-height: 1.9;
		letter-spacing: 0.5rpx;
		color: rgba(243, 232, 210, 0.88);
	}

	.card-reading {
		padding: 22rpx 0;
		border-top: 1rpx solid rgba(217, 182, 106, 0.1);
	}

	.block-label + .card-reading {
		padding-top: 10rpx;
		border-top: none;
	}

	.card-reading:last-child {
		padding-bottom: 0;
	}

	.card-reading-head {
		display: flex;
		align-items: center;
		gap: 12rpx;
		margin-bottom: 10rpx;
	}

	.cr-index {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 34rpx;
		height: 34rpx;
		border-radius: 50%;
		font-size: 18rpx;
		color: #d8b373;
		background: rgba(217, 181, 106, 0.13);
	}

	.cr-position {
		font-size: 22rpx;
		color: #e5cc97;
	}

	.cr-name {
		margin-left: auto;
		font-family: 'Songti SC', 'STSong', 'SimSun', serif;
		font-size: 21rpx;
		color: rgba(238, 222, 190, 0.5);
	}

	.cr-text {
		display: block;
		font-size: 24rpx;
		line-height: 1.85;
		color: rgba(242, 231, 211, 0.76);
	}

	.advice-block {
		background: linear-gradient(160deg, rgba(47, 33, 82, 0.65) 0%, rgba(20, 13, 41, 0.82) 100%);
		border-color: rgba(225, 190, 117, 0.25);
	}

	.advice-text {
		color: #f0ddb5;
	}

	.reading-disclaimer {
		display: block;
		margin: 24rpx 44rpx 0;
		text-align: center;
		font-size: 19rpx;
		line-height: 1.65;
		color: rgba(230, 213, 182, 0.3);
	}

	.reading-actions {
		display: flex;
		gap: 18rpx;
		margin: 26rpx 30rpx 0;
	}

	.reading-actions .btn-gold,
	.reading-actions .btn-ghost {
		flex: 1;
		height: 84rpx;
		padding: 0;
		font-size: 26rpx;
	}

	.reading-failed {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 54rpx 40rpx;
		text-align: center;
	}

	.failed-symbol {
		font-size: 76rpx;
		color: rgba(221, 184, 105, 0.35);
	}

	.failed-title {
		margin-top: 10rpx;
		font-family: 'Songti SC', 'STSong', 'SimSun', serif;
		font-size: 30rpx;
		color: #f1dcb2;
	}

	.failed-sub {
		margin: 12rpx 0 26rpx;
		font-size: 22rpx;
		line-height: 1.6;
		color: rgba(237, 219, 184, 0.45);
	}

	.reading-bottom-space {
		height: 54rpx;
	}

	/* ---------------- 记录 / 牌库列表 ---------------- */
	.list-state {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 100rpx 30rpx;
		font-size: 23rpx;
		color: rgba(235, 220, 190, 0.5);
	}

	.small-spinner {
		width: 48rpx;
		height: 48rpx;
		margin-bottom: 18rpx;
		border-radius: 50%;
		border: 2rpx solid rgba(223, 188, 115, 0.2);
		border-top-color: #e0ba76;
		animation: spin 1s linear infinite;
	}

	.list-empty {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 86rpx 40rpx 46rpx;
		text-align: center;
	}

	.empty-symbol {
		font-size: 82rpx;
		line-height: 1.3;
		color: rgba(222, 184, 110, 0.35);
	}

	.empty-title {
		margin-top: 12rpx;
		font-family: 'Songti SC', 'STSong', 'SimSun', serif;
		font-size: 32rpx;
		color: #efd9ad;
	}

	.empty-sub {
		margin-top: 10rpx;
		font-size: 22rpx;
		line-height: 1.7;
		color: rgba(236, 220, 189, 0.45);
	}

	.empty-btn {
		margin-top: 28rpx;
		padding: 0 46rpx;
	}

	.history-list {
		display: flex;
		flex-direction: column;
		gap: 15rpx;
		margin: 8rpx 30rpx 0;
	}

	.history-item {
		display: flex;
		align-items: center;
		gap: 16rpx;
		padding: 20rpx 18rpx;
		border-radius: 26rpx;
		background: rgba(20, 14, 42, 0.72);
		border: 1rpx solid rgba(217, 182, 106, 0.13);
	}

	.history-item.opening {
		opacity: 0.55;
	}

	.history-art {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		width: 156rpx;
		height: 102rpx;
	}

	.history-mini {
		flex-shrink: 0;
		width: 64rpx;
		height: 110rpx;
		margin-left: -14rpx;
		border-radius: 8rpx;
		box-shadow: 0 4rpx 14rpx rgba(0, 0, 0, 0.32), 0 0 0 1rpx rgba(229, 194, 123, 0.25);
	}

	.history-mini:first-child {
		margin-left: 0;
	}

	.history-mini.rev {
		transform: rotate(180deg);
	}

	.history-main {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}

	.history-question {
		display: -webkit-box;
		overflow: hidden;
		-webkit-line-clamp: 2;
		-webkit-box-orient: vertical;
		font-family: 'Songti SC', 'STSong', 'SimSun', serif;
		font-size: 25rpx;
		line-height: 1.5;
		color: #f0dfbc;
	}

	.history-meta {
		margin-top: 8rpx;
		font-size: 19rpx;
		color: rgba(231, 214, 181, 0.4);
	}

	.history-pending {
		margin-top: 4rpx;
		font-size: 18rpx;
		color: #d4a66e;
	}

	.history-arrow {
		padding-left: 4rpx;
		font-size: 40rpx;
		color: rgba(224, 193, 125, 0.45);
	}

	.history-note {
		display: block;
		margin-top: 24rpx;
		text-align: center;
		font-size: 19rpx;
		color: rgba(231, 214, 182, 0.28);
	}

	.history-bottom-space {
		height: 40rpx;
	}

	/* ---------------- 牌库 ---------------- */
	.library-search {
		display: flex;
		align-items: center;
		gap: 10rpx;
		height: 76rpx;
		margin: 8rpx 30rpx 0;
		padding: 0 24rpx;
		border-radius: 999rpx;
		background: rgba(255, 255, 255, 0.035);
		border: 1rpx solid rgba(217, 182, 105, 0.16);
	}

	.search-glyph {
		font-size: 30rpx;
		color: rgba(225, 191, 116, 0.55);
	}

	.library-search-input {
		flex: 1;
		height: 76rpx;
		padding: 0;
		box-sizing: border-box;
		background-color: transparent;
		border: none;
		outline: none;
		font-size: 24rpx;
		color: #f1e3c9;
	}

	.library-search-ph {
		color: rgba(234, 216, 184, 0.3);
	}

	.library-tabs {
		width: 100%;
		margin-top: 16rpx;
		white-space: nowrap;
	}

	.library-tabs-row {
		display: inline-flex;
		gap: 12rpx;
		padding: 0 30rpx;
	}

	.library-tab {
		padding: 12rpx 24rpx;
		border-radius: 999rpx;
		font-size: 22rpx;
		color: rgba(236, 219, 184, 0.5);
		background: rgba(255, 255, 255, 0.025);
		border: 1rpx solid transparent;
	}

	.library-tab.active {
		color: #f0d7a2;
		background: rgba(219, 180, 102, 0.15);
		border-color: rgba(219, 180, 102, 0.3);
	}

	.library-grid {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		margin: 20rpx 30rpx 0;
	}

	.library-card {
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 31.4%;
		margin-bottom: 26rpx;
	}

	.library-art {
		width: 100%;
		height: 356rpx;
		overflow: hidden;
		border-radius: 14rpx;
		border: 1rpx solid rgba(222, 188, 117, 0.25);
		box-shadow: 0 10rpx 26rpx rgba(0, 0, 0, 0.28);
		background: #0e0b20;
	}

	.library-art image {
		display: block;
		width: 100%;
		height: 100%;
	}

	.library-card-name {
		margin-top: 10rpx;
		font-family: 'Songti SC', 'STSong', 'SimSun', serif;
		font-size: 23rpx;
		line-height: 1.3;
		text-align: center;
		color: #eed9ae;
	}

	.library-card-en {
		max-width: 100%;
		margin-top: 4rpx;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
		font-size: 14rpx;
		color: rgba(230, 212, 176, 0.3);
	}

	.library-empty {
		padding-top: 60rpx;
	}

	.library-source {
		display: block;
		margin: 12rpx 36rpx 0;
		text-align: center;
		font-size: 17rpx;
		line-height: 1.6;
		color: rgba(229, 210, 172, 0.24);
	}

	.library-bottom-space {
		height: 48rpx;
	}

	.lost-state {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 100rpx 30rpx;
	}

	/* ---------------- 弹层 ---------------- */
	.modal-mask {
		position: fixed;
		left: 0;
		top: 0;
		right: 0;
		bottom: 0;
		z-index: 600;
		display: flex;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
		padding: 40rpx 30rpx;
		background: rgba(3, 2, 8, 0.78);
		-webkit-backdrop-filter: blur(14rpx);
		backdrop-filter: blur(14rpx);
	}

	.modal-panel {
		position: relative;
		background: linear-gradient(160deg, #1c133c 0%, #0c0820 100%);
		border: 1rpx solid rgba(226, 190, 114, 0.28);
		border-radius: 34rpx;
		box-shadow: 0 24rpx 80rpx rgba(0, 0, 0, 0.6), 0 0 80rpx rgba(126, 86, 210, 0.14);
	}

	.modal-close {
		position: absolute;
		right: 20rpx;
		top: 18rpx;
		z-index: 5;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 62rpx;
		height: 62rpx;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.045);
		border: 1rpx solid rgba(225, 193, 125, 0.16);
		font-size: 40rpx;
		line-height: 1;
		color: #d8c296;
	}

	.library-detail {
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: 650rpx;
		max-height: 88vh;
		overflow: hidden;
		box-sizing: border-box;
		padding: 30rpx 24rpx 0;
	}

	.library-detail-scroll {
		width: 100%;
		height: 80vh;
	}

	.detail-card-img {
		display: block;
		width: 260rpx;
		height: 446rpx;
		margin: 12rpx auto 0;
		border-radius: 20rpx;
		box-shadow: 0 0 0 1rpx rgba(235, 203, 134, 0.35), 0 0 50rpx rgba(221, 174, 90, 0.18);
	}

	.detail-name {
		display: block;
		margin-top: 22rpx;
		text-align: center;
		font-family: 'Songti SC', 'STSong', 'SimSun', serif;
		font-size: 42rpx;
		color: #f5e0b6;
	}

	.detail-en {
		display: block;
		margin-top: 4rpx;
		text-align: center;
		font-size: 20rpx;
		letter-spacing: 1rpx;
		color: rgba(231, 214, 181, 0.38);
	}

	.detail-tags {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 10rpx;
		margin-top: 16rpx;
	}

	.detail-tags text {
		padding: 6rpx 15rpx;
		border-radius: 999rpx;
		font-size: 18rpx;
		color: rgba(233, 216, 180, 0.58);
		background: rgba(255, 255, 255, 0.035);
	}

	.meaning-block {
		margin-top: 22rpx;
		padding: 22rpx;
		border-radius: 22rpx;
		background: rgba(255, 255, 255, 0.03);
		border: 1rpx solid rgba(217, 182, 104, 0.1);
	}

	.reversed-mean {
		background: rgba(112, 67, 164, 0.06);
	}

	.meaning-label {
		display: block;
		font-family: 'Songti SC', 'STSong', 'SimSun', serif;
		font-size: 25rpx;
		color: #dfc58e;
	}

	.keyword-row {
		display: flex;
		flex-wrap: wrap;
		gap: 9rpx;
		margin-top: 12rpx;
	}

	.keyword {
		padding: 6rpx 16rpx;
		border-radius: 999rpx;
		font-size: 20rpx;
		color: #d5bb8b;
		background: rgba(216, 180, 104, 0.1);
		border: 1rpx solid rgba(216, 180, 104, 0.14);
	}

	.meaning-text {
		display: block;
		margin-top: 14rpx;
		font-size: 24rpx;
		line-height: 1.85;
		color: rgba(242, 231, 211, 0.78);
	}

	.detail-bottom-space {
		height: 32rpx;
	}

	.daily-panel {
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 100%;
		max-width: 650rpx;
		max-height: 92vh;
		overflow-y: auto;
		box-sizing: border-box;
		padding: 50rpx 30rpx 32rpx;
		text-align: center;
	}

	.daily-eyebrow {
		font-size: 20rpx;
		letter-spacing: 3rpx;
		color: rgba(220, 190, 134, 0.55);
	}

	.daily-state {
		padding: 70rpx 20rpx;
	}

	.daily-card-stage {
		width: 224rpx;
		height: 384rpx;
		margin-top: 26rpx;
		perspective: 1200rpx;
	}

	.daily-card-inner {
		position: relative;
		width: 100%;
		height: 100%;
		border-radius: 18rpx;
		transform-style: preserve-3d;
		transition: transform 1.1s cubic-bezier(0.2, 0.75, 0.2, 1);
	}

	.daily-card-stage.flipped .daily-card-inner {
		transform: rotateY(180deg);
	}

	.daily-face {
		position: absolute;
		left: 0;
		top: 0;
		width: 100%;
		height: 100%;
		border-radius: 18rpx;
		overflow: hidden;
		backface-visibility: hidden;
		-webkit-backface-visibility: hidden;
		box-shadow: 0 0 0 1rpx rgba(236, 201, 125, 0.35), 0 24rpx 50rpx rgba(0, 0, 0, 0.4);
	}

	.daily-front {
		transform: rotateY(180deg);
	}

	.daily-front.reversedImage {
		transform: rotateY(180deg) rotate(180deg);
	}

	.daily-name {
		margin-top: 22rpx;
		font-family: 'Songti SC', 'STSong', 'SimSun', serif;
		font-size: 38rpx;
		color: #f4dfb7;
	}

	.daily-orient {
		margin-top: 6rpx;
		font-size: 20rpx;
		color: rgba(228, 208, 173, 0.45);
	}

	.daily-keywords {
		justify-content: center;
	}

	.daily-meaning {
		display: block;
		margin-top: 16rpx;
		text-align: left;
		font-size: 24rpx;
		line-height: 1.85;
		color: rgba(241, 229, 207, 0.8);
	}

	.daily-note {
		display: block;
		margin-top: 12rpx;
		font-size: 19rpx;
		line-height: 1.6;
		color: rgba(228, 208, 171, 0.33);
	}

	.daily-ok {
		margin-top: 22rpx;
		padding: 0 56rpx;
	}

	.hand-tutorial {
		width: 100%;
		max-width: 650rpx;
		box-sizing: border-box;
		padding: 40rpx 28rpx 28rpx;
		text-align: center;
	}

	.tutorial-title {
		display: block;
		margin-top: 8rpx;
		font-family: 'Songti SC', 'STSong', 'SimSun', serif;
		font-size: 40rpx;
		color: #f4deb3;
	}

	.tutorial-sub {
		display: block;
		margin-top: 6rpx;
		font-size: 22rpx;
		color: rgba(234, 218, 186, 0.5);
	}

	.gesture-grid {
		display: flex;
		gap: 12rpx;
		margin: 26rpx 0 20rpx;
	}

	.gesture-item {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 18rpx 8rpx;
		border-radius: 20rpx;
		background: rgba(255, 255, 255, 0.03);
		border: 1rpx solid rgba(217, 182, 106, 0.12);
	}

	.gesture-orb {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 86rpx;
		height: 86rpx;
		border-radius: 50%;
		font-size: 42rpx;
		background: radial-gradient(circle at 35% 30%, rgba(225, 190, 122, 0.25), rgba(86, 58, 139, 0.15));
		border: 1rpx solid rgba(221, 185, 113, 0.3);
	}

	.gesture-name {
		margin-top: 12rpx;
		font-size: 23rpx;
		color: #ead1a0;
	}

	.gesture-desc {
		margin-top: 6rpx;
		font-size: 18rpx;
		line-height: 1.55;
		color: rgba(234, 219, 191, 0.45);
	}

	.tutorial-btn {
		width: 100%;
		margin-top: 6rpx;
	}

	.privacy-note {
		display: block;
		margin-top: 16rpx;
		font-size: 18rpx;
		color: rgba(232, 211, 174, 0.3);
	}

	@keyframes spin {
		from {
			transform: rotate(0deg);
		}

		to {
			transform: rotate(360deg);
		}
	}

	@keyframes breathe {
		0%,
		100% {
			opacity: 0.62;
			transform: scale(0.96);
		}

		50% {
			opacity: 1;
			transform: scale(1.05);
		}
	}

	@keyframes starTwinkle {
		from {
			opacity: 0.28;
		}

		to {
			opacity: 0.75;
		}
	}

	@keyframes runeFloat {
		0%,
		100% {
			transform: translateY(0);
			opacity: 0.55;
		}

		50% {
			transform: translateY(-12rpx);
			opacity: 0.95;
		}
	}

	@keyframes heroFloat {
		0%,
		100% {
			transform: translate(-50%, -50%) translateY(0) rotate(-3deg);
		}

		50% {
			transform: translate(-50%, -50%) translateY(-14rpx) rotate(-1.4deg);
		}
	}

	@keyframes cursorPulse {
		0%,
		100% {
			transform: scale(0.9);
			opacity: 0.75;
		}

		50% {
			transform: scale(1.15);
			opacity: 1;
		}
	}
</style>

<style>
	page {
		background-color: #05030d;
	}
</style>
