<template>
	<view class="page">
		<view class="status-bar"></view>
		<view class="nav"><view class="back" @click="back">‹</view><text class="title">填写从业经验</text><view class="space"></view></view>
		<view class="card">
			<text class="label">相关从业年限</text>
			<view class="years">
				<view v-for="y in years" :key="y" class="year" :class="{ on: value === y }" @click="value = y">{{ y }}</view>
			</view>
		</view>
		<view class="card">
			<view class="head"><text class="label">过往案例与服务经历</text><text class="count">{{ desc.length }}/300</text></view>
			<textarea v-model="desc" maxlength="300" class="textarea" placeholder="可填写过往语音咨询、情感电台或星盘解读经验（选填，有助于提升审核通过率）" placeholder-class="ph" />
		</view>
		<view class="primary" @click="save">保存并继续</view>
	</view>
</template>

<script>
	import { HOST_YEARS, loadDraft, saveDraft } from '@/common/hostApplyDraft.js'
	export default {
		data() { return { years: HOST_YEARS, value: '1-3年', desc: '' } },
		onLoad() {
			const draft = loadDraft()
			this.value = draft.experienceYears || '1-3年'
			this.desc = draft.experienceDesc || ''
		},
		methods: {
			save() {
				saveDraft({ experienceYears: this.value, experienceDesc: this.desc.trim() })
				uni.showToast({ title: '已保存', icon: 'none' })
				setTimeout(() => uni.redirectTo({ url: '/pages/live/apply' }), 350)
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
	.card { margin-top: 20rpx; padding: 24rpx; border-radius: 24rpx; background: #fff; }
	.label { font-size: 25rpx; font-weight: 700; color: #111; }
	.years { display: flex; flex-wrap: wrap; gap: 14rpx; margin-top: 20rpx; }
	.year { width: 48%; height: 78rpx; line-height: 78rpx; text-align: center; border-radius: 14rpx; background: #f7f7f7; font-size: 22rpx; color: #333; }
	.year.on { background: #f5d000; font-weight: 700; }
	.head { display: flex; align-items: center; justify-content: space-between; }
	.count { font-size: 19rpx; color: #aaa; }
	.textarea { width: 100%; height: 240rpx; margin-top: 16rpx; padding: 18rpx; box-sizing: border-box; border-radius: 16rpx; background: #f6f6f6; font-size: 21rpx; line-height: 35rpx; color: #333; }
	.ph { color: #bbb; }
	.primary { margin-top: 30rpx; height: 92rpx; line-height: 92rpx; border-radius: 999rpx; background: #111; color: #fff; text-align: center; font-size: 25rpx; font-weight: 700; }
</style>
