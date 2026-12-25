// 星座 / 生辰盘式共用逻辑 mixin：档案加载、星盘计算与展示数据全部集中在这里
import { computeChart, houseIdForLongitude } from '@/common/astro/chart.js'
import { SIGN_BY_KEY } from '@/common/astro/data.js'
import { getProfileInterpretation } from '@/api/community.js'
import { parseConstellationContent } from '@/common/astro/constellationContent.js'
import { loadAstroProfiles } from '@/utils/astroArchive.js'
import { useUserStore } from '@/store/user.js'

const PROFILES_KEY = 'rikalm_astro_profiles_v1'
const ACTIVE_KEY = 'rikalm_astro_active_profile_v1'

// 四象配色：按设计稿的仪表盘色系
const ELEMENT_COLORS = { 火: '#ff9466', 土: '#f6b83c', 风: '#a58ef0', 水: '#7f9ff5' }
const SUN_TONE = { 火: '行动', 土: '慢热', 风: '灵动', 水: '深情' }
const MOON_TONE = { 火: '炽热', 土: '沉稳', 风: '好奇', 水: '柔软' }
const MOON_WEATHER = {
	火: '情绪升温，想做的事趁热打铁',
	土: '情绪沉稳，适合把节奏放慢一点',
	风: '情绪轻盈，聊聊天就有新灵感',
	水: '情绪细腻，多给自己一点温柔'
}
const PERSONAL_KEYS = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn']
// 星体行的短主题词（设计稿右侧的「自我 / 情绪 / 思考」等）
const PLANET_SHORT_THEME = {
	sun: '自我',
	moon: '情绪',
	mercury: '思考',
	venus: '爱',
	mars: '行动',
	jupiter: '机遇',
	saturn: '责任'
}
// 宫位行的短主题词（设计稿右侧的「事业 / 亲密 / 日常」等）
const HOUSE_SHORT_THEME = {
	1: '自我',
	2: '财富',
	3: '沟通',
	4: '家庭',
	5: '恋爱',
	6: '日常',
	7: '伴侣',
	8: '亲密',
	9: '远方',
	10: '事业',
	11: '社群',
	12: '内在'
}
// 宫位与生活：按设计稿展示太阳 / 金星 / 火星三个落宫
const HOUSE_PLANET_KEYS = ['sun', 'venus', 'mars']
// 幸运色 / 幸运物：按主导四象给出一组建议
const LUCKY_MAP = {
	火: { colorName: '珊瑚橙', hex: '#ff9466', item: '一双趁手的运动鞋' },
	土: { colorName: '奶油黄', hex: '#f6b83c', item: '一杯温热的茶' },
	风: { colorName: '薰衣草紫', hex: '#a58ef0', item: '一本随手记的笔记本' },
	水: { colorName: '雾霾蓝', hex: '#7f9ff5', item: '一条柔软的围巾' }
}
// 出生信息选填时的兜底估算值（与星盘页演示档案的城市一致）
const DEFAULT_BIRTH_TIME = '12:00'
const DEFAULT_CITY = { name: '成都', lat: 30.5728, lng: 104.0668 }
// 仪表盘每段弧用自己元素的主色做「浅 → 饱和 → 深」渐变，颜色可读
const ELEMENT_CORES = {
	火: '#ff8a5c',
	土: '#f7bb45',
	风: '#ab94f2',
	水: '#93b1f9'
}

// 性格关键词卡片：六大星体 + 固定人格短语 + 指定底色与图标（与设计稿一致）
const KEYWORD_PLANETS = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter']
const PLANET_PHRASES = {
	sun: '做事有始有终',
	moon: '心事藏得深',
	mercury: '说话有重点',
	venus: '慢热又专一',
	mars: '注重小细节',
	jupiter: '爱尝试新事物'
}
const PLANET_CELL_BG = {
	sun: '#FFF6E6',
	moon: '#F3EFFF',
	mercury: '#E9F7F5',
	venus: '#FFF0F5',
	mars: '#FFF2ED',
	jupiter: '#FFF4E6'
}
const PLANET_ICONS = {
	sun: '/static/xingzuo/top_sun.svg',
	moon: '/static/xingzuo/top_moon.svg',
	mercury: '/static/xingzuo/middle-key-1.svg',
	venus: '/static/xingzuo/middle-key-2.svg',
	mars: '/static/xingzuo/middle-key-3.svg',
	jupiter: '/static/xingzuo/middle-key-4.svg'
}

/** 十六进制颜色按 t 比例混合 */
function hexMix(a, b, t) {
	const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16))
	const pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16))
	const out = pa.map((v, i) => Math.round(v + (pb[i] - v) * t))
	return '#' + out.map(v => v.toString(16).padStart(2, '0')).join('')
}

function pad2(value) {
	return value < 10 ? '0' + value : String(value)
}

function todayParts() {
	const now = new Date()
	return {
		date: now.getFullYear() + '-' + pad2(now.getMonth() + 1) + '-' + pad2(now.getDate()),
		month: now.getMonth() + 1,
		day: now.getDate()
	}
}

export default {
	data() {
		return {
			ready: false,
			loadError: '',
			// 出生信息不完整时的估算提示（时间默认 12:00 / 地点默认成都）
			birthHint: '',
			hasProfileRecord: false,
			profile: null,
			chart: null,
			// 星座页 AI 解读结果（未生成或失败时回落到本地按盘计算的文案）
			aiReading: null,
			aiLoadSeq: 0,
			birthTimeEstimated: false,
			birthCityEstimated: false,
			aiQuestion: '',
			topics: [
				{
					avatar: '/static/xingzuo/top_sun.svg',
					avatarBg: '#FFF3DC',
					name: '小满',
					tag: '同日月升',
					text: '你们也会把「什么都不做」写进日程吗？',
					likes: 128
				},
				{
					avatar: '/static/xingzuo/top_moon.svg',
					avatarBg: '#EFEAFB',
					name: '半颗月亮',
					tag: '月亮摩羯',
					text: '明明很在意，为什么总说「没事」？',
					likes: 86
				}
			],
			// ===== 生辰 Tab（静态复刻设计稿） =====
			baziHero: {
				name: '江海漫游者',
				sub: '心里有方向，\n也懂得顺势转弯。',
				dayMaster: '壬水日主'
			},
			baziPillars: [
				{ label: '年柱', value: '甲戌' },
				{ label: '月柱', value: '丙子' },
				{ label: '日柱', value: '壬辰' },
				{ label: '时柱', value: '丙午' }
			],
			wuxingBars: [
				{ name: '木', pct: 18, color: '#63BC7D' },
				{ name: '火', pct: 37, color: '#E8705F' },
				{ name: '土', pct: 11, color: '#B98A5E' },
				{ name: '金', pct: 3, color: '#F2C14E' },
				{ name: '水', pct: 31, color: '#5B9BE0' }
			],
			energyTiles: [
				{ icon: '/static/xingzuo/bazi/icon-spark.svg', label: '喜用元素', value: '金 · 水', bg: '#FFF6E4' },
				{ icon: '/static/xingzuo/bazi/icon-color.svg', label: '灵感色', value: '银白 · 雾蓝', bg: '#E4F0FE' },
				{ icon: '/static/xingzuo/bazi/icon-compass.svg', label: '方位', value: '西 · 北', bg: '#EFE9FB' }
			],
			talentRows: [
				{ icon: '/static/xingzuo/bazi/icon-eye.svg', bg: '#EFEAFB', title: '读懂气氛', tag: '潜在能力', text: '讨论冷场时，你常能看出谁有话想说。' },
				{ icon: '/static/xingzuo/bazi/icon-branch.svg', bg: '#E4F4E9', title: '串联线索', tag: '思维方式', text: '你喜欢把零散的想法串成一条清晰的思路。' },
				{ icon: '/static/xingzuo/bazi/icon-flag-orange.svg', bg: '#FDF0E3', title: '策划与统筹', tag: '发展方向', text: '试着牵头一次活动，从定主题到安排分工。' }
			],
			bondCards: [
				{ label: '关系模式', title: '先熟悉，再靠近', text: '你会记住对方的喜好，熟了才会聊自己的事。', bg: '#FBE9E9', labelColor: '#C06060' },
				{ label: '互补特质', title: '坦率，也有耐心', text: '你喜欢有话直说、也肯耐心等你开口的人。', bg: '#EFE9FB', labelColor: '#7C6BC4' }
			],
			bondTip: '想见面时，把「有空再约」换成「周六见？」',
			guide: {
				title: '年末，给一件小事收个尾',
				text: '翻翻待办清单，挑一件只差最后一步的事。发出那封邮件，或把草稿分享给朋友。'
			},
			luckCurrent: '癸酉大运',
			luckStages: [
				{ name: '乙亥', year: '2003年' },
				{ name: '甲戌', year: '2013年' },
				{ name: '癸酉', year: '2023年', current: true },
				{ name: '壬申', year: '2033年' },
				{ name: '辛未', year: '2043年' }
			],
			yearThemes: [
				{ year: '2025 · 乙巳', topic: '尝试新方向' },
				{ year: '2026 · 丙午', topic: '让作品亮相', current: true },
				{ year: '2027 · 丁未', topic: '沉淀经验' }
			],
			godsBars: [
				{ name: '比肩', val: 0, color: '#6E9FE8' },
				{ name: '劫财', val: 16.7, color: '#6E9FE8' },
				{ name: '食神', val: 8.3, color: '#5FB878' },
				{ name: '伤官', val: 8.3, color: '#5FB878' },
				{ name: '正财', val: 16.7, color: '#F08A7A' },
				{ name: '偏财', val: 16.7, color: '#F08A7A' },
				{ name: '正官', val: 8.3, color: '#C08A5A' },
				{ name: '七杀', val: 16.7, color: '#C08A5A' },
				{ name: '正印', val: 8.3, color: '#F2C14E' },
				{ name: '偏印', val: 0, color: '#F2C14E' }
			],
			godGroups: [
				{ name: '协作', tag: '比劫', color: '#6E9FE8', text: '熟悉彼此的长处后，你更愿意分工。' },
				{ name: '表达', tag: '食伤', color: '#5FB878', text: '你擅长用小故事讲清楚复杂的事。' },
				{ name: '统筹', tag: '财星', color: '#F08A7A', text: '你会先盘点时间和人手，再定计划。' },
				{ name: '执行', tag: '官杀', color: '#C08A5A', text: '有了明确的期限，你更容易行动。' },
				{ name: '学习', tag: '印星', color: '#F2C14E', text: '对你来说，边做边学比背下来更管用。' }
			],
			imprintRows: [
				{ icon: '/static/xingzuo/bazi/icon-medal.svg', bg: '#FDF3D9', title: '国印', tag: '年柱', text: '象征守信。你会记得自己许下的承诺。' },
				{ icon: '/static/xingzuo/bazi/icon-flag-purple.svg', bg: '#EFEAFB', title: '将星', tag: '月柱 · 时柱', text: '象征带头的勇气。意见不一时，你会先开口。' },
				{ icon: '/static/xingzuo/bazi/icon-sprout.svg', bg: '#E4F4E9', title: '月德贵人', tag: '日柱', text: '象征体谅。遇到分歧，你愿意先听对方说完。' }
			],
			baziPlaceholder: '壬水日主的我，适合怎样的工作节奏？',
			pillarSecrets: [
				{ pillar: '年柱', gz: '甲戌', bg: '#E2F3E8', title: '成长的底色', tag: '食神', text: '你从小就爱琢磨新点子，也喜欢把学到的东西换个有趣的方式讲给别人听。' },
				{ pillar: '月柱', gz: '丙子', bg: '#FDE9E0', title: '做事的习惯', tag: '偏财', text: '一起做事时，你能看出谁擅长什么，再把各自的想法拼成可行的计划。' },
				{ pillar: '日柱', gz: '壬辰', bg: '#E3EEFB', title: '内心的需要', tag: '日主', text: '计划变了，你也能找到另一条路。独处一会儿，能帮你想清楚下一步。' },
				{ pillar: '时柱', gz: '丙午', bg: '#FDF4D9', title: '未来的期待', tag: '偏财', text: '你希望把经验分享出去。带一次新人，也许就能找到下一件想长期做的事。' }
			],
			baziTopics: [
				{ avatar: '≈', avatarBg: '#DDEBFB', name: '山间月', tag: '同为壬水日主', text: '你们做计划时，也喜欢留一天随心安排吗？', count: 128 },
				{ avatar: '☀\uFE0E', avatarBg: '#FDF3D9', name: '浅夏', tag: '同为丙子月柱', text: '好点子太多了，你会怎么选出最想试的那个？', count: 86 }
			]
		}
	},
	computed: {
		emptyText() {
			return this.hasProfileRecord
				? '档案里出生信息还不完整，无法排盘。补全出生日期、时间和地点后再来看你的星座解读。'
				: '星座页根据你的出生信息生成。先创建一份星盘档案，再回来看属于你的星座解读。'
		},
		profileName() {
			return (this.profile && this.profile.name) ||
				(useUserStore().userInfo && useUserStore().userInfo.nickname) || '未设置'
		},
		/** 日 / 月 / 上升 三栏 */
		triadRow() {
			return [{
				icon: '/static/xingzuo/top_sun.svg',
				label: '太阳',
				value: this.sunSignName || '—'
			}, {
				icon: '/static/xingzuo/top_moon.svg',
				label: '月亮',
				value: this.moonSignName || '—'
			}, {
				icon: '/static/xingzuo/top_shangsheng.svg',
				label: '上升',
				value: (this.ascSign && this.ascSign.name) || '—'
			}]
		},
		/** 半圆仪表盘分段：从左到右按占比升序，最大段居中靠右（贴近设计稿） */
		gaugeSegments() {
			const list = this.elementPercents
			if (!list.length) return []
			const order = list.slice().sort((a, b) => a.pct - b.pct)
			if (order.length >= 2) {
				const tmp = order[order.length - 1]
				order[order.length - 1] = order[order.length - 2]
				order[order.length - 2] = tmp
			}
			const r = 46
			const cx = 60
			const cy = 60
			const GAP = 0
			let angle = 180
			return order.map((item, idx) => {
				const span = item.pct / 100 * 180
				const a0 = angle - GAP
				const a1 = angle - span + GAP
				const arcPath = (radius) => {
					const x0 = cx + radius * Math.cos(a0 * Math.PI / 180)
					const y0 = cy - radius * Math.sin(a0 * Math.PI / 180)
					const x1 = cx + radius * Math.cos(a1 * Math.PI / 180)
					const y1 = cy - radius * Math.sin(a1 * Math.PI / 180)
					return 'M ' + x0.toFixed(2) + ' ' + y0.toFixed(2) +
						' A ' + radius + ' ' + radius + ' 0 0 1 ' + x1.toFixed(2) + ' ' + y1.toFixed(2)
				}
				// 渐变沿弧段弦方向；段首浅、段尾深，颜色归属清晰
				const gx1 = cx + r * Math.cos(a0 * Math.PI / 180)
				const gy1 = cy - r * Math.sin(a0 * Math.PI / 180)
				const gx2 = cx + r * Math.cos(a1 * Math.PI / 180)
				const gy2 = cy - r * Math.sin(a1 * Math.PI / 180)
				const core = ELEMENT_CORES[item.element] || item.color
				angle -= span
				return {
					element: item.element,
					color: item.color,
					tones: [
						hexMix(core, '#ffffff', 0.55),
						hexMix(core, '#ffffff', 0.25),
						core
					],
					d: arcPath(r),
					gx1: gx1.toFixed(2),
					gy1: gy1.toFixed(2),
					gx2: gx2.toFixed(2),
					gy2: gy2.toFixed(2)
				}
			})
		},
		sunSign() {
			return (this.chart && this.chart.sunSign) || null
		},
		moonSign() {
			return (this.chart && this.chart.moonSign) || null
		},
		ascSign() {
			return (this.chart && this.chart.ascSign) || null
		},
		sunGlyph() {
			// 加 U+FE0E 强制文本样式渲染，避免 ♑ 被渲染成彩色 emoji，跨端表现不一致
			return this.sunSign ? this.sunSign.glyph + '\uFE0E' : '☉'
		},
		sunSignName() {
			return this.sunSign ? this.sunSign.name : ''
		},
		moonSignName() {
			return this.moonSign ? this.moonSign.name : ''
		},
		headline() {
			if (this.aiReading && this.aiReading.headline) return this.aiReading.headline
			const chart = this.chart
			if (!chart || !chart.sun || !chart.moon) return '独一无二的你'
			const sunWord = SUN_TONE[chart.sun.element] || '独特'
			const moonWord = MOON_TONE[chart.moon.element] || '温柔'
			return sunWord + moonWord + '派'
		},
		heroSub() {
			if (this.aiReading && this.aiReading.heroSub) return this.aiReading.heroSub
			return (this.chart && this.chart.signatureText) || ''
		},
		elementPercents() {
			const counts = (this.chart && this.chart.elementCounts) || { 火: 0, 土: 0, 风: 0, 水: 0 }
			const total = Object.keys(counts).reduce((sum, key) => sum + counts[key], 0)
			if (!total) return []
			const raw = Object.keys(counts).map(key => ({
				element: key,
				count: counts[key],
				pct: Math.round(counts[key] * 100 / total),
				color: ELEMENT_COLORS[key] || '#ccc'
			}))
			// 四舍五入后把差值补给占比最大的元素，保证合计 100%
			const diff = 100 - raw.reduce((sum, item) => sum + item.pct, 0)
			if (diff && raw.length) {
				const top = raw.reduce((a, b) => (a.pct >= b.pct ? a : b))
				top.pct += diff
			}
			return raw.filter(item => item.pct > 0).sort((a, b) => b.pct - a.pct)
		},
		dominant() {
			return this.elementPercents[0] || { element: '', pct: 0 }
		},
		donutSegments() {
			const C = 2 * Math.PI * 46
			let start = 0
			return this.elementPercents.map(item => {
				const len = item.pct / 100 * C
				const seg = {
					color: item.color,
					dash: Math.max(0, len - 1.5) + ' ' + (C - Math.max(0, len - 1.5)),
					offset: -start
				}
				start += len
				return seg
			})
		},
		/** 性格关键词卡片：六大星体的落座 + 固定短语 */
		keywordCards() {
			const chart = this.chart
			if (!chart) return []
			return KEYWORD_PLANETS.map(key => {
				const placement = chart.placements.find(item => item.key === key)
				if (!placement) return null
				return {
					key,
					icon: PLANET_ICONS[key] || '',
					title: placement.name + '·' + placement.signName,
					phrase: (this.aiReading && this.aiReading[key + 'Keyword']) || PLANET_PHRASES[key] || '',
					bg: PLANET_CELL_BG[key] || '#f6f2ff'
				}
			}).filter(Boolean)
		},
		faces() {
			const ai = this.aiReading || {}
			return [{
				color: '#ff9f43',
				label: '第一印象',
				text: ai.firstImpression || '大家还在犹豫时，你已经说了「我先来」。'
			}, {
				color: '#feca57',
				label: '内心独白',
				text: ai.innerVoice || '答应得很快，其实心里早就想过好几遍。'
			}, {
				color: '#a29bfe',
				label: '隐藏技能',
				text: ai.hiddenSkill || '计划被打乱，你总能找出最要紧的那件事。'
			}, {
				color: '#c8a2e8',
				label: '被爱的小事',
				text: ai.lovedMoment || '随口提过的喜好被记住，你会开心很久。'
			}]
		},
		secretBubbles() {
			const ai = this.aiReading || {}
			const sun = this.sunSign
			const moon = this.moonSign
			const asc = this.ascSign
			const list = []
			if (asc) {
				list.push({
					lead: '刚认识时',
					text: ai.meetingSecret || ('你会先用' + asc.keywords[0] + '的一面打开话题，让大家放松下来。')
				})
			}
			if (moon) {
				list.push({
					lead: '喜欢一个人',
					text: ai.loveSecret || ('你会' + moon.gift + '，把在乎悄悄藏进细节里。')
				})
			}
			if (sun) {
				list.push({
					lead: '需要陪伴时',
					text: ai.comfortSecret || '别硬撑，试着说「今晚可以陪我走走吗？」'
				})
			}
			return list
		},
		todayLabel() {
			const today = todayParts()
			return '今天 ' + today.month + '月' + today.day + '日'
		},
		daily() {
			// 用当前时刻（中午近似）+ 出生地位置算行运月亮
			const chart = this.chart
			const profile = this.profile
			if (!chart || !profile) return null
			try {
				const transit = computeChart(Object.assign({}, profile, {
					birthDate: todayParts().date,
					birthTime: '12:00'
				}))
				if (!transit || !transit.moon) return null
				const houseId = houseIdForLongitude(chart, transit.moon.longitude)
				const house = chart.houses.find(item => item.id === houseId)
				return {
					moon: transit.moon,
					houseId,
					houseName: house ? house.name : ''
				}
			} catch (e) {
				return null
			}
		},
		dailyTitle() {
			if (this.aiReading && this.aiReading.dailyTitle) return this.aiReading.dailyTitle
			const daily = this.daily
			if (!daily) return '月亮今日行程'
			return '月亮在' + daily.moon.signName
		},
		dailyDesc() {
			if (this.aiReading && this.aiReading.dailyDesc) return this.aiReading.dailyDesc
			const daily = this.daily
			if (!daily) return ''
			const weather = MOON_WEATHER[daily.moon.element] || '情绪如常流动'
			const houseText = daily.houseId ? ('月亮正走过你的第' + daily.houseId + '宫（' + daily.houseName + '），')
				: ''
			return weather + '。' + houseText + '把注意力轻轻放在这里就好。'
		},
		dailyTags() {
			if (this.aiReading && Array.isArray(this.aiReading.dailyTags) && this.aiReading.dailyTags.length) {
				return this.aiReading.dailyTags
			}
			const daily = this.daily
			if (!daily) return []
			const tags = ['月亮·' + daily.moon.signShort, daily.moon.element + '象日']
			if (daily.houseName) tags.push(daily.houseName)
			return tags
		},
		/** 幸运色 / 幸运物：优先 AI 按盘面与当日行运生成，未生成时跟随主导四象 */
		lucky() {
			const ele = (this.dominant && this.dominant.element) || '土'
			const fallback = LUCKY_MAP[ele] || LUCKY_MAP['土']
			const ai = this.aiReading
			if (ai && ai.luckyColorName && ai.luckyItem) {
				return {
					colorName: ai.luckyColorName,
					hex: /^#[0-9a-fA-F]{6}$/.test(ai.luckyColorHex || '') ? ai.luckyColorHex : fallback.hex,
					item: ai.luckyItem
				}
			}
			return fallback
		},
		planetRows() {
			const chart = this.chart
			if (!chart) return []
			const ai = this.aiReading || {}
			return PERSONAL_KEYS.map(key => {
				const placement = chart.placements.find(item => item.key === key)
				if (!placement) return null
				const sign = SIGN_BY_KEY[placement.signKey]
				if (!sign) return null
				return {
					key,
					name: placement.name,
					glyph: placement.glyph,
					color: placement.color,
					signName: sign.name,
					themeShort: PLANET_SHORT_THEME[key] || '',
					desc: ai[key + 'Desc'] || ('你自带' + sign.gift + '。')
				}
			}).filter(Boolean)
		},
		houseRows() {
			const chart = this.chart
			if (!chart) return []
			const ai = this.aiReading || {}
			return HOUSE_PLANET_KEYS.map(key => {
				const placement = chart.placements.find(item => item.key === key)
				if (!placement || !placement.houseId) return null
				const house = chart.houses.find(item => item.id === placement.houseId)
				return {
					key,
					glyph: placement.glyph,
					color: placement.color,
					title: placement.name + '落第 ' + placement.houseId + ' 宫',
					theme: HOUSE_SHORT_THEME[placement.houseId] || '',
					desc: ai[key + 'HouseDesc'] || ('生活课题围绕' + (house ? house.field : '这一宫的领域') + '。')
				}
			}).filter(Boolean)
		},
		/** 副标题：从三大主星聊起 */
		aiSub() {
			const sun = this.sunSignName
			const moon = this.moonSignName
			const asc = this.ascSign && this.ascSign.name
			if (sun && moon && asc) return '从' + sun + '、' + moon + '和' + asc + '星座聊起。'
			return '从太阳、月亮和上升星座聊起。'
		},
		/** 输入框引导问题 */
		aiPlaceholder() {
			const moon = this.moonSign
			if (!moon) return '为什么我敢带头，却不好意思求助？'
			return '该怎么把「' + moon.keywords[0] + '」用在对的地方？'
		},
		/** 生辰：当下指引日期（M 月 D 日） */
		baziToday() {
			const today = todayParts()
			return today.month + ' 月 ' + today.day + ' 日'
		},
		/** 生辰：AI 卡副标题（跟随当前档案昵称） */
		baziAiSub() {
			return '结合' + this.profileName + '的四柱和五行，聊聊你在意的事。'
		}
	},
	// 组件内用 mounted 替代页面的 onLoad 加载星盘档案
	mounted() {
		this.loadChart()
	},
	methods: {
		goBack() {
			uni.navigateBack({})
		},
		goChart() {
			uni.navigateTo({ url: '/pages/community/astrology-chart' })
		},
		goArchives() {
			// 有档案进「我的-档案」Tab；没有档案直接新建，关系默认「自己」
			let stored = []
			try {
				stored = uni.getStorageSync('rikalm_astro_profiles_v1') || []
			} catch (e) {}
			if (!Array.isArray(stored)) stored = []
			const hasArchives = stored.some(item => item && item.id && item.birthDate)
			if (hasArchives) {
				uni.navigateTo({ url: '/pages/my/my?tab=archive' })
			} else {
				uni.navigateTo({ url: '/pages/my/archive-add?relation=自己' })
			}
		},
		goCompleteProfile() {
			// 有档案但信息不全 → 编辑资料页；完全没有档案 → 新建档案
			if (this.hasProfileRecord) {
				this.goProfile()
			} else {
				uni.navigateTo({ url: '/pages/my/archive-add?relation=自己' })
			}
		},
		goProfile() {
			uni.navigateTo({ url: '/pages/my/profile' })
		},
		goReading() {
			uni.navigateTo({ url: '/pages/community/astrology-chart?view=reading' })
		},
		toastDevelop() {
			uni.showToast({ title: '话题广场开发中', icon: 'none' })
		},
		async loadChart() {
			const seq = ++this.aiLoadSeq
			let stored = []
			let active = ''
			try {
				stored = await loadAstroProfiles()
				active = uni.getStorageSync(ACTIVE_KEY) || ''
			} catch (e) {}
			if (!Array.isArray(stored)) stored = []
			// 出生时间/地点已是选填：只要求出生日期即可选中档案；与社区档案条共用 active id
			const chosen = stored.find(item => item && String(item.id) === String(active)) ||
				stored.find(item => item && item.birthDate)
			if (!chosen) {
				this.aiReading = null
				this.loadError = ''
				this.hasProfileRecord = false
				this.ready = false
				return
			}
			try {
				uni.setStorageSync(ACTIVE_KEY, chosen.id)
			} catch (e) {}
			this.hasProfileRecord = true
			const safeProfile = JSON.parse(JSON.stringify(chosen))
			// 缺省出生信息按默认值估算排盘，并提示用户补全
			const hints = []
			this.birthTimeEstimated = !safeProfile.birthTime
			if (this.birthTimeEstimated) {
				safeProfile.birthTime = DEFAULT_BIRTH_TIME
				hints.push('出生时间未填写，按中午 ' + DEFAULT_BIRTH_TIME + ' 估算')
			}
			this.birthCityEstimated = !Number.isFinite(Number(safeProfile.lat)) ||
				!Number.isFinite(Number(safeProfile.lng))
			if (this.birthCityEstimated) {
				safeProfile.lat = DEFAULT_CITY.lat
				safeProfile.lng = DEFAULT_CITY.lng
				hints.push('出生地点未填写，按' + DEFAULT_CITY.name + '估算')
			}
			this.birthHint = hints.length ? '出生信息不完整：' + hints.join('；') + '。' : ''
			try {
				this.aiReading = null
				this.profile = safeProfile
				this.chart = computeChart(this.profile)
				this.ready = true
				if (this.constellationAiEnabled && seq === this.aiLoadSeq) {
					this.loadAiReading()
				}
			} catch (e) {
				this.loadError = (e && e.message) || '星盘档案无法计算'
				this.ready = false
			}
		},
		/** 从解读表只读加载已生成的星座内容（不实时调用模型）；没有记录时保留本地盘面兜底文案 */
		async loadAiReading() {
			if (!this.ready || !this.chart || !this.profile || !this.profile.id) return
			// 未登录时直接展示本地盘面文案，避免触发 401 登录跳转
			if (!useUserStore().isLogin) return
			const seq = this.aiLoadSeq
			try {
				const res = await getProfileInterpretation({
					archiveId: this.profile.id,
					type: 'xingzuo'
				})
				if (seq !== this.aiLoadSeq) return
				if (res && res.found && res.content) {
					const mapped = parseConstellationContent(res.content)
					if (mapped) this.aiReading = mapped
				}
			} catch (e) {
				// 查询异常时保留本地盘面文案，页面不出现空白
				console.warn('读取星座解读失败，使用本地盘面文案', e)
			}
		}
	}
}
