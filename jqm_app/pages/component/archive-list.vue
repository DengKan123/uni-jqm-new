<template>
	<!-- 档案列表：个人中心「档案」Tab 与社区顶栏延展抽屉共用 -->
	<view class="archive-list">
		<view class="archive-head">
			<text class="archive-count">共 {{ profiles.length }} 位成员</text>
			<view class="archive-add" hover-class="tap-dim" @click="addProfile">
				<text>＋ 新增档案</text>
			</view>
		</view>
		<view v-if="!profiles.length" class="feed-state">
			<text class="state-text">还没有绑定档案，去星盘添加吧</text>
		</view>
		<view v-for="p in profiles" :key="p.id" class="archive-card" hover-class="tap-dim"
			@click="openProfile(p)">
			<view class="archive-avatar">
				<image v-if="p.avatar" class="archive-avatar-img" :src="p.avatar" mode="aspectFill" />
				<text v-else>{{ avatarChar(p) }}</text>
			</view>
			<view class="archive-main">
				<view class="archive-name-row">
					<text class="archive-name">{{ p.name }}</text>
					<text v-if="p.relation" class="archive-relation">{{ p.relation }}</text>
					<text class="archive-gender" :class="genderClass(p)">{{ p.gender || '未指定' }}</text>
				</view>
				<text class="archive-meta">{{ birthMeta(p) }}</text>
			</view>
			<view class="archive-actions">
				<view class="archive-icon-btn" hover-class="tap-dim" @click.stop="editProfile(p)">
					<image class="archive-icon-img" :src="toSrc(SVG_EDIT)" mode="aspectFit" />
				</view>
				<view v-if="p.relation !== '自己'" class="archive-icon-btn" hover-class="tap-dim"
					@click.stop="deleteProfile(p)">
					<image class="archive-icon-img" :src="toSrc(SVG_DELETE)" mode="aspectFit" />
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import {
		deleteAstroArchive
	} from '@/api/community.js'
	import {
		loadAstroProfiles
	} from '@/utils/astroArchive.js'

	// 档案操作图标：编辑（铅笔）/ 删除（垃圾桶）
	const SVG_EDIT =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#6f6f75' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20z'/><path d='M13.5 6.5l3 3'/></svg>"
	const SVG_DELETE =
		"<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#e64340' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M4 7h16'/><path d='M9 7V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v2'/><path d='M6.5 7l1 12A1.5 1.5 0 0 0 9 20.5h6a1.5 1.5 0 0 0 1.5-1.5l1-12'/><path d='M10 11v6M14 11v6'/></svg>"

	const toSrc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

	export default {
		name: 'archiveList',
		data() {
			return {
				SVG_EDIT,
				SVG_DELETE,
				// 本机绑定的星盘档案（rikalm_astro_profiles_v1）
				profiles: []
			}
		},
		mounted() {
			this.reload()
		},
		methods: {
			toSrc,
			reload() {
				return this.loadBoundProfiles()
			},
			async loadBoundProfiles() {
				this.profiles = await loadAstroProfiles()
			},
			avatarChar(p) {
				return String((p && p.name) || '').charAt(0) || '人'
			},
			genderClass(p) {
				if (!p || p.gender === '男') return 'male'
				if (p && p.gender === '女') return 'female'
				return 'unknown'
			},
			birthMeta(p) {
				if (!p) return ''
				// 出生时间/地点为选填，缺省时只展示已有部分
				let text = String(p.birthDate || '').replace(/-/g, '.')
				if (p.birthTime) text += ' ' + p.birthTime
				if (p.city) text += ' · ' + p.city
				return text
			},
			openProfile(p) {
				// 设为当前档案后进星盘页查看盘面与解读
				try {
					uni.setStorageSync('rikalm_astro_active_profile_v1', p.id)
				} catch (e) {}
				uni.navigateTo({
					url: '/pages/community/astrology-chart'
				})
			},
			addProfile() {
				uni.navigateTo({
					url: '/pages/my/archive-add'
				})
			},
			editProfile(p) {
				if (!p || !p.id) return
				// 「自己」的档案绑定用户资料，直接打开编辑资料页
				if (p.relation === '自己') {
					uni.navigateTo({
						url: '/pages/my/profile'
					})
					return
				}
				uni.navigateTo({
					url: '/pages/my/archive-add?id=' + encodeURIComponent(p.id)
				})
			},
			deleteProfile(p) {
				if (!p || !p.id) return
				uni.showModal({
					title: '删除档案',
					content: '确定删除「' + (p.name || '该成员') + '」的档案吗？',
					confirmColor: '#e64340',
					success: (res) => {
						if (res.confirm) this.removeProfile(p)
					}
				})
			},
			async removeProfile(p) {
				// 服务端档案（数字 id）走删除接口；本地临时档案直接移除
				if (/^\d+$/.test(String(p.id))) {
					try {
						await deleteAstroArchive(p.id)
					} catch (e) {
						return
					}
				}
				this.profiles = this.profiles.filter(item => item.id !== p.id)
				this.removeLocalProfile(p.id)
			},
			removeLocalProfile(id) {
				let stored = []
				try {
					stored = uni.getStorageSync('rikalm_astro_profiles_v1') || []
				} catch (e) {}
				if (!Array.isArray(stored)) stored = []
				const next = stored.filter(item => !(item && item.id === id))
				if (next.length !== stored.length) {
					try {
						uni.setStorageSync('rikalm_astro_profiles_v1', next)
					} catch (e) {}
				}
			}
		}
	}
</script>

<style scoped>
	.archive-list {
		margin-top: 20rpx;
		padding: 0 30rpx;
	}

	.archive-head {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
		padding: 0 14rpx;
		margin-bottom: 16rpx;
	}

	.archive-count {
		font-size: 24rpx;
		color: #9a9aa0;
	}

	.archive-add {
		padding: 8rpx 22rpx;
		border-radius: 999rpx;
		background: #ececef;
		font-size: 24rpx;
		color: #0b0b0c;
		font-weight: 500;
	}

	.feed-state {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 140rpx 0;
	}

	.state-text {
		font-size: 26rpx;
		color: #a0a0a0;
	}

	.archive-card {
		display: flex;
		flex-direction: row;
		align-items: center;
		background: #ffffff;
		border-radius: 24rpx;
		padding: 24rpx;
		margin-bottom: 16rpx;
		box-shadow: 0 4rpx 14rpx rgba(0, 0, 0, 0.05);
	}

	.archive-avatar {
		width: 84rpx;
		height: 84rpx;
		border-radius: 42rpx;
		background: #f2f2f4;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 32rpx;
		font-weight: 700;
		color: #0b0b0c;
		margin-right: 20rpx;
		flex-shrink: 0;
		overflow: hidden;
	}

	.archive-avatar-img {
		width: 100%;
		height: 100%;
	}

	.archive-relation {
		font-size: 20rpx;
		padding: 2rpx 14rpx;
		border-radius: 999rpx;
		background: #ede9ff;
		color: #7a5cf0;
		margin-right: 10rpx;
	}

	.archive-actions {
		display: flex;
		flex-direction: row;
		align-items: center;
		margin-left: 12rpx;
		flex-shrink: 0;
	}

	.archive-icon-btn {
		width: 64rpx;
		height: 64rpx;
		border-radius: 32rpx;
		background: #f2f2f4;
		display: flex;
		align-items: center;
		justify-content: center;
		margin-left: 12rpx;
	}

	.archive-icon-img {
		width: 34rpx;
		height: 34rpx;
	}

	.archive-main {
		flex: 1;
		min-width: 0;
	}

	.archive-name-row {
		display: flex;
		flex-direction: row;
		align-items: center;
	}

	.archive-name {
		font-size: 30rpx;
		font-weight: 700;
		color: #0b0b0c;
		margin-right: 14rpx;
	}

	.archive-gender {
		font-size: 20rpx;
		padding: 2rpx 14rpx;
		border-radius: 999rpx;
	}

	.archive-gender.female {
		background: #ffeef3;
		color: #e08aa6;
	}

	.archive-gender.male {
		background: #e8f1ff;
		color: #6a8fd8;
	}

	.archive-gender.unknown {
		background: #f2f2f4;
		color: #9a9aa0;
	}

	.archive-meta {
		display: block;
		margin-top: 6rpx;
		font-size: 24rpx;
		color: #9a9aa0;
	}

	.tap-dim {
		opacity: 0.7;
	}
</style>
