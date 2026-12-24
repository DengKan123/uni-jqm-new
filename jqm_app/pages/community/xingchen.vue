<template>
	<view></view>
</template>

<script>
	// /pages/community/xingchen 直达 functions 容器页「生辰」盘式
	export default {
		onLoad() {
			uni.redirectTo({
				url: '/pages/community/functions?tab=shengchen'
			})
		}
	}
</script>
