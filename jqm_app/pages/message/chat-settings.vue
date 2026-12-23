<template>
	<view class="page">
		<view class="status-bar" :style="{ height: statusBarHeight + 'px', background: '#ffffff' }"></view>

		<!-- 顶部导航 -->
		<view class="nav">
			<view class="nav-back" @click="onBack">
				<image class="nav-back-ico" :src="toSrc(SVG_BACK)" mode="aspectFit" />
			</view>
			<text class="nav-title">聊天设置</text>
			<view class="nav-right"></view>
		</view>

		<!-- 对方资料卡 -->
		<view class="card profile-card" @click="onProfile">
			<image class="avatar" :src="peerAvatar" mode="aspectFill" />
			<view class="profile-info">
				<text class="profile-name">{{ peerName }}</text>
				<text class="profile-id">Rikalmv ID: {{ peerId }}</text>
			</view>
			<image class="arrow" :src="toSrc(SVG_ARROW)" mode="aspectFit" />
		</view>

		<!-- 查找聊天记录 -->
		<view class="card row-card" @click="onSearch">
			<image class="row-ico" :src="toSrc(SVG_SEARCH)" mode="aspectFit" />
			<text class="row-txt">查找聊天记录</text>
			<image class="arrow" :src="toSrc(SVG_ARROW)" mode="aspectFit" />
		</view>

		<!-- 开关设置 -->
		<view class="card">
			<view class="switch-row" v-for="(item, idx) in switches" :key="item.key"
				:class="{ divided: idx > 0 }">
				<view class="switch-info">
					<text class="switch-title">{{ item.title }}</text>
					<text class="switch-sub">{{ item.sub }}</text>
				</view>
				<view class="switch" :class="{ on: item.value }" @click="toggleSwitch(item)">
					<view class="switch-dot"></view>
				</view>
			</view>
		</view>

		<!-- 清空 / 举报 -->
		<view class="card">
			<view class="row-between divided-first" @click="onClear">
				<text class="row-title">清空聊天记录</text>
				<image class="row-ico-trash" :src="toSrc(SVG_TRASH)" mode="aspectFit" />
			</view>
			<view class="row-between" @click="onReport">
				<text class="row-title danger">举报该用户</text>
				<image class="arrow danger-arrow" :src="toSrc(SVG_ARROW_DANGER)" mode="aspectFit" />
			</view>
		</view>

		<!-- 删除好友 -->
		<view class="card delete-card" @click="onDeleteFriend">
			<text class="delete-txt">删除好友</text>
		</view>
	</view>
</template>

<script>
	import { backOrFallback } from '@/common/nav-back.js'

	const toSrc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

	const SVG_BACK =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M19 12H5'/><path d='M12 19l-7-7 7-7'/></svg>"

	const SVG_ARROW =
		"<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='#c2c2c2' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M9 6l6 6-6 6'/></svg>"

	const SVG_ARROW_DANGER =
		"<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='#e0342f' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M9 6l6 6-6 6'/></svg>"

	const SVG_SEARCH =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='1.8' stroke-linecap='round'><circle cx='11' cy='11' r='7'/><path d='M21 21l-4.3-4.3'/></svg>"

	const SVG_TRASH =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'><path d='M3 6h18'/><path d='M8 6V4h8v2'/><path d='M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6'/><path d='M10 11v6'/><path d='M14 11v6'/></svg>"

	export default {
		data() {
			return {
				SVG_BACK,
				SVG_ARROW,
				SVG_ARROW_DANGER,
				SVG_SEARCH,
				SVG_TRASH,
				statusBarHeight: 0,
				peerName: '',
				peerAvatar: '',
				peerUserId: '',
				peerId: '60394812',
				switches: [{
						key: 'pin',
						title: '置顶聊天',
						sub: '',
						value: true
					},
					{
						key: 'mute',
						title: '消息免打扰',
						sub: '',
						value: false
					},
					{
						key: 'watch',
						title: '手表消息同步提醒',
						sub: '新消息实时推送至 Vora 智能手表',
						value: true
					}
				]
			}
		},
		onLoad(options) {
			try {
				const info = uni.getSystemInfoSync()
				this.statusBarHeight = Number(info.statusBarHeight || 0)
			} catch (e) {}
			this.peerName = decodeURIComponent(options.name || '')
			this.peerAvatar = decodeURIComponent(options.avatar || '')
			this.peerUserId = options.userId || ''
			if (!this.peerAvatar) {
				this.peerAvatar = '/static/role/role1.png'
			}
			// 置顶/免打扰副标题按对方昵称动态生成
			this.switches[0].sub = this.peerName ? '将与' + this.peerName + '的对话固定在消息列表顶部' : ''
		},
		methods: {
			toSrc,
			chatUrl() {
				// 兜底重进聊天页所需的参数
				return '/pages/message/chat?name=' + encodeURIComponent(this.peerName) +
					'&avatar=' + encodeURIComponent(this.peerAvatar) +
					'&userId=' + (this.peerUserId || '')
			},
			// 清除聊天页的本地消息缓存，兜住页面栈被重置、聊天页未挂载收不到 chat-clear 事件的场景
			removeCachedMsgs() {
				if (!this.peerUserId) return
				try {
					uni.removeStorageSync('chat_hist_' + this.peerUserId)
				} catch (e) {}
			},
			onBack() {
				backOrFallback(this.chatUrl())
			},
			onProfile() {
				if (!this.peerUserId) return
				uni.navigateTo({
					url: '/pages/community/author-home?id=' + this.peerUserId
				})
			},
			onSearch() {
				uni.navigateTo({
					url: '/pages/message/chat-search?name=' + encodeURIComponent(this.peerName) +
						'&avatar=' + encodeURIComponent(this.peerAvatar) +
						'&userId=' + (this.peerUserId || '')
				})
			},
			toggleSwitch(item) {
				item.value = !item.value
			},
			onClear() {
				uni.showModal({
					title: '清空聊天记录',
					content: '确定清空与' + (this.peerName || '该用户') + '的聊天记录吗？',
					confirmColor: '#111111',
					success: (res) => {
						if (res.confirm) {
							this.removeCachedMsgs()
							uni.$emit('chat-clear')
							backOrFallback(this.chatUrl())
						}
					}
				})
			},
			onReport() {
				uni.navigateTo({
					url: '/pages/my/report-user?targetUserId=' + (this.peerUserId || '') +
						'&name=' + encodeURIComponent(this.peerName) +
						'&avatar=' + encodeURIComponent(this.peerAvatar)
				})
			},
			onDeleteFriend() {
				uni.showModal({
					title: '删除好友',
					content: '删除后将同时清空聊天记录，确定删除吗？',
					confirmColor: '#e0342f',
					success: (res) => {
						if (res.confirm) {
							this.removeCachedMsgs()
							uni.$emit('chat-clear')
							uni.showToast({
								title: '已删除该好友',
								icon: 'none'
							})
							setTimeout(() => {
								// 连续返回：设置页 → 聊天页 → 消息页
								backOrFallback(this.chatUrl())
							}, 600)
						}
					}
				})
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
	}

	/* 顶部导航 */
	.nav {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 12rpx 32rpx;
		background: #ffffff;
	}

	.nav-back {
		width: 64rpx;
		height: 64rpx;
		display: flex;
		align-items: center;
	}

	.nav-back-ico {
		width: 44rpx;
		height: 44rpx;
	}

	.nav-title {
		font-size: 34rpx;
		font-weight: 600;
		color: #111;
	}

	.nav-right {
		width: 64rpx;
		height: 64rpx;
	}

	/* 卡片 */
	.card {
		background: #ffffff;
		border-radius: 28rpx;
		margin: 24rpx;
		box-shadow: 0 6rpx 24rpx rgba(17, 17, 17, 0.04);
	}

	.profile-card {
		display: flex;
		align-items: center;
		gap: 24rpx;
		padding: 32rpx;
	}

	.avatar {
		width: 96rpx;
		height: 96rpx;
		border-radius: 50%;
		background: #eee;
		flex-shrink: 0;
	}

	.profile-info {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 10rpx;
	}

	.profile-name {
		font-size: 32rpx;
		font-weight: 600;
		color: #111;
	}

	.profile-id {
		font-size: 24rpx;
		color: #9a9a9a;
	}

	.arrow {
		width: 36rpx;
		height: 36rpx;
		flex-shrink: 0;
	}

	.row-card {
		display: flex;
		align-items: center;
		gap: 20rpx;
		padding: 32rpx;
	}

	.row-ico {
		width: 40rpx;
		height: 40rpx;
		flex-shrink: 0;
	}

	.row-txt {
		flex: 1;
		font-size: 30rpx;
		color: #111;
	}

	/* 开关行 */
	.switch-row {
		display: flex;
		align-items: center;
		padding: 28rpx 32rpx;
	}

	.switch-row.divided {
		border-top: 1rpx solid #f2f2f4;
	}

	.switch-info {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 8rpx;
	}

	.switch-title {
		font-size: 30rpx;
		color: #111;
		font-weight: 500;
	}

	.switch-sub {
		font-size: 24rpx;
		color: #9a9a9a;
	}

	/* iOS风格黑色开关 */
	.switch {
		width: 88rpx;
		height: 52rpx;
		border-radius: 999rpx;
		background: #e5e5ea;
		position: relative;
		flex-shrink: 0;
		transition: background 0.2s ease;
	}

	.switch.on {
		background: #111111;
	}

	.switch-dot {
		position: absolute;
		top: 4rpx;
		left: 4rpx;
		width: 44rpx;
		height: 44rpx;
		border-radius: 50%;
		background: #ffffff;
		box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.15);
		transition: left 0.2s ease;
	}

	.switch.on .switch-dot {
		left: 40rpx;
	}

	/* 清空/举报 */
	.row-between {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 30rpx 32rpx;
	}

	.row-between.divided-first {
		border-bottom: 1rpx solid #f2f2f4;
	}

	.row-title {
		font-size: 30rpx;
		color: #111;
	}

	.row-title.danger {
		color: #e0342f;
	}

	.row-ico-trash {
		width: 36rpx;
		height: 36rpx;
	}

	.danger-arrow {
		width: 32rpx;
		height: 32rpx;
	}

	/* 删除好友 */
	.delete-card {
		padding: 34rpx 0;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.delete-txt {
		font-size: 30rpx;
		color: #e0342f;
		font-weight: 500;
	}
</style>
