// 星盘页面使用的基础占星数据与中文释义。
// 星体、宫位、相位的计算由 vendor/circular-natal-horoscope.esm.js 完成。

export const SIGNS = [
	{
		key: 'aries', name: '白羊座', short: '白羊', glyph: '♈', element: '火', modality: '本位',
		keywords: ['果敢', '炽热', '开创'],
		gift: '想到就做的冲劲，总能先一步点燃局面',
		lesson: '把速度放慢半拍，让热情变成持久的火焰',
		color: '#ff826f', rulerModern: 'mars', rulerClassical: 'mars'
	},
	{
		key: 'taurus', name: '金牛座', short: '金牛', glyph: '♉', element: '土', modality: '固定',
		keywords: ['稳定', '感官', '丰盛'],
		gift: '把日子过好的耐心，以及发现生活之美的眼光',
		lesson: '别让对安全的执念，挡住面对变化的脚步',
		color: '#8bd39b', rulerModern: 'venus', rulerClassical: 'venus'
	},
	{
		key: 'gemini', name: '双子座', short: '双子', glyph: '♊', element: '风', modality: '变动',
		keywords: ['好奇', '机敏', '联结'],
		gift: '轻盈的好奇心，和把信息变成桥梁的本领',
		lesson: '在纷繁的念头里，留下真正值得深挖的那一个',
		color: '#ffe38b', rulerModern: 'mercury', rulerClassical: 'mercury'
	},
	{
		key: 'cancer', name: '巨蟹座', short: '巨蟹', glyph: '♋', element: '水', modality: '本位',
		keywords: ['温柔', '记忆', '守护'],
		gift: '细致的共情力，和记得住别人情绪的温柔',
		lesson: '先照顾好自己，再成为别人的港湾',
		color: '#84ceff', rulerModern: 'moon', rulerClassical: 'moon'
	},
	{
		key: 'leo', name: '狮子座', short: '狮子', glyph: '♌', element: '火', modality: '固定',
		keywords: ['自信', '热烈', '创造'],
		gift: '把平凡时刻变得闪闪发光的表达力',
		lesson: '不用时刻证明自己，也能自信地站在光里',
		color: '#ffb35d', rulerModern: 'sun', rulerClassical: 'sun'
	},
	{
		key: 'virgo', name: '处女座', short: '处女', glyph: '♍', element: '土', modality: '变动',
		keywords: ['清醒', '精进', '服务'],
		gift: '洞察细节、把事情打磨好的能力',
		lesson: '允许生活和关系，有一点不完美的留白',
		color: '#b9d49e', rulerModern: 'mercury', rulerClassical: 'mercury'
	},
	{
		key: 'libra', name: '天秤座', short: '天秤', glyph: '♎', element: '风', modality: '本位',
		keywords: ['优雅', '关系', '平衡'],
		gift: '看见不同立场，并让关系舒展的分寸感',
		lesson: '在照顾所有人的感受时，别丢了自己的答案',
		color: '#f5d6a0', rulerModern: 'venus', rulerClassical: 'venus'
	},
	{
		key: 'scorpio', name: '天蝎座', short: '天蝎', glyph: '♏', element: '水', modality: '固定',
		keywords: ['深情', '洞察', '蜕变'],
		gift: '看穿表象、全情投入的力量',
		lesson: '在爱与掌控之间，学会把脆弱交出来',
		color: '#c995ff', rulerModern: 'pluto', rulerClassical: 'mars'
	},
	{
		key: 'sagittarius', name: '射手座', short: '射手', glyph: '♐', element: '火', modality: '变动',
		keywords: ['自由', '远方', '信念'],
		gift: '把远方变成道路的乐观与行动力',
		lesson: '自由不在不断出发里，而在对选择的坚持里',
		color: '#ff9a73', rulerModern: 'jupiter', rulerClassical: 'jupiter'
	},
	{
		key: 'capricorn', name: '摩羯座', short: '摩羯', glyph: '♑', element: '土', modality: '本位',
		keywords: ['责任', '格局', '时间'],
		gift: '把目标一步步建成高塔的耐力',
		lesson: '别只盯着山顶，也允许自己停下来被爱',
		color: '#a3bfe9', rulerModern: 'saturn', rulerClassical: 'saturn'
	},
	{
		key: 'aquarius', name: '水瓶座', short: '水瓶', glyph: '♒', element: '风', modality: '固定',
		keywords: ['独立', '创新', '理想'],
		gift: '跳出常规、看见未来的清醒',
		lesson: '独特与理性之外，也别怕让人靠近你的心',
		color: '#7adfd5', rulerModern: 'uranus', rulerClassical: 'saturn'
	},
	{
		key: 'pisces', name: '双鱼座', short: '双鱼', glyph: '♓', element: '水', modality: '变动',
		keywords: ['直觉', '浪漫', '共情'],
		gift: '丰富的想象力，以及接住他人情绪的能力',
		lesson: '温柔要有边界，让梦境有落地的地方',
		color: '#91a9ff', rulerModern: 'neptune', rulerClassical: 'jupiter'
	}
]

export const SIGN_BY_KEY = SIGNS.reduce((map, sign) => {
	map[sign.key] = sign
	return map
}, {})

// 星盘与参数面板中展示的星体、虚点和轴点。
export const ASTRO_OBJECTS = [
	{
		key: 'sun', name: '太阳', glyph: '☉', kind: 'planet', color: '#ffd081', group: '核心三巨头',
		theme: '核心意志、人生方向与发光的方式'
	},
	{
		key: 'moon', name: '月亮', glyph: '☽', kind: 'planet', color: '#a6c4ff', group: '核心三巨头',
		theme: '情绪需求、安全感与隐秘的内心'
	},
	{
		key: 'mercury', name: '水星', glyph: '☿', kind: 'planet', color: '#83d7e8', group: '个人行星',
		theme: '思考、沟通、学习与表达'
	},
	{
		key: 'venus', name: '金星', glyph: '♀', kind: 'planet', color: '#ff9abb', group: '个人行星',
		theme: '爱、审美、吸引力与关系里的甜'
	},
	{
		key: 'mars', name: '火星', glyph: '♂', kind: 'planet', color: '#ff7b72', group: '个人行星',
		theme: '行动力、欲望、勇气与边界'
	},
	{
		key: 'jupiter', name: '木星', glyph: '♃', kind: 'planet', color: '#f2c16d', group: '社会行星',
		theme: '扩张、幸运、信念与丰盛'
	},
	{
		key: 'saturn', name: '土星', glyph: '♄', kind: 'planet', color: '#b7a4e5', group: '社会行星',
		theme: '责任、时间、边界与人生功课'
	},
	{
		key: 'uranus', name: '天王星', glyph: '♅', kind: 'planet', color: '#72ddd6', group: '世代行星',
		theme: '变化、自由、突破与独特性'
	},
	{
		key: 'neptune', name: '海王星', glyph: '♆', kind: 'planet', color: '#83a4ff', group: '世代行星',
		theme: '梦想、直觉、共情与超越'
	},
	{
		key: 'pluto', name: '冥王星', glyph: '♇', kind: 'planet', color: '#dc8ec7', group: '世代行星',
		theme: '深度、蜕变、掌控与重生'
	},
	{
		key: 'chiron', name: '凯龙星', glyph: '⚷', kind: 'asteroid', color: '#d6b8ff', group: '小行星',
		theme: '疗愈、创伤、智慧与重新整合'
	},
	{
		key: 'northnode', name: '北交点', glyph: '☊', kind: 'point', color: '#a8b9e8', group: '虚点',
		theme: '今生要练习和走向的成长方向'
	},
	{
		key: 'lilith', name: '莉莉丝', glyph: '⚸', kind: 'point', color: '#b89aff', group: '虚点',
		theme: '不被驯服的本能、魅力与真实欲望'
	},
	{
		key: 'southnode', name: '南交点', glyph: '☋', kind: 'point', color: '#8f9fce', group: '虚点',
		theme: '已经熟悉、需要放下的旧有习惯'
	},
	{
		key: 'ascendant', name: '上升', glyph: 'ASC', kind: 'angle', color: '#f1d39a', group: '轴点',
		theme: '外在气质、第一印象与人生开场'
	},
	{
		key: 'midheaven', name: '天顶', glyph: 'MC', kind: 'angle', color: '#f1d39a', group: '轴点',
		theme: '事业方向、社会形象与愿意承担的责任'
	}
]

export const OBJECT_BY_KEY = ASTRO_OBJECTS.reduce((map, item) => {
	map[item.key] = item
	return map
}, {})

export const MODERN_BODY_KEYS = [
	'sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'
]
export const CLASSICAL_BODY_KEYS = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn']
export const MODERN_POINT_KEYS = ['northnode', 'lilith']
export const ANGLE_KEYS = ['ascendant', 'midheaven']
export const CORE_BODY_KEYS = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn']
export const EXTRA_BODY_KEYS = ['uranus', 'neptune', 'pluto']
export const PRIMARY_POINT_KEYS = ['ascendant', 'midheaven', 'northnode', 'lilith']
export const EXTRA_POINT_KEYS = ['southnode']
export const ASTEROID_KEYS = ['chiron']

// 现代盘与古典盘共用的主要相位。orb 为最大容许度。
export const ASPECTS = [
	{
		key: 'conjunction', name: '合相', short: '合', angle: 0, orb: 6, color: '#f2d98f', defaultEnabled: true,
		meaning: '两股能量几乎重叠，会互相放大，也容易分不清彼此。',
		practice: '把两种天赋揉合成一种鲜明的个人风格'
	},
	{
		key: 'sextile', name: '六合', short: '六合', angle: 60, orb: 3, color: '#77d7c8', defaultEnabled: true,
		meaning: '这是一条轻盈的合作通道，机会常在主动伸手时出现。',
		practice: '主动伸出手，把天赋变成真实的机会'
	},
	{
		key: 'square', name: '刑相', short: '刑', angle: 90, orb: 5, color: '#ff7b88', defaultEnabled: true,
		meaning: '它带来摩擦与拉扯，却也是推动你成长最有力的张力。',
		practice: '把摩擦化成向前的动力，而不是内耗'
	},
	{
		key: 'trine', name: '拱相', short: '拱', angle: 120, orb: 5, color: '#7cd8ff', defaultEnabled: true,
		meaning: '能量顺畅流动，是你容易不费力就表现出来的天赋。',
		practice: '信任自己的天赋，并把它持续分享出去'
	},
	{
		key: 'opposition', name: '冲相', short: '冲', angle: 180, orb: 5, color: '#d291ff', defaultEnabled: true,
		meaning: '你把一部分自己交给关系里的另一端，在对照中寻找平衡。',
		practice: '在两端之间，找到真正属于自己的平衡点'
	},
	{
		key: 'semisextile', name: '半六合', short: '半合', angle: 30, orb: 1.5, color: '#a6c4da',
		defaultEnabled: false,
		meaning: '相邻能量之间的一种柔和过渡，让你在两个领域之间搭起小桥。',
		practice: '在看似不相关的两件事之间，找到可以互相借力的连接'
	},
	{
		key: 'semisquare', name: '半刑', short: '半刑', angle: 45, orb: 1.5, color: '#e7a17d',
		defaultEnabled: false,
		meaning: '它是不易察觉的微小摩擦，提醒你在细节处调整方向。',
		practice: '及时察觉细小的不舒服，并把它们调整成行动'
	},
	{
		key: 'sesquiquadrate', name: '补刑', short: '补刑', angle: 135, orb: 1.5, color: '#e7ad9d',
		defaultEnabled: false,
		meaning: '这是一种需要反复调整的张力，常通过外界事件提醒你改变节奏。',
		practice: '不要急着对抗阻力，先看看它要你改变哪种旧习惯'
	},
	{
		key: 'quincunx', name: '梅花相', short: '梅花', angle: 150, orb: 1.5, color: '#b6c6e9',
		defaultEnabled: false,
		meaning: '两种能量难以直接对话，需要更成熟的整合与调整。',
		practice: '把「不一样」看作补全，而不是必须纠正的错误'
	}
]

export const ASPECT_BY_KEY = ASPECTS.reduce((map, aspect) => {
	map[aspect.key] = aspect
	return map
}, {})

export const HOUSES = [
	{
		id: 1, name: '命宫', field: '自我、外貌与人生开场',
		reading: '第1宫是你与世界的开场。你如何介绍自己、如何让人记住你，都会成为这一生反复练习的课题。先在「我是谁」里站稳，再去回应世界。'
	},
	{
		id: 2, name: '财帛宫', field: '金钱、价值与安全感',
		reading: '第2宫是你与金钱、价值和安全感的关系。你靠什么谋生、愿意为什么付费、如何对待自己的身体感官，都在这里写下答案。'
	},
	{
		id: 3, name: '兄弟宫', field: '表达、学习与日常往来',
		reading: '第3宫关乎表达、学习与日常往来。你的好奇心往哪里去、如何把想法说清楚，以及与身边人的相处，都在塑造你的世界。'
	},
	{
		id: 4, name: '田宅宫', field: '家庭、根与内在归处',
		reading: '第4宫是家族、根与内心的归处。你如何理解「家」、从哪里获得安全感，又如何建立属于自己的内在底座，都在这扇门后。'
	},
	{
		id: 5, name: '恋爱宫', field: '创造、恋爱与自我表达',
		reading: '第5宫是创造、恋爱与自我表达。什么样的热爱让你忘记时间、你会如何表达浪漫，以及能否允许自己发光，都在这里被点亮。'
	},
	{
		id: 6, name: '工作宫', field: '工作、日常与身体照顾',
		reading: '第6宫落在工作、日常与身体照顾。你的工作方式、生活习惯与对细节的要求，决定了能量是否能被稳稳地接住。'
	},
	{
		id: 7, name: '夫妻宫', field: '亲密关系、合伙与承诺',
		reading: '第7宫是你与「另一个自己」的相遇。亲密关系、合伙与承诺像镜子一样，让你在关系里看见自己的渴望与边界。'
	},
	{
		id: 8, name: '疾厄宫', field: '深度连结、共有资源与蜕变',
		reading: '第8宫关乎深度连结、共有资源与蜕变。你如何面对失去与重生、如何交出信任，也是内在力量真正长出来的地方。'
	},
	{
		id: 9, name: '迁移宫', field: '远方、信念与世界观',
		reading: '第9宫是你向远方与更高意义出发的地方。旅行、求学、信念与世界观，会不断拓宽你原本以为的边界。'
	},
	{
		id: 10, name: '官禄宫', field: '事业、公众形象与责任',
		reading: '第10宫是你被世界看见的舞台。事业方向、社会角色与愿意承担的责任，会一点点构成你留给世界的轮廓。'
	},
	{
		id: 11, name: '福德宫', field: '朋友、社群与未来愿景',
		reading: '第11宫关乎朋友、社群与未来愿景。你想和怎样的人并肩、希望为世界留下怎样的影响，都能在这里找到同路人。'
	},
	{
		id: 12, name: '玄秘宫', field: '潜意识、疗愈与内在世界',
		reading: '第12宫是潜意识、梦与内在的退潮。独处、疗愈和倾听直觉的练习，会帮助你把看不见的力量重新带回生活。'
	}
]

export const HOUSE_BY_ID = HOUSES.reduce((map, house) => {
	map[house.id] = house
	return map
}, {})

export const ELEMENT_TONE = {
	火: ['热烈', '果敢', '明亮'],
	土: ['笃定', '沉稳', '坚韧'],
	风: ['轻盈', '自由', '清醒'],
	水: ['深情', '柔软', '细腻']
}

// 出生地点：常用城市的市中心坐标（东经/北纬为正）。
// 找不到城市时，页面允许直接输入经度和纬度。
export const CITIES = [
	{ name: '北京', lat: 39.9042, lng: 116.4074 },
	{ name: '上海', lat: 31.2304, lng: 121.4737 },
	{ name: '广州', lat: 23.1291, lng: 113.2644 },
	{ name: '深圳', lat: 22.5431, lng: 114.0579 },
	{ name: '成都', lat: 30.5728, lng: 104.0668 },
	{ name: '杭州', lat: 30.2741, lng: 120.1551 },
	{ name: '重庆', lat: 29.5630, lng: 106.5516 },
	{ name: '武汉', lat: 30.5928, lng: 114.3055 },
	{ name: '西安', lat: 34.3416, lng: 108.9398 },
	{ name: '南京', lat: 32.0603, lng: 118.7969 },
	{ name: '天津', lat: 39.3434, lng: 117.3616 },
	{ name: '苏州', lat: 31.2990, lng: 120.5853 },
	{ name: '郑州', lat: 34.7466, lng: 113.6254 },
	{ name: '长沙', lat: 28.2282, lng: 112.9388 },
	{ name: '沈阳', lat: 41.8057, lng: 123.4315 },
	{ name: '青岛', lat: 36.0671, lng: 120.3826 },
	{ name: '昆明', lat: 25.0389, lng: 102.7183 },
	{ name: '厦门', lat: 24.4798, lng: 118.0894 },
	{ name: '福州', lat: 26.0745, lng: 119.2965 },
	{ name: '合肥', lat: 31.8206, lng: 117.2272 },
	{ name: '石家庄', lat: 38.0428, lng: 114.5149 },
	{ name: '哈尔滨', lat: 45.8038, lng: 126.5349 },
	{ name: '长春', lat: 43.8171, lng: 125.3235 },
	{ name: '南宁', lat: 22.8170, lng: 108.3665 },
	{ name: '贵阳', lat: 26.6470, lng: 106.6302 },
	{ name: '太原', lat: 37.8706, lng: 112.5489 },
	{ name: '济南', lat: 36.6512, lng: 117.1201 },
	{ name: '南昌', lat: 28.6820, lng: 115.8579 },
	{ name: '兰州', lat: 36.0611, lng: 103.8343 },
	{ name: '海口', lat: 20.0440, lng: 110.1983 },
	{ name: '乌鲁木齐', lat: 43.8256, lng: 87.6168 },
	{ name: '呼和浩特', lat: 40.8426, lng: 111.7492 },
	{ name: '银川', lat: 38.4872, lng: 106.2309 },
	{ name: '西宁', lat: 36.6171, lng: 101.7782 },
	{ name: '拉萨', lat: 29.6500, lng: 91.1000 },
	{ name: '香港', lat: 22.3193, lng: 114.1694 },
	{ name: '澳门', lat: 22.1987, lng: 113.5439 },
	{ name: '台北', lat: 25.0330, lng: 121.5654 },
	{ name: '无锡', lat: 31.4912, lng: 120.3119 },
	{ name: '宁波', lat: 29.8683, lng: 121.5440 },
	{ name: '温州', lat: 27.9939, lng: 120.6994 },
	{ name: '金华', lat: 29.0792, lng: 119.6474 },
	{ name: '泉州', lat: 24.8741, lng: 118.6757 },
	{ name: '烟台', lat: 37.4638, lng: 121.4479 },
	{ name: '潍坊', lat: 36.7069, lng: 119.1618 },
	{ name: '洛阳', lat: 34.6197, lng: 112.4540 },
	{ name: '南阳', lat: 32.9905, lng: 112.5286 },
	{ name: '绵阳', lat: 31.4675, lng: 104.6796 },
	{ name: '大理', lat: 25.6065, lng: 100.2676 },
	{ name: '三亚', lat: 18.2528, lng: 109.5119 },
	{ name: '珠海', lat: 22.2707, lng: 113.5767 },
	{ name: '佛山', lat: 23.0218, lng: 113.1219 },
	{ name: '东莞', lat: 23.0207, lng: 113.7518 },
	{ name: '中山', lat: 22.5176, lng: 113.3926 },
	{ name: '汕头', lat: 23.3541, lng: 116.6819 },
	{ name: '桂林', lat: 25.2736, lng: 110.2900 },
	{ name: '遵义', lat: 27.7257, lng: 106.9274 },
	{ name: '徐州', lat: 34.2044, lng: 117.2858 },
	{ name: '常州', lat: 31.8112, lng: 119.9741 },
	{ name: '南通', lat: 31.9802, lng: 120.8943 },
	{ name: '扬州', lat: 32.3942, lng: 119.4129 },
	{ name: '保定', lat: 38.8740, lng: 115.4646 },
	{ name: '唐山', lat: 39.6305, lng: 118.1802 },
	{ name: '秦皇岛', lat: 39.9354, lng: 119.6005 },
	{ name: '包头', lat: 40.6574, lng: 109.8403 },
	{ name: '吉林', lat: 43.8378, lng: 126.5496 },
	{ name: '大庆', lat: 46.5893, lng: 125.1038 },
	{ name: '鞍山', lat: 41.1085, lng: 122.9946 },
	{ name: '淄博', lat: 36.8135, lng: 118.0550 },
	{ name: '济宁', lat: 35.4149, lng: 116.5871 },
	{ name: '临沂', lat: 35.1047, lng: 118.3564 },
	{ name: '德州', lat: 37.4355, lng: 116.3593 },
	{ name: '聊城', lat: 36.4567, lng: 115.9853 },
	{ name: '滨州', lat: 37.3810, lng: 117.9708 },
	{ name: '菏泽', lat: 35.2338, lng: 115.4807 },
	{ name: '开封', lat: 34.7972, lng: 114.3076 },
	{ name: '新乡', lat: 35.3030, lng: 113.9268 },
	{ name: '许昌', lat: 34.0355, lng: 113.8525 },
	{ name: '宜昌', lat: 30.6919, lng: 111.2865 },
	{ name: '襄阳', lat: 32.0090, lng: 112.1224 },
	{ name: '荆州', lat: 30.3352, lng: 112.2414 },
	{ name: '岳阳', lat: 29.3571, lng: 113.1295 },
	{ name: '衡阳', lat: 26.8938, lng: 112.5720 },
	{ name: '赣州', lat: 25.8311, lng: 114.9350 },
	{ name: '九江', lat: 29.7051, lng: 116.0019 },
	{ name: '漳州', lat: 24.5130, lng: 117.6471 },
	{ name: '莆田', lat: 25.4541, lng: 119.0078 },
	{ name: '龙岩', lat: 25.0751, lng: 117.0173 },
	{ name: '柳州', lat: 24.3264, lng: 109.4281 },
	{ name: '北海', lat: 21.4813, lng: 109.1202 },
	{ name: '德阳', lat: 31.1270, lng: 104.3979 },
	{ name: '乐山', lat: 29.5521, lng: 103.7656 },
	{ name: '宜宾', lat: 28.7518, lng: 104.6430 },
	{ name: '泸州', lat: 28.8718, lng: 105.4423 },
	{ name: '南充', lat: 30.8378, lng: 106.1107 },
	{ name: '达州', lat: 31.2096, lng: 107.4680 },
	{ name: '嘉兴', lat: 30.7461, lng: 120.7555 },
	{ name: '湖州', lat: 30.8931, lng: 120.0880 },
	{ name: '绍兴', lat: 30.0022, lng: 120.5810 },
	{ name: '舟山', lat: 29.9853, lng: 122.2072 },
	{ name: '台州', lat: 28.6564, lng: 121.4208 },
	{ name: '丽水', lat: 28.4679, lng: 119.9229 },
	{ name: '衢州', lat: 28.9359, lng: 118.8742 },
	{ name: '芜湖', lat: 31.3525, lng: 118.4331 },
	{ name: '蚌埠', lat: 32.9163, lng: 117.3897 },
	{ name: '安庆', lat: 30.5429, lng: 117.0635 },
	{ name: '阜阳', lat: 32.8900, lng: 115.8141 },
	{ name: '黄山', lat: 29.7147, lng: 118.3376 },
	{ name: '马鞍山', lat: 31.6705, lng: 118.5068 },
	{ name: '齐齐哈尔', lat: 47.3543, lng: 123.9182 },
	{ name: '牡丹江', lat: 44.5514, lng: 129.6329 },
	{ name: '佳木斯', lat: 46.7997, lng: 130.3189 },
	{ name: '常德', lat: 29.0316, lng: 111.6984 },
	{ name: '株洲', lat: 27.8274, lng: 113.1339 },
	{ name: '湘潭', lat: 27.8297, lng: 112.9441 },
	{ name: '邵阳', lat: 27.2389, lng: 111.4679 },
	{ name: '郴州', lat: 25.7705, lng: 113.0149 },
	{ name: '曲靖', lat: 25.4900, lng: 103.7962 },
	{ name: '丽江', lat: 26.8550, lng: 100.2278 },
	{ name: '西双版纳', lat: 22.0075, lng: 100.7971 },
	{ name: '毕节', lat: 27.2985, lng: 105.2850 },
	{ name: '凯里', lat: 26.5667, lng: 107.9811 }
]

export const CUSTOM_CITY = '其他地点（手动坐标）'

export const DEMO_PROFILE = {
	id: 'demo',
	name: '星盘示例',
	gender: 'female',
	birthDate: '1995-06-15',
	birthTime: '08:30',
	city: '成都',
	lat: 30.5728,
	lng: 104.0668
}
