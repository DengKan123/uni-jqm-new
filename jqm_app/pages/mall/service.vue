<template>
	<view class="page">
		<!-- 固定顶部导航：标题 + 人工客服入口 -->
		<page-nav title="在线客服" bg="#f5f6f8">
			<template v-slot:right>
				<view class="manual-btn" @click="onManual">
					<image class="manual-icon" :src="headsetSrc" mode="aspectFit" />
					<text class="manual-txt">人工客服</text>
				</view>
			</template>
		</page-nav>

		<!-- 会话区域 -->
		<scroll-view class="chat-area" scroll-y :scroll-into-view="scrollInto" scroll-with-animation>
			<!-- 客服信息卡片 -->
			<view class="bot-card">
				<image class="bot-card-avatar" :src="botAvatar" mode="aspectFill" />
				<view class="bot-card-info">
					<text class="bot-card-name">客服Rina</text>
					<text class="bot-card-desc">智能客服 · 7×24小时为您服务</text>
				</view>
			</view>

			<view class="msg" v-for="msg in messages" :key="msg.id" :id="'msg-' + msg.id">
				<!-- 时间提示 -->
				<view class="time-tip" v-if="msg.type === 'time'">
					<text class="time-txt">{{ msg.text }}</text>
				</view>

				<!-- 常见问题卡片 -->
				<view class="faq-card" v-else-if="msg.type === 'faq'">
					<view class="faq-head">
						<text class="faq-title">✨ 常见问题</text>
						<view class="faq-refresh" @click="onShuffle">
							<text class="faq-refresh-txt">换一换</text>
							<image class="faq-refresh-icon" :src="refreshSrc" mode="aspectFit" />
						</view>
					</view>
					<view class="faq-item" v-for="f in visibleFaqs" :key="f.label" @click="onFaq(f)">
						<image class="faq-icon" :src="f.icon" mode="aspectFit" />
						<text class="faq-label">{{ f.label }}</text>
						<text class="faq-arrow">›</text>
					</view>
				</view>

				<!-- 客服普通消息 -->
				<view class="row" v-else-if="msg.type === 'bot'">
					<image class="avatar" :src="botAvatar" mode="aspectFill" />
					<view class="bubble bot-bubble">
						<text class="bubble-txt">{{ msg.text }}</text>
					</view>
				</view>

				<!-- 客服步骤消息(带解决反馈) -->
				<view class="row" v-else-if="msg.type === 'bot-steps'">
					<image class="avatar" :src="botAvatar" mode="aspectFill" />
					<view class="bubble bot-bubble">
						<text class="bubble-txt">{{ msg.intro }}</text>
						<view class="steps-box" v-if="msg.steps && msg.steps.length">
							<view class="step" v-for="(s, j) in msg.steps" :key="j">
								<view class="step-num">
									<text class="step-num-txt">{{ j + 1 }}</text>
								</view>
								<text class="step-txt">{{ s }}</text>
							</view>
						</view>
						<text class="bubble-txt fb-question" v-if="msg.feedback === ''">以上内容是否解决了您的问题?</text>
						<view class="fb-btns" v-if="msg.feedback === ''">
							<view class="fb-btn" @click="onFeedback(msg, 'yes')">
								<image class="fb-icon" :src="thumbUpSrc" mode="aspectFit" />
								<text class="fb-txt">已解决</text>
							</view>
							<view class="fb-btn" @click="onFeedback(msg, 'no')">
								<image class="fb-icon" :src="thumbDownSrc" mode="aspectFit" />
								<text class="fb-txt">未解决</text>
							</view>
						</view>
						<view class="fb-done" v-else>
							<text class="fb-done-txt">{{ msg.feedback === 'yes' ? '感谢您的反馈，祝您生活愉快~' : '已为您转接人工客服，请稍候' }}</text>
						</view>
					</view>
				</view>

				<!-- 用户消息 -->
				<view class="row user" v-else>
					<view class="bubble user-bubble">
						<text class="bubble-txt user-txt">{{ msg.text }}</text>
					</view>
					<image class="avatar" :src="userAvatar" mode="aspectFill" />
				</view>
			</view>
			<view class="chat-bottom-space"></view>
		</scroll-view>

		<!-- 底部输入栏 -->
		<view class="input-bar">
			<view class="img-btn" @click="onPickImage">
				<image class="img-icon" :src="imgIconSrc" mode="aspectFit" />
			</view>
			<input class="ipt" v-model="draft" placeholder="请输入您的问题..." placeholder-class="ipt-ph"
				confirm-type="send" :adjust-position="true" @confirm="onSend" />
			<view class="send-btn" @click="onSend">
				<image class="send-icon" :src="sendSrc" mode="aspectFit" />
			</view>
		</view>
	</view>
</template>

<script>
	import pageNav from '@/pages/component/page-nav.vue'

	const toSrc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

	// 图标资源(SVG data URI)
	const SVG_HEADSET =
		"<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M4 14v-3a8 8 0 0 1 16 0v3'/><rect x='3' y='14' width='4' height='6' rx='1.5'/><rect x='17' y='14' width='4' height='6' rx='1.5'/></svg>"
	const SVG_REFRESH =
		"<svg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M21 12a9 9 0 1 1-2.64-6.36'/><path d='M21 4v5h-5'/></svg>"
	const SVG_THUMB_UP =
		"<svg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='#333333' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M7 11v9'/><path d='M7 11l4-7c1.5 0 2.5 1 2.5 2.5L13 11h6a2 2 0 0 1 2 2l-1.5 6a2 2 0 0 1-2 1.5H7'/></svg>"
	const SVG_THUMB_DOWN =
		"<svg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='#333333' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M7 13V4'/><path d='M7 13l4 7c1.5 0 2.5-1 2.5-2.5L13 13h6a2 2 0 0 0 2-2l-1.5-6a2 2 0 0 0-2-1.5H7'/></svg>"
	const SVG_IMG =
		"<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='#333333' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><rect x='3' y='5' width='18' height='14' rx='3'/><circle cx='9' cy='10' r='1.5'/><path d='M4.5 18l4.5-5 3 3 4-4 3.5 4'/></svg>"
	const SVG_SEND =
		"<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22' viewBox='0 0 24 24' fill='#ffffff'><path d='M3 11l18-8-8 18-2.2-7.2z'/></svg>"

	// 客服机器人头像(企鹅)
	const SVG_BOT_AVATAR =
		"<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'><circle cx='40' cy='40' r='40' fill='#e9edf3'/><ellipse cx='40' cy='46' rx='21' ry='25' fill='#33384a'/><ellipse cx='40' cy='52' rx='13' ry='17' fill='#ffffff'/><circle cx='31' cy='33' r='5' fill='#ffffff'/><circle cx='49' cy='33' r='5' fill='#ffffff'/><circle cx='32' cy='34' r='2.2' fill='#22262f'/><circle cx='48' cy='34' r='2.2' fill='#22262f'/><path d='M35.5 41 L44.5 41 L40 47.5 Z' fill='#f5a623'/></svg>"
	// 用户头像
	const SVG_USER_AVATAR =
		"<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'><circle cx='40' cy='40' r='40' fill='#d7dbe2'/><circle cx='40' cy='31' r='11' fill='#ffffff'/><path d='M19 64a21 15 0 0 1 42 0z' fill='#ffffff'/></svg>"

	const STROKE = (paths, color) =>
		"<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='" + (color || '#33384a') + "' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'>" + paths + "</svg>"

	/** 常见问题池(每次展示5条，换一换轮转) */
	const FAQ_POOL = [{
		label: '订单相关问题',
		icon: toSrc(STROKE("<rect x='3' y='4' width='18' height='4' rx='1'/><path d='M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8'/><path d='M10 12h4'/>")),
		intro: '关于订单查看，您可以这样操作：',
		steps: ['进入「我的-订单」页面', '选择要查看的订单', '点击订单可查看状态与详情', '如有异常可点击「联系客服」反馈']
	}, {
		label: '物流与配送',
		icon: toSrc(STROKE("<rect x='1' y='6' width='14' height='10' rx='1'/><path d='M15 9h4l3 3v4h-7'/><circle cx='6' cy='18' r='1.6'/><circle cx='18' cy='18' r='1.6'/>")),
		text: '实物商品在支付成功后48小时内发货，发货后可在「订单详情-物流信息」中查看运单进度。如物流长时间未更新，请联系人工客服协助处理哦~'
	}, {
		label: '售后与退款',
		icon: toSrc(STROKE("<circle cx='12' cy='12' r='9'/><path d='M8 6.5l4 5 4-5'/><path d='M12 11.5V18'/><path d='M8.8 13h6.4'/><path d='M8.8 15.5h6.4'/>")),
		intro: '您可以按照以下步骤申请售后：',
		steps: ['进入「我的-订单」页面', '选择需要售后的订单', '点击「申请售后」并选择售后类型', '提交相关说明与凭证，等待审核即可']
	}, {
		label: '产品与保修',
		icon: toSrc(STROKE("<path d='M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z'/>")),
		text: '商品自签收之日起享受国家规定的三包服务。若商品出现质量问题，可在「申请售后」中选择对应售后类型并提交凭证，审核通过后将为您安排退换或维修。'
	}, {
		label: '发票与凭证',
		icon: toSrc(STROKE("<path d='M6 3h12v18l-3-2-3 2-3-2-3 2z'/><path d='M9 8h6'/><path d='M9 12h6'/>")),
		text: '平台已支持电子发票开具，您可在支付完成后联系人工客服提交开票信息，电子发票将在1-3个工作日内发送至您的邮箱。'
	}, {
		label: '支付问题',
		icon: toSrc(STROKE("<rect x='3' y='5' width='18' height='14' rx='2'/><path d='M3 10h18'/>")),
		text: '若支付过程中遇到扣款但订单未完成的情况，请勿重复下单。系统通常会在30分钟内自动对账并原路退回，您也可以联系人工客服核实处理进度。'
	}, {
		label: '会员相关',
		icon: toSrc(STROKE("<path d='M4 18l-1.2-9 5.2 3 4-6 4 6 5.2-3L20 18z'/>")),
		text: '会员权益开通后立即生效，包含专属折扣与优先客服等特权。会员到期前可在「我的-会员中心」查看有效期并选择是否续费。'
	}, {
		label: '流量充值',
		icon: toSrc(STROKE("<path d='M13 3L5 13h5l-1 8 8-10h-5z'/>")),
		text: '流量包支付成功后系统将自动充值到您的账户，通常1分钟内到账。若长时间未到账，请在「订单详情」中确认订单状态后联系客服处理。'
	}, {
		label: '账号与安全',
		icon: toSrc(STROKE("<rect x='5' y='11' width='14' height='9' rx='2'/><path d='M8 11V8a4 4 0 0 1 8 0v3'/>")),
		text: '为保障账号安全，请勿将验证码透露给他人。如需更换绑定手机号，可在「设置-账号与安全」中通过短信验证完成换绑。'
	}, {
		label: '意见反馈',
		icon: toSrc(STROKE("<path d='M4 20h4L20 8l-4-4L4 16z'/>")),
		text: '感谢您对产品的关注与支持！您可以通过「我的-意见反馈」提交建议，我们会认真倾听每一条反馈并持续优化产品体验。'
	}]

	/** 通用兜底回复 */
	const FALLBACK_REPLIES = [
		'收到您的问题啦~ 小R正在为您整理答案，您也可以从「常见问题」中快速找到解决方案哦。',
		'抱歉，这个问题小R暂时没有标准答案呢。您可以点击右上角「人工客服」，由专属客服为您解答~'
	]

	let msgId = 0

	export default {
		components: {
			pageNav
		},
		data() {
			return {
				headsetSrc: toSrc(SVG_HEADSET),
				refreshSrc: toSrc(SVG_REFRESH),
				thumbUpSrc: toSrc(SVG_THUMB_UP),
				thumbDownSrc: toSrc(SVG_THUMB_DOWN),
				imgIconSrc: toSrc(SVG_IMG),
				sendSrc: toSrc(SVG_SEND),
				botAvatar: toSrc(SVG_BOT_AVATAR),
				userAvatar: toSrc(SVG_USER_AVATAR),
				messages: [],
				visibleFaqs: [],
				faqOffset: 0,
				draft: '',
				scrollInto: '',
				fallbackIdx: 0
			}
		},
		onLoad() {
			const now = new Date()
			const hh = String(now.getHours()).padStart(2, '0')
			const mm = String(now.getMinutes()).padStart(2, '0')
			this.push({ type: 'time', text: '今天 ' + hh + ':' + mm })
			this.push({
				type: 'bot',
				text: '您好~我是客服Rina，很高兴为您服务！您可以选择下方常见问题，或直接描述您的问题~'
			})
			this.push({ type: 'faq' })
			this.visibleFaqs = FAQ_POOL.slice(0, 5)
		},
		methods: {
			push(msg) {
				msg.id = ++msgId
				this.messages.push(msg)
				this.$nextTick(() => {
					this.scrollInto = 'msg-' + msg.id
				})
			},
			// 换一换：每次向后轮转5条
			onShuffle() {
				this.faqOffset = (this.faqOffset + 5) % FAQ_POOL.length
				const list = []
				for (let i = 0; i < 5; i++) {
					list.push(FAQ_POOL[(this.faqOffset + i) % FAQ_POOL.length])
				}
				this.visibleFaqs = list
			},
			// 点击常见问题：以用户消息形式提问并返回解答
			onFaq(f) {
				this.push({ type: 'user', text: f.label })
				setTimeout(() => {
					if (f.steps && f.steps.length) {
						this.push({ type: 'bot-steps', intro: f.intro, steps: f.steps, feedback: '' })
					} else {
						this.push({ type: 'bot-steps', intro: f.text, steps: [], feedback: '' })
					}
				}, 400)
			},
			onFeedback(msg, val) {
				msg.feedback = val
			},
			// 发送输入框内容
			onSend() {
				const text = (this.draft || '').trim()
				if (!text) return
				this.draft = ''
				this.push({ type: 'user', text })
				setTimeout(() => {
					const reply = FALLBACK_REPLIES[this.fallbackIdx % FALLBACK_REPLIES.length]
					this.fallbackIdx++
					this.push({ type: 'bot', text: reply })
				}, 600)
			},
			onPickImage() {
				uni.showToast({
					title: '图片上传功能开发中',
					icon: 'none'
				})
			},
			onManual() {
				uni.showToast({
					title: '人工客服接入中，请稍候',
					icon: 'none'
				})
			}
		}
	}
</script>

<style scoped>
	.page {
		height: 100vh;
		display: flex;
		flex-direction: column;
		background: #f5f6f8;
	}

	/* 人工客服入口 */
	.manual-btn {
		display: flex;
		align-items: center;
		background: #ffffff;
		border-radius: 32rpx;
		padding: 12rpx 24rpx;
		touch-action: manipulation;
	}

	.manual-icon {
		width: 32rpx;
		height: 32rpx;
		margin-right: 8rpx;
	}

	.manual-txt {
		font-size: 26rpx;
		color: #111111;
	}

	/* 会话区域 */
	.chat-area {
		flex: 1;
		min-height: 0;
		padding: 8rpx 24rpx 0;
		box-sizing: border-box;
	}

	.chat-bottom-space {
		height: 24rpx;
	}

	.msg {
		margin-bottom: 24rpx;
	}

	/* 时间提示 */
	.time-tip {
		display: flex;
		justify-content: center;
		padding: 16rpx 0 8rpx;
	}

	.time-txt {
		font-size: 24rpx;
		color: #9a9a9e;
	}

	/* 客服信息卡片 */
	.bot-card {
		background: #ffffff;
		border-radius: 24rpx;
		padding: 28rpx;
		display: flex;
		align-items: center;
		margin-bottom: 24rpx;
	}

	.bot-card-avatar {
		width: 88rpx;
		height: 88rpx;
		border-radius: 50%;
		flex-shrink: 0;
	}

	.bot-card-info {
		margin-left: 24rpx;
		display: flex;
		flex-direction: column;
	}

	.bot-card-name {
		font-size: 32rpx;
		font-weight: 700;
		color: #111111;
	}

	.bot-card-desc {
		font-size: 24rpx;
		color: #9a9a9e;
		margin-top: 10rpx;
	}

	/* 气泡行 */
	.row {
		display: flex;
		align-items: flex-start;
	}

	.row.user {
		justify-content: flex-end;
	}

	.avatar {
		width: 76rpx;
		height: 76rpx;
		border-radius: 50%;
		flex-shrink: 0;
	}

	.bubble {
		max-width: 540rpx;
		border-radius: 24rpx;
		padding: 24rpx 28rpx;
		box-sizing: border-box;
	}

	.bot-bubble {
		background: #ffffff;
		margin-left: 20rpx;
	}

	.user-bubble {
		background: #fde7e7;
		margin-right: 20rpx;
	}

	.bubble-txt {
		font-size: 28rpx;
		color: #333333;
		line-height: 1.6;
		word-break: break-all;
	}

	.user-txt {
		color: #333333;
	}

	/* 常见问题卡片 */
	.faq-card {
		background: #ffffff;
		border-radius: 24rpx;
		padding: 10rpx 28rpx;
	}

	.faq-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 20rpx 0;
	}

	.faq-title {
		font-size: 30rpx;
		font-weight: 700;
		color: #111111;
	}

	.faq-refresh {
		display: flex;
		align-items: center;
		touch-action: manipulation;
	}

	.faq-refresh-txt {
		font-size: 26rpx;
		color: #333333;
		margin-right: 8rpx;
	}

	.faq-refresh-icon {
		width: 32rpx;
		height: 32rpx;
	}

	.faq-item {
		display: flex;
		align-items: center;
		padding: 28rpx 0;
		border-top: 1rpx solid #f0f0f2;
		touch-action: manipulation;
	}

	.faq-icon {
		width: 36rpx;
		height: 36rpx;
		flex-shrink: 0;
		margin-right: 20rpx;
	}

	.faq-label {
		flex: 1;
		font-size: 28rpx;
		color: #333333;
	}

	.faq-arrow {
		font-size: 34rpx;
		color: #9a9a9e;
		line-height: 1;
		margin-left: 12rpx;
	}

	/* 步骤盒子 */
	.steps-box {
		background: #f5f6f8;
		border-radius: 16rpx;
		padding: 20rpx 24rpx;
		margin-top: 20rpx;
	}

	.step {
		display: flex;
		align-items: flex-start;
		margin-bottom: 20rpx;
	}

	.step:last-child {
		margin-bottom: 0;
	}

	.step-num {
		width: 36rpx;
		height: 36rpx;
		border-radius: 50%;
		background: #fde7e7;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		margin-right: 18rpx;
	}

	.step-num-txt {
		font-size: 22rpx;
		font-weight: 600;
		color: #F84848;
	}

	.step-txt {
		flex: 1;
		font-size: 26rpx;
		color: #333333;
		line-height: 1.5;
		margin-top: 4rpx;
	}

	/* 解决反馈 */
	.fb-question {
		margin-top: 20rpx;
	}

	.fb-btns {
		display: flex;
		gap: 20rpx;
		margin-top: 20rpx;
	}

	.fb-btn {
		flex: 1;
		height: 72rpx;
		border: 1rpx solid #e3e3e7;
		border-radius: 36rpx;
		background: #ffffff;
		display: flex;
		align-items: center;
		justify-content: center;
		touch-action: manipulation;
	}

	.fb-icon {
		width: 30rpx;
		height: 30rpx;
		margin-right: 10rpx;
	}

	.fb-txt {
		font-size: 26rpx;
		color: #333333;
	}

	.fb-done {
		margin-top: 20rpx;
	}

	.fb-done-txt {
		font-size: 24rpx;
		color: #9a9a9e;
	}

	/* 底部输入栏 */
	.input-bar {
		display: flex;
		align-items: center;
		background: #f5f6f8;
		padding: 16rpx 24rpx calc(16rpx + env(safe-area-inset-bottom));
	}

	.img-btn {
		width: 80rpx;
		height: 80rpx;
		background: #ffffff;
		border-radius: 40rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		touch-action: manipulation;
	}

	.img-icon {
		width: 38rpx;
		height: 38rpx;
	}

	.ipt {
		flex: 1;
		height: 80rpx;
		background: #ffffff;
		border-radius: 40rpx;
		margin: 0 16rpx;
		padding: 0 32rpx;
		font-size: 28rpx;
		color: #333333;
	}

	.ipt-ph {
		color: #b8b8bc;
	}

	.send-btn {
		width: 80rpx;
		height: 80rpx;
		background: #F84848;
		border-radius: 40rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		touch-action: manipulation;
	}

	.send-icon {
		width: 38rpx;
		height: 38rpx;
	}
</style>
