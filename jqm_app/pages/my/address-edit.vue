<template>
	<view class="page">
		<!-- 固定顶部导航：编辑态右侧展示删除入口 -->
		<page-nav :title="pageTitle" bg="#f2f2f4">
			<template v-slot:right>
				<text class="nav-del" v-if="isEdit" @click="onDelete">删除</text>
			</template>
		</page-nav>

		<!-- 基础信息表单 -->
		<view class="form-card">
			<view class="form-row">
				<text class="form-label">收货人</text>
				<input class="form-input" type="text" v-model="form.receiverName" placeholder="请输入收货人姓名"
					placeholder-class="form-placeholder" />
			</view>
			<view class="form-row">
				<text class="form-label">手机号码</text>
				<input class="form-input" type="number" maxlength="11" v-model="form.receiverPhone"
					placeholder="请输入手机号码" placeholder-class="form-placeholder" />
			</view>
			<view class="form-row">
				<text class="form-label">所在地区</text>
				<picker class="form-picker" mode="region" @change="onRegionChange">
					<view class="picker-inner">
						<text class="picker-value" :class="{ 'picker-value-empty': !regionText }">
							{{ regionText || '请选择所在地区' }}
						</text>
						<text class="picker-arrow">›</text>
					</view>
				</picker>
			</view>
			<view class="form-row">
				<text class="form-label">详细地址</text>
				<input class="form-input" type="text" v-model="form.detailAddress" placeholder="街道、楼牌号等"
					placeholder-class="form-placeholder" />
			</view>
		</view>

		<!-- 地址标签与默认设置 -->
		<view class="form-card">
			<view class="form-row form-row-tag">
				<text class="form-label">地址标签</text>
				<view class="tag-list">
					<view class="tag-item" :class="{ 'tag-item-active': form.label === tag }"
						v-for="tag in labelOptions" :key="tag" @click="onSelectLabel(tag)">
						<text class="tag-item-txt" :class="{ 'tag-item-txt-active': form.label === tag }">{{ tag }}</text>
					</view>
				</view>
			</view>
			<view class="form-row form-row-switch">
				<view class="switch-info">
					<text class="switch-title">设为默认收货地址</text>
					<text class="switch-sub">下单时将优先使用该地址</text>
				</view>
				<switch class="default-switch" :checked="form.isDefault === 1" color="#ee4a56"
					@change="onDefaultChange" />
			</view>
		</view>

		<!-- 底部保存按钮 -->
		<view class="footer-safe"></view>
		<view class="footer">
			<view class="save-btn" hover-class="save-hover" @click="onSave">
				<text class="save-txt">保存地址</text>
			</view>
		</view>
	</view>
</template>

<script>
	import pageNav from '@/pages/component/page-nav.vue'
	import {
		saveAddress,
		deleteAddress
	} from '@/api/address.js'

	export default {
		components: {
			pageNav
		},
		data() {
			return {
				isEdit: false,
				form: {
					id: null,
					receiverName: '',
					receiverPhone: '',
					province: '',
					city: '',
					district: '',
					detailAddress: '',
					label: '',
					isDefault: 0
				},
				labelOptions: ['家', '公司', '学校', '家人'],
				// 保存/删除在途标记(防重复提交)
				submitting: false
			}
		},
		computed: {
			pageTitle() {
				return this.isEdit ? '编辑收货地址' : '新增收货地址'
			},
			regionText() {
				const f = this.form
				if (!f.province) return ''
				return [f.province, f.city, f.district].filter(Boolean).join(' ')
			}
		},
		onLoad(options) {
			if (options.id) {
				this.isEdit = true
				// 接收列表页回传的地址数据
				const channel = this.getOpenerEventChannel && this.getOpenerEventChannel()
				if (channel && channel.on) {
					channel.on('addressData', (data) => {
						this.form = { ...this.form, ...data }
					})
				}
			}
		},
		methods: {
			onRegionChange(e) {
				const [province, city, district] = e.detail.value
				this.form.province = province
				this.form.city = city
				this.form.district = district
			},
			onSelectLabel(tag) {
				this.form.label = this.form.label === tag ? '' : tag
			},
			onDefaultChange(e) {
				this.form.isDefault = e.detail.value ? 1 : 0
			},
			onDelete() {
				if (this.submitting) return
				uni.showModal({
					title: '删除地址',
					content: '确定要删除该收货地址吗？',
					confirmColor: '#ee4a56',
					success: async (res) => {
						if (!res.confirm) return
						this.submitting = true
						uni.showLoading({
							title: '正在删除'
						})
						try {
							await deleteAddress(this.form.id)
							uni.hideLoading()
							uni.showToast({
								title: '删除成功',
								icon: 'success'
							})
							setTimeout(() => {
								uni.navigateBack()
							}, 600)
						} catch (e) {
							uni.hideLoading()
							this.submitting = false
						}
					}
				})
			},
			async onSave() {
				if (this.submitting) return
				if (!this.form.receiverName.trim()) {
					return uni.showToast({ title: '请输入收货人姓名', icon: 'none' })
				}
				if (!/^1\d{10}$/.test(this.form.receiverPhone)) {
					return uni.showToast({ title: '请输入正确的手机号码', icon: 'none' })
				}
				if (!this.form.province) {
					return uni.showToast({ title: '请选择所在地区', icon: 'none' })
				}
				if (!this.form.detailAddress.trim()) {
					return uni.showToast({ title: '请输入详细地址', icon: 'none' })
				}
				this.submitting = true
				try {
					await saveAddress({
						id: this.form.id || null,
						receiverName: this.form.receiverName.trim(),
						receiverPhone: this.form.receiverPhone.trim(),
						province: this.form.province,
						city: this.form.city,
						district: this.form.district,
						detailAddress: this.form.detailAddress.trim(),
						label: this.form.label,
						isDefault: this.form.isDefault
					})
					uni.showToast({
						title: '保存成功',
						icon: 'success'
					})
					setTimeout(() => {
						uni.navigateBack()
					}, 600)
				} catch (e) {}
				this.submitting = false
			}
		}
	}
</script>

<style>
	page {
		background-color: #f2f2f4;
	}
</style>

<style scoped>
	.page {
		min-height: 100vh;
		background-color: #f2f2f4;
		color: #1a1a1a;
		font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue',
			'Microsoft YaHei', sans-serif;
	}

	/* 导航右侧删除 */
	.nav-del {
		font-size: 30rpx;
		color: #ee4a56;
	}

	/* 表单卡片 */
	.form-card {
		margin: 24rpx 32rpx 0;
		background-color: #ffffff;
		border-radius: 28rpx;
		padding: 0 32rpx;
	}

	.form-row {
		display: flex;
		flex-direction: row;
		align-items: center;
		min-height: 112rpx;
		border-bottom: 1rpx solid #f2f2f4;
	}

	.form-row:last-child {
		border-bottom: none;
	}

	.form-label {
		width: 160rpx;
		flex-shrink: 0;
		font-size: 28rpx;
		color: #1a1a1a;
	}

	.form-input {
		flex: 1;
		font-size: 28rpx;
		color: #1a1a1a;
	}

	.form-placeholder {
		color: #b9b9be;
	}

	/* 所在地区选择 */
	.form-picker {
		flex: 1;
	}

	.picker-inner {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
	}

	.picker-value {
		font-size: 28rpx;
		color: #1a1a1a;
	}

	.picker-value-empty {
		color: #b9b9be;
	}

	.picker-arrow {
		font-size: 34rpx;
		line-height: 1;
		color: #b9b9be;
	}

	/* 地址标签 */
	.form-row-tag {
		padding: 28rpx 0;
	}

	.tag-list {
		flex: 1;
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: flex-end;
		flex-wrap: nowrap;
	}

	.tag-item {
		background-color: #f2f2f4;
		border-radius: 999rpx;
		padding: 8rpx 24rpx;
		margin-left: 12rpx;
		flex-shrink: 0;
	}

	.tag-item-active {
		background-color: #ee4a56;
	}

	.tag-item-txt {
		font-size: 24rpx;
		color: #6b6b70;
	}

	.tag-item-txt-active {
		color: #ffffff;
	}

	/* 默认地址开关 */
	.form-row-switch {
		padding: 28rpx 0;
	}

	.switch-info {
		flex: 1;
		display: flex;
		flex-direction: column;
	}

	.switch-title {
		font-size: 28rpx;
		color: #1a1a1a;
	}

	.switch-sub {
		margin-top: 8rpx;
		font-size: 24rpx;
		color: #9a9aa0;
	}

	.default-switch {
		transform: scale(0.9);
	}

	/* 底部保存按钮 */
	.footer-safe {
		height: calc(160rpx + env(safe-area-inset-bottom));
	}

	.footer {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		padding: 24rpx 32rpx calc(24rpx + env(safe-area-inset-bottom));
		background: linear-gradient(to top, #f2f2f4 70%, rgba(242, 242, 244, 0));
	}

	.save-btn {
		height: 104rpx;
		border-radius: 999rpx;
		background: linear-gradient(90deg, #f25a5a, #ee4a56);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.save-hover {
		opacity: 0.85;
	}

	.save-txt {
		font-size: 32rpx;
		font-weight: 500;
		color: #ffffff;
	}
</style>
