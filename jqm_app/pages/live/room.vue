<template>
	<view class="page">
		<view class="status-bar"></view>

		<!-- 顶部：主播信息 -->
		<view class="nav">
			<view class="back" hover-class="back-hover" @click="goBack">
				<view class="arrow"></view>
			</view>
			<view class="host">
				<image class="host-avatar" :src="tutor.avatar" mode="aspectFill" />
				<view class="host-info">
					<text class="host-name">{{ tutor.nick }}</text>
					<text class="host-role">{{ tutor.hostRole }}</text>
				</view>
				<view class="follow" :class="{ on: followed }" hover-class="follow-hover" @click="toggleFollow">
					<text class="follow-txt">{{ followed ? '已关注' : '关注' }}</text>
				</view>
			</view>
			<view class="nav-right">
				<view class="mini-person"></view>
				<text class="mini-num">{{ tutor.online }}</text>
				<text class="share">↗</text>
			</view>
		</view>

		<!-- 连麦舞台 -->
		<view class="stage">
			<view class="stage-blob"></view>
			<view class="stage-row">
				<view class="stage-avatar">
					<image class="stage-img" :src="tutor.stageAvatar" mode="aspectFill" />
				</view>
				<view class="wave-wrap">
					<image class="stage-wave" src="/static/live/live_group_1410112206.png" mode="widthFix" />
				</view>
				<view class="stage-avatar">
					<image class="stage-img" :src="tutor.guestAvatar" mode="aspectFill" />
				</view>
			</view>

			<view class="stage-names">
				<view class="sn-left">
					<text class="sn-name">{{ tutor.stageName }}</text>
					<text class="sn-lv">lv.7</text>
				</view>
				<text class="sn-right">{{ tutor.guestName }}</text>
			</view>

			<view class="stage-tags">
				<view class="stag">
					<text class="stag-k">近期连麦</text>
					<text class="stag-v">1301</text>
				</view>
				<view class="stag">
					<text class="stag-k">近期好评</text>
					<text class="stag-v">100%</text>
				</view>
				<view class="stag">
					<text class="stag-k">入住平台</text>
					<text class="stag-v">108天</text>
				</view>
				<view class="seat">
					<text class="seat-num">1</text>
					<text class="seat-txt">麦序</text>
				</view>
			</view>
		</view>

		<!-- 频道分类 -->
		<scroll-view class="cats" scroll-x :show-scrollbar="false">
			<view class="cat" v-for="c in cats" :key="c.name" hover-class="cat-hover" @click="pickCat(c)">
				<image class="cat-ico" :src="c.icon" mode="aspectFit" />
				<text class="cat-name">{{ c.name }}</text>
			</view>
		</scroll-view>

		<!-- 公屏消息 -->
		<view class="talk">
			<text v-if="connection === 'connected'" class="talk-state ok">已连接即构 IM · 公屏实时同步</text>
			<text v-else-if="connection === 'local'" class="talk-state off">本地模式 · 未连接即构 IM</text>
			<view class="bubble" v-for="(m, i) in messages" :key="m.id || i" :class="{ mine: m.mine }">
				<text class="bubble-txt">{{ m.text }}</text>
			</view>
		</view>

		<!-- 礼物 -->
		<view class="gift" hover-class="gift-hover" @click="sendGift">
			<image class="gift-img" src="/static/live/live_group_1410112330.png" mode="aspectFill" />
		</view>

		<!-- 底部操作 -->
		<view class="bottom">
			<view class="share-box">
				<input class="share-input" v-model="sayText" confirm-type="send" placeholder="分享点什么…"
					placeholder-class="share-ph" @confirm="sendSay" />
				<view class="share-send" :class="{ on: sayText.trim() }" @click="sendSay">
					<view class="send-arrow"></view>
				</view>
			</view>
			<view class="conn private" hover-class="conn-hover" @click="goAsk('private')">
				<view class="mic"></view>
				<text class="conn-txt">私人连线</text>
			</view>
			<view class="conn public" hover-class="conn-hover" @click="goAsk('public')">
				<view class="mic"></view>
				<text class="conn-txt">公开连线</text>
			</view>
		</view>
	</view>
</template>

<script>
	import {
		ensureZimLogin,
		enterZimRoom,
		leaveZimRoom,
		onZimMessage,
		onZimStatus,
		sendZimText,
		getZimUser,
		ZIM_CONV
	} from '@/common/zim.js'

	const SEED_MESSAGES = [{
			id: 'seed_1',
			text: '玩***风：当然可以啊！有什么想问的！'
		},
		{
			id: 'seed_2',
			text: '玩***风：当然可以啊！有什么想问的！'
		},
		{
			id: 'seed_3',
			text: '玩***风：当然可以啊！有什么想问的！'
		}
	]

	export default {
		data() {
			return {
				followed: false,
				roomID: 'live_room_1001',
				connection: 'idle',
				sayText: '',
				me: null,
				offStatus: null,
				offMessage: null,
				tutor: {
					nick: '小晚～',
					hostRole: '情感导师',
					avatar: '/static/sq/2.png',
					stageAvatar: '/static/role/role3.png',
					guestAvatar: '/static/role/role1.png',
					stageName: '晚风过境',
					guestName: '有***甜',
					online: 12
				},
				cats: [{
						name: '星盘',
						icon: '/static/live/live_image_248.png'
					},
					{
						name: '星座',
						icon: '/static/live/live_image_248_1.png'
					},
					{
						name: '生辰',
						icon: '/static/live/live_image_248_2.png'
					},
					{
						name: '合盘',
						icon: '/static/live/live_image_248_3.png'
					},
					{
						name: '紫微',
						icon: '/static/live/live_image_248_4.png'
					},
					{
						name: '智能',
						icon: '/static/live/live_image_248_5.png'
					}
				],
				messages: SEED_MESSAGES.slice()
			}
		},
		onLoad(options) {
			if (options && options.roomId) this.roomID = String(options.roomId)
			else if (options && options.id) this.roomID = 'live_room_' + options.id
			this.bindZim()
		},
		onUnload() {
			if (this.offStatus) this.offStatus()
			if (this.offMessage) this.offMessage()
			leaveZimRoom(this.roomID)
		},
		methods: {
			bindZim() {
				this.me = getZimUser()
				this.offStatus = onZimStatus(state => {
					this.connection = state
				})
				this.offMessage = onZimMessage(msg => {
					if (msg.conversationType !== ZIM_CONV.ROOM) return
					if (msg.conversationID !== this.roomID) return
					if (msg.direction === 1) return
					const text = typeof msg.message === 'string' ? msg.message : ''
					if (!text) return
					const who = msg.senderUserID === this.me.userID ? '我' : '用户' + String(msg.senderUserID || '').slice(-4)
					this.messages.push({
						id: msg.messageID || ('m_' + Date.now() + '_' + Math.random()),
						text: who + '：' + text,
						mine: msg.senderUserID === this.me.userID
					})
					if (this.messages.length > 100) this.messages.splice(0, this.messages.length - 100)
				})
				ensureZimLogin().then(() => enterZimRoom(this.roomID)).then(() => {
					this.connection = 'connected'
					// 连上后清掉本地演示气泡，只保留真实公屏消息
					this.messages = this.messages.filter(m => !String(m.id).startsWith('seed_'))
				}).catch(err => {
					console.warn('[zim] room connect failed', err)
					this.connection = 'local'
				})
			},
			sendSay() {
				const text = this.sayText.trim()
				if (!text) return
				this.sayText = ''
				const local = {
					id: 'local_' + Date.now(),
					text: '我：' + text,
					mine: true
				}
				this.messages.push(local)
				if (this.connection !== 'connected') {
					uni.showToast({
						title: '本地模式：消息未发送到即构',
						icon: 'none'
					})
					return
				}
				sendZimText(text, this.roomID, ZIM_CONV.ROOM).catch(err => {
					console.warn('[zim] room send failed', err)
					uni.showToast({
						title: '发送失败，请重试',
						icon: 'none'
					})
				})
			},
			goBack() {
				const pages = getCurrentPages()
				if (pages && pages.length > 1) {
					uni.navigateBack({
						delta: 1
					})
				} else {
					uni.reLaunch({
						url: '/pages/live/live'
					})
				}
			},
			toggleFollow() {
				this.followed = !this.followed
				uni.showToast({
					title: this.followed ? '已关注' : '已取消关注',
					icon: 'none'
				})
			},
			pickCat(cat) {
				uni.showToast({
					title: cat.name + ' 话题',
					icon: 'none'
				})
			},
			sendGift() {
				uni.showToast({
					title: '礼物面板开发中',
					icon: 'none'
				})
			},
			goAsk(type) {
				// type: private / public，进入下单页，默认选中对应的连麦方式
				uni.navigateTo({
					url: '/pages/live/ask?type=' + type
				})
			}
		}
	}
</script>

<style scoped>
	.page {
		position: relative;
		min-height: 100vh;
		box-sizing: border-box;
		padding-bottom: 180rpx;
		background:
			radial-gradient(120% 50% at 100% 0%, rgba(253, 226, 240, 0.9) 0%, rgba(253, 226, 240, 0) 60%),
			radial-gradient(120% 55% at 0% 28%, rgba(232, 226, 252, 0.9) 0%, rgba(232, 226, 252, 0) 62%),
			linear-gradient(180deg, #ffffff 0%, #f8f4fb 42%, #f0eaf8 100%);
	}

	.status-bar {
		width: 100%;
		height: 0;
		height: var(--status-bar-height, 0);
	}

	/* ---------- 顶部 ---------- */
	.nav {
		display: flex;
		align-items: center;
		padding: 12rpx 28rpx 0;
	}

	.back {
		flex-shrink: 0;
		width: 56rpx;
		height: 56rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.back-hover {
		opacity: 0.5;
	}

	.arrow {
		width: 22rpx;
		height: 22rpx;
		border-left: 4rpx solid #111;
		border-bottom: 4rpx solid #111;
		border-radius: 2rpx;
		transform: rotate(45deg);
	}

	.host {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
		height: 92rpx;
		margin-right: 14rpx;
		padding: 0 10rpx 0 8rpx;
		border-radius: 999rpx;
		background: #fff;
		box-shadow: 0 8rpx 24rpx rgba(140, 110, 170, 0.12);
	}

	.host-avatar {
		flex-shrink: 0;
		width: 74rpx;
		height: 74rpx;
		border-radius: 50%;
	}

	.host-info {
		flex: 1;
		min-width: 0;
		margin-left: 12rpx;
		display: flex;
		flex-direction: column;
	}

	.host-name {
		font-size: 26rpx;
		font-weight: 700;
		color: #1a1a1a;
		line-height: 1.25;
	}

	.host-role {
		font-size: 19rpx;
		color: #9a9a9a;
		line-height: 1.3;
	}

	.follow {
		flex-shrink: 0;
		height: 50rpx;
		margin-left: 8rpx;
		padding: 0 22rpx;
		border-radius: 999rpx;
		background: linear-gradient(135deg, #ff7f9a 0%, #ff5f7d 100%);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.follow.on {
		background: #f1f1f1;
	}

	.follow-hover {
		opacity: 0.85;
	}

	.follow-txt {
		font-size: 20rpx;
		font-weight: 600;
		color: #fff;
	}

	.follow.on .follow-txt {
		color: #999;
	}

	.nav-right {
		display: flex;
		align-items: center;
	}

	.mini-person {
		position: relative;
		width: 22rpx;
		height: 24rpx;
		margin-right: 8rpx;
	}

	.mini-person::before {
		content: '';
		position: absolute;
		top: 0;
		left: 5rpx;
		width: 8rpx;
		height: 8rpx;
		border: 2rpx solid #5b5b5b;
		border-radius: 50%;
	}

	.mini-person::after {
		content: '';
		position: absolute;
		bottom: 1rpx;
		left: 0;
		width: 18rpx;
		height: 9rpx;
		border: 2rpx solid #5b5b5b;
		border-bottom: none;
		border-radius: 10rpx 10rpx 0 0;
	}

	.mini-num {
		font-size: 21rpx;
		color: #5b5b5b;
	}

	.share {
		margin-left: 18rpx;
		font-size: 32rpx;
		line-height: 1;
		color: #4a4a4a;
	}

	/* ---------- 舞台 ---------- */
	.stage {
		position: relative;
		margin: 24rpx 44rpx 0;
		padding: 34rpx 28rpx 0;
		border-radius: 36rpx;
		background: #111;
		overflow: hidden;
	}

	.stage-blob {
		position: absolute;
		right: -60rpx;
		top: -40rpx;
		width: 360rpx;
		height: 360rpx;
		border-radius: 50%;
		background: radial-gradient(circle, rgba(255, 255, 255, 0.09) 0%, rgba(255, 255, 255, 0) 70%);
	}

	.stage-row {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.stage-avatar {
		flex-shrink: 0;
		width: 148rpx;
		height: 148rpx;
		border-radius: 50%;
		border: 3rpx solid rgba(255, 255, 255, 0.85);
		overflow: hidden;
	}

	.stage-img {
		width: 100%;
		height: 100%;
	}

	.wave-wrap {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0 18rpx;
	}

	.stage-wave {
		width: 100%;
		height: 46rpx;
	}

	.stage-names {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-top: 18rpx;
	}

	.sn-left {
		display: flex;
		align-items: center;
	}

	.sn-name {
		font-size: 26rpx;
		font-weight: 700;
		color: #fff;
	}

	.sn-lv {
		margin-left: 10rpx;
		padding: 1rpx 12rpx;
		border-radius: 999rpx;
		border: 1rpx solid rgba(255, 255, 255, 0.35);
		font-size: 17rpx;
		color: rgba(255, 255, 255, 0.85);
	}

	.sn-right {
		font-size: 22rpx;
		color: rgba(255, 255, 255, 0.55);
	}

	.stage-tags {
		display: flex;
		align-items: flex-end;
		margin-top: 20rpx;
	}

	.stag {
		display: flex;
		align-items: center;
		height: 48rpx;
		margin-right: 10rpx;
		padding: 0 12rpx;
		border-radius: 10rpx;
		background: rgba(255, 255, 255, 0.1);
	}

	.stag-k {
		font-size: 17rpx;
		color: rgba(255, 255, 255, 0.45);
	}

	.stag-v {
		margin-left: 6rpx;
		font-size: 18rpx;
		color: rgba(255, 255, 255, 0.82);
	}

	.seat {
		margin-left: auto;
		height: 66rpx;
		padding: 0 20rpx;
		border-radius: 14rpx 14rpx 0 0;
		background: #2c2c2c;
		display: flex;
		align-items: center;
	}

	.seat-num {
		font-size: 22rpx;
		font-weight: 700;
		color: #fff;
	}

	.seat-txt {
		margin-left: 6rpx;
		font-size: 19rpx;
		color: rgba(255, 255, 255, 0.55);
	}

	/* ---------- 分类 ---------- */
	.cats {
		display: flex;
		white-space: nowrap;
		padding: 26rpx 0 0 44rpx;
	}

	.cat {
		display: inline-flex;
		flex-shrink: 0;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		width: 116rpx;
		height: 128rpx;
		margin-right: 14rpx;
		border-radius: 22rpx;
		background: #fff;
		box-shadow: 0 8rpx 20rpx rgba(140, 110, 170, 0.08);
	}

	.cat-hover {
		background: #f7f7f9;
	}

	.cat-ico {
		width: 64rpx;
		height: 64rpx;
	}

	.cat-name {
		margin-top: 6rpx;
		font-size: 19rpx;
		color: #4a4a4a;
	}

	/* ---------- 公屏 ---------- */
	.talk {
		padding: 34rpx 44rpx 0;
	}

	.bubble {
		max-width: 640rpx;
		margin-bottom: 18rpx;
		padding: 18rpx 24rpx;
		border-radius: 28rpx;
		background: rgba(255, 255, 255, 0.62);
	}


	.bubble.mine {
		background: rgba(246, 188, 6, 0.18);
	}

	.talk-state {
		display: block;
		margin-bottom: 12rpx;
		font-size: 18rpx;
		color: #9a9a9a;
	}

	.talk-state.ok {
		color: #3fae6a;
	}

	.talk-state.off {
		color: #a0a0a0;
	}
	.bubble-txt {
		font-size: 21rpx;
		line-height: 1.5;
		color: #7b6a8c;
	}

	/* ---------- 礼物 ---------- */
	.gift {
		position: fixed;
		right: 32rpx;
		bottom: 196rpx;
		width: 92rpx;
		height: 92rpx;
		border-radius: 50%;
		overflow: hidden;
		box-shadow: 0 10rpx 26rpx rgba(200, 100, 180, 0.35);
	}

	.gift-hover {
		opacity: 0.85;
	}

	.gift-img {
		width: 92rpx;
		height: 92rpx;
	}

	/* ---------- 底部 ---------- */
	.bottom {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		padding: 18rpx 28rpx;
		padding-bottom: calc(18rpx + env(safe-area-inset-bottom));
		display: flex;
		align-items: center;
	}

	.share-box {
		flex: 1;
		height: 86rpx;
		padding: 0 20rpx 0 28rpx;
		border-radius: 999rpx;
		background: #0d0d0d;
		display: flex;
		align-items: center;
	}

	.share-input {
		flex: 1;
		height: 86rpx;
		padding: 0;
		border: none;
		outline: none;
		background: transparent;
		font-size: 21rpx;
		color: #fff;
	}

	.share-ph {
		font-size: 21rpx;
		color: rgba(255, 255, 255, 0.55);
	}

	.share-send {
		flex-shrink: 0;
		width: 60rpx;
		height: 60rpx;
		margin-left: 10rpx;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.12);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.share-send.on {
		background: #fff;
	}

	.send-arrow {
		width: 16rpx;
		height: 16rpx;
		margin-left: 5rpx;
		border-left: 4rpx solid rgba(255, 255, 255, 0.5);
		border-top: 4rpx solid rgba(255, 255, 255, 0.5);
		transform: rotate(45deg);
	}

	.share-send.on .send-arrow {
		border-color: #111;
	}

	.conn {
		flex-shrink: 0;
		height: 86rpx;
		margin-left: 14rpx;
		padding: 0 22rpx;
		border-radius: 999rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.conn.private {
		background: linear-gradient(135deg, #d98fe8 0%, #c265dd 100%);
	}

	.conn.public {
		background: linear-gradient(135deg, #ff9078 0%, #f4616b 100%);
	}

	.conn-hover {
		opacity: 0.85;
	}

	.conn-txt {
		margin-left: 8rpx;
		font-size: 21rpx;
		font-weight: 600;
		color: #fff;
	}

	.mic {
		position: relative;
		width: 14rpx;
		height: 30rpx;
	}

	.mic::before {
		content: '';
		position: absolute;
		left: 0;
		top: 2rpx;
		width: 14rpx;
		height: 20rpx;
		border-radius: 7rpx;
		background: #fff;
	}

	.mic::after {
		content: '';
		position: absolute;
		left: 50%;
		top: 8rpx;
		width: 24rpx;
		height: 18rpx;
		margin-left: -13rpx;
		border: 3rpx solid #fff;
		border-top: none;
		border-radius: 0 0 14rpx 14rpx;
	}
</style>
