<template>
	<view class="mbti-page">
		<MbtiMotion @back="goBack" @exit="goBack" @profile="onProfile" @manual="onManual" @answer="onAnswer" />
	</view>
</template>

<script>
	import MbtiMotion from './components/MbtiMotion/MbtiMotion.vue'

	export default {
		components: { MbtiMotion },
		methods: {
			goBack() {
				if (getCurrentPages().length > 1) {
					uni.navigateBack()
				} else {
					uni.reLaunch({ url: '/pages/community/community' })
				}
			},
			onProfile() {
				uni.showToast({ title: '我的 MBTI 功能开发中', icon: 'none' })
			},
			onManual() {
				uni.showToast({ title: '手动设置功能开发中', icon: 'none' })
			},
			onAnswer(choice) {
				uni.showToast({ title: '已选择 ' + choice, icon: 'none' })
			}
		}
	}
</script>

<style scoped>
	.mbti-page {
		width: 100vw;
		height: 100vh;
		height: 100dvh;
		display: flex;
		align-items: center;
		justify-content: center;
		overflow: hidden;
		background: #FFFBF4;
	}
</style>
