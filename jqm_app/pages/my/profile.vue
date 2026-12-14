<template>
	<view class="page">
		<view class="status-bar"></view>

		<!-- 顶部导航 -->
		<view class="nav">
			<view class="back" @click="onBack">
				<text class="back-ico">←</text>
			</view>
			<text class="nav-title">修改资料</text>
			<view class="nav-placeholder"></view>
		</view>

		<!-- 头像 -->
		<view class="avatar-wrap" @click="onChooseAvatar">
			<image class="avatar" :src="avatar" mode="aspectFill" />
			<view class="camera">
				<image class="camera-img" :src="toSrc(SVG_CAMERA)" mode="aspectFit" />
			</view>
		</view>

		<!-- 表单 -->
		<view class="form">
			<text class="label">昵称</text>
			<input class="ipt" v-model="form.nickname" maxlength="16" placeholder="请输入昵称" placeholder-class="ph" />

			<text class="label gap">ID</text>
			<input class="ipt" v-model="form.username" placeholder="请输入ID" placeholder-class="ph" />

			<text class="label gap">性别</text>
			<view class="gender-cell" hover-class="cell-hover" @click="chooseGender">
				<text class="gender-value">{{ genderLabel }}</text>
				<text class="gender-arrow">›</text>
			</view>
		</view>

		<!-- 保存按钮 -->
		<view class="save-wrap">
			<view class="save-btn" hover-class="save-hover" @click="onSave">
				<text class="save-txt">保存修改</text>
			</view>
		</view>
	</view>
</template>

<script>
	import {
		useUserStore
	} from '@/store/user.js'
	import {
		request
	} from '@/utils/request.js'
	import { uploadCommunityFile } from '@/api/community.js'
	import { updateZimProfile } from '@/common/zim.js'

	const SVG_CAMERA =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'><circle cx='12' cy='12' r='12' fill='#000000'/><rect x='5' y='8' width='11' height='8' rx='1.8' fill='#ffffff'/><circle cx='10.5' cy='12' r='2.2' fill='none' stroke='#000000' stroke-width='1.4'/><path d='M17.5 10.5l3.5-2v7l-3.5-2z' fill='#ffffff'/></svg>"

	const toSrc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

	export default {
		data() {
			return {
				SVG_CAMERA,
				form: {
					nickname: '',
					username: '',
					gender: 0
				}
			}
		},
		computed: {
			userInfo() {
				return useUserStore().userInfo
			},
			avatar() {
				return this.form.avatar || (this.userInfo && this.userInfo.avatar) || '/static/icon/avatar.png'
			},
			genderLabel() {
				return ['未知', '男', '女'][this.form.gender] || '未知'
			}
		},
		onLoad() {
			this.form.nickname = (this.userInfo && this.userInfo.nickname) || ''
			this.form.username = (this.userInfo && this.userInfo.username) || ''
			this.form.avatar = (this.userInfo && this.userInfo.avatar) || ''
			this.form.gender = this.userInfo && this.userInfo.gender != null ? this.userInfo.gender : 0
			this.loadProfile()
		},
		methods: {
			toSrc,
			chooseGender() {
				uni.showActionSheet({
					itemList: ['未知', '男', '女'],
					success: (res) => {
						this.form.gender = res.tapIndex
					}
				})
			},
			// 拉取后端资料回显(失败静默用 Pinia 兜底值)
			async loadProfile() {
				try {
					const res = await request({
						url: '/user/user_profile/mine'
					})
					if (res && res.username) this.form.username = res.username
					if (res && res.nickname) this.form.nickname = res.nickname
					if (res && res.avatar) this.form.avatar = res.avatar
					if (res && res.gender != null) this.form.gender = res.gender
				} catch (e) {}
			},
			onBack() {
				uni.navigateBack()
			},
			onChooseAvatar() {
				if (this.uploadingAvatar) return
				uni.chooseImage({
					count: 1,
					sizeType: ['compressed'],
					success: async (res) => {
						const path = res.tempFilePaths && res.tempFilePaths[0]
						if (!path) return
						const previous = this.form.avatar
						this.form.avatar = path
						this.uploadingAvatar = true
						uni.showLoading({ title: '上传中', mask: true })
						try {
							const uploaded = await uploadCommunityFile({ filePath: path, type: 'image' })
							if (!uploaded || !uploaded.url) throw new Error('上传失败')
							this.form.avatar = uploaded.url
						} catch (e) {
							this.form.avatar = previous
							uni.showToast({ title: e.message || '头像上传失败', icon: 'none' })
						} finally {
							this.uploadingAvatar = false
							uni.hideLoading()
						}
					}
				})
			},
			async onSave() {
				const nickname = this.form.nickname.trim()
				if (nickname.length < 2 || nickname.length > 16) {
					uni.showToast({
						title: '昵称需为2-16个字符',
						icon: 'none'
					})
					return
				}
				if (this.uploadingAvatar) {
					uni.showToast({ title: '头像正在上传，请稍候', icon: 'none' })
					return
				}
				const username = this.form.username.trim()
				if (!/^[a-zA-Z0-9_]{4,32}$/.test(username)) {
					uni.showToast({
						title: 'ID仅支持4-32位字母、数字或下划线',
						icon: 'none'
					})
					return
				}
				// 保存用户名+性别到后端
				const res = await request({
					url: '/user/user_profile/update',
					data: {
						username,
						nickname,
						avatar: this.form.avatar,
						gender: this.form.gender
					}
				})
				const avatar = (res && res.avatar) || this.form.avatar
				const userStore = useUserStore()
				userStore.setUser(Object.assign({}, this.userInfo || {}, {
					nickname: (res && res.nickname) || nickname,
					avatar,
					username: (res && res.username) || username,
					gender: (res && res.gender) != null ? res.gender : this.form.gender
				}))
				try {
					await updateZimProfile((res && res.nickname) || nickname, avatar)
				} catch (e) {}
				uni.showToast({
					title: '保存成功',
					icon: 'success'
				})
				setTimeout(() => uni.navigateBack(), 600)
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
		position: relative;
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		background-color: #f2f2f4;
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

	/* 头像 */
	.avatar-wrap {
		position: relative;
		width: 200rpx;
		height: 200rpx;
		margin: 48rpx auto 0;
	}

	.avatar {
		width: 100%;
		height: 100%;
		border-radius: 50%;
	}

	.camera {
		position: absolute;
		right: 8rpx;
		bottom: 8rpx;
		width: 56rpx;
		height: 56rpx;
		border-radius: 50%;
		background-color: #ffffff;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.camera-img {
		width: 56rpx;
		height: 56rpx;
		border-radius: 50%;
	}

	/* 表单 */
	.form {
		padding: 64rpx 56rpx 0;
	}

	.label {
		display: block;
		font-size: 28rpx;
		font-weight: 500;
		color: #0b0b0c;
		margin-bottom: 20rpx;
	}

	.label.gap {
		margin-top: 44rpx;
	}

	.ipt {
		width: 100%;
		height: 112rpx;
		box-sizing: border-box;
		background-color: #ffffff;
		border-radius: 999rpx;
		padding: 0 44rpx;
		font-size: 28rpx;
		color: #9a9aa0;
		box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
	}

	.ph {
		color: #b9b9be;
	}

	/* 性别选择行 */
	.gender-cell {
		width: 100%;
		height: 112rpx;
		box-sizing: border-box;
		background-color: #ffffff;
		border-radius: 999rpx;
		padding: 0 44rpx;
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
		box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
	}

	.cell-hover {
		opacity: 0.8;
	}

	.gender-value {
		font-size: 28rpx;
		color: #9a9aa0;
	}

	.gender-arrow {
		font-size: 36rpx;
		line-height: 1;
		color: #b9b9be;
	}

	/* 保存按钮 */
	.save-wrap {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		padding: 24rpx 56rpx calc(40rpx + env(safe-area-inset-bottom));
	}

	.save-btn {
		height: 112rpx;
		background-color: #0b0b0c;
		border-radius: 999rpx;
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
