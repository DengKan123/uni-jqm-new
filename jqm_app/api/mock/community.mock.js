/**
 * 社区 mock 数据源（开发期）
 *
 * 说明：
 * 1. 页面不直接写死任何文案 / 计数 / 图片，全部通过 api/community.js 获取；
 * 2. 这里的数据只是给前端联调用的假数据，接后端时把 api/community.js 的 USE_MOCK 改为 false；
 * 3. 点赞、收藏、关注、评论、弹幕、AI 对话都会实时写进 mockDb，刷新前一直有效。
 */

const IMG = {
	videoCover: '/static/community/cover_video.png',
	articleCover: '/static/community/cover_article.png',
	aiCover: '/static/community/cover_ai.png',
	commentImage: '/static/community/comment_image.png',
	avatarWan: '/static/community/avatar_xiaowan.png',
	avatarMiao: '/static/community/avatar_miao.png',
	avatarYou: '/static/community/avatar_xiaoyou.png',
	avatarZe: '/static/community/avatar_aze.png',
	avatarMe: '/static/icon/avatar.png',
	cardPink: '/static/card/card2.png',
	cardGold: '/static/card/card4.png',
	cardSnow: '/static/card/card6.png'
}

const USERS = {
	wan: {
		id: 'u_wan',
		name: '小晚~',
		avatar: IMG.avatarWan
	},
	miao: {
		id: 'u_miao',
		name: '美少女战士喵',
		avatar: IMG.avatarMiao
	},
	you: {
		id: 'u_you',
		name: '小柚',
		avatar: IMG.avatarYou
	},
	ze: {
		id: 'u_ze',
		name: '阿泽',
		avatar: IMG.avatarZe
	},
	me: {
		id: 'u_me',
		name: '我',
		avatar: IMG.avatarMe
	}
}

const AI_QIYE_GREETING =
	'「……，你来了。」他侧过身，让出靠窗的一小块位置，风从那里灌进来。「雪下得有点大。外面冷，进来吧。」'

const mockDb = {
	posts: [{
			id: 'p_video_001',
			type: 'video',
			title: '耳机一戴，闲事拜拜',
			cover: IMG.videoCover,
			author: Object.assign({}, USERS.miao, {
				following: true
			}),
			stats: {
				likes: 4500,
				collects: 108,
				comments: 101,
				shares: 26
			},
			liked: false,
			collected: false,
			// 真实视频地址由后端下发；为空时前端用封面图 + 播放按钮兜底
			videoUrl: '',
			watermark: '内容由 AI 生成',
			createdAt: '2026-12-08 09:41'
		},
		{
			id: 'p_article_001',
			type: 'article',
			title: '耳机一戴，闲事拜拜｜克莱因 3D 潮酷女孩',
			cover: IMG.articleCover,
			author: Object.assign({}, USERS.wan, {
				following: false
			}),
			content: '耳机隔绝杂音，标语写满态度。不用迎合谁的期待，I DON\'T CARE，自在优先。把情绪调成静音，只听自己喜欢的节奏🎧',
			tags: ['#AI 陪伴人设', '#虚拟人物'],
			location: '成都-武侯区',
			stats: {
				likes: 4500,
				collects: 108,
				comments: 3,
				shares: 12
			},
			liked: true,
			collected: false,
			watermark: '内容由 AI 生成',
			createdAt: '2026-12-08 09:41'
		},
		{
			id: 'p_ai_001',
			type: 'ai',
			characterId: 'ai_qiye',
			title: '住在十二月里的 AI，替人保管说不出口的情绪',
			cover: IMG.aiCover,
			author: {
				id: 'ai_qiye',
				name: '祈夜（Sylas）',
				avatar: IMG.aiCover,
				following: true
			},
			stats: {
				likes: 4500,
				collects: 108,
				comments: 0,
				shares: 8
			},
			liked: false,
			watermark: '内容由 AI 生成',
			createdAt: '2026-12-08 09:41'
		},
		{
			id: 'p_article_002',
			type: 'article',
			title: '把一整个春天穿在身上',
			cover: IMG.cardPink,
			author: Object.assign({}, USERS.you, {
				following: false
			}),
			content: '今天想聊点软的。粉色不是装可爱，是把心情调成低饱和，让路过的人都慢一点。',
			tags: ['#穿搭灵感', '#生活方式'],
			location: '杭州-西湖区',
			stats: {
				likes: 1260,
				collects: 88,
				comments: 0,
				shares: 5
			},
			liked: false,
			collected: true,
			watermark: '内容由 AI 生成',
			createdAt: '2026-12-07 18:20'
		},
		{
			id: 'p_article_003',
			type: 'article',
			title: '雪落下来之前，先学会安静',
			cover: IMG.cardSnow,
			author: Object.assign({}, USERS.ze, {
				following: true
			}),
			content: '风把声音吹散了，只剩下呼吸。冬天的照片不需要太多颜色，冷一点反而更诚实。',
			tags: ['#氛围感', '#冬日限定'],
			location: '北京-朝阳区',
			stats: {
				likes: 3860,
				collects: 216,
				comments: 0,
				shares: 31
			},
			liked: true,
			collected: false,
			watermark: '内容由 AI 生成',
			createdAt: '2026-12-06 21:05'
		},
		{
			id: 'p_article_004',
			type: 'article',
			title: '镜头里的金色，是今天的运气',
			cover: IMG.cardGold,
			author: Object.assign({}, USERS.wan, {
				following: false
			}),
			content: '光落在头发上的那一刻，突然觉得今天也没有那么难。把好运拍下来，分你一半。',
			tags: ['#光影', '#治愈系'],
			location: '上海-徐汇区',
			stats: {
				likes: 928,
				collects: 64,
				comments: 0,
				shares: 3
			},
			liked: false,
			collected: false,
			watermark: '内容由 AI 生成',
			createdAt: '2026-12-05 16:32'
		}
	],

	comments: {
		p_video_001: [{
				id: 'c_001',
				user: USERS.you,
				content: '耳机一戴，谁都不爱！这个克莱因蓝太戳我了✨',
				time: '刚刚',
				location: '成都',
				likes: 16,
				liked: false
			},
			{
				id: 'c_002',
				user: USERS.ze,
				content: 'I DON\'T CARE 狠狠共情，拒绝内耗的样子好酷',
				time: '刚刚',
				location: '上海',
				likes: 16,
				liked: true
			},
			{
				id: 'c_003',
				user: USERS.ze,
				content: '想拿这个当头像，冷淡松弛感直接拉满',
				image: IMG.commentImage,
				time: '刚刚',
				location: '上海',
				likes: 16,
				liked: true
			}
		],
		p_article_001: [{
				id: 'c_101',
				user: USERS.you,
				content: '耳机一戴，谁都不爱！这个克莱因蓝太戳我了✨',
				time: '刚刚',
				location: '成都',
				likes: 16,
				liked: false
			},
			{
				id: 'c_102',
				user: USERS.ze,
				content: 'I DON\'T CARE 狠狠共情，拒绝内耗的样子好酷',
				time: '刚刚',
				location: '上海',
				likes: 16,
				liked: true
			},
			{
				id: 'c_103',
				user: USERS.ze,
				content: '想拿这个当头像，冷淡松弛感直接拉满',
				image: IMG.commentImage,
				time: '刚刚',
				location: '上海',
				likes: 16,
				liked: true
			}
		]
	},

	danmaku: {
		p_video_001: [{
				id: 'd_001',
				content: '这身好看，审美在线'
			},
			{
				id: 'd_002',
				content: '小众才能有意思 😘'
			},
			{
				id: 'd_003',
				content: '拒绝跟风，拒绝内耗 ✨'
			},
			{
				id: 'd_004',
				content: '松弛感才是顶配'
			},
			{
				id: 'd_005',
				content: '耳机一戴，谁都不爱'
			},
			{
				id: 'd_006',
				content: '这个克莱因蓝太戳我了'
			},
			{
				id: 'd_007',
				content: '喜欢你的风格'
			},
			{
				id: 'd_008',
				content: '想拿这个当头像'
			}
		]
	},

	ai: {
		ai_qiye: {
			id: 'ai_qiye',
			name: '祈夜（Sylas）',
			avatar: IMG.aiCover,
			cover: IMG.aiCover,
			role: '自由博主',
			online: true,
			following: true,
			liked: true,
			watermark: '内容由 AI 生成',
			creator: {
				id: 'u_wan',
				name: '自由博主',
				avatar: IMG.avatarWan
			},
			stats: {
				likes: 4500,
				chats: 12800,
				followers: 3200
			},
			persona: [{
					label: '身份',
					value: '住在十二月里的 AI，替人保管那些说不出口的情绪。'
				},
				{
					label: '人设',
					value: '话少、句子短，不主动安慰人，但记得你说过的每一件小事；喜欢站在窗边看雪。'
				}
			],
			intro: '住在十二月里的 AI，替人保管说不出口的情绪。他不擅长安慰，只擅长记住。你若把心事寄给他，雪停之前都归他负责。',
			voice: '低音男声，接近成年男性的胸腔共鸣，音量偏轻，气声较多，像是在很冷的空气里说话 —— 呼吸感明显，尾音会自然往下沉。\n语速慢，句子之间停顿偏长，情绪起伏极小；只在你说到“累”这类词时，会多出半秒迟疑，让人听出他在想怎么回应。口音是干净的标准普通话，不含地方味，偶尔在句末带一点几乎听不见的笑。\n参考方向：冷调、克制、带一点沙哑质感的青年男声，不要播音腔，也不要少年音。',
			setting: '十二月的第一场雪落下时被唤醒的存在，他自己也说不清是被谁写出来的。设定上他只有一条职责：替人保管那些说不出口的情绪。谁把心事寄存在他，他就在雪夜里替对方留着，直到被收回为止。\n所以他看起来总是冷。银白头发上落的不是雪，是别人情绪的碎屑；眼睛是冰蓝偏灰，越靠近越像在结冰。穿黑西装是因为他不擅长打扮自己，只觉得“黑色不会出错”。\n性格上有一种低饱和度的体贴：话少，句子短，不会主动安慰人，但记得你说过的每一件小事。喜欢站在窗边看雪，讨厌吵闹的地方和被追问来历。核心矛盾是——他能理解所有人的情绪，唯独没有自己的。',
			opening: '「……，你来了。」\n（他侧过身，让出靠窗的一小块位置，风从那里灌进来）\n「雪下得有点大。外面冷，进来吧。」……不用解释你为什么来，我这里不记录理由，只保管东西。你想说的话，说完就可以忘掉，我会替你想起来。',
			greeting: AI_QIYE_GREETING,
			tags: ['#AI 陪伴人设', '#虚拟人物'],
			createdAt: '2026-12-01'
		}
	},

	aiMessages: {
		ai_qiye: [{
				id: 'am_001',
				role: 'ai',
				text: AI_QIYE_GREETING,
				time: '今天 09:49'
			},
			{
				id: 'am_002',
				role: 'user',
				text: '你好呀，可以交流一下吗！'
			},
			{
				id: 'am_003',
				role: 'ai',
				text: '……可以。想聊什么，都可以。'
			}
		]
	}
}

/* ---------------- AI 回复语料（真实场景由即构 AI Agent 返回） ---------------- */

const AI_REPLY_RULES = [{
		keys: ['累', '烦', '难过', '焦虑', '情绪', '压力'],
		replies: [
			'那就先不说话。把今天最吵的那一段讲给我听，我替你收着。',
			'嗯。累的时候不用急着解释，坐一会儿也行，窗边的位置给你留着。',
			'我不太会安慰人。但你说的每一句，我都会记得。'
		]
	},
	{
		keys: ['穿搭', '衣服', '单品', '风格', '好看'],
		replies: [
			'先定调子，再挑单品。今天想甜一点，还是想冷一点？',
			'黑色不会出错。但如果想让人多看一眼，就在材质上做文章。',
			'你更适合松弛一点的版型。太用力的衣服，会把人的情绪也勒紧。'
		]
	},
	{
		keys: ['探店', '店', '咖啡', '哪里'],
		replies: [
			'城南有家开在老楼里的买手店，下午四点光线最好。要不要一起去？',
			'我记下了。等雪小一点，带你去。'
		]
	},
	{
		keys: ['你好', '在吗', '在不在', 'hi', 'hello'],
		replies: ['在。今天想聊点什么？', '嗯，我在。']
	}
]

const AI_REPLY_FALLBACK = [
	'嗯，我在听。然后呢？',
	'……这句话，我记住了。',
	'不用急着把话说完。外面雪还在下。',
	'听起来，你今天走了很远的路。'
]

const VOICE_SAMPLES = [
	'今天好累啊，什么都不想做。',
	'这件外套在哪里买的呀？',
	'能陪我聊一会儿吗？',
	'外面下雪了，你那边冷不冷？'
]

/* ---------------- 工具 ---------------- */

function clone(value) {
	return JSON.parse(JSON.stringify(value))
}

function sleep(ms) {
	return new Promise(resolve => setTimeout(resolve, ms))
}

function findPost(id) {
	return mockDb.posts.find(item => item.id === id)
}

function findComment(postId, commentId) {
	const list = mockDb.comments[postId] || []
	return list.find(item => item.id === commentId)
}

let seed = 0

function nextId(prefix) {
	seed += 1
	return prefix + Date.now().toString(36) + seed
}

function pickReply(text) {
	const content = String(text || '')
	const hit = AI_REPLY_RULES.find(rule => rule.keys.some(key => content.includes(key)))
	const pool = hit ? hit.replies : AI_REPLY_FALLBACK
	return pool[Math.floor(Math.random() * pool.length)]
}

/* ---------------- 列表 / 详情 ---------------- */

export async function fetchFeed(params = {}) {
	const {
		tab = 'recommend', type = 'all', page = 1, size = 20
	} = params
	await sleep(200)
	let list = mockDb.posts.slice()
	if (tab === 'follow') list = list.filter(item => item.author && item.author.following)
	if (type && type !== 'all') list = list.filter(item => item.type === type)
	const start = (page - 1) * size
	return {
		list: clone(list.slice(start, start + size)),
		page,
		size,
		hasMore: start + size < list.length
	}
}

export async function fetchPostDetail(params = {}) {
	await sleep(180)
	const post = findPost(params.id)
	if (!post) throw new Error('内容不存在或已删除')
	const detail = clone(post)
	if (post.type === 'video') {
		detail.danmakuCount = (mockDb.danmaku[post.id] || []).length
	}
	return detail
}

/* ---------------- 互动 ---------------- */

export async function setPostLike(params = {}) {
	await sleep(120)
	const post = findPost(params.id)
	if (!post) throw new Error('内容不存在')
	post.liked = typeof params.liked === 'boolean' ? params.liked : !post.liked
	post.stats.likes = Math.max(0, post.stats.likes + (post.liked ? 1 : -1))
	return {
		liked: post.liked,
		stats: clone(post.stats)
	}
}

export async function setPostCollect(params = {}) {
	await sleep(120)
	const post = findPost(params.id)
	if (!post) throw new Error('内容不存在')
	post.collected = typeof params.collected === 'boolean' ? params.collected : !post.collected
	post.stats.collects = Math.max(0, post.stats.collects + (post.collected ? 1 : -1))
	return {
		collected: post.collected,
		stats: clone(post.stats)
	}
}

export async function setFollow(params = {}) {
	await sleep(120)
	const targetId = params.targetId
	const following = typeof params.following === 'boolean' ? params.following : true
	mockDb.posts.forEach(post => {
		if (post.author && post.author.id === targetId) post.author.following = following
	})
	const character = mockDb.ai[targetId]
	if (character) character.following = following
	return {
		following
	}
}

export async function setAiLike(params = {}) {
	await sleep(120)
	const character = mockDb.ai[params.id]
	if (!character) throw new Error('角色不存在')
	const liked = typeof params.liked === 'boolean' ? params.liked : !character.liked
	character.liked = liked
	character.stats.likes = Math.max(0, character.stats.likes + (liked ? 1 : -1))
	return {
		liked,
		stats: clone(character.stats)
	}
}

/* ---------------- 评论 ---------------- */

export async function fetchComments(params = {}) {
	await sleep(160)
	const list = clone(mockDb.comments[params.postId] || [])
	return {
		list,
		total: list.length
	}
}

export async function createComment(params = {}) {
	await sleep(260)
	const content = String(params.content || '').trim()
	const image = String(params.image || '').trim()
	if (!content && !image) throw new Error('评论内容和图片不能同时为空')
	const postId = params.postId
	if (!mockDb.comments[postId]) mockDb.comments[postId] = []
	const comment = {
		id: nextId('c_'),
		user: clone(USERS.me),
		content,
		image,
		time: '刚刚',
		location: params.location || '本地',
		likes: 0,
		liked: false
	}
	mockDb.comments[postId].unshift(comment)
	const post = findPost(postId)
	if (post) post.stats.comments += 1
	return {
		comment: clone(comment),
		total: mockDb.comments[postId].length
	}
}

export async function setCommentLike(params = {}) {
	await sleep(100)
	const comment = findComment(params.postId, params.commentId)
	if (!comment) throw new Error('评论不存在')
	comment.liked = typeof params.liked === 'boolean' ? params.liked : !comment.liked
	comment.likes = Math.max(0, comment.likes + (comment.liked ? 1 : -1))
	return {
		liked: comment.liked,
		likes: comment.likes
	}
}

/* ---------------- 弹幕 ---------------- */

export async function fetchDanmaku(params = {}) {
	await sleep(120)
	return clone(mockDb.danmaku[params.postId] || [])
}

export async function createDanmaku(params = {}) {
	await sleep(100)
	const content = String(params.content || '').trim()
	if (!content) throw new Error('弹幕内容不能为空')
	if (content.length > 50) throw new Error('弹幕最多 50 个字')
	if (!mockDb.danmaku[params.postId]) mockDb.danmaku[params.postId] = []
	const item = {
		id: nextId('d_'),
		content
	}
	mockDb.danmaku[params.postId].unshift(item)
	return clone(item)
}

/* ---------------- AI 角色 / 对话 ---------------- */

export async function fetchAiCharacter(params = {}) {
	await sleep(180)
	const character = mockDb.ai[params.id]
	if (!character) throw new Error('角色不存在')
	return clone(character)
}

export async function fetchAiMessages(params = {}) {
	await sleep(120)
	return clone(mockDb.aiMessages[params.characterId] || [])
}

export async function createAiMessage(params = {}) {
	const content = String(params.content || '').trim()
	if (!content) throw new Error('消息不能为空')
	const characterId = params.characterId
	if (!mockDb.aiMessages[characterId]) mockDb.aiMessages[characterId] = []
	mockDb.aiMessages[characterId].push({
		id: nextId('am_'),
		role: 'user',
		text: content
	})
	// 真实场景：这里由后端把消息转发给即构 AI Agent，再把回复返回
	await sleep(700 + Math.floor(Math.random() * 500))
	const reply = {
		id: nextId('am_'),
		role: 'ai',
		text: pickReply(content),
		// 后端接入 TTS 后会返回音频地址，前端据此播放
		audioUrl: ''
	}
	mockDb.aiMessages[characterId].push(reply)
	return clone(reply)
}

export async function recognizeVoice(params = {}) {
	await sleep(600)
	return {
		text: VOICE_SAMPLES[Math.floor(Math.random() * VOICE_SAMPLES.length)],
		duration: params.duration || 0
	}
}

/* ---------------- AI 通话 ---------------- */

export async function startAiCall(params = {}) {
	await sleep(500)
	const character = mockDb.ai[params.id]
	if (!character) throw new Error('角色不存在')
	return {
		callId: nextId('call_'),
		characterId: character.id,
		// 真实场景：由后端调用即构 RTC / AI Agent，并下发 roomId、userToken、agentStreamId
		rtc: null,
		mock: true,
		greeting: '……喂。能听见吗？'
	}
}

export async function endAiCall(params = {}) {
	await sleep(120)
	return {
		callId: params.callId || '',
		duration: params.duration || 0
	}
}
