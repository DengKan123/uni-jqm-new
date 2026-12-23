/**
 * 订单列表展示策略
 *
 * 不同业务类型的订单(实物/流量直充/盲盒/会员)在订单列表中的
 * 状态文案、商品标签、操作按钮各不相同，通过策略注册表按订单类型解析，
 * 新增业务类型时在此追加策略即可，页面模板无需改动。
 *
 * 判定依据：明细商品分类 goodsCategory(1手表 2流量 3盲盒) 优先，
 * 其次订单类型 orderType(1实物 2盲盒 3会员 6流量充值)。
 */

/** 通用支付状态文案(需要物流履约的订单) */
const PHYSICAL_STATE_TEXT = {
	1: '待付款',
	2: '待发货',
	3: '待确认收货',
	4: '退款中',
	5: '已退款',
	6: '已关闭'
}

/** 实物订单策略(手表等需物流发货) */
const physicalStrategy = {
	statusText(order) {
		return PHYSICAL_STATE_TEXT[order.payState] || ''
	},
	itemTags() {
		return 'AI交互 健康监测 蓝牙通话 多运动模式'
	},
	actions(order) {
		if (order.payState === 3) {
			return [{
				key: 'logistics',
				text: '查看物流'
			}, {
				key: 'aftersale',
				text: '申请售后'
			}, {
				key: 'confirm',
				text: '确认收货',
				primary: true
			}]
		}
		if (order.payState === 2) {
			return [{
				key: 'remind',
				text: '提醒发货'
			}, {
				key: 'aftersale',
				text: '申请售后'
			}]
		}
		return []
	}
}

/** 流量直充策略(TOKEN虚拟商品，履约即到账，无物流环节) */
const flowStrategy = {
	statusText(order) {
		const map = {
			1: '待付款',
			2: '到账处理中',
			3: '已到账',
			4: '退款中',
			5: '已退款',
			6: '已关闭'
		}
		return map[order.payState] || ''
	},
	itemTags() {
		return '购买即到账 · 无需物流'
	},
	actions(order) {
		if (order.payState === 3) {
			return [{
				key: 'rebuy',
				text: '再次购买',
				primary: true
			}]
		}
		return []
	}
}

/** 盲盒订单策略(履约即完成，无物流环节) */
const boxStrategy = {
	statusText(order) {
		const map = {
			1: '待付款',
			2: '处理中',
			3: '已完成',
			4: '退款中',
			5: '已退款',
			6: '已关闭'
		}
		return map[order.payState] || ''
	},
	itemTags() {
		return '开盒即得 · 惊喜权益'
	},
	actions(order) {
		if (order.payState === 3) {
			return [{
				key: 'openBox',
				text: '查看开盒记录',
				primary: true
			}]
		}
		return []
	}
}

/** 会员订阅策略(权益即时生效) */
const vipStrategy = {
	statusText(order) {
		const map = {
			1: '待付款',
			2: '开通处理中',
			3: '已生效',
			4: '退款中',
			5: '已退款',
			6: '已关闭'
		}
		return map[order.payState] || ''
	},
	itemTags() {
		return '支付成功权益即时生效'
	},
	actions(order) {
		if (order.payState === 3) {
			return [{
				key: 'manageVip',
				text: '管理订阅',
				primary: true
			}]
		}
		return []
	}
}

/** 策略注册表 */
const STRATEGIES = {
	physical: physicalStrategy,
	flow: flowStrategy,
	box: boxStrategy,
	vip: vipStrategy
}

/**
 * 按订单解析展示策略类型key
 *
 * @param {Object} order 订单对象(含orderType与items)
 * @return {String} physical|flow|box|vip
 */
export function resolveOrderKey(order) {
	if (!order) {
		return 'physical'
	}
	const firstItem = (order.items && order.items[0]) || {}
	const category = firstItem.goodsCategory
	const orderType = order.orderType

	if (category === 2 || orderType === 6) {
		return 'flow'
	}
	if (category === 3 || orderType === 2) {
		return 'box'
	}
	if (orderType === 3) {
		return 'vip'
	}
	return 'physical'
}

/**
 * 按订单解析展示策略
 *
 * @param {Object} order 订单对象(含orderType与items)
 * @return {Object} 策略实例{statusText,itemTags,actions}
 */
export function resolveOrderStrategy(order) {
	return STRATEGIES[resolveOrderKey(order)] || physicalStrategy
}

/**
 * 再次购买跳转：流量订单打开商城页流量Tab，其余打开商品详情页
 *
 * @param {Object} order 订单对象(含orderType与items)
 */
export function goRebuyTarget(order) {
	if (resolveOrderKey(order) === 'flow') {
		uni.reLaunch({
			url: '/pages/mall/mall?tab=flow'
		})
		return
	}
	const goodsId = (order && order.items && order.items[0] && order.items[0].goodsId) || null
	if (!goodsId) {
		uni.showToast({
			title: '商品信息缺失',
			icon: 'none'
		})
		return
	}
	uni.navigateTo({
		url: '/pages/mall/goods-detail?id=' + goodsId
	})
}

/** 操作按钮文案 */
export const ACTION_TEXT = {
	logistics: '查看物流',
	aftersale: '申请售后',
	confirm: '确认收货',
	remind: '提醒发货',
	rebuy: '再次购买',
	openBox: '查看开盒记录',
	manageVip: '管理订阅'
}
