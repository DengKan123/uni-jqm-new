<template>
	<view class="page">
		<view class="status-bar"></view>

		<view class="nav">
			<view class="back" hover-class="back-hover" @click="goBack">
				<view class="arrow"></view>
			</view>
			<text class="nav-title">连线提问</text>
		</view>

		<!-- 导师卡片 -->
		<view class="tutor">
			<view class="tutor-avatar">
				<image class="tutor-img" src="/static/sq/2.png" mode="aspectFill" />
				<view class="tutor-dot"></view>
			</view>
			<view class="tutor-main">
				<text class="tutor-name">偷听旋律</text>
				<text class="tutor-role">星座达人 | 解忧大师</text>
			</view>
			<view class="tutor-tags">
				<view class="ttag">
					<text class="ttag-k">近期连麦</text>
					<text class="ttag-v">1301</text>
				</view>
				<view class="ttag">
					<text class="ttag-k">近期好评</text>
					<text class="ttag-v">100%</text>
				</view>
				<view class="ttag">
					<text class="ttag-k">入住平台</text>
					<text class="ttag-v">108天</text>
				</view>
			</view>
		</view>

		<!-- 下单面板 -->
		<view class="panel">
			<view class="tabs">
				<view class="tab" :class="{ on: mode === 'text' }" @click="mode = 'text'">
					<text class="tab-txt">文字沟通</text>
				</view>
				<view class="tab" :class="{ on: mode === 'voice' }" @click="mode = 'voice'">
					<text class="tab-txt">语音沟通</text>
				</view>
			</view>

			<!-- 文字：问题输入 -->
			<view v-if="mode === 'text'" class="question">
				<textarea class="q-input" v-model="question" maxlength="300" placeholder="/请输入问题"
					placeholder-class="q-ph" />
			</view>

			<!-- 语音：声音选择 -->
			<view v-else class="voice">
				<text class="voice-label">声音</text>
				<view class="voices">
					<view class="voice-item" :class="{ on: voice === 'original' }" @click="voice = 'original'">
						<text class="voice-txt">原声</text>
					</view>
					<view class="voice-item" :class="{ on: voice === 'female' }" @click="voice = 'female'">
						<text class="voice-txt">女声</text>
					</view>
					<view class="voice-item" :class="{ on: voice === 'male' }" @click="voice = 'male'">
						<text class="voice-txt">男声</text>
					</view>
				</view>
			</view>

			<view class="sec">
				<text class="sec-txt">{{ mode === 'text' ? '支付方式' : '结算方式' }}</text>
				<text v-if="mode === 'voice'" class="sec-sub">（根据连线时长实时结算）</text>
			</view>

			<view class="pay-card">
				<view class="pay-row" v-for="p in pays" :key="p.key" hover-class="pay-hover" @click="pay = p.key">
					<image class="pay-ico" :src="p.icon" mode="aspectFit" />
					<text class="pay-name">{{ p.name }}</text>
					<view class="radio" :class="{ on: pay === p.key }">
						<view v-if="pay === p.key" class="radio-check"></view>
					</view>
				</view>
			</view>

			<text class="sec-txt rules-title">{{ mode === 'text' ? '文字沟通须知' : '语音沟通须知' }}</text>
			<view class="rules">
				<text class="rule" v-for="(r, i) in rules" :key="i">{{ i + 1 }}. {{ r }}</text>
			</view>
		</view>

		<!-- 底部按钮 -->
		<view class="footer">
			<view class="submit" hover-class="submit-hover" @click="submit">
				<text class="submit-txt">{{ mode === 'text' ? '立即连线' : '立即私人连线' }}</text>
			</view>
		</view>
	</view>
</template>

<script>
	const TEXT_RULES = [
		'形式：一对一私信文字解答，仅限约定主题。',
		'付费：需在平台内全额支付【金额】元，咨询关系才成立；不接受私下转账。',
		'时效：顾问在【24】小时内发出首次回复，首次回复后【7】天内为有效沟通期。',
		'提问：一次说清背景、已尝试的做法、想解决什么，尽量在【300】字以内；材料一次传齐。',
		'条数：有效期内双方合计不超过【x】条；不代做文件、不逐条改稿、不接新主题。',
		'取消：开始前【24】小时以上取消全额退款，【24】小时内退【50】%；顾问首次回复后取消不予退款。',
		'规范：禁止辱骂、骚扰、涉黄涉暴及索要私人联系方式；违规可终止服务且不退款。',
		'隐私：会话内容双方均不得外传；平台在【x】个月后清理记录。',
		'边界：仅提供经验建议，不构成医疗、法律、投资、心理治疗等专业意见，也不对决定结果负责。'
	]
	const VOICE_RULES = [
		'形式：一对一实时通话，单次【30/45/60】分钟，开始即计时、不暂停；仅限约定主题。',
		'付费：在平台内全额支付【金额】元；开始前【2】小时由顾问发送接入方式。',
		'接入：提前【5】分钟上线测试设备；迟到【10】分钟视为爽约，不退款；顾问迟到超【10】分钟，可全额退款或免费改期。',
		'环境：安静、无第三方在场，戴耳机；通话中不录音、录像、投屏、公放。',
		'中断：用户侧原因累计超【10】分钟不补时；顾问侧原因按中断时长延长补时。',
		'取消：开始前【24】小时以上全额退款，【24】小时内退【50】%，开始后取消按挂断不退款。',
		'规范：不越范围沟通约定，不索要私人联系方式，不私下见面；导流骚扰可立即终止通话且不退款。',
		'隐私：通话内容保密；平台不保存录音，仅保留时长与接入记录用于争议处理。',
		'边界：同文字咨询，仅经验性建议，不承担专业意见责任。',
		'未成年：未满【18】周岁需监护人同意方可预约。'
	]

	export default {
		data() {
			return {
				mode: 'text',
				question: '',
				voice: 'original',
				pay: 'alipay',
				type: 'private',
				pays: [{
						key: 'alipay',
						name: '支付宝',
						icon: '/static/live/live_frame_6.png'
					},
					{
						key: 'wechat',
						name: '微信',
						icon: '/static/live/live_vector_1.png'
					},
					{
						key: 'unionpay',
						name: '云闪付',
						icon: '/static/live/live_frame_7.png'
					}
				],
				textRules: TEXT_RULES,
				voiceRules: VOICE_RULES
			}
		},
		computed: {
			rules() {
				return this.mode === 'text' ? this.textRules : this.voiceRules
			},
			amount() {
				return this.mode === 'text' ? '68' : '128'
			}
		},
		onLoad(options) {
			if (options && options.type) this.type = options.type
		},
		methods: {
			goBack() {
				const pages = getCurrentPages()
				if (pages && pages.length > 1) {
					uni.navigateBack({
						delta: 1
					})
				} else {
					uni.reLaunch({
						url: '/pages/live/live'
					})
				}
			},
			submit() {
				if (this.mode === 'text' && !this.question.trim()) {
					uni.showToast({
						title: '请先输入想问的问题',
						icon: 'none'
					})
					return
				}
				uni.showModal({
					title: '确认支付',
					content: `支付 ¥${this.amount} 后${this.mode === 'text' ? '进入文字沟通' : '等待顾问接入语音'}`,
					confirmText: '去支付',
					success: res => {
						if (!res.confirm) return
						uni.showToast({
							title: '支付成功',
							icon: 'none'
						})
						setTimeout(() => {
							uni.redirectTo({
								url: this.mode === 'text' ? '/pages/live/chat' : '/pages/live/call'
							})
						}, 300)
					}
				})
			}
		}
	}
</script>

<style scoped>
	page {
		background-color: #f7f7f7;
	}

	.page {
		min-height: 100vh;
		box-sizing: border-box;
		padding-bottom: 200rpx;
		background: #f7f7f7;
	}

	.status-bar {
		width: 100%;
		height: 0;
		height: var(--status-bar-height, 0);
	}

	/* ---------- 导航 ---------- */
	.nav {
		position: relative;
		height: 88rpx;
		padding: 0 32rpx;
		display: flex;
		align-items: center;
	}

	.back {
		width: 56rpx;
		height: 56rpx;
		display: flex;
		align-items: center;
	}

	.back-hover {
		opacity: 0.5;
	}

	.arrow {
		width: 22rpx;
		height: 22rpx;
		border-left: 4rpx solid #111;
		border-bottom: 4rpx solid #111;
		border-radius: 2rpx;
		transform: rotate(45deg);
	}

	.nav-title {
		position: absolute;
		left: 0;
		right: 0;
		text-align: center;
		font-size: 34rpx;
		font-weight: 700;
		color: #111;
		pointer-events: none;
	}

	/* ---------- 导师卡片 ---------- */
	.tutor {
		position: relative;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		margin: 8rpx 32rpx 0;
		padding: 24rpx;
		border-radius: 28rpx;
		background: #2b2b2b;
		overflow: hidden;
	}

	.tutor::after {
		content: 'R';
		position: absolute;
		right: -20rpx;
		bottom: -80rpx;
		font-family: Arial, Helvetica, sans-serif;
		font-size: 220rpx;
		font-weight: 900;
		line-height: 1;
		color: rgba(255, 255, 255, 0.04);
		pointer-events: none;
	}

	.tutor-avatar {
		position: relative;
		flex-shrink: 0;
		width: 104rpx;
		height: 104rpx;
		padding: 3rpx;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.9);
		box-sizing: border-box;
	}

	.tutor-img {
		width: 100%;
		height: 100%;
		border-radius: 50%;
	}

	.tutor-dot {
		position: absolute;
		right: 0;
		bottom: 2rpx;
		width: 20rpx;
		height: 20rpx;
		border-radius: 50%;
		background: #2ee06f;
		border: 4rpx solid #2b2b2b;
	}

	.tutor-main {
		flex: 1;
		min-width: 0;
		margin-left: 18rpx;
	}

	.tutor-name {
		font-size: 30rpx;
		font-weight: 700;
		color: #fff;
	}

	.tutor-role {
		display: block;
		margin-top: 8rpx;
		font-size: 20rpx;
		color: rgba(255, 255, 255, 0.5);
	}

	.tutor-tags {
		display: flex;
		align-items: center;
		width: 100%;
		margin-top: 18rpx;
	}

	.ttag {
		display: flex;
		align-items: center;
		height: 40rpx;
		margin-right: 12rpx;
		padding: 0 12rpx;
		border: 1rpx solid rgba(255, 255, 255, 0.14);
		border-radius: 8rpx;
		background: rgba(255, 255, 255, 0.04);
	}

	.ttag-k {
		font-size: 17rpx;
		color: rgba(255, 255, 255, 0.45);
	}

	.ttag-v {
		margin-left: 6rpx;
		font-size: 18rpx;
		color: rgba(255, 255, 255, 0.8);
	}

	/* ---------- 下单面板 ---------- */
	.panel {
		margin: 20rpx 32rpx 0;
		padding: 28rpx 26rpx 26rpx;
		border-radius: 28rpx;
		background: #2b2b2b;
	}

	.tabs {
		display: flex;
		align-items: center;
	}

	.tab {
		position: relative;
		margin-right: 36rpx;
		padding-bottom: 14rpx;
	}

	.tab-txt {
		font-size: 26rpx;
		color: rgba(255, 255, 255, 0.45);
	}

	.tab.on .tab-txt {
		font-weight: 700;
		color: #fff;
	}

	.tab.on::after {
		content: '';
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		height: 4rpx;
		border-radius: 3rpx;
		background: #fff;
	}

	/* 问题输入 */
	.question {
		position: relative;
		margin-top: 20rpx;
	}

	.q-input {
		width: 100%;
		height: 400rpx;
		resize: none;
		padding: 24rpx;
		border-radius: 16rpx;
		background: rgba(255, 255, 255, 0.14);
		font-size: 24rpx;
		line-height: 1.6;
		color: #fff;
		box-sizing: border-box;
	}

	.q-ph {
		color: rgba(255, 255, 255, 0.4);
		font-size: 24rpx;
	}

	/* 声音 */
	.voice {
		display: flex;
		align-items: center;
		margin-top: 24rpx;
	}

	.voice-label {
		font-size: 24rpx;
		color: rgba(255, 255, 255, 0.85);
		margin-right: 20rpx;
	}

	.voices {
		display: flex;
		align-items: center;
	}

	.voice-item {
		height: 60rpx;
		margin-right: 14rpx;
		padding: 0 28rpx;
		border-radius: 12rpx;
		background: #3d3d3d;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.voice-item.on {
		background: #f6bc06;
	}

	.voice-txt {
		font-size: 22rpx;
		color: rgba(255, 255, 255, 0.75);
	}

	.voice-item.on .voice-txt {
		font-weight: 600;
		color: #1a1a1a;
	}

	/* 区块标题 */
	.sec {
		display: flex;
		align-items: baseline;
		margin-top: 34rpx;
	}

	.sec-txt {
		display: block;
		font-size: 26rpx;
		font-weight: 700;
		color: #fff;
		margin-top: 34rpx;
	}

	.sec .sec-txt {
		margin-top: 0;
	}

	.sec-sub {
		margin-left: 8rpx;
		font-size: 19rpx;
		color: rgba(255, 255, 255, 0.4);
	}

	/* 支付 */
	.pay-card {
		margin-top: 16rpx;
		border-radius: 20rpx;
		background: #fff;
		overflow: hidden;
	}

	.pay-row {
		display: flex;
		align-items: center;
		height: 96rpx;
		padding: 0 24rpx;
		border-bottom: 1rpx solid #f1f1f1;
	}

	.pay-row:last-child {
		border-bottom: none;
	}

	.pay-hover {
		background: #fafafa;
	}

	.pay-ico {
		width: 44rpx;
		height: 44rpx;
	}

	.pay-name {
		flex: 1;
		margin-left: 20rpx;
		font-size: 24rpx;
		color: #222;
	}

	.radio {
		width: 34rpx;
		height: 34rpx;
		border-radius: 50%;
		border: 2rpx solid #d8d8d8;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.radio.on {
		border-color: #22c55e;
		background: #22c55e;
	}

	.radio-check {
		width: 14rpx;
		height: 7rpx;
		border-left: 3rpx solid #fff;
		border-bottom: 3rpx solid #fff;
		transform: rotate(-45deg) translateY(-1rpx);
	}

	/* 须知 */
	.rules-title {
		margin-top: 34rpx;
	}

	.rules {
		margin-top: 16rpx;
	}

	.rule {
		display: block;
		font-size: 19rpx;
		line-height: 1.75;
		color: rgba(255, 255, 255, 0.55);
		margin-bottom: 6rpx;
	}

	/* ---------- 底部 ---------- */
	.footer {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		padding: 18rpx 32rpx;
		padding-bottom: calc(18rpx + env(safe-area-inset-bottom));
		background: linear-gradient(180deg, rgba(247, 247, 247, 0) 0%, #f7f7f7 30%);
	}

	.submit {
		height: 92rpx;
		border-radius: 999rpx;
		background: #111;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.submit-hover {
		opacity: 0.85;
	}

	.submit-txt {
		font-size: 26rpx;
		font-weight: 600;
		color: #fff;
	}
</style>
