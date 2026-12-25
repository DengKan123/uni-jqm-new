<template>
	<!-- 左侧菜单抽屉（首页/个人中心共用）：由父级v-if控制显隐，点击遮罩触发close -->
	<view class="drawer-mask" @click="$emit('close')">
		<view class="drawer" @click.stop>
			<scroll-view class="drawer-scroll" scroll-y>
				<view class="drawer-group first">
					<view class="drawer-item" v-for="item in starMenus" :key="item.label" @click="onMenu(item)">
						<text class="drawer-icon">{{ item.icon }}</text>
						<text class="drawer-label">{{ item.label }}</text>
					</view>
				</view>

				<view class="drawer-group">
					<view class="drawer-item" v-for="item in shopMenus" :key="item.label" @click="onMenu(item)">
						<text class="drawer-icon">{{ item.icon }}</text>
						<text class="drawer-label">{{ item.label }}</text>
					</view>
				</view>

				<view class="drawer-group">
					<view v-if="hostStatusLoaded && hostApproved" class="drawer-item" @click="onMenu({ label: '开播', route: '/pages/live/host' })">
						<text class="drawer-icon">▣</text>
						<text class="drawer-label">开播</text>
					</view>
					<view v-else-if="hostStatusLoaded" class="drawer-item" @click="onMenu({ label: '主播申请入口', route: '/pages/live/apply' })">
						<text class="drawer-icon">♙</text>
						<text class="drawer-label">主播申请入口</text>
						<text class="drawer-badge">D</text>
					</view>
					<view class="drawer-item" @click="onMenu({ label: '连线记录' })">
						<text class="drawer-icon">▤</text>
						<text class="drawer-label">连线记录</text>
					</view>
				</view>
			</scroll-view>

			<view class="drawer-bottom">
				<view class="bottom-item" v-for="item in bottomMenus" :key="item.label" @click="onMenu(item)">
					<view class="bottom-icon">{{ item.icon }}</view>
					<text class="bottom-label">{{ item.label }}</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import { useUserStore } from '@/store/user.js'
	import { getMyLiveHost } from '@/api/live.js'

	export default {
		name: 'menuDrawer',
		emits: ['close'],
		data() {
			return {
				hostApproved: false,
				hostStatusLoaded: false,
				starMenus: [
					{ label: '星盘', icon: '✧', route: '/pages/community/rikalm-astro' },
					{ label: '星座', icon: '♈', route: '/pages/community/functions?tab=xingzuo' },
					{ label: '生辰', icon: '◔' },
					{ label: '缘分合盘', icon: '♡' },
					{ label: '紫微', icon: '✦', route: '/pages/community/ziwei' },
					{ label: '智慧卡', icon: '▣', route: '/pages/community/wisdom-card' },
					{ label: '星盘报告', icon: '◎', route: '/pages/community/astrology-chart?view=reading' },
					{ label: '生辰历', icon: '☰' }
				],
				shopMenus: [
					{ label: '购物车', icon: '🛒', route: '/pages/mall/cart-favorites' },
					{ label: '收藏夹', icon: '☆', route: '/pages/mall/cart-favorites?tab=fav' },
					{ label: '订单', icon: '▤', route: '/pages/mall/orders' }
				],
				bottomMenus: [
					{ label: '官方客服', icon: '☎', route: '/pages/my/feedback' },
					{ label: '创作', icon: '✎', route: '/pages/community/publish' },
					{ label: '设置', icon: '⚙', route: '/pages/my/settings' }
				]
			}
		},
		created() {
			// 主播资质决定「开播/主播申请入口」展示，抽屉每次打开时刷新
			this.loadHostStatus()
		},
		methods: {
			async loadHostStatus() {
				if (!useUserStore().isLogin) {
					this.hostApproved = false
					this.hostStatusLoaded = true
					return
				}
				try {
					const host = await getMyLiveHost()
					this.hostApproved = !!host && host.applyStatus === 'approved'
				} catch (e) {
					this.hostApproved = false
				} finally {
					this.hostStatusLoaded = true
				}
			},
			onMenu(item) {
				this.$emit('close')
				if (item && item.route) {
					// 需要登录的入口：未登录先跳登录页（与底部tab商城/我的入口逻辑一致）
					if (!useUserStore().isLogin) {
						uni.navigateTo({
							url: '/pages/login/login'
						})
						return
					}
					uni.navigateTo({
						url: item.route
					})
					return
				}
				uni.showToast({
					title: (item && item.label ? item.label : '功能') + '开发中',
					icon: 'none'
				})
			}
		}
	}
</script>

<style scoped>
	.drawer-mask {
		position: fixed;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		z-index: 1000;
		background: rgba(0, 0, 0, 0.32);
		display: flex;
		justify-content: flex-start;
	}

	.drawer {
		position: relative;
		left: 0;
		top: 0;
		width: 70vw;
		max-width: 560rpx;
		height: 100%;
		background: #f7f7f7;
		box-sizing: border-box;
		padding: calc(var(--status-bar-height, 0px) + 50rpx) 24rpx calc(24rpx + env(safe-area-inset-bottom));
		display: flex;
		flex-direction: column;
	}

	.drawer-scroll {
		flex: 1;
		height: 0;
	}

	.drawer-group {
		margin-bottom: 20rpx;
		padding: 10rpx 18rpx;
		border-radius: 24rpx;
		background: #fff;
	}

	.drawer-group.first {
		padding-top: 14rpx;
	}

	.drawer-item {
		display: flex;
		align-items: center;
		height: 96rpx;
		border-bottom: 1rpx solid #f5f5f5;
	}

	.drawer-item:last-child {
		border-bottom: 0;
	}

	.drawer-icon {
		width: 48rpx;
		font-size: 30rpx;
		color: #222;
		text-align: center;
	}

	.drawer-label {
		margin-left: 10rpx;
		font-size: 26rpx;
		color: #222;
	}

	.drawer-badge {
		margin-left: auto;
		width: 40rpx;
		height: 40rpx;
		border-radius: 50%;
		background: linear-gradient(135deg, #d7a2ff, #9b6bff);
		color: #fff;
		font-size: 20rpx;
		line-height: 40rpx;
		text-align: center;
	}

	.drawer-bottom {
		display: flex;
		justify-content: space-around;
		padding-top: 24rpx;
	}

	.bottom-item {
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.bottom-icon {
		width: 92rpx;
		height: 92rpx;
		border-radius: 50%;
		background: #fff;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 34rpx;
		color: #222;
	}

	.bottom-label {
		margin-top: 12rpx;
		font-size: 21rpx;
		color: #333;
	}
</style>
