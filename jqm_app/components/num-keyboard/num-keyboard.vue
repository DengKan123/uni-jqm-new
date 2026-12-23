<template>
	<view class="kb">
		<view class="kb-grid">
			<view v-for="key in keys" :key="key" class="kb-key" hover-class="kb-key-hover" @click="onKey(key)">
				<text class="kb-txt">{{ key }}</text>
			</view>
		</view>
		<view class="kb-grid">
			<view class="kb-key kb-key-empty"></view>
			<view class="kb-key" hover-class="kb-key-hover" @click="onKey('0')">
				<text class="kb-txt">0</text>
			</view>
			<view class="kb-key" hover-class="kb-key-hover" @click="onDelete">
				<text class="kb-del">⌫</text>
			</view>
		</view>
	</view>
</template>

<script>
	/**
	 * 4位密码数字键盘(未成年人模式通用)：
	 * 1-9 三行 + 底部 0/退格，点击抛出 input / delete 事件
	 */
	export default {
		data() {
			return {
				keys: ['1', '2', '3', '4', '5', '6', '7', '8', '9']
			}
		},
		methods: {
			onKey(key) {
				this.$emit('input', key)
			},
			onDelete() {
				this.$emit('delete')
			}
		}
	}
</script>

<style scoped>
	.kb {
		padding: 16rpx 24rpx calc(16rpx + constant(safe-area-inset-bottom)) 24rpx;
		padding-bottom: calc(16rpx + env(safe-area-inset-bottom));
		background-color: #ffffff;
	}

	.kb-grid {
		display: flex;
		flex-direction: row;
	}

	.kb-key {
		flex: 1;
		height: 96rpx;
		margin: 12rpx;
		background-color: #f5f5f7;
		border-radius: 16rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.kb-key-empty {
		background-color: transparent;
	}

	.kb-key-hover {
		background-color: #e8e8ec;
	}

	.kb-txt {
		font-size: 38rpx;
		font-weight: 500;
		color: #0b0b0c;
	}

	.kb-del {
		font-size: 40rpx;
		color: #0b0b0c;
	}
</style>
