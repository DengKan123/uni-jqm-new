<template>
	<view class="page">
		<view class="status-bar"></view>

		<!-- 顶部导航 -->
		<view class="nav">
			<view class="back" @click="onBack">
				<text class="back-ico">←</text>
			</view>
			<text class="nav-title">意见与反馈</text>
			<view class="nav-placeholder"></view>
		</view>

		<!-- 问题类型 -->
		<view class="card">
			<text class="card-title">问题类型</text>
			<view class="type-row">
				<view v-for="t in types" :key="t.value" class="type-tag"
					:class="{ active: form.type === t.value }" hover-class="tag-hover"
					@click="form.type = t.value">
					<text class="type-txt" :class="{ 'type-txt-active': form.type === t.value }">{{ t.label }}</text>
				</view>
			</view>
		</view>

		<!-- 问题描述 -->
		<view class="card">
			<text class="card-title">问题描述</text>
			<view class="content-box">
				<textarea class="content-ipt" v-model="form.content" :maxlength="300" placeholder="请详细描述你遇到的问题或建议，我们会尽快处理…"
					placeholder-class="ph" />
				<view class="content-foot">
					<view class="img-add" v-if="!form.images.length" hover-class="tag-hover" @click="onChooseImage">
						<image class="img-add-ico" :src="toSrc(SVG_IMAGE)" mode="aspectFit" />
						<text class="img-add-txt">图片</text>
					</view>
					<view class="img-list" v-else>
						<view class="img-item" v-for="(img, i) in form.images" :key="i">
							<image class="img-thumb" :src="img" mode="aspectFill" @click="onPreviewImage(i)" />
							<view class="img-del" @click.stop="onRemoveImage(i)">
								<text class="img-del-txt">✕</text>
							</view>
						</view>
						<view class="img-add img-add-small" v-if="form.images.length < 9" hover-class="tag-hover"
							@click="onChooseImage">
							<image class="img-add-ico" :src="toSrc(SVG_IMAGE)" mode="aspectFit" />
						</view>
					</view>
					<text class="count">{{ form.content.length }}/300</text>
				</view>
			</view>
		</view>

		<!-- 联系方式 -->
		<view class="card">
			<text class="card-title">联系方式（选填）</text>
			<input class="contact-ipt" v-model="form.contact" :maxlength="128" placeholder="手机号 / 邮箱，方便我们联系你"
				placeholder-class="ph" />
		</view>

		<!-- 提交 -->
		<view class="submit-wrap">
			<view class="submit-btn" :class="{ disabled: !canSubmit }" hover-class="submit-hover" @click="onSubmit">
				<text class="submit-txt">提交反馈</text>
			</view>
		</view>
	</view>
</template>

<script>
	import {
		request
	} from '@/utils/request.js'
	import {
		BASE_URL
	} from '@/config/env.js'
	import {
		useUserStore
	} from '@/store/user.js'

	const toSrc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

	const SVG_IMAGE =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#9a9aa0' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'><rect x='3' y='4' width='18' height='16' rx='2.5'/><circle cx='9' cy='10' r='1.8'/><path d='M3.5 17.5l5-5 4 4 3.5-3.5 4.5 4.5'/><path d='M17.5 6.5v4M19.5 8.5h-4' stroke='#9a9aa0'/></svg>"

	export default {
		data() {
			return {
				SVG_IMAGE,
				toSrc,
				types: [{
						label: '功能异常',
						value: 1
					},
					{
						label: '体验建议',
						value: 2
					},
					{
						label: '账号问题',
						value: 3
					},
					{
						label: '其他',
						value: 4
					}
				],
				form: {
					type: 1,
					content: '',
					images: [],
					contact: ''
				},
				submitting: false
			}
		},
		computed: {
			canSubmit() {
				return !!this.form.type && !!this.form.content.trim() && !this.submitting
			}
		},
		methods: {
			onBack() {
				uni.navigateBack()
			},
			// 选图并上传至对象存储，成功后记录服务端URL
			onChooseImage() {
				const remain = 9 - this.form.images.length
				uni.chooseImage({
					count: remain,
					sizeType: ['compressed'],
					success: (res) => {
						const paths = res.tempFilePaths || []
						paths.forEach(p => this.uploadImage(p))
					}
				})
			},
			uploadImage(filePath) {
				const userStore = useUserStore()
				uni.showLoading({
					title: '上传中'
				})
				uni.uploadFile({
					url: BASE_URL + '/admin/admin_file/upload',
					filePath,
					name: 'file',
					header: userStore.token ? {
						Authorization: userStore.token
					} : {},
					success: (res) => {
						let body = {}
						try {
							body = JSON.parse(res.data) || {}
						} catch (e) {}
						if (res.statusCode === 200 && body.success && body.data && body.data.fileUrl) {
							this.form.images.push(body.data.fileUrl)
						} else {
							uni.showToast({
								title: body.message || '图片上传失败',
								icon: 'none'
							})
						}
					},
					fail: () => {
						uni.showToast({
							title: '图片上传失败',
							icon: 'none'
						})
					},
					complete: () => {
						uni.hideLoading()
					}
				})
			},
			onRemoveImage(i) {
				this.form.images.splice(i, 1)
			},
			onPreviewImage(i) {
				uni.previewImage({
					urls: this.form.images,
					current: i
				})
			},
			async onSubmit() {
				if (!this.canSubmit) return
				this.submitting = true
				try {
					await request({
						url: '/user/feedback/submit',
						data: {
							type: this.form.type,
							content: this.form.content.trim(),
							imageUrls: this.form.images,
							contact: this.form.contact.trim() || null
						}
					})
					uni.showToast({
						title: '提交成功，感谢反馈',
						icon: 'success'
					})
					setTimeout(() => uni.navigateBack(), 800)
				} catch (e) {
					// 失败提示由 request 统一处理
				}
				this.submitting = false
			}
		}
	}
</script>

<style>
	page {
		background-color: #f5f5f7;
	}
</style>

<style scoped>
	.page {
		position: relative;
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		background-color: #f5f5f7;
		color: #0b0b0c;
		font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue',
			'Microsoft YaHei', sans-serif;
	}

	.status-bar {
		height: var(--status-bar-height);
		flex-shrink: 0;
	}

	/* 顶部导航 */
	.nav {
		flex-shrink: 0;
		position: relative;
		display: flex;
		flex-direction: row;
		align-items: center;
		height: 88rpx;
		padding: 0 36rpx;
	}

	.back {
		width: 64rpx;
		height: 64rpx;
		display: flex;
		align-items: center;
		justify-content: flex-start;
	}

	.back-ico {
		font-size: 48rpx;
		line-height: 1;
		color: #0b0b0c;
	}

	.nav-title {
		position: absolute;
		left: 0;
		right: 0;
		text-align: center;
		font-size: 32rpx;
		font-weight: 700;
		color: #0b0b0c;
		pointer-events: none;
	}

	.nav-placeholder {
		width: 64rpx;
	}

	/* 卡片 */
	.card {
		background-color: #ffffff;
		border-radius: 24rpx;
		padding: 36rpx 32rpx;
		margin: 24rpx 24rpx 0;
	}

	.card-title {
		display: block;
		font-size: 30rpx;
		font-weight: 700;
		color: #0b0b0c;
	}

	/* 问题类型胶囊 */
	.type-row {
		display: flex;
		flex-direction: row;
		flex-wrap: wrap;
		gap: 20rpx;
		margin-top: 28rpx;
	}

	.type-tag {
		touch-action: manipulation;
		height: 72rpx;
		box-sizing: border-box;
		padding: 0 36rpx;
		border-radius: 999rpx;
		background-color: #f2f2f4;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.type-tag.active {
		background-color: #0b0b0c;
	}

	.tag-hover {
		opacity: 0.8;
	}

	.type-txt {
		font-size: 26rpx;
		color: #55555c;
	}

	.type-txt-active {
		color: #ffffff;
	}

	/* 问题描述 */
	.content-box {
		margin-top: 28rpx;
		background-color: #f5f5f7;
		border-radius: 20rpx;
		padding: 28rpx;
	}

	.content-ipt {
		width: 100%;
		height: 220rpx;
		box-sizing: border-box;
		font-size: 26rpx;
		line-height: 1.6;
		color: #0b0b0c;
	}

	.ph {
		color: #b9b9be;
	}

	.content-foot {
		margin-top: 16rpx;
		display: flex;
		flex-direction: row;
		align-items: flex-end;
		justify-content: space-between;
	}

	.img-add {
		touch-action: manipulation;
		width: 120rpx;
		height: 120rpx;
		border-radius: 16rpx;
		background-color: #ececef;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
	}

	.img-add-small {
		width: 100rpx;
		height: 100rpx;
	}

	.img-add-ico {
		width: 40rpx;
		height: 40rpx;
	}

	.img-add-txt {
		margin-top: 8rpx;
		font-size: 22rpx;
		color: #9a9aa0;
	}

	.img-list {
		flex: 1;
		display: flex;
		flex-direction: row;
		flex-wrap: wrap;
		gap: 16rpx;
		align-items: center;
	}

	.img-item {
		position: relative;
		width: 120rpx;
		height: 120rpx;
	}

	.img-thumb {
		width: 100%;
		height: 100%;
		border-radius: 16rpx;
	}

	.img-del {
		position: absolute;
		top: -12rpx;
		right: -12rpx;
		width: 36rpx;
		height: 36rpx;
		border-radius: 50%;
		background-color: #0b0b0c;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.img-del-txt {
		font-size: 20rpx;
		line-height: 1;
		color: #ffffff;
	}

	.count {
		font-size: 24rpx;
		color: #9a9aa0;
	}

	/* 联系方式 */
	.contact-ipt {
		margin-top: 28rpx;
		width: 100%;
		height: 104rpx;
		box-sizing: border-box;
		background-color: #f5f5f7;
		border-radius: 20rpx;
		padding: 0 28rpx;
		font-size: 26rpx;
		color: #0b0b0c;
	}

	/* 提交按钮 */
	.submit-wrap {
		padding: 48rpx 24rpx calc(40rpx + env(safe-area-inset-bottom));
	}

	.submit-btn {
		height: 104rpx;
		background-color: #0b0b0c;
		border-radius: 999rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.submit-btn.disabled {
		background-color: #c9c9cf;
	}

	.submit-hover {
		opacity: 0.85;
	}

	.submit-txt {
		font-size: 30rpx;
		font-weight: lighter;
		color: #ffffff;
	}
</style>
