<template>
	<view class="page">
		<view class="status-bar"></view>
		<view class="nav"><view class="back" @click="goBack">‹</view><text class="title">{{ title }}</text></view>
		<view class="card">
			<text class="update">2026年12月更新</text>
			<view v-for="(item, i) in sections" :key="i" class="section">
				<text class="h">{{ i + 1 }}. {{ item.title }}</text>
				<text class="p">{{ item.text }}</text>
			</view>
		</view>
		<view class="primary" @click="goBack">我已阅读并同意</view>
	</view>
</template>

<script>
	const DOCS = {
		host: {
			title: '主播入驻协议',
			sections: [
				{ title: '入驻资格与实名要求', text: '申请成为 Rikalm 平台主播需年满18周岁，具备完全民事行为能力，并完成真实有效的个人实名认证。每个身份证件仅限绑定一个主播账号。' },
				{ title: '连线服务规范', text: '主播在语音连线与私信服务中应保持友善、尊重与专业态度，严禁传播低俗色情、迷信诈骗、医疗诊断承诺或诱导站外交易等内容。' },
				{ title: '收益结算与提现', text: '连线收益与礼物打赏将按平台公示比例计入主播钱包，支持通过已绑定的支付宝或微信账户按规则申请提现。' },
				{ title: '违规处理说明', text: '如违反本协议或社区公约，平台有权视情节采取警告、暂停连线权限、冻结结算收益或永久封禁账号等处理措施。' }
			]
		},
		service: {
			title: '直播服务规范',
			sections: [
				{ title: '主播准入与开播责任', text: '主播须确保已完成本人实名认证及资质核验，不得将直播账号出借、转让或交由他人代播。开播期间应对直播间语音、图文及连线互动内容承担直接管理责任。' },
				{ title: '公开连线与私人连线规范', text: '主播应根据本场服务领域提供真诚、正向的倾听与陪伴服务。私人连线属于一对一私密沟通场景，主播不得擅自录音、录屏或公开复述连线用户的个人隐私细节。' },
				{ title: '用户资料使用规范', text: '如开启“接收用户资料”功能，仅可在用户主动授权后查看其提交的资料用于当场沟通，严禁以任何形式导出、传播或用于本场服务以外的商业用途。' },
				{ title: '设备与服务质量保障', text: '开播前请完成麦克风与网络检测，确保声音清晰、环境安静。如遇突发网络中断或无法继续提供服务，应及时向连线用户说明并妥善结束本场直播。' },
				{ title: '未成年人保护声明', text: '平台严禁未成年人开播或参与付费连线打赏。如在连线过程中发现对方疑似未成年人，主播应立即礼貌终止连线并配合平台引导其开启未成年人模式。' }
			]
		},
		live: {
			title: '直播规则',
			sections: [
				{ title: '封面与标题规范', text: '直播封面、标题及简介需真实反映本场服务领域（如星盘、星座、智慧卡、紫微等），禁止使用低俗擦边图片、夸张虚假承诺或诱导性词汇。' },
				{ title: '直播内容红线', text: '严禁涉及违法违规、低俗色情、暴力及封建迷信恐吓内容；严禁对用户进行医疗诊断、投资理财收益保证或法律建议承诺；严禁在直播间或连线中引导用户添加微信、QQ等站外联系方式交易。' },
				{ title: '连线秩序与隐私保护', text: '开启“公开连线”时，主播有义务引导麦位文明交流；开启“接收用户资料”获取的生辰、星盘等信息仅限本场解读使用，严禁截图留存或向第三方泄露。' },
				{ title: '违规分级处罚', text: '违反上述规则将视情节轻重给予警告提醒、切断当前直播、限制连线权限（1-7天）或永久收回主播资格等处理。' }
			]
		}
	}
	export default {
		data() { return { title: '主播入驻协议', sections: [] } },
		onLoad(options = {}) {
			const doc = DOCS[options.type] || DOCS.host
			this.title = doc.title
			this.sections = doc.sections
		},
		methods: { goBack() { uni.redirectTo({ url: '/pages/live/apply' }) } }
	}
</script>

<style scoped>
	.page { min-height: 100vh; background: #f4f4f4; padding: 0 28rpx 60rpx; box-sizing: border-box; }
	.status-bar { height: var(--status-bar-height, 0); }
	.nav { height: 92rpx; display: flex; align-items: center; }
	.back { width: 56rpx; font-size: 52rpx; color: #111; }
	.title { flex: 1; text-align: center; font-size: 30rpx; font-weight: 700; color: #111; }
	.card { background: #fff; border-radius: 26rpx; padding: 30rpx 26rpx; }
	.update { display: block; text-align: right; font-size: 19rpx; color: #aaa; }
	.section { margin-top: 26rpx; }
	.h { display: block; font-size: 25rpx; font-weight: 700; color: #111; }
	.p { display: block; margin-top: 10rpx; font-size: 21rpx; line-height: 36rpx; color: #666; }
	.primary { margin-top: 30rpx; height: 92rpx; line-height: 92rpx; border-radius: 999rpx; background: #111; color: #fff; text-align: center; font-size: 25rpx; }
</style>
