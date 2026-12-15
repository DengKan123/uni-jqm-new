<template>
	<view class="page">
		<page-nav title="举报"></page-nav>

		<!-- 选择内容 -->
		<view class="card">
			<text class="card-title">选择内容</text>
			<view class="row" :class="{ divided: idx > 0 }" v-for="(item, idx) in contentOptions" :key="item.type"
				@click="contentType = item.type">
				<text class="row-txt">{{ item.label }}</text>
				<view class="radio" :class="{ checked: contentType === item.type }">
					<image v-if="contentType === item.type" class="radio-check" :src="toSrc(SVG_CHECK)"
						mode="aspectFit" />
				</view>
			</view>
		</view>

		<!-- 选择举报原因 -->
		<view class="card">
			<text class="card-title">选择举报原因</text>
			<view class="reason" v-for="(reason, idx) in reasons" :key="reason.type"
				:class="{ divided: idx > 0 }" @click="reasonType = reason.type">
				<view class="reason-info">
					<text class="reason-title">{{ reason.label }}</text>
					<text class="reason-desc">{{ reason.desc }}</text>
				</view>
				<view class="radio" :class="{ checked: reasonType === reason.type }">
					<image v-if="reasonType === reason.type" class="radio-check" :src="toSrc(SVG_CHECK)"
						mode="aspectFit" />
				</view>
			</view>
		</view>

		<!-- 举报描述 -->
		<view class="card">
			<text class="card-title">举报描述</text>
			<view class="desc-wrap">
				<textarea class="desc-ipt" v-model="desc" maxlength="200" placeholder="请描述你要举报的具体原因"
					placeholder-class="desc-ph" />
				<text class="counter">{{ desc.length }}/200</text>
			</view>
		</view>

		<!-- 提交按钮 -->
		<view class="footer">
			<view class="submit-btn" :class="{ disabled: !canSubmit || submitting }" @click="onSubmit">
				<text class="submit-txt">{{ submitting ? '提交中...' : '提交' }}</text>
			</view>
		</view>
	</view>
</template>

<script>
	import pageNav from '@/pages/component/page-nav.vue'

	const toSrc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

	const SVG_CHECK =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#ffffff' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'><path d='M5 12.5l4.5 4.5L19 7'/></svg>"

	export default {
		components: {
			pageNav
		},
		data() {
			return {
				postId: '',
				contentType: 0,
				reasonType: 0,
				contentOptions: [{
						type: 1,
						label: '角色名称/简介'
					},
					{
						type: 2,
						label: '角色设定'
					},
					{
						type: 3,
						label: '图片'
					},
					{
						type: 4,
						label: '视频'
					},
					{
						type: 5,
						label: '音色'
					}
				],
				reasons: [{
						type: 1,
						label: '对他人造成困扰或危害',
						desc: '含政治敏感、色情低俗、血腥暴力、违法违规、虚假谣言、辱骂攻击、引人不适等可能对他人造成困扰或危害的内容'
					},
					{
						type: 2,
						label: '侵犯我 / 我的组织的权益',
						desc: '含有中伤名誉、泄露隐私及隐私、抄袭侵权、假冒商标或专利、冒充身份等对我造成侵权的内容'
					}
				],
				desc: '',
				submitting: false
			}
		},
		computed: {
			canSubmit() {
				return this.contentType > 0 && this.reasonType > 0
			}
		},
		onLoad(options = {}) {
			this.postId = String(options.id || '')
		},
		methods: {
			toSrc,
			onSubmit() {
				if (!this.canSubmit || this.submitting) return
				// TODO 举报提交接口待接入后端（social_report 暂仅支持用户举报），当前为前端提交成功反馈
				this.submitting = true
				setTimeout(() => {
					this.submitting = false
					uni.showToast({
						title: '举报已提交，我们会尽快核实处理',
						icon: 'none'
					})
					setTimeout(() => {
						uni.navigateBack()
					}, 1200)
				}, 500)
			}
		}
	}
</script>

<style scoped>
	page {
		background: #f5f6f8;
	}

	.page {
		width: 100%;
		min-height: 100vh;
		background: #f5f6f8;
		box-sizing: border-box;
		padding-bottom: calc(40rpx + env(safe-area-inset-bottom));
	}

	/* 卡片 */
	.card {
		background: #ffffff;
		border-radius: 24rpx;
		margin: 24rpx;
		padding: 32rpx;
		box-sizing: border-box;
	}

	.card-title {
		font-size: 30rpx;
		font-weight: 600;
		color: #111;
	}

	/* 选择内容行 */
	.row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 36rpx 4rpx;
	}

	.row.divided {
		border-top: 1rpx solid #f2f2f4;
	}

	.row-txt {
		font-size: 30rpx;
		color: #111;
	}

	/* 单选框 */
	.radio {
		width: 44rpx;
		height: 44rpx;
		border-radius: 50%;
		border: 2rpx solid #d5d5d8;
		box-sizing: border-box;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.radio.checked {
		background: #111111;
		border-color: #111111;
	}

	.radio-check {
		width: 26rpx;
		height: 26rpx;
	}

	/* 举报原因 */
	.reason {
		display: flex;
		align-items: center;
		padding: 32rpx 4rpx;
	}

	.reason.divided {
		border-top: 1rpx solid #f2f2f4;
	}

	.reason-info {
		flex: 1;
		min-width: 0;
		margin-right: 24rpx;
	}

	.reason-title {
		display: block;
		font-size: 30rpx;
		font-weight: 600;
		color: #111;
	}

	.reason-desc {
		display: block;
		margin-top: 14rpx;
		font-size: 24rpx;
		line-height: 1.6;
		color: #9a9a9a;
	}

	/* 举报描述 */
	.desc-wrap {
		position: relative;
		margin-top: 24rpx;
	}

	.desc-ipt {
		width: 100%;
		height: 220rpx;
		background: #f5f6f8;
		border-radius: 20rpx;
		padding: 24rpx 28rpx 56rpx;
		box-sizing: border-box;
		font-size: 26rpx;
		color: #111;
		line-height: 1.6;
	}

	.desc-ph {
		color: #b0b0b0;
		font-size: 26rpx;
	}

	.counter {
		position: absolute;
		right: 28rpx;
		bottom: 20rpx;
		font-size: 22rpx;
		color: #b0b0b0;
	}

	/* 提交按钮：正常文档流，跟随内容排在最后 */
	.footer {
		margin: 40rpx 32rpx 0;
	}

	.submit-btn {
		height: 96rpx;
		border-radius: 999rpx;
		background-color: #0b0b0c;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.submit-btn.disabled {
		background-color: #c9c9cf;
	}

	.submit-txt {
		font-size: 32rpx;
		color: #ffffff;
		font-weight: 500;
	}
</style>
