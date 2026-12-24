<template>
	<view>
		<!-- 顶部：蓝色渐变背景（设计稿还原） -->
		<view class="hero">
			<image class="hero-bg" src="/static/shengchen/background.png" mode="aspectFill" />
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

				<template v-else>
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
			</view>
			<!-- 波浪分隔（绝对定位在 hero 底部，曲线上方透出蓝色） -->
			<image class="hero-wave" src="/static/xingzuo/top_bolang.svg" mode="widthFix" />
		</view>

		<template v-if="ready">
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
						<view class="b-wx-graph">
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
								<!-- 五行节点（文字用 view 覆盖层渲染，避免 uni-app 编译掉 svg 内的 text） -->
								<g>
									<circle cx="100" cy="30" r="20" fill="#DDF2E4" stroke="#5FB878" stroke-width="2" />
									<circle cx="159" cy="73" r="20" fill="#FBE3DF" stroke="#E0705F" stroke-width="2" />
									<circle cx="136" cy="146" r="20" fill="#F2E4D5" stroke="#B98A5E" stroke-width="2" />
									<circle cx="64" cy="146" r="20" fill="#FAF0D2" stroke="#E0B23C" stroke-width="2" />
									<circle cx="41" cy="73" r="20" fill="#DCEBFB" stroke="#5B9BE0" stroke-width="2" />
								</g>
							</svg>
							<text class="b-wx-node" style="left: 50%; top: 16.67%; color: #3B8C5C;">木</text>
							<text class="b-wx-node" style="left: 79.5%; top: 40.56%; color: #C75644;">火</text>
							<text class="b-wx-node" style="left: 68%; top: 81.11%; color: #9A6B3C;">土</text>
							<text class="b-wx-node" style="left: 32%; top: 81.11%; color: #B98A1E;">金</text>
							<text class="b-wx-node" style="left: 20.5%; top: 40.56%; color: #3C74B8;">水</text>
						</view>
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
</template>

<script>
	import base from './astro-panel-base.js'

	// 「生辰」盘式内容组件：hero 头部 + 四柱解读正文
	export default {
		mixins: [base]
	}
</script>

<style scoped>
	/* ===== 顶部蓝色区域（设计稿 1:1） ===== */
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

	/* 日主徽章：花形底 + 波纹符号 */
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

	.b-badge-glyph {
		font-size: 52rpx;
		line-height: 1;
		color: #3a3357;
		margin-bottom: 6rpx;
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

	/* 内容区：四柱叠在波浪白色区上 */
	.body {
		position: relative;
		z-index: 2;
		padding: 0 32rpx;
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

	.b-wx-graph {
		position: relative;
		width: 340rpx;
		height: 306rpx;
		flex-shrink: 0;
	}

	.b-wx-svg {
		width: 100%;
		height: 100%;
		display: block;
	}

	.b-wx-node {
		position: absolute;
		transform: translate(-50%, -50%);
		font-size: 30rpx;
		line-height: 1;
		text-align: center;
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

	/* 卡片通用（同频回响沿用星座页卡片样式） */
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

	.planet-card {
		background: #FCF7F5;
	}

	.planet-tip {
		font-size: 24rpx;
		color: rgba(58, 42, 32, 0.6);
	}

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

	/* 与 AI 共探人生：浅紫→暖粉渐变卡 */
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

	/* 缘分磁场头部链接图标（沿用星座页样式） */
	.secret-link-icon {
		width: 52rpx;
		height: 44rpx;
	}

	.foot-note {
		display: block;
		text-align: center;
		margin-top: 30rpx;
		font-size: 22rpx;
		color: #b3a9d9;
	}

	.tap-dim {
		opacity: 0.7;
	}
</style>
