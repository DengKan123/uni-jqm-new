<template>
	<view></view>
</template>

<script>
	// 兼容旧入口：星座页已迁移至 functions 容器页（?tab=xingzuo）
	export default {
		onLoad() {
			uni.redirectTo({
				url: '/pages/community/functions?tab=xingzuo'
			})
		}
	}
</script>
