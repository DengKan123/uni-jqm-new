<template>
	<view class="const-page">
		<scroll-view scroll-y class="page-scroll" :show-scrollbar="false">
			<view class="page-inner">
				<!-- 吸顶栏：状态栏占位 + 导航 + 盘式 Tab -->
				<view class="top-bar" :style="{ background: currentBar }">
					<view class="statusbar-pad"></view>
					<!-- 导航：返回 / 当前人昵称 / 切换档案 / 刷新 -->
					<view class="nav-row">
						<view class="nav-btn" hover-class="tap-dim" @click="goBack">
							<image class="nav-back-icon" src="/static/icon/back_2.svg" mode="aspectFit" />
						</view>
						<view class="nav-name" hover-class="tap-dim" @click="goArchives">
							<text class="nav-name-text">{{ profileName }}</text>
							<image class="nav-caret-icon" src="/static/icon/select.svg" mode="aspectFit" />
						</view>
						<view class="nav-right">
							<view class="nav-icon-btn" hover-class="tap-dim" @click="goArchives">
								<image class="nav-icon-img" src="/static/xingzuo/top_change.svg" mode="aspectFit" />
							</view>
							<view class="nav-icon-btn" hover-class="tap-dim" @click="refresh">
								<image class="nav-icon-img" src="/static/xingzuo/top_share.svg" mode="aspectFit" />
							</view>
						</view>
					</view>
					<!-- 盘式 Tab -->
					<view class="kind-tabs">
						<view v-for="tab in tabs" :key="tab.key" class="kind-tab"
							:class="{ active: tab.key === tabKey }" hover-class="tap-dim" @click="onKindTab(tab)">
							<text>{{ tab.label }}</text>
						</view>
					</view>
				</view>

				<!-- 盘式内容组件：key 携带 reloadTick，刷新时强制重建并重新加载档案 -->
				<constellation-panel v-if="activeKind === '星座'" :key="'xz-' + reloadTick" />
				<shengchen-panel v-else-if="activeKind === '生辰'" :key="'sc-' + reloadTick" />
			</view>
		</scroll-view>
	</view>
</template>

<script>
	import ConstellationPanel from './components/constellation-panel.vue'
	import ShengchenPanel from './components/shengchen-panel.vue'
	import { loadAstroProfiles } from '@/utils/astroArchive.js'
	import { useUserStore } from '@/store/user.js'

	// 盘式 Tab：key 用于路由 ?tab= 参数，label 用于展示
	const TABS = [
		{ key: 'xingzuo', label: '星座' },
		{ key: 'shengchen', label: '生辰' },
		{ key: 'ziwei', label: '紫薇' },
		{ key: 'xingxiu', label: '星宿' },
		{ key: 'shengxiao', label: '生肖' },
		{ key: 'ziweili', label: '紫薇历' }
	]

	// 导航条 / 胶囊底色：与原星座 / 生辰顶部颜色一致
	const TAB_BAR_COLORS = {
		xingzuo: '#E4D3F9',
		shengchen: '#CFE7FD'
	}

	const PROFILES_KEY = 'rikalm_astro_profiles_v1'
	const ACTIVE_KEY = 'rikalm_astro_active_profile_v1'

	// 档案内容签名：用于识别「同一档案 id 但资料被修改」的场景
	function profileSign(item) {
		if (!item) return ''
		return [item.id, item.name, item.birthDate, item.birthTime, item.lat, item.lng, item.city, item.gender, item.mbti]
			.map(v => (v === undefined || v === null) ? '' : String(v)).join('|')
	}

	// 星座 / 生辰盘式容器页：?tab=xxx 切换盘式并渲染对应内容组件
	export default {
		components: {
			ConstellationPanel,
			ShengchenPanel
		},
		data() {
			return {
				tabKey: 'xingzuo',
				reloadTick: 0,
				profileName: '未设置',
				renderedProfileId: '',
				renderedProfileSign: '',
				shownOnce: false
			}
		},
		computed: {
			/** 盘式 Tab 列表（挂到 computed 供模板使用） */
			tabs() {
				return TABS
			},
			/** 当前盘式中文名，决定渲染哪个内容组件 */
			activeKind() {
				const hit = TABS.find(tab => tab.key === this.tabKey)
				return hit ? hit.label : '星座'
			},
			/** 导航条底色，随盘式切换 */
			currentBar() {
				return TAB_BAR_COLORS[this.tabKey] || '#E4D3F9'
			}
		},
		onLoad(options) {
			// 支持 tab 参数直达盘式：xingzuo=星座、shengchen=生辰
			if (options && options.tab && TABS.some(tab => tab.key === options.tab)) {
				this.tabKey = options.tab
			}
			this.loadProfileName()
		},
		onShow() {
			// 首次 onShow 由子组件 mounted 自行加载，避免重复触发两次 AI 请求；
			// 之后从档案页/社区返回时，若当前档案变化再重建内容组件
			if (!this.shownOnce) {
				this.shownOnce = true
				return
			}
			this.syncCurrentProfile()
		},
		methods: {
			onKindTab(tab) {
				// 「星座」「生辰」可用，其余盘式占位；切盘式通过容器页路由参数直达
				if (tab.key === this.tabKey) return
				if (tab.key === 'xingzuo' || tab.key === 'shengchen') {
					uni.redirectTo({
						url: '/pages/community/functions?tab=' + tab.key
					})
					return
				}
				if (tab.key === 'ziwei' || tab.key === 'ziweili') {
					uni.navigateTo({ url: '/pages/community/ziwei?tab=' + tab.key })
					return
				}
				uni.showToast({ title: tab.label + '盘式开发中', icon: 'none' })
			},
			goBack() {
				uni.navigateBack({})
			},
			goArchives() {
				// 有档案进「我的-档案」Tab；没有档案直接新建，关系默认「自己」
				let stored = []
				try {
					stored = uni.getStorageSync('rikalm_astro_profiles_v1') || []
				} catch (e) {}
				if (!Array.isArray(stored)) stored = []
				const hasArchives = stored.some(item => item && item.id && item.birthDate)
				if (hasArchives) {
					uni.navigateTo({ url: '/pages/my/my?tab=archive' })
				} else {
					uni.navigateTo({ url: '/pages/my/archive-add?relation=自己' })
				}
			},
			goCompleteProfile() {
				// 有档案但信息不全 → 编辑资料页；完全没有档案 → 新建档案
				if (this.hasProfileRecord) {
					this.goProfile()
				} else {
					uni.navigateTo({ url: '/pages/my/archive-add?relation=自己' })
				}
			},
			goProfile() {
				uni.navigateTo({ url: '/pages/my/profile' })
			},
			refresh() {
				// 顶部刷新：重建盘式内容组件（mounted 重新 loadChart），并同步导航昵称
				this.reloadTick++
				this.loadProfileName()
			},
			loadProfileName() {
				let stored = []
				let active = ''
				try {
					stored = uni.getStorageSync(PROFILES_KEY) || []
					active = uni.getStorageSync(ACTIVE_KEY) || ''
				} catch (e) {}
				if (!Array.isArray(stored)) stored = []
				// 与星座页 loadChart 相同的取档案逻辑：先按 active id 找，找不到取第一个有出生日期的
				const chosen = stored.find(item => item && String(item.id) === String(active)) ||
					stored.find(item => item && item.birthDate)
				this.renderedProfileId = chosen ? String(chosen.id) : ''
				this.renderedProfileSign = profileSign(chosen)
				this.profileName = (chosen && chosen.name) ||
					(useUserStore().userInfo && useUserStore().userInfo.nickname) || '未设置'
			},
			async syncCurrentProfile() {
				let stored = []
				let active = ''
				try {
					stored = await loadAstroProfiles()
					active = uni.getStorageSync(ACTIVE_KEY) || ''
				} catch (e) {}
				if (!Array.isArray(stored)) stored = []
				const chosen = stored.find(item => item && String(item.id) === String(active)) ||
					stored.find(item => item && item.birthDate)
				const nextId = chosen ? String(chosen.id) : ''
				const nextSign = profileSign(chosen)
				this.profileName = (chosen && chosen.name) ||
					(useUserStore().userInfo && useUserStore().userInfo.nickname) || '未设置'
				if (nextId !== this.renderedProfileId || nextSign !== this.renderedProfileSign) {
					this.renderedProfileId = nextId
					this.renderedProfileSign = nextSign
					this.reloadTick++
				}
			}
		}
	}
</script>

<style scoped>
	.const-page {
		display: flex;
		flex-direction: column;
		height: 100vh;
		background: #ffffff;
	}

	.page-scroll {
		flex: 1;
		height: 0;
	}

	.page-inner {
		padding: 0 0 40rpx;
	}

	/* 吸顶栏：状态栏占位 + 导航 + 盘式 Tab（底色随盘式由 :style 提供） */
	.top-bar {
		position: sticky;
		top: 0;
		z-index: 20;
		padding: 0 32rpx 12rpx;
	}

	.statusbar-pad {
		height: var(--status-bar-height, 24px);
	}

	.nav-row {
		display: flex;
		flex-direction: row;
		align-items: center;
		padding: 12rpx 0 8rpx;
	}

	.nav-btn {
		width: 64rpx;
		height: 64rpx;
		display: flex;
		align-items: center;
		justify-content: flex-start;
	}

	.nav-back-icon {
		width: 40rpx;
		height: 40rpx;
		display: block;
	}

	.nav-name {
		flex: 1;
		display: flex;
		flex-direction: row;
		align-items: center;
		margin-left: 4rpx;
	}

	.nav-name-text {
		font-size: 28rpx;
		color: #2f2a45;
		margin-right: 12rpx;
	}

	.nav-caret-icon {
		width: 24rpx;
		height: 24rpx;
		margin-left: 8rpx;
	}

	.nav-right {
		display: flex;
		flex-direction: row;
		align-items: center;
	}

	.nav-icon-btn {
		width: 64rpx;
		height: 64rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		margin-left: 8rpx;
	}

	.nav-icon-img {
		width: 44rpx;
		height: 44rpx;
	}

	/* 盘式 Tab 胶囊：半透明毛玻璃 */
	.kind-tabs {
		display: flex;
		flex-direction: row;
		align-items: center;
		background: rgba(255, 255, 255, 0.16);
		border: 1rpx solid #ffffff;
		border-radius: 999rpx;
		padding: 8rpx;
	}

	.kind-tab {
		flex: 1;
		height: 64rpx;
		border-radius: 999rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 26rpx;
		color: rgba(55, 55, 55, 1);
	}

	.kind-tab.active {
		background: #ffffff;
		border: 1rpx solid #ddd2fb;
		font-size: 28rpx;
		font-weight: 700;
		color: #2f2a45;
	}

	.tap-dim {
		opacity: 0.7;
	}
</style>
