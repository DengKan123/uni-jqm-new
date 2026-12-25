<template>
	<view>
		<!-- 顶部：紫色渐变背景 + 吉祥物（设计稿还原） -->
		<view class="hero">
			<image class="hero-bg" src="/static/xingzuo/top_background.svg" mode="aspectFill" />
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
					<!-- 标题区 -->
					<view class="hero-copy">
						<view class="hero-kicker">
							<image class="hero-star" src="/static/xingzuo/top_star.svg" mode="aspectFit" />
							<text class="hero-kicker-text">{{ profileName }}的星座原型</text>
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

		<template v-if="ready">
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
					<text class="section-title">{{ profileName }}的性格关键词</text>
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

				<text class="foot-note">星座解读由 AI 结合当前星盘档案生成 · 深度解读与合盘请进星盘</text>
			</view>
		</template>
	</view>
</template>

<script>
	import base from './astro-panel-base.js'

	// 「星座」盘式内容组件：hero 头部 + 星座解读正文
	export default {
		mixins: [base],
		data() {
			return {
				// 标记本组件需要 AI 星座页解读（与生辰页共用 mixin 但互不影响）
				constellationAiEnabled: true
			}
		}
	}
</script>

<style scoped>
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

	/* 内容区：三栏叠在波浪白色区上 */
	.body {
		position: relative;
		z-index: 2;
		padding: 0 32rpx;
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

	.tap-dim {
		opacity: 0.7;
	}
</style>
