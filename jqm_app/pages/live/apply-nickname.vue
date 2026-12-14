<template>
	<view class="page">
		<view class="status-bar"></view>
		<view class="nav"><view class="back" @click="back">‹</view><text class="title">编辑主播昵称</text><view class="space"></view></view>
		<view class="card">
			<view class="head"><text class="label">设置你的主播昵称</text><text class="count">{{ name.length }}/16</text></view>
			<view class="input-wrap">
				<input v-model="name" maxlength="16" placeholder="请输入主播昵称" placeholder-class="ph" />
				<text v-if="name" class="clear" @click="name = ''">×</text>
			</view>
			<text class="tip">昵称将展示在直播间、主页与连线列表中，请勿包含违法违规或联系方式词汇。</text>
		</view>
		<view class="card">
			<text class="sub-title">推荐风格参考</text>
			<view class="chips">
				<view v-for="item in suggestions" :key="item" class="chip" @click="name = item">{{ item }}</view>
			</view>
		</view>
		<view class="primary" @click="save">保存昵称</view>
	</view>
</template>

<script>
	import { loadDraft, saveDraft } from '@/common/hostApplyDraft.js'
	import { updateHostNickname } from '@/api/live.js'
	import { useUserStore } from '@/store/user.js'
	export default {
		data() {
			return { name: '', suggestions: ['小晚·星盘馆', '晚风占星师', '夜听小晚'] }
		},
		onLoad() { this.name = loadDraft().name || '' },
		methods: {
			async save() {
				const value = this.name.trim()
				if (value.length < 2 || value.length > 16) return uni.showToast({ title: '昵称需为2-16个字符', icon: 'none' })
				uni.showLoading({ title: '保存中', mask: true })
				try {
					await updateHostNickname(value)
					const store = useUserStore()
					if (store.userInfo) store.setUser({ ...store.userInfo, nickname: value })
					saveDraft({ name: value })
					uni.hideLoading()
					uni.showToast({ title: '昵称已同步', icon: 'none' })
					setTimeout(() => uni.redirectTo({ url: '/pages/live/apply' }), 350)
				} catch (e) {
					uni.hideLoading()
					uni.showToast({ title: e.message || '保存失败', icon: 'none' })
				}
			},
			back() { uni.redirectTo({ url: '/pages/live/apply' }) }
		}
	}
</script>

<style scoped>
	.page { min-height: 100vh; background: #f4f4f4; padding: 0 28rpx 60rpx; box-sizing: border-box; }
	.status-bar { height: var(--status-bar-height, 0); }
	.nav { height: 92rpx; display: flex; align-items: center; }
	.back { width: 56rpx; font-size: 52rpx; color: #111; }
	.title { flex: 1; text-align: center; font-size: 30rpx; font-weight: 700; color: #111; }
	.space { width: 56rpx; }
	.card { margin-top: 20rpx; padding: 26rpx 24rpx; border-radius: 24rpx; background: #fff; }
	.head { display: flex; align-items: center; justify-content: space-between; }
	.label { font-size: 26rpx; font-weight: 700; color: #111; }
	.count { font-size: 19rpx; color: #aaa; }
	.input-wrap { display: flex; align-items: center; margin-top: 16rpx; height: 88rpx; padding: 0 20rpx; border-radius: 16rpx; background: #f6f6f6; }
	.input-wrap input { flex: 1; font-size: 24rpx; color: #333; }
	.ph { color: #bbb; }
	.clear { width: 40rpx; height: 40rpx; line-height: 40rpx; text-align: center; border-radius: 50%; background: #ddd; color: #fff; font-size: 26rpx; }
	.tip { display: block; margin-top: 14rpx; font-size: 19rpx; line-height: 30rpx; color: #999; }
	.sub-title { font-size: 23rpx; font-weight: 700; color: #111; }
	.chips { display: flex; flex-wrap: wrap; gap: 12rpx; margin-top: 16rpx; }
	.chip { padding: 10rpx 18rpx; border-radius: 999rpx; background: #f5f5f5; font-size: 19rpx; color: #555; }
	.primary { margin-top: 30rpx; height: 92rpx; line-height: 92rpx; border-radius: 999rpx; background: #111; color: #fff; text-align: center; font-size: 25rpx; font-weight: 700; }
</style>
