<template>
	<view class="const-page">
		<scroll-view scroll-y class="page-scroll" :show-scrollbar="false">
			<view class="page-inner">
				<!-- 吸顶栏：状态栏占位 + 导航 + 盘式 Tab -->
				<view class="top-bar" :class="{ 'bazi-top': activeKind === '生辰' }">
					<view class="statusbar-pad"></view>
					<!-- 导航：返回 / 当前人昵称 / 切换档案 / 刷新 -->
					<view class="nav-row">
						<view class="nav-btn" hover-class="tap-dim" @click="goBack">
							<image class="nav-back-icon" src="/static/icon/back_2.svg" mode="aspectFit" />
						</view>
						<view class="nav-name" hover-class="tap-dim" @click="goArchives">
							<text class="nav-name-text">{{ profileName }}</text>
							<image class="nav-caret-icon" src="/static/icon/select.svg" mode="aspectFit" />
						</view>
						<view class="nav-right">
							<view class="nav-icon-btn" hover-class="tap-dim" @click="goArchives">
								<image class="nav-icon-img" src="/static/xingzuo/top_change.svg" mode="aspectFit" />
							</view>
							<view class="nav-icon-btn" hover-class="tap-dim" @click="loadChart">
								<image class="nav-icon-img" src="/static/xingzuo/top_share.svg" mode="aspectFit" />
							</view>
						</view>
					</view>
					<!-- 盘式 Tab -->
					<view class="kind-tabs">
						<view v-for="tab in kindTabs" :key="tab" class="kind-tab"
							:class="{ active: activeKind === tab }" hover-class="tap-dim" @click="onKindTab(tab)">
							<text>{{ tab }}</text>
						</view>
					</view>
				</view>

				<!-- 顶部：紫色渐变背景 + 吉祥物（设计稿还原） -->
				<view class="hero">
					<image class="hero-bg" :src="activeKind === '生辰' ? '/static/shengchen/background.png' : '/static/xingzuo/top_background.svg'" mode="aspectFill" />
					<view class="hero-inner">
						<!-- 未就绪：空状态 -->
						<view v-if="!ready" class="empty-card">
							<text class="empty-star">✦</text>
							<text class="empty-title">{{ loadError || '还没有星盘档案' }}</text>
							<text class="empty-text">{{ emptyText }}</text>
							<view class="empty-btn" hover-class="tap-dim" @click="goCompleteProfile">
								<text>{{ hasProfileRecord ? '去补全资料 →' : '去创建档案 →' }}</text>
							</view>
						</view>

						<template v-else-if="activeKind === '生辰'">
							<!-- 生辰：标题区 -->
							<view class="hero-copy">
								<view class="hero-kicker">
									<image class="hero-star" src="/static/xingzuo/top_star.svg" mode="aspectFit" />
									<text class="hero-kicker-text">我的生命原型</text>
								</view>
								<text class="hero-headline">{{ baziHero.name }}</text>
								<text class="hero-sub">{{ baziHero.sub }}</text>
							</view>
							<!-- 日主徽章（橙色花形 + 波纹符号） -->
							<view class="hero-badge">
								<image class="hero-badge-bg" src="/static/xingzuo/top_xingzuo_tag_background.svg"
									mode="aspectFill" />
								<view class="hero-badge-content">
									<text class="b-badge-glyph">≈</text>
									<text class="hero-badge-name">{{ baziHero.dayMaster }}</text>
								</view>
							</view>
						</template>
						<template v-else>
							<!-- 标题区 -->
							<view class="hero-copy">
								<view class="hero-kicker">
									<image class="hero-star" src="/static/xingzuo/top_star.svg" mode="aspectFit" />
									<text class="hero-kicker-text">我的星座原型</text>
								</view>
								<text class="hero-headline">{{ headline }}</text>
								<text class="hero-sub">{{ heroSub }}</text>
							</view>
							<!-- 星座徽章 -->
							<view class="hero-badge">
								<image class="hero-badge-bg" src="/static/xingzuo/top_xingzuo_tag_background.svg"
									mode="aspectFill" />
								<view class="hero-badge-content">
									<text class="hero-badge-glyph">{{ sunGlyph }}</text>
									<text class="hero-badge-name">{{ sunSignName }}</text>
								</view>
							</view>
						</template>
					</view>
					<!-- 波浪分隔（绝对定位在 hero 底部，曲线上方透出紫色） -->
					<image class="hero-wave" src="/static/xingzuo/top_bolang.svg" mode="widthFix" />
				</view>

				<template v-if="ready && activeKind === '星座'">
					<view class="body">
						<!-- 日 / 月 / 上升 三栏 -->
						<view class="tri-row">
							<view v-for="(item, i) in triadRow" :key="'tri-' + i" class="tri-cell">
								<view class="tri-head">
									<image class="tri-icon" :src="item.icon" mode="aspectFit" />
									<text class="tri-label">{{ item.label }}</text>
								</view>
								<text class="tri-value">{{ item.value }}</text>
							</view>
						</view>

						<!-- 四象能量（半圆仪表盘） -->
						<view class="element-card">
							<view class="card-head">
								<text class="card-title">四象能量</text>
								<text class="card-tip">{{ dominant.element }}象占比最高</text>
							</view>
							<view class="element-body">
								<view class="gauge-wrap">
									<svg class="gauge-svg" viewBox="0 0 120 66">
										<defs>
											<!-- 每段弧独立渐变：自己颜色的浅 → 饱和 → 深，段间由浅色缝隙分隔 -->
											<linearGradient v-for="(seg, i) in gaugeSegments" :key="'grad-' + i"
												:id="'seg-grad-' + i" gradientUnits="userSpaceOnUse"
												:x1="seg.gx1" :y1="seg.gy1" :x2="seg.gx2" :y2="seg.gy2">
												<stop offset="0" :stop-color="seg.tones[0]" />
												<stop offset="0.55" :stop-color="seg.tones[1]" />
												<stop offset="1" :stop-color="seg.tones[2]" />
											</linearGradient>
										</defs>
										<path d="M14 60 A 46 46 0 0 1 106 60" fill="none" stroke="#f3edf7"
											stroke-width="19" />
										<path v-for="(seg, i) in gaugeSegments" :key="'seg-' + i" :d="seg.d"
											fill="none" :stroke="'url(#seg-grad-' + i + ')'"
											stroke-width="19" stroke-linecap="butt" />
									</svg>
									<view class="gauge-center">
										<text class="gauge-pct">{{ dominant.pct }}%</text>
										<text class="gauge-ele">{{ dominant.element }}象</text>
									</view>
								</view>
								<view class="legend">
									<view v-for="item in elementPercents" :key="'ele-' + item.element" class="legend-row">
										<view class="legend-dot" :style="{ background: item.color }"></view>
										<text class="legend-name">{{ item.element }}象</text>
										<text class="legend-pct">{{ item.pct }}%</text>
									</view>
								</view>
							</view>
						</view>

						<!-- 出生信息不完整提示（按默认值估算，可补全） -->
						<view v-if="birthHint" class="hint-card" hover-class="tap-dim" @click="goProfile">
							<text class="hint-text">{{ birthHint }}</text>
							<text class="hint-link">去补全 ›</text>
						</view>

					<!-- 我的性格关键词：2×3 星体卡片 -->
					<view class="kw-section">
						<text class="section-title">我的性格关键词</text>
						<view class="kw-grid">
							<view v-for="card in keywordCards" :key="'kw-' + card.key" class="kw-cell"
								:style="{ background: card.bg }">
								<view class="kw-top">
									<image class="kw-icon" :src="card.icon" mode="aspectFit" />
									<text class="kw-sign">{{ card.title }}</text>
								</view>
								<text class="kw-phrase">{{ card.phrase }}</text>
							</view>
						</view>
					</view>

					<!-- 多面的我：奶油底卡片 + 彩色圆点 -->
					<view class="faces-card">
						<text class="section-title">多面的我</text>
						<view v-for="(face, i) in faces" :key="'face-' + i" class="face-item">
							<view class="face-label-row">
								<view class="face-dot" :style="{ background: face.color }" />
								<text class="face-label">{{ face.label }}</text>
							</view>
							<text class="face-text">{{ face.text }}</text>
						</view>
					</view>

					<!-- 和你相处的秘密：奶油底卡片 + 左标签右文案 -->
					<view class="secret-card">
						<view class="secret-head">
							<text class="secret-title">和你相处的秘密</text>
							<image class="secret-link-icon" src="/static/xingzuo/middle-link.svg" mode="aspectFit" />
						</view>
						<view v-for="(item, i) in secretBubbles" :key="'bubble-' + i" class="secret-row">
							<text class="secret-lead">{{ item.lead }}</text>
							<text class="secret-text">{{ item.text }}</text>
						</view>
					</view>

					<!-- 今日宇宙频道 -->
					<view class="daily-card">
						<view class="daily-head">
							<text class="daily-title">今日宇宙频道</text>
							<text class="daily-date">{{ todayLabel }}</text>
						</view>
						<text class="daily-headline">{{ dailyTitle }}</text>
						<text class="daily-desc">{{ dailyDesc }}</text>
						<view class="daily-tags">
							<view v-for="(tag, i) in dailyTags" :key="'daily-tag-' + i" class="daily-tag">
								<text>{{ tag }}</text>
							</view>
						</view>
						<!-- 幸运色 / 幸运物：一行横排 -->
						<view class="daily-lucky">
							<text class="lucky-label">幸运色</text>
							<view class="lucky-value-row">
								<view class="lucky-dot" :style="{ background: lucky.hex }"></view>
								<text class="lucky-value">{{ lucky.colorName }}</text>
							</view>
							<text class="lucky-label lucky-label-gap">幸运物</text>
							<text class="lucky-value">{{ lucky.item }}</text>
						</view>
					</view>

					<!-- 星体与性格：奶油底卡片 + 星体行 -->
					<view class="card planet-card">
						<view class="card-head">
							<text class="card-title">星体与性格</text>
							<text class="planet-tip" @click="goReading">全部星体 ›</text>
						</view>
						<view class="planet-rows">
							<view v-for="row in planetRows" :key="'planet-' + row.key" class="planet-row"
								hover-class="tap-dim" @click="goReading">
								<view class="planet-row-head">
									<text class="planet-glyph" :style="{ color: row.color }">{{ row.glyph }}</text>
									<text class="planet-name">{{ row.name }} · {{ row.signName }}</text>
									<view class="planet-right">
										<text class="planet-theme">{{ row.themeShort }}</text>
										<text class="planet-caret">›</text>
									</view>
								</view>
								<text class="planet-desc">{{ row.desc }}</text>
							</view>
						</view>
					</view>

					<!-- 宫位与生活：奶油底卡片 + 宫位行（样式同星体与性格） -->
					<view class="card planet-card">
						<view class="card-head">
							<text class="card-title">宫位与生活</text>
							<text class="planet-tip" @click="goChart">全部宫位 ›</text>
						</view>
						<view class="planet-rows">
							<view v-for="row in houseRows" :key="'house-' + row.key" class="planet-row"
								hover-class="tap-dim" @click="goChart">
								<view class="planet-row-head">
									<text class="planet-glyph" :style="{ color: row.color }">{{ row.glyph }}</text>
									<text class="planet-name">{{ row.title }}</text>
									<view class="planet-right">
										<text class="planet-theme">{{ row.theme }}</text>
										<text class="planet-caret">›</text>
									</view>
								</view>
								<text class="planet-desc">{{ row.desc }}</text>
							</view>
						</view>
					</view>

					<!-- 与 AI 探索自己：渐变卡 + 引导语 + 提问输入 -->
					<view class="ai-card">
						<view class="ai-head">
							<text class="card-title">与 AI 探索自己</text>
							<image class="ai-spark" src="/static/xingzuo/ai-sparkle.svg" mode="aspectFit" />
						</view>
						<text class="ai-sub">{{ aiSub }}</text>
						<view class="ai-input-row">
							<input class="ai-input" v-model="aiQuestion" type="text" :placeholder="aiPlaceholder"
								placeholder-class="ai-placeholder" />
							<view class="ai-send" hover-class="tap-dim" @click="goReading">
								<text class="ai-send-icon">→</text>
							</view>
						</view>
					</view>

					<!-- 同频星球：奶油底卡片 + 话题行 -->
					<view class="card planet-card">
						<view class="card-head">
							<text class="card-title">同频星球</text>
							<text class="planet-tip" @click="toastDevelop">更多讨论 ›</text>
						</view>
						<text class="topic-sub">和你星盘相似的人，正在聊这些话题</text>
						<view class="topic-rows">
							<view v-for="(topic, i) in topics" :key="'topic-' + i" class="topic-row">
								<view class="topic-head">
									<view class="topic-avatar" :style="{ background: topic.avatarBg }">
										<image class="topic-avatar-icon" :src="topic.avatar" mode="aspectFit" />
									</view>
									<text class="topic-name">{{ topic.name }}</text>
									<text class="topic-tag">{{ topic.tag }}</text>
									<view class="topic-like">
										<text class="topic-like-icon">♡</text>
										<text class="topic-like-num">{{ topic.likes }}</text>
									</view>
								</view>
								<text class="topic-text">{{ topic.text }}</text>
							</view>
						</view>
					</view>

					<text class="foot-note">星座解读由本机星盘档案生成 · 深度解读与合盘请进星盘</text>
					</view>
				</template>

				<!-- ==================== 生辰 Tab ==================== -->
				<template v-if="ready && activeKind === '生辰'">
					<view class="body">
						<!-- 四柱（年 / 月 / 日 / 时） -->
						<view class="b-pillars">
							<view v-for="(p, i) in baziPillars" :key="'bp-' + i" class="b-pillar">
								<text class="b-pillar-label">{{ p.label }}</text>
								<text class="b-pillar-value">{{ p.value }}</text>
							</view>
						</view>

						<!-- 五行序章：五行相生相克图 + 占比条 -->
						<view class="b-card b-wuxing">
							<view class="b-wx-head">
								<text class="b-card-title">五行序章</text>
								<view class="b-wx-legend">
									<view class="b-wx-legend-item">
										<svg class="b-wx-legend-svg" viewBox="0 0 30 10">
											<line x1="2" y1="5" x2="24" y2="5" stroke="#5FB878" stroke-width="2" />
											<path d="M23 1.6 L29 5 L23 8.4 Z" fill="#5FB878" />
										</svg>
										<text>相生</text>
									</view>
									<view class="b-wx-legend-item">
										<svg class="b-wx-legend-svg" viewBox="0 0 30 10">
											<line x1="2" y1="5" x2="24" y2="5" stroke="#D9705F" stroke-width="2"
												stroke-dasharray="4 3" />
											<path d="M23 1.6 L29 5 L23 8.4 Z" fill="#D9705F" />
										</svg>
										<text>相克</text>
									</view>
								</view>
							</view>
							<view class="b-wx-body">
								<svg class="b-wx-svg" viewBox="0 0 200 180">
									<!-- 相生：沿外圈顺时针 -->
									<g stroke="#5FB878" stroke-width="2" fill="none">
										<line x1="117.8" y1="43" x2="134.8" y2="55.3" />
										<line x1="152.4" y1="94" x2="145" y2="117.4" />
										<line x1="114" y1="146" x2="106" y2="146" />
										<line x1="57.4" y1="125" x2="50" y2="101.6" />
										<line x1="58.8" y1="60" x2="75.8" y2="47.7" />
									</g>
									<g fill="#5FB878">
										<path d="M142 60.6 L134.3 59.3 L138.5 53.7 Z" />
										<path d="M142.3 126 L141.1 118.3 L147.7 120.4 Z" />
										<path d="M85 146 L92 142.5 L92 149.5 Z" />
										<path d="M47.3 93 L52.7 98.7 L46.1 100.8 Z" />
										<path d="M83 42.4 L79.4 49.3 L75.2 43.7 Z" />
									</g>
									<!-- 相克：内圈五角虚线 -->
									<g stroke="#D9705F" stroke-width="2" fill="none" stroke-dasharray="5 4">
										<line x1="106.8" y1="52" x2="128" y2="120.2" />
										<line x1="117.8" y1="132" x2="62.4" y2="89.4" />
										<line x1="64" y1="73" x2="132" y2="73" />
										<line x1="140.8" y1="87" x2="85.4" y2="129.6" />
										<line x1="70.8" y1="124" x2="92" y2="70.2" />
									</g>
									<g fill="#D9705F">
										<path d="M129.5 125 L124.5 119.2 L130.3 117.4 Z" />
										<path d="M58.4 84.6 L62.9 86.4 L59.2 91.1 Z" />
										<path d="M137 73 L130 70 L130 76 Z" />
										<path d="M81.4 133.4 L82.2 135.1 L85.8 139.9 Z" />
										<path d="M93.5 65 L94.3 72.6 L88.5 70.8 Z" />
									</g>
									<!-- 五行节点 -->
									<g font-size="17" text-anchor="middle">
										<circle cx="100" cy="30" r="20" fill="#DDF2E4" stroke="#5FB878" stroke-width="2" />
										<text x="100" y="36" fill="#3B8C5C">木</text>
										<circle cx="159" cy="73" r="20" fill="#FBE3DF" stroke="#E0705F" stroke-width="2" />
										<text x="159" y="79" fill="#C75644">火</text>
										<circle cx="136" cy="146" r="20" fill="#F2E4D5" stroke="#B98A5E" stroke-width="2" />
										<text x="136" y="152" fill="#9A6B3C">土</text>
										<circle cx="64" cy="146" r="20" fill="#FAF0D2" stroke="#E0B23C" stroke-width="2" />
										<text x="64" y="152" fill="#B98A1E">金</text>
										<circle cx="41" cy="73" r="20" fill="#DCEBFB" stroke="#5B9BE0" stroke-width="2" />
										<text x="41" y="79" fill="#3C74B8">水</text>
									</g>
								</svg>
								<view class="b-wx-bars">
									<view v-for="w in wuxingBars" :key="'wx-' + w.name" class="b-wx-bar-row">
										<text class="b-wx-bar-name">{{ w.name }}</text>
										<view class="b-wx-track">
											<view class="b-wx-fill"
												:style="{ width: w.pct + '%', background: w.color }"></view>
										</view>
										<text class="b-wx-pct">{{ w.pct }}%</text>
									</view>
								</view>
							</view>
						</view>

						<!-- 能量调和：喜用元素 / 灵感色 / 方位 -->
						<view class="b-section">
							<view class="b-sec-head">
								<text class="b-sec-title">能量调和</text>
								<text class="b-sec-link" hover-class="tap-dim" @click="toastDevelop">生活灵感 ›</text>
							</view>
							<view class="b-energy-row">
								<view v-for="t in energyTiles" :key="'et-' + t.label" class="b-energy-tile"
									:style="{ background: t.bg }">
									<view class="b-energy-label">
										<image class="b-energy-icon" :src="t.icon" mode="aspectFit" />
										<text>{{ t.label }}</text>
									</view>
									<text class="b-energy-value">{{ t.value }}</text>
								</view>
							</view>
							<text class="b-energy-tip">今天试试雾蓝色上衣，配一件银色小饰品。</text>
						</view>

						<!-- 天赋地图 -->
						<view class="b-section">
							<view class="b-sec-head">
								<text class="b-sec-title">天赋地图</text>
								<text class="b-sec-link" hover-class="tap-dim" @click="toastDevelop">探索天赋 ›</text>
							</view>
							<view class="b-card b-talent">
								<view v-for="row in talentRows" :key="'tl-' + row.title" class="b-talent-row">
									<view class="b-icon-circle" :style="{ background: row.bg }">
										<image class="b-icon-img" :src="row.icon" mode="aspectFit" />
									</view>
									<view class="b-talent-main">
										<view class="b-talent-title-row">
											<text class="b-talent-title">{{ row.title }}</text>
											<text class="b-talent-tag">{{ row.tag }}</text>
										</view>
										<text class="b-talent-text">{{ row.text }}</text>
									</view>
								</view>
							</view>
						</view>

						<!-- 缘分磁场 -->
						<view class="b-section">
							<view class="b-sec-head">
								<text class="b-sec-title">缘分磁场</text>
								<image class="secret-link-icon" src="/static/xingzuo/middle-link.svg" mode="aspectFit" />
							</view>
							<view class="b-bond-row">
								<view v-for="c in bondCards" :key="'bd-' + c.label" class="b-bond-card"
									:style="{ background: c.bg }">
									<text class="b-bond-label" :style="{ color: c.labelColor }">{{ c.label }}</text>
									<text class="b-bond-title">{{ c.title }}</text>
									<text class="b-bond-text">{{ c.text }}</text>
								</view>
							</view>
							<view class="b-bond-tip">
								<text class="b-bond-tip-label">相处建议</text>
								<text class="b-bond-tip-text">{{ bondTip }}</text>
							</view>
						</view>

						<!-- 当下指引：暖橙渐变卡 -->
						<view class="b-guide">
							<view class="b-guide-hill"></view>
							<view class="b-guide-sun"></view>
							<view class="b-guide-head">
								<text class="b-guide-title">当下指引</text>
								<text class="b-guide-date">{{ baziToday }}</text>
							</view>
							<text class="b-guide-headline">{{ guide.title }}</text>
							<text class="b-guide-text">{{ guide.text }}</text>
						</view>

						<!-- 生命轨迹：大运阶段 + 年度主题 -->
						<view class="b-card">
							<view class="b-card-head">
								<text class="b-card-title">生命轨迹</text>
								<text class="b-card-link" hover-class="tap-dim" @click="toastDevelop">全部大运 ›</text>
							</view>
							<view class="b-track-row">
								<text class="b-track-label">大运阶段</text>
								<text class="b-track-current">当前 · {{ luckCurrent }}</text>
							</view>
							<view class="b-steps">
								<view class="b-steps-line"></view>
								<view v-for="s in luckStages" :key="'ls-' + s.name" class="b-step"
									:class="{ current: s.current }">
									<text class="b-step-name">{{ s.name }}</text>
									<view class="b-step-dot"></view>
									<text class="b-step-year">{{ s.year }}</text>
								</view>
							</view>
							<view class="b-divider"></view>
							<view class="b-track-row">
								<text class="b-track-label">年度主题</text>
							</view>
							<view class="b-years">
								<view v-for="y in yearThemes" :key="'yt-' + y.year" class="b-year"
									:class="{ current: y.current }">
									<text class="b-year-name">{{ y.year }}</text>
									<text class="b-year-topic">{{ y.topic }}</text>
								</view>
							</view>
						</view>

						<!-- 内在力量：十神分布柱状图 + 能力组 -->
						<view class="b-section">
							<view class="b-sec-head">
								<text class="b-sec-title">内在力量</text>
								<text class="b-sec-link" hover-class="tap-dim" @click="toastDevelop">十神详解 ›</text>
							</view>
							<view class="b-card b-gods">
								<view class="b-gods-head">
									<text class="b-gods-label">十神分布（%）</text>
									<text class="b-gods-max">财星占比最高</text>
								</view>
								<view class="b-gods-chart">
									<view v-for="g in godsBars" :key="'gd-' + g.name" class="b-god-col">
										<text class="b-god-val" :class="{ zero: !g.val }">{{ g.val }}</text>
										<view class="b-god-track">
											<view class="b-god-fill"
												:style="{ height: g.val / 16.7 * 100 + '%', background: g.color, opacity: g.val ? 1 : 0 }"></view>
										</view>
										<text class="b-god-name">{{ g.name }}</text>
									</view>
								</view>
							</view>
							<view class="b-god-rows">
								<view v-for="r in godGroups" :key="'gg-' + r.name" class="b-god-row">
									<view class="b-god-dot" :style="{ background: r.color }"></view>
									<text class="b-god-word">{{ r.name }}</text>
									<text class="b-god-tag">{{ r.tag }}</text>
									<text class="b-god-text">{{ r.text }}</text>
								</view>
							</view>
						</view>

						<!-- 命理印记：神煞 -->
						<view class="b-card b-talent b-imprint">
							<view class="b-card-head">
								<text class="b-card-title">命理印记</text>
								<text class="b-card-link" hover-class="tap-dim" @click="toastDevelop">全部神煞 ›</text>
							</view>
							<view v-for="row in imprintRows" :key="'im-' + row.title" class="b-talent-row">
								<view class="b-icon-circle" :style="{ background: row.bg }">
									<image class="b-icon-img" :src="row.icon" mode="aspectFit" />
								</view>
								<view class="b-talent-main">
									<view class="b-talent-title-row">
										<text class="b-talent-title">{{ row.title }}</text>
										<text class="b-talent-tag">{{ row.tag }}</text>
									</view>
									<text class="b-talent-text">{{ row.text }}</text>
								</view>
							</view>
						</view>

						<!-- 与 AI 共探人生：渐变卡 + 提问输入 -->
						<view class="ai-card">
							<view class="ai-head">
								<text class="card-title">与 AI 共探人生</text>
								<image class="ai-spark" src="/static/xingzuo/ai-sparkle.svg" mode="aspectFit" />
							</view>
							<text class="ai-sub">{{ baziAiSub }}</text>
							<view class="ai-input-row">
								<input class="ai-input" v-model="aiQuestion" type="text" :placeholder="baziPlaceholder"
									placeholder-class="ai-placeholder" />
								<view class="ai-send" hover-class="tap-dim" @click="goReading">
									<text class="ai-send-icon">→</text>
								</view>
							</view>
						</view>

						<!-- 四柱秘语 -->
						<view class="b-section">
							<view class="b-sec-head">
								<text class="b-sec-title">四柱秘语</text>
								<text class="b-sec-link" hover-class="tap-dim" @click="goChart">查看排盘 ›</text>
							</view>
							<view class="b-secret-list">
								<view v-for="p in pillarSecrets" :key="'ps-' + p.pillar" class="b-secret-row"
									hover-class="tap-dim" @click="goChart">
									<view class="b-secret-pillar" :style="{ background: p.bg }">
										<text class="b-sp-label">{{ p.pillar }}</text>
										<text class="b-sp-gz">{{ p.gz }}</text>
									</view>
									<view class="b-secret-main">
										<view class="b-secret-headrow">
											<text class="b-secret-title">{{ p.title }}</text>
											<text class="b-secret-tag">{{ p.tag }}</text>
											<text class="b-caret">›</text>
										</view>
										<text class="b-secret-text">{{ p.text }}</text>
									</view>
								</view>
							</view>
						</view>

						<!-- 同频回响：生辰相似的人的话题 -->
						<view class="card planet-card">
							<view class="card-head">
								<text class="card-title">同频回响</text>
								<text class="planet-tip" @click="toastDevelop">更多讨论 ›</text>
							</view>
							<text class="topic-sub">生辰配置相似的人，正在聊这些话题</text>
							<view class="topic-rows">
								<view v-for="(topic, i) in baziTopics" :key="'btopic-' + i" class="topic-row">
									<view class="topic-head">
										<view class="topic-avatar" :style="{ background: topic.avatarBg }">
											<text class="b-topic-glyph">{{ topic.avatar }}</text>
										</view>
										<text class="topic-name">{{ topic.name }}</text>
										<text class="topic-tag">{{ topic.tag }}</text>
										<view class="topic-like">
											<svg class="b-topic-msg" viewBox="0 0 24 24">
												<path d="M4 5.5h16v10H9.5L4.5 19.5z" fill="none" stroke="#8C8474"
													stroke-width="2" stroke-linejoin="round" />
											</svg>
											<text class="topic-like-num">{{ topic.count }}</text>
										</view>
									</view>
									<text class="topic-text">{{ topic.text }}</text>
								</view>
							</view>
						</view>

						<text class="foot-note">生辰解读仅供传统文化体验与自我探索</text>
					</view>
				</template>
			</view>
		</scroll-view>
	</view>
</template>

<script>
import { computeChart, houseIdForLongitude } from '@/common/astro/chart.js'
import { SIGN_BY_KEY } from '@/common/astro/data.js'
import { useUserStore } from '@/store/user.js'

const PROFILES_KEY = 'rikalm_astro_profiles_v1'
const ACTIVE_KEY = 'rikalm_astro_active_profile_v1'

// 四象配色：按设计稿的仪表盘色系
const ELEMENT_COLORS = { 火: '#ff9466', 土: '#f6b83c', 风: '#a58ef0', 水: '#7f9ff5' }
const SUN_TONE = { 火: '行动', 土: '慢热', 风: '灵动', 水: '深情' }
const MOON_TONE = { 火: '炽热', 土: '沉稳', 风: '好奇', 水: '柔软' }
const MOON_WEATHER = {
	火: '情绪升温，想做的事趁热打铁',
	土: '情绪沉稳，适合把节奏放慢一点',
	风: '情绪轻盈，聊聊天就有新灵感',
	水: '情绪细腻，多给自己一点温柔'
}
const PERSONAL_KEYS = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn']
// 星体行的短主题词（设计稿右侧的「自我 / 情绪 / 思考」等）
const PLANET_SHORT_THEME = {
	sun: '自我',
	moon: '情绪',
	mercury: '思考',
	venus: '爱',
	mars: '行动',
	jupiter: '机遇',
	saturn: '责任'
}
// 宫位行的短主题词（设计稿右侧的「事业 / 亲密 / 日常」等）
const HOUSE_SHORT_THEME = {
	1: '自我',
	2: '财富',
	3: '沟通',
	4: '家庭',
	5: '恋爱',
	6: '日常',
	7: '伴侣',
	8: '亲密',
	9: '远方',
	10: '事业',
	11: '社群',
	12: '内在'
}
// 宫位与生活：按设计稿展示太阳 / 金星 / 火星三个落宫
const HOUSE_PLANET_KEYS = ['sun', 'venus', 'mars']
// 幸运色 / 幸运物：按主导四象给出一组建议
const LUCKY_MAP = {
	火: { colorName: '珊瑚橙', hex: '#ff9466', item: '一双趁手的运动鞋' },
	土: { colorName: '奶油黄', hex: '#f6b83c', item: '一杯温热的茶' },
	风: { colorName: '薰衣草紫', hex: '#a58ef0', item: '一本随手记的笔记本' },
	水: { colorName: '雾霾蓝', hex: '#7f9ff5', item: '一条柔软的围巾' }
}
// 出生信息选填时的兜底估算值（与星盘页演示档案的城市一致）
const DEFAULT_BIRTH_TIME = '12:00'
const DEFAULT_CITY = { name: '成都', lat: 30.5728, lng: 104.0668 }
// 仪表盘每段弧用自己元素的主色做「浅 → 饱和 → 深」渐变，颜色可读
const ELEMENT_CORES = {
	火: '#ff8a5c',
	土: '#f7bb45',
	风: '#ab94f2',
	水: '#93b1f9'
}

// 性格关键词卡片：六大星体 + 固定人格短语 + 指定底色与图标（与设计稿一致）
const KEYWORD_PLANETS = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter']
const PLANET_PHRASES = {
	sun: '做事有始有终',
	moon: '心事藏得深',
	mercury: '说话有重点',
	venus: '慢热又专一',
	mars: '注重小细节',
	jupiter: '爱尝试新事物'
}
const PLANET_CELL_BG = {
	sun: '#FFF6E6',
	moon: '#F3EFFF',
	mercury: '#E9F7F5',
	venus: '#FFF0F5',
	mars: '#FFF2ED',
	jupiter: '#FFF4E6'
}
const PLANET_ICONS = {
	sun: '/static/xingzuo/top_sun.svg',
	moon: '/static/xingzuo/top_moon.svg',
	mercury: '/static/xingzuo/middle-key-1.svg',
	venus: '/static/xingzuo/middle-key-2.svg',
	mars: '/static/xingzuo/middle-key-3.svg',
	jupiter: '/static/xingzuo/middle-key-4.svg'
}

/** 十六进制颜色按 t 比例混合 */
function hexMix(a, b, t) {
	const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16))
	const pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16))
	const out = pa.map((v, i) => Math.round(v + (pb[i] - v) * t))
	return '#' + out.map(v => v.toString(16).padStart(2, '0')).join('')
}

function pad2(value) {
	return value < 10 ? '0' + value : String(value)
}

function todayParts() {
	const now = new Date()
	return {
		date: now.getFullYear() + '-' + pad2(now.getMonth() + 1) + '-' + pad2(now.getDate()),
		month: now.getMonth() + 1,
		day: now.getDate()
	}
}

export default {
	data() {
		return {
			ready: false,
			loadError: '',
			// 出生信息不完整时的估算提示（时间默认 12:00 / 地点默认成都）
			birthHint: '',
			hasProfileRecord: false,
			profile: null,
			chart: null,
			aiQuestion: '',
			// 盘式 Tab：当前仅「星座」可用，其余占位
			kindTabs: ['星座', '生辰', '紫薇', '星宿', '生肖', '紫薇历'],
			activeKind: '星座',
			topics: [
				{
					avatar: '/static/xingzuo/top_sun.svg',
					avatarBg: '#FFF3DC',
					name: '小满',
					tag: '同日月升',
					text: '你们也会把「什么都不做」写进日程吗？',
					likes: 128
				},
				{
					avatar: '/static/xingzuo/top_moon.svg',
					avatarBg: '#EFEAFB',
					name: '半颗月亮',
					tag: '月亮摩羯',
					text: '明明很在意，为什么总说「没事」？',
					likes: 86
				}
			],
			// ===== 生辰 Tab（静态复刻设计稿） =====
			baziHero: {
				name: '江海漫游者',
				sub: '心里有方向，\n也懂得顺势转弯。',
				dayMaster: '壬水日主'
			},
			baziPillars: [
				{ label: '年柱', value: '甲戌' },
				{ label: '月柱', value: '丙子' },
				{ label: '日柱', value: '壬辰' },
				{ label: '时柱', value: '丙午' }
			],
			wuxingBars: [
				{ name: '木', pct: 18, color: '#63BC7D' },
				{ name: '火', pct: 37, color: '#E8705F' },
				{ name: '土', pct: 11, color: '#B98A5E' },
				{ name: '金', pct: 3, color: '#F2C14E' },
				{ name: '水', pct: 31, color: '#5B9BE0' }
			],
			energyTiles: [
				{ icon: '/static/xingzuo/bazi/icon-spark.svg', label: '喜用元素', value: '金 · 水', bg: '#FFF6E4' },
				{ icon: '/static/xingzuo/bazi/icon-color.svg', label: '灵感色', value: '银白 · 雾蓝', bg: '#E4F0FE' },
				{ icon: '/static/xingzuo/bazi/icon-compass.svg', label: '方位', value: '西 · 北', bg: '#EFE9FB' }
			],
			talentRows: [
				{ icon: '/static/xingzuo/bazi/icon-eye.svg', bg: '#EFEAFB', title: '读懂气氛', tag: '潜在能力', text: '讨论冷场时，你常能看出谁有话想说。' },
				{ icon: '/static/xingzuo/bazi/icon-branch.svg', bg: '#E4F4E9', title: '串联线索', tag: '思维方式', text: '你喜欢把零散的想法串成一条清晰的思路。' },
				{ icon: '/static/xingzuo/bazi/icon-flag-orange.svg', bg: '#FDF0E3', title: '策划与统筹', tag: '发展方向', text: '试着牵头一次活动，从定主题到安排分工。' }
			],
			bondCards: [
				{ label: '关系模式', title: '先熟悉，再靠近', text: '你会记住对方的喜好，熟了才会聊自己的事。', bg: '#FBE9E9', labelColor: '#C06060' },
				{ label: '互补特质', title: '坦率，也有耐心', text: '你喜欢有话直说、也肯耐心等你开口的人。', bg: '#EFE9FB', labelColor: '#7C6BC4' }
			],
			bondTip: '想见面时，把「有空再约」换成「周六见？」',
			guide: {
				title: '年末，给一件小事收个尾',
				text: '翻翻待办清单，挑一件只差最后一步的事。发出那封邮件，或把草稿分享给朋友。'
			},
			luckCurrent: '癸酉大运',
			luckStages: [
				{ name: '乙亥', year: '2003年' },
				{ name: '甲戌', year: '2013年' },
				{ name: '癸酉', year: '2023年', current: true },
				{ name: '壬申', year: '2033年' },
				{ name: '辛未', year: '2043年' }
			],
			yearThemes: [
				{ year: '2025 · 乙巳', topic: '尝试新方向' },
				{ year: '2026 · 丙午', topic: '让作品亮相', current: true },
				{ year: '2027 · 丁未', topic: '沉淀经验' }
			],
			godsBars: [
				{ name: '比肩', val: 0, color: '#6E9FE8' },
				{ name: '劫财', val: 16.7, color: '#6E9FE8' },
				{ name: '食神', val: 8.3, color: '#5FB878' },
				{ name: '伤官', val: 8.3, color: '#5FB878' },
				{ name: '正财', val: 16.7, color: '#F08A7A' },
				{ name: '偏财', val: 16.7, color: '#F08A7A' },
				{ name: '正官', val: 8.3, color: '#C08A5A' },
				{ name: '七杀', val: 16.7, color: '#C08A5A' },
				{ name: '正印', val: 8.3, color: '#F2C14E' },
				{ name: '偏印', val: 0, color: '#F2C14E' }
			],
			godGroups: [
				{ name: '协作', tag: '比劫', color: '#6E9FE8', text: '熟悉彼此的长处后，你更愿意分工。' },
				{ name: '表达', tag: '食伤', color: '#5FB878', text: '你擅长用小故事讲清楚复杂的事。' },
				{ name: '统筹', tag: '财星', color: '#F08A7A', text: '你会先盘点时间和人手，再定计划。' },
				{ name: '执行', tag: '官杀', color: '#C08A5A', text: '有了明确的期限，你更容易行动。' },
				{ name: '学习', tag: '印星', color: '#F2C14E', text: '对你来说，边做边学比背下来更管用。' }
			],
			imprintRows: [
				{ icon: '/static/xingzuo/bazi/icon-medal.svg', bg: '#FDF3D9', title: '国印', tag: '年柱', text: '象征守信。你会记得自己许下的承诺。' },
				{ icon: '/static/xingzuo/bazi/icon-flag-purple.svg', bg: '#EFEAFB', title: '将星', tag: '月柱 · 时柱', text: '象征带头的勇气。意见不一时，你会先开口。' },
				{ icon: '/static/xingzuo/bazi/icon-sprout.svg', bg: '#E4F4E9', title: '月德贵人', tag: '日柱', text: '象征体谅。遇到分歧，你愿意先听对方说完。' }
			],
			baziPlaceholder: '壬水日主的我，适合怎样的工作节奏？',
			pillarSecrets: [
				{ pillar: '年柱', gz: '甲戌', bg: '#E2F3E8', title: '成长的底色', tag: '食神', text: '你从小就爱琢磨新点子，也喜欢把学到的东西换个有趣的方式讲给别人听。' },
				{ pillar: '月柱', gz: '丙子', bg: '#FDE9E0', title: '做事的习惯', tag: '偏财', text: '一起做事时，你能看出谁擅长什么，再把各自的想法拼成可行的计划。' },
				{ pillar: '日柱', gz: '壬辰', bg: '#E3EEFB', title: '内心的需要', tag: '日主', text: '计划变了，你也能找到另一条路。独处一会儿，能帮你想清楚下一步。' },
				{ pillar: '时柱', gz: '丙午', bg: '#FDF4D9', title: '未来的期待', tag: '偏财', text: '你希望把经验分享出去。带一次新人，也许就能找到下一件想长期做的事。' }
			],
			baziTopics: [
				{ avatar: '≈', avatarBg: '#DDEBFB', name: '山间月', tag: '同为壬水日主', text: '你们做计划时，也喜欢留一天随心安排吗？', count: 128 },
				{ avatar: '☀\uFE0E', avatarBg: '#FDF3D9', name: '浅夏', tag: '同为丙子月柱', text: '好点子太多了，你会怎么选出最想试的那个？', count: 86 }
			]
		}
	},
	computed: {
		emptyText() {
			return this.hasProfileRecord
				? '档案里出生信息还不完整，无法排盘。补全出生日期、时间和地点后再来看你的星座解读。'
				: '星座页根据你的出生信息生成。先创建一份星盘档案，再回来看属于你的星座解读。'
		},
		profileName() {
			return (this.profile && this.profile.name) ||
				(useUserStore().userInfo && useUserStore().userInfo.nickname) || '未设置'
		},
		/** 日 / 月 / 上升 三栏 */
		triadRow() {
			return [{
				icon: '/static/xingzuo/top_sun.svg',
				label: '太阳',
				value: this.sunSignName || '—'
			}, {
				icon: '/static/xingzuo/top_moon.svg',
				label: '月亮',
				value: this.moonSignName || '—'
			}, {
				icon: '/static/xingzuo/top_shangsheng.svg',
				label: '上升',
				value: (this.ascSign && this.ascSign.name) || '—'
			}]
		},
		/** 半圆仪表盘分段：从左到右按占比升序，最大段居中靠右（贴近设计稿） */
		gaugeSegments() {
			const list = this.elementPercents
			if (!list.length) return []
			const order = list.slice().sort((a, b) => a.pct - b.pct)
			if (order.length >= 2) {
				const tmp = order[order.length - 1]
				order[order.length - 1] = order[order.length - 2]
				order[order.length - 2] = tmp
			}
			const r = 46
			const cx = 60
			const cy = 60
			const GAP = 0
			let angle = 180
			return order.map((item, idx) => {
				const span = item.pct / 100 * 180
				const a0 = angle - GAP
				const a1 = angle - span + GAP
				const arcPath = (radius) => {
					const x0 = cx + radius * Math.cos(a0 * Math.PI / 180)
					const y0 = cy - radius * Math.sin(a0 * Math.PI / 180)
					const x1 = cx + radius * Math.cos(a1 * Math.PI / 180)
					const y1 = cy - radius * Math.sin(a1 * Math.PI / 180)
					return 'M ' + x0.toFixed(2) + ' ' + y0.toFixed(2) +
						' A ' + radius + ' ' + radius + ' 0 0 1 ' + x1.toFixed(2) + ' ' + y1.toFixed(2)
				}
				// 渐变沿弧段弦方向；段首浅、段尾深，颜色归属清晰
				const gx1 = cx + r * Math.cos(a0 * Math.PI / 180)
				const gy1 = cy - r * Math.sin(a0 * Math.PI / 180)
				const gx2 = cx + r * Math.cos(a1 * Math.PI / 180)
				const gy2 = cy - r * Math.sin(a1 * Math.PI / 180)
				const core = ELEMENT_CORES[item.element] || item.color
				angle -= span
				return {
					element: item.element,
					color: item.color,
					tones: [
						hexMix(core, '#ffffff', 0.55),
						hexMix(core, '#ffffff', 0.25),
						core
					],
					d: arcPath(r),
					gx1: gx1.toFixed(2),
					gy1: gy1.toFixed(2),
					gx2: gx2.toFixed(2),
					gy2: gy2.toFixed(2)
				}
			})
		},
		sunSign() {
			return (this.chart && this.chart.sunSign) || null
		},
		moonSign() {
			return (this.chart && this.chart.moonSign) || null
		},
		ascSign() {
			return (this.chart && this.chart.ascSign) || null
		},
		sunGlyph() {
			// 加 U+FE0E 强制文本样式渲染，避免 ♑ 被渲染成彩色 emoji，跨端表现不一致
			return this.sunSign ? this.sunSign.glyph + '\uFE0E' : '☉'
		},
		sunSignName() {
			return this.sunSign ? this.sunSign.name : ''
		},
		moonSignName() {
			return this.moonSign ? this.moonSign.name : ''
		},
		headline() {
			const chart = this.chart
			if (!chart || !chart.sun || !chart.moon) return '独一无二的你'
			const sunWord = SUN_TONE[chart.sun.element] || '独特'
			const moonWord = MOON_TONE[chart.moon.element] || '温柔'
			return sunWord + moonWord + '派'
		},
		heroSub() {
			return (this.chart && this.chart.signatureText) || ''
		},
		elementPercents() {
			const counts = (this.chart && this.chart.elementCounts) || { 火: 0, 土: 0, 风: 0, 水: 0 }
			const total = Object.keys(counts).reduce((sum, key) => sum + counts[key], 0)
			if (!total) return []
			const raw = Object.keys(counts).map(key => ({
				element: key,
				count: counts[key],
				pct: Math.round(counts[key] * 100 / total),
				color: ELEMENT_COLORS[key] || '#ccc'
			}))
			// 四舍五入后把差值补给占比最大的元素，保证合计 100%
			const diff = 100 - raw.reduce((sum, item) => sum + item.pct, 0)
			if (diff && raw.length) {
				const top = raw.reduce((a, b) => (a.pct >= b.pct ? a : b))
				top.pct += diff
			}
			return raw.filter(item => item.pct > 0).sort((a, b) => b.pct - a.pct)
		},
		dominant() {
			return this.elementPercents[0] || { element: '', pct: 0 }
		},
		donutSegments() {
			const C = 2 * Math.PI * 46
			let start = 0
			return this.elementPercents.map(item => {
				const len = item.pct / 100 * C
				const seg = {
					color: item.color,
					dash: Math.max(0, len - 1.5) + ' ' + (C - Math.max(0, len - 1.5)),
					offset: -start
				}
				start += len
				return seg
			})
		},
		/** 性格关键词卡片：六大星体的落座 + 固定短语 */
		keywordCards() {
			const chart = this.chart
			if (!chart) return []
			return KEYWORD_PLANETS.map(key => {
				const placement = chart.placements.find(item => item.key === key)
				if (!placement) return null
				return {
					key,
					icon: PLANET_ICONS[key] || '',
					title: placement.name + '·' + placement.signName,
					phrase: PLANET_PHRASES[key] || '',
					bg: PLANET_CELL_BG[key] || '#f6f2ff'
				}
			}).filter(Boolean)
		},
		faces() {
			return [{
				color: '#ff9f43',
				label: '第一印象',
				text: '大家还在犹豫时，你已经说了「我先来」。'
			}, {
				color: '#feca57',
				label: '内心独白',
				text: '答应得很快，其实心里早就想过好几遍。'
			}, {
				color: '#a29bfe',
				label: '隐藏技能',
				text: '计划被打乱，你总能找出最要紧的那件事。'
			}, {
				color: '#c8a2e8',
				label: '被爱的小事',
				text: '随口提过的喜好被记住，你会开心很久。'
			}]
		},
		secretBubbles() {
			const sun = this.sunSign
			const moon = this.moonSign
			const asc = this.ascSign
			const list = []
			if (asc) {
				list.push({
					lead: '刚认识时',
					text: '你会先用' + asc.keywords[0] + '的一面打开话题，让大家放松下来。'
				})
			}
			if (moon) {
				list.push({ lead: '喜欢一个人', text: '你会' + moon.gift + '，把在乎悄悄藏进细节里。' })
			}
			if (sun) {
				list.push({ lead: '需要陪伴时', text: '别硬撑，试着说「今晚可以陪我走走吗？」' })
			}
			return list
		},
		todayLabel() {
			const today = todayParts()
			return '今天 ' + today.month + '月' + today.day + '日'
		},
		daily() {
			// 用当前时刻（中午近似）+ 出生地位置算行运月亮
			const chart = this.chart
			const profile = this.profile
			if (!chart || !profile) return null
			try {
				const transit = computeChart(Object.assign({}, profile, {
					birthDate: todayParts().date,
					birthTime: '12:00'
				}))
				if (!transit || !transit.moon) return null
				const houseId = houseIdForLongitude(chart, transit.moon.longitude)
				const house = chart.houses.find(item => item.id === houseId)
				return {
					moon: transit.moon,
					houseId,
					houseName: house ? house.name : ''
				}
			} catch (e) {
				return null
			}
		},
		dailyTitle() {
			const daily = this.daily
			if (!daily) return '月亮今日行程'
			return '月亮在' + daily.moon.signName
		},
		dailyDesc() {
			const daily = this.daily
			if (!daily) return ''
			const weather = MOON_WEATHER[daily.moon.element] || '情绪如常流动'
			const houseText = daily.houseId ? ('月亮正走过你的第' + daily.houseId + '宫（' + daily.houseName + '），')
				: ''
			return weather + '。' + houseText + '把注意力轻轻放在这里就好。'
		},
		dailyTags() {
			const daily = this.daily
			if (!daily) return []
			const tags = ['月亮·' + daily.moon.signShort, daily.moon.element + '象日']
			if (daily.houseName) tags.push(daily.houseName)
			return tags
		},
		/** 幸运色 / 幸运物：跟随主导四象变化 */
		lucky() {
			const ele = (this.dominant && this.dominant.element) || '土'
			return LUCKY_MAP[ele] || LUCKY_MAP['土']
		},
		planetRows() {
			const chart = this.chart
			if (!chart) return []
			return PERSONAL_KEYS.map(key => {
				const placement = chart.placements.find(item => item.key === key)
				if (!placement) return null
				const sign = SIGN_BY_KEY[placement.signKey]
				if (!sign) return null
				return {
					key,
					name: placement.name,
					glyph: placement.glyph,
					color: placement.color,
					signName: sign.name,
					themeShort: PLANET_SHORT_THEME[key] || '',
					desc: '你自带' + sign.gift + '。'
				}
			}).filter(Boolean)
		},
		houseRows() {
			const chart = this.chart
			if (!chart) return []
			return HOUSE_PLANET_KEYS.map(key => {
				const placement = chart.placements.find(item => item.key === key)
				if (!placement || !placement.houseId) return null
				const house = chart.houses.find(item => item.id === placement.houseId)
				return {
					key,
					glyph: placement.glyph,
					color: placement.color,
					title: placement.name + '落第 ' + placement.houseId + ' 宫',
					theme: HOUSE_SHORT_THEME[placement.houseId] || '',
					desc: '生活课题围绕' + (house ? house.field : '这一宫的领域') + '。'
				}
			}).filter(Boolean)
		},
		/** 副标题：从三大主星聊起 */
		aiSub() {
			const sun = this.sunSignName
			const moon = this.moonSignName
			const asc = this.ascSign && this.ascSign.name
			if (sun && moon && asc) return '从' + sun + '、' + moon + '和' + asc + '星座聊起。'
			return '从太阳、月亮和上升星座聊起。'
		},
		/** 输入框引导问题 */
		aiPlaceholder() {
			const moon = this.moonSign
			if (!moon) return '为什么我敢带头，却不好意思求助？'
			return '该怎么把「' + moon.keywords[0] + '」用在对的地方？'
		},
		/** 生辰：当下指引日期（M 月 D 日） */
		baziToday() {
			const today = todayParts()
			return today.month + ' 月 ' + today.day + ' 日'
		},
		/** 生辰：AI 卡副标题（跟随当前档案昵称） */
		baziAiSub() {
			return '结合' + this.profileName + '的四柱和五行，聊聊你在意的事。'
		}
	},
	onLoad() {
		this.loadChart()
	},
	methods: {
		goBack() {
			uni.navigateBack({})
		},
		onKindTab(tab) {
			// 「星座」「生辰」可用，其余盘式占位
			if (tab === this.activeKind) return
			if (tab === '星座' || tab === '生辰') {
				this.activeKind = tab
				return
			}
			uni.showToast({ title: tab + '盘式开发中', icon: 'none' })
		},
		goChart() {
			uni.navigateTo({ url: '/pages/community/astrology-chart' })
		},
		goArchives() {
			// 有档案进「我的-档案」Tab；没有档案直接新建，关系默认「自己」
			let stored = []
			try {
				stored = uni.getStorageSync('rikalm_astro_profiles_v1') || []
			} catch (e) {}
			if (!Array.isArray(stored)) stored = []
			const hasArchives = stored.some(item => item && item.id && item.birthDate)
			if (hasArchives) {
				uni.navigateTo({ url: '/pages/my/my?tab=archive' })
			} else {
				uni.navigateTo({ url: '/pages/my/archive-add?relation=自己' })
			}
		},
		goCompleteProfile() {
			// 有档案但信息不全 → 编辑资料页；完全没有档案 → 新建档案
			if (this.hasProfileRecord) {
				this.goProfile()
			} else {
				uni.navigateTo({ url: '/pages/my/archive-add?relation=自己' })
			}
		},
		goProfile() {
			uni.navigateTo({ url: '/pages/my/profile' })
		},
		goReading() {
			uni.navigateTo({ url: '/pages/community/astrology-chart?view=reading' })
		},
		toastDevelop() {
			uni.showToast({ title: '话题广场开发中', icon: 'none' })
		},
		loadChart() {
			let stored = []
			let active = ''
			try {
				stored = uni.getStorageSync(PROFILES_KEY) || []
				active = uni.getStorageSync(ACTIVE_KEY) || ''
			} catch (e) {}
			if (!Array.isArray(stored)) stored = []
			// 出生时间/地点已是选填：只要求出生日期即可选中档案
			const chosen = stored.find(item => item && item.id === active) ||
				stored.find(item => item && item.birthDate)
			if (!chosen) {
				this.loadError = ''
				this.hasProfileRecord = false
				this.ready = false
				return
			}
			this.hasProfileRecord = true
			const safeProfile = JSON.parse(JSON.stringify(chosen))
			// 缺省出生信息按默认值估算排盘，并提示用户补全
			const hints = []
			if (!safeProfile.birthTime) {
				safeProfile.birthTime = DEFAULT_BIRTH_TIME
				hints.push('出生时间未填写，按中午 ' + DEFAULT_BIRTH_TIME + ' 估算')
			}
			if (!Number.isFinite(Number(safeProfile.lat)) || !Number.isFinite(Number(safeProfile.lng))) {
				safeProfile.lat = DEFAULT_CITY.lat
				safeProfile.lng = DEFAULT_CITY.lng
				hints.push('出生地点未填写，按' + DEFAULT_CITY.name + '估算')
			}
			this.birthHint = hints.length ? '出生信息不完整：' + hints.join('；') + '。' : ''
			try {
				this.profile = safeProfile
				this.chart = computeChart(this.profile)
				this.ready = true
			} catch (e) {
				this.loadError = (e && e.message) || '星盘档案无法计算'
				this.ready = false
			}
		}
	}
}
</script>

<style scoped>
.const-page {
	display: flex;
	flex-direction: column;
	height: 100vh;
	background: #ffffff;
}

.page-scroll {
	flex: 1;
	height: 0;
}

.page-inner {
	padding: 0 0 40rpx;
}

/* 吸顶栏：状态栏占位 + 导航 + 盘式 Tab */
.top-bar {
	position: sticky;
	top: 0;
	z-index: 20;
	background: #E4D3F9;
	padding: 0 32rpx 12rpx;
}

/* ===== 顶部紫色区域（设计稿 1:1） ===== */
.hero {
	position: relative;
	overflow: hidden;
}

.hero-bg {
	position: absolute;
	left: 0;
	top: 0;
	width: 100%;
	height: 100%;
}

.hero-inner {
	position: relative;
	z-index: 2;
	padding: 0 32rpx 90rpx;
}

.statusbar-pad {
	height: var(--status-bar-height, 24px);
}

.nav-row {
	display: flex;
	flex-direction: row;
	align-items: center;
	padding: 12rpx 0 8rpx;
}

.nav-btn {
	width: 64rpx;
	height: 64rpx;
	display: flex;
	align-items: center;
	justify-content: flex-start;
}

.nav-back-icon {
	width: 40rpx;
	height: 40rpx;
	display: block;
}

.nav-name {
	flex: 1;
	display: flex;
	flex-direction: row;
	align-items: center;
	margin-left: 4rpx;
}

.nav-name-text {
	font-size: 28rpx;
	color: #2f2a45;
	margin-right: 12rpx;
}

.nav-caret-icon {
	width: 24rpx;
	height: 24rpx;
	margin-left: 8rpx;
}

.nav-right {
	display: flex;
	flex-direction: row;
	align-items: center;
}

.nav-icon-btn {
	width: 64rpx;
	height: 64rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	margin-left: 8rpx;
}

.nav-icon-img {
	width: 44rpx;
	height: 44rpx;
}

/* 盘式 Tab 胶囊：半透明毛玻璃 */
.kind-tabs {
	display: flex;
	flex-direction: row;
	align-items: center;
	background: rgba(255, 255, 255, 0.16);
	border: 1rpx solid #ffffff;
	border-radius: 999rpx;
	padding: 8rpx;
}

.kind-tab {
	flex: 1;
	height: 64rpx;
	border-radius: 999rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 26rpx;
	color: rgba(55, 55, 55, 1);
}

.kind-tab.active {
	background: #ffffff;
	border: 1rpx solid #ddd2fb;
	font-size: 28rpx;
	font-weight: 700;
	color: #2f2a45;
}

/* 标题区 */
.hero-copy {
	margin-top: 40rpx;
	display: flex;
	flex-direction: column;
}

.hero-kicker {
	display: flex;
	flex-direction: row;
	align-items: center;
}

.hero-star {
	width: 30rpx;
	height: 30rpx;
	margin-right: 10rpx;
}

.hero-kicker-text {
	font-size: 26rpx;
	color: #4a4160;
}

.hero-headline {
	margin-top: 14rpx;
	font-size: 68rpx;
	font-weight: 800;
	color: #2f2a45;
	letter-spacing: 2rpx;
}

.hero-sub {
	margin-top: 16rpx;
	font-size: 30rpx;
	color: #4a4160;
	line-height: 1.7;
}

/* 星座徽章（橙色花形） */
.hero-badge {
	position: relative;
	width: 184rpx;
	height: 184rpx;
	margin-top: 34rpx;
}

.hero-badge-bg {
	position: absolute;
	left: 0;
	top: 0;
	width: 100%;
	height: 100%;
}

.hero-badge-content {
	position: relative;
	height: 100%;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
}

/* 紫色圆角方块 + 白色星座符号（设计稿样式，跨端固定渲染） */
.hero-badge-glyph {
	width: 88rpx;
	height: 88rpx;
	line-height: 88rpx;
	text-align: center;
	background: #8b7cf0;
	border-radius: 26rpx;
	color: #ffffff;
	font-size: 46rpx;
}

.hero-badge-name {
	margin-top: 8rpx;
	font-size: 26rpx;
	font-weight: 700;
	color: #3a3357;
}

.hero-wave {
	position: absolute;
	left: 0;
	right: 0;
	bottom: -5rpx;
	width: 100%;
	display: block;
	z-index: 1;
}

/* 内容区：三栏叠在波浪白色区上 */
.body {
	position: relative;
	z-index: 2;
	padding: 0 32rpx;
}

/* 出生信息补全提示 */
.hint-card {
	display: flex;
	flex-direction: row;
	align-items: center;
	margin-top: 24rpx;
	padding: 22rpx 26rpx;
	background: #fff7e6;
	border: 1rpx solid #ffd591;
}

.hint-text {
	flex: 1;
	font-size: 24rpx;
	color: #ad6800;
	line-height: 1.6;
}

.hint-link {
	font-size: 24rpx;
	color: #d48806;
	font-weight: 600;
	margin-left: 16rpx;
	flex-shrink: 0;
}

/* 卡片通用 */
.card {
	background: #ffffff;
	border-radius: 28rpx;
	padding: 28rpx;
	margin-top: 24rpx;
	box-shadow: 0 8rpx 24rpx rgba(90, 70, 160, 0.08);
}

.card-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 20rpx;
}

.card-title {
	font-size: 30rpx;
	font-weight: 700;
	color: #2b2350;
}

.card-tip {
	font-size: 24rpx;
	color: #9d92c9;
}

/* 空状态 */
.empty-card {
	margin-top: 40rpx;
	align-items: center;
	display: flex;
	flex-direction: column;
	padding: 60rpx 40rpx;
}

.empty-star {
	font-size: 56rpx;
	color: #b39dfa;
	margin-bottom: 16rpx;
}

.empty-title {
	font-size: 32rpx;
	font-weight: 700;
	color: #2b2350;
	margin-bottom: 12rpx;
}

.empty-text {
	font-size: 26rpx;
	color: #8a80ab;
	line-height: 1.7;
	text-align: center;
	margin-bottom: 28rpx;
}

.empty-btn {
	background: linear-gradient(135deg, #a18cf5, #8f7bf0);
	color: #ffffff;
	border-radius: 40rpx;
	padding: 18rpx 48rpx;
	font-size: 28rpx;
	font-weight: 600;
}

/* 日 / 月 / 上升 三栏 */
.tri-row {
	display: flex;
	flex-direction: row;
	align-items: stretch;
	/* 负 margin 提入波浪白色区，实现三栏叠在波浪上的效果 */
	margin-top: -56rpx;
	padding: 0 0 6rpx;
}

.tri-cell {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
	border-right: 1rpx solid #ece6f8;
}

.tri-cell:last-child {
	border-right: none;
}

.tri-head {
	display: flex;
	flex-direction: row;
	align-items: center;
}

.tri-icon {
	width: 34rpx;
	height: 34rpx;
	margin-right: 8rpx;
}

.tri-label {
	font-size: 26rpx;
	color: #6f688c;
}

.tri-value {
	margin-top: 12rpx;
	font-size: 34rpx;
	font-weight: 800;
	color: #2f2a45;
}

/* 四象能量（米色卡片 + 半圆仪表盘） */
.element-card {
	background: #f9f4e8;
	border-radius: 28rpx;
	padding: 28rpx;
	margin-top: 24rpx;
}

.element-body {
	display: flex;
	flex-direction: row;
	align-items: center;
}

.gauge-wrap {
	position: relative;
	width: 310rpx;
	height: 178rpx;
	flex-shrink: 0;
}

.gauge-svg {
	width: 100%;
	height: 100%;
}

.gauge-center {
	position: absolute;
	left: 0;
	right: 0;
	bottom: 0;
	display: flex;
	flex-direction: column;
	align-items: center;
}

.gauge-pct {
	font-size: 40rpx;
	font-weight: 800;
	color: #2f2a45;
	line-height: 1.1;
}

.gauge-ele {
	font-size: 24rpx;
	color: #6f688c;
	margin-top: 2rpx;
}

.legend {
	flex: 1;
	margin-left: 30rpx;
}

.legend-row {
	display: flex;
	align-items: center;
	margin-bottom: 18rpx;
}

.legend-row:last-child {
	margin-bottom: 0;
}

.legend-dot {
	width: 22rpx;
	height: 22rpx;
	border-radius: 11rpx;
	margin-right: 14rpx;
}

.legend-name {
	flex: 1;
	font-size: 26rpx;
	color: #4a3d6e;
}

.legend-pct {
	font-size: 26rpx;
	font-weight: 700;
	color: #2b2350;
}

/* 性格关键词：白底区块 + 2×3 粉彩卡片 */
.kw-section {
	margin-top: 44rpx;
}

.section-title {
	display: block;
	font-size: 32rpx;
	font-weight: 800;
	color: #2f2a45;
	margin-bottom: 24rpx;
}

.kw-grid {
	display: flex;
	flex-direction: row;
	flex-wrap: wrap;
	justify-content: space-between;
}

.kw-cell {
	width: 32.2%;
	box-sizing: border-box;
	border-radius: 22rpx;
	padding: 22rpx 16rpx;
	margin-right: 1.7%;
	margin-bottom: 18rpx;
	text-align: center;
}

.kw-cell:nth-child(3n) {
	margin-right: 0;
}

.kw-cell:nth-last-child(-n + 3) {
	margin-bottom: 0;
}

.kw-top {
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: center;
}

.kw-icon {
	width: 24rpx;
	height: 24rpx;
	margin-right: 6rpx;
}

.kw-sign {
	font-size: 22rpx;
	color: #6f688c;
}

.kw-phrase {
	display: block;
	margin-top: 12rpx;
	font-size: 26rpx;
	font-weight: 800;
	color: #2f2a45;
}

/* 多面的我：浅暖粉底圆角卡 */
.faces-card {
	background: #fcf7f5;
	border: 2rpx solid #f3e4e4;
	border-radius: 24rpx;
	padding: 30rpx 30rpx;
	margin-top: 44rpx;
}

.face-item {
	margin-bottom: 24rpx;
}

.face-item:last-child {
	margin-bottom: 0;
}

.face-label-row {
	display: flex;
	flex-direction: row;
	align-items: center;
	margin-bottom: 6rpx;
}

.face-dot {
	width: 14rpx;
	height: 14rpx;
	border-radius: 50%;
	margin-right: 12rpx;
}

.face-label {
	font-size: 26rpx;
	font-weight: 700;
	color: #2f2a45;
}

.face-text {
	display: block;
	font-size: 26rpx;
	color: #55506e;
	line-height: 1.7;
	padding-left: 26rpx;
}

/* 相处秘密：奶油底卡片 + 左标签右文案 */
.secret-card {
	background: #FCF7F5;
	border-radius: 24rpx;
	padding: 30rpx 28rpx 12rpx;
	margin-top: 44rpx;
}

.secret-head {
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 6rpx;
}

.secret-title {
	font-size: 32rpx;
	font-weight: 800;
	color: #2f2a45;
}

.secret-link-icon {
	width: 52rpx;
	height: 44rpx;
}

.secret-row {
	display: flex;
	flex-direction: row;
	align-items: flex-start;
	padding: 22rpx 0;
	border-bottom: 1rpx solid #efe6d4;
}

.secret-row:last-child {
	border-bottom: none;
}

.secret-lead {
	width: 170rpx;
	flex-shrink: 0;
	font-size: 26rpx;
	font-weight: 700;
	color: #33294f;
	line-height: 1.7;
}

.secret-text {
	flex: 1;
	font-size: 26rpx;
	color: #6f688c;
	line-height: 1.7;
}

/* 今日宇宙频道 */
.daily-card {
	border-radius: 28rpx;
	margin-top: 24rpx;
	padding: 30rpx;
	background: linear-gradient(120.96deg, #FFF3CE 0%, #FFD6B8 44.2%, #FFAE93 85%);
	box-shadow: 0 10rpx 26rpx rgba(255, 174, 147, 0.30);
}

.daily-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 16rpx;
}

.daily-title {
	font-size: 30rpx;
	font-weight: 700;
	color: #8c4a21;
}

.daily-date {
	font-size: 24rpx;
	color: rgba(140, 74, 33, 0.75);
}

.daily-headline {
	display: block;
	font-size: 36rpx;
	font-weight: 800;
	color: #3a2a20;
	margin-bottom: 10rpx;
}

.daily-desc {
	display: block;
	font-size: 25rpx;
	color: rgba(58, 42, 32, 0.85);
	line-height: 1.7;
	margin-bottom: 20rpx;
}

.daily-tags {
	display: flex;
	flex-wrap: wrap;
}

.daily-tag {
	background: rgba(255, 255, 255, 0.55);
	border: 1rpx solid rgba(255, 255, 255, 0.9);
	border-radius: 26rpx;
	padding: 8rpx 22rpx;
	margin: 0 12rpx 10rpx 0;
	font-size: 22rpx;
	color: #8c4a21;
}

/* 幸运色 / 幸运物：一行横排 */
.daily-lucky {
	margin-top: 20rpx;
	padding-top: 18rpx;
	display: flex;
	flex-direction: row;
	align-items: center;
	border-top: 1rpx solid rgba(140, 74, 33, 0.15);
}

.lucky-label {
	flex-shrink: 0;
	font-size: 26rpx;
	font-weight: 700;
	color: #8c4a21;
}

.lucky-label-gap {
	margin-left: 40rpx;
}

.lucky-value-row {
	display: flex;
	flex-direction: row;
	align-items: center;
	margin-left: 14rpx;
}

.lucky-dot {
	width: 28rpx;
	height: 28rpx;
	border-radius: 14rpx;
	margin-right: 10rpx;
	border: 2rpx solid rgba(255, 255, 255, 0.9);
}

.lucky-value {
	margin-left: 20rpx;
	font-size: 26rpx;
	color: rgba(58, 42, 32, 0.85);
}

/* 星体与性格：奶油底卡片 + 星体行 */
.planet-card {
	background: #FCF7F5;
}

.planet-tip {
	font-size: 24rpx;
	color: rgba(58, 42, 32, 0.6);
}

.planet-row {
	border-bottom: 1rpx solid rgba(140, 74, 33, 0.12);
	padding: 20rpx 0;
}

.planet-row:last-child {
	border-bottom: none;
	padding-bottom: 0;
}

.planet-row-head {
	display: flex;
	flex-direction: row;
	align-items: center;
}

.planet-glyph {
	width: 48rpx;
	font-size: 34rpx;
	text-align: center;
	margin-right: 12rpx;
}

.planet-name {
	flex: 1;
	font-size: 30rpx;
	font-weight: 700;
	color: #33294f;
}

.planet-right {
	display: flex;
	flex-direction: row;
	align-items: center;
	flex-shrink: 0;
}

.planet-theme {
	font-size: 26rpx;
	color: rgba(58, 42, 32, 0.55);
	margin-right: 10rpx;
}

.planet-caret {
	font-size: 28rpx;
	color: rgba(58, 42, 32, 0.45);
}

.planet-desc {
	display: block;
	margin-top: 10rpx;
	margin-left: 60rpx;
	font-size: 26rpx;
	color: rgba(58, 42, 32, 0.85);
	line-height: 1.7;
}

/* 与 AI 探索自己：浅紫→暖粉渐变卡 */
.ai-card {
	border-radius: 28rpx;
	margin-top: 24rpx;
	padding: 28rpx;
	background: linear-gradient(120.96deg, #EEE6FF 0%, #F8E8F1 44.2%, #FFF1DD 85%);
}

.ai-head {
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: space-between;
}

.ai-spark {
	width: 52rpx;
	height: 42rpx;
}

.ai-sub {
	display: block;
	margin-top: 10rpx;
	font-size: 25rpx;
	color: #6f688c;
}

.ai-input-row {
	display: flex;
	flex-direction: row;
	align-items: center;
	margin-top: 22rpx;
}

.ai-input {
	flex: 1;
	height: 80rpx;
	background: #ffffff;
	border-radius: 40rpx;
	padding: 0 30rpx;
	font-size: 25rpx;
	color: #2b2350;
}

.ai-placeholder {
	color: #55506e;
}

.ai-send {
	width: 80rpx;
	height: 80rpx;
	border-radius: 40rpx;
	background: #33294f;
	display: flex;
	align-items: center;
	justify-content: center;
	margin-left: 14rpx;
	flex-shrink: 0;
}

.ai-send-icon {
	font-size: 32rpx;
	color: #ffffff;
}

/* 同频星球 */
.topic-sub {
	display: block;
	margin-top: -8rpx;
	font-size: 25rpx;
	color: #6f688c;
}

.topic-row {
	border-bottom: 1rpx solid rgba(140, 74, 33, 0.12);
	padding: 24rpx 0;
}

.topic-row:last-child {
	border-bottom: none;
	padding-bottom: 0;
}

.topic-head {
	display: flex;
	flex-direction: row;
	align-items: center;
}

.topic-avatar {
	width: 72rpx;
	height: 72rpx;
	border-radius: 36rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
}

.topic-avatar-icon {
	width: 40rpx;
	height: 40rpx;
}

.topic-name {
	margin-left: 20rpx;
	font-size: 30rpx;
	font-weight: 700;
	color: #2f2a45;
}

.topic-tag {
	margin-left: 16rpx;
	font-size: 24rpx;
	color: rgba(58, 42, 32, 0.55);
}

.topic-like {
	margin-left: auto;
	display: flex;
	align-items: center;
	flex-shrink: 0;
}

.topic-like-icon {
	font-size: 30rpx;
	color: #8c7f74;
	margin-right: 8rpx;
}

.topic-like-num {
	font-size: 26rpx;
	color: #55506e;
}

.topic-text {
	display: block;
	margin-top: 16rpx;
	font-size: 28rpx;
	color: #2f2a45;
	line-height: 1.6;
}

.foot-note {
	display: block;
	text-align: center;
	margin-top: 30rpx;
	font-size: 22rpx;
	color: #b3a9d9;
}

/* ==================== 生辰 Tab ==================== */
.top-bar.bazi-top {
	background: #CFE7FD;
}

/* 日主徽章：花形底 + 波纹符号 */
.b-badge-glyph {
	font-size: 52rpx;
	line-height: 1;
	color: #3a3357;
	margin-bottom: 6rpx;
}

/* 四柱一行四列 */
.b-pillars {
	display: flex;
	flex-direction: row;
	margin-top: -56rpx;
	padding: 6rpx 0;
}

.b-pillar {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
	border-right: 1rpx solid #ece6f8;
}

.b-pillar:last-child {
	border-right: none;
}

.b-pillar-label {
	font-size: 26rpx;
	color: #6f688c;
}

.b-pillar-value {
	margin-top: 12rpx;
	font-size: 36rpx;
	font-weight: 800;
	color: #2f2a45;
}

/* 通用卡片 / 区块标题 */
.b-card {
	background: #faf4ec;
	border-radius: 28rpx;
	padding: 28rpx;
	margin-top: 24rpx;
}

.b-card-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 20rpx;
}

.b-card-title {
	font-size: 30rpx;
	font-weight: 700;
	color: #2b2350;
}

.b-card-link {
	font-size: 24rpx;
	color: #9d92c9;
}

/* 命理印记卡片底色（浅紫） */
.b-imprint {
	background: #F8F6FC;
}

/* 十神分布卡片底色 */
.b-gods {
	background: #FCF8F6;
}

.b-section {
	margin-top: 44rpx;
}

.b-sec-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 24rpx;
}

.b-sec-title {
	font-size: 32rpx;
	font-weight: 800;
	color: #2f2a45;
}

.b-sec-link {
	font-size: 24rpx;
	color: #9d92c9;
}

/* 五行序章 */
.b-wx-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 10rpx;
}

.b-wx-legend {
	display: flex;
	flex-direction: row;
	align-items: center;
}

.b-wx-legend-item {
	display: flex;
	flex-direction: row;
	align-items: center;
	margin-left: 24rpx;
	font-size: 24rpx;
	color: #6f688c;
}

.b-wx-legend-svg {
	width: 34rpx;
	height: 12rpx;
	margin-right: 8rpx;
}

.b-wx-body {
	display: flex;
	flex-direction: row;
	align-items: center;
}

.b-wx-svg {
	width: 340rpx;
	height: 306rpx;
	flex-shrink: 0;
}

.b-wx-bars {
	flex: 1;
	margin-left: 16rpx;
}

.b-wx-bar-row {
	display: flex;
	flex-direction: row;
	align-items: center;
	margin-bottom: 20rpx;
}

.b-wx-bar-row:last-child {
	margin-bottom: 0;
}

.b-wx-bar-name {
	width: 34rpx;
	font-size: 26rpx;
	color: #4a3d6e;
}

.b-wx-track {
	flex: 1;
	height: 16rpx;
	border-radius: 8rpx;
	background: #efe7dc;
	margin: 0 16rpx;
	overflow: hidden;
}

.b-wx-fill {
	height: 100%;
	border-radius: 8rpx;
}

.b-wx-pct {
	width: 84rpx;
	text-align: right;
	font-size: 26rpx;
	font-weight: 700;
	color: #2b2350;
}

/* 能量调和 */
.b-energy-row {
	display: flex;
	flex-direction: row;
	justify-content: space-between;
}

.b-energy-tile {
	width: 32%;
	border-radius: 22rpx;
	padding: 24rpx 12rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
}

.b-energy-label {
	display: flex;
	flex-direction: row;
	align-items: center;
}

.b-energy-label text {
	font-size: 24rpx;
	color: #6f688c;
	margin-left: 8rpx;
}

.b-energy-icon {
	width: 30rpx;
	height: 26rpx;
}

.b-energy-value {
	margin-top: 14rpx;
	font-size: 28rpx;
	font-weight: 800;
	color: #2f2a45;
}

.b-energy-tip {
	display: block;
	text-align: center;
	margin-top: 26rpx;
	font-size: 25rpx;
	color: #6f688c;
}

/* 天赋地图 / 命理印记：图标行 */
.b-talent-row {
	display: flex;
	flex-direction: row;
	align-items: flex-start;
	margin-bottom: 28rpx;
}

.b-talent-row:last-child {
	margin-bottom: 0;
}

.b-icon-circle {
	width: 76rpx;
	height: 76rpx;
	border-radius: 38rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
	margin-right: 22rpx;
}

.b-icon-img {
	width: 40rpx;
	height: 40rpx;
}

.b-talent-main {
	flex: 1;
}

.b-talent-title-row {
	display: flex;
	flex-direction: row;
	align-items: center;
}

.b-talent-title {
	font-size: 30rpx;
	font-weight: 700;
	color: #2f2a45;
}

.b-talent-tag {
	font-size: 24rpx;
	color: #9d92c9;
	margin-left: 14rpx;
}

.b-talent-text {
	display: block;
	margin-top: 8rpx;
	font-size: 26rpx;
	color: #55506e;
	line-height: 1.7;
}

/* 缘分磁场 */
.b-bond-row {
	display: flex;
	flex-direction: row;
	justify-content: space-between;
}

.b-bond-card {
	width: 46%;
	border-radius: 24rpx;
	padding: 26rpx 24rpx;
}

.b-bond-card:first-child {
	margin-right: 8%;
}

.b-bond-label {
	font-size: 24rpx;
}

.b-bond-title {
	display: block;
	margin-top: 10rpx;
	font-size: 30rpx;
	font-weight: 800;
	color: #2f2a45;
}

.b-bond-text {
	display: block;
	margin-top: 10rpx;
	font-size: 25rpx;
	color: #55506e;
	line-height: 1.7;
}

.b-bond-tip {
	display: flex;
	flex-direction: row;
	align-items: flex-start;
	margin-top: 26rpx;
}

.b-bond-tip-label {
	flex-shrink: 0;
	font-size: 26rpx;
	color: #33294f;
	margin-right: 20rpx;
}

.b-bond-tip-text {
	flex: 1;
	font-size: 26rpx;
	color: #6f688c;
	line-height: 1.6;
}

/* 当下指引：暖橙渐变卡 */
.b-guide {
	position: relative;
	overflow: hidden;
	border-radius: 28rpx;
	margin-top: 24rpx;
	padding: 30rpx;
	background: linear-gradient(120.96deg, #FFF3CE 0%, #FFD6B8 44.2%, #FFAE93 85%);
	box-shadow: 0 10rpx 26rpx rgba(255, 174, 147, 0.30);
}

.b-guide-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	position: relative;
	z-index: 2;
}

.b-guide-title {
	font-size: 30rpx;
	font-weight: 700;
	color: #8c4a21;
}

.b-guide-date {
	font-size: 24rpx;
	color: rgba(140, 74, 33, 0.75);
}

.b-guide-headline {
	display: block;
	position: relative;
	z-index: 2;
	margin-top: 26rpx;
	font-size: 40rpx;
	font-weight: 800;
	color: #3a2a20;
}

.b-guide-text {
	display: block;
	position: relative;
	z-index: 2;
	margin-top: 16rpx;
	font-size: 26rpx;
	color: rgba(58, 42, 32, 0.85);
	line-height: 1.7;
}

.b-guide-sun {
	position: absolute;
	right: 64rpx;
	bottom: 56rpx;
	width: 92rpx;
	height: 92rpx;
	border-radius: 50%;
	background: #ffe9a8;
	opacity: 0.9;
}

.b-guide-hill {
	position: absolute;
	right: -60rpx;
	bottom: -110rpx;
	width: 420rpx;
	height: 240rpx;
	border-radius: 50%;
	background: rgba(214, 108, 84, 0.35);
}

/* 生命轨迹：大运时间轴 + 年度主题 */
.b-track-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 8rpx;
}

.b-track-label {
	font-size: 26rpx;
	color: #6f688c;
}

.b-track-current {
	font-size: 26rpx;
	font-weight: 700;
	color: #7c6bc4;
}

.b-steps {
	position: relative;
	display: flex;
	flex-direction: row;
	margin-top: 20rpx;
	padding: 0 6rpx;
}

.b-steps-line {
	position: absolute;
	left: 10%;
	right: 10%;
	top: 78rpx;
	height: 2rpx;
	background: #d9cff2;
}

.b-step {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
	position: relative;
	padding: 16rpx 0;
	border-radius: 20rpx;
}

.b-step.current {
	background: #efe9fb;
}

.b-step-name {
	font-size: 28rpx;
	font-weight: 600;
	color: #4a3d6e;
}

.b-step.current .b-step-name {
	color: #6a55c8;
	font-weight: 800;
}

.b-step-dot {
	width: 16rpx;
	height: 16rpx;
	border-radius: 50%;
	background: #c9bfe8;
	margin: 14rpx 0;
	position: relative;
	z-index: 2;
}

.b-step.current .b-step-dot {
	width: 24rpx;
	height: 24rpx;
	margin: 10rpx 0;
	background: #7c6bc4;
	border: 6rpx solid #ffffff;
	box-shadow: 0 0 0 2rpx #b7a8ec;
}

.b-step-year {
	font-size: 24rpx;
	color: #6f688c;
}

.b-step.current .b-step-year {
	color: #6a55c8;
	font-weight: 700;
}

.b-divider {
	height: 1rpx;
	background: #eae0d2;
	margin: 26rpx 0;
}

.b-years {
	display: flex;
	flex-direction: row;
	margin-top: 14rpx;
}

.b-year {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
	border-right: 1rpx solid #eae0d2;
}

.b-year:last-child {
	border-right: none;
}

.b-year-name {
	font-size: 26rpx;
	color: #6f688c;
}

.b-year.current .b-year-name {
	color: #e0703c;
	font-weight: 800;
}

.b-year-topic {
	margin-top: 14rpx;
	font-size: 28rpx;
	font-weight: 700;
	color: #2f2a45;
	padding: 8rpx 20rpx;
	border-radius: 24rpx;
}

.b-year.current .b-year-topic {
	background: #fdebe0;
	color: #e0703c;
}

/* 内在力量：十神柱状图 */
.b-gods-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.b-gods-label {
	font-size: 26rpx;
	color: #6f688c;
}

.b-gods-max {
	font-size: 24rpx;
	color: rgba(58, 42, 32, 0.55);
}

.b-gods-chart {
	display: flex;
	flex-direction: row;
	margin-top: 26rpx;
}

.b-god-col {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
}

.b-god-val {
	font-size: 23rpx;
	font-weight: 700;
	color: #2b2350;
	margin-bottom: 12rpx;
}

.b-god-val.zero {
	color: #b9b0a5;
	font-weight: 400;
}

.b-god-track {
	width: 20rpx;
	height: 170rpx;
	border-radius: 10rpx;
	background: #efe7dc;
	display: flex;
	flex-direction: column;
	justify-content: flex-end;
	overflow: hidden;
}

.b-god-fill {
	width: 100%;
	border-radius: 10rpx;
}

.b-god-name {
	margin-top: 12rpx;
	font-size: 22rpx;
	color: #6f688c;
}

.b-god-rows {
	margin-top: 30rpx;
	padding: 0 6rpx;
}

.b-god-row {
	display: flex;
	flex-direction: row;
	align-items: flex-start;
	margin-bottom: 26rpx;
}

.b-god-row:last-child {
	margin-bottom: 0;
}

.b-god-dot {
	width: 20rpx;
	height: 20rpx;
	border-radius: 50%;
	margin: 10rpx 16rpx 0 0;
	flex-shrink: 0;
}

.b-god-word {
	flex-shrink: 0;
	font-size: 28rpx;
	font-weight: 800;
	color: #2f2a45;
}

.b-god-tag {
	flex-shrink: 0;
	font-size: 24rpx;
	color: #9d92c9;
	margin: 4rpx 18rpx 0 12rpx;
}

.b-god-text {
	flex: 1;
	font-size: 26rpx;
	color: #55506e;
	line-height: 1.6;
}

/* 四柱秘语 */
.b-secret-row {
	display: flex;
	flex-direction: row;
	align-items: flex-start;
	padding: 24rpx 0;
	border-bottom: 1rpx solid #efe7dc;
}

.b-secret-row:first-child {
	padding-top: 8rpx;
}

.b-secret-row:last-child {
	border-bottom: none;
	padding-bottom: 0;
}

.b-secret-pillar {
	width: 130rpx;
	height: 130rpx;
	border-radius: 28rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
	margin-right: 24rpx;
}

.b-sp-label {
	font-size: 24rpx;
	color: #6f688c;
}

.b-sp-gz {
	margin-top: 6rpx;
	font-size: 34rpx;
	font-weight: 800;
	color: #2f2a45;
}

.b-secret-main {
	flex: 1;
}

.b-secret-headrow {
	display: flex;
	flex-direction: row;
	align-items: center;
}

.b-secret-title {
	font-size: 30rpx;
	font-weight: 800;
	color: #2f2a45;
}

.b-secret-tag {
	font-size: 24rpx;
	color: #9d92c9;
	margin-left: 14rpx;
}

.b-caret {
	margin-left: auto;
	font-size: 28rpx;
	color: #b9b0c9;
}

.b-secret-text {
	display: block;
	margin-top: 10rpx;
	font-size: 26rpx;
	color: #55506e;
	line-height: 1.7;
}

/* 同频回响 */
.b-topic-glyph {
	font-size: 36rpx;
	color: #4a3d6e;
}

.b-topic-msg {
	width: 36rpx;
	height: 36rpx;
	margin-right: 8rpx;
}

.tap-dim {
	opacity: 0.7;
}
</style>
