<template>
	<view class="page">
		<view class="status-bar" :style="{ height: statusBarHeight + 'px' }"></view>

		<!-- 顶部导航：返回 + 粉丝/关注切换 -->
		<view class="nav">
			<view class="nav-back" @click="onBack">
				<image class="nav-back-ico" :src="toSrc(SVG_BACK)" mode="aspectFit" />
			</view>
			<view class="nav-tabs">
				<view class="nav-tab" :class="{ active: tab === 'fans' }" @click="switchTab('fans')">
					<text class="nav-tab-txt">粉丝</text>
					<view class="tab-line"></view>
				</view>
				<view class="nav-tab" :class="{ active: tab === 'follow' }" @click="switchTab('follow')">
					<text class="nav-tab-txt">关注</text>
					<view class="tab-line"></view>
				</view>
			</view>
			<view class="nav-placeholder"></view>
		</view>

		<!-- 列表 -->
		<view class="user-list">
			<!-- 粉丝 -->
			<template v-if="tab === 'fans'">
				<view class="user-item" v-for="item in fansList" :key="item.id">
					<image class="avatar" :src="item.avatar" mode="aspectFill" />
					<view class="user-info">
						<text class="user-name">{{ item.name }}</text>
						<text class="user-sub">{{ item.sub }}</text>
					</view>
					<view class="pill" :class="item.mutual ? 'pill-outline' : 'pill-dark'" @click="onFollowBack(item)">
						<text class="pill-txt" :class="item.mutual ? 'pill-txt-outline' : 'pill-txt-dark'">
							{{ item.mutual ? '互相关注' : '回关' }}
						</text>
					</view>
				</view>
				<view v-if="!fansList.length" class="empty-state">
					<text class="empty-text">暂无粉丝</text>
				</view>
			</template>

			<!-- 关注 -->
			<template v-else>
				<view class="user-item" v-for="item in followList" :key="item.id">
					<image class="avatar" :src="item.avatar" mode="aspectFill" />
					<view class="user-info">
						<text class="user-name">{{ item.name }}</text>
						<text class="user-sub">{{ item.sub }}</text>
					</view>
					<view class="pill" :class="item.state === 'none' ? 'pill-dark' : 'pill-outline'"
						@click="onFollowToggle(item)">
						<text class="pill-txt" :class="item.state === 'none' ? 'pill-txt-dark' : 'pill-txt-outline'">
							{{ item.state === 'none' ? '关注' : item.state === 'mutual' ? '互相关注' : '已关注' }}
						</text>
					</view>
				</view>
				<view v-if="!followList.length" class="empty-state">
					<text class="empty-text">还没有关注的人</text>
				</view>
			</template>
		</view>
	</view>
</template>

<script>
	const toSrc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

	const SVG_BACK =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#111111' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M19 12H5'/><path d='M12 19l-7-7 7-7'/></svg>"

	import {
		getMyFollowList,
		followUser
	} from '@/api/community.js'

	export default {
		data() {
			return {
				SVG_BACK,
				statusBarHeight: 0,
				tab: 'fans',
				loading: false,
				fansList: [],
				followList: []
			}
		},
		onLoad(options = {}) {
			try {
				const info = uni.getSystemInfoSync()
				this.statusBarHeight = Number(info.statusBarHeight || 0)
			} catch (e) {}
			if (options && options.tab === 'follow') {
				this.tab = 'follow'
			}
			this.loadList()
		},
		methods: {
			toSrc,
			async loadList() {
				if (!uni.getStorageSync('token')) {
					uni.redirectTo({ url: '/pages/login/login' })
					return
				}
				this.loading = true
				try {
					const list = await getMyFollowList(this.tab)
					if (this.tab === 'fans') this.fansList = list || []
					else this.followList = list || []
				} catch (e) {
					if (this.tab === 'fans') this.fansList = []
					else this.followList = []
				} finally {
					this.loading = false
				}
			},
			onBack() {
				uni.navigateBack()
			},
			switchTab(tab) {
				if (this.tab === tab) return
				this.tab = tab
				this.loadList()
			},
			// 粉丝列表：回关
			async onFollowBack(item) {
				if (item.mutual) return
				try {
					await followUser({ targetId: item.id, following: true })
					item.mutual = true
					if (!this.followList.some(user => user.id === item.id)) {
						this.followList.push({ ...item, state: 'mutual' })
					}
					uni.showToast({ title: '已回关', icon: 'none' })
				} catch (e) {}
			},
			// 关注列表：取关
			async onFollowToggle(item) {
				const following = item.state === 'none'
				try {
					await followUser({ targetId: item.id, following })
					if (following) {
						item.state = 'followed'
						uni.showToast({ title: '已关注', icon: 'none' })
					} else {
						this.followList = this.followList.filter(user => user.id !== item.id)
						this.fansList = this.fansList.map(user => user.id === item.id ? { ...user, mutual: false } : user)
						uni.showToast({ title: '已取消关注', icon: 'none' })
					}
				} catch (e) {}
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
		padding: 20rpx 32rpx;
		background: #f5f6f8;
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

	.nav-tabs {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 56rpx;
	}

	.nav-tab {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 8rpx;
	}

	.nav-tab-txt {
		font-size: 32rpx;
		color: #9a9a9a;
		font-weight: 500;
	}

	.nav-tab.active .nav-tab-txt {
		color: #111;
		font-weight: 700;
	}

	.tab-line {
		width: 40rpx;
		height: 6rpx;
		border-radius: 999rpx;
		background: transparent;
	}

	.nav-tab.active .tab-line {
		background: #111;
	}

	.nav-placeholder {
		width: 64rpx;
	}

	/* 列表 */
	.user-list {
		padding: 20rpx 32rpx;
	}

	.user-item {
		display: flex;
		align-items: center;
		gap: 24rpx;
		padding: 24rpx 0;
	}

	.avatar {
		width: 96rpx;
		height: 96rpx;
		border-radius: 50%;
		background: #eee;
		flex-shrink: 0;
	}

	.user-info {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 8rpx;
	}

	.user-name {
		font-size: 30rpx;
		font-weight: 600;
		color: #111;
	}

	.user-sub {
		font-size: 24rpx;
		color: #a5a5a5;
	}

	/* 操作按钮 */
	.pill {
		height: 64rpx;
		padding: 0 32rpx;
		border-radius: 999rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		box-sizing: border-box;
	}

	.pill-dark {
		background: #111;
	}

	.pill-outline {
		background: transparent;
		border: 2rpx solid #111;
	}

	.pill-txt {
		font-size: 26rpx;
		white-space: nowrap;
	}

	.pill-txt-dark {
		color: #ffffff;
		font-weight: 500;
	}

	.pill-txt-outline {
		color: #111;
	}

	/* 空态 */
	.empty-state {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 160rpx 0;
	}

	.empty-text {
		font-size: 26rpx;
		color: #b0b0b0;
	}
</style>
