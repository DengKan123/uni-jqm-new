<template>
	<view class="page">
		<!-- 固定顶部导航 -->
		<page-nav title="收货地址" bg="#f2f2f4" />

		<!-- 地址列表 -->
		<view class="list">
			<view class="addr-card" v-for="item in addressList" :key="item.id">
				<view class="addr-top" @click="onCardClick(item)">
					<!-- 选择框：仅选择模式下展示，用于勾选当前要使用的地址 -->
					<view class="addr-check" v-if="selectMode" :class="{ 'addr-check-active': selectedId === item.id }">
						<view class="addr-check-icon" v-if="selectedId === item.id"></view>
					</view>
					<view class="addr-info">
						<view class="addr-line1">
							<text class="addr-name">{{ item.receiverName }}</text>
							<text class="addr-phone">{{ maskPhone(item.receiverPhone) }}</text>
							<text class="addr-tag tag-default" v-if="item.isDefault === 1">默认</text>
							<text class="addr-tag" v-if="item.label">{{ item.label }}</text>
						</view>
						<view class="addr-line2">
							<text class="addr-detail">{{ item.province }}{{ item.city }}{{ item.district }}{{ item.detailAddress }}</text>
						</view>
					</view>
				</view>
				<view class="addr-bottom">
					<text class="addr-default-txt" :class="{ 'addr-default-txt-active': item.isDefault === 1 }"
						@click="onSetDefault(item)">
						{{ item.isDefault === 1 ? '已设为默认地址' : '设为默认' }}
					</text>
					<view class="addr-ops">
						<view class="addr-op" hover-class="op-hover" @click.stop="onEdit(item)">
							<view class="op-icon op-icon-edit"></view>
							<text class="op-txt">编辑</text>
						</view>
						<view class="addr-op" hover-class="op-hover" @click.stop="onDelete(item)">
							<view class="op-icon op-icon-del"></view>
							<text class="op-txt">删除</text>
						</view>
					</view>
				</view>
			</view>

			<!-- 空状态 -->
			<view class="empty" v-if="addressList.length === 0">
				<text class="empty-txt">暂无收货地址</text>
			</view>
		</view>

		<!-- 底部新增按钮 -->
		<view class="footer-safe"></view>
		<view class="footer">
			<view class="add-btn" hover-class="add-hover" @click="onAdd">
				<text class="add-txt">+ 新增收货地址</text>
			</view>
		</view>
	</view>
</template>

<script>
	/**
	 * 收货地址页（双模式）
	 *
	 * 1. 管理模式（默认）：/pages/my/address
	 *    不展示选择框，仅提供地址的新增/编辑/删除/设为默认。
	 *
	 * 2. 选择模式：/pages/my/address?mode=select
	 *    供外部页面调用（如支付页选择收货地址），展示选择框，
	 *    点击地址卡片或选择框即选中该地址并自动返回，不会改动默认地址。
	 *
	 * 调用示例（如支付页）：
	 *   uni.navigateTo({
	 *     url: '/pages/my/address?mode=select',
	 *     events: {
	 *       // 选中地址后回传，item 为完整地址对象：
	 *       // { id, receiverName, receiverPhone, province, city, district, detailAddress, label, isDefault }
	 *       addressSelected(item) {
	 *         // TODO: 处理选中的收货地址
	 *       }
	 *     }
	 *   })
	 */
	import pageNav from '@/pages/component/page-nav.vue'

	export default {
		components: {
			pageNav
		},
		data() {
			return {
				// 选择模式：由外部页面通过 ?mode=select 进入，展示选择框并支持选中回传
				selectMode: false,
				// 选择模式下当前选中的地址id
				selectedId: null,
				// TODO: 后端地址接口就绪后替换为接口拉取
				addressList: [{
					id: 1,
					receiverName: '林小满',
					receiverPhone: '13812346620',
					province: '上海市',
					city: '浦东新区',
					district: '张江镇',
					detailAddress: '张江科学城88号3号楼502室',
					label: '公司',
					isDefault: 1
				}, {
					id: 2,
					receiverName: '林小满',
					receiverPhone: '13812346620',
					province: '上海市',
					city: '徐汇区',
					district: '漕河泾开发区',
					detailAddress: '桂平路391号A座1204',
					label: '家',
					isDefault: 0
				}, {
					id: 3,
					receiverName: '陈思远',
					receiverPhone: '13956784108',
					province: '北京市',
					city: '朝阳区',
					district: '望京',
					detailAddress: 'SOHO T1座1806室',
					label: '家人',
					isDefault: 0
				}]
			}
		},
		onLoad(options) {
			// 外部页面携带 mode=select 调用时进入选择模式
			if (options && options.mode === 'select') {
				this.selectMode = true
			}
			// 接收编辑页保存/删除后的数据回传
			const channel = this.getOpenerEventChannel && this.getOpenerEventChannel()
			if (channel && channel.on) {
				channel.on('addressSaved', (data) => {
					this.applySaved(data)
				})
				channel.on('addressDeleted', (id) => {
					this.addressList = this.addressList.filter(it => it.id !== id)
				})
			}
		},
		methods: {
			maskPhone(phone) {
				if (!phone || phone.length < 7) return phone
				return phone.slice(0, 3) + '****' + phone.slice(-4)
			},
			// 卡片点击：选择模式下为选中地址并回传，管理模式不处理
			onCardClick(item) {
				if (!this.selectMode) return
				this.choose(item)
			},
			// 选择模式下选中地址：仅回传结果给调用方，不改动默认地址
			choose(item) {
				this.selectedId = item.id
				const channel = this.getOpenerEventChannel && this.getOpenerEventChannel()
				if (channel && channel.emit) {
					channel.emit('addressSelected', item)
				}
				setTimeout(() => {
					uni.navigateBack()
				}, 150)
			},
			// 设为默认地址
			onSetDefault(item) {
				if (item.isDefault === 1) return
				this.addressList.forEach(it => {
					it.isDefault = it.id === item.id ? 1 : 0
				})
				// TODO: 调用后端设默认接口
			},
			onAdd() {
				uni.navigateTo({
					url: '/pages/my/address-edit'
				})
			},
			onEdit(item) {
				uni.navigateTo({
					url: '/pages/my/address-edit?id=' + item.id,
					success: (res) => {
						res.eventChannel.emit('addressData', item)
					}
				})
			},
			onDelete(item) {
				uni.showModal({
					title: '删除地址',
					content: '确定要删除该收货地址吗？',
					confirmColor: '#ee4a56',
					success: (res) => {
						if (!res.confirm) return
						this.addressList = this.addressList.filter(it => it.id !== item.id)
						// TODO: 调用后端删除接口
					}
				})
			},
			// 编辑页保存后回写列表数据
			applySaved(data) {
				const index = this.addressList.findIndex(it => it.id === data.id)
				if (index > -1) {
					// 保持原有默认状态由编辑页回传
					this.addressList.splice(index, 1, data)
				} else {
					this.addressList.push(data)
				}
				if (data.isDefault === 1) {
					this.addressList.forEach(it => {
						if (it.id !== data.id) it.isDefault = 0
					})
				}
			}
		}
	}
</script>

<style>
	page {
		background-color: #f2f2f4;
	}
</style>

<style scoped>
	.page {
		min-height: 100vh;
		background-color: #f2f2f4;
		color: #1a1a1a;
		font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue',
			'Microsoft YaHei', sans-serif;
	}

	/* 地址列表 */
	.list {
		padding: 24rpx 32rpx 0;
	}

	.addr-card {
		background-color: #ffffff;
		border-radius: 28rpx;
		padding: 32rpx 32rpx 0;
		margin-bottom: 24rpx;
	}

	.addr-top {
		display: flex;
		flex-direction: row;
		align-items: flex-start;
	}

	.addr-check {
		width: 44rpx;
		height: 44rpx;
		border-radius: 50%;
		border: 2rpx solid #d9d9de;
		background-color: #ffffff;
		margin-top: 6rpx;
		margin-right: 20rpx;
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
	}

	.addr-check-active {
		border-color: #ee4a56;
		background-color: #ee4a56;
	}

	.addr-check-icon {
		width: 20rpx;
		height: 10rpx;
		border-left: 4rpx solid #ffffff;
		border-bottom: 4rpx solid #ffffff;
		transform: rotate(-45deg) translate(1rpx, -2rpx);
	}

	.addr-info {
		flex: 1;
		min-width: 0;
	}

	.addr-line1 {
		display: flex;
		flex-direction: row;
		align-items: center;
		flex-wrap: wrap;
	}

	.addr-name {
		font-size: 32rpx;
		font-weight: 600;
		color: #1a1a1a;
		margin-right: 16rpx;
	}

	.addr-phone {
		font-size: 28rpx;
		color: #6b6b70;
		margin-right: 16rpx;
	}

	.addr-tag {
		font-size: 22rpx;
		color: #6b6b70;
		background-color: #f2f2f4;
		border-radius: 8rpx;
		padding: 4rpx 14rpx;
		margin-right: 12rpx;
	}

	.tag-default {
		color: #ffffff;
		background-color: #ee4a56;
	}

	.addr-line2 {
		margin-top: 16rpx;
	}

	.addr-detail {
		font-size: 30rpx;
		color: #1a1a1a;
		line-height: 1.5;
	}

	/* 卡片底部操作区 */
	.addr-bottom {
		margin-top: 28rpx;
		border-top: 1rpx solid #f2f2f4;
		height: 96rpx;
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
	}

	.addr-default-txt {
		font-size: 26rpx;
		color: #9a9aa0;
	}

	.addr-default-txt-active {
		color: #ee4a56;
	}

	.addr-ops {
		display: flex;
		flex-direction: row;
		align-items: center;
	}

	.addr-op {
		display: flex;
		flex-direction: row;
		align-items: center;
		margin-left: 40rpx;
	}

	.op-hover {
		opacity: 0.6;
	}

	.op-icon {
		width: 30rpx;
		height: 30rpx;
		margin-right: 8rpx;
		background-color: #6b6b70;
		-webkit-mask-repeat: no-repeat;
		mask-repeat: no-repeat;
		-webkit-mask-position: center;
		mask-position: center;
		-webkit-mask-size: contain;
		mask-size: contain;
	}

	.op-icon-edit {
		-webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M17 3a2.85 2.85 0 114 4L7.5 20.5 2 22l1.5-5.5L17 3z'/%3E%3C/svg%3E");
		mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M17 3a2.85 2.85 0 114 4L7.5 20.5 2 22l1.5-5.5L17 3z'/%3E%3C/svg%3E");
	}

	.op-icon-del {
		-webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14z'/%3E%3C/svg%3E");
		mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14z'/%3E%3C/svg%3E");
	}

	.op-txt {
		font-size: 26rpx;
		color: #6b6b70;
	}

	/* 空状态 */
	.empty {
		padding: 160rpx 0;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.empty-txt {
		font-size: 28rpx;
		color: #9a9aa0;
	}

	/* 底部新增按钮 */
	.footer-safe {
		height: calc(160rpx + env(safe-area-inset-bottom));
	}

	.footer {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		padding: 24rpx 32rpx calc(24rpx + env(safe-area-inset-bottom));
		background: linear-gradient(to top, #f2f2f4 70%, rgba(242, 242, 244, 0));
	}

	.add-btn {
		height: 104rpx;
		border-radius: 999rpx;
		background: linear-gradient(90deg, #f25a5a, #ee4a56);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.add-hover {
		opacity: 0.85;
	}

	.add-txt {
		font-size: 32rpx;
		font-weight: 500;
		color: #ffffff;
	}
</style>
