<template>
	<view class="mb-page">
		<view v-if="screen === 'home'" class="mb-home">
			<MbtiMotion ref="mbtiMotion" @back="onMotionBack" @exit="onMotionExit"
				@profile="onMyMbti" @manual="onManualMbti" @ready="onMotionReady"></MbtiMotion>
		</view>

		<view v-else-if="screen === 'quiz'" class="mb-quiz">
			<view class="mb-quiz-nav">
				<view class="mb-nav-left" hover-class="mb-tap" @click="previousQuestion">
					<text class="mb-back">‹</text>
					<text v-if="showPreviousLabel" class="mb-prev-label">上一题</text>
				</view>
				<text class="mb-title">MBTI 人格测试</text>
				<text class="mb-exit" hover-class="mb-tap" @click="confirmExitTest">退出</text>
			</view>
			<view class="mb-progress-row">
				<view class="mb-progress-track"><view class="mb-progress-fill" :style="{ width: progressPercent + '%' }"></view></view>
				<view class="mb-progress-label">
					<text class="mb-progress-current">{{ progressCurrent }}</text>
					<text v-if="!isTieQuestion" class="mb-progress-total"> / 24</text>
				</view>
			</view>
			<scroll-view scroll-y class="mb-quiz-scroll" :show-scrollbar="false">
				<view class="mb-quiz-content">
					<MbtiPlanet variant="quiz"></MbtiPlanet>
					<view class="mb-question-block" :class="{ 'mb-question-long': longQuestion }">
						<text class="mb-question-line mb-question-lead">{{ promptLead }}</text>
						<text v-if="promptRest" class="mb-question-line mb-question-rest">{{ promptRest }}</text>
					</view>
					<view class="mb-options">
						<view v-for="(option, index) in currentQuestion.options" :key="currentQuestion.id + '-' + index"
							class="mb-option" :class="{ selected: selectedChoice === optionLetters[index] }"
							hover-class="mb-option-hover" @click="chooseOption(optionLetters[index])">
							<view class="mb-option-letter"><text>{{ optionLetters[index] }}</text></view>
							<text class="mb-option-text">{{ option }}</text>
							<text v-if="selectedChoice === optionLetters[index]" class="mb-option-check">✓</text>
						</view>
					</view>
					<view v-if="selectedChoice" class="mb-primary-btn mb-next-btn" hover-class="mb-tap" @click="nextQuestion">
						<text>{{ nextButtonLabel }}</text>
						<view class="mb-primary-arrow"><text>→</text></view>
					</view>
					<view v-else class="mb-quiz-hint">
						<text class="mb-hint-star">✦</text>
						<text>凭第一感觉，选出更像你的答案</text>
					</view>
					<view class="mb-quiz-bottom-space"></view>
				</view>
			</scroll-view>
		</view>

		<view v-else-if="screen === 'complete'" class="mb-complete">
			<view class="mb-complete-nav">
				<view class="mb-complete-empty"></view>
				<text class="mb-title">MBTI 人格测试</text>
				<text class="mb-close" hover-class="mb-tap" @click="goHomeFromFlow">×</text>
			</view>
			<view class="mb-complete-badge"><text>✓</text><text>24 / 24 已完成</text></view>
			<text class="mb-complete-heading">答题完成！</text>
			<MbtiPlanet variant="complete"></MbtiPlanet>
			<text class="mb-complete-title">你的人格星球已点亮</text>
			<text class="mb-complete-sub">看看你的 MBTI 类型和四个维度的偏好</text>
			<view class="mb-primary-btn mb-report-cta" hover-class="mb-tap" @click="openReportFromComplete">
				<text>查看人格报告</text>
				<view class="mb-primary-arrow"><text>→</text></view>
			</view>
		</view>

		<view v-else-if="screen === 'report' && report" class="mb-report">
			<view class="mb-report-nav">
				<view class="mb-report-back" hover-class="mb-tap" @click="goHomeFromFlow"><text>‹</text></view>
				<text class="mb-title">MBTI 人格测试</text>
				<view class="mb-retake" hover-class="mb-tap" @click="retakeTest">
					<text class="mb-retake-icon">↻</text><text>重新测试</text>
				</view>
			</view>
			<scroll-view scroll-y class="mb-report-scroll" :show-scrollbar="false">
				<view class="mb-report-inner">
					<view class="mb-report-intro">
						<view class="mb-report-headline">
							<text class="mb-report-kicker">MBTI / {{ report.groupLabel }}</text>
							<text class="mb-report-code">{{ report.typeCode }}</text>
							<view class="mb-report-name-wrap"><text class="mb-report-name">{{ report.typeName }}</text></view>
						</view>
						<MbtiPlanet variant="report"></MbtiPlanet>
					</view>
					<text class="mb-report-tagline">{{ report.tagline }}</text>

					<view class="mb-pref-card">
						<view class="mb-pref-head">
							<text class="mb-pref-title">我的四维偏好</text>
							<text class="mb-pref-note">{{ reportSourceLabel }}</text>
						</view>
						<view v-for="pref in report.preferences" :key="'mb-pref-' + pref.dimension" class="mb-pref-row">
							<text class="mb-pref-left">{{ pref.dominant }} {{ pref.dominantName }}</text>
							<view class="mb-pref-bar">
								<view class="mb-pref-fill" :style="{ width: pref.dominantPercent + '%', background: dimensionColor(pref.dimension) }"></view>
							</view>
							<text class="mb-pref-percent">{{ pref.dominantPercent }}%</text>
							<text class="mb-pref-right">{{ pref.otherName }} {{ pref.other }}</text>
						</view>
					</view>

					<text class="mb-section-title">{{ report.leadTitle }}</text>
					<text class="mb-lead-text">{{ report.leadText }}</text>
					<view class="mb-reminder">
						<text class="mb-reminder-title">给你的小提醒</text>
						<text class="mb-reminder-text">{{ report.reminder }}</text>
					</view>

					<text class="mb-section-title mb-friends-title">我和朋友的 MBTI</text>
					<view v-for="(match, index) in report.matches" :key="'mb-match-' + index"
						class="mb-match-card" :class="'mb-match-' + index">
						<view class="mb-match-head">
							<view class="mb-smile mb-smile-me"><text>☺</text></view>
							<text class="mb-match-name">我 · {{ report.typeCode }}</text>
							<view class="mb-match-connector">
								<view class="mb-match-line"></view>
								<text class="mb-match-star">✦</text>
								<view class="mb-match-line"></view>
							</view>
							<view class="mb-smile" :class="'mb-smile-' + index"><text>☺</text></view>
							<text class="mb-match-name">{{ match.name }} · {{ match.code }}</text>
						</view>
						<view class="mb-match-tags">
							<text v-for="tag in match.tags" :key="match.code + '-' + tag" class="mb-match-tag">{{ tag }}</text>
						</view>
						<text class="mb-match-text">{{ match.text }}</text>
					</view>
					<text class="mb-report-footnote">仅供自我探索，类型不决定你们的关系。</text>
					<view class="mb-report-bottom-space"></view>
				</view>
			</scroll-view>
			<view class="mb-report-actions">
				<view class="mb-share-btn" hover-class="mb-tap" @click="shareReport"><text>分享至朋友圈</text></view>
				<view class="mb-friend-btn" hover-class="mb-tap" @click="learnFriends"><text>了解朋友的 MBTI</text></view>
			</view>
		</view>

		<view v-if="pickerVisible" class="mb-picker-mask" @click="closePicker">
			<view class="mb-picker-sheet" @click.stop>
				<view class="mb-picker-grab"></view>
				<view class="mb-picker-head">
					<text class="mb-picker-title">选择我的人格类型</text>
					<text class="mb-picker-close" hover-class="mb-tap" @click="closePicker">×</text>
				</view>
				<view v-if="typesLoading" class="mb-picker-state"><text>正在读取人格类型…</text></view>
				<view v-else-if="typesError" class="mb-picker-state">
					<text>{{ typesError }}</text>
					<text class="mb-picker-retry" @click="loadTypes">重新加载</text>
				</view>
				<scroll-view v-else scroll-y class="mb-picker-scroll" :show-scrollbar="false">
					<view class="mb-type-grid">
						<view v-for="item in types" :key="item.code" class="mb-type-cell">
							<view class="mb-type-card"
								:class="['mb-tone-' + item.groupCode.toLowerCase(), { selected: selectedType === item.code }]"
								hover-class="mb-tap" @click="selectedType = item.code">
								<view v-if="selectedType === item.code" class="mb-type-check"><text>✓</text></view>
								<text class="mb-type-code">{{ item.code }}</text>
								<text class="mb-type-name">{{ item.name }}</text>
							</view>
						</view>
					</view>
				</scroll-view>
				<view class="mb-primary-btn mb-picker-confirm" :class="{ disabled: pickerSaving }" hover-class="mb-tap" @click="confirmPicker">
					<text>{{ pickerSaving ? '正在保存…' : '确认选择' }}</text>
					<view class="mb-primary-arrow"><text>→</text></view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import MbtiMotion from './components/MbtiMotion/MbtiMotion.vue'
	import MbtiPlanet from './components/MbtiPlanet.vue'
	import { MBTI_QUESTIONS, mbtiTieQuestion } from '@/common/mbtiQuestions.js'
	import { getMbtiTypes, getMyMbti, saveMbtiManual, submitMbtiTest } from '@/api/community.js'

	export default {
		components: { MbtiMotion, MbtiPlanet },
		data() {
			return {
				screen: 'home',
				types: [],
				typesLoading: false,
				typesError: '',
				loadingProfile: false,
				pickerVisible: false,
				pickerSaving: false,
				selectedType: '',
				quizIndex: 0,
				answers: {},
				selectedChoice: '',
				tieQueue: [],
				tieAnswers: {},
				submitting: false,
				optionLetters: ['A', 'B'],
				pendingReport: null,
				report: null
			}
		},
		computed: {
			currentQuestion() {
				if (this.tieQueue.length) return mbtiTieQuestion(this.tieQueue[0])
				return MBTI_QUESTIONS[this.quizIndex] || MBTI_QUESTIONS[0]
			},
			isTieQuestion() {
				return this.tieQueue.length > 0
			},
			showPreviousLabel() {
				return this.isTieQuestion || this.quizIndex > 0
			},
			promptLead() {
				const prompt = String(this.currentQuestion.prompt || '')
				const index = prompt.indexOf('，')
				return index === -1 ? prompt : prompt.slice(0, index + 1)
			},
			promptRest() {
				const prompt = String(this.currentQuestion.prompt || '')
				const index = prompt.indexOf('，')
				return index === -1 ? '' : prompt.slice(index + 1)
			},
			longQuestion() {
				return this.promptLead.length >= 15
			},
			progressPercent() {
				return this.isTieQuestion ? 100 : Math.round(((this.quizIndex + 1) / MBTI_QUESTIONS.length) * 100)
			},
			progressCurrent() {
				return this.isTieQuestion ? '加测' : String(this.quizIndex + 1).padStart(2, '0')
			},
			nextButtonLabel() {
				if (this.submitting) return '正在判分…'
				if (this.isTieQuestion || this.quizIndex >= MBTI_QUESTIONS.length - 1) return '提交答案'
				return '下一题'
			},
			reportSourceLabel() {
				return this.report && this.report.source === 'manual' ? '该人格典型偏好' : '本次答题占比'
			}
		},
		onLoad() {
			this.loadTypes()
		},
		methods: {
			toast(title) {
				uni.showToast({ title: String(title || '操作失败'), icon: 'none' })
			},
			async loadTypes() {
				if (this.typesLoading) return
				this.typesLoading = true
				this.typesError = ''
				try {
					const list = await getMbtiTypes()
					this.types = Array.isArray(list) ? list : []
					if (!this.types.length) this.typesError = '暂未读取到人格类型数据'
				} catch (e) {
					this.typesError = (e && (e.message || e.msg)) || '人格类型加载失败'
				} finally {
					this.typesLoading = false
				}
			},
			openPicker() {
				this.selectedType = ''
				this.pickerVisible = true
				if (!this.types.length && !this.typesLoading) this.loadTypes()
			},
			closePicker() {
				if (this.pickerSaving) return
				this.pickerVisible = false
			},
			onMyMbti() {
				if (this.loadingProfile) return
				this.loadingProfile = true
				getMyMbti().then(result => {
					if (result && result.found && result.report) {
						this.report = result.report
						this.pendingReport = result.report
						this.screen = 'report'
					} else {
						this.openPicker()
					}
				}).catch(e => {
					this.toast((e && (e.message || e.msg)) || '读取人格记录失败')
				}).finally(() => {
					this.loadingProfile = false
				})
			},
			onManualMbti() {
				this.openPicker()
			},
			async confirmPicker() {
				if (this.pickerSaving) return
				if (!this.selectedType) {
					this.toast('请先选择一个人格类型')
					return
				}
				this.pickerSaving = true
				try {
					const result = await saveMbtiManual(this.selectedType)
					this.report = result
					this.pendingReport = result
					this.pickerVisible = false
					this.screen = 'report'
				} catch (e) {
					this.toast((e && (e.message || e.msg)) || '保存人格类型失败')
				} finally {
					this.pickerSaving = false
				}
			},
			resetQuizState() {
				this.quizIndex = 0
				this.answers = {}
				this.selectedChoice = ''
				this.tieQueue = []
				this.tieAnswers = {}
				this.submitting = false
				this.pendingReport = null
			},
			onMotionReady() {
				this.resetQuizState()
				this.screen = 'quiz'
			},
			onMotionBack() {
				this.goBackToCommunity()
			},
			onMotionExit() {
				this.goBackToCommunity()
			},
			goBackToCommunity() {
				if (getCurrentPages().length > 1) uni.navigateBack()
				else uni.reLaunch({ url: '/pages/community/community' })
			},
			goHomeFromFlow() {
				this.resetQuizState()
				this.report = null
				this.screen = 'home'
			},
			chooseOption(choice) {
				if (this.submitting) return
				const question = this.currentQuestion
				this.selectedChoice = choice
				if (this.isTieQuestion) this.tieAnswers[question.dimension] = choice
				else this.answers[question.id] = choice
			},
			previousQuestion() {
				if (this.submitting) return
				if (this.isTieQuestion) {
					this.tieQueue = []
					this.tieAnswers = {}
					this.selectedChoice = this.answers['24'] || ''
					return
				}
				if (this.quizIndex > 0) {
					this.quizIndex--
					this.selectedChoice = this.answers[this.currentQuestion.id] || ''
					return
				}
				this.resetQuizState()
				this.screen = 'home'
			},
			async nextQuestion() {
				if (this.submitting || !this.selectedChoice) return
				if (!this.isTieQuestion && this.quizIndex < MBTI_QUESTIONS.length - 1) {
					this.quizIndex++
					this.selectedChoice = this.answers[this.currentQuestion.id] || ''
					return
				}
				await this.submitAnswers()
			},
			async submitAnswers() {
				if (this.submitting) return
				this.submitting = true
				const answers = []
				MBTI_QUESTIONS.forEach(question => {
					if (this.answers[question.id]) answers.push({ questionId: question.id, choice: this.answers[question.id] })
				})
				Object.keys(this.tieAnswers).forEach(dimension => {
					if (this.tieAnswers[dimension]) answers.push({ questionId: 'tie-' + dimension.toLowerCase(), choice: this.tieAnswers[dimension] })
				})
				try {
					const result = await submitMbtiTest(answers)
					if (!result.completed) {
						this.tieQueue = Array.isArray(result.tieDimensions) ? result.tieDimensions : []
						this.selectedChoice = this.tieQueue.length ? (this.tieAnswers[this.tieQueue[0]] || '') : ''
						return
					}
					this.report = result.report
					this.pendingReport = result.report
					this.tieQueue = []
					this.screen = 'complete'
				} catch (e) {
					this.toast((e && (e.message || e.msg)) || '提交答案失败，请重试')
				} finally {
					this.submitting = false
				}
			},
			confirmExitTest() {
				uni.showModal({
					title: '退出测试',
					content: '当前答题进度不会保存。',
					confirmText: '退出',
					cancelText: '继续答题',
					success: res => {
						if (res.confirm) {
							this.resetQuizState()
							this.screen = 'home'
						}
					}
				})
			},
			openReportFromComplete() {
				if (!this.pendingReport) return
				this.report = this.pendingReport
				this.screen = 'report'
			},
			retakeTest() {
				this.resetQuizState()
				this.report = null
				this.screen = 'home'
				this.$nextTick(() => {
					const motion = this.$refs.mbtiMotion
					if (motion && typeof motion.start === 'function') motion.start()
				})
			},
			dimensionColor(dimension) {
				const colors = { EI: '#b08aff', SN: '#7bdca9', TF: '#6ec5ff', JP: '#ffd243' }
				return colors[dimension] || '#b08aff'
			},
			shareReport() {
				if (!this.report) return
				const text = '我的 MBTI 是 ' + this.report.typeCode + ' ' + this.report.typeName +
					'（' + this.report.groupLabel + '）：' + this.report.tagline
				uni.setClipboardData({
					data: text,
					success: () => {
						uni.showToast({ title: '分享文案已复制', icon: 'none' })
					}
				})
			},
			learnFriends() {
				uni.showModal({
					title: '了解朋友的 MBTI',
					content: '邀请朋友也来测一测，或问问 TA 的 MBTI 类型，再一起对照四维偏好。',
					showCancel: false,
					confirmText: '知道了'
				})
			}
		}
	}
</script>

<style scoped>
	.mb-page {
		position: relative;
		width: 100vw;
		height: 100vh;
		height: 100dvh;
		overflow: hidden;
		background: #FFFBF4;
		color: #171413;
		font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
	}

	.mb-home {
		width: 100%;
		height: 100%;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.mb-tap { opacity: 0.68; }

	/* ---------------- 答题页 ---------------- */
	.mb-quiz {
		height: 100%;
		display: flex;
		flex-direction: column;
		background: #FFFBF4;
	}

	.mb-quiz-nav,
	.mb-complete-nav,
	.mb-report-nav {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		height: 104rpx;
		padding: 24rpx 30rpx 0;
		box-sizing: border-box;
	}

	.mb-title {
		flex: 1;
		text-align: center;
		font-size: 31rpx;
		font-weight: 600;
		letter-spacing: 0.5rpx;
		color: #171413;
	}

	.mb-nav-left {
		width: 204rpx;
		display: flex;
		align-items: center;
		gap: 5rpx;
	}

	.mb-back {
		font-size: 54rpx;
		font-weight: 300;
		line-height: 1;
		margin-top: -5rpx;
	}

	.mb-prev-label {
		font-size: 25rpx;
		color: #171413;
	}

	.mb-exit {
		width: 204rpx;
		text-align: right;
		font-size: 27rpx;
		font-weight: 500;
	}

	.mb-progress-row {
		display: flex;
		align-items: center;
		gap: 16rpx;
		padding: 4rpx 31rpx 0;
		flex-shrink: 0;
	}

	.mb-progress-track {
		flex: 1;
		height: 12rpx;
		overflow: hidden;
		border-radius: 999rpx;
		background: #eae6df;
	}

	.mb-progress-fill {
		height: 100%;
		border-radius: 999rpx;
		background: #171413;
		transition: width 0.25s ease;
	}

	.mb-progress-label {
		flex-shrink: 0;
		display: flex;
		align-items: baseline;
	}

	.mb-progress-current {
		font-family: Arial, sans-serif;
		font-size: 30rpx;
		font-weight: 700;
		line-height: 1;
	}

	.mb-progress-total {
		font-family: Arial, sans-serif;
		font-size: 24rpx;
		line-height: 1;
		color: #78746d;
	}

	.mb-quiz-scroll {
		flex: 1;
		height: 0;
		min-height: 0;
		width: 100%;
	}

	.mb-quiz-content {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		padding: 22rpx 31rpx 0;
		box-sizing: border-box;
	}

	.mb-question-block {
		margin-top: 38rpx;
		padding: 0 4rpx;
		/* 固定预留两行题目的高度：长题缩字号后变成一行时，选项和按钮的位置也不上移 */
		min-height: 143rpx;
	}

	.mb-question-line {
		display: block;
		font-size: 47rpx;
		font-weight: 800;
		line-height: 1.52;
		letter-spacing: -0.5rpx;
		color: #171413;
	}

	.mb-question-lead {
		align-self: flex-start;
		width: fit-content;
		background: linear-gradient(180deg, transparent 61%, #ffed63 61%, #ffed63 91%, transparent 91%);
	}

	.mb-question-rest {
		margin-top: 0;
	}

	.mb-question-long .mb-question-line {
		font-size: 40rpx;
		line-height: 1.55;
	}

	.mb-options {
		display: flex;
		flex-direction: column;
		gap: 24rpx;
		margin-top: 38rpx;
	}

	.mb-option {
		position: relative;
		display: flex;
		align-items: center;
		min-height: 148rpx;
		padding: 20rpx 28rpx;
		box-sizing: border-box;
		border: 4rpx solid #171413;
		border-radius: 44rpx;
		background: #fff;
		box-shadow: 0 5rpx 0 #171413;
	}

	.mb-option.selected {
		background: #ffed59;
	}

	.mb-option-hover { opacity: 0.82; }

	.mb-option-letter {
		width: 65rpx;
		height: 65rpx;
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 50%;
		background: #e5d5ff;
		font-size: 31rpx;
		font-weight: 800;
		line-height: 1;
		color: #171413;
	}

	.mb-option:nth-child(2) .mb-option-letter {
		background: #d3e8ff;
	}

	.mb-option-text {
		flex: 1;
		min-width: 0;
		margin-left: 16rpx;
		font-size: 30rpx;
		font-weight: 400;
		line-height: 1.55;
		color: #171413;
	}

	.mb-option-check {
		flex-shrink: 0;
		margin-left: 8rpx;
		font-size: 41rpx;
		font-weight: 700;
		line-height: 1;
		color: #171413;
	}

	.mb-primary-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		height: 94rpx;
		border-radius: 999rpx;
		background: #171413;
		color: #fff;
		font-size: 33rpx;
		font-weight: 600;
		letter-spacing: 1rpx;
	}

	.mb-primary-arrow {
		width: 47rpx;
		height: 47rpx;
		margin-left: 12rpx;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		background: #ffed59;
		color: #171413;
		font-size: 30rpx;
		font-weight: 800;
		line-height: 1;
	}

	.mb-next-btn {
		margin-top: 32rpx;
	}

	.mb-quiz-hint {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 10rpx;
		margin-top: 36rpx;
		font-size: 23rpx;
		line-height: 1.5;
		color: #78746d;
	}

	.mb-hint-star {
		font-size: 29rpx;
		color: #f5b51e;
	}

	.mb-quiz-bottom-space {
		height: calc(52rpx + env(safe-area-inset-bottom));
	}

	/* ---------------- 答题完成 ---------------- */
	.mb-complete {
		height: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
		box-sizing: border-box;
		padding: 0 31rpx;
		background: #FFFBF4;
	}

	.mb-complete-nav {
		width: 100%;
		padding: 24rpx 0 0;
	}

	.mb-complete-empty { width: 64rpx; }

	.mb-close {
		width: 64rpx;
		text-align: right;
		font-size: 50rpx;
		font-weight: 300;
		line-height: 1;
	}

	.mb-complete-badge {
		display: flex;
		align-items: center;
		gap: 8rpx;
		margin-top: 12rpx;
		padding: 11rpx 25rpx;
		border-radius: 18rpx;
		background: #ffed59;
		font-size: 24rpx;
		font-weight: 600;
		line-height: 1.2;
		color: #171413;
	}

	.mb-complete-heading {
		margin-top: 30rpx;
		font-size: 59rpx;
		font-weight: 800;
		line-height: 1.3;
		letter-spacing: 1rpx;
		color: #171413;
	}

	.mb-complete .mp {
		margin-top: 32rpx;
	}

	.mb-complete-title {
		margin-top: 16rpx;
		font-size: 34rpx;
		font-weight: 600;
		line-height: 1.5;
		color: #171413;
	}

	.mb-complete-sub {
		margin-top: 8rpx;
		font-size: 23rpx;
		line-height: 1.6;
		color: #958e85;
		text-align: center;
	}

	.mb-report-cta {
		width: 100%;
		margin-top: auto;
		margin-bottom: calc(54rpx + env(safe-area-inset-bottom));
	}

	/* ---------------- 结果报告 ---------------- */
	.mb-report {
		height: 100%;
		display: flex;
		flex-direction: column;
		background: #FFFBF4;
	}

	.mb-report-nav {
		padding-left: 28rpx;
		padding-right: 28rpx;
	}

	.mb-report-back {
		width: 170rpx;
		display: flex;
		align-items: center;
		font-size: 54rpx;
		font-weight: 300;
		line-height: 1;
	}

	.mb-retake {
		display: flex;
		align-items: center;
		gap: 6rpx;
		padding: 11rpx 24rpx;
		border-radius: 999rpx;
		background: #ffed59;
		font-size: 23rpx;
		font-weight: 600;
		line-height: 1.2;
		color: #171413;
	}

	.mb-retake-icon {
		font-size: 30rpx;
		line-height: 1;
		font-weight: 500;
	}

	.mb-report-scroll {
		flex: 1;
		height: 0;
		min-height: 0;
		width: 100%;
	}

	.mb-report-inner {
		padding: 20rpx 31rpx 0;
		box-sizing: border-box;
	}

	.mb-report-intro {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
	}

	.mb-report-headline {
		flex: 1;
		min-width: 0;
		padding-top: 20rpx;
	}

	.mb-report-kicker {
		display: block;
		font-size: 26rpx;
		font-weight: 600;
		line-height: 1.4;
		letter-spacing: 1rpx;
		color: #7d5bc4;
	}

	.mb-report-code {
		display: block;
		margin-top: 2rpx;
		font-family: 'Arial Black', 'Helvetica Neue', Arial, sans-serif;
		font-size: 108rpx;
		font-weight: 900;
		line-height: 1.05;
		letter-spacing: -2rpx;
		color: #171413;
	}

	.mb-report-name-wrap {
		display: flex;
		margin-top: 10rpx;
	}

	.mb-report-name {
		font-size: 49rpx;
		font-weight: 800;
		line-height: 1.4;
		letter-spacing: 1rpx;
		color: #171413;
		background: linear-gradient(180deg, transparent 60%, #ffed63 60%, #ffed63 92%, transparent 92%);
	}

	.mb-report .mp-report {
		margin-top: 0;
		flex-shrink: 0;
	}

	.mb-report-tagline {
		display: block;
		margin: 15rpx 4rpx 0;
		font-size: 29rpx;
		font-weight: 400;
		line-height: 1.8;
		color: #35312b;
	}

	.mb-pref-card {
		margin-top: 24rpx;
		padding: 27rpx 27rpx 16rpx;
		border-radius: 32rpx;
		background: #fff;
		box-shadow: 0 12rpx 34rpx rgba(88, 70, 50, 0.055);
	}

	.mb-pref-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		margin-bottom: 4rpx;
	}

	.mb-pref-title {
		font-size: 34rpx;
		font-weight: 800;
		line-height: 1.4;
		color: #171413;
	}

	.mb-pref-note {
		margin-left: 10rpx;
		font-size: 21rpx;
		color: #99928a;
		white-space: nowrap;
	}

	.mb-pref-row {
		display: flex;
		align-items: center;
		margin-top: 23rpx;
	}

	.mb-pref-left {
		width: 128rpx;
		flex-shrink: 0;
		font-size: 24rpx;
		font-weight: 600;
		line-height: 1.4;
		color: #292621;
		white-space: nowrap;
	}

	.mb-pref-bar {
		flex: 1;
		min-width: 0;
		height: 16rpx;
		overflow: hidden;
		border-radius: 999rpx;
		background: #f0ede8;
	}

	.mb-pref-fill {
		height: 100%;
		border-radius: 999rpx;
	}

	.mb-pref-percent {
		width: 76rpx;
		flex-shrink: 0;
		text-align: right;
		font-size: 25rpx;
		font-weight: 600;
		color: #171413;
	}

	.mb-pref-right {
		width: 125rpx;
		flex-shrink: 0;
		text-align: right;
		font-size: 22rpx;
		color: #9b958d;
		white-space: nowrap;
	}

	.mb-section-title {
		display: block;
		margin: 35rpx 4rpx 0;
		font-size: 35rpx;
		font-weight: 800;
		line-height: 1.4;
		color: #171413;
	}

	.mb-lead-text {
		display: block;
		margin: 14rpx 4rpx 0;
		font-size: 29rpx;
		line-height: 1.85;
		color: #3e3a35;
	}

	.mb-reminder {
		margin-top: 23rpx;
		padding: 22rpx 25rpx 24rpx;
		border-radius: 24rpx;
		background: #ffed99;
	}

	.mb-reminder-title {
		display: block;
		font-size: 28rpx;
		font-weight: 700;
		line-height: 1.5;
		color: #171413;
	}

	.mb-reminder-text {
		display: block;
		margin-top: 4rpx;
		font-size: 26rpx;
		line-height: 1.75;
		color: #2c2923;
	}

	.mb-friends-title {
		margin-top: 38rpx;
	}

	.mb-match-card {
		margin-top: 20rpx;
		padding: 24rpx 23rpx 25rpx;
		border-radius: 27rpx;
	}

	.mb-match-0 { background: #dff4e4; }
	.mb-match-1 { background: #e1effb; }

	.mb-match-head {
		display: flex;
		align-items: center;
		gap: 7rpx;
	}

	.mb-smile {
		width: 55rpx;
		height: 55rpx;
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 50%;
		font-size: 33rpx;
		line-height: 1;
		font-weight: 700;
		color: #2d2636;
	}

	.mb-smile-me { background: #b493f4; }
	.mb-smile-0 { background: #77d1a0; }
	.mb-smile-1 { background: #7cc6f0; }

	.mb-match-name {
		flex-shrink: 0;
		font-size: 23rpx;
		font-weight: 600;
		color: #24211c;
		white-space: nowrap;
	}

	.mb-match-connector {
		flex: 1;
		min-width: 24rpx;
		display: flex;
		align-items: center;
		gap: 3rpx;
	}

	.mb-match-line {
		flex: 1;
		height: 2rpx;
		background: rgba(38, 34, 28, 0.25);
	}

	.mb-match-star {
		flex-shrink: 0;
		font-size: 27rpx;
		line-height: 1;
		color: #25211c;
	}

	.mb-match-tags {
		display: flex;
		gap: 10rpx;
		margin-top: 18rpx;
	}

	.mb-match-tag {
		flex: 1;
		padding: 8rpx 4rpx;
		border-radius: 999rpx;
		background: rgba(255, 255, 255, 0.84);
		font-size: 21rpx;
		line-height: 1.35;
		text-align: center;
		color: #4e4a44;
		white-space: nowrap;
	}

	.mb-match-text {
		display: block;
		margin-top: 16rpx;
		font-size: 26rpx;
		line-height: 1.75;
		color: #39352f;
	}

	.mb-report-footnote {
		display: block;
		margin: 32rpx 0 0;
		text-align: center;
		font-size: 21rpx;
		line-height: 1.6;
		color: #a19a91;
	}

	.mb-report-bottom-space {
		height: 30rpx;
	}

	.mb-report-actions {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		gap: 16rpx;
		padding: 14rpx 28rpx calc(18rpx + env(safe-area-inset-bottom));
		background: #FFFBF4;
	}

	.mb-share-btn,
	.mb-friend-btn {
		height: 90rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 999rpx;
		font-size: 27rpx;
		font-weight: 600;
		box-sizing: border-box;
	}

	.mb-share-btn {
		flex: 0 0 37.5%;
		background: #ffed59;
		color: #171413;
	}

	.mb-friend-btn {
		flex: 1;
		background: #171413;
		color: #fff;
	}

	/* ---------------- 选择人格类型弹窗 ---------------- */
	.mb-picker-mask {
		position: fixed;
		left: 0;
		top: 0;
		right: 0;
		bottom: 0;
		z-index: 500;
		display: flex;
		align-items: flex-end;
		background: rgba(37, 35, 31, 0.48);
	}

	.mb-picker-sheet {
		width: 100%;
		max-height: 87vh;
		display: flex;
		flex-direction: column;
		padding: 18rpx 24rpx calc(22rpx + env(safe-area-inset-bottom));
		box-sizing: border-box;
		border-radius: 40rpx 40rpx 0 0;
		background: #FFFBF4;
	}

	.mb-picker-grab {
		width: 76rpx;
		height: 7rpx;
		flex-shrink: 0;
		margin: 0 auto 14rpx;
		border-radius: 999rpx;
		background: #ded9d1;
	}

	.mb-picker-head {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		min-height: 76rpx;
	}

	.mb-picker-title {
		font-size: 41rpx;
		font-weight: 800;
		line-height: 1.4;
		letter-spacing: 0.5rpx;
		color: #171413;
		background: linear-gradient(180deg, transparent 66%, #ffed63 66%, #ffed63 95%, transparent 95%);
	}

	.mb-picker-close {
		position: absolute;
		right: 2rpx;
		top: 0;
		width: 64rpx;
		height: 64rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 48rpx;
		font-weight: 300;
		line-height: 1;
		color: #171413;
	}

	.mb-picker-scroll {
		flex: 1;
		height: 0;
		min-height: 0;
		width: 100%;
		margin-top: 18rpx;
	}

	.mb-type-grid {
		display: flex;
		flex-wrap: wrap;
		margin: 0 -5rpx;
	}

	.mb-type-cell {
		width: 25%;
		padding: 0 5rpx;
		box-sizing: border-box;
		margin-bottom: 10rpx;
	}

	.mb-type-card {
		position: relative;
		height: 150rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding-top: 4rpx;
		box-sizing: border-box;
		border: 3rpx solid transparent;
		border-radius: 22rpx;
	}

	.mb-type-card.selected {
		border-color: #171413;
		box-shadow: 0 0 0 1rpx #171413;
	}

	.mb-tone-nt { background: #ece2ff; }
	.mb-tone-nf { background: #e1f4e1; }
	.mb-tone-sj { background: #e0f0ff; }
	.mb-tone-sp { background: #fff2ce; }

	.mb-type-code {
		font-family: Arial, sans-serif;
		font-size: 34rpx;
		font-weight: 800;
		line-height: 1.25;
		letter-spacing: 0.5rpx;
		color: #171413;
	}

	.mb-type-name {
		margin-top: 3rpx;
		font-size: 22rpx;
		font-weight: 400;
		line-height: 1.3;
		color: #756e66;
	}

	.mb-type-check {
		position: absolute;
		top: -3rpx;
		right: -3rpx;
		width: 31rpx;
		height: 31rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 50%;
		background: #171413;
		font-size: 19rpx;
		font-weight: 700;
		line-height: 1;
		color: #fff;
	}

	.mb-picker-confirm {
		flex-shrink: 0;
		width: 100%;
		margin-top: 14rpx;
	}

	.mb-picker-confirm.disabled { opacity: 0.62; }

	.mb-picker-state {
		flex: 1;
		min-height: 420rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 16rpx;
		font-size: 24rpx;
		color: #8f887e;
	}

	.mb-picker-retry {
		color: #b5763b;
		text-decoration: underline;
	}
</style>
