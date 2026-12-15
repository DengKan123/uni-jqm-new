<template>
	<view class="page">
		<view class="status-bar"></view>
		<view class="nav"><view class="back" @click="goBack">‹</view><text class="title">闪币充值协议</text><view class="space"></view></view>
		<view class="card">
			<view class="head"><text class="title2">《闪币充值协议》</text><text class="update">2026年12月更新</text></view>
			<text class="h">1. 闪币说明与用途</text>
			<text class="p">闪币是 rikal m 平台发行的虚拟代币，仅限在 rikal m 官方客户端内用于购买语音连线、礼物打赏、虚拟装扮等增值服务。不可兑换为法定货币，不可转让或跨账号转移。</text>
			<text class="h">2. 充值渠道与到账规则</text>
			<text class="p">您可通过 App Store 内购或其他官方授权支付方式充值闪币（默认参考比例为 ¥1 = 10 闪币，具体以充值页面展示为准）。支付完成后，对应闪币将自动发放至您当前登录的 rikal m 账号。</text>
			<text class="h">3. 虚拟商品退换说明</text>
			<text class="p">闪币属于数字化虚拟商品，一经充值成功并到账，除法律法规另有强制性规定或平台系统故障导致重复扣款外，不支持退货、退款或逆向兑换。</text>
			<text class="h">4. 未成年人充值提示</text>
			<text class="p">未成年人应在法定监护人知情、同意并指导下使用充值服务，请理性消费。如发现未成年人未经监护人同意进行大额充值，监护人可通过平台客服通道提交核验申请。</text>
			<text class="h">5. 账号安全与异常处理</text>
			<text class="p">请勿通过任何非官方第三方代充或低价渠道购买闪币，由此引发的账号、封禁或资产损失由用户自行承担。如遇支付成功但未及时到账，请保留支付凭证联系在线客服核查处理。</text>
		</view>
		<view class="primary" @click="goBack">我已阅读并同意</view>
	</view>
</template>

<script>
	export default {
		methods: { goBack() { uni.redirectTo({ url: '/pages/mall/mall?tab=coin' }) } }
	}
</script>

<style scoped>
	.page { min-height: 100vh; background: #f5f5f7; padding: 0 24rpx 40rpx; box-sizing: border-box; }
	.status-bar { height: var(--status-bar-height, 0px); }
	.nav { height: 90rpx; display: flex; align-items: center; }
	.back { width: 56rpx; font-size: 52rpx; color: #111; }
	.title { flex: 1; text-align: center; font-size: 30rpx; font-weight: 700; color: #111; }
	.space { width: 56rpx; }
	.card { background: #fff; border-radius: 24rpx; padding: 26rpx; }
	.head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12rpx; }
	.title2 { font-size: 27rpx; font-weight: 700; color: #111; }
	.update { font-size: 16rpx; color: #aaa; }
	.h { display: block; margin-top: 20rpx; font-size: 22rpx; font-weight: 700; color: #111; }
	.p { display: block; margin-top: 8rpx; font-size: 19rpx; line-height: 31rpx; color: #666; }
	.primary { margin-top: 24rpx; height: 90rpx; line-height: 90rpx; border-radius: 999rpx; background: #111; color: #fff; text-align: center; font-size: 24rpx; }
</style>
