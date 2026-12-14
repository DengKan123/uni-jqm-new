<template>
	<view class="page">
		<view class="status-bar"></view>
		<view class="nav"><view class="back" @click="back">‹</view><text class="title">资格证明</text><view class="space"></view></view>
		<view class="card">
			<text class="label">上传资质或培训证明（选填）</text>
			<text class="tip">支持心理咨询师、占星培训结业证书或过往平台主页截图，最多上传5张。</text>
			<view class="grid">
				<view v-for="(url, idx) in urls" :key="url" class="item">
					<image class="img" :src="url" mode="aspectFill" />
					<text class="remove" @click.stop="remove(idx)">×</text>
				</view>
				<view v-if="urls.length < 5" class="add" @click="pick">
					<image class="add-icon" src="/static/zb-about/upload-qualification.png" mode="aspectFit" />
					<text>添加材料</text>
				</view>
			</view>
		</view>
		<view class="card">
			<text class="label">材料要求说明</text>
			<text class="bullet">• 请确保证书文字清晰可辨，无遮挡或反光</text>
			<text class="bullet">• 支持 JPG、PNG 格式，单张不超过 10MB</text>
			<text class="bullet">• 平台仅用于主播资质核验，严格保密不对外展示</text>
		</view>
		<view class="primary" @click="save">确认提交材料</view>
	</view>
</template>

<script>
	import { uploadCommunityFile } from '@/api/community.js'
	import { loadDraft, saveDraft } from '@/common/hostApplyDraft.js'
	export default {
		data() { return { urls: [] } },
		onLoad() { this.urls = loadDraft().qualifications || [] },
		methods: {
			async pick() {
				const res = await new Promise(resolve => uni.chooseImage({ count: 1, success: resolve, fail: () => resolve(null) }))
				if (!res || !res.tempFilePaths.length) return
				uni.showLoading({ title: '上传中' })
				try {
					const up = await uploadCommunityFile({ filePath: res.tempFilePaths[0], type: 'image' })
					if (!up || !up.url) throw new Error('上传失败')
					this.urls.push(up.url)
					this.urls = this.urls.slice(0, 5)
				} catch (e) {
					uni.showToast({ title: e.message || '上传失败', icon: 'none' })
				} finally { uni.hideLoading() }
			},
			remove(idx) { this.urls.splice(idx, 1) },
			save() {
				saveDraft({ qualifications: this.urls })
				uni.showToast({ title: '材料已保存', icon: 'none' })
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
	.label { display: block; font-size: 24rpx; font-weight: 700; color: #111; }
	.tip { display: block; margin-top: 10rpx; font-size: 19rpx; line-height: 30rpx; color: #999; }
	.grid { display: flex; flex-wrap: wrap; gap: 14rpx; margin-top: 18rpx; }
	.item { position: relative; width: 150rpx; height: 150rpx; border-radius: 14rpx; overflow: hidden; }
	.img { width: 100%; height: 100%; }
	.remove { position: absolute; right: 4rpx; top: 4rpx; width: 32rpx; height: 32rpx; line-height: 32rpx; text-align: center; border-radius: 50%; background: rgba(0,0,0,.6); color: #fff; }
	.add { width: 150rpx; height: 150rpx; border: 2rpx dashed #ccc; border-radius: 14rpx; display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: 18rpx; color: #999; background: #fafafa; }
	.add-icon { width: 46rpx; height: 46rpx; margin-bottom: 8rpx; }
	.bullet { display: block; margin-top: 10rpx; font-size: 18rpx; line-height: 30rpx; color: #888; }
	.primary { margin-top: 30rpx; height: 92rpx; line-height: 92rpx; border-radius: 999rpx; background: #111; color: #fff; text-align: center; font-size: 25rpx; font-weight: 700; }
</style>
