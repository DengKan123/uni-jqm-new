<template>
	<view class="orbit-page">
		<OrbitTrail :on-back="goBack" storage-key="rikalmOrbitLog" />
	</view>
</template>

<script setup>
	import OrbitTrail from '@/pages/community/components/OrbitTrail.vue'

	function goBack() {
		if (getCurrentPages().length > 1) {
			uni.navigateBack()
		} else {
			uni.reLaunch({ url: '/pages/community/community' })
		}
	}
</script>

<style scoped>
	.orbit-page {
		min-height: 100vh;
		background: #03050b;
	}
</style>
