<template>
	<view class="page">
		<view class="status-bar"></view>
		<view class="nav"><view class="back" @click="back">‹</view><text class="title">个人简介</text><view class="space"></view></view>
		<view class="card">
			<view class="head"><text class="label">介绍你的服务及特点</text><text class="count">{{ intro.length }}/150</text></view>
			<textarea v-model="intro" maxlength="150" class="textarea" placeholder="介绍你的服务及特点，例如擅长领域、陪伴方式、在线时间" placeholder-class="ph" />
		</view>
		<view class="card">
			<text class="sub-title">点击插入常用特点</text>
			<view class="chips">
				<view v-for="item in quick" :key="item" class="chip" @click="insert(item)">+ {{ item }}</view>
			</view>
		</view>
		<view class="primary" @click="save">保存简历</view>
	</view>
</template>

<script>
	import { loadDraft, saveDraft } from '@/common/hostApplyDraft.js'
	export default {
		data() {
			return { intro: '', quick: ['情感困惑梳理', '温柔陪伴倾听', '夜间常驻连线'] }
		},
		onLoad() { this.intro = loadDraft().intro || '' },
		methods: {
			insert(text) {
				if (this.intro.includes(text)) return
				const next = (this.intro ? this.intro + '，' : '') + text
				this.intro = next.slice(0, 150)
			},
			save() {
				const value = this.intro.trim()
				if (value.length < 10) return uni.showToast({ title: '简介至少10个字', icon: 'none' })
				saveDraft({ intro: value })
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
	.head { display: flex; align-items: center; justify-content: space-between; }
	.label { font-size: 25rpx; font-weight: 700; color: #111; }
	.count { font-size: 19rpx; color: #aaa; }
	.textarea { width: 100%; height: 220rpx; margin-top: 16rpx; padding: 18rpx; box-sizing: border-box; border-radius: 16rpx; background: #f6f6f6; font-size: 22rpx; line-height: 36rpx; color: #333; }
	.ph { color: #bbb; }
	.sub-title { font-size: 22rpx; color: #555; }
	.chips { display: flex; flex-wrap: wrap; gap: 12rpx; margin-top: 16rpx; }
	.chip { padding: 10rpx 18rpx; border-radius: 999rpx; background: #fff7cc; font-size: 19rpx; color: #7d6500; }
	.primary { margin-top: 30rpx; height: 92rpx; line-height: 92rpx; border-radius: 999rpx; background: #111; color: #fff; text-align: center; font-size: 25rpx; font-weight: 700; }
</style>
